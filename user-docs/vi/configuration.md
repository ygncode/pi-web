# Tùy chọn, biến môi trường và tệp

Hầu hết mọi thứ được đặt trên trang Settings. Trang này liệt kê những gì được đặt ở ngoài trang đó.

## Dòng lệnh

```bash
~/.pi/agent/bin/pi-web [options]
```

| Tùy chọn | Mặc định | Tác dụng |
|---|---|---|
| `-p PORT` | `31415` | Cổng để lắng nghe |
| `-host ADDRESS` | `127.0.0.1` | Địa chỉ để lắng nghe. Địa chỉ nào ngoài máy này cũng cần mã token |
| `-o` | | Mở trình duyệt |
| `-headless` | | Không phục vụ trang web nào, chỉ những gì [một pi-web khác](machines.md#turn-off-the-pages-of-a-machine) cần |
| `-insecure` | | Cho phép dùng địa chỉ khác mà không cần mã token. **Nguy hiểm**, chỉ để thử nghiệm. Chỉ dùng được với địa chỉ IP và [các tên của máy này](remote-access.md#your-local-network) |
| `-version` | | In ra phiên bản |

Mỗi lúc chỉ chạy được một pi-web. Khi dùng `-host`, pi-web không thiết lập Tailscale.

[Bản xem trước](preview.md) dùng các cổng từ 31420 đến 31519. Nếu pi-web dùng cổng khác, các cổng này bắt đầu từ cổng đó cộng thêm 5.

### Đổi cổng

pi-web khởi động khi bạn đăng nhập lấy cổng từ tệp dùng để khởi động nó.

**Linux:** chạy `systemctl --user edit pi-web.service`, nhập các dòng sau rồi lưu lại. Sau đó gõ `/pi-web restart` trong pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** đổi `31415` trong `~/Library/LaunchAgents/com.pi-web.plist`, rồi gõ `/pi-web restart`. Cài đặt lại sẽ đưa cổng về như cũ.

**Windows:** hiện chưa có cách đặt cổng.

## Tệp môi trường

pi-web đọc `~/.config/pi-web/env` khi khởi động lúc bạn đăng nhập, và chuyển các biến này cho pi. [Terminal](browser-terminal.md) cũng nhận được chúng, trừ mã token. Mỗi dòng có dạng `NAME=value`, không có `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Sau khi thay đổi, hãy gõ `/pi-web restart` trong pi. Trên macOS hoặc Linux, pi-web do bạn tự khởi động không đọc tệp này. Nó dùng các biến của terminal mà bạn khởi động nó.

| Biến | Tác dụng |
|---|---|
| `PI_WEB_TOKEN` | Mã token truy cập. Không có nó, pi-web chỉ trả lời trên máy này và từ chối những gì đi qua Tailscale hoặc proxy |
| `PI_WEB_HEADLESS` | `1` giống như `-headless` |
| `PI_CODING_AGENT_DIR` | Nơi pi lưu dữ liệu, nếu không phải trong `~/.pi/agent` |
| `PATH` | Nơi tìm `pi`, `git`, `gh` và các chương trình mà tiện ích mở rộng của pi cần. Trình cài đặt lưu lại giá trị bạn đang có. Từ beta.64 trở đi, pi-web còn tìm trong `~/.local/bin`, và trên Windows là trong `%APPDATA%\npm` |

pi-web tìm các phiên trong thư mục `sessions` nằm trong thư mục dữ liệu của pi. Nếu bạn chỉ chuyển riêng các phiên đi nơi khác, bằng `PI_CODING_AGENT_SESSION_DIR` hoặc `--session-dir`, pi-web sẽ không tìm thấy chúng.

Với trình cài đặt, `PI_WEB_INSTALL_DIR` đặt thư mục sẽ chứa chương trình.

## Tệp

| Đường dẫn | Nội dung |
|---|---|
| `~/.pi/agent/sessions/` | Các phiên của bạn. pi ghi chúng; pi-web thêm tên và nhãn |
| `~/.pi/agent/archives/` | Các phiên đã lưu trữ |
| `~/.pi/agent/pi-web.sqlite` | Cài đặt, lịch trình, ghi chú, chú thích và tin nhắn trong hàng đợi |
| `~/.pi/agent/pi-web/themes/` | Các chủ đề của bạn |
| `~/.pi/agent/pi-web/machines.json` | Các máy khác của bạn và mã token của chúng |
| `~/.pi/agent/pi-web/session-key` | Khóa giữ cho các trình duyệt của bạn luôn đăng nhập. Mất khóa này thì tất cả phải đăng nhập lại |
| `~/.pi/agent/pi-web/remote.json` | Khóa cho [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), nếu bạn đã kết nối máy này. Hãy giữ bí mật |
| `~/.pi/agent/pi-web/previews.json` | Các [bản xem trước](preview.md) của bạn |
| `~/.pi/agent/pi-web/pi-web-state.json` | Cổng và địa chỉ của pi-web đang chạy |
| `~/.pi/agent/bin/pi-web` | Chương trình |
| `~/.config/pi-web/env` | Các biến ở trên |

Để sao lưu, hãy sao chép `~/.pi/agent` và `~/.config/pi-web`. Chúng chứa mã token và thông tin đăng nhập của bạn, nên hãy cất giữ bản sao cẩn thận.

## Giới hạn

| Đối tượng | Giới hạn |
|---|---|
| Một ảnh | 10 MB |
| Một tin nhắn kèm ảnh | 32 MB |
| Ảnh đang chờ trong hàng đợi của một phiên | Khoảng 48 MB |
| Tin nhắn chưa gửi được giữ trong trình duyệt | 50 tin mới nhất, tối đa 30 ngày |
| Số terminal mở cùng lúc | 8 |
| Một tệp trong [tab Tệp](follow-work.md#look-through-the-files-of-a-project) | 1 MB văn bản |
| Một yêu cầu [giải thích diff](review-changes.md#ask-for-an-explanation) | Khoảng 24 KB |
| Tiến trình pi đang rảnh của một phiên | Kết thúc sau 10 phút, và khởi động lại khi có tin nhắn tiếp theo |
