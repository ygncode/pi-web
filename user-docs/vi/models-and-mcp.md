# Chọn mô hình và thêm máy chủ MCP

pi-web dùng các mô hình và thông tin đăng nhập bạn có sẵn trong pi. Ứng dụng không có tài khoản hay khóa riêng.

## Đăng nhập vào nhà cung cấp

Đăng nhập bằng pi trong terminal:

```bash
pi
```

Gõ `/login` ở đó rồi chọn nhà cung cấp. Các mô hình sẽ xuất hiện trong pi-web. Nếu chưa thấy, hãy tải lại danh sách bằng nút ở đầu menu mô hình. pi có [danh sách các nhà cung cấp](https://pi.dev/docs/latest/providers) và hướng dẫn cách dùng [mô hình trên chính máy tính của bạn](https://pi.dev/docs/latest/models).

## Chọn mô hình cho phiên mới

**Cài đặt → Mô hình mặc định** thiết lập mô hình và mức độ suy nghĩ ban đầu cho các phiên mới. Tùy chọn này thay đổi cài đặt của chính pi nên cũng áp dụng trong terminal.

Để đổi mô hình trong một phiên, hãy nhấp vào tên mô hình bên dưới ô nhập tin nhắn. [Xem thêm về phần này](chat.md#switch-the-model-or-the-thinking-level)

## Thêm máy chủ MCP

Các máy chủ [MCP](https://modelcontextprotocol.io) cung cấp thêm công cụ cho pi, ví dụ như lịch, cơ sở dữ liệu hoặc hệ thống theo dõi lỗi.

Tính năng này yêu cầu pi 0.99 trở lên.

1. Mở **Cài đặt → Máy chủ MCP** và chọn **Thêm máy chủ**.
2. Đặt tên gồm chữ cái, chữ số, `_` và `-`.
3. Chọn loại:
   - **Local command** chạy một chương trình trên máy tính này. Nhập chương trình vào mục **Lệnh**, và đặt mỗi tham số trên một dòng riêng.
   - **Remote URL** kết nối đến một máy chủ qua mạng. Địa chỉ thường kết thúc bằng `/mcp`.
4. Viết một câu mô tả máy chủ cung cấp gì. Điều này giúp pi tìm đúng công cụ.
5. Lưu lại.

Các phiên mới sẽ có ngay các công cụ này. Với phiên đang mở sẵn, hãy gửi `/reload`: pi sẽ khởi động lại cho phiên đó, giữ nguyên mô hình và mức độ suy nghĩ.

Nếu phiên đang chạy trên [một máy khác](machines.md) dùng pi-web beta.48 trở xuống, `/reload` sẽ được gửi tới mô hình như một tin nhắn bình thường. Hãy cập nhật pi-web trên máy đó trước.

Đối với khóa, hãy dùng `${NAME}` để đọc từ biến môi trường, tránh lưu khóa trực tiếp trong tệp. Các khóa bạn nhập vào sẽ được lưu lại và hiển thị dưới dạng `********` sau đó.

Các máy chủ này dùng được trong mọi dự án. Chúng được lưu trong `~/.pi/agent/mcp.json`, là tệp cấu hình riêng của pi; bạn cũng có thể tự chỉnh sửa tệp này. Với máy chủ yêu cầu đăng nhập, hãy đăng nhập bằng pi trong terminal: xem [trang tài liệu về MCP của pi](https://pi.dev/docs/latest/mcp).

Các máy chủ trong tệp `.pi/mcp.json` của dự án không hiển thị ở đây.
