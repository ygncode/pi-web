# Dùng pi trên nhiều máy

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn, ví dụ máy để bàn và máy chủ ở nhà. Bạn mở pi-web trên một máy, rồi nó kết nối tới các máy còn lại qua Tailscale.

[![Trong một thanh bên có hai máy, một phiên trên máy thứ hai được mở ra và trả lời một câu hỏi](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Mỗi máy giữ riêng phiên, tệp, công cụ và thông tin đăng nhập mô hình của nó. Không có gì được sao chép qua lại giữa các máy.

> **Bất kỳ ai dùng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào.** Chỉ thêm những máy của chính bạn, và giữ bí mật cả hai mã token. Quyền truy cập chỉ đi một chiều: máy bạn thêm vào không thể dùng máy này.

## Thêm máy

**Trên máy bạn muốn thêm:**

1. Cài pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài Tailscale và tham gia cùng mạng.
3. [Cài pi-web](install.md).
4. Trong pi, gõ `/pi-web status` để lấy địa chỉ và `/pi-web token` để lấy mã token của máy. Dùng địa chỉ `remote:`, bỏ `?token=` và phần phía sau. Địa chỉ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy bạn dùng để mở pi-web:**

1. Mở **Cài đặt → Máy** và chọn **Thêm máy**.
2. Nhập địa chỉ và mã token của máy kia.
3. Chọn **Kiểm tra kết nối**, rồi lưu lại.

pi-web này cũng cần có mã token riêng. Trình cài đặt sẽ tạo sẵn một mã. Nếu `/pi-web token` không hiện mã nào, hãy đặt mã bằng `/pi-web set-token TOKEN` rồi chạy `/pi-web restart`.

## Chuyển giữa các máy

Giờ đây ở cuối thanh bên có một nút chọn máy, nằm cạnh bánh răng cài đặt trong thẻ Dự án. Khi thanh bên đang đóng, nút này nằm ở đầu trang.

![Menu chọn máy ở cuối thanh bên, gồm "Tất cả các máy", máy này và một máy đã kết nối](../assets/media/machines-dark.webp)

- **Tất cả các máy** hiển thị dự án và phiên của mọi máy trong cùng một thanh bên, và `⌘K` tìm kiếm trên tất cả.
- Chọn một máy nếu chỉ muốn xem máy đó. Trình duyệt sẽ nhớ lựa chọn của bạn.

Ô nhập tin nhắn cho biết phiên đang chạy trên máy nào. Tệp, git, ghi chú, mô hình và máy chủ MCP của phiên đều là của máy đó.

Bạn có thể mở phiên của các máy khác nhau trong các thẻ khác nhau. Khi làm vậy, hãy dùng địa chỉ Tailscale: qua `http://127.0.0.1`, trình duyệt có thể không tải được nữa từ thẻ thứ ba.

Một phiên cũng có thể khởi động và kiểm tra các phiên trên những máy khác của bạn. [Một phiên quản lý các phiên khác](manage-sessions.md#on-your-other-machines)

## Cài đặt

**Cài đặt** trong pi-web bạn đang mở áp dụng cho tất cả các máy:

- **Một thiết lập chung cho tất cả:** giao diện màu, phông chữ, ngôn ngữ, thông báo và những gì phiên hiển thị.
- **Riêng cho từng máy:** mô hình mặc định, máy chủ MCP, lịch trình, tiêu đề phiên và vài mục khác. Chọn máy ở đầu mỗi phần.

Bạn không thể thay đổi cài đặt của máy đang ngoại tuyến.

## Trạng thái máy

| Trạng thái | Cần làm gì |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Offline | Kiểm tra xem máy đã bật, đã kết nối Tailscale và đang chạy pi-web chưa. Các máy khác vẫn hoạt động bình thường |
| Token rejected | Mã token của máy đã đổi. Sửa thông tin máy và nhập mã mới |
| Needs a pi-web update | Cập nhật máy đó, xem bên dưới |
| pi has no usable model | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

## Cập nhật pi-web trên các máy

**Cài đặt → Máy** hiển thị phiên bản của từng máy. **Kiểm tra cập nhật** tìm phiên bản mới, **Cập nhật** cập nhật một máy, còn **Cập nhật tất cả** cập nhật mọi máy cần cập nhật. Trong lúc đó bạn có thể đóng trang.

- pi-web khởi động lại trên từng máy, việc này sẽ **dừng các lượt chạy mà nó đã khởi động ở đó**. Bạn sẽ thấy có bao nhiêu lượt trước khi xác nhận.
- Nếu trong lúc đó có thêm một phiên khác bắt đầu chạy, pi-web sẽ không khởi động lại để phiên đó không bị dừng. Hãy cập nhật lại sau.
- **Cập nhật tất cả** cập nhật máy bạn đang dùng sau cùng. Nếu một máy cập nhật thất bại, quá trình sẽ dừng ở đó và cho biết lý do.
- Các máy đang ngoại tuyến, từ chối mã token hoặc đang chạy bản phát triển sẽ được bỏ qua.
- Nếu bạn đã tự khởi động pi-web bằng tay trên một máy, hãy khởi động lại nó ở đó sau khi cập nhật.

## Tắt giao diện trang của một máy

Máy mà bạn chỉ dùng thông qua một pi-web khác thì không cần có trang riêng. Ở chế độ **headless**, máy vẫn làm việc cho pi-web chính của bạn, nhưng địa chỉ riêng của nó không hiện trang nào và cũng không có màn hình đăng nhập.

1. Trước tiên, thêm máy đó vào pi-web chính và kiểm tra rằng nó đang ở trạng thái **Sẵn sàng**.
2. Trên máy đó, thêm dòng này vào `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gõ `/pi-web restart` trong pi trên máy đó. Lệnh này dừng các lượt chạy mà pi-web đã khởi động trên máy.

Muốn hoàn tác, hãy xóa dòng đó rồi khởi động lại. Khi pi-web chính đang tắt, bạn không thể truy cập máy headless từ trình duyệt. pi trong terminal của máy đó vẫn hoạt động.

## Xóa máy

**Xóa** trong **Cài đặt → Máy** sẽ bỏ máy khỏi danh sách. Các phiên của máy đó vẫn nằm trên nó.

Máy kia không biết rằng nó đã bị xóa. Nếu bạn làm mất máy tính đã dùng để thêm nó, hãy đổi mã token trên những máy mà máy tính đó truy cập được, rồi khởi động lại pi-web trên các máy ấy. Các mã token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, chỉ người dùng của bạn mới đọc được.
