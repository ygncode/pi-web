# Dùng pi trên nhiều máy

Một pi-web có thể hiển thị và tiếp tục các phiên pi trên những máy tính khác của bạn, chẳng hạn một máy bàn và một máy chủ ở nhà. Bạn mở pi-web trên một máy, và nó kết nối tới các máy còn lại qua Tailscale.

[![Trong một thanh bên có hai máy, một phiên trên máy thứ hai được mở ra và trả lời một câu hỏi](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Mỗi máy giữ riêng các phiên, tệp, công cụ và thông tin đăng nhập mô hình của nó. Không có gì được sao chép giữa các máy.

> **Bất kỳ ai dùng được pi-web này đều có thể chạy lệnh trên mọi máy bạn thêm vào nó.** Chỉ thêm những máy do bạn sở hữu, và giữ bí mật cả hai mã token. Quyền truy cập chỉ đi một chiều: máy bạn thêm vào không thể dùng máy này.

## Thêm máy

**Trên máy bạn muốn thêm:**

1. Cài đặt pi và đăng nhập vào một nhà cung cấp mô hình.
2. Cài đặt Tailscale và tham gia cùng một mạng.
3. [Cài đặt pi-web](install.md).
4. Trong pi, gõ `/pi-web status` để xem địa chỉ của máy và `/pi-web token` để xem mã token. Dùng địa chỉ `remote:`, bỏ `?token=` và phần phía sau. Địa chỉ có dạng `https://machine.tailnet.ts.net:31415`.

**Trên máy bạn dùng để mở pi-web:**

1. Mở **Cài đặt → Máy** và chọn **Thêm máy**.
2. Nhập địa chỉ và mã token của máy kia.
3. Chọn **Kiểm tra kết nối**, rồi lưu.

pi-web này cần có mã token riêng. Trình cài đặt sẽ tạo sẵn một mã. Nếu `/pi-web token` không hiện mã nào, hãy đặt mã bằng `/pi-web set-token TOKEN` rồi chạy `/pi-web restart`.

## Chuyển giữa các máy

Giờ sẽ có một nút chọn máy ở cuối thanh bên, cạnh biểu tượng bánh răng cài đặt trong tab Dự án. Khi thanh bên đóng, nút này nằm ở đầu trang.

![Menu chọn máy ở cuối thanh bên, gồm "Tất cả các máy", máy này và một máy đã kết nối](../assets/media/machines-dark.webp)

- **Tất cả các máy** hiển thị dự án và phiên của mọi máy trong cùng một thanh bên, và `⌘K` tìm kiếm trên tất cả.
- Chọn một máy để chỉ xem máy đó. Trình duyệt sẽ nhớ lựa chọn của bạn.

Khung nhập tin nhắn cho biết phiên đang chạy trên máy nào. Tệp, git, ghi chú, mô hình và máy chủ MCP của phiên là của máy đó.

Bạn có thể mở phiên của các máy khác nhau trong các tab khác nhau. Hãy dùng địa chỉ Tailscale để làm việc này: với `http://127.0.0.1`, trình duyệt có thể ngừng tải ở tab thứ ba.

Một phiên cũng có thể khởi động và kiểm tra các phiên trên những máy khác của bạn. [Một phiên quản lý các phiên khác](manage-sessions.md#on-your-other-machines)

## Cài đặt

**Cài đặt** trong pi-web bạn đang mở áp dụng cho tất cả các máy:

- **Một thiết lập chung cho tất cả:** chủ đề, phông chữ, ngôn ngữ, thông báo và những gì các phiên hiển thị.
- **Mỗi máy một thiết lập:** mô hình mặc định, máy chủ MCP, lịch trình, tiêu đề phiên và vài mục khác. Chọn máy ở đầu mỗi phần.

Bạn không thể thay đổi cài đặt của máy đang ngoại tuyến.

## Trạng thái máy

| Trạng thái | Cần làm gì |
|---|---|
| Sẵn sàng | Không cần làm gì |
| Ngoại tuyến | Kiểm tra xem máy đã bật, đã kết nối Tailscale và đang chạy pi-web chưa. Các máy khác vẫn hoạt động bình thường |
| Token bị từ chối | Mã token của máy đó đã đổi. Sửa thông tin máy và nhập mã mới |
| Cần cập nhật pi-web | Cập nhật máy đó, xem bên dưới |
| pi không có mô hình nào dùng được | Đăng nhập vào một nhà cung cấp mô hình trong pi trên máy đó |

## Cập nhật pi-web trên các máy

**Cài đặt → Máy** hiển thị phiên bản của từng máy. **Kiểm tra cập nhật** tìm phiên bản mới, **Cập nhật** cập nhật một máy, còn **Cập nhật tất cả** cập nhật mọi máy cần cập nhật. Trong lúc đó bạn có thể đóng trang.

- pi-web khởi động lại trên từng máy, việc này **làm dừng các lượt chạy mà nó đã khởi động trên máy đó**. Bạn sẽ thấy số lượt trước khi xác nhận.
- Nếu trong lúc đó có một phiên khác bắt đầu chạy, pi-web sẽ không khởi động lại để phiên đó không bị dừng. Hãy cập nhật lại sau.
- **Cập nhật tất cả** cập nhật máy bạn đang dùng sau cùng. Nếu một máy cập nhật thất bại, quá trình sẽ dừng ở đó và cho biết lý do.
- Các máy đang ngoại tuyến, từ chối mã token hoặc đang chạy bản phát triển sẽ bị bỏ qua.
- Nếu bạn đã tự khởi động pi-web trên một máy, hãy khởi động lại nó trên máy đó sau khi cập nhật.

## Tắt các trang của một máy

Máy mà bạn chỉ dùng thông qua một pi-web khác thì không cần có trang riêng. Ở chế độ **headless**, máy vẫn hoạt động cho pi-web chính của bạn, nhưng địa chỉ riêng của nó không hiện trang nào và cũng không có trang đăng nhập.

1. Trước tiên, thêm máy vào pi-web chính và kiểm tra rằng máy ở trạng thái **Sẵn sàng**.
2. Trên máy đó, thêm dòng này vào `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gõ `/pi-web restart` trong pi trên máy đó. Việc này làm dừng các lượt chạy mà pi-web đã khởi động trên máy.

Để hoàn tác, xóa dòng đó và khởi động lại lần nữa. Khi pi-web chính đang tắt, bạn không thể truy cập máy headless từ trình duyệt. pi trong terminal của máy đó vẫn hoạt động.

## Gỡ máy

**Gỡ** trong **Cài đặt → Máy** sẽ đưa máy ra khỏi danh sách. Các phiên của máy vẫn còn nguyên trên máy đó.

Máy kia không biết là nó đã bị gỡ. Nếu bạn làm mất máy tính mà bạn đã thêm nó vào, hãy đổi mã token trên những máy mà máy tính đó truy cập được, rồi khởi động lại pi-web trên các máy ấy. Các mã token bạn nhập được lưu trong `~/.pi/agent/pi-web/machines.json`, tệp mà chỉ người dùng của bạn đọc được.
