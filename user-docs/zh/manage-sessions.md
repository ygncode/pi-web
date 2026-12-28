# 让一个会话管理其他会话

一个 pi 会话可以启动其他会话、给它们分派工作、查看它们做了什么，还可以给它们发消息。所以你只需要和一个会话对话，其余的由它照管。

[![一个会话在各自的文件夹中启动另外两个会话。两个会话都发回报告，第一个会话检查它们的工作](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

它启动的每个会话都是普通会话。你可以在侧边栏中打开它，跟进工作进展，也可以亲自给它发消息。

## 直接开口

说清楚你想完成什么，以及想拿回什么：

> 下个版本有两项工作：修复地图瓦片显示为灰色的问题，再写一个关于离线地图的帮助页面。每项工作启动一个会话，各用一个单独的 git worktree。检查它们的工作，然后向我汇报。不要合并任何内容。

更多示例：

- “在 ~/code/recipe-box 中启动一个会话来更新依赖包。测试通过后告诉我。”
- “现在有哪些在运行？有没有卡住的？”
- “问问负责地图瓦片的那个会话，它为什么改了缓存。”
- “让另一个会话审查这项改动。它不可以编辑任何内容。”
- “把更改已经合并的会话归档。先把列表给我看。”

这在每个会话中都可以用，靠的是 [pi 软件包](install.md)附带的技能。如果 pi 没想到用它，请在消息开头加上 `/skill:pi-web`。

## 把任务交代清楚

新会话对你们之前的对话一无所知。一份好的任务说明包含：

- **任务：**要做什么，以及为什么重要
- **位置：**文件夹、分支、相关的文件
- **限制：**哪些东西不可以碰，哪些事需要你批准
- **完成标准：**哪些测试必须通过
- **报告：**发送什么内容，发给哪个会话

这些不用你自己写。让负责管理的会话把它们写进去就行。

## 报告如何传回

有两种方式：

- **会话自己汇报。** 负责管理的会话把自己的 ID 告诉对方，对方完成工作后向这个 ID 发消息。在此期间，负责管理的会话可以先结束当前回合。报告一到，就会开始新的回合。耗时长的工作用这种方式更好。
- **负责管理的会话等待。** 它发出消息后一直保持忙碌，直到收到答复。这适合简短的问题。

发给正在工作中的会话的消息，有两种送达方式：

| 发送方式 | 忙碌的会话如何处理 |
|---|---|
| 正常发送 | 在当前这次运行中收到，时间是正在执行的命令结束之后。它可以改变会话接下来的做法 |
| 使用 `--queue` | 在当前这次运行结束后收到 |

报告应该使用 `--queue`，以免打断对方。如果会话在终端中运行，或者正在压缩上下文，两种消息都要等待。空闲的会话收到任意一种都会立即开始处理。

## 在你的其他机器上

有了[多台机器](machines.md)，一个会话就能在所有机器上启动和管理会话：

> 在 homelab 上启动一个会话，查一下备份为什么很慢。

访问是单向的：另一台机器上的会话无法把报告发回来。负责管理的会话必须自己去那边查看，或者等待答复。

## 一次启动十个之前

- **费用：**每个会话都会使用你的模型并占用它的额度，每份报告还会让负责管理的会话再开始一个回合。只把值得的工作交给它们。
- **负载：**每个工作中的会话都是一个独立的进程，各自运行测试和构建。pi-web 不设上限。对大多数笔记本电脑来说，同时两三个就够了。
- **文件：**两个会话在同一个文件夹中修改代码，会互相覆盖对方的工作。让每个会话使用各自的 git worktree 和分支。只读取内容的会话可以共用一个文件夹。
- **聊个没完：**两个互相回复的会话可能会持续很久。只要求它们最后交一份报告，而不是来回对话。

## 报告不代表你的批准

来自另一个会话的消息，看起来和你自己输入的完全一样。pi-web 不会标记是谁发的。所以：

- 在任务说明中写明哪些事需要你同意：合并、发布、删除、花钱。
- 要求会话在报告开头写上自己的名称，例如 *Report from Map tiles*。
- 让负责管理的会话核实结果。报告里说“所有测试都通过了”，也只是一个说法。

这只是约定，并不是强制限制。每个会话在你的电脑上都拥有和你相同的权限。[安全](security.md)

## 背后的命令

以上这些，pi 都是用 [`pi-web-ctl`](pi-web-ctl.md) 完成的。你也可以在终端或脚本中运行同样的命令。

启动一个会话。命令会返回新会话的 ID：

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` 和 `--thinking` 用来选择模型。`--like current` 则沿用执行该命令的会话的这两项设置。

发送消息、等待答复，或者留下报告：

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- 不加 `--wait` 时，pi-web 一收到消息，命令就结束。这并不表示工作已经完成。
- `--wait` 在 10 分钟后放弃等待。会话会继续工作。`--timeout` 可以设置其他秒数。

查看其他会话在做什么，并做好清理：

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` 在 `runningSessionIds` 下列出每个项目中正在运行的会话。正在运行的会话无法归档。删除需要加 `--yes`，而且 pi 会先征求你的同意。

### 名称和 ID

- `current` 指执行命令的那个会话。pi 通过变量 `PI_SESSION_FILE` 告诉它运行的命令是哪个会话。在普通终端中没有当前会话。
- 对另一个会话来说，`current` 指的是它自己。所以任务说明中需要写上负责管理的会话的 ID：`basename "$PI_SESSION_FILE"` 会输出这个 ID。
- 也可以用名称或名称的一部分，前提是只匹配到一个会话。以 `.jsonl` 结尾的完整 ID 总是有效。如果会话所在的项目已经从侧边栏中隐藏，就只能用完整 ID。

### 在另一台机器上

加上 `--machine`，并给出文件夹在那台机器上的完整路径：

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
