# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt với tệp đính kèm dạng văn bản hoặc hình ảnh
- Điều hướng một phản hồi đang chạy bằng tin nhắn tiếp theo, hoặc xếp tin nhắn vào hàng đợi để gửi khi phản hồi kết thúc
- Bảng lệnh `/` cho các mẫu prompt và kỹ năng, tự động hoàn thành `@` cho tệp và thư mục trong dự án
- Bắt đầu một phiên hoàn toàn mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình và chọn mức độ suy nghĩ ngay trong trình duyệt, theo từng phiên
- Trạng thái worker theo từng phiên (rảnh / đang chạy / lỗi) với khả năng tự động phục hồi khi gặp sự cố
- Nhiều phiên chạy song song — khởi động công việc ở một phiên, theo dõi luồng của phiên khác
- Lịch trình chạy prompt theo hẹn giờ (`/schedules`), mỗi lần chạy trong một phiên mới
- Các cuộc trò chuyện phụ btw dạng nổi để hỏi nhanh bên cạnh một phiên
- Xem lại git diff chưa commit, bình luận trên từng dòng và gửi bài đánh giá cho pi
- `PI_WEB_TOKEN` để mở truy cập LAN an toàn — mặc định bắt buộc với mọi bind non-loopback tường minh

### Đọc các phiên

- Duyệt phiên theo dự án, tìm kiếm theo tên và điều hướng toàn bộ cây tin nhắn
- Đổi tên phiên, và lưu trữ hoặc xóa phiên hay toàn bộ dự án, từ thanh bên
- Tự động đặt tiêu đề phiên
- Tab Artifacts cho các tệp do agent viết và các khối mã lớn hơn; ghi chú và chú thích nằm trong cùng thanh bên
- Cập nhật trực tiếp tăng dần trong khi pi vẫn đang chạy (qua fsnotify; độ trễ ~ms)
- Chế độ theo dõi để bám theo các phiên đang hoạt động
- Liên kết sâu đến từng tin nhắn
- Token, chi phí và mức sử dụng mô hình theo từng phiên
- Thông báo bằng âm thanh, qua trình duyệt và (qua HTTPS) thông báo đẩy khi có phản hồi
- Tải xuống phiên dưới dạng JSONL
- Các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) để mở phiên, hiện QR truy cập từ xa, đồng bộ phiên, và quản lý máy chủ cùng token của nó
- `/skill:pi-web` (`pi-web-ctl`) để một phiên có thể điều khiển pi-web bằng ngôn ngữ tự nhiên: tạo, đổi tên và nhắn tin cho phiên, thêm dự án, và quản lý lịch trình, sổ nháp của dự án và cài đặt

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
- Tải xuống từ GitHub Releases tệp nhị phân pi-web khớp với phiên bản gói và nền tảng của bạn
- Cài đặt vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, trình khởi chạy qua khóa Run trên Windows)
- Đăng ký các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (chạy `/pi-web help` để xem các lệnh con, bao gồm `token` và `set-token`)

Tính năng tự động đặt tiêu đề phiên được tích hợp sẵn trong pi-web (không phải trong extension) và được cấu hình trên trang `/settings`. Tính năng này được bật theo mặc định: pi-web tự động đặt tên phiên bằng một heuristic từ ngữ tích hợp miễn phí (không dùng AI), và đặt lại tiêu đề mỗi khi có tin nhắn mới. Bạn có thể chuyển sang đặt tiêu đề một lần cho mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay cho heuristic.

Trên Linux, tự khởi động được cấu hình dưới dạng dịch vụ systemd của người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt ghi lại `ExecStart` của dịch vụ thành đường dẫn thực tế của tệp nhị phân đã cài. Nếu Tailscale khả dụng khi chạy, pi-web công bố máy chủ localhost bằng Tailscale Serve HTTPS. Nếu systemd của người dùng không khả dụng, hãy chạy thủ công bằng `~/.pi/agent/bin/pi-web -o`.

