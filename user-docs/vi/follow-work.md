# Xem agent đã làm gì

pi đọc tệp, chạy lệnh và sửa mã trước khi trả lời. pi-web hiển thị mỗi lượt chạy công việc đó thành một dòng trong khung chat, nên cuộc trò chuyện vẫn dễ đọc. Nhấp vào dòng đó để xem từng bước.

![Một phiên trong pi-web: khung chat ở giữa với một dòng cho công việc của agent, và 13 bước của nó trong một bảng bên phải](../assets/media/session-dark.webp)

Đây là **chế độ xem hoạt động**. Chế độ này được bật sẵn.

## Đọc dòng tóm tắt

Một dòng như *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* cho bạn biết chuyện gì đã xảy ra và mất bao lâu. Khi pi đang làm việc, dòng này hiển thị bước hiện tại, đồng hồ đếm giờ và suy nghĩ mới nhất. Biểu tượng hình ảnh nhỏ nghĩa là có ít nhất một bước chứa hình ảnh, ví dụ ảnh chụp màn hình mà pi đã xem.

*1 failed* nghĩa là có một bước trả về lỗi, ví dụ một lần chạy kiểm thử. Agent thường sửa nguyên nhân ở các bước tiếp theo, nên hãy đọc câu trả lời bên dưới trước khi lo lắng.

## Mở các bước

Trên máy tính, các bước mở trong một bảng bên phải. Trên điện thoại, chúng mở trong một tấm trượt. Nhấp vào một bước để xem chi tiết:

- **Lệnh** kèm đầu ra và mã thoát
- **Các chỉnh sửa** dưới dạng diff
- **Tệp** mà pi đã đọc hoặc ghi, kể cả hình ảnh. Trong một phiên dài, hình ảnh chỉ tải khi bạn mở bước chứa nó
- **Suy nghĩ**, nếu mô hình có chia sẻ

![Bước được mở hiển thị lệnh, đầu ra và mã thoát](../assets/media/steps-dark.webp)

Mỗi bước có các nút để sao chép liên kết đến bước đó, gắn nhãn cho nó, và fork phiên từ đó.

## Xem mọi thứ ngay trong khung chat

Nhấn `A`, hoặc nhấp vào **Hoạt động** ở đầu phiên, để tắt chế độ xem hoạt động cho phiên này. Khi đó suy nghĩ, lệnh gọi công cụ và đầu ra của chúng nằm ngay trong khung chat. Các phím sau dùng để hiện và ẩn chúng:

| Phím | Hiện hoặc ẩn |
|---|---|
| `T` | Suy nghĩ |
| `O` | Lệnh gọi công cụ |
| `P` | Đầu ra công cụ |

Để thay đổi cách mọi phiên hiển thị lúc bắt đầu, mở **Cài đặt → Hiển thị phiên**.

## Mở các tệp pi đã tạo

Hình ảnh, video và âm thanh mà pi tạo ra hoặc nhắc đến sẽ hiện trong khung chat, dù chúng nằm ở đâu trên máy tính. Nhấn vào một hình để phóng to, và chuyển sang hình tiếp theo bằng các nút, phím mũi tên hoặc thao tác vuốt. Một trang web hoặc tài liệu Markdown hiện dưới dạng thẻ, bấm vào sẽ mở bản xem trước.

Hình ảnh từ web không tự tải, vì máy chủ chứa chúng sẽ biết bạn đã đọc tin nhắn. Chúng được hiển thị dưới dạng liên kết.

Thẻ **Tạo phẩm** bên phải tập hợp các tệp pi đã ghi và những đoạn mã dài trong khung chat. Tệp Markdown, HTML và SVG có bản xem trước, và bạn có thể chuyển sang xem mã nguồn. Một trang HTML chạy cùng các tệp nằm cạnh nó, như hình ảnh, style và script của trang. Nó không thể truy cập pi-web. Nếu bạn để một trang mở lâu, ví dụ trong lúc máy tính ngủ, trang có thể mất quyền truy cập vào các tệp của nó. Khi đó sẽ có một dòng phía trên trang báo cho bạn, kèm nút để mở lại.

Với phiên trên [máy khác](machines.md), tệp chỉ hiện trong khung chat nếu máy đó dùng beta.63 trở lên.

![Thẻ Tạo phẩm hiển thị bản xem trước của một trang HTML do pi tạo](../assets/media/artifacts-dark.webp)

- Mặc định danh sách chỉ hiện tệp Markdown và HTML. Thay đổi **Cài đặt → Tạo phẩm → Bộ lọc bao gồm** để xem các loại khác.
- Bản xem trước HTML và SVG chạy trong sandbox và không thể tải bất cứ thứ gì từ internet, nên trang kiểu đó trông sẽ bị thiếu.
- pi-web chỉ biết những thay đổi nó thấy trong cuộc trò chuyện. Nếu sau đó một lệnh đã sửa tệp, tệp trên ổ đĩa là bản mới hơn.

## Duyệt các tệp của một dự án

Thẻ **Tệp** bên phải hiển thị các tệp trong thư mục của phiên, trên máy của phiên đó. Bạn có thể đọc, sửa, tạo, đổi tên và xóa tệp tại đây.

