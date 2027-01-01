# Bắt đầu với pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web là giao diện web cho [pi](https://pi.dev), một coding agent mã nguồn mở. Nó chạy trên máy tính của bạn, ngay bên cạnh pi, và hiển thị các phiên pi của bạn trong trình duyệt. Bạn có thể đọc, tiếp tục các phiên đó và bắt đầu phiên mới, ngay trên máy tính ấy hoặc từ điện thoại.

[![Một tin nhắn được gửi trong pi-web, và các bước của câu trả lời lần lượt hiện ra trong bảng bên phải](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Cài đặt

**Chưa có pi?** [Chỉ một dòng lệnh là cài được cả pi và pi-web](install.md). Nếu bạn đã có [pi](https://pi.dev), hãy chạy lệnh này trong terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Lệnh này tải pi-web về, khởi động nó, và tự khởi động lại mỗi khi bạn đăng nhập. **Với npm 12,** hãy mở pi và gõ `/pi-web install` một lần. Kiểm tra phiên bản bằng `npm -v`. [Vì sao](install.md#with-npm-12) pi-web chạy được trên macOS, Linux và Windows. [Các cách cài đặt khác](install.md)

## Mở pi-web

- **Trên cùng máy tính:** truy cập `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi để mở phiên bạn đang làm. Nếu pi-web hỏi mã token, gõ `/pi-web token` trong pi để xem.
- **Trên điện thoại:** kết nối cả hai thiết bị vào [Tailscale](https://tailscale.com), gõ `/remote` trong pi rồi quét mã. [Dùng pi trên điện thoại](phone.md)

Chưa có phiên nào? pi-web sẽ hỏi bạn thư mục dự án và bắt đầu phiên đầu tiên ở đó. Các phiên bạn đã mở trong terminal thì có sẵn trong danh sách.

## Bạn làm được gì với pi-web

| Bạn muốn… | Đọc |
|---|---|
| Làm việc khi đang ngồi sofa hay đi tàu | [Dùng pi trên điện thoại](phone.md) |
| Gửi tin nhắn, hình ảnh và lệnh, hoặc đổi hướng khi pi đang làm | [Trò chuyện với pi](chat.md) |
| Xem pi đã làm gì, theo từng bước | [Theo dõi công việc](follow-work.md) |
| Kiểm tra code trước khi commit, hoặc nhờ giải thích code | [Xem lại thay đổi](review-changes.md) |
| Đọc và sửa các tệp của dự án | [Tab Tệp](follow-work.md#look-through-the-files-of-a-project) |
| Xem ứng dụng pi đang xây dựng | [Xem trước ứng dụng đang chạy](preview.md) |
| Tự gõ lệnh | [Dùng terminal](browser-terminal.md) |
| Tìm, fork, lưu trữ hoặc tải về một phiên | [Quản lý phiên](sessions.md) |
| Chạy một prompt mỗi sáng | [Lịch trình](schedules.md) |
| Dùng pi trên nhiều máy tính từ một trang | [Nhiều máy](machines.md) |
| Để một phiên khởi chạy và kiểm tra các phiên khác | [Một phiên quản lý các phiên khác](manage-sessions.md) |
| Chuyển qua lại giữa terminal và trình duyệt | [Terminal và trình duyệt](terminal.md) |
| Có một trợ lý làm được nhiều việc hơn là viết code | [Trợ lý cá nhân](personal-assistant.md) |
| Chọn mô hình, hoặc cho pi thêm công cụ | [Mô hình và MCP](models-and-mcp.md) |
| Chỉnh giao diện theo ý bạn | [Chủ đề, phông chữ và ngôn ngữ](customize.md) |
| Để pi điều khiển pi-web giúp bạn | [pi-web-ctl](pi-web-ctl.md) |

## Nên biết

- **pi-web đang ở giai đoạn beta.** Mọi thứ còn thay đổi, và đôi khi bị lỗi. Nếu có gì không hoạt động, hãy bắt đầu từ [Khắc phục sự cố](troubleshooting.md).
- **Đây là dự án cộng đồng.** Nó không phải do những người làm ra pi phát triển.
- **Bất kỳ ai mở được pi-web của bạn đều có thể chạy lệnh trên máy tính của bạn,** vì pi làm được điều đó. Hãy đọc [Bảo mật](security.md) trước khi chia sẻ địa chỉ.
- **Một con mèo có thể che mất trang.** Nó nhắc bạn nghỉ giải lao sau 25 phút, và đi ngủ lúc 23:00. Bạn có thể đổi giờ hoặc tắt nó trong **Cài đặt → Mèo gác cổng**.

## Ủng hộ dự án

pi-web miễn phí và là mã nguồn mở. Bạn có thể giúp bằng cách [tặng sao trên GitHub](https://github.com/ygncode/pi-web), [tài trợ](https://github.com/sponsors/setkyar) hoặc [mời một ly cà phê](https://buymeacoffee.com/setkyar). Nếu có câu hỏi, cứ hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
