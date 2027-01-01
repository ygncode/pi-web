# Cài đặt pi-web

Chỉ một dòng lệnh là cài được những gì còn thiếu: pi, pi-web và các lệnh của pi-web trong pi. Nó sẽ hỏi trước khi cài pi, và trình cài đặt của pi có thể cài luôn Node.js.

Trên macOS và Linux, trong terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Trên Windows, trong PowerShell, không chạy với quyền quản trị viên:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Sau đó mở `http://127.0.0.1:31415`. Nếu máy tính này mới dùng pi lần đầu, bạn cần thiết lập model một lần: mở terminal mới, chạy `pi`, gõ `/login` và chọn một nhà cung cấp.

- Nếu máy Linux mới chưa có `curl`, hãy cài nó trước, ví dụ bằng `sudo apt install curl`.
- Trên Windows, trình cài đặt còn đề nghị cài Git for Windows, thứ pi cần để chạy lệnh shell.
- **Trên Windows, với beta.64,** trình cài đặt có thể kết thúc bằng thông báo "is installed, but it does not answer yet" dù pi-web vẫn đang chạy. Hãy mở địa chỉ ở trên để kiểm tra. Bản phát hành tiếp theo sẽ sửa lỗi này.
- Chúng tôi đã thử trên các máy thử nghiệm mới với Linux, macOS (Apple silicon), Windows Server 2025 và Windows 11 trên ARM. Chúng tôi chưa thử Windows 10, hay Windows khi không có quyền quản trị viên.

### Bằng pi

Nếu bạn đã có pi, cách làm giống nhau trên mọi hệ điều hành:

```bash
pi install npm:@ygncode/pi-web@beta
```

Sau đó mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi.

### Với npm 12

Kiểm tra phiên bản bằng `npm -v`. Với npm 12, `pi install` cần thêm một bước: khởi động pi trong terminal và gõ lệnh này một lần.

```text
/pi-web install
```

npm 12 không chạy trình cài đặt của gói khi bạn chưa chấp thuận. Vì vậy pi báo "Installed", nhưng chương trình pi-web vẫn chưa có. pi sẽ báo cho bạn điều đó khi khởi động.

**Cập nhật:** từ beta.49 trở đi, nút cập nhật và `/pi-web update` không cần làm gì thêm. Chương trình cũ vẫn còn nguyên sau khi

- cập nhật từ beta.48 trở xuống
- chạy `pi update` hoặc `pi install`

Khi đó, hãy khởi động lại pi và gõ `/pi-web install`. Lệnh này sẽ hỏi trước, vì nó khởi động lại pi-web và dừng các lượt chạy do pi-web bắt đầu.

Nếu pi không nhận ra `/pi-web install`, gói của bạn là beta.48 trở xuống. Các lệnh sau sẽ cài chương trình của gói:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nếu bạn đã cài với `-l`, hãy dùng thư mục `.pi/npm` của dự án.

Chúng tôi mới chỉ thử cách này trên Linux.

## Bạn cần gì

