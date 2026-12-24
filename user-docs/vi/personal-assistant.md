# pi-web như Trợ lý Cá nhân của Bạn

pi-web không chỉ dùng để lập trình — bạn có thể biến nó thành một **trợ lý AI cá nhân** sống trên máy tính của mình, giống như có OpenClaw hay Hermes của riêng bạn.

## Cách thức hoạt động

Bạn tạo một thư mục riêng trên máy của mình — đó là nơi trợ lý của bạn sinh sống. Bên trong, bạn đặt một tệp `APPEND_SYSTEM.md` định nghĩa trợ lý của bạn là ai, nó biết những gì và hành xử như thế nào. pi-web mang đến cho bạn một giao diện trò chuyện đẹp mắt để nói chuyện với nó từ bất kỳ thiết bị nào.

## Từng bước một

### 1. Tạo thư mục trợ lý của bạn

Chọn một thư mục trên máy tính của bạn. Ví dụ như:

```
~/my-assistant/
```

### 2. Định nghĩa trợ lý của bạn

Tạo một tệp `APPEND_SYSTEM.md` bên trong thư mục đó. Đây là nơi bạn nói cho pi biết trợ lý của bạn là ai:

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi tự động thêm nội dung này vào system prompt của mọi cuộc hội thoại, vì vậy trợ lý của bạn luôn biết bạn là ai và cần được giúp đỡ như thế nào.

### 3. Bắt đầu một phiên trong thư mục đó

Trong pi-web, tạo một phiên mới trỏ tới `~/my-assistant/` (hoặc bất cứ tên gì bạn đã đặt). Thế là xong — bạn đang nói chuyện với trợ lý cá nhân của mình.

### 4. Dùng nó từ bất cứ đâu

Cài pi-web dưới dạng PWA trên điện thoại, máy tính bảng hoặc laptop. Trợ lý của bạn luôn ở đó — hỏi nó bất cứ điều gì, bất cứ lúc nào.

## Ý tưởng cho trợ lý của bạn

| Vai trò | Nên đặt gì trong APPEND_SYSTEM.md |
|---|---|
| 🧠 **Huấn luyện viên cuộc sống** | Mục tiêu của bạn, những thói quen bạn đang rèn, các câu hỏi gợi mở để viết nhật ký |
| 🏠 **Quản gia gia đình** | Định dạng danh sách đi chợ, sở thích của các thành viên trong gia đình, kế hoạch bữa ăn |
| 💼 **Bạn đồng hành công việc** | Vai trò của bạn, các dự án hiện tại, định dạng ghi chú cuộc họp, bối cảnh công ty |
| 📚 **Bạn học tập** | Những gì bạn đang học, phong cách giải thích ưa thích, chế độ kiểm tra tôi |
| ✍️ **Trợ lý viết lách** | Phong cách viết của bạn, sở thích về giọng điệu, các định dạng bạn thường dùng |

## Thêm ngữ cảnh

Bạn có thể đặt bất cứ thứ gì vào thư mục trợ lý giúp pi hữu ích hơn:

- `notes/` — các tệp tham khảo mà trợ lý có thể đọc
- `context.md` — thông tin nền về cuộc sống hoặc công việc của bạn
- `projects.md` — các dự án hiện tại và trạng thái của chúng

pi có thể đọc các tệp trong thư mục, vì vậy bạn càng cung cấp nhiều ngữ cảnh thì nó càng trở nên hữu ích hơn.

## Nhờ pi-web làm việc

Sau khi chạy `pi install npm:@ygncode/pi-web@beta`, các phiên có thể tự nói chuyện với chính pi-web.
Hãy thử:

- “Thêm một lịch chạy lúc 2 giờ sáng giờ Singapore để tóm tắt hộp thư đến của tôi”
- “Liệt kê các lịch pi-web của tôi”
- “Tạm dừng lịch hộp thư đến”
- “Ghi điều này vào ghi chú”
- “Chuyển pi-web sang chế độ tối / tắt tự động đặt tiêu đề”
- “Đổi tên phiên này thành ‘inbox triage’”
- “Bắt đầu một phiên trong ~/blog và nhờ nó soạn bài đăng tuần này”
- “Thêm ~/work/api làm một dự án”

Skill **/skill:pi-web** đi kèm thực hiện những việc này thông qua API riêng của pi-web, nên kết quả cũng giống như làm trong trình duyệt. Một lịch nó tạo ra là lịch pi-web thật (cùng loại bạn chỉnh sửa tại `/schedules`). Mỗi lần kích hoạt sẽ bắt đầu một phiên **mới**, vì vậy hướng dẫn phải tự đứng riêng được — “tóm tắt thư chưa đọc trong ~/inbox” thì hiệu quả; “tiếp tục việc chúng ta đang làm” thì không.

Lịch chỉ chạy khi pi-web đang chạy.

---

> 💡 **Mẹo:** Hãy bắt đầu đơn giản. Chỉ vài dòng về bạn là ai và bạn muốn trợ lý hành xử như thế nào. Rồi cải tiến dần khi bạn học được điều gì hiệu quả.
