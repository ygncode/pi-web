<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · **Tiếng Việt** · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Điều khiển tác tử lập trình [pi](https://pi.dev) của bạn từ điện thoại, máy tính bảng hoặc laptop — ở bất cứ đâu trong mạng của bạn, hoặc từ xa qua Tailscale.

Đây là một PWA đầy đủ, nên bạn có thể cài đặt và dùng nó như ứng dụng gốc trên mọi thiết bị. Hãy xem nó như không gian làm việc AI của riêng bạn — giống Cowork của Claude, nhưng với nhiều mô hình khác nhau — trò chuyện với nhiều mô hình, viết code từ điện thoại, hoặc biến nó thành một [trợ lý cá nhân](../en/personal-assistant.md) sống ngay trên máy của bạn.

Tùy biến theo ý bạn: đổi giao diện và phông chữ, và sử dụng bằng chính ngôn ngữ của bạn — pi-web có sẵn nhiều ngôn ngữ và bạn có thể thêm ngôn ngữ của riêng mình. Nhiều tính năng khác đang được phát triển, nhưng nó sẽ không trở nên cồng kềnh: bất cứ thứ gì bạn không cần đều có thể tắt trong phần cài đặt.

</div>

> [!WARNING]
> pi-web hiện đang ở giai đoạn **beta**. Mọi thứ sẽ thay đổi và có thể hỏng!

> [!TIP]
> Bạn mới đến đây? **[Đọc hướng dẫn sử dụng →](../en/README.md)** để xem giới thiệu đầy đủ về các tính năng, các bước cài đặt và mẹo sử dụng. ([Ngôn ngữ khác →](../README.md))

## Ảnh chụp màn hình

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Máy tính</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Di động</em>
</div>

## Các thành phần kết hợp với nhau như thế nào

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** ghi nội dung hội thoại dạng JSONL vào `~/.pi/agent/sessions/` trong khi làm việc.
- **pi-web** là một máy chủ Go đọc các tệp đó, hiển thị chúng trong trình duyệt và truyền cập nhật trực tiếp qua SSE.
- Các worker **pi --mode rpc** xử lý những cuộc trò chuyện bắt đầu từ trình duyệt — mỗi phiên một worker, được thu hồi sau 10 phút không hoạt động.
- **fsnotify** theo dõi thư mục phiên để trình duyệt tải lại trong vòng vài mili giây khi có đầu ra mới.
- **Tailscale Serve** công bố máy chủ localhost dưới dạng một điểm cuối HTTPS trên tailnet của bạn.

## Cài đặt

```bash
pi install npm:@ygncode/pi-web@beta
```

Vậy là xong — lệnh này tải về tệp nhị phân phù hợp, thiết lập tự khởi động và đăng ký các lệnh `/web`, `/pi-web`, `/remote` và `/refresh`.

Sau khi cài đặt, hãy mở `http://127.0.0.1:31415` trong trình duyệt. Từ pi, dùng `/web` để mở ngay phiên hiện tại trong trình duyệt. Nếu Tailscale đang chạy trên máy của bạn, pi-web sẽ tự động công bố một điểm cuối HTTPS trên tailnet — dùng `/remote` từ pi để lấy mã QR và URL cho bất kỳ thiết bị nào trong tailnet của bạn.

> **Truy cập từ xa trên macOS:** Cài đặt và mở Tailscale theo cách tương tác, chấp thuận lời nhắc của quản trị viên rồi đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

Để cài đặt thủ công, tải tệp nhị phân hoặc build từ mã nguồn, xem [user-docs/install.md](../en/install.md).

## Nhiều máy

Một pi-web cũng có thể dùng các phiên pi trên những máy khác của bạn qua Tailscale: thêm chúng trong **Cài đặt → Máy**, rồi xem các dự án và phiên của tất cả các máy trong cùng một thanh bên, hoặc chọn một máy từ phần đầu trang. **Cài đặt** trên pi-web đó quản lý tất cả các máy. Xem [cách thiết lập](../en/install.md#use-your-other-machines).

> [!WARNING]
> Bất kỳ ai có thể dùng một pi-web đều có thể chạy lệnh trên mọi máy đã được thêm vào đó.

## Tích hợp với pi

Sau khi chạy `pi install npm:@ygncode/pi-web@beta`, bạn có:

| Lệnh | Chức năng |
|---------|--------------|
| `/web` | Mở phiên hiện tại trong trình duyệt (nhận biết SSH: bỏ qua trình duyệt và chỉ hiển thị URL) |
| `/pi-web` | Hiển thị trạng thái, phiên bản hoặc đường dẫn tệp nhị phân; khởi động/dừng/khởi động lại máy chủ; hiển thị hoặc đặt token truy cập; cập nhật (`/pi-web help` liệt kê các lệnh con) |
| `/remote` | Hiển thị mã QR và URL để truy cập từ xa qua Tailscale |
| `/refresh` | Kéo các tin nhắn mới được viết từ trình duyệt ở xa về lại phiên terminal |

Tính năng **tự động đặt tiêu đề** cho phiên được tích hợp sẵn trong pi-web và được cấu hình trên trang `/settings`. Tính năng này **được bật theo mặc định** và tự động đặt tên cho các phiên. Bạn có thể chọn:

- **Thời điểm đặt tiêu đề** — một lần mỗi phiên, hoặc với mỗi tin nhắn mới (mặc định).
- **Mô hình đặt tiêu đề** — mặc định là **phương pháp heuristic dựa trên từ ngữ tích hợp sẵn (không dùng AI)**, miễn phí và tức thì, hoặc chọn một mô hình (ví dụ một mô hình nhỏ/nhanh) để có tiêu đề thông minh hơn do mô hình viết.

Gói này cũng cài đặt tệp nhị phân pi-web vào `~/.pi/agent/bin/pi-web` và thiết lập tự khởi động khi đăng nhập.

## Tự khởi động khi đăng nhập

Lệnh `pi install npm:@ygncode/pi-web@beta` tự động thiết lập việc này:

| Hệ điều hành | Cơ chế |
|----|-----------|
| macOS | plist của launchd tại `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | dịch vụ người dùng systemd tại `~/.config/systemd/user/pi-web.service` |
| Windows | mục Run-key trong `HKCU` khởi chạy một trình khởi động ẩn trong `~/.config/pi-web/` |

Để đặt token cho truy cập từ xa, hãy tạo `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Để biết thêm chi tiết (thiết lập thủ công, cổng tùy chỉnh, bind ngoài loopback), xem [user-docs/install.md](../en/install.md).

## Phát triển

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Chạy bản build của riêng bạn

Để dùng mã mới nhất trước khi được phát hành, hãy chạy bản build từ checkout này làm pi-web chính của bạn:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Bản build này dùng cùng dịch vụ, cổng, token và dữ liệu như bản cài đặt thông thường, nên URL Tailscale của bạn vẫn hoạt động. Phiên bản hiển thị dưới dạng bản build phát triển (ví dụ `v0.0.1-beta.40-3-gabc1234`), và trình cập nhật trong ứng dụng sẽ không động đến các bản build phát triển. Lần chạy `make dev-install` đầu tiên giữ lại tệp nhị phân phát hành dưới tên `~/.pi/agent/bin/pi-web.release`. Nếu sau đó bạn chạy `pi install npm:@ygncode/pi-web@beta` (hoặc `/pi-web update`), tệp nhị phân phát hành sẽ được đưa trở lại; hãy chạy lại `make dev-install` để chuyển về bản build của bạn.
