# Để AI sửa bản cài đặt của bạn

Nếu pi-web không chạy, pi hoặc một coding agent khác trên máy tính đó thường có thể tìm ra nguyên nhân. Hãy gửi cho nó tin nhắn này:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Đó phải là một agent chạy được lệnh trên máy đó, chẳng hạn chính pi. Một trang web chat chỉ có thể đoán.

## Ghi chú cho agent

Người dùng đã cài pi-web bằng `pi install npm:@ygncode/pi-web@beta`. Lệnh này chạy [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), hoặc [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) trên Windows, nhưng **với npm 12 thì không**, xem bên dưới. Hãy cho người dùng biết lỗi ở đâu và bạn muốn xử lý thế nào, rồi chờ họ đồng ý trước khi thay đổi bất cứ thứ gì. Tuyệt đối không in giá trị của `PI_WEB_TOKEN` hay của các biến khác trong tệp môi trường.

**Một bản cài đặt chạy tốt gồm những gì**

- Chương trình: `~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` nếu script cài đặt đã đặt nó ở đó trước tháng 1 năm 2027. `pi-web -version` in ra phiên bản của nó.
- Một tệp trạng thái trong lúc chương trình đang chạy: `~/.pi/agent/pi-web/pi-web-state.json`, chứa cổng, ID tiến trình và địa chỉ Tailscale.
- Có phản hồi tại `http://127.0.0.1:31415`. HTTP 401 là bình thường: nghĩa là đã đặt mã token. HTTP 403 kèm "runs without a token" tại địa chỉ Tailscale nghĩa là đang thiếu `PI_WEB_TOKEN`.
- Thư mục `~/.pi/agent/sessions`. Từ beta.60 trở đi, pi-web tự tạo thư mục này nếu chưa có; bản cũ hơn sẽ báo lỗi rồi thoát cho đến khi pi tạo nó. Nếu `PI_CODING_AGENT_DIR` đã được đặt thì thư mục đó phải tồn tại sẵn: pi-web không tạo nó mà thoát với một lỗi có nêu tên thư mục.
- Tệp môi trường `~/.config/pi-web/env`, có `PI_WEB_TOKEN` và một `PATH` chứa `pi`.

**Với npm 12, chương trình bị thiếu hoặc là bản cũ**

Kiểm tra `npm -v`. npm 12 không chạy trình cài đặt của một gói cho đến khi người dùng cho phép, dù pi vẫn báo "Installed". Hãy nhờ người dùng gõ `/pi-web install` trong pi ở một cửa sổ terminal. Lệnh này dùng được từ beta.49 trở đi, không làm gì trong phiên trên trình duyệt, và sẽ hỏi trước khi thay một chương trình cũ hơn.

Với gói beta.48 trở xuống, các lệnh sau cho phép phiên bản đó và chạy trình cài đặt của nó:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Các lệnh này sẽ khởi động lại pi-web nếu nó đang chạy. Nếu cài bằng `pi install -l`, hãy dùng thư mục `.pi/npm` của dự án. Tất cả những điều này mới chỉ được thử trên Linux.

**Cách pi-web được khởi động**

| Hệ thống | Được khởi động bởi | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | dịch vụ người dùng của systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key trong registry, `~/.config/pi-web/pi-web-start.vbs` | Không có |

**Các bước kiểm tra, theo đúng thứ tự này**

1. Chương trình có ở đó không, và có đúng phiên bản của gói không? Nếu không, hãy kiểm tra xem có phải do npm 12 không.
2. Tiến trình có đang chạy không, và những dòng cuối trong log ghi gì?
3. Cổng đó đang do pi-web dùng hay do một chương trình khác?
4. Dịch vụ có tìm thấy `pi` không? So sánh `PATH` trong tệp môi trường với kết quả của `command -v pi`.
5. Nếu chỉ các thiết bị khác không kết nối được: `tailscale status` có chạy được không, `tailscale serve status` có liệt kê cổng đó không, và MagicDNS cùng HTTPS đã được bật tại `https://login.tailscale.com/admin/dns` chưa? Trên Linux, `tailscale serve` có thể cần `sudo tailscale set --operator=$USER`.
6. Nếu thiếu một model: thông tin đăng nhập của nó có phải là một biến chỉ được khai báo trong các tệp cấu hình riêng của shell không? Nếu vậy, biến đó cũng phải có trong tệp môi trường.

Khởi động lại pi-web sẽ dừng các lượt chạy do nó khởi chạy. Nếu bạn là một trong số đó, đừng tự khởi động lại mà hãy bảo người dùng khởi động lại bằng `/pi-web restart`.

[Sửa các lỗi thường gặp](troubleshooting.md) có cách khắc phục, còn [Tùy chọn, biến và tệp](configuration.md) liệt kê mọi đường dẫn.
