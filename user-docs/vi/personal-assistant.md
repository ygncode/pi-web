# pi-web làm trợ lý cá nhân của bạn

pi-web không chỉ dành cho việc lập trình — bạn có thể biến nó thành một **trợ lý AI cá nhân** nằm ngay trên máy tính của mình, giống như sở hữu một OpenClaw hay Hermes riêng.

## Cách hoạt động

Bạn tạo một thư mục riêng trên máy — đó là nơi trợ lý của bạn sinh sống. Bên trong, bạn đặt một tệp `APPEND_SYSTEM.md` để xác định trợ lý của bạn là ai, biết những gì và cư xử ra sao. pi-web cung cấp cho bạn một giao diện trò chuyện đẹp mắt để nói chuyện với trợ lý từ bất kỳ thiết bị nào.

## Hướng dẫn từng bước

### 1. Tạo thư mục cho trợ lý

Chọn một thư mục trên máy tính của bạn. Ví dụ:

```
~/my-assistant/
```

### 2. Định nghĩa trợ lý của bạn

Tạo tệp `APPEND_SYSTEM.md` bên trong thư mục đó. Đây là nơi bạn cho pi biết trợ lý của bạn là ai:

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

pi tự động nối nội dung này vào system prompt của mọi cuộc trò chuyện, nên trợ lý của bạn luôn biết bạn là ai và cần giúp bạn thế nào.

### 3. Bắt đầu một phiên trong thư mục đó

Trong pi-web, tạo một phiên mới trỏ đến `~/my-assistant/` (hoặc tên bạn đã đặt). Vậy là xong — bạn đang trò chuyện với trợ lý cá nhân của mình.

### 4. Dùng ở bất cứ đâu

Cài pi-web dưới dạng PWA trên điện thoại, máy tính bảng hoặc laptop. Trợ lý của bạn luôn ở đó — hỏi bất cứ điều gì, bất cứ lúc nào.

## Gợi ý cho trợ lý của bạn

| Vai trò | Nội dung đưa vào APPEND_SYSTEM.md |
|---|---|
| 🧠 **Huấn luyện viên cuộc sống** | Mục tiêu của bạn, thói quen đang rèn luyện, gợi ý viết nhật ký |
| 🏠 **Quản gia** | Định dạng danh sách đi chợ, sở thích của các thành viên trong gia đình, lên thực đơn |
| 💼 **Bạn đồng hành công việc** | Vai trò của bạn, dự án hiện tại, định dạng ghi chú họp, bối cảnh công ty |
| 📚 **Bạn học** | Bạn đang học gì, cách giải thích ưa thích, chế độ đố bạn |
| ✍️ **Trợ lý viết** | Phong cách viết, giọng điệu ưa thích, các định dạng bạn thường dùng |

## Thêm ngữ cảnh

Bạn có thể đặt vào thư mục trợ lý bất cứ thứ gì giúp pi hữu ích hơn:

- `notes/` — các tệp tham khảo mà trợ lý có thể đọc
- `context.md` — thông tin nền về cuộc sống hoặc công việc của bạn
- `projects.md` — các dự án hiện tại và tình trạng của chúng

pi có thể đọc các tệp trong thư mục, nên bạn cung cấp càng nhiều ngữ cảnh thì nó càng hữu ích.

## Nhờ pi-web làm việc

Sau khi chạy `pi install npm:@ygncode/pi-web@beta`, các phiên có thể trò chuyện với chính pi-web.
Hãy thử:

- “Thêm một lịch lúc 2 giờ sáng giờ Singapore để tóm tắt hộp thư đến của tôi”
- “Liệt kê các lịch pi-web của tôi”
- “Tạm dừng lịch hộp thư đến”
- “Ghi điều này vào ghi chú”
- “Chuyển pi-web sang chế độ tối / tắt tự động đặt tiêu đề”
- “Tạo cho tôi một giao diện pi-web trông giống Solarized rồi chuyển sang dùng nó”
- “Đổi tên phiên này thành ‘phân loại hộp thư’”
- “Bắt đầu một phiên trong ~/blog và nhờ nó soạn bài viết tuần này”
- “Thêm ~/work/api làm một dự án”

Skill **/skill:pi-web** đi kèm thực hiện những việc này thông qua API của chính pi-web, nên
kết quả giống hệt như khi bạn làm trong trình duyệt. Lịch mà nó tạo ra là một
lịch pi-web thực sự (chính là những lịch bạn chỉnh sửa tại `/schedules`). Mỗi lần kích hoạt sẽ bắt đầu một phiên **mới**,
vì vậy chỉ dẫn phải tự đầy đủ ý nghĩa — “tóm tắt thư chưa đọc trong
~/inbox” thì được; “tiếp tục việc chúng ta đang làm” thì không.

Lịch chỉ chạy khi pi-web đang chạy.

---

> 💡 **Mẹo:** Hãy bắt đầu đơn giản. Chỉ vài dòng về bạn là ai và bạn muốn trợ lý cư xử thế nào. Tinh chỉnh dần theo thời gian khi bạn biết điều gì hiệu quả.
