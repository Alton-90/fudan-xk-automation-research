'use strict';

/**
 * Local Scheduling Server & Userscript Bundler (Research & Educational Purpose Only)
 * Licensed under GNU AGPL v3.0.
 */

const fs = require('node:fs/promises');
const path = require('node:path');
const { Writable } = require('node:stream');
const Fastify = require('fastify');
const { fetch: undiciFetch } = require('undici');
const { Scheduler } = require('./scheduler');
const { renderDashboardHtml } = require('./dashboard');

const RAW_HOST = process.env.HOST || '127.0.0.1';
const ALLOWED_LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);
const HOST = ALLOWED_LOOPBACK_HOSTS.has(RAW_HOST) ? RAW_HOST : '127.0.0.1';
const PORT = Number(process.env.PORT || 30522);
const MAX_LOG_ENTRIES = 150;
const USERSCRIPT_DIR = path.resolve(__dirname, '..', 'userscript');
const CDN_ORIGIN = 'https://cdn-fudan.demo.supwisdom.com';
const ALLOWED_CDN_PREFIXES = ['course-selection/', 'simplest-lessons/', 'verify/'];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (origin === 'https://xk.fudan.edu.cn' || origin === 'http://xk.fudan.edu.cn') return true;
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
}

function injectUiIntoUserscript(userScript, uiAssets) {
  const block = `/* === BEGIN_UI_ASSETS === */\n${uiAssets.trim()}\n/* === END_UI_ASSETS === */`;
  if (/\/\* === BEGIN_UI_ASSETS === \*\/[\s\S]*?\/\* === END_UI_ASSETS === \*\//.test(userScript)) {
    return userScript.replace(
      /\/\* === BEGIN_UI_ASSETS === \*\/[\s\S]*?\/\* === END_UI_ASSETS === \*\//,
      () => block,
    );
  }
  return userScript.replace(/(\/\/ ==\/UserScript==\r?\n)/, `$1\n${block}\n`);
}

function parseUserscriptVersion(content) {
  const match = content.match(/^\/\/\s*@version\s+([^\s]+)/m);
  return match ? match[1].trim() : '0.0.0';
}

function createLogStore() {
  const entries = [];
  let seq = 0;

  const stream = new Writable({
    write(chunk, _encoding, callback) {
      const text = chunk.toString('utf8');
      process.stdout.write(text);

      for (const line of text.split(/\r?\n/)) {
        if (!line.trim()) continue;
        let level = 30;
        let timeStr = new Date().toLocaleTimeString('zh-CN', { hour12: false });
        let summary = line;

        try {
          const parsed = JSON.parse(line);
          level = Number(parsed.level) || 30;
          if (parsed.time) {
            timeStr = new Date(parsed.time).toLocaleTimeString('zh-CN', { hour12: false });
          }
          const msg = parsed.msg || '';
          const extras = [];
          for (const key of ['lessonAssoc', 'workerId', 'courseCount', 'concurrency']) {
            if (parsed[key] !== undefined) extras.push(`${key}=${parsed[key]}`);
          }
          if (parsed.err?.message) extras.push(`err=${parsed.err.message}`);
          summary = extras.length > 0 ? `${msg} (${extras.join(', ')})` : msg || line;
        } catch {
          // Keep raw text line if not JSON
        }

        if (
          summary.includes('url=/launcher/info') ||
          summary.includes('url=/status') ||
          summary.includes('url=/cdn-proxy/') ||
          summary.includes('favicon.ico') ||
          summary.startsWith('incoming request') ||
          summary.startsWith('request completed')
        ) {
          continue;
        }

        seq += 1;
        entries.push({ seq, level, time: timeStr, text: summary });
        if (entries.length > MAX_LOG_ENTRIES) {
          entries.shift();
        }
      }
      callback();
    },
  });

  return {
    stream,
    getEntries: () => entries.slice(),
  };
}

