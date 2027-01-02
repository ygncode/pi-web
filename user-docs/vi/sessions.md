# Tìm và quản lý các phiên pi của bạn

pi-web liệt kê mọi phiên mà pi đã lưu trên máy tính của bạn, kể cả các phiên từ terminal. Chúng được nhóm theo dự án, tức là thư mục nơi phiên được bắt đầu.

## Tìm một phiên

- **Dự án** ở thanh bên hiển thị từng dự án kèm các phiên mới nhất của nó.
- **Phiên** liệt kê các phiên của một dự án theo ngày, có ô tìm kiếm.
- **`⌘K` hoặc `Ctrl+K`** tìm trong mọi dự án không bị [ẩn](#choose-which-projects-you-see), từ bất kỳ đâu trên trang. Khi bạn chưa gõ gì, nó liệt kê dự án đang mở. Trước beta.65, nếu bạn không có máy nào khác thì nó chỉ tìm trong dự án đang mở.

Nếu thanh bên hẹp, chỉ thẻ đang mở mới hiện tên. Các thẻ khác hiện biểu tượng.

Tìm kiếm xét tên, dự án, mô hình và ID phiên. Nó không tìm trong nội dung tin nhắn.

Con mèo chuyển động bên cạnh một phiên nghĩa là pi đang làm việc ở đó. Khi pi làm xong, một dấu sẽ còn lại cho đến khi bạn mở phiên.

## Bắt đầu một phiên

- **Trong dự án bạn đang mở:** **Mới** ở trên cùng, hoặc `⌘T` / `Ctrl+T`. Phiên mới dùng mô hình của phiên đang mở. Một số trình duyệt giữ `⌘T` để mở thẻ mới.
- **Trong dự án khác:** chọn **Mới** trong menu bên cạnh dự án ở thanh bên.
- **Trong một thư mục mới:** mở **Quản lý dự án**, nhập đường dẫn vào mục **Đăng ký một thư mục** rồi chọn **Thêm**. Thư mục lúc này đã có ở thanh bên, và bạn có thể bắt đầu một phiên ở đó.
- **Để pi làm:** một phiên có thể bắt đầu các phiên khác và giao việc cho chúng. [Một phiên quản lý các phiên khác](manage-sessions.md)

## Chọn những dự án bạn thấy

Để ẩn một dự án, chọn **Ẩn** (từ beta.65 trở đi) trong menu bên cạnh nó. Không có gì bị xóa, và những gì đang chạy trong đó vẫn tiếp tục. Dự án bạn đang mở vẫn hiển thị cho đến khi bạn mở dự án khác. Để thấy lại nó, chọn **Hoàn tác**, hoặc chọn **1 dự án đã ẩn** bên dưới danh sách rồi đánh dấu nó ở đó.

Để chọn trong nhiều dự án, mở **Quản lý dự án** (`⌘P` / `Ctrl+P`), bật bộ lọc và đánh dấu những dự án bạn muốn. Nếu bạn tự bật bộ lọc, dự án mới sẽ bị ẩn cho đến khi bạn đánh dấu chúng. Nếu bộ lọc được bật do bạn dùng **Ẩn**, dự án mới vẫn hiển thị.

## Tên

Các phiên tự đặt tên. Mặc định, pi-web lấy những từ quan trọng trong tin nhắn của bạn, cách này không cần AI và không tốn phí. Trong **Cài đặt → Tiêu đề phiên**, bạn có thể chọn một mô hình để có tên hay hơn, chỉ đặt tên mỗi phiên một lần, hoặc tắt tính năng này.

Khi dùng mô hình, pi-web hỏi nó một lần cho **mỗi tin nhắn** bạn gửi, và mỗi lần tốn một ít token. Hãy chọn **Một lần mỗi phiên** để chỉ hỏi một lần, và chọn một mô hình nhỏ, nhanh. Nếu mô hình bị lỗi hoặc mất hơn 25 giây, phiên sẽ nhận tên đơn giản.

Tên do bạn tự đặt không bao giờ bị thay thế: dùng **Đổi tên** trong menu bên cạnh phiên.

## Di chuyển trong một phiên dài

Một phiên dài mở ra với các tin nhắn mới nhất. Các tin nhắn cũ hơn và đề cương hiện ra ngay sau đó. Trong lúc chờ, các tổng số phía trên khung trò chuyện hiện **…** và thẻ **Đề cương** ghi **Đang tải…**.

Thẻ **Đề cương** ở thanh bên hiển thị toàn bộ cuộc trò chuyện, gồm cả các bước của agent và mọi nhánh. Nhấp vào một dòng để đến đó.

![Đề cương của một phiên: tin nhắn và lệnh gọi công cụ dưới dạng cây, với các bộ lọc ở trên](../assets/media/outline-dark.webp)

Các bộ lọc cho phép chỉ hiện tin nhắn của bạn, hoặc chỉ những gì bạn đã gắn nhãn. Để gắn nhãn một tin nhắn, dùng nút thẻ hiện ra khi bạn trỏ chuột vào tin nhắn.

Nút liên kết bên cạnh sao chép liên kết đến đúng tin nhắn đó. Nếu bạn mở liên kết đến một tin nhắn cũ, khung trò chuyện vẫn giữ ở đó khi có câu trả lời mới. Để theo dõi tin nhắn mới trở lại, hãy cuộn đến tin nhắn mới nhất, nhấp vào mũi tên ở dưới cùng, hoặc gửi một tin nhắn.

## Thử một hướng khác

- **Fork** tạo một phiên mới kết thúc tại tin nhắn bạn chọn. Dùng nó để thử ý tưởng thứ hai từ cùng một điểm xuất phát.
- **Sao chép** chép lại phiên đúng như bạn đang thấy. Các nhánh khác trong đề cương không được sao chép.

Cả hai đều nằm trong menu phiên (**⋯**), và giữ nguyên bản gốc.

## Lưu trữ hoặc xóa

Menu bên cạnh một phiên hoặc dự án có cả hai:

- **Lưu trữ** chuyển nó đi cho gọn. Nó được giữ trong mục **Lưu trữ** ở cuối thanh bên, và bạn có thể khôi phục.
- **Xóa** xóa hẳn các tệp.

## Tải một phiên xuống

Nút **JSONL** ở đầu phiên tải xuống tệp phiên đúng như pi đã ghi: mỗi dòng là một đối tượng JSON. Các tệp trên máy tính của bạn nằm trong `~/.pi/agent/sessions`.

Một phiên có thể chứa nội dung tệp, kết quả lệnh và các thông tin bí mật xuất hiện trong đó, kể cả kết quả của [các lệnh `!!`](chat.md#run-a-command-yourself). Hãy xem qua trước khi chia sẻ.

## Xem token và chi phí

**Mức dùng mô hình** trong menu phiên hiển thị số token và chi phí của phiên theo từng mô hình. Các con số lấy từ những gì pi đã ghi lại.

**Thống kê** trong cùng menu, từ beta.65 trở đi, cộng dồn tất cả các phiên trên máy tính này, kể cả phiên đã lưu trữ: token, chi phí ước tính và thời gian làm việc trong 7, 30 hoặc 90 ngày qua hoặc toàn bộ thời gian, kèm các mô hình, dự án và giờ tương ứng. Nếu bạn có nhiều phiên, lần đầu sẽ mất một lúc.

- Chi phí là số tiền các mô hình sẽ tốn theo giá API niêm yết. Nếu dùng gói thuê bao, bạn không phải trả số tiền này.
- Thời gian làm việc là khoảng thời gian pi trả lời và chạy công cụ. Các phiên chạy cùng lúc được cộng lại với nhau.
- Các phiên đã xóa không được tính.
- Khi đã thêm [các máy khác](machines.md), **Tất cả các máy** cộng dồn số liệu của chúng và hiển thị từng máy. Máy đang tắt hoặc chạy pi-web cũ hơn sẽ được nêu tên, và không nằm trong tổng số.
- Các máy khác của bạn chỉ gửi con số và tên mô hình, không bao giờ gửi phiên hay dự án.
