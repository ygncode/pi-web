# Dùng terminal trong trình duyệt

pi-web có một terminal thật, nằm bên dưới cuộc trò chuyện. Bạn dùng nó để tự kiểm tra gì đó, khởi động máy chủ phát triển hoặc gõ mật khẩu mà không cần rời trang.

> **Ai dùng được pi-web của bạn thì cũng dùng được terminal,** với đúng quyền của bạn trên máy tính đó. Các giới hạn bạn thiết lập trong pi không áp dụng cho terminal. [Xem thêm về điều này](security.md#the-terminal-and-commands)

## Mở terminal

- **Trên máy tính hoặc máy tính bảng xoay ngang:** bấm nút **>_** ở phía trên, hoặc nhấn `` Ctrl+` ``, trên Mac cũng vậy.
- **Trên điện thoại hoặc máy tính bảng xoay dọc:** chọn **Terminal** trong menu của phiên (**⋯**). Terminal sẽ chiếm toàn màn hình.

Shell đầu tiên khởi động khi bạn mở terminal, tại thư mục của phiên. Đó là shell bạn vẫn thường dùng, còn trên Windows là PowerShell.

| Để | Làm thế này |
|---|---|
| Mở thêm shell | Bấm **+**. Chạy được tối đa 8 shell cùng lúc |
| Làm khung cao hơn | Kéo cạnh trên của khung, hoặc bấm **Kích thước đầy đủ** |
| Ẩn khung | Bấm mũi tên bên phải, trên điện thoại thì bấm **✕**. Các shell vẫn tiếp tục chạy |
| Kết thúc một shell | Bấm biểu tượng thùng rác, hoặc gõ `exit`. Trên điện thoại, **Kết thúc terminal** nằm trong menu **⋯** |

Sao chép và dán giống như ở các terminal khác. Trên Linux và Windows, `Ctrl+C` sẽ sao chép nếu đang chọn văn bản, còn không thì dừng chương trình.

Trên màn hình cảm ứng có thêm các phím Esc, Tab, Ctrl, Alt và phím mũi tên, cùng các nút sao chép và dán. Nút sao chép hiển thị đầu ra dưới dạng văn bản để bạn có thể chọn một phần trong đó.

## Cho pi xem nội dung

pi không nhìn thấy terminal. Muốn cho pi xem gì, hãy chọn đoạn văn bản đó rồi chọn **Thêm vào cuộc trò chuyện**. Đoạn văn bản sẽ nằm trong ô nhập tin nhắn dưới dạng trích dẫn, và bạn có thể viết câu hỏi bên dưới.

Nếu chỉ muốn chạy một lệnh và đưa đầu ra vào cuộc trò chuyện, hãy gõ [`!` kèm theo lệnh](chat.md#run-a-command-yourself) vào ô nhập tin nhắn.

## Shell chạy được bao lâu

Shell vẫn tiếp tục chạy khi bạn ẩn khung, đóng trang hoặc mất kết nối. Khi quay lại sau, kể cả từ thiết bị khác, shell vẫn còn đó cùng đầu ra mới nhất. Tất cả các phiên trong cùng một thư mục dùng chung các shell.

Một shell kết thúc khi

- bạn kết thúc nó, hoặc gõ `exit`
- bạn tắt terminal
- pi-web dừng, khởi động lại hoặc cập nhật, trừ khi shell được giữ lại như mô tả bên dưới

### Trên Linux, shell vẫn chạy trong lúc pi-web khởi động lại

Từ beta.63 trở đi, các shell của bạn và chương trình trong đó vẫn tiếp tục chạy khi pi-web khởi động lại, cập nhật hoặc bị sập. Trang sẽ kết nối lại với chúng. Để được như vậy, pi-web phải chạy dưới dạng dịch vụ systemd, đúng như cách trình cài đặt thiết lập.

- Shell mà bạn đã mở bằng phiên bản cũ hơn vẫn sẽ kết thúc khi cập nhật lên beta.63.
- `/pi-web stop` và việc gỡ cài đặt sẽ kết thúc tất cả các shell. Các shell cũng kết thúc nếu pi-web ngừng chạy suốt 10 phút, và khi máy tính khởi động lại.
- Ở beta.63, [cửa sổ cập nhật](install.md#update) tính cả những shell sẽ tiếp tục chạy. Từ beta.64 trở đi, cửa sổ này chỉ tính những shell sẽ kết thúc.

**Trên Mac,** từ beta.65 trở đi shell cũng tiếp tục chạy, nhưng không phải ở mọi thư mục, chẳng hạn Desktop hoặc Documents. [Những điều cần biết](install.md#on-a-mac-they-go-on-too)

Trên Windows và với pi-web do bạn tự khởi động bằng tay, tất cả shell kết thúc cùng với pi-web.

## Tắt terminal

Terminal được bật theo mặc định. Không có shell nào khởi động cho đến khi có người mở. Để tắt, hãy mở **Cài đặt → Terminal**. Thao tác này cũng kết thúc mọi shell đang mở.

Đây không phải là khóa: ai dùng được pi-web của bạn đều có thể bật lại terminal.

## Nên biết

- Trong pi-web, terminal chỉ chạy trên máy tính có pi-web mà bạn đã mở. Phiên trên [một máy khác](machines.md) không có nút terminal ở đó. [Trang web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) có terminal riêng cho các máy tính đã kết nối.
- Những gì bạn làm trong terminal không được lưu vào phiên nào.
- pi trong terminal này hoạt động như trong mọi terminal khác. [Chuyển qua lại giữa terminal và trình duyệt](terminal.md)
