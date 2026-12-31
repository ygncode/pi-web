# Phím tắt

`⌘/` hoặc `Ctrl+/` hiển thị những phím tắt quan trọng nhất ngay trong pi-web. Trong một phiên trên màn hình rộng, bạn cũng thấy chúng trong menu của phiên (**⋯**), ở mục **Phím tắt**. Trang này liệt kê tất cả phím tắt, với các phím mặc định ban đầu.

## Đổi phím tắt

1. Mở **Cài đặt → Phím tắt**.
2. Chọn một phím tắt rồi nhấn tổ hợp phím mới trên bàn phím. `Escape` để hủy.

Phím mới có hiệu lực ngay, trong mọi trình duyệt dùng pi-web này. Nút bên cạnh phím tắt đã đổi sẽ khôi phục các phím ban đầu của nó. **Đặt lại tất cả phím tắt** làm việc đó cho toàn bộ phím tắt.

- Hầu hết phím tắt cần có `Ctrl` hoặc `⌘`, vì chúng cũng hoạt động khi bạn đang gõ. Các phím tắt để cuộn, hiện và ẩn, cùng với cửa sổ Diff, chỉ dùng một phím đơn.
- Nếu tổ hợp phím đã được dùng, pi-web sẽ cho biết thao tác nào đang dùng nó. Để hoán đổi hai phím tắt, trước tiên hãy gán phím khác cho một trong hai.
- Bạn không thể dùng `Alt`, phím mũi tên, phím chức năng, hay các phím như phím sao chép, dán, hoàn tác, lưu, tìm kiếm, tải lại và thu phóng.
- Không thể đổi `g g`, `Enter`, `Escape` và các phím dành cho [tin nhắn trong hàng đợi](#queued-messages).
- Một số trình duyệt giữ riêng các phím như `Ctrl+T`. Nếu một phím tắt không có tác dụng, hãy chọn phím khác.

## Cuộn trang (kiểu vim)

Các phím này hoạt động khi con trỏ **không** nằm trong phần tử input, textarea hoặc contenteditable.

| Phím tắt | Thao tác |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa con trỏ vào ô soạn tin nhắn |
| `Escape` | Rời khỏi ô nhập đang dùng để có thể di chuyển bằng j/k |

## Thanh bên và điều hướng

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Hiện hoặc ẩn thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Toàn trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiện cửa sổ phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang chủ đề tiếp theo (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → các chủ đề của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Hiện hoặc ẩn thanh bên phải (tệp, giấy nháp, chú thích, tạo phẩm) |
| `` Ctrl+` `` | Toàn trang | Hiện hoặc ẩn [terminal](browser-terminal.md). Trên macOS cũng là `Ctrl` |

> Một số trình duyệt giữ riêng `⌘T` và `⌘K`.

## Ô soạn tin nhắn

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|---------|--------|
| `Enter` | Ô nhập tin nhắn | Gửi tin nhắn (đưa vào hàng đợi nếu pi vẫn đang làm việc). Trên điện thoại hoặc máy tính bảng, phím này xuống dòng mới |
| `Ctrl+Enter` / `⌘Enter` | Ô nhập tin nhắn | Dùng tin nhắn này để điều hướng câu trả lời hiện tại |
| `Shift+Enter` | Ô nhập tin nhắn | Chèn dòng mới |
| `Shift+Tab` | Ô nhập tin nhắn | Chuyển sang mức độ suy nghĩ tiếp theo (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Ô nhập tin nhắn | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, sau đó con trỏ trở lại ô nhập) |
| `Ctrl+L` | Ô nhập tin nhắn | Mở cửa sổ ngữ cảnh với **Rút gọn ngữ cảnh** được chọn sẵn. `Enter` để rút gọn, `Escape` để quay lại ô nhập |

> `Ctrl+L` trên macOS cũng là `Ctrl`; `⌘L` vẫn dành cho thanh địa chỉ của trình duyệt.

## Lệnh gạch chéo, @mention và lệnh shell

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill. `/compact` rút gọn ngữ cảnh; phần chữ theo sau cho pi biết bản tóm tắt cần giữ lại những gì. `/reload` khởi động lại pi cho phiên này |
| `@` | Bất kỳ đâu trong tin nhắn | Mở gợi ý tự động hoàn thành tệp và thư mục |
| `!` / `!!` | Đầu tin nhắn | [Chạy một lệnh shell](chat.md#run-a-command-yourself). Với `!!`, pi không thấy kết quả đầu ra |
| `ArrowUp` / `ArrowDown` | Khi cửa sổ gợi ý đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Khi cửa sổ gợi ý đang mở | Chèn mục đang được chọn |
| `Escape` | Khi cửa sổ gợi ý đang mở | Đóng cửa sổ gợi ý |

## Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiển thị và ô nhập tin nhắn đang trống (hoặc con trỏ nằm ngoài mọi ô nhập).

| Phím tắt | Thao tác |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được chọn trong hàng đợi |
| `E` | Sửa tin nhắn đang được chọn trong hàng đợi |
| `Backspace` / `Delete` | Xóa tin nhắn đang được chọn |
| `Escape` | Rời hàng đợi và quay lại ô nhập |

## Hiện và ẩn các mục

Các phím này hoạt động khi con trỏ **không** nằm trong ô nhập hay trường văn bản. `t`, `o` và `p` chỉ hoạt động khi [chế độ xem hoạt động](follow-work.md) đang tắt.

| Phím tắt | Thao tác |
|----------|--------|
| `a` | Bật hoặc tắt chế độ xem hoạt động |
| `t` | Hiện hoặc ẩn phần suy nghĩ |
| `o` | Hiện hoặc ẩn các công cụ |
| `p` | Hiện hoặc ẩn kết quả của công cụ |

## Cửa sổ Diff

Các phím này hoạt động trong [Diff](review-changes.md) khi bạn không gõ chữ.

| Phím tắt | Thao tác |
|----------|--------|
| `n` / `p` | Thay đổi tiếp theo hoặc trước đó |
| `j` / `k` | Tệp tiếp theo hoặc trước đó |
| `s` | Đánh dấu tệp là đã xem hoặc chưa xem |

## Bảng chọn, menu và trang phủ

| Phím tắt | Ngữ cảnh | Thao tác |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng bảng chọn, menu hoặc trang phủ đang mở; xóa nội dung tìm kiếm trong đề cương |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển trong kết quả tìm phiên |
| `Enter` | Bảng danh sách phiên | Mở phiên đang được chọn (hoặc phiên đầu tiên) |
| `⌘1` đến `⌘9` / `Ctrl+1` đến `Ctrl+9` | Bảng danh sách phiên | Chuyển sang [máy](machines.md) có số đó. Giữ `⌘` hoặc `Ctrl` để xem các số |
| `⌘⇧K` / `Ctrl+Shift+K` | Bảng danh sách phiên | Thêm một máy, sau khi bạn đã thêm máy đầu tiên trong Cài đặt |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được đánh dấu |
| `ArrowUp` / `ArrowDown` | Cửa sổ fork | Di chuyển giữa các tin nhắn |
| `Enter` | Cửa sổ fork | Fork từ tin nhắn đang được chọn |
| `Tab` | Trang phủ toàn màn hình | Chuyển lần lượt giữa các thành phần trong trang phủ |
| `Escape` | Trang phủ toàn màn hình | Đóng trang phủ |
