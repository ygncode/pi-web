# Phím tắt

`⌘/` hoặc `Ctrl+/` hiển thị các phím tắt quan trọng nhất ngay trong pi-web. Trang này liệt kê tất cả các phím tắt. Hiện chưa thể thay đổi chúng; tính năng này [đã lên kế hoạch](roadmap.md).

## Cuộn trang (kiểu Vim)

Các phím này hoạt động khi con trỏ **không** nằm trong ô nhập liệu, vùng văn bản hay phần tử có thể chỉnh sửa.

| Phím tắt | Thao tác |
|----------|----------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đặt con trỏ vào ô nhập tin nhắn |
| `Escape` | Bỏ chọn ô nhập đang mở để dùng phím j/k điều hướng |

## Thanh bên & điều hướng

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|----------|----------|
| `⌘B` / `Ctrl+B` | Toàn trang | Ẩn hoặc hiện thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Toàn trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiển thị hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang chủ đề tiếp theo (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → chủ đề của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Ẩn hoặc hiện thanh bên phải (giấy nháp, chú thích, tạo phẩm) |

> Một số trình duyệt giữ lại `⌘T` và `⌘K` cho riêng chúng.

## Ô soạn tin nhắn

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|----------|----------|
| `Enter` | Ô nhập tin nhắn | Gửi tin nhắn (đưa vào hàng đợi nếu pi vẫn đang làm việc). Trên điện thoại hoặc máy tính bảng, phím này xuống dòng |
| `Ctrl+Enter` / `⌘Enter` | Ô nhập tin nhắn | Điều hướng phản hồi hiện tại bằng tin nhắn này |
| `Shift+Enter` | Ô nhập tin nhắn | Xuống dòng |
| `Shift+Tab` | Ô nhập tin nhắn | Chuyển sang mức độ suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Ô nhập tin nhắn | Mở cửa sổ chọn mô hình (gõ để lọc, nhấn Enter để chọn, con trỏ quay lại ô nhập) |
| `Ctrl+L` | Ô nhập tin nhắn | Mở bảng ngữ cảnh với mục **Rút gọn ngữ cảnh** đang được chọn. `Enter` để rút gọn, `Escape` để quay lại ô nhập |

> `Ctrl+L` cũng dùng phím `Ctrl` trên macOS; `⌘L` vẫn là phím chọn thanh địa chỉ của trình duyệt.

## Cửa sổ lệnh gạch chéo và @mention

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|----------|----------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / kỹ năng. `/compact` rút gọn ngữ cảnh; nội dung sau lệnh này cho pi biết cần giữ lại gì trong bản tóm tắt. `/reload` khởi động lại pi cho phiên này |
| `@` | Bất kỳ đâu trong tin nhắn | Mở gợi ý tự động hoàn thành tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Khi cửa sổ đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Khi cửa sổ đang mở | Chèn mục đang được chọn |
| `Escape` | Khi cửa sổ đang mở | Đóng cửa sổ |

## Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và ô nhập tin nhắn trống (hoặc con trỏ không nằm trong ô nhập liệu nào).

| Phím tắt | Thao tác |
|----------|----------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được chọn trong hàng đợi |
| `E` | Chỉnh sửa tin nhắn đang được chọn trong hàng đợi |
| `Backspace` / `Delete` | Xóa tin nhắn đang được chọn |
| `Escape` | Rời khỏi hàng đợi và quay lại ô nhập tin nhắn |

## Ẩn/hiện các mục

Các phím này hoạt động khi con trỏ **không** nằm trong ô nhập liệu hay trường văn bản. `t`, `o` và `p` chỉ hoạt động khi [chế độ xem hoạt động](follow-work.md) đang tắt.

| Phím tắt | Thao tác |
|----------|----------|
| `a` | Bật hoặc tắt chế độ xem hoạt động |
| `t` | Ẩn hoặc hiện quá trình suy nghĩ |
| `o` | Ẩn hoặc hiện công cụ |
| `p` | Ẩn hoặc hiện kết quả công cụ |

## Bảng lệnh, menu & trang trượt

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|----------|----------|
| `Escape` | Toàn trang | Đóng mọi bảng lệnh, menu hoặc trang trượt đang mở; xóa nội dung tìm kiếm trong đề cương |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các phiên tìm được |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được đánh dấu |
| `ArrowUp` / `ArrowDown` | Hộp thoại Fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại Fork | Fork từ tin nhắn đang được chọn |
| `Tab` | Trang trượt toàn màn hình | Chuyển tiêu điểm trong trang trượt |
| `Escape` | Trang trượt toàn màn hình | Đóng trang trượt |
