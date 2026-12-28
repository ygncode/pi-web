# Phím tắt

`⌘/` hoặc `Ctrl+/` hiện các phím tắt quan trọng nhất ngay trong pi-web. Trang này liệt kê tất cả. Hiện chưa thể đổi phím tắt; tính năng này [đã có trong kế hoạch](roadmap.md).

## Cuộn trang (kiểu Vim)

Các phím này dùng được khi con trỏ **không** nằm trong ô nhập liệu, textarea hay phần tử contenteditable.

| Phím tắt | Tác dụng |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa con trỏ vào ô soạn tin nhắn |
| `Escape` | Đưa con trỏ ra khỏi ô nhập đang chọn để dùng được j/k |

## Thanh bên và điều hướng

| Phím tắt | Phạm vi | Tác dụng |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Ẩn hoặc hiện thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Toàn trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiện hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở phần cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang chủ đề tiếp theo (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → các chủ đề của bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Ẩn hoặc hiện thanh bên phải (giấy nháp, chú thích, tạo phẩm) |

> Một số trình duyệt giữ `⌘T` và `⌘K` để dùng riêng.

## Ô soạn tin nhắn

| Phím tắt | Phạm vi | Tác dụng |
|----------|---------|--------|
| `Enter` | Ô soạn tin | Gửi tin nhắn (nếu pi vẫn đang làm việc thì đưa vào hàng đợi). Trên điện thoại hoặc máy tính bảng, phím này xuống dòng |
| `Ctrl+Enter` / `⌘Enter` | Ô soạn tin | Dùng tin nhắn này để điều hướng câu trả lời đang chạy |
| `Shift+Enter` | Ô soạn tin | Xuống dòng |
| `Shift+Tab` | Ô soạn tin | Chuyển sang mức độ suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Ô soạn tin | Mở cửa sổ chọn model (gõ để lọc, Enter để chọn, con trỏ quay lại ô soạn tin) |
| `Ctrl+L` | Ô soạn tin | Mở khung ngữ cảnh với **Rút gọn ngữ cảnh** được chọn sẵn. `Enter` để rút gọn, `Escape` để quay lại ô soạn tin |

> Trên macOS, `Ctrl+L` cũng dùng phím `Ctrl`; `⌘L` vẫn là phím của thanh địa chỉ trình duyệt.

## Cửa sổ gợi ý lệnh gạch chéo và @mention

| Phím tắt | Phạm vi | Tác dụng |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill. `/compact` rút gọn ngữ cảnh; phần chữ sau lệnh cho pi biết bản tóm tắt cần giữ lại gì |
| `@` | Bất kỳ đâu trong tin nhắn | Mở gợi ý tự động điền tệp và thư mục |
| `ArrowUp` / `ArrowDown` | Cửa sổ đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Cửa sổ đang mở | Chèn mục đang được tô sáng |
| `Escape` | Cửa sổ đang mở | Đóng cửa sổ |

## Tin nhắn trong hàng đợi

Các phím này dùng được khi bảng hàng đợi đang hiện và ô soạn tin đang trống (hoặc con trỏ không nằm trong ô nhập nào).

| Phím tắt | Tác dụng |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn đang chờ |
| `Enter` | Gửi ngay tin nhắn đang được tô sáng |
| `E` | Sửa tin nhắn đang được tô sáng |
| `Backspace` / `Delete` | Xóa tin nhắn đang được tô sáng |
| `Escape` | Rời hàng đợi và quay lại ô soạn tin |

## Ẩn hiện các mục

Các phím này dùng được khi con trỏ **không** nằm trong ô nhập liệu hay ô văn bản. `t`, `o` và `p` chỉ dùng được khi [chế độ xem hoạt động](follow-work.md) đang tắt.

| Phím tắt | Tác dụng |
|----------|--------|
| `a` | Bật hoặc tắt chế độ xem hoạt động |
| `t` | Ẩn hoặc hiện phần suy nghĩ |
| `o` | Ẩn hoặc hiện các công cụ |
| `p` | Ẩn hoặc hiện kết quả của công cụ |

## Bảng lệnh, menu và bảng trượt

| Phím tắt | Phạm vi | Tác dụng |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng bảng lệnh, menu hoặc bảng trượt đang mở; xóa ô tìm kiếm trong đề cương |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các phiên tìm được |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn model | Di chuyển trong danh sách model |
| `Enter` | Cửa sổ chọn model | Chọn model đang được tô sáng |
| `ArrowUp` / `ArrowDown` | Hộp thoại Fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại Fork | Fork từ tin nhắn đang được tô sáng |
| `Tab` | Bảng toàn màn hình | Chuyển con trỏ lần lượt giữa các mục trong bảng |
| `Escape` | Bảng toàn màn hình | Đóng bảng |
