# 路线图

pi-web 面向两类用户：

- **开发者** — 他们日常使用终端，但希望能在移动设备上继续会话、将任务交给远程服务器，或随时随地关注长时间运行的任务。
- **非开发者** — 他们只想要一款好看、好用的 AI 应用。打开、输入、畅聊。无需终端，无需 SSH，不会困惑。像最易用的 AI 工具一样简单，同时拥有模型选择权和开源自由。

以下是即将推出的内容。

---

## 现在（已发布）

[功能表](README.md#what-you-can-do-with-pi-web)中列出的所有功能现已上线。

曾列入路线图、现已发布的功能：

| 功能 | 功能说明 |
|---|---|
| **Steering / 队列** ([#46](https://github.com/ygncode/pi-web/issues/46)) | 在 pi 仍在运行时发送后续指令，或将消息排入队列，等待下一轮处理。 |
| **调度器** ([#44](https://github.com/ygncode/pi-web/issues/44)) | 从 `/schedules` 页面安排提示词自动运行 — 每日站会、晨间摘要、重复任务等。 |
| **可配置的显示默认值** ([#48](https://github.com/ygncode/pi-web/issues/48)) | 为所有会话设置思考过程、工具及工具输出的首选可见性。 |
| **Git diff**（[ #47](https://github.com/ygncode/pi-web/issues/47) 的一部分） | 在会话 diff 弹窗中查看工作树中尚未提交的更改，并添加审阅评论。 |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | 在上下文弹出框中，或输入 `/compact`，即可压缩较长的对话，无需使用终端。 |

---

## 即将推出

| # | 功能 | 功能说明 |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Telegram 和 Discord 机器人** | 通过 Telegram 或 Discord 与 pi 聊天 — 非常适合随时随地使用个人助理。 |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **用量洞察** | 跨会话追踪 token、估算费用并提供分析 — 超越会话菜单中的单会话明细。 |

---

## 计划中

| # | 功能 | 功能说明 |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **文件浏览器** | 直接在 pi-web 中浏览项目文件树。可选择启用，不会碍事。 |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **自定义快捷键** | 重新映射所有键盘快捷键，适应你的肌肉记忆。 |

---

## 愿景

长期目标：pi-web 应成为**人人都能使用的 pi 界面**。

- **非开发者**像使用其他应用一样打开它。选择模型，输入，完成。无需接触命令行。
- **开发者**获得深度集成 — 远程交接、多会话仪表板、了解 Git 的浏览体验、消息机器人。
- **所有人**都能自由选择模型、享受开源透明，并拥有一款处处都经过用心打磨的界面。

---

> 💡 有想法吗？[提交 issue](https://github.com/ygncode/pi-web/issues/new)或参与讨论。
