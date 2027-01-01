# Xem agent đã làm gì

pi đọc tệp, chạy lệnh và sửa mã trước khi trả lời. pi-web hiển thị mỗi lượt chạy như vậy thành một dòng trong cuộc trò chuyện, nhờ đó cuộc trò chuyện luôn dễ đọc. Nhấp vào dòng đó để xem từng bước.

![Một phiên trong pi-web: cuộc trò chuyện ở giữa với một dòng cho phần việc của agent, và 13 bước của phần việc đó trong bảng bên phải](../assets/media/session-dark.webp)

Đây là **chế độ xem hoạt động**. Chế độ này được bật theo mặc định.

## Đọc dòng tóm tắt

Một dòng như *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* (đã chạy 3 lệnh, đọc 2 tệp, sửa 3 tệp · 13 bước · 1 bước lỗi) cho bạn biết điều gì đã xảy ra và mất bao lâu. Khi pi đang làm việc, dòng này hiển thị bước hiện tại, đồng hồ đếm thời gian và suy nghĩ mới nhất. Biểu tượng hình ảnh nhỏ nghĩa là có ít nhất một bước chứa hình ảnh, chẳng hạn ảnh chụp màn hình mà pi đã xem.

*1 failed* nghĩa là một bước đã trả về lỗi, ví dụ một lần chạy kiểm thử. Agent thường sửa nguyên nhân ngay trong các bước tiếp theo, vì vậy hãy đọc câu trả lời bên dưới trước khi lo lắng.

## Mở các bước

Trên máy tính, các bước mở ra trong bảng bên phải. Trên điện thoại, chúng mở ra trong một trang trượt. Nhấp vào một bước để xem chi tiết:

- **Lệnh** kèm đầu ra và mã thoát
- **Chỉnh sửa** dưới dạng diff
- **Tệp** mà pi đã đọc hoặc ghi, kể cả hình ảnh. Trong phiên dài, hình ảnh chỉ tải khi bạn mở bước chứa nó
- **Suy nghĩ**, nếu mô hình chia sẻ chúng

![Bước đang mở hiển thị lệnh, đầu ra của lệnh và mã thoát](../assets/media/steps-dark.webp)

Mỗi bước có các nút để sao chép liên kết đến bước đó, gắn nhãn cho nó và fork phiên từ đó.

## Xem mọi thứ ngay trong cuộc trò chuyện

Nhấn `A`, hoặc nhấp vào **Hoạt động** ở đầu phiên, để tắt chế độ xem hoạt động cho phiên này. Khi đó, suy nghĩ, lệnh gọi công cụ và đầu ra của chúng nằm ngay trong cuộc trò chuyện. Các phím sau dùng để hiện và ẩn chúng:

| Phím | Hiện hoặc ẩn |
|---|---|
| `T` | Suy nghĩ |
| `O` | Lệnh gọi công cụ |
| `P` | Đầu ra của công cụ |

Để thay đổi chế độ hiển thị ban đầu của mọi phiên, hãy mở **Cài đặt → Hiển thị phiên**.

## Mở các tệp pi đã tạo

Hình ảnh, video và âm thanh mà pi tạo ra hoặc nhắc đến sẽ hiển thị trong cuộc trò chuyện, dù chúng nằm ở đâu trên máy tính. Nhấn vào một hình để phóng to, rồi chuyển sang hình tiếp theo bằng các nút, phím mũi tên hoặc thao tác vuốt. Trang web hoặc tài liệu Markdown hiển thị dưới dạng thẻ, nhấn vào thẻ sẽ mở bản xem trước.

Hình ảnh từ web không tự tải, vì máy chủ chứa chúng sẽ biết rằng bạn đã đọc tin nhắn. Chúng hiển thị dưới dạng liên kết.

Thẻ **Tạo phẩm** ở bên phải tập hợp các tệp pi đã ghi và những đoạn mã dài hơn trong cuộc trò chuyện. Tệp Markdown, HTML và SVG có bản xem trước, và bạn có thể chuyển sang xem mã nguồn. Trang HTML chạy cùng các tệp nằm cạnh nó, chẳng hạn hình ảnh, style và script. Trang này không thể truy cập pi-web.

![Thẻ Tạo phẩm hiển thị bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-dark.webp)

