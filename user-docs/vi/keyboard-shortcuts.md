# Phím tắt

`⌘/` hoặc `Ctrl+/` hiển thị các phím tắt quan trọng nhất ngay trong pi-web. Trang này liệt kê đầy đủ tất cả. Hiện chưa thể đổi phím tắt; tính năng đó [đã có trong kế hoạch](roadmap.md).

## Cuộn trang (kiểu vim)

Các phím này hoạt động khi con trỏ **không** nằm trong ô nhập liệu, textarea hay phần tử contenteditable.

| Phím tắt | Thao tác |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa con trỏ vào ô soạn tin nhắn |
| `Escape` | Rời ô đang nhập để dùng được j/k |

## Thanh bên và điều hướng

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Ẩn/hiện thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Toàn trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiện hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang giao diện màu tiếp theo (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → các giao diện của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Ẩn/hiện thanh bên phải (giấy nháp, chú thích, tạo phẩm) |

> Một số trình duyệt giữ `⌘T` và `⌘K` cho riêng chúng.

## Ô soạn tin nhắn

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `Enter` | Ô soạn tin | Gửi tin nhắn (nếu pi vẫn đang làm việc thì đưa vào hàng đợi). Trên điện thoại hoặc máy tính bảng, phím này xuống dòng |
| `Ctrl+Enter` / `⌘Enter` | Ô soạn tin | Dùng tin nhắn này để chỉnh hướng câu trả lời đang chạy |
| `Shift+Enter` | Ô soạn tin | Xuống dòng |
| `Shift+Tab` | Ô soạn tin | Chuyển sang mức độ suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Ô soạn tin | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, con trỏ quay lại ô soạn tin) |
| `Ctrl+L` | Ô soạn tin | Mở khung ngữ cảnh với **Rút gọn ngữ cảnh** được chọn sẵn. `Enter` để rút gọn, `Escape` để quay lại ô soạn tin |

> Trên macOS, `Ctrl+L` cũng dùng phím `Ctrl`; `⌘L` vẫn là phím chuyển đến thanh địa chỉ của trình duyệt.

## Cửa sổ gợi ý lệnh gạch chéo và @mention

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill. `/compact` rút gọn ngữ cảnh; phần chữ phía sau cho pi biết bản tóm tắt cần giữ lại gì |
| `@` | Bất kỳ đâu trong tin nhắn | Mở gợi ý tự động hoàn thành tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Khi cửa sổ đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Khi cửa sổ đang mở | Chèn mục đang được đánh dấu |
| `Escape` | Khi cửa sổ đang mở | Đóng cửa sổ |

## Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và ô soạn tin đang trống (hoặc con trỏ không nằm trong ô nhập liệu nào).

| Phím tắt | Thao tác |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được đánh dấu |
| `E` | Sửa tin nhắn đang được đánh dấu |
| `Backspace` / `Delete` | Xóa tin nhắn đang được đánh dấu |
| `Escape` | Rời hàng đợi và quay lại ô soạn tin |

## Ẩn/hiện nội dung

Các phím này hoạt động khi con trỏ **không** nằm trong ô nhập liệu hay ô văn bản. `t`, `o` và `p` chỉ hoạt động khi [chế độ xem hoạt động](follow-work.md) đang tắt.

| Phím tắt | Thao tác |
|----------|--------|
| `a` | Bật hoặc tắt chế độ xem hoạt động |
| `t` | Ẩn/hiện phần suy nghĩ |
| `o` | Ẩn/hiện công cụ |
| `p` | Ẩn/hiện kết quả của công cụ |

## Bảng lệnh, menu và khung trượt

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng bảng lệnh, menu hoặc khung trượt đang mở; xóa ô tìm kiếm trong đề cương |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các kết quả |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được đánh dấu |
| `ArrowUp` / `ArrowDown` | Hộp thoại Fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại Fork | Fork từ tin nhắn đang được đánh dấu |
| `Tab` | Khung toàn màn hình | Chuyển con trỏ qua lại giữa các thành phần trong khung |
| `Escape` | Khung toàn màn hình | Đóng khung |
