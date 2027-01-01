# Khắc phục các sự cố thường gặp

Hãy bắt đầu bằng lệnh này trong pi. Lệnh cho biết pi-web có đang chạy không và các địa chỉ của nó:

```text
/pi-web status
```

Nhật ký thường chỉ rõ nguyên nhân:

| Hệ thống | Nhật ký |
|---|---|
| macOS | `/tmp/pi-web.error.log` và `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Không có. Khởi động `~/.pi/agent/bin/pi-web.exe` trong terminal để xem các thông báo |

Nếu pi hoặc một tiện ích mở rộng của pi báo lỗi, nhật ký chỉ ghi phần nào bị lỗi chứ không ghi nội dung thông báo lỗi, vì nội dung đó có thể chứa khóa. Bạn có thể xem thông báo lỗi trong phiên trên pi-web, hoặc khởi động pi trong terminal tại thư mục của phiên.

## Trang không mở được

- **pi-web không chạy:** gõ `/pi-web start`.
- **"sessions directory not found":** đây là bản beta.59 trở về trước, và pi chưa lưu phiên nào trên máy tính này. Hãy cập nhật pi-web, hoặc khởi động `pi`, gửi một tin nhắn rồi khởi động lại pi-web.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** thư mục trong thiết lập này không tồn tại. Nếu thiết lập đúng, hãy khởi động pi một lần với thiết lập đó, hoặc tạo thư mục. Nếu không, hãy sửa lại trong `~/.config/pi-web/env`. Sau đó khởi động lại pi-web.
- **Trình cài đặt báo "is installed, but it does not answer yet":** chương trình đã có, nhưng pi-web chưa phản hồi trong lúc trình cài đặt chờ. Hãy mở lại trang một lần nữa. Nếu vẫn không mở được, hãy xem nhật ký nêu ở trên. Trên Windows, hãy chạy lệnh mà trình cài đặt hiển thị: bạn sẽ thấy các thông báo trong cửa sổ đó.
- **Trình cài đặt báo "nothing starts it on this computer":** hệ thống Linux này không chạy systemd cho người dùng của bạn. Hãy khởi động pi-web bằng lệnh mà trình cài đặt hiển thị. pi-web sẽ không tự khởi động lại khi bạn đăng nhập.
- **Một chương trình khác đang dùng cổng 31415:** [đổi cổng](configuration.md#change-the-port).

## pi-web yêu cầu mã token

Gõ `/pi-web token` trong pi rồi nhập mã được hiển thị. Trình cài đặt tạo mã token để các thiết bị khác có thể kết nối.

## "pi-web này đang chạy mà không có mã token"

Bạn đã mở pi-web qua Tailscale hoặc proxy, nhưng pi-web không có mã token. Trong pi trên máy tính đó, gõ `/pi-web set-token` kèm một chuỗi ngẫu nhiên dài do bạn tự đặt, rồi gõ `/pi-web restart`.

## "pi-web không nhận ra địa chỉ này"

pi-web đang chạy mà không có mã token, và bạn đã mở nó bằng một tên mà nó không biết, chẳng hạn `mini.lan`. Nếu dùng `--insecure`, hãy dùng địa chỉ IP của máy tính. Nếu không, hãy mở `http://localhost:31415` ngay trên máy tính đó. Để dùng tên bất kỳ, hãy đặt mã token như mô tả ở trên.

## Không gửi được tin nhắn khi dùng proxy

pi-web mở được, nhưng từ chối mã token bạn nhập, tin nhắn, lệnh `!`, phiên mới và các thay đổi cài đặt. Danh sách mô hình và git cũng có thể bị lỗi. Proxy của bạn phải chuyển tiếp địa chỉ mà nó được gọi tới: header `Host`, kèm theo cổng. Trong nginx, đó là `proxy_set_header Host $http_host;`.

## Một con mèo che kín trang

Đó là Mèo gác cổng, tính năng nhắc bạn nghỉ giải lao và đi ngủ. pi vẫn tiếp tục làm việc. Hãy tắt tính năng này hoặc đổi thời gian trong **Cài đặt → Mèo gác cổng**. Con mèo chỉ che các phiên, nên bạn có thể mở trực tiếp `http://127.0.0.1:31415/settings?section=catGatekeeper`. Hoặc chạy:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Điện thoại của tôi không mở được địa chỉ

