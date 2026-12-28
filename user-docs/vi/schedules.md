# Chạy pi theo lịch

Lịch trình gửi một prompt cho pi vào những giờ đã định, ví dụ bảy giờ mỗi ngày trong tuần. Mỗi lần chạy là một phiên mới, bạn có thể mở, đọc và tiếp tục như mọi phiên khác.

![Ba lịch trình kèm giờ chạy và lần chạy tiếp theo, cùng các nút chạy, tạm dừng và sửa cho từng lịch](../assets/media/schedules-dark.webp)

## Tạo lịch trình

1. Mở **Lịch trình** ở đầu trang rồi chọn **Lịch trình mới**.
2. Đặt tên cho nó và viết hướng dẫn cho pi.
3. Chọn thư mục dự án. Nếu không chọn, pi sẽ làm việc trong thư mục home của bạn.
4. Chọn tần suất chạy và múi giờ.

Bạn cũng có thể chọn model và mức độ suy nghĩ cho các lần chạy.

| Tần suất | Khi nào chạy |
|---|---|
| Hourly, Daily, Weekdays, Weekly | Vào phút hoặc giờ bạn chọn |
| Custom | Theo biểu thức cron năm trường, ví dụ `0 9 1 * *` là 9:00 ngày đầu tiên mỗi tháng |
| Manual only | Khi bạn bấm **Chạy ngay** |

## Viết hướng dẫn đầy đủ, tự hiểu được

Lần chạy nào cũng bắt đầu mà không nhớ gì về lần trước. Hãy nói hết những gì pi cần:

- Được: *Đọc calendar.md và tasks.md. Cho tôi biết hôm nay có gì quan trọng, trong năm dòng.*
- Không được: *Làm giống hôm qua.*

Nếu muốn giữ lại điều gì từ lần này sang lần khác, hãy bảo pi ghi vào một tệp và đọc tệp đó khi bắt đầu.

## Xem chuyện gì đã xảy ra

**Lần chạy** trên một lịch trình liệt kê các lần chạy của nó, kèm liên kết đến từng phiên. Nếu một lần chạy không khởi động được, lý do cũng được ghi ở đó. Nếu đã bật [thông báo](phone.md#get-a-message-when-pi-is-done), bạn sẽ nhận được thông báo khi một lần chạy theo lịch kết thúc.

## Nên biết

- **pi-web phải đang chạy vào giờ đó.** Nếu máy tính tắt hoặc pi-web đã dừng, lần chạy sẽ bị bỏ qua. Nếu máy tính chỉ đang ngủ, lần chạy sẽ bắt đầu trễ, khi máy thức dậy.
- Lần chạy theo lịch làm được mọi thứ pi làm được trong thư mục đó, mà không có ai theo dõi. Hãy giao những việc chạy lặp lại vẫn an toàn.
- Lần chạy theo lịch có thể giao việc cho các phiên khác. [Một phiên quản lý các phiên khác](manage-sessions.md)
- Khi có nhiều máy, lịch trình thuộc về máy mà bạn tạo nó và chạy trên máy đó. Trang Lịch trình hiển thị lịch trình của tất cả các máy.

## Nhờ pi làm giúp

Trong bất kỳ phiên nào, bạn có thể nói:

> Thêm một lịch trình lúc 2 giờ sáng theo giờ Singapore để kiểm tra bản sao lưu.

pi sẽ tạo nó bằng [pi-web-ctl](pi-web-ctl.md).
