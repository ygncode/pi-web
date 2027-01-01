# Cài đặt pi-web

Cách nhanh nhất là cài qua pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Sau đó mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi.

### Với npm 12

Kiểm tra phiên bản bằng `npm -v`. Với npm 12 thì cần thêm một bước: mở pi trong terminal và gõ lệnh này một lần.

```text
/pi-web install
```

npm 12 không chạy trình cài đặt của một gói khi bạn chưa cho phép. Vì vậy pi báo "Installed" nhưng chương trình pi-web vẫn chưa có. pi sẽ báo cho bạn biết khi khởi động.

**Cập nhật:** từ beta.49 trở đi, nút cập nhật và `/pi-web update` không cần làm gì thêm. Chương trình cũ vẫn còn đó sau khi

- cập nhật từ beta.48 trở về trước
- chạy `pi update` hoặc `pi install`

Khi đó hãy khởi động lại pi và gõ `/pi-web install`. Lệnh này sẽ hỏi trước, vì nó khởi động lại pi-web và dừng các lượt chạy do pi-web bắt đầu.

Nếu không có lệnh `/pi-web install` thì gói của bạn là beta.48 hoặc cũ hơn. Các lệnh sau sẽ cài chương trình của gói đó:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nếu bạn đã cài với `-l`, hãy dùng thư mục `.pi/npm` của dự án.

Chúng tôi mới chỉ thử cách này trên Linux.

## Bạn cần gì

