# Để pi điều khiển pi-web

pi có thể dùng pi-web thay bạn. Trong bất kỳ phiên nào, chỉ cần nói điều bạn muốn:

- "Bắt đầu một phiên trong ~/blog và bảo nó viết bản nháp bài đăng tuần này."
- "Thêm một lịch trình lúc 2 giờ sáng giờ Singapore để kiểm tra bản sao lưu."
- "Đổi tên phiên này thành phân loại hộp thư đến."
- "Có gì đang chạy trên tất cả các máy của tôi?"
- "Các máy của tôi đang bận đến mức nào?"
- "Viết điều này vào ghi chú."

Việc này hoạt động nhờ một skill đi kèm với [gói pi](install.md). Nếu pi không tự nghĩ đến skill này, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

## Công cụ dòng lệnh

Skill này dùng `pi-web-ctl`, và các script của bạn cũng có thể dùng công cụ này. Nó cần Python 3 và pi-web đang chạy. Nó nằm trong `~/.pi/agent/bin`, thư mục mà pi biết nhưng terminal của bạn có thể không biết. Hãy thêm thư mục này cho terminal hiện tại, hoặc đặt dòng sau vào `~/.bashrc` hay `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Sau đó:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

Kết quả đầu ra là JSON, trừ những chỗ phần trợ giúp nói khác.

### Phiên

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Bạn có thể chỉ định một phiên bằng tiêu đề hoặc một phần tiêu đề, bằng ID hoặc các ký tự đầu của ID, hoặc bằng `current` khi đang ở trong pi. Nếu có nhiều phiên khớp, bạn sẽ nhận được một danh sách để chọn.

Cách các phiên làm việc cùng nhau, và cách một phiên quản lý các phiên khác, có trang riêng: [Một phiên quản lý các phiên khác](manage-sessions.md).

`--wait` chờ câu trả lời rồi in ra. `--queue` gửi tin nhắn khi lượt chạy hiện tại đã kết thúc.

### Lịch trình

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Cài đặt, chủ đề và ghi chú

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Các máy khác

Thêm `--machine NAME` để chạy lệnh trên một trong [các máy khác của bạn](machines.md). `--machine all` dùng được với `session list` và `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` hiển thị CPU, bộ nhớ và dung lượng đĩa còn trống. Hãy truyền vào tên một máy, hoặc `all`. Nếu không có tên, lệnh sẽ áp dụng cho chính máy tính này.

## Những gì cần xác nhận trước khi thực hiện

Xóa một phiên, một dự án hoặc một chủ đề, gỡ một máy khỏi danh sách, và cập nhật hoặc khởi động lại pi-web đều cần `--yes`. Xóa một lịch trình hoặc một bình luận thì không cần. Với `--machine`, yêu cầu cập nhật sẽ bị từ chối khi trên máy đó còn phiên đang chạy hoặc terminal đang mở. Công cụ sẽ liệt kê chúng, và bạn đồng ý với từng loại bằng `--stop-sessions` và `--end-terminals`. Skill yêu cầu pi chỉ dùng `--yes` sau khi bạn đã đồng ý với đúng hành động đó.

pi vẫn có thể làm mọi việc mà các công cụ của nó cho phép. `--yes` bảo vệ khỏi sai sót, không bảo vệ khỏi người có quyền truy cập vào máy tính của bạn.

## Các endpoint khác

`pi-web-ctl api` gọi trực tiếp HTTP API bằng mã token của bạn:

```bash
pi-web-ctl api GET /api/version
```

[Danh sách endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) là một phần của tài liệu dành cho nhà phát triển. Danh sách này có thể thay đổi giữa các phiên bản.
