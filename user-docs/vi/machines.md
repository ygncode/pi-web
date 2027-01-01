# Dùng pi trên nhiều máy

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn, ví dụ một máy để bàn và một máy chủ tại nhà. Bạn mở pi-web trên một máy, và nó kết nối với các máy còn lại qua Tailscale.

[![Trong một thanh bên có hai máy, một phiên trên máy thứ hai được mở và trả lời một câu hỏi](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Mỗi máy giữ riêng các phiên, tệp, công cụ và thông tin đăng nhập mô hình của mình. Không có gì được sao chép giữa các máy.

> **Bất kỳ ai dùng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào nó.** Chỉ thêm những máy bạn sở hữu, và giữ bí mật cả hai mã token. Quyền truy cập chỉ có một chiều: máy bạn thêm vào không thể dùng máy này.

## Thêm máy

**Trên máy bạn muốn thêm:**

1. Cài pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài Tailscale và tham gia cùng một mạng.
3. [Cài đặt pi-web](install.md).
4. Trong pi, gõ `/pi-web status` để xem địa chỉ và `/pi-web token` để xem mã token của máy. Dùng địa chỉ `remote:`, bỏ `?token=` và phần theo sau. Địa chỉ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy bạn dùng để mở pi-web:**

1. Mở **Cài đặt → Máy** và chọn **Thêm máy**.
2. Nhập địa chỉ và mã token của máy kia.
3. Chọn **Kiểm tra kết nối**, rồi lưu.

pi-web này cần có mã token riêng. Trình cài đặt sẽ tạo mã đó. Nếu `/pi-web token` không hiển thị mã nào, hãy đặt mã bằng `/pi-web set-token TOKEN` rồi chạy `/pi-web restart`.

## Chuyển giữa các máy

Giờ đây có một nút chọn máy ở cuối thanh bên, trong cả ba thẻ.

![Menu máy ở cuối thanh bên, với "Tất cả các máy", máy này và một máy đã kết nối](../assets/media/machines-dark.webp)

Hình này chụp từ một phiên bản cũ hơn: hiện nay menu nằm gọn trong thanh bên.

- **Tất cả các máy** hiển thị dự án và phiên của mọi máy trong một thanh bên, và `⌘K` tìm kiếm trên tất cả các máy.
- Chọn một máy để chỉ xem máy đó. Trình duyệt sẽ nhớ lựa chọn của bạn.
- **Bằng bàn phím:** mở `⌘K`, giữ `⌘` để thấy một con số bên cạnh mỗi máy, rồi nhấn số đó, ví dụ `⌘1`. Trên Windows và Linux, dùng `Ctrl`.
- **Để tìm máy đang rảnh:** menu và `⌘K` cho biết mỗi máy đang dùng bao nhiêu CPU và bộ nhớ. Máy nào không trả lời kịp thì hiển thị **Sẵn sàng** thay cho các con số. Để ẩn các con số, tắt **Cài đặt → Hiển thị phiên → Hiển thị mức sử dụng CPU và bộ nhớ**.

**Hỏi pi xem các máy của bạn đang bận đến mức nào.** pi cho bạn biết CPU, bộ nhớ và dung lượng đĩa còn trống của máy tính này và của mọi máy bạn đã thêm vào pi-web này. Đĩa ở đây là đĩa chứa thư mục của pi và các phiên của bạn. Nếu có máy không trả lời, pi sẽ nêu tên máy đó. Máy có pi-web cũ hơn chỉ hiển thị tỷ lệ phần trăm cho đến khi bạn cập nhật. Những máy chỉ có trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website) không được tính vào. Tính năng này cần [skill](pi-web-ctl.md) đi kèm gói pi.

Ô nhập tin nhắn cho biết phiên đang chạy trên máy nào. Tệp, git, ghi chú, mô hình và máy chủ MCP của phiên đều là của máy đó.

Bạn có thể mở phiên của các máy khác nhau trong các thẻ khác nhau. Hãy dùng địa chỉ Tailscale cho việc này: qua `http://127.0.0.1`, trình duyệt có thể ngừng tải ở thẻ thứ ba.

Một phiên cũng có thể bắt đầu và kiểm tra các phiên trên những máy khác của bạn. [Một phiên quản lý các phiên khác](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) và [xem trước](preview.md) chỉ hoạt động trên máy có pi-web mà bạn đã mở. Để chạy lệnh trên một máy khác, gõ [`!` và lệnh đó](chat.md#run-a-command-yourself) trong một phiên của máy ấy.

## Thông báo

Bật [thông báo](phone.md#get-a-message-when-pi-is-done) một lần, trên pi-web bạn dùng. Khi đó bạn cũng nhận được thông báo khi một phiên trên máy khác hoàn tất, kèm tên của máy đó. Chạm vào thông báo để mở phiên trên máy ấy. Khi có nhiều phiên hoàn tất, thông báo sẽ [cho biết số lượng](phone.md#get-a-message-when-pi-is-done).

- Cả hai máy đều cần beta.50 trở lên.
- Nếu bị mất kết nối với máy kia, thông báo có thể đến trễ tối đa 5 phút. Quá thời gian đó, thông báo sẽ bị bỏ qua.
- Nếu một thiết bị nhận mỗi thông báo hai lần, nghĩa là bạn cũng đã bật thông báo tại địa chỉ riêng của máy kia. Hãy tắt thông báo ở đó.

## Cài đặt

**Cài đặt** trong pi-web bạn mở áp dụng cho tất cả các máy:

- **Một cài đặt chung cho tất cả:** chủ đề, phông chữ, ngôn ngữ, thông báo và những gì các phiên hiển thị.
- **Riêng cho từng máy:** mô hình mặc định, máy chủ MCP, lịch trình, tiêu đề phiên, mô hình giải thích diff và một vài cài đặt khác. Chọn máy ở đầu mục.

Bạn không thể thay đổi cài đặt của một máy đang ngoại tuyến.

## Trạng thái máy

| Trạng thái | Việc cần làm |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Ngoại tuyến | Kiểm tra xem máy đã bật, đã kết nối Tailscale và đang chạy pi-web chưa. Các máy khác vẫn hoạt động |
| Token bị từ chối | Mã token của máy đã thay đổi. Sửa thông tin máy và nhập mã mới |
| Cần cập nhật pi-web | Cập nhật pi-web, xem bên dưới |
| pi không có mô hình nào dùng được | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

## Cập nhật pi-web trên các máy của bạn

**Cài đặt → Máy** hiển thị phiên bản của từng máy. **Kiểm tra cập nhật** tìm phiên bản mới, **Cập nhật** cập nhật một máy, còn **Cập nhật tất cả** cập nhật mọi máy cần cập nhật. Bạn có thể đóng trang trong lúc chờ.

- pi-web khởi động lại trên từng máy. Việc này **dừng các lượt chạy mà nó đã bắt đầu trên máy đó và kết thúc các [terminal](browser-terminal.md) đang mở của nó**. Bạn sẽ thấy số lượng trước khi xác nhận.
- Các chương trình mà pi đã khởi động trong nền, như máy chủ phát triển hoặc một bản build kéo dài, cũng có thể bị kết thúc. Từ beta.60 trở đi, bạn thấy có bao nhiêu tác vụ nền sẽ đánh thức pi khi hoàn tất. pi-web chỉ biết những tác vụ mà một tiện ích mở rộng của pi báo cáo, nên các chương trình khác có thể bị kết thúc mà không được nêu tên.
- Nếu trong lúc đó có một phiên hoặc terminal khác bắt đầu, pi-web sẽ không khởi động lại, để phiên hoặc terminal đó không bị dừng. Hãy cập nhật lại sau.
- **Cập nhật tất cả** cập nhật máy bạn đang dùng sau cùng. Nếu một máy cập nhật thất bại, quá trình dừng tại đó và hiển thị lý do.
- Những máy đang ngoại tuyến, từ chối mã token hoặc chạy bản phát triển sẽ bị bỏ qua.
- Nếu bạn đã khởi động pi-web thủ công trên một máy, hãy tự khởi động lại nó trên máy đó sau khi cập nhật.

## Tắt các trang của một máy

Máy mà bạn chỉ dùng thông qua một pi-web khác thì không cần có trang riêng. Ở chế độ **headless**, máy vẫn hoạt động cho pi-web chính của bạn, nhưng địa chỉ riêng của nó không hiển thị trang nào, kể cả trang đăng nhập.

1. Trước tiên, thêm máy vào pi-web chính của bạn và kiểm tra rằng máy đang ở trạng thái **Sẵn sàng**.
2. Trên máy đó, thêm dòng này vào `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gõ `/pi-web restart` trong pi trên máy đó. Việc này dừng các lượt chạy mà pi-web đã bắt đầu trên máy.

Để hoàn tác, xóa dòng đó và khởi động lại lần nữa. Khi pi-web chính của bạn đang tắt, bạn không thể truy cập máy headless từ trình duyệt. pi trong terminal của máy đó vẫn hoạt động.

## Gỡ máy

**Gỡ** trong **Cài đặt → Máy** đưa một máy ra khỏi danh sách. Các phiên của máy vẫn còn trên máy đó.

Máy kia không biết rằng nó đã bị gỡ. Nếu bạn làm mất máy tính mà bạn đã dùng để thêm nó, hãy đổi mã token trên những máy mà máy tính đó có thể truy cập, rồi khởi động lại pi-web trên các máy ấy. Các mã token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, tệp mà chỉ người dùng của bạn mới đọc được.
