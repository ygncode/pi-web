# Tìm và quản lý các phiên pi của bạn

pi-web liệt kê mọi phiên mà pi đã lưu trên máy tính của bạn, kể cả các phiên từ terminal. Chúng được nhóm theo dự án, tức là thư mục nơi phiên được bắt đầu.

## Tìm một phiên

- **Dự án** ở thanh bên hiển thị từng dự án kèm các phiên mới nhất của nó.
- **Phiên** liệt kê các phiên của một dự án theo ngày, có ô tìm kiếm.
- **`⌘K` hoặc `Ctrl+K`** tìm kiếm từ bất cứ đâu trên trang.

Tìm kiếm dò theo tên, dự án, mô hình và ID phiên. Nó không tìm trong nội dung tin nhắn.

Con mèo đang chuyển động bên cạnh một phiên nghĩa là pi đang làm việc ở đó. Khi pi làm xong, một dấu sẽ hiện ở đó cho đến khi bạn mở phiên.

## Bắt đầu một phiên

- **Trong dự án bạn đang mở:** bấm **Mới** ở trên cùng, hoặc `⌘T` / `Ctrl+T`. Phiên mới dùng mô hình của phiên đang mở. Một số trình duyệt giữ `⌘T` để mở thẻ mới.
- **Trong dự án khác:** chọn **Mới** trong menu bên cạnh dự án ở thanh bên.
- **Trong thư mục mới:** mở **Quản lý dự án**, nhập đường dẫn vào mục **Đăng ký một thư mục** rồi chọn **Thêm**. Thư mục giờ đã có ở thanh bên, và bạn có thể bắt đầu một phiên ở đó.
- **Để pi làm:** một phiên có thể khởi động các phiên khác và giao việc cho chúng. [Một phiên quản lý các phiên khác](manage-sessions.md)

## Chọn những dự án bạn muốn thấy

Mở **Quản lý dự án** (`⌘P` / `Ctrl+P`), bật bộ lọc và đánh dấu những dự án bạn muốn. Các dự án bị ẩn không bị xóa.

## Tên phiên

Các phiên tự đặt tên. Mặc định, pi-web lấy những từ quan trọng trong tin nhắn của bạn, không cần AI và không tốn phí. Trong **Cài đặt → Tiêu đề phiên**, bạn có thể chọn một mô hình để có tên hay hơn, chỉ đặt tên cho mỗi phiên một lần, hoặc tắt tính năng này.

Tên do bạn tự đặt không bao giờ bị thay thế: dùng **Đổi tên** trong menu bên cạnh phiên.

## Di chuyển trong một phiên dài

Thẻ **Đề cương** hiển thị toàn bộ cuộc trò chuyện, gồm cả các bước của agent và mọi nhánh. Bấm vào một dòng để đến đó.

![Đề cương của một phiên: tin nhắn và lệnh gọi công cụ dạng cây, phía trên có các bộ lọc](../assets/media/outline-dark.webp)

Các bộ lọc cho phép chỉ hiện tin nhắn của bạn, hoặc chỉ những gì bạn đã gắn nhãn. Để gắn nhãn cho một tin nhắn, dùng nút thẻ hiện ra khi bạn trỏ vào tin nhắn đó.

Nút liên kết bên cạnh sao chép một liên kết đến đúng tin nhắn đó.

## Thử một hướng khác

- **Fork** tạo một phiên mới kết thúc ở tin nhắn bạn chọn. Dùng nó để thử một ý tưởng thứ hai từ cùng điểm xuất phát.
- **Sao chép** tạo bản sao của phiên đúng như bạn đang thấy. Các nhánh khác trong đề cương không được sao chép.

Cả hai đều nằm trong menu phiên (**⋯**), và giữ nguyên bản gốc.

## Lưu trữ hoặc xóa

Menu bên cạnh một phiên hoặc dự án có cả hai:

- **Lưu trữ** cất nó sang một bên cho gọn. Nó được giữ trong mục **Lưu trữ** ở cuối thanh bên, và bạn có thể khôi phục lại.
- **Xóa** xóa hẳn các tệp.

## Tải xuống một phiên

Nút **JSONL** ở đầu phiên tải xuống tệp phiên đúng như pi đã ghi: mỗi dòng một đối tượng JSON. Các tệp trên máy tính của bạn nằm trong `~/.pi/agent/sessions`.

Một phiên có thể chứa nội dung tệp, kết quả lệnh và cả những thông tin bí mật đã xuất hiện trong đó. Hãy xem lại trước khi chia sẻ.

## Xem số token và chi phí

**Mức dùng mô hình** trong menu phiên hiển thị số token và chi phí của phiên theo từng mô hình. Các con số lấy từ những gì pi đã ghi lại.
