# Cài đặt pi-web

Chỉ một dòng lệnh là cài được những gì còn thiếu: pi, pi-web và các lệnh của pi-web trong pi. Nó sẽ hỏi trước khi cài pi, và trình cài đặt riêng của pi có thể cài kèm Node.js.

Trên macOS và Linux, chạy trong terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Trên Windows, chạy trong PowerShell, không chạy với quyền quản trị viên:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Sau đó mở `http://127.0.0.1:31415`. Nếu máy tính này mới dùng pi lần đầu, pi cần được thiết lập mô hình một lần: mở một terminal mới, chạy `pi`, gõ `/login` rồi chọn nhà cung cấp.

- Nếu máy Linux mới chưa có `curl`, hãy cài nó trước, ví dụ bằng `sudo apt install curl`.
- Trên Windows, lệnh này còn đề nghị cài Git for Windows, vì pi cần nó để chạy lệnh shell.
- Chúng tôi đã thử trên các máy thử nghiệm mới tinh chạy Linux, macOS (Apple silicon), Windows Server 2025 và Windows 11 trên ARM. Chúng tôi chưa thử trên Windows 10, hay Windows không có quyền quản trị viên.

### Bằng pi

Nếu bạn đã có pi, cách làm này giống nhau trên mọi hệ điều hành:

```bash
pi install npm:@ygncode/pi-web@beta
```

Sau đó mở `http://127.0.0.1:31415`, hoặc gõ `/web` trong pi.

### Với npm 12

Kiểm tra phiên bản bằng `npm -v`. Với npm 12, `pi install` cần thêm một bước: khởi động pi trong terminal rồi gõ lệnh sau một lần.

```text
/pi-web install
```

npm 12 không chạy trình cài đặt của một gói khi bạn chưa cho phép. Vì vậy pi báo "Installed", nhưng chương trình pi-web vẫn chưa có. pi sẽ cho bạn biết điều đó khi khởi động.

**Cập nhật:** từ beta.49 trở đi, nút cập nhật và `/pi-web update` không cần làm gì thêm. Chương trình cũ vẫn còn đó sau khi

- cập nhật từ beta.48 trở về trước
- chạy `pi update` hoặc `pi install`

Khi đó hãy khởi động lại pi và gõ `/pi-web install`. Lệnh này sẽ hỏi trước, vì nó khởi động lại pi-web và dừng các lượt chạy do pi-web bắt đầu.

Nếu pi không nhận ra `/pi-web install` thì gói của bạn là beta.48 trở về trước. Các lệnh sau sẽ cài chương trình của gói đó:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Nếu bạn đã cài với `-l`, hãy dùng thư mục `.pi/npm` của dự án.

Chúng tôi mới chỉ thử cách này trên Linux.

## Bạn cần gì

