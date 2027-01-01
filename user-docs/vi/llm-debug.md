# Nhờ AI sửa bản cài đặt của bạn

Nếu pi-web không hoạt động, pi hoặc một coding agent khác trên máy tính đó thường có thể tìm ra nguyên nhân. Hãy gửi cho nó tin nhắn này:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Đó phải là một agent chạy được lệnh trên máy tính ấy, chẳng hạn chính pi. Một trang web chat thì chỉ có thể đoán.

## Ghi chú cho agent

Người dùng đã cài pi-web bằng `pi install npm:@ygncode/pi-web@beta`. Lệnh đó chạy [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), hoặc [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) trên Windows, nhưng **không chạy với npm 12**, xem bên dưới. Hãy cho người dùng biết lỗi nằm ở đâu và bạn muốn xử lý thế nào, rồi chờ họ đồng ý trước khi thay đổi bất cứ thứ gì. Tuyệt đối không in ra giá trị của `PI_WEB_TOKEN` hay của các biến khác trong tệp môi trường.

**Một bản cài đặt hoạt động bình thường có những gì**

- Chương trình: `~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` nếu cài đặt không kèm pi. `pi-web -version` in ra phiên bản của nó.
- Một tệp trạng thái trong lúc chạy: `~/.pi/agent/pi-web/pi-web-state.json`, chứa cổng, ID tiến trình và địa chỉ Tailscale.
- Có phản hồi tại `http://127.0.0.1:31415`. HTTP 401 là bình thường: nó có nghĩa là đã đặt mã token. HTTP 403 kèm "runs without a token" trên địa chỉ Tailscale có nghĩa là thiếu `PI_WEB_TOKEN`.
- Thư mục `~/.pi/agent/sessions`. Từ beta.60 trở đi, pi-web tự tạo thư mục này nếu chưa có; bản cũ hơn sẽ báo lỗi và thoát cho đến khi pi tạo ra nó. Nếu `PI_CODING_AGENT_DIR` được đặt, thư mục đó phải tồn tại: pi-web không tạo nó mà sẽ thoát với một thông báo lỗi nêu tên thư mục.
- Tệp môi trường `~/.config/pi-web/env`, có `PI_WEB_TOKEN` và một `PATH` chứa `pi`.

**Với npm 12, chương trình bị thiếu hoặc đã cũ**

Hãy kiểm tra `npm -v`. npm 12 không chạy trình cài đặt của một gói cho đến khi người dùng cho phép, dù pi báo "Installed". Hãy nhờ người dùng gõ `/pi-web install` trong pi ở terminal. Lệnh này dùng được từ beta.49 trở đi, không có tác dụng trong phiên trên trình duyệt, và sẽ hỏi trước khi thay thế một chương trình cũ hơn.

Với gói beta.48 trở về trước, các lệnh sau sẽ cho phép phiên bản đó và chạy trình cài đặt của nó:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Các lệnh này khởi động lại pi-web nếu nó đang chạy. Với bản cài đặt bằng `pi install -l`, hãy dùng thư mục `.pi/npm` của dự án. Tất cả những điều này mới chỉ được kiểm thử trên Linux.

**Cách pi-web được khởi động**

| Hệ điều hành | Khởi động bởi | Nhật ký |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | dịch vụ người dùng systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | khóa Run trong registry, `~/.config/pi-web/pi-web-start.vbs` | Không có |

**Các bước kiểm tra, theo thứ tự này**

1. Chương trình có ở đó không, và có đúng phiên bản của gói không? Nếu không, hãy kiểm tra xem có phải do npm 12 không.
2. Tiến trình có đang chạy không, và những dòng cuối của nhật ký là gì?
3. Cổng đang do pi-web hay một chương trình khác sử dụng?
4. Dịch vụ có tìm thấy `pi` không? Hãy so sánh `PATH` trong tệp môi trường với `command -v pi`.
5. Nếu chỉ các thiết bị khác không kết nối được: `tailscale status` có hoạt động không, `tailscale serve status` có liệt kê cổng đó không, và MagicDNS cùng HTTPS đã được bật tại `https://login.tailscale.com/admin/dns` chưa? Trên Linux, `tailscale serve` có thể cần `sudo tailscale set --operator=$USER`.
6. Nếu thiếu một mô hình: thông tin xác thực của nó có phải là một biến chỉ nằm trong các tệp riêng của shell không? Khi đó, biến này cũng phải có trong tệp môi trường.

Khởi động lại pi-web sẽ dừng các lượt chạy mà nó đã bắt đầu. Nếu bạn là một trong số đó, hãy bảo người dùng tự khởi động lại pi-web bằng `/pi-web restart`.

[Khắc phục các sự cố thường gặp](troubleshooting.md) có các cách giải quyết, còn [Tùy chọn, biến và tệp](configuration.md) có mọi đường dẫn.