- **[pi](https://pi.dev)** phiên bản 0.80.5 trở lên, đã đăng nhập vào một nhà cung cấp model. Dòng lệnh dành cho máy tính mới có thể cài pi.
- **macOS, Linux hoặc Windows**, trên bộ xử lý Intel/AMD hoặc ARM.
- **Trên Windows**, cần một bash shell cho pi, ví dụ từ [Git for Windows](https://git-scm.com/download/win).
- **Không bắt buộc:** [Tailscale](https://tailscale.com) để mở pi-web trên thiết bị khác, và GitHub CLI `gh` để xem và mở pull request.

## Lệnh cài đặt làm gì

Với npm 12, ba việc đầu tiên chỉ diễn ra sau khi chạy [`/pi-web install`](#with-npm-12).

- Tải chương trình pi-web dành cho máy tính của bạn vào `~/.pi/agent/bin`.
- Tạo mã token truy cập trong `~/.config/pi-web/env`, trừ khi bạn đã có.
- Khởi động pi-web, và khởi động lại nó mỗi lần bạn đăng nhập.
- Thêm các lệnh `/web`, `/remote`, `/refresh` và `/pi-web` vào pi. Nếu pi đang mở sẵn, hãy chạy `/reload` để có các lệnh này.

### Cài cho một dự án

Với `-l`, pi ghi gói vào `.pi/settings.json` của dự án hiện tại, để những người khác dùng dự án cũng có gói này:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Cài đặt không dùng gói pi

Trước đầu tháng 1 năm 2027, dòng lệnh dành cho máy tính mới chỉ cài chương trình: vào `/usr/local/bin`, hoặc `~/.pi/agent/bin` trên Windows. Các lệnh trong pi không được kèm theo. Giờ đây nó đặt chương trình vào `~/.pi/agent/bin` và thêm gói pi. Bạn chỉ nhận được mỗi chương trình khi máy thiếu pi và bạn không cho phép cài pi.

Nếu bạn có pi-web trong `/usr/local/bin`, [cũng dòng lệnh đó](#install-pi-web) sẽ cập nhật nó tại chỗ, nhưng không thêm các lệnh trong pi. Để có các lệnh này, hãy đợi đến khi không còn gì đang chạy, xóa chương trình rồi chạy lại [dòng lệnh đó](#install-pi-web):

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Sau đó pi-web sẽ khởi động từ `~/.pi/agent/bin`. Các phiên, cài đặt và mã token của bạn vẫn còn nguyên. Hãy làm tương tự nếu bạn đã chạy `pi install` trong khi vẫn còn chương trình cũ: nếu không sẽ có hai bản, và dòng lệnh chỉ cập nhật bản cũ.

## Tự tải chương trình

Mỗi [bản phát hành trên GitHub](https://github.com/ygncode/pi-web/releases) đều có các tệp sau:

| Máy tính | Tệp |
|---|---|
| Mac dùng Apple silicon | `pi-web-darwin-arm64` |
| Mac dùng Intel | `pi-web-darwin-amd64` |
| Linux, Intel hoặc AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel hoặc AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Trên macOS và Linux, cấp quyền thực thi cho tệp rồi chạy:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` sẽ mở trình duyệt. pi-web được khởi động theo cách này sẽ không tự chạy lại khi bạn đăng nhập; xem [Khởi động khi đăng nhập](#start-at-login).

## Build từ mã nguồn

Bạn cần [Go](https://go.dev) 1.26 trở lên và Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Hãy dùng `make build`, đừng chỉ dùng `go build`: các trang web được build trước rồi mới được đưa vào chương trình. Để chạy bản bạn tự build thay cho bản đã cài, xem [Chạy bản build của riêng bạn](https://github.com/ygncode/pi-web#run-your-own-build).

## Cập nhật

Cứ sáu giờ một lần, pi-web lại kiểm tra phiên bản mới. Khi có, mục **Phiên bản** trong menu phiên (**⋯**) sẽ hiển thị nó, kèm nút để cập nhật và khởi động lại. Trong pi, `/pi-web update` làm việc tương tự, nhưng không hỏi trước.

**Với npm 12,** cập nhật từ beta.48 trở xuống vẫn để nguyên chương trình cũ. [Cần làm gì](#with-npm-12)

Cách này áp dụng cho pi-web được cài qua pi. Nếu bạn đã dùng [script không kèm gói pi](#install-without-the-pi-package), hãy chạy lại script. Nếu bạn tự tải hoặc tự build chương trình, hãy làm lại như vậy.

Cập nhật sẽ khởi động lại pi-web. Việc này dừng các lượt chạy do pi-web bắt đầu và đóng các [terminal](browser-terminal.md) đang mở, ngoại trừ [trên Linux, nơi chúng vẫn tiếp tục](#on-linux-sessions-go-on-while-pi-web-restarts). Bản thân các phiên vẫn được giữ lại. Các chương trình mà pi đã chạy nền cũng có thể bị tắt. Trước khi bạn nhấn nút, cửa sổ sẽ cho biết có bao nhiêu lượt chạy và terminal, cũng như bao nhiêu tác vụ nền mà nó biết. Nếu trong lúc đó có lượt chạy hoặc terminal mới, pi-web sẽ không khởi động lại mà hỏi lại bạn.

Nếu bạn khởi động pi-web bằng tay trên macOS hoặc Linux, nó có thể vẫn tắt sau khi cập nhật cho đến khi bạn khởi động lại. Cửa sổ sẽ cảnh báo bạn.

**Phiên bản** luôn cập nhật pi-web mà bạn đã mở, kể cả khi bạn đang xem một phiên trên máy khác. Nếu có nhiều máy, hãy cập nhật tất cả từ **Cài đặt → Máy**. [Cách hoạt động](machines.md#update-pi-web-on-your-machines) Những máy tính bạn đã kết nối với trang web piremotecontrol cũng có thể được [cập nhật từ đó](remote-access.md#update-pi-web-from-the-website).

### Trên Linux, phiên vẫn chạy tiếp khi pi-web khởi động lại

Từ beta.64 trở đi, các câu trả lời đang tạo, lệnh gọi công cụ và lệnh `!` vẫn chạy tiếp khi pi-web khởi động lại, cập nhật hoặc gặp sự cố, và các tác vụ nền của phiên cũng vậy. Sau đó trang sẽ hiển thị lại chúng. Điều này đòi hỏi pi-web chạy dưới dạng dịch vụ systemd, như trình cài đặt đã thiết lập. [Terminal cũng vậy](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Riêng lần cập nhật lên beta.64 vẫn dừng các phiên đang chạy, vì phiên bản cũ là bên thực hiện việc đó. Các terminal bạn mở trong beta.63 vẫn tiếp tục.
- Cửa sổ trước khi cập nhật chỉ nêu những gì sẽ bị dừng.
- `/pi-web stop` và gỡ cài đặt sẽ dừng tất cả. Mọi thứ cũng dừng nếu pi-web vắng mặt trong 10 phút, và khi máy tính khởi động lại.
- Trước khi tự cài một phiên bản cũ hơn, hãy gõ `/pi-web stop`. Nếu không, hai pi có thể cùng làm việc trên một phiên.

Trên macOS, trên Windows và với pi-web bạn khởi động bằng tay, mọi thứ đều dừng cùng pi-web.

### Tự động cập nhật

pi-web tự cập nhật vào ban đêm. Tính năng này được **bật** trừ khi bạn tắt nó, riêng cho từng máy tính: **Cài đặt → Máy → Tự động cập nhật**, hoặc `pi-web-ctl server auto-update off`. Một khi đã tắt, nó sẽ luôn tắt.

**Bạn được báo trước lần cập nhật đầu tiên.** Một thông báo trong pi-web nói điều này một lần, kèm nút để tắt. Lần cập nhật đầu tiên diễn ra sớm nhất là 24 giờ sau khi bạn thấy thông báo. Máy tính có pi-web mà không ai mở sẽ không tự cập nhật.

pi-web chỉ cập nhật khi tất cả các điều sau đều đúng:

- Giờ trên máy tính đó đang trong khoảng 02:00 đến 05:00, và máy đang bật.
- Trong 30 phút không có gì chạy: không phiên, không terminal, không tác vụ nền nào mà pi-web biết. Cũng không có [lịch trình](schedules.md) nào sắp đến giờ.
- Phiên bản mới đã phát hành được 12 giờ. Nếu trong thời gian đó phát hiện nó bị lỗi, chúng tôi vẫn có thể thu hồi.

Lần tiếp theo bạn mở pi-web, nó báo một lần rằng giờ đang là phiên bản nào, hoặc đã xảy ra lỗi gì. Nếu phiên bản mới không khởi động được, phiên bản cũ sẽ quay lại, và pi-web không tự thử lại phiên bản đó. Nếu không cài được, ví dụ vì không có mạng, pi-web chỉ thử tối đa trong ba đêm. Cũng vậy nếu lần nào cũng có thứ gì đó bắt đầu chạy trên máy tính.

Tính năng này không hoạt động trên Windows, nếu bạn khởi động pi-web bằng tay, nếu cài đặt của pi giữ pi-web ở một phiên bản cố định, hoặc nếu pi dùng trình quản lý gói khác ngoài npm. Khi đó công tắc sẽ cho biết lý do.

## Khởi động khi đăng nhập

Trình cài đặt thiết lập sẵn như sau:

| Hệ thống | Cách khởi động |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | dịch vụ người dùng systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Một mục trong khóa Run của registry, khởi động pi-web mà không mở cửa sổ |

Trên macOS và Linux, pi-web cũng tự khởi động lại sau khi gặp sự cố. Trên Windows thì không. Trên cả ba, một phiên pi mới sẽ khởi động pi-web nếu nó chưa chạy.

`/pi-web start`, `/pi-web stop` và `/pi-web restart` dùng được trên cả ba. Sau khi dừng, pi-web sẽ tắt cho đến lần đăng nhập tiếp theo hoặc đến khi bạn khởi động pi lần nữa. Trên Linux, bạn cũng có thể dùng systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Dịch vụ người dùng trên Linux khởi động khi bạn đăng nhập. Để pi-web chạy ngay từ lúc máy khởi động, ví dụ trên máy chủ, hãy cho phép các dịch vụ của bạn chạy mà không cần đăng nhập:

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

Lệnh sẽ hỏi trước. Sau đó nó dừng pi-web, các lượt chạy do pi-web bắt đầu và các terminal đang mở của nó, rồi xóa chương trình, phần khởi động khi đăng nhập và gói pi. Sau đó hãy khởi động lại pi để các lệnh pi-web trong pi cũng biến mất.

- Từ beta.64 trở đi, bạn cũng có thể làm việc này trong terminal của pi-web. Terminal đó đóng ở bước cuối cùng. Với beta.63 trên Linux, hãy dùng terminal khác: ở đó, việc gỡ cài đặt sẽ dừng giữa chừng.
- Chỉ chạy `pi remove` thì pi-web vẫn tiếp tục chạy, vì npm không còn chạy script gỡ cài đặt của gói nữa.
- Nếu bạn đã dùng Tailscale, hãy xóa cả địa chỉ: `tailscale serve --https=31415 off`.
- Nếu bạn đã dùng [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), việc gỡ cài đặt sẽ xóa khóa của trang đó trên máy này. Nếu một pi-web khác trên máy tính này có thể đang dùng khóa, khóa sẽ được giữ lại, và trình gỡ cài đặt cho biết nó nằm ở đâu và cách xóa. Hãy gỡ cả máy tính này khỏi danh sách trên trang web, trong **Cài đặt → Máy**.

### Với beta.48 trở xuống

Các phiên bản này không có `/pi-web uninstall`. Hãy tự chạy script gỡ cài đặt của chúng, rồi xóa gói.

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

Nếu bạn đã [cài đặt không dùng gói pi](#install-without-the-pi-package) trên macOS hoặc Linux, hãy chạy lệnh này:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Dữ liệu của bạn

Trong mọi trường hợp, dữ liệu của bạn vẫn được giữ lại: các phiên trong `~/.pi/agent/sessions`, cơ sở dữ liệu `~/.pi/agent/pi-web.sqlite` và mã token trong `~/.config/pi-web/env`. Nếu không còn cần, hãy tự xóa chúng.
