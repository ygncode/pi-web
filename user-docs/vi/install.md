# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt với văn bản hoặc hình ảnh đính kèm
- Điều hướng một phản hồi đang chạy bằng tin nhắn tiếp theo, hoặc xếp tin nhắn vào hàng đợi để gửi khi phản hồi kết thúc
- Bảng lệnh `/` cho các mẫu prompt và skill, tự động hoàn thành `@` cho tệp và thư mục trong dự án
- Bắt đầu một phiên hoàn toàn mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình và chọn mức độ suy nghĩ ngay trong trình duyệt, theo từng phiên
- Trạng thái worker theo từng phiên (rảnh / đang chạy / lỗi) với khả năng tự động phục hồi khi gặp sự cố
- Nhiều phiên chạy song song — khởi động công việc ở một phiên, theo dõi phiên khác đang truyền phát
- Lịch trình chạy một prompt theo hẹn giờ (`/schedules`), mỗi lần chạy trong một phiên mới
- Các cuộc trò chuyện phụ btw dạng nổi để hỏi nhanh bên cạnh một phiên
- Xem xét git diff chưa commit, bình luận trên từng dòng và gửi bản đánh giá cho pi
- `PI_WEB_TOKEN` để mở truy cập qua mạng LAN một cách an toàn — mặc định bắt buộc đối với mọi bind non-loopback được chỉ định rõ

### Đọc phiên

- Duyệt phiên theo dự án, tìm kiếm theo tên và điều hướng toàn bộ cây tin nhắn
- Đổi tên phiên, lưu trữ hoặc xóa phiên hay toàn bộ dự án, ngay từ thanh bên
- Tự động đặt tiêu đề phiên
- Tab Artifacts cho các tệp mà agent đã viết và các khối mã lớn hơn; ghi chú và chú thích nằm trong cùng thanh bên
- Cập nhật tăng dần trực tiếp trong khi pi vẫn đang chạy (qua fsnotify; độ trễ ~ms)
- Chế độ theo dõi để bám theo các phiên đang hoạt động
- Liên kết sâu đến từng tin nhắn
- Mức sử dụng token, chi phí và mô hình theo từng phiên
- Thông báo bằng âm thanh, trình duyệt và (qua HTTPS) thông báo đẩy khi có phản hồi
- Tải xuống một phiên dưới dạng JSONL
- Chia sẻ các bản chụp tĩnh dưới dạng GitHub Gist bí mật
- Các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) để mở phiên, hiển thị QR truy cập từ xa, đồng bộ phiên, và quản lý máy chủ cùng token của nó
- `/skill:pi-web` (`pi-web-ctl`) để một phiên có thể điều khiển pi-web bằng ngôn ngữ tự nhiên: tạo, đổi tên và nhắn tin cho các phiên, thêm dự án, và quản lý lịch trình, bảng ghi chú của dự án cùng các cài đặt

## Yêu cầu

- [Go](https://go.dev) 1.25+ (chỉ khi build từ mã nguồn)
- `pi` có trong `PATH` để trò chuyện/chuyển đổi mô hình trên trình duyệt
- Tùy chọn: `gh` để chia sẻ
- Trên Windows: pi cần một shell bash cho công cụ shell của nó — [Git for Windows](https://git-scm.com/download/win) là đủ (xem tài liệu Windows của pi)

## Cài đặt

### Gói pi (khuyến nghị)

```bash
pi install npm:@ygncode/pi-web@beta
```

Chỉ một lệnh này sẽ:
- Cài đặt gói pi từ npm vào thư mục gói của pi
- Chạy script `postinstall` của gói (`install.sh`, hoặc `install.ps1` trên Windows)
- Tải xuống tệp nhị phân pi-web phù hợp với phiên bản gói và nền tảng của bạn từ GitHub Releases
- Cài đặt nó vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, trình khởi chạy qua khóa Run trên Windows)
- Đăng ký các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (chạy `/pi-web help` để xem các lệnh con, bao gồm `token` và `set-token`)

Tính năng tự động đặt tiêu đề phiên được tích hợp sẵn trong pi-web (không phải trong tiện ích mở rộng) và được cấu hình trên trang `/settings`. Tính năng này được bật theo mặc định: pi-web tự động đặt tên phiên bằng một thuật toán heuristic dựa trên từ ngữ, miễn phí và có sẵn (không dùng AI), và đặt lại tiêu đề sau mỗi tin nhắn mới. Bạn có thể chuyển sang đặt tiêu đề một lần cho mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay cho heuristic.

Trên Linux, tính năng tự khởi động được cấu hình dưới dạng dịch vụ systemd của người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt ghi lại `ExecStart` của dịch vụ thành đường dẫn thực tế của tệp nhị phân đã cài đặt. Nếu Tailscale khả dụng khi chạy, pi-web sẽ công bố máy chủ localhost bằng Tailscale Serve HTTPS. Nếu systemd của người dùng không khả dụng, hãy chạy thủ công bằng `~/.pi/agent/bin/pi-web -o`.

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

Lệnh này tải xuống tệp nhị phân pi-web mới nhất, cài đặt vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows) và thiết lập tự khởi động khi đăng nhập. Không cần Go, Node hay pi.

