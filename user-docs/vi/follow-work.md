# Xem agent đã làm gì

pi đọc file, chạy lệnh và sửa mã trước khi trả lời. pi-web hiển thị mỗi lượt làm việc như vậy thành một dòng trong khung chat, nên cuộc trò chuyện vẫn dễ đọc. Bấm vào dòng đó để xem từng bước.

![Một phiên trong pi-web: khung chat ở giữa có một dòng cho phần việc của agent, và 13 bước của nó trong bảng bên phải](../assets/media/session-dark.webp)

Đây là **chế độ xem hoạt động**. Chế độ này được bật sẵn.

## Đọc dòng tóm tắt

Một dòng như *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* cho bạn biết đã có những gì xảy ra và mất bao lâu. Khi pi đang làm việc, dòng này hiện bước hiện tại, đồng hồ đếm giờ và suy nghĩ mới nhất.

*1 failed* nghĩa là có một bước trả về lỗi, ví dụ một lần chạy test. Agent thường sửa nguyên nhân ở các bước tiếp theo, nên hãy đọc câu trả lời bên dưới trước khi lo lắng.

## Mở các bước

Trên máy tính, các bước mở ra trong một bảng bên phải. Trên điện thoại, chúng mở ra trong một bảng trượt. Bấm vào một bước để xem chi tiết:

- **Lệnh** kèm đầu ra và mã thoát
- **Chỉnh sửa** dưới dạng diff
- **File** mà pi đã đọc hoặc ghi
- **Suy nghĩ**, nếu model có chia sẻ

![Bước đang mở hiển thị lệnh, đầu ra và mã thoát](../assets/media/steps-dark.webp)

Mỗi bước có các nút để sao chép liên kết đến bước đó, gắn nhãn cho nó và fork phiên từ đó.

## Xem mọi thứ ngay trong khung chat

Nhấn `A`, hoặc bấm **Hoạt động** ở đầu phiên, để tắt chế độ xem hoạt động cho phiên này. Khi đó suy nghĩ, lệnh gọi công cụ và đầu ra của chúng nằm ngay trong khung chat. Dùng các phím sau để hiện và ẩn chúng:

| Phím | Hiện hoặc ẩn |
|---|---|
| `T` | Suy nghĩ |
| `O` | Lệnh gọi công cụ |
| `P` | Đầu ra của công cụ |

Để thay đổi thiết lập ban đầu của mọi phiên, hãy mở **Cài đặt → Hiển thị phiên**.

## Mở các file pi đã tạo

Tab **Tạo phẩm** bên phải tập hợp các file pi đã ghi và những đoạn mã dài trong khung chat. File Markdown, HTML và SVG có bản xem trước.

![Tab Tạo phẩm hiển thị bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-dark.webp)

- Mặc định danh sách chỉ hiện file Markdown và HTML. Đổi **Cài đặt → Tạo phẩm → Bộ lọc bao gồm** để thấy các loại khác.
- Bản xem trước HTML và SVG chạy trong sandbox và không thể tải bất cứ thứ gì từ internet, nên những trang cần tải như vậy sẽ hiển thị không đầy đủ ở đó.
- pi-web chỉ biết những thay đổi nó thấy trong cuộc trò chuyện. Nếu sau đó có lệnh thay đổi một file, thì file trên đĩa mới hơn.

## Ghi chép lại

Bảng bên phải còn có hai tab nữa:

- **Giấy nháp** là một trang ghi chú cho cả dự án.
- **Chú thích** là các nhận xét gắn vào một đoạn văn bản. Bôi chọn đoạn văn bản trong tin nhắn hoặc file rồi chọn **Chú thích**. Bạn có thể gửi tất cả ghi chú cho pi cùng một lúc.

## Được báo khi pi làm xong

**Cài đặt → Thông báo** bật âm thanh và thông báo khi câu trả lời đã sẵn sàng. [Thông báo trên điện thoại](phone.md#get-a-message-when-pi-is-done)
