# Nhờ AI sửa lỗi cài đặt của bạn

Nếu pi-web không hoạt động, pi hoặc một coding agent khác trên máy tính đó thường có thể tìm ra nguyên nhân. Hãy gửi cho nó tin nhắn sau:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Đó phải là một agent có thể chạy lệnh trên máy đó, chẳng hạn như chính pi. Một trang web trò chuyện chỉ có thể đoán thôi.

## Lưu ý cho agent

Người dùng đã cài đặt pi-web bằng `pi install npm:@ygncode/pi-web@beta`. Lệnh này chạy [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), hoặc [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) trên Windows, nhưng **không chạy với npm 12**, xem bên dưới. Hãy cho người dùng biết lỗi là gì và bạn định xử lý ra sao, rồi chờ họ đồng ý trước khi thay đổi bất cứ thứ gì. Không bao giờ in ra giá trị của `PI_WEB_TOKEN` hay các biến khác trong tệp biến môi trường.

**Một bản cài đặt hoạt động bình thường gồm có**

- Chương trình: `~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` đối với bản cài đặt không dùng pi. Lệnh `pi-web -version` sẽ in ra phiên bản của nó.
- Một tệp trạng thái khi đang chạy: `~/.pi/agent/pi-web/pi-web-state.json`, chứa cổng, ID tiến trình và địa chỉ Tailscale.
- Phản hồi tại `http://127.0.0.1:31415`. Mã HTTP 401 là bình thường: điều đó có nghĩa là mã token đã được thiết lập.
- Thư mục `~/.pi/agent/sessions`. pi-web sẽ thoát và báo lỗi cho đến khi pi tạo thư mục này.
- Tệp biến môi trường `~/.config/pi-web/env`, chứa `PI_WEB_TOKEN` và biến `PATH` có đường dẫn tới `pi`.

**Với npm 12, chương trình bị thiếu hoặc là bản cũ**

Hãy kiểm tra `npm -v`. npm 12 không chạy trình cài đặt của gói cho đến khi người dùng chấp thuận, dù pi báo "Installed". Hãy yêu cầu người dùng gõ `/pi-web install` trong pi ở cửa sổ terminal. Lệnh này hoạt động từ bản beta.49 trở đi, không có tác dụng trong phiên trên trình duyệt và sẽ hỏi lại trước khi thay thế chương trình cũ hơn.

Với gói từ bản beta.48 trở xuống, các lệnh sau sẽ chấp thuận phiên bản đó và chạy trình cài đặt của nó:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Các lệnh này sẽ khởi động lại pi-web nếu nó đang chạy. Đối với bản cài đặt bằng `pi install -l`, hãy dùng thư mục `.pi/npm` của dự án. Toàn bộ cách này mới chỉ được kiểm thử trên Linux.

**Cách khởi chạy**

| Hệ thống | Khởi chạy bằng | Nhật ký |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | dịch vụ người dùng systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Khóa registry Run, `~/.config/pi-web/pi-web-start.vbs` | Không có |

**Kiểm tra theo thứ tự sau**

1. Chương trình có tồn tại không và có khớp với phiên bản của gói không? Nếu không, hãy kiểm tra xem có phải đang dùng npm 12 không.
2. Tiến trình có đang chạy không và những dòng cuối trong nhật ký ghi gì?
3. Cổng đó đang do pi-web hay chương trình khác sử dụng?
4. Dịch vụ có tìm thấy `pi` không? Hãy so sánh `PATH` trong tệp biến môi trường với kết quả của `command -v pi`.
5. Nếu chỉ các thiết bị khác không kết nối được: `tailscale status` có hoạt động không, `tailscale serve status` có liệt kê cổng đó không, và MagicDNS cùng HTTPS đã được bật tại `https://login.tailscale.com/admin/dns` chưa? Trên Linux, `tailscale serve` có thể cần lệnh `sudo tailscale set --operator=$USER`.
6. Nếu thiếu mô hình: thông tin xác thực của nó có phải là một biến chỉ nằm trong các tệp cấu hình riêng của shell không? Nếu đúng thì biến đó cũng phải có trong tệp biến môi trường.

Việc khởi động lại pi-web sẽ dừng các lượt thực thi mà nó đã bắt đầu. Nếu bạn là một trong số đó, hãy bảo người dùng khởi động lại bằng `/pi-web restart`.

Trang [Khắc phục các sự cố thường gặp](troubleshooting.md) có các cách xử lý, còn [Tùy chọn, biến và tệp](configuration.md) liệt kê toàn bộ đường dẫn.
