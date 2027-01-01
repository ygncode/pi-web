# 在手机上使用 pi

你可以在手机或平板上查看并继续你的 pi 会话。pi 仍然在你的电脑上运行。手机通过私密连接显示 pi-web 提供的页面。

[![在手机上从列表中打开一个会话，发送一条消息，并显示回答的各个步骤](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## 设置

1. 在电脑和手机上**安装 [Tailscale](https://tailscale.com/download)**，并在两边登录同一个账号。无论你的设备在哪里，它都能把它们互相连接起来。
2. 为你的网络**开启 HTTPS**（只需一次）：打开 [Tailscale 管理控制台的 DNS 页面](https://login.tailscale.com/admin/dns)，先启用 MagicDNS，再启用 HTTPS Certificates。
3. **重启 pi-web**，让它找到 Tailscale：在 pi 中输入 `/pi-web restart`。
4. **在 pi 中输入 `/remote`**，然后用手机相机扫描显示的码。

扫码后会打开你当前所在的会话。这个码里包含你的访问令牌，所以不要分享它的图片。你的手机会保持登录 30 天。

> 在 Linux 上，Tailscale 可能不允许 pi-web 发布它的地址。运行一次 `sudo tailscale set --operator=$USER`，然后重启 pi-web。

还遇到别的问题？请看[远程访问](remote-access.md)。

## 添加到主屏幕

作为应用使用时，pi-web 有自己的图标，并占用整个屏幕。

- **iPhone 和 iPad：**在 Safari 中打开 pi-web，点按 **Share**，然后点按 **Add to Home Screen**。
- **Android：**在 Chrome 中打开 pi-web，打开菜单，然后选择 **Add to Home screen** 或 **Install app**。

## pi 完成时收到通知

打开 **设置 → 通知 → 响应就绪时通知**，并在手机询问时允许通知。如果这个设置因为你在另一台设备上开过而已经是打开的，请在手机上把它关掉再重新打开。

- 这需要 Tailscale 提供的 HTTPS 地址，或者 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)。普通的 `http://` 地址无法向手机发送通知。
- 在 iPhone 或 iPad 上，要先把 pi-web 或该网站添加到主屏幕，再在那里打开这个设置。从 iOS 16.4 起，Apple 只允许主屏幕上的网页应用发送通知。
- **使用[多台机器](machines.md#notifications)时**，通知涵盖所有机器上的会话，并会标明是哪台机器。
- 即使你正在使用 pi-web，也会收到通知，除非你正在看刚完成的那个会话。
- 当多个会话完成时，每台机器用一条通知汇总它们的数量。点按它可打开最新的那个。计划任务的运行有单独的通知。
- 由[另一个会话启动](manage-sessions.md#what-you-are-told)的会话完成时，不会逐个通知你。
- 通知声音最多每 30 秒响一次。

电脑必须保持唤醒。笔记本电脑一旦睡眠，pi 会暂停，pi-web 也一样。

## 小屏幕上有什么不同

- 包含项目和会话的侧边栏通过左上角的按钮打开。
- 一次运行的各个步骤显示在从底部弹出的面板中。
- 打开会话时不会弹出键盘，方便你阅读。点按消息输入框即可输入。如果希望光标一打开就在那里，请打开 **设置 → 会话显示 → 在手机和平板上聚焦消息输入框**。
- 手机键盘上的 `Enter` 用于换行。点按箭头发送。pi 工作时，消息会排队等待；点按该消息那一行上的箭头，可将它发送到当前这次运行中。
- [终端](browser-terminal.md)、版本和更新都在会话菜单（**⋯**）里。

再次打开 pi-web 时，它会显示你在这台设备上最后使用的会话。如果那个会话已经不在了，就显示最新的会话。还没发送的消息仍然留在输入框里。

平板横屏时使用桌面版布局，侧边栏在聊天旁边。

![横屏平板上的 pi-web：左侧是侧边栏，pi 提出一个问题，有两个答案可选](../assets/media/ipad-dark.webp)

## 接下来

- [与 pi 对话](chat.md)：图片、命令，以及在 pi 工作时改变方向
- [多台机器](machines.md)：在一个应用里管理你所有的电脑
