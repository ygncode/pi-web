# Khắc phục các sự cố thường gặp

Hãy bắt đầu với lệnh này trong pi. Lệnh này cho biết pi-web có đang chạy không và các địa chỉ của nó:

```text
/pi-web status
```

Nhật ký thường cho biết nguyên nhân:

| Hệ thống | Nhật ký |
|---|---|
| macOS | `/tmp/pi-web.error.log` và `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Không có. Chạy `~/.pi/agent/bin/pi-web.exe` trong terminal để xem các thông báo |

## Trang không mở được

- **pi-web không chạy:** gõ `/pi-web start`.
- **"sessions directory not found":** pi chưa lưu phiên nào trên máy này. Hãy mở `pi`, gửi một tin nhắn rồi khởi động lại pi-web.
- **Một chương trình khác đang dùng cổng 31415:** [đổi cổng](configuration.md#change-the-port).

## Trang yêu cầu mã token

Gõ `/pi-web token` trong pi và nhập mã hiển thị ra. Trình cài đặt tạo ra mã token để các thiết bị khác có thể kết nối.

## Có một con mèo che kín trang

Đó là Mèo gác cổng, tính năng nhắc bạn nghỉ ngơi và đi ngủ. pi vẫn tiếp tục làm việc. Bạn có thể tắt hoặc đổi khung giờ trong **Cài đặt → Mèo gác cổng**. Mèo chỉ che các phiên, nên bạn có thể mở trực tiếp `http://127.0.0.1:31415/settings?section=catGatekeeper`. Hoặc chạy:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Điện thoại của tôi không mở được địa chỉ

1. Tailscale đã bật và kết nối trên cả hai thiết bị chưa?
2. Chạy `tailscale serve status` trong terminal trên máy tính. Kết quả có liệt kê cổng 31415 không? Nếu không, hãy gõ `/pi-web restart` trong pi rồi kiểm tra lại. Chỉ riêng địa chỉ trong `/pi-web status` chưa đủ chứng minh nó đang hoạt động.
3. Vẫn chưa thấy? Hãy kiểm tra xem MagicDNS và HTTPS đã được bật trong [cài đặt Tailscale](https://login.tailscale.com/admin/dns) chưa.
4. Trên Linux, chạy `sudo tailscale set --operator=$USER` một lần, rồi khởi động lại pi-web.
5. Máy tính có đang bật (không ở chế độ ngủ) không?

## Không nhận được thông báo

- **Cài đặt → Thông báo** đã bật chưa, và bạn đã cho phép thông báo trên trình duyệt chưa?
- Điện thoại cần địa chỉ HTTPS từ Tailscale. Trên iPhone hoặc iPad, pi-web cũng phải được thêm vào màn hình chính.
- Khi bạn đang xem pi-web, sẽ có âm thanh nhưng không hiện thông báo.

## Thiếu một mô hình

Nếu mô hình đó hoạt động trong pi trên terminal nhưng không có trong pi-web, có thể thông tin đăng nhập của nó là một biến trong `~/.zshrc` hoặc `~/.bashrc`. Khi pi-web khởi động cùng lúc đăng nhập, nó không đọc các tệp đó. Hãy thêm biến này vào `~/.config/pi-web/env`, ví dụ:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Sau đó gõ `/pi-web restart` trong pi. Việc này sẽ dừng các lượt chạy do pi-web khởi chạy. Nếu sau này bạn thay đổi biến, hãy sửa ở cả hai nơi.

## Tôi có thể đọc một phiên nhưng không thể viết vào đó

Thư mục của phiên không còn tồn tại nữa, nên pi không thể làm việc ở đó. Hãy tạo lại thư mục đó để tiếp tục phiên.

## Thiếu một phiên

- Dự án của phiên có thể đang bị ẩn: mở **Quản lý dự án** và kiểm tra bộ lọc.
- Phiên có thể đang nằm trong **Lưu trữ** ở cuối thanh bên.
- Nếu bạn lưu các phiên ở nơi khác, xem [Tệp môi trường](configuration.md#environment-file).

## Tab thứ ba không tải được

Qua `http://127.0.0.1`, trình duyệt chỉ mở được một vài kết nối cùng lúc, và mỗi tab lại giữ một số kết nối. Hãy đóng bớt một tab, hoặc dùng địa chỉ HTTPS từ Tailscale vì địa chỉ này không có giới hạn đó.

## Sau khi cài đặt vẫn không có pi-web hoặc vẫn là bản cũ

pi báo "Installed", nhưng không thấy pi-web, hoặc vẫn là phiên bản cũ sau khi cập nhật. npm 12 không chạy trình cài đặt của gói cho đến khi bạn cho phép. Hãy mở pi trong terminal và gõ:

```text
/pi-web install
```

Nếu lệnh đó không được nhận diện, gói của bạn là bản beta.48 hoặc cũ hơn. [Hãy dùng các lệnh này thay thế](install.md#with-npm-12)

## Cập nhật thất bại với lỗi "this pi-web runs from"

pi-web chỉ có thể cập nhật chương trình đi kèm với gói pi. Bản của bạn được cài theo cách khác, ví dụ bằng script cài đặt không dùng pi. Hãy cập nhật theo đúng cách đó: [chạy lại script](install.md#install-without-the-pi-package).

## Cài đặt thất bại với lỗi ENOTEMPTY

npm còn để lại các thư mục từ lần thử trước. Hãy xóa chúng và cài lại:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Sự cố khác

Hãy để [AI xem giúp](llm-debug.md), hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9), hoặc [mở một issue](https://github.com/ygncode/pi-web/issues) kèm theo phiên bản của bạn (`/pi-web version`), hệ thống đang dùng và các dòng từ nhật ký.
