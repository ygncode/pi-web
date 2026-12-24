# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt bằng văn bản hoặc tệp đính kèm hình ảnh
- Điều hướng một phản hồi đang chạy bằng một tin nhắn tiếp theo, hoặc xếp hàng tin nhắn để gửi khi nó kết thúc
- Bảng `/` cho các mẫu prompt và kỹ năng, tự động hoàn thành `@` cho tệp và thư mục trong dự án
- Bắt đầu một phiên hoàn toàn mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình và bộ chọn mức suy nghĩ trong trình duyệt, theo từng phiên
- Trạng thái worker theo từng phiên (nhàn rỗi / đang chạy / lỗi) với tự động phục hồi khi gặp sự cố
- Nhiều phiên chạy song song — bắt đầu công việc trong một phiên, xem một phiên khác truyền dữ liệu
- Các lịch chạy prompt theo hẹn giờ (`/schedules`), mỗi lần chạy trong một phiên mới
- Các cuộc trò chuyện phụ nổi btw để hỏi nhanh bên cạnh một phiên
- Xem lại diff git chưa commit, bình luận trên các dòng, và gửi bài xem lại cho pi
- `PI_WEB_TOKEN` để phơi bày an toàn qua LAN — mặc định được yêu cầu cho bất kỳ bind không phải loopback nào được chỉ định rõ

### Đọc các phiên

- Duyệt các phiên theo dự án, tìm kiếm theo tên, và điều hướng toàn bộ cây tin nhắn
- Đổi tên phiên, và lưu trữ hoặc xóa phiên hoặc toàn bộ dự án, từ thanh bên
- Tự động đặt tiêu đề phiên
- Tab Artifacts cho các tệp agent đã viết và các khối mã lớn hơn; ghi chú và chú thích trong cùng thanh bên
- Cập nhật tăng dần trực tiếp khi pi vẫn đang chạy (qua fsnotify; độ trễ ~ms)
- Chế độ theo dõi để theo dõi các phiên đang hoạt động
- Liên kết sâu đến từng tin nhắn
- Token, chi phí và mức sử dụng mô hình theo từng phiên
- Thông báo âm thanh, trình duyệt và (qua HTTPS) đẩy khi phản hồi đã sẵn sàng
- Tải xuống một phiên dưới dạng JSONL
- Chia sẻ ảnh chụp tĩnh dưới dạng GitHub Gist bí mật
- Các lệnh `/web`, `/remote`, `/refresh`, và `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) của pi để mở phiên, QR từ xa, đồng bộ phiên, và quản lý máy chủ cùng token của nó
- `/skill:pi-web` (`pi-web-ctl`) để một phiên có thể điều khiển pi-web bằng ngôn ngữ tự nhiên: tạo, đổi tên và nhắn tin cho các phiên, thêm dự án, và quản lý lịch, sổ tay dự án và cài đặt

## Yêu cầu

- [Go](https://go.dev) 1.25+ (chỉ để build từ mã nguồn)
- `pi` trên `PATH` của bạn để chat/chuyển đổi mô hình trong trình duyệt
- Tùy chọn: `gh` để chia sẻ
- Trên Windows: pi cần một shell bash cho công cụ shell của nó — [Git for Windows](https://git-scm.com/download/win) là đủ (xem tài liệu Windows của pi)

## Cài đặt

### Gói Pi (khuyến nghị)

```bash
pi install npm:@ygncode/pi-web@beta
```

Lệnh đơn này:
- Cài đặt gói npm pi dưới thư mục gói của pi
- Chạy script `postinstall` của gói (`install.sh`, hoặc `install.ps1` trên Windows)
- Tải xuống binary pi-web khớp với phiên bản gói và nền tảng của bạn từ GitHub Releases
- Cài đặt nó vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự động khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, trình khởi chạy Run-key trên Windows)
- Đăng ký các lệnh `/web`, `/remote`, `/refresh`, và `/pi-web` của pi (chạy `/pi-web help` để xem các lệnh con của nó, bao gồm `token` và `set-token`)

Tự động đặt tiêu đề phiên được tích hợp trong pi-web (không phải extension) và được cấu hình trên trang `/settings`. Nó được bật theo mặc định: pi-web tự động đặt tên các phiên bằng heuristic từ ngữ tích hợp miễn phí (không dùng AI), đặt lại tiêu đề sau mỗi tin nhắn mới. Bạn có thể chuyển sang đặt tiêu đề một lần cho mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay vì heuristic.

Trên Linux, tự động khởi động được cấu hình như một dịch vụ systemd của người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt ghi lại `ExecStart` của nó thành đường dẫn binary thực tế đã cài đặt. Nếu Tailscale khả dụng khi chạy, pi-web xuất bản máy chủ localhost bằng Tailscale Serve HTTPS. Nếu systemd của người dùng không khả dụng, hãy chạy thủ công bằng `~/.pi/agent/bin/pi-web -o`.

Để chỉ cài đặt cho một dự án cụ thể (chia sẻ với nhóm của bạn qua `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Sau đó khởi động lại pi (hoặc chạy `/reload`), và sử dụng `/web`, `/pi-web`, `/remote`, `/refresh`. Quản lý token truy cập của bạn bằng `/pi-web token` và `/pi-web set-token`.

