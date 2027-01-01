# Xem lại code của agent trước khi commit

pi-web cho thấy những gì đã thay đổi trong dự án kể từ commit gần nhất. Bạn có thể nhận xét từng dòng, như trong một pull request, rồi gửi các nhận xét cho pi.

## Xem lại các thay đổi

1. Mở menu của phiên (**⋯**) và chọn **Diff**.
2. Đọc một tập tin. Nút **Tập tin tiếp theo** đánh dấu tập tin đó là đã xem và chuyển sang tập tin kế tiếp. Ở tập tin cuối cùng, nút này có tên là **Xong**.
3. Trỏ chuột vào một dòng và nhấp vào dấu **+** bên cạnh. Trên màn hình cảm ứng, hãy chạm vào số dòng trước. Viết nhận xét rồi lưu lại.
4. Khi đã xem xong, chọn **Send comments**. Nút này cho biết có bao nhiêu nhận xét. Lúc này, tất cả nhận xét đã nằm trong ô nhập tin nhắn, sắp xếp theo tập tin và dòng.
5. Thêm một câu nếu bạn muốn, rồi gửi đi.

- Các mũi tên chuyển từ thay đổi này sang thay đổi khác. Trên bàn phím, nhấn `N` và `P` để chuyển giữa các thay đổi, `J` và `K` để chuyển giữa các tập tin, và `S` để đánh dấu đã xem. `J` và `K` không đánh dấu tập tin là đã xem.
- Các dòng không thay đổi được thu gọn, ví dụ **17 unchanged lines**. Nhấp vào đó để xem. Bạn cũng có thể nhận xét về những dòng này và yêu cầu giải thích chúng. Chúng lại được thu gọn khi bạn mở lại tập tin.
- Chữ cái bên cạnh tập tin cho biết điều gì đã xảy ra với nó: **M** là đã sửa, **A** là mới, **D** là đã xóa, **R** là đã đổi tên. Nhấp vào chữ cái đó để đánh dấu tập tin là đã xem. Trên điện thoại hoặc máy tính bảng, danh sách còn cho biết bao nhiêu dòng đã được thêm và xóa.
- Danh sách xếp các tập tin mã nguồn lên đầu. Các tập tin kiểm thử, tài liệu, tập tin được tạo tự động và tập tin đã xóa được thu gọn trong mục **Có thể ít quan trọng hơn**. Việc phân loại này dựa vào tên và thư mục của chúng, không hỏi mô hình nào.
- Nếu một tập tin thay đổi sau khi bạn đánh dấu đã xem, nó lại được tính là chưa xem. Các dấu này được lưu trong trình duyệt bạn đang dùng.
- **Tất cả tập tin trên một trang** nằm trong menu **⋯**.
- Nút có hình hai cột chuyển đổi giữa kiểu xem bản cũ và bản mới cạnh nhau và kiểu xem một cột. Trên điện thoại luôn chỉ có một cột. Các dòng dài được tự động xuống dòng.
- Nhận xét đã lưu được giữ lại cùng với phiên cho đến khi bạn xóa chúng, nên bạn có thể đóng trang và tiếp tục sau. Nhận xét về những dòng không thuộc thay đổi nào cũng được liệt kê phía trên nút gửi, trong mục **Comments outside the changes**. Khi mọi thứ đã được commit, cửa sổ này liệt kê tất cả nhận xét đã lưu. Nhận xét chưa lưu sẽ mất khi bạn đóng diff.
- Chế độ xem này hiển thị mọi thay đổi chưa commit trong kho Git, gồm cả tập tin mới và những thay đổi do chính bạn thực hiện, kể cả khi phiên chạy trong một thư mục con của kho. Từ khoảng 2 MB trở lên, nó bỏ qua các tập tin mới còn lại và thông báo điều đó. Với tập tin mới trên 256 KB, chỉ có tên được hiển thị.
- Không thể hiển thị các dòng đã thu gọn đối với những tập tin thường chứa thông tin bí mật, như `.env`, đối với các tập tin đăng nhập của pi và pi-web, hoặc khi diff với đầy đủ các dòng vượt quá 2 MiB. Nếu một tập tin bị chỉnh sửa sau khi bạn mở diff, hãy đóng diff rồi mở lại để xem các dòng đó.

