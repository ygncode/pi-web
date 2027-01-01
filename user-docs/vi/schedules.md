# Chạy pi theo lịch trình

Lịch trình sẽ gửi một prompt cho pi vào những giờ định sẵn, ví dụ 7 giờ từ thứ Hai đến thứ Sáu. Mỗi lần chạy là một phiên mới mà bạn có thể mở, đọc và tiếp tục như mọi phiên khác.

![Ba lịch trình kèm giờ và lần chạy tiếp theo, cùng các nút để chạy, tạm dừng và sửa từng lịch](../assets/media/schedules-dark.webp)

## Tạo lịch trình

1. Chọn **Lịch trình** trong menu phiên (**⋯**), rồi chọn **Lịch trình mới**.
2. Đặt tên cho nó và viết hướng dẫn cho pi.
3. Chọn thư mục dự án. Nếu không chọn, pi sẽ làm việc trong thư mục home của bạn.
4. Chọn tần suất chạy và múi giờ.

Bạn cũng có thể chọn mô hình và mức độ suy nghĩ cho các lần chạy.

| Tần suất | Khi nào chạy |
|---|---|
| Hằng giờ, Hằng ngày, Ngày trong tuần, Hằng tuần | Vào phút hoặc giờ bạn chọn |
| Tùy chỉnh (cron) | Theo biểu thức cron gồm năm trường, ví dụ `0 9 1 * *` là 9:00 ngày đầu tiên mỗi tháng |
| Chỉ thủ công | Khi bạn bấm **Chạy ngay** |

## Viết hướng dẫn tự đầy đủ

Lần chạy nào cũng bắt đầu mà không nhớ gì về lần trước. Hãy nói hết những gì pi cần biết:

- Dùng được: *Đọc calendar.md và tasks.md. Cho tôi biết hôm nay có gì quan trọng, trong năm dòng.*
- Không dùng được: *Làm giống như hôm qua.*

Để giữ lại thông tin từ lần chạy này sang lần chạy khác, hãy bảo pi ghi nó vào một tệp và đọc tệp đó khi bắt đầu.

## Xem chuyện gì đã xảy ra

**Lần chạy** trên một lịch trình liệt kê các lần chạy của nó, kèm liên kết đến từng phiên. Nếu một lần chạy không khởi động được, lý do cũng nằm ở đó. Khi đã bật [thông báo](phone.md#get-a-message-when-pi-is-done), bạn sẽ nhận được thông báo khi một lần chạy theo lịch hoàn tất, kể cả lúc bạn đang dùng pi-web.

## Nên biết

- **pi-web phải đang chạy vào thời điểm đó.** Nếu máy tính đã tắt hoặc pi-web đã dừng, lần chạy sẽ bị bỏ qua. Nếu máy tính chỉ đang ngủ, lần chạy sẽ bắt đầu muộn, khi máy thức dậy.
- Một lần chạy theo lịch có thể làm mọi thứ pi làm được trong thư mục đó, và không có ai theo dõi. Hãy giao cho nó những việc lặp lại được một cách an toàn.
- Một lần chạy theo lịch có thể giao việc cho các phiên khác. [Một phiên quản lý các phiên khác](manage-sessions.md)
- Khi có nhiều máy, lịch trình thuộc về máy mà bạn tạo nó trên đó và chạy tại máy đó. Trang Lịch trình hiển thị lịch trình của tất cả các máy.

## Nhờ pi làm giúp

Trong bất kỳ phiên nào, bạn có thể nói:

> Thêm một lịch trình lúc 2 giờ sáng theo giờ Singapore để kiểm tra bản sao lưu.

pi sẽ tạo nó bằng [pi-web-ctl](pi-web-ctl.md).
