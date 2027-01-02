# 解决常见问题

先在 pi 里运行下面这条命令。它会显示 pi-web 是否在运行，以及它的地址：

```text
/pi-web status
```

日志里通常会写明原因：

| 系统 | 日志 |
|---|---|
| macOS | `/tmp/pi-web.error.log` 和 `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux（用 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)上的命令安装配置的） | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | 没有日志。在终端里启动 `~/.pi/agent/bin/pi-web.exe` 就能看到输出的消息 |

如果是 pi 或它的某个扩展报错，日志里只会记录什么操作失败了，不会记录错误消息本身，因为消息里可能含有密钥。你可以在 pi-web 的对应会话里查看这条消息，或者在该会话所在的文件夹里打开终端启动 pi。

## 页面打不开

- **pi-web 没有运行：**输入 `/pi-web start`。
- **"sessions directory not found"：**这说明你用的是 beta.59 或更早的版本，而且 pi 还没有在这台电脑上保存过会话。请更新 pi-web；或者启动 `pi`，发一条消息，然后重新启动 pi-web。
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use"：**这个设置里指定的文件夹不存在。如果设置没写错，就带着这个设置启动一次 pi，或者手动创建该文件夹。否则，请在 `~/.config/pi-web/env` 里改正。那里要写完整路径，不能用 `~`。然后重新启动 pi-web。
- **安装程序显示 "is installed, but it does not answer yet"：**程序已经装好了，但在安装程序等待期间，pi-web 一直没有响应。再打开一次页面试试。如果还是打不开，就查看上面说的日志。在 Windows 上，运行安装程序给出的命令，就能在那个窗口里看到输出的消息。
- **安装程序显示 "nothing starts it on this computer"：**这个 Linux 系统没有为你的用户运行 systemd。请用安装程序给出的命令启动 pi-web。它不会在你登录时自动启动。
- **端口 31415 被别的程序占用：**[更换端口](configuration.md#change-the-port)。

## 页面要求输入令牌

在 pi 里输入 `/pi-web token`，然后填入它显示的内容。安装程序会创建一个令牌，好让其他设备能够连接。

## "这个 pi-web 没有设置令牌就在运行"

你是通过 Tailscale 或代理打开 pi-web 的，但它没有令牌。请在那台电脑的 pi 里输入 `/pi-web set-token`，后面加上一段你自己定的、足够长的随机文本，然后输入 `/pi-web restart`。

## "pi-web 不认识这个地址"

pi-web 没有设置令牌，而你用了一个它不认识的名称来打开它，比如 `mini.lan`。如果用了 `--insecure`，请改用电脑的 IP 地址访问。如果没用，请在这台电脑上打开 `http://localhost:31415`。想用任意名称访问，就按上面的方法设置令牌。

## 通过代理访问时，消息发不出去

pi-web 能打开，但它会拒绝你输入的令牌、消息、`!` 命令、新建会话和设置修改。模型列表和 git 也可能出错。你的代理必须把访问它时使用的地址传给 pi-web，也就是带端口号的 `Host` 请求头。在 nginx 里，这样写：`proxy_set_header Host $http_host;`。

## 一只猫挡住了页面

那是猫咪守门员，用来提醒你休息和睡觉。pi 会照常工作。你可以在 **设置 → 猫咪守门员** 里关掉它或修改时间。这只猫只会挡住会话页面，所以你可以直接打开 `http://127.0.0.1:31415/settings?section=catGatekeeper`。也可以运行：

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## 手机打不开这个地址

