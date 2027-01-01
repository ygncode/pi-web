# Xem agent đã làm gì

pi đọc tệp, chạy lệnh và sửa code trước khi trả lời. pi-web gói mỗi lượt làm việc đó thành một dòng trong khung chat, nên cuộc trò chuyện vẫn dễ đọc. Nhấp vào dòng đó để xem từng bước.

![Một phiên trong pi-web: khung chat ở giữa có một dòng tóm tắt công việc của agent, và 13 bước của nó nằm trong bảng bên phải](../assets/media/session-dark.webp)

Đây là **chế độ xem hoạt động**. Chế độ này được bật sẵn.

## Đọc dòng tóm tắt

Một dòng như *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* cho bạn biết pi đã làm gì và mất bao lâu. Khi pi đang làm việc, dòng này hiện bước hiện tại, đồng hồ bấm giờ và suy nghĩ mới nhất. Biểu tượng hình ảnh nhỏ nghĩa là có ít nhất một bước chứa hình, chẳng hạn ảnh chụp màn hình mà pi đã xem.

*1 failed* nghĩa là có một bước trả về lỗi, ví dụ một lần chạy test. Agent thường sửa nguyên nhân ở các bước sau, nên hãy đọc câu trả lời bên dưới trước khi lo lắng.

## Mở các bước

Trên máy tính, các bước mở ra trong bảng bên phải. Trên điện thoại, chúng mở ra trong một tấm trượt. Nhấp vào một bước để xem chi tiết:

- **Lệnh** kèm đầu ra và mã thoát
- **Chỉnh sửa** dưới dạng diff
- **Tệp** mà pi đã đọc hoặc ghi, kể cả hình ảnh. Trong phiên dài, hình chỉ được tải khi bạn mở bước chứa nó
- **Suy nghĩ**, nếu mô hình chia sẻ

![Bước đang mở hiện lệnh, đầu ra và mã thoát](../assets/media/steps-dark.webp)

Mỗi bước có các nút để sao chép liên kết đến bước đó, gắn nhãn và fork phiên từ đó.

## Xem mọi thứ ngay trong khung chat

Nhấn `A`, hoặc nhấp **Hoạt động** ở đầu phiên, để tắt chế độ xem hoạt động cho phiên này. Khi đó suy nghĩ, lệnh gọi công cụ và đầu ra của chúng nằm ngay trong khung chat. Các phím sau dùng để hiện và ẩn chúng:

| Phím | Hiện hoặc ẩn |
|---|---|
| `T` | Suy nghĩ |
| `O` | Lệnh gọi công cụ |
| `P` | Đầu ra của công cụ |

Để thay đổi thiết lập ban đầu của mọi phiên, mở **Cài đặt → Hiển thị phiên**.

## Mở các tệp pi tạo ra

Hình ảnh, video và âm thanh mà pi tạo ra hoặc nhắc đến đều hiện trong khung chat, dù chúng nằm ở đâu trên máy tính. Nhấn vào một hình để phóng to, rồi chuyển sang hình tiếp theo bằng các nút, phím mũi tên hoặc thao tác vuốt. Trang web hoặc tài liệu Markdown hiện dưới dạng thẻ, bấm vào sẽ mở bản xem trước.

Hình ảnh từ web không tự tải, vì máy chủ chứa hình sẽ biết là bạn đã đọc tin nhắn. Chúng hiện dưới dạng liên kết.

Tab **Tạo phẩm** bên phải tập hợp các tệp pi đã ghi và những đoạn code dài trong khung chat. Tệp Markdown, HTML và SVG có bản xem trước, và bạn có thể chuyển sang xem mã nguồn. Trang HTML chạy cùng các tệp nằm cạnh nó, chẳng hạn hình ảnh, style và script của trang. Trang đó không thể truy cập pi-web. Nếu bạn để trang mở lâu, ví dụ trong lúc máy tính ngủ, trang có thể mất quyền truy cập vào các tệp của nó. Khi đó sẽ có một dòng phía trên báo cho bạn, kèm nút để mở lại.

Với phiên trên [máy khác](machines.md), tệp chỉ hiện trong khung chat nếu máy đó dùng beta.63 trở lên.

![Tab Tạo phẩm hiện bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-dark.webp)