Dự án phải là một kho Git, và máy tính cần có git 2.26 trở lên. Bộ lọc git chỉ được thiết lập trong dự án sẽ không được dùng, nên các tập tin liên quan có thể hiện là đã thay đổi. Nếu bạn cần bộ lọc đó, hãy thiết lập nó bằng `git config --global`. Để đọc một tập tin không thay đổi, hãy dùng [thẻ Tệp](follow-work.md#look-through-the-files-of-a-project).

## Yêu cầu giải thích

Nếu một thay đổi khó hiểu, hãy để mô hình giải thích:

- **Giải thích tập tin**, trong menu **⋯**, giải thích các thay đổi trong tập tin bạn đang xem. Khi xem tất cả tập tin trên một trang, nút này nằm bên cạnh tên của mỗi tập tin.
- **Giải thích các dòng đã đánh dấu** xuất hiện khi bạn nhấp vào một số dòng, hoặc kéo qua nhiều số dòng. Nút này chỉ giải thích những dòng đó.

Không có gì được gửi đi cho đến khi bạn nhấn một trong hai nút này. Khi đó, mô hình nhận được phần thay đổi hoặc các dòng đã đánh dấu, cùng với tên tập tin. Mô hình không nhận được cuộc trò chuyện của bạn hay các tập tin khác.

> **Mật khẩu hoặc khóa nằm trong một tập tin thông thường cũng bị gửi đi.** pi-web từ chối những tập tin thường chứa thông tin bí mật, như `.env`, `.npmrc` hoặc `id_rsa`. Nó chỉ dựa vào tên và không kiểm tra nội dung bên trong tập tin.

- Mỗi lần nhấn là một yêu cầu gửi đến mô hình và tiêu tốn token, giống như một tin nhắn.
- Lời giải thích được giữ lại cho đến khi bạn đóng thẻ. Nếu bạn đã đóng lời giải thích, **Hiện giải thích** trong menu **⋯** sẽ mở lại nó mà không cần gửi yêu cầu mới. Khi tập tin thay đổi, một ghi chú sẽ cho biết lời giải thích đã cũ hơn.
- Một yêu cầu chứa được khoảng 24 KB. Nếu quá nhiều, hãy đánh dấu ít dòng hơn.
- pi-web dùng mô hình của phiên. Bạn có thể chọn mô hình khác trong **Cài đặt → Đánh giá diff**, riêng cho từng máy.

## Commit, push và mở pull request

Thanh bên dưới ô nhập tin nhắn hiển thị nhánh hiện tại và một nút cho bước tiếp theo:

| Tình huống | Nút |
|---|---|
| Ở nhánh chính, có thay đổi | **Commit & push** |
| Ở nhánh khác, chưa có pull request | **Tạo PR** |
| Có pull request đang mở và có thay đổi mới | **Commit & push**, cùng với **Xem PR** và **Hợp nhất PR** trong menu bên cạnh |
| Có pull request đang mở, không có gì mới | **Xem PR**, cùng với **Hợp nhất PR** trong menu bên cạnh |

**Commit & push**, **Tạo PR** và **Hợp nhất PR** viết sẵn một prompt vào ô nhập tin nhắn. Không có gì xảy ra cho đến khi bạn gửi nó, nên bạn có thể đọc và chỉnh sửa trước. Sau đó pi thực hiện công việc bằng `git` và `gh` có sẵn trên máy tính đó.

Nhấp vào biểu tượng bút chì bên cạnh tên nhánh để đổi tên nhánh. Không thể đổi tên nhánh chính tại đây.

pi-web tìm pull request bằng [GitHub CLI](https://cli.github.com). Hãy cài đặt `gh` và đăng nhập bằng `gh auth login`.

## Nhận xét về nội dung không phải code

Để nhận xét về một kế hoạch hoặc một văn bản, hãy chọn phần đó trong cuộc trò chuyện hoặc trong thẻ **Tạo phẩm** rồi chọn **Chú thích**. [Tìm hiểu thêm về chú thích](follow-work.md#write-things-down)
