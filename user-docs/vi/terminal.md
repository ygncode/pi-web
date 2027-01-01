# Chuyển đổi giữa terminal và trình duyệt

pi-web và pi trong terminal dùng chung các tệp phiên. Bạn có thể bắt đầu ở nơi này và tiếp tục ở nơi kia.

> Bạn đang tìm shell ngay trong pi-web? Xem [Dùng terminal trong trình duyệt](browser-terminal.md).

## Từ terminal sang trình duyệt

Gõ một trong các lệnh sau trong pi:

| Lệnh | Tác dụng |
|---|---|
| `/web` | Mở phiên này trong trình duyệt. Qua SSH, lệnh sẽ hiển thị địa chỉ thay vì mở trình duyệt |
| `/remote` | Hiển thị mã để quét, giúp mở phiên này trên [điện thoại của bạn](phone.md) |

Hoặc mở pi-web và chọn phiên trong thanh bên. Bạn sẽ thấy tin nhắn mới từ terminal ngay khi chúng đến.

## Từ trình duyệt sang terminal

Chọn **Tiếp tục qua Terminal** trong menu của phiên (**⋯**). Thao tác này sao chép một lệnh như dưới đây, kèm ID của phiên:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Chạy lệnh đó trên máy tính có phiên này, trong thư mục dự án.

## Cùng một phiên ở cả hai nơi

Bạn có thể để một phiên mở ở cả hai nơi:

- Khi pi-web đang chạy phiên, terminal hiển thị câu trả lời phía trên ô nhập trong lúc nó được viết ra. Sau đó, các tin nhắn cũng trở thành một phần của phiên trong terminal.
- Khi terminal đang chạy phiên, pi-web hiển thị tiến trình. Tin nhắn bạn gửi từ trình duyệt sẽ nằm trong hàng đợi cho đến khi phiên chạy đó kết thúc.
- Nếu bạn gửi tin nhắn trong terminal khi pi-web đang trả lời, pi giữ lại nội dung của bạn trong trình soạn thảo và yêu cầu bạn chờ. Nhờ vậy, hai bên không ghi đè lên nhau.

Nếu có lúc cần, bạn có thể dùng `/refresh` trong pi để tải thủ công các tin nhắn từ trình duyệt.

Để tắt câu trả lời trực tiếp trong terminal, dùng **Cài đặt → Tùy chọn máy khác → Hiển thị phiên chạy pi-web trực tiếp trong terminal**, hoặc khởi động pi với `--no-pi-web-live`.

## Quản lý pi-web từ pi

`/pi-web` cho biết pi-web có đang chạy không, cùng các địa chỉ của nó. Lệnh này có các lệnh con sau:

| Lệnh | Tác dụng |
|---|---|
| `/pi-web status` | Hiển thị trạng thái và các địa chỉ, kèm mã token |
| `/pi-web start`, `stop`, `restart` | Khởi động, dừng hoặc khởi động lại pi-web |
| `/pi-web install` | Cài đặt chương trình nếu npm chưa cài, hoặc nếu chương trình cũ hơn gói. [Khi nào bạn cần lệnh này](install.md#with-npm-12) |
| `/pi-web update` | Cài đặt phiên bản mới nhất và khởi động lại mà không hỏi trước |
| `/pi-web uninstall` | Hỏi trước, rồi gỡ pi-web. [Những gì được giữ lại](install.md#uninstall) |
| `/pi-web token` | Hiển thị mã token truy cập |
| `/pi-web set-token TOKEN` | Đổi mã token, có hiệu lực sau khi khởi động lại |
| `/pi-web version`, `path` | Hiển thị phiên bản, hoặc vị trí của chương trình |
| `/pi-web remote` | Giống như `/remote` |