- Mặc định, danh sách chỉ hiện tệp Markdown và HTML. Thay đổi **Cài đặt → Tạo phẩm → Bộ lọc bao gồm** để xem các loại khác.
- Bản xem trước HTML và SVG chạy trong sandbox và không thể tải bất cứ thứ gì từ internet, nên những trang như vậy sẽ hiển thị không đầy đủ ở đó.
- pi-web chỉ biết những thay đổi nó thấy trong cuộc trò chuyện. Nếu sau đó một lệnh đã sửa tệp, thì tệp trên ổ đĩa mới là bản mới hơn.

## Duyệt các tệp của dự án

Tab **Tệp** bên phải hiện các tệp trong thư mục của phiên, trên máy chạy phiên đó. Tại đây bạn có thể đọc tệp và chỉnh sửa các tệp văn bản có sẵn.

- **Tất cả tệp** mở từng thư mục một. Ô tìm kiếm chỉ tìm theo tên và đường dẫn, không tìm trong nội dung tệp.
- Các tệp bị git bỏ qua sẽ được ẩn. Bật **Hiện tệp bị bỏ qua** để xem chúng.
- **Thay đổi** liệt kê những gì chưa được commit trong thư mục này. **Xem lại diff** mở [diff](review-changes.md), bao gồm toàn bộ repository.
- Chỉ hiện được tệp văn bản tối đa 1 MB. Không thể mở liên kết đến tệp hoặc thư mục khác.
- Những tệp thường chứa thông tin bí mật, như `.env` hoặc `id_rsa`, có trong danh sách nhưng không hiện nội dung. Việc này dựa theo tên tệp: mật khẩu nằm trong một tệp thông thường vẫn bị hiện ra. [diff](review-changes.md) không ẩn những tệp như vậy: nó vẫn hiện một tệp `.env` mới nếu git không bỏ qua tệp đó.
- Các tệp mà pi và pi-web dùng để lưu dữ liệu đăng nhập của chính chúng không hiện ở đây hay trong diff. [Điều đó có nghĩa là gì](security.md#what-pi-web-does-to-protect-you)

Danh sách không tự cập nhật theo thay đổi. Hãy dùng nút làm mới. Với phiên trên [máy khác](machines.md), máy đó cần beta.51 trở lên để hiện tệp, và beta.53 trở lên để chỉnh sửa tệp.

### Chỉnh sửa tệp văn bản

Mở tệp và chọn **Chỉnh sửa**. **Lưu** sẽ ghi thay đổi của bạn vào ổ đĩa. Tính năng chỉnh sửa được bật sẵn. Để tắt trên một máy, mở cài đặt của máy đó và tắt **Cho phép chỉnh sửa trong Tệp** trong mục **Tùy chọn máy khác**.

- Bạn có thể chỉnh sửa các tệp văn bản có sẵn, tối đa 1 MiB, bên trong thư mục của phiên. Không thể chỉnh sửa tệp có thể chứa thông tin bí mật, metadata của Git và liên kết.
- Bản nháp chưa lưu vẫn còn trong cùng tab trình duyệt sau khi tải lại trang. Bạn tìm chúng trong **Bản nháp chưa lưu**, kể cả khi tệp đã bị xóa. Nếu không thể lưu tệp ở đây nữa, bạn vẫn có thể sao chép nội dung của mình.
- Nếu ai đó đã sửa tệp trên ổ đĩa, pi-web vẫn giữ bản nháp của bạn. Chọn **Xem phiên bản trên ổ đĩa** để xem có gì thay đổi. **Ghi đè phiên bản trên ổ đĩa** sẽ thay phiên bản đó bằng bản nháp của bạn.

## Ghi chú lại

Bảng bên phải còn có hai tab để ghi chú:

- **Giấy nháp** là một trang ghi chú dùng chung cho cả dự án. `Escape` hiện bản xem trước, còn `i` trong bản xem trước đưa bạn về phần văn bản.
- **Chú thích** là nhận xét gắn với một đoạn văn bản. Bôi chọn văn bản trong tin nhắn hoặc tệp rồi chọn **Chú thích**. Bạn có thể gửi tất cả ghi chú cho pi cùng một lúc. Nếu một ghi chú không lưu được, nó vẫn nằm trong danh sách kèm nút **Thử lại** cho đến khi bạn đóng tab.

## Nhận báo khi pi làm xong

**Cài đặt → Thông báo** cho phép bật âm thanh và thông báo khi có câu trả lời. Nếu bạn đang xem chính phiên vừa hoàn tất, bạn sẽ nghe âm thanh nhưng không nhận thông báo. [Thông báo trên điện thoại](phone.md#get-a-message-when-pi-is-done)
