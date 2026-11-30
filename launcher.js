'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { execSync, spawn } = require('node:child_process');

const ROOT_DIR = __dirname;
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 30522);
const URL = `http://${HOST}:${PORT}`;
const NO_OPEN = process.argv.includes('--no-open') || process.env.NO_OPEN === '1';

function checkNodeVersion() {
  const major = Number(process.versions.node.split('.')[0]);
  if (!Number.isFinite(major) || major < 20) {
    console.error(`[错误] 需要 Node.js >= 20，当前版本为 ${process.version}`);
    process.exit(1);
  }
}

function ensureDependencies() {
  const fastifyPkg = path.join(ROOT_DIR, 'node_modules', 'fastify', 'package.json');
  const undiciPkg = path.join(ROOT_DIR, 'node_modules', 'undici', 'package.json');
  if (fs.existsSync(fastifyPkg) && fs.existsSync(undiciPkg)) {
    return;
  }

  console.log('[启动器] 检测到尚未安装依赖，正在执行 npm install ...');
  if (process.platform === 'win32') {
    execSync('cmd.exe /d /s /c "npm install --no-audit --no-fund"', {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
  } else {
    execSync('npm install --no-audit --no-fund', {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
  }
}

function checkExistingServer() {
  return new Promise((resolve) => {
    const req = http.get(`${URL}/status`, { timeout: 800 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

function openBrowser(targetUrl) {
  if (NO_OPEN) return;
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', targetUrl], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Ignore browser open failure
  }
}

async function main() {
  console.log('============================================');
  console.log('       复旦选课助手 · 本地服务启动器        ');
  console.log('============================================');

  checkNodeVersion();
  ensureDependencies();

  const alreadyRunning = await checkExistingServer();
  if (alreadyRunning) {
    console.log(`[启动器] 检测到服务已在 ${URL} 运行，正在打开控制台...`);
    openBrowser(URL);
    return;
  }

  const { buildServer } = require('./server/server');
  const server = buildServer();

  const shutdown = async () => {
    console.log('\n[启动器] 正在停止本地服务...');
    try {
      await server.close();
    } finally {
      process.exit(0);
    }
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  await server.listen({ host: HOST, port: PORT });
  console.log(`[启动器] 服务已启动: ${URL}`);
  console.log('[启动器] 保持此窗口开启即可，按 Ctrl+C 退出。\n');

  openBrowser(URL);
}

main().catch((err) => {
  console.error('[启动器] 启动失败:', err.message || err);
  process.exit(1);
});
