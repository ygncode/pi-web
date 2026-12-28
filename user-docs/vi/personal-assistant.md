# Biến pi thành trợ lý cá nhân của bạn

pi không chỉ biết viết code. Hãy cho nó một thư mục riêng và mô tả công việc của nó, bạn sẽ có một trợ lý chạy trên máy tính của mình, dùng mô hình do bạn chọn và làm việc được từ điện thoại.

## Thiết lập

### 1. Tạo một thư mục

```bash
mkdir ~/assistant
```

### 2. Mô tả trợ lý của bạn

Tạo một tệp tên `AGENTS.md` trong thư mục đó. pi đọc tệp này mỗi khi bắt đầu một phiên ở đó.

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

Trong pi-web, mở **Quản lý dự án**, nhập `~/assistant` ở mục **Đăng ký một thư mục** rồi chọn **Thêm**. Sau đó mở menu bên cạnh thư mục trên thanh bên, chọn **Mới** và gửi lời chào.

### 4. Đưa lên điện thoại

Thiết lập [pi-web trên điện thoại](phone.md) và thêm nó vào màn hình chính.

> **Bạn đang dùng `APPEND_SYSTEM.md`?** Các phiên bản trước của trang này hướng dẫn bạn đặt tệp đó trong thư mục. pi không đọc tệp ở đó. Hãy đổi tên nó thành `AGENTS.md`. Nếu bạn muốn nội dung nằm ngay trong system prompt, hãy chuyển tệp vào `.pi/APPEND_SYSTEM.md`, mở pi một lần trong thư mục đó bằng terminal và gõ `/trust`: pi bỏ qua tệp này trong thư mục mà bạn chưa đánh dấu là tin cậy.

## Cho nó thông tin để làm việc

Mọi thứ trong thư mục đều có thể giúp ích: ghi chú, danh sách, tài liệu. pi mở các tệp khi cần. Hãy nêu tên những tệp quan trọng trong `AGENTS.md` để nó biết là có các tệp đó.

| Trợ lý dùng để | Nên để trong thư mục |
|---|---|
| Lập kế hoạch | Việc cần làm, lịch hẹn, mục tiêu |
| Việc nhà | Danh sách mua sắm, món mỗi người thích ăn, sách hướng dẫn sử dụng |
| Học tập | Ghi chép bài học, danh sách chủ đề, cách bạn muốn được giải thích |
| Viết lách | Những bài bạn tâm đắc, ghi chú về văn phong của bạn |

Để kết nối trợ lý với lịch hoặc dịch vụ khác, hãy thêm một [máy chủ MCP](models-and-mcp.md#add-an-mcp-server).

## Để nó tự làm việc

Dùng [lịch trình](schedules.md) cho những việc lặp đi lặp lại:

> Vào 7:00 các ngày từ thứ Hai đến thứ Sáu, hãy đọc tasks.md và calendar.md, rồi cho tôi biết hôm nay có gì quan trọng.

Mỗi lần chạy, lịch trình lại bắt đầu một phiên mới. Những gì trợ lý cần nhớ phải được lưu trong tệp.

## Để nó quản lý pi-web

Bạn có thể yêu cầu nó bằng lời của mình:

- "Nhắc tôi viết báo cáo vào năm giờ chiều thứ Sáu hằng tuần."
- "Bắt đầu một phiên trong ~/blog và bảo nó soạn nháp bài đăng tuần này."
- "Ghi cái này vào phần ghi chú."
- "Chuyển pi-web sang chế độ tối."

[Xem thêm những việc nó làm được](pi-web-ctl.md)

## Những điều cần lưu ý

- Trợ lý có cùng quyền với tài khoản người dùng của bạn trên máy tính đó. Nó không bị giới hạn trong thư mục của mình.
- Tin nhắn của bạn và các tệp nó đọc được gửi đến nhà cung cấp mô hình bạn đã chọn. Nếu dùng mô hình chạy trên máy tính của bạn, chúng sẽ không rời khỏi máy.
