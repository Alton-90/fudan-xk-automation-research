'use strict';

function renderDashboardHtml() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>XK Automation Lab · 本地研究控制台</title>
  <style>
    :root {
      --md-surface: #f8fafd;
      --md-card: #ffffff;
      --md-surface-container: #f0f4f9;
      --md-outline: #dadce0;
      --md-outline-subtle: #edf2fa;
      --md-on-surface: #1f1f1f;
      --md-on-surface-variant: #444746;
      --md-primary: #0b57d0;
      --md-primary-hover: #0842a0;
      --md-primary-container: #d3e3fd;
      --md-on-primary-container: #041e49;
      --md-danger: #b3261e;
      --md-danger-container: #f9dedc;
      --md-on-danger-container: #410e0b;
      --md-success-container: #c4eed0;
      --md-on-success-container: #072711;
      --md-warn-container: #ffdf99;
      --md-on-warn-container: #261900;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Google Sans", "Segoe UI", system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
      background: var(--md-surface);
      color: var(--md-on-surface);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .container {
      max-width: 940px;
      margin: 32px auto;
      padding: 0 24px 40px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 24px;
    }
    .title-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-icon {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      background: var(--md-primary-container);
      color: var(--md-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    h1 {
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.01em;
      margin: 0;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      background: var(--md-success-container);
      color: var(--md-on-success-container);
    }
    .badge.offline {
      background: var(--md-danger-container);
      color: var(--md-on-danger-container);
    }
    .badge.busy {
      background: var(--md-primary-container);
      color: var(--md-on-primary-container);
    }
    .badge.warn {
      background: var(--md-warn-container);
      color: var(--md-on-warn-container);
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
    }
    .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid var(--md-outline);
      background: var(--md-card);
      color: var(--md-on-surface);
      transition: background 0.15s ease, box-shadow 0.15s ease;
    }
    .btn svg { width: 16px; height: 16px; flex-shrink: 0; }
    .btn:hover:not(:disabled) {
      background: var(--md-surface-container);
    }
    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .btn-primary {
      background: var(--md-primary);
      border-color: var(--md-primary);
      color: #ffffff;
    }
    .btn-primary:hover:not(:disabled) {
      background: var(--md-primary-hover);
      border-color: var(--md-primary-hover);
      box-shadow: 0 1px 3px rgba(11, 87, 208, 0.3);
    }
    .btn-tonal {
      background: var(--md-primary-container);
      border-color: transparent;
      color: var(--md-on-primary-container);
    }
    .btn-tonal:hover:not(:disabled) {
      background: #c2d7fa;
    }
    .btn-danger {
      background: var(--md-danger-container);
      border-color: transparent;
      color: var(--md-on-danger-container);
    }
    .btn-danger:hover:not(:disabled) {
      background: #f2b8b5;
    }
    .guide {
      background: var(--md-card);
      border: 1px solid var(--md-outline);
      border-radius: 20px;
      padding: 16px 20px;
      margin-bottom: 20px;
      font-size: 13px;
      color: var(--md-on-surface-variant);
    }
    .guide-title {
      font-weight: 600;
      color: var(--md-on-surface);
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .guardrail-pill {
      font-size: 11px;
      font-weight: 500;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--md-surface-container);
      color: var(--md-on-surface-variant);
    }
    .guide ol {
      margin: 0;
      padding-left: 20px;
    }
    .guide li { margin: 4px 0; }
    .guide a { color: var(--md-primary); font-weight: 500; text-decoration: none; }
    .guide a:hover { text-decoration: underline; }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      margin-bottom: 20px;
    }
    @media (max-width: 720px) {
      .grid { grid-template-columns: repeat(2, 1fr); }
    }
    .stat-card {
      background: var(--md-card);
      border: 1px solid var(--md-outline);
      border-radius: 20px;
      padding: 16px 18px;
    }
    .stat-label {
      font-size: 12px;
      color: var(--md-on-surface-variant);
      margin-bottom: 6px;
    }
    .stat-value {
      font-size: 24px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--md-on-surface);
    }
    .stat-sub {
      font-size: 12px;
      color: var(--md-on-surface-variant);
      margin-top: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .alert {
      display: none;
      background: var(--md-danger-container);
      color: var(--md-on-danger-container);
      border-radius: 16px;
      padding: 12px 18px;
      font-size: 13px;
      margin-bottom: 20px;
    }
    .panel {
      background: var(--md-card);
      border: 1px solid var(--md-outline);
      border-radius: 20px;
      margin-bottom: 20px;
      overflow: hidden;
    }
    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--md-outline-subtle);
      font-size: 14px;
      font-weight: 600;
    }
    .panel-body { padding: 0; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th, td {
      text-align: left;
      padding: 10px 20px;
      border-bottom: 1px solid var(--md-outline-subtle);
    }
    th {
      color: var(--md-on-surface-variant);
      font-weight: 500;
      font-size: 12px;
      background: var(--md-surface);
    }
    tr:last-child td { border-bottom: none; }
    .empty {
      color: var(--md-on-surface-variant);
      font-size: 13px;
      text-align: center;
      padding: 24px 0;
    }
    .status-pill {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
    }
    .status-running { background: var(--md-primary-container); color: var(--md-on-primary-container); }
    .status-paused { background: var(--md-warn-container); color: var(--md-on-warn-container); }
    .status-success { background: var(--md-success-container); color: var(--md-on-success-container); }
    .status-pending { background: var(--md-surface-container); color: var(--md-on-surface-variant); }
    .logs {
      background: var(--md-surface-container);
      color: var(--md-on-surface);
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      padding: 14px 20px;
      height: 220px;
      overflow-y: auto;
      margin: 0;
      line-height: 1.65;
    }
    .log-line { white-space: pre-wrap; word-break: break-all; }
    .log-time { color: #747775; margin-right: 8px; }
    .log-warn { color: #b06000; }
    .log-error { color: var(--md-danger); }
    .footer {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 12px;
      color: var(--md-on-surface-variant);
      margin-top: 8px;
    }
    code {
      background: var(--md-surface-container);
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title-wrap">
        <span class="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/>
          </svg>
        </span>
        <h1>XK Automation Lab</h1>
        <span id="conn-badge" class="badge"><span class="dot"></span><span id="conn-text">服务就绪</span></span>
      </div>
      <div class="actions">
        <a id="open-xk-btn" class="btn btn-primary" href="https://xk.fudan.edu.cn/" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          打开选课系统
        </a>
        <a class="btn btn-tonal" href="/userscript/course-grabber.user.js" target="_blank">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          安装脚本 <span id="script-ver"></span>
        </a>
        <button id="stop-all-btn" class="btn btn-danger" disabled>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
          停止调度
        </button>
      </div>
    </div>

    <div class="guide">
      <div class="guide-title">
        <span>使用指南与研究护栏说明</span>
        <span class="guardrail-pill">防滥用限制：单课并发 ≤ 3 · 探路节流 ≤ 15 RPS · 锁座 VIP 零延迟 · 人工验证</span>
      </div>
      <ol>
        <li>确保浏览器已启用 <a href="https://www.tampermonkey.net/" target="_blank" rel="noopener">Tampermonkey</a> 扩展，并在浏览器扩展管理中开启<b>「允许用户脚本」</b>权限。</li>
        <li>点击右上角 <b>「安装脚本」</b> 安装或同步本地最新用户脚本，随后点击 <b>「打开选课系统」</b>。</li>
        <li>在选课页面点击课程行左侧的 <b>「+ 候选」</b> 加入研究调度列表；当检测到余量弹出滑块时，请<b>本人手动拖动滑块</b>完成选课。</li>
      </ol>
    </div>

    <div id="error-alert" class="alert"></div>

    <div class="grid">
      <div class="stat-card">
        <div class="stat-label">调度器状态</div>
        <div id="stat-running" class="stat-value">空闲</div>
        <div id="stat-host" class="stat-sub">目标: https://xk.fudan.edu.cn/</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">实时速率 (RPS)</div>
        <div id="stat-rps" class="stat-value">0</div>
        <div class="stat-sub">探路节流 ≤ 15 请求/秒</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">活跃协程数</div>
        <div id="stat-workers" class="stat-value">0</div>
        <div class="stat-sub">单课最大并发 ≤ 3</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">监控队列课程</div>
        <div id="stat-courses" class="stat-value">0</div>
        <div id="stat-uptime" class="stat-sub">运行时间: 0s</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <span>候选课程调度队列</span>
        <span style="font-size:12px;font-weight:400;color:var(--md-on-surface-variant);">按列表优先级串行过检 · 一票一课</span>
      </div>
      <div class="panel-body">
        <div id="courses-container">
          <div class="empty">当前暂无正在调度的课程任务</div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <span>本地诊断日志</span>
        <button id="clear-log-btn" class="btn" style="padding:4px 12px;font-size:12px;">清空视图</button>
      </div>
      <div id="log-box" class="logs"><div style="color:#747775;">等待事件输出...</div></div>
    </div>

    <div class="footer">
      <span>本地回环绑定: <code id="listen-addr">http://127.0.0.1:30522</code> · 仅限本机访问</span>
      <span>GNU AGPL v3.0 · 仅用于浏览器自动化与受控并发调度研究</span>
    </div>
  </div>

  <script>
    const statusMap = {
      running: { text: '轮询中', cls: 'status-running' },
      paused: { text: '已暂停', cls: 'status-paused' },
      success: { text: '已完成', cls: 'status-success' },
      pending: { text: '等待中', cls: 'status-pending' },
    };

    let clearedSeq = 0;
    let lastMaxSeq = 0;
    const logBox = document.getElementById('log-box');
    const stopAllBtn = document.getElementById('stop-all-btn');
    document.getElementById('listen-addr').textContent = window.location.origin;

    function formatUptime(sec) {
      const s = Math.floor(sec || 0);
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const rem = s % 60;
      if (h > 0) return h + 'h ' + m + 'm ' + rem + 's';
      if (m > 0) return m + 'm ' + rem + 's';
      return rem + 's';
    }

    function escapeHtml(str) {
      return String(str ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }

    async function controlCourse(action, lessonAssoc) {
      try {
        await fetch('/course/' + action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lessonAssoc: Number(lessonAssoc) }),
        });
        await poll();
      } catch (e) {
        console.error(e);
      }
    }

    stopAllBtn.addEventListener('click', async () => {
      stopAllBtn.disabled = true;
      try {
        await fetch('/stop', { method: 'POST' });
        await poll();
      } catch (e) {
        console.error(e);
      }
    });

    document.getElementById('clear-log-btn').addEventListener('click', () => {
      clearedSeq = lastMaxSeq;
      logBox.innerHTML = '<div style="color:#747775;">日志视图已清空</div>';
    });

    function renderCourses(courses, running) {
      const container = document.getElementById('courses-container');
      if (!courses || courses.length === 0) {
        container.innerHTML = '<div class="empty">当前暂无正在调度的课程任务</div>';
        return;
      }
      const rows = courses.map((c) => {
        const st = statusMap[c.status] || statusMap.pending;
        let actionBtn = '-';
        if (running && c.status === 'running') {
          actionBtn = '<button class="btn" style="padding:3px 12px;font-size:12px;" data-action="pause" data-id="' + escapeHtml(c.lessonAssoc) + '">暂停</button>';
        } else if (running && c.status === 'paused') {
          actionBtn = '<button class="btn" style="padding:3px 12px;font-size:12px;" data-action="resume" data-id="' + escapeHtml(c.lessonAssoc) + '">恢复</button>';
        }
        return '<tr>' +
          '<td><code>' + escapeHtml(c.lessonAssoc) + '</code></td>' +
          '<td><span class="status-pill ' + st.cls + '">' + st.text + '</span></td>' +
          '<td>' + escapeHtml(c.workers) + '</td>' +
          '<td>' + actionBtn + '</td>' +
        '</tr>';
      }).join('');

      container.innerHTML = '<table><thead><tr><th>教学班 ID (lessonAssoc)</th><th>状态</th><th>活跃协程</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table>';
      container.querySelectorAll('button[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => controlCourse(btn.dataset.action, btn.dataset.id));
      });
    }

    function renderLogs(logs) {
      const visible = (logs || []).filter((item) => item.seq > clearedSeq);
      if (logs && logs.length > 0) {
        lastMaxSeq = logs[logs.length - 1].seq;
      }
      if (visible.length === 0) return;

      const wasAtBottom = logBox.scrollHeight - logBox.scrollTop - logBox.clientHeight < 30;
      logBox.innerHTML = visible.map((item) => {
        const cls = item.level >= 50 ? 'log-error' : item.level >= 40 ? 'log-warn' : '';
        return '<div class="log-line ' + cls + '"><span class="log-time">[' + escapeHtml(item.time) + ']</span>' + escapeHtml(item.text) + '</div>';
      }).join('');
      if (wasAtBottom) {
        logBox.scrollTop = logBox.scrollHeight;
      }
    }

    async function poll() {
      const badge = document.getElementById('conn-badge');
      const connText = document.getElementById('conn-text');
      const errAlert = document.getElementById('error-alert');

      try {
        const res = await fetch('/launcher/info', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const st = data.status || {};

        if (data.scriptVersion) {
          document.getElementById('script-ver').textContent = 'v' + data.scriptVersion;
        }

        if (st.waitingManualCaptcha) {
          badge.className = 'badge warn';
          connText.textContent = '等待人工完成网页滑块验证';
        } else if (st.running) {
          badge.className = 'badge busy';
          connText.textContent = '调度运行中';
        } else {
          badge.className = 'badge';
          connText.textContent = '服务就绪';
        }

        const rawBase = data.baseUrl || 'https://xk.fudan.edu.cn/';
        const targetSite = rawBase.endsWith('/') ? rawBase : rawBase + '/';
        document.getElementById('open-xk-btn').href = targetSite;
        document.getElementById('stat-running').textContent = st.waitingManualCaptcha ? '待人工验证' : (st.running ? '运行中' : '空闲');
        document.getElementById('stat-host').textContent = '目标: ' + targetSite;
        document.getElementById('stat-rps').textContent = st.rps ?? 0;
        document.getElementById('stat-workers').textContent = st.workers ?? 0;
        document.getElementById('stat-courses').textContent = (st.courses || []).length;
        document.getElementById('stat-uptime').textContent = '运行时间: ' + formatUptime(data.uptime);

        stopAllBtn.disabled = !st.running;

        if (st.error) {
          errAlert.style.display = 'block';
          errAlert.textContent = '任务已熔断停止 [' + st.error.code + ']: ' + st.error.message;
        } else {
          errAlert.style.display = 'none';
        }

        renderCourses(st.courses || [], st.running);
        renderLogs(data.logs || []);
      } catch (_err) {
        badge.className = 'badge offline';
        connText.textContent = '本地服务已断开';
        stopAllBtn.disabled = true;
      }
    }

    poll();
    setInterval(poll, 1000);
  </script>
</body>
</html>`;
}

module.exports = {
  renderDashboardHtml,
};
