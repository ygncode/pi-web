# 让 AI 修复你的安装

如果 pi-web 无法工作，那台电脑上的 pi 或其他编程代理通常能找出原因。把下面这段话发给它：

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

它必须是能在那台电脑上运行命令的代理，比如 pi 本身。聊天网站只能靠猜。

## 给代理的说明

用户是用 `pi install npm:@ygncode/pi-web@beta` 安装 pi-web 的。这条命令会运行 [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh)，在 Windows 上则运行 [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1)。告诉用户哪里出了问题、你打算怎么处理，并在征得同意之后再做任何改动。绝对不要打印 `PI_WEB_TOKEN` 或环境文件中其他变量的值。

**正常的安装应该有这些**

- 程序：`~/.pi/agent/bin/pi-web`；如果是不借助 pi 的安装，则是 `/usr/local/bin/pi-web`。`pi-web -version` 会打印它的版本。
- 运行时的状态文件：`~/.pi/agent/pi-web/pi-web-state.json`，里面有端口、进程 ID 和 Tailscale 地址。
- `http://127.0.0.1:31415` 上有响应。返回 HTTP 401 也没问题：这表示设置了令牌。
- 文件夹 `~/.pi/agent/sessions`。在 pi 创建它之前，pi-web 会报错退出。
- 环境文件 `~/.config/pi-web/env`，其中包含 `PI_WEB_TOKEN`，以及一个能找到 `pi` 的 `PATH`。

**它是如何启动的**

| 系统 | 启动方式 | 日志 |
|---|---|---|
| macOS | launchd，[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd 用户服务，[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run 注册表项，`~/.config/pi-web/pi-web-start.vbs` | 无 |

**按以下顺序检查**

1. 进程是否在运行？日志的最后几行是什么？
2. 占用端口的是 pi-web，还是别的程序？
3. 服务能找到 `pi` 吗？把环境文件里的 `PATH` 和 `command -v pi` 的结果对比一下。
4. 如果只是其他设备连不上：`tailscale status` 是否正常，`tailscale serve status` 是否列出了该端口，以及 `https://login.tailscale.com/admin/dns` 上是否启用了 MagicDNS 和 HTTPS？在 Linux 上，`tailscale serve` 可能需要先执行 `sudo tailscale set --operator=$USER`。
5. 如果缺少某个模型：它的登录凭据是不是一个只写在 shell 自己的配置文件里的变量？如果是，这个变量也必须写进环境文件。

重启 pi-web 会停止由它启动的运行。如果你就处在其中一个运行里，不要自己重启，而是让用户用 `/pi-web restart` 来重启。

[解决常见问题](troubleshooting.md)里有解决办法，[选项、变量和文件](configuration.md)里列出了所有路径。
