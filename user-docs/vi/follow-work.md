# Xem agent đã làm gì

pi đọc file, chạy lệnh và sửa code trước khi trả lời. pi-web gói mỗi đợt làm việc đó thành một dòng trong khung chat, nên cuộc trò chuyện vẫn dễ đọc. Bấm vào dòng đó để xem từng bước.

![Một phiên trong pi-web: khung chat ở giữa với một dòng tóm tắt công việc của agent, và 13 bước của nó trong bảng bên phải](../assets/media/session-dark.webp)

Đây là **chế độ xem hoạt động**. Nó được bật sẵn.

## Đọc dòng tóm tắt

Một dòng như *Đã chạy 3 lệnh, đọc 2 file, sửa 3 file · 13 bước · 1 lỗi* cho bạn biết chuyện gì đã xảy ra và mất bao lâu. Khi pi đang làm, dòng này hiện bước hiện tại, đồng hồ bấm giờ và suy nghĩ mới nhất.

*1 lỗi* nghĩa là có một bước trả về lỗi, chẳng hạn một lần chạy test. Agent thường sửa nguyên nhân ở các bước sau, nên hãy đọc câu trả lời bên dưới trước khi lo.

## Mở các bước

Trên máy tính, các bước mở trong một bảng bên phải. Trên điện thoại, chúng mở trong một ngăn trượt. Bấm vào một bước để xem chi tiết:

- **Lệnh** kèm output và mã thoát
- **Chỉnh sửa** dưới dạng diff
- **File** pi đã đọc hoặc ghi
- **Suy nghĩ**, nếu model có chia sẻ

![Bước đang mở hiện lệnh, output và mã thoát](../assets/media/steps-dark.webp)

Mỗi bước có các nút để sao chép liên kết đến bước đó, gắn nhãn cho nó và fork phiên từ đó.

## Xem mọi thứ ngay trong khung chat

Nhấn `A`, hoặc bấm **Hoạt động** ở đầu phiên, để tắt chế độ xem hoạt động cho phiên này. Khi đó suy nghĩ, lệnh gọi công cụ và output của chúng nằm ngay trong khung chat. Dùng các phím sau để ẩn hoặc hiện:

| Phím | Ẩn hoặc hiện |
|---|---|
| `T` | Suy nghĩ |
| `O` | Lệnh gọi công cụ |
| `P` | Output của công cụ |

Để đổi thiết lập ban đầu cho mọi phiên, hãy mở **Cài đặt → Hiển thị phiên**.

## Mở các file pi đã tạo

Tab **Tạo phẩm** bên phải gom các file pi đã ghi và những đoạn code dài trong khung chat. File Markdown, HTML và SVG có bản xem trước.

![Tab Tạo phẩm hiện bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-dark.webp)

- Mặc định, danh sách chỉ hiện file Markdown và HTML. Đổi **Cài đặt → Tạo phẩm → Bộ lọc bao gồm** để xem các loại khác.
- Bản xem trước HTML và SVG chạy trong sandbox và không tải được gì từ internet, nên trang kiểu đó sẽ trông thiếu ở đây.
- pi-web chỉ biết những thay đổi nó thấy trong cuộc trò chuyện. Nếu sau đó có lệnh sửa file, file trên đĩa sẽ mới hơn.

## Ghi lại

Bảng bên phải còn hai tab nữa:

- **Giấy nháp** là một trang ghi chú cho cả dự án.
- **Chú thích** là nhận xét gắn vào một đoạn văn bản. Bôi đen đoạn chữ trong tin nhắn hoặc file rồi chọn **Chú thích**. Bạn có thể gửi tất cả ghi chú cho pi cùng một lúc.

## Biết khi nào xong việc

**Cài đặt → Thông báo** bật âm thanh và thông báo khi có câu trả lời. [Thông báo trên điện thoại](phone.md#get-a-message-when-pi-is-done)