Nếu npm bị hủy với `ENOTEMPTY` khi đổi tên `@ygncode/pi-web`, hãy xóa các thư mục sao lưu ẩn cũ của npm và cài đặt lại kênh beta:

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

Lệnh này tải xuống binary pi-web mới nhất, cài đặt nó vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows), và thiết lập tự động khởi động khi đăng nhập. Không cần Go, Node, hay pi.

### Tải xuống binary

Các binary dựng sẵn được đính kèm vào mỗi [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Bundle frontend được nhúng bởi `web/assets_embed.go`, vì vậy `go build` cần `web/dist` tồn tại trước. `make build` thực hiện cả hai bước theo thứ tự; nếu bạn build thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước `go build ./cmd/pi-web`.

### Phát triển song song với một bản cài đặt đang chạy

Để bản cài đặt đang chạy trên cổng `31415`, sau đó khởi động bản checkout mã nguồn ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` thiết lập môi trường phát triển nội bộ `PI_WEB_DEV=1`, vì vậy bản checkout mã nguồn chia sẻ phiên, cài đặt và dữ liệu SQLite với bản cài đặt trong khi vẫn giữ một khóa runtime và tệp trạng thái phát triển riêng. Các bản cài đặt thường và các bản khởi chạy thủ công không thay đổi và giữ hành vi một-phiên-bản gốc.

Để ngăn công việc tự động trùng lặp, chế độ phát triển không chạy vòng lặp lịch, bộ xử lý hàng đợi chat, tự động đặt tiêu đề, hay thông báo đẩy. Các yêu cầu trực tiếp thực hiện qua giao diện phát triển vẫn hoạt động. Không điều khiển cùng một phiên chat từ cả hai bản cài đặt cùng lúc; mỗi tiến trình có trình quản lý worker RPC riêng.

`make dev` yêu cầu [Air](https://github.com/air-verse/air) để tải lại nóng Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` là hạ tầng của harness phát triển, không phải chế độ đa-bản-cài đặt production được hỗ trợ.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1` trên Windows), dừng bản cài đặt đang chạy và xóa:

- binary pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` đối với bản cài đặt độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự động khởi động (launchd plist trên macOS, systemd user service trên Linux, mục Run-key + script khởi chạy trên Windows)

Dữ liệu của bạn được bảo toàn để lần cài đặt lại sau này tiếp tục từ nơi bạn đã dừng: `~/.pi/agent/pi-web.sqlite`, các tệp phiên của bạn dưới `~/.pi/agent/sessions/`, và `~/.config/pi-web/env` (bao gồm `PI_WEB_TOKEN`). Hãy xóa thủ công những thứ đó nếu bạn muốn bắt đầu lại từ đầu.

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

Theo mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` được thiết lập**, pi-web cũng chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in URL tailnet HTTPS. Nếu không có token, pi-web chỉ giữ loopback và bỏ qua Tailscale Serve, để các peer trong tailnet không thể truy cập agent mà không xác thực. Bất kỳ bind không phải loopback nào được chỉ định rõ cũng yêu cầu `PI_WEB_TOKEN` được thiết lập; truyền `--insecure` để ghi đè cho việc kiểm thử cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, sau đó sử dụng URL Tailscale HTTPS được in ra từ điện thoại hoặc máy tính xách tay của bạn trong tailnet.

Trên macOS, hãy cài đặt và mở Tailscale tương tác, phê duyệt lời nhắc quản trị viên, và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

Trên Linux, hãy cho phép người dùng của bạn quản lý Tailscale trước khi cài đặt/chạy pi-web, nếu không `tailscale serve` có thể yêu cầu sudo và tự động khởi động có thể thất bại:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Theo mặc định, pi-web từ chối bind vào một địa chỉ không phải loopback trừ khi `PI_WEB_TOKEN` được thiết lập — nếu không, bất kỳ ai có thể truy cập địa chỉ được bind đều có thể xem các phiên và gửi hướng dẫn cho pi. Để ghi đè bảo vệ này cho việc kiểm thử mạng cục bộ, hãy truyền `--insecure`. **Không dùng `--insecure` trên Tailscale hoặc bất kỳ địa chỉ nào có thể truy cập từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần qua `?token=<token>` (hoặc lời nhắc đăng nhập). Khi token đến qua chuỗi truy vấn, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL với token đã bị loại bỏ, để nó không tồn tại trong thanh địa chỉ hoặc lịch sử trình duyệt. Ưu tiên dạng header cho script và tự động hóa.

## Chat trong trình duyệt

Mở trang phiên và sử dụng hộp soạn ở cuối để tiếp tục chính phiên đó.

- `Enter` gửi, `Shift+Enter` chèn một dòng mới
- Dán hình ảnh trực tiếp vào hộp soạn, hoặc chọn chúng bằng nút đính kèm
- Bộ chọn mô hình và bộ chọn mức suy nghĩ nằm trong thanh công cụ của hộp soạn — các thay đổi được áp dụng ngay lập tức cho worker pi bên dưới
- Trong khi pi đang làm việc, `Enter` điều hướng phản hồi hiện tại; nút Queue giữ một tin nhắn cho đến khi lần chạy kết thúc
- Gõ `/` ở đầu tin nhắn cho các mẫu prompt và kỹ năng, hoặc `@` ở bất kỳ đâu cho một đường dẫn tệp hoặc thư mục
- Mỗi phiên đang hoạt động có worker `pi --mode rpc` chuyên dụng riêng, vì vậy các phiên khác nhau không chặn nhau

## Chia sẻ phiên

Mở menu hành động của phiên trên trang phiên và chọn **Share** để tạo một GitHub Gist bí mật.

Yêu cầu:
- `gh` đã được cài đặt
- `gh auth login` đã hoàn tất

Chia sẻ trả về:
- URL gist bí mật
- URL xem trước tại `https://pi.dev/session/#<gistId>`

Các gist được chia sẻ là ảnh chụp và không tự động cập nhật trực tiếp.

## Tự động khởi động khi đăng nhập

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

> Để dịch vụ khởi động khi khởi động máy (trước khi đăng nhập), thay vào đó hãy sử dụng dịch vụ system:
> sao chép `init/pi-web.service` vào `/etc/systemd/system/` và sử dụng `sudo systemctl`.

### Windows

Trình cài đặt tự động cấu hình điều này, không cần quyền admin: một mục
`pi-web` dưới `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
khởi chạy `~/.config/pi-web/pi-web-start.vbs` khi đăng nhập, thứ này khởi động binary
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

Không có giám sát dịch vụ trên Windows: nếu pi-web gặp sự cố, nó sẽ ở trạng thái tắt cho đến lần đăng nhập tiếp theo (launchd/systemd tự động khởi động lại nó trên các nền tảng khác).
