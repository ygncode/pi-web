# 让 pi 控制 pi-web

pi 可以替你操作 pi-web。在任意会话里说出你想做什么就行：

- “在 ~/blog 里新建一个会话，让它起草这周的文章。”
- “添加一个计划任务，在新加坡时间凌晨 2 点检查备份。”
- “把这个会话重命名为收件箱整理。”
- “我所有机器上都在运行什么？”
- “把这个记到笔记里。”

这靠的是 [pi 包](install.md)自带的一个技能。如果 pi 自己没想到用它，就在消息开头加上 `/skill:pi-web`。

## 命令行工具

这个技能用的是 `pi-web-ctl`，你自己的脚本也可以用它。它需要 Python 3 和一个正在运行的 pi-web。它位于 `~/.pi/agent/bin`，pi 知道这个位置，但你的终端未必知道。你可以只为当前终端添加这个文件夹，也可以把下面这行写进 `~/.bashrc` 或 `~/.zshrc`：

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

然后：

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

除非帮助信息另有说明，否则输出都是 JSON。

### 会话

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

指定会话时，可以用它的标题或标题的一部分，也可以用它的 ID 或 ID 的前几个字符，在 pi 里面还可以用 `current`。如果匹配到多个，会列出来让你选。

会话之间如何协作、一个会话如何管理其他会话，有单独的一页介绍：[用会话管理会话](manage-sessions.md)。

`--wait` 会等待回答并打印出来。`--queue` 会在当前运行结束后再发送消息。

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

加上 `--machine NAME`，就能在[你的其他机器](machines.md)上运行命令。`--machine all` 适用于 `session list` 和 `project list`。

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## 哪些操作会先征求你同意

删除会话、项目或主题，移除机器，以及更新或重启 pi-web，都需要 `--yes`。删除计划任务或评论则不需要。这个技能会要求 pi：只有在你同意了这个具体操作之后，才能加上这个参数。

只要是工具允许的事，pi 仍然都能做。`--yes` 防的是误操作，防不了能访问你电脑的人。

## 其他接口

`pi-web-ctl api` 会用你的令牌直接调用 HTTP API：

```bash
pi-web-ctl api GET /api/version
```

[接口列表](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)属于开发者文档的一部分，不同版本之间可能会有变化。
