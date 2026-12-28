# Chuyển giữa terminal và trình duyệt

pi-web và pi trong terminal dùng chung các tệp phiên. Bạn có thể bắt đầu ở một bên rồi làm tiếp ở bên kia.

## Từ terminal sang trình duyệt

Gõ một trong các lệnh sau trong pi:

| Lệnh | Tác dụng |
|---|---|
| `/web` | Mở phiên này trong trình duyệt. Nếu dùng qua SSH thì hiển thị địa chỉ |
| `/remote` | Hiện mã để quét, giúp mở phiên này trên [điện thoại của bạn](phone.md) |

Hoặc mở pi-web rồi chọn phiên ở thanh bên. Tin nhắn mới từ terminal sẽ hiện ra ngay khi đến.

## Từ trình duyệt sang terminal

Chọn **Tiếp tục qua Terminal** trong menu phiên (**⋯**). Thao tác này sao chép một lệnh như dưới đây, kèm ID của phiên:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Chạy lệnh đó trên máy tính đang lưu phiên, trong thư mục dự án.

## Cùng một phiên ở cả hai nơi

Bạn có thể để một phiên mở ở cả hai nơi:

- Khi pi-web chạy phiên, terminal hiển thị câu trả lời ngay phía trên ô nhập trong lúc nó đang được viết. Sau đó các tin nhắn cũng thuộc về phiên trong terminal.
- Khi terminal chạy phiên, pi-web hiển thị tiến độ. Tin nhắn bạn gửi từ trình duyệt sẽ nằm trong hàng đợi cho đến khi lượt chạy đó xong.
- Nếu bạn gửi tin nhắn trong terminal khi pi-web đang trả lời, pi giữ nguyên nội dung trong trình soạn thảo và yêu cầu bạn chờ. Nhờ vậy hai bên không ghi đè lên nhau.

Khi cần, lệnh `/refresh` trong pi sẽ tải thủ công các tin nhắn từ trình duyệt.

Để tắt câu trả lời trực tiếp trong terminal, dùng **Cài đặt → Tùy chọn máy khác → Hiển thị phiên chạy pi-web trực tiếp trong terminal**, hoặc khởi động pi với `--no-pi-web-live`.

## Quản lý pi-web từ pi

`/pi-web` cho biết pi-web có đang chạy không và các địa chỉ của nó. Lệnh này có các lệnh con sau:

| Lệnh | Tác dụng |
|---|---|
| `/pi-web status` | Hiển thị trạng thái và các địa chỉ, kèm mã token |
| `/pi-web start`, `stop`, `restart` | Khởi động, dừng hoặc khởi động lại pi-web |
| `/pi-web update` | Cài phiên bản mới nhất và khởi động lại |
| `/pi-web token` | Hiển thị mã token truy cập |
| `/pi-web set-token TOKEN` | Đổi mã token, có hiệu lực sau khi khởi động lại |
| `/pi-web version`, `path` | Hiển thị phiên bản, hoặc vị trí của chương trình |
| `/pi-web remote` | Giống `/remote` |
