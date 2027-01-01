# Xem trước ứng dụng đang chạy

pi dựng một trang web và bạn muốn xem nó trên điện thoại. **Xem trước** mở ngay trong trình duyệt của bạn một ứng dụng đang chạy trên cùng máy tính với pi-web, chẳng hạn một dev server.

## Mở ứng dụng

1. Bật **Cài đặt → Xem trước**. Mặc định mục này tắt.
2. Khởi động ứng dụng của bạn, ví dụ bằng `npm run dev` trong [terminal](browser-terminal.md), hoặc nhờ pi làm việc đó.
3. Nhập cổng mà ứng dụng dùng, chẳng hạn `5173`, rồi chọn **Thêm**.
4. Chọn **Mở**. Ứng dụng mở ra trong một tab mới.

Danh sách cho biết từng ứng dụng có đang chạy hay không. pi-web không khởi động hay dừng ứng dụng. Nếu một ứng dụng đã dừng, hãy khởi động lại nó rồi tải lại tab của nó.

**Đóng** kết thúc một bản xem trước, còn **Đóng tất cả** kết thúc mọi bản xem trước. Bản thân ứng dụng vẫn tiếp tục chạy.

## Xem bên cạnh cuộc trò chuyện

Khi Xem trước đang bật, mọi phiên trên máy tính này cũng có tính năng đó:

- **Trên máy tính hoặc máy tính bảng xoay ngang,** đó là tab **Xem trước** ở bên phải. Kéo mép tab để thay đổi chiều rộng. Nếu không đủ chỗ, danh sách dự án sẽ ẩn đi trong lúc tab đang mở.
- **Trên điện thoại hoặc máy tính bảng xoay dọc,** chọn **Xem trước** trong menu của phiên (**⋯**). Bản xem trước chiếm toàn màn hình.
- **Nhấp vào một liên kết** như `http://localhost:5173` trong cuộc trò chuyện để xem ứng dụng đó trong Xem trước. Nếu ứng dụng chưa có trong danh sách, thao tác này sẽ thêm nó vào.

Khi ứng dụng dừng, Xem trước sẽ báo cho bạn và hiển thị lại ứng dụng ngay khi nó chạy trở lại. **Nhờ pi khởi động ứng dụng** soạn sẵn một tin nhắn cho bạn nhưng không gửi đi.

**pi có thể tự cho bạn xem một ứng dụng** khi Xem trước đang bật. Khi đó, dưới câu trả lời của pi có một nút mang tên ứng dụng. Trên máy tính hoặc máy tính bảng xoay ngang, Xem trước còn tự mở ra nếu bạn đang xem phiên đó. Trên điện thoại, hãy chạm vào nút này.

Nếu pi-web đã ngừng hiển thị một ứng dụng vì nó liên tục chiếm bàn phím, pi không thể mở lại ứng dụng đó; bạn thì có thể, bằng **Hiển thị lại** hoặc nút mang tên ứng dụng.

Nếu bạn hoặc pi thêm một ứng dụng trong một phiên, bản xem trước của nó sẽ đóng khi bạn lưu trữ hoặc xóa phiên đó.

## Ai có thể mở

- **Khi có Tailscale và mã token,** mọi thiết bị của bạn đều có thể mở bản xem trước. Các thiết bị đó phải nằm trong mạng Tailscale của bạn và đã đăng nhập vào pi-web.
- **Khi không có,** bản xem trước chỉ mở được trên chính máy tính đó.

**Chỉ xem trước những ứng dụng bạn tin cậy.** Nếu một ứng dụng bên cạnh cuộc trò chuyện liên tục chiếm bàn phím trong lúc bạn đang gõ ở chỗ khác, pi-web sẽ ngừng hiển thị nó và báo cho bạn biết. **Hiển thị lại** sẽ mở lại ứng dụng, nhưng những gì bạn đã gõ trong đó sẽ mất. Trước lúc đó, một hai chữ cái có thể đã lọt vào ứng dụng, và nếu ứng dụng chiếm bàn phím một cách chậm rãi thì pi-web không phát hiện được.

Bản xem trước không bao giờ công khai. pi-web không để ứng dụng tiếp cận mã token và thông tin đăng nhập của pi-web. [Tìm hiểu thêm về bảo mật](security.md)

## Những gì không hoạt động

- Ứng dụng trên [các máy khác](machines.md) của bạn và các phiên ở đó. Thay vào đó, hãy mở pi-web của máy đó.
- Trang tải nội dung từ một máy chủ thứ hai tại `localhost`, ví dụ một API ở cổng khác.
- Dịch vụ đăng nhập chỉ chuyển hướng về `localhost`.
- Tự động tải lại (live reload), nếu ứng dụng đặt một cổng cố định cho tính năng này. Nếu không thì vẫn hoạt động.

Mỗi ứng dụng có một địa chỉ riêng, với cổng trong khoảng từ 31420 đến 31519. Ứng dụng giữ nguyên địa chỉ đó, nên trình duyệt vẫn nhớ những gì ứng dụng đã lưu.
