# 让 AI 修复你的安装

如果 pi-web 不能正常工作，那台电脑上的 pi 或其他编程智能体往往能找出原因。把这段消息发给它：

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

它必须是能在那台电脑上执行命令的智能体，比如 pi 本身。聊天网站只能靠猜。

## 给智能体的说明

用户是用 `pi install npm:@ygncode/pi-web@beta` 安装 pi-web 的。这条命令会执行 [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh)，在 Windows 上则执行 [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1)，但**使用 npm 12 时不会执行**，见下文。先告诉用户问题出在哪里、你打算怎么处理，得到用户同意之后才能做任何改动。绝不要输出 `PI_WEB_TOKEN` 或环境文件中其他变量的值。

**正常的安装包含什么**

- 程序：`~/.pi/agent/bin/pi-web`；如果安装时没有 pi，则是 `/usr/local/bin/pi-web`。`pi-web -version` 会输出它的版本。
- 运行期间的状态文件：`~/.pi/agent/pi-web/pi-web-state.json`，其中有端口、进程 ID 和 Tailscale 地址。
- `http://127.0.0.1:31415` 有响应。HTTP 401 是正常的：说明已经设置了令牌。如果 Tailscale 地址返回 HTTP 403 并带有 "runs without a token"，说明缺少 `PI_WEB_TOKEN`。
- 文件夹 `~/.pi/agent/sessions`。从 beta.60 起，如果它不存在，pi-web 会自动创建；更早的版本会报错退出，直到 pi 创建了它为止。如果设置了 `PI_CODING_AGENT_DIR`，那个文件夹必须已经存在：pi-web 不会创建它，而是报错退出，并在错误信息中指出该文件夹。
- 环境文件 `~/.config/pi-web/env`，其中有 `PI_WEB_TOKEN`，以及包含 `pi` 的 `PATH`。

**使用 npm 12 时，程序缺失或版本过旧**

检查 `npm -v`。在用户批准之前，npm 12 不会执行软件包的安装程序，尽管 pi 显示 "Installed"。请用户在终端里的 pi 中输入 `/pi-web install`。这个命令从 beta.49 起可用，在浏览器会话中不起任何作用，并且在替换旧程序之前会先询问。

如果软件包是 beta.48 或更早的版本，下面的命令会批准该版本并执行它的安装程序：

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果 pi-web 正在运行，这些命令会重启它。如果是用 `pi install -l` 安装的，请使用项目的 `.pi/npm` 文件夹。以上内容都只在 Linux 上测试过。

**它是如何启动的**

| 系统 | 启动方式 | 日志 |
|---|---|---|
| macOS | launchd，[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd 用户服务，[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | 注册表 Run 键，`~/.config/pi-web/pi-web-start.vbs` | 无 |

**按以下顺序检查**

1. 程序是否存在，版本是否与软件包一致？如果不是，检查是否使用了 npm 12。
2. 进程是否在运行，日志的最后几行是什么？
3. 端口是被 pi-web 占用，还是被其他程序占用？
4. 服务能否找到 `pi`？把环境文件中的 `PATH` 与 `command -v pi` 的结果对比。
5. 如果只是其他设备无法连接：`tailscale status` 是否正常，`tailscale serve status` 是否列出了该端口，`https://login.tailscale.com/admin/dns` 中是否启用了 MagicDNS 和 HTTPS？在 Linux 上，`tailscale serve` 可能需要先执行 `sudo tailscale set --operator=$USER`。
6. 如果缺少某个模型：它的登录凭据是不是一个只写在 shell 自身配置文件里的变量？如果是，还必须把它写进环境文件。

重启 pi-web 会中止由它启动的所有任务。如果你就是其中之一，请不要自己重启，而是让用户用 `/pi-web restart` 来重启。

解决办法见[解决常见问题](troubleshooting.md)，所有路径见[选项、变量和文件](configuration.md)。
