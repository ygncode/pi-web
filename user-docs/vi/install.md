# Cài đặt & Sử dụng

## Tính năng

### Điều khiển từ xa

- Tiếp tục bất kỳ phiên nào từ trình duyệt, kèm tệp đính kèm dạng văn bản hoặc hình ảnh
- Lái hướng một phản hồi đang chạy bằng tin nhắn tiếp theo, hoặc xếp tin nhắn vào hàng đợi để gửi khi phản hồi kết thúc
- Bảng lệnh `/` cho prompt template và skill, tự động hoàn thành `@` cho tệp và thư mục trong dự án
- Bắt đầu một phiên hoàn toàn mới trên bất kỳ đường dẫn dự án nào, ngay từ giao diện web
- Chuyển đổi mô hình và chọn mức độ suy luận ngay trong trình duyệt, theo từng phiên
- Trạng thái worker theo từng phiên (rảnh / đang chạy / lỗi), tự động khôi phục khi bị sập
- Nhiều phiên chạy song song — khởi động công việc ở phiên này, theo dõi phiên khác đang truyền dữ liệu
- Lịch chạy prompt theo hẹn giờ (`/schedules`), mỗi lần chạy là một phiên mới
- Khung chat phụ btw dạng nổi để hỏi nhanh bên cạnh một phiên
- Xem lại git diff chưa commit, bình luận trên từng dòng và gửi phần review cho pi
- `PI_WEB_TOKEN` để mở truy cập trong mạng LAN một cách an toàn — mặc định bắt buộc với mọi địa chỉ bind không phải loopback được chỉ định rõ

### Đọc phiên

- Duyệt phiên theo dự án, tìm theo tên và điều hướng toàn bộ cây tin nhắn
- Đổi tên phiên, lưu trữ hoặc xóa phiên hay cả dự án ngay từ thanh bên
- Tự động đặt tiêu đề phiên
- Tab Artifacts cho các tệp mà agent đã ghi và các khối mã lớn; ghi chú và chú thích nằm trong cùng thanh bên
- Chế độ xem Activity: mỗi chuỗi suy nghĩ và lệnh gọi công cụ là một dòng trong khung chat; bấm vào để xem các bước. Tắt tại **Settings → Session Display**
- Cập nhật tăng dần theo thời gian thực khi pi vẫn đang chạy (qua fsnotify; độ trễ cỡ ms)
- Chế độ Follow để bám theo phần cuối của các phiên đang hoạt động
- Liên kết trực tiếp đến từng tin nhắn
- Mức sử dụng token, chi phí và mô hình theo từng phiên
- Thông báo bằng âm thanh, trình duyệt và push (qua HTTPS) khi phản hồi đã sẵn sàng
- Tải phiên về dưới dạng JSONL
- Các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) để mở phiên, lấy QR truy cập từ xa, đồng bộ phiên, cũng như quản lý máy chủ và token của nó
- `/skill:pi-web` (`pi-web-ctl`) để một phiên có thể điều khiển pi-web bằng ngôn ngữ tự nhiên: tạo, đổi tên và nhắn tin cho phiên, thêm dự án, quản lý lịch, scratchpad của dự án và cài đặt

## Yêu cầu

