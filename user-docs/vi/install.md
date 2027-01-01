# Cài đặt pi-web

Cách nhanh nhất là cài qua pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Sau đó mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi.

### Với npm 12

Kiểm tra phiên bản bằng `npm -v`. Với npm 12, bạn cần làm thêm một bước: khởi động pi trong terminal và gõ lệnh này một lần.

```text
/pi-web install
```

npm 12 không chạy trình cài đặt của một gói cho đến khi bạn cho phép. Vì vậy pi báo "Installed", nhưng chương trình pi-web vẫn chưa có. pi sẽ cho bạn biết điều này khi khởi động.

**Cập nhật:** từ beta.49 trở đi, nút cập nhật và `/pi-web update` không cần thêm bước nào. Chương trình cũ vẫn còn đó sau khi

- cập nhật từ beta.48 hoặc cũ hơn
- chạy `pi update` hoặc `pi install`

Khi đó, hãy khởi động lại pi và gõ `/pi-web install`. Lệnh này hỏi bạn trước, vì nó khởi động lại pi-web và dừng các lượt chạy mà pi-web đã bắt đầu.

Nếu pi không nhận ra lệnh `/pi-web install`, gói của bạn là beta.48 hoặc cũ hơn. Các lệnh sau sẽ cài chương trình của gói đó:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nếu bạn đã cài với `-l`, hãy dùng thư mục `.pi/npm` của dự án thay cho thư mục trên.

Chúng tôi mới chỉ thử nghiệm cách này trên Linux.

## Những gì bạn cần

