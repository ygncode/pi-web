# Trò chuyện với pi trong trình duyệt

Mở một phiên, viết vào ô ở dưới cùng rồi nhấn `Enter`. Trên điện thoại, chạm vào mũi tên. Câu trả lời hiện dần trong lúc pi viết. Mỗi phiên có một tiến trình pi riêng, nên nhiều phiên có thể chạy cùng lúc.

`Shift+Enter` để xuống dòng. Trên máy tính, `Shift+I` đưa con trỏ vào ô nhập từ bất kỳ đâu trên trang.

## Đổi hướng khi pi đang làm việc

Bạn không cần đợi pi làm xong:

- **Xếp hàng đợi** tin nhắn bằng `Enter`. Tin nhắn sẽ được gửi khi lượt chạy hiện tại kết thúc.
- **Lái hướng** bằng `Ctrl+Enter`, hoặc `⌘Enter` trên Mac. pi nhận tin nhắn ngay trong lượt chạy hiện tại và tính đến nội dung đó.
- **Dừng** lượt chạy bằng nút dừng. Nút này hiện khi ô tin nhắn đang trống.

![Hai tin nhắn đang chờ trong hàng đợi phía trên ô tin nhắn, kèm nút gửi hoặc xóa từng tin](../assets/media/queue-dark.webp)

Tin nhắn trong hàng đợi được lưu trên máy tính của bạn, không phải trong trình duyệt. Chúng vẫn được gửi kể cả khi bạn đóng trang. **Tạm dừng** sẽ giữ chúng lại cho đến khi bạn tiếp tục.

Khi ô tin nhắn trống, dùng các phím mũi tên để di chuyển trong hàng đợi: `E` để sửa tin nhắn, `Backspace` để xóa và `Enter` để gửi ngay.

## Thêm tệp và ảnh

Gõ `@` và một phần tên để chỉ cho pi một tệp hoặc thư mục trong dự án:

![Gõ @tra sẽ hiện danh sách các tệp khớp phía trên ô tin nhắn](../assets/media/mentions-dark.webp)

Dán ảnh vào ô nhập, hoặc chọn ảnh bằng nút kẹp giấy. Mỗi ảnh tối đa 10 MB, và mỗi tin nhắn tối đa 32 MB.

## Dùng lệnh và skill

Gõ `/` ở đầu tin nhắn để xem các prompt template và skill của bạn:

![Gõ dấu gạch chéo sẽ liệt kê /compact, các prompt template và skill kèm mô tả](../assets/media/commands-dark.webp)

Lệnh của các extension pi không có trong danh sách này. Chúng được làm cho terminal, và nhiều lệnh cần đến màn hình terminal.

## Trả lời câu hỏi

Khi cần bạn quyết định, pi có thể hỏi kèm một danh sách câu trả lời. Bấm vào một câu, hoặc tự viết câu trả lời vào ô tin nhắn.

![Một câu hỏi của pi với hai câu trả lời để bấm chọn](../assets/media/question-dark.webp)

## Đổi mô hình hoặc mức độ suy nghĩ

Bấm vào tên mô hình bên dưới ô tin nhắn, hoặc nhấn `Ctrl+I` khi đang ở trong ô, rồi gõ để tìm. Thay đổi áp dụng cho phiên này, kể từ tin nhắn tiếp theo.

![Danh sách mô hình, nhóm theo nhà cung cấp, có ô tìm kiếm](../assets/media/models-dark.webp)

Bấm vào mức độ suy nghĩ ở bên cạnh, hoặc nhấn `Shift+Tab` trong ô nhập, để mô hình suy luận nhiều hơn hoặc ít hơn. Để chọn thiết lập ban đầu cho các phiên mới, xem [Mô hình và máy chủ MCP](models-and-mcp.md).

## Giải phóng ngữ cảnh

Vòng tròn cạnh nút gửi cho biết cửa sổ ngữ cảnh của mô hình đã dùng bao nhiêu. Bấm vào đó để xem số liệu.

![Cửa sổ ngữ cảnh: đã dùng 44.5k trên 1.0M token, và một nút để rút gọn](../assets/media/context-dark.webp)

**Rút gọn ngữ cảnh** thay các tin nhắn cũ bằng một bản tóm tắt, để lại có chỗ trống. pi cũng tự làm việc này khi ngữ cảnh gần đầy.

Bạn có thể nói rõ bản tóm tắt cần giữ lại gì:

```text
/compact keep the decisions about the database
```

Toàn bộ cuộc trò chuyện vẫn nằm trong tệp phiên. Chỉ phần mô hình nhìn thấy là ngắn đi.

## Hỏi thêm bên lề

**btw** ở góc dưới bên phải mở một cửa sổ chat nhỏ để hỏi nhanh. Đó là một phiên riêng, nên cuộc trò chuyện chính và ngữ cảnh của nó vẫn giữ nguyên.
