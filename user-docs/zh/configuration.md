# 选项、变量和文件

大多数内容都在“设置”页面里设置。本页列出的是在那之外设置的内容。

## 命令行

```bash
~/.pi/agent/bin/pi-web [options]
```

| 选项 | 默认值 | 作用 |
|---|---|---|
| `-p PORT` | `31415` | 监听的端口 |
| `-host ADDRESS` | `127.0.0.1` | 监听的地址。只要不是本机地址，就需要令牌 |
| `-o` | | 打开浏览器 |
| `-headless` | | 不提供网页，只提供[另一个 pi-web](machines.md#turn-off-the-pages-of-a-machine) 需要的内容 |
| `-insecure` | | 允许在没有令牌的情况下使用其他地址。**危险**，仅供测试。只适用于 IP 地址和[本机的名称](remote-access.md#your-local-network) |
| `-version` | | 显示版本号 |

同一时间只能运行一个 pi-web。使用 `-host` 时，pi-web 不会设置 Tailscale。

[预览](preview.md)使用 31420 到 31519 的端口。如果 pi-web 换了端口，预览端口就从该端口加 5 开始。

### 更改端口

登录时自动启动的 pi-web，其端口写在启动它的那个文件里。

**Linux：** 运行 `systemctl --user edit pi-web.service`，输入以下几行并保存。然后在 pi 中输入 `/pi-web restart`。

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS：** 在 `~/Library/LaunchAgents/com.pi-web.plist` 中修改 `31415`，然后输入 `/pi-web restart`。重新安装会把它改回默认值。

**Windows：** 目前还没有这项设置。

## 环境变量文件

pi-web 在登录时启动，会读取 `~/.config/pi-web/env`，并把其中的变量传给 pi。[终端](browser-terminal.md)也会得到这些变量，但令牌除外。每行的格式是 `NAME=value`，不加 `export`：

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

修改后，在 pi 中输入 `/pi-web restart`。在 macOS 或 Linux 上手动启动的 pi-web 不会读取这个文件，它使用的是启动它的那个终端里的变量。

| 变量 | 作用 |
|---|---|
| `PI_WEB_TOKEN` | 访问令牌。没有它，pi-web 只响应本机的访问，并拒绝通过 Tailscale 或代理发来的请求 |
| `PI_WEB_HEADLESS` | 设为 `1` 等同于 `-headless` |
| `PI_CODING_AGENT_DIR` | pi 存放数据的位置（如果不在 `~/.pi/agent`） |
| `PATH` | 在哪里查找 `pi`、`git` 和 `gh`。安装程序会保存你安装时的值 |

pi-web 在 pi 数据文件夹下的 `sessions` 文件夹中查找会话。如果你用 `PI_CODING_AGENT_SESSION_DIR` 或 `--session-dir` 只移动了会话，pi-web 就找不到它们。

对于安装程序，`PI_WEB_INSTALL_DIR` 用来设置程序的安装文件夹。

## 文件

| 路径 | 内容 |
|---|---|
| `~/.pi/agent/sessions/` | 你的会话。由 pi 写入；pi-web 会添加名称和标签 |
| `~/.pi/agent/archives/` | 已归档的会话 |
| `~/.pi/agent/pi-web.sqlite` | 设置、计划任务、便笺、批注和排队中的消息 |
| `~/.pi/agent/pi-web/themes/` | 你的主题 |
| `~/.pi/agent/pi-web/machines.json` | 你的其他机器及其令牌 |
| `~/.pi/agent/pi-web/session-key` | 让你的浏览器保持登录状态的密钥。没有它，所有浏览器都必须重新登录 |
| `~/.pi/agent/pi-web/remote.json` | [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)的密钥（如果你连接了这台电脑）。请务必保密 |
| `~/.pi/agent/pi-web/previews.json` | 你的[预览](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | 正在运行的 pi-web 的端口和地址 |
| `~/.pi/agent/bin/pi-web` | 程序本身 |
| `~/.config/pi-web/env` | 上文所述的变量 |

要备份，请复制 `~/.pi/agent` 和 `~/.config/pi-web`。其中包含你的令牌和登录凭据，请妥善保管备份。

## 限制

| 项目 | 限制 |
|---|---|
| 单张图片 | 10 MB |
| 单条消息（含图片） | 32 MB |
| 一个会话的队列中等待发送的图片 | 约 48 MB |
| 浏览器中保存的未发送消息 | 最新的 50 条，最多保存 30 天 |
| 同时打开的终端 | 8 个 |
| [“文件”标签页](follow-work.md#look-through-the-files-of-a-project)中的单个文件 | 1 MB 文本 |
| 单次[解释 diff](review-changes.md#ask-for-an-explanation) 的请求 | 约 24 KB |
| 会话的空闲 pi 进程 | 10 分钟后结束，并在收到下一条消息时重新启动 |
