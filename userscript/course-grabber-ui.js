// @version      0.7
// @compatible   course-grabber.user.js >= 0.7.0
// @description  Google Material Design 3 (Light) UI assets & vector icons for XK Automation Assistant.

(function (global) {
    'use strict';

    const ICONS = Object.freeze({
        spark: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>`,
        calendar: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
        refresh: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
        close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        drag: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>`,
        trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
        pause: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`,
        play: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><polygon points="7 5 19 12 7 19 7 5"/></svg>`,
        check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
        info: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    });

    global.CourseGrabberUIAssets = Object.freeze({
        firstRunNotice: `
        <div style="
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            background: rgba(31, 31, 31, 0.32);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            box-sizing: border-box;
        ">
            <div role="dialog" aria-modal="true" aria-labelledby="grabber-first-run-title" style="
                width: 460px;
                max-width: 100%;
                background: #ffffff;
                color: #1f1f1f;
                border-radius: 24px;
                padding: 24px 28px;
                border: 1px solid #dadce0;
                box-shadow: 0 12px 36px rgba(60, 64, 67, 0.18);
                font-family: 'Google Sans', 'Segoe UI', system-ui, -apple-system, sans-serif;
            ">
                <div id="grabber-first-run-title" style="
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 18px;
                    font-weight: 600;
                    margin-bottom: 12px;
                    color: #1f1f1f;
                ">
                    <span style="display:inline-flex;padding:6px;border-radius:10px;background:#d3e3fd;color:#0b57d0;">${ICONS.spark}</span>
                    选课自动化研究助手 · 使用说明
                </div>

                <div style="
                    font-size: 13.5px;
                    line-height: 1.7;
                    color: #444746;
                ">
                    <p style="margin:0 0 8px;">本工具仅用于<b>浏览器状态同步与受控并发调度技术研究</b>，使用前请确认本地启动器已运行（<code>127.0.0.1:30522</code>）。</p>
                    <ul style="padding-left: 20px; margin: 8px 0;">
                        <li><b>自动识别会话</b>：进入选课轮次页面即可自动读取会话；也可以点击每行左侧的 <b>「+ 候选」</b> 添加课程。</li>
                        <li><b>人工图形验证</b>：本工具<b>绝不自动破解验证码</b>。当课程出现余量触发验证时，会自动弹出原生的图形滑块供您本人手动完成。</li>
                        <li><b>防滥用护栏</b>：内置单课并发上限（≤ 3）与礼貌轮询限频保护，请勿多开标签页干扰会话。</li>
                    </ul>
                </div>

                <button id="grabber-first-run-confirm" style="
                    width: 100%;
                    margin-top: 16px;
                    padding: 10px 20px;
                    border: none;
                    border-radius: 999px;
                    background: #0b57d0;
                    color: #ffffff;
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                ">
                    我已知晓，开始体验
                </button>
            </div>
        </div>
    `,
        timetable: `
                <div class="grabber-header">
                    <span class="grabber-title"><span class="brand-badge">${ICONS.calendar}</span> 课程时间预览</span>
                    <div class="timetable-legend"><span class="timetable-selected">已选</span><span class="timetable-intended">候选</span><span class="timetable-conflict">冲突</span></div>
                    <div class="timetable-actions">
                        <button class="grabber-icon-btn" data-action="refresh" title="刷新课表" aria-label="刷新课程表">${ICONS.refresh}</button>
                        <button class="grabber-icon-btn" data-action="close" title="关闭" aria-label="关闭课程表">${ICONS.close}</button>
                    </div>
                </div>
                <div class="timetable-grid"></div>
                <div class="timetable-message" role="status" aria-live="polite"></div>
                ${['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(edge => `<div class="timetable-resize" data-edge="${edge}"></div>`).join('')}
            `,
        panel: `
                <div class="grabber-header">
                    <span class="grabber-title">
                        <span class="brand-badge">${ICONS.spark}</span>
                        <span>选课研究助手</span>
                        <button id="timetable-btn" class="grabber-icon-btn" title="打开课程时间表" aria-label="打开课程表" aria-expanded="false" aria-haspopup="dialog" aria-controls="grabber-timetable">${ICONS.calendar}</button>
                    </span>
                    <span id="header-student-id" class="header-student-id" title="当前会话 ID" style="display: none;"></span>
                </div>
                <div class="grabber-body">
                    <div id="version-update-banner" class="update-banner" style="display: none;">
                        <span>检测到新版本脚本</span>
                        <a href="http://127.0.0.1:30522/userscript/course-grabber.user.js" target="_blank" rel="noopener">一键同步</a>
                    </div>
                    <div class="grabber-slider-group">
                        <label for="concurrency-slider" id="concurrency-num">并发上限</label>
                        <div class="concurrency-range">
                            <input type="range" id="concurrency-slider" min="1" max="3" value="2">
                            <span id="concurrency-value" class="concurrency-tooltip" aria-hidden="true">2</span>
                        </div>
                        <div class="rps-display" title="受控调度速率">
                            <span class="grabber-metric">RPS <span id="rps-value">0</span></span>
                            <span class="grabber-metric">协程 <span id="workers-value">0</span></span>
                        </div>
                    </div>
                    <ul id="course-list" aria-label="候选课程列表"></ul>
                    <div class="grabber-sub-actions">
                        <button id="import-btn" class="btn-secondary" title="导入当前表格可见课程">导入本页</button>
                        <button id="reset-btn" class="btn-secondary" title="重新同步当前页面会话">同步会话</button>
                        <button id="clear-btn" class="btn-secondary danger" title="清空候选课程列表">清空列表</button>
                    </div>
                    <div class="grabber-actions">
                        <button id="grab-btn" class="btn-start">启动受控调度</button>
                    </div>
                    <div class="grabber-controls">
                        <span class="hint-icon">${ICONS.info}</span>
                        <span id="captcha-mode-hint">免验检测余量 · 遇滑块自动挂起等您手划</span>
                    </div>
                </div>
            `,
        styles: `
                #grabber-panel, #grabber-timetable {
                    position: fixed;
                    top: 76px;
                    right: 20px;
                    width: 328px;
                    background: #ffffff;
                    color: #1f1f1f;
                    border: 1px solid #dadce0;
                    border-radius: 22px;
                    box-shadow: 0 4px 20px rgba(60, 64, 67, 0.12), 0 1px 3px rgba(60, 64, 67, 0.08);
                    z-index: 9999;
                    font-family: "Google Sans", "Segoe UI", system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
                    font-size: 13.5px;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }
                #grabber-timetable {
                    top: 76px;
                    left: max(12px, calc(50vw - 340px));
                    right: auto;
                    width: min(660px, calc(100vw - 24px));
                    min-width: min(400px, calc(100vw - 24px));
                    height: min(650px, calc(100dvh - 92px));
                    max-width: calc(100vw - 24px);
                    max-height: calc(100dvh - 24px);
                    box-sizing: border-box;
                }
                #grabber-timetable[hidden] { display: none; }
                #grabber-timetable:not([hidden]) { animation: timetable-enter 0.18s cubic-bezier(0.2, 0, 0, 1); }
                @keyframes timetable-enter { from { opacity: 0; transform: translateY(6px) scale(0.985); } to { opacity: 1; transform: none; } }

                .grabber-header {
                    padding: 12px 16px;
                    background: #f8fafd;
                    border-bottom: 1px solid #e8eaed;
                    color: #1f1f1f;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    cursor: move;
                    user-select: none;
                }
                .grabber-title {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    font-weight: 600;
                    font-size: 14px;
                    color: #1f1f1f;
                }
                .brand-badge {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 26px;
                    height: 26px;
                    border-radius: 8px;
                    background: #d3e3fd;
                    color: #0b57d0;
                }
                .grabber-icon-btn {
                    border: 0;
                    border-radius: 999px;
                    width: 28px;
                    height: 28px;
                    padding: 0;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    background: transparent;
                    color: #444746;
                    cursor: pointer;
                    transition: background 0.15s ease, color 0.15s ease;
                }
                .grabber-icon-btn:hover:not(:disabled) {
                    background: #e8f0fe;
                    color: #0b57d0;
                }
                .grabber-icon-btn:focus-visible { outline: 2px solid #0b57d0; outline-offset: 2px; }

                .header-student-id {
                    font-size: 11.5px;
                    font-weight: 500;
                    background: #d3e3fd;
                    color: #041e49;
                    padding: 3px 10px;
                    border-radius: 999px;
                    font-variant-numeric: tabular-nums;
                }

                .grabber-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 11px; }

                .update-banner {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: #e8f0fe;
                    color: #041e49;
                    padding: 6px 12px;
                    border-radius: 12px;
                    font-size: 12px;
                }
                .update-banner a {
                    color: #0b57d0;
                    font-weight: 600;
                    text-decoration: none;
                }
                .update-banner a:hover { text-decoration: underline; }

                .grabber-slider-group { display: flex; align-items: center; gap: 10px; padding: 2px 0; }
                #concurrency-num { flex-shrink: 0; font-size: 12px; font-weight: 500; color: #444746; white-space: nowrap; }
                .concurrency-range { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; height: 22px; --thumb-size: 16px; }
                #concurrency-slider { appearance: none; width: 100%; margin: 0; height: 4px; border-radius: 999px; background: #d3e3fd; cursor: pointer; }
                #concurrency-slider::-webkit-slider-thumb { appearance: none; width: var(--thumb-size); height: var(--thumb-size); border: 2px solid #ffffff; border-radius: 50%; background: #0b57d0; box-shadow: 0 1px 3px rgba(11, 87, 208, 0.35); }
                #concurrency-slider::-moz-range-thumb { box-sizing: border-box; width: var(--thumb-size); height: var(--thumb-size); border: 2px solid #ffffff; border-radius: 50%; background: #0b57d0; box-shadow: 0 1px 3px rgba(11, 87, 208, 0.35); }
                #concurrency-slider:focus-visible { outline: 2px solid #0b57d0; outline-offset: 4px; }
                .concurrency-tooltip { position: absolute; bottom: calc(100% + 5px); left: calc(var(--range-progress, 0) * (100% - var(--thumb-size)) + var(--thumb-size) / 2); padding: 2px 8px; border-radius: 999px; background: #0b57d0; color: #ffffff; font-size: 11px; font-weight: 500; line-height: 16px; font-variant-numeric: tabular-nums; pointer-events: none; opacity: 0; transform: translate(-50%, 4px) scale(.92); transition: opacity .15s ease, transform .15s ease; }
                .concurrency-range:hover .concurrency-tooltip, #concurrency-slider:focus-visible + .concurrency-tooltip, #concurrency-slider:active + .concurrency-tooltip { opacity: 1; transform: translate(-50%, 0) scale(1); }

                .rps-display {
                    display: grid;
                    box-sizing: border-box;
                    flex: 0 0 84px;
                    min-width: 0;
                    overflow: hidden;
                    padding: 4px 10px;
                    border-radius: 999px;
                    background: #f0f4f9;
                    color: #444746;
                    font-size: 11px;
                    line-height: 16px;
                }
                .grabber-metric { grid-area: 1 / 1; display: flex; align-items: center; justify-content: space-between; gap: 6px; white-space: nowrap; animation: grabber-metric-cycle 6s ease-in-out infinite; }
                .grabber-metric:nth-child(2) { animation-delay: -3s; }
                #rps-value, #workers-value { color: #0b57d0; font-weight: 600; font-variant-numeric: tabular-nums; }
                @keyframes grabber-metric-cycle {
                    0%, 42%, 100% { opacity: 1; transform: translateY(0); }
                    50% { opacity: 0; transform: translateY(-10px); }
                    50.01%, 92% { opacity: 0; transform: translateY(10px); }
                }

                #course-list { list-style: none; padding: 0; margin: 0; max-height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; scrollbar-width: thin; scrollbar-color: #dadce0 transparent; }
                #course-list::-webkit-scrollbar { width: 5px; }
                #course-list::-webkit-scrollbar-thumb { background-color: #dadce0; border-radius: 999px; }
                #course-list li {
                    position: relative;
                    display: flex;
                    align-items: center;
                    padding: 9px 12px;
                    border: 1px solid #e8eaed;
                    border-radius: 14px;
                    background: #f8fafd;
                    transition: background 0.15s ease, border-color 0.15s ease;
                }
                #course-list li:hover { background: #f0f4f9; border-color: #d3e3fd; }
                #course-list li.course-paused { opacity: 0.65; background: #f4f5f7; }
                #course-list li.course-dragging { opacity: 0.4; }
                #course-list li.course-drag-over-before::before,
                #course-list li.course-drag-over-after::after { content: ''; position: absolute; left: 8px; right: 8px; height: 2px; background: #0b57d0; border-radius: 2px; pointer-events: none; }
                #course-list li.course-drag-over-before::before { top: -4px; }
                #course-list li.course-drag-over-after::after { bottom: -4px; }

                .course-drag-handle { flex-shrink: 0; margin-right: 8px; color: #8e918f; cursor: grab; user-select: none; display: inline-flex; align-items: center; }
                .course-drag-handle:active { cursor: grabbing; color: #0b57d0; }
                #course-list li.course-conflict { border-color: #fbbc04; background: #fef7e0; }

                .course-main { flex-grow: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
                .course-title { font-weight: 500; color: #1f1f1f; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .course-teachers { font-size: 11.5px; color: #5f6368; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

                .course-status-pill {
                    width: 26px;
                    height: 26px;
                    border-radius: 999px;
                    border: none;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0;
                    transition: transform 0.15s ease, background 0.15s ease;
                }
                .course-status-pill:not(:disabled) { cursor: pointer; }
                .course-status-pill:not(:disabled):hover { transform: scale(1.08); }
                .status-running { background: #d3e3fd; color: #0b57d0; animation: m3-pulse 2s infinite; }
                .status-success { background: #c4eed0; color: #0f5223; }
                .status-paused { background: #e8eaed; color: #444746; }
                @keyframes m3-pulse { 0% { box-shadow: 0 0 0 0 rgba(11, 87, 208, 0.28); } 70% { box-shadow: 0 0 0 6px rgba(11, 87, 208, 0); } 100% { box-shadow: 0 0 0 0 rgba(11, 87, 208, 0); } }

                .course-actions {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    flex-shrink: 0;
                }
                .course-actions .virtual-cost-pill {
                    width: auto;
                    height: 22px;
                    padding: 0 8px;
                    border-radius: 999px;
                    font-size: 11px;
                    font-weight: 500;
                    background: #e8f0fe;
                    color: #0b57d0;
                    font-variant-numeric: tabular-nums;
                }
                .course-actions .virtual-cost-pill:hover {
                    background: #d3e3fd;
                    color: #041e49;
                }
                .course-actions button {
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    color: #5f6368;
                    width: 28px;
                    height: 28px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 999px;
                    transition: background 0.15s ease, color 0.15s ease;
                }
                .course-actions button[data-action="delete"]:hover { background: #f9dedc; color: #b3261e; }

                .grabber-sub-actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
                .btn-secondary {
                    padding: 7px 0;
                    border: 1px solid #dadce0;
                    border-radius: 999px;
                    cursor: pointer;
                    background: #ffffff;
                    color: #1f1f1f;
                    font-size: 12px;
                    font-weight: 500;
                    transition: background 0.15s ease, border-color 0.15s ease;
                }
                .btn-secondary:hover:not(:disabled) { background: #f0f4f9; border-color: #c2d7fa; }
                .btn-secondary.danger:hover:not(:disabled) { background: #f9dedc; color: #b3261e; border-color: #f2b8b5; }

                .btn-start {
                    width: 100%;
                    padding: 11px 16px;
                    font-size: 14px;
                    font-weight: 500;
                    letter-spacing: 0.2px;
                    background: #0b57d0;
                    color: #ffffff;
                    border: none;
                    border-radius: 999px;
                    cursor: pointer;
                    transition: background 0.15s ease, box-shadow 0.15s ease;
                }
                .btn-start:hover:not(:disabled) { background: #0842a0; box-shadow: 0 1px 4px rgba(11, 87, 208, 0.35); }
                .btn-start.grabbing { background: #f9dedc; color: #8c1d18; font-weight: 600; }
                .btn-start.grabbing:hover:not(:disabled) { background: #f2b8b5; box-shadow: none; }
                button:disabled { cursor: not-allowed; opacity: 0.45; }

                .btn-secondary.important-hint { border-color: #fbbc04; background: #fef7e0; color: #b06000; }

                .grabber-controls {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 11.5px;
                    color: #5f6368;
                    padding-top: 2px;
                }
                .hint-icon { display: inline-flex; color: #0b57d0; flex-shrink: 0; }

                /* Timetable Styles */
                .timetable-actions { display: flex; gap: 4px; }
                #grabber-timetable .grabber-header { flex-shrink: 0; gap: 8px; flex-wrap: wrap; }
                .timetable-legend { display: flex; gap: 6px; margin-left: auto; font-size: 11px; }
                .timetable-legend span { padding: 2px 10px; border-radius: 999px; font-weight: 500; }
                .timetable-selected { color: #0f5223; background: #c4eed0; border: 1px solid #a8dab5; }
                .timetable-intended { color: #041e49; background: #d3e3fd; border: 1px dashed #7cacf8; }
                .timetable-conflict { border: 1px solid #fbbc04; background: #fef7e0; color: #b06000; }
                .timetable-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(var(--days, 5), minmax(0, 1fr)); gap: 6px; margin-top: 12px; padding: 0 14px; overflow-y: auto; scrollbar-width: thin; }
                .timetable-day { display: grid; min-width: 0; min-height: 364px; grid-template-rows: repeat(5, minmax(0, 1fr)) 7px repeat(5, minmax(0, 1fr)) 7px repeat(4, minmax(0, 1fr)); }
                .timetable-cell { grid-column: 1; background: #f8fafd; border-bottom: 1px solid #edf2fa; }
                .timetable-cell:first-child { border-radius: 8px 8px 0 0; }
                .timetable-cell:last-of-type { border-radius: 0 0 8px 8px; }
                .timetable-course { grid-column: 1; z-index: 1; min-width: 0; min-height: 0; margin: 2px 0; padding: 3px 6px; border-radius: 8px; font: inherit; text-align: left; cursor: default; display: flex; flex-direction: column; justify-content: center; overflow: hidden; box-sizing: border-box; }
                .timetable-course span, .timetable-course small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; width: 100%; line-height: 1.35; }
                .timetable-course span { font-size: 11px; font-weight: 600; }
                .timetable-course small { font-size: 9.5px; opacity: 0.8; }
                .timetable-message { flex: 0 0 auto; min-height: 14px; padding: 10px 16px 12px; font-size: 11px; color: #5f6368; }
                .timetable-resize { position: absolute; z-index: 3; touch-action: none; }
                .timetable-resize[data-edge="n"], .timetable-resize[data-edge="s"] { left: 10px; right: 10px; height: 5px; cursor: ns-resize; }
                .timetable-resize[data-edge="e"], .timetable-resize[data-edge="w"] { top: 10px; bottom: 10px; width: 5px; cursor: ew-resize; }
                .timetable-resize[data-edge*="n"] { top: 0; }
                .timetable-resize[data-edge*="s"] { bottom: 0; }
                .timetable-resize[data-edge*="e"] { right: 0; }
                .timetable-resize[data-edge*="w"] { left: 0; }
                .timetable-resize[data-edge="ne"], .timetable-resize[data-edge="sw"] { width: 10px; height: 10px; cursor: nesw-resize; }
                .timetable-resize[data-edge="nw"], .timetable-resize[data-edge="se"] { width: 10px; height: 10px; cursor: nwse-resize; }

                /* Hover Card */
                .course-hover-card {
                    position: fixed;
                    z-index: 10000;
                    width: max-content;
                    max-width: 320px;
                    padding: 14px 16px;
                    border: 1px solid #dadce0;
                    border-radius: 16px;
                    background: #ffffff;
                    box-shadow: 0 6px 24px rgba(60, 64, 67, 0.14);
                    color: #1f1f1f;
                    font-size: 12px;
                    line-height: 1.55;
                    pointer-events: none;
                    opacity: 0;
                    transform: translateY(6px);
                    transition: opacity 0.14s ease, transform 0.14s ease;
                }
                .course-hover-card.show { opacity: 1; transform: translateY(0); }
                .course-hover-card.hover-timetable { width: 460px; max-width: calc(100vw - 44px); max-height: calc(100dvh - 44px); overflow: auto; }
                .hover-timetable .hover-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 18px; }
                .hover-timetable .hover-row { min-width: 0; }
                .hover-timetable .hover-value { min-width: 0; overflow-wrap: anywhere; }
                .hover-timetable .hover-wide { grid-column: 1 / -1; }
                .hover-timetable .hover-bottom { display: flex; align-items: flex-start; gap: 12px; margin-top: 8px; padding-top: 8px; border-top: 1px solid #edf2fa; }
                .course-hover-card.hover-timetable .hover-schedule { flex: 1; min-width: 0; margin: 0; padding: 0; border: 0; overflow-wrap: anywhere; }
                .course-hover-card .hover-conflict { width: fit-content; max-width: 240px; box-sizing: border-box; margin-top: 10px; padding: 8px 10px; border-radius: 10px; background: #fef7e0; color: #b06000; font-size: 12px; line-height: 1.5; }
                .hover-title { font-size: 13.5px; font-weight: 600; color: #1f1f1f; margin-bottom: 8px; }
                .hover-row { margin-bottom: 4px; display: flex; align-items: baseline; }
                .hover-key { color: #5f6368; width: 62px; flex-shrink: 0; font-size: 11px; }
                .hover-value { flex-grow: 1; font-weight: 500; }
                .hover-schedule { margin-top: 8px; padding-top: 8px; border-top: 1px solid #edf2fa; }
                .hover-schedule .hover-key { display: block; margin-bottom: 4px; }
                .hover-schedule-items { color: #444746; font-weight: 500; }
            `,

        conflictHint: '时间冲突的候选课可同时加入列表。<br>当其中一门完成选课后，与之冲突的备选课程将自动暂停。',
        timetableDay(day, blocks, courses, conflicts, weekdayLabels, row, escapeHtml) {
            return `<div class="timetable-day" aria-label="${weekdayLabels[day]}">
                ${Array.from({length: 14}, (_, i) => `<div class="timetable-cell" style="grid-row:${row(i + 1)}" aria-hidden="true"></div>`).join('')}
                ${blocks.map(entry => {
                const course = courses[entry.index];
                const conflict = conflicts.get(Number(course.lessonAssoc))?.length;
                const name = course.courseName || course.lessonNameZh || `Lesson ${course.lessonAssoc}`;
                const code = course.lessonCode || course.courseCode || '待同步';
                const label = `${name} ${code}，${weekdayLabels[day]} ${entry.start}~${entry.end}节，${course.timetableSelected ? '已选' : '候选'}${conflict ? '，存在冲突' : ''}`;
                return `<button class="timetable-course ${course.timetableSelected ? 'timetable-selected' : 'timetable-intended'}${conflict ? ' timetable-conflict' : ''}"
                        data-course-index="${entry.index}" aria-label="${escapeHtml(label)}"
                        style="grid-row:${row(entry.start)} / ${row(entry.end) + 1}; width:calc(${100 / entry.lanes}% - 4px); margin-left:calc(${entry.lane * 100 / entry.lanes}% + 2px)">
                        <span>${escapeHtml(name)}</span><small>${escapeHtml(code)}</small>
                    </button>`;
            }).join('')}
            </div>`;
        },
        courseHoverCard(course, conflicts, timetable, escapeHtml, uniqueNonEmpty) {
            const courseCode = course.courseCode || course.lessonCode || '待同步';
            const teacherText = Array.isArray(course.teacherNames) && course.teacherNames.length > 0
                ? course.teacherNames.join('、')
                : (course.lessonCode ? '暂无安排' : '待获取');
            const creditText = course.credits === null || course.credits === undefined ? '待同步' : String(course.credits);
            const campusText = course.campus || '待同步';
            const limitText = course.limitCount === null || course.limitCount === undefined ? '待同步' : String(course.limitCount);
            const remarkText = course.selectionRemark || '无';
            const extraTags = [];
            if (course.virtualCost !== null && course.virtualCost !== undefined) {
                extraTags.push(`意愿值: ${course.virtualCost}`);
            }
            if (course.substitutedCourseAssoc || course.courseSubstitutePoolAssoc) {
                extraTags.push('替代/重修关联');
            }
            if (course.coursePackAssoc) {
                const packCount = Array.isArray(course.packDtos) ? course.packDtos.length : 1;
                extraTags.push(`打包选课(${packCount}门)`);
            }
            const scheduleDetails = Array.isArray(course.scheduleSummary) && course.scheduleSummary.length > 0
                ? course.scheduleSummary.slice(0, 4).map(item => escapeHtml(item)).join('<br>')
                : '待获取';
            return `
                <div class="hover-title">${escapeHtml(course.courseName)}</div>
                <div class="hover-fields">
                <div class="hover-row"><div class="hover-key">课程 ID</div><div class="hover-value">${escapeHtml(course.lessonAssoc)}</div></div>
                <div class="hover-row"><div class="hover-key">代码</div><div class="hover-value">${escapeHtml(courseCode)}</div></div>
                <div class="hover-row"><div class="hover-key">教师</div><div class="hover-value">${escapeHtml(teacherText)}</div></div>
                <div class="hover-row"><div class="hover-key">学分</div><div class="hover-value">${escapeHtml(creditText)}</div></div>
                <div class="hover-row"><div class="hover-key">校区</div><div class="hover-value">${escapeHtml(campusText)}</div></div>
                <div class="hover-row"><div class="hover-key">容量</div><div class="hover-value">${escapeHtml(limitText)}</div></div>
                ${extraTags.length ? `<div class="hover-row hover-wide"><div class="hover-key">附加参数</div><div class="hover-value">${escapeHtml(extraTags.join(' · '))}</div></div>` : ''}
                ${timetable ? [
                ['教学班', course.lessonCode], ['总学时', course.totalPeriod],
                ['授课语言', course.teachLang?.nameZh || course.teachLang?.nameEn],
                ['考核方式', course.examMode?.nameZh || course.examMode?.nameEn],
                ['开课院系', course.openDepartment?.nameZh || course.openDepartment?.nameEn],
                ['课程类别', course.courseTableType?.nameZh || course.courseTableType?.nameEn],
            ].map(([key, value]) => `<div class="hover-row"><div class="hover-key">${key}</div><div class="hover-value">${escapeHtml(value ?? '待同步')}</div></div>`).join('') : ''}
                ${timetable && course.examDate ? `<div class="hover-row hover-wide"><div class="hover-key">考试时间</div><div class="hover-value">${escapeHtml(course.examDate)}</div></div>` : ''}
                <div class="hover-row hover-wide"><div class="hover-key">备注</div><div class="hover-value">${escapeHtml(remarkText)}</div></div>
                </div>
                <div class="hover-bottom">
                <div class="hover-schedule"><div class="hover-key">${timetable ? '时间 / 地点' : '时间'}</div><div class="hover-schedule-items">${timetable
                ? escapeHtml(course.dateTimePlace) || uniqueNonEmpty((course.schedule || []).map(item => item.dateTimePlace)).map(escapeHtml).join('<br>') || (course.scheduleSummary || []).map(escapeHtml).join('<br>') || '待获取'
                : scheduleDetails}</div></div>
                ${conflicts.length ? `<div class="hover-conflict">提示：与 ${conflicts.map(item => escapeHtml(item.lessonNameZh)).join('、')} 时间冲突</div>` : ''}
                </div>
            `;
        },
        courseListItem(course, index, isGrabbing, escapeHtml) {
            const courseName = course.courseName || `ID: ${course.lessonAssoc}`;
            const teachersText = course.teacherNames && course.teacherNames.length > 0
                ? course.teacherNames.join('、')
                : (course.lessonCode ? '暂无授课教师信息' : '教师信息同步中');
            let rightContent;
            if (isGrabbing) {
                const statusClass = course.status === 'success' ? 'status-success' : (course.isPaused ? 'status-paused' : 'status-running');
                const statusText = course.status === 'success' ? '已完成' : (course.isPaused ? '点击恢复' : '运行中（点击暂停）');
                const statusIcon = course.status === 'success' ? ICONS.check : (course.isPaused ? ICONS.play : ICONS.pause);
                const disabledAttr = course.status === 'success' ? 'disabled' : '';
                const actionLabel = course.status === 'success' ? `${courseName}：已完成` : `${course.isPaused ? '恢复' : '暂停'} ${courseName}`;
                rightContent = `<button class="course-status-pill ${statusClass}" data-index="${index}" data-action="toggle-pause" title="${escapeHtml(statusText)}" aria-label="${escapeHtml(actionLabel)}" ${disabledAttr}>${statusIcon}</button>`;
            } else {
                const showVirtualPill = Boolean(course.showVirtualCost || (course.virtualCost !== null && course.virtualCost !== undefined));
                const costVal = course.virtualCost ?? 0;
                const virtualBtn = showVirtualPill
                    ? `<button class="virtual-cost-pill" data-index="${index}" data-action="edit-virtual-cost" title="设置意愿值" aria-label="设置 ${escapeHtml(courseName)} 意愿值">意愿 ${escapeHtml(costVal)}</button>`
                    : '';
                rightContent = `<div class="course-actions">${virtualBtn}<button data-index="${index}" data-action="delete" title="移除" aria-label="移除 ${escapeHtml(courseName)}">${ICONS.trash}</button></div>`;
            }
            return `
                ${isGrabbing ? '' : `<span class="course-drag-handle" draggable="true" title="上下拖动调整优先级" aria-label="拖动 ${escapeHtml(courseName)} 排序">${ICONS.drag}</span>`}
                <div class="course-main">
                    <div class="course-title" title="${escapeHtml(courseName)}">${escapeHtml(courseName)}</div>
                    <div class="course-teachers" title="${escapeHtml(teachersText)}">${escapeHtml(teachersText)}</div>
                </div>
                ${rightContent}
            `;
        },
    });
})(globalThis);
