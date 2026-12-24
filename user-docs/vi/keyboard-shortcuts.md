# Phím tắt

## Trang phiên (`/session?id=...`)

Khi mở pi-web (`/`), bạn sẽ được đưa thẳng đến phiên gần đây nhất, vì vậy đây là những phím tắt bạn dùng ở mọi nơi.

### Cuộn trang (kiểu Vim)

Các phím này hoạt động khi tiêu điểm **không** nằm trong phần tử input, textarea hoặc contenteditable.

| Phím tắt | Hành động |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa tiêu điểm vào ô soạn tin nhắn chat |
| `Escape` | Bỏ tiêu điểm khỏi ô nhập đang hoạt động để điều hướng bằng j/k |

### Thanh bên & điều hướng

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Ẩn/hiện thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiển thị hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang chủ đề tiếp theo (Dark → Light → Nord → Dracula → Custom → các chủ đề của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Ẩn/hiện thanh bên phải (bảng nháp, chú thích, artifact) |

> `⌘K` và `⌘T` cũng là phím tắt của trình duyệt (đưa tiêu điểm vào thanh địa chỉ / mở tab mới). Trình duyệt có thể chặn các phím này, trừ khi tiêu điểm đang ở trong một ô nhập văn bản.

### Ô soạn tin nhắn chat

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Enter` | Ô nhập chat | Gửi tin nhắn (điều hướng phản hồi hiện tại nếu pi vẫn đang làm việc) |
| `Shift+Enter` | Ô nhập chat | Chèn dòng mới |
| `Shift+Tab` | Ô nhập chat | Chuyển sang mức suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Ô nhập chat | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, tiêu điểm trở về ô nhập) |

### Cửa sổ lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill |
| `@` | Bất kỳ đâu trong tin nhắn | Mở gợi ý tự động hoàn thành tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Khi cửa sổ đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Khi cửa sổ đang mở | Chèn mục đang được đánh dấu |
| `Escape` | Khi cửa sổ đang mở | Đóng cửa sổ |

### Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và ô nhập chat đang trống (hoặc tiêu điểm nằm ngoài mọi ô nhập).

| Phím tắt | Hành động |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được đánh dấu trong hàng đợi |
| `E` | Sửa tin nhắn đang được đánh dấu trong hàng đợi |
| `Backspace` / `Delete` | Xóa tin nhắn đang được đánh dấu |
| `Escape` | Rời hàng đợi và trở về ô nhập |

### Bật/tắt hiển thị mục

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `t` | Khi tiêu điểm **không** nằm trong input/textarea | Ẩn/hiện phần suy nghĩ |
| `o` | Khi tiêu điểm **không** nằm trong input/textarea | Ẩn/hiện công cụ |
| `p` | Khi tiêu điểm **không** nằm trong input/textarea | Ẩn/hiện kết quả đầu ra của công cụ |

### Bảng lệnh, menu & sheet

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng mọi bảng lệnh, menu hoặc sheet đang mở; xóa nội dung tìm kiếm trong dàn ý |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các kết quả phiên |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được đánh dấu |
| `ArrowUp` / `ArrowDown` | Hộp thoại fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại fork | Fork từ tin nhắn đang được đánh dấu |
| `Tab` | Sheet toàn màn hình | Chuyển tiêu điểm lần lượt trong sheet |
| `Escape` | Sheet toàn màn hình | Đóng sheet |
