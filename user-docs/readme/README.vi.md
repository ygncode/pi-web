<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · **Tiếng Việt** · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

Điều khiển [pi](https://pi.dev) coding agent của bạn từ điện thoại, máy tính bảng hoặc laptop — ở bất kỳ đâu trên mạng của bạn, hoặc từ xa qua Tailscale.

Đây là một PWA đầy đủ, nên bạn có thể cài đặt và sử dụng nó như một ứng dụng gốc trên mọi thiết bị. Hãy xem nó như không gian làm việc AI cá nhân của riêng bạn — giống như Cowork của Claude, nhưng với nhiều model khác nhau — trò chuyện trên nhiều model, viết code từ điện thoại, hoặc biến nó thành [trợ lý cá nhân](user-docs/en/personal-assistant.md) sống ngay trên máy của bạn.

Hãy biến nó thành của riêng bạn: đổi theme và font chữ, và sử dụng bằng ngôn ngữ của bạn — pi-web đi kèm nhiều ngôn ngữ và bạn có thể thêm ngôn ngữ của riêng mình. Nhiều tính năng hơn đang được phát triển, nhưng nó sẽ không bị phình to: bất cứ thứ gì bạn không cần đều có thể tắt trong cài đặt.

</div>

> [!WARNING]
> pi-web hiện đang ở giai đoạn **beta**. Mọi thứ sẽ thay đổi và có thể bị hỏng!

> [!TIP]
> Mới sử dụng? **[Đọc hướng dẫn người dùng →](user-docs/en/README.md)** để xem toàn bộ tính năng, các bước cài đặt và mẹo. ([Ngôn ngữ khác →](../README.md))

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

- **pi** ghi JSONL cuộc trò chuyện vào `~/.pi/agent/sessions/` khi nó hoạt động.
- **pi-web** là một máy chủ Go đọc các tệp đó, hiển thị chúng trong trình duyệt và truyền trực tiếp các bản cập nhật qua SSE.
- Các worker **pi --mode rpc** xử lý các cuộc trò chuyện khởi tạo từ trình duyệt — một worker cho mỗi phiên, bị dọn dẹp sau 10 phút không hoạt động.
- **fsnotify** theo dõi thư mục sessions để trình duyệt tải lại chỉ trong vài mili giây sau khi có đầu ra mới.
- **Tailscale Serve** công bố máy chủ localhost dưới dạng một endpoint HTTPS trên tailnet của bạn.

## Cài đặt

```bash
pi install npm:@ygncode/pi-web@beta
```

Chỉ vậy thôi — nó tải xuống binary phù hợp, thiết lập tự động khởi động và đăng ký các lệnh `/web`, `/pi-web`, `/remote` và `/refresh`.

Sau khi cài đặt, mở `http://127.0.0.1:31415` trong trình duyệt của bạn. Từ pi, dùng `/web` để mở phiên hiện tại trong trình duyệt ngay lập tức. Nếu Tailscale đang chạy trên máy của bạn, pi-web tự động công bố một endpoint HTTPS trên tailnet của bạn — dùng `/remote` từ pi để lấy mã QR và URL cho bất kỳ thiết bị nào trên tailnet của bạn.

> **Truy cập từ xa trên macOS:** Cài đặt và mở Tailscale theo cách tương tác, phê duyệt lời nhắc quản trị viên và đăng nhập. Sau đó chạy `/pi-web restart`, rồi đến `/remote`.

Đối với cài đặt thủ công, tải binary hoặc build từ mã nguồn, xem [user-docs/install.md](user-docs/en/install.md).

## Tích hợp Pi

Sau `pi install npm:@ygncode/pi-web@beta`, bạn có:

| Lệnh | Chức năng |
|---------|--------------|
| `/web` | Mở phiên hiện tại trong trình duyệt của bạn (nhận biết SSH: bỏ qua trình duyệt và chỉ hiển thị URL) |
| `/pi-web` | Hiển thị trạng thái, phiên bản, khởi động/dừng/khởi động lại máy chủ, hoặc cập nhật |
| `/remote` | Hiển thị mã QR và URL để truy cập từ xa qua Tailscale |
| `/refresh` | Kéo các tin nhắn mới được ghi từ trình duyệt từ xa về lại phiên terminal |

Tính năng **tự đặt tiêu đề** phiên được tích hợp ngay trong pi-web và được cấu hình trên trang `/settings`. Nó **bật theo mặc định** và tự động đặt tên cho các phiên. Bạn có thể chọn:

- **Khi nào đặt tiêu đề** — một lần cho mỗi phiên, hoặc mỗi khi có tin nhắn mới (mặc định).
- **Model đặt tiêu đề** — mặc định là **heuristic từ ngữ tích hợp (không dùng AI)** miễn phí và tức thì, hoặc chọn một model (ví dụ: model nhỏ/nhanh) để có tiêu đề thông minh hơn do model viết.

Gói này cũng cài đặt binary pi-web vào `~/.pi/agent/bin/pi-web` và thiết lập tự động khởi động khi đăng nhập.

## Tự động khởi động khi đăng nhập

Lệnh `pi install npm:@ygncode/pi-web@beta` tự động thiết lập điều này:

| OS | Cơ chế |
|----|-----------|
| macOS | plist launchd tại `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service tại `~/.config/systemd/user/pi-web.service` |
| Windows | Mục Run-key `HKCU` khởi chạy một bộ khởi động ẩn trong `~/.config/pi-web/` |

Để đặt token cho truy cập từ xa, hãy tạo `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Để biết thêm chi tiết (thiết lập thủ công, cổng tùy chỉnh, liên kết không phải loopback), xem [user-docs/install.md](user-docs/en/install.md).

## Phát triển

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Chạy build của riêng bạn

Để dùng mã nguồn mới nhất trước khi nó được phát hành, hãy chạy build của bản checkout này làm pi-web chính của bạn:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Nó sử dụng cùng service, cổng, token và dữ liệu như bản cài đặt thông thường, nên URL Tailscale của bạn vẫn hoạt động. Phiên bản hiển thị dưới dạng build phát triển (ví dụ `v0.0.1-beta.40-3-gabc1234`), và bộ cập nhật trong ứng dụng sẽ không đụng đến các build phát triển. Lần `make dev-install` đầu tiên giữ lại binary bản phát hành dưới dạng `~/.pi/agent/bin/pi-web.release`. Sau này `pi install npm:@ygncode/pi-web@beta` (hoặc `/pi-web update`) sẽ đưa binary bản phát hành trở lại; chạy `make dev-install` lần nữa để chuyển về build của bạn.