- **[pi](https://pi.dev)**, phiên bản 0.80.5 trở lên, đã đăng nhập vào một nhà cung cấp mô hình.
- **macOS, Linux hoặc Windows**, trên bộ xử lý Intel/AMD hoặc ARM.
- **Trên Windows**, một bash shell cho pi, ví dụ từ [Git for Windows](https://git-scm.com/download/win).
- **Không bắt buộc:** [Tailscale](https://tailscale.com) để mở pi-web trên các thiết bị khác, và GitHub CLI `gh` để xem và mở pull request.

## Lệnh này làm gì

Với npm 12, ba điểm đầu tiên chỉ diễn ra sau khi bạn chạy [`/pi-web install`](#with-npm-12).

- Tải chương trình pi-web dành cho máy tính của bạn vào `~/.pi/agent/bin`.
- Tạo một mã token truy cập trong `~/.config/pi-web/env`, trừ khi bạn đã có sẵn.
- Khởi động pi-web, và khởi động lại nó mỗi lần bạn đăng nhập.
- Thêm các lệnh `/web`, `/remote`, `/refresh` và `/pi-web` vào pi. Nếu pi đang mở sẵn, hãy chạy `/reload` để có các lệnh này.

### Cài cho một dự án

Với `-l`, pi ghi gói này vào `.pi/settings.json` của dự án hiện tại, để những người khác cùng dùng dự án cũng có gói:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Cài không kèm gói pi

Cách này chỉ cài chương trình và khởi động nó khi đăng nhập. Các lệnh trong pi và `pi-web-ctl` không đi kèm.

macOS và Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, trong PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Chương trình được đặt vào `/usr/local/bin`, hoặc vào `~/.pi/agent/bin` trên Windows.

## Tự tải chương trình

Mỗi [bản phát hành trên GitHub](https://github.com/ygncode/pi-web/releases) đều có các tệp sau:

| Máy tính | Tệp |
|---|---|
| Mac dùng chip Apple | `pi-web-darwin-arm64` |
| Mac dùng chip Intel | `pi-web-darwin-amd64` |
| Linux, Intel hoặc AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel hoặc AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Trên macOS và Linux, hãy cấp quyền thực thi cho tệp rồi khởi động:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` mở trình duyệt. Nếu bạn khởi động pi-web theo cách này, nó không tự khởi động lại khi đăng nhập; xem [Khởi động khi đăng nhập](#start-at-login).

## Build từ mã nguồn

Bạn cần [Go](https://go.dev) 1.26 trở lên và Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Hãy dùng `make build`, đừng chỉ dùng `go build`: các trang web được build trước rồi trở thành một phần của chương trình. Để chạy bản build của bạn thay cho bản đã cài, xem [Chạy bản build của riêng bạn](https://github.com/ygncode/pi-web#run-your-own-build).

## Cập nhật

pi-web kiểm tra phiên bản mới sáu tiếng một lần. Khi có phiên bản mới, mục **Phiên bản** trong menu của phiên (**⋯**) sẽ hiển thị, kèm một nút để cập nhật và khởi động lại. Trong pi, `/pi-web update` làm việc tương tự, nhưng không hỏi trước.

**Với npm 12,** khi cập nhật từ beta.48 hoặc cũ hơn, chương trình cũ vẫn giữ nguyên. [Cách xử lý](#with-npm-12)

Cách này dùng được khi bạn đã cài pi-web qua pi. Nếu bạn đã dùng [script không kèm gói pi](#install-without-the-pi-package), hãy chạy lại script đó. Nếu bạn đã tự tải hoặc tự build chương trình, hãy làm lại việc đó.

Mỗi lần cập nhật, pi-web sẽ khởi động lại. Việc này dừng các lượt chạy mà pi-web đã bắt đầu và đóng các [terminal](browser-terminal.md) đang mở. Bản thân các phiên vẫn được giữ lại. Các chương trình mà pi đã khởi động trong nền cũng có thể bị dừng. Trước khi bạn nhấn nút, cửa sổ cho biết có bao nhiêu lượt chạy và terminal, cùng số tác vụ nền mà pi-web biết. Nếu trong lúc đó có lượt chạy hoặc terminal mới bắt đầu, pi-web không khởi động lại mà hỏi bạn lần nữa.

Nếu bạn tự khởi động pi-web bằng tay trên macOS hoặc Linux, pi-web có thể vẫn tắt sau khi cập nhật cho đến khi bạn khởi động lại nó. Cửa sổ sẽ cảnh báo bạn.

**Phiên bản** luôn cập nhật pi-web mà bạn đã mở, kể cả khi bạn đang xem một phiên trên máy khác. Nếu có nhiều máy, hãy cập nhật tất cả từ **Cài đặt → Máy**. [Cách hoạt động](machines.md#update-pi-web-on-your-machines) Những máy tính bạn đã kết nối với trang web piremotecontrol cũng có thể [được cập nhật từ đó](remote-access.md#update-pi-web-from-the-website).

### Tự động cập nhật

pi-web cũng có thể tự cập nhật vào ban đêm. Tính năng này **tắt** cho đến khi bạn bật, và phải bật riêng trên từng máy tính: **Cài đặt → Máy → Tự động cập nhật**, hoặc `pi-web-ctl server auto-update on`.

pi-web chỉ cập nhật khi đáp ứng tất cả các điều kiện sau:

- Giờ trên máy tính đó là từ 02:00 đến 05:00, và máy tính đang bật.
- Trong 30 phút qua không có gì chạy: không có phiên, không có terminal, không có tác vụ nền nào mà pi-web biết. Cũng không có [lịch trình](schedules.md) nào sắp đến giờ.
- Phiên bản mới đã phát hành được 12 tiếng. Nếu trong thời gian đó phát hiện phiên bản bị lỗi, chúng tôi vẫn có thể thu hồi.

Lần tới khi bạn mở pi-web, nó sẽ báo một lần cho biết phiên bản hiện tại, hoặc đã xảy ra lỗi gì. Nếu phiên bản mới không khởi động được, phiên bản cũ sẽ được khôi phục, và pi-web không tự thử lại phiên bản đó nữa. Nếu không cài được, ví dụ vì không có mạng, pi-web chỉ thử tối đa trong ba đêm. Trường hợp lần nào cũng có thứ gì đó bắt đầu chạy trên máy tính cũng vậy.

Tính năng này không hoạt động trên Windows, khi bạn khởi động pi-web bằng tay, khi cài đặt của pi giữ pi-web ở một phiên bản cố định, hoặc khi pi dùng trình quản lý gói khác npm. Khi đó trang sẽ cho biết lý do.

## Khởi động khi đăng nhập

Trình cài đặt thiết lập sẵn việc này:

| Hệ điều hành | Cách khởi động |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | Dịch vụ người dùng của systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Một mục trong khóa Run của registry, khởi động pi-web mà không mở cửa sổ |

Trên macOS và Linux, pi-web cũng tự khởi động lại sau khi gặp sự cố. Trên Windows thì không. Trên cả ba hệ điều hành, một phiên pi mới sẽ khởi động pi-web nếu nó chưa chạy.

`/pi-web start`, `/pi-web stop` và `/pi-web restart` hoạt động trên cả ba. Sau khi dừng, pi-web vẫn tắt cho đến lần đăng nhập tiếp theo hoặc cho đến khi bạn khởi động lại pi. Trên Linux, bạn cũng có thể dùng systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Trên Linux, dịch vụ người dùng khởi động khi bạn đăng nhập. Để pi-web chạy ngay từ khi máy khởi động, ví dụ trên máy chủ, hãy cho phép các dịch vụ của bạn chạy mà không cần đăng nhập:

```bash
sudo loginctl enable-linger $USER
```

## Dùng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn. Phần này có trang riêng: [Nhiều máy](machines.md).

## Gỡ cài đặt

Gõ lệnh này trong pi, trong terminal:

```text
/pi-web uninstall
```

Lệnh này hỏi bạn trước. Sau đó nó dừng pi-web và các lượt chạy mà pi-web đã bắt đầu, rồi xóa chương trình, thiết lập khởi động khi đăng nhập và gói pi. Sau đó hãy khởi động lại pi để các lệnh pi-web trong pi cũng biến mất.

- Nếu chỉ dùng `pi remove`, pi-web vẫn tiếp tục chạy, vì npm không còn chạy script gỡ cài đặt của gói nữa.
- Nếu bạn đã dùng Tailscale, hãy xóa cả địa chỉ: `tailscale serve --https=31415 off`.
- Nếu bạn đã dùng [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), việc gỡ cài đặt sẽ xóa khóa của trang đó trên máy tính này. Nếu một pi-web khác trên máy tính này có thể đang dùng khóa đó, khóa được giữ lại, và trình gỡ cài đặt cho biết khóa nằm ở đâu và cách xóa. Hãy gỡ máy tính này cả trên trang web, trong **Cài đặt → Máy**.

### Với beta.48 hoặc cũ hơn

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

### Khi không có gói pi

Nếu bạn đã [cài không kèm gói pi](#install-without-the-pi-package) trên macOS hoặc Linux, hãy chạy lệnh này:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Dữ liệu của bạn

Trong mọi trường hợp, dữ liệu của bạn vẫn được giữ lại: các phiên trong `~/.pi/agent/sessions`, cơ sở dữ liệu `~/.pi/agent/pi-web.sqlite` và mã token trong `~/.config/pi-web/env`. Nếu không cần nữa, hãy tự xóa chúng bằng tay.
