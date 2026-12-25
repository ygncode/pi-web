# Phím tắt

## Trang phiên (`/session?id=...`)

Mở pi-web (`/`) sẽ đưa bạn thẳng đến phiên gần đây nhất, vì vậy đây là các phím tắt bạn dùng ở mọi nơi.

### Cuộn trang (kiểu vim)

Các phím này hoạt động khi tiêu điểm **không** nằm trong ô nhập liệu, textarea hoặc phần tử contenteditable.

| Phím tắt | Tác vụ |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa tiêu điểm vào textarea soạn tin nhắn |
| `Escape` | Bỏ tiêu điểm khỏi ô nhập liệu hiện tại để điều hướng bằng j/k |

### Thanh bên và điều hướng

| Phím tắt | Ngữ cảnh | Tác vụ |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Cấp trang | Bật/tắt hiển thị thanh bên |
| `⌘K` / `Ctrl+K` | Cấp trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Cấp trang | Tạo phiên mới |
| `⌘P` / `Ctrl+P` | Cấp trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Cấp trang | Hiển thị cửa sổ phương thức phím tắt |
| `⌘,` / `Ctrl+,` | Cấp trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Cấp trang | Chuyển sang giao diện tiếp theo (Tối → Sáng → Nord → Dracula → Giáng sinh 2026 → Năm mới 2027 → Tùy chỉnh → các giao diện của bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Cấp trang | Bật/tắt thanh bên phải (bảng ghi chú, chú thích, hiện vật) |

> `⌘K` và `⌘T` cũng là phím tắt của trình duyệt (đưa tiêu điểm vào thanh địa chỉ / mở tab mới). Trình duyệt có thể chặn chúng trừ khi tiêu điểm đang nằm trong ô nhập văn bản.

### Soạn tin nhắn

| Phím tắt | Ngữ cảnh | Tác vụ |
|----------|---------|--------|
| `Enter` | Textarea trò chuyện | Gửi tin nhắn (xếp hàng nếu pi vẫn đang xử lý) |
| `Ctrl+Enter` / `⌘Enter` | Textarea trò chuyện | Điều hướng phản hồi hiện tại bằng tin nhắn này |
| `Shift+Enter` | Textarea trò chuyện | Chèn dòng mới |
| `Shift+Tab` | Textarea trò chuyện | Chuyển sang mức suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea trò chuyện | Mở cửa sổ chọn model (gõ để lọc, Enter để chọn, tiêu điểm quay lại textarea) |
| `Ctrl+L` | Textarea trò chuyện | Mở popover ngữ cảnh với **Thu gọn ngữ cảnh** được chọn. `Enter` để thu gọn, `Escape` để quay lại textarea |

> `Ctrl+L` vẫn là `Ctrl` trên macOS; `⌘L` vẫn là phím tắt thanh địa chỉ của trình duyệt. Trước khi có chức năng thu gọn, `Ctrl+L` là phím tắt thứ hai để mở cửa sổ chọn model.

### Cửa sổ lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Tác vụ |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu lời nhắc / kỹ năng. `/compact` thu gọn ngữ cảnh; phần văn bản sau đó cho pi biết cần giữ lại điều gì trong bản tóm tắt |
| `@` | Bất kỳ vị trí nào trong tin nhắn | Mở tính năng tự động hoàn tất tên tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Cửa sổ đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Cửa sổ đang mở | Chèn mục được tô sáng |
| `Escape` | Cửa sổ đang mở | Đóng cửa sổ |

### Tin nhắn đang xếp hàng

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và textarea trò chuyện trống (hoặc tiêu điểm nằm ngoài mọi ô nhập liệu).

| Phím tắt | Tác vụ |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn đang xếp hàng |
| `Enter` | Gửi ngay tin nhắn đang xếp hàng được tô sáng |
| `E` | Chỉnh sửa tin nhắn đang xếp hàng được tô sáng |
| `Backspace` / `Delete` | Xóa tin nhắn đang được tô sáng |
| `Escape` | Rời hàng đợi và quay lại textarea |

### Bật/tắt hiển thị mục

| Phím tắt | Ngữ cảnh | Tác vụ |
|----------|---------|--------|
| `t` | Khi tiêu điểm **không** nằm trong ô nhập liệu/textarea | Bật/tắt hiển thị phần suy nghĩ |
| `o` | Khi tiêu điểm **không** nằm trong ô nhập liệu/textarea | Bật/tắt hiển thị công cụ |
| `p` | Khi tiêu điểm **không** nằm trong ô nhập liệu/textarea | Bật/tắt đầu ra của công cụ |

### Bảng chọn, menu và trang phủ

| Phím tắt | Ngữ cảnh | Tác vụ |
|----------|---------|--------|
| `Escape` | Cấp trang | Đóng bảng chọn, menu hoặc trang phủ đang mở; xóa tìm kiếm trong mục lục |
| `⌘K` / `Ctrl+K` | Cấp trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Duyệt kết quả phiên |
| `Enter` | Bảng danh sách phiên | Mở phiên được chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn model | Duyệt danh sách model |
| `Enter` | Cửa sổ chọn model | Chọn model được tô sáng |
| `ArrowUp` / `ArrowDown` | Hộp thoại rẽ nhánh | Duyệt tin nhắn |
| `Enter` | Hộp thoại rẽ nhánh | Tạo nhánh từ tin nhắn được tô sáng |
| `Tab` | Trang phủ toàn màn hình | Chuyển tiêu điểm giữa các phần tử trong trang phủ |
| `Escape` | Trang phủ toàn màn hình | Đóng trang phủ |
