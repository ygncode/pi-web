# Dùng pi trên nhiều máy

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn, ví dụ một máy để bàn và một máy chủ ở nhà. Bạn mở pi-web trên một máy, và nó kết nối đến các máy còn lại qua Tailscale.

[![Trong một thanh bên có hai máy, một phiên trên máy thứ hai được mở và trả lời một câu hỏi](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Mỗi máy giữ riêng phiên, tệp, công cụ và thông tin đăng nhập mô hình của nó. Không có gì được sao chép giữa các máy.

> **Bất kỳ ai dùng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào nó.** Chỉ thêm những máy bạn sở hữu, và giữ bí mật cả hai mã token. Quyền truy cập chỉ đi một chiều: máy bạn thêm vào không thể dùng máy này.

## Thêm máy

**Trên máy bạn muốn thêm:**

1. Cài đặt pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài đặt Tailscale và tham gia cùng mạng đó.
3. [Cài đặt pi-web](install.md).
4. Trong pi, gõ `/pi-web status` để lấy địa chỉ và `/pi-web token` để lấy mã token. Dùng địa chỉ `remote:`, bỏ `?token=` và phần phía sau. Địa chỉ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy bạn dùng để mở pi-web:**

1. Mở **Cài đặt → Máy** và chọn **Thêm máy**.
2. Nhập địa chỉ và mã token của máy kia.
3. Chọn **Kiểm tra kết nối**, rồi lưu.

pi-web này cần có mã token riêng. Trình cài đặt sẽ tạo sẵn một mã. Nếu `/pi-web token` không hiện mã nào, hãy đặt mã bằng `/pi-web set-token TOKEN` rồi chạy `/pi-web restart`.

## Chuyển giữa các máy

Giờ đây có một nút chọn máy ở cuối thanh bên, trong cả ba tab.

![Menu chọn máy ở cuối thanh bên, gồm "Tất cả các máy", máy này và một máy đã kết nối](../assets/media/machines-dark.webp)

- **Tất cả các máy** hiển thị dự án và phiên của mọi máy trong cùng một thanh bên, và `⌘K` tìm kiếm trên tất cả.
- Chọn một máy để chỉ xem máy đó. Trình duyệt sẽ nhớ lựa chọn của bạn.
- **Bằng bàn phím:** mở `⌘K`, giữ `⌘` để thấy số bên cạnh mỗi máy, rồi nhấn số đó, ví dụ `⌘1`. Trên Windows và Linux, dùng `Ctrl`.
- **Để tìm máy đang rảnh:** menu và `⌘K` cho thấy mỗi máy đang dùng bao nhiêu CPU và bộ nhớ. Máy không trả lời kịp sẽ hiện **Sẵn sàng** thay vào đó. Trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), các con số ngừng hiển thị sau khoảng một phút; mở lại danh sách để xem số mới. Để ẩn các con số, hãy tắt **Cài đặt → Hiển thị phiên → Hiển thị mức sử dụng CPU và bộ nhớ**.

**Hãy hỏi pi xem các máy của bạn đang bận đến mức nào.** pi sẽ cho bạn biết CPU, bộ nhớ và dung lượng đĩa còn trống của máy tính này và của mọi máy bạn đã thêm vào pi-web này. Đĩa được tính là đĩa chứa thư mục của pi và các phiên của bạn. Máy nào không trả lời sẽ được nêu tên. Máy chạy pi-web cũ hơn chỉ hiện các số phần trăm cho đến khi bạn cập nhật. Những máy chỉ có trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website) không được tính. Tính năng này cần [skill](pi-web-ctl.md) đi kèm gói pi.

Ô nhập tin nhắn cho biết phiên đang chạy trên máy nào. Tệp, git, ghi chú, mô hình và máy chủ MCP của phiên đều là của máy đó.

Bạn có thể mở phiên của các máy khác nhau trong các tab khác nhau. Hãy dùng địa chỉ Tailscale cho việc này: qua `http://127.0.0.1`, trình duyệt có thể ngừng tải ở tab thứ ba.

