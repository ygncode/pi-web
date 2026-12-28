# Bắt đầu với pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web là giao diện web cho [pi](https://pi.dev), tác nhân lập trình mã nguồn mở. pi-web chạy trên máy tính của bạn, song song với pi, và hiển thị các phiên pi trên trình duyệt. Bạn có thể đọc, tiếp tục các phiên đó hoặc bắt đầu phiên mới ngay trên máy tính hoặc từ điện thoại.

[![Một tin nhắn được gửi trong pi-web, và từng bước của câu trả lời hiện ra lần lượt trong bảng bên phải](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Cài đặt

Trước hết, bạn cần cài [pi](https://pi.dev). Sau đó chạy lệnh này trong terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Lệnh này sẽ tải pi-web về, khởi chạy và tự động chạy lại mỗi khi bạn đăng nhập. **Với npm 12,** hãy mở pi và gõ `/pi-web install` một lần. Kiểm tra phiên bản bằng `npm -v`. [Tại sao?](install.md#with-npm-12) pi-web hoạt động trên macOS, Linux và Windows. [Các cách cài đặt khác](install.md)

## Mở pi-web

- **Trên cùng máy tính:** truy cập `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi để mở phiên bạn đang dùng. Nếu pi-web yêu cầu mã token, gõ `/pi-web token` trong pi để xem.
- **Trên điện thoại:** kết nối cả hai thiết bị với [Tailscale](https://tailscale.com), gõ `/remote` trong pi rồi quét mã. [Dùng pi trên điện thoại](phone.md)

Chưa có phiên nào? pi-web sẽ hỏi thư mục dự án và bắt đầu phiên đầu tiên của bạn ở đó. Các phiên bạn đã mở trong terminal sẽ được liệt kê sẵn.

## Bạn có thể làm gì với pi-web

| Bạn muốn… | Đọc |
|---|---|
| Làm việc từ ghế sofa hay trên tàu | [Dùng pi trên điện thoại](phone.md) |
| Gửi tin nhắn, hình ảnh, lệnh, hoặc đổi hướng khi pi đang làm việc | [Trò chuyện với pi](chat.md) |
| Xem pi đã làm những gì, từng bước một | [Theo dõi công việc](follow-work.md) |
| Kiểm tra mã nguồn trước khi commit | [Xem lại thay đổi](review-changes.md) |
| Tìm, fork, lưu trữ hoặc tải xuống một phiên | [Quản lý phiên](sessions.md) |
| Chạy một câu lệnh vào mỗi buổi sáng | [Lịch trình](schedules.md) |
| Dùng pi trên nhiều máy tính từ cùng một trang | [Nhiều máy](machines.md) |
| Để một phiên khởi chạy và kiểm tra các phiên khác | [Một phiên quản lý các phiên khác](manage-sessions.md) |
| Chuyển qua lại giữa terminal và trình duyệt | [Terminal và trình duyệt](terminal.md) |
| Có một trợ lý cho nhiều việc hơn là chỉ viết mã | [Trợ lý cá nhân](personal-assistant.md) |
| Chọn mô hình hoặc cấp thêm công cụ cho pi | [Mô hình và máy chủ MCP](models-and-mcp.md) |
| Tùy chỉnh giao diện theo ý thích | [Chủ đề, phông chữ và ngôn ngữ](customize.md) |
| Để pi tự điều khiển pi-web giúp bạn | [pi-web-ctl](pi-web-ctl.md) |

## Nên biết

- **pi-web đang ở bản beta.** Mọi thứ có thể thay đổi và đôi khi phát sinh lỗi. Nếu có gì không hoạt động, hãy xem [Khắc phục sự cố](troubleshooting.md) trước.
- **Đây là dự án cộng đồng.** Không phải do đội ngũ phát triển pi tạo ra.
- **Bất kỳ ai mở được pi-web của bạn đều có thể chạy lệnh trên máy tính của bạn,** vì pi có quyền đó. Hãy đọc [Bảo mật](security.md) trước khi chia sẻ địa chỉ.
- **Một con mèo có thể xuất hiện che trang web.** Nó nhắc bạn nghỉ ngơi sau 25 phút và đi ngủ lúc 23:00. Bạn có thể đổi giờ hoặc tắt đi trong **Cài đặt → Mèo gác cổng**.

## Ủng hộ dự án

pi-web hoàn toàn miễn phí và mã nguồn mở. Bạn có thể ủng hộ bằng một [ngôi sao trên GitHub](https://github.com/ygncode/pi-web), [tài trợ](https://github.com/sponsors/setkyar) hoặc mời một [ly cà phê](https://buymeacoffee.com/setkyar). Nếu có câu hỏi, cứ ghé [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
