# Khắc phục các lỗi thường gặp

Hãy bắt đầu bằng lệnh này trong pi. Nó cho biết pi-web có đang chạy không và các địa chỉ của pi-web:

```text
/pi-web status
```

Log thường cho biết nguyên nhân:

| Hệ thống | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` và `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Không có. Chạy `~/.pi/agent/bin/pi-web.exe` trong terminal để xem các thông báo |

Nếu pi hoặc một extension của pi báo lỗi, log chỉ cho biết cái gì bị lỗi chứ không ghi nội dung thông báo lỗi, vì thông báo đó có thể chứa key. Bạn xem thông báo trong phiên trên pi-web, hoặc chạy pi trong terminal tại thư mục của phiên đó.

## Trang không mở được

- **pi-web không chạy:** gõ `/pi-web start`.
- **"không tìm thấy thư mục sessions":** bạn đang dùng beta.59 hoặc cũ hơn, và pi chưa lưu phiên nào trên máy tính này. Hãy cập nhật pi-web, hoặc chạy `pi`, gửi một tin nhắn, rồi khởi động lại pi-web.
- **"PI_CODING_AGENT_DIR là …, đây không phải thư mục mà pi-web dùng được":** thư mục trong thiết lập này không tồn tại. Nếu thiết lập đúng, hãy chạy pi một lần với nó, hoặc tạo thư mục đó. Nếu sai, hãy sửa trong `~/.config/pi-web/env`. Sau đó khởi động lại pi-web.
- **Trình cài đặt báo "đã được cài, nhưng chưa phản hồi":** chương trình đã có, nhưng pi-web không phản hồi trong lúc trình cài đặt chờ. Hãy mở trang lại lần nữa. Nếu vẫn không mở được, hãy xem log ở trên. Trên Windows, chạy lệnh mà trình cài đặt hiển thị: khi đó bạn sẽ thấy các thông báo ngay trong cửa sổ ấy.
- **Trình cài đặt báo "không có gì khởi động nó trên máy tính này":** máy Linux này không chạy systemd cho người dùng của bạn. Hãy khởi động pi-web bằng lệnh mà trình cài đặt hiển thị. pi-web sẽ không tự chạy lại khi bạn đăng nhập.
- **Chương trình khác đang dùng cổng 31415:** [đổi cổng](configuration.md#change-the-port).

## Trang yêu cầu mã token

Gõ `/pi-web token` trong pi rồi nhập mã hiện ra. Trình cài đặt tạo sẵn mã token để các thiết bị khác có thể kết nối.

## "pi-web này đang chạy mà không có mã token"

Bạn đã mở pi-web qua Tailscale hoặc proxy, nhưng pi-web chưa có mã token. Trong pi trên máy tính đó, gõ `/pi-web set-token` kèm một chuỗi dài ngẫu nhiên do bạn tự đặt, rồi gõ `/pi-web restart`.

## "pi-web không biết địa chỉ này"

pi-web đang chạy mà không có mã token, và bạn mở nó bằng một tên mà nó không biết, ví dụ `mini.lan`. Nếu dùng `--insecure`, hãy dùng địa chỉ IP của máy tính. Nếu không dùng, hãy mở `http://localhost:31415` ngay trên máy tính đó. Muốn dùng tên bất kỳ thì đặt mã token như mô tả ở trên.

## Dùng sau proxy thì không gửi được tin nhắn

pi-web vẫn mở được, nhưng nó từ chối mã token bạn nhập, tin nhắn, lệnh `!`, phiên mới và các thay đổi cài đặt. Danh sách model và git cũng có thể bị lỗi. Proxy của bạn phải chuyển tiếp đúng địa chỉ mà nó được gọi tới: header `Host`, kèm cả cổng. Trong nginx, đó là `proxy_set_header Host $http_host;`.

## Một con mèo che mất trang

Đó là Mèo gác cổng, nó nhắc bạn nghỉ giải lao và đi ngủ. pi vẫn tiếp tục làm việc. Bạn có thể tắt nó hoặc đổi giờ trong **Cài đặt → Mèo gác cổng**. Con mèo chỉ che các phiên, nên bạn có thể mở thẳng `http://127.0.0.1:31415/settings?section=catGatekeeper`. Hoặc chạy:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Điện thoại không mở được địa chỉ

1. Tailscale đã bật và đã kết nối trên cả hai thiết bị chưa?
2. Chạy `tailscale serve status` trong terminal trên máy tính. Kết quả có cổng 31415 không? Nếu không, gõ `/pi-web restart` trong pi rồi kiểm tra lại. Chỉ riêng việc địa chỉ có trong `/pi-web status` chưa chứng minh là nó hoạt động.
3. Vẫn không có? Kiểm tra xem MagicDNS và HTTPS đã được bật trong [cài đặt Tailscale](https://login.tailscale.com/admin/dns) chưa.
4. Trên Linux, chạy `sudo tailscale set --operator=$USER` một lần, rồi khởi động lại pi-web.
5. Máy tính có đang thức không?

## Không nhận được thông báo

- **Cài đặt → Thông báo** đã bật chưa, và bạn đã cho phép thông báo trong trình duyệt chưa?
- Điện thoại cần dùng địa chỉ HTTPS từ Tailscale. Trên iPhone hoặc iPad, pi-web còn phải được thêm vào màn hình chính.
- Khi bạn đang xem đúng phiên vừa chạy xong, chỉ có âm thanh chứ không có thông báo. Nếu đang ở chỗ khác trong pi-web, bạn sẽ nhận được thông báo.
- Có thông báo nhưng không có tiếng? Cứ 30 giây chỉ phát tối đa một âm thanh.
- Không nhận được gì từ máy khác? Hãy cập nhật pi-web trên máy đó và trên máy này. Nếu mất kết nối, thông báo sẽ đến trễ tối đa 5 phút. Quá thời gian đó thì thông báo bị bỏ qua.

## "pi đã không nhận tin nhắn cuối"

Dòng này nằm phía trên ô nhập tin nhắn và cho biết pi nói gì về sự cố, ví dụ thiếu thông tin đăng nhập. Hãy xử lý lỗi đó rồi gửi lại tin nhắn. Dòng này sẽ biến mất khi bạn gửi tin nhắn tiếp theo. Hãy đọc kỹ trước khi đăng nó lên đâu đó: nó có thể chứa key.

## Thiếu một model

Nếu model dùng được trong pi ở terminal nhưng không dùng được trong pi-web, thì có lẽ thông tin đăng nhập của nó là một biến trong `~/.zshrc` hoặc `~/.bashrc`. pi-web tự khởi động khi đăng nhập sẽ không đọc các tệp đó. Hãy đặt biến đó vào cả `~/.config/pi-web/env`, ví dụ:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Sau đó gõ `/pi-web restart` trong pi. Lệnh này sẽ dừng các lượt chạy do pi-web khởi động. Nếu sau này bạn đổi biến, hãy đổi ở cả hai chỗ.

**Nếu model do một extension của pi thêm vào,** nó có thể cần một chương trình, chẳng hạn `claude`. pi-web phải tìm được chương trình đó:

- Từ beta.64 trở đi, pi-web còn tìm trong `~/.local/bin`, và trên Windows là trong `%APPDATA%\npm`. Với phiên bản cũ hơn trên Windows, `claude` có thể bị thiếu vì lý do này. Hãy cập nhật pi-web.
- Nếu chương trình nằm ở thư mục khác, hãy thêm thư mục đó vào `PATH` trong `~/.config/pi-web/env`, rồi gõ `/pi-web restart` trong pi.
- Kiểm tra xem bạn đã đăng nhập vào chương trình đó chưa. Sau đó tải lại danh sách bằng nút ở đầu menu model.

## Đọc được phiên nhưng không viết vào được

Thư mục của phiên không còn nữa, nên pi không thể làm việc ở đó. Hãy tạo lại thư mục để tiếp tục phiên.

## Thiếu một phiên

- Dự án của nó có thể đang bị ẩn: mở **Quản lý dự án** và kiểm tra bộ lọc.
- Nó có thể nằm trong mục **Lưu trữ** ở cuối thanh bên.
- Nếu bạn lưu các phiên ở nơi khác, hãy xem [Tệp môi trường](configuration.md#environment-file).

## Không có nút terminal

- Có thể terminal đã bị tắt trong **Cài đặt → Terminal**.
- Phiên trên máy khác không có terminal. Hãy mở pi-web của máy đó.
- Trên điện thoại, và trên máy tính bảng ở chế độ dọc, nút này nằm trong menu của phiên (**⋯**).

## Tab thứ ba không tải được

Qua `http://127.0.0.1`, trình duyệt chỉ mở được vài kết nối cùng lúc, mà tab nào cũng giữ một số kết nối. Hãy đóng bớt một tab, hoặc dùng địa chỉ HTTPS từ Tailscale, địa chỉ này không bị giới hạn như vậy.

## Cài xong mà không có pi-web hoặc vẫn là bản cũ

pi báo "Installed", nhưng lại không có pi-web, hoặc cập nhật xong vẫn là bản cũ. npm 12 không chạy trình cài đặt của một gói khi bạn chưa cho phép. Hãy chạy pi trong terminal và gõ:

```text
/pi-web install
```

Nếu pi không nhận ra lệnh đó thì gói của bạn là beta.48 hoặc cũ hơn. [Hãy dùng các lệnh này thay thế](install.md#with-npm-12)

## Cập nhật bị lỗi "pi-web này đang chạy từ"

pi-web chỉ cập nhật được chương trình đi kèm gói pi. Bản của bạn được cài theo cách khác, ví dụ bằng script cài đặt không cần pi. Hãy cập nhật theo đúng cách đó: [chạy lại script](install.md#install-without-the-pi-package).

## Cài đặt bị lỗi ENOTEMPTY

npm còn để lại các thư mục từ lần thử trước. Hãy xóa chúng rồi cài lại:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Lỗi khác

Hãy [nhờ AI xem giúp](llm-debug.md), hỏi trong [nhóm Telegram](https://t.me/+NJvFOTTa0wNjNTc9), hoặc [mở một issue](https://github.com/ygncode/pi-web/issues) kèm phiên bản bạn đang dùng (`/pi-web version`), hệ thống của bạn và các dòng trong log. Log từ beta.49 trở về trước có thể chứa thông báo lỗi có key bên trong, nên hãy kiểm tra các log đó trước.
