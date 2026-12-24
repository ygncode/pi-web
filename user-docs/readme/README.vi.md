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

Điều khiển trợ lý lập trình [pi](https://pi.dev) của bạn từ điện thoại, máy tính bảng hoặc laptop — ở bất kỳ đâu trong mạng của bạn, hoặc từ xa qua Tailscale.

Đây là một PWA đầy đủ, nên bạn có thể cài đặt và sử dụng nó như một ứng dụng native trên bất kỳ thiết bị nào. Hãy nghĩ về nó như không gian làm việc AI cá nhân của riêng bạn — giống Cowork của Claude, nhưng với các mô hình khác nhau — trò chuyện qua nhiều mô hình, viết code từ điện thoại của bạn, hoặc biến nó thành một [trợ lý cá nhân](user-docs/en/personal-assistant.md) sống trên máy của bạn.

Biến nó thành của riêng bạn: chuyển đổi giao diện và phông chữ, và sử dụng nó bằng ngôn ngữ của riêng bạn — pi-web đi kèm nhiều ngôn ngữ và bạn có thể thêm ngôn ngữ của riêng mình. Sắp có thêm nhiều tính năng, nhưng nó sẽ không trở nên cồng kềnh: bất cứ thứ gì bạn không cần đều có thể được tắt trong phần cài đặt.

</div>

> [!WARNING]
> pi-web hiện đang ở giai đoạn **beta**. Mọi thứ sẽ thay đổi và có thể hỏng!

> [!TIP]
> Mới đến đây? **[Đọc hướng dẫn người dùng →](user-docs/en/README.md)** để xem tổng quan đầy đủ về các tính năng, các bước cài đặt và mẹo. ([Các ngôn ngữ khác →](../README.md))

## Ảnh chụp màn hình

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Máy tính để bàn</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Di động</em>
</div>

## Cách các thành phần kết hợp với nhau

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

- **pi** ghi JSONL hội thoại vào `~/.pi/agent/sessions/` trong khi làm việc.
- **pi-web** là một máy chủ Go đọc các tệp đó, hiển thị chúng trong trình duyệt và truyền các cập nhật trực tiếp qua SSE.
- Các worker **pi --mode rpc** xử lý trò chuyện do trình duyệt khởi tạo — mỗi phiên một worker, bị thu hồi sau 10 phút không hoạt động.
- **fsnotify** theo dõi thư mục phiên để trình duyệt tải lại trong vòng vài mili giây sau khi có đầu ra mới.
- **Tailscale Serve** đưa máy chủ localhost lên thành một endpoint HTTPS trên tailnet của bạn.

## Cài đặt

```bash
pi install npm:@ygncode/pi-web@beta
```

Chỉ vậy thôi — nó tải xuống binary tương ứng, thiết lập tự khởi động và đăng ký các lệnh `/web`, `/pi-web`, `/remote` và `/refresh`.

Sau khi cài đặt, hãy mở `http://127.0.0.1:31415` trong trình duyệt của bạn. Từ pi, dùng `/web` để mở phiên hiện tại trong trình duyệt ngay lập tức. Nếu Tailscale đang chạy trên máy của bạn, pi-web sẽ tự động đưa lên một endpoint HTTPS trên tailnet của bạn — hãy dùng `/remote` từ pi để nhận mã QR và URL cho bất kỳ thiết bị nào trên tailnet của bạn.

> **Truy cập từ xa trên macOS:** Cài đặt và mở Tailscale ở chế độ tương tác, chấp thuận lời nhắc quản trị viên và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

Để cài đặt thủ công, tải binary hoặc build từ mã nguồn, hãy xem [user-docs/install.md](user-docs/en/install.md).

## Tích hợp Pi

Sau khi chạy `pi install npm:@ygncode/pi-web@beta`, bạn sẽ có:

| Lệnh | Chức năng |
|---------|--------------|
| `/web` | Mở phiên hiện tại trong trình duyệt (nhận biết SSH: bỏ qua trình duyệt và chỉ hiển thị URL) |
| `/pi-web` | Hiển thị trạng thái, phiên bản hoặc đường dẫn binary; khởi động/dừng/khởi động lại máy chủ; hiển thị hoặc đặt access token; cập nhật (`/pi-web help` liệt kê các lệnh con) |
| `/remote` | Hiển thị mã QR và URL để truy cập từ xa qua Tailscale |
| `/refresh` | Kéo các tin nhắn mới được ghi từ các trình duyệt từ xa trở lại phiên terminal |

Tính năng **tự động đặt tiêu đề** cho phiên được tích hợp sẵn trong pi-web và được cấu hình trên trang `/settings`. Tính năng này **được bật theo mặc định** và tự động đặt tên cho các phiên. Bạn có thể chọn:

- **Khi nào đặt tiêu đề** — một lần cho mỗi phiên, hoặc mỗi khi có tin nhắn mới (mặc định).
- **Mô hình đặt tiêu đề** — mặc định là **heuristic từ ngữ tích hợp sẵn (không dùng AI)** miễn phí và tức thì, hoặc chọn một mô hình (ví dụ: một mô hình nhỏ/nhanh) để có tiêu đề thông minh hơn do mô hình viết.

Gói này cũng cài đặt binary pi-web vào `~/.pi/agent/bin/pi-web` và thiết lập tự khởi động khi đăng nhập.

## Tự khởi động khi đăng nhập

Lệnh `pi install npm:@ygncode/pi-web@beta` tự động thiết lập điều này:

| Hệ điều hành | Cơ chế |
|----|-----------|
| macOS | plist launchd tại `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | dịch vụ người dùng systemd tại `~/.config/systemd/user/pi-web.service` |
| Windows | mục Run-key trong `HKCU` khởi chạy một trình khởi động ẩn trong `~/.config/pi-web/` |

Để đặt token cho truy cập từ xa, hãy tạo `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Để biết thêm chi tiết (thiết lập thủ công, cổng tùy chỉnh, bind không phải loopback), hãy xem [user-docs/install.md](user-docs/en/install.md).

## Phát triển

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Chạy bản build của riêng bạn

Để sử dụng mã mới nhất trước khi được phát hành, hãy chạy bản build của bản checkout này làm pi-web chính của bạn:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Nó sử dụng cùng dịch vụ, cổng, token và dữ liệu như bản cài đặt thông thường, nên URL Tailscale của bạn vẫn tiếp tục hoạt động. Phiên bản sẽ hiển thị dưới dạng bản build dev (ví dụ: `v0.0.1-beta.40-3-gabc1234`), và trình cập nhật trong ứng dụng sẽ không đụng đến các bản build dev. Lần chạy `make dev-install` đầu tiên sẽ giữ lại binary phát hành tại `~/.pi/agent/bin/pi-web.release`. Một lần chạy `pi install npm:@ygncode/pi-web@beta` sau đó (hoặc `/pi-web update`) sẽ đưa binary phát hành trở lại; hãy chạy lại `make dev-install` để chuyển về bản build của bạn.
