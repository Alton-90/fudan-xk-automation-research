// ==UserScript==
// @name         复旦选课自动化研究助手 (XK Automation Lab)
// @namespace    https://github.com/Alton-90/fudan-xk-automation-research
// @version      0.7.0
// @description  浏览器状态同步与受控并发调度技术研究示例（内置防滥用限频护栏，图形验证由用户本人手动完成）
// @author       Alton-90 (Derived from LinearSakana/fudan-xk-automation under AGPL-3.0)
// @license      AGPL-3.0-only
// @match        *://xk.fudan.edu.cn/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=fudan.edu.cn
// @updateURL    https://raw.githubusercontent.com/Alton-90/fudan-xk-automation-research/main/userscript/course-grabber.user.js
// @downloadURL  https://raw.githubusercontent.com/Alton-90/fudan-xk-automation-research/main/userscript/course-grabber.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

/* === BEGIN_UI_ASSETS === */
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
/* === END_UI_ASSETS === */

(function () {
    'use strict';

    const UI_ASSETS = globalThis.CourseGrabberUIAssets;
    if (!UI_ASSETS) throw new Error('UI配置文件加载失败');

    // --- 全局配置 ---
    const SERVER_BASE_URL = 'http://127.0.0.1:30522';
    const CDN_HOST = 'cdn-fudan.demo.supwisdom.com';
    const LOCAL_CDN_PROXY = `${SERVER_BASE_URL}/cdn-proxy`;
    const CDN_FALLBACK_TIMEOUT_MS = 3500;

    // --- 防白屏智能 CDN 容灾加速（原生直连优先；仅当树维 CDN 超时/失败且本地服务在线时无感回退本地代理，未启动本地服务时绝不白屏） ---
    const CdnBooster = {
        localProxyHealthy: null,
        cdnDegraded: false,
        probePromise: null,
        rewriteUrl(url) {
            if (typeof url !== 'string' || !url.includes(CDN_HOST)) return url;
            return url.replace(/^https?:\/\/cdn-fudan\.demo\.supwisdom\.com/i, LOCAL_CDN_PROXY);
        },
        shouldProxyRuntimeRequests() {
            return Boolean(this.cdnDegraded && this.localProxyHealthy === true);
        },
        markLocalServerHealthy(healthy) {
            this.localProxyHealthy = Boolean(healthy);
        },
        probeLocalServer() {
            if (this.localProxyHealthy === true) return Promise.resolve(true);
            if (this.probePromise) return this.probePromise;
            const origFetch = this._origFetch || window.fetch;
            if (typeof origFetch !== 'function') return Promise.resolve(false);
            const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), 700) : null;
            this.probePromise = origFetch
                .call(window, `${SERVER_BASE_URL}/status`, ctrl ? { signal: ctrl.signal } : undefined)
                .then((res) => {
                    const ok = Boolean(res && res.ok);
                    this.localProxyHealthy = ok;
                    return ok;
                })
                .catch(() => {
                    this.localProxyHealthy = false;
                    return false;
                })
                .finally(() => {
                    if (timer) clearTimeout(timer);
                    this.probePromise = null;
                });
            return this.probePromise;
        },
        async fallbackElementToLocalProxy(el, origUrl) {
            if (!el || !el.isConnected || el.dataset.grabberProxied) return;
            this.cdnDegraded = true;
            const healthy = await this.probeLocalServer();
            if (!healthy || !el.isConnected || el.dataset.grabberProxied) return;
            const nextUrl = this.rewriteUrl(origUrl);
            if (nextUrl === origUrl) return;
            el.dataset.grabberProxied = '1';
            if (el.tagName === 'LINK') {
                const clone = el.cloneNode(true);
                clone.setAttribute('href', nextUrl);
                clone.dataset.grabberProxied = '1';
                el.replaceWith(clone);
            } else if (el.tagName === 'SCRIPT') {
                const replacement = document.createElement('script');
                replacement.src = nextUrl;
                replacement.async = false;
                replacement.dataset.grabberProxied = '1';
                el.replaceWith(replacement);
            } else if (el.tagName === 'IMG') {
                el.setAttribute('src', nextUrl);
            }
        },
        guardElement(el) {
            if (!el || el.nodeType !== 1 || el.dataset.grabberGuarded || el.dataset.grabberProxied) return;
            const tag = el.tagName;
            if (tag === 'LINK') {
                const href = el.getAttribute('href');
                if (!href || !href.includes(CDN_HOST)) return;
                const rel = (el.getAttribute('rel') || '').toLowerCase();
                if (rel !== 'stylesheet') return;
                el.dataset.grabberGuarded = '1';
                const timer = setTimeout(() => {
                    if (!el.sheet) this.fallbackElementToLocalProxy(el, href);
                }, CDN_FALLBACK_TIMEOUT_MS);
                el.addEventListener('load', () => clearTimeout(timer), { once: true });
                el.addEventListener('error', () => {
                    clearTimeout(timer);
                    this.fallbackElementToLocalProxy(el, href);
                }, { once: true });
            } else if (tag === 'SCRIPT') {
                const src = el.getAttribute('src');
                if (!src || !src.includes(CDN_HOST)) return;
                el.dataset.grabberGuarded = '1';
                let loaded = false;
                const timer = setTimeout(() => {
                    if (!loaded) this.fallbackElementToLocalProxy(el, src);
                }, CDN_FALLBACK_TIMEOUT_MS);
                el.addEventListener('load', () => {
                    loaded = true;
                    clearTimeout(timer);
                }, { once: true });
                el.addEventListener('error', () => {
                    clearTimeout(timer);
                    this.fallbackElementToLocalProxy(el, src);
                }, { once: true });
            } else if (tag === 'IMG') {
                const src = el.getAttribute('src');
                if (!src || !src.includes(CDN_HOST)) return;
                el.dataset.grabberGuarded = '1';
                el.addEventListener('error', () => this.fallbackElementToLocalProxy(el, src), { once: true });
            }
        },
        init() {
            this._origFetch = typeof window.fetch === 'function' ? window.fetch : null;
            this.probeLocalServer();

            const guardTree = (root) => {
                if (!root || !root.querySelectorAll) return;
                root.querySelectorAll('link[href], script[src], img[src]').forEach(el => this.guardElement(el));
            };
            guardTree(document.documentElement);

            const obs = new MutationObserver((mutations) => {
                for (const m of mutations) {
                    for (const node of m.addedNodes) {
                        if (node.nodeType !== 1) continue;
                        this.guardElement(node);
                        guardTree(node);
                    }
                }
            });
            obs.observe(document.documentElement, { childList: true, subtree: true });

            if (this._origFetch) {
                const origFetch = this._origFetch;
                window.fetch = function (input, init) {
                    if (typeof input === 'string' && input.includes(CDN_HOST)) {
                        return origFetch.call(this, input, init).catch(async (err) => {
                            const healthy = await CdnBooster.probeLocalServer();
                            if (!healthy) throw err;
                            return origFetch.call(this, CdnBooster.rewriteUrl(input), init);
                        });
                    }
                    return origFetch.call(this, input, init);
                };
            }
        },
    };
    CdnBooster.init();

    const STORAGE_KEY = 'fudan_course_grabber_state';
    const FIRST_RUN_NOTICE_KEY = 'first_run_notice_m3_v1';
    const CURRENT_SCRIPT_VERSION = '0.7.0';
    const MAX_CONCURRENCY = 3;
    const MAX_COURSES = 15; // 与服务端防滥用硬上限严格对齐
    const STATE = {
        courses: [], // 课程可处于如下状态： 'pending' | 'paused' | 'success' | 'selected'
        selectedCourses: [],
        courseConflicts: new Map(), // lessonAssoc -> Array<{ lessonAssoc, lessonNameZh }>
        studentId: '',
        turnId: '',
        enableVirtualWallet: false, // 当前选课轮次是否开启意愿值竞价
        sessionExpired: false,
        headers: {}, // 从选课请求捕获并复用的 HTTP headers
        isGrabbing: false,
        waitingManualCaptcha: false,
        captchaLessonAssoc: null,
        lastCaptchaPromptId: 0,
        serverScriptVersion: '',
        skipCaptcha: false,
        isImporting: false,
        concurrency: 2, // 每门课受控并发实例数量（上限 3）
        rps: 0,
        workers: 0,
        serverErrorNoticeKey: '', // 服务器错误提示的唯一标识
    };
    const WEEKDAY_LABELS = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];

    function watchDialog() {
        const handledDialogs = new WeakSet();
        const closeSpecificDialog = () => {
            document.querySelectorAll('div.el-dialog[aria-label="选课结果"], div.el-dialog[aria-label="Course enrollment results"], div.el-dialog').forEach((dialog) => {
                if (dialog.getClientRects().length === 0) {
                    handledDialogs.delete(dialog);
                    return;
                }
                if (handledDialogs.has(dialog)) return;

                const titleText = dialog.querySelector('.el-dialog__title')?.textContent?.trim() || '';
                const ariaLabel = dialog.getAttribute('aria-label') || '';
                const isResultDialog =
                    ariaLabel === '选课结果' ||
                    ariaLabel === 'Course enrollment results' ||
                    titleText === '选课结果' ||
                    titleText === 'Course enrollment results';
                if (!isResultDialog) return;

                const result = dialog.querySelector('.el-dialog__body .result-content');
                const resultText = result?.textContent.trim() || '';
                const isAutoClosable =
                    resultText === '可选人数已满，请有余量后再选' ||
                    resultText.includes('可选人数已满') ||
                    resultText.includes('与已选课程时间冲突') ||
                    resultText.includes('和已选课程存在时间冲突');
                if (!isAutoClosable) return;

                const closeButton = Array.from(dialog.querySelectorAll('button.el-button'))
                    .find(button => !button.disabled && ['关闭', '确定', 'Close', 'Confirm'].includes(button.textContent.replace(/\s/g, '')));
                if (!closeButton) return;

                handledDialogs.add(dialog);
                closeButton.click();
            });
        };

        new MutationObserver(closeSpecificDialog).observe(document, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['class', 'style', 'aria-hidden', 'disabled'],
        });
        closeSpecificDialog();
    }

    function escapeHtml(text) {
        if (text === null || text === undefined) return '';
        return String(text).replace(/[&<>"']/g, (ch) => {
            const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;'};
            return map[ch] || ch;
        });
    }

    function uniqueNonEmpty(items) {
        const seen = new Set();
        const result = [];
        (items || []).forEach(item => {
            if (!item && item !== 0) return;
            const key = String(item).trim();
            if (!key || seen.has(key)) return;
            seen.add(key);
            result.push(key);
        });
        return result;
    }

    function normalizeConcurrency(value) {
        const num = Number(value);
        if (!Number.isFinite(num)) return 2;
        return Math.min(MAX_CONCURRENCY, Math.max(1, Math.trunc(num)));
    }

    function normalizeLessonAssoc(value) {
        const num = Number(value);
        if (!Number.isFinite(num)) return null;
        const lessonAssoc = Math.trunc(num);
        return lessonAssoc > 0 ? lessonAssoc : null;
    }

    function normalizeLessonDetails(lesson) {
        const teacherNames = uniqueNonEmpty((lesson.teachers || []).map(t => t.nameZh || t.nameEn));
        const scheduleItems = [];
        (lesson.scheduleGroups || []).forEach((group) => {
            (group.schedules || []).forEach((schedule) => {
                scheduleItems.push({
                    scheduleId: schedule.id ?? null,
                    scheduleGroupId: schedule.scheduleGroupId ?? group.id ?? null,
                    weekdayLabel: WEEKDAY_LABELS[schedule.weekday] || '',
                    weekday: schedule.weekday ?? null,
                    startUnit: schedule.startUnit ?? null,
                    endUnit: schedule.endUnit ?? null,
                    startTime: schedule.startTime ?? null,
                    endTime: schedule.endTime ?? schedule.entTime ?? null,
                    dateTimePlace: group.dateTimePlace?.text || group.dateTimePlace?.textZh || group.dateTimePlace?.textEn || null,
                    weekRange: {
                        startWeek: schedule.startWeek ?? lesson.scheduleStartWeek ?? null,
                        endWeek: schedule.endWeek ?? lesson.scheduleEndWeek ?? null,
                    },
                });
            });
        });
        const scheduleSummary = uniqueNonEmpty(scheduleItems.map((item) => {
            const unitText = item.startUnit !== null && item.endUnit !== null ? `${item.startUnit}~${item.endUnit}节` : '未知节次';
            const weekText = item.weekRange.startWeek !== null && item.weekRange.endWeek !== null ? `${item.weekRange.startWeek}~${item.weekRange.endWeek}周` : '未知周次';
            return `${weekText} ${item.weekdayLabel || '未知星期'} ${unitText}`;
        }));
        const defaultScheduleGroup = (lesson.scheduleGroups || []).find(g => g.default) || (lesson.scheduleGroups || [])[0] || null;
        return {
            lessonAssoc: lesson.id,
            coursePackAssoc: lesson.coursePackAssoc ?? null,
            scheduleGroupAssoc: (lesson.scheduleGroups || []).length > 1 && defaultScheduleGroup?.id ? defaultScheduleGroup.id : undefined,
            lessonCode: lesson.code || null,
            lessonNameZh: lesson.nameZh || lesson.course?.nameZh || null,
            lessonNameEn: lesson.nameEn || null,
            courseId: lesson.course?.id ?? null,
            courseCode: lesson.course?.code || null,
            courseNameZh: lesson.course?.nameZh || null,
            courseNameEn: lesson.course?.nameEn || null,
            courseName: lesson.course?.nameZh || lesson.nameZh || lesson.course?.nameEn || lesson.nameEn || `Lesson ${lesson.id}`,
            teachers: (lesson.teachers || []).map(teacher => ({
                id: teacher.id ?? null,
                nameZh: teacher.nameZh || null,
                nameEn: teacher.nameEn || null,
            })),
            teacherNames,
            teacherText: teacherNames.join('、'),
            campus: lesson.campus?.nameZh || lesson.campus?.nameEn || null,
            credits: lesson.course?.credits ?? null,
            limitCount: lesson.limitCount ?? null,
            selectionRemark: lesson.selectionRemark || null,
            dateTimePlace: lesson.dateTimePlace?.text || lesson.dateTimePlace?.textZh || lesson.dateTimePlace?.textEn || null,
            examDate: lesson.examDate || null,
            totalPeriod: lesson.totalPeriod ?? null,
            department: lesson.course?.department || null,
            openDepartment: lesson.openDepartment || null,
            courseTableType: lesson.course?.courseTableType || null,
            examMode: lesson.examMode || null,
            teachLang: lesson.teachLang || null,
            weekDays: Array.isArray(lesson.weekDays) ? lesson.weekDays : [],
            scheduleStartWeek: lesson.scheduleStartWeek ?? null,
            scheduleEndWeek: lesson.scheduleEndWeek ?? null,
            schedule: scheduleItems,
            scheduleSummary,
        };
    }

    function buildCourseConflicts(courses, selectedCourses) {
        const overlaps = (startA, endA, startB, endB) => {
            const values = [startA, endA, startB, endB];
            if (values.some(value => value == null || value === '' || !Number.isFinite(Number(value)))) return false;
            return Number(startA) <= Number(endB) && Number(startB) <= Number(endA);
        };
        const schedulesOverlap = (a, b) => (a.schedule || []).some(left =>
            (b.schedule || []).some(right => {
                if (!left.weekday || Number(left.weekday) !== Number(right.weekday)) return false;
                const leftWeeks = left.weekRange || {};
                const rightWeeks = right.weekRange || {};
                if (leftWeeks.endWeek != null && rightWeeks.startWeek != null && Number(leftWeeks.endWeek) < Number(rightWeeks.startWeek)) return false;
                if (rightWeeks.endWeek != null && leftWeeks.startWeek != null && Number(rightWeeks.endWeek) < Number(leftWeeks.startWeek)) return false;
                return overlaps(left.startUnit, left.endUnit, right.startUnit, right.endUnit);
            })
        );
        const isSportsCourse = course => (course.courseTableType?.nameZh || '').includes('通识教育专项教育课程：体育');  // 一学期只能修一门体育课
        const candidates = new Map([...courses, ...selectedCourses].map(course => [Number(course.lessonAssoc), course]));
        return new Map([...candidates.values()].map(course => {
            const lessonAssoc = Number(course.lessonAssoc);
            const current = candidates.get(lessonAssoc);
            const conflicts = [];
            for (const [otherId, other] of candidates) {
                if (otherId === lessonAssoc) continue;
                if ((current.courseCode && current.courseCode === other.courseCode)
                    || schedulesOverlap(current, other)
                    || (isSportsCourse(current) && isSportsCourse(other))) {
                    conflicts.push({
                        lessonAssoc: otherId,
                        lessonNameZh: other.lessonNameZh || other.courseName || `Lesson ${otherId}`
                    });
                }
            }
            return [lessonAssoc, conflicts];
        }));
    }

    function rebuildConflicts() {
        STATE.courseConflicts = buildCourseConflicts(STATE.courses, STATE.selectedCourses);
    }

    function isCourseSuccessful(course) {
        return course.status === 'success' || course.status === 'selected';
    }

    function getCoursePayload() {
        const seen = new Set();
        const courses = [];
        STATE.courses.forEach((course) => {
            const lessonAssoc = normalizeLessonAssoc(course.lessonAssoc);
            if (lessonAssoc === null || seen.has(lessonAssoc)) return;
            seen.add(lessonAssoc);
            const item = {
                lessonAssoc,
                isPaused: course.status === 'paused' || course.status === 'selected',
            };
            if (course.scheduleGroupAssoc) item.scheduleGroupAssoc = course.scheduleGroupAssoc;
            if (course.coursePackAssoc != null) item.coursePackAssoc = course.coursePackAssoc;
            if (course.substitutedCourseAssoc != null) item.substitutedCourseAssoc = course.substitutedCourseAssoc;
            if (course.courseSubstitutePoolAssoc != null) item.courseSubstitutePoolAssoc = course.courseSubstitutePoolAssoc;
            if (course.virtualCost !== null && course.virtualCost !== undefined) {
                item.virtualCost = course.virtualCost;
            }
            if (Array.isArray(course.packDtos) && course.packDtos.length > 0) {
                item.packDtos = course.packDtos;
            }
            courses.push(item);
        });
        return courses;
    }

    async function requestApi(path, method = 'GET', payload = null, options = {}) {
        const {
            baseUrl = SERVER_BASE_URL,
            headers = {},
        } = options;
        const url = `${baseUrl}${path}`;
        const hasBody = payload != null && method !== 'GET' && method !== 'HEAD';
        const requestHeaders = new Headers(headers);
        if (hasBody && !requestHeaders.has('Content-Type')) requestHeaders.set('Content-Type', 'application/json');
        const response = await fetch(url, {
            method,
            headers: requestHeaders,
            body: hasBody ? JSON.stringify(payload) : undefined,
        });
        let parsed;
        try {
            parsed = await response.json();
        } catch (cause) {
            const error = new Error(`API 返回了无效 JSON - ${method} ${url} - HTTP ${response.status}`);
            error.cause = cause;
            error.name = 'ProtocolError';
            error.status = response.status;
            throw error;
        }
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
            const error = new Error(`API 响应必须是 JSON 对象 - ${method} ${url} - HTTP ${response.status}`);
            error.name = 'ProtocolError';
            error.status = response.status;
            throw error;
        }
        if (!response.ok) {
            const serverMessage = parsed?.error || parsed?.message;
            const message = [
                serverMessage || 'API 请求失败',
                `${method} ${url}`,
                `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`,
            ].join(' - ');
            const error = new Error(message);
            error.status = response.status;
            error.statusText = response.statusText;
            error.data = parsed;
            error.method = method;
            error.url = url;
            throw error;
        }
        return parsed;
    }

    function showFirstRunNotice() {
        if (localStorage.getItem(FIRST_RUN_NOTICE_KEY)) return;

        const overlay = document.createElement('div');
        overlay.id = 'grabber-first-run-notice';

        overlay.innerHTML = UI_ASSETS.firstRunNotice;

        document.body.appendChild(overlay);

        const confirmButton = document.getElementById('grabber-first-run-confirm');
        const close = () => {
            localStorage.setItem(FIRST_RUN_NOTICE_KEY, '1');
            overlay.remove();
        };
        confirmButton.addEventListener('click', close);
        overlay.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') close();
            if (event.key === 'Tab') {
                event.preventDefault();
                confirmButton.focus();
            }
        });
        confirmButton.focus();
    }

    const Timetable = {
        panel: null,
        courses: [],
        conflicts: new Map(),
        async open() {
            if (!this.panel) this.create();
            if (!this.panel.hidden) return;
            this.panel.hidden = false;
            UI.elements['timetable-btn'].setAttribute('aria-expanded', 'true');
            this.panel.querySelector('[data-action="close"]').focus();
            await this.refresh();
        },
        create() {
            const panel = document.createElement('div');
            panel.id = 'grabber-timetable';
            panel.hidden = true;
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-label', '课程表');
            panel.innerHTML = UI_ASSETS.timetable;
            document.body.appendChild(panel);
            this.panel = panel;
            UI.makeDraggable(panel, panel.querySelector('.grabber-header'));
            panel.querySelector('[data-action="refresh"]').addEventListener('click', () => this.refresh());
            const close = () => {
                panel.hidden = true;
                UI.hideHoverCard();
                UI.elements['timetable-btn'].setAttribute('aria-expanded', 'false');
                UI.elements['timetable-btn'].focus();
            };
            panel.querySelector('[data-action="close"]').addEventListener('click', close);
            panel.addEventListener('keydown', event => {
                if (event.key === 'Escape') close();
            });
            const showDetails = (event) => {
                const block = event.target.closest('[data-course-index]');
                if (!block) return UI.hideHoverCard();
                const index = Number(block.dataset.courseIndex);
                const course = this.courses[index];
                const rect = block.getBoundingClientRect();
                UI.showHoverCard(course, `timetable-${index}`, event.clientX || rect.right, event.clientY || rect.top,
                    this.conflicts.get(Number(course.lessonAssoc)) || [], true, block);
            };
            panel.addEventListener('mousemove', showDetails);
            panel.addEventListener('focusin', showDetails);
            panel.addEventListener('mouseleave', () => UI.hideHoverCard());
            panel.addEventListener('focusout', () => UI.hideHoverCard());
            panel.querySelector('.timetable-grid').addEventListener('scroll', () => UI.hideHoverCard());
            panel.addEventListener('pointerdown', event => {
                const handle = event.target.closest('[data-edge]');
                if (!handle || event.button !== 0) return;
                event.preventDefault();
                UI.hideHoverCard();
                const edge = handle.dataset.edge;
                const rect = panel.getBoundingClientRect();
                const move = e => {
                    const dx = e.clientX - event.clientX, dy = e.clientY - event.clientY;
                    const width = Math.min(window.innerWidth - 16, Math.max(0, rect.width + (edge.includes('w') ? -dx : dx)));
                    const height = Math.min(window.innerHeight - 16, Math.max(280, rect.height + (edge.includes('n') ? -dy : dy)));
                    if (/[ew]/.test(edge)) {
                        panel.style.width = `${width}px`;
                        panel.style.left = `${edge.includes('w') ? rect.right - panel.getBoundingClientRect().width : rect.left}px`;
                    }
                    if (/[ns]/.test(edge)) {
                        panel.style.height = `${height}px`;
                        panel.style.top = `${edge.includes('n') ? rect.bottom - height : rect.top}px`;
                    }
                };
                handle.setPointerCapture(event.pointerId);
                handle.addEventListener('pointermove', move);
                handle.addEventListener('lostpointercapture', () => handle.removeEventListener('pointermove', move), {once: true});
            });
        },
        async refresh() {
            const button = this.panel.querySelector('[data-action="refresh"]');
            if (button.disabled) return;
            const message = this.panel.querySelector('.timetable-message');
            button.disabled = true;
            this.panel.setAttribute('aria-busy', 'true');
            message.textContent = '正在更新课程表…';
            UI.hideHoverCard();
            try {
                if (!STATE.studentId || !STATE.turnId || !Object.keys(STATE.headers).length) {
                    throw new Error('请先手动点一次选课，捕获会话状态后再刷新课表');
                }
                const studentId = STATE.studentId, turnId = STATE.turnId, headers = STATE.headers;
                const selected = await ExecutionEngine.refreshSelectedCourses();
                if (studentId !== STATE.studentId || turnId !== STATE.turnId || headers !== STATE.headers) {
                    throw new Error('会话已变更，请重新捕获会话状态后再刷新课表');
                }
                const selectedIds = new Set(selected.map(course => Number(course.lessonAssoc)));
                this.courses = [...new Map([...STATE.courses, ...selected].map(course =>
                    [Number(course.lessonAssoc), {
                        ...course,
                        timetableSelected: selectedIds.has(Number(course.lessonAssoc))
                    }])).values()];
                this.conflicts = buildCourseConflicts(this.courses, []);
                this.render();
                UI.render();
            } catch (error) {
                if (error.status === 401) {
                    alert('选课会话已过期，请重置会话后再试');
                }
                message.textContent = `${error.message || error}${this.courses.length ? '（保留上次课表）' : ''}`;
            } finally {
                button.disabled = false;
                this.panel.removeAttribute('aria-busy');
            }
        },
        render() {
            const entries = [];
            const scheduled = new Set();
            this.courses.forEach((course, index) => {
                const seen = new Set();
                for (const schedule of course.schedule || []) {
                    const day = Number(schedule.weekday), start = Number(schedule.startUnit),
                        end = Number(schedule.endUnit);
                    if (![day, start, end].every(Number.isInteger) || day < 1 || day > 7 || start < 1 || end > 14 || start > end) continue;
                    scheduled.add(index);
                    for (const [first, last] of [[1, 5], [6, 10], [11, 14]]) {
                        const from = Math.max(start, first), to = Math.min(end, last);
                        const key = `${day}-${from}-${to}`;
                        if (from > to || seen.has(key)) continue;
                        seen.add(key);
                        entries.push({index, day, start: from, end: to});
                    }
                }
            });
            const days = [1, 2, 3, 4, 5, 6, 7].filter(day => day <= 5 || entries.some(entry => entry.day === day));
            const row = unit => unit + (unit > 5 ? 1 : 0) + (unit > 10 ? 1 : 0);
            const grid = this.panel.querySelector('.timetable-grid');
            grid.style.setProperty('--days', days.length);
            grid.innerHTML = days.map(day => {
                const blocks = entries.filter(entry => entry.day === day).sort((a, b) => a.start - b.start || b.end - a.end);
                let group = [], ends = [], groupEnd = 0;
                const finishGroup = () => group.forEach(entry => entry.lanes = ends.length);
                for (const entry of blocks) {
                    if (entry.start > groupEnd) {
                        finishGroup();
                        group = [];
                        ends = [];
                        groupEnd = 0;
                    }
                    let lane = ends.findIndex(end => end < entry.start);
                    if (lane < 0) lane = ends.length;
                    ends[lane] = entry.end;
                    entry.lane = lane;
                    group.push(entry);
                    groupEnd = Math.max(groupEnd, entry.end);
                }
                finishGroup();
                return UI_ASSETS.timetableDay(day, blocks, this.courses, this.conflicts, WEEKDAY_LABELS, row, escapeHtml);
            }).join('');
            const missing = this.courses.length - scheduled.size;
            this.panel.querySelector('.timetable-message').textContent = this.courses.length
                ? `${missing ? `${missing} 门课程暂无有效时间 · ` : ''}仅支持手动刷新哦~`
                : '暂无已选或意向课程 · 仅支持手动刷新哦~';
        },
    };

    // --- UI 模块 ---
    const UI = {
        panel: null,
        elements: {},
        courseListEl: null,
        hoverCardEl: null,
        hoverTriggerEl: null,
        hoverCourseIndex: -1,
        lastCourseMarkup: null,
        updateConcurrencyTooltip() {
            const slider = this.elements['concurrency-slider'];
            if (!slider) return;
            const progress = (Number(slider.value) - Number(slider.min)) / (Number(slider.max) - Number(slider.min));
            slider.parentElement.style.setProperty('--range-progress', String(progress));
            this.elements['concurrency-value'].textContent = slider.value;
        },
        createPanel() {
            if (document.getElementById('grabber-panel')) return;
            const panel = document.createElement('div');
            panel.id = 'grabber-panel';
            panel.setAttribute('role', 'region');
            panel.setAttribute('aria-label', '选课助手');
            panel.innerHTML = UI_ASSETS.panel;
            document.body.appendChild(panel);
            this.panel = panel;
            this.elements = Object.fromEntries(Array.from(panel.querySelectorAll('[id]'), element => [element.id, element]));
            this.courseListEl = this.elements['course-list'];
            this.ensureHoverCard();
            this.applyStyles();
            this.makeDraggable(panel, panel.querySelector('.grabber-header'));
            this.addEventListeners();
        },
        ensureHoverCard() {
            if (this.hoverCardEl) return;
            const hoverCard = document.createElement('div');
            hoverCard.id = 'course-hover-card';
            hoverCard.className = 'course-hover-card';
            hoverCard.setAttribute('role', 'tooltip');
            hoverCard.setAttribute('aria-hidden', 'true');
            document.body.appendChild(hoverCard);
            this.hoverCardEl = hoverCard;
        },
        applyStyles() {
            const styles = UI_ASSETS.styles;
            const styleSheet = document.createElement("style");
            styleSheet.innerText = styles;
            document.head.appendChild(styleSheet);
        },
        buildCourseHoverCard(course, conflicts = STATE.courseConflicts.get(Number(course.lessonAssoc)) || [], timetable = false) {
            return UI_ASSETS.courseHoverCard(course, conflicts, timetable, escapeHtml, uniqueNonEmpty);
        },
        positionHoverCard(clientX, clientY) {
            if (!this.hoverCardEl) return;
            const GAP = 14;
            const rect = this.hoverCardEl.getBoundingClientRect();
            let left = clientX + GAP;
            let top = clientY + GAP;
            if (left + rect.width > window.innerWidth - 8) left = clientX - rect.width - GAP;
            if (top + rect.height > window.innerHeight - 8) top = window.innerHeight - rect.height - 8;
            if (left < 8) left = 8;
            if (top < 8) top = 8;
            this.hoverCardEl.style.left = `${left}px`;
            this.hoverCardEl.style.top = `${top}px`;
        },
        showHoverCard(course, index, clientX, clientY, conflicts, timetable = false, trigger = null) {
            if (!this.hoverCardEl || !course) return;
            if (this.hoverTriggerEl !== trigger) {
                this.hoverTriggerEl?.removeAttribute('aria-describedby');
                this.hoverTriggerEl = trigger;
                this.hoverTriggerEl?.setAttribute('aria-describedby', this.hoverCardEl.id);
            }
            this.hoverCardEl.classList.toggle('hover-timetable', timetable);
            this.hoverCardEl.innerHTML = this.buildCourseHoverCard(course, conflicts, timetable);
            this.hoverCourseIndex = index;
            this.hoverCardEl.classList.add('show');
            this.hoverCardEl.setAttribute('aria-hidden', 'false');
            this.positionHoverCard(clientX, clientY);
        },
        hideHoverCard() {
            if (!this.hoverCardEl) return;
            this.hoverCardEl.classList.remove('show');
            this.hoverCardEl.setAttribute('aria-hidden', 'true');
            this.hoverTriggerEl?.removeAttribute('aria-describedby');
            this.hoverTriggerEl = null;
            this.hoverCourseIndex = -1;
        },
        makeDraggable(element, handle) {
            handle.style.touchAction = 'none';
            handle.addEventListener('pointerdown', event => {
                if (event.button !== 0 || event.target.closest('button')) return;
                event.preventDefault();
                const left = element.offsetLeft, top = element.offsetTop;
                const move = current => {
                    if (current.pointerId !== event.pointerId) return;
                    element.style.left = `${left + current.clientX - event.clientX}px`;
                    element.style.top = `${top + current.clientY - event.clientY}px`;
                };
                handle.setPointerCapture(event.pointerId);
                handle.addEventListener('pointermove', move);
                handle.addEventListener('lostpointercapture', () => handle.removeEventListener('pointermove', move), {once: true});
            });
        },
        render() {
            if (!this.courseListEl) return;
            this.renderSession();
            this.renderMetrics();
            this.renderCourses();
            this.renderControls();
        },
        renderSession() {
            const studentIdEl = this.elements['header-student-id'];
            const studentIdText = STATE.studentId ? STATE.studentId : '未捕获';
            const tokenMissing = Boolean(STATE.studentId && !AutoContext.readTokenFromCookie() && !STATE.headers?.authorization && !STATE.headers?.Authorization);
            const isExpired = Boolean(STATE.sessionExpired || tokenMissing);
            if (studentIdEl) {
                if (isExpired) {
                    studentIdEl.textContent = '会话已过期';
                } else {
                    studentIdEl.textContent = 'ID: ' + studentIdText;
                }
                studentIdEl.style.display = STATE.studentId ? 'inline-block' : 'none';
            }
            const resetBtn = this.elements['reset-btn'];
            if (resetBtn) {
                resetBtn.classList.toggle('important-hint', isExpired);
            }
            const hintEl = this.elements['captcha-mode-hint'];
            if (hintEl) {
                if (STATE.waitingManualCaptcha) {
                    const targetCourse = STATE.courses.find(c => Number(c.lessonAssoc) === Number(STATE.captchaLessonAssoc));
                    const nameLabel = targetCourse?.courseName ? `「${targetCourse.courseName}」` : '';
                    hintEl.textContent = `${nameLabel}检测到余量，请滑动网页验证码完成选课`;
                    hintEl.style.color = '#b3261e';
                    hintEl.style.fontWeight = '600';
                } else {
                    hintEl.textContent = '免验检测余量 · 遇滑块自动挂起等您手划';
                    hintEl.style.color = '#5f6368';
                    hintEl.style.fontWeight = '400';
                }
            }
            const updateBanner = this.elements['version-update-banner'];
            if (updateBanner) {
                const hasNewerLocal = Boolean(
                    STATE.serverScriptVersion &&
                    STATE.serverScriptVersion !== '0.0.0' &&
                    STATE.serverScriptVersion !== CURRENT_SCRIPT_VERSION
                );
                updateBanner.style.display = hasNewerLocal ? 'flex' : 'none';
            }

            const concurrencySlider = this.elements['concurrency-slider'];
            if (concurrencySlider && concurrencySlider.value !== STATE.concurrency.toString()) {
                concurrencySlider.value = STATE.concurrency.toString();
            }

            this.updateConcurrencyTooltip();

        },
        renderMetrics() {
            const rpsText = STATE.rps.toString();
            const rpsEl = this.elements['rps-value'];
            if (rpsEl && rpsEl.textContent !== rpsText) {
                rpsEl.textContent = rpsText;
            }
            const workersEl = this.elements['workers-value'];
            const workersText = STATE.workers.toString();
            if (workersEl && workersEl.textContent !== workersText) {
                workersEl.textContent = workersText;
            }

        },
        renderCourses() {
            const markup = STATE.courses.map((course, index) => {
                const classes = [
                    STATE.courseConflicts.get(Number(course.lessonAssoc))?.length ? 'course-conflict' : '',
                    course.status === 'paused' && STATE.isGrabbing ? 'course-paused' : '',
                ].filter(Boolean).join(' ');
                // 保持 UI 资源接口兼容性，并在意愿值轮次透传意愿值编辑入口标识
                const view = {
                    ...course,
                    status: isCourseSuccessful(course) ? 'success' : 'pending',
                    isPaused: course.status === 'paused',
                    showVirtualCost: STATE.enableVirtualWallet,
                };
                return `<li data-index="${index}" class="${classes}">${UI_ASSETS.courseListItem(view, index, STATE.isGrabbing, escapeHtml)}</li>`;
            }).join('');
            // 仅更新指标时保留显示状态
            if (this.lastCourseMarkup !== markup) {
                this.courseListEl.innerHTML = markup;
                this.lastCourseMarkup = markup;
                this.hideHoverCard();
            }

        },
        renderControls() {
            const resetBtn = this.elements['reset-btn'];
            const grabBtn = this.elements['grab-btn'];
            const importBtn = this.elements['import-btn'];
            const clearBtn = this.elements['clear-btn'];

            if (STATE.isGrabbing) {
                grabBtn.textContent = '停止调度';
                grabBtn.classList.add('grabbing');
                importBtn.disabled = true;
                resetBtn.disabled = true;
                clearBtn.disabled = true;
            } else {
                grabBtn.textContent = '启动受控调度';
                grabBtn.classList.remove('grabbing');
                importBtn.disabled = STATE.isImporting;
                resetBtn.disabled = false;
                clearBtn.disabled = false;
            }
            grabBtn.disabled = ExecutionEngine.isCommandPending;
            if (ExecutionEngine.isCommandPending) {
                importBtn.disabled = resetBtn.disabled = clearBtn.disabled = true;
            }
            importBtn.textContent = STATE.isImporting ? '导入中...' : '导入本页';
        },
        addEventListeners() {
            this.elements['timetable-btn'].addEventListener('click', () => Timetable.open());

            let draggingIndex = null;
            const clearDragIndicators = () => {
                this.courseListEl.querySelectorAll(
                    '.course-dragging, .course-drag-over-before, .course-drag-over-after'
                ).forEach(el => {
                    el.classList.remove(
                        'course-dragging',
                        'course-drag-over-before',
                        'course-drag-over-after'
                    );
                });
            };
            this.courseListEl.addEventListener('dragstart', (e) => {
                const handle = e.target.closest('.course-drag-handle');
                const li = handle?.closest('li[data-index]');
                if (!li || STATE.isGrabbing) {
                    e.preventDefault();
                    return;
                }

                draggingIndex = Number(li.dataset.index);
                li.classList.add('course-dragging');
                this.hideHoverCard();

                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(draggingIndex));
                }
            });
            this.courseListEl.addEventListener('dragover', (e) => {
                if (draggingIndex === null || STATE.isGrabbing) return;

                const li = e.target.closest('li[data-index]');
                if (!li || !this.courseListEl.contains(li)) return;

                e.preventDefault();
                if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';

                this.courseListEl.querySelectorAll(
                    '.course-drag-over-before, .course-drag-over-after'
                ).forEach(el => {
                    el.classList.remove('course-drag-over-before', 'course-drag-over-after');
                });

                const rect = li.getBoundingClientRect();
                li.classList.add(
                    e.clientY < rect.top + rect.height / 2
                        ? 'course-drag-over-before'
                        : 'course-drag-over-after'
                );
            });

            this.courseListEl.addEventListener('drop', (e) => {
                if (draggingIndex === null || STATE.isGrabbing) return;

                const li = e.target.closest('li[data-index]');
                if (!li || !this.courseListEl.contains(li)) return;

                e.preventDefault();

                const targetIndex = Number(li.dataset.index);
                const rect = li.getBoundingClientRect();
                let insertIndex = targetIndex +
                    (e.clientY >= rect.top + rect.height / 2 ? 1 : 0);

                const fromIndex = draggingIndex;

                if (fromIndex < insertIndex) {
                    insertIndex--;
                }

                if (fromIndex !== insertIndex) {
                    CourseStore.move(fromIndex, insertIndex);
                }

                draggingIndex = null;
                clearDragIndicators();
            });
            this.courseListEl.addEventListener('dragend', () => {
                draggingIndex = null;
                clearDragIndicators();
            });
            this.courseListEl.addEventListener('click', async (e) => {
                const target = e.target.closest('button');
                if (!target) return;
                const index = parseInt(target.dataset.index, 10);
                if (Number.isNaN(index) || index < 0 || index >= STATE.courses.length) return;
                const course = STATE.courses[index];
                if (!course) return;

                if (STATE.isGrabbing) {
                    if (target.dataset.action !== 'toggle-pause' || isCourseSuccessful(course)) return;
                    try {
                        await ExecutionEngine.runCommand(() => ExecutionEngine.toggleCoursePause(course.lessonAssoc, course.status !== 'paused'));
                    } catch (error) {
                        alert(`课程状态切换失败: ${error.message || error}`);
                    }
                    return;
                }

                if (target.dataset.action === 'edit-virtual-cost') {
                    const currentVal = course.virtualCost ?? 0;
                    const rawInput = prompt(`请输入「${course.courseName || course.lessonAssoc}」的意愿值（非负整数）：`, String(currentVal));
                    if (rawInput === null) return;
                    const trimmed = rawInput.trim();
                    const parsedCost = trimmed === '' ? 0 : Number(trimmed);
                    if (!Number.isFinite(parsedCost) || parsedCost < 0 || !Number.isInteger(parsedCost)) {
                        alert('意愿值必须是非负整数（如 0、10、50）');
                        return;
                    }
                    CourseStore.updateDetails([{ lessonAssoc: course.lessonAssoc, virtualCost: parsedCost }]);
                    return;
                }

                if (target.dataset.action === 'delete') {
                    CourseStore.remove(index);
                }
            });
            this.courseListEl.addEventListener('mousemove', (e) => {
                const li = e.target.closest('li[data-index]');
                if (!li || !this.courseListEl.contains(li)) {
                    this.hideHoverCard();
                    return;
                }
                const index = Number(li.dataset.index);
                if (!Number.isInteger(index) || index < 0 || index >= STATE.courses.length) {
                    this.hideHoverCard();
                    return;
                }
                this.showHoverCard(STATE.courses[index], index, e.clientX, e.clientY, undefined, false, li);
            });
            this.courseListEl.addEventListener('focusin', (e) => {
                const li = e.target.closest('li[data-index]');
                if (!li) return;
                const index = Number(li.dataset.index);
                if (!Number.isInteger(index) || index < 0 || index >= STATE.courses.length) return;
                const rect = li.getBoundingClientRect();
                this.showHoverCard(STATE.courses[index], index, rect.right, rect.top, undefined, false, e.target);
            });
            this.courseListEl.addEventListener('focusout', (e) => {
                if (!e.relatedTarget || !this.courseListEl.contains(e.relatedTarget)) this.hideHoverCard();
            });
            this.courseListEl.addEventListener('mouseleave', () => {
                this.hideHoverCard();
            });
            this.courseListEl.addEventListener('scroll', () => {
                this.hideHoverCard();
            });

            const grabBtn = this.elements['grab-btn'];
            grabBtn.addEventListener('mouseenter', () => {
                if (![...STATE.courseConflicts.values()].some(conflicts => conflicts.length > 0)) {
                    this.hideHoverCard();
                    return;
                }
                const rect = grabBtn.getBoundingClientRect();
                this.hoverCardEl.innerHTML = UI_ASSETS.conflictHint;
                this.hoverCardEl.classList.add('show');
                this.hoverCardEl.setAttribute('aria-hidden', 'false');
                this.positionHoverCard(rect.right, rect.top);
            });
            grabBtn.addEventListener('mouseleave', () => this.hideHoverCard());
            grabBtn.addEventListener('click', async () => {
                try {
                    if (STATE.isGrabbing) {
                        await ExecutionEngine.runCommand(() => ExecutionEngine.stop());
                    } else {
                        await ExecutionEngine.runCommand(() => ExecutionEngine.start());
                    }
                } catch (error) {
                    alert(`请求本地服务失败: ${error.message || error}`);
                }
            });

            const skipCheckbox = this.elements['skip-captcha-checkbox'];
            if (skipCheckbox) {
                skipCheckbox.addEventListener('change', (e) => {
                    SettingsStore.update({skipCaptcha: e.target.checked});
                });
            }
            this.elements['concurrency-slider'].addEventListener('input', (e) => {
                SettingsStore.update({concurrency: e.target.value});
            });
            this.elements['clear-btn'].addEventListener('click', () => {
                if (STATE.isGrabbing) {
                    alert('请先停止抢课！');
                    return;
                }
                if (confirm('确定要清空所有意向课程吗？')) {
                    CourseStore.replace([]);
                }
            });
            this.elements['reset-btn'].addEventListener('click', () => {
                if (STATE.isGrabbing) {
                    alert('请先停止抢课！');
                    return;
                }
                SessionStore.reset();
                const recovered = AutoContext.syncFromPage(true);
                if (recovered) {
                    ExecutionEngine.refreshMissingCourseDetails();
                }
                console.log('[选课助手] 选课会话信息已重置', recovered ? '(已自动从当前页面重新读取)' : '');
            });
            this.elements['import-btn'].addEventListener('click', () => {
                if (STATE.isGrabbing) {
                    alert('请先停止抢课！');
                    return;
                }
                AutoContext.syncFromPage();
                const normalized = TableEnhancer.readCurrentTableLessonItems();
                if (normalized.length > 0) {
                    const importedCount = CourseStore.addWithDetails(normalized);
                    ExecutionEngine.refreshSelectedCourses().catch(() => {});
                    TableEnhancer.decorateRows();
                    alert(`已直接从当前活动抽屉/表格导入 ${importedCount} 门新课程（共检测到 ${normalized.length} 门，队列上限 ${MAX_COURSES} 门）！`);
                    return;
                }
                SettingsStore.update({isImporting: true});
                alert('导入模式已开启！请在选课页面打开课程抽屉、翻页或筛选操作，脚本将自动捕获教学班列表');
            });
        }
    };

    const CourseStore = {
        replace(courses) {
            STATE.courses = courses;
            rebuildConflicts();
            Persistence.save();
            UI.render();
        },
        setSelected(courses) {
            STATE.selectedCourses = courses;
            rebuildConflicts();
            UI.render();
        },
        add(ids) {
            const seen = new Set(STATE.courses.map(course => course.lessonAssoc));
            const added = [];
            for (const id of ids) {
                if (STATE.courses.length + added.length >= MAX_COURSES) break;
                const lessonAssoc = normalizeLessonAssoc(id);
                if (lessonAssoc === null || seen.has(lessonAssoc)) continue;
                seen.add(lessonAssoc);
                added.push({lessonAssoc, status: 'pending', removeAfterStop: false});
            }
            if (added.length) this.replace([...STATE.courses, ...added]);
            return added.length;
        },
        addWithDetails(detailList) {
            const seen = new Set(STATE.courses.map(course => course.lessonAssoc));
            const added = [];
            const updates = [];
            for (const detail of detailList || []) {
                const lessonAssoc = normalizeLessonAssoc(detail?.lessonAssoc);
                if (lessonAssoc === null) continue;
                if (seen.has(lessonAssoc)) {
                    updates.push(detail);
                    continue;
                }
                if (STATE.courses.length + added.length >= MAX_COURSES) {
                    alert(`防滥用保护：单次最多同时添加 ${MAX_COURSES} 门候选课程`);
                    break;
                }
                seen.add(lessonAssoc);
                added.push({...detail, lessonAssoc, status: 'pending', removeAfterStop: false});
            }
            if (updates.length) this.updateDetails(updates);
            if (added.length) this.replace([...STATE.courses, ...added]);
            return added.length;
        },
        remove(index) {
            this.replace(STATE.courses.filter((_, courseIndex) => courseIndex !== index));
        },
        move(from, to) {
            const courses = [...STATE.courses];
            const [course] = courses.splice(from, 1);
            courses.splice(to, 0, course);
            this.replace(courses);
        },
        updateDetails(infos) {
            const byId = new Map(infos.map(info => [info.lessonAssoc, info]));
            if (STATE.courses.some(course => byId.has(course.lessonAssoc))) {
                this.replace(STATE.courses.map(course => ({...course, ...byId.get(course.lessonAssoc)})));
            }
        },
    };

    const SettingsStore = {
        update(settings) {
            if ('skipCaptcha' in settings) STATE.skipCaptcha = Boolean(settings.skipCaptcha);
            if ('concurrency' in settings) STATE.concurrency = normalizeConcurrency(settings.concurrency);
            if ('isImporting' in settings) STATE.isImporting = Boolean(settings.isImporting);
            Persistence.save();
            UI.render();
        },
    };

    // 保存从选课请求中捕获的会话上下文；切换选课轮次后需要重新捕获
    const SessionStore = {
        capture(studentId, turnId, headers) {
            if (studentId == null || turnId == null) throw new Error('选课请求缺少会话信息');
            const nextStudentId = String(studentId), nextTurnId = String(turnId);
            if (STATE.studentId !== nextStudentId || STATE.turnId !== nextTurnId) {
                CourseStore.setSelected([]);
            }
            STATE.studentId = nextStudentId;
            STATE.turnId = nextTurnId;
            STATE.sessionExpired = false;
            STATE.headers = Object.fromEntries(Object.entries(headers)
                .filter(([name]) => !['host', 'content-length'].includes(name.toLowerCase())));
            Persistence.save();
        },
        reset() {
            STATE.studentId = '';
            STATE.turnId = '';
            STATE.sessionExpired = false;
            STATE.headers = {};
            CourseStore.setSelected([]);
            STATE.rps = 0;
            STATE.workers = 0;
            rebuildConflicts();
            Persistence.save();
            UI.render();
        },
    };

    // --- 数据持久化 ---
    const Persistence = {
        save() {
            const dataToSave = {
                version: 1,
                courses: STATE.courses,
                studentId: STATE.studentId,
                turnId: STATE.turnId,
                enableVirtualWallet: STATE.enableVirtualWallet,
                headers: STATE.headers,
                skipCaptcha: STATE.skipCaptcha,
                concurrency: STATE.concurrency,
            };
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
            } catch (error) {
                console.warn('[选课助手] 保存配置到本地失败:', error.message || error);
            }
        },
        load() {
            try {
                const savedState = localStorage.getItem(STORAGE_KEY);
                if (!savedState) return;
                const parsed = JSON.parse(savedState);
                // 无版本号的存储数据属于旧版格式，保持向后兼容
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)
                    || (parsed.version != null && parsed.version !== 1)
                    || !Array.isArray(parsed.courses)) {
                    throw new Error('保存的配置格式无效或版本不受支持');
                }
                const seen = new Set();
                STATE.courses = parsed.courses.filter(course => course && typeof course === 'object').map(course => {
                    const lessonAssoc = normalizeLessonAssoc(course.lessonAssoc);
                    if (lessonAssoc === null || seen.has(lessonAssoc)) return null;
                    seen.add(lessonAssoc);
                    const {isPaused, selectedConfirmed, ...details} = course;
                    return {
                        ...details,
                        lessonAssoc,
                        status: course.status === 'paused' || course.status === 'selected' || course.isPaused === true ? 'paused' : 'pending',
                        removeAfterStop: false,
                        teacherNames: Array.isArray(course.teacherNames) ? course.teacherNames.filter(name => typeof name === 'string') : [],
                        schedule: Array.isArray(course.schedule) ? course.schedule.filter(item => item && typeof item === 'object') : [],
                        scheduleSummary: Array.isArray(course.scheduleSummary) ? course.scheduleSummary.filter(item => typeof item === 'string') : [],
                    };
                }).filter(Boolean).slice(0, MAX_COURSES);
                STATE.studentId = String(parsed.studentId ?? '');
                STATE.turnId = String(parsed.turnId ?? '');
                STATE.enableVirtualWallet = parsed.enableVirtualWallet === true;
                STATE.headers = parsed.headers && typeof parsed.headers === 'object' && !Array.isArray(parsed.headers)
                    ? Object.fromEntries(Object.entries(parsed.headers).filter(([, value]) => typeof value === 'string')) : {};
                STATE.skipCaptcha = parsed.skipCaptcha === true;
                STATE.concurrency = normalizeConcurrency(parsed.concurrency);
            } catch (error) {
                console.warn('[选课助手] 无法恢复保存的配置，使用缺省值:', error.message || error);
            }
        }
    };

    // --- 根级 Vuex 状态同步与全视图上下文感知（兼容培养方案/重修/公选/跨专业/全部课程/课表选课全场景） ---
    const AutoContext = {
        getAppVm() {
            return document.querySelector('#app')?.__vue__
                || document.querySelector('#course-select-app')?.__vue__
                || null;
        },
        getStore() {
            return this.getAppVm()?.$store || null;
        },
        readTokenFromCookie() {
            const match = document.cookie.match(/(?:^|;\s*)cs-course-select-student-token=([^;]+)/);
            if (match && match[1]) return decodeURIComponent(match[1].trim());
            const storeToken = this.getStore()?.getters?.token;
            return typeof storeToken === 'string' ? storeToken.trim() : '';
        },
        readTurnOptions() {
            const rawFromStore = this.getStore()?.getters?.options;
            if (rawFromStore) {
                if (typeof rawFromStore === 'object') return rawFromStore;
                if (typeof rawFromStore === 'string') {
                    try { return JSON.parse(rawFromStore); } catch {}
                }
            }
            const rawFromStorage = localStorage.getItem('cs-course-select-options');
            if (rawFromStorage) {
                try { return JSON.parse(rawFromStorage); } catch {}
            }
            return null;
        },
        parseRouteIds() {
            const hash = window.location.hash || '';
            const match = hash.match(/\/course-select\/(\d+)\/turn\/(\d+)/);
            if (match) {
                return { studentId: match[1], turnId: match[2] };
            }
            const store = this.getStore();
            const turnOpts = this.readTurnOptions();
            const cookieStdMatch = document.cookie.match(/(?:^|;\s*)cs-course-select-student-id=([^;]+)/);
            const vmStudentId = store?.getters?.studentId
                || localStorage.getItem('cs-course-select-student-id')
                || (cookieStdMatch && cookieStdMatch[1] ? decodeURIComponent(cookieStdMatch[1].trim()) : '');
            const vmTurnId = turnOpts?.turn?.id;
            if (vmStudentId && vmTurnId) {
                return { studentId: String(vmStudentId), turnId: String(vmTurnId) };
            }
            return null;
        },
        syncTurnCapabilities() {
            const turnOpts = this.readTurnOptions();
            if (!turnOpts?.turn?.turnMode) return false;
            const nextWallet = Boolean(turnOpts.turn.turnMode.enableVirtualWallet);
            if (STATE.enableVirtualWallet !== nextWallet) {
                STATE.enableVirtualWallet = nextWallet;
                Persistence.save();
                return true;
            }
            return false;
        },
        syncFromPage(force = false) {
            const walletChanged = this.syncTurnCapabilities();
            const ids = this.parseRouteIds();
            const token = this.readTokenFromCookie();
            if (!ids || !token) {
                if (walletChanged) UI.render();
                return false;
            }

            const currentAuth = STATE.headers?.authorization || STATE.headers?.Authorization || '';
            const changed = force || STATE.studentId !== ids.studentId || STATE.turnId !== ids.turnId || currentAuth !== token;
            if (!changed) {
                if (walletChanged) UI.render();
                return true;
            }

            const mergedHeaders = {
                ...STATE.headers,
                authorization: token,
                accept: 'application/json, text/plain, */*',
            };
            SessionStore.capture(ids.studentId, ids.turnId, mergedHeaders);
            UI.render();
            return true;
        },
        /**
         * 联动标记原网页本地已选课缓存为 dirty（对齐线上模块 25a9 makeDirty 协议），使切 Tab/抽屉时立即重拉
         */
        markNativeSelectedCacheDirty() {
            if (!STATE.studentId || !STATE.turnId) return;
            const dirtyKey = `cs-selectedLessons-${STATE.studentId}-${STATE.turnId}-dirty`;
            try {
                if (localStorage.getItem(dirtyKey) !== null) {
                    localStorage.setItem(dirtyKey, 'true');
                }
            } catch {}
        },
        /**
         * 从原网页已缓存的全量静态精简课表（simplestLessons）读取基础元数据用于离线兜底
         */
        readSimplestLessonsMap() {
            const map = new Map();
            let list = this.getStore()?.getters?.simplestLessons;
            if (!Array.isArray(list) || list.length === 0) {
                if (STATE.studentId && STATE.turnId) {
                    const raw = localStorage.getItem(`cs-simplestLessons-${STATE.studentId}-${STATE.turnId}`);
                    if (raw) {
                        try { list = JSON.parse(raw); } catch {}
                    }
                }
            }
            if (!Array.isArray(list)) return map;
            for (const item of list) {
                const id = normalizeLessonAssoc(item?.id);
                if (id !== null) map.set(id, item);
            }
            return map;
        },
    };

    const TableEnhancer = {
        observer: null,
        styleInjected: false,
        injectStyle() {
            if (this.styleInjected) return;
            this.styleInjected = true;
            const style = document.createElement('style');
            style.textContent = `
                .grabber-op-cell {
                    display: flex !important;
                    flex-direction: column !important;
                    align-items: center !important;
                    justify-content: center !important;
                    gap: 4px !important;
                }
                .grabber-op-cell > button.el-button {
                    margin-left: 0 !important;
                }
                .grabber-row-add-btn {
                    margin: 0 !important;
                    padding: 4px 8px !important;
                    min-width: 56px !important;
                    font-size: 11.5px !important;
                    font-weight: 500 !important;
                    border-radius: 999px !important;
                    border: 1px solid transparent !important;
                    background: #d3e3fd !important;
                    color: #0b57d0 !important;
                    cursor: pointer !important;
                    line-height: 1.1 !important;
                    white-space: nowrap !important;
                    transition: background 0.15s ease, color 0.15s ease !important;
                }
                .grabber-row-add-btn:hover {
                    background: #0b57d0 !important;
                    color: #ffffff !important;
                }
                .grabber-row-add-btn.is-added {
                    background: #c4eed0 !important;
                    color: #0f5223 !important;
                }
            `;
            document.head.appendChild(style);
        },
        findParentLessonVm(node) {
            let cur = node;
            while (cur && cur !== document.body) {
                const vm = cur.__vue__;
                if (vm) {
                    if (vm.scheduleGroupMap && typeof vm.scheduleGroupMap === 'object') return vm;
                    if (vm.$parent && vm.$parent.scheduleGroupMap && typeof vm.$parent.scheduleGroupMap === 'object') {
                        return vm.$parent;
                    }
                }
                cur = cur.parentElement;
            }
            return document.querySelector('#pane-allLesson #suitable-lessons > div')?.__vue__ || null;
        },
        readLessonFromRow(tr) {
            const candidate = tr?.__vue__?.row
                || tr?.querySelector('.course-name')?.parentElement?.__vue__?.data
                || null;
            // 确保是具体教学班对象（含 scheduleGroups / teachers / lessonKind），排除培养方案或重修主表的课程组行
            if (!candidate || typeof candidate !== 'object') return null;
            if (!Array.isArray(candidate.scheduleGroups) && !Array.isArray(candidate.teachers) && !candidate.lessonKind) {
                return null;
            }
            return candidate;
        },
        buildDetailWithVmContext(lesson, lessonVm) {
            const detail = normalizeLessonDetails(lesson);
            const groupMap = lessonVm?.scheduleGroupMap || {};
            if (groupMap[detail.lessonAssoc]) {
                detail.scheduleGroupAssoc = groupMap[detail.lessonAssoc];
            }
            // 提取重修或培养方案替代选课抽屉中的替代关联参数（对齐线上 getSubstituteData）
            const vmType = lessonVm?.type || '';
            const vmData = lessonVm?.data || {};
            if (
                vmType === 'failed-course' ||
                (vmType === 'major-plan' && vmData.courseSubstitutePoolAssoc && vmData.substitutedCourseAssoc)
            ) {
                if (vmData.courseSubstitutePoolAssoc) {
                    detail.courseSubstitutePoolAssoc = vmData.courseSubstitutePoolAssoc;
                }
                if (vmData.substitutedCourseAssoc) {
                    detail.substitutedCourseAssoc = vmData.substitutedCourseAssoc;
                }
            }
            if (STATE.enableVirtualWallet && (detail.virtualCost === null || detail.virtualCost === undefined)) {
                detail.virtualCost = 0;
            }
            return detail;
        },
        readCurrentTableLessonItems() {
            const isVisible = (el) => Boolean(el && el.getClientRects().length > 0 && window.getComputedStyle(el).display !== 'none');
            // 1. 优先读取当前打开的抽屉（培养方案选课抽屉 / 重修抽屉 / 课表节次抽屉）
            const openDrawers = Array.from(document.querySelectorAll('.el-drawer__wrapper')).filter(isVisible);
            for (let i = openDrawers.length - 1; i >= 0; i -= 1) {
                const drawer = openDrawers[i];
                const rows = Array.from(drawer.querySelectorAll('.el-table__body tbody tr.el-table__row'));
                const items = rows
                    .map((tr) => {
                        const lesson = this.readLessonFromRow(tr);
                        return lesson ? this.buildDetailWithVmContext(lesson, this.findParentLessonVm(tr)) : null;
                    })
                    .filter(Boolean);
                if (items.length > 0) return items;
            }

            // 2. 其次读取当前可见标签页（公选课 / 跨专业 / 全部课程）内的教学班表格
            const activePane = Array.from(document.querySelectorAll('.el-tab-pane')).find(isVisible);
            if (activePane) {
                const rows = Array.from(activePane.querySelectorAll('.el-table__body tbody tr.el-table__row'));
                const items = rows
                    .map((tr) => {
                        const lesson = this.readLessonFromRow(tr);
                        return lesson ? this.buildDetailWithVmContext(lesson, this.findParentLessonVm(tr)) : null;
                    })
                    .filter(Boolean);
                if (items.length > 0) return items;
            }

            // 3. 兜底读取可见 .lesson-table-wrap 的底层 Vue 表格数据
            const visibleTableWrap = Array.from(document.querySelectorAll('.lesson-table-wrap')).find(isVisible);
            const tableEl = visibleTableWrap?.querySelector('.el-table');
            const tableVm = tableEl?.__vue__;
            if (Array.isArray(tableVm?.data) && tableVm.data.length > 0) {
                const lessonVm = this.findParentLessonVm(tableEl);
                return tableVm.data
                    .filter((item) => item && typeof item === 'object' && normalizeLessonAssoc(item.id))
                    .map((item) => this.buildDetailWithVmContext(item, lessonVm));
            }
            return [];
        },
        decorateRows() {
            this.injectStyle();
            const addedSet = new Set(STATE.courses.map(c => Number(c.lessonAssoc)));
            const rows = document.querySelectorAll('.el-table__body tbody tr.el-table__row');
            rows.forEach((tr) => {
                const lesson = this.readLessonFromRow(tr);
                const lessonId = normalizeLessonAssoc(lesson?.id);
                if (!lessonId) return;

                const firstCell = tr.querySelector('td .cell') || tr.querySelector('td');
                if (!firstCell) return;

                // 仅在未选状态的操作按钮（.course-select：选课/重修/替代选课/替代重修）旁挂载，排除已选课的退课按钮（.drop-course）
                const selectBtn = firstCell.querySelector('button.el-button.course-select');
                let btn = firstCell.querySelector('.grabber-row-add-btn');
                if (!selectBtn) {
                    if (btn) btn.remove();
                    firstCell.classList.remove('grabber-op-cell');
                    return;
                }

                firstCell.classList.add('grabber-op-cell');
                const isAdded = addedSet.has(lessonId);
                if (!btn) {
                    btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'grabber-row-add-btn';
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const rowLesson = this.readLessonFromRow(tr);
                        if (!rowLesson) return;
                        AutoContext.syncFromPage();
                        const lessonVm = this.findParentLessonVm(tr);
                        const detail = this.buildDetailWithVmContext(rowLesson, lessonVm);
                        CourseStore.addWithDetails([detail]);
                        ExecutionEngine.refreshSelectedCourses().catch(() => {});
                        this.decorateRows();
                    });
                    firstCell.appendChild(btn);
                }
                btn.dataset.lessonId = String(lessonId);
                btn.classList.toggle('is-added', isAdded);
                btn.textContent = isAdded ? '已加入' : '+ 候选';
                btn.title = isAdded ? '已在候选研究队列中' : '加入候选研究队列';
            });
        },
        init() {
            let scheduled = false;
            const scheduleDecorate = () => {
                if (scheduled) return;
                scheduled = true;
                requestAnimationFrame(() => {
                    scheduled = false;
                    AutoContext.syncFromPage();
                    this.decorateRows();
                });
            };
            this.observer = new MutationObserver(scheduleDecorate);
            this.observer.observe(document.documentElement, { childList: true, subtree: true });
            window.addEventListener('hashchange', () => {
                if (AutoContext.syncFromPage()) {
                    ExecutionEngine.refreshSelectedCourses().then(() => UI.render()).catch(() => {});
                }
                scheduleDecorate();
            });
            scheduleDecorate();
        },
    };

    // --- 人工图形验证桥接（绝不自动解滑块，仅自动唤起网页原生滑块弹窗并在用户手动划过后通知本地后台） ---
    const ManualCaptchaBridge = {
        hookedSlideVms: new WeakSet(),
        hookedHostVms: new WeakSet(),
        activePromptId: 0,
        solvedPromptId: 0,
        lastSolvedAt: 0,
        pendingOpenTimer: null,
        lastUsedHostVm: null,
        /**
         * 广度扫描 Vue 组件树收集所有已挂载 VerifySlide 的存活宿主（支持培养方案 MajorPlan 原地零跳切弹出、AllLesson、抽屉及 DropBtn）
         */
        collectMountedHostVms() {
            const results = [];
            const seen = new Set();
            const addCandidate = (vm) => {
                if (!vm || seen.has(vm) || vm._isDestroyed) return;
                if (vm.$refs?.verifySlide && 'imgSliderVisible' in vm && vm.$el?.isConnected !== false) {
                    seen.add(vm);
                    results.push(vm);
                }
            };

            const rootVm = AutoContext.getAppVm();
            if (rootVm) {
                const queue = [rootVm];
                let visited = 0;
                while (queue.length > 0 && visited < 600) {
                    const cur = queue.shift();
                    visited += 1;
                    addCandidate(cur);
                    if (Array.isArray(cur?.$children)) {
                        for (const child of cur.$children) {
                            queue.push(child);
                        }
                    }
                }
            }

            // DOM 选择器兜底
            [
                document.querySelector('#programs')?.__vue__,
                document.querySelector('#pane-allLesson #suitable-lessons > div')?.__vue__,
                ...Array.from(document.querySelectorAll('.verify-slider-wrapper')).map(el => el.__vue__?.$parent || el.parentElement?.__vue__),
            ].forEach(addCandidate);

            // 优先使用当前在视口内可见的主业务组件（MajorPlan / AllLesson），实现零切页原地弹窗
            const scoreVm = (vm) => {
                const visible = Boolean(vm.$el?.getClientRects?.().length > 0);
                const name = vm.$options?.name || '';
                const isPrimary = name === 'AllLesson' || name === 'MajorPlan';
                return (visible ? 10 : 0) + (isPrimary ? 5 : 0);
            };
            results.sort((a, b) => scoreVm(b) - scoreVm(a));
            return results;
        },
        findHostVm() {
            return this.collectMountedHostVms()[0] || null;
        },
        /**
         * 当用户处于「课表选课」(courseTable) 视图且无已挂载 VerifySlide 子实例时，自动切回列表视图以挂载原生滑块宿主
         */
        switchToListViewIfNeeded() {
            const rootVm = AutoContext.getAppVm();
            if (rootVm) {
                const queue = [rootVm];
                let visited = 0;
                while (queue.length > 0 && visited < 200) {
                    const cur = queue.shift();
                    visited += 1;
                    if (cur && !cur._isDestroyed && typeof cur.handleShowWay === 'function' && 'isListSelect' in cur) {
                        if (!cur.isListSelect) {
                            cur.handleShowWay('list');
                            return true;
                        }
                        break;
                    }
                    if (Array.isArray(cur?.$children)) {
                        queue.push(...cur.$children);
                    }
                }
            }
            const listBtn = Array.from(document.querySelectorAll('.course-select-button button.el-button'))
                .find(b => ['列表选课', 'List course enrollment'].includes(b.textContent.trim()));
            if (listBtn) {
                listBtn.click();
                return true;
            }
            const allLessonTab = document.querySelector('#tab-allLesson');
            if (allLessonTab) {
                allLessonTab.click();
                return true;
            }
            return false;
        },
        ensureListeners(hostVm) {
            if (hostVm && !this.hookedHostVms.has(hostVm) && typeof hostVm.handleMouseUpResult === 'function') {
                this.hookedHostVms.add(hostVm);
                const origHandler = hostVm.handleMouseUpResult;
                hostVm.handleMouseUpResult = function (passed, modalType) {
                    if (modalType === 'grabberManual') {
                        if (passed) {
                            this.imgSliderVisible = false;
                        }
                        return;
                    }
                    return origHandler.apply(this, arguments);
                };
            }
            const slideVm = hostVm?.$refs?.verifySlide;
            if (!slideVm || this.hookedSlideVms.has(slideVm)) return;
            this.hookedSlideVms.add(slideVm);
            slideVm.$on('mouseup-result', (passed, modalType) => {
                if (passed) {
                    if (modalType === 'grabberManual' && hostVm) {
                        hostVm.imgSliderVisible = false;
                    }
                    this.onUserSolvedCaptcha();
                }
            });
        },
        resetSliderDomPosition(slideVm) {
            if (!slideVm?.$refs) return;
            for (const key of ['sliderBtn', 'puzzleLost', 'puzzleShadow']) {
                const el = slideVm.$refs[key];
                if (el && el.style) {
                    el.style.transition = 'none';
                    el.style.left = '0px';
                }
            }
            if (slideVm.$refs.verTips?.classList) {
                slideVm.$refs.verTips.classList.remove('slider-tips');
            }
        },
        openNativeCaptchaModal(promptId) {
            this.activePromptId = Number(promptId) || 0;
            if (this.pendingOpenTimer) {
                clearTimeout(this.pendingOpenTimer);
                this.pendingOpenTimer = null;
            }
            // 等待 VerifySlide 内置的 1000ms 松手复位定时器走完，避免连续第 2 道滑块拖动中途跳回起点
            const elapsed = Date.now() - this.lastSolvedAt;
            const waitMs = this.lastSolvedAt > 0 && elapsed < 1080 ? 1080 - elapsed : 0;

            const doOpen = () => {
                this.pendingOpenTimer = null;
                if (!STATE.isGrabbing || !STATE.waitingManualCaptcha) return;
                let hostVm = this.findHostVm();
                if (!hostVm) {
                    this.switchToListViewIfNeeded();
                    setTimeout(() => {
                        const retryVm = this.findHostVm();
                        if (retryVm) this._triggerModalOnVm(retryVm);
                    }, 180);
                    return;
                }
                this._triggerModalOnVm(hostVm);
            };

            if (waitMs > 0) {
                this.pendingOpenTimer = setTimeout(doOpen, waitMs);
            } else {
                doOpen();
            }
        },
        _triggerModalOnVm(hostVm) {
            this.lastUsedHostVm = hostVm;
            this.ensureListeners(hostVm);
            const slideVm = hostVm.$refs.verifySlide;
            this.resetSliderDomPosition(slideVm);
            hostVm.imgSliderVisible = true;
            slideVm.getImgSwipe('grabberManual');
        },
        onUserSolvedCaptcha() {
            if (!STATE.isGrabbing) return;
            const promptId = this.activePromptId || STATE.lastCaptchaPromptId;
            if (!promptId || this.solvedPromptId === promptId) {
                return; // 对 XHR 响应与 Vue 事件去重，严防重复消费下一门课的验证请求
            }
            this.solvedPromptId = promptId;
            this.lastSolvedAt = Date.now();
            STATE.waitingManualCaptcha = false;
            const hostVm = this.lastUsedHostVm || this.findHostVm();
            if (hostVm && hostVm.$refs?.verifySlide?.modalType === 'grabberManual') {
                hostVm.imgSliderVisible = false;
            }
            UI.render();
            requestApi('/captcha/manual-verified', 'POST', { promptId }).catch((err) => {
                console.warn('[选课助手] 通知本地服务验证码已完成失败:', err.message || err);
            });
        },
    };

    // --- 捕获请求处理 ---
    const CapturedRequests = {
        manualSelect(payload, headers, isAddRequest = false) {
            const dtos = Array.isArray(payload?.requestMiddleDtos) ? payload.requestMiddleDtos : [];
            const dto = dtos[0];
            const lessonAssoc = normalizeLessonAssoc(dto?.lessonAssoc);
            if (lessonAssoc === null) return;
            SessionStore.capture(payload.studentAssoc, payload.courseSelectTurnAssoc, headers);
            CourseStore.add([lessonAssoc]);

            const patch = { lessonAssoc };
            if (dto?.scheduleGroupAssoc) patch.scheduleGroupAssoc = dto.scheduleGroupAssoc;
            if (payload?.coursePackAssoc != null) patch.coursePackAssoc = payload.coursePackAssoc;
            if (dto?.substitutedCourseAssoc != null) patch.substitutedCourseAssoc = dto.substitutedCourseAssoc;
            if (dto?.courseSubstitutePoolAssoc != null) patch.courseSubstitutePoolAssoc = dto.courseSubstitutePoolAssoc;
            if (isAddRequest && dto?.virtualCost !== undefined && dto?.virtualCost !== null && String(dto.virtualCost).trim() !== '') {
                const parsedCost = Number(dto.virtualCost);
                if (Number.isFinite(parsedCost) && parsedCost >= 0) {
                    patch.virtualCost = Math.trunc(parsedCost);
                }
            } else if (STATE.enableVirtualWallet) {
                const existing = STATE.courses.find(c => c.lessonAssoc === lessonAssoc);
                if (existing && (existing.virtualCost === null || existing.virtualCost === undefined)) {
                    patch.virtualCost = 0;
                }
            }
            if (dtos.length > 1) {
                patch.packDtos = dtos
                    .map((entry) => {
                        const entryId = normalizeLessonAssoc(entry?.lessonAssoc);
                        if (entryId === null) return null;
                        const normalizedEntry = { lessonAssoc: entryId };
                        if (entry.scheduleGroupAssoc) normalizedEntry.scheduleGroupAssoc = entry.scheduleGroupAssoc;
                        if (entry.substitutedCourseAssoc != null) normalizedEntry.substitutedCourseAssoc = entry.substitutedCourseAssoc;
                        if (entry.courseSubstitutePoolAssoc != null) normalizedEntry.courseSubstitutePoolAssoc = entry.courseSubstitutePoolAssoc;
                        if (isAddRequest && entry.virtualCost !== undefined && entry.virtualCost !== null && String(entry.virtualCost).trim() !== '') {
                            const entryCost = Number(entry.virtualCost);
                            if (Number.isFinite(entryCost) && entryCost >= 0) {
                                normalizedEntry.virtualCost = Math.trunc(entryCost);
                            }
                        }
                        return normalizedEntry;
                    })
                    .filter(Boolean);
            }
            if (Object.keys(patch).length > 1) {
                CourseStore.updateDetails([patch]);
            }
            ExecutionEngine.refreshMissingCourseDetails();
            UI.render();
        },
        captureQueryUrl(pathname, headers) {
            const match = pathname.match(/\/api\/v1\/student\/course-select\/(?:query-lesson|selected-lessons)\/(\d+)\/(\d+)/);
            if (!match) return;
            const isSelectedLessons = pathname.includes('/selected-lessons/');
            const studentId = isSelectedLessons ? match[2] : match[1];
            const turnId = isSelectedLessons ? match[1] : match[2];
            if (headers && (headers.authorization || headers.Authorization)) {
                SessionStore.capture(studentId, turnId, headers);
                UI.render();
            }
        },
        importLessons(ids) {
            if (!STATE.isImporting) return;
            const importedCount = CourseStore.add(ids);
            console.log(`[选课助手] 导入 ${importedCount} 门新课程`);
            SettingsStore.update({isImporting: false});
            ExecutionEngine.refreshMissingCourseDetails();
            UI.render();
        },
    };

    // --- XHR 拦截 ---
    // 内部记录不直接挂载到页面的 XHR 实例上
    const XHRInterceptor = {
        uninstall: null,
        init() {
            if (this.uninstall) return;
            const prototype = XMLHttpRequest.prototype;
            const originals = {open: prototype.open, send: prototype.send, setRequestHeader: prototype.setRequestHeader};
            const requests = new WeakMap();
            const wrappers = {
                open(method, url) {
                    const useProxy = typeof url === 'string' && url.includes(CDN_HOST) && CdnBooster.shouldProxyRuntimeRequests();
                    const finalUrl = useProxy ? CdnBooster.rewriteUrl(url) : url;
                    arguments[1] = finalUrl;
                    const result = originals.open.apply(this, arguments);
                    requests.set(this, {url: finalUrl, origUrl: url, headers: {}});
                    return result;
                },
                setRequestHeader(name, value) {
                    const result = originals.setRequestHeader.apply(this, arguments);
                    const request = requests.get(this);
                    if (request) {
                        const key = String(name).toLowerCase();
                        request.headers[key] = key in request.headers ? `${request.headers[key]}, ${value}` : String(value);
                    }
                    return result;
                },
                send(body) {
                    const request = requests.get(this);
                    if (request) {
                        if (typeof request.origUrl === 'string' && request.origUrl.includes(CDN_HOST)) {
                            this.addEventListener('error', () => {
                                CdnBooster.cdnDegraded = true;
                                CdnBooster.probeLocalServer();
                            }, { once: true });
                        }
                        try {
                            const url = new URL(request.url, window.location.origin);
                            const isAddPredicate = url.pathname.includes('/api/v1/student/course-select/add-predicate');
                            const isAddRequest = url.pathname.includes('/api/v1/student/course-select/add-request');
                            if (isAddPredicate || isAddRequest) {
                                CapturedRequests.manualSelect(JSON.parse(body), request.headers, isAddRequest);
                            } else if (url.pathname.includes('/api/v1/student/course-select/std-count')) {
                                const ids = url.searchParams.get('lessonIds');
                                if (ids) CapturedRequests.importLessons(ids.split(','));
                            } else if (url.pathname.includes('/api/v1/student/course-select/query-lesson/') || url.pathname.includes('/api/v1/student/course-select/selected-lessons/')) {
                                CapturedRequests.captureQueryUrl(url.pathname, request.headers);
                            } else if (url.pathname.includes('/api/v1/student/course-select/rstImgSwipe')) {
                                this.addEventListener('load', () => {
                                    try {
                                        const resp = JSON.parse(this.responseText);
                                        if (resp?.success === true || resp?.data?.success === true) {
                                            ManualCaptchaBridge.onUserSolvedCaptcha();
                                        }
                                    } catch {}
                                }, { once: true });
                            }
                        } catch (error) {
                            console.warn('[选课助手] 无法处理捕获的请求:', error.message || error);
                        }
                    }
                    return originals.send.apply(this, arguments);
                },
            };
            Object.assign(prototype, wrappers);
            this.uninstall = () => {
                for (const name of Object.keys(originals)) {
                    if (prototype[name] === wrappers[name]) prototype[name] = originals[name];
                }
                this.uninstall = null;
            };
        },
    };
    // --- 抢课执行引擎 ---
    const ExecutionEngine = {
        pollGeneration: 0,
        pollTimers: new Set(),
        serverStatusRevision: 0,
        isCommandPending: false,
        async runCommand(command) {
            if (this.isCommandPending) return;
            this.isCommandPending = true;
            UI.render();
            try {
                return await command();
            } finally {
                this.isCommandPending = false;
                UI.render();
            }
        },
        isCourseInfoIncomplete(course) {
            if (!course.courseName) return true;
            if (!course.lessonCode && course.courseName === `Lesson ${course.lessonAssoc}`) return true;
            return false;
        },
        async refreshMissingCourseDetails() {
            const ids = STATE.courses.filter(course => this.isCourseInfoIncomplete(course)).map(course => course.lessonAssoc);
            if (ids.length === 0) return;
            // 先尝试用原网页本地缓存的 simplestLessons 静态课表秒级补全基础信息
            const simplestMap = AutoContext.readSimplestLessonsMap();
            if (simplestMap.size > 0) {
                const quickFallback = ids
                    .map((id) => {
                        const s = simplestMap.get(id);
                        if (!s) return null;
                        return {
                            lessonAssoc: id,
                            lessonCode: s.lessonCode || s.code || null,
                            courseCode: s.courseCode || null,
                            courseName: s.courseName || s.lessonName || `Lesson ${id}`,
                        };
                    })
                    .filter(Boolean);
                if (quickFallback.length > 0) {
                    CourseStore.updateDetails(quickFallback);
                }
            }
            try {
                await this.syncCourseDetails(ids);
            } catch (error) {
                if (error?.status === 401 || error?.status === 403) {
                    STATE.sessionExpired = true;
                    UI.render();
                }
                console.warn('[选课助手] 课程详情同步失败:', error.message || error);
            }
        },
        async queryLessonDetails(lessonAssocs) {
            const normalizedIds = [...new Set((lessonAssocs || []).map(normalizeLessonAssoc).filter(id => id !== null))];
            if (normalizedIds.length === 0) return [];
            if (!STATE.studentId || !STATE.turnId || Object.keys(STATE.headers).length === 0) return [];
            const turnOpts = AutoContext.readTurnOptions();
            const payload = {
                turnId: Number(STATE.turnId),
                studentId: Number(STATE.studentId),
                ...(turnOpts?.semester?.id ? { semesterId: turnOpts.semester.id } : {}),
                pageNo: 1,
                pageSize: Math.max(20, normalizedIds.length),
                courseNameOrCode: '', lessonNameOrCode: '', teacherNameOrCode: '', week: '', grade: '',
                departmentId: '', majorId: '', adminclassId: '', campusId: '', openDepartmentId: '',
                // 按指定 ids 查询详情时不加 canSelect 限制，避免不可选/已选/跨方案课程被后端过滤为空
                courseTypeId: '', coursePropertyId: '', canSelect: null, _canSelect: '',
                creditGte: null, creditLte: null, hasCount: null, ids: normalizedIds,
                substitutedCourseId: null, courseSubstitutePoolId: null, sortField: 'lesson', sortType: 'ASC',
            };
            const queryUrl = `/api/v1/student/course-select/query-lesson/${STATE.studentId}/${STATE.turnId}`;
            const parsed = await requestApi(queryUrl, 'POST', payload, {
                baseUrl: '',
                headers: {...STATE.headers},
            });
            const lessons = parsed?.data?.lessons;
            if (parsed.result !== 0 || !Array.isArray(lessons)) return [];
            return lessons.map(lesson => normalizeLessonDetails(lesson));
        },
        async syncCourseDetails(lessonAssocs) {
            const headers = STATE.headers;
            const [infos] = await Promise.all([
                this.queryLessonDetails(lessonAssocs),
                this.refreshSelectedCourses().catch(error => console.warn('[选课助手] 冲突检查课表同步失败:', error.message || error)),
            ]);
            if (STATE.headers !== headers) return [];
            CourseStore.updateDetails(infos);
            return infos;
        },
        async fetchSelectedCourses() {
            if (!STATE.studentId || !STATE.turnId || Object.keys(STATE.headers).length === 0) return [];
            const queryUrl = `/api/v1/student/course-select/selected-lessons/${encodeURIComponent(STATE.turnId)}/${encodeURIComponent(STATE.studentId)}`;
            const parsed = await requestApi(queryUrl, 'GET', null, {
                baseUrl: '',
                headers: {...STATE.headers},
            });
            if (parsed?.result !== 0 || !Array.isArray(parsed?.data)) {
                throw new Error(parsed?.message || '已选课程响应格式无效');
            }
            STATE.sessionExpired = false;
            return parsed.data.map(lesson => ({
                ...normalizeLessonDetails(lesson),
                status: 'selected',
                removeAfterStop: true,
            }));
        },
        async refreshSelectedCourses() {
            const headers = STATE.headers;
            try {
                const selectedCourses = await this.fetchSelectedCourses();
                if (STATE.headers !== headers) throw new Error('会话已变更，忽略旧课表');
                CourseStore.setSelected(selectedCourses);
                TableEnhancer.decorateRows();
                return selectedCourses;
            } catch (error) {
                if (error?.status === 401 || error?.status === 403) {
                    STATE.sessionExpired = true;
                    UI.render();
                }
                throw error;
            }
        },
        async syncSelectedCourses(generation = this.pollGeneration) {
            if (!STATE.isGrabbing || this.isSelectedCoursesSyncing) return;
            this.isSelectedCoursesSyncing = true;
            const headers = STATE.headers;
            const isCurrent = () => generation === this.pollGeneration && STATE.isGrabbing && STATE.headers === headers;
            try {
                const selectedCourses = await this.refreshSelectedCourses();
                if (!isCurrent()) return;
                const selectedById = new Map(selectedCourses.map(c => [c.lessonAssoc, c]));
                const selectedIds = new Set(
                    STATE.courses
                        .filter(c => !isCourseSuccessful(c) && selectedById.has(c.lessonAssoc))
                        .map(c => c.lessonAssoc)
                );
                const successIds = new Set([
                    ...STATE.courses.filter(c => isCourseSuccessful(c)).map(c => c.lessonAssoc),
                    ...selectedIds,
                ]);
                const conflictIds = new Set(
                    [...successIds]
                        .flatMap(id => STATE.courseConflicts.get(id) || [])
                        .map(c => c.lessonAssoc)
                );
                const confirmedSelectedIds = new Set();
                for (const course of STATE.courses) {
                    if (
                        isCourseSuccessful(course) ||
                        (course.status === 'paused' && !selectedIds.has(course.lessonAssoc)) ||
                        (!selectedIds.has(course.lessonAssoc) && !conflictIds.has(course.lessonAssoc))
                    ) continue;
                    try {
                        if (!isCurrent()) return;
                        this.serverStatusRevision++;
                        const status = await requestApi('/course/pause', 'POST', {lessonAssoc: course.lessonAssoc});
                        this.serverStatusRevision++;
                        if (!isCurrent()) return;
                        this.syncCoursesFromServer(status?.courses);
                        if (selectedIds.has(course.lessonAssoc)) confirmedSelectedIds.add(course.lessonAssoc);
                    } catch (error) {
                        console.warn(`[选课助手] 自动暂停课程 ${course.lessonAssoc} 失败:`, error.message || error);
                    }
                }

                if (!isCurrent()) return;
                if (confirmedSelectedIds.size > 0) {
                    AutoContext.markNativeSelectedCacheDirty();
                }
                CourseStore.replace(STATE.courses.map(course => {
                    if (!confirmedSelectedIds.has(course.lessonAssoc)) return course;
                    return {...course, ...selectedById.get(course.lessonAssoc)};
                }));
            } finally {
                this.isSelectedCoursesSyncing = false;
            }
        },
        syncCoursesFromServer(statusCourses) {
            if (!Array.isArray(statusCourses)) return;
            const byId = new Map(
                statusCourses
                    .map((course) => {
                        const lessonAssoc = normalizeLessonAssoc(course?.lessonAssoc);
                        if (lessonAssoc === null) return null;
                        return [lessonAssoc, course];
                    })
                    .filter(Boolean)
            );
            if (byId.size === 0) return;

            let changed = false;
            let newlySucceeded = false;
            const courses = STATE.courses.map((course) => {
                const serverCourse = byId.get(course.lessonAssoc);
                if (!serverCourse) return course;

                // 已由网站确认选中的课程，不能被本地服务降级为其他状态
                if (course.status === 'selected') return course;
                const nextCourse = {
                    ...course,
                    status: serverCourse.status === 'success' ? 'success'
                        : serverCourse.status === 'paused' ? 'paused' : 'pending',
                    removeAfterStop: Boolean(serverCourse.markedForRemoval),
                };
                if (nextCourse.status === 'success' && course.status !== 'success') {
                    newlySucceeded = true;
                }
                if (nextCourse.status !== course.status || nextCourse.removeAfterStop !== course.removeAfterStop) {
                    changed = true;
                }
                return nextCourse;
            });

            if (newlySucceeded) {
                AutoContext.markNativeSelectedCacheDirty();
            }
            if (changed) CourseStore.replace(courses);
        },
        handleServerError(status) {
            const serverError = status?.error;
            if (!serverError || typeof serverError !== 'object') return false;

            const code = String(serverError.code || 'SERVER_FATAL_ERROR');
            const message = String(serverError.message || '未知严重错误');
            const at = serverError.at ? `\n时间: ${serverError.at}` : '';
            const noticeKey = `${code}|${message}|${serverError.at || ''}`;

            if (code === 'AUTH_EXPIRED') {
                STATE.sessionExpired = true;
            }
            if (STATE.serverErrorNoticeKey !== noticeKey) {
                alert(`本地服务发生严重错误，抢课已终止 \n[${code}] ${message}${at}`);
                STATE.serverErrorNoticeKey = noticeKey;
            }

            STATE.isGrabbing = false;
            STATE.rps = Number(status?.rps || 0);
            STATE.workers = Number(status?.workers || 0);
            this.stopPolling();
            return true;
        },
        async toggleCoursePause(lessonAssoc, pause) {
            if (normalizeLessonAssoc(lessonAssoc) === null) {
                throw new Error('lessonAssoc 无效');
            }
            if (!STATE.isGrabbing) return;

            const generation = this.pollGeneration;
            this.serverStatusRevision++;
            const path = pause ? '/course/pause' : '/course/resume';
            const status = await requestApi(path, 'POST', {lessonAssoc: normalizeLessonAssoc(lessonAssoc)});
            this.serverStatusRevision++;
            if (generation !== this.pollGeneration || !STATE.isGrabbing) return;
            this.syncCoursesFromServer(status?.courses);
            STATE.rps = Number(status?.rps || 0);
            STATE.workers = Number(status?.workers || 0);
            UI.render();
        },
        async start() {
            this.serverStatusRevision++;
            AutoContext.syncFromPage();
            if (!STATE.studentId || !STATE.turnId || Object.keys(STATE.headers).length === 0) {
                alert('选课会话信息不完整，请确认已进入具体轮次的选课页面（或手动点一次选课）');
                return;
            }
            if (STATE.courses.length === 0) {
                alert('意向课程列表为空！');
                return;
            }

            STATE.concurrency = normalizeConcurrency(STATE.concurrency);
            CourseStore.replace(STATE.courses.map(course => ({
                ...course,
                status: course.status === 'paused' || course.status === 'selected' ? 'paused' : 'pending',
                removeAfterStop: false,
            })));
            await this.syncCourseDetails(STATE.courses.map(c => c.lessonAssoc)).catch(error => {
                console.warn('[选课助手] 抢课前详情同步失败，继续使用已有信息:', error.message || error);
            });
            const courses = getCoursePayload();
            const runnableCount = courses.filter(course => !course.isPaused).length;
            if (runnableCount === 0) {
                alert('没有可执行课程（可能全部已暂停），请检查课程列表');
                UI.render();
                return;
            }

            const payload = {
                studentId: STATE.studentId,
                turnId: STATE.turnId,
                headers: STATE.headers,
                cookie: document.cookie,
                courses,
                concurrency: Number(STATE.concurrency),
                enableVirtualWallet: Boolean(STATE.enableVirtualWallet),
                skipCaptcha: Boolean(STATE.skipCaptcha),
            };

            STATE.serverErrorNoticeKey = '';
            STATE.waitingManualCaptcha = false;
            STATE.lastCaptchaPromptId = 0;
            ManualCaptchaBridge.activePromptId = 0;
            ManualCaptchaBridge.solvedPromptId = 0;
            await requestApi('/start', 'POST', payload);
            CdnBooster.markLocalServerHealthy(true);
            STATE.isGrabbing = true;
            this.startPolling();
            UI.render();
        },
        async stop() {
            this.stopPolling();
            let stopResult;
            try {
                stopResult = await requestApi('/stop', 'POST', {});
            } catch (error) {
                if (STATE.isGrabbing) this.startPolling();
                throw error;
            }
            STATE.isGrabbing = false;
            STATE.waitingManualCaptcha = false;
            STATE.rps = 0;
            STATE.workers = 0;
            const removedCourses = uniqueNonEmpty(
                ((stopResult?.removedCourses || []).map(id => normalizeLessonAssoc(id)).filter(id => id !== null))
            ).map(Number);
            const removedSet = new Set([...STATE.courses.filter(course => course.removeAfterStop).map(course => course.lessonAssoc), ...removedCourses]);
            if (removedSet.size > 0) {
                AutoContext.markNativeSelectedCacheDirty();
            }
            this.stopPolling();
            CourseStore.replace(STATE.courses.filter(course => !removedSet.has(course.lessonAssoc)).map(course => ({
                ...course,
                status: isCourseSuccessful(course) ? course.status : 'pending',
                removeAfterStop: false,
            })));
            TableEnhancer.decorateRows();
        },
        async pollGrabStatus(generation = this.pollGeneration) {
            const revision = this.serverStatusRevision;
            const status = await requestApi('/status', 'GET');
            CdnBooster.markLocalServerHealthy(true);
            if (generation !== this.pollGeneration || revision !== this.serverStatusRevision) return;
            this.syncCoursesFromServer(status?.courses);
            if (this.handleServerError(status)) {
                UI.render();
                return;
            }
            STATE.rps = Number(status?.rps || 0);
            STATE.workers = Number(status?.workers || 0);
            if (status?.scriptVersion) STATE.serverScriptVersion = String(status.scriptVersion);
            STATE.waitingManualCaptcha = Boolean(status?.waitingManualCaptcha);
            STATE.captchaLessonAssoc = status?.captchaLessonAssoc ?? null;
            if (STATE.waitingManualCaptcha) {
                const promptId = Number(status?.captchaPromptId || 0);
                if (promptId !== STATE.lastCaptchaPromptId) {
                    STATE.lastCaptchaPromptId = promptId;
                    ManualCaptchaBridge.openNativeCaptchaModal(promptId);
                }
            }
            if (STATE.isGrabbing && status?.running === false) {
                STATE.isGrabbing = false;
                STATE.waitingManualCaptcha = false;
                this.stopPolling();
            }
            UI.render();
        },
        startPolling() {
            this.stopPolling();
            const generation = this.pollGeneration;
            const poll = async (method, delay, label) => {
                try {
                    await this[method](generation);
                } catch (error) {
                    if (method === 'pollGrabStatus') CdnBooster.markLocalServerHealthy(false);
                    if (generation === this.pollGeneration) console.warn(`[选课助手] ${label}:`, error.message || error);
                } finally {
                    if (generation === this.pollGeneration && STATE.isGrabbing) {
                        const timer = setTimeout(() => {
                            this.pollTimers.delete(timer);
                            poll(method, delay, label);
                        }, delay);
                        this.pollTimers.add(timer);
                    }
                }
            };
            poll('pollGrabStatus', 200, '获取服务端状态失败');
            poll('syncSelectedCourses', 5000, '已选课程同步失败');
        },
        stopPolling() {
            this.pollGeneration++;
            this.serverStatusRevision++;
            this.pollTimers.forEach(timer => clearTimeout(timer));
            this.pollTimers.clear();
        },
    };

    function init() {
        console.log('[选课助手] 脚本已启动 ');
        watchDialog();
        Persistence.load();
        let uiMounted = false;
        const runInitialCourseSync = () => {
            if (uiMounted && STATE.courses.length > 0 && STATE.studentId && STATE.turnId && Object.keys(STATE.headers).length > 0) {
                ExecutionEngine.syncCourseDetails(STATE.courses.map(c => c.lessonAssoc)).catch(err => console.warn('[选课助手] 初始化课程详情同步失败:', err.message || err));
            }
        };
        const mountUi = async () => {
            AutoContext.syncFromPage();
            rebuildConflicts();
            UI.createPanel();
            TableEnhancer.init();
            uiMounted = true;
            UI.render();
            if (STATE.courses.length) {
                runInitialCourseSync();
            } else {
                ExecutionEngine.refreshSelectedCourses().then(() => UI.render())
                    .catch(err => console.warn('[选课助手] 初始化课表同步失败:', err.message || err));
            }
            showFirstRunNotice();
            const revision = ExecutionEngine.serverStatusRevision;
            requestApi('/status', 'GET').then((status) => {
                CdnBooster.markLocalServerHealthy(true);
                if (revision !== ExecutionEngine.serverStatusRevision) return;
                STATE.isGrabbing = Boolean(status?.running);
                STATE.rps = Number(status?.rps || 0);
                STATE.workers = Number(status?.workers || 0);
                if (status?.scriptVersion) STATE.serverScriptVersion = String(status.scriptVersion);
                ExecutionEngine.syncCoursesFromServer(status?.courses);
                if (ExecutionEngine.handleServerError(status)) {
                    STATE.isGrabbing = false;
                }
                if (STATE.isGrabbing) {
                    ExecutionEngine.startPolling();
                }
                UI.render();
            }).catch(error => {
                CdnBooster.markLocalServerHealthy(false);
                console.warn('[选课助手] 无法连接本地服务:', error.message || error);
            });
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', mountUi);
        } else {
            mountUi();
        }
        XHRInterceptor.init();
    }

    init();

})();
