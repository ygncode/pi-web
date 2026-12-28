# Để AI sửa bản cài đặt của bạn

Nếu pi-web không hoạt động, pi hoặc một agent lập trình khác trên máy tính đó thường có thể tìm ra lý do. Hãy gửi cho nó tin nhắn này:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Đó phải là một agent chạy được lệnh trên máy đó, chẳng hạn chính pi. Một trang web chat chỉ có thể đoán mò.

## Ghi chú cho agent

Người dùng đã cài pi-web bằng `pi install npm:@ygncode/pi-web@beta`. Lệnh đó chạy [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), hoặc [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) trên Windows. Hãy cho người dùng biết lỗi ở đâu và bạn muốn làm gì để sửa, rồi chờ họ đồng ý trước khi thay đổi bất cứ thứ gì. Tuyệt đối không in ra giá trị của `PI_WEB_TOKEN` hay của các biến khác trong tệp môi trường.

**Một bản cài đặt hoạt động tốt gồm những gì**

- Chương trình: `~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` nếu cài mà không dùng pi. `pi-web -version` in ra phiên bản của nó.
- Một tệp trạng thái khi đang chạy: `~/.pi/agent/pi-web/pi-web-state.json`, chứa cổng, ID tiến trình và địa chỉ Tailscale.
- Có phản hồi tại `http://127.0.0.1:31415`. HTTP 401 là bình thường: nghĩa là đã đặt mã token.
- Thư mục `~/.pi/agent/sessions`. pi-web sẽ thoát với lỗi cho đến khi pi tạo thư mục này.
- Tệp môi trường `~/.config/pi-web/env`, có `PI_WEB_TOKEN` và một `PATH` chứa `pi`.

**Nó được khởi động thế nào**

| Hệ thống | Được khởi động bởi | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | dịch vụ người dùng systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | khóa Run, `~/.config/pi-web/pi-web-start.vbs` | Không có |

**Các bước kiểm tra, theo thứ tự này**

1. Tiến trình có đang chạy không, và những dòng cuối của log là gì?
2. Cổng đó đang do pi-web dùng, hay do một chương trình khác?
3. Dịch vụ có tìm thấy `pi` không? So sánh `PATH` trong tệp môi trường với `command -v pi`.
4. Nếu chỉ các thiết bị khác không kết nối được: `tailscale status` có chạy được không, `tailscale serve status` có liệt kê cổng đó không, và MagicDNS cùng HTTPS đã được bật tại `https://login.tailscale.com/admin/dns` chưa? Trên Linux, `tailscale serve` có thể cần `sudo tailscale set --operator=$USER`.
5. Nếu thiếu một model: thông tin đăng nhập của nó có phải là một biến chỉ nằm trong các tệp riêng của shell không? Nếu vậy, biến đó cũng phải có trong tệp môi trường.

Khởi động lại pi-web sẽ dừng các lần chạy do nó bắt đầu. Nếu bạn là một trong số đó, hãy bảo người dùng khởi động lại bằng `/pi-web restart`.

[Khắc phục sự cố](troubleshooting.md) có các cách giải quyết, còn [Cấu hình](configuration.md) liệt kê tất cả các đường dẫn.