function buildServer(options = {}) {
  const baseUrl = options.baseUrl || process.env.XK_BASE_URL || 'https://xk.fudan.edu.cn';
  const logStore = createLogStore();

  const fastify = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      stream: logStore.stream,
    },
  });

  const scheduler = new Scheduler({
    logger: fastify.log,
    baseUrl,
    ...(options.schedulerOptions || {}),
  });

  const cdnCache = new Map();

  // Strict origin check + Private Network Access headers for xk.fudan.edu.cn -> 127.0.0.1
  fastify.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin;
    if (origin && !isAllowedOrigin(origin)) {
      return reply.code(403).send({ ok: false, error: 'Forbidden origin' });
    }
    if (origin) {
      reply.header('Access-Control-Allow-Origin', origin);
      reply.header('Vary', 'Origin');
    }
    reply.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
    reply.header('Access-Control-Allow-Private-Network', 'true');
    if (request.method === 'OPTIONS') {
      return reply.code(204).send();
    }
  });

  // Safe local static asset relay for cdn-fudan.demo.supwisdom.com (read-only whitelist)
  fastify.get('/cdn-proxy/*', async (request, reply) => {
    let rawWildcard = String(request.params['*'] || '').replace(/^\/+/, '');
    try {
      rawWildcard = decodeURIComponent(rawWildcard).replace(/^\/+/, '');
    } catch {
      return reply.code(400).send('Malformed CDN path');
    }
    if (
      !rawWildcard ||
      rawWildcard.includes('..') ||
      !ALLOWED_CDN_PREFIXES.some((prefix) => rawWildcard.startsWith(prefix))
    ) {
      return reply.code(403).send('Forbidden CDN path');
    }

    const search = request.url.includes('?') ? request.url.slice(request.url.indexOf('?')) : '';
    const upstreamUrlObj = new URL(`/${rawWildcard}${search}`, CDN_ORIGIN);
    if (upstreamUrlObj.origin !== CDN_ORIGIN) {
      return reply.code(403).send('Invalid upstream origin');
    }

    const upstreamPath = `${upstreamUrlObj.pathname}${upstreamUrlObj.search}`;
    const localProxyBase = `http://${request.headers.host || `${HOST}:${PORT}`}/cdn-proxy`;
    const cacheKey = `${localProxyBase}|${upstreamPath}`;

    const isImmutableStatic = /\.[0-9a-f]{8}\.(js|css|woff2?|ttf|eot|png|svg)$/i.test(rawWildcard);
    if (isImmutableStatic && cdnCache.has(cacheKey)) {
      const cached = cdnCache.get(cacheKey);
      reply.header('Cache-Control', 'public, max-age=86400');
      return reply.type(cached.contentType).send(cached.body);
    }

    const upstreamRes = await undiciFetch(upstreamUrlObj.toString());
    if (!upstreamRes.ok) {
      return reply.code(upstreamRes.status).send(`CDN upstream error: HTTP ${upstreamRes.status}`);
    }

    const contentType = upstreamRes.headers.get('content-type') || 'application/octet-stream';
    const isJsOrCss =
      contentType.includes('javascript') ||
      contentType.includes('css') ||
      rawWildcard.endsWith('.js') ||
      rawWildcard.endsWith('.css');

    let body;
    if (isJsOrCss) {
      const text = await upstreamRes.text();
      body = text.replace(/https?:\/\/cdn-fudan\.demo\.supwisdom\.com/g, localProxyBase);
    } else {
      body = Buffer.from(await upstreamRes.arrayBuffer());
    }

    if (isImmutableStatic && cdnCache.size < 100) {
      cdnCache.set(cacheKey, { contentType, body });
    }
    if (isImmutableStatic) {
      reply.header('Cache-Control', 'public, max-age=86400');
    }
    return reply.type(contentType).send(body);
  });

  fastify.get('/', async (_request, reply) => {
    return reply.type('text/html; charset=utf-8').send(renderDashboardHtml());
  });

  async function readCurrentScriptVersion() {
    try {
      const content = await fs.readFile(path.join(USERSCRIPT_DIR, 'course-grabber.user.js'), 'utf8');
      return parseUserscriptVersion(content);
    } catch {
      return '0.0.0';
    }
  }

  fastify.get('/launcher/info', async (_request, reply) => {
    const scriptVersion = await readCurrentScriptVersion();
    return reply.send({
      uptime: process.uptime(),
      baseUrl,
      scriptVersion,
      status: scheduler.getState(),
      logs: logStore.getEntries(),
    });
  });

  fastify.get('/userscript/course-grabber.user.js', async (_request, reply) => {
    const userScriptPath = path.join(USERSCRIPT_DIR, 'course-grabber.user.js');
    const uiAssetsPath = path.join(USERSCRIPT_DIR, 'course-grabber-ui.js');
    const [userScript, uiAssets] = await Promise.all([
      fs.readFile(userScriptPath, 'utf8'),
      fs.readFile(uiAssetsPath, 'utf8'),
    ]);

    const bundled = injectUiIntoUserscript(userScript, uiAssets);
    return reply.type('application/javascript; charset=utf-8').send(bundled);
  });

  fastify.get('/userscript/course-grabber-ui.js', async (_request, reply) => {
    const filePath = path.join(USERSCRIPT_DIR, 'course-grabber-ui.js');
    const content = await fs.readFile(filePath, 'utf8');
    return reply.type('application/javascript; charset=utf-8').send(content);
  });

  fastify.post('/start', async (request, reply) => {
    const payload = request.body || {};
    fastify.log.info(
      { courses: Array.isArray(payload.courses) ? payload.courses.length : 0, concurrency: payload.concurrency },
      'scheduler started',
    );
    await scheduler.start(payload);
    return reply.send({ ok: true });
  });

  fastify.post('/stop', async (_request, reply) => {
    const result = await scheduler.stop();
    fastify.log.info('scheduler stopped');
    return reply.send({ ok: true, removedCourses: result.removedCourses || [] });
  });

  fastify.post('/course/pause', async (request, reply) => {
    const lessonAssoc = request.body?.lessonAssoc;
    const state = scheduler.pauseCourse(lessonAssoc);
    fastify.log.info({ lessonAssoc }, 'course paused');
    return reply.send({ ok: true, ...state });
  });

  fastify.post('/course/resume', async (request, reply) => {
    const lessonAssoc = request.body?.lessonAssoc;
    const state = scheduler.resumeCourse(lessonAssoc);
    fastify.log.info({ lessonAssoc }, 'course resumed');
    return reply.send({ ok: true, ...state });
  });

  fastify.post('/captcha/manual-verified', async (request, reply) => {
    const promptId = request.body?.promptId;
    const state = scheduler.notifyManualCaptchaVerified(promptId);
    return reply.send({ ok: true, ...state });
  });

  fastify.get('/status', async (_request, reply) => {
    const scriptVersion = await readCurrentScriptVersion();
    return reply.send({
      ...scheduler.getState(),
      scriptVersion,
    });
  });

  fastify.setErrorHandler((error, _request, reply) => {
    fastify.log.error({ err: error }, 'request failed');
    const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
    return reply.status(statusCode).send({ ok: false, error: error.message });
  });

  fastify.addHook('onClose', async () => {
    await scheduler.stop();
  });

  return fastify;
}

async function main() {
  if (!ALLOWED_LOOPBACK_HOSTS.has(RAW_HOST)) {
    console.warn(`[安全护栏] 拒绝绑定非本地地址 ${RAW_HOST}，已强制回退至 127.0.0.1`);
  }
  const server = buildServer();
  const address = await server.listen({ host: HOST, port: PORT });
  server.log.info(`local server listening at ${address}`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = {
  buildServer,
  injectUiIntoUserscript,
};
