# Phím tắt

## Trang phiên (`/session?id=...`)

Mở pi-web (`/`) sẽ đưa bạn thẳng đến phiên gần đây nhất, nên đây là những phím tắt bạn dùng ở mọi nơi.

### Cuộn trang (kiểu Vim)

Các phím này hoạt động khi tiêu điểm **không** nằm trong ô nhập, textarea hoặc phần tử contenteditable.

| Phím tắt | Hành động |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa tiêu điểm vào textarea soạn tin nhắn |
| `Escape` | Bỏ tiêu điểm khỏi ô đang nhập để điều hướng bằng j/k hoạt động |

### Thanh bên & điều hướng

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Ẩn/hiện thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Toàn trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiện hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang giao diện màu tiếp theo (Tối → Sáng → Nord → Dracula → Christmas 2026 → New Year 2027 → Tùy chỉnh → các giao diện màu của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Ẩn/hiện thanh bên phải (bảng nháp, chú thích, artifact) |

> `⌘K` và `⌘T` cũng là phím tắt của trình duyệt (chuyển đến thanh địa chỉ / thẻ mới). Trình duyệt có thể chiếm các phím này trừ khi tiêu điểm đang nằm trong một ô nhập văn bản.

### Ô soạn tin nhắn

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Enter` | Textarea trò chuyện | Gửi tin nhắn (đưa vào hàng đợi nếu pi vẫn đang làm việc) |
| `Ctrl+Enter` / `⌘Enter` | Textarea trò chuyện | Dùng tin nhắn này để điều hướng phản hồi hiện tại |
| `Shift+Enter` | Textarea trò chuyện | Chèn dòng mới |
| `Shift+Tab` | Textarea trò chuyện | Chuyển sang mức suy luận tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea trò chuyện | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, tiêu điểm quay lại textarea) |

### Cửa sổ bật lên cho lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill |
| `@` | Bất kỳ đâu trong tin nhắn | Mở tính năng tự động hoàn thành tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Đang mở cửa sổ bật lên | Di chuyển trong danh sách |
| `Enter` / `Tab` | Đang mở cửa sổ bật lên | Chèn mục đang được tô sáng |
| `Escape` | Đang mở cửa sổ bật lên | Đóng cửa sổ bật lên |

### Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và textarea trò chuyện đang trống (hoặc tiêu điểm nằm ngoài mọi ô nhập).

| Phím tắt | Hành động |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được tô sáng trong hàng đợi |
| `E` | Sửa tin nhắn đang được tô sáng trong hàng đợi |
| `Backspace` / `Delete` | Xóa tin nhắn đang được tô sáng |
| `Escape` | Rời hàng đợi và quay lại textarea |

### Bật/tắt hiển thị mục

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `t` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Ẩn/hiện phần suy luận |
| `o` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Ẩn/hiện công cụ |
| `p` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Ẩn/hiện kết quả đầu ra của công cụ |

### Bảng lệnh, menu & bảng trượt

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng mọi bảng lệnh, menu hoặc bảng trượt đang mở; xóa ô tìm kiếm dàn ý |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các kết quả phiên |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được tô sáng |
| `ArrowUp` / `ArrowDown` | Hộp thoại fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại fork | Fork từ tin nhắn đang được tô sáng |
| `Tab` | Bảng trượt toàn màn hình | Chuyển tiêu điểm lần lượt trong bảng trượt |
| `Escape` | Bảng trượt toàn màn hình | Đóng bảng trượt |
