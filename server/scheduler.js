'use strict';

/**
 * Course Selection Task Scheduler (Research & Educational Purpose Only)
 * Licensed under GNU AGPL v3.0.
 *
 * Built-in Anti-Abuse Guardrails:
 * 1. Strict per-course concurrency cap (MAX_CONCURRENCY = 3) and course count cap (MAX_COURSES = 15).
 * 2. Global request rate limiter (MAX_GLOBAL_RPS = 15) and polite backoff with jitter on full courses.
 * 3. Automatic circuit breaker on HTTP 401/403/429 responses.
 * 4. Human-in-the-loop only: zero automated CAPTCHA solving or bypassing.
 */

const { setTimeout: sleep } = require('node:timers/promises');
const { Agent, fetch } = require('undici');

const DEFAULT_BASE_URL = 'https://xk.fudan.edu.cn';
const DEFAULT_CONCURRENCY = 2;
const MAX_CONCURRENCY = 3;
const MAX_COURSES = 15;
const MAX_GLOBAL_RPS = 15;
const MIN_GLOBAL_INTERVAL_MS = Math.ceil(1000 / MAX_GLOBAL_RPS);
const POLITE_RETRY_BASE_MS = 450;
const POLITE_RETRY_JITTER_MS = 250;
const CAPTURE_WINDOW_MS = 1000;
const WORKER_START_COURSE_WINDOW_MS = 1000;
const WORKER_START_COURSE_GAP_MIN_MS = 150;
const WORKER_START_INTRA_WINDOW_MS = 800;

class Scheduler {
  constructor(options = {}) {
    this.logger = options.logger || console;
    this.baseUrl = options.baseUrl || DEFAULT_BASE_URL;
    this.politeDelayMs =
      options.politeDelayMs !== undefined ? Number(options.politeDelayMs) : POLITE_RETRY_BASE_MS;
    this.minGlobalIntervalMs =
      options.minGlobalIntervalMs !== undefined
        ? Number(options.minGlobalIntervalMs)
        : MIN_GLOBAL_INTERVAL_MS;

    this.agent = new Agent({
      keepAliveTimeout: 10,
      keepAliveMaxTimeout: 10,
      connections: Number(process.env.XK_MAX_CONNECTIONS || 32),
      pipelining: 1,
    });

    this.state = {
      running: false,
      workers: [],
      courses: [],
      courseStates: new Map(),
      rps: 0,
      waitingManualCaptcha: false,
      captchaPromptId: 0,
      captchaLessonAssoc: null,
    };

    this._job = null;
    this._requestTimestamps = [];
    this._rpsTimer = null;
    this._nextAllowedRequestAt = 0;
    this._submitQueue = [];
    this._submitLocked = false;
    this._activeCaptchaResolver = null;
    this._workerLaunchPromises = [];
    this._workerPromises = [];
    this._fatalError = null;
  }

  getState() {
    const activeWorkers = this.state.workers.filter((worker) => worker.active).length;
    const courses = this._snapshotCourses();
    return {
      running: this.state.running,
      rps: this.state.rps,
      workers: activeWorkers,
      waitingManualCaptcha: Boolean(this.state.waitingManualCaptcha),
      captchaPromptId: this.state.captchaPromptId || 0,
      captchaLessonAssoc: this.state.captchaLessonAssoc || null,
      limits: {
        maxConcurrency: MAX_CONCURRENCY,
        maxCourses: MAX_COURSES,
        maxGlobalRps: MAX_GLOBAL_RPS,
      },
      courses,
      error: this._fatalError ? { ...this._fatalError } : null,
    };
  }

