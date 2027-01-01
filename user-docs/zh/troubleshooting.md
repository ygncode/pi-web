# 解决常见问题

先在 pi 里输入这条命令。它会显示 pi-web 是否在运行，以及它的地址：

```text
/pi-web status
```

日志里通常写着原因：

| 系统 | 日志 |
|---|---|
| macOS | `/tmp/pi-web.error.log` 和 `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | 没有日志。在终端里启动 `~/.pi/agent/bin/pi-web.exe`，就能看到消息 |

如果 pi 或它的某个扩展报错，日志只会写明是什么失败了，不会写出错误消息本身，因为消息里可能含有密钥。你可以在 pi-web 的对应会话里看到这条消息，也可以在终端里进入该会话的文件夹，再启动 pi 查看。

## 页面打不开

- **pi-web 没有运行：** 输入 `/pi-web start`。
- **“sessions directory not found”：** 说明你用的是 beta.59 或更早的版本，而且 pi 还没有在这台电脑上保存过会话。请更新 pi-web，或者启动 `pi`，发送一条消息，然后重新启动 pi-web。
- **“PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use”：** 这项设置里的文件夹不存在。如果设置没错，请用这项设置启动一次 pi，或者自己创建该文件夹。如果设置有误，请在 `~/.config/pi-web/env` 里改正。然后重新启动 pi-web。
- **安装程序提示 “is installed, but it does not answer yet”：** 程序已经装好，但在安装程序等待期间，pi-web 没有响应。请再打开一次页面。如果还是打不开，请查看上面提到的日志。在 Windows 上，请运行安装程序显示的命令，这样就能在那个窗口里看到消息。
- **安装程序提示 “nothing starts it on this computer”：** 这个 Linux 系统没有为你的用户运行 systemd。请用安装程序显示的命令启动 pi-web。下次登录时它不会自动启动。
- **其他程序占用了端口 31415：** [更改端口](configuration.md#change-the-port)。

## 页面要求输入令牌

在 pi 里输入 `/pi-web token`，然后把显示的内容填进去。安装程序会创建一个令牌，让其他设备也能连接。

## “This pi-web runs without a token”

你是通过 Tailscale 或代理打开 pi-web 的，但它没有设置令牌。请在那台电脑的 pi 里输入 `/pi-web set-token`，后面加上一段你自己想的、足够长的随机文本，然后输入 `/pi-web restart`。

## “pi-web does not know this address”

pi-web 在没有令牌的情况下运行，而你打开它时用的名称它不认识，例如 `mini.lan`。如果用了 `--insecure`，请使用这台电脑的 IP 地址。如果没用，请在这台电脑上打开 `http://localhost:31415`。想用任意名称访问，请按上面的说明设置令牌。

## 使用代理时，消息发不出去

pi-web 能打开，但它会拒绝你输入的令牌、消息、`!` 命令、新会话和设置更改。模型列表和 git 也可能出错。你的代理必须把访问它时所用的地址原样传过去，也就是带端口的 `Host` 请求头。在 nginx 里，写法是 `proxy_set_header Host $http_host;`。

## 一只猫挡住了页面

这是猫咪守门员，它会提醒你休息和睡觉。pi 会继续工作。你可以在**设置 → 猫咪守门员**里关闭它或更改时间。猫只会挡住会话页面，所以你可以直接打开 `http://127.0.0.1:31415/settings?section=catGatekeeper`。也可以运行：

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## 手机打不开这个地址

1. 两台设备上的 Tailscale 都打开并连接了吗？
2. 在电脑的终端里运行 `tailscale serve status`。里面有没有列出端口 31415？如果没有，请在 pi 里输入 `/pi-web restart`，然后再看一次。仅凭 `/pi-web status` 里显示了地址，并不能证明它可用。
3. 还是没有？请检查 [Tailscale 设置](https://login.tailscale.com/admin/dns)里是否启用了 MagicDNS 和 HTTPS。
4. 在 Linux 上，运行一次 `sudo tailscale set --operator=$USER`，然后重新启动 pi-web。
5. 电脑是否处于唤醒状态？

## 收不到通知

- **设置 → 通知**是否已打开？你在浏览器里允许通知了吗？
- 手机需要使用 Tailscale 提供的 HTTPS 地址。在 iPhone 或 iPad 上，还必须把 pi-web 添加到主屏幕。
- 如果你正在看刚完成的那个会话，只会有提示音，不会有通知。在 pi-web 的其他任何页面，你都会收到通知。
- 有通知但没有声音？提示音每 30 秒最多响一次。
- 收不到另一台机器的通知？请把那台机器和这台机器上的 pi-web 都更新一下。如果连接中断过，通知最多会晚到 5 分钟。超过这个时间就不再发送。

## “pi did not take the last message”

消息框上方的这行字会显示 pi 对问题的说明，例如缺少登录凭据。先解决这个问题，再重新发送消息。发送下一条消息后，这行字就会消失。把它发到别处之前，请先检查一遍：里面可能含有密钥。

## 缺少某个模型

如果某个模型在终端的 pi 里能用，在 pi-web 里却不能用，那么它的登录凭据很可能是 `~/.zshrc` 或 `~/.bashrc` 里的一个变量。登录时自动启动的 pi-web 不会读取这些文件。请把这个变量也写进 `~/.config/pi-web/env`，例如：

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

然后在 pi 里输入 `/pi-web restart`。这会停止由 pi-web 启动的所有运行。以后如果要改这个变量，两个地方都要改。

## 会话能看，但不能写

该会话的文件夹已经不存在，所以 pi 无法在那里工作。重新创建这个文件夹，就能继续该会话。

## 找不到某个会话

- 它所属的项目可能被隐藏了：打开**管理项目**，检查一下筛选条件。
- 它可能在侧边栏底部的**归档**里。
- 如果你把会话存放在其他位置，请参阅[环境文件](configuration.md#environment-file)。

## 没有终端按钮

- 它可能在**设置 → 终端**里被关闭了。
- 另一台机器上的会话没有终端。请打开那台机器的 pi-web。
- 在手机上，以及竖屏使用的平板上，它在会话菜单（**⋯**）里。

## 第三个标签页加载不出来

通过 `http://127.0.0.1` 访问时，浏览器同时只能打开少量连接，而每个标签页都会一直占用几个。请关闭一个标签页，或者使用 Tailscale 提供的 HTTPS 地址，它没有这个限制。

## 安装后没有 pi-web，或仍是旧版本

pi 显示 “Installed”，但没有 pi-web，或者更新后仍是旧版本。npm 12 在你批准之前不会运行软件包的安装程序。请在终端里启动 pi，然后输入：

```text
/pi-web install
```

如果提示命令不存在，说明你的软件包是 beta.48 或更早的版本。[请改用这些命令](install.md#with-npm-12)

## 更新失败，提示 “this pi-web runs from”

pi-web 只能更新随 pi 软件包一起安装的程序。你的 pi-web 是用其他方式安装的，例如用了不依赖 pi 的安装脚本。请用同样的方式更新：[再运行一次脚本](install.md#install-without-the-pi-package)。

## 安装失败，提示 ENOTEMPTY

npm 在之前的尝试中留下了一些文件夹。请删除它们，然后重新安装：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## 其他问题

可以[让 AI 看一看](llm-debug.md)，在 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)里提问，或者[提交 issue](https://github.com/ygncode/pi-web/issues)，并附上你的版本（`/pi-web version`）、操作系统和相关日志内容。beta.49 及更早版本的日志里，错误消息可能含有密钥，所以请先检查一遍再发。