1. Tailscale đã bật và kết nối trên cả hai thiết bị chưa?
2. Chạy `tailscale serve status` trong terminal trên máy tính. Kết quả có cổng 31415 không? Nếu không, gõ `/pi-web restart` trong pi rồi kiểm tra lại. Chỉ riêng việc có địa chỉ trong `/pi-web status` không chứng tỏ địa chỉ đó hoạt động.
3. Vẫn chưa có? Hãy kiểm tra xem MagicDNS và HTTPS đã được bật trong [cài đặt Tailscale](https://login.tailscale.com/admin/dns) chưa.
4. Trên Linux, chạy `sudo tailscale set --operator=$USER` một lần rồi khởi động lại pi-web.
5. Máy tính có đang thức không?

## Không nhận được thông báo

- **Cài đặt → Thông báo** đã bật chưa, và bạn đã cho phép thông báo trong trình duyệt chưa?
- Điện thoại cần địa chỉ HTTPS từ Tailscale. Trên iPhone hoặc iPad, pi-web còn phải có trên màn hình chính.
- Khi bạn đang xem đúng phiên vừa hoàn tất, sẽ có âm thanh nhưng không có thông báo. Ở bất kỳ nơi nào khác trong pi-web, bạn sẽ nhận được thông báo.
- Có thông báo nhưng không có âm thanh? Âm thanh chỉ phát tối đa một lần mỗi 30 giây.
- Không nhận được gì từ một máy khác? Hãy cập nhật pi-web trên máy đó và trên máy này. Nếu bị mất kết nối, thông báo có thể đến trễ tối đa 5 phút. Quá thời gian đó, thông báo sẽ bị bỏ qua.

## "pi không nhận tin nhắn cuối cùng"

Dòng này nằm phía trên ô nhập tin nhắn, cho biết pi nói gì về sự cố, chẳng hạn như thiếu thông tin đăng nhập. Hãy xử lý sự cố đó rồi gửi lại tin nhắn. Dòng này sẽ biến mất khi có tin nhắn tiếp theo. Hãy đọc kỹ trước khi đăng nó lên đâu đó: nó có thể chứa khóa.

## Thiếu một mô hình

Nếu mô hình hoạt động với pi trong terminal nhưng không hoạt động trong pi-web, thông tin xác thực của nó có lẽ là một biến trong `~/.zshrc` hoặc `~/.bashrc`. Khi pi-web tự khởi động lúc đăng nhập, nó không đọc các tệp đó. Hãy đặt biến này vào cả `~/.config/pi-web/env`, ví dụ:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Sau đó gõ `/pi-web restart` trong pi. Lệnh này sẽ dừng các lượt thực thi mà pi-web đã bắt đầu. Nếu sau này bạn thay đổi biến, hãy thay đổi ở cả hai nơi.

## Tôi đọc được phiên nhưng không viết vào được

Thư mục của phiên không còn tồn tại nên pi không thể làm việc ở đó. Hãy tạo lại thư mục để tiếp tục phiên.

## Thiếu một phiên

- Dự án của phiên có thể đang bị ẩn: mở **Quản lý dự án** và kiểm tra bộ lọc.
- Phiên có thể nằm trong **Lưu trữ** ở cuối thanh bên.
- Nếu bạn lưu các phiên ở nơi khác, hãy xem [Tệp môi trường](configuration.md#environment-file).

## Không có nút terminal

- Nút này có thể đã bị tắt trong **Cài đặt → Terminal**.
- Phiên trên máy khác không có terminal. Hãy mở pi-web của máy đó.
- Trên điện thoại, và trên máy tính bảng ở chế độ dọc, nút này nằm trong menu của phiên (**⋯**).

## Thẻ thứ ba không tải được

Qua `http://127.0.0.1`, trình duyệt chỉ mở vài kết nối cùng lúc, và mỗi thẻ luôn giữ một số kết nối. Hãy đóng bớt một thẻ, hoặc dùng địa chỉ HTTPS từ Tailscale vì địa chỉ này không có giới hạn đó.

## Sau khi cài đặt, pi-web không có hoặc vẫn là bản cũ

pi báo "Installed", nhưng không có pi-web, hoặc vẫn là phiên bản cũ sau khi cập nhật. npm 12 không chạy trình cài đặt của một gói cho đến khi bạn phê duyệt. Hãy khởi động pi trong terminal rồi gõ:

```text
/pi-web install
```

Nếu pi không nhận ra lệnh đó, gói của bạn là bản beta.48 trở về trước. [Hãy dùng các lệnh này thay thế](install.md#with-npm-12)

## Cập nhật thất bại với thông báo "this pi-web runs from"

pi-web chỉ có thể cập nhật chương trình đi kèm gói pi. Bản của bạn được cài theo cách khác, chẳng hạn bằng script dành cho việc cài đặt không có pi. Hãy cập nhật theo đúng cách đó: [chạy lại script](install.md#install-without-the-pi-package).

## Cài đặt thất bại với lỗi ENOTEMPTY

npm đã để lại các thư mục từ lần thử trước. Hãy xóa chúng rồi cài đặt lại:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Sự cố khác

Hãy [để AI xem giúp](llm-debug.md), hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9), hoặc [tạo một issue](https://github.com/ygncode/pi-web/issues) kèm phiên bản của bạn (`/pi-web version`), hệ thống bạn dùng và các dòng trong nhật ký. Nhật ký từ bản beta.49 trở về trước có thể có thông báo lỗi chứa khóa, vì vậy hãy đọc kỹ các dòng đó trước khi gửi.
