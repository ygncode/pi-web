# 让 pi 控制 pi-web

pi 可以替你使用 pi-web。在任意会话里，直接说出你想做什么：

- “在 ~/blog 里开一个会话，让它起草本周的文章。”
- “添加一个计划任务，在新加坡时间凌晨 2 点检查备份。”
- “把这个会话重命名为 inbox triage。”
- “我所有机器上现在都在运行什么？”
- “把这个写到笔记里。”

这是通过 [pi 包](install.md)自带的一个技能实现的。如果 pi 自己没想到用它，就在消息开头加上 `/skill:pi-web`。

## 命令行工具

这个技能使用 `pi-web-ctl`，你自己的脚本也可以用它。它需要 Python 3 和一个正在运行的 pi-web。它位于 `~/.pi/agent/bin`，pi 知道这个目录，但你的终端未必知道。你可以在当前终端里添加这个文件夹，或者把下面这行写进 `~/.bashrc` 或 `~/.zshrc`：

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

然后：

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

除非帮助信息另有说明，输出都是 JSON。

### 会话

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

指定会话时，可以用它的标题或标题的一部分、它的 ID 或 ID 的前几个字符，在 pi 内部还可以用 `current`。如果匹配到多个，你会得到一个列表供选择。

会话之间如何协作、一个会话如何管理其他会话，另有专门的页面：[用一个会话管理其他会话](manage-sessions.md)。

`--wait` 会等待回答并打印出来。`--queue` 会在当前这次运行结束后再发送消息。

### 计划任务

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### 设置、主题和笔记

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### 其他机器

加上 `--machine NAME`，就可以在[你的其他机器](machines.md)上运行命令。`--machine all` 可用于 `session list` 和 `project list`。

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## 哪些操作会先征求你同意

删除会话、项目或主题，移除机器，以及更新或重启 pi-web，都需要 `--yes`。删除计划任务或评论则不需要。这个技能会要求 pi：只有在你同意了这项具体操作之后，才能使用它。

pi 仍然可以做它的工具允许的任何事情。`--yes` 防的是误操作，防不了能访问你电脑的人。

## 其他接口

`pi-web-ctl api` 使用你的令牌直接调用 HTTP API：

```bash
pi-web-ctl api GET /api/version
```

[接口列表](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)是开发者文档的一部分。它可能随版本变化。
