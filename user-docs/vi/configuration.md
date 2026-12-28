# Tùy chọn, biến và tệp

Hầu hết mọi thứ được cài đặt ở trang Settings. Trang này liệt kê những gì được cài đặt bên ngoài trang đó.

## Dòng lệnh

```bash
~/.pi/agent/bin/pi-web [options]
```

| Tùy chọn | Mặc định | Công dụng |
|---|---|---|
| `-p PORT` | `31415` | Cổng để lắng nghe |
| `-host ADDRESS` | `127.0.0.1` | Địa chỉ để lắng nghe. Địa chỉ nào ngoài chính máy tính này cũng cần mã token |
| `-o` | | Mở trình duyệt |
| `-headless` | | Không phục vụ trang web nào, chỉ cung cấp những gì [một pi-web khác](machines.md#turn-off-the-pages-of-a-machine) cần |
| `-insecure` | | Cho phép dùng địa chỉ khác mà không cần mã token. **Nguy hiểm**, chỉ dùng để thử nghiệm |
| `-version` | | In ra phiên bản |

Mỗi lúc chỉ chạy được một pi-web. Khi dùng `-host`, pi-web không thiết lập Tailscale.

### Đổi cổng

Với pi-web khởi động khi đăng nhập, cổng nằm trong tệp dùng để khởi động nó.

**Linux:** chạy `systemctl --user edit pi-web.service`, nhập các dòng sau rồi lưu lại. Sau đó gõ `/pi-web restart` trong pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** đổi `31415` trong `~/Library/LaunchAgents/com.pi-web.plist`, rồi gõ `/pi-web restart`. Nếu cài đặt lại, cổng sẽ trở về như cũ.

**Windows:** hiện chưa có cách cài đặt mục này.

## Tệp môi trường

pi-web đọc `~/.config/pi-web/env` khi khởi động lúc đăng nhập, rồi chuyển các biến cho pi. Mỗi dòng có dạng `NAME=value`, không có `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Sau khi thay đổi, hãy gõ `/pi-web restart` trong pi. Nếu bạn tự khởi động pi-web trên macOS hoặc Linux thì nó không đọc tệp này. Nó dùng các biến của terminal nơi bạn khởi động nó.

| Biến | Công dụng |
|---|---|
| `PI_WEB_TOKEN` | Mã token truy cập. Không có nó thì pi-web chỉ phản hồi trên chính máy tính này |
| `PI_WEB_HEADLESS` | `1` có tác dụng giống `-headless` |
| `PI_CODING_AGENT_DIR` | Nơi pi lưu dữ liệu, nếu không phải `~/.pi/agent` |
| `PATH` | Nơi tìm `pi`, `git` và `gh`. Trình cài đặt lưu lại giá trị bạn đang có |

pi-web tìm các phiên trong thư mục `sessions` nằm trong thư mục dữ liệu của pi. Nếu bạn chỉ chuyển riêng các phiên đi nơi khác, bằng `PI_CODING_AGENT_SESSION_DIR` hoặc `--session-dir`, pi-web sẽ không tìm thấy chúng.

Với trình cài đặt, `PI_WEB_INSTALL_DIR` chỉ định thư mục sẽ cài chương trình vào.

## Tệp

| Đường dẫn | Bên trong có gì |
|---|---|
| `~/.pi/agent/sessions/` | Các phiên của bạn. pi ghi chúng; pi-web thêm tên và nhãn |
| `~/.pi/agent/archives/` | Các phiên đã lưu trữ |
| `~/.pi/agent/pi-web.sqlite` | Cài đặt, lịch trình, ghi chú, chú thích và tin nhắn trong hàng đợi |
| `~/.pi/agent/pi-web/themes/` | Các theme của bạn |
| `~/.pi/agent/pi-web/machines.json` | Các máy khác của bạn và mã token của chúng |
| `~/.pi/agent/pi-web/pi-web-state.json` | Cổng và địa chỉ của pi-web đang chạy |
| `~/.pi/agent/bin/pi-web` | Chương trình |
| `~/.config/pi-web/env` | Các biến nêu trên |

Để sao lưu, hãy sao chép `~/.pi/agent` và `~/.config/pi-web`. Chúng chứa mã token và thông tin đăng nhập của bạn, nên hãy giữ bản sao ở nơi an toàn.

## Giới hạn

| Đối tượng | Giới hạn |
|---|---|
| Một ảnh | 10 MB |
| Một tin nhắn kèm ảnh | 32 MB |
| Ảnh đang chờ trong hàng đợi của một phiên | Khoảng 48 MB |
| Tiến trình pi đang rảnh của một phiên | Kết thúc sau 10 phút, và khởi động lại khi có tin nhắn tiếp theo |
