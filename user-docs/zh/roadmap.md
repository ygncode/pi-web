# 路线图

这里列出 pi-web 的计划功能，以及之前计划过、现在已经完成的功能。没有具体日期：pi-web 是利用业余时间开发的。

## 已完成

下面这些原本在清单上，现在已经是 pi-web 的一部分：

| 功能 | 作用 |
|---|---|
| **引导 / 排队中** ([#46](https://github.com/ygncode/pi-web/issues/46)) | 在 pi 还在运行时发送后续指令，或者让消息排队等到下一轮处理。 |
| **计划任务** ([#44](https://github.com/ygncode/pi-web/issues/44)) | 在 `/schedules` 页面设置提示词自动运行，比如每日站会、晨间总结、周期性任务。 |
| **可配置的默认显示设置** ([#48](https://github.com/ygncode/pi-web/issues/48)) | 为所有会话设置思考内容、工具和工具输出默认是否显示。 |
| **Git diff**（[#47](https://github.com/ygncode/pi-web/issues/47) 的一部分） | 在会话的 diff 弹窗中查看工作区里未提交的改动，还可以添加评审评论。 |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | 在上下文弹出框中操作，或者直接输入 `/compact`，就能压缩长对话，不需要终端。 |

## 接下来

| # | 功能 | 作用 |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Telegram 和 Discord 机器人** | 通过 Telegram 或 Discord 和 pi 聊天，当作随身的个人助理。 |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **用量洞察** | 跨会话统计令牌用量、估算费用和做分析，不再局限于会话菜单里的单个会话明细。 |

## 计划中

| # | 功能 | 作用 |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **文件浏览器** | 直接在 pi-web 里浏览项目文件树。需要手动开启，所以不会打扰你。 |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **自定义快捷键** | 可以重新绑定每一个键盘快捷键，配合你的使用习惯。 |

## 目标

pi-web 应该让每个人都能顺手地使用 pi：无论是整天泡在终端里的开发者，还是从来不打开终端的人。

## 你的想法

写代码之前，请先[提一个 issue](https://github.com/ygncode/pi-web/issues/new)。pi-web 还处于早期阶段，只有我们事先讨论过的 pull request 才会被接受。
