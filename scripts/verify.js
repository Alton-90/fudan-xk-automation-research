'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const assert = require('node:assert');
const { buildServer } = require('../server/server');
const { Scheduler, MAX_CONCURRENCY, MAX_COURSES, MAX_GLOBAL_RPS } = require('../server/scheduler');

const ROOT_DIR = path.resolve(__dirname, '..');

async function main() {
  // 1. Syntax & Inlined Self-Contained Userscript Check
  const jsFiles = [
    'launcher.js',
    'server/server.js',
    'server/scheduler.js',
    'server/dashboard.js',
    'userscript/course-grabber-ui.js',
    'userscript/course-grabber.user.js',
  ];
  for (const rel of jsFiles) {
    const code = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    new vm.Script(code, { filename: rel });
  }
  const userScriptText = fs.readFileSync(path.join(ROOT_DIR, 'userscript', 'course-grabber.user.js'), 'utf8');
  assert(
    userScriptText.includes('/* === BEGIN_UI_ASSETS === */') &&
      userScriptText.includes('global.CourseGrabberUIAssets'),
    'userscript/course-grabber.user.js must embed CourseGrabberUIAssets for zero-dependency GitHub auto-updates',
  );
  assert(
    userScriptText.includes('@updateURL    https://raw.githubusercontent.com/Alton-90/fudan-xk-automation-research/main/userscript/course-grabber.user.js'),
    'userscript @updateURL must point to repository main branch',
  );
  const feMaxCoursesMatch = userScriptText.match(/const\s+MAX_COURSES\s*=\s*(\d+)/);
  assert(
    feMaxCoursesMatch && Number(feMaxCoursesMatch[1]) === MAX_COURSES,
    'Frontend MAX_COURSES must strictly match backend MAX_COURSES',
  );
  assert(
    userScriptText.includes('canSelect: null') && !userScriptText.includes("canSelect: true, _canSelect: '可选'"),
    'queryLessonDetails must use canSelect: null so non-selectable/selected lessons still resolve details',
  );
  assert(
    userScriptText.includes('collectMountedHostVms') && userScriptText.includes('switchToListViewIfNeeded'),
    'ManualCaptchaBridge must scan mounted Vue component tree and fallback from courseTable view',
  );

  // 2. Security & Anti-Abuse Guardrails Check on Server
  const app = buildServer({
    schedulerOptions: { politeDelayMs: 10, minGlobalIntervalMs: 5 },
  });

  // Forbidden third-party Origin check
  const badOriginRes = await app.inject({
    method: 'GET',
    url: '/status',
    headers: { origin: 'https://evil.example.com' },
  });
  assert.strictEqual(badOriginRes.statusCode, 403, 'Should block unauthorized cross-origin web pages');

  // Allowed XK Origin check
  const goodOriginRes = await app.inject({
    method: 'GET',
    url: '/status',
    headers: { origin: 'https://xk.fudan.edu.cn' },
  });
  assert.strictEqual(goodOriginRes.statusCode, 200, 'Should allow xk.fudan.edu.cn origin');
  const statusJson = goodOriginRes.json();
  assert.strictEqual(statusJson.scriptVersion, '0.7.0');
  assert.strictEqual(statusJson.limits.maxConcurrency, MAX_CONCURRENCY);
  assert.strictEqual(statusJson.limits.maxCourses, MAX_COURSES);
  assert.strictEqual(statusJson.limits.maxGlobalRps, MAX_GLOBAL_RPS);

  // Path traversal / SSRF check on /cdn-proxy/*
  const badCdnPrefixRes = await app.inject({
    method: 'GET',
    url: '/cdn-proxy/unauthorized-bucket/test.js',
  });
  assert.strictEqual(badCdnPrefixRes.statusCode, 403, 'Should reject non-whitelisted CDN paths');

  const encodedTraversalRes = await app.inject({
    method: 'GET',
    url: '/cdn-proxy/course-selection/%2e%2e/secret',
  });
  assert.strictEqual(encodedTraversalRes.statusCode, 403, 'Should reject URL-encoded path traversal');

  // Excess courses anti-abuse rejection
  const tooManyCourses = Array.from({ length: MAX_COURSES + 1 }, (_, i) => ({ lessonAssoc: 100 + i }));
  const abuseRes = await app.inject({
    method: 'POST',
    url: '/start',
    payload: {
      studentId: '10001',
      turnId: '1',
      cookie: 'cs-course-select-student-token=dummy',
      courses: tooManyCourses,
      concurrency: 2,
    },
  });
  assert.strictEqual(abuseRes.statusCode, 400, 'Should reject course lists exceeding MAX_COURSES');
  await app.close();

  // 3. E2E Multi-Course 1-Ticket-1-Verify Human-in-the-Loop State Machine Test
  let validTickets = 0;
  let fullCourseAddCalls = 0;
  const selected = [];

  const mockXk = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/api/v1/student/course-select/add-predicate') {
        const p = JSON.parse(body);
        const id = p.requestMiddleDtos[0].lessonAssoc;
        return res.end(JSON.stringify({ result: 0, data: `pred_${id}` }));
      }
      if (req.url.startsWith('/api/v1/student/course-select/predicate-response/')) {
        const id = Number(req.url.split('pred_')[1]);
        if (id === 1001) {
          return res.end(
            JSON.stringify({
              result: 0,
              data: { success: false, result: { '1001': { textZh: '可选人数已满，请有余量后再选' } } },
            }),
          );
        }
        return res.end(JSON.stringify({ result: 0, data: { success: true, result: {} } }));
      }
      if (req.url === '/api/v1/student/course-select/add-request') {
        const p = JSON.parse(body);
        const id = p.requestMiddleDtos[0].lessonAssoc;
        if (id === 1001) fullCourseAddCalls += 1;
        if (p.captcha_response === '1' && validTickets > 0) {
          validTickets -= 1;
          return res.end(JSON.stringify({ result: 0, data: `add_${id}` }));
        }
        return res.end(JSON.stringify({ result: 0, message: 'requiredCaptcha', data: null }));
      }
      if (req.url.startsWith('/api/v1/student/course-select/add-drop-response/')) {
        const id = Number(req.url.split('add_')[1]);
        selected.push(id);
        return res.end(JSON.stringify({ result: 0, data: { success: true } }));
      }
    });
  });

  await new Promise((r) => mockXk.listen(0, '127.0.0.1', r));
  const port = mockXk.address().port;
  const silentLogger = { info() {}, warn() {}, error() {}, debug() {} };
  const scheduler = new Scheduler({
    baseUrl: `http://127.0.0.1:${port}`,
    logger: silentLogger,
    politeDelayMs: 20,
    minGlobalIntervalMs: 5,
  });

  await scheduler.start({
    studentId: '10001',
    turnId: '1',
    cookie: 'cs-course-select-student-token=testtoken',
    concurrency: 2,
    courses: [{ lessonAssoc: 1001 }, { lessonAssoc: 1002 }, { lessonAssoc: 1003 }],
  });

  for (let i = 0; i < 40 && !scheduler.getState().waitingManualCaptcha; i += 1) {
    await new Promise((r) => setTimeout(r, 30));
  }
  const st1 = scheduler.getState();
  assert.strictEqual(st1.waitingManualCaptcha, true);
  assert.strictEqual(fullCourseAddCalls, 0, 'Full course must never waste captcha tickets');

  validTickets = 1;
  scheduler.notifyManualCaptchaVerified(st1.captchaPromptId);
  // Simulate duplicate XHR + Vue event callback with stale promptId -> must NOT consume 2nd course's wait!
  scheduler.notifyManualCaptchaVerified(st1.captchaPromptId);

  for (
    let i = 0;
    i < 40 && (!scheduler.getState().waitingManualCaptcha || scheduler.getState().captchaPromptId === st1.captchaPromptId);
    i += 1
  ) {
    await new Promise((r) => setTimeout(r, 30));
  }
  const st2 = scheduler.getState();
  assert.strictEqual(st2.waitingManualCaptcha, true);
  // Stale promptId sent AFTER st2 is active must ALSO be ignored!
  scheduler.notifyManualCaptchaVerified(st1.captchaPromptId);
  assert.strictEqual(scheduler.getState().waitingManualCaptcha, true, 'Stale promptId must never prematurely unlock 2nd slider!');

  validTickets = 1;
  scheduler.notifyManualCaptchaVerified(st2.captchaPromptId);

  for (let i = 0; i < 40 && selected.length < 2; i += 1) {
    await new Promise((r) => setTimeout(r, 30));
  }
  assert.deepStrictEqual(selected.sort((a, b) => a - b), [1002, 1003]);
  assert.strictEqual(fullCourseAddCalls, 0);

  await scheduler.stop();
  mockXk.close();

  // 4. Protocol Alignment Test: ATTEND conflict block, DROP_NOT_IN_RANGE pass, substitute/virtualCost/packDtos forwarding
  let conflictAddCalls = 0;
  const capturedPredPayloads = new Map();
  const capturedAddPayloads = new Map();
  const selectedAdv = [];

  const mockAdvXk = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/api/v1/student/course-select/add-predicate') {
        const p = JSON.parse(body);
        const primaryId = p.requestMiddleDtos[0].lessonAssoc;
        capturedPredPayloads.set(primaryId, p);
        return res.end(JSON.stringify({ result: 0, data: `pred_${primaryId}` }));
      }
      if (req.url.startsWith('/api/v1/student/course-select/predicate-response/')) {
        const id = Number(req.url.split('pred_')[1]);
        if (id === 2001) {
          // ATTEND = time conflict requiring exemption, must NOT proceed to add-request!
          return res.end(
            JSON.stringify({
              result: 0,
              data: { success: true, result: { '2001': { textZh: 'ATTEND', text: 'ATTEND' } } },
            }),
          );
        }
        if (id === 2002) {
          // DROP_NOT_IN_RANGE = select-only period warning, MUST proceed to add-request!
          return res.end(
            JSON.stringify({
              result: 0,
              data: { success: true, result: { '2002': { textZh: 'DROP_NOT_IN_RANGE' } } },
            }),
          );
        }
        return res.end(JSON.stringify({ result: 0, data: { success: true, result: {} } }));
      }
      if (req.url === '/api/v1/student/course-select/add-request') {
        const p = JSON.parse(body);
        const primaryId = p.requestMiddleDtos[0].lessonAssoc;
        if (primaryId === 2001) conflictAddCalls += 1;
        capturedAddPayloads.set(primaryId, p);
        return res.end(JSON.stringify({ result: 0, data: `add_${primaryId}` }));
      }
      if (req.url.startsWith('/api/v1/student/course-select/add-drop-response/')) {
        const id = Number(req.url.split('add_')[1]);
        selectedAdv.push(id);
        return res.end(JSON.stringify({ result: 0, data: { success: true } }));
      }
    });
  });

  await new Promise((r) => mockAdvXk.listen(0, '127.0.0.1', r));
  const advPort = mockAdvXk.address().port;
  const advScheduler = new Scheduler({
    baseUrl: `http://127.0.0.1:${advPort}`,
    logger: silentLogger,
    politeDelayMs: 25,
    minGlobalIntervalMs: 5,
  });

  await advScheduler.start({
    studentId: '464291',
    turnId: '841',
    cookie: 'cs-course-select-student-token=testtoken2',
    concurrency: 1,
    enableVirtualWallet: true,
    courses: [
      { lessonAssoc: 2001 }, // Time conflict (ATTEND)
      {
        lessonAssoc: 2002,
        scheduleGroupAssoc: 88,
        substitutedCourseAssoc: 501,
        courseSubstitutePoolAssoc: 601,
        virtualCost: 35,
      },
      {
        lessonAssoc: 2003,
        coursePackAssoc: 77,
        packDtos: [
          { lessonAssoc: 2003, scheduleGroupAssoc: 91 },
          { lessonAssoc: 2004, virtualCost: 15 },
        ],
      },
    ],
  });

  for (let i = 0; i < 40 && selectedAdv.length < 2; i += 1) {
    await new Promise((r) => setTimeout(r, 30));
  }
  await advScheduler.stop();
  mockAdvXk.close();

  assert.strictEqual(conflictAddCalls, 0, 'ATTEND time-conflict course must never trigger add-request or captcha');
  assert.deepStrictEqual(selectedAdv.sort((a, b) => a - b), [2002, 2003]);

  // Verify predicate always sends virtualCost: 0 while add-request sends configured virtualCost & substitute fields
  const pred2002 = capturedPredPayloads.get(2002);
  const add2002 = capturedAddPayloads.get(2002);
  assert.strictEqual(pred2002.requestMiddleDtos[0].virtualCost, 0);
  assert.strictEqual(add2002.requestMiddleDtos[0].virtualCost, 35);
  assert.strictEqual(add2002.requestMiddleDtos[0].scheduleGroupAssoc, 88);
  assert.strictEqual(add2002.requestMiddleDtos[0].substitutedCourseAssoc, 501);
  assert.strictEqual(add2002.requestMiddleDtos[0].courseSubstitutePoolAssoc, 601);

  // Verify packaged course forwards multi-lesson packDtos and default wallet cost 0 when unspecified
  const add2003 = capturedAddPayloads.get(2003);
  assert.strictEqual(add2003.coursePackAssoc, 77);
  assert.strictEqual(add2003.requestMiddleDtos.length, 2);
  assert.strictEqual(add2003.requestMiddleDtos[0].lessonAssoc, 2003);
  assert.strictEqual(add2003.requestMiddleDtos[0].virtualCost, 0);
  assert.strictEqual(add2003.requestMiddleDtos[1].lessonAssoc, 2004);
  assert.strictEqual(add2003.requestMiddleDtos[1].virtualCost, 15);

  console.log('ALL AUDIT & VERIFICATION TESTS PASSED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