Một phiên cũng có thể khởi động và kiểm tra các phiên trên những máy khác của bạn. [Một phiên quản lý các phiên khác](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) và [bản xem trước](preview.md) chỉ hoạt động trên máy có pi-web mà bạn đã mở. Để chạy lệnh trên máy khác, hãy gõ [`!` kèm lệnh](chat.md#run-a-command-yourself) trong một phiên của máy đó.

## Thông báo

Bật [thông báo](phone.md#get-a-message-when-pi-is-done) một lần, trên pi-web bạn đang dùng. Khi đó, bạn cũng nhận được thông báo khi một phiên trên máy khác hoàn tất, kèm tên máy đó. Chạm vào thông báo sẽ mở phiên trên máy đó. Khi nhiều phiên hoàn tất, thông báo sẽ [đếm số phiên](phone.md#get-a-message-when-pi-is-done).

- Cả hai máy cần beta.50 trở lên.
- Nếu mất kết nối đến máy kia, thông báo có thể đến trễ tối đa 5 phút. Quá thời gian đó thì thông báo bị bỏ qua.
- Nếu một thiết bị nhận mỗi thông báo hai lần, tức là bạn cũng đã bật thông báo ở địa chỉ riêng của máy kia. Hãy tắt ở đó.

## Cài đặt

**Cài đặt** trong pi-web bạn mở áp dụng cho tất cả các máy:

- **Một thiết lập chung cho mọi máy:** chủ đề, phông chữ, ngôn ngữ, thông báo và nội dung mà các phiên hiển thị.
- **Riêng cho từng máy:** mô hình mặc định, máy chủ MCP, lịch trình, tiêu đề phiên, mô hình dùng để giải thích diff và một vài mục khác. Chọn máy ở đầu mỗi phần.

Bạn không thể thay đổi cài đặt của máy đang ngoại tuyến.

## Trạng thái máy

| Trạng thái | Cần làm gì |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Ngoại tuyến | Kiểm tra xem máy đã bật, đã kết nối Tailscale và đang chạy pi-web chưa. Các máy khác vẫn hoạt động bình thường |
| Token bị từ chối | Mã token của máy đó đã thay đổi. Sửa máy và nhập mã mới |
| Cần cập nhật pi-web | Cập nhật máy đó, xem bên dưới |
| pi không có mô hình nào dùng được | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

## Cập nhật pi-web trên các máy

**Cài đặt → Máy** hiển thị phiên bản của từng máy. **Kiểm tra cập nhật** tìm phiên bản mới, **Cập nhật** cập nhật một máy, còn **Cập nhật tất cả** cập nhật mọi máy cần cập nhật. Trong lúc đó bạn có thể đóng trang.

- pi-web khởi động lại trên từng máy. Việc này **dừng các lượt chạy mà nó đã bắt đầu trên máy đó và đóng các [terminal](browser-terminal.md) đang mở của nó**. Bạn sẽ thấy số lượng trước khi xác nhận. Trên Linux, [phiên và terminal có thể tiếp tục chạy](install.md#on-linux-sessions-go-on-while-pi-web-restarts); chúng không được tính vào số này.
- Các chương trình mà pi đã khởi chạy ở chế độ nền, chẳng hạn máy chủ phát triển hoặc một lần build dài, cũng có thể bị dừng. Từ beta.60 trở đi, bạn sẽ thấy có bao nhiêu tác vụ nền sẽ đánh thức pi khi chúng hoàn tất. pi-web chỉ biết những tác vụ do một extension của pi báo cáo, nên các chương trình khác có thể bị dừng mà không được nêu tên.
- Nếu trong lúc đó có một phiên hoặc terminal khác khởi động, pi-web sẽ không khởi động lại, để phiên hoặc terminal đó không bị dừng. Hãy cập nhật lại sau.
- **Cập nhật tất cả** cập nhật máy bạn đang dùng sau cùng. Nếu một bản cập nhật thất bại, quá trình dừng tại đó và cho biết lý do.
- Những máy đang ngoại tuyến, từ chối mã token hoặc chạy bản phát triển sẽ bị bỏ qua.
- Nếu bạn tự khởi động pi-web bằng tay trên một máy, hãy tự khởi động lại nó trên máy đó sau khi cập nhật.

## Tắt các trang của một máy

Máy mà bạn chỉ dùng thông qua một pi-web khác thì không cần có trang riêng. Ở chế độ **headless**, máy vẫn hoạt động cho pi-web chính của bạn, nhưng địa chỉ riêng của nó không hiện trang nào và không có trang đăng nhập.

1. Trước tiên, thêm máy đó vào pi-web chính và kiểm tra rằng nó ở trạng thái **Sẵn sàng**.
2. Trên máy đó, thêm dòng này vào `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gõ `/pi-web restart` trong pi trên máy đó. Việc này sẽ dừng các lượt chạy mà pi-web đã bắt đầu trên máy.

Để hoàn tác, xóa dòng đó và khởi động lại. Khi pi-web chính đang tắt, bạn không thể truy cập máy headless từ trình duyệt. pi trong terminal của máy đó vẫn hoạt động.

## Gỡ một máy

**Gỡ** trong **Cài đặt → Máy** sẽ đưa máy ra khỏi danh sách. Các phiên vẫn còn trên máy đó.

Máy kia không biết rằng nó đã bị gỡ. Nếu bạn làm mất máy tính mà bạn đã thêm máy đó vào, hãy đổi mã token trên những máy mà máy tính bị mất có thể truy cập, rồi khởi động lại pi-web trên các máy đó. Các mã token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, tệp mà chỉ người dùng của bạn đọc được.
