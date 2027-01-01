<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · **Tiếng Việt** · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web là giao diện web cho [pi](https://pi.dev), trợ lý lập trình mã nguồn mở. Nó chạy trên máy tính của bạn, ngay cạnh pi. Bạn có thể đọc, tiếp tục và bắt đầu các phiên pi trên trình duyệt, trên điện thoại hoặc trên một máy tính khác.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Trang web](https://ygncode.github.io/pi-web/)** · **[Tài liệu](https://ygncode.github.io/pi-web/guide)** · **[Nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web đang ở giai đoạn **beta**. Mọi thứ còn thay đổi, và đôi khi bị lỗi.

## Cài đặt

Trên macOS và Linux, trong terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Trên Windows, trong PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Trình cài đặt sẽ hỏi để cài [pi](https://pi.dev) nếu máy chưa có. pi-web khởi động ngay, và tự khởi động lại mỗi lần bạn đăng nhập.

Nếu bạn đã có pi, lệnh `pi install npm:@ygncode/pi-web@beta` cũng làm được việc tương tự. **Với npm 12,** sau đó hãy khởi động pi và gõ `/pi-web install` một lần. Kiểm tra bằng `npm -v`. [Vì sao](../en/install.md#with-npm-12)

Mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi. pi-web chạy trên macOS, Linux và Windows. [Các cách cài đặt khác](../en/install.md)

**Trên điện thoại:** kết nối cả hai thiết bị vào [Tailscale](https://tailscale.com), gõ `/remote` trong pi và quét mã. [Hướng dẫn từng bước](../en/phone.md)

> [!CAUTION]
> Bất kỳ ai mở được pi-web của bạn đều có thể chạy lệnh trên máy tính của bạn. Theo mặc định, chỉ chính máy tính đó mới mở được. [Đọc về bảo mật](../en/security.md) trước khi thay đổi thiết lập này.

## Tính năng

- **[Hiển thị câu trả lời trước tiên.](../en/follow-work.md)** Mỗi lượt làm việc của agent gói gọn trong một dòng. Mở ra để xem mọi lệnh, chỉnh sửa và suy nghĩ.
- **[Dùng được trên điện thoại.](../en/phone.md)** Thêm vào màn hình chính và nhận thông báo khi pi làm xong, trên bất kỳ máy nào của bạn.
- **[Cho phép bạn đổi hướng.](../en/chat.md)** Xếp sẵn tin nhắn tiếp theo vào hàng đợi hoặc điều hướng trong lúc pi đang làm việc. Thêm ảnh và tệp, hoặc chạy lệnh bằng `!`.
- **[Review code.](../en/review-changes.md)** Đọc diff theo từng tệp và nhờ mô hình giải thích. Bình luận trên từng dòng, gửi bản review cho pi, rồi commit và mở pull request. Đọc các tệp khác của dự án [ngay bên cạnh cuộc trò chuyện](../en/follow-work.md#look-through-the-files-of-a-project).
- **[Có sẵn terminal.](../en/browser-terminal.md)** Mở shell trong thư mục của một phiên, cả trên điện thoại.
- **[Hiển thị ứng dụng của bạn.](../en/preview.md)** Mở dev server đang chạy trên máy tính từ bất kỳ thiết bị nào của bạn.
- **[Kết nối các máy tính của bạn.](../en/machines.md)** Phiên trên mọi máy đều nằm trong cùng một thanh bên.
- **[Cho một phiên quản lý các phiên khác.](../en/manage-sessions.md)** Giao cho nó nhiều công việc. Nó mở một phiên cho mỗi việc, kiểm tra kết quả và báo cáo lại cho bạn.
- **[Chạy theo lịch.](../en/schedules.md)** Gửi prompt mỗi sáng, hoặc theo biểu thức cron.
- **[Dùng chung phiên với terminal.](../en/terminal.md)** Bắt đầu ở bên này, tiếp tục ở bên kia.
- **[Nhận lệnh từ pi.](../en/pi-web-ctl.md)** "Mở một phiên trong ~/blog", "chuyển sang chế độ tối": chỉ cần nói.
- **[Giao diện theo ý bạn.](../en/customize.md)** Theme của riêng bạn, phông chữ và 14 ngôn ngữ.

## Ảnh chụp màn hình

Một số hình được chụp từ phiên bản cũ và vẫn còn mục **Schedules** ở đầu trang. Hiện mục này nằm trong menu của phiên (**⋯**).

| Mọi máy trong một thanh bên | Tệp do pi tạo ra |
|---|---|
| ![Dự án của hai máy trong cùng một thanh bên](../assets/media/machines-dark.webp) | ![Bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-light.webp) |

![Ba lịch chạy kèm lần chạy tiếp theo](../assets/media/schedules-light.webp)

![pi-web trên điện thoại: một cuộc trò chuyện, các bước của một lượt chạy và danh sách dự án](../assets/pi-web-mobile-screenshot.png)

## Các lệnh trong pi

| Lệnh | Chức năng |
|---|---|
| `/web` | Mở phiên hiện tại trên trình duyệt |
| `/remote` | Hiển thị mã để mở phiên trên điện thoại |
| `/pi-web` | Hiển thị trạng thái. `/pi-web help` liệt kê các lệnh con: start, stop, restart, install, update, uninstall, token và nhiều lệnh khác |
| `/refresh` | Nạp các tin nhắn từ trình duyệt vào phiên trên terminal |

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

- **pi** ghi mỗi phiên vào một tệp trong `~/.pi/agent/sessions/`. pi-web đọc chính những tệp đó, nên terminal và trình duyệt hiển thị cùng các phiên.
- Với mỗi phiên bạn trò chuyện trên trình duyệt, pi-web khởi động một tiến trình **`pi --mode rpc`**. Tiến trình không hoạt động sẽ tự kết thúc sau 10 phút.
- **Tailscale Serve** cấp cho pi-web một địa chỉ HTTPS mà chỉ các thiết bị của bạn mới mở được.

[Kiến trúc](../../docs/architecture/README.md) · [Cấu hình](../en/configuration.md)

## Trợ giúp

Hãy bắt đầu với [Khắc phục sự cố](../en/troubleshooting.md). Đặt câu hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9), hoặc [tạo issue](https://github.com/ygncode/pi-web/issues).

Nếu pi-web hữu ích với bạn, một ngôi sao sẽ giúp người khác tìm thấy dự án, còn một khoản [tài trợ](https://github.com/sponsors/setkyar) hoặc một [ly cà phê](https://buymeacoffee.com/setkyar) sẽ giúp dự án tiếp tục phát triển.

## Phát triển

pi-web đang ở giai đoạn đầu. Vui lòng [tạo issue](../../CONTRIBUTING.md) trước khi viết code.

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

Bản này dùng cùng service, cổng, token và dữ liệu với bản cài đặt thông thường, nên URL Tailscale của bạn vẫn hoạt động. Phiên bản được hiển thị dưới dạng bản dev build (ví dụ `v0.0.1-beta.40-3-gabc1234`), và trình cập nhật trong ứng dụng không động đến các bản dev build. Lần chạy `make dev-install` đầu tiên sẽ giữ lại binary phát hành dưới tên `~/.pi/agent/bin/pi-web.release`. Nếu sau đó bạn chạy `pi install npm:@ygncode/pi-web@beta` (hoặc `/pi-web update`), binary phát hành sẽ được đặt trở lại; hãy chạy lại `make dev-install` để chuyển về bản build của bạn.

## Giấy phép

[MIT](../../LICENSE). pi-web là dự án cộng đồng và không liên kết với pi.
