# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt bằng văn bản hoặc tệp đính kèm hình ảnh
- Bắt đầu một phiên hoàn toàn mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình trong trình duyệt và bộ chọn mức suy nghĩ, theo từng phiên
- Trạng thái worker theo từng phiên (nhàn rỗi / đang chạy / lỗi) với tự động khôi phục khi gặp sự cố
- Nhiều phiên chạy song song — bắt đầu công việc ở phiên này, theo dõi luồng của phiên khác
- `PI_WEB_TOKEN` để mở LAN an toàn — bắt buộc theo mặc định cho mọi bind non-loopback được chỉ định rõ ràng

### Đọc phiên

- Duyệt các phiên trên nhiều dự án với bộ lọc, tìm kiếm và điều hướng nhánh đầy đủ
- Cập nhật tăng dần trực tiếp khi pi vẫn đang chạy (qua fsnotify; độ trễ ~ms)
- Chế độ theo dõi để bám đuôi các phiên đang hoạt động
- Liên kết sâu tới từng tin nhắn
- Tải xuống một phiên dưới dạng JSONL
- Chia sẻ ảnh chụp tĩnh dưới dạng GitHub Gist bí mật
- Các tiện ích mở rộng pi `/web`, `/remote`, `/refresh`, `/pi-web token` và `/pi-web set-token` để mở phiên, QR từ xa, đồng bộ phiên và quản lý token
- `/skill:pi-web` (`pi-web-ctl`) để một phiên có thể điều khiển pi-web bằng ngôn ngữ tự nhiên: tạo, đổi tên và gửi tin nhắn cho các phiên, thêm dự án, quản lý lịch trình, sổ nháp của dự án và cài đặt

## Yêu cầu

