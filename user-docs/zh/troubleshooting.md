# 解决常见问题

先在 pi 中输入下面的命令。它会显示 pi-web 是否在运行，以及它的地址：

```text
/pi-web status
```

日志通常会指出原因：

| 系统 | 日志 |
|---|---|
| macOS | `/tmp/pi-web.error.log` 和 `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | 没有日志。请在终端中启动 `~/.pi/agent/bin/pi-web.exe` 来查看消息 |

## 页面打不开

- **pi-web 没有运行：** 输入 `/pi-web start`。
- **"sessions directory not found"：** pi 还没有在这台电脑上保存过会话。请启动 `pi`，发送一条消息，然后再启动 pi-web。
- **其他程序占用了端口 31415：** [更改端口](configuration.md#change-the-port)。

## 它要求输入令牌

在 pi 中输入 `/pi-web token`，然后填入它显示的内容。安装程序会创建一个令牌，供其他设备连接。

## 一只猫挡住了页面

这是猫咪守门员，它会提醒你休息和睡觉。pi 会继续工作。你可以在 **设置 → 猫咪守门员** 中关闭它或修改时间。猫只会挡住会话页面，所以你可以直接打开 `http://127.0.0.1:31415/settings?section=catGatekeeper`。或者运行：

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## 手机打不开这个地址

1. 两台设备上的 Tailscale 都已开启并已连接吗？
2. 在这台电脑的终端中运行 `tailscale serve status`。列表里有端口 31415 吗？如果没有，请在 pi 中输入 `/pi-web restart`，然后再看一次。`/pi-web status` 里显示的地址本身并不能证明它可用。
3. 还是打不开？请检查 [Tailscale 设置](https://login.tailscale.com/admin/dns)中是否已启用 MagicDNS 和 HTTPS。
4. 在 Linux 上，运行一次 `sudo tailscale set --operator=$USER`，然后重启 pi-web。
5. 电脑处于唤醒状态吗？

## 收不到通知

- **设置 → 通知** 是否已开启？你是否已在浏览器中允许通知？
- 手机需要使用 Tailscale 提供的 HTTPS 地址。在 iPhone 或 iPad 上，还需要把 pi-web 添加到主屏幕。
- 当你正在看 pi-web 时，只会有提示音，不会有通知。

## 找不到某个模型

如果该模型在终端的 pi 中可以使用，但在 pi-web 中不行，那它的凭据很可能是写在 `~/.zshrc` 或 `~/.bashrc` 里的变量。登录时启动的 pi-web 不会读取这些文件。请把这个变量也放进 `~/.config/pi-web/env`，例如：

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

然后在 pi 中输入 `/pi-web restart`。这会停止由 pi-web 启动的所有运行。以后如果你修改了这个变量，两个地方都要改。

## 能看到会话，但不能在里面输入

这个会话所在的文件夹已经不存在了，所以 pi 无法在那里工作。请重新创建该文件夹，才能继续这个会话。

## 找不到某个会话

- 它所在的项目可能被隐藏了：打开 **管理项目**，查看筛选条件。
- 它可能在侧边栏底部的 **归档** 中。
- 如果你把会话存放在其他位置，请参阅[环境文件](configuration.md#environment-file)。

## 第三个标签页加载不出来

通过 `http://127.0.0.1` 访问时，浏览器同时只能打开少量连接，而且每个标签页都会占用一部分。请关闭一个标签页，或者使用 Tailscale 提供的 HTTPS 地址，它没有这个限制。

## 安装后找不到 pi-web，或者还是旧版本

pi 显示"Installed"，但是没有 pi-web，或者更新后仍然是旧版本。npm 12 在你批准之前，不会运行软件包的安装程序。请在终端中启动 pi，然后输入：

```text
/pi-web install
```

如果提示该命令不存在，说明你的软件包是 beta.48 或更旧的版本。[请改用这些命令](install.md#with-npm-12)

## 更新失败，提示 "this pi-web runs from"

pi-web 只能更新随 pi 软件包一起安装的程序。你的 pi-web 是用其他方式安装的，例如用于不带 pi 的安装脚本。请用同样的方式更新：[重新运行脚本](install.md#install-without-the-pi-package)。

## 安装失败，提示 ENOTEMPTY

npm 留下了之前尝试安装时产生的文件夹。请删除它们，然后重新安装：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## 其他问题

你可以让 [AI 来看看](llm-debug.md)，在 [Telegram 群组](https://t.me/+NJvFOTTa0wNjNTc9)中提问，或者[提交 issue](https://github.com/ygncode/pi-web/issues)，并附上你的版本（`/pi-web version`）、你的系统，以及日志中的相关内容。
