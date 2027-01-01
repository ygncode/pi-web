# Dùng terminal trong trình duyệt

pi-web có một terminal thật, nằm bên dưới cuộc trò chuyện. Hãy dùng nó để tự xem một thứ gì đó, khởi động máy chủ phát triển hoặc nhập mật khẩu mà không cần rời trang.

> **Ai dùng được pi-web của bạn thì cũng dùng được terminal,** với quyền của bạn trên máy tính đó. Các giới hạn bạn thiết lập trong pi không áp dụng cho terminal. [Xem thêm về điều này](security.md#the-terminal-and-commands)

## Mở terminal

- **Trên máy tính hoặc máy tính bảng xoay ngang:** nhấp vào nút **>_** ở trên cùng, hoặc nhấn `` Ctrl+` ``, trên máy Mac cũng vậy.
- **Trên điện thoại hoặc máy tính bảng xoay dọc:** chọn **Terminal** trong menu của phiên (**⋯**). Terminal sẽ chiếm toàn màn hình.

Shell đầu tiên khởi động khi bạn mở terminal, trong thư mục của phiên. Đó là shell bạn vẫn thường dùng, hoặc PowerShell trên Windows.

| Để | Hãy làm thế này |
|---|---|
| Mở thêm một shell | Nhấp vào **+**. Có thể chạy cùng lúc tối đa 8 shell |
| Tăng chiều cao của khung | Kéo cạnh trên của khung, hoặc nhấp vào **Kích thước đầy đủ** |
| Ẩn khung | Nhấp vào mũi tên ở bên phải, trên điện thoại là **✕**. Các shell vẫn tiếp tục chạy |
| Kết thúc một shell | Nhấp vào biểu tượng thùng rác, hoặc gõ `exit`. Trên điện thoại, **Kết thúc terminal** nằm trong menu **⋯** |

Sao chép và dán hoạt động như trong các terminal khác. Trên Linux và Windows, `Ctrl+C` sẽ sao chép nếu có văn bản đang được chọn, còn nếu không thì dừng chương trình.

Trên màn hình cảm ứng có thêm các phím Esc, Tab, Ctrl, Alt và các phím mũi tên, cùng các nút để sao chép và dán. Nút sao chép hiển thị kết quả đầu ra dưới dạng văn bản để bạn có thể chọn một phần.

## Cho pi xem nội dung trong terminal

pi không nhìn thấy terminal. Để cho pi xem một nội dung nào đó, hãy chọn đoạn văn bản rồi chọn **Thêm vào cuộc trò chuyện**. Đoạn đó sẽ nằm trong ô nhập tin nhắn dưới dạng trích dẫn, và bạn có thể viết câu hỏi bên dưới.

Nếu chỉ muốn chạy một lệnh và đưa kết quả vào cuộc trò chuyện, hãy gõ [`!` kèm theo lệnh](chat.md#run-a-command-yourself) trong ô nhập tin nhắn.

## Shell chạy trong bao lâu

Shell vẫn tiếp tục chạy khi bạn ẩn khung, đóng trang hoặc mất kết nối. Khi bạn quay lại sau, kể cả từ thiết bị khác, shell vẫn còn đó cùng với kết quả đầu ra mới nhất. Tất cả các phiên trong cùng một thư mục dùng chung các shell.

Một shell kết thúc khi

- bạn kết thúc nó, hoặc gõ `exit`
- pi-web dừng, khởi động lại hoặc cập nhật. [Cửa sổ cập nhật](install.md#update) cho biết có bao nhiêu shell đang mở
- bạn tắt terminal

## Tắt terminal

Terminal được bật theo mặc định. Không có shell nào khởi động cho đến khi có người mở. Để tắt terminal, hãy mở **Cài đặt → Terminal**. Việc này cũng kết thúc mọi shell đang mở.

Đây không phải là khóa bảo vệ: bất kỳ ai dùng được pi-web của bạn đều có thể bật lại terminal.

## Những điều nên biết

- Trong pi-web, terminal chỉ chạy trên máy tính có pi-web mà bạn đã mở. Phiên trên [một máy khác](machines.md) không có nút terminal ở đó. [Trang web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) có terminal riêng cho các máy tính đã kết nối.
- Những gì bạn làm trong terminal không được lưu vào phiên nào.
- pi trong terminal này hoạt động như trong mọi terminal khác. [Chuyển đổi giữa terminal và trình duyệt](terminal.md)
