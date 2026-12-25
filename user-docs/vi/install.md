# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt với tệp đính kèm văn bản hoặc hình ảnh
- Điều hướng phản hồi đang chạy bằng một tin nhắn tiếp theo, hoặc xếp hàng tin nhắn để gửi khi phản hồi kết thúc
- Bảng lệnh `/` cho các mẫu prompt và skill, tự động hoàn thành `@` cho tệp và thư mục trong dự án
- Bắt đầu một phiên hoàn toàn mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình và chọn mức độ suy nghĩ ngay trong trình duyệt, theo từng phiên
- Trạng thái worker theo từng phiên (nhàn rỗi / đang chạy / lỗi) với khả năng tự động khôi phục khi gặp sự cố
- Nhiều phiên chạy song song — khởi động công việc ở phiên này, theo dõi luồng của phiên khác
- Lịch chạy một prompt theo hẹn giờ (`/schedules`), mỗi lần chạy trong một phiên mới
- Các cuộc trò chuyện phụ btw dạng nổi để hỏi nhanh bên cạnh một phiên
- Xem lại git diff chưa commit, bình luận trên từng dòng và gửi bản đánh giá cho pi
- `PI_WEB_TOKEN` để mở ra mạng LAN một cách an toàn — mặc định bắt buộc với mọi bind không phải loopback được chỉ định rõ ràng

### Đọc phiên

- Duyệt phiên theo dự án, tìm kiếm theo tên và điều hướng toàn bộ cây tin nhắn
- Đổi tên phiên, và lưu trữ hoặc xóa phiên hay toàn bộ dự án, từ thanh bên
- Tự động đặt tiêu đề phiên
- Tab Artifacts cho các tệp mà agent đã viết và các khối mã lớn hơn; ghi chú và chú thích trong cùng thanh bên
- Cập nhật tăng dần trực tiếp trong khi pi vẫn đang chạy (qua fsnotify; độ trễ ~ms)
- Chế độ theo dõi để bám theo các phiên đang hoạt động
- Liên kết sâu đến từng tin nhắn
- Token, chi phí và mức sử dụng mô hình theo từng phiên
- Thông báo bằng âm thanh, trình duyệt và (qua HTTPS) thông báo đẩy khi có phản hồi
- Tải phiên xuống dưới dạng JSONL
- Các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) để mở phiên, QR truy cập từ xa, đồng bộ phiên, và quản lý máy chủ cùng token của nó
- `/skill:pi-web` (`pi-web-ctl`) để một phiên có thể điều khiển pi-web bằng ngôn ngữ tự nhiên: tạo, đổi tên và nhắn tin cho các phiên, thêm dự án, và quản lý lịch, bảng ghi nháp của dự án cùng các cài đặt

## Yêu cầu

