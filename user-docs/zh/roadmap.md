# 路线图

pi-web 接下来打算做什么，以及之前计划过、现在已经做完的内容。这里没有日期：pi-web 是利用业余时间开发的。

## 已完成

以下功能原本在这份清单上，现在已经是 pi-web 的一部分：

| 功能 | 作用 |
|---|---|
| **引导 / 排队** ([#46](https://github.com/ygncode/pi-web/issues/46)) | 在 pi 还在运行时发送后续指令，或者让消息排队，留到下一轮处理。 |
| **计划任务** ([#44](https://github.com/ygncode/pi-web/issues/44)) | 在 `/schedules` 页面设置让提示词自动运行，比如每日站会、早间总结和其他重复性任务。 |
| **可配置的默认显示方式** ([#48](https://github.com/ygncode/pi-web/issues/48)) | 设置思考过程、工具和工具输出默认是否显示，对所有会话生效。 |
| **Git diff**（[#47](https://github.com/ygncode/pi-web/issues/47) 的一部分） | 在会话的 diff 弹窗中查看工作区里未提交的改动，并添加审查评论。 |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | 在上下文弹出框中操作或输入 `/compact`，就能压缩很长的对话，不需要终端。 |

## 接下来

| # | 功能 | 作用 |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Telegram 和 Discord 机器人** | 通过 Telegram 或 Discord 和 pi 聊天，当作随身的个人助理。 |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **用量分析** | 跨会话统计 token、估算费用并做数据分析，不再只有会话菜单里的单个会话明细。 |

## 计划中

| # | 功能 | 作用 |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **文件浏览器** | 直接在 pi-web 里浏览项目的文件树。需要手动开启，所以不会打扰你。 |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **自定义快捷键** | 每个键盘快捷键都可以重新设置，按你的习惯来。 |

## 目标

pi-web 应该让每个人都能方便地使用 pi：不管是整天待在终端里的开发者，还是从来不打开终端的人。

## 你的想法

写代码之前，请先[提一个 issue](https://github.com/ygncode/pi-web/issues/new)。pi-web 还处于早期阶段，只有事先讨论过的 pull request 才会被接受。
