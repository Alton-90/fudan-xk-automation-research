# fudan-xk-automation-research

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-0B57D0.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-146C2E.svg)](https://nodejs.org/)
[![GitHub Stars](https://img.shields.io/github/stars/Alton-90/fudan-xk-automation-research?style=flat&color=FBBC04)](https://github.com/Alton-90/fudan-xk-automation-research/stargazers)

> [!IMPORTANT]
> **学术与工程技术研究声明（Research & Educational Purpose Only）**  
> 本仓库仅作为 **现代单页应用（SPA）前端状态同步、浏览器 UserScript 交互设计、以及带速率保护的受控异步任务调度（Rate-Limited Task Scheduling）** 的软件工程研究示例。  
> - **严禁滥用**：作者绝不支持、亦不鼓励任何干扰学校教务系统正常运行、破坏选课公平性或进行高频恶意请求的行为。  
> - **无验证码破解**：本项目**不包含**任何图形验证码识别、题库查表或绕过代码；所有涉及人机验证的环节均遵循 **Human-in-the-Loop（人在回路）** 原则，挂起任务并交由用户本人在原网页手动完成。  
> - 使用者须自行承担使用本代码产生的一切风险与责任，并严格遵守所在高校的网络与教务管理规定。

---

## 核心架构与防滥用设计（Anti-Abuse Guardrails）

为确保实验代码不会对目标服务器产生异常负载或被不当改造为代抢服务，本项目在代码层内置了以下**硬性安全护栏**：

1. **受控并发与队列上限**：单门课程并发协程硬上限锁定为 `MAX_CONCURRENCY = 3`，单次候选课程数上限锁定为 `MAX_COURSES = 15`。
2. **分层速率限制与锁座 VIP 直通（Tiered Rate Limiting & Polite Backoff）**：对日常余量预检请求启用全局节流（`MAX_GLOBAL_RPS = 15`）与带随机抖动的退避休眠（`450ms ~ 700ms`），杜绝零间隔紧循环轰炸；同时为检测到余量后的关键选课提交请求保留零排队快速通道，兼顾服务器友好性与响应实时性。
3. **异常自动熔断（Circuit Breaker）**：检测到 `HTTP 401 / 403`（凭证失效）或 `HTTP 429`（频率受限）时立即熔断终止所有协程。
4. **仅限本机回环与严格跨域白名单**：服务端强制仅绑定本地回环地址（`127.0.0.1` / `localhost`），拒绝绑定公网网卡；CORS 仅允许目标选课域与本机控制台访问，杜绝第三方恶意网页跨站探测。
5. **免验预检 + 一票一课优先级互斥锁**：仅在免验预检确认存在可用名额后才按列表优先级串行唤起原生验证窗口，避免无意义的重复验证。

---

## 快速开始（One-Click Launcher）

### 环境要求
- [Node.js](https://nodejs.org/) `>= 20`
- 浏览器已安装 [Tampermonkey](https://www.tampermonkey.net/) 扩展（注：Chrome / Edge 需在扩展管理页开启**「允许用户脚本」**权限）

### 1. 启动本地研究控制台
- **Windows**：双击根目录下的 `start.bat`
- **macOS / Linux**：终端执行 `./start.sh`
- **CLI 命令**：执行 `npm start`

启动器将自动检查运行环境、按需安装依赖，并在浏览器打开 Google Material 3 浅色风格的本地控制台（默认监听 `http://127.0.0.1:30522`）。

### 2. 安装与自动同步 UserScript（油猴脚本）

支持两种安装方式，且**均支持自动同步本仓库后续的代码更新**：

- **方式 A（推荐 · 本地启动器一键安装）**：启动本地服务后，点击控制台右上角的 **「安装脚本」** 按钮即可安装自包含单文件脚本。当本地 `git pull` 更新代码后，网页悬浮窗也会自动检测版本差异并提示一键同步。
- **方式 B（GitHub 直链安装 / 自动更新）**：浏览器启用 Tampermonkey 后直接访问以下任一链接触发安装（脚本内置 `@updateURL`，后续仓库推送新版本时 Tampermonkey 将自动同步更新）：
  - GitHub Raw：https://raw.githubusercontent.com/Alton-90/fudan-xk-automation-research/main/userscript/course-grabber.user.js
  - jsDelivr 镜像：https://cdn.jsdelivr.net/gh/Alton-90/fudan-xk-automation-research@main/userscript/course-grabber.user.js

---

## 开发与自检命令

修改 `userscript/course-grabber-ui.js` 后，请运行同步命令将 UI 资源内联打包至 `.user.js` 单文件中，以便远程用户无外部依赖直接更新：

```bash
# 将 UI 模板与 SVG 图标同步内联至 userscript/course-grabber.user.js
npm run sync

# 运行语法检查、安全护栏测试与一票一课状态机自动化测试
npm test
```

---

## 作者与开源致谢（Author, Contributors & Attribution）

- **维护作者（Author）**：[**Alton-90**](https://github.com/Alton-90)
- **协作贡献者（Contributors）**：**Gemini** & **Claude**
- **开源协议**：本项目基于 [**GNU Affero General Public License v3.0 (AGPL-3.0)**](./LICENSE) 协议开源。
- **上游项目致谢**：本项目衍生自开源仓库 [LinearSakana/fudan-xk-automation](https://github.com/LinearSakana/fudan-xk-automation)（Licensed under GNU AGPL v3.0），特此感谢原作者的基础架构设计。
- **本分支主要变更说明（2026）**：
  1. **移除自动验证码模块**：彻底删除原有的远程坐标题库查表与自动滑块请求逻辑（`captcha.js`），重构为纯人工参与的 `ManualCaptchaBridge` 与一票一课优先级互斥状态机。
  2. **防滥用与安全加固**：新增分层速率节流器（VIP 锁座零延迟直通）、满员礼貌退避抖动、并发与课程数硬上限、HTTP 401/429 熔断器、回环地址强制绑定与严格 Origin 白名单。
  3. **UI 与交互重设计**：采用 Google Material Design 3 浅色设计语言与全套定制 SVG 矢量图标重构悬浮窗、课表组件与新增的本地 Web 控制台；新增一键启动器（`launcher.js` / `start.bat` / `start.sh`）、Vue 表格行内候选按钮及防白屏容灾型静态资源本地只读中转。
  4. **新版选课前端全视图与完整协议对齐**：基于根级 Vuex 状态树与原生 `dirty` 缓存协议，完整适配「培养方案 / 重修课程 / 公选课 / 跨专业 / 全部课程 / 课表选课」双模式及 `<el-drawer>` 抽屉选课；支持替代选课、意愿值轮次、打包课多教学班 DTO 透传与多宿主原生滑块原地零跳切换起。

根据 AGPL-3.0 协议要求，任何基于本仓库修改、分发或通过网络提供服务的衍生版本，均须保留版权与修改声明并以相同 AGPL-3.0 协议公开完整源代码。

---

## Star History

<a href="https://star-history.com/#Alton-90/fudan-xk-automation-research&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Alton-90/fudan-xk-automation-research&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=Alton-90/fudan-xk-automation-research&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=Alton-90/fudan-xk-automation-research&type=Date" />
 </picture>
</a>