1. 两台设备上的 Tailscale 都打开并连接了吗？
2. 在电脑的终端里运行 `tailscale serve status`。列表里有端口 31415 吗？如果没有，在 pi 里输入 `/pi-web restart`，再看一次。`/pi-web status` 里显示了地址，并不代表这个地址一定能用。
3. 还是没有？检查 [Tailscale 设置](https://login.tailscale.com/admin/dns)里是否启用了 MagicDNS 和 HTTPS。
4. 在 Linux 上，运行一次 `sudo tailscale set --operator=$USER`，然后重启 pi-web。
5. 电脑是不是睡眠了？

## 收不到通知

- **设置 → 通知** 打开了吗？你在浏览器里允许通知了吗？
- 手机必须使用 Tailscale 提供的 HTTPS 地址。在 iPhone 或 iPad 上，还要把 pi-web 添加到主屏幕。
- 如果你正在看刚完成的那个会话，只会有提示音，不会弹出通知。停留在 pi-web 的其他位置时，才会收到通知。
- 有通知但没声音？提示音最多每 30 秒响一次。
- 收不到另一台机器的通知？把那台机器和这台机器上的 pi-web 都更新一下。如果连接中断过，通知最多会晚 5 分钟到达。超过这个时间就不再发送了。

## "pi 没有接收上一条消息"

消息输入框上方的这行文字是 pi 对问题的说明，比如缺少登录凭据。解决问题后，重新发送消息。发出下一条消息后，这行文字就会消失。如果要把它贴给别人看，请先检查一遍：里面可能含有密钥。

## 缺少某个模型

如果某个模型在终端的 pi 里能用，在 pi-web 里却不能用，那它的登录凭据很可能是写在 `~/.zshrc` 或 `~/.bashrc` 里的变量。登录时自动启动的 pi-web 不会读取这些文件。请把这个变量也写进 `~/.config/pi-web/env`，例如：

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

然后在 pi 里输入 `/pi-web restart`。这会中止由 pi-web 发起的运行。以后修改这个变量时，两处都要改。

**如果这个模型是由 pi 的扩展添加的，**它可能需要某个程序，比如 `claude`。pi-web 必须能找到这个程序：

- 从 beta.64 起，pi-web 还会在 `~/.local/bin` 里查找，在 Windows 上也会查找 `%APPDATA%\npm`。在 Windows 上使用旧版本时，可能就因为这个找不到 `claude`。请更新 pi-web。
- 如果程序在别的文件夹里，就在 `~/.config/pi-web/env` 里把那个文件夹加到 `PATH`，然后在 pi 里输入 `/pi-web restart`。
- 确认你已经登录了这个程序。然后点模型菜单顶部的按钮，重新加载列表。

## 能查看会话，但不能在里面输入

这个会话所在的文件夹已经不存在了，所以 pi 没法在那里工作。重新创建该文件夹，就能继续这个会话。

## 某个会话不见了

- 它所在的项目可能被隐藏了：打开 **管理项目**，看看筛选条件。
- 它可能在侧边栏底部的 **归档** 里。
- 如果你把会话存放在别处，请参阅[环境文件](configuration.md#environment-file)。

## 没有终端按钮

- 它可能在 **设置 → 终端** 里被关掉了。
- 另一台机器上的会话没有终端。请打开那台机器的 pi-web。
- 在手机上和竖屏的平板上，它在会话菜单（**⋯**）里。

## 第三个标签页加载不出来

通过 `http://127.0.0.1` 访问时，浏览器只允许同时建立少量连接，而每个标签页都会占用几个。请关掉一个标签页，或者改用 Tailscale 提供的 HTTPS 地址，它没有这个限制。

## 安装后没有 pi-web，或者还是旧版本

pi 显示 "Installed"，但找不到 pi-web，或者更新后仍是旧版本。这是因为 npm 12 在你批准之前不会运行软件包的安装脚本。在终端里启动 pi，然后输入：

```text
/pi-web install
```

如果提示没有这个命令，说明你的软件包是 beta.48 或更早的版本。[请改用这些命令](install.md#with-npm-12)

## 更新失败，提示 "this pi-web runs from"

pi-web 只能更新随 pi 软件包一起安装的程序。你的程序是用其他方式安装的，比如用不依赖 pi 的安装脚本。请用同样的方式更新：[重新运行该脚本](install.md#install-without-the-pi-package)。

## 安装失败，报 ENOTEMPTY 错误

这是因为 npm 在之前某次尝试中留下了一些文件夹。删掉它们，然后重新安装：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## 其他问题

可以[让 AI 帮你看看](llm-debug.md)，到 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)里提问，或者[提交 issue](https://github.com/ygncode/pi-web/issues)，并附上你的版本号（`/pi-web version`）、操作系统和日志里的相关内容。beta.49 及更早版本的日志里，错误消息可能含有密钥，发出去之前请先检查一遍。
