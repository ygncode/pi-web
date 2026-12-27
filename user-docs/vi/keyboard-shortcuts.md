# Phím tắt

## Trang phiên (`/session?id=...`)

Mở pi-web (`/`) sẽ đưa bạn thẳng đến phiên gần đây nhất, nên đây là các phím tắt bạn dùng ở mọi nơi.

### Cuộn trang (kiểu Vim)

Các phím này hoạt động khi tiêu điểm **không** nằm trong ô nhập, textarea hoặc phần tử contenteditable.

| Phím tắt | Hành động |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa tiêu điểm vào textarea của khung soạn tin nhắn |
| `Escape` | Bỏ tiêu điểm khỏi ô nhập đang hoạt động để điều hướng bằng j/k |

### Thanh bên và điều hướng

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Cấp trang | Ẩn/hiện thanh bên |
| `⌘K` / `Ctrl+K` | Cấp trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Cấp trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Cấp trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Cấp trang | Hiện hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Cấp trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Cấp trang | Chuyển sang giao diện tiếp theo (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → các giao diện của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Cấp trang | Ẩn/hiện thanh bên phải (bảng nháp, chú thích, artifact) |

> `⌘K` và `⌘T` cũng là phím tắt của trình duyệt (đưa tiêu điểm vào thanh địa chỉ / mở tab mới). Trình duyệt có thể chặn chúng, trừ khi tiêu điểm đang nằm trong một ô nhập văn bản.

### Khung soạn tin nhắn

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Enter` | Textarea trò chuyện | Gửi tin nhắn (đưa vào hàng đợi nếu pi vẫn đang làm việc) |
| `Ctrl+Enter` / `⌘Enter` | Textarea trò chuyện | Dùng tin nhắn này để điều hướng phản hồi hiện tại |
| `Shift+Enter` | Textarea trò chuyện | Chèn dòng mới |
| `Shift+Tab` | Textarea trò chuyện | Chuyển sang mức suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea trò chuyện | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, tiêu điểm trở về textarea) |
| `Ctrl+L` | Textarea trò chuyện | Mở cửa sổ ngữ cảnh với mục **Nén ngữ cảnh** được chọn sẵn. `Enter` để nén, `Escape` để quay lại textarea |

> Trên macOS, `Ctrl+L` cũng dùng phím `Ctrl`; `⌘L` vẫn là phím tắt thanh địa chỉ của trình duyệt. Trước khi có tính năng nén, `Ctrl+L` là phím tắt thứ hai để mở cửa sổ chọn mô hình.

### Cửa sổ lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill. `/compact` nén ngữ cảnh; văn bản đứng sau lệnh cho pi biết bản tóm tắt cần giữ lại những gì |
| `@` | Bất kỳ vị trí nào trong tin nhắn | Mở tính năng tự động hoàn thành tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Cửa sổ đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Cửa sổ đang mở | Chèn mục đang được tô sáng |
| `Escape` | Cửa sổ đang mở | Đóng cửa sổ |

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

`t`, `o` và `p` chỉ hoạt động khi chế độ xem hoạt động đang tắt.

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `a` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Bật hoặc tắt chế độ xem hoạt động |
| `t` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Ẩn/hiện phần suy nghĩ |
| `o` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Ẩn/hiện công cụ |
| `p` | Khi tiêu điểm **không** nằm trong ô nhập/textarea | Ẩn/hiện kết quả đầu ra của công cụ |

### Bảng lệnh, menu và bảng trượt

| Phím tắt | Ngữ cảnh | Hành động |
|----------|---------|--------|
| `Escape` | Cấp trang | Đóng mọi bảng lệnh, menu hoặc bảng trượt đang mở; xóa nội dung tìm kiếm trong dàn ý |
| `⌘K` / `Ctrl+K` | Cấp trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các kết quả phiên |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được tô sáng |
| `ArrowUp` / `ArrowDown` | Hộp thoại fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại fork | Fork từ tin nhắn đang được tô sáng |
| `Tab` | Bảng trượt toàn màn hình | Chuyển tiêu điểm lần lượt trong bảng |
| `Escape` | Bảng trượt toàn màn hình | Đóng bảng |
