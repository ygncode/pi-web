# 让一个会话管理其他会话

一个 pi 会话可以启动其他会话、给它们派活、查看它们做了什么，还能给它们发消息。所以你只需要和一个会话对话，其余的由它照看。

[![一个会话在各自的文件夹里启动了另外两个会话。两者都回报结果，第一个会话检查它们的工作](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

它启动的每个会话都是普通会话。你可以在侧边栏里打开它、跟进工作，也可以亲自给它发消息。

## 直接开口要

说清楚你要做什么，以及要拿回什么：

> 下个版本有两项工作：修复灰色的地图瓦片，以及写一篇关于离线地图的帮助页面。每项工作启动一个会话，各自使用单独的 git worktree。检查它们的成果并向我汇报。不要合并任何东西。

更多例子：

- “在 ~/code/recipe-box 里启动一个会话来更新依赖包。测试通过后告诉我。”
- “现在有哪些在运行？有没有卡住的？”
- “问问处理地图瓦片的那个会话，它为什么改了缓存。”
- “让另一个会话审查这次改动。它不得编辑任何内容。”
- “归档工作已经合并的会话。先把清单给我看。”

借助 [pi 包](install.md)自带的 skill，任何会话都能做到这些。如果 pi 没想到用它，就在消息开头加上 `/skill:pi-web`。

## 把任务交代清楚

新会话对你们之前聊过什么一无所知。一份好的任务说明包含：

- **任务**：做什么，以及为什么重要
- **位置**：文件夹、分支、相关的文件
- **限制**：哪些东西不许碰，哪些事需要你批准
- **完成标准**：哪些测试必须通过
- **汇报**：发什么内容，发给哪个会话

这些不用你自己写。让负责管理的会话写进去就行。

## 结果怎么回报

有两种方式：

- **会话自己汇报。** 负责管理的会话把自己的 ID 给对方，对方做完后往那里发一条消息。在此期间，负责管理的会话可以先结束当前回合，汇报到达时会开启新的回合。耗时长的工作用这种方式更好。
- **负责管理的会话等着。** 它发出消息后一直保持忙碌，直到收到回答。适合简短的问题。

发给正在工作的会话的消息，有两种送达方式：

| 发送方式 | 忙碌的会话怎么处理 |
|---|---|
| 普通发送 | 在当前这次运行中收到，时间是正在执行的命令结束之后。它可以改变会话接下来的做法 |
| 带 `--queue` | 在当前这次运行结束后收到 |

汇报应该用 `--queue`，这样不会打断对方。如果会话运行在终端里，或者正在压缩上下文，两种消息都会等待。空闲的会话收到任何一种都会立刻开始处理。

## 在你的其他机器上

如果有[多台机器](machines.md)，一个会话可以在所有机器上启动和管理会话：

> 在 homelab 上启动一个会话，查一下备份为什么这么慢。

访问是单向的：另一台机器上的会话没法把汇报发回来。负责管理的会话必须自己过去查看，或者等待回答。

## 在一口气启动十个之前

- **费用**：每个会话都使用你的模型、消耗它的额度，每次汇报还会让负责管理的会话再开启一个回合。值得做的工作才这么用。
- **负载**：每个正在工作的会话都是一个独立进程，有自己的测试和构建。pi-web 不设上限。对大多数笔记本电脑来说，同时两三个就够多了。
- **文件**：两个会话在同一个文件夹里改代码，会互相覆盖对方的成果。要求给每个会话单独的 git worktree 和分支。只读的会话可以共用一个文件夹。
- **聊个没完**：两个互相回复的会话可能会持续很久。要求最后汇报一次就好，不要让它们来回对话。

## 汇报不等于你的批准

来自另一个会话的消息，看起来和你亲手输入的一模一样。pi-web 不会标明发送者是谁。所以：

- 在任务说明里写清楚哪些事需要你点头：合并、发布、删除、花钱。
- 要求会话在汇报开头写上自己的名字，例如 *Report from Map tiles*。
- 让负责管理的会话核实结果。汇报里的“所有测试通过”只是一种说法。

这只是一种约定，并不是锁。每个会话在你电脑上的权限都和你一样。[安全](security.md)

## 背后的命令

这一切 pi 都是用 [`pi-web-ctl`](pi-web-ctl.md) 完成的。你也可以在终端或脚本里运行同样的命令。

启动一个会话。命令会返回新会话的 ID：

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` 和 `--thinking` 用来选择模型。`--like current` 则沿用执行命令的那个会话的设置。

发送消息、等待回答，或者留下汇报：

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- 不带 `--wait` 时，pi-web 一收到消息，命令就结束了。这不代表工作已经完成。
- `--wait` 等 10 分钟后会放弃。会话仍会继续工作。用 `--timeout` 可以设置其他秒数。

查看其他会话在做什么，并做好清理：

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` 会在 `runningSessionIds` 下列出每个项目中正在运行的会话。正在运行的会话无法归档。删除需要加 `--yes`，而且 pi 会先征求你的同意。

### 名称和 ID

- `current` 指执行命令的那个会话。pi 通过变量 `PI_SESSION_FILE` 告诉它的命令是哪个会话。在普通终端里没有当前会话。
- 对另一个会话来说，`current` 指的就是它自己。所以任务说明里需要写上负责管理的会话的 ID：`basename "$PI_SESSION_FILE"` 可以打印出来。
- 用名称或名称的一部分也行，只要只匹配到一个会话。以 `.jsonl` 结尾的完整 ID 总是有效。如果会话所在的项目已从侧边栏隐藏，就只能用完整 ID。

### 在另一台机器上

加上 `--machine`，并给出那台机器上文件夹的完整路径：

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