- [Go](https://go.dev) 1.25+ (chỉ để build từ mã nguồn)
- `pi` trong `PATH` của bạn để trò chuyện/chuyển đổi mô hình trên trình duyệt
- Tùy chọn: `gh` để chia sẻ
- Trên Windows: pi cần một shell bash cho công cụ shell của nó — [Git for Windows](https://git-scm.com/download/win) là đủ (xem tài liệu Windows của pi)

## Cài đặt

### Gói pi (khuyến nghị)

```bash
pi install npm:@ygncode/pi-web@beta
```

Lệnh duy nhất này:
- Cài đặt gói npm pi dưới thư mục gói của pi
- Chạy script `postinstall` của gói (`install.sh`, hoặc `install.ps1` trên Windows)
- Tải xuống tệp nhị phân pi-web phù hợp với phiên bản gói và nền tảng của bạn từ GitHub Releases
- Cài đặt nó vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, trình khởi chạy bằng khóa Run trên Windows)
- Đăng ký các lệnh pi `/web`, `/remote`, `/refresh`, `/pi-web token` và `/pi-web set-token`

Tính năng tự động đặt tiêu đề cho phiên được tích hợp sẵn trong pi-web (không phải tiện ích mở rộng) và được cấu hình trên trang `/settings`. Tính năng này được bật theo mặc định: pi-web tự động đặt tên cho các phiên bằng một heuristic từ ngữ tích hợp miễn phí (không dùng AI), đồng thời đặt lại tiêu đề sau mỗi tin nhắn mới. Bạn có thể chuyển sang chế độ đặt tiêu đề một lần cho mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay vì dùng heuristic.

Trên Linux, tự khởi động được cấu hình dưới dạng dịch vụ systemd của người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt viết lại `ExecStart` của dịch vụ thành đường dẫn thực tế của tệp nhị phân đã cài đặt. Nếu Tailscale khả dụng khi chạy, pi-web công khai máy chủ localhost bằng Tailscale Serve HTTPS. Nếu systemd người dùng không khả dụng, hãy chạy thủ công bằng `~/.pi/agent/bin/pi-web -o`.

Để chỉ cài đặt cho một dự án cụ thể (chia sẻ với nhóm của bạn qua `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Sau đó khởi động lại pi (hoặc chạy `/reload`), và sử dụng `/web`, `/pi-web`, `/remote`, `/refresh`. Quản lý token truy cập của bạn bằng `/pi-web token` và `/pi-web set-token`.

Nếu npm dừng lại với lỗi `ENOTEMPTY` khi đổi tên `@ygncode/pi-web`, hãy xóa các thư mục sao lưu ẩn cũ của npm và cài đặt lại kênh beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Cài đặt nhanh (không cần công cụ build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Lệnh này tải xuống tệp nhị phân pi-web mới nhất, cài đặt nó vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows), và thiết lập tự khởi động khi đăng nhập. Không cần Go, Node hay pi.

### Tải xuống tệp nhị phân

Các tệp nhị phân dựng sẵn được đính kèm trong mỗi [GitHub Release](https://github.com/ygncode/pi-web/releases).

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Sau đó di chuyển nó vào PATH của bạn:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Xây dựng từ mã nguồn

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Bản đóng gói frontend được nhúng bởi `web/assets_embed.go`, vì vậy `go build` cần `web/dist` tồn tại trước. `make build` thực hiện cả hai bước theo thứ tự; nếu bạn build thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước `go build ./cmd/pi-web`.

### Phát triển song song với một phiên bản đã cài đặt

Để phiên bản đã cài đặt tiếp tục chạy trên cổng `31415`, sau đó khởi động bản checkout mã nguồn ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` đặt môi trường phát triển nội bộ `PI_WEB_DEV=1`, vì vậy bản checkout mã nguồn chia sẻ phiên, cài đặt và dữ liệu SQLite với phiên bản đã cài đặt trong khi vẫn giữ khóa runtime và tệp trạng thái phát triển riêng. Các phiên bản cài đặt thông thường và khởi chạy thủ công không thay đổi và giữ nguyên hành vi đơn phiên bản ban đầu.

Để tránh công việc tự động bị trùng lặp, chế độ phát triển không chạy vòng lặp lịch trình, trình xử lý hàng đợi trò chuyện, tính năng tự động đặt tiêu đề hoặc thông báo đẩy. Các yêu cầu trực tiếp được thực hiện qua giao diện phát triển vẫn hoạt động. Không điều khiển cùng một phiên trò chuyện từ cả hai phiên bản cùng lúc; mỗi tiến trình có trình quản lý worker RPC riêng.

`make dev` yêu cầu [Air](https://github.com/air-verse/air) để tải lại nóng Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` là cơ chế hạ tầng nội bộ dành cho phát triển, không phải chế độ đa phiên bản sản xuất được hỗ trợ.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1` trên Windows), script này dừng phiên bản đang chạy và xóa:

- tệp nhị phân pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` đối với cài đặt độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự khởi động (launchd plist trên macOS, dịch vụ systemd người dùng trên Linux, mục khóa Run + script khởi chạy trên Windows)

Dữ liệu của bạn được giữ lại để lần cài đặt lại sau này tiếp tục từ nơi bạn đã dừng: `~/.pi/agent/pi-web.sqlite`, các tệp phiên của bạn trong `~/.pi/agent/sessions/`, và `~/.config/pi-web/env` (bao gồm `PI_WEB_TOKEN`). Hãy xóa chúng thủ công nếu bạn muốn bắt đầu lại từ đầu.

## Sử dụng

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

Theo mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` được đặt**, pi-web cũng chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in ra URL HTTPS của tailnet. Nếu không có token, pi-web chỉ lắng nghe trên loopback và bỏ qua Tailscale Serve, vì vậy các peer trong tailnet không thể truy cập agent nếu chưa xác thực. Mọi bind non-loopback được chỉ định rõ cũng yêu cầu đặt `PI_WEB_TOKEN`; truyền `--insecure` để ghi đè cho kiểm thử cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, sau đó sử dụng URL HTTPS Tailscale được in ra từ điện thoại hoặc laptop của bạn trong tailnet.

Trên macOS, hãy cài đặt và mở Tailscale theo cách tương tác, chấp thuận lời nhắc quản trị viên và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

Trên Linux, hãy cho phép người dùng của bạn quản lý Tailscale trước khi cài đặt/chạy pi-web, nếu không `tailscale serve` có thể yêu cầu sudo và tính năng tự khởi động có thể thất bại:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Theo mặc định, pi-web từ chối bind vào địa chỉ non-loopback trừ khi `PI_WEB_TOKEN` được đặt — nếu không, bất kỳ ai có thể truy cập địa chỉ đã bind đều có thể xem các phiên và gửi chỉ dẫn cho pi. Để ghi đè lớp bảo vệ này nhằm kiểm thử trong mạng cục bộ, hãy truyền `--insecure`. **Không sử dụng `--insecure` trên Tailscale hoặc bất kỳ địa chỉ nào có thể truy cập từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần qua `?token=<token>` (hoặc lời nhắc đăng nhập). Khi token đến qua chuỗi truy vấn, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL với token đã được loại bỏ, vì vậy nó không lưu lại trên thanh địa chỉ hoặc lịch sử trình duyệt. Ưu tiên dạng header cho script và tự động hóa.

## Trò chuyện trên trình duyệt

Mở trang của một phiên và sử dụng ô soạn tin nhắn ở cuối trang để tiếp tục đúng phiên đó.

- `Enter` gửi, `Shift+Enter` chèn xuống dòng mới
- Kéo và thả hoặc dán hình ảnh trực tiếp vào ô soạn tin nhắn
- Bộ chọn mô hình và bộ chọn mức suy nghĩ nằm ở phần đầu trang — thay đổi được áp dụng ngay lập tức cho worker pi bên dưới
- Mỗi phiên đang hoạt động có worker `pi --mode rpc` riêng, vì vậy các phiên khác nhau không chặn nhau

## Chia sẻ phiên

Nhấp vào **Chia sẻ** trên trang của một phiên để tạo một GitHub Gist bí mật.

Yêu cầu:
- Đã cài đặt `gh`
- Đã hoàn tất `gh auth login`

Chia sẻ trả về:
- URL gist bí mật
- URL xem trước tại `https://pi.dev/session/#<gistId>`

Các gist được chia sẻ là ảnh chụp tĩnh và không cập nhật trực tiếp.

## Tự khởi động khi đăng nhập

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> Để dịch vụ khởi động cùng máy (trước khi đăng nhập), hãy dùng dịch vụ hệ thống thay thế:
> sao chép `init/pi-web.service` vào `/etc/systemd/system/` và sử dụng `sudo systemctl`.

### Windows

Trình cài đặt tự động cấu hình điều này mà không cần quyền quản trị: một mục `pi-web` trong `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` khởi chạy `~/.config/pi-web/pi-web-start.vbs` khi đăng nhập, tệp này khởi động tệp nhị phân ở chế độ ẩn (không có cửa sổ console) sau khi tải `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Để quản lý thủ công:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Không có cơ chế giám sát dịch vụ trên Windows: nếu pi-web gặp sự cố, nó sẽ ngừng hoạt động cho đến lần đăng nhập tiếp theo (launchd/systemd tự động khởi động lại nó trên các nền tảng khác).
