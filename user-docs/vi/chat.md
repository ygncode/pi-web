# Trò chuyện với pi trên trình duyệt

Mở một phiên, nhập vào ô ở phía dưới và nhấn `Enter`. Trên điện thoại, chạm vào nút mũi tên. Câu trả lời sẽ hiển thị ngay khi pi đang viết. Mỗi phiên có một tiến trình pi riêng, nên nhiều phiên có thể hoạt động cùng lúc.

`Shift+Enter` để xuống dòng. Trên máy tính, `Shift+I` đưa con trỏ vào ô nhập từ bất kỳ đâu trên trang.

## Thay đổi hướng đi khi pi đang làm việc

Bạn không cần đợi pi làm xong:

- **Đưa tin nhắn vào hàng đợi** bằng `Enter`. Tin nhắn sẽ được gửi khi lượt thực thi hiện tại kết thúc.
- **Điều hướng** bằng `Ctrl+Enter`, hoặc `⌘Enter` trên Mac. pi sẽ nhận tin nhắn ngay trong lượt thực thi hiện tại và tính đến nó.
- **Dừng** lượt thực thi bằng nút dừng. Nút này xuất hiện khi ô nhập tin nhắn đang trống.

![Hai tin nhắn đang chờ trong hàng đợi phía trên ô nhập tin nhắn, kèm các nút gửi hoặc xóa cho từng tin](../assets/media/queue-dark.webp)

Các tin nhắn trong hàng đợi được lưu trên máy tính của bạn, không phải trên trình duyệt. Chúng vẫn được gửi ngay cả khi bạn đóng trang. **Tạm dừng** sẽ giữ chúng lại cho đến khi bạn tiếp tục.

Khi ô nhập tin nhắn trống, các phím mũi tên dùng để di chuyển qua hàng đợi: `E` để sửa tin nhắn, `Backspace` để xóa và `Enter` để gửi ngay.

## Thêm tệp và hình ảnh

Nhập `@` và một phần tên để chỉ cho pi một tệp hoặc thư mục trong dự án:

![Nhập @tra hiển thị danh sách các tệp khớp phía trên ô nhập tin nhắn](../assets/media/mentions-dark.webp)

Dán hình ảnh vào ô nhập, hoặc chọn bằng biểu tượng kẹp giấy. Mỗi hình ảnh có thể nặng tối đa 10 MB và mỗi tin nhắn tối đa 32 MB.

## Sử dụng lệnh và kỹ năng

Nhập `/` ở đầu tin nhắn để xem các mẫu prompt và kỹ năng của bạn:

![Nhập dấu gạch chéo liệt kê /compact, /reload, các mẫu prompt và kỹ năng kèm mô tả](../assets/media/commands-dark.webp)

`/reload` khởi động lại pi cho phiên này để nó sử dụng các máy chủ MCP, tiện ích mở rộng và kỹ năng mới.

Các lệnh của tiện ích mở rộng pi không có trong danh sách này. Chúng được tạo cho terminal và nhiều lệnh cần màn hình của terminal.

## Trả lời câu hỏi

Khi cần bạn quyết định, pi có thể hỏi kèm danh sách câu trả lời. Nhấp chọn một mục, hoặc tự viết câu trả lời của bạn vào ô nhập tin nhắn.

![Một câu hỏi từ pi với hai câu trả lời để nhấp chọn](../assets/media/question-dark.webp)

## Chuyển đổi mô hình hoặc mức độ suy nghĩ

Nhấp vào tên mô hình bên dưới ô nhập tin nhắn, hoặc nhấn `Ctrl+I` trong ô, rồi gõ để tìm kiếm. Thay đổi này áp dụng cho phiên hiện tại, từ tin nhắn tiếp theo trở đi.

![Danh sách mô hình, được nhóm theo nhà cung cấp, kèm ô tìm kiếm](../assets/media/models-dark.webp)

Nhấp vào mức độ suy nghĩ bên cạnh, hoặc nhấn `Shift+Tab` trong ô, để tăng hoặc giảm mức độ suy luận. Để chọn cấu hình mặc định cho các phiên mới, xem [Mô hình và máy chủ MCP](models-and-mcp.md).

## Giải phóng ngữ cảnh

Vòng tròn bên cạnh nút gửi cho biết cửa sổ ngữ cảnh của mô hình đã dùng bao nhiêu. Nhấp vào đó để xem con số chi tiết.

![Cửa sổ ngữ cảnh: đã dùng 44.5k trên 1.0M token, kèm nút rút gọn](../assets/media/context-dark.webp)

**Rút gọn ngữ cảnh** thay thế các tin nhắn cũ bằng một bản tóm tắt để có thêm chỗ trống. pi cũng tự làm việc này khi ngữ cảnh gần đầy.

Bạn có thể chỉ định những gì bản tóm tắt cần giữ lại:

```text
/compact keep the decisions about the database
```

Toàn bộ cuộc trò chuyện vẫn được giữ nguyên trong tệp phiên. Chỉ phần mà mô hình nhìn thấy là ngắn lại.

## Hỏi nhanh bên lề

**btw** ở góc dưới bên phải mở một cửa sổ trò chuyện nhỏ để hỏi nhanh. Đây là một phiên riêng biệt, nên cuộc trò chuyện chính và ngữ cảnh của nó vẫn giữ nguyên.
