# 安装与使用

## 功能

### 远程控制

- 在浏览器中继续任意会话，支持文本或图片附件
- 用后续消息引导正在进行的回复，或将消息排队，待其结束后发送
- 用 `/` 面板调出提示词模板和技能，用 `@` 自动补全项目中的文件和文件夹
- 直接在 Web 界面中针对任意项目路径启动全新会话
- 按会话在浏览器内切换模型和选择思考级别
- 按会话显示 worker 状态（空闲 / 运行中 / 错误），崩溃后自动恢复
- 多个会话并行运行：在一个会话中启动任务，同时观看另一个会话的实时输出
- 定时任务按计时器运行提示词（`/schedules`），每次运行都使用新会话
- 浮动的 btw 侧边聊天，方便在会话旁快速提问
- 审查未提交的 git diff，对代码行添加评论，并将审查结果发送给 pi
- `PI_WEB_TOKEN` 用于在局域网中安全开放访问：任何显式的非回环地址绑定默认都要求设置它

### 阅读会话

- 按项目浏览会话、按名称搜索，并浏览完整的消息树
- 在侧边栏中重命名会话，归档或删除会话乃至整个项目
- 自动生成会话标题
- “Artifacts”标签页收录智能体写入的文件和较大的代码块；笔记和批注位于同一侧边栏
- pi 仍在运行时实时增量更新（通过 fsnotify，延迟为毫秒级）
- 跟随模式，用于持续追踪活跃会话
- 指向单条消息的深层链接
- 按会话统计 token、费用和模型用量
- 回复就绪时发出声音、浏览器以及（通过 HTTPS 时）推送通知
- 以 JSONL 格式下载会话
- `/web`、`/remote`、`/refresh` 和 `/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）pi 命令，用于打开会话、显示远程访问 QR 码、同步会话，以及管理服务器及其令牌
- `/skill:pi-web`（`pi-web-ctl`）让会话可以用自然语言操控 pi-web：创建、重命名会话并向其发送消息，添加项目，管理定时任务、项目草稿板和设置

## 环境要求

- [Go](https://go.dev) 1.25+（仅从源码构建时需要）
- `PATH` 中有 `pi`，用于浏览器聊天和模型切换
- 可选：`gh`，用于显示和打开拉取请求
- 在 Windows 上：pi 的 shell 工具需要 bash shell，安装 [Git for Windows](https://git-scm.com/download/win) 即可（参见 pi 的 Windows 文档）

## 安装

### Pi 软件包（推荐）

```bash
pi install npm:@ygncode/pi-web@beta
```

这一条命令会：
- 将该 npm pi 软件包安装到 pi 的软件包目录下
- 运行软件包的 `postinstall` 脚本（`install.sh`，Windows 上为 `install.ps1`）
- 从 GitHub Releases 下载与你的软件包版本和平台匹配的 pi-web 二进制文件
- 将其安装到 `~/.pi/agent/bin/pi-web`（Windows 上为 `pi-web.exe`）
- 设置登录时自动启动（macOS 上用 launchd，Linux 上用 systemd，Windows 上用 Run 注册表项启动器）
- 注册 `/web`、`/remote`、`/refresh` 和 `/pi-web` pi 命令（运行 `/pi-web help` 查看其子命令，包括 `token` 和 `set-token`）

会话自动命名功能内置于 pi-web（而非扩展）中，可在 `/settings` 页面配置。该功能默认开启：pi-web 使用免费的内置词语启发式算法（不使用 AI）自动为会话命名，并在每条新消息后重新命名。你可以改为每个会话只命名一次，和/或选择一个模型来代替启发式算法，生成更智能的标题。

在 Linux 上，自动启动被配置为用户级 systemd 服务，位于 `~/.config/systemd/user/pi-web.service`。安装程序会将其中的 `ExecStart` 改写为实际安装的二进制文件路径。如果运行时 Tailscale 可用，pi-web 会通过 Tailscale Serve HTTPS 发布 localhost 服务器。如果用户级 systemd 不可用，请用 `~/.pi/agent/bin/pi-web -o` 手动运行。

如果只为某个特定项目安装（通过 `.pi/settings.json` 与团队共享）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

然后重启 pi（或运行 `/reload`），即可使用 `/web`、`/pi-web`、`/remote`、`/refresh`。用 `/pi-web token` 和 `/pi-web set-token` 管理你的访问令牌。

如果 npm 在重命名 `@ygncode/pi-web` 时因 `ENOTEMPTY` 中止，请删除 npm 残留的隐藏备份目录，然后重新安装 beta 渠道版本：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### 快速安装（无需构建工具）

macOS / Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

该命令会下载最新的 pi-web 二进制文件，安装到 `/usr/local/bin`（Windows 上为 `~/.pi/agent/bin`），并设置登录时自动启动。无需 Go、Node 或 pi。

### 下载二进制文件

每个 [GitHub Release](https://github.com/ygncode/pi-web/releases) 都附带预构建的二进制文件。

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

然后将其移动到 PATH 中：

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### 从源码构建

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

前端打包产物由 `web/assets_embed.go` 嵌入，因此 `go build` 要求 `web/dist` 事先存在。`make build` 会按顺序完成这两步；如果手动构建，请在执行 `go build ./cmd/pi-web` 之前先运行 `npm --prefix web install && npm --prefix web run build`。

### 与已安装的实例并行开发

让已安装的实例继续在端口 `31415` 上运行，然后以开发模式启动源码检出目录：

```bash
make dev
```

打开 `http://127.0.0.1:31416`。`make dev` 会设置内部开发环境变量 `PI_WEB_DEV=1`，使源码检出版本与已安装实例共享会话、设置和 SQLite 数据，同时保留独立的开发运行时锁和状态文件。常规安装和手动启动的实例不受影响，仍保持原有的单实例行为。

