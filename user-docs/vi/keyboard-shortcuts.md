# Phím tắt

## Trang phiên (`/session?id=...`)

Khi mở pi-web (`/`), bạn sẽ được đưa thẳng đến phiên gần đây nhất, vì vậy đây là các phím tắt bạn dùng ở mọi nơi.

### Cuộn trang (kiểu Vim)

Các phím này hoạt động khi tiêu điểm **không** nằm trong phần tử input, textarea hoặc contenteditable.

| Phím tắt | Hành động |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa tiêu điểm vào ô soạn tin nhắn |
| `Escape` | Bỏ tiêu điểm khỏi ô nhập đang hoạt động để có thể điều hướng bằng j/k |

### Thanh bên & điều hướng

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Bật/tắt hiển thị thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiển thị hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang giao diện tiếp theo (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Bật/tắt thanh bên phải (ghi chú nháp, chú thích, artifact) |

> `⌘K` và `⌘T` cũng là phím tắt của trình duyệt (đưa tiêu điểm vào thanh địa chỉ / mở thẻ mới). Trình duyệt có thể chặn các phím này trừ khi tiêu điểm nằm trong một ô nhập văn bản.

### Ô soạn tin nhắn

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Enter` | Ô nhập tin nhắn | Gửi tin nhắn (đưa vào hàng đợi nếu pi vẫn đang làm việc) |
| `Ctrl+Enter` / `⌘Enter` | Ô nhập tin nhắn | Điều hướng phản hồi hiện tại bằng tin nhắn này |
| `Shift+Enter` | Ô nhập tin nhắn | Chèn dòng mới |
| `Shift+Tab` | Ô nhập tin nhắn | Chuyển sang mức suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Ô nhập tin nhắn | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, tiêu điểm trở về ô nhập) |

### Cửa sổ bật lên cho lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / kỹ năng |
| `@` | Bất kỳ đâu trong tin nhắn | Mở tự động hoàn thành tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Cửa sổ bật lên đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Cửa sổ bật lên đang mở | Chèn mục đang được tô sáng |
| `Escape` | Cửa sổ bật lên đang mở | Đóng cửa sổ bật lên |

### Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và ô nhập tin nhắn trống (hoặc tiêu điểm nằm ngoài mọi ô nhập).

| Phím tắt | Hành động |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được tô sáng trong hàng đợi |
| `E` | Chỉnh sửa tin nhắn đang được tô sáng trong hàng đợi |
| `Backspace` / `Delete` | Xóa tin nhắn đang được tô sáng |
| `Escape` | Rời hàng đợi và trở về ô nhập |

### Bật/tắt hiển thị mục

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `t` | Khi tiêu điểm **không** nằm trong input/textarea | Bật/tắt hiển thị phần suy nghĩ |
| `o` | Khi tiêu điểm **không** nằm trong input/textarea | Bật/tắt hiển thị công cụ |
| `p` | Khi tiêu điểm **không** nằm trong input/textarea | Bật/tắt kết quả đầu ra của công cụ |

### Bảng lệnh, menu & trang phủ

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng mọi bảng lệnh, menu hoặc trang phủ đang mở; xóa nội dung tìm kiếm trong dàn ý |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển trong kết quả phiên |
| `Enter` | Bảng danh sách phiên | Mở phiên đã chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được tô sáng |
| `ArrowUp` / `ArrowDown` | Hộp thoại rẽ nhánh | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại rẽ nhánh | Rẽ nhánh từ tin nhắn đang được tô sáng |
| `Tab` | Trang phủ toàn màn hình | Chuyển tiêu điểm lần lượt trong trang phủ |
| `Escape` | Trang phủ toàn màn hình | Đóng trang phủ |