  async start(payload = {}) {
    this._validatePayload(payload);

    await this.stop();
    this._clearFatalError();

    const courses = this._normalizeCourses(payload.courses, Boolean(payload.enableVirtualWallet));
    const concurrency = Math.min(
      MAX_CONCURRENCY,
      Math.max(1, Math.trunc(Number(payload.concurrency || DEFAULT_CONCURRENCY))),
    );
    const courseStates = new Map(
      courses.map((course, priority) => [
        course.lessonAssoc,
        {
          lessonAssoc: course.lessonAssoc,
          priority,
          scheduleGroupAssoc: course.scheduleGroupAssoc,
          coursePackAssoc: course.coursePackAssoc,
          substitutedCourseAssoc: course.substitutedCourseAssoc,
          courseSubstitutePoolAssoc: course.courseSubstitutePoolAssoc,
          virtualCost: course.virtualCost,
          packDtos: course.packDtos,
          status: course.isPaused ? 'paused' : 'running',
          success: false,
          markedForRemoval: false,
          activeWorkers: 0,
          pendingStarts: 0,
          workerSeq: 0,
        },
      ]),
    );

    this._job = {
      studentId: String(payload.studentId),
      turnId: String(payload.turnId),
      headers: this._normalizeHeaders(payload.headers, payload.cookie),
      courses: courses.map((course) => course.lessonAssoc),
      concurrency,
      abortController: new AbortController(),
      courseStates,
    };

    this.state.running = true;
    this.state.courses = courses.map((course) => course.lessonAssoc);
    this.state.courseStates = courseStates;
    this.state.rps = 0;
    this.state.waitingManualCaptcha = false;
    this.state.captchaPromptId = 0;
    this.state.captchaLessonAssoc = null;
    this._requestTimestamps = [];
    this._nextAllowedRequestAt = 0;
    this._submitQueue = [];
    this._submitLocked = false;
    this._activeCaptchaResolver = null;
    this._workerLaunchPromises = [];

    try {
      this._startRpsMeter();
      this._spawnWorkers(this._job);

      this.logger.info(
        {
          courseCount: courses.length,
          concurrency,
          workerCount: this.state.workers.length,
          mode: 'human-in-the-loop',
        },
        'scheduler started',
      );
    } catch (error) {
      const fatalCode = error?.fatalCode || 'SCHEDULER_START_FAILED';
      this._setFatalError(fatalCode, error?.message || 'scheduler failed to start');
      await this.stop({ preserveFatalError: true });
      throw error;
    }
  }

  async stop(options = {}) {
    const preserveFatalError = Boolean(options.preserveFatalError);
    const removedCourses = this._collectMarkedForRemovalCourses();
    if (!this.state.running && !this._job) {
      this._resetRuntimeState({ preserveFatalError });
      return { removedCourses };
    }

    this.state.running = false;
    this.state.waitingManualCaptcha = false;
    this.state.captchaLessonAssoc = null;

    if (this._job?.abortController) {
      this._job.abortController.abort();
    }

    this._abortAllSubmitAndCaptchaWaiters();
    this._stopRpsMeter();

    if (this._workerLaunchPromises.length) {
      await Promise.race([Promise.allSettled(this._workerLaunchPromises), sleep(300)]);
    }

    this.state.workers.forEach((worker) => {
      worker.active = false;
    });
    if (this._workerPromises.length) {
      await Promise.race([Promise.allSettled(this._workerPromises), sleep(500)]);
    }

    this._job = null;
    this._workerLaunchPromises = [];
    this._workerPromises = [];
    this._submitQueue = [];
    this._submitLocked = false;
    this._activeCaptchaResolver = null;
    this._requestTimestamps = [];
    this.state.workers = [];
    this.state.courses = [];
    this.state.courseStates = new Map();
    this.state.rps = 0;
    this.state.waitingManualCaptcha = false;
    this.state.captchaLessonAssoc = null;
    if (!preserveFatalError) {
      this._clearFatalError();
    }

    this.logger.info('scheduler stopped');
    return { removedCourses };
  }

  _validatePayload(payload) {
    if (!payload || typeof payload !== 'object') {
      throw this._badRequest('payload is required');
    }

    if (!payload.studentId) throw this._badRequest('studentId is required');
    if (!payload.turnId) throw this._badRequest('turnId is required');
    const hasAuthHeader = Boolean(
      payload.headers && (payload.headers.authorization || payload.headers.Authorization),
    );
    if (!payload.cookie && !hasAuthHeader) {
      throw this._badRequest('cookie or Authorization header is required');
    }
    if (!Array.isArray(payload.courses) || payload.courses.length === 0) {
      throw this._badRequest('courses must be a non-empty array');
    }
    if (payload.courses.length > MAX_COURSES) {
      throw this._badRequest(`anti-abuse limit: at most ${MAX_COURSES} courses per task`);
    }

    const concurrency = Number(payload.concurrency || DEFAULT_CONCURRENCY);
    if (!Number.isFinite(concurrency) || concurrency < 1) {
      throw this._badRequest(`concurrency must be between 1 and ${MAX_CONCURRENCY}`);
    }
  }

  _badRequest(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
  }

  /**
   * 归一化单条选课中间 DTO 中的可选正整数字段
   */
  _normalizeOptionalPositiveInt(raw, fallback = undefined) {
    const num = Number(raw);
    return Number.isInteger(num) && num > 0 ? num : fallback;
  }

