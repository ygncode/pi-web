# Mở pi-web từ thiết bị khác

pi-web chỉ lắng nghe trên chính máy tính của bạn. Để mở nó từ nơi khác, hãy dùng một trong các cách sau:

| Cách | Phù hợp cho | HTTPS | Thông báo trên điện thoại |
|---|---|---|---|
| [Tailscale](#tailscale) (khuyên dùng) | Thiết bị của bạn, ở bất cứ đâu | Có | Có |
| [Mạng ở nhà hoặc văn phòng](#your-local-network) | Xem nhanh từ phòng bên cạnh | Không | Không |
| [Đường hầm SSH](#ssh-tunnel) | Máy chủ mà bạn đã truy cập được qua SSH | Không | Không |
| [Trang web piremotecontrol](#the-piremotecontrol-website) | Thiết bị của bạn, không cần Tailscale | Có | Có. Trên iPhone hoặc iPad, trước hết hãy [thêm trang web vào màn hình chính](phone.md#get-a-message-when-pi-is-done) |

> Ai mở được pi-web thì có thể khiến pi chạy lệnh trên máy tính đó. Hãy giữ bí mật mã token, và không đưa pi-web lên internet công cộng. [Tìm hiểu thêm về bảo mật](security.md)

## Tailscale

[Tailscale](https://tailscale.com) kết nối các thiết bị của bạn trong một mạng riêng. pi-web dùng **Tailscale Serve** để có một địa chỉ HTTPS trong mạng đó, và chỉ thiết bị trong mạng của bạn mới mở được.

1. Cài Tailscale trên cả hai thiết bị và đăng nhập.
2. Trong [phần cài đặt DNS của trang quản trị](https://login.tailscale.com/admin/dns), bật MagicDNS và HTTPS Certificates.
3. Trong pi, gõ `/pi-web restart`.
4. Gõ `/remote` để lấy mã quét, hoặc `/pi-web status` để xem địa chỉ.
5. Nếu không mở được địa chỉ, hãy chạy `tailscale serve status` trong terminal. Kết quả phải có cổng 31415. Nếu không có nghĩa là bạn còn thiếu một trong các bước trên.

Địa chỉ có dạng `https://your-computer.your-network.ts.net:31415`. Mỗi lần khởi động, pi-web đều thiết lập địa chỉ này, miễn là Tailscale đang chạy và đã đặt mã token. Trình cài đặt sẽ tạo sẵn một mã token cho bạn.

**Trên macOS**, hãy mở ứng dụng Tailscale, chấp thuận những gì nó yêu cầu và đăng nhập trước khi khởi động lại pi-web.

**Trên Linux**, `tailscale serve` có thể cần được cấp quyền. Bạn chỉ cần cấp cho người dùng của mình một lần:

```bash
sudo tailscale set --operator=$USER
```

**Địa chỉ vẫn còn trong Tailscale khi pi-web dừng.** Để gỡ nó, hãy chạy `tailscale serve --https=31415 off`. Lần khởi động sau, nếu có mã token, pi-web sẽ thêm lại.

**Cổng đã bị chiếm?** Nếu Tailscale đang phục vụ thứ khác trên cổng 31415, pi-web sẽ không đụng đến và ghi điều đó vào log của nó. [Đổi cổng của pi-web](configuration.md#change-the-port).

## Mạng nội bộ của bạn

Khởi động pi-web trên địa chỉ mà máy tính của bạn có trong mạng, kèm một mã token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Sau đó mở `http://192.168.1.50:31415` trên thiết bị kia và nhập mã token.

- Không có mã token thì pi-web không chịu khởi động trên địa chỉ như vậy. `--insecure` tắt bước kiểm tra đó. Khi ấy bất kỳ ai trong mạng cũng chạy được lệnh trên máy tính của bạn, nên chỉ dùng để thử nghiệm. Lúc này hãy mở pi-web bằng địa chỉ IP, tên của chính máy tính hoặc tên Tailscale của nó. Khi không có mã token, pi-web từ chối các tên khác, chẳng hạn `mini.lan`.
- Kết nối không được mã hóa. Chỉ làm cách này trong mạng mà bạn tin tưởng.
- Trước hết hãy dừng pi-web đang chạy nền bằng `/pi-web stop`.

## Đường hầm SSH

Nếu bạn truy cập được một máy tính qua SSH thì không cần gì thêm:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Khi kết nối đó còn mở, `http://127.0.0.1:31415` trên máy tính của bạn sẽ hiển thị pi-web của máy chủ. Nếu bạn chạy pi-web trên cả hai máy, hãy dùng một cổng đầu khác, chẳng hạn `-L 31500:127.0.0.1:31415`.

## Trang web piremotecontrol

Bạn có thể dùng máy tính này từ [app.piremotecontrol.com](https://app.piremotecontrol.com), không cần Tailscale và không cần mở cổng. pi-web tự mở kết nối đến trang web. Nếu bạn không làm các bước dưới đây thì nó không bao giờ kết nối đến đó.

**Bạn cần có tài khoản trên trang web. Hiện tại chỉ có thể có tài khoản khi được mời.**

> **Ai dùng được tài khoản của bạn trên đó thì dùng được chat, lệnh shell, lịch trình và tệp trên máy tính này, với quyền của bạn.** Đây không phải là sandbox. Họ còn có thể [bắt đầu cập nhật pi-web](#update-pi-web-from-the-website) trên máy này.
>
> **Trang web đọc được những gì đi qua nó:** các cuộc chat, câu trả lời, tệp và kết quả lệnh. Trang web nói rằng nó không lưu gì trong số đó, nhưng pi-web không thể kiểm chứng. Chỉ kết nối máy tính nếu bạn tin tưởng trang web. [Những gì trang web lưu](https://app.piremotecontrol.com/privacy)

1. Trên trang web, mở **Cài đặt → Máy** và thêm một máy.
2. Chạy lệnh mà trang web hiển thị trong terminal trên máy tính này.

Trang web còn có thể [thay đổi tệp](#change-files-through-the-website), [mở terminal](#open-a-terminal-through-the-website) và [cập nhật pi-web](#update-pi-web-from-the-website) trên máy tính này. Trang web không có bản xem trước.

Các lệnh sau cho biết trang web nào được dùng máy tính này, và ngắt kết nối:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Nếu bạn đã cài pi-web trên macOS hoặc Linux [mà không dùng gói pi](install.md#install-without-the-pi-package), hãy viết `pi-web` thay cho `~/.pi/agent/bin/pi-web`.

`disconnect` cho biết tên khóa mà nó đã gỡ. Nếu không tìm thấy khóa nào, hoặc thấy khóa của nhiều pi-web, nó không gỡ gì cả và báo cho bạn biết. Khi đó hãy thêm `--agent-dir` cùng thư mục agent của pi-web mà bạn muốn, ví dụ `--agent-dir ~/.pi/agent`.

Sau khi ngắt kết nối, hãy xóa máy đó khỏi danh sách trên trang web nữa. Các terminal mở qua trang web sẽ kết thúc, nhưng câu trả lời, lệnh từ chat và lịch trình vẫn tiếp tục chạy. Hãy dừng chúng trong pi-web.

Trên Windows, chưa có ai thử tính năng này.

### Thay đổi tệp qua trang web

Trong thẻ **Tệp** của một phiên, bạn có thể sửa và lưu tệp văn bản, tạo tệp và thư mục, đổi tên chúng, và xóa một tệp hoặc một thư mục trống. **Việc này diễn ra trên máy tính của bạn. Trước khi xóa sẽ có bước hỏi lại, và đã xóa là mất vĩnh viễn.** Trang web báo cho bạn điều này một lần trên mỗi trình duyệt trước khi cho phép bất kỳ thao tác nào.

Máy tính đó cần có beta.59 trở lên. Với pi-web cũ hơn, trang web hiển thị tệp nhưng không có **Chỉnh sửa** hay **Quản lý**, và không cho biết lý do.

**Để tắt tính năng này cho một máy tính,** hãy mở pi-web ngay trên máy tính đó, không phải trên trang web. Tắt **Cho phép chỉnh sửa trong Tệp** trong **Cài đặt → Tùy chọn máy khác**. Việc này cũng tắt luôn khả năng thay đổi trong thẻ Tệp ở đó. Trang web cho biết tùy chọn này đang bật hay không, nhưng không thể thay đổi nó.

> **Công tắc này chỉ ngăn được sơ suất.** Ai dùng được tài khoản của bạn vẫn có thể bảo pi thay đổi tệp qua chat.

- Trong Tệp không thể mở hay thay đổi những tệp thường chứa khóa như `.env`, thư mục `.git`, và các tệp đăng nhập của pi và pi-web.
- Nếu trong lúc đó tệp trên máy tính đã thay đổi, bạn sẽ được hỏi trước khi nội dung của bạn thay thế nó.
- Nếu mất kết nối khi đang lưu, trang sẽ báo rằng không xác nhận được việc lưu. Nội dung của bạn vẫn còn dưới dạng bản nháp trong thẻ trình duyệt đó. Nếu không có phản hồi sau khi bạn tạo, đổi tên hoặc xóa thứ gì đó, trang sẽ tải lại thư mục một lần. Nếu vẫn không được, hãy làm mới danh sách khi đã có kết nối trở lại.

### Mở terminal qua trang web

**Terminal được bật mặc định cho mọi máy tính đã kết nối, kể cả máy bạn kết nối trước bản cập nhật này.** Nó mở một shell trong thư mục của phiên với quyền của người dùng của bạn. pi không ghi log terminal này và không áp dụng các giới hạn của pi lên nó. Mọi thứ bạn gõ vào đó, kể cả mật khẩu, đều đi qua trang web.

Trang web cảnh báo bạn vào lần đầu tiên một máy tính có terminal để dùng trong trình duyệt đó. Lệnh trong cảnh báo ghi vị trí thông thường của gói pi trên macOS và Linux, `~/.pi/agent/bin/pi-web`, chứ không phải đường dẫn trên máy tính của bạn.

Sau khi cập nhật, hãy chạy `pi-web remote terminal off` trên máy tính đã kết nối, dùng đường dẫn đầy đủ đến chương trình đã cập nhật. Có thể một bản cũ hơn đứng trước trong PATH của bạn. Khi pi-web kết nối mà terminal đang bật, log của nó trên máy tính đó sẽ in ra đúng lệnh cần chạy. `remote connect` cũng in lệnh này trước khi kết nối. beta.52 và beta.53 không có lệnh này.

Các terminal đang mở từ trang web sẽ kết thúc trong vài giây, kể cả khi pi-web không kết nối được đến trang web. Lựa chọn tắt vẫn được giữ sau khi cập nhật, hoặc khi bạn kết nối lại bằng cùng thư mục agent. Nó không tắt terminal trong pi-web của chính bạn. Nếu tắt **Cài đặt → Terminal** trong pi-web đó thì terminal trên trang web cũng bị tắt trong thời gian cài đặt này đang tắt.

Tắt terminal trên trang web không ngăn được người có quyền truy cập tài khoản của bạn chạy lệnh qua chat. Những máy tính bạn chưa kết nối không bị ảnh hưởng.

### Cập nhật pi-web từ trang web

**Cài đặt → Máy** trên trang web cho biết khi nào một máy tính đã kết nối có thể lên pi-web mới hơn, và có nút để cập nhật.

**Bất kỳ ai đang đăng nhập vào tài khoản của bạn đều có thể bắt đầu cập nhật mọi máy tính đã kết nối,** kể cả máy bạn đã kết nối từ trước. Không có cài đặt nào tắt được việc này. Nếu bạn không muốn, hãy [ngắt kết nối máy tính](#disconnect-a-computer).

**Cập nhật sẽ khởi động lại pi-web.** Việc này có thể làm dừng các câu trả lời đang chạy và kết thúc mọi terminal đang mở, kể cả những terminal bạn mở trong pi-web của chính mình. Các chương trình pi đã khởi chạy nền, như máy chủ dev hoặc một lượt build dài, cũng có thể bị kết thúc. Trang sẽ cảnh báo bạn về điều đó. Nếu máy tính có beta.60 trở lên, **Cập nhật khi chúng hoàn tất** còn chờ cả những tác vụ nền sẽ đánh thức pi khi chúng hoàn tất. pi-web chỉ biết những tác vụ do một extension của pi báo cáo, và chỉ trong lúc pi còn mở cho chúng, tối đa hai giờ sau câu trả lời cuối cùng của pi. Nó không chờ các chương trình khác. [Trên Linux, phiên và terminal có thể tiếp tục chạy](install.md#on-linux-sessions-go-on-while-pi-web-restarts) trong lúc cập nhật.

Trang web chỉ có thể yêu cầu cập nhật. Nó không chọn được phiên bản hay nguồn. Máy tính của bạn tự tải bản phát hành mới nhất đã công bố của chúng tôi, và kiểm tra rằng bản đó được tạo bởi chính quy trình phát hành của pi-web. Nếu bước kiểm tra không đạt hoặc không thực hiện được thì không có gì được cài đặt. Điều này không hạn chế được người đã có tài khoản của bạn: dù sao họ cũng chạy được lệnh trên máy đó qua chat.

Tính năng này hoạt động từ beta.58 trở đi. Với pi-web cũ hơn, trước hết hãy cập nhật ngay trên máy tính đó: [theo cách thông thường](install.md#update), hoặc [bằng lệnh này](#the-first-update-by-hand) nếu bạn đã thiết lập bằng lệnh của chính trang web.

1. Trên trang web, mở **Cài đặt → Máy**. Lần đầu trên mỗi trình duyệt, hãy đọc thông báo và xác nhận. Trước đó sẽ không có nút nào.
2. Chọn **Cập nhật** bên cạnh một máy tính, hoặc **Cập nhật tất cả**.
3. Nếu trên máy đó có câu trả lời đang chạy hoặc terminal đang mở, trang sẽ liệt kê chúng. Hãy chọn cách xử lý:
   - **Cập nhật khi chúng hoàn tất** được chọn sẵn. Nó chờ đến khi không còn gì đang chạy, tối đa 24 giờ. **Không cập nhật** sẽ hủy việc chờ. Khởi động lại pi-web, hoặc bắt đầu cập nhật ngay trên máy tính, cũng hủy việc chờ.
   - **Dừng chúng và cập nhật ngay** sẽ kết thúc chúng.

Chỉ những gì pi-web đang chạy mới được tính. pi chạy trong một terminal riêng vẫn tiếp tục, và việc cập nhật không chờ nó.

**Cập nhật tất cả** xuất hiện khi có hơn một máy tính có bản cập nhật. Nó cập nhật lần lượt từng máy. Nếu một máy thất bại, hoặc bạn đóng trang, các máy còn lại sẽ không được cập nhật.

**Nếu phiên bản mới không khởi động được,** máy tính tự quay về bản cũ sau khoảng hai phút, và trang sẽ báo điều đó. Trang web không thể khởi chạy lại phiên bản đó trên máy này. Hãy chờ bản phát hành tiếp theo, hoặc cập nhật ngay trên máy tính.

- Nếu phiên bản mới khởi động được rồi sau đó mới dừng thì sẽ không được quay về bản cũ.
- Nếu máy tính tắt ngay sau khi khởi động lại và phiên bản mới không khởi động được, sẽ không có gì đưa nó về bản cũ. Hãy [cài lại pi-web](install.md) trên máy đó.
- Nếu việc quay về bản cũ thất bại, pi-web sẽ không chạy nữa, và trang web chỉ hiển thị máy tính là ngoại tuyến.
- Chưa có ai thử cập nhật bằng nút này trên máy Mac.

**Tự động cập nhật,** nằm dưới mỗi máy tính trong **Cài đặt → Máy**, cho phép máy đó tự cập nhật vào ban đêm. Trên máy tính có beta.64 trở lên, tùy chọn này được bật trừ khi bạn tắt nó. Lần cập nhật đầu tiên diễn ra sớm nhất là 24 giờ sau khi bạn thấy thông báo về nó trong pi-web trên máy đó. Với beta.63, nó tắt cho đến khi bạn bật lên. [Thời điểm cập nhật và những gì được báo sau đó](install.md#update-automatically) giống như trong chính pi-web. Chúng tôi không thể bật tắt thay bạn, và nhật ký tài khoản của bạn ghi lại mọi thay đổi được yêu cầu tại đây. Nếu bạn ngắt kết nối một máy tính, công tắc vẫn giữ nguyên trạng thái: hãy tắt nó trước, hoặc tắt trong pi-web trên máy đó. pi-web cũ hơn không có công tắc này.

**Trang web không cập nhật được các trường hợp sau:**

| pi-web | Cần làm gì |
|---|---|
| Trên Windows, hoặc khi bạn đặt `npmCommand` riêng trong cài đặt của pi | Chạy `/pi-web update` trong pi trên máy đó |
| Được cài bằng [script, không dùng gói pi](install.md#install-without-the-pi-package) | Chạy lại script trên máy đó. `/pi-web update` không thay đổi chương trình này |
| Nằm trong thư mục agent khác (`PI_CODING_AGENT_DIR`) | Cập nhật [bằng lệnh dành cho trường hợp đó](#the-first-update-by-hand) |
| npm đã được cấu hình không cho chạy trình cài đặt của pi-web (`allowScripts`) | Chạy `/pi-web update` trong pi trên máy đó, rồi `/pi-web install` |
| Không được chạy bởi một dịch vụ, ví dụ được khởi động bằng tay | Cập nhật ngay trên máy tính |
| Bị giữ ở một phiên bản trong cài đặt của pi | Chạy `/pi-web update` trong pi trên máy đó một lần. Sau đó cập nhật từ trang web được |

Trên mỗi máy tính, trang web chỉ thử được tối đa ba lần một giờ. Những lần thử thất bại cũng được tính.

#### Lần cập nhật đầu tiên bằng tay

Cách cập nhật tùy thuộc vào cách pi-web đã được cài trên máy tính đó:

- **Cài bằng [script cài đặt](install.md#install-without-the-pi-package), không dùng gói pi:** chạy lại script, trong terminal của chính máy tính đó hoặc qua ssh. Phần còn lại của mục này không dành cho bạn.
- **Cài bằng gói pi:** cập nhật [theo cách thông thường](install.md#update).
- **Cài bằng lệnh thiết lập của trang web:** đọc tiếp.

Lệnh thiết lập chỉ cài chương trình, không cài gói pi, nên pi trên máy đó có thể không biết `/pi-web update`. Hãy chờ đến khi không còn câu trả lời nào đang chạy và không còn terminal nào đang mở: lần cập nhật này dừng chúng mà không hỏi. Sau đó chạy trên máy tính:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Dùng terminal của chính máy tính hoặc ssh,** không dùng terminal hay phiên của pi-web. Nếu chạy ở đó, việc cập nhật sẽ tự dừng giữa chừng. Nếu đã lỡ như vậy, hãy chạy lại lệnh trong một terminal bình thường.
- **Nếu dòng thứ hai vẫn hiện phiên bản cũ,** tức là npm 12 đã không chạy trình cài đặt. Mở pi trong terminal và gõ `/pi-web install`.
- **Từ beta.55 trở đi,** bạn có thể dùng nút cập nhật trong pi-web của chính máy tính đó. Với phiên bản cũ hơn, pi-web có thể không chạy lại sau khi bấm nút đó. Trên Linux, `systemctl --user start pi-remote-control.service` sẽ khởi động lại nó.
- **Nếu bạn đã chạy lệnh thiết lập với `PI_CODING_AGENT_DIR`,** chương trình nằm trong thư mục `bin` của thư mục đó. Hãy dùng các lệnh sau, với đường dẫn của thư mục đó, nếu không bạn sẽ có thêm một pi-web thứ hai:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Nếu vẫn hiện phiên bản cũ, hãy mở pi trong cùng terminal đó và gõ `/pi-web install`. Không có `PI_WEB_INSTALL_DIR` thì lệnh này không tìm thấy gì để cài.

Chưa có ai thử lần cập nhật đầu tiên này trên máy Mac.

### Ngắt kết nối máy tính

Xóa máy đó khỏi danh sách trong **Cài đặt → Máy** trên trang web. Hoặc chạy lệnh sau trên máy tính, rồi xóa nó trên trang web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Nếu bạn đã cài pi-web bằng script, hãy viết `pi-web` thay cho `~/.pi/agent/bin/pi-web`.

Ngắt kết nối cũng hủy luôn bản cập nhật còn đang chờ, trong vòng vài giây. Nếu bạn xóa máy trên trang web khi nó đang ngoại tuyến, việc hủy chỉ diễn ra khi máy kết nối lại. Bản cập nhật đã bắt đầu thì vẫn tiếp tục. [Tìm hiểu thêm về lệnh này](#the-piremotecontrol-website)

## Mã token truy cập

Mã token nằm trong `~/.config/pi-web/env` dưới tên `PI_WEB_TOKEN`.

| Trong pi | Tác dụng |
|---|---|
| `/pi-web token` | Hiển thị mã token |
| `/pi-web set-token NEW` | Đổi mã token. Sau đó chạy `/pi-web restart` |

Trình duyệt hỏi mã token một lần và nhớ trong 30 ngày. Sau khi bạn đổi mã, mọi thiết bị đều phải nhập mã mới. Đó cũng là cách để điện thoại bị mất không mở được pi-web nữa.

**Không có mã token, pi-web chỉ trả lời trên chính máy tính của nó,** trừ khi bạn dùng `--insecure`. Nó từ chối mọi thứ đi qua Tailscale hoặc proxy, như nginx hay Caddy.

**Proxy của riêng bạn** phải chuyển tiếp đúng địa chỉ đã được dùng để gọi nó: header `Host`, kèm cổng. Nếu không, pi-web có thể vẫn mở được, nhưng nó từ chối mã token bạn nhập, tin nhắn, lệnh `!`, phiên mới và các thay đổi cài đặt. Danh sách model và git cũng có thể bị lỗi.

Script có thể gửi mã token dưới dạng header, `Authorization: Bearer TOKEN` hoặc `X-Pi-Token: TOKEN`. Với hầu hết script, dùng [pi-web-ctl](pi-web-ctl.md) sẽ dễ hơn.
