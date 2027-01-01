# Mở pi-web từ thiết bị khác

pi-web chỉ lắng nghe trên chính máy tính của bạn. Để mở từ nơi khác, hãy dùng một trong các cách sau:

| Cách | Phù hợp cho | HTTPS | Thông báo trên điện thoại |
|---|---|---|---|
| [Tailscale](#tailscale) (khuyên dùng) | Các thiết bị của riêng bạn, ở bất cứ đâu | Có | Có |
| [Mạng ở nhà hoặc văn phòng](#your-local-network) | Xem nhanh từ phòng bên cạnh | Không | Không |
| [Đường hầm SSH](#ssh-tunnel) | Máy chủ bạn đã truy cập được qua SSH | Không | Không |
| [Trang web piremotecontrol](#the-piremotecontrol-website) | Các thiết bị của riêng bạn, không cần Tailscale | Có | Có. Trên iPhone hoặc iPad, trước tiên hãy [thêm trang web vào màn hình chính](phone.md#get-a-message-when-pi-is-done) |

> Ai mở được pi-web đều có thể khiến pi chạy lệnh trên máy tính đó. Hãy giữ bí mật mã token và không đưa pi-web lên internet công cộng. [Tìm hiểu thêm về bảo mật](security.md)

## Tailscale

[Tailscale](https://tailscale.com) kết nối các thiết bị của bạn trong một mạng riêng. pi-web dùng **Tailscale Serve** để có một địa chỉ HTTPS trong mạng đó, và chỉ các thiết bị trong mạng của bạn mới mở được địa chỉ này.

1. Cài Tailscale trên cả hai thiết bị và đăng nhập.
2. Trong [phần cài đặt DNS của bảng điều khiển quản trị](https://login.tailscale.com/admin/dns), bật MagicDNS và HTTPS Certificates.
3. Trong pi, gõ `/pi-web restart`.
4. Gõ `/remote` để lấy mã quét, hoặc `/pi-web status` để lấy địa chỉ.
5. Nếu không mở được địa chỉ, hãy chạy `tailscale serve status` trong terminal. Kết quả phải có cổng 31415. Nếu không có, bạn đã bỏ sót một trong các bước trên.

Địa chỉ có dạng `https://your-computer.your-network.ts.net:31415`. pi-web thiết lập địa chỉ này mỗi lần khởi động, miễn là Tailscale đang chạy và đã có mã token. Trình cài đặt tạo sẵn mã token cho bạn.

**Trên macOS**, hãy mở ứng dụng Tailscale, chấp thuận những gì ứng dụng yêu cầu và đăng nhập trước khi khởi động lại pi-web.

**Trên Linux**, `tailscale serve` có thể cần được cấp quyền. Hãy cấp quyền cho người dùng của bạn một lần:

```bash
sudo tailscale set --operator=$USER
```

**Địa chỉ vẫn còn trong Tailscale khi pi-web dừng.** Để gỡ địa chỉ, hãy chạy `tailscale serve --https=31415 off`. pi-web sẽ thêm lại địa chỉ ở lần khởi động tiếp theo có mã token.

**Cổng đã bị chiếm?** Nếu Tailscale đang phục vụ thứ khác trên cổng 31415, pi-web sẽ không đụng đến và ghi điều đó vào nhật ký. [Đổi cổng của pi-web](configuration.md#change-the-port).

## Mạng cục bộ của bạn

Khởi động pi-web trên địa chỉ của máy tính trong mạng, kèm mã token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Sau đó mở `http://192.168.1.50:31415` trên thiết bị kia và nhập mã token.

- Nếu không có mã token, pi-web từ chối khởi động trên địa chỉ như vậy. `--insecure` tắt bước kiểm tra đó. Khi ấy bất kỳ ai trong mạng cũng có thể chạy lệnh trên máy tính của bạn, vì vậy chỉ dùng tùy chọn này để thử nghiệm. Lúc đó, hãy mở pi-web bằng địa chỉ IP, tên của chính máy tính hoặc tên Tailscale của máy. Khi không có mã token, pi-web từ chối các tên khác, chẳng hạn `mini.lan`.
- Kết nối không được mã hóa. Chỉ làm cách này trong mạng mà bạn tin tưởng.
- Trước tiên, hãy dừng pi-web đang chạy nền bằng `/pi-web stop`.

## Đường hầm SSH

Nếu bạn truy cập được một máy tính qua SSH, bạn không cần gì thêm:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Trong khi kết nối đó còn mở, `http://127.0.0.1:31415` trên máy tính của bạn hiển thị pi-web của máy chủ. Nếu bạn chạy pi-web trên cả hai máy, hãy dùng cổng đầu tiên khác, chẳng hạn `-L 31500:127.0.0.1:31415`.

## Trang web piremotecontrol

Bạn có thể dùng máy tính này từ [app.piremotecontrol.com](https://app.piremotecontrol.com) mà không cần Tailscale và không cần mở cổng. pi-web tự mở kết nối tới trang web. Nếu bạn không thực hiện các bước dưới đây, pi-web không bao giờ kết nối tới đó.

**Bạn cần có tài khoản trên trang web. Hiện tại, chỉ người được mời mới có tài khoản.**

> **Ai dùng được tài khoản của bạn ở đó đều có thể dùng trò chuyện, lệnh shell, lịch trình và tệp trên máy tính này, với quyền của bạn.** Đây không phải là sandbox. Họ cũng có thể [bắt đầu cập nhật pi-web](#update-pi-web-from-the-website) tại đây.
>
> **Trang web có thể đọc những gì đi qua nó:** cuộc trò chuyện, câu trả lời, tệp và kết quả của lệnh. Trang web nói rằng không lưu bất cứ thứ gì trong số đó, nhưng pi-web không thể kiểm chứng. Chỉ kết nối máy tính nếu bạn tin tưởng trang web. [Trang web lưu những gì](https://app.piremotecontrol.com/privacy)

1. Trên trang web, mở **Cài đặt → Máy** và thêm một máy.
2. Chạy lệnh mà trang web hiển thị trong terminal trên máy tính này.

Trang web cũng có thể [thay đổi tệp](#change-files-through-the-website), [mở terminal](#open-a-terminal-through-the-website) và [cập nhật pi-web](#update-pi-web-from-the-website) trên máy tính này. Trang web không có chức năng xem trước.

Các lệnh sau cho biết trang web nào được dùng máy tính này và ngắt kết nối:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Nếu bạn đã cài pi-web trên macOS hoặc Linux [mà không dùng gói pi](install.md#install-without-the-pi-package), hãy viết `pi-web` thay cho `~/.pi/agent/bin/pi-web`.

`disconnect` cho biết tên khóa mà lệnh đã xóa. Nếu không tìm thấy khóa nào, hoặc tìm thấy khóa của nhiều pi-web, lệnh không xóa gì và thông báo điều đó. Khi ấy, hãy thêm `--agent-dir` và thư mục agent của pi-web bạn muốn ngắt, ví dụ `--agent-dir ~/.pi/agent`.

Sau khi ngắt kết nối, hãy gỡ máy khỏi trang web nữa. Các terminal mở qua trang web sẽ kết thúc, nhưng câu trả lời, lệnh trong trò chuyện và lịch trình vẫn tiếp tục chạy. Hãy dừng chúng trong pi-web.

Trên Windows, chưa có ai thử cách này.

### Thay đổi tệp qua trang web

Trong thẻ **Tệp** của một phiên, bạn có thể chỉnh sửa và lưu tệp văn bản, tạo tệp và thư mục, đổi tên chúng, và xóa một tệp hoặc một thư mục trống. **Việc này diễn ra trên máy tính của bạn. Thao tác xóa sẽ hỏi trước và không thể hoàn tác.** Trang web thông báo điều này một lần trên mỗi trình duyệt trước khi cung cấp các chức năng đó.

Máy tính đó cần có beta.59 hoặc mới hơn. Với pi-web cũ hơn, trang web hiển thị tệp nhưng không có **Chỉnh sửa** hay **Quản lý**, và không nói lý do.

**Để tắt chức năng này cho một máy tính,** hãy mở pi-web trên chính máy tính đó, không phải trang web. Tắt **Cho phép chỉnh sửa trong Tệp** trong **Cài đặt → Tùy chọn máy khác**. Làm vậy cũng tắt việc thay đổi trong thẻ Tệp ở đó. Trang web cho biết chức năng đang bật hay tắt, nhưng không thể thay đổi.

> **Công tắc này chỉ ngăn sự cố do vô ý.** Ai dùng được tài khoản của bạn vẫn có thể bảo pi thay đổi tệp qua trò chuyện.

- Không thể mở hoặc thay đổi trong Tệp những tệp thường chứa khóa, chẳng hạn `.env`, thư mục `.git`, và các tệp đăng nhập của pi và pi-web.
- Nếu trong lúc đó tệp đã thay đổi trên máy tính, bạn sẽ được hỏi trước khi văn bản của bạn thay thế nội dung tệp.
- Nếu mất kết nối trong khi bạn lưu, trang sẽ báo rằng không thể xác nhận việc lưu. Văn bản của bạn được giữ lại dưới dạng bản nháp trong thẻ trình duyệt đó. Nếu không có phản hồi sau khi bạn tạo, đổi tên hoặc xóa thứ gì đó, trang sẽ tải lại thư mục một lần. Nếu việc đó cũng thất bại, hãy làm mới danh sách khi có kết nối trở lại.

### Mở terminal qua trang web

**Terminal được bật mặc định cho mọi máy tính đã kết nối, kể cả máy bạn đã kết nối trước bản cập nhật này.** Chức năng này mở một shell trong thư mục của phiên với quyền người dùng của bạn. Pi không ghi nhật ký và không áp dụng các giới hạn của mình cho terminal này. Mọi thứ bạn gõ ở đó, kể cả mật khẩu, đều đi qua trang web.

Trang web cảnh báo bạn vào lần đầu tiên terminal của một máy tính khả dụng trên trình duyệt đó. Lệnh trong cảnh báo hiển thị vị trí thông thường của gói pi trên macOS và Linux, `~/.pi/agent/bin/pi-web`, không phải đường dẫn trên máy tính của bạn.

Sau khi cập nhật, hãy chạy `pi-web remote terminal off` trên máy tính đã kết nối, dùng đường dẫn đầy đủ tới chương trình đã cập nhật. Một bản cũ hơn có thể đứng trước trong PATH của bạn. Khi pi-web kết nối mà terminal đang bật, nhật ký của pi-web trên máy tính đó sẽ in ra lệnh chính xác. `remote connect` cũng in lệnh này trước khi kết nối. Lệnh này không có trong beta.52 và beta.53.

Các terminal đang mở qua trang web sẽ kết thúc trong vài giây, ngay cả khi pi-web không thể kết nối tới trang web. Lựa chọn này vẫn là tắt sau khi cập nhật hoặc khi bạn kết nối lại bằng cùng thư mục agent. Lựa chọn này không tắt terminal trong pi-web của riêng bạn. Nếu bạn tắt **Cài đặt → Terminal** trong pi-web đó, các terminal qua trang web cũng bị tắt trong thời gian cài đặt này tắt.

Tắt terminal qua trang web không ngăn được người có quyền truy cập tài khoản của bạn chạy lệnh qua trò chuyện. Những máy tính bạn chưa kết nối không bị ảnh hưởng.

### Cập nhật pi-web từ trang web

**Cài đặt → Máy** trên trang web cho biết khi nào một máy tính đã kết nối có thể nhận pi-web mới hơn, và có nút để cập nhật.

**Bất kỳ ai đăng nhập vào tài khoản của bạn đều có thể bắt đầu cập nhật mọi máy tính đã kết nối,** kể cả máy bạn đã kết nối từ trước. Không có cài đặt nào để tắt điều này. Nếu bạn không muốn vậy, hãy [ngắt kết nối máy tính](#disconnect-a-computer).

**Việc cập nhật sẽ khởi động lại pi-web.** Điều đó có thể dừng các câu trả lời đang chạy và kết thúc mọi terminal đang mở, kể cả những terminal bạn đã mở trong pi-web của riêng mình. Các chương trình mà pi đã khởi động trong nền, chẳng hạn máy chủ dev hoặc một bản build kéo dài, cũng có thể kết thúc. Trang web sẽ cảnh báo bạn về điều đó. Nếu máy tính có beta.60 hoặc mới hơn, **Cập nhật khi chúng hoàn tất** cũng chờ các tác vụ nền sẽ đánh thức pi khi hoàn tất. pi-web chỉ biết những tác vụ mà một tiện ích mở rộng của pi báo cáo, và chỉ trong khi pi còn mở để chờ chúng, tối đa hai giờ sau câu trả lời cuối cùng của pi. pi-web không chờ các chương trình khác.

Trang web chỉ có thể yêu cầu cập nhật. Trang web không thể chọn phiên bản hay nguồn. Máy tính của bạn tự tải bản phát hành mới nhất mà chúng tôi đã công bố, và kiểm tra rằng bản đó được tạo bởi chính quy trình phát hành của pi-web. Nếu kiểm tra thất bại hoặc không thể thực hiện, sẽ không có gì được cài đặt. Điều này không hạn chế được người có tài khoản của bạn: dù sao họ vẫn có thể chạy lệnh ở đó qua trò chuyện.

Chức năng này hoạt động từ beta.58 trở đi. Với pi-web cũ hơn, trước tiên hãy cập nhật trên chính máy tính đó: [theo cách thông thường](install.md#update), hoặc [bằng lệnh này](#the-first-update-by-hand) nếu bạn đã thiết lập pi-web bằng lệnh của trang web.

1. Trên trang web, mở **Cài đặt → Máy**. Lần đầu trên mỗi trình duyệt, hãy đọc thông báo và xác nhận. Trước khi xác nhận, sẽ không có nút nào.
2. Chọn **Cập nhật** bên cạnh một máy tính, hoặc **Cập nhật tất cả**.
3. Nếu ở đó có câu trả lời đang chạy hoặc terminal đang mở, trang sẽ nêu tên chúng. Hãy chọn cách xử lý:
   - **Cập nhật khi chúng hoàn tất** được chọn sẵn. Lựa chọn này chờ đến khi không còn gì chạy, tối đa 24 giờ. **Không cập nhật** sẽ kết thúc việc chờ. Việc khởi động lại pi-web, hoặc một lần cập nhật bạn bắt đầu trên chính máy tính đó, cũng vậy.
   - **Dừng chúng và cập nhật ngay** sẽ kết thúc chúng.

Chỉ những gì pi-web chạy mới được tính. Một pi chạy trong terminal riêng vẫn tiếp tục, và việc cập nhật không chờ pi đó.

**Cập nhật tất cả** xuất hiện khi có nhiều hơn một máy tính có bản cập nhật. Các máy được cập nhật lần lượt. Nếu một máy thất bại, hoặc bạn đóng trang, các máy còn lại sẽ không được cập nhật.

**Nếu phiên bản mới không khởi động được,** máy tính sẽ tự quay về phiên bản cũ sau khoảng hai phút, và trang sẽ thông báo điều đó. Trang web không thể khởi động lại phiên bản đó trên máy ấy nữa. Hãy chờ bản phát hành tiếp theo, hoặc cập nhật trên chính máy tính đó.

- Nếu một phiên bản khởi động được rồi dừng sau đó, máy tính sẽ không quay về phiên bản cũ.
- Nếu máy tính tắt ngay sau khi khởi động lại pi-web và phiên bản mới không khởi động được, sẽ không có gì đưa máy về phiên bản cũ. Hãy [cài đặt lại pi-web](install.md) ở đó.
- Nếu việc quay về thất bại, pi-web sẽ vẫn tắt, và trang web chỉ hiển thị máy tính là ngoại tuyến.
- Chưa có ai thử cập nhật bằng nút này trên máy Mac.

**Cập nhật tự động,** trong các tùy chọn của từng máy tính ở **Cài đặt → Máy** (mũi tên ở bên phải), cho phép máy tính đó tự cập nhật vào ban đêm. Chức năng này tắt cho đến khi bạn bật. [Thời điểm cập nhật và thông báo sau đó](install.md#update-automatically) giống như trong chính pi-web. Chúng tôi không thể bật thay bạn, và nhật ký tài khoản của bạn ghi lại mọi thay đổi được yêu cầu ở đây. Nếu bạn ngắt kết nối một máy tính, công tắc vẫn giữ nguyên trạng thái: hãy tắt trước khi ngắt, hoặc tắt trong pi-web trên máy tính đó. pi-web cũ hơn không có công tắc này.

**Trang web không thể cập nhật những trường hợp sau:**

| pi-web | Cần làm gì |
|---|---|
| Trên Windows, hoặc có `npmCommand` của riêng bạn trong cài đặt của pi | Chạy `/pi-web update` trong pi ở đó |
| Được cài bằng [script, không dùng gói pi](install.md#install-without-the-pi-package) | Chạy lại script ở đó. `/pi-web update` không thay đổi chương trình này |
| Nằm trong thư mục agent khác (`PI_CODING_AGENT_DIR`) | Cập nhật [bằng lệnh dành cho trường hợp đó](#the-first-update-by-hand) |
| npm được yêu cầu không chạy trình cài đặt của pi-web (`allowScripts`) | Chạy `/pi-web update` trong pi ở đó, rồi `/pi-web install` |
| Không do dịch vụ chạy, ví dụ được khởi động thủ công | Cập nhật trên chính máy tính đó |
| Được giữ ở một phiên bản cố định trong cài đặt của pi | Chạy `/pi-web update` trong pi ở đó một lần. Sau đó có thể cập nhật từ trang web |

Trang web có thể thử tối đa ba lần mỗi giờ trên mỗi máy tính. Những lần thử thất bại cũng được tính.

#### Cập nhật thủ công lần đầu

Cách cập nhật phụ thuộc vào cách pi-web đã được cài trên máy tính đó:

- **Bằng [script cài đặt](install.md#install-without-the-pi-package), không dùng gói pi:** chạy lại script, trong terminal của chính máy tính đó hoặc qua ssh. Nội dung còn lại của phần này không dành cho bạn.
- **Bằng gói pi:** cập nhật [theo cách thông thường](install.md#update).
- **Bằng lệnh thiết lập của trang web:** hãy đọc tiếp.

Lệnh thiết lập chỉ cài chương trình, không cài gói pi, nên pi ở đó có thể không biết `/pi-web update`. Hãy chờ đến khi không còn câu trả lời nào đang chạy và không còn terminal nào mở: lần cập nhật này sẽ dừng chúng mà không hỏi. Sau đó chạy lệnh này trên máy tính:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Dùng terminal của chính máy tính đó hoặc ssh,** không dùng terminal hay phiên của pi-web. Nếu chạy ở đó, việc cập nhật sẽ tự dừng giữa chừng. Nếu điều đó đã xảy ra, hãy chạy lại lệnh trong một terminal bình thường.
- **Nếu dòng thứ hai vẫn hiển thị phiên bản cũ,** npm 12 đã không chạy trình cài đặt. Hãy khởi động pi trong terminal và gõ `/pi-web install`.
- **Từ beta.55 trở đi,** bạn có thể dùng nút cập nhật trong pi-web của chính máy tính đó để thay thế. Với phiên bản cũ hơn, pi-web có thể vẫn tắt sau khi bạn bấm nút đó. Trên Linux, `systemctl --user start pi-remote-control.service` sẽ khởi động lại pi-web.
- **Nếu bạn đã chạy lệnh thiết lập với `PI_CODING_AGENT_DIR`,** chương trình nằm trong thư mục `bin` của thư mục đó. Hãy dùng các lệnh sau để thay thế, với đường dẫn của thư mục đó, nếu không bạn sẽ có thêm một pi-web thứ hai:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Nếu vẫn hiển thị phiên bản cũ, hãy khởi động pi trong cùng terminal đó và gõ `/pi-web install`. Nếu không có `PI_WEB_INSTALL_DIR`, lệnh này sẽ không tìm thấy gì để cài.

Chưa có ai thử lần cập nhật đầu tiên này trên máy Mac.

### Ngắt kết nối máy tính

Gỡ máy trong **Cài đặt → Máy** trên trang web. Hoặc chạy lệnh này trên máy tính, rồi gỡ máy khỏi trang web sau đó:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Nếu bạn đã cài pi-web bằng script, hãy viết `pi-web` thay cho `~/.pi/agent/bin/pi-web`.

Việc ngắt kết nối cũng hủy bản cập nhật còn đang chờ, trong vòng vài giây. Nếu bạn gỡ máy khỏi trang web khi máy đang ngoại tuyến, điều đó chỉ xảy ra khi máy kết nối lại. Bản cập nhật đã bắt đầu vẫn tiếp tục. [Tìm hiểu thêm về lệnh này](#the-piremotecontrol-website)

## Mã token truy cập

Mã token nằm trong `~/.config/pi-web/env` dưới tên `PI_WEB_TOKEN`.

| Trong pi | Tác dụng |
|---|---|
| `/pi-web token` | Hiển thị mã token |
| `/pi-web set-token NEW` | Đổi mã token. Sau đó hãy chạy `/pi-web restart` |

Trình duyệt hỏi mã token một lần và ghi nhớ trong 30 ngày. Sau khi bạn đổi mã token, mọi thiết bị đều phải nhập mã mới. Đó cũng là cách để điện thoại bị mất không còn mở được pi-web nữa.

**Nếu không có mã token, pi-web chỉ phản hồi trên chính máy tính đang chạy nó,** trừ khi bạn dùng `--insecure`. pi-web từ chối mọi thứ đến qua Tailscale hoặc proxy, chẳng hạn nginx hay Caddy.

**Proxy của riêng bạn** phải chuyển tiếp địa chỉ mà nó được gọi tới: header `Host`, kèm cổng. Nếu không, pi-web có thể vẫn mở được, nhưng sẽ từ chối mã token bạn nhập, tin nhắn, lệnh `!`, phiên mới và các cài đặt đã thay đổi. Danh sách mô hình và git cũng có thể bị lỗi.

Script có thể gửi mã token dưới dạng header, `Authorization: Bearer TOKEN` hoặc `X-Pi-Token: TOKEN`. Với hầu hết script, [pi-web-ctl](pi-web-ctl.md) dễ dùng hơn.
