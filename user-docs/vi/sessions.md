# Tìm và quản lý các phiên pi của bạn

pi-web liệt kê mọi phiên mà pi đã lưu trên máy tính của bạn, kể cả các phiên từ terminal. Các phiên được nhóm theo dự án, tức là thư mục nơi phiên được bắt đầu.

## Tìm một phiên

- **Dự án** trong thanh bên hiển thị từng dự án cùng các phiên mới nhất của nó.
- **Phiên** liệt kê các phiên của một dự án theo ngày, kèm ô tìm kiếm.
- **`⌘K` hoặc `Ctrl+K`** tìm kiếm từ bất cứ đâu trên trang.

Nếu thanh bên hẹp, chỉ tab đang mở hiện tên. Các tab khác hiện biểu tượng.

Tính năng tìm kiếm xét tên, dự án, mô hình và ID phiên. Nó không tìm trong nội dung tin nhắn.

Con mèo chuyển động bên cạnh một phiên nghĩa là pi đang làm việc ở đó. Khi pi làm xong, một dấu hiệu sẽ còn ở đó cho đến khi bạn mở phiên.

## Bắt đầu một phiên

- **Trong dự án bạn đang mở:** chọn **Mới** ở trên cùng, hoặc nhấn `⌘T` / `Ctrl+T`. Phiên mới dùng mô hình của phiên đang mở. Một số trình duyệt giữ `⌘T` để mở tab mới.
- **Trong dự án khác:** chọn **Mới** trong menu bên cạnh dự án ở thanh bên.
- **Trong thư mục mới:** mở **Quản lý dự án**, nhập đường dẫn vào mục **Đăng ký một thư mục** rồi chọn **Thêm**. Thư mục giờ đã có trong thanh bên và bạn có thể bắt đầu một phiên ở đó.
- **Để pi làm việc đó:** một phiên có thể bắt đầu các phiên khác và giao việc cho chúng. [Một phiên quản lý các phiên khác](manage-sessions.md)

## Chọn các dự án bạn muốn thấy

Mở **Quản lý dự án** (`⌘P` / `Ctrl+P`), bật bộ lọc và đánh dấu các dự án bạn muốn. Các dự án bị ẩn không bị xóa.

## Tên

Các phiên tự đặt tên. Theo mặc định, pi-web lấy những từ quan trọng trong tin nhắn của bạn, cách này không cần AI và không tốn phí. Trong **Cài đặt → Tiêu đề phiên**, bạn có thể chọn một mô hình để có tên hay hơn, chỉ đặt tên mỗi phiên một lần, hoặc tắt tính năng này.

Khi dùng mô hình, pi-web gọi mô hình một lần cho **mỗi tin nhắn** bạn gửi, và mỗi lần như vậy tốn một ít token. Hãy chọn **Một lần mỗi phiên** để chỉ gọi một lần, cùng với một mô hình nhỏ và nhanh. Nếu mô hình gặp lỗi hoặc mất hơn 25 giây, phiên sẽ nhận tên đơn giản.

Tên do bạn tự đặt không bao giờ bị thay thế: dùng **Đổi tên** trong menu bên cạnh phiên.

## Di chuyển trong một phiên dài

Một phiên dài mở ra với các tin nhắn mới nhất. Các tin nhắn cũ hơn và đề cương xuất hiện sau đó một lát. Trong lúc chờ, các số tổng phía trên cuộc trò chuyện hiện **…** và tab **Đề cương** hiện **Đang tải…**.

Tab **Đề cương** trong thanh bên hiển thị toàn bộ cuộc trò chuyện, gồm cả các bước của agent và mọi nhánh. Nhấp vào một dòng để đến đó.

![Đề cương của một phiên: tin nhắn và lệnh gọi công cụ ở dạng cây, với các bộ lọc phía trên](../assets/media/outline-dark.webp)

Các bộ lọc cho phép chỉ hiện tin nhắn của chính bạn, hoặc chỉ những gì bạn đã gắn nhãn. Để gắn nhãn một tin nhắn, dùng nút hình thẻ hiện ra khi bạn trỏ chuột vào tin nhắn đó.

Nút liên kết bên cạnh sao chép liên kết đến đúng tin nhắn đó. Nếu bạn mở liên kết đến một tin nhắn cũ, cuộc trò chuyện vẫn ở nguyên vị trí đó khi có câu trả lời mới. Để theo dõi tin nhắn mới trở lại, hãy cuộn đến tin nhắn mới nhất, nhấp vào mũi tên ở dưới cùng hoặc gửi một tin nhắn.

## Thử một hướng khác

- **Fork** tạo một phiên mới kết thúc tại tin nhắn bạn chọn. Dùng cách này để thử ý tưởng thứ hai từ cùng một điểm xuất phát.
- **Sao chép** tạo bản sao của phiên đúng như bạn đang thấy. Các nhánh khác trong đề cương không được sao chép.

Cả hai đều nằm trong menu phiên (**⋯**) và giữ nguyên phiên gốc.

## Lưu trữ hoặc xóa

Menu bên cạnh một phiên hoặc dự án có cả hai:

- **Lưu trữ** cất phiên hoặc dự án đi cho gọn. Nó được giữ trong mục **Lưu trữ** ở cuối thanh bên và bạn có thể khôi phục.
- **Xóa** xóa vĩnh viễn các tệp.

## Tải xuống một phiên

Nút **JSONL** ở đầu phiên tải xuống tệp phiên đúng như pi đã ghi: mỗi dòng là một đối tượng JSON. Các tệp trên máy tính của bạn nằm trong `~/.pi/agent/sessions`.

Một phiên có thể chứa nội dung tệp, kết quả của lệnh và các thông tin bí mật xuất hiện trong đó, kể cả kết quả của [các lệnh `!!`](chat.md#run-a-command-yourself). Hãy xem kỹ trước khi chia sẻ.

## Xem token và chi phí

**Mức dùng mô hình** trong menu phiên hiển thị số token và chi phí của phiên theo từng mô hình. Các con số lấy từ dữ liệu pi đã ghi lại.