- **Tất cả tệp** là một cây thư mục: nhấp để mở hoặc đóng thư mục ngay tại chỗ. Phím mũi tên cũng dùng được: phím phải mở thư mục, phím trái đóng lại. Ô tìm kiếm chỉ tìm theo tên và đường dẫn, không tìm trong nội dung tệp.
- Tệp văn bản hiển thị kèm số dòng và màu sắc. Markdown mở ở dạng **Xem trước**; **Mã** hiển thị phần văn bản của nó.
- Các tệp bị git bỏ qua được ẩn đi. Bật **Hiện tệp bị bỏ qua** để xem chúng.
- **Thay đổi** liệt kê những gì chưa được commit trong thư mục này, tách riêng **Đã stage** và **Chưa stage**. Tệp mà bạn sửa tiếp sau khi stage sẽ có trong cả hai. **Xem lại diff** mở [diff](review-changes.md), bao gồm toàn bộ repository.
- Trong **Thay đổi**, **Đã chỉnh sửa trong phiên này** đánh dấu các tệp pi đã sửa bằng công cụ ghi và chỉnh sửa của nó. Tệp bị một lệnh thay đổi thì không được đánh dấu.
- Chỉ hiển thị văn bản tối đa 1 MB. Không thể mở liên kết trỏ đến tệp hoặc thư mục khác.
- Các tệp thường chứa bí mật, như `.env` hoặc `id_rsa`, có trong danh sách nhưng không hiển thị nội dung. Việc này dựa vào tên tệp: mật khẩu nằm trong một tệp thông thường vẫn bị hiển thị. [Diff](review-changes.md) không ẩn các tệp như vậy: nó hiển thị cả tệp `.env` mới mà git không bỏ qua.
- Các tệp mà pi và pi-web dùng để lưu dữ liệu đăng nhập của chính chúng không được hiển thị ở đây hay trong diff. [Điều đó có nghĩa là gì](security.md#what-pi-web-does-to-protect-you)

Danh sách không tự cập nhật theo thay đổi. Hãy dùng nút làm mới. Với phiên trên [máy khác](machines.md), máy đó cần beta.51 trở lên để hiển thị tệp, và beta.53 trở lên để sửa tệp. Cây thư mục, trình soạn thảo mới, hai danh sách trong **Thay đổi** và dấu đánh dấu có từ beta.65.

### Sửa tệp văn bản

Mở tệp và chọn **Chỉnh sửa**. **Lưu**, hoặc `⌘S` / `Ctrl+S`, ghi thay đổi của bạn vào ổ đĩa. **Thay đổi** cho bạn xem trước những gì đã sửa, còn với Markdown, **Xem trước** hiển thị kết quả. Tính năng chỉnh sửa được bật sẵn. Để tắt trên một máy, mở cài đặt của máy đó và tắt **Cho phép chỉnh sửa trong Tệp** trong **Tùy chọn máy khác**.

- Bạn có thể sửa các tệp văn bản có sẵn, tối đa 1 MiB, nằm trong thư mục của phiên. Không thể sửa tệp có thể chứa bí mật, metadata của Git và liên kết.
- Bản nháp chưa lưu vẫn còn trong cùng thẻ trình duyệt sau khi tải lại trang. Bạn tìm chúng trong **Bản nháp chưa lưu**, kể cả khi tệp đã bị xóa. Nếu tệp không còn lưu được ở đây, bạn có thể sao chép phần văn bản của mình.
- Nếu có người đã thay đổi tệp trên ổ đĩa, pi-web giữ lại bản nháp của bạn. Chọn **Xem phiên bản trên ổ đĩa** để xem những gì đã thay đổi. **Ghi đè phiên bản trên ổ đĩa** thay phiên bản đó bằng bản nháp của bạn.
- `Tab` dùng để thụt lề. Để rời khỏi vùng văn bản bằng bàn phím, nhấn `Esc` rồi `Tab`. Nhấn `Esc` hai lần sẽ đóng trình soạn thảo và giữ lại bản nháp. **Hủy** sẽ bỏ bản nháp, và hỏi bạn trước.
- Phía trên vùng văn bản, bạn chọn dùng dấu cách hay tab, và có ngắt dòng dài hay không. Trình duyệt ghi nhớ cả hai lựa chọn.

### Tạo, đổi tên và xóa

**Quản lý**, bên cạnh tên thư mục hoặc tệp, có **Tệp mới**, **Thư mục mới**, **Đổi tên** và **Xóa**. Trong danh sách, nút này áp dụng cho thư mục bạn mở gần nhất.

- Xóa là xóa vĩnh viễn và sẽ hỏi bạn trước. Chỉ xóa được thư mục trống.
- Máy cần beta.56 trở lên. Tắt **Cho phép chỉnh sửa trong Tệp** cũng tắt luôn các thao tác này.

## Ghi chép

Bảng bên phải còn có hai thẻ để ghi chú:

- **Giấy nháp** là một trang ghi chú cho cả dự án. `Escape` hiển thị bản xem trước, và nhấn `i` trong bản xem trước để quay lại văn bản.
- **Chú thích** là nhận xét gắn với một đoạn văn bản. Bôi chọn văn bản trong một tin nhắn hoặc tệp rồi chọn **Chú thích**. Bạn có thể gửi tất cả ghi chú cho pi cùng một lúc. Nếu một ghi chú không lưu được, nó vẫn nằm trong danh sách với nút **Thử lại** cho đến khi bạn đóng thẻ trình duyệt.

## Nghe báo khi pi làm xong

**Cài đặt → Thông báo** bật âm thanh và thông báo khi câu trả lời đã sẵn sàng. Nếu bạn đang xem đúng phiên vừa hoàn tất, bạn sẽ nghe âm thanh nhưng không nhận thông báo. [Thông báo trên điện thoại](phone.md#get-a-message-when-pi-is-done)
