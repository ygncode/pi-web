# 在手机上使用 pi

你可以用手机或平板查看并继续你的 pi 会话。pi 仍然在你的电脑上运行。手机通过私有连接显示 pi-web 提供的页面。

[![在手机上，从列表中打开一个会话，发送一条消息，并显示回答的各个步骤](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## 设置

1. 在电脑和手机上**安装 [Tailscale](https://tailscale.com/download)**，两边用同一个账号登录。不管你的设备在哪里，它都能把它们互相连起来。
2. 为你的网络**开启 HTTPS**，只需做一次：打开 [Tailscale 管理控制台的 DNS 页面](https://login.tailscale.com/admin/dns)，先启用 MagicDNS，再启用 HTTPS Certificates。
3. **重启 pi-web**，让它找到 Tailscale：在 pi 中输入 `/pi-web restart`。
4. **在 pi 中输入 `/remote`**，用手机相机扫描显示的二维码。

扫码后会打开你当前所在的会话。这个二维码包含你的访问令牌，所以不要把它的图片分享给别人。手机的登录状态会保持 30 天。

> 在 Linux 上，Tailscale 可能不允许 pi-web 发布它的地址。运行一次 `sudo tailscale set --operator=$USER`，然后重启 pi-web。

还有别的问题？请看[远程访问](remote-access.md)。

## 添加到主屏幕

作为应用使用时，pi-web 有自己的图标，并占满整个屏幕。

- **iPhone 和 iPad：**在 Safari 中打开 pi-web，点按 **Share**，然后点按 **Add to Home Screen**。
- **Android：**在 Chrome 中打开 pi-web，打开菜单，然后点按 **Add to Home screen** 或 **Install app**。

## pi 完成时收到通知

打开**设置 → 通知 → 响应就绪时通知**，并在手机询问时允许通知。如果这个设置已经是打开的（因为你在另一台设备上打开过），请在手机上把它关掉再重新打开。

- 这需要 Tailscale 提供的 HTTPS 地址，或 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)。普通的 `http://` 地址无法向手机发送通知。
- 在 iPhone 或 iPad 上，要先把 pi-web 或该网站添加到主屏幕，再从那里打开这个设置。Apple 只允许主屏幕上的网页应用发送通知，且需要 iOS 16.4 或更高版本。
- **使用[多台机器](machines.md#notifications)时**，通知涵盖所有机器上的会话，并会注明是哪台机器。
- 即使你正在使用 pi-web，也会收到通知，除非你正在看的就是刚完成的那个会话。
- 如果有多个会话完成，每台机器会用一条通知汇总数量。点按它可打开最新的那个会话。计划任务的运行有单独的通知。
- 通知提示音最多每 30 秒响一次。

电脑必须保持唤醒状态。笔记本电脑一旦睡眠，pi 会暂停，pi-web 也一样。

## 小屏幕上有什么不同

- 点左上角的按钮，打开显示项目和会话的侧边栏。
- 一次运行的各个步骤会在从底部弹出的面板中显示。
- 打开会话时不会弹出键盘，方便你阅读。要输入时点一下消息框。如果你希望光标一打开就在消息框里，请打开**设置 → 会话显示 → 在手机和平板上聚焦消息输入框**。
- 手机键盘上的 `Enter` 键用于换行。点箭头发送。pi 工作时，消息会排队；点该消息所在行上的箭头，可以把它发送到当前这次运行中。
- [终端](browser-terminal.md)、版本和更新都在会话菜单（**⋯**）里。

再次打开 pi-web 时，它会显示你在这台设备上最后使用的会话。如果那个会话已经不在了，则显示最新的会话。还没发送的消息仍然留在输入框里。

平板横屏时，你看到的是桌面版布局，侧边栏在聊天内容旁边。

![横屏平板上的 pi-web：左侧是侧边栏，还有 pi 提出的一个问题和两个可选答案](../assets/media/ipad-dark.webp)

## 接下来

- [与 pi 对话](chat.md)：图片、命令，以及在 pi 工作时改变方向
- [多台机器](machines.md)：在一个应用里使用你的所有电脑
