# Tùy chọn, biến và tệp

Hầu hết mọi thứ được thiết lập trong trang Settings. Trang này liệt kê những gì được thiết lập ở ngoài trang đó.

## Dòng lệnh

```bash
~/.pi/agent/bin/pi-web [options]
```

| Tùy chọn | Mặc định | Tác dụng |
|---|---|---|
| `-p PORT` | `31415` | Cổng để lắng nghe |
| `-host ADDRESS` | `127.0.0.1` | Địa chỉ để lắng nghe. Mọi địa chỉ khác ngoài chính máy tính này đều cần mã token |
| `-o` | | Mở trình duyệt |
| `-headless` | | Không phục vụ trang web nào, chỉ cung cấp những gì [một pi-web khác](machines.md#turn-off-the-pages-of-a-machine) cần |
| `-insecure` | | Cho phép dùng địa chỉ khác mà không cần mã token. **Nguy hiểm**, chỉ dùng để thử nghiệm. Chỉ hoạt động với địa chỉ IP và [các tên của máy tính này](remote-access.md#your-local-network) |
| `-version` | | In ra phiên bản |

Mỗi lúc chỉ có một pi-web chạy. Khi dùng `-host`, pi-web không thiết lập Tailscale.

[Các bản xem trước](preview.md) dùng các cổng từ 31420 đến 31519. Nếu pi-web dùng cổng khác, chúng bắt đầu từ cổng cao hơn cổng đó 5 số.

### Đổi cổng

Với pi-web tự khởi động khi đăng nhập, cổng nằm trong tệp dùng để khởi động nó.

**Linux:** chạy `systemctl --user edit pi-web.service`, nhập các dòng sau rồi lưu lại. Sau đó gõ `/pi-web restart` trong pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** đổi `31415` trong `~/Library/LaunchAgents/com.pi-web.plist`, rồi gõ `/pi-web restart`. Khi cài đặt lại, cổng sẽ trở về giá trị cũ.

**Windows:** hiện chưa có thiết lập nào cho việc này.

## Tệp môi trường

pi-web đọc `~/.config/pi-web/env` khi tự khởi động lúc đăng nhập, và truyền các biến cho pi. [Terminal](browser-terminal.md) cũng nhận được các biến này, trừ mã token. Mỗi dòng có dạng `NAME=value`, không có `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Sau khi thay đổi, gõ `/pi-web restart` trong pi. Nếu bạn tự khởi động pi-web bằng tay trên macOS hoặc Linux, nó không đọc tệp này. Nó có các biến của terminal mà bạn dùng để khởi động nó.

| Biến | Tác dụng |
|---|---|
| `PI_WEB_TOKEN` | Mã token truy cập. Nếu không có, pi-web chỉ trả lời trên chính máy tính này và từ chối những gì đến qua Tailscale hoặc proxy |
| `PI_WEB_HEADLESS` | `1` có tác dụng giống `-headless` |
| `PI_CODING_AGENT_DIR` | Nơi pi lưu dữ liệu, nếu không phải trong `~/.pi/agent` |
| `PATH` | Nơi tìm `pi`, `git` và `gh`. Trình cài đặt lưu lại giá trị bạn đang có lúc cài |

pi-web tìm các phiên trong thư mục `sessions` thuộc thư mục dữ liệu của pi. Nếu bạn chỉ chuyển riêng các phiên đi nơi khác, bằng `PI_CODING_AGENT_SESSION_DIR` hoặc `--session-dir`, pi-web sẽ không tìm thấy chúng.

Với trình cài đặt, `PI_WEB_INSTALL_DIR` đặt thư mục chứa chương trình.

## Tệp

| Đường dẫn | Nội dung |
|---|---|
| `~/.pi/agent/sessions/` | Các phiên của bạn. pi ghi chúng; pi-web thêm tên và nhãn |
| `~/.pi/agent/archives/` | Các phiên đã lưu trữ |
| `~/.pi/agent/pi-web.sqlite` | Cài đặt, lịch trình, ghi chú, chú thích và tin nhắn trong hàng đợi |
| `~/.pi/agent/pi-web/themes/` | Các chủ đề của bạn |
| `~/.pi/agent/pi-web/machines.json` | Các máy khác của bạn và mã token của chúng |
| `~/.pi/agent/pi-web/session-key` | Khóa giúp các trình duyệt của bạn duy trì đăng nhập. Nếu không có khóa này, tất cả đều phải đăng nhập lại |
| `~/.pi/agent/pi-web/remote.json` | Khóa cho [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), nếu bạn đã kết nối máy tính này. Hãy giữ bí mật khóa này |
| `~/.pi/agent/pi-web/previews.json` | [Các bản xem trước](preview.md) của bạn |
| `~/.pi/agent/pi-web/pi-web-state.json` | Cổng và địa chỉ của pi-web đang chạy |
| `~/.pi/agent/bin/pi-web` | Chương trình |
| `~/.config/pi-web/env` | Các biến nêu trên |

Để sao lưu, hãy sao chép `~/.pi/agent` và `~/.config/pi-web`. Hai thư mục này chứa mã token và thông tin đăng nhập của bạn, vì vậy hãy cất bản sao ở nơi an toàn.

## Giới hạn

| Mục | Giới hạn |
|---|---|
| Một hình ảnh | 10 MB |
| Một tin nhắn kèm hình ảnh | 32 MB |
| Hình ảnh đang chờ trong hàng đợi của một phiên | Khoảng 48 MB |
| Tin nhắn chưa gửi được giữ trong trình duyệt | 50 tin mới nhất, tối đa 30 ngày |
| Số terminal mở cùng lúc | 8 |
| Một tệp trong [thẻ Tệp](follow-work.md#look-through-the-files-of-a-project) | 1 MB văn bản |
| Một yêu cầu [giải thích diff](review-changes.md#ask-for-an-explanation) | Khoảng 24 KB |
| Tiến trình pi không hoạt động của một phiên | Kết thúc sau 10 phút và khởi động lại khi có tin nhắn tiếp theo |
