# Chọn mô hình và thêm máy chủ MCP

pi-web dùng các mô hình và thông tin đăng nhập bạn đã có trong pi. Nó không có tài khoản hay khóa riêng.

## Đăng nhập vào nhà cung cấp

Đăng nhập bằng pi trong terminal:

```bash
pi
```

Gõ `/login` ở đó rồi chọn một nhà cung cấp. Sau đó các mô hình sẽ xuất hiện trong pi-web. Nếu không thấy, hãy tải lại danh sách bằng nút ở đầu menu mô hình. Tài liệu của pi có [danh sách nhà cung cấp](https://pi.dev/docs/latest/providers) và hướng dẫn cách dùng [mô hình trên máy tính của chính bạn](https://pi.dev/docs/latest/models).

## Chọn mô hình cho phiên mới

**Cài đặt → Mô hình mặc định** quy định mô hình và mức độ suy nghĩ mà các phiên mới dùng khi bắt đầu. Mục này thay đổi cài đặt của chính pi, nên cũng có hiệu lực trong terminal.

Để đổi mô hình trong một phiên, hãy nhấp vào tên mô hình bên dưới ô nhập tin nhắn. [Xem thêm về việc này](chat.md#switch-the-model-or-the-thinking-level)

Bạn có thể chọn mô hình riêng cho việc [đặt tên phiên](sessions.md#names) và [giải thích diff](review-changes.md#ask-for-an-explanation).

## Thêm máy chủ MCP

Máy chủ [MCP](https://modelcontextprotocol.io) cung cấp thêm công cụ cho pi, ví dụ để làm việc với lịch, cơ sở dữ liệu hoặc hệ thống theo dõi issue.

Tính năng này cần pi 0.99 trở lên.

1. Mở **Cài đặt → Máy chủ MCP** rồi chọn **Thêm máy chủ**.
2. Đặt tên cho máy chủ, chỉ gồm chữ cái, chữ số, `_` và `-`.
3. Chọn loại:
   - **Local command** khởi động một chương trình trên máy tính này. Nhập chương trình vào **Lệnh**, và mỗi đối số trên một dòng riêng.
   - **Remote URL** kết nối tới một máy chủ trên mạng. Địa chỉ thường kết thúc bằng `/mcp`.
4. Viết một câu về những gì máy chủ cung cấp. Câu này giúp pi tìm ra các công cụ.
5. Lưu lại.

Các phiên mới có ngay những công cụ này. Trong một phiên đang mở sẵn, hãy gửi `/reload`: pi sẽ khởi động lại cho phiên này, với cùng mô hình và mức độ suy nghĩ.

Nếu phiên chạy trên [một máy khác](machines.md) có pi-web beta.48 trở xuống, `/reload` sẽ được gửi tới mô hình như một tin nhắn thông thường. Hãy cập nhật pi-web trên máy đó trước.

Với các khóa, hãy dùng `${NAME}` để đọc một biến môi trường, nhờ đó khóa không nằm trong tệp. Khóa bạn nhập trực tiếp sẽ được lưu lại, và sau đó hiển thị dưới dạng `********`.

Các máy chủ này dùng được trong mọi dự án. Chúng được lưu trong `~/.pi/agent/mcp.json`, là tệp của chính pi; bạn cũng có thể tự chỉnh sửa tệp này. Với máy chủ yêu cầu đăng nhập, bạn đăng nhập bằng pi, trong terminal: xem [trang về MCP của pi](https://pi.dev/docs/latest/mcp).

Các máy chủ trong `.pi/mcp.json` của một dự án không được hiển thị ở đây.