- Theo mặc định, danh sách chỉ hiển thị tệp Markdown và HTML. Thay đổi **Cài đặt → Tạo phẩm → Bộ lọc bao gồm** để xem các tệp khác.
- Bản xem trước HTML và SVG chạy trong sandbox và không thể tải bất cứ thứ gì từ internet, nên những trang cần tải nội dung như vậy sẽ trông không đầy đủ ở đó.
- pi-web chỉ biết những thay đổi mà nó thấy trong cuộc trò chuyện. Nếu sau đó một lệnh đã thay đổi tệp, tệp trên ổ đĩa sẽ mới hơn.

## Xem các tệp của dự án

Thẻ **Tệp** ở bên phải hiển thị các tệp trong thư mục của phiên, trên máy của phiên đó. Tại đây, bạn có thể đọc tệp và chỉnh sửa các tệp văn bản có sẵn.

- **Tất cả tệp** mở theo từng thư mục. Chức năng tìm kiếm chỉ tìm theo tên và đường dẫn, không tìm trong nội dung tệp.
- Các tệp bị git bỏ qua sẽ được ẩn. Bật **Hiện tệp bị bỏ qua** để xem chúng.
- **Thay đổi** liệt kê những gì chưa được commit trong thư mục này. **Xem lại diff** mở [diff](review-changes.md) của toàn bộ kho mã.
- Chỉ hiển thị văn bản có dung lượng tối đa 1 MB. Không thể mở các liên kết trỏ đến tệp hoặc thư mục khác.
- Các tệp thường chứa thông tin bí mật, chẳng hạn `.env` hoặc `id_rsa`, có trong danh sách nhưng không hiển thị nội dung. Việc này chỉ dựa vào tên tệp: mật khẩu nằm trong một tệp thông thường vẫn hiển thị. [Diff](review-changes.md) không ẩn các tệp như vậy: nó hiển thị tệp `.env` mới nếu git không bỏ qua tệp đó.
- Các tệp mà pi và pi-web dùng để lưu dữ liệu đăng nhập của chính chúng không hiển thị ở đây, cũng không hiển thị trong diff. [Điều đó có nghĩa là gì](security.md#what-pi-web-does-to-protect-you)

Danh sách không tự cập nhật khi có thay đổi. Hãy dùng nút làm mới. Với phiên trên [một máy khác](machines.md), máy đó cần beta.51 trở lên để hiển thị tệp và beta.53 trở lên để chỉnh sửa tệp.

### Chỉnh sửa tệp văn bản

Mở tệp và chọn **Chỉnh sửa**. **Lưu** sẽ ghi các thay đổi của bạn vào ổ đĩa. Tính năng chỉnh sửa được bật theo mặc định. Để tắt tính năng này trên một máy, hãy mở cài đặt của máy đó và tắt **Cho phép chỉnh sửa trong Tệp** trong mục **Tùy chọn máy khác**.

- Bạn có thể chỉnh sửa các tệp văn bản có sẵn với dung lượng tối đa 1 MiB trong thư mục của phiên. Không thể chỉnh sửa các tệp có thể chứa thông tin bí mật, siêu dữ liệu Git và các liên kết.
- Bản nháp chưa lưu vẫn còn trong cùng thẻ trình duyệt khi bạn tải lại trang. Bạn có thể tìm chúng trong **Bản nháp chưa lưu**, ngay cả khi tệp đã bị xóa. Bạn có thể sao chép văn bản của mình nếu không còn lưu được tệp tại đây.
- Nếu ai đó đã thay đổi tệp trên ổ đĩa, pi-web sẽ giữ lại bản nháp của bạn. Chọn **Xem phiên bản trên ổ đĩa** để xem những gì đã thay đổi. **Ghi đè phiên bản trên ổ đĩa** sẽ thay thế phiên bản đó bằng bản nháp của bạn.

## Ghi chú lại

Bảng bên phải còn có hai thẻ dành cho ghi chú:

- **Giấy nháp** là một trang ghi chú cho toàn bộ dự án.
- **Chú thích** là các nhận xét về một đoạn văn bản. Chọn văn bản trong tin nhắn hoặc tệp rồi chọn **Chú thích**. Bạn có thể gửi tất cả ghi chú cho pi cùng một lúc. Nếu không lưu được một ghi chú, nó vẫn nằm trong danh sách kèm nút **Thử lại** cho đến khi bạn đóng thẻ.

## Nghe báo khi pi làm xong

**Cài đặt → Thông báo** dùng để bật âm thanh và thông báo khi có câu trả lời. Nếu bạn đang xem chính phiên vừa hoàn tất, bạn sẽ nghe thấy âm thanh nhưng không nhận được thông báo. [Thông báo trên điện thoại](phone.md#get-a-message-when-pi-is-done)