- [Go](https://go.dev) 1.25+ (chỉ cần khi build từ mã nguồn)
- `pi` có trong `PATH` để chat và chuyển đổi mô hình trên trình duyệt
- Tùy chọn: `gh` để hiển thị và mở pull request
- Trên Windows: pi cần một shell bash cho công cụ shell của nó — chỉ cần [Git for Windows](https://git-scm.com/download/win) là đủ (xem tài liệu Windows của pi)

## Cài đặt

### Gói pi (khuyến nghị)

```bash
pi install npm:@ygncode/pi-web@beta
```

Chỉ một lệnh này sẽ:
- Cài gói pi dạng npm vào thư mục gói của pi
- Chạy script `postinstall` của gói (`install.sh`, hoặc `install.ps1` trên Windows)
- Tải tệp nhị phân pi-web khớp với phiên bản gói và nền tảng của bạn từ GitHub Releases
- Cài vào `~/.pi/agent/bin/pi-web` (`pi-web.exe` trên Windows)
- Thiết lập tự khởi động khi đăng nhập (launchd trên macOS, systemd trên Linux, trình khởi chạy qua Run key trên Windows)
- Đăng ký các lệnh pi `/web`, `/remote`, `/refresh` và `/pi-web` (chạy `/pi-web help` để xem các lệnh con, gồm cả `token` và `set-token`)

Tính năng tự đặt tiêu đề phiên được tích hợp sẵn trong pi-web (không phải trong extension) và được cấu hình ở trang `/settings`. Tính năng này bật theo mặc định: pi-web tự đặt tên phiên bằng một phương pháp heuristic dựa trên từ ngữ có sẵn, miễn phí (không dùng AI), và đặt lại tiêu đề sau mỗi tin nhắn mới. Bạn có thể chuyển sang chỉ đặt tiêu đề một lần cho mỗi phiên, và/hoặc chọn một mô hình để viết tiêu đề thông minh hơn thay cho heuristic.

Trên Linux, tự khởi động được cấu hình dưới dạng dịch vụ systemd của người dùng tại `~/.config/systemd/user/pi-web.service`. Trình cài đặt sẽ ghi lại `ExecStart` theo đường dẫn thực tế của tệp nhị phân đã cài. Nếu Tailscale sẵn sàng khi chạy, pi-web sẽ công bố máy chủ localhost qua HTTPS của Tailscale Serve. Nếu không dùng được systemd của người dùng, hãy chạy thủ công bằng `~/.pi/agent/bin/pi-web -o`.

Để chỉ cài cho một dự án cụ thể (chia sẻ với nhóm của bạn qua `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Sau đó khởi động lại pi (hoặc chạy `/reload`), rồi dùng `/web`, `/pi-web`, `/remote`, `/refresh`. Quản lý token truy cập bằng `/pi-web token` và `/pi-web set-token`.

Nếu npm dừng với lỗi `ENOTEMPTY` khi đổi tên `@ygncode/pi-web`, hãy xóa các thư mục sao lưu ẩn cũ của npm rồi cài lại kênh beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Cài nhanh (không cần công cụ build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Lệnh này tải tệp nhị phân pi-web mới nhất, cài vào `/usr/local/bin` (`~/.pi/agent/bin` trên Windows) và thiết lập tự khởi động khi đăng nhập. Không cần Go, Node hay pi.

### Tải tệp nhị phân

Các tệp nhị phân build sẵn được đính kèm trong mỗi [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Gói frontend được nhúng bởi `web/assets_embed.go`, vì vậy `go build` cần có sẵn
`web/dist` trước. `make build` thực hiện cả hai bước theo đúng thứ tự; nếu bạn
build thủ công, hãy chạy `npm --prefix web install && npm --prefix web run build` trước
`go build ./cmd/pi-web`.

### Phát triển song song với một bản đã cài

Cứ để bản đã cài chạy trên cổng `31415`, rồi khởi động mã nguồn đã checkout
ở chế độ phát triển:

```bash
make dev
```

Mở `http://127.0.0.1:31416`. `make dev` thiết lập môi trường phát triển nội bộ
`PI_WEB_DEV=1`, nhờ đó bản chạy từ mã nguồn dùng chung phiên, cài đặt và
dữ liệu SQLite với bản đã cài, đồng thời giữ riêng khóa runtime và tệp trạng thái
cho phát triển. Các bản cài thông thường và bản khởi chạy thủ công không thay đổi
và vẫn giữ hành vi chỉ chạy một instance như trước.

Để tránh công việc tự động bị chạy trùng, chế độ phát triển không chạy vòng lặp
lịch, bộ xử lý hàng đợi chat, tự đặt tiêu đề hay thông báo push. Các yêu cầu trực
tiếp thực hiện qua giao diện phát triển vẫn hoạt động. Đừng điều khiển cùng một
phiên chat từ cả hai instance cùng lúc; mỗi tiến trình có trình quản lý RPC worker
riêng.

`make dev` cần [Air](https://github.com/air-verse/air) để hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` chỉ là phần hạ tầng phục vụ phát triển, không phải một chế độ
đa instance được hỗ trợ cho môi trường sử dụng thực tế.

## Gỡ cài đặt

```bash
pi remove npm:@ygncode/pi-web@beta
```

Lệnh này chạy script `preuninstall` của gói (`uninstall.sh`, hoặc `uninstall.ps1`
trên Windows), dừng instance đang chạy và xóa:

- tệp nhị phân pi-web (`~/.pi/agent/bin/pi-web`, hoặc `/usr/local/bin/pi-web` với bản cài độc lập)
- tệp phiên bản (`~/.pi/agent/pi-web-version`)
- tệp trạng thái runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- cấu hình tự khởi động (plist launchd trên macOS, dịch vụ systemd của người dùng trên Linux, mục Run key + các script khởi chạy trên Windows)

Dữ liệu của bạn được giữ lại để lần cài lại sau có thể tiếp tục từ chỗ đã dừng:
`~/.pi/agent/pi-web.sqlite`, các tệp phiên trong `~/.pi/agent/sessions/`,
và `~/.config/pi-web/env` (bao gồm `PI_WEB_TOKEN`). Hãy xóa thủ công nếu bạn muốn bắt đầu lại từ đầu.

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

Theo mặc định, pi-web bind vào `127.0.0.1`. Nếu Tailscale đang chạy với MagicDNS **và `PI_WEB_TOKEN` đã được đặt**, pi-web còn chạy `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` và in ra URL HTTPS của tailnet. Nếu không có token, pi-web chỉ lắng nghe trên loopback và bỏ qua Tailscale Serve, nên các thiết bị khác trong tailnet không thể truy cập agent mà không xác thực. Mọi địa chỉ bind không phải loopback được chỉ định rõ cũng yêu cầu phải đặt `PI_WEB_TOKEN`; truyền `--insecure` để bỏ qua khi thử nghiệm cục bộ.

## Truy cập từ xa

Để pi-web lắng nghe cục bộ, rồi dùng URL HTTPS của Tailscale được in ra từ điện thoại hoặc máy tính xách tay trong tailnet.

Trên macOS, hãy cài và mở Tailscale theo cách tương tác, chấp thuận lời nhắc quyền quản trị và đăng nhập. Sau đó chạy `/pi-web restart`, tiếp theo là `/remote`.

Trên Linux, hãy cho phép người dùng của bạn quản lý Tailscale trước khi cài/chạy pi-web, nếu không `tailscale serve` có thể yêu cầu sudo và tự khởi động có thể thất bại:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Theo mặc định, pi-web từ chối bind vào địa chỉ không phải loopback trừ khi `PI_WEB_TOKEN` được đặt — nếu không, bất kỳ ai truy cập được địa chỉ đó đều có thể xem phiên và gửi chỉ thị cho pi. Để bỏ qua cơ chế bảo vệ này khi thử nghiệm trong mạng cục bộ, hãy truyền `--insecure`. **Đừng dùng `--insecure` trên Tailscale hay bất kỳ địa chỉ nào truy cập được từ bên ngoài máy của bạn.**
>
> Client có thể truyền token qua header `Authorization: Bearer <token>`, header `X-Pi-Token`, hoặc một lần qua `?token=<token>` (hoặc qua màn hình đăng nhập). Khi token đến qua query string, pi-web đặt cookie `pi_token` và chuyển hướng đến cùng URL đó nhưng đã loại bỏ token, để token không còn nằm trên thanh địa chỉ hay trong lịch sử trình duyệt. Với script và tự động hóa, nên dùng cách truyền qua header.

## Sử dụng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy khác của bạn, chẳng hạn máy tính để bàn và máy chủ tại nhà. Bạn mở pi-web trên một máy, và nó kết nối đến các máy còn lại qua Tailscale. Mỗi máy giữ riêng phiên, repo, công cụ và thông tin đăng nhập mô hình của mình.

> **Bảo mật:** bất kỳ ai dùng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào. Chỉ thêm những máy thuộc sở hữu của bạn, giữ bí mật cả hai token, và chỉ thêm chúng vào một pi-web mà bạn tin cậy ngang với chính các máy đó. Quyền truy cập là một chiều: máy được thêm vào không thể dùng máy này.

**Trên mỗi máy bạn muốn thêm:**

1. Cài pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài Tailscale và tham gia cùng tailnet.
3. Cài pi-web. Phải là phiên bản có **Settings → Machines**.
4. Tìm URL của máy bằng `/pi-web status` và token bằng `/pi-web token`, cả hai đều chạy bên trong pi. Dùng URL `remote:`, và bỏ `?token=` cùng mọi thứ phía sau. URL sẽ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy bạn dùng để mở pi-web:**

1. Đảm bảo máy này cũng có token. pi-web từ chối thêm máy nếu không có token. Nếu `/pi-web token` không hiển thị gì, hãy đặt token bằng `/pi-web set-token <token>`, rồi chạy `/pi-web restart`. Việc khởi động lại sẽ dừng mọi phiên đang chạy.
2. Mở **Settings → Machines** và chọn **Add machine**.
3. Nhập URL Tailscale và token của máy kia, chọn **Test connection**, rồi lưu.

Giờ phần đầu trang có thêm nút chọn máy. Mặc định là **All machines**, hiển thị mọi thứ ở cùng một nơi:

- Thanh bên liệt kê dự án và phiên của mọi máy, nhóm theo từng máy.
- **Manage Projects** có menu **Machine** để chọn máy bạn muốn thay đổi.
- Tìm kiếm (`⌘K`) sẽ tìm phiên trên mọi máy ngay khi bạn gõ.

Thanh bên dưới ô nhập tin nhắn cho biết máy của phiên đó đang dùng bao nhiêu CPU và bộ nhớ. Bạn có thể tắt tại **Settings → Session Display**.

Để chỉ xem một máy tại một thời điểm, hãy chọn máy đó từ nút ở đầu trang. pi-web ghi nhớ lựa chọn của bạn trong trình duyệt này.

Mỗi phiên vẫn chạy trên máy của chính nó, và ô nhập tin nhắn cho biết đó là máy nào. Tệp, git, ghi chú, mô hình và máy chủ MCP của phiên thuộc về máy đó, lịch của nó cũng vậy. Giao diện màu, phông chữ, ngôn ngữ và âm thanh giống nhau trên tất cả các máy. Bạn có thể mở phiên từ các máy khác nhau trong các tab khác nhau. Để mở nhiều tab phiên cùng lúc, hãy dùng URL HTTPS của Tailscale: qua `http://127.0.0.1`, tab thứ ba có thể ngừng tải.

### Cài đặt khi dùng nhiều máy

**Settings** trên pi-web bạn đang mở quản lý tất cả các máy của bạn.

- **Một bộ dùng chung cho mọi máy:** giao diện màu, phông chữ, ngôn ngữ, âm thanh, thông báo và nội dung mà phiên hiển thị. Thay đổi một lần là áp dụng cho phiên trên mọi máy.
- **Riêng cho từng máy:** mô hình mặc định, máy chủ MCP, lịch, tiêu đề phiên và một vài tùy chọn khác. Chọn máy ở đầu mục, rồi thay đổi cài đặt của máy đó. **Schedules** liệt kê tất cả các máy cùng lúc.

Trang **Schedules** liệt kê lịch của mọi máy. Mỗi lịch chạy trên máy mà nó thuộc về, và chỉ khi pi-web đang chạy trên máy đó.

Bạn không thể thay đổi cài đặt của một máy khi máy đó đang ngoại tuyến. Các máy khác vẫn hoạt động bình thường.

### Trạng thái máy

| Trạng thái | Cần làm gì |
|---|---|
| Ready | Không cần làm gì |
| Offline | Các máy khác vẫn hoạt động. Kiểm tra xem máy đã bật, đã kết nối Tailscale và đang chạy pi-web chưa |
| Token rejected | Token của máy đã thay đổi. Sửa thông tin máy và nhập token mới |
| Needs a pi-web update | Cập nhật ngay từ đây, xem bên dưới |
| pi has no usable model | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

### Cập nhật pi-web trên các máy của bạn

**Settings → Machines** hiển thị phiên bản của mọi máy, kể cả máy bạn đang dùng. **Check for updates** tìm bản phát hành mới. **Update** cập nhật một máy, còn **Update all** cập nhật mọi máy cần cập nhật. Bạn có thể đóng trang trong lúc chờ.

- pi-web khởi động lại trên mỗi máy sau khi cập nhật. **Việc này sẽ dừng các phiên mà pi-web đang chạy trên máy đó**, và pi-web cho biết có bao nhiêu phiên trước khi bạn xác nhận. Nếu có phiên khác bắt đầu trên máy đó trước khi khởi động lại, pi-web sẽ không khởi động lại: máy tiếp tục chạy phiên bản cũ và bạn có thể cập nhật lại sau. Tin nhắn gửi trong vài giây cuối trước khi khởi động lại vẫn có thể bị mất, vì vậy tránh bắt đầu công việc trên một máy khi máy đó đang cập nhật.
- **Update all** cập nhật các máy khác trước và máy bạn đang dùng sau cùng. Nếu một máy thất bại, quá trình dừng tại đó và cho biết lỗi gì đã xảy ra.
- Các máy đang tắt, từ chối token hoặc đang chạy bản phát triển sẽ được bỏ qua.
- Nếu bạn khởi động pi-web thủ công trên một máy, sẽ không có gì khởi động lại nó sau khi cập nhật. Khi đó pi-web cài bản cập nhật và yêu cầu bạn khởi động lại trên máy đó. Phiên bản beta.45 trở về trước không phát hiện được trường hợp này: pi-web sẽ dừng tại đó và bạn phải khởi động lại.

Bạn cũng có thể yêu cầu pi, ví dụ "update pi-web on all my machines".

Xóa một máy chỉ là gỡ nó khỏi danh sách; các phiên của máy đó vẫn ở nguyên chỗ cũ. Để thu hồi quyền truy cập, ví dụ sau khi mất máy tính xách tay, hãy đổi `PI_WEB_TOKEN` trên những máy đã được thêm vào nó, rồi khởi động lại pi-web trên từng máy.

Các token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, chỉ người dùng của bạn mới đọc được.

### Headless: máy không có trang web riêng

Nếu bạn chỉ dùng một máy thông qua pi-web khác, bạn có thể tắt trang web riêng của máy đó. Đây gọi là chế độ headless. Vẫn là pi-web đó: phiên, lịch và cài đặt hoạt động như trước, nhưng chỉ từ pi-web mà máy được thêm vào. Địa chỉ riêng của máy không hiển thị trang nào và cũng không có màn hình đăng nhập.

Trước tiên hãy thêm máy vào pi-web chính của bạn và kiểm tra rằng trạng thái của nó là **Ready**.

**Bật.** Trên máy không cần hiển thị trang:

1. Thêm dòng này vào `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Chạy `/pi-web restart` trong pi. Việc này sẽ dừng các phiên đang chạy trên máy đó.

**Tắt.** Xóa dòng đó, rồi chạy lại `/pi-web restart`.

Nếu bạn khởi động pi-web thủ công, hãy dùng `pi-web --headless` thay thế. Chế độ headless cần có token: pi-web sẽ không khởi động nếu thiếu token.

> Khi một máy đang ở chế độ headless và pi-web chính của bạn đang tắt, bạn không thể truy cập máy đó từ trình duyệt. Bạn vẫn có thể dùng pi trong terminal của máy đó.

## Chat trên trình duyệt

Mở trang của một phiên và dùng ô soạn thảo ở cuối trang để tiếp tục đúng phiên đó.

- `Enter` để gửi, `Shift+Enter` để xuống dòng
- Dán hình ảnh trực tiếp vào ô soạn thảo, hoặc chọn bằng nút đính kèm
- Bộ chọn mô hình và mức độ suy luận nằm trên thanh công cụ của ô soạn thảo — thay đổi được áp dụng ngay cho pi worker bên dưới
- Khi pi đang làm việc, `Enter` xếp tin nhắn vào hàng đợi cho đến khi lượt chạy kết thúc, còn `Ctrl+Enter` (hoặc `⌘Enter`) lái hướng phản hồi hiện tại. Trên điện thoại, hãy xếp tin nhắn vào hàng đợi rồi chạm vào mũi tên trên dòng của nó để lái hướng. Nút dừng sẽ hủy lượt chạy
- Gõ `/` ở đầu tin nhắn để chọn prompt template và skill, hoặc `@` ở bất kỳ đâu để chèn đường dẫn tệp hay thư mục
- Mỗi phiên đang hoạt động có một worker `pi --mode rpc` riêng, nên các phiên khác nhau không chặn lẫn nhau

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

> Để dịch vụ khởi động cùng hệ thống (trước khi đăng nhập), hãy dùng dịch vụ hệ thống:
> sao chép `init/pi-web.service` vào `/etc/systemd/system/` và dùng `sudo systemctl`.

### Windows

Trình cài đặt tự cấu hình việc này mà không cần quyền quản trị: một mục
`pi-web` trong `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
sẽ chạy `~/.config/pi-web/pi-web-start.vbs` khi đăng nhập, script này khởi động
tệp nhị phân ở chế độ ẩn (không có cửa sổ console) sau khi nạp `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Để quản lý thủ công:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Trên Windows không có cơ chế giám sát dịch vụ: nếu pi-web bị sập, nó sẽ không chạy lại
cho đến lần đăng nhập tiếp theo (trên các nền tảng khác, launchd/systemd tự khởi động
lại nó).

## Khắc phục sự cố

### Một nhà cung cấp hoạt động trong terminal nhưng pi-web không thấy mô hình của nó

Có lẽ nhà cung cấp đó lấy thông tin đăng nhập từ một biến bạn đặt trong `~/.zshrc` hoặc `~/.bashrc`. pi-web khởi động khi đăng nhập không đọc các tệp đó. Hãy đặt biến đó cả trong `~/.config/pi-web/env`.

Ví dụ, nếu Claude Code đăng nhập bằng `CLAUDE_CODE_OAUTH_TOKEN`:

1. Thêm dòng này vào `~/.config/pi-web/env`, không có `export` và không có dấu ngoặc kép:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Chạy `/pi-web restart` trong pi. Việc này sẽ dừng các phiên mà pi-web đang chạy.

Sau đó các mô hình sẽ xuất hiện trong bộ chọn mô hình. Nếu sau này bạn đổi token, hãy đổi cả trong tệp này rồi khởi động lại.

Trên macOS, việc này cần phiên bản mới hơn beta.45. Nếu bạn khởi động pi-web thủ công trên macOS hoặc Linux, nó không đọc tệp này: nó dùng các biến của terminal nơi bạn khởi động nó.
