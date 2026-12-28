# 在手机上使用 pi

你可以在手机或平板上查看并继续你的 pi 会话。pi 仍然在你的电脑上运行，手机通过私密连接显示 pi-web 提供的页面。

[![在手机上从列表中打开一个会话，发送一条消息，并显示回答的各个步骤](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## 设置步骤

1. 在电脑和手机上**安装 [Tailscale](https://tailscale.com/download)**，两边用同一个账号登录。无论你的设备在哪里，它都能把它们互相连接起来。
2. 为你的网络**开启 HTTPS**（只需一次）：打开 [Tailscale 管理控制台的 DNS 页面](https://login.tailscale.com/admin/dns)，先启用 MagicDNS，再启用 HTTPS Certificates。
3. **重启 pi-web**，让它找到 Tailscale：在 pi 中输入 `/pi-web restart`。
4. **在 pi 中输入 `/remote`**，用手机相机扫描显示的二维码。

扫码后会打开你当前所在的会话。这个码里包含你的访问令牌，所以不要把它的照片分享出去。手机的登录状态会保持 30 天。

> 在 Linux 上，Tailscale 可能不允许 pi-web 发布它的地址。运行一次 `sudo tailscale set --operator=$USER`，然后重启 pi-web。

还是遇到了别的问题？请看[远程访问](remote-access.md)。

## 添加到主屏幕

作为应用使用时，pi-web 有自己的图标，并占满整个屏幕。

- **iPhone 和 iPad：** 在 Safari 中打开 pi-web，轻点 **Share**，再选 **Add to Home Screen**。
- **Android：** 在 Chrome 中打开 pi-web，打开菜单，再选 **Add to Home screen** 或 **Install app**。

## pi 完成时收到通知

打开 **设置 → 通知 → 响应就绪时通知**，并在手机询问时允许通知。如果你之前在其他设备上打开过，这个选项已经是开启状态，那就在手机上关掉再重新打开。

- 这需要使用 Tailscale 提供的 HTTPS 地址。普通的 `http://` 地址无法向手机发送通知。
- 在 iPhone 或 iPad 上，要先把 pi-web 添加到主屏幕，再从那里打开这个设置。从 iOS 16.4 起，Apple 只允许主屏幕上的网页应用发送通知。

电脑必须保持唤醒。笔记本电脑一旦休眠，pi 会暂停，pi-web 也一样。

## 小屏幕上有什么不同

- 显示项目和会话的侧边栏，通过左上角的按钮打开。
- 一次运行的各个步骤，在从底部弹出的面板中查看。
- 手机键盘上的 `Enter` 用于换行，轻点箭头才会发送。pi 工作时发出的消息会排队等待；轻点该消息那一行的箭头，就能把它发送到当前这次运行中。

平板横屏时使用桌面版布局，侧边栏显示在聊天旁边。

![横屏平板上的 pi-web：左侧是侧边栏，pi 提出了一个问题，有两个答案可选](../assets/media/ipad-dark.webp)

## 接下来

- [与 pi 对话](chat.md)：图片、命令，以及在 pi 工作时调整方向
- [多台机器](machines.md)：在一个应用里使用你所有的电脑
