# 选项、变量和文件

大部分内容都在 Settings 页面上设置。本页列出的是在它之外设置的内容。

## 命令行

```bash
~/.pi/agent/bin/pi-web [options]
```

| 选项 | 默认值 | 作用 |
|---|---|---|
| `-p PORT` | `31415` | 监听的端口 |
| `-host ADDRESS` | `127.0.0.1` | 监听的地址。除本机以外的任何地址都需要令牌 |
| `-o` | | 打开浏览器 |
| `-headless` | | 不提供任何网页，只提供[另一个 pi-web](machines.md#turn-off-the-pages-of-a-machine) 需要的内容 |
| `-insecure` | | 允许在没有令牌的情况下使用其他地址。**危险**，仅用于测试 |
| `-version` | | 打印版本号 |

同一时间只能运行一个 pi-web。使用 `-host` 时，pi-web 不会设置 Tailscale。

### 更改端口

登录时启动的 pi-web，其端口写在启动它的那个文件里。

**Linux：** 运行 `systemctl --user edit pi-web.service`，输入下面这几行并保存。然后在 pi 中输入 `/pi-web restart`。

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS：** 把 `~/Library/LaunchAgents/com.pi-web.plist` 里的 `31415` 改掉，然后输入 `/pi-web restart`。重新安装会把它改回原值。

**Windows：** 目前还没有这项设置。

## 环境变量文件

pi-web 在登录时启动时会读取 `~/.config/pi-web/env`，并把这些变量传给 pi。每一行的格式是 `NAME=value`，不带 `export`：

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

修改后，在 pi 中输入 `/pi-web restart`。在 macOS 或 Linux 上手动启动的 pi-web 不会读取这个文件。它使用的是启动它的那个终端里的变量。

| 变量 | 作用 |
|---|---|
| `PI_WEB_TOKEN` | 访问令牌。没有它，pi-web 只响应本机的访问 |
| `PI_WEB_HEADLESS` | 设为 `1` 等同于 `-headless` |
| `PI_CODING_AGENT_DIR` | pi 存放数据的位置（如果不在 `~/.pi/agent`） |
| `PATH` | 查找 `pi`、`git` 和 `gh` 的位置。安装程序会保存你当时的值 |

pi-web 在 pi 数据文件夹下的 `sessions` 文件夹中查找会话。如果你只用 `PI_CODING_AGENT_SESSION_DIR` 或 `--session-dir` 移动了会话的位置，pi-web 就找不到它们。

对于安装程序，`PI_WEB_INSTALL_DIR` 用来指定程序安装到哪个文件夹。

## 文件

| 路径 | 内容 |
|---|---|
| `~/.pi/agent/sessions/` | 你的会话。由 pi 写入；pi-web 会添加名称和标签 |
| `~/.pi/agent/archives/` | 已归档的会话 |
| `~/.pi/agent/pi-web.sqlite` | 设置、计划任务、笔记、批注和排队中的消息 |
| `~/.pi/agent/pi-web/themes/` | 你的主题 |
| `~/.pi/agent/pi-web/machines.json` | 你的其他机器及其令牌 |
| `~/.pi/agent/pi-web/pi-web-state.json` | 正在运行的 pi-web 的端口和地址 |
| `~/.pi/agent/bin/pi-web` | 程序本身 |
| `~/.config/pi-web/env` | 上面提到的变量 |

如需备份，请复制 `~/.pi/agent` 和 `~/.config/pi-web`。它们包含你的令牌和登录信息，所以要妥善保管备份。

## 限制

| 项目 | 限制 |
|---|---|
| 单张图片 | 10 MB |
| 一条消息连同其中的图片 | 32 MB |
| 一个会话的队列中等待的图片 | 约 48 MB |
| 会话中空闲的 pi 进程 | 10 分钟后结束，收到下一条消息时重新启动 |