- **[pi](https://pi.dev)**, phiên bản 0.80.5 trở lên, đã đăng nhập vào một nhà cung cấp mô hình.
- **macOS, Linux hoặc Windows**, trên bộ xử lý Intel/AMD hoặc ARM.
- **Trên Windows**, một shell bash cho pi, ví dụ shell của [Git for Windows](https://git-scm.com/download/win).
- **Không bắt buộc:** [Tailscale](https://tailscale.com) để mở pi-web trên thiết bị khác, và GitHub CLI `gh` để xem và mở pull request.

## Lệnh cài đặt làm những gì

Với npm 12, ba việc đầu tiên chỉ diễn ra sau khi bạn chạy [`/pi-web install`](#with-npm-12).

- Tải chương trình pi-web dành cho máy tính của bạn vào `~/.pi/agent/bin`.
- Tạo mã token truy cập trong `~/.config/pi-web/env`, nếu bạn chưa có.
- Khởi động pi-web, và khởi động lại nó mỗi lần bạn đăng nhập.
- Thêm các lệnh `/web`, `/remote`, `/refresh` và `/pi-web` vào pi. Nếu pi đang mở sẵn, hãy chạy `/reload` để có các lệnh này.

### Cài cho một dự án

Với `-l`, pi ghi gói vào `.pi/settings.json` của dự án hiện tại, để những người khác dùng dự án cũng có gói này:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Cài không dùng gói pi

Cách này chỉ cài chương trình và cho nó khởi động khi đăng nhập. Nó không kèm các lệnh trong pi và `pi-web-ctl`.

macOS và Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, trong PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Chương trình được cài vào `/usr/local/bin`, hoặc vào `~/.pi/agent/bin` trên Windows.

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

Trên macOS và Linux, cấp quyền thực thi cho tệp rồi chạy nó:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` sẽ mở trình duyệt. pi-web được khởi động theo cách này sẽ không tự chạy lại khi bạn đăng nhập; xem [Khởi động khi đăng nhập](#start-at-login).

## Build từ mã nguồn

Bạn cần [Go](https://go.dev) 1.26 trở lên, và Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Hãy dùng `make build`, đừng chỉ dùng `go build`: các trang web được build trước rồi mới được đóng vào chương trình. Để chạy bản bạn build thay cho bản đã cài, xem [Chạy bản build của riêng bạn](https://github.com/ygncode/pi-web#run-your-own-build).

## Cập nhật

pi-web kiểm tra phiên bản mới sáu giờ một lần. Khi có bản mới, mục **Phiên bản** trong menu phiên (**⋯**) sẽ hiển thị nó, kèm nút để cập nhật và khởi động lại. Trong pi, `/pi-web update` cũng làm việc đó, nhưng không hỏi trước.

**Với npm 12,** cập nhật từ beta.48 trở về trước vẫn để nguyên chương trình cũ. [Cần làm gì](#with-npm-12)

Cách này áp dụng cho pi-web được cài qua pi. Nếu bạn đã dùng [script không cần gói pi](#install-without-the-pi-package), hãy chạy lại script. Nếu bạn tự tải hoặc tự build chương trình, hãy làm lại bước đó.

Cập nhật sẽ khởi động lại pi-web. Việc này dừng các lượt chạy do pi-web bắt đầu và đóng các [terminal](browser-terminal.md) đang mở, trừ [trên Linux, nơi chúng vẫn tiếp tục](#on-linux-sessions-go-on-while-pi-web-restarts). Bản thân các phiên vẫn được giữ lại. Các chương trình mà pi chạy nền cũng có thể bị dừng. Trước khi bạn bấm nút, cửa sổ cho biết đang có bao nhiêu lượt chạy và terminal, cùng số tác vụ nền mà nó biết. Nếu trong lúc đó có lượt chạy hoặc terminal mới, pi-web sẽ không khởi động lại mà hỏi lại bạn.

Nếu bạn tự khởi động pi-web trên macOS hoặc Linux, sau khi cập nhật nó có thể vẫn tắt cho đến khi bạn khởi động lại. Cửa sổ sẽ cảnh báo bạn.

**Phiên bản** luôn cập nhật pi-web mà bạn đã mở, kể cả khi bạn đang xem một phiên trên máy khác. Nếu có nhiều máy, hãy cập nhật tất cả từ **Cài đặt → Máy**. [Cách hoạt động](machines.md#update-pi-web-on-your-machines) Các máy tính bạn đã kết nối với trang web piremotecontrol cũng có thể được [cập nhật từ đó](remote-access.md#update-pi-web-from-the-website).

### Trên Linux, phiên vẫn chạy trong khi pi-web khởi động lại

Từ beta.64 trở đi, các câu trả lời đang chạy, lời gọi công cụ và lệnh `!` vẫn tiếp tục trong khi pi-web khởi động lại, cập nhật hoặc bị sập, và các tác vụ nền của phiên cũng vậy. Sau đó trang lại hiển thị chúng. Điều này cần pi-web chạy dưới dạng dịch vụ systemd, đúng như trình cài đặt đã thiết lập. [Terminal cũng vậy](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Riêng lần cập nhật lên beta.64 vẫn dừng các phiên đang chạy, vì phiên bản cũ là bản thực hiện việc đó. Các terminal bạn mở trong beta.63 vẫn tiếp tục.
- Cửa sổ trước khi cập nhật chỉ nêu những gì sẽ bị dừng.
- `/pi-web stop` và gỡ cài đặt sẽ dừng mọi thứ. Mọi thứ cũng dừng nếu pi-web không chạy trở lại trong 10 phút, và khi máy tính khởi động lại.
- Trước khi tự cài một phiên bản cũ hơn, hãy gõ `/pi-web stop`. Nếu không, hai pi có thể cùng làm việc trên một phiên.

Trên macOS, trên Windows và với pi-web do bạn tự khởi động, mọi thứ đều dừng cùng pi-web.

### Tự động cập nhật

pi-web tự cập nhật vào ban đêm. Tính năng này đang **bật** trừ khi bạn tắt nó, riêng cho từng máy tính: **Cài đặt → Máy → Tự động cập nhật**, hoặc `pi-web-ctl server auto-update off`. Khi đã tắt thì nó vẫn tắt.

**Bạn được báo trước lần cập nhật đầu tiên.** pi-web hiện thông báo về việc này một lần, kèm nút để tắt. Lần cập nhật đầu tiên diễn ra sớm nhất là 24 giờ sau khi bạn đã thấy thông báo. Máy tính nào có pi-web không được ai mở thì sẽ không tự cập nhật.

pi-web chỉ cập nhật khi đủ tất cả các điều kiện sau:

- Đang trong khoảng 02:00 đến 05:00 theo giờ của máy tính đó, và máy đang bật.
- Trong 30 phút qua không có gì chạy: không phiên, không terminal, không tác vụ nền nào mà pi-web biết. Cũng không có [lịch trình](schedules.md) nào sắp đến giờ.
- Phiên bản mới đã phát hành được 12 giờ. Nếu trong thời gian đó bản mới bị phát hiện là lỗi, chúng tôi vẫn có thể thu hồi.

Lần tới khi bạn mở pi-web, nó báo một lần là hiện đang dùng phiên bản nào, hoặc đã gặp lỗi gì. Nếu phiên bản mới không khởi động được, bản cũ sẽ được khôi phục và pi-web không tự thử lại phiên bản đó. Nếu không cài được, ví dụ do không có mạng, pi-web thử tối đa trong ba đêm. Trường hợp lần nào cũng có thứ bắt đầu chạy trên máy tính cũng vậy.

Tính năng này không hoạt động trên Windows, khi bạn tự khởi động pi-web, khi cài đặt của pi giữ pi-web ở một phiên bản cố định, hoặc khi pi dùng trình quản lý gói khác npm. Khi đó công tắc sẽ cho biết lý do.

## Khởi động khi đăng nhập

Trình cài đặt thiết lập sẵn việc này:

| Hệ thống | Cách khởi động |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | Dịch vụ người dùng systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Một mục trong khóa Run của registry, khởi động pi-web mà không mở cửa sổ |

Trên macOS và Linux, pi-web cũng tự khởi động lại sau khi bị sập. Trên Windows thì không. Trên cả ba hệ điều hành, một phiên pi mới sẽ khởi động pi-web nếu nó chưa chạy.

`/pi-web start`, `/pi-web stop` và `/pi-web restart` dùng được trên cả ba. Sau khi dừng, pi-web vẫn tắt cho đến lần đăng nhập tiếp theo hoặc đến khi bạn khởi động lại pi. Trên Linux, bạn cũng có thể dùng systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Dịch vụ người dùng trên Linux khởi động khi bạn đăng nhập. Để pi-web chạy ngay từ lúc máy khởi động, ví dụ trên máy chủ, hãy cho phép dịch vụ của bạn chạy mà không cần đăng nhập:

```bash
sudo loginctl enable-linger $USER
```

## Dùng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn. Phần này có trang riêng: [Nhiều máy](machines.md).

## Gỡ cài đặt

Gõ lệnh này trong pi, ở terminal:

```text
/pi-web uninstall
```

Lệnh sẽ hỏi trước. Sau đó nó dừng pi-web, các lượt chạy do pi-web bắt đầu và các terminal đang mở của nó, rồi xóa chương trình, thiết lập khởi động khi đăng nhập và gói pi. Sau đó hãy khởi động lại pi để các lệnh pi-web trong pi cũng biến mất.

- Từ beta.64 trở đi, bạn cũng có thể làm việc này trong terminal của pi-web. Terminal đó bị đóng ở bước cuối cùng. Với beta.63 trên Linux, hãy dùng terminal khác: gỡ cài đặt từ terminal của pi-web sẽ dừng giữa chừng.
- Chỉ chạy `pi remove` thì pi-web vẫn tiếp tục chạy, vì npm không còn chạy script gỡ cài đặt của gói nữa.
- Nếu bạn đã dùng Tailscale, hãy xóa cả địa chỉ: `tailscale serve --https=31415 off`.
- Nếu bạn đã dùng [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), việc gỡ cài đặt sẽ xóa khóa của nó trên máy này. Nếu một pi-web khác trên máy tính này có thể đang dùng khóa đó, khóa được giữ lại, và trình gỡ cài đặt cho biết khóa nằm ở đâu và cách xóa. Hãy gỡ cả máy tính này khỏi danh sách trên trang web, trong **Cài đặt → Máy**.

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

### Khi không dùng gói pi

Nếu bạn đã [cài không dùng gói pi](#install-without-the-pi-package) trên macOS hoặc Linux, hãy chạy lệnh này:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Dữ liệu của bạn

Trong mọi trường hợp, dữ liệu của bạn vẫn được giữ lại: các phiên trong `~/.pi/agent/sessions`, cơ sở dữ liệu `~/.pi/agent/pi-web.sqlite` và mã token trong `~/.config/pi-web/env`. Nếu không cần nữa, hãy tự xóa chúng.
