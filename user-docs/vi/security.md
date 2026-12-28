# Dùng pi-web có an toàn không?

pi-web chạy trên máy tính của bạn và mặc định chỉ mở được ngay trên máy đó. Rủi ro nằm ở những gì nó có thể điều khiển: **bất kỳ ai mở được pi-web của bạn đều có thể yêu cầu pi chạy lệnh và đọc tệp bằng quyền của bạn.** Hãy bảo vệ địa chỉ và mã token của nó cẩn thận như khóa SSH.

## Ai có thể mở được

- pi-web lắng nghe trên `127.0.0.1`, nên chỉ các chương trình trên cùng máy tính đó mới truy cập được.
- Khi có Tailscale và mã token, các thiết bị trong mạng Tailscale của bạn cũng có thể mở nó qua HTTPS. Nếu không có mã token, pi-web sẽ không công bố địa chỉ lên mạng đó.
- Trên mọi địa chỉ khác, nó sẽ từ chối khởi chạy nếu không có mã token, trừ khi bạn ép chạy bằng `--insecure`.

Mã token là lớp khóa duy nhất. Không có tài khoản người dùng riêng biệt: ai có mã token đều thấy mọi phiên và làm được mọi thứ. Những người dùng chung một pi-web cũng coi như dùng chung máy tính đó.

## Cách giữ an toàn

- Không đưa pi-web ra internet công cộng: không mở cổng (port forwarding), không dùng Tailscale Funnel, không dùng proxy công khai. Nó không được thiết kế cho việc đó.
- Không chia sẻ mã hoặc đường dẫn mà `/remote` hiển thị. Chúng có chứa mã token.
- Bị mất thiết bị? Hãy đổi mã token bằng `/pi-web set-token`, khởi động lại pi-web và gỡ thiết bị đó khỏi Tailscale.
- Chỉ thêm máy trong mục [Nhiều máy](machines.md) nếu máy đó thuộc quyền sở hữu của bạn.
- Một phiên có thể khởi chạy và điều hướng các phiên khác, và tin nhắn của nó trông giống hệt tin nhắn của bạn. Hãy nói rõ việc gì cần sự đồng ý của bạn. [Một phiên quản lý các phiên khác](manage-sessions.md#a-report-is-not-your-approval)
- Để giới hạn những gì pi có thể truy cập, hãy chạy nó bằng một tài khoản người dùng riêng, hoặc trong container hay máy ảo. pi có [một trang hướng dẫn về việc này](https://pi.dev/docs/latest/security).

## Dữ liệu nào rời khỏi máy tính của bạn

pi-web không có tài khoản, không thu thập dữ liệu sử dụng và không có máy chủ riêng. Chỉ có các kết nối sau:

| Đích đến | Mục đích |
|---|---|
| Nhà cung cấp mô hình của bạn | pi gửi tin nhắn của bạn và những gì nó đọc để xử lý tin nhắn đó. Nếu bạn chọn một mô hình để đặt tiêu đề phiên, mô hình đó sẽ nhận phần văn bản dùng để đặt tên phiên |
| npm, và GitHub để lấy ghi chú phát hành | pi-web kiểm tra phiên bản mới nhất mỗi sáu giờ |
| GitHub | `gh` tìm pull request của nhánh bạn đang đứng |
| Dịch vụ thông báo đẩy của trình duyệt | Chỉ khi bật thông báo: một thông báo ngắn "Đã có phản hồi", được mã hóa, gửi tới thiết bị của bạn |
| Các máy khác của bạn | Chỉ những máy bạn đã thêm |

Với mô hình chạy ngay trên máy tính của bạn, tin nhắn của bạn sẽ không rời khỏi máy.

## pi-web làm gì để bảo vệ bạn

- Kiểm tra mã token theo thời gian hằng số và lưu trong cookie mà các đoạn mã (script) trên trang không thể đọc được.
- Từ chối các thay đổi gửi từ trang web khác, kể cả khi không dùng mã token.
- Tệp HTML từ một phiên được xem trước trong sandbox. Chúng không thể đọc pi-web hay mã token của bạn, và không thể tải bất cứ thứ gì từ mạng. Trên Firefox, Safari và các phiên bản cũ của Chrome, Edge, một đoạn mã trong tệp đó vẫn có thể gửi nội dung của chính tệp đó ra ngoài. Chỉ xem trước những tệp bạn tin tưởng.
- Một máy khác có thể gửi dữ liệu cho nó, nhưng không thể gửi trang web hay đoạn mã.

## Báo cáo sự cố

Vui lòng không đăng công khai các vấn đề bảo mật. Hãy dùng [mẫu báo cáo riêng tư trên GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Mã nguồn được mở theo giấy phép MIT, nên bạn có thể [tự mình kiểm tra](https://github.com/ygncode/pi-web) tất cả những điều này.
