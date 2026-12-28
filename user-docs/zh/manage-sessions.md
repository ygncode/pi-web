# 让一个会话管理其他会话

pi 会话可以启动其他会话、给它们派活、读它们做了什么，还能给它们发消息。所以你只需要跟一个会话对话，剩下的交给它照看。

[![一个会话在各自的文件夹里启动另外两个会话。两个都汇报回来，第一个会话检查它们的工作](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

它启动的每个会话都是普通会话。你可以在侧边栏里打开它，跟进进度，也可以自己给它发消息。

## 直接提要求

说清楚你想做什么，以及你想拿到什么结果：

> 下个版本有两件事：修复灰色的地图瓦片，再写一页关于离线地图的帮助文档。为每件事启动一个会话，各自用自己的 git worktree。检查它们的工作并向我汇报。什么都不要合并。

更多例子：

- “在 ~/code/recipe-box 启动一个会话来更新依赖包。测试通过了告诉我。”
- “现在有哪些在运行，有没有卡住的？”
- “问一下处理地图瓦片的那个会话，它为什么改了缓存。”
- “让另一个会话审查这个改动。它不要编辑任何东西。”
- “把工作已经合并的会话归档。先给我看一下列表。”

靠 [pi package](install.md) 附带的 skill，这在每个会话里都能用。如果 pi 没想到用它，就在消息开头加上 `/skill:pi-web`。

## 把任务交代清楚

新会话对你们之前的对话一无所知。好的任务说明包含：

- **任务**，以及它为什么重要
- **地点**：文件夹、分支、相关的文件
- **限制**：哪些不能碰，哪些需要你批准
- **终点**：哪些测试必须通过
- **汇报**：发什么内容，发给哪个会话

这些不用你自己写。让管理会话把它们写进去就行。

## 汇报是怎么回来的

有两种方式：

- **会话自己汇报。** 管理会话把自己的 ID 给它，对方做完后往那里发一条消息。这期间管理会话可以先结束当前这一轮，汇报到了会开启新的一轮。耗时长的工作用这种方式更好。
- **管理会话等着。** 它发出消息后一直保持忙碌，直到拿到回答。适合简短的问题。

发给正在工作的会话的消息，有两种送达方式：

| 发送方式 | 忙碌的会话怎么处理 |
|---|---|
| 正常发送 | 在当前这次运行中、正在执行的命令之后收到。它可以改变会话接下来做什么 |
| 加 `--queue` | 当前这次运行结束后才收到 |

汇报应该用 `--queue`，这样不会打断对方。如果会话是在终端里运行的，或者正在压缩上下文，两种消息都要等。空闲的会话收到任何一种都会立刻开始处理。

## 在你的其他机器上

有了[多台机器](machines.md)，一个会话可以在所有机器上启动和管理会话：

> 在 homelab 上启动一个会话，查一下备份为什么慢。

访问是单向的：另一台机器上的会话没法把汇报发回来。管理会话得自己过去看，或者一直等到回答。

## 在你启动十个会话之前

- **费用**：每个会话都使用你的模型和额度，每次汇报还会让管理会话多跑一轮。值得的任务才这么做。
- **负载**：每个工作中的会话都是一个独立的进程，有自己的测试和构建。pi-web 不设上限。对大多数笔记本来说，同时两三个就够多了。
- **文件**：两个会话在同一个文件夹里改代码，会互相覆盖对方的工作。让每个会话用自己的 git worktree 和分支。只读的会话可以共用一个文件夹。
- **聊个没完**：两个互相回复的会话可能会聊很久。要求最后汇报一次就好，不要让它们来回对话。

## 汇报不等于你的批准

来自另一个会话的消息，看起来和你自己输入的一模一样。pi-web 不会标记是谁发的。所以：

- 在任务说明里写清楚哪些事需要你点头：合并、发布、删除、花钱。
- 让会话在汇报开头写上自己的名字，比如 *来自 Map tiles 的汇报*。
- 让管理会话检查结果。汇报里说的“所有测试通过”只是一个说法。

这只是约定，不是锁。每个会话在你电脑上的权限和你一样。[安全](security.md)

## 背后的命令

这些事 pi 都是用 [`pi-web-ctl`](pi-web-ctl.md) 做的。你也可以在终端或脚本里运行同样的命令。

启动一个会话。它会返回新会话的 ID：

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` 和 `--thinking` 用来选择模型。`--like current` 则沿用运行该命令的会话的模型和思考级别。

发消息、等回答或留下汇报：

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- 不加 `--wait` 时，pi-web 一收到消息命令就结束。这不代表工作已经完成。
- `--wait` 等 10 分钟后放弃，会话会继续工作。`--timeout` 可以设置别的秒数。

查看其他会话在做什么，并清理：

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` 会在 `runningSessionIds` 下列出每个项目里正在运行的会话。正在运行的会话不能归档。删除需要加 `--yes`，而且 pi 会先问你。

### 名称和 ID

- `current` 指运行该命令的会话。pi 通过变量 `PI_SESSION_FILE` 告诉它的命令当前是哪个会话。在普通终端里没有当前会话。
- 对另一个会话来说，`current` 指的是它自己。所以任务说明里需要写上管理会话的 ID：`basename "$PI_SESSION_FILE"` 可以打印出来。
- 用名称或名称的一部分也可以，只要只匹配到一个会话。以 `.jsonl` 结尾的完整 ID 总是有效。对于你从侧边栏隐藏的项目里的会话，只能用完整 ID。

### 在另一台机器上

加上 `--machine`，并给出那台机器上文件夹的完整路径：

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
