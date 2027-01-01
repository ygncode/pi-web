# Phím tắt

`⌘/` hoặc `Ctrl+/` hiển thị các phím tắt quan trọng nhất ngay trong pi-web. Khi đang ở trong một phiên trên màn hình rộng, bạn cũng tìm thấy chúng trong menu của phiên (**⋯**), ở mục **Phím tắt**. Trang này liệt kê đầy đủ các phím tắt, với tổ hợp phím mặc định.

## Đổi phím tắt

1. Mở **Cài đặt → Phím tắt**.
2. Chọn một phím tắt rồi nhấn tổ hợp phím mới trên bàn phím. Nhấn `Escape` để hủy.

Phím mới có tác dụng ngay, trên mọi trình duyệt đang dùng pi-web này. Nút bên cạnh phím tắt đã đổi sẽ khôi phục phím ban đầu của nó. **Đặt lại tất cả phím tắt** làm việc đó cho toàn bộ phím tắt.

- Hầu hết phím tắt cần có `Ctrl` hoặc `⌘`, vì chúng hoạt động cả khi bạn đang gõ chữ. Cuộn trang, hiện và ẩn nội dung, sửa giấy nháp và cửa sổ Diff chỉ dùng một phím.
- Nếu tổ hợp phím đã được dùng, pi-web sẽ cho biết thao tác nào đang giữ nó. Muốn hoán đổi hai phím tắt, trước tiên hãy gán phím khác cho một trong hai.
- Bạn không thể dùng `Alt`, phím mũi tên, phím chức năng, hay các tổ hợp như sao chép, dán, hoàn tác, lưu, tìm kiếm, tải lại và thu phóng.
- Không thể đổi `g g`, `Enter`, `Escape` và các phím dành cho [tin nhắn trong hàng đợi](#queued-messages).
- Một số trình duyệt giữ riêng các tổ hợp như `Ctrl+T`. Nếu nhấn phím tắt mà không có gì xảy ra, hãy chọn phím khác.

## Cuộn trang (kiểu Vim)

Các phím này hoạt động khi con trỏ **không** ở trong ô nhập, textarea hay phần tử contenteditable.

| Phím tắt | Thao tác |
|----------|--------|
| `j` | Cuộn xuống 300px |
| `k` | Cuộn lên 300px |
| `g g` | Cuộn lên đầu trang |
| `G` (Shift+G) | Cuộn xuống cuối trang |
| `I` (Shift+I) | Đưa con trỏ vào ô soạn tin nhắn |
| `Escape` | Rời khỏi ô đang nhập để dùng được j/k |

## Thanh bên và điều hướng

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toàn trang | Hiện hoặc ẩn thanh bên |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `⌘T` / `Ctrl+T` | Toàn trang | Phiên mới |
| `⌘P` / `Ctrl+P` | Toàn trang | Mở hoặc đóng hộp thoại quản lý dự án |
| `⌘/` / `Ctrl+/` | Toàn trang | Hiện hộp thoại phím tắt |
| `⌘,` / `Ctrl+,` | Toàn trang | Mở cài đặt |
| `⌘⇧L` / `Ctrl+Shift+L` | Toàn trang | Chuyển sang chủ đề kế tiếp (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → các chủ đề của riêng bạn) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toàn trang | Hiện hoặc ẩn thanh bên phải (tệp, giấy nháp, chú thích, tạo phẩm) |
| `` Ctrl+` `` | Toàn trang | Hiện hoặc ẩn [terminal](browser-terminal.md). Trên macOS cũng dùng `Ctrl` |

> Một số trình duyệt giữ riêng `⌘T` và `⌘K`.

## Ô soạn tin nhắn

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `Enter` | Ô soạn tin | Gửi tin nhắn (nếu pi vẫn đang làm việc thì đưa vào hàng đợi). Trên điện thoại hoặc máy tính bảng, phím này xuống dòng |
| `Ctrl+Enter` / `⌘Enter` | Ô soạn tin | Dùng tin nhắn này để điều hướng câu trả lời đang chạy |
| `Shift+Enter` | Ô soạn tin | Xuống dòng |
| `Shift+Tab` | Ô soạn tin | Chuyển sang mức độ suy nghĩ kế tiếp (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Ô soạn tin | Mở cửa sổ chọn mô hình (gõ để lọc, Enter để chọn, con trỏ quay lại ô soạn tin) |
| `Ctrl+L` | Ô soạn tin | Mở khung ngữ cảnh với **Rút gọn ngữ cảnh** được chọn sẵn. `Enter` để rút gọn, `Escape` để quay lại ô soạn tin |

> Trên macOS, `Ctrl+L` cũng dùng `Ctrl`; `⌘L` vẫn là phím chuyển đến thanh địa chỉ của trình duyệt.

## Lệnh gạch chéo, @mention và lệnh shell

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `/` | Đầu tin nhắn | Mở bảng mẫu prompt / skill. `/compact` rút gọn ngữ cảnh; phần chữ phía sau cho pi biết bản tóm tắt cần giữ lại gì. `/reload` khởi động lại pi cho phiên này |
| `@` | Bất kỳ đâu trong tin nhắn | Mở gợi ý tên tệp và thư mục |
| `!` / `!!` | Đầu tin nhắn | [Chạy một lệnh shell](chat.md#run-a-command-yourself). Nếu dùng `!!`, pi không thấy kết quả của lệnh |
| `ArrowUp` / `ArrowDown` | Cửa sổ gợi ý đang mở | Di chuyển trong danh sách |
| `Enter` / `Tab` | Cửa sổ gợi ý đang mở | Chèn mục đang được tô sáng |
| `Escape` | Cửa sổ gợi ý đang mở | Đóng cửa sổ gợi ý |

## Tin nhắn trong hàng đợi

Các phím này hoạt động khi bảng hàng đợi đang hiện và ô soạn tin còn trống (hoặc con trỏ không ở trong ô nhập nào).

| Phím tắt | Thao tác |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Di chuyển giữa các tin nhắn trong hàng đợi |
| `Enter` | Gửi ngay tin nhắn đang được tô sáng |
| `E` | Sửa tin nhắn đang được tô sáng |
| `Backspace` / `Delete` | Xóa tin nhắn đang được tô sáng |
| `Escape` | Rời hàng đợi và quay lại ô soạn tin |

## Hiện và ẩn các mục

Các phím này hoạt động khi con trỏ **không** ở trong ô nhập hay ô văn bản. `t`, `o` và `p` chỉ hoạt động khi [chế độ xem hoạt động](follow-work.md) đang tắt.

| Phím tắt | Thao tác |
|----------|--------|
| `a` | Bật hoặc tắt chế độ xem hoạt động |
| `t` | Hiện hoặc ẩn phần suy nghĩ |
| `o` | Hiện hoặc ẩn các công cụ |
| `p` | Hiện hoặc ẩn kết quả của công cụ |

## Giấy nháp

Các phím này hoạt động khi con trỏ đang ở trong [giấy nháp](follow-work.md#write-things-down), ví dụ sau khi bạn bấm vào đó.

| Phím tắt | Thao tác |
|----------|--------|
| `i` | Ở bản xem trước: sửa văn bản, con trỏ nằm ở vị trí cũ |
| `Escape` | Khi đang sửa: hiện bản xem trước. Nếu giấy nháp trống thì chỉ rời khỏi ô văn bản |

## Cửa sổ Diff

Các phím này hoạt động trong [Diff](review-changes.md) khi bạn không đang gõ chữ.

| Phím tắt | Thao tác |
|----------|--------|
| `n` / `p` | Thay đổi kế tiếp hoặc trước đó |
| `j` / `k` | Tệp kế tiếp hoặc trước đó |
| `s` | Đánh dấu tệp là đã xem hoặc chưa xem |

## Bảng chọn, menu và bảng trượt

| Phím tắt | Phạm vi | Thao tác |
|----------|---------|--------|
| `Escape` | Toàn trang | Đóng bảng chọn, menu hoặc bảng trượt đang mở; xóa ô tìm trong đề cương |
| `⌘K` / `Ctrl+K` | Toàn trang | Mở bảng danh sách phiên |
| `ArrowUp` / `ArrowDown` | Bảng danh sách phiên | Di chuyển giữa các phiên tìm được |
| `Enter` | Bảng danh sách phiên | Mở phiên đang chọn (hoặc phiên đầu tiên) |
| `⌘1` đến `⌘9` / `Ctrl+1` đến `Ctrl+9` | Bảng danh sách phiên | Chuyển sang [máy](machines.md) mang số đó. Giữ `⌘` hoặc `Ctrl` để xem số |
| `⌘⇧K` / `Ctrl+Shift+K` | Bảng danh sách phiên | Thêm một máy, sau khi bạn đã thêm máy đầu tiên trong Cài đặt |
| `ArrowUp` / `ArrowDown` | Cửa sổ chọn mô hình | Di chuyển trong danh sách mô hình |
| `Enter` | Cửa sổ chọn mô hình | Chọn mô hình đang được tô sáng |
| `ArrowUp` / `ArrowDown` | Hộp thoại Fork | Di chuyển giữa các tin nhắn |
| `Enter` | Hộp thoại Fork | Fork từ tin nhắn đang được tô sáng |
| `Tab` | Bảng trượt toàn màn hình | Chuyển lần lượt giữa các phần tử trong bảng |
| `Escape` | Bảng trượt toàn màn hình | Đóng bảng |