为避免重复执行自主任务，开发模式不运行定时任务循环、聊天队列处理器、自动命名或推送通知。通过开发版界面直接发出的请求仍然有效。请勿同时从两个实例操作同一个聊天会话；每个进程都有自己的 RPC worker 管理器。

`make dev` 需要 [Air](https://github.com/air-verse/air) 来实现 Go 热重载：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` 只是开发环境的内部配套机制，并非受支持的生产环境多实例模式。

## 卸载

```bash
pi remove npm:@ygncode/pi-web@beta
```

该命令会运行软件包的 `preuninstall` 脚本（`uninstall.sh`，Windows 上为 `uninstall.ps1`），停止正在运行的实例并删除：

- pi-web 二进制文件（`~/.pi/agent/bin/pi-web`，独立安装时为 `/usr/local/bin/pi-web`）
- 版本文件（`~/.pi/agent/pi-web-version`）
- 运行时状态文件（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自动启动配置（macOS 上的 launchd plist、Linux 上的 systemd 用户服务、Windows 上的 Run 注册表项和启动脚本）

你的数据会保留，以便日后重新安装时接着使用：`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 下的会话文件，以及 `~/.config/pi-web/env`（包括 `PI_WEB_TOKEN`）。如果想彻底清除，请手动删除它们。

## 用法

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

默认情况下，pi-web 绑定到 `127.0.0.1`。如果 Tailscale 正在运行且启用了 MagicDNS，**并且已设置 `PI_WEB_TOKEN`**，pi-web 还会运行 `tailscale serve --bg --https=<port> http://127.0.0.1:<port>`，并打印 HTTPS tailnet 网址。没有令牌时，pi-web 仅监听回环地址并跳过 Tailscale Serve，因此 tailnet 中的其他设备无法在未经身份验证的情况下访问智能体。任何显式的非回环地址绑定同样要求设置 `PI_WEB_TOKEN`；本地测试时可传入 `--insecure` 来跳过此限制。

## 远程访问

让 pi-web 保持在本地监听，然后在 tailnet 中的手机或笔记本电脑上使用打印出的 Tailscale HTTPS 网址访问。

在 macOS 上，安装并手动打开 Tailscale，批准管理员权限提示，然后登录。接着运行 `/pi-web restart`，再运行 `/remote`。

在 Linux 上，请在安装或运行 pi-web 之前允许你的用户管理 Tailscale，否则 `tailscale serve` 可能需要 sudo，导致自动启动失败：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> 默认情况下，除非设置了 `PI_WEB_TOKEN`，否则 pi-web 拒绝绑定到非回环地址，因为任何能访问该绑定地址的人都可能查看会话并向 pi 发送指令。如需在本地网络测试时跳过此保护，请传入 `--insecure`。**请勿在 Tailscale 或任何可从本机之外访问的地址上使用 `--insecure`。**
>
> 客户端可以通过 `Authorization: Bearer <token>` 请求头、`X-Pi-Token` 请求头传递令牌，或通过 `?token=<token>`（或登录提示框）传递一次。当令牌通过查询字符串传入时，pi-web 会设置 `pi_token` cookie，并重定向到去掉令牌的同一网址，使令牌不会留在地址栏或浏览器历史记录中。脚本和自动化场景建议使用请求头方式。

## 使用你的其他机器

一个 pi-web 可以显示并继续你其他机器上的 pi 会话，例如一台台式机和一台家庭服务器。你在其中一台机器上打开 pi-web，它通过 Tailscale 连接到其他机器。每台机器保有自己的会话、代码仓库、工具和模型登录信息。

> **安全提示：** 任何能使用此 pi-web 的人，都可以在你添加的每台机器上运行命令。只添加你自己拥有的机器，对两端的令牌都要保密，并且只将机器添加到你像信任这些机器本身一样信任的 pi-web 上。访问是单向的：被添加的机器无法使用当前这台。

**在每台要添加的机器上：**

1. 安装 pi 并登录某个模型提供商。
2. 安装 Tailscale 并加入同一个 tailnet。
3. 安装 pi-web。其版本必须带有 **设置 → 机器**。
4. 在 pi 中用 `/pi-web status` 查看它的网址，用 `/pi-web token` 查看它的令牌。使用 `remote:` 网址，并去掉 `?token=` 及其之后的所有内容。网址应类似 `https://machine.tailnet.ts.net:31415`。

**在你打开 pi-web 的机器上：**

1. 确保它也设置了令牌。没有令牌时，pi-web 会拒绝添加机器。如果 `/pi-web token` 显示没有令牌，请用 `/pi-web set-token <token>` 设置一个，然后运行 `/pi-web restart`。重启会停止所有正在运行的会话。
2. 打开 **设置 → 机器**，选择 **添加机器**。
3. 输入 Tailscale 网址和另一台机器的令牌，选择 **测试连接**，然后保存。

页眉现在会出现一个机器按钮。它默认选中 **所有机器**，即在一处显示全部内容：

- 侧边栏列出每台机器的项目和会话，按机器分组。
- **管理项目** 中有一个 **机器** 菜单，用于选择要更改哪台机器。
- 输入内容后，搜索（`⌘K`）会查找每台机器上的会话。

消息框下方的状态条显示该会话所在机器的 CPU 和内存占用。可以在 **设置 → 会话显示** 中将其关闭。

如果想一次只查看一台机器，请从页眉按钮中选择它。pi-web 会在此浏览器中记住你的选择。

每个会话仍在其所属机器上运行，消息框会显示是哪一台。会话的文件、git、笔记、模型和 MCP 服务器都属于该机器，它的定时任务也是如此。主题、字体、语言和声音在所有机器上保持一致。你可以在不同标签页中打开来自不同机器的会话。如果要同时保持打开多个会话标签页，请使用 Tailscale HTTPS 网址：通过 `http://127.0.0.1` 访问时，第三个标签页可能会停止加载。

### 多台机器的设置

在你打开的 pi-web 上，**设置** 可以管理你的所有机器。

- **所有机器共用一套：** 主题、字体、语言、声音、通知以及会话显示的内容。修改一次，即应用到每台机器的会话。
- **每台机器单独设置：** 默认模型、MCP 服务器、定时任务、会话标题以及其他一些选项。在该部分顶部选择一台机器，然后更改其设置。**定时任务** 会一次列出所有机器。

**定时任务** 页面列出每台机器的定时任务。每个任务在其所属的机器上运行，并且仅当该机器上的 pi-web 正在运行时才会执行。

机器离线时无法更改其设置。其他机器照常工作。

### 机器状态

| 状态 | 处理方法 |
|---|---|
| 就绪 | 无需操作 |
| 离线 | 其他机器照常工作。检查该机器是否已开机、已连接到 Tailscale 并正在运行 pi-web |
| 令牌被拒绝 | 它的令牌已更改。编辑该机器并输入新令牌 |
| 需要更新 pi-web | 在这里更新，见下文 |
| pi 没有可用的模型 | 在该机器的 pi 中登录某个模型提供商 |

### 更新各台机器上的 pi-web

**设置 → 机器** 显示每台机器的版本，包括你当前所在的这台。**检查更新** 会查找新版本。**更新** 用于更新一台机器，**全部更新** 则更新所有需要更新的机器。更新期间你可以关闭页面。

- 每台机器更新后，pi-web 都会重启。**这会停止 pi-web 在该机器上运行的会话**，pi-web 会在你确认之前列出会话数量。如果在重启前该机器上又启动了新的会话，pi-web 不会重启：该机器继续运行旧版本，你可以稍后再次更新。重启前最后几秒内发送的消息仍有可能丢失，因此请避免在机器更新时开始新的工作。
- **全部更新** 会先更新其他机器，最后更新你所在的这台。如果其中一台失败，更新就此停止，并显示出错原因。
- 已关机、拒绝令牌或运行开发版本的机器会被排除在外。
- 如果你是在某台机器上手动启动的 pi-web，更新后没有任何机制能重新启动它。此时 pi-web 会安装更新，并提示你到那台机器上重启。beta.45 及更早版本无法检测到这种情况：pi-web 会在那台机器上停止运行，你必须重新启动它。

你也可以直接让 pi 来做，例如说“更新我所有机器上的 pi-web”。

移除机器只是将它从列表中去掉，它的会话仍保留在原处。要撤销访问权限（例如笔记本电脑丢失后），请在添加过它的那些机器上更改 `PI_WEB_TOKEN`，然后分别重启这些机器上的 pi-web。

你输入的令牌存储在 `~/.pi/agent/pi-web/machines.json` 中，仅你的用户账户可读。

### 无界面模式：不提供自身网页的机器

如果你只通过另一个 pi-web 使用某台机器，可以关闭它自身的网页。这称为无界面模式（headless）。它仍是同一个 pi-web：会话、定时任务和设置照常工作，但只能从添加了该机器的 pi-web 访问。该机器自己的地址不显示任何页面，也没有登录表单。

请先将该机器添加到你的主 pi-web，并确认其状态为 **就绪**。

**开启。** 在不需要网页的机器上：

1. 将以下行添加到 `~/.config/pi-web/env`：

   ```
   PI_WEB_HEADLESS=1
   ```

2. 在 pi 中运行 `/pi-web restart`。这会停止该机器上正在运行的会话。

**关闭。** 删除该行，然后再次运行 `/pi-web restart`。

如果你手动启动 pi-web，请改用 `pi-web --headless`。无界面模式需要令牌：没有令牌时 pi-web 不会启动。

> 当某台机器处于无界面模式且你的主 pi-web 关闭时，你无法通过浏览器访问该机器。你仍然可以在它的终端中使用 pi。

## 浏览器聊天

打开某个会话页面，使用底部的输入框即可继续该会话。

- `Enter` 发送，`Shift+Enter` 换行
- 直接将图片粘贴到输入框中，或用附件按钮选择图片
- 模型选择器和思考级别选择器位于输入框工具栏中，更改会立即应用到底层的 pi worker
- pi 工作时，`Enter` 会将消息排队，待本次运行结束后发送；`Ctrl+Enter`（或 `⌘Enter`）则引导当前回复。在手机上，先将消息排队，再点按该消息行上的箭头进行引导。停止按钮会取消本次运行
- 在消息开头输入 `/` 调出提示词模板和技能，或在任意位置输入 `@` 插入文件或文件夹路径
- 每个活跃会话都有自己专用的 `pi --mode rpc` worker，因此不同会话不会相互阻塞

## 登录时自动启动

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> 如果要让服务在开机时（登录之前）启动，请改用系统服务：
> 将 `init/pi-web.service` 复制到 `/etc/systemd/system/`，并使用 `sudo systemctl`。

### Windows

安装程序会自动完成此配置，无需管理员权限：`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 下的 `pi-web` 条目会在登录时启动 `~/.config/pi-web/pi-web-start.vbs`，后者在加载 `~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH` 等）之后以隐藏方式启动二进制文件（不显示控制台窗口）。

手动管理方法如下：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows 上没有服务守护机制：如果 pi-web 崩溃，它会一直处于停止状态，直到下次登录（在其他平台上，launchd/systemd 会自动重启它）。

## 故障排查

### 某个提供商在终端中可用，但其模型在 pi-web 中缺失

该提供商很可能是从你在 `~/.zshrc` 或 `~/.bashrc` 中设置的变量获取登录信息的。登录时启动的 pi-web 不会读取这些文件。请将该变量也写入 `~/.config/pi-web/env`。

例如，如果 Claude Code 使用 `CLAUDE_CODE_OAUTH_TOKEN` 登录：

1. 将下面这一行添加到 `~/.config/pi-web/env`，不要加 `export`，也不要加引号：

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. 在 pi 中运行 `/pi-web restart`。这会停止 pi-web 正在运行的会话。

随后，这些模型就会出现在模型选择器中。如果你以后更改了令牌，也要在此文件中同步更改，并再次重启。

在 macOS 上，这需要比 beta.45 更新的版本。如果你在 macOS 或 Linux 上手动启动 pi-web，它不会读取此文件，而是使用启动它的那个终端中的变量。
