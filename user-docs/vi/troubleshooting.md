# Khắc phục các lỗi thường gặp

Hãy bắt đầu bằng lệnh này trong pi. Lệnh cho biết pi-web có đang chạy không, và các địa chỉ của nó:

```text
/pi-web status
```

Log thường cho biết nguyên nhân:

| Hệ thống | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` và `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux, cài đặt bằng lệnh trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website) | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | Không có. Chạy `~/.pi/agent/bin/pi-web.exe` trong terminal để xem thông báo |

Nếu pi hoặc một tiện ích mở rộng của nó báo lỗi, log chỉ ghi thao tác nào bị lỗi, không ghi nội dung thông báo lỗi, vì nội dung đó có thể chứa khóa. Bạn có thể xem thông báo trong phiên trên pi-web, hoặc mở pi trong terminal tại thư mục của phiên.

## Không mở được trang

- **pi-web không chạy:** gõ `/pi-web start`.
- **"không tìm thấy thư mục sessions":** bạn đang dùng beta.59 trở về trước, và pi chưa lưu phiên nào trên máy tính này. Hãy cập nhật pi-web, hoặc chạy `pi`, gửi một tin nhắn, rồi khởi động lại pi-web.
- **"PI_CODING_AGENT_DIR là …, đây không phải thư mục mà pi-web dùng được":** thư mục trong thiết lập này không tồn tại. Nếu thiết lập đúng, hãy chạy pi một lần với thiết lập đó, hoặc tạo thư mục. Nếu sai, hãy sửa trong `~/.config/pi-web/env`. Ghi đường dẫn đầy đủ vào đó, không dùng `~`. Sau đó khởi động lại pi-web.
- **Trình cài đặt báo "đã được cài đặt, nhưng chưa phản hồi":** chương trình đã có, nhưng pi-web không phản hồi trong lúc trình cài đặt chờ. Hãy mở trang thêm một lần nữa. Nếu vẫn không mở được, hãy xem log ở trên. Trên Windows, chạy lệnh mà trình cài đặt hiển thị: khi đó bạn sẽ thấy các thông báo ngay trong cửa sổ ấy.
- **Trình cài đặt báo "không có gì khởi động nó trên máy tính này":** bản Linux này không chạy systemd cho người dùng của bạn. Hãy khởi động pi-web bằng lệnh mà trình cài đặt hiển thị. pi-web sẽ không tự khởi động lại khi bạn đăng nhập.
- **Chương trình khác đang dùng cổng 31415:** [đổi cổng](configuration.md#change-the-port).

## Trang yêu cầu mã token

Gõ `/pi-web token` trong pi và nhập mã hiện ra. Trình cài đặt tạo sẵn một mã token để các thiết bị khác có thể kết nối.

## "pi-web này đang chạy mà không có mã token"

Bạn đã mở pi-web qua Tailscale hoặc proxy, nhưng pi-web không có mã token. Trong pi trên máy tính đó, gõ `/pi-web set-token` kèm một chuỗi ngẫu nhiên dài do bạn tự đặt, rồi gõ `/pi-web restart`.

## "pi-web không biết địa chỉ này"

pi-web đang chạy mà không có mã token, và bạn mở nó bằng một tên mà nó không biết, chẳng hạn `mini.lan`. Nếu dùng `--insecure`, hãy truy cập bằng địa chỉ IP của máy tính. Nếu không dùng, hãy mở `http://localhost:31415` ngay trên máy tính đó. Muốn dùng tên bất kỳ, hãy đặt mã token như mô tả ở trên.

## Dùng sau proxy thì không gửi được tin nhắn

pi-web mở được, nhưng từ chối mã token bạn nhập, tin nhắn, lệnh `!`, phiên mới và các thay đổi cài đặt. Danh sách mô hình và git cũng có thể bị lỗi. Proxy của bạn phải chuyển tiếp đúng địa chỉ đã dùng để gọi đến nó: header `Host`, kèm cả cổng. Trong nginx, đó là `proxy_set_header Host $http_host;`.

## Một con mèo che mất trang

Đó là Mèo gác cổng, nhắc bạn nghỉ giải lao và đi ngủ. pi vẫn tiếp tục làm việc. Bạn có thể tắt nó hoặc đổi giờ trong **Cài đặt → Mèo gác cổng**. Con mèo chỉ che các phiên, nên bạn có thể mở thẳng `http://127.0.0.1:31415/settings?section=catGatekeeper`. Hoặc chạy:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Điện thoại không mở được địa chỉ

1. Tailscale đã bật và kết nối trên cả hai thiết bị chưa?
2. Chạy `tailscale serve status` trong terminal trên máy tính. Kết quả có liệt kê cổng 31415 không? Nếu không, gõ `/pi-web restart` trong pi rồi kiểm tra lại. Chỉ riêng việc địa chỉ có trong `/pi-web status` không chứng minh là địa chỉ đó hoạt động.
3. Vẫn không có? Kiểm tra xem MagicDNS và HTTPS đã được bật trong [cài đặt Tailscale](https://login.tailscale.com/admin/dns) chưa.
4. Trên Linux, chạy `sudo tailscale set --operator=$USER` một lần, rồi khởi động lại pi-web.
5. Máy tính có đang thức không?

## Không nhận được thông báo

- **Cài đặt → Thông báo** đã bật chưa, và bạn đã cho phép thông báo trong trình duyệt chưa?
- Điện thoại cần địa chỉ HTTPS từ Tailscale. Trên iPhone hoặc iPad, pi-web còn phải được thêm vào màn hình chính.
- Khi bạn đang xem đúng phiên vừa chạy xong, bạn chỉ nghe âm thanh chứ không có thông báo. Nếu đang ở chỗ khác trong pi-web, bạn sẽ nhận được thông báo.
- Có thông báo nhưng không có âm thanh? Âm thanh chỉ phát tối đa một lần mỗi 30 giây.
- Không nhận được gì từ máy khác? Hãy cập nhật pi-web trên máy đó và trên máy này. Nếu mất kết nối, thông báo có thể đến muộn tối đa 5 phút. Quá thời gian đó thì thông báo bị bỏ qua.

## "pi không nhận tin nhắn vừa rồi"

Dòng này ở phía trên ô nhập tin nhắn cho biết pi nói gì về sự cố, ví dụ như thiếu thông tin đăng nhập. Hãy xử lý sự cố rồi gửi lại tin nhắn. Dòng này sẽ biến mất khi bạn gửi tin nhắn tiếp theo. Hãy xem kỹ nội dung trước khi đăng nó lên đâu đó: nó có thể chứa khóa.

## Thiếu một mô hình

Nếu mô hình dùng được với pi trong terminal nhưng không dùng được trong pi-web, có thể thông tin đăng nhập của nó là một biến trong `~/.zshrc` hoặc `~/.bashrc`. pi-web khởi động lúc đăng nhập không đọc các tệp đó. Hãy đặt biến đó vào cả `~/.config/pi-web/env`, ví dụ:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Sau đó gõ `/pi-web restart` trong pi. Việc này sẽ dừng các lượt chạy do pi-web khởi động. Nếu sau này bạn đổi biến, hãy đổi ở cả hai nơi.

**Nếu mô hình được thêm bởi một tiện ích mở rộng của pi,** tiện ích đó có thể cần một chương trình, chẳng hạn `claude`. pi-web phải tìm được chương trình đó:

- Từ beta.64 trở đi, pi-web tìm cả trong `~/.local/bin`, và trên Windows là cả trong `%APPDATA%\npm`. Với phiên bản cũ hơn trên Windows, đây có thể là lý do không tìm thấy `claude`. Hãy cập nhật pi-web.
- Nếu chương trình nằm ở thư mục khác, thêm thư mục đó vào `PATH` trong `~/.config/pi-web/env`, rồi gõ `/pi-web restart` trong pi.
- Kiểm tra xem bạn đã đăng nhập vào chương trình đó chưa. Sau đó tải lại danh sách bằng nút ở đầu menu mô hình.

## Đọc được phiên nhưng không nhắn được

Thư mục của phiên không còn tồn tại, nên pi không thể làm việc ở đó. Hãy tạo lại thư mục để tiếp tục phiên.

## Thiếu một phiên

- Dự án của phiên có thể đang bị ẩn: mở **Quản lý dự án** và xem bộ lọc.
- Phiên có thể nằm trong mục **Lưu trữ** ở cuối thanh bên.
- Nếu bạn lưu các phiên ở nơi khác, xem [Tệp môi trường](configuration.md#environment-file).

## Không có nút terminal

- Nút có thể đã bị tắt trong **Cài đặt → Terminal**.
- Phiên trên máy khác không có terminal. Hãy mở pi-web của máy đó.
- Trên điện thoại, và trên máy tính bảng ở chế độ dọc, nút nằm trong menu của phiên (**⋯**).

## Thẻ thứ ba không tải được

Qua `http://127.0.0.1`, trình duyệt chỉ mở được vài kết nối cùng lúc, và thẻ nào cũng giữ một số kết nối. Hãy đóng bớt một thẻ, hoặc dùng địa chỉ HTTPS từ Tailscale, địa chỉ này không bị giới hạn như vậy.

## Cài xong mà không có pi-web hoặc vẫn là bản cũ

pi báo "Installed", nhưng không có pi-web, hoặc cập nhật xong vẫn là phiên bản cũ. npm 12 không chạy trình cài đặt của gói cho đến khi bạn cho phép. Hãy chạy pi trong terminal và gõ:

```text
/pi-web install
```

Nếu pi không biết lệnh này, gói của bạn là beta.48 trở về trước. [Hãy dùng các lệnh này thay thế](install.md#with-npm-12)

## Cập nhật thất bại với thông báo "pi-web này chạy từ"

pi-web chỉ cập nhật được chương trình đi kèm gói pi. Bản của bạn được cài theo cách khác, ví dụ bằng script dành cho việc cài đặt không cần pi. Hãy cập nhật theo đúng cách đó: [chạy lại script](install.md#install-without-the-pi-package).

## Cài đặt thất bại với lỗi ENOTEMPTY

npm còn để lại các thư mục từ lần cài trước. Xóa chúng rồi cài lại:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Vấn đề khác

Hãy nhờ [một AI xem giúp](llm-debug.md), hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9), hoặc [tạo issue](https://github.com/ygncode/pi-web/issues) kèm phiên bản của bạn (`/pi-web version`), hệ điều hành và các dòng trong log. Log từ beta.49 trở về trước có thể chứa thông báo lỗi có khóa bên trong, nên hãy xem kỹ chúng trước khi gửi.
