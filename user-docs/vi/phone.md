# Dùng pi trên điện thoại

Bạn có thể đọc và tiếp tục các phiên pi của mình từ điện thoại hoặc máy tính bảng. pi vẫn chạy trên máy tính của bạn. Điện thoại hiển thị trang do pi-web phục vụ, qua một kết nối riêng tư.

[![Trên điện thoại, mở một phiên từ danh sách, gửi một tin nhắn và các bước của câu trả lời hiện ra](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Thiết lập

1. **Cài [Tailscale](https://tailscale.com/download)** trên máy tính và điện thoại, rồi đăng nhập cùng một tài khoản trên cả hai. Tailscale kết nối các thiết bị của bạn với nhau, dù chúng ở đâu.
2. **Bật HTTPS** cho mạng của bạn, chỉ cần một lần: mở [trang DNS trong bảng quản trị Tailscale](https://login.tailscale.com/admin/dns), bật MagicDNS rồi bật HTTPS Certificates.
3. **Khởi động lại pi-web** để nó tìm thấy Tailscale: gõ `/pi-web restart` trong pi.
4. **Gõ `/remote` trong pi** và quét mã bằng camera điện thoại.

Mã này mở đúng phiên bạn đang dùng. Nó chứa mã token truy cập của bạn, nên đừng chia sẻ ảnh chụp mã. Điện thoại của bạn sẽ được giữ đăng nhập trong 30 ngày.

> Trên Linux, Tailscale có thể không cho pi-web công bố địa chỉ của nó. Chạy `sudo tailscale set --operator=$USER` một lần, rồi khởi động lại pi-web.

Còn vướng chỗ khác? Xem [Truy cập từ xa](remote-access.md).

## Thêm vào màn hình chính

Khi dùng như một ứng dụng, pi-web có biểu tượng riêng và chiếm toàn bộ màn hình.

- **iPhone và iPad:** mở pi-web trong Safari, chạm **Share**, rồi chọn **Add to Home Screen**.
- **Android:** mở pi-web trong Chrome, mở menu, rồi chọn **Add to Home screen** hoặc **Install app**.

## Nhận thông báo khi pi làm xong

Bật **Cài đặt → Thông báo → Thông báo khi phản hồi sẵn sàng**, và cho phép thông báo khi điện thoại hỏi. Nếu cài đặt này đã bật sẵn vì bạn bật nó từ thiết bị khác, hãy tắt rồi bật lại trên điện thoại.

- Tính năng này cần địa chỉ HTTPS của Tailscale, hoặc [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website). Địa chỉ `http://` thường không thể gửi thông báo đến điện thoại.
- Trên iPhone hoặc iPad, trước tiên hãy thêm pi-web, hoặc trang web đó, vào màn hình chính rồi bật cài đặt ở đó. Apple chỉ cho phép thông báo từ ứng dụng web nằm trên màn hình chính, từ iOS 16.4.
- **Khi có [nhiều máy](machines.md#notifications)**, thông báo áp dụng cho các phiên trên tất cả các máy và ghi rõ tên máy.
- Bạn cũng nhận được thông báo khi đang dùng pi-web, trừ khi bạn đang xem đúng phiên vừa xong.
- Khi nhiều phiên cùng xong, mỗi máy gửi một thông báo cho biết số phiên đã xong. Chạm vào để mở phiên mới nhất. Các lượt chạy theo lịch trình có thông báo riêng.
- Những phiên do [một phiên khác khởi động](manage-sessions.md#what-you-are-told) không gửi thông báo riêng cho từng phiên khi xong.
- Âm thanh thông báo phát tối đa 30 giây một lần.

Máy tính phải luôn thức. Laptop chuyển sang chế độ ngủ sẽ làm pi tạm dừng, và pi-web cũng vậy.

## Những điểm khác trên màn hình nhỏ

- Thanh bên chứa dự án và phiên được mở bằng nút ở góc trên bên trái.
- Các bước của một lượt chạy mở ra trong một bảng trượt từ dưới lên.
- Khi mở một phiên, bàn phím vẫn đóng để bạn đọc. Chạm vào ô nhập tin nhắn để viết. Nếu muốn con trỏ nằm sẵn ở đó, hãy bật **Cài đặt → Hiển thị phiên → Đặt con trỏ vào ô nhập tin nhắn trên điện thoại và máy tính bảng**.
- Phím `Enter` trên bàn phím điện thoại sẽ xuống dòng. Chạm vào mũi tên để gửi. Khi pi đang làm việc, tin nhắn được đưa vào hàng đợi; chạm vào mũi tên trên dòng tin nhắn đó để gửi nó vào lượt chạy hiện tại.
- [Terminal](browser-terminal.md), phiên bản và bản cập nhật nằm trong menu phiên (**⋯**).

Khi bạn mở lại pi-web, nó hiển thị phiên bạn dùng gần đây nhất trên thiết bị đó. Nếu phiên đó không còn, nó hiển thị phiên mới nhất. Tin nhắn bạn chưa gửi vẫn còn trong ô nhập.

Trên máy tính bảng xoay ngang, bạn sẽ có bố cục như trên máy tính, với thanh bên nằm cạnh khung trò chuyện.

![pi-web trên máy tính bảng xoay ngang: thanh bên ở bên trái, và một câu hỏi từ pi kèm hai câu trả lời để chọn](../assets/media/ipad-dark.webp)

## Tiếp theo

- [Trò chuyện với pi](chat.md): hình ảnh, lệnh và đổi hướng khi pi đang làm việc
- [Nhiều máy](machines.md): tất cả máy tính của bạn trong một ứng dụng
