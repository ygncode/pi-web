# Trò chuyện với pi trong trình duyệt

Mở một phiên, viết vào ô ở cuối trang rồi nhấn `Enter`. Trên điện thoại, hãy chạm vào mũi tên. Câu trả lời hiện dần trong lúc pi viết. Mỗi phiên có tiến trình pi riêng, nên nhiều phiên có thể làm việc cùng lúc.

`Shift+Enter` để xuống dòng. Trên máy tính, `Shift+I` đưa con trỏ vào ô nhập từ bất kỳ đâu trên trang.

Văn bản và hình ảnh bạn chưa gửi vẫn nằm trong ô nhập, kể cả khi bạn tải lại trang hoặc ứng dụng bị đóng. Chúng chỉ được giữ trong trình duyệt này, tối đa 30 ngày.

Nếu ứng dụng bị đóng hoặc mất kết nối khi đang gửi tin nhắn, pi-web sẽ kiểm tra xem tin nhắn đã đến nơi chưa. Nếu tìm thấy tin nhắn, ô nhập sẽ để trống. Nếu không tìm thấy, hoặc không thể xác định, văn bản sẽ trở lại kèm một ghi chú. Khi đó, hãy xem lại cuộc trò chuyện trước khi gửi lại: chẳng hạn, một tin nhắn khởi động skill có thể trở lại ô nhập dù đã đến nơi.

## Đổi hướng khi pi đang làm việc

Bạn không cần đợi pi làm xong:

- **Xếp vào hàng đợi** một tin nhắn bằng `Enter`. Tin nhắn được gửi khi lượt xử lý hiện tại kết thúc.
- **Điều hướng** bằng `Ctrl+Enter`, hoặc `⌘Enter` trên máy Mac. pi nhận tin nhắn ngay trong lượt xử lý hiện tại và tính đến nội dung đó.
- **Dừng** lượt xử lý bằng nút dừng. Nút này hiện ra khi ô nhập tin nhắn trống.

![Hai tin nhắn đang chờ trong hàng đợi phía trên ô nhập tin nhắn, mỗi tin có nút để gửi hoặc xóa](../assets/media/queue-dark.webp)

Tin nhắn trong hàng đợi được lưu trên máy tính của bạn, không phải trong trình duyệt. Chúng vẫn được gửi ngay cả khi bạn đóng trang. **Tạm dừng** giữ chúng lại cho đến khi bạn tiếp tục.

Khi ô nhập tin nhắn trống, các phím mũi tên di chuyển trong hàng đợi: `E` để sửa tin nhắn, `Backspace` để xóa và `Enter` để gửi ngay.

## Thêm tệp và hình ảnh

Gõ `@` và một phần tên để chỉ cho pi một tệp hoặc thư mục của dự án:

![Gõ @tra sẽ hiện các tệp khớp trong danh sách phía trên ô nhập tin nhắn](../assets/media/mentions-dark.webp)

Dán hình ảnh vào ô nhập, hoặc chọn hình bằng nút kẹp giấy. Mỗi hình ảnh có thể lớn tối đa 10 MB, và mỗi tin nhắn tối đa 32 MB.

## Dùng lệnh và skill

Gõ `/` ở đầu tin nhắn để xem các mẫu prompt và skill của bạn:

![Gõ dấu gạch chéo sẽ liệt kê /compact, /reload, các mẫu prompt và skill kèm mô tả](../assets/media/commands-dark.webp)

`/reload` khởi động lại pi cho phiên này để pi dùng các máy chủ MCP, tiện ích mở rộng và skill mới.

Lệnh của các tiện ích mở rộng pi không có trong danh sách này. Chúng được làm cho terminal, và nhiều lệnh cần đến màn hình của terminal.

## Tự chạy một lệnh

Bắt đầu tin nhắn bằng `!` để chạy một lệnh trong thư mục của phiên, trên máy của phiên đó:

```text
!git status
```

Kết quả hiện trong cuộc trò chuyện. pi sẽ thấy kết quả này cùng với tin nhắn tiếp theo của bạn, giống như trong terminal của chính pi. Nếu dùng `!!` thay cho `!`, pi sẽ không thấy.

- Một dòng phía trên văn bản cho biết nội dung sẽ chạy dưới dạng lệnh. Nếu bạn muốn gửi tin nhắn, hãy chọn **Gửi dưới dạng tin nhắn** ở đó.
- Lệnh chạy ngay, kể cả khi pi đang làm việc. Mỗi phiên chỉ chạy được một lệnh tại một thời điểm.
- Lệnh không thể hỏi bạn điều gì và không có giới hạn thời gian. Kết thúc lệnh bằng **Dừng**. Với việc gì kéo dài hơn, hãy dùng [terminal](browser-terminal.md).
- **Kết quả của `!!` cũng được lưu trong tệp phiên.** Nó chỉ không nằm trong những gì mô hình nhận được. Đừng dùng cách này để in mật khẩu.

## Trả lời câu hỏi

Khi cần bạn quyết định, pi có thể hỏi kèm một danh sách câu trả lời. Hãy nhấp vào một câu, hoặc tự viết câu trả lời trong ô nhập tin nhắn.

![Một câu hỏi từ pi với hai câu trả lời để nhấp chọn](../assets/media/question-dark.webp)

## Đổi mô hình hoặc mức độ suy nghĩ

Nhấp vào tên mô hình bên dưới ô nhập tin nhắn, hoặc nhấn `Ctrl+I` trong ô nhập, rồi gõ để tìm. Thay đổi áp dụng cho phiên này, kể từ tin nhắn tiếp theo.

![Danh sách mô hình, được nhóm theo nhà cung cấp, có ô tìm kiếm](../assets/media/models-dark.webp)

Nhấp vào mức độ suy nghĩ bên cạnh, hoặc nhấn `Shift+Tab` trong ô nhập, để mô hình suy luận nhiều hơn hoặc ít hơn. Để chọn thiết lập ban đầu cho các phiên mới, xem [Mô hình và máy chủ MCP](models-and-mcp.md).

## Giải phóng ngữ cảnh

Vòng tròn bên cạnh nút gửi cho biết cửa sổ ngữ cảnh của mô hình đã dùng bao nhiêu. Nhấp vào đó để xem số liệu.

![Cửa sổ ngữ cảnh: đã dùng 44.5k trên 1.0M token, và một nút để rút gọn](../assets/media/context-dark.webp)

**Rút gọn ngữ cảnh** thay các tin nhắn cũ bằng một bản tóm tắt để có thêm chỗ trống. pi cũng tự làm việc này khi ngữ cảnh gần đầy.

Bạn có thể cho biết bản tóm tắt cần giữ lại những gì:

```text
/compact keep the decisions about the database
```

Toàn bộ cuộc trò chuyện vẫn nằm trong tệp phiên. Chỉ phần mô hình nhìn thấy là ngắn lại.

## Hỏi thêm chuyện bên lề

**btw** ở góc dưới bên phải mở một cửa sổ trò chuyện nhỏ để hỏi nhanh. Đó là một phiên riêng, nên cuộc trò chuyện chính và ngữ cảnh của nó vẫn giữ nguyên.
