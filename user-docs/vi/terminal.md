# Chuyển đổi giữa terminal và trình duyệt

pi-web và pi trong terminal dùng chung các tệp phiên. Bạn có thể bắt đầu ở một nơi và tiếp tục ở nơi còn lại.

## Từ terminal sang trình duyệt

Nhập một trong các lệnh sau vào pi:

| Lệnh | Tác dụng |
|---|---|
| `/web` | Mở phiên này trong trình duyệt. Qua SSH, lệnh sẽ hiển thị địa chỉ thay thế |
| `/remote` | Hiển thị mã để quét, nhằm mở phiên này trên [điện thoại của bạn](phone.md) |

Hoặc mở pi-web và chọn phiên ở thanh bên. Bạn sẽ thấy các tin nhắn mới từ terminal ngay khi chúng xuất hiện.

## Từ trình duyệt sang terminal

Chọn **Tiếp tục qua Terminal** trong menu phiên (**⋯**). Thao tác này sẽ sao chép một lệnh tương tự như sau, kèm theo ID của phiên:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Chạy lệnh này trên máy tính chứa phiên đó, bên trong thư mục dự án.

## Cùng một phiên ở cả hai nơi

Bạn có thể để mở cùng một phiên ở cả hai nơi:

- Khi pi-web thực thi, terminal sẽ hiển thị câu trả lời phía trên ô nhập liệu trong lúc nó đang được viết. Sau đó, các tin nhắn này cũng trở thành một phần của phiên trong terminal.
- Khi terminal thực thi, pi-web sẽ hiển thị tiến trình. Tin nhắn bạn gửi từ trình duyệt sẽ chờ trong hàng đợi cho đến khi lượt chạy đó hoàn tất.
- Nếu bạn gửi tin nhắn trong terminal khi pi-web đang trả lời, pi sẽ giữ lại nội dung bạn nhập trong trình soạn thảo và yêu cầu bạn chờ. Nhờ vậy, hai bên sẽ không ghi đè lên nhau.

`/refresh` trong pi giúp tải thủ công các tin nhắn từ trình duyệt nếu bạn cần.

Để tắt tính năng hiển thị câu trả lời trực tiếp trong terminal, hãy vào **Cài đặt → Tùy chọn máy khác → Hiển thị phiên chạy pi-web trực tiếp trong terminal**, hoặc khởi động pi với `--no-pi-web-live`.

## Quản lý pi-web từ pi

`/pi-web` hiển thị xem pi-web có đang chạy hay không, cùng với các địa chỉ của nó. Lệnh này có các lệnh con sau:

| Lệnh | Tác dụng |
|---|---|
| `/pi-web status` | Hiển thị trạng thái và các địa chỉ, kèm theo mã token |
| `/pi-web start`, `stop`, `restart` | Khởi động, dừng hoặc khởi động lại pi-web |
| `/pi-web install` | Cài đặt chương trình nếu npm chưa cài, hoặc nếu bản cài cũ hơn gói hiện tại. [Khi nào bạn cần lệnh này](install.md#with-npm-12) |
| `/pi-web update` | Cài đặt phiên bản mới nhất và khởi động lại |
| `/pi-web uninstall` | Hỏi xác nhận trước, rồi gỡ bỏ pi-web. [Những gì được giữ lại](install.md#uninstall) |
| `/pi-web token` | Hiển thị mã token truy cập |
| `/pi-web set-token TOKEN` | Đổi mã token, có hiệu lực sau khi khởi động lại |
| `/pi-web version`, `path` | Hiển thị phiên bản hoặc vị trí của chương trình |
| `/pi-web remote` | Tương tự như `/remote` |
