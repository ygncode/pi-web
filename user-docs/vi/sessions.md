# Tìm và quản lý các phiên pi của bạn

pi-web liệt kê mọi phiên mà pi đã lưu trên máy tính của bạn, kể cả những phiên tạo từ terminal. Các phiên được nhóm theo dự án, tức là thư mục nơi phiên được bắt đầu.

## Tìm một phiên

- **Dự án** ở thanh bên hiển thị từng dự án kèm các phiên mới nhất.
- **Phiên** liệt kê các phiên của một dự án theo ngày, có ô tìm kiếm.
- **`⌘K` hoặc `Ctrl+K`** để tìm kiếm từ bất kỳ đâu trên trang.

Tìm kiếm xét tên, dự án, mô hình và ID phiên, không tìm trong nội dung tin nhắn.

Con mèo chuyển động bên cạnh một phiên nghĩa là pi đang làm việc ở đó. Khi pi làm xong, một dấu hiệu sẽ nằm lại cho đến khi bạn mở phiên.

## Bắt đầu một phiên

- **Trong dự án bạn đang mở:** bấm **Mới** ở trên cùng, hoặc `⌘T` / `Ctrl+T`. Phiên mới dùng mô hình của phiên đang mở. Một số trình duyệt giữ `⌘T` để mở thẻ mới.
- **Trong dự án khác:** chọn **Mới** trong menu bên cạnh dự án ở thanh bên.
- **Trong thư mục mới:** mở **Quản lý dự án**, nhập đường dẫn ở mục **Đăng ký một thư mục** rồi chọn **Thêm**. Thư mục sẽ xuất hiện ở thanh bên và bạn có thể bắt đầu một phiên ở đó.
- **Để pi làm giúp:** một phiên có thể bắt đầu các phiên khác và giao việc cho chúng. [Một phiên quản lý các phiên khác](manage-sessions.md)

## Chọn dự án muốn hiển thị

Mở **Quản lý dự án** (`⌘P` / `Ctrl+P`), bật bộ lọc và đánh dấu những dự án bạn muốn xem. Các dự án bị ẩn không bị xóa.

## Tên phiên

Các phiên tự đặt tên. Mặc định, pi-web lấy những từ quan trọng trong tin nhắn của bạn, cách này không cần AI và không tốn gì. Trong **Cài đặt → Tiêu đề phiên**, bạn có thể chọn một mô hình để có tên hay hơn, chỉ đặt tên mỗi phiên một lần, hoặc tắt tính năng này.

Tên do bạn tự đặt sẽ không bao giờ bị thay: dùng **Đổi tên** trong menu bên cạnh phiên.

## Di chuyển trong một phiên dài

Thẻ **Đề cương** hiển thị toàn bộ cuộc trò chuyện, gồm cả các bước của agent và mọi nhánh. Bấm vào một dòng để đến đó.

![Đề cương của một phiên: tin nhắn và lệnh gọi công cụ dạng cây, phía trên có các bộ lọc](../assets/media/outline-dark.webp)

Các bộ lọc cho phép chỉ hiện tin nhắn của bạn, hoặc chỉ những gì bạn đã gắn nhãn. Để gắn nhãn cho một tin nhắn, hãy dùng nút thẻ nhãn hiện ra khi bạn trỏ vào tin nhắn đó.

Nút liên kết bên cạnh sẽ sao chép một liên kết trỏ đúng đến tin nhắn đó.

## Thử một hướng khác

- **Fork** tạo một phiên mới kết thúc ở tin nhắn bạn chọn. Dùng nó để thử ý tưởng thứ hai từ cùng một điểm xuất phát.
- **Sao chép** tạo bản sao của phiên đúng như bạn đang thấy. Các nhánh khác trong đề cương không được sao chép.

Cả hai đều nằm trong menu phiên (**⋯**) và giữ nguyên phiên gốc.

## Lưu trữ hoặc xóa

Menu bên cạnh một phiên hoặc dự án có cả hai:

- **Lưu trữ** cất nó đi cho gọn. Nó được giữ trong mục **Lưu trữ** ở cuối thanh bên và bạn có thể khôi phục lại.
- **Xóa** sẽ xóa hẳn các tệp.

## Tải một phiên xuống

Nút **JSONL** ở đầu phiên tải tệp phiên xuống đúng như pi đã ghi: mỗi dòng là một đối tượng JSON. Các tệp trên máy tính của bạn nằm trong `~/.pi/agent/sessions`.

Một phiên có thể chứa nội dung tệp, kết quả đầu ra của lệnh và cả những thông tin bí mật xuất hiện trong đó. Hãy xem qua trước khi chia sẻ.

## Xem số token và chi phí

**Mức dùng mô hình** trong menu phiên cho biết số token và chi phí của phiên theo từng mô hình. Các con số lấy từ những gì pi đã ghi lại.
