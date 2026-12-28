# Cài đặt pi-web

Cách nhanh nhất là cài thông qua pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Sau đó mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi.

### Với npm 12

Kiểm tra phiên bản của bạn bằng `npm -v`. Với npm 12, bạn cần thêm một bước nữa: mở pi trong terminal và gõ lệnh này một lần.

```text
/pi-web install
```

npm 12 sẽ không chạy trình cài đặt của gói cho đến khi bạn chấp thuận. Vì vậy pi sẽ báo "Installed", nhưng chương trình pi-web vẫn chưa có. pi sẽ thông báo cho bạn biết điều này khi khởi chạy.

**Cập nhật:** từ bản beta.49 trở đi, nút cập nhật và `/pi-web update` không cần thêm bước nào. Chương trình cũ vẫn sẽ còn lại sau khi

- cập nhật từ bản beta.48 trở về trước
- chạy `pi update` hoặc `pi install`

Khi đó, hãy khởi chạy lại pi và gõ `/pi-web install`. Lệnh này sẽ hỏi trước vì nó sẽ khởi động lại pi-web và dừng các lượt chạy mà nó đã bắt đầu.

Nếu lệnh `/pi-web install` không tồn tại, gói của bạn đang ở bản beta.48 trở về trước. Các lệnh sau sẽ cài đặt chương trình:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nếu bạn cài đặt bằng `-l`, hãy dùng thư mục `.pi/npm` của dự án thay thế.

Chúng tôi mới chỉ kiểm thử cách này trên Linux.

## Yêu cầu