### Tải xuống tệp nhị phân

Các tệp nhị phân dựng sẵn được đính kèm trong mỗi [bản phát hành GitHub](https://github.com/ygncode/pi-web/releases).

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

Sau đó chuyển nó vào PATH của bạn:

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

Bundle frontend được nhúng bởi `web/assets_embed.go`, vì vậy `go build` cần
`web/dist` tồn tại trước. `make build` thực hiện cả hai bước theo đúng thứ tự; nếu bạn build
thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước
`go build ./cmd/pi-web`.

### Phát triển song song với một phiên bản đã cài đặt

Để phiên bản đã cài đặt tiếp tục chạy trên cổng `31415`, sau đó khởi động bản checkout
mã nguồn ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` đặt môi trường phát triển nội bộ
`PI_WEB_DEV=1`, nhờ đó bản checkout mã nguồn dùng chung phiên, cài đặt và
dữ liệu SQLite với phiên bản đã cài đặt, trong khi vẫn giữ khóa runtime và tệp trạng thái
phát triển riêng. Các phiên bản được cài đặt thông thường và được khởi chạy thủ công
không thay đổi và vẫn giữ hành vi chỉ chạy một phiên bản như ban đầu.

Để tránh công việc tự động bị trùng lặp, chế độ phát triển không chạy
vòng lặp lịch trình, bộ xử lý hàng đợi trò chuyện, tính năng tự động đặt tiêu đề hay thông báo đẩy. Các yêu cầu
trực tiếp được thực hiện qua giao diện phát triển vẫn hoạt động. Không điều khiển cùng một
phiên trò chuyện từ cả hai phiên bản cùng lúc; mỗi tiến trình có trình quản lý worker RPC
riêng.

`make dev` yêu cầu [Air](https://github.com/air-verse/air) để hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` là cơ chế nội bộ phục vụ môi trường phát triển, không phải là chế độ
đa phiên bản được hỗ trợ cho môi trường production.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1`
trên Windows), script này dừng phiên bản đang chạy và xóa:

- tệp nhị phân pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` đối với bản cài đặt độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự khởi động (plist launchd trên macOS, dịch vụ systemd của người dùng trên Linux, mục khóa Run + các script khởi chạy trên Windows)

Dữ liệu của bạn được giữ lại để lần cài đặt lại sau này có thể tiếp tục từ nơi bạn đã dừng:
`~/.pi/agent/pi-web.sqlite`, các tệp phiên của bạn trong `~/.pi/agent/sessions/`,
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

Theo mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` đã được đặt**, pi-web cũng chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in ra URL HTTPS của tailnet. Nếu không có token, pi-web chỉ hoạt động trên loopback và bỏ qua Tailscale Serve, nên các thiết bị khác trong tailnet không thể truy cập agent khi chưa xác thực. Mọi bind non-loopback được chỉ định rõ cũng yêu cầu đặt `PI_WEB_TOKEN`; truyền `--insecure` để bỏ qua yêu cầu này khi thử nghiệm cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, sau đó dùng URL HTTPS Tailscale được in ra từ điện thoại hoặc laptop của bạn trong tailnet.

Trên macOS, hãy cài đặt và mở Tailscale theo cách tương tác, chấp thuận lời nhắc quyền quản trị viên và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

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

> Theo mặc định, pi-web từ chối bind vào địa chỉ non-loopback trừ khi `PI_WEB_TOKEN` đã được đặt — nếu không, bất kỳ ai có thể truy cập địa chỉ đó đều có thể xem các phiên và gửi chỉ thị cho pi. Để bỏ qua cơ chế bảo vệ này khi thử nghiệm trong mạng cục bộ, hãy truyền `--insecure`. **Không dùng `--insecure` trên Tailscale hoặc bất kỳ địa chỉ nào có thể truy cập từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần qua `?token=<token>` (hoặc lời nhắc đăng nhập). Khi token được gửi qua chuỗi truy vấn, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL đó với token đã được loại bỏ, để nó không lưu lại trên thanh địa chỉ hay trong lịch sử trình duyệt. Nên ưu tiên dạng header cho các script và tự động hóa.

## Sử dụng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy khác của bạn, ví dụ một máy tính để bàn và một máy chủ tại nhà. Bạn mở pi-web trên một máy, và nó kết nối với các máy còn lại qua Tailscale. Mỗi máy giữ các phiên, repo, công cụ và thông tin đăng nhập mô hình của riêng mình.

> **Bảo mật:** bất kỳ ai có thể sử dụng pi-web này đều có thể chạy lệnh trên mọi máy mà bạn thêm vào đó. Chỉ thêm những máy bạn sở hữu, giữ bí mật cả hai token, và chỉ thêm chúng vào một pi-web mà bạn tin tưởng ngang với chính các máy đó. Quyền truy cập là một chiều: máy bạn thêm vào không thể sử dụng máy này.

**Trên mỗi máy bạn muốn thêm:**

1. Cài đặt pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài đặt Tailscale và tham gia cùng một tailnet.
3. Cài đặt pi-web. Đó phải là phiên bản có **Settings → Machines**.
4. Tìm URL của máy bằng `/pi-web status` và token bằng `/pi-web token`, cả hai đều chạy từ bên trong pi. Dùng URL `remote:`, và bỏ `?token=` cùng mọi thứ phía sau nó. URL sẽ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy mà bạn mở pi-web:**

1. Đảm bảo máy này cũng có token. pi-web từ chối thêm máy nếu không có token. Nếu `/pi-web token` không hiển thị token nào, hãy đặt một token bằng `/pi-web set-token <token>`, sau đó chạy `/pi-web restart`. Việc khởi động lại sẽ dừng mọi phiên đang chạy.
2. Mở **Settings → Machines** và chọn **Add machine**.
3. Nhập URL Tailscale và token của máy kia, chọn **Test connection**, sau đó lưu.

Phần đầu trang giờ đây có một nút mang tên của máy hiện tại. Mọi thứ trên trang đều thuộc về máy đó: dự án, phiên, tệp, git, lịch trình, ghi chú, mô hình và máy chủ MCP. Chủ đề, phông chữ, ngôn ngữ và âm thanh của bạn được giữ nguyên trên tất cả các máy. Bạn có thể mở các máy khác nhau trong các tab khác nhau. Để giữ nhiều tab phiên mở cùng lúc, hãy dùng URL HTTPS Tailscale: qua `http://127.0.0.1`, tab thứ ba có thể ngừng tải.

| Trạng thái | Việc cần làm |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Ngoại tuyến | Kiểm tra xem máy đã bật, đã kết nối với Tailscale và đang chạy pi-web hay chưa |
| Token bị từ chối | Token của máy đã thay đổi. Chỉnh sửa máy và nhập token mới |
| Cần cập nhật pi-web | Cập nhật pi-web trên máy đó |
| pi không có mô hình dùng được | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

Việc gỡ một máy chỉ đưa nó ra khỏi danh sách; các phiên của nó vẫn ở nguyên chỗ cũ. Để thu hồi quyền truy cập, ví dụ sau khi mất laptop, hãy thay đổi `PI_WEB_TOKEN` trên các máy đã được thêm vào laptop đó, rồi khởi động lại pi-web trên từng máy.

Các token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, chỉ người dùng của bạn mới có thể đọc.

## Trò chuyện trên trình duyệt

Mở một trang phiên và dùng khung soạn thảo ở phía dưới để tiếp tục chính phiên đó.

- `Enter` để gửi, `Shift+Enter` để chèn dòng mới
- Dán hình ảnh trực tiếp vào khung soạn thảo, hoặc chọn chúng bằng nút đính kèm
- Bộ chọn mô hình và bộ chọn mức độ suy nghĩ nằm trên thanh công cụ của khung soạn thảo — các thay đổi được áp dụng ngay lập tức cho worker pi bên dưới
- Trong khi pi đang làm việc, `Enter` xếp tin nhắn vào hàng đợi cho đến khi lượt chạy kết thúc, còn `Ctrl+Enter` (hoặc `⌘Enter`) điều hướng phản hồi hiện tại. Trên điện thoại, hãy xếp tin nhắn vào hàng đợi rồi chạm vào mũi tên trên hàng của nó để điều hướng. Nút dừng sẽ hủy lượt chạy
- Gõ `/` ở đầu tin nhắn để dùng các mẫu prompt và skill, hoặc `@` ở bất kỳ đâu để chèn đường dẫn tệp hay thư mục
- Mỗi phiên đang hoạt động có worker `pi --mode rpc` riêng, nên các phiên khác nhau không chặn lẫn nhau

## Chia sẻ phiên

Mở menu thao tác phiên trên một trang phiên và chọn **Share** để tạo một GitHub Gist bí mật.

Yêu cầu:
- đã cài đặt `gh`
- đã hoàn tất `gh auth login`

Việc chia sẻ trả về:
- URL của gist bí mật
- URL xem trước tại `https://pi.dev/session/#<gistId>`

Các gist được chia sẻ là bản chụp và không cập nhật trực tiếp.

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

> Để dịch vụ khởi động khi máy khởi động (trước khi đăng nhập), hãy dùng dịch vụ hệ thống thay thế:
> sao chép `init/pi-web.service` vào `/etc/systemd/system/` và dùng `sudo systemctl`.

### Windows

Trình cài đặt tự động cấu hình việc này mà không cần quyền quản trị viên: một mục
`pi-web` trong `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
khởi chạy `~/.config/pi-web/pi-web-start.vbs` khi đăng nhập, tệp này khởi động tệp nhị phân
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

Không có cơ chế giám sát dịch vụ trên Windows: nếu pi-web gặp sự cố, nó sẽ ngừng hoạt động
cho đến lần đăng nhập tiếp theo (launchd/systemd tự động khởi động lại nó trên các
nền tảng khác).
