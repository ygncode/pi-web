# Phím tắt

## Trang phiên (`/session?id=...`)

Mở pi-web (`/`) sẽ đi thẳng tới phiên gần đây nhất của bạn, vì vậy đây là những phím tắt bạn dùng ở mọi nơi.

### Cuộn trang (kiểu Vim)

Những phím này hoạt động khi tiêu điểm **không** nằm trong input, textarea hoặc phần tử contenteditable.

| Phím tắt | Hành động |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa tiêu điểm vào textarea soạn chat |
| `Escape` | Bỏ tiêu điểm khỏi input đang hoạt động để điều hướng j/k hoạt động |

### Thanh bên & điều hướng

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Cấp trang | Bật/tắt hiển thị thanh bên |
| `⌘K` / `Ctrl+K` | Cấp trang | Mở bảng chọn danh sách phiên |
| `⌘T` / `Ctrl+T` | Cấp trang | Phiên mới |
| `⌘/` / `Ctrl+/` | Cấp trang | Hiển thị hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Cấp trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Cấp trang | Chuyển sang giao diện tiếp theo (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Cấp trang | Bật/tắt thanh bên phải (sổ ghi chú, chú thích, sản phẩm) |

> `⌘K` và `⌘T` cũng là phím tắt của trình duyệt (tập trung thanh địa chỉ / mở tab mới). Trình duyệt có thể chặn chúng trừ khi tiêu điểm nằm trong một ô nhập văn bản.

### Ô soạn chat

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Enter` | Textarea chat | Gửi tin nhắn (điều hướng phản hồi hiện tại nếu pi vẫn đang xử lý) |
| `Shift+Enter` | Textarea chat | Chèn dòng mới |
| `Shift+Tab` | Textarea chat | Chuyển sang mức suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea chat | Mở popup chọn model (gõ để lọc, Enter để chọn, tiêu điểm quay lại textarea) |

### Popup lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng chọn mẫu prompt / skill |
| `@` | Bất kỳ đâu trong tin nhắn | Mở tự động hoàn thành file và thư mục |
| `ArrowUp` / `ArrowDown` | Popup đang mở | Điều hướng danh sách |
| `Enter` / `Tab` | Popup đang mở | Chèn mục được đánh dấu |
| `Escape` | Popup đang mở | Đóng popup |

### Tin nhắn trong hàng đợi

Những phím này hoạt động khi bảng hàng đợi đang hiển thị và textarea chat trống (hoặc tiêu điểm nằm ngoài mọi input).

| Phím tắt | Hành động |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn hàng đợi được đánh dấu |
| `E` | Chỉnh sửa tin nhắn hàng đợi được đánh dấu |
| `Backspace` / `Delete` | Xóa tin nhắn được đánh dấu |
| `Escape` | Rời hàng đợi và quay lại textarea |

### Bật/tắt hiển thị mục

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `t` | Khi tiêu điểm **không** nằm trong input/textarea | Bật/tắt hiển thị suy nghĩ |
| `o` | Khi tiêu điểm **không** nằm trong input/textarea | Bật/tắt hiển thị công cụ |
| `p` | Khi tiêu điểm **không** nằm trong input/textarea | Bật/tắt hiển thị đầu ra công cụ |

### Bảng chọn, menu & trang

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Escape` | Cấp trang | Đóng bất kỳ bảng chọn, menu hoặc trang nào đang mở; xóa tìm kiếm dàn ý |
| `⌘K` / `Ctrl+K` | Cấp trang | Mở bảng chọn danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng chọn danh sách phiên | Điều hướng kết quả phiên |
| `Enter` | Bảng chọn danh sách phiên | Mở phiên được chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Popup chọn model | Điều hướng danh sách model |
| `Enter` | Popup chọn model | Chọn model được đánh dấu |
| `ArrowUp` / `ArrowDown` | Hộp thoại fork | Điều hướng tin nhắn |
| `Enter` | Hộp thoại fork | Fork từ tin nhắn được đánh dấu |
| `Tab` | Trang toàn màn hình | Chuyển tiêu điểm trong trang |
| `Escape` | Trang toàn màn hình | Đóng trang |