- **[pi](https://pi.dev)**, phiên bản 0.80.5 trở lên, đã đăng nhập vào một nhà cung cấp mô hình.
- **macOS, Linux hoặc Windows**, trên bộ xử lý Intel/AMD hoặc ARM.
- **Trên Windows**, cần một bash shell cho pi, ví dụ từ [Git for Windows](https://git-scm.com/download/win).
- **Tùy chọn:** [Tailscale](https://tailscale.com) để mở pi-web trên các thiết bị khác, và GitHub CLI `gh` để xem và mở pull request.

## Lệnh này làm gì

Với npm 12, ba mục đầu tiên chỉ diễn ra sau khi chạy [`/pi-web install`](#with-npm-12).

- Tải chương trình pi-web dành cho máy tính của bạn vào `~/.pi/agent/bin`.
- Tạo một mã token truy cập trong `~/.config/pi-web/env`, trừ khi bạn đã có sẵn.
- Khởi chạy pi-web và thiết lập để nó tự khởi chạy mỗi khi đăng nhập.
- Thêm các lệnh `/web`, `/remote`, `/refresh` và `/pi-web` vào pi. Với một cửa sổ pi đang mở sẵn, hãy chạy `/reload` để nhận các lệnh này.

### Cài đặt cho một dự án

Với `-l`, pi sẽ ghi gói vào `.pi/settings.json` của dự án hiện tại, để những người khác dùng dự án cũng có nó:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Cài đặt không cần gói pi

Cách này chỉ cài chương trình và cho nó tự khởi chạy khi đăng nhập. Các lệnh trong pi và `pi-web-ctl` sẽ không đi kèm.

macOS và Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, trong PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Chương trình được lưu vào `/usr/local/bin`, hoặc `~/.pi/agent/bin` trên Windows.

> pi-web đọc các phiên mà pi ghi ra. Nếu bạn chưa từng dùng pi trên máy tính này, hãy khởi chạy nó một lần và gửi một tin nhắn. Trước khi làm vậy, pi-web sẽ dừng với lỗi `sessions directory not found`.

## Tự tải chương trình

Mỗi [bản phát hành trên GitHub](https://github.com/ygncode/pi-web/releases) đều có các tệp sau:

| Máy tính | Tệp |
|---|---|
| Mac dùng chip Apple silicon | `pi-web-darwin-arm64` |
| Mac dùng chip Intel | `pi-web-darwin-amd64` |
| Linux, Intel hoặc AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel hoặc AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Trên macOS và Linux, hãy cấp quyền thực thi cho tệp và khởi chạy nó:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` sẽ mở trình duyệt. Một pi-web khởi chạy theo cách này sẽ không tự chạy lại khi đăng nhập; xem thêm [Khởi chạy khi đăng nhập](#start-at-login).

## Biên dịch từ mã nguồn

Bạn cần [Go](https://go.dev) 1.25 trở lên và Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Hãy dùng `make build`, đừng chỉ dùng `go build`: các trang web cần được biên dịch trước và nhúng vào chương trình. Để chạy bản biên dịch của bạn thay cho bản đã cài đặt, xem [Chạy bản biên dịch của riêng bạn](https://github.com/ygncode/pi-web#run-your-own-build).

## Cập nhật

pi-web kiểm tra phiên bản mới mỗi sáu giờ. Khi có bản mới, mục **Phiên bản** trong menu phiên (**⋯**) sẽ hiển thị cùng một nút để cập nhật và khởi động lại. Trên điện thoại, hãy vào **Cài đặt → Máy**. Trong pi, lệnh `/pi-web update` cũng làm điều tương tự.

**Với npm 12,** việc cập nhật từ bản beta.48 trở về trước sẽ giữ lại chương trình cũ. [Cách xử lý](#with-npm-12)

Cách này áp dụng cho pi-web được cài qua pi. Nếu bạn đã dùng [script không cần gói pi](#install-without-the-pi-package), hãy chạy lại script đó. Nếu bạn tự tải hoặc tự biên dịch chương trình, hãy làm lại bước đó.

Quá trình cập nhật sẽ khởi động lại pi-web. Việc này dừng các lượt chạy mà pi-web đã bắt đầu; bản thân các phiên vẫn được giữ nguyên.

Khi có nhiều máy, bạn có thể cập nhật tất cả từ **Cài đặt → Máy**. [Cách hoạt động](machines.md#update-pi-web-on-your-machines)

## Khởi chạy khi đăng nhập

Trình cài đặt sẽ thiết lập sẵn việc này:

| Hệ thống | Cách khởi chạy |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | Một mục trong khóa Run của registry, giúp khởi chạy pi-web mà không hiện cửa sổ |

Trên macOS và Linux, nó cũng tự khởi chạy lại nếu bị sập. Trên Windows thì không. Trên cả ba hệ thống, một phiên pi mới sẽ tự khởi chạy pi-web nếu nó chưa chạy.

`/pi-web start`, `/pi-web stop` và `/pi-web restart` hoạt động trên cả ba hệ thống. Sau khi dừng, pi-web sẽ tắt cho đến lần đăng nhập tiếp theo hoặc cho đến khi bạn mở lại pi. Trên Linux, bạn cũng có thể dùng systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Một user service trên Linux chỉ chạy khi bạn đăng nhập. Để pi-web chạy ngay từ lúc khởi động máy, ví dụ trên máy chủ, hãy cho phép các dịch vụ của bạn chạy mà không cần đăng nhập:

```bash
sudo loginctl enable-linger $USER
```

## Sử dụng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn. Phần này có trang hướng dẫn riêng: [Nhiều máy](machines.md).

## Gỡ cài đặt

Gõ lệnh này trong pi, ở terminal:

```text
/pi-web uninstall
```

Lệnh sẽ hỏi xác nhận trước. Sau đó nó dừng pi-web cùng các lượt chạy đã bắt đầu, rồi xóa chương trình, cấu hình khởi chạy khi đăng nhập và gói pi. Hãy khởi động lại pi sau đó để các lệnh pi-web biến mất.

- Chỉ chạy `pi remove` sẽ để pi-web tiếp tục chạy, vì npm không còn tự chạy script gỡ cài đặt của gói nữa.
- Nếu bạn đã dùng Tailscale, hãy xóa luôn địa chỉ: `tailscale serve --https=31415 off`.

### Với beta.48 trở về trước

Các phiên bản này không có `/pi-web uninstall`. Hãy tự chạy script gỡ cài đặt của chúng, rồi gỡ gói.

macOS và Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, trong PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Không dùng gói pi

Nếu bạn đã [cài đặt không cần gói pi](#install-without-the-pi-package) trên macOS hoặc Linux, hãy chạy lệnh này:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Dữ liệu của bạn

Dữ liệu của bạn luôn được giữ lại trong mọi trường hợp: các phiên trong `~/.pi/agent/sessions`, cơ sở dữ liệu `~/.pi/agent/pi-web.sqlite` và mã token trong `~/.config/pi-web/env`. Hãy xóa thủ công nếu bạn không còn cần chúng nữa.