- **[pi](https://pi.dev)**, phiên bản 0.80.5 trở lên, đã đăng nhập vào một nhà cung cấp mô hình. Dòng lệnh dành cho máy tính mới có thể cài pi.
- **macOS, Linux hoặc Windows**, trên bộ xử lý Intel/AMD hoặc ARM.
- **Trên Windows**, một shell bash cho pi, ví dụ từ [Git for Windows](https://git-scm.com/download/win).
- **Không bắt buộc:** [Tailscale](https://tailscale.com) để mở pi-web trên thiết bị khác, và GitHub CLI `gh` để xem và mở pull request.

## Lệnh này làm gì

Với npm 12, ba việc đầu tiên chỉ diễn ra sau khi chạy [`/pi-web install`](#with-npm-12).

- Tải chương trình pi-web dành cho máy tính của bạn về `~/.pi/agent/bin`.
- Tạo một mã token truy cập trong `~/.config/pi-web/env`, nếu bạn chưa có.
- Khởi động pi-web, và khởi động lại nó mỗi lần bạn đăng nhập.
- Thêm các lệnh `/web`, `/remote`, `/refresh` và `/pi-web` vào pi. Với pi đang mở sẵn, hãy chạy `/reload` để có các lệnh này.

### Cài cho một dự án

Với `-l`, pi ghi gói này vào `.pi/settings.json` của dự án hiện tại, để những người khác dùng dự án cũng có nó:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Cài không kèm gói pi

Cho đến đầu tháng 1 năm 2027, dòng lệnh dành cho máy tính mới chỉ cài chương trình: vào `/usr/local/bin`, hoặc `~/.pi/agent/bin` trên Windows. Các lệnh trong pi không được cài kèm. Giờ đây nó đặt chương trình vào `~/.pi/agent/bin` và thêm gói pi. Chỉ khi máy chưa có pi và bạn không cho nó cài pi thì bạn mới nhận được riêng chương trình.

Nếu bạn có pi-web trong `/usr/local/bin`, [chính dòng lệnh đó](#install-pi-web) sẽ cập nhật nó ngay tại đó, không kèm các lệnh trong pi. Để có các lệnh này, hãy đợi đến khi không còn gì đang chạy, xóa chương trình rồi chạy lại [dòng lệnh đó](#install-pi-web):

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Sau đó pi-web sẽ chạy từ `~/.pi/agent/bin`. Các phiên, cài đặt và mã token của bạn vẫn còn. Hãy làm tương tự nếu bạn đã chạy `pi install` trong khi vẫn còn chương trình cũ: nếu không sẽ có hai bản, và dòng lệnh chỉ cập nhật bản cũ.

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

Trên macOS và Linux, cấp quyền thực thi cho tệp rồi khởi động:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` sẽ mở trình duyệt. pi-web khởi động theo cách này sẽ không tự chạy lại khi bạn đăng nhập; xem [Khởi động khi đăng nhập](#start-at-login).

## Build từ mã nguồn

Bạn cần [Go](https://go.dev) 1.26 trở lên, và Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Hãy dùng `make build`, đừng chỉ dùng `go build`: các trang web được build trước rồi mới trở thành một phần của chương trình. Để chạy bản build của bạn thay cho bản đã cài, xem [Chạy bản build của riêng bạn](https://github.com/ygncode/pi-web#run-your-own-build).

## Cập nhật

pi-web kiểm tra phiên bản mới sáu giờ một lần. Khi có, mục **Phiên bản** trong menu phiên (**⋯**) sẽ hiển thị nó, kèm nút để cập nhật và khởi động lại. Trong pi, `/pi-web update` cũng làm việc đó, nhưng không hỏi trước.

**Với npm 12,** cập nhật từ beta.48 trở về trước sẽ vẫn để lại chương trình cũ. [Cần làm gì](#with-npm-12)

Cách này dùng được cho pi-web mà bạn đã cài qua pi. Nếu bạn đã dùng [script không kèm gói pi](#install-without-the-pi-package), hãy chạy lại script. Nếu bạn tự tải hoặc tự build chương trình, hãy làm lại như vậy.

Cập nhật sẽ khởi động lại pi-web. Việc này dừng các lượt chạy do pi-web bắt đầu và kết thúc các [terminal](browser-terminal.md) đang mở, trừ [trên Linux](#on-linux-sessions-go-on-while-pi-web-restarts) và [trên Mac](#on-a-mac-they-go-on-too), nơi chúng có thể chạy tiếp. Bản thân các phiên vẫn được giữ lại. Những chương trình mà pi đã chạy ngầm cũng có thể bị kết thúc. Trước khi bạn bấm nút, cửa sổ sẽ cho biết có bao nhiêu lượt chạy và terminal, cùng số tác vụ chạy nền mà nó biết. Nếu trong lúc đó có lượt chạy hoặc terminal mới bắt đầu, pi-web sẽ không khởi động lại mà hỏi lại bạn.

Nếu bạn đã khởi động pi-web bằng tay trên macOS hoặc Linux, sau khi cập nhật nó có thể không chạy lại cho đến khi bạn khởi động nó. Cửa sổ sẽ cảnh báo bạn.

**Phiên bản** luôn cập nhật pi-web mà bạn đã mở, kể cả khi bạn đang xem một phiên trên máy khác. Nếu có nhiều máy, hãy cập nhật tất cả từ **Cài đặt → Máy**. [Cách hoạt động](machines.md#update-pi-web-on-your-machines) Các máy tính bạn đã kết nối với trang web piremotecontrol cũng có thể được [cập nhật từ đó](remote-access.md#update-pi-web-from-the-website).

### Trên Linux, các phiên vẫn chạy trong khi pi-web khởi động lại

Từ beta.64 trở đi, các câu trả lời đang được tạo, lệnh gọi công cụ và lệnh `!` vẫn chạy tiếp trong khi pi-web khởi động lại, cập nhật hoặc gặp sự cố, và các tác vụ chạy nền của phiên cũng vậy. Sau đó trang web hiển thị lại chúng. Điều này yêu cầu pi-web chạy dưới dạng dịch vụ systemd, đúng như trình cài đặt thiết lập. [Terminal cũng vậy](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Riêng lần cập nhật lên beta.64 vẫn dừng các phiên đang chạy, vì phiên bản cũ là bên thực hiện. Các terminal bạn đã mở trong beta.63 vẫn chạy tiếp.
- Cửa sổ hiện ra trước khi cập nhật chỉ nêu những gì sẽ bị kết thúc.
- `/pi-web stop` và gỡ cài đặt sẽ kết thúc tất cả. Mọi thứ cũng kết thúc nếu pi-web vắng mặt quá 10 phút, và khi máy tính khởi động lại.
- Trước khi tự cài một phiên bản cũ hơn, hãy gõ `/pi-web stop`. Nếu không, hai pi có thể cùng làm việc trên một phiên.

Trên Windows và với pi-web do bạn khởi động bằng tay, mọi thứ kết thúc cùng pi-web.

### Trên Mac, chúng cũng chạy tiếp

Từ beta.65 trở đi, trên Mac, các phiên đang chạy và terminal đang mở cũng vẫn chạy trong khi pi-web khởi động lại, cập nhật hoặc gặp sự cố. Các ý ở trên về mốc 10 phút, `/pi-web stop`, gỡ cài đặt và phiên bản cũ cũng áp dụng y như vậy.

- **Riêng lần cập nhật lên beta.65 vẫn kết thúc chúng một lần.** Cửa sổ sẽ nêu tên chúng trước.
- **Không áp dụng ở một số thư mục:** trong Desktop, Documents, Downloads, iCloud Drive, thư mục của các dịch vụ đám mây khác và trên các ổ đĩa khác, chúng kết thúc cùng pi-web như trước. macOS bảo vệ các thư mục này, và quyền bạn đã cấp cho pi-web có thể không áp dụng cho những gì chạy tiếp khi không có nó. Cửa sổ hiện ra trước khi cập nhật sẽ nêu những gì sẽ bị kết thúc.
- Nếu sau khi khởi động lại, một phiên ở thư mục khác mở thứ gì đó trong thư mục như vậy, macOS có thể từ chối hoặc hỏi bạn.
- Chúng tôi chưa thử trường hợp Mac ngủ trong lúc đó, hoặc trường hợp máy thực sự hỏi xin quyền này.

### Tự động cập nhật

pi-web tự cập nhật vào ban đêm. Tính năng này **bật** trừ khi bạn tắt nó, riêng cho từng máy tính: **Cài đặt → Máy → Tự động cập nhật**, hoặc `pi-web-ctl server auto-update off`. Đã tắt thì nó sẽ tắt luôn.

**Bạn được báo trước lần cập nhật đầu tiên.** Một thông báo trong pi-web nói điều này một lần, kèm nút để tắt. Lần cập nhật đầu tiên diễn ra sớm nhất là 24 giờ sau khi bạn thấy thông báo. Máy tính nào không có ai mở pi-web thì không tự cập nhật.

Nó chỉ cập nhật khi tất cả những điều sau đều đúng:

- Giờ trên máy tính đó nằm trong khoảng 02:00 đến 05:00, và máy đang bật.
- Suốt 30 phút không có gì chạy: không phiên nào, không terminal nào, không tác vụ chạy nền nào mà pi-web biết. Cũng không có [lịch trình](schedules.md) nào sắp đến giờ.
- Phiên bản mới đã phát hành được 12 giờ. Nếu trong thời gian đó phát hiện nó bị lỗi, chúng tôi vẫn có thể thu hồi.

Lần tiếp theo bạn mở pi-web, nó sẽ báo một lần phiên bản hiện tại, hoặc lỗi đã xảy ra. Nếu phiên bản mới không khởi động được, phiên bản cũ sẽ được khôi phục, và pi-web không tự thử lại phiên bản mới đó. Nếu không cài được, ví dụ do không có mạng, pi-web chỉ thử tối đa trong ba đêm. Trường hợp lần nào cũng có thứ bắt đầu chạy trên máy tính cũng vậy.

Tính năng này không hoạt động trên Windows, khi bạn khởi động pi-web bằng tay, khi cài đặt của pi giữ pi-web ở một phiên bản cố định, hoặc khi pi dùng trình quản lý gói khác npm. Khi đó công tắc sẽ cho biết lý do.

## Khởi động khi đăng nhập

Trình cài đặt thiết lập sẵn phần này:

| Hệ điều hành | Cách khởi động |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | Dịch vụ người dùng systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Một mục trong khóa Run của registry, khởi động pi-web không kèm cửa sổ |

Trên macOS và Linux, pi-web cũng tự khởi động lại sau khi gặp sự cố. Trên Windows thì không. Trên cả ba, một phiên pi mới sẽ khởi động pi-web nếu nó chưa chạy.

`/pi-web start`, `/pi-web stop` và `/pi-web restart` dùng được trên cả ba. Sau khi dừng, pi-web sẽ không chạy cho đến lần đăng nhập tiếp theo hoặc đến khi bạn khởi động lại pi. Trên Linux, bạn cũng có thể dùng systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Dịch vụ người dùng trên Linux khởi động khi bạn đăng nhập. Để pi-web chạy ngay từ khi máy khởi động, ví dụ trên máy chủ, hãy cho phép dịch vụ của bạn chạy mà không cần đăng nhập:

```bash
sudo loginctl enable-linger $USER
```

## Dùng các máy khác của bạn

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn. Phần này có trang riêng: [Nhiều máy](machines.md).

## Gỡ cài đặt

Gõ lệnh sau trong pi, trong terminal:

```text
/pi-web uninstall
```

Lệnh này sẽ hỏi trước. Sau đó nó dừng pi-web, các lượt chạy do pi-web bắt đầu và các terminal đang mở của nó, rồi xóa chương trình, thiết lập khởi động khi đăng nhập và gói pi. Hãy khởi động lại pi sau đó để các lệnh pi-web trong pi cũng biến mất.

- Từ beta.64 trở đi, bạn cũng có thể làm việc này trong terminal của pi-web. Terminal đó sẽ kết thúc ở bước cuối cùng. Với beta.63 trên Linux, hãy dùng terminal khác: nếu làm ở đó, việc gỡ cài đặt sẽ dừng giữa chừng.
- Chỉ chạy `pi remove` thì pi-web vẫn tiếp tục chạy, vì npm không còn chạy script gỡ cài đặt riêng của gói.
- Nếu bạn đã dùng Tailscale, hãy gỡ cả địa chỉ: `tailscale serve --https=31415 off`.
- Nếu bạn đã dùng [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), việc gỡ cài đặt sẽ xóa khóa của nó trên máy này. Nếu một pi-web khác trên máy tính này có thể đang dùng khóa đó, khóa sẽ được giữ lại, và trình gỡ cài đặt cho biết nó nằm ở đâu và cách xóa. Hãy xóa cả máy tính này khỏi danh sách trên trang web, trong **Cài đặt → Máy**.

### Với beta.48 trở về trước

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

### Khi không dùng gói pi

Nếu bạn đã [cài không kèm gói pi](#install-without-the-pi-package) trên macOS hoặc Linux, hãy chạy lệnh sau:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Dữ liệu của bạn

Trong mọi trường hợp, dữ liệu của bạn vẫn còn: các phiên trong `~/.pi/agent/sessions`, cơ sở dữ liệu `~/.pi/agent/pi-web.sqlite` và mã token trong `~/.config/pi-web/env`. Nếu không cần nữa, hãy tự xóa chúng.
