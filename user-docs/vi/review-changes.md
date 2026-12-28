# Xem lại code của agent trước khi commit

pi-web cho bạn thấy những gì đã thay đổi trong dự án kể từ commit gần nhất. Bạn có thể bình luận từng dòng, giống như trong pull request, rồi gửi các bình luận đó cho pi.

[![Viết bình luận trên một dòng đã thay đổi, gửi đánh giá cho pi và pi sửa code](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Xem lại các thay đổi

1. Mở menu phiên (**⋯**) và chọn **Diff**.
2. Trỏ vào một dòng và bấm dấu **+** bên cạnh. Viết bình luận rồi lưu lại.
3. Khi xong, chọn **Gửi đánh giá**. Lúc này tất cả bình luận đã nằm trong ô nhập tin nhắn, được sắp xếp theo tệp và dòng.
4. Thêm một câu nếu muốn, rồi gửi đi.

![Hai tệp đã thay đổi hiển thị cạnh nhau, có một bình luận ở dòng 13](../assets/media/diff-dark.webp)

- **Chia đôi** hiển thị bản cũ và bản mới cạnh nhau. **Hợp nhất** hiển thị cả hai trong một cột.
- Bình luận được lưu cùng phiên cho đến khi bạn xóa, nên bạn có thể đóng trang rồi quay lại làm tiếp sau.
- Màn hình này hiển thị mọi thay đổi chưa commit trong thư mục, kể cả tệp mới và những thay đổi do chính bạn thực hiện. Nội dung quá lớn sẽ bị cắt bớt: màn hình dừng ở khoảng 2 MB, còn tệp mới trên 256 KB chỉ được liệt kê tên.

Dự án phải là một kho git.

## Commit, push và mở pull request

Thanh bên dưới ô nhập tin nhắn hiển thị nhánh và một nút cho bước tiếp theo:

| Tình huống | Nút |
|---|---|
| Đang ở nhánh chính, có thay đổi | **Commit & push** |
| Đang ở nhánh khác, chưa có pull request | **Tạo PR** |
| Đã có pull request đang mở và có thay đổi mới | **Commit & push**, kèm **Xem PR** và **Hợp nhất PR** trong menu bên cạnh |
| Đã có pull request đang mở, không có gì mới | **Xem PR**, kèm **Hợp nhất PR** trong menu bên cạnh |

**Commit & push**, **Tạo PR** và **Hợp nhất PR** sẽ điền một prompt vào ô nhập tin nhắn. Chưa có gì xảy ra cho đến khi bạn gửi, nên bạn có thể đọc và sửa trước. Sau đó pi sẽ thực hiện công việc bằng `git` và `gh` có sẵn trên máy tính đó.

Bấm biểu tượng bút chì cạnh tên nhánh để đổi tên nhánh. Không thể đổi tên nhánh chính ở đây.

pi-web tìm pull request bằng [GitHub CLI](https://cli.github.com). Hãy cài `gh` và đăng nhập bằng `gh auth login`.

## Bình luận về nội dung không phải code

Để bình luận về một kế hoạch hoặc một đoạn văn bản, hãy bôi chọn nó trong khung chat hoặc trong thẻ **Tạo phẩm** rồi chọn **Chú thích**. [Tìm hiểu thêm về chú thích](follow-work.md#write-things-down)
