# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt với văn bản hoặc tệp đính kèm hình ảnh
- Điều hướng phản hồi đang chạy bằng một tin nhắn tiếp theo, hoặc xếp hàng tin nhắn để gửi khi phản hồi kết thúc
- Bảng lệnh `/` cho mẫu prompt và kỹ năng, tự động hoàn thành `@` cho tệp và thư mục trong dự án
- Bắt đầu một phiên hoàn toàn mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình trong trình duyệt và bộ chọn mức suy nghĩ, theo từng phiên
- Trạng thái worker theo phiên (rảnh / đang chạy / lỗi) với tự phục hồi khi gặp sự cố
- Nhiều phiên chạy song song — khởi động công việc trong một phiên, xem phiên khác truyền phát
- Lịch chạy một prompt theo hẹn giờ (`/schedules`), mỗi lần chạy trong một phiên mới
- Các cuộc trò chuyện bên lề btw nổi để hỏi nhanh bên cạnh một phiên
- Xem git diff chưa commit, bình luận trên từng dòng, và gửi bản xem xét cho pi
- `PI_WEB_TOKEN` để tiếp xúc LAN an toàn — mặc định bắt buộc cho bất kỳ bind không phải loopback rõ ràng nào

### Đọc phiên

- Duyệt phiên theo dự án, tìm kiếm theo tên, và điều hướng toàn bộ cây tin nhắn
- Đổi tên phiên, và lưu trữ hoặc xóa phiên hoặc toàn bộ dự án, từ thanh bên
- Tiêu đề phiên tự động
- Tab Artifacts cho các tệp agent đã ghi và các khối mã lớn hơn; ghi chú và chú thích trong cùng thanh bên
- Cập nhật tăng dần trực tiếp khi pi vẫn đang chạy (qua fsnotify; độ trễ ~ms)
- Chế độ theo dõi để bám theo các phiên đang hoạt động
- Liên kết sâu đến từng tin nhắn
- Token, chi phí và mức sử dụng mô hình theo phiên
- Âm thanh, trình duyệt và (qua HTTPS) thông báo đẩy khi phản hồi sẵn sàng
- Tải xuống một phiên dưới dạng JSONL
- Chia sẻ ảnh chụp tĩnh dưới dạng GitHub Gist bí mật
- Các lệnh pi `/web`, `/remote`, `/refresh`, và `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) để mở phiên, QR từ xa, đồng bộ phiên, và quản lý server cùng token của nó
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) để một phiên có thể quản lý lịch, sổ nháp dự án, và cài đặt bằng ngôn ngữ tự nhiên

## Yêu cầu

- [Go](https://go.dev) 1.25+ (chỉ để build từ mã nguồn)
- `pi` trong `PATH` của bạn cho trò chuyện trên trình duyệt/chuyển đổi mô hình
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
- Tải xuống binary pi-web tương ứng với phiên bản gói và nền tảng của bạn từ GitHub Releases
- Cài đặt nó vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, một trình khởi chạy Run-key trên Windows)
- Đăng ký các lệnh pi `/web`, `/remote`, `/refresh`, và `/pi-web` (chạy `/pi-web help` để xem các lệnh con, bao gồm `token` và `set-token`)

Tự động đặt tiêu đề phiên được tích hợp trong pi-web (không phải extension) và được cấu hình trên trang `/settings`. Nó bật theo mặc định: pi-web tự đặt tên phiên bằng một heuristic từ ngữ có sẵn miễn phí (không có AI), đặt lại tiêu đề mỗi khi có tin nhắn mới. Bạn có thể chuyển sang đặt tiêu đề một lần mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay vì heuristic.

Trên Linux, tự khởi động được cấu hình như một dịch vụ systemd người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt ghi lại `ExecStart` của nó thành đường dẫn binary đã cài thực tế. Nếu Tailscale có sẵn khi chạy, pi-web công bố server localhost với Tailscale Serve HTTPS. Nếu systemd người dùng không khả dụng, hãy chạy thủ công với `~/.pi/agent/bin/pi-web -o`.

Để cài đặt chỉ cho một dự án cụ thể (chia sẻ với nhóm của bạn qua `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Sau đó khởi động lại pi (hoặc chạy `/reload`), và dùng `/web`, `/pi-web`, `/remote`, `/refresh`. Quản lý token truy cập của bạn với `/pi-web token` và `/pi-web set-token`.

Nếu npm hủy với `ENOTEMPTY` khi đổi tên `@ygncode/pi-web`, hãy xóa các thư mục sao lưu ẩn cũ của npm và cài lại kênh beta:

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

Lệnh này tải xuống binary pi-web mới nhất, cài đặt nó vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows), và thiết lập tự khởi động khi đăng nhập. Không cần Go, Node, hay pi.

### Tải xuống binary

