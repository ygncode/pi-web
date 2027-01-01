# 让 pi 控制 pi-web

pi 可以替你使用 pi-web。在任意会话中，直接说出你想做的事：

- “在 ~/blog 里开一个会话，让它起草本周的文章。”
- “添加一个计划任务，在新加坡时间凌晨 2 点检查备份。”
- “把这个会话重命名为‘收件箱整理’。”
- “我所有的机器上都有什么在运行？”
- “我的机器现在有多忙？”
- “把这个写到笔记里。”

这是通过 [pi 软件包](install.md)自带的一个技能实现的。如果 pi 自己没有想到用它，请在消息开头加上 `/skill:pi-web`。

## 命令行工具

这个技能使用 `pi-web-ctl`，你自己的脚本也可以用它。它需要 Python 3，并且 pi-web 正在运行。它位于 `~/.pi/agent/bin`，pi 知道这个位置，但你的终端不一定知道。你可以只为当前终端添加这个文件夹，也可以把这一行写进 `~/.bashrc` 或 `~/.zshrc`：

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

然后：

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

输出为 JSON，帮助中另有说明的除外。

### 会话

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

指定会话时，可以用它的标题或标题的一部分，也可以用它的 ID 或 ID 的前几个字符；在 pi 内部还可以用 `current`。如果有多个会话匹配，你会得到一个列表，从中选择即可。

会话之间如何协作，以及一个会话如何管理其他会话，有单独的页面介绍：[用一个会话管理其他会话](manage-sessions.md)。

`--wait` 会等待回答并将其打印出来。`--queue` 会在当前运行结束后再发送消息。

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

加上 `--machine NAME`，就可以在[你的其他机器](machines.md)中的某一台上执行命令。`--machine all` 可用于 `session list` 和 `project list`。

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` 显示 CPU、内存和可用磁盘空间。后面写上机器的名称，或者写 `all`。不写名称时，显示的是当前这台电脑。

## 哪些操作需要先确认

删除会话、项目或主题，移除机器，以及更新或重启 pi-web，都需要加上 `--yes`。删除计划任务或评论则不需要。使用 `--machine` 时，如果那台机器上有会话正在运行或有终端开着，更新会被拒绝。它会列出这些会话和终端，你需要分别用 `--stop-sessions` 和 `--end-terminals` 表示同意。技能会告诉 pi，只有在你明确同意了该项操作之后，才能使用它。

pi 仍然可以做它的工具所允许的任何事。`--yes` 防的是误操作，防不了能访问你电脑的人。

## 其他任意端点

`pi-web-ctl api` 使用你的令牌直接调用 HTTP API：

```bash
pi-web-ctl api GET /api/version
```

[端点列表](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)属于面向开发者的文档，不同版本之间可能会有变化。