- [Go](https://go.dev) 1.25+ (chỉ khi build từ mã nguồn)
- `pi` trong `PATH` của bạn để trò chuyện/chuyển đổi mô hình trên trình duyệt
- Tùy chọn: `gh` để hiển thị và mở pull request
- Trên Windows: pi cần một bash shell cho công cụ shell của nó — [Git for Windows](https://git-scm.com/download/win) là đủ (xem tài liệu Windows của pi)

## Cài đặt

### Gói pi (khuyến nghị)

```bash
pi install npm:@ygncode/pi-web@beta
```

Lệnh duy nhất này:
- Cài đặt gói pi từ npm vào thư mục gói của pi
- Chạy script `postinstall` của gói (`install.sh`, hoặc `install.ps1` trên Windows)
- Tải xuống tệp nhị phân pi-web khớp với phiên bản gói và nền tảng của bạn từ GitHub Releases
- Cài đặt nó vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, trình khởi chạy qua khóa Run trên Windows)
- Đăng ký các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (chạy `/pi-web help` để xem các lệnh con, bao gồm `token` và `set-token`)

Tính năng tự động đặt tiêu đề phiên được tích hợp sẵn trong pi-web (không phải trong tiện ích mở rộng) và được cấu hình trên trang `/settings`. Tính năng này bật theo mặc định: pi-web tự động đặt tên phiên bằng một phương pháp heuristic dựa trên từ ngữ, miễn phí và có sẵn (không dùng AI), và đặt lại tiêu đề mỗi khi có tin nhắn mới. Bạn có thể chuyển sang đặt tiêu đề một lần cho mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay cho heuristic.

Trên Linux, tự khởi động được cấu hình dưới dạng dịch vụ systemd của người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt ghi lại `ExecStart` của dịch vụ thành đường dẫn thực tế của tệp nhị phân đã cài đặt. Nếu Tailscale khả dụng khi chạy, pi-web sẽ công bố máy chủ localhost bằng Tailscale Serve HTTPS. Nếu systemd của người dùng không khả dụng, hãy chạy thủ công bằng `~/.pi/agent/bin/pi-web -o`.

Để chỉ cài đặt cho một dự án cụ thể (chia sẻ với nhóm của bạn qua `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Sau đó khởi động lại pi (hoặc chạy `/reload`), và sử dụng `/web`, `/pi-web`, `/remote`, `/refresh`. Quản lý token truy cập của bạn bằng `/pi-web token` và `/pi-web set-token`.

Nếu npm dừng với lỗi `ENOTEMPTY` khi đổi tên `@ygncode/pi-web`, hãy xóa các thư mục sao lưu ẩn cũ của npm và cài đặt lại kênh beta:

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

Lệnh này tải xuống tệp nhị phân pi-web mới nhất, cài đặt vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows), và thiết lập tự khởi động khi đăng nhập. Không cần Go, Node hay pi.

### Tải tệp nhị phân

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

### Build từ mã nguồn

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Gói frontend được nhúng bởi `web/assets_embed.go`, nên `go build` cần
`web/dist` tồn tại trước. `make build` thực hiện cả hai bước theo đúng thứ tự; nếu bạn build
thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước
`go build ./cmd/pi-web`.

### Phát triển song song với một phiên bản đã cài đặt

Để phiên bản đã cài đặt tiếp tục chạy trên cổng `31415`, sau đó khởi động bản checkout
mã nguồn ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` đặt biến môi trường phát triển nội bộ
`PI_WEB_DEV=1`, nhờ đó bản checkout mã nguồn dùng chung phiên, cài đặt và
dữ liệu SQLite với phiên bản đã cài đặt, đồng thời giữ riêng khóa runtime
và tệp trạng thái dành cho phát triển. Các phiên bản được cài đặt thông thường và khởi chạy thủ công
không thay đổi và vẫn giữ hành vi một phiên bản duy nhất như ban đầu.

Để tránh công việc tự động bị trùng lặp, chế độ phát triển không chạy
vòng lặp lịch, bộ xử lý hàng đợi trò chuyện, tự động đặt tiêu đề hay thông báo đẩy. Các yêu cầu
trực tiếp thực hiện qua giao diện phát triển vẫn hoạt động. Không điều khiển cùng một
phiên trò chuyện từ cả hai phiên bản cùng lúc; mỗi tiến trình có trình quản lý
worker RPC riêng.

`make dev` yêu cầu [Air](https://github.com/air-verse/air) để hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` là cơ chế nội bộ phục vụ môi trường phát triển, không phải chế độ
nhiều phiên bản được hỗ trợ trong môi trường production.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1`
trên Windows), script này dừng phiên bản đang chạy và xóa:

- tệp nhị phân pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` với bản cài đặt độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự khởi động (plist launchd trên macOS, dịch vụ systemd của người dùng trên Linux, mục khóa Run + các script khởi chạy trên Windows)

Dữ liệu của bạn được giữ lại để lần cài đặt lại sau này tiếp tục từ nơi bạn đã dừng:
`~/.pi/agent/pi-web.sqlite`, các tệp phiên của bạn trong `~/.pi/agent/sessions/`,
và `~/.config/pi-web/env` (bao gồm `PI_WEB_TOKEN`). Hãy xóa chúng thủ công nếu bạn muốn làm lại từ đầu.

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

Theo mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` đã được đặt**, pi-web cũng chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in ra URL HTTPS của tailnet. Khi không có token, pi-web chỉ hoạt động trên loopback và bỏ qua Tailscale Serve, nên các máy ngang hàng trong tailnet không thể truy cập agent mà không xác thực. Mọi bind không phải loopback được chỉ định rõ ràng cũng yêu cầu đặt `PI_WEB_TOKEN`; truyền `--insecure` để bỏ qua yêu cầu này khi kiểm thử cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, sau đó dùng URL Tailscale HTTPS được in ra từ điện thoại hoặc laptop của bạn trong tailnet.

Trên macOS, hãy cài đặt và mở Tailscale theo cách tương tác, chấp thuận lời nhắc quyền quản trị viên và đăng nhập. Sau đó chạy `/pi-web restart`, rồi đến `/remote`.

Trên Linux, hãy cho phép người dùng của bạn quản lý Tailscale trước khi cài đặt/chạy pi-web, nếu không `tailscale serve` có thể yêu cầu sudo và tự khởi động có thể thất bại:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Theo mặc định, pi-web từ chối bind vào địa chỉ không phải loopback trừ khi `PI_WEB_TOKEN` đã được đặt — nếu không, bất kỳ ai truy cập được địa chỉ đã bind đều có thể xem các phiên và gửi chỉ thị cho pi. Để bỏ qua lớp bảo vệ này khi kiểm thử trong mạng cục bộ, hãy truyền `--insecure`. **Không dùng `--insecure` trên Tailscale hoặc bất kỳ địa chỉ nào có thể truy cập từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần duy nhất qua `?token=<token>` (hay lời nhắc đăng nhập). Khi token được gửi qua chuỗi truy vấn, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL đó nhưng đã loại bỏ token, để token không lưu lại trên thanh địa chỉ hay trong lịch sử trình duyệt. Ưu tiên dùng dạng header cho script và tự động hóa.

## Sử dụng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy khác của bạn, ví dụ một máy tính để bàn và một máy chủ tại nhà. Bạn mở pi-web trên một máy, và nó kết nối đến các máy còn lại qua Tailscale. Mỗi máy giữ riêng các phiên, repo, công cụ và thông tin đăng nhập mô hình của mình.

> **Bảo mật:** bất kỳ ai sử dụng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào đó. Chỉ thêm những máy bạn sở hữu, giữ bí mật cả hai token, và chỉ thêm chúng vào một pi-web mà bạn tin tưởng ngang với chính các máy đó. Quyền truy cập là một chiều: máy bạn thêm vào không thể sử dụng máy này.

**Trên mỗi máy bạn muốn thêm:**

1. Cài đặt pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài đặt Tailscale và tham gia cùng một tailnet.
3. Cài đặt pi-web. Phải là phiên bản có mục **Cài đặt → Máy**.
4. Tìm URL của máy bằng `/pi-web status` và token bằng `/pi-web token`, cả hai đều chạy từ bên trong pi. Dùng URL ở mục `remote:`, và bỏ `?token=` cùng mọi thứ phía sau. URL sẽ có dạng như `https://machine.tailnet.ts.net:31415`.

**Trên máy mà bạn mở pi-web:**

1. Đảm bảo máy này cũng có token. pi-web từ chối thêm máy nếu không có token. Nếu `/pi-web token` cho thấy chưa có, hãy đặt token bằng `/pi-web set-token <token>`, rồi chạy `/pi-web restart`. Việc khởi động lại sẽ dừng mọi phiên đang chạy.
2. Mở **Cài đặt → Máy** và chọn **Thêm máy**.
3. Nhập URL Tailscale và token của máy kia, chọn **Kiểm tra kết nối**, rồi lưu.

Phần đầu trang giờ có một nút mang tên máy hiện tại. Mọi thứ trên trang đều thuộc về máy đó: dự án, phiên, tệp, git, lịch, ghi chú, mô hình và máy chủ MCP. Chủ đề, phông chữ, ngôn ngữ và âm thanh của bạn giữ nguyên trên tất cả các máy. Bạn có thể mở các máy khác nhau trong các tab khác nhau. Để giữ nhiều tab phiên mở cùng lúc, hãy dùng URL Tailscale HTTPS: qua `http://127.0.0.1`, tab thứ ba có thể ngừng tải.

| Trạng thái | Việc cần làm |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Ngoại tuyến | Kiểm tra xem máy đã bật, đã kết nối Tailscale và đang chạy pi-web chưa |
| Token bị từ chối | Token của máy đã thay đổi. Chỉnh sửa máy và nhập token mới |
| Cần cập nhật pi-web | Cập nhật pi-web trên máy đó |
| pi không có mô hình nào dùng được | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

Việc gỡ một máy chỉ đưa nó ra khỏi danh sách; các phiên của nó vẫn ở nguyên chỗ cũ. Để thu hồi quyền truy cập, ví dụ sau khi mất laptop, hãy đổi `PI_WEB_TOKEN` trên các máy đã được thêm vào nó, rồi khởi động lại pi-web trên từng máy.

Các token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, chỉ người dùng của bạn mới đọc được.

## Trò chuyện trên trình duyệt

Mở một trang phiên và dùng khung soạn thảo ở cuối trang để tiếp tục chính phiên đó.

- `Enter` để gửi, `Shift+Enter` để chèn dòng mới
- Dán hình ảnh trực tiếp vào khung soạn thảo, hoặc chọn bằng nút đính kèm
- Bộ chọn mô hình và bộ chọn mức độ suy nghĩ nằm trên thanh công cụ của khung soạn thảo — thay đổi được áp dụng ngay cho worker pi bên dưới
- Khi pi đang làm việc, `Enter` xếp tin nhắn vào hàng đợi cho đến khi lượt chạy kết thúc, còn `Ctrl+Enter` (hoặc `⌘Enter`) điều hướng phản hồi hiện tại. Trên điện thoại, hãy xếp tin nhắn vào hàng đợi rồi chạm vào mũi tên trên hàng của tin nhắn để điều hướng. Nút dừng sẽ hủy lượt chạy
- Gõ `/` ở đầu tin nhắn để dùng mẫu prompt và skill, hoặc `@` ở bất kỳ đâu để chèn đường dẫn tệp hay thư mục
- Mỗi phiên đang hoạt động có worker `pi --mode rpc` riêng, nên các phiên khác nhau không chặn lẫn nhau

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

> Để dịch vụ khởi động cùng lúc bật máy (trước khi đăng nhập), hãy dùng dịch vụ hệ thống thay thế:
> sao chép `init/pi-web.service` vào `/etc/systemd/system/` và dùng `sudo systemctl`.

### Windows

Trình cài đặt tự động cấu hình việc này mà không cần quyền quản trị: một mục
`pi-web` trong `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
khởi chạy `~/.config/pi-web/pi-web-start.vbs` khi đăng nhập, script này khởi động tệp nhị phân
ở chế độ ẩn (không có cửa sổ console) sau khi nạp `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Để quản lý thủ công:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Trên Windows không có cơ chế giám sát dịch vụ: nếu pi-web gặp sự cố, nó sẽ ngừng hoạt động
cho đến lần đăng nhập tiếp theo (launchd/systemd tự động khởi động lại nó trên các
nền tảng khác).
