<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · **Tiếng Việt** · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web là giao diện web dành cho [pi](https://pi.dev), tác nhân lập trình mã nguồn mở. Nó chạy trên máy tính của bạn, ngay bên cạnh pi. Đọc, tiếp tục và bắt đầu các phiên pi của bạn trên trình duyệt, trên điện thoại hoặc trên một máy tính khác.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Trang web](https://ygncode.github.io/pi-web/)** · **[Tài liệu](https://ygncode.github.io/pi-web/guide)** · **[Nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web đang ở giai đoạn **beta**. Mọi thứ có thể thay đổi và đôi khi bị lỗi.

## Cài đặt

Bạn cần có [pi](https://pi.dev). Sau đó chạy:

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web sẽ tự khởi động và khởi động lại mỗi khi đăng nhập. **Với npm 12,** hãy khởi động pi và gõ `/pi-web install` một lần. Kiểm tra bằng `npm -v`. [Tại sao](../en/install.md#with-npm-12)

Mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi. Hoạt động trên macOS, Linux và Windows. [Các cách cài đặt khác](../en/install.md)

**Trên điện thoại của bạn:** kết nối cả hai thiết bị với [Tailscale](https://tailscale.com), gõ `/remote` trong pi và quét mã. [Hướng dẫn từng bước](../en/phone.md)

> [!CAUTION]
> Bất kỳ ai có thể mở pi-web của bạn đều có thể chạy lệnh trên máy tính của bạn. Theo mặc định, chỉ chính máy tính đó mới truy cập được. [Đọc về bảo mật](../en/security.md) trước khi bạn thay đổi điều này.

## Tính năng

- **[Hiển thị câu trả lời trước.](../en/follow-work.md)** Mỗi lượt làm việc của tác nhân là một dòng. Mở ra để xem mọi lệnh, chỉnh sửa và suy nghĩ.
- **[Hoạt động trên điện thoại.](../en/phone.md)** Thêm vào màn hình chính và nhận thông báo khi pi hoàn thành.
- **[Cho phép bạn đổi hướng.](../en/chat.md)** Xếp hàng tin nhắn tiếp theo hoặc điều hướng trong khi pi đang làm việc. Thêm hình ảnh, tệp và lệnh.
- **[Đánh giá mã nguồn.](../en/review-changes.md)** Bình luận trên các dòng của diff, gửi đánh giá cho pi, sau đó commit và mở pull request.
- **[Kết nối các máy tính của bạn.](../en/machines.md)** Các phiên của tất cả máy tính trong cùng một thanh bên.
- **[Cho phép một phiên quản lý các phiên khác.](../en/manage-sessions.md)** Giao cho nó nhiều công việc. Nó sẽ mở một phiên cho từng việc, kiểm tra kết quả và báo cáo lại cho bạn.
- **[Chạy theo lịch trình.](../en/schedules.md)** Gửi prompt vào mỗi buổi sáng hoặc theo biểu thức cron.
- **[Chia sẻ phiên với terminal.](../en/terminal.md)** Bắt đầu ở một nơi, tiếp tục ở nơi còn lại.
- **[Nhận lệnh từ pi.](../en/pi-web-ctl.md)** "Bắt đầu một phiên trong ~/blog", "chuyển sang chế độ tối": chỉ cần yêu cầu.
- **[Giao diện theo ý bạn.](../en/customize.md)** Chủ đề của riêng bạn, phông chữ và 14 ngôn ngữ.

## Ảnh chụp màn hình

| Xem lại các thay đổi | Tất cả máy tính trong một thanh bên |
|---|---|
| ![Hai tệp đã thay đổi đặt cạnh nhau, với một bình luận trên một dòng](../assets/media/diff-dark.webp) | ![Các dự án của hai máy tính trong một thanh bên](../assets/media/machines-dark.webp) |
| **Lịch trình** | **Các tệp do pi tạo** |
| ![Ba lịch trình cùng thời điểm chạy tiếp theo](../assets/media/schedules-light.webp) | ![Bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-light.webp) |

![pi-web trên điện thoại: một cuộc trò chuyện, các bước của một lượt chạy và danh sách dự án](../assets/pi-web-mobile-screenshot.png)

## Các lệnh trong pi

| Lệnh | Chức năng |
|---|---|
| `/web` | Mở phiên hiện tại trong trình duyệt |
| `/remote` | Hiển thị mã để mở trên điện thoại của bạn |
| `/pi-web` | Hiển thị trạng thái. `/pi-web help` liệt kê các lệnh con: start, stop, restart, install, update, uninstall, token và nhiều hơn nữa |
| `/refresh` | Tải các tin nhắn từ trình duyệt vào phiên terminal |

## Cách hoạt động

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

- **pi** ghi mỗi phiên vào một tệp trong `~/.pi/agent/sessions/`. pi-web đọc cùng các tệp đó, vì vậy terminal và trình duyệt hiển thị cùng các phiên.
- Với mỗi phiên bạn trò chuyện trên trình duyệt, pi-web khởi chạy một tiến trình **`pi --mode rpc`**. Tiến trình nhàn rỗi sẽ kết thúc sau 10 phút.
- **Tailscale Serve** cung cấp cho pi-web một địa chỉ HTTPS mà chỉ các thiết bị của riêng bạn mới có thể mở.

[Kiến trúc](../../docs/architecture/README.md) · [Cấu hình](../en/configuration.md)

## Trợ giúp

Bắt đầu với [Khắc phục sự cố](../en/troubleshooting.md). Đặt câu hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9), hoặc [mở một issue](https://github.com/ygncode/pi-web/issues).

Nếu pi-web hữu ích với bạn, một ngôi sao sẽ giúp người khác tìm thấy nó, và việc [tài trợ](https://github.com/sponsors/setkyar) hoặc mời một [ly cà phê](https://buymeacoffee.com/setkyar) sẽ giúp duy trì dự án.

## Phát triển

pi-web đang ở giai đoạn đầu. Vui lòng [mở một issue](../../CONTRIBUTING.md) trước khi bạn viết mã.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Chạy bản dựng của riêng bạn

Để sử dụng mã mới nhất trước khi được phát hành, hãy chạy bản dựng từ bản checkout này làm pi-web chính của bạn:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Nó sử dụng cùng dịch vụ, cổng, token và dữ liệu như bản cài đặt thông thường, vì vậy URL Tailscale của bạn vẫn tiếp tục hoạt động. Phiên bản sẽ hiển thị là bản dựng dev (ví dụ `v0.0.1-beta.40-3-gabc1234`), và trình cập nhật trong ứng dụng sẽ không đụng đến các bản dựng dev. Lần chạy `make dev-install` đầu tiên sẽ giữ lại tệp nhị phân phát hành tại `~/.pi/agent/bin/pi-web.release`. Sau đó, chạy `pi install npm:@ygncode/pi-web@beta` (hoặc `/pi-web update`) sẽ khôi phục tệp nhị phân phát hành; chạy lại `make dev-install` để chuyển về bản dựng của bạn.

## Giấy phép

[MIT](../../LICENSE). pi-web là một dự án cộng đồng và không liên kết với pi.