  /**
   * 归一化意愿值字段：支持非负整数；未设置时在开启意愿值的轮次默认回退为 0，否则为 null
   */
  _normalizeVirtualCost(raw, enableVirtualWallet = false) {
    if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
      const num = Number(raw);
      if (Number.isFinite(num) && num >= 0) {
        return Math.trunc(num);
      }
    }
    return enableVirtualWallet ? 0 : null;
  }

  /**
   * 归一化打包课程附加的多教学班 DTO 列表
   */
  _normalizePackDtos(rawPackDtos, enableVirtualWallet = false) {
    if (!Array.isArray(rawPackDtos) || rawPackDtos.length === 0) return null;
    const normalized = [];
    const seen = new Set();
    for (const entry of rawPackDtos) {
      if (!entry || typeof entry !== 'object') continue;
      const lessonAssoc = this._normalizeOptionalPositiveInt(entry.lessonAssoc, null);
      if (!lessonAssoc || seen.has(lessonAssoc)) continue;
      seen.add(lessonAssoc);
      const dto = {
        lessonAssoc,
        virtualCost: this._normalizeVirtualCost(entry.virtualCost, enableVirtualWallet),
      };
      const groupId = this._normalizeOptionalPositiveInt(entry.scheduleGroupAssoc);
      if (groupId !== undefined) dto.scheduleGroupAssoc = groupId;
      const subPool = this._normalizeOptionalPositiveInt(entry.courseSubstitutePoolAssoc, null);
      const subCourse = this._normalizeOptionalPositiveInt(entry.substitutedCourseAssoc, null);
      if (subPool || subCourse) {
        dto.courseSubstitutePoolAssoc = subPool;
        dto.substitutedCourseAssoc = subCourse;
      }
      normalized.push(dto);
      if (normalized.length >= MAX_COURSES) break;
    }
    return normalized.length > 0 ? normalized : null;
  }

  _normalizeCourses(courses, enableVirtualWallet = false) {
    const ids = [];
    const seen = new Set();

    for (const item of courses) {
      const isObj = typeof item === 'object' && item !== null;
      const raw = isObj ? item.lessonAssoc : item;
      const numeric = Number(raw);
      if (!Number.isFinite(numeric)) continue;

      const lessonAssoc = Math.trunc(numeric);
      if (lessonAssoc <= 0) continue;
      if (seen.has(lessonAssoc)) continue;

      seen.add(lessonAssoc);
      const scheduleGroupAssoc = isObj
        ? this._normalizeOptionalPositiveInt(item.scheduleGroupAssoc)
        : undefined;
      const coursePackAssoc = isObj
        ? this._normalizeOptionalPositiveInt(item.coursePackAssoc, null)
        : null;
      const substitutedCourseAssoc = isObj
        ? this._normalizeOptionalPositiveInt(item.substitutedCourseAssoc, null)
        : null;
      const courseSubstitutePoolAssoc = isObj
        ? this._normalizeOptionalPositiveInt(item.courseSubstitutePoolAssoc, null)
        : null;
      const virtualCost = isObj
        ? this._normalizeVirtualCost(item.virtualCost, enableVirtualWallet)
        : enableVirtualWallet
          ? 0
          : null;
      const packDtos = isObj
        ? this._normalizePackDtos(item.packDtos, enableVirtualWallet)
        : null;

      ids.push({
        lessonAssoc,
        scheduleGroupAssoc,
        coursePackAssoc,
        substitutedCourseAssoc,
        courseSubstitutePoolAssoc,
        virtualCost,
        packDtos,
        isPaused: Boolean(isObj && item.isPaused),
      });

      if (ids.length >= MAX_COURSES) break;
    }

    if (ids.length === 0) {
      throw this._badRequest('courses has no valid lessonAssoc');
    }

    return ids;
  }

  _normalizeHeaders(capturedHeaders, cookie) {
    const headers = {};

    if (capturedHeaders && typeof capturedHeaders === 'object') {
      for (const [key, value] of Object.entries(capturedHeaders)) {
        if (value === undefined || value === null) continue;
        headers[String(key)] = String(value);
      }
    }

    const cookieStr = cookie ? String(cookie) : '';
    if (cookieStr) {
      headers.cookie = cookieStr;
    }

    if (!headers.authorization && !headers.Authorization && cookieStr) {
      const match = cookieStr.match(/(?:^|;\s*)cs-course-select-student-token=([^;]+)/);
      if (match && match[1]) {
        headers.Authorization = decodeURIComponent(match[1].trim());
      }
    }

    if (!headers['content-type'] && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json;charset=UTF-8';
    }

    return headers;
  }

  _spawnWorkers(job) {
    this.state.workers = [];
    this._workerPromises = [];
    this._workerLaunchPromises = [];

    const runnableCourses = job.courses.filter((lessonAssoc) => {
      const courseState = job.courseStates.get(lessonAssoc);
      return Boolean(courseState && courseState.status === 'running' && !courseState.success);
    });

    if (runnableCourses.length === 0) return;

    const courseGapMs = this._computeCourseStartGapMs(runnableCourses.length);
    const intraDelayMs = this._computeIntraCourseStartGapMs(job.concurrency);

    for (let courseIndex = 0; courseIndex < runnableCourses.length; courseIndex += 1) {
      const lessonAssoc = runnableCourses[courseIndex];
      const baseDelayMs = courseGapMs * courseIndex;
      this._spawnWorkersForCourse(job, lessonAssoc, job.concurrency, {
        baseDelayMs,
        intraDelayMs,
      });
    }
  }

  _spawnWorkersForCourse(job, lessonAssoc, count, options = {}) {
    const courseState = job.courseStates.get(lessonAssoc);
    if (!courseState || courseState.success || courseState.status !== 'running') {
      return;
    }

    const baseDelayMs = Number(options.baseDelayMs || 0);
    const intraDelayMs = Number(options.intraDelayMs || 0);

    for (let i = 0; i < count; i += 1) {
      const delayMs = Math.max(0, Math.trunc(baseDelayMs + i * intraDelayMs));
      this._scheduleWorkerLaunch(job, lessonAssoc, delayMs);
    }
  }

  _scheduleWorkerLaunch(job, lessonAssoc, delayMs) {
    const courseState = job.courseStates.get(lessonAssoc);
    if (!courseState || courseState.success || courseState.status !== 'running') {
      return;
    }

    courseState.pendingStarts += 1;

    const launchPromise = (async () => {
      if (delayMs > 0) {
        await sleep(delayMs);
      }

      if (!this._canLaunchWorker(job, lessonAssoc)) {
        return;
      }

      this._launchWorker(job, lessonAssoc);
    })()
      .catch((error) => {
        if (this._isAbortError(error)) return;
        this.logger.debug({ err: error, lessonAssoc }, 'worker launch failed');
      })
      .finally(() => {
        const state = job.courseStates.get(lessonAssoc);
        if (state) {
          state.pendingStarts = Math.max(0, state.pendingStarts - 1);
        }
      });

    this._workerLaunchPromises.push(launchPromise);
  }

  _canLaunchWorker(job, lessonAssoc) {
    if (!this.state.running || !this._job || this._job !== job) return false;
    if (job.abortController.signal.aborted) return false;

    const courseState = job.courseStates.get(lessonAssoc);
    if (!courseState) return false;
    if (courseState.success || courseState.status !== 'running') return false;
    return true;
  }

  _launchWorker(job, lessonAssoc) {
    const courseState = job.courseStates.get(lessonAssoc);
    if (!courseState || courseState.success || courseState.status !== 'running') {
      return;
    }

    const worker = {
      id: `${lessonAssoc}-${courseState.workerSeq}`,
      lessonAssoc,
      active: true,
      counted: true,
    };
    courseState.workerSeq += 1;
    courseState.activeWorkers += 1;

    this.state.workers.push(worker);
    const runPromise = this._runWorker(job, worker)
      .catch((error) => {
        if (this._isAbortError(error)) return;
        this.logger.warn({ err: error, workerId: worker.id }, 'worker terminated with error');
      })
      .finally(() => {
        this._onWorkerExit(worker);
      });
    this._workerPromises.push(runPromise);
  }

  async _politeBackoff(job) {
    if (this.politeDelayMs <= 0) return;
    const jitter = Math.floor(Math.random() * POLITE_RETRY_JITTER_MS);
    try {
      await sleep(this.politeDelayMs + jitter, undefined, { signal: job.abortController.signal });
    } catch (err) {
      if (!this._isAbortError(err)) throw err;
    }
  }

  async _throttleGlobalRequest(job) {
    if (this.minGlobalIntervalMs <= 0) return;
    const now = Date.now();
    const scheduledAt = Math.max(now, this._nextAllowedRequestAt);
    this._nextAllowedRequestAt = scheduledAt + this.minGlobalIntervalMs;
    const waitMs = scheduledAt - now;
    if (waitMs > 0) {
      await sleep(waitMs, undefined, { signal: job.abortController.signal });
    }
  }

  async _runWorker(job, worker) {
    while (this.state.running && worker.active) {
      const courseState = job.courseStates.get(worker.lessonAssoc);
      if (!courseState || courseState.success || courseState.status !== 'running') {
        worker.active = false;
        break;
      }

      try {
        // Step 1: Captcha-free pre-check (predicate). Only proceed when seat is actually available.
        const predicateData = await this._requestAddPredicate(job, worker.lessonAssoc);
        if (!predicateData) {
          await this._politeBackoff(job);
          continue;
        }

        const predicatePassed = await this._pollPredicatePassed(job, worker.lessonAssoc, predicateData);
        if (!predicatePassed) {
          await this._politeBackoff(job);
          continue;
        }

        // Step 2: Seat is available! Enter priority-ordered 1-ticket-1-course submission mutex
        const acquired = await this._acquireSubmitSlot(worker.lessonAssoc, courseState.priority);
        if (!acquired) break;

        try {
          if (
            !this.state.running ||
            job.abortController.signal.aborted ||
            !worker.active ||
            courseState.success ||
            courseState.status !== 'running'
          ) {
            break;
          }

          let addResult = await this._requestAddRequest(job, worker.lessonAssoc, {
            hasCaptcha: false,
          });

          if (addResult?.requiredCaptcha) {
            const solved = await this._waitSingleManualCaptcha(worker.lessonAssoc);
            if (
              !solved ||
              !this.state.running ||
              job.abortController.signal.aborted ||
              !worker.active ||
              courseState.success ||
              courseState.status !== 'running'
            ) {
              break;
            }
            addResult = await this._requestAddRequest(job, worker.lessonAssoc, {
              hasCaptcha: true,
            });
          }

          const addReqData = addResult?.requestId || null;
          if (!addReqData) {
            await this._politeBackoff(job);
            continue;
          }

          const success = await this._pollAddDropSuccess(job, addReqData);
          if (success) {
            courseState.success = true;
            courseState.status = 'success';
            courseState.markedForRemoval = true;
            this._deactivateWorkersOfCourse(worker.lessonAssoc);
            this._cancelCourseInSubmitQueue(worker.lessonAssoc);
            this.logger.info({ lessonAssoc: worker.lessonAssoc }, 'course grab success');
            this._stopIfAllCoursesSettled();
            break;
          }
        } finally {
          this._releaseSubmitSlot();
        }
      } catch (error) {
        if (this._isAbortError(error)) break;
        if (error?.statusCode === 401 || error?.statusCode === 403) {
          this._markFatalAndStop('AUTH_EXPIRED', new Error('选课会话已过期或无权限（HTTP ' + error.statusCode + '），请刷新选课页重置会话'));
          break;
        }
        if (error?.statusCode === 429) {
          this._markFatalAndStop('RATE_LIMITED', new Error('触发服务端频率限制（HTTP 429），已自动熔断保护停止'));
          break;
        }
        this.logger.debug({ err: error, workerId: worker.id }, 'worker iteration failed');
        await this._politeBackoff(job);
      }
    }

    worker.active = false;
  }

  _stopIfAllCoursesSettled() {
    if (!this._job) return;
    const anyRunnable = Array.from(this._job.courseStates.values()).some(
      (cs) => !cs.success && cs.status === 'running',
    );
    if (!anyRunnable) {
      this.logger.info('all active courses completed, stopping scheduler automatically');
      this.stop().catch(() => {});
    }
  }

  _deactivateWorkersOfCourse(lessonAssoc) {
    const courseState = this._job?.courseStates?.get(lessonAssoc);
    for (const worker of this.state.workers) {
      if (worker.lessonAssoc === lessonAssoc) {
        if (worker.active && worker.counted && courseState) {
          courseState.activeWorkers = Math.max(0, courseState.activeWorkers - 1);
          worker.counted = false;
        }
        worker.active = false;
      }
    }
  }

  _onWorkerExit(worker) {
    const courseState = this._job?.courseStates?.get(worker.lessonAssoc);
    if (courseState && worker.counted) {
      courseState.activeWorkers = Math.max(0, courseState.activeWorkers - 1);
      worker.counted = false;
    }
  }

  /**
   * 构造与线上选课前端一致的 requestMiddleDtos 数组（支持上课小组、替代选课、意愿值及打包课程）
   */
  _buildRequestMiddleDtos(courseState, lessonAssoc, isPredicate = false) {
    if (Array.isArray(courseState?.packDtos) && courseState.packDtos.length > 0) {
      return courseState.packDtos.map((entry) => {
        const dto = {
          lessonAssoc: entry.lessonAssoc,
          virtualCost: isPredicate ? 0 : (entry.virtualCost ?? null),
        };
        if (entry.scheduleGroupAssoc) dto.scheduleGroupAssoc = entry.scheduleGroupAssoc;
        if (entry.courseSubstitutePoolAssoc || entry.substitutedCourseAssoc) {
          dto.courseSubstitutePoolAssoc = entry.courseSubstitutePoolAssoc ?? null;
          dto.substitutedCourseAssoc = entry.substitutedCourseAssoc ?? null;
        }
        return dto;
      });
    }

    const dto = {
      lessonAssoc,
      virtualCost: isPredicate ? 0 : (courseState?.virtualCost ?? null),
    };
    if (courseState?.scheduleGroupAssoc) {
      dto.scheduleGroupAssoc = courseState.scheduleGroupAssoc;
    }
    if (courseState?.courseSubstitutePoolAssoc || courseState?.substitutedCourseAssoc) {
      dto.courseSubstitutePoolAssoc = courseState.courseSubstitutePoolAssoc ?? null;
      dto.substitutedCourseAssoc = courseState.substitutedCourseAssoc ?? null;
    }
    return [dto];
  }

  async _requestAddPredicate(job, lessonAssoc) {
    const courseState = job.courseStates.get(lessonAssoc);
    const payload = {
      studentAssoc: Number(job.studentId),
      courseSelectTurnAssoc: Number(job.turnId),
      requestMiddleDtos: this._buildRequestMiddleDtos(courseState, lessonAssoc, true),
      coursePackAssoc: courseState?.coursePackAssoc ?? null,
    };

    const parsed = await this._apiRequest(job, 'POST', '/api/v1/student/course-select/add-predicate', payload, {
      priorityFastLane: false,
    });
    if (parsed?.result !== 0 || !parsed?.data) return null;
    return parsed.data;
  }

  async _pollPredicatePassed(job, lessonAssoc, predicateData) {
    const courseState = job.courseStates.get(lessonAssoc);
    const targetIds =
      Array.isArray(courseState?.packDtos) && courseState.packDtos.length > 0
        ? courseState.packDtos.map((d) => d.lessonAssoc)
        : [lessonAssoc];

    const path = `/api/v1/student/course-select/predicate-response/${job.studentId}/${predicateData}`;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const parsed = await this._apiRequest(job, 'GET', path, undefined, { priorityFastLane: true });
      const data = parsed?.data;
      if (!data) {
        await sleep(attempt < 4 ? 60 : 120, undefined, { signal: job.abortController.signal });
        continue;
      }
      if (data.success !== true) {
        return false;
      }
      // 校验单门或打包组内的所有教学班：仅无报错或 DROP_NOT_IN_RANGE（可选不可退时段提示）视为可提交；
      // ATTEND 代表与已选课时间冲突（需走免听而非普通选课），不得放行以免白耗人工滑块验证。
      for (const id of targetIds) {
        const msgObj = data.result?.[String(id)] ?? data.result?.[id];
        if (!msgObj) continue;
        const reason = typeof msgObj === 'string' ? msgObj : msgObj.textZh || msgObj.text || msgObj.textEn || '';
        if (reason && reason !== 'DROP_NOT_IN_RANGE') {
          return false;
        }
      }
      return true;
    }
    return false;
  }

  async _requestAddRequest(job, lessonAssoc, options = {}) {
    const courseState = job.courseStates.get(lessonAssoc);
    const payload = {
      studentAssoc: Number(job.studentId),
      courseSelectTurnAssoc: Number(job.turnId),
      requestMiddleDtos: this._buildRequestMiddleDtos(courseState, lessonAssoc, false),
      coursePackAssoc: courseState?.coursePackAssoc ?? null,
    };
    if (options.hasCaptcha) {
      payload.captcha_response = '1';
    }

    // 关键锁座提交请求走零延迟快速通道，绕过日常探路轮询节流器
    const parsed = await this._apiRequest(job, 'POST', '/api/v1/student/course-select/add-request', payload, {
      priorityFastLane: true,
    });

    if (parsed?.result === 0 && parsed?.message === 'requiredCaptcha') {
      return { requiredCaptcha: true, requestId: null };
    }

    if (parsed?.result !== 0 || !parsed?.data) return null;
    return { requiredCaptcha: false, requestId: parsed.data };
  }

  async _pollAddDropSuccess(job, addReqData) {
    const path = `/api/v1/student/course-select/add-drop-response/${job.studentId}/${addReqData}`;
    for (let attempt = 0; attempt < 14; attempt += 1) {
      const parsed = await this._apiRequest(job, 'GET', path, undefined, { priorityFastLane: true });
      if (parsed?.data) {
        return Boolean(parsed.data.success);
      }
      await sleep(attempt < 5 ? 200 : 450, undefined, { signal: job.abortController.signal });
    }
    return false;
  }

  notifyManualCaptchaVerified(promptIdInput) {
    if (!this.state.running || !this._job || !this._activeCaptchaResolver) {
      return this.getState();
    }
    if (
      promptIdInput !== undefined &&
      promptIdInput !== null &&
      Number(promptIdInput) !== this.state.captchaPromptId
    ) {
      // Ignore duplicate notification from an already-consumed slider prompt!
      return this.getState();
    }
    this.state.waitingManualCaptcha = false;
    this.state.captchaLessonAssoc = null;
    const { resolve, lessonAssoc } = this._activeCaptchaResolver;
    this._activeCaptchaResolver = null;
    this.logger.info({ lessonAssoc, promptId: this.state.captchaPromptId }, 'manual captcha verified by user, submitting 1-ticket add-request');
    resolve(true);
    return this.getState();
  }

  _acquireSubmitSlot(lessonAssoc, priority = 0) {
    if (!this.state.running || !this._job) {
      return Promise.resolve(false);
    }
    if (!this._submitLocked) {
      this._submitLocked = true;
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      this._submitQueue.push({ lessonAssoc: Number(lessonAssoc), priority: Number(priority) || 0, resolve });
      this._submitQueue.sort((a, b) => a.priority - b.priority);
    });
  }

  _releaseSubmitSlot() {
    while (this._submitQueue.length > 0) {
      const next = this._submitQueue.shift();
      const cs = this._job?.courseStates?.get(next.lessonAssoc);
      if (!cs || cs.success || cs.status !== 'running') {
        next.resolve(false);
        continue;
      }
      next.resolve(true);
      return;
    }
    this._submitLocked = false;
  }

  _waitSingleManualCaptcha(lessonAssoc) {
    if (!this.state.running || !this._job) {
      return Promise.resolve(false);
    }
    this.state.waitingManualCaptcha = true;
    this.state.captchaLessonAssoc = Number(lessonAssoc);
    this.state.captchaPromptId += 1;
    this.logger.warn(
      { lessonAssoc, captchaPromptId: this.state.captchaPromptId },
      'seat available! waiting for user to solve 1-ticket graphic captcha',
    );
    return new Promise((resolve) => {
      this._activeCaptchaResolver = { lessonAssoc: Number(lessonAssoc), resolve };
    });
  }

  _cancelCourseInSubmitQueue(lessonAssoc) {
    const key = Number(lessonAssoc);
    const remaining = [];
    for (const item of this._submitQueue) {
      if (item.lessonAssoc === key) {
        item.resolve(false);
      } else {
        remaining.push(item);
      }
    }
    this._submitQueue = remaining;
    if (this._activeCaptchaResolver && this._activeCaptchaResolver.lessonAssoc === key) {
      const { resolve } = this._activeCaptchaResolver;
      this._activeCaptchaResolver = null;
      this.state.waitingManualCaptcha = false;
      this.state.captchaLessonAssoc = null;
      resolve(false);
    }
  }

  _abortAllSubmitAndCaptchaWaiters() {
    const queued = this._submitQueue;
    this._submitQueue = [];
    for (const item of queued) {
      item.resolve(false);
    }
    if (this._activeCaptchaResolver) {
      const { resolve } = this._activeCaptchaResolver;
      this._activeCaptchaResolver = null;
      resolve(false);
    }
    this._submitLocked = false;
  }

  async _apiRequest(job, method, path, body, options = {}) {
    if (!options.priorityFastLane) {
      await this._throttleGlobalRequest(job);
    }

    const url = new URL(path, this.baseUrl).toString();
    const headers = { ...job.headers };

    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      dispatcher: this.agent,
      signal: job.abortController.signal,
    });

    const text = await response.text();
    this._trackRequest();

    if (!response.ok) {
      const error = new Error(`HTTP ${response.status} for ${path}`);
      error.statusCode = response.status;
      throw error;
    }

    if (!text) return null;

    try {
      return JSON.parse(text);
    } catch (error) {
      const parseError = new Error(`invalid JSON response for ${path}`);
      parseError.cause = error;
      throw parseError;
    }
  }

  _trackRequest() {
    const now = Date.now();
    this._requestTimestamps.push(now);

    const min = now - CAPTURE_WINDOW_MS;
    while (this._requestTimestamps.length > 0 && this._requestTimestamps[0] < min) {
      this._requestTimestamps.shift();
    }
  }

  _startRpsMeter() {
    this._stopRpsMeter();
    this._rpsTimer = setInterval(() => {
      const now = Date.now();
      const min = now - CAPTURE_WINDOW_MS;
      while (this._requestTimestamps.length > 0 && this._requestTimestamps[0] < min) {
        this._requestTimestamps.shift();
      }
      this.state.rps = this._requestTimestamps.length;
    }, 1000);
  }

  _stopRpsMeter() {
    if (this._rpsTimer) {
      clearInterval(this._rpsTimer);
      this._rpsTimer = null;
    }
  }

  _resetRuntimeState(options = {}) {
    const preserveFatalError = Boolean(options.preserveFatalError);
    this._stopRpsMeter();
    this._job = null;
    this._nextAllowedRequestAt = 0;
    this._submitQueue = [];
    this._submitLocked = false;
    this._activeCaptchaResolver = null;
    this._workerLaunchPromises = [];
    this._workerPromises = [];
    this._requestTimestamps = [];
    this.state = {
      running: false,
      workers: [],
      courses: [],
      courseStates: new Map(),
      rps: 0,
      waitingManualCaptcha: false,
      captchaPromptId: 0,
      captchaLessonAssoc: null,
    };
    if (!preserveFatalError) {
      this._clearFatalError();
    }
  }

  _snapshotCourses() {
    const states = this.state.courseStates || new Map();
    return this.state.courses.map((lessonAssoc) => {
      const state = states.get(lessonAssoc) || null;
      return {
        lessonAssoc,
        status: state?.status || 'pending',
        workers: state?.activeWorkers || 0,
        markedForRemoval: Boolean(state?.markedForRemoval),
      };
    });
  }

  _collectMarkedForRemovalCourses() {
    if (!this._job?.courseStates) return [];
    const removed = [];
    for (const [lessonAssoc, state] of this._job.courseStates.entries()) {
      if (state?.markedForRemoval) {
        removed.push(Number(lessonAssoc));
      }
    }
    return removed;
  }

  _assertRunnableJob() {
    if (!this.state.running || !this._job) {
      const error = new Error('scheduler is not running');
      error.statusCode = 409;
      throw error;
    }
  }

  pauseCourse(lessonAssocInput) {
    this._assertRunnableJob();
    const lessonAssoc = this._normalizeLessonAssocForControl(lessonAssocInput);
    const courseState = this._job.courseStates.get(lessonAssoc);
    if (!courseState) {
      throw this._badRequest(`unknown lessonAssoc: ${lessonAssoc}`);
    }

    if (courseState.status === 'success') {
      return this.getState();
    }

    courseState.status = 'paused';
    this._deactivateWorkersOfCourse(lessonAssoc);
    this._cancelCourseInSubmitQueue(lessonAssoc);
    return this.getState();
  }

  resumeCourse(lessonAssocInput) {
    this._assertRunnableJob();
    const lessonAssoc = this._normalizeLessonAssocForControl(lessonAssocInput);
    const courseState = this._job.courseStates.get(lessonAssoc);
    if (!courseState) {
      throw this._badRequest(`unknown lessonAssoc: ${lessonAssoc}`);
    }
    if (courseState.status === 'success') {
      return this.getState();
    }
    if (courseState.status === 'running' && (courseState.activeWorkers > 0 || courseState.pendingStarts > 0)) {
      return this.getState();
    }

    courseState.status = 'running';
    this._spawnWorkersForCourse(this._job, lessonAssoc, this._job.concurrency, {
      baseDelayMs: 0,
      intraDelayMs: this._computeIntraCourseStartGapMs(this._job.concurrency),
    });
    return this.getState();
  }

  _computeCourseStartGapMs(courseCount) {
    const normalizedCount = Math.max(1, Number(courseCount) || 1);
    return Math.max(WORKER_START_COURSE_GAP_MIN_MS, Math.floor(WORKER_START_COURSE_WINDOW_MS / normalizedCount));
  }

  _computeIntraCourseStartGapMs(concurrency) {
    const normalizedConcurrency = Math.max(1, Number(concurrency) || 1);
    return Math.floor(WORKER_START_INTRA_WINDOW_MS / normalizedConcurrency);
  }

  _setFatalError(code, message) {
    this._fatalError = {
      code: String(code || 'UNKNOWN_FATAL_ERROR'),
      message: String(message || 'unknown fatal error'),
      at: new Date().toISOString(),
    };
  }

  _clearFatalError() {
    this._fatalError = null;
  }

  _markFatalAndStop(code, error) {
    const message = error?.message ? String(error.message) : String(error || 'unknown fatal error');
    this._setFatalError(code, message);
    if (!this.state.running && !this._job) return;

    this.stop({ preserveFatalError: true }).catch((stopError) => {
      this.logger.error({ err: stopError }, 'failed to stop scheduler after fatal error');
    });
  }

  _normalizeLessonAssocForControl(raw) {
    const num = Number(raw);
    const lessonAssoc = Math.trunc(num);
    if (!Number.isFinite(num) || lessonAssoc <= 0) {
      throw this._badRequest('lessonAssoc must be a positive integer');
    }
    return lessonAssoc;
  }

  _isAbortError(error) {
    return error && (error.name === 'AbortError' || error.code === 'ABORT_ERR');
  }
}

module.exports = {
  Scheduler,
  MAX_CONCURRENCY,
  MAX_COURSES,
  MAX_GLOBAL_RPS,
};
