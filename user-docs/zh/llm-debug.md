# 让 AI 帮你修复安装问题

如果 pi-web 无法正常工作，这台电脑上的 pi 或其他编码智能体通常能查出原因。把下面这段话发给它：

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

这个智能体必须能在那台电脑上执行命令，比如 pi 本身。聊天网站只能靠猜。

## 给智能体的说明

用户是用 `pi install npm:@ygncode/pi-web@beta` 安装 pi-web 的。这条命令会运行 [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh)；在 Windows 上则运行 [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1)。但 **npm 12 不会这样做**，见下文。请告诉用户哪里出了问题、你打算怎么处理，并在得到用户同意之后再做任何修改。不要打印 `PI_WEB_TOKEN` 的值，也不要打印环境文件中其他变量的值。

**正常的安装应有的内容**

- 程序：`~/.pi/agent/bin/pi-web`；没有安装 pi 时是 `/usr/local/bin/pi-web`。`pi-web -version` 会打印它的版本。
- 运行期间的状态文件：`~/.pi/agent/pi-web/pi-web-state.json`，其中有端口、进程 ID 和 Tailscale 地址。
- `http://127.0.0.1:31415` 有响应。返回 HTTP 401 是正常的：这表示已经设置了令牌。
- 文件夹 `~/.pi/agent/sessions`。在 pi 创建它之前，pi-web 会报错退出。
- 环境文件 `~/.config/pi-web/env`，其中有 `PI_WEB_TOKEN`，以及包含 `pi` 的 `PATH`。

**使用 npm 12 时，程序缺失或版本过旧**

检查 `npm -v`。npm 12 在用户批准之前不会运行软件包的安装程序，尽管 pi 会显示“Installed”。请用户在终端里的 pi 中输入 `/pi-web install`。这个命令从 beta.49 起可用，在浏览器会话中不起作用，并且在替换较旧的程序之前会先询问。

如果软件包是 beta.48 或更早的版本，用下面的命令批准该版本并运行它的安装程序：

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果 pi-web 正在运行，这些命令会重启它。如果是用 `pi install -l` 安装的，请改用项目里的 `.pi/npm` 文件夹。以上内容只在 Linux 上测试过。

**它是如何启动的**

| 系统 | 启动方式 | 日志 |
|---|---|---|
| macOS | launchd，[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd 用户服务，[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | 注册表 Run 项，`~/.config/pi-web/pi-web-start.vbs` | 无 |

**检查步骤，请按此顺序**

1. 程序是否存在，版本是否与软件包一致？如果不是，检查是否用了 npm 12。
2. 进程是否在运行？日志的最后几行是什么？
3. 这个端口是被 pi-web 占用，还是被其他程序占用？
4. 服务能否找到 `pi`？把环境文件里的 `PATH` 与 `command -v pi` 的结果对比。
5. 如果只有其他设备连不上：`tailscale status` 是否正常？`tailscale serve status` 是否列出了该端口？是否已在 `https://login.tailscale.com/admin/dns` 启用 MagicDNS 和 HTTPS？在 Linux 上，`tailscale serve` 可能需要先执行 `sudo tailscale set --operator=$USER`。
6. 如果缺少某个模型：它的凭据是否是一个只写在 shell 自己的配置文件里的变量？如果是，这个变量也必须写进环境文件。

重启 pi-web 会终止由它启动的所有运行。如果你自己就是其中之一，请告诉用户改用 `/pi-web restart` 来重启。

[解决常见问题](troubleshooting.md)里有解决办法，[Options, variables and files](configuration.md)里有所有路径。