Các binary có sẵn được đính kèm vào mỗi [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

### Build từ mã nguồn

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Gói frontend được nhúng bởi `web/assets_embed.go`, nên `go build` cần
`web/dist` tồn tại trước. `make build` làm cả hai bước theo thứ tự; nếu bạn build
thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước
`go build ./cmd/pi-web`.

### Phát triển song song với một bản cài đặt đã cài

Để bản cài đặt đang chạy trên cổng `31415`, sau đó khởi động bản checkout mã nguồn ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` đặt môi trường phát triển nội bộ `PI_WEB_DEV=1`,
nên bản checkout mã nguồn chia sẻ phiên, cài đặt, và dữ liệu SQLite với bản cài đặt
trong khi giữ một khóa runtime và tệp trạng thái phát triển riêng. Các bản cài đặt
thông thường và bản khởi chạy thủ công không thay đổi và giữ hành vi một phiên bản
duy nhất ban đầu.

Để ngăn công việc tự động trùng lặp, chế độ phát triển không chạy vòng lặp
lịch, bộ xử lý hàng đợi trò chuyện, tự đặt tiêu đề, hoặc thông báo đẩy. Các
yêu cầu trực tiếp thực hiện qua giao diện phát triển vẫn hoạt động. Không điều khiển cùng một
phiên trò chuyện từ cả hai bản cùng lúc; mỗi tiến trình có trình quản lý worker RPC
riêng.

`make dev` yêu cầu [Air](https://github.com/air-verse/air) để tải lại nóng Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` là chi tiết hạ tầng của trình chạy phát triển, không phải chế độ đa phiên bản production
được hỗ trợ.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1`
trên Windows), dừng bản đang chạy và xóa:

- binary pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` cho bản cài đặt độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự khởi động (launchd plist trên macOS, dịch vụ systemd người dùng trên Linux, mục Run-key + script khởi chạy trên Windows)

Dữ liệu của bạn được giữ lại để lần cài đặt lại sau tiếp tục từ nơi bạn dừng:
`~/.pi/agent/pi-web.sqlite`, các tệp phiên của bạn dưới `~/.pi/agent/sessions/`,
và `~/.config/pi-web/env` (bao gồm `PI_WEB_TOKEN`). Hãy xóa chúng thủ công nếu bạn muốn bắt đầu lại từ đầu.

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

Mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` được đặt**, pi-web cũng chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in ra URL HTTPS tailnet. Không có token, pi-web chỉ giữ loopback và bỏ qua Tailscale Serve, nên các peer trong tailnet không thể truy cập agent mà không xác thực. Bất kỳ bind không phải loopback rõ ràng nào cũng yêu cầu `PI_WEB_TOKEN` được đặt; truyền `--insecure` để bỏ qua cho thử nghiệm cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, sau đó dùng URL HTTPS Tailscale được in ra từ điện thoại hoặc laptop của bạn trong tailnet.

Trên macOS, cài đặt và mở Tailscale theo cách tương tác, chấp thuận lời nhắc quản trị viên, và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

Trên Linux, cho phép người dùng của bạn quản lý Tailscale trước khi cài đặt/chạy pi-web, nếu không `tailscale serve` có thể cần sudo và tự khởi động có thể thất bại:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Mặc định, pi-web từ chối bind vào địa chỉ không phải loopback trừ khi `PI_WEB_TOKEN` được đặt — nếu không, bất kỳ ai có thể tiếp cận địa chỉ đã bind đều có thể xem phiên và gửi chỉ thị cho pi. Để bỏ qua bảo vệ này cho thử nghiệm mạng cục bộ, truyền `--insecure`. **Không dùng `--insecure` trên Tailscale hoặc bất kỳ địa chỉ nào có thể truy cập từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần qua `?token=<token>` (hoặc lời nhắc đăng nhập). Khi token đến qua chuỗi truy vấn, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL với token đã bị loại bỏ, nên nó không nằm lại trên thanh địa chỉ hoặc lịch sử trình duyệt. Ưu tiên dạng header cho script và tự động hóa.

## Trò chuyện trên trình duyệt

Mở một trang phiên và dùng hộp soạn thảo ở dưới cùng để tiếp tục đúng phiên đó.

- `Enter` gửi, `Shift+Enter` chèn dòng mới
- Dán hình ảnh trực tiếp vào hộp soạn thảo, hoặc chọn chúng bằng nút đính kèm
- Bộ chọn mô hình và bộ chọn mức suy nghĩ nằm trong thanh công cụ hộp soạn thảo — thay đổi áp dụng ngay cho worker pi bên dưới
- Khi pi đang làm việc, `Enter` điều hướng phản hồi hiện tại; nút Queue giữ một tin nhắn cho đến khi lượt chạy kết thúc
- Gõ `/` ở đầu tin nhắn cho mẫu prompt và kỹ năng, hoặc `@` ở bất kỳ đâu cho đường dẫn tệp hoặc thư mục
- Mỗi phiên đang hoạt động có worker `pi --mode rpc` chuyên dụng riêng, nên các phiên khác nhau không chặn nhau

## Chia sẻ phiên

Mở menu hành động phiên trên trang phiên và chọn **Share** để tạo một GitHub Gist bí mật.

Yêu cầu:
- `gh` đã cài đặt
- `gh auth login` đã hoàn tất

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

> Để dịch vụ khởi động cùng hệ thống (trước khi đăng nhập), hãy dùng dịch vụ hệ thống thay thế:
> sao chép `init/pi-web.service` vào `/etc/systemd/system/` và dùng `sudo systemctl`.

### Windows

Trình cài đặt tự động cấu hình điều này, không cần quyền admin: một
mục `pi-web` dưới `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
khởi chạy `~/.config/pi-web/pi-web-start.vbs` khi đăng nhập, mục này khởi động binary
ẩn (không có cửa sổ console) sau khi tải `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Để quản lý nó thủ công:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Không có giám sát dịch vụ trên Windows: nếu pi-web gặp sự cố nó sẽ dừng cho đến lần
đăng nhập tiếp theo (launchd/systemd tự động khởi động lại nó trên các
nền tảng khác).
