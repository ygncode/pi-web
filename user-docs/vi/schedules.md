# Chạy pi theo lịch trình

Lịch trình gửi một prompt cho pi vào những thời điểm đã định, ví dụ bảy giờ sáng từ thứ Hai đến thứ Sáu. Mỗi lần chạy là một phiên mới mà bạn có thể mở, đọc và tiếp tục như mọi phiên khác.

![Ba lịch trình với thời gian chạy và lần chạy tiếp theo, cùng các nút để chạy, tạm dừng và chỉnh sửa từng lịch trình](../assets/media/schedules-dark.webp)

## Tạo lịch trình

1. Chọn **Lịch trình** trong menu phiên (**⋯**), rồi chọn **Lịch trình mới**. Một số hình cũ trong các bài hướng dẫn này vẫn hiển thị mục đó ở đầu trang.
2. Đặt tên cho lịch trình và viết hướng dẫn cho pi.
3. Chọn thư mục dự án. Nếu không chọn, pi sẽ làm việc trong thư mục home của bạn.
4. Chọn tần suất chạy và múi giờ.

Bạn cũng có thể chọn mô hình và mức độ suy nghĩ cho các lần chạy.

| Tần suất | Thời điểm chạy |
|---|---|
| Hằng giờ, Hằng ngày, Ngày trong tuần, Hằng tuần | Vào phút hoặc giờ bạn chọn |
| Tùy chỉnh (cron) | Theo biểu thức cron gồm năm trường, chẳng hạn `0 9 1 * *` là 9:00 ngày mùng một hằng tháng |
| Chỉ thủ công | Khi bạn nhấp vào **Chạy ngay** |

## Viết hướng dẫn đầy đủ, không dựa vào lần chạy trước

Mỗi lần chạy đều bắt đầu mà không nhớ gì về lần trước. Hãy nêu mọi thứ pi cần biết:

- Hiệu quả: *Đọc calendar.md và tasks.md. Cho tôi biết hôm nay có gì quan trọng, trong năm dòng.*
- Không hiệu quả: *Làm giống hôm qua.*

Để giữ lại thông tin từ lần chạy này sang lần chạy khác, hãy yêu cầu pi ghi thông tin đó vào một tệp và đọc tệp đó khi bắt đầu.

## Xem kết quả

Mục **Lần chạy** của một lịch trình liệt kê các lần chạy của lịch trình đó, kèm liên kết đến từng phiên. Nếu một lần chạy không thể bắt đầu, lý do cũng được ghi ở đó. Khi đã bật [thông báo](phone.md#get-a-message-when-pi-is-done), bạn sẽ nhận được thông báo mỗi khi một lần chạy theo lịch trình kết thúc, kể cả khi bạn đang dùng pi-web.

## Những điều cần biết

- **pi-web phải đang chạy vào thời điểm đó.** Nếu máy tính đã tắt hoặc pi-web đã dừng, lần chạy đó sẽ bị bỏ qua. Nếu máy tính chỉ đang ngủ, lần chạy sẽ bắt đầu muộn, khi máy thức dậy.
- Một lần chạy theo lịch trình có thể làm mọi việc mà pi làm được trong thư mục đó, và không có ai theo dõi. Hãy giao cho nó những việc có thể lặp lại an toàn.
- Một lần chạy theo lịch trình có thể giao việc cho các phiên khác. [Một phiên quản lý các phiên khác](manage-sessions.md)
- Nếu bạn có nhiều máy, lịch trình thuộc về máy mà bạn tạo nó và sẽ chạy trên máy đó. Trang Lịch trình hiển thị lịch trình của tất cả các máy.

## Nhờ pi làm giúp

Trong bất kỳ phiên nào, bạn có thể nói:

> Thêm một lịch trình lúc 2 giờ sáng theo giờ Singapore để kiểm tra bản sao lưu.

pi sẽ tạo lịch trình đó bằng [pi-web-ctl](pi-web-ctl.md).