Để chỉ cài đặt cho một dự án cụ thể (chia sẻ với nhóm của bạn qua `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Sau đó khởi động lại pi (hoặc chạy `/reload`), và dùng `/web`, `/pi-web`, `/remote`, `/refresh`. Quản lý token truy cập của bạn bằng `/pi-web token` và `/pi-web set-token`.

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

Lệnh này tải xuống tệp nhị phân pi-web mới nhất, cài đặt vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows) và thiết lập tự khởi động khi đăng nhập. Không cần Go, Node hay pi.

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

Bundle frontend được nhúng bởi `web/assets_embed.go`, nên `go build` cần
`web/dist` tồn tại trước. `make build` thực hiện cả hai bước theo đúng thứ tự; nếu bạn build
thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước
`go build ./cmd/pi-web`.

### Phát triển song song với bản đã cài đặt

Để bản đã cài đặt tiếp tục chạy trên cổng `31415`, sau đó khởi động bản checkout
mã nguồn ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` đặt biến môi trường phát triển nội bộ
`PI_WEB_DEV=1`, nhờ đó bản checkout mã nguồn dùng chung phiên, cài đặt và
dữ liệu SQLite với bản đã cài đặt, đồng thời giữ khóa runtime và tệp trạng thái
riêng cho việc phát triển. Các bản được cài đặt thông thường và khởi chạy thủ công
không thay đổi và vẫn giữ hành vi một phiên bản chạy duy nhất như ban đầu.

Để tránh trùng lặp công việc tự động, chế độ phát triển không chạy
vòng lặp lịch trình, bộ xử lý hàng đợi trò chuyện, tự động đặt tiêu đề hay thông báo đẩy. Các
yêu cầu trực tiếp thực hiện qua giao diện phát triển vẫn hoạt động. Đừng điều khiển cùng một
phiên trò chuyện từ cả hai bản cùng lúc; mỗi tiến trình có trình quản lý worker RPC
riêng.

`make dev` yêu cầu [Air](https://github.com/air-verse/air) để hot reload cho Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` là cơ chế nội bộ phục vụ phát triển, không phải là chế độ
chạy nhiều bản được hỗ trợ trong môi trường production.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1`
trên Windows), script này dừng bản đang chạy và xóa:

- tệp nhị phân pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` với bản cài đặt độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự khởi động (launchd plist trên macOS, dịch vụ systemd của người dùng trên Linux, mục khóa Run + các script khởi chạy trên Windows)

Dữ liệu của bạn được giữ lại để lần cài đặt sau tiếp tục từ nơi bạn đã dừng:
`~/.pi/agent/pi-web.sqlite`, các tệp phiên trong `~/.pi/agent/sessions/`,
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

Theo mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` đã được đặt**, pi-web cũng chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in ra URL HTTPS của tailnet. Nếu không có token, pi-web chỉ hoạt động trên loopback và bỏ qua Tailscale Serve, nên các thiết bị khác trong tailnet không thể truy cập agent khi chưa xác thực. Mọi bind non-loopback tường minh cũng yêu cầu đặt `PI_WEB_TOKEN`; truyền `--insecure` để bỏ qua khi thử nghiệm cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, sau đó dùng URL HTTPS của Tailscale được in ra trên điện thoại hoặc laptop của bạn trong tailnet.

Trên macOS, hãy cài đặt và mở Tailscale theo cách tương tác, chấp thuận lời nhắc quyền quản trị viên và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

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

> Theo mặc định, pi-web từ chối bind vào địa chỉ non-loopback trừ khi `PI_WEB_TOKEN` được đặt — nếu không, bất kỳ ai truy cập được địa chỉ đã bind đều có thể xem phiên và gửi chỉ thị cho pi. Để bỏ qua cơ chế bảo vệ này khi thử nghiệm trong mạng cục bộ, hãy truyền `--insecure`. **Đừng dùng `--insecure` trên Tailscale hoặc bất kỳ địa chỉ nào có thể truy cập từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần qua `?token=<token>` (hay lời nhắc đăng nhập). Khi token đến qua chuỗi truy vấn, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL đã loại bỏ token, để token không lưu lại trên thanh địa chỉ hay lịch sử trình duyệt. Nên ưu tiên dạng header cho script và tự động hóa.

## Sử dụng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy khác của bạn, ví dụ một máy tính để bàn và một máy chủ tại nhà. Bạn mở pi-web trên một máy, và nó kết nối đến các máy còn lại qua Tailscale. Mỗi máy giữ phiên, repo, công cụ và thông tin đăng nhập mô hình của riêng nó.

> **Bảo mật:** bất kỳ ai dùng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào. Chỉ thêm những máy bạn sở hữu, giữ bí mật cả hai token, và chỉ thêm chúng vào một pi-web mà bạn tin tưởng như chính các máy đó. Quyền truy cập là một chiều: máy bạn thêm vào không thể sử dụng máy này.

**Trên mỗi máy bạn muốn thêm:**

1. Cài đặt pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài đặt Tailscale và tham gia cùng tailnet.
3. Cài đặt pi-web. Phải là phiên bản có **Cài đặt → Máy**.
4. Tìm URL của máy bằng `/pi-web status` và token bằng `/pi-web token`, cả hai đều chạy trong pi. Dùng URL `remote:`, và bỏ `?token=` cùng mọi thứ phía sau. URL sẽ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy mà bạn mở pi-web:**

1. Đảm bảo máy này cũng có token. pi-web từ chối thêm máy nếu không có token. Nếu `/pi-web token` không hiển thị token nào, hãy đặt bằng `/pi-web set-token <token>`, rồi chạy `/pi-web restart`. Việc khởi động lại sẽ dừng mọi phiên đang chạy.
2. Mở **Cài đặt → Máy** và chọn **Thêm máy**.
3. Nhập URL Tailscale và token của máy kia, chọn **Kiểm tra kết nối**, rồi lưu.

Phần đầu trang giờ có một nút chọn máy. Ban đầu nút này ở **Tất cả máy**, hiển thị mọi thứ ở một nơi:

- Thanh bên liệt kê dự án và phiên của mọi máy, được nhóm theo máy.
- **Quản lý dự án** có menu **Máy** để chọn máy bạn đang thay đổi.
- Tìm kiếm (`⌘K`) sẽ tìm phiên trên mọi máy khi bạn bắt đầu gõ.

Thanh bên dưới ô tin nhắn cho biết máy của phiên đang dùng bao nhiêu CPU và bộ nhớ. Bạn có thể tắt thanh này trong **Cài đặt → Hiển thị phiên**.

Để xem từng máy một, hãy chọn máy đó từ nút ở đầu trang. pi-web ghi nhớ lựa chọn của bạn trong trình duyệt này.

Mỗi phiên vẫn chạy trên máy của riêng nó, và ô tin nhắn cho biết đó là máy nào. Tệp, git, ghi chú, mô hình và máy chủ MCP của phiên thuộc về máy đó, lịch trình của nó cũng vậy. Chủ đề, phông chữ, ngôn ngữ và âm thanh của bạn giữ nguyên trên tất cả các máy. Bạn có thể mở phiên từ các máy khác nhau trong các tab khác nhau. Để mở nhiều tab phiên cùng lúc, hãy dùng URL HTTPS của Tailscale: qua `http://127.0.0.1`, tab thứ ba có thể ngừng tải.

### Cài đặt cho nhiều máy

**Cài đặt** trên pi-web mà bạn mở sẽ quản lý tất cả các máy của bạn.

- **Một bộ chung cho tất cả máy:** chủ đề, phông chữ, ngôn ngữ, âm thanh, thông báo và những gì phiên hiển thị. Thay đổi một lần và áp dụng cho phiên của mọi máy.
- **Riêng cho từng máy:** mô hình mặc định, máy chủ MCP, lịch trình, tiêu đề phiên và một vài tùy chọn khác. Chọn một máy ở đầu mục, rồi thay đổi cài đặt của máy đó. **Lịch trình** liệt kê tất cả các máy cùng lúc.

Trang **Lịch trình** liệt kê lịch trình của mọi máy. Mỗi lịch trình chạy trên máy mà nó thuộc về, và chỉ khi pi-web đang chạy ở đó.

Bạn không thể thay đổi cài đặt của một máy khi máy đó ngoại tuyến. Các máy khác vẫn hoạt động bình thường.

### Trạng thái máy

| Trạng thái | Việc cần làm |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Ngoại tuyến | Các máy khác vẫn hoạt động. Kiểm tra xem máy có đang bật, đã kết nối Tailscale và đang chạy pi-web không |
| Token bị từ chối | Token của máy đã thay đổi. Chỉnh sửa máy và nhập token mới |
| Cần cập nhật pi-web | Cập nhật pi-web trên máy đó |
| pi không có mô hình dùng được | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

Xóa một máy chỉ đưa máy đó ra khỏi danh sách; các phiên của nó vẫn ở nguyên chỗ cũ. Để thu hồi quyền truy cập, ví dụ sau khi mất laptop, hãy thay đổi `PI_WEB_TOKEN` trên các máy đã được thêm vào nó, rồi khởi động lại pi-web trên từng máy.

Các token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, chỉ người dùng của bạn mới đọc được.

### Headless: máy không có trang web riêng

Nếu bạn chỉ sử dụng một máy thông qua một pi-web khác, bạn có thể tắt các trang web riêng của máy đó. Đây được gọi là chế độ headless. Đó vẫn là cùng một pi-web: phiên, lịch trình và cài đặt hoạt động như trước, nhưng chỉ từ pi-web mà máy được thêm vào. Địa chỉ riêng của máy không hiển thị trang nào và không có biểu mẫu đăng nhập.

Trước tiên hãy thêm máy vào pi-web chính của bạn và kiểm tra trạng thái của máy là **Sẵn sàng**.

**Bật chế độ này.** Trên máy không cần có trang web:

1. Thêm dòng này vào `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Chạy `/pi-web restart` trong pi. Lệnh này dừng các phiên đang chạy trên máy đó.

**Tắt chế độ này.** Xóa dòng đó, rồi chạy lại `/pi-web restart`.

Nếu bạn khởi động pi-web thủ công, hãy dùng `pi-web --headless` thay thế. Chế độ headless cần có token: pi-web không khởi động nếu thiếu token.

> Khi một máy ở chế độ headless và pi-web chính của bạn đang tắt, bạn không thể truy cập máy đó từ trình duyệt. Bạn vẫn có thể dùng pi trong terminal của máy.

## Trò chuyện trên trình duyệt

Mở một trang phiên và dùng ô soạn thảo ở cuối trang để tiếp tục chính phiên đó.

- `Enter` để gửi, `Shift+Enter` để chèn dòng mới
- Dán hình ảnh trực tiếp vào ô soạn thảo, hoặc chọn hình bằng nút đính kèm
- Bộ chọn mô hình và bộ chọn mức độ suy nghĩ nằm trên thanh công cụ của ô soạn thảo — thay đổi được áp dụng ngay cho worker pi bên dưới
- Khi pi đang làm việc, `Enter` xếp tin nhắn vào hàng đợi cho đến khi lượt chạy kết thúc và `Ctrl+Enter` (hoặc `⌘Enter`) điều hướng phản hồi hiện tại. Trên điện thoại, hãy xếp tin nhắn vào hàng đợi rồi chạm vào mũi tên trên hàng của tin nhắn đó để điều hướng. Nút dừng sẽ hủy lượt chạy
- Gõ `/` ở đầu tin nhắn để dùng mẫu prompt và kỹ năng, hoặc `@` ở bất kỳ đâu để chèn đường dẫn tệp hoặc thư mục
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

> Để dịch vụ khởi động cùng máy (trước khi đăng nhập), hãy dùng dịch vụ hệ thống thay thế:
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

Trên Windows không có cơ chế giám sát dịch vụ: nếu pi-web gặp sự cố, nó sẽ ngừng chạy
cho đến lần đăng nhập tiếp theo (launchd/systemd tự động khởi động lại nó trên các
nền tảng khác).

## Khắc phục sự cố

### Một nhà cung cấp hoạt động trong terminal, nhưng các mô hình của nó không xuất hiện trong pi-web

Có thể nhà cung cấp đó lấy thông tin đăng nhập từ một biến mà bạn đã đặt trong `~/.zshrc` hoặc `~/.bashrc`. Bản pi-web khởi động khi đăng nhập không đọc các tệp đó. Hãy đặt biến này vào cả `~/.config/pi-web/env`.

Ví dụ, nếu Claude Code đăng nhập bằng `CLAUDE_CODE_OAUTH_TOKEN`:

1. Thêm dòng này vào `~/.config/pi-web/env`, không có `export` và không có dấu ngoặc kép:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Chạy `/pi-web restart` trong pi. Thao tác này sẽ dừng các phiên mà pi-web đang chạy.

Sau đó, các mô hình sẽ xuất hiện trong bộ chọn mô hình. Nếu sau này bạn thay đổi token, hãy thay đổi cả trong tệp này rồi khởi động lại lần nữa.

Trên macOS, tính năng này cần phiên bản mới hơn beta.45. Nếu bạn tự khởi động pi-web theo cách thủ công trên macOS hoặc Linux, nó sẽ không đọc tệp này: nó dùng các biến của terminal mà bạn khởi động nó từ đó.
