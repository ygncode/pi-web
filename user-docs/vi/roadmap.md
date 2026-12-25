# Lộ trình

pi-web được xây dựng cho hai nhóm người dùng:

- **Dành cho nhà phát triển** — những người thường xuyên làm việc trong terminal nhưng muốn tiếp tục phiên làm việc trên thiết bị di động, chuyển giao cho máy chủ từ xa hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- **Dành cho người không chuyên** — những người chỉ cần một ứng dụng AI đẹp mắt và dễ dùng. Mở ứng dụng, nhập nội dung, bắt đầu trò chuyện. Không terminal, không SSH, không rắc rối. Dễ dùng như những công cụ AI thân thiện nhất, nhưng vẫn được tự do chọn mô hình và sử dụng mã nguồn mở.

Dưới đây là những tính năng sắp có.

---

## Hiện tại (đã phát hành)

Mọi thứ trong [bảng tính năng](README.md#what-you-can-do-with-pi-web) đều đã hoạt động.

Các tính năng từng nằm trong lộ trình này và nay đã được phát hành:

| Tính năng | Chức năng |
|---|---|
| **Điều hướng / hàng đợi** ([#46](https://github.com/ygncode/pi-web/issues/46)) | Gửi hướng dẫn tiếp theo khi pi vẫn đang chạy hoặc xếp hàng tin nhắn cho lượt tiếp theo. |
| **Lập lịch** ([#44](https://github.com/ygncode/pi-web/issues/44)) | Lên lịch chạy prompt tự động — họp cập nhật hằng ngày, bản tóm tắt buổi sáng, tác vụ định kỳ — từ trang `/schedules`. |
| **Mặc định hiển thị có thể cấu hình** ([#48](https://github.com/ygncode/pi-web/issues/48)) | Đặt tùy chọn hiển thị suy nghĩ, công cụ và kết quả công cụ cho tất cả phiên làm việc. |
| **Git diff** (một phần của [#47](https://github.com/ygncode/pi-web/issues/47)) | Xem các thay đổi chưa commit trong cây làm việc qua hộp thoại diff của phiên, kèm nhận xét đánh giá. |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | Thu gọn cuộc trò chuyện dài từ cửa sổ bật lên ngữ cảnh hoặc bằng cách nhập `/compact`, không cần terminal. |

---

## Sắp ra mắt

| # | Tính năng | Chức năng |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Bot Telegram & Discord** | Trò chuyện với pi qua Telegram hoặc Discord — rất phù hợp để sử dụng trợ lý cá nhân khi đang di chuyển. |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **Thông tin chuyên sâu về mức sử dụng** | Theo dõi token giữa các phiên, ước tính chi phí và phân tích — mở rộng hơn phần thống kê theo từng phiên trong menu phiên. |

---

## Đã lên kế hoạch

| # | Tính năng | Chức năng |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **Trình khám phá tệp** | Duyệt cây tệp của dự án ngay trong pi-web. Tính năng tùy chọn nên sẽ không làm phiền bạn. |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **Phím tắt tùy chỉnh** | Gán lại mọi phím tắt để phù hợp với thói quen sử dụng của bạn. |

---

## Tầm nhìn

Mục tiêu dài hạn: pi-web sẽ là **giao diện dành cho pi** — cho tất cả mọi người.

- **Người không chuyên** mở ứng dụng như bất kỳ ứng dụng nào khác. Chọn mô hình. Nhập nội dung. Xong. Không bao giờ cần dòng lệnh.
- **Nhà phát triển** có được khả năng tích hợp sâu — chuyển giao từ xa, bảng điều khiển đa phiên, duyệt tệp có nhận biết Git, bot nhắn tin.
- **Mọi người** đều được tự do chọn mô hình, minh bạch với mã nguồn mở và trải nghiệm giao diện được chăm chút trong từng tương tác.

---

> 💡 Có ý tưởng? [Mở một issue](https://github.com/ygncode/pi-web/issues/new) hoặc tham gia thảo luận.
