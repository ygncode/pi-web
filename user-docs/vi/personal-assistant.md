# Biến pi thành trợ lý cá nhân của bạn

pi không chỉ biết viết mã. Hãy cho nó một thư mục riêng cùng bản mô tả công việc, bạn sẽ có một trợ lý chạy trên máy tính của mình, dùng mô hình bạn chọn và làm việc được từ điện thoại.

## Thiết lập

### 1. Tạo thư mục

```bash
mkdir ~/assistant
```

### 2. Mô tả trợ lý của bạn

Tạo một tệp tên `AGENTS.md` trong thư mục đó. pi đọc tệp này mỗi khi bắt đầu một phiên tại đây.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Bắt đầu một phiên ở đó

Trong pi-web, mở **Quản lý dự án**, nhập `~/assistant` vào mục **Đăng ký một thư mục** rồi chọn **Thêm**. Sau đó mở menu cạnh thư mục ở thanh bên, chọn **Mới** và gửi lời chào.

### 4. Đưa nó lên điện thoại

Thiết lập [pi-web trên điện thoại](phone.md) rồi thêm vào màn hình chính.

> **Bạn đang dùng `APPEND_SYSTEM.md`?** Các phiên bản trước của trang này bảo bạn đặt tệp đó vào thư mục. pi không đọc tệp ở vị trí đó. Hãy đổi tên nó thành `AGENTS.md`. Nếu bạn muốn nội dung nằm ngay trong system prompt, hãy chuyển tệp vào `.pi/APPEND_SYSTEM.md`, mở pi một lần trong thư mục đó bằng terminal rồi gõ `/trust`: pi bỏ qua tệp này nếu bạn chưa tin cậy thư mục.

## Cho nó thông tin cần biết

Mọi thứ trong thư mục đều có thể hữu ích: ghi chú, danh sách, tài liệu. pi sẽ mở tệp khi cần. Hãy nêu tên những tệp quan trọng trong `AGENTS.md` để nó biết là có các tệp đó.

| Trợ lý cho việc | Nên đặt trong thư mục |
|---|---|
| Lập kế hoạch | Công việc, lịch hẹn, mục tiêu |
| Việc nhà | Danh sách mua sắm, món mỗi người thích ăn, sách hướng dẫn sử dụng |
| Học tập | Ghi chép môn học, danh sách chủ đề, cách bạn muốn được giải thích |
| Viết lách | Những bài bạn tâm đắc, ghi chú về văn phong của bạn |

Để kết nối trợ lý với lịch hoặc dịch vụ khác, hãy [thêm một máy chủ MCP](models-and-mcp.md#add-an-mcp-server).

## Để nó tự làm việc

Dùng [lịch trình](schedules.md) cho những việc lặp lại:

> Mỗi ngày trong tuần lúc 7:00, hãy đọc tasks.md và calendar.md rồi cho tôi biết hôm nay có gì quan trọng.

Mỗi lần chạy, lịch trình sẽ bắt đầu một phiên mới. Những gì trợ lý cần nhớ phải được ghi vào tệp.

## Để nó quản lý pi-web

Bạn có thể yêu cầu theo cách nói của mình:

- "Thứ Sáu hàng tuần lúc năm giờ, nhắc tôi viết báo cáo."
- "Bắt đầu một phiên trong ~/blog và bảo nó soạn nháp bài viết tuần này."
- "Ghi cái này vào phần ghi chú."
- "Chuyển pi-web sang chế độ tối."

[Xem thêm những việc nó làm được](pi-web-ctl.md)

## Những điều cần lưu ý

- Trợ lý có cùng quyền với tài khoản người dùng của bạn trên máy tính đó. Nó không bị giới hạn trong thư mục của mình.
- Tin nhắn của bạn và các tệp nó đọc sẽ được gửi đến nhà cung cấp của mô hình bạn chọn. Nếu dùng mô hình chạy trên máy tính của chính bạn, dữ liệu sẽ ở lại đó.
