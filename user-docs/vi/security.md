# Dùng pi-web có an toàn không?

pi-web chạy trên máy tính của bạn và mặc định chỉ mở được ngay trên máy đó. Rủi ro nằm ở những gì nó điều khiển: **ai mở được pi-web của bạn thì có thể bảo pi chạy lệnh và đọc tệp với quyền của bạn.** Hãy giữ địa chỉ và mã token của nó cẩn thận như một khóa SSH.

## Ai có thể mở pi-web

- pi-web lắng nghe trên `127.0.0.1`, địa chỉ mà chỉ các chương trình trên cùng máy tính mới truy cập được.
- Khi có Tailscale và mã token, các thiết bị trong mạng Tailscale của bạn cũng mở được pi-web, qua HTTPS. Nếu không có mã token, pi-web không công bố địa chỉ nào ở đó. Nếu Tailscale vẫn còn giữ địa chỉ từ lần khởi động trước, pi-web từ chối tất cả những ai truy cập từ đó.
- Khi đứng sau proxy của riêng bạn, pi-web cần có mã token.
- Trên mọi địa chỉ khác, pi-web không chịu khởi động nếu thiếu mã token, trừ khi bạn ép bằng `--insecure`.

Mã token là ổ khóa duy nhất. Không có người dùng riêng biệt: ai có mã token đều thấy mọi phiên và làm được mọi thứ. Những người dùng chung một pi-web là đang dùng chung máy tính.

Nếu không có mã token, mọi người dùng của cùng máy tính đều có thể mở pi-web và chạy lệnh với tư cách của bạn. Trình cài đặt đã đặt sẵn một mã token. Nếu bạn đã xóa nó và có người khác dùng máy tính này, hãy đặt lại.

## Terminal và lệnh

[Terminal](browser-terminal.md) được bật theo mặc định, và [`!` trong ô tin nhắn](chat.md#run-a-command-yourself) sẽ chạy một lệnh. Cả hai đều không cấp quyền truy cập cho ai vốn chưa có: người mở được pi-web của bạn đã có thể nhờ pi chạy lệnh từ trước rồi. Nhưng có vài điểm khác biệt:

- **Các giới hạn bạn thiết lập bên trong pi không áp dụng cho terminal,** chẳng hạn một tiện ích mở rộng chặn một số lệnh. Với `!`, tiện ích mở rộng phải kiểm tra cả những lệnh bạn tự gõ, không chỉ các công cụ của pi.
- **Không phiên nào ghi lại những gì diễn ra trong terminal.** Kết quả của `!` và `!!` được lưu trong tệp phiên.
- pi và mô hình không nhìn thấy terminal. Mô hình nhận kết quả của `!` cùng với tin nhắn tiếp theo của bạn, nhưng không nhận kết quả của `!!`.

Bạn có thể tắt terminal trong **Cài đặt → Terminal**. Ai dùng được pi-web đều có thể bật lại.

## Cách giữ an toàn

- Không đưa pi-web lên internet công cộng: không chuyển tiếp cổng, không dùng Tailscale Funnel, không dùng proxy công khai. pi-web không được xây dựng cho việc đó.
- Không chia sẻ mã hoặc liên kết mà `/remote` hiển thị. Chúng chứa mã token.
- Bị mất thiết bị? Hãy đổi mã token bằng `/pi-web set-token`, khởi động lại pi-web và gỡ thiết bị đó khỏi Tailscale.
- Văn bản và hình ảnh chưa gửi được lưu không mã hóa trong trình duyệt nơi bạn nhập chúng, tối đa 30 ngày. Ai dùng được hồ sơ trình duyệt đó đều đọc được. Hãy xóa trống ô tin nhắn khi dùng máy tính chung.
- Ai dùng được tài khoản của bạn trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website) đều có quyền của bạn trên mọi máy tính bạn đã kết nối với trang đó, và có thể [bắt đầu cập nhật pi-web](remote-access.md#update-pi-web-from-the-website) ở đó. Hãy bảo vệ tài khoản này như một khóa SSH.
- Chỉ thêm một máy trong phần [Nhiều máy](machines.md) nếu bạn là chủ của máy đó.
- Một phiên có thể khởi động và điều khiển các phiên khác, và tin nhắn của nó trông giống như của bạn. Hãy nói rõ việc gì cần bạn chấp thuận. [Một phiên quản lý các phiên khác](manage-sessions.md#a-report-is-not-your-approval)
- Để giới hạn những gì pi truy cập được, hãy chạy pi bằng một người dùng riêng, hoặc trong container hay máy ảo. pi có [một trang về việc này](https://pi.dev/docs/latest/security).

## Những gì rời khỏi máy tính của bạn

pi-web không có tài khoản, không thu thập dữ liệu sử dụng và không có máy chủ riêng, trừ khi bạn kết nối máy tính này với [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website). Có những kết nối sau:

| Đến | Để làm gì |
|---|---|
| Nhà cung cấp mô hình của bạn | pi gửi tin nhắn của bạn, những gì nó đọc để xử lý các tin nhắn đó và kết quả của các lệnh `!`. Nếu bạn chọn một mô hình để đặt tiêu đề phiên, mô hình đó nhận tin nhắn được dùng để đặt tên phiên. [Explain](review-changes.md#ask-for-an-explanation) trong phần diff gửi thay đổi hoặc các dòng được đánh dấu cùng tên tệp, chỉ khi bạn nhấn nút này |
| npm, và GitHub để lấy ghi chú phát hành | pi-web kiểm tra phiên bản mới nhất sáu giờ một lần |
| GitHub | `gh` tìm pull request của nhánh bạn đang làm việc |
| Dịch vụ thông báo đẩy của trình duyệt | Chỉ khi bật thông báo: một dòng ngắn "Response ready", tên của máy hoặc lịch trình, và đó là phiên nào. Tất cả đều được mã hóa trên đường đến thiết bị của bạn |
| Các máy khác của bạn | Chỉ những máy bạn đã thêm |
| Trang web piremotecontrol | Chỉ khi bạn đã kết nối máy tính này: mọi thứ bạn xem và làm ở đó |

Với mô hình chạy trên chính máy tính của bạn, tin nhắn của bạn không rời khỏi máy.

**Trang web piremotecontrol có thể đọc những gì đi qua nó:** cuộc trò chuyện, câu trả lời, tệp và kết quả lệnh. Trang này nói rằng họ không lưu lại bất kỳ thứ gì trong số đó. pi-web không thể kiểm chứng điều này, nên chỉ kết nối máy tính nếu bạn tin tưởng trang web. Những gì trang này có lưu được nêu trên [trang quyền riêng tư của họ](https://app.piremotecontrol.com/privacy).

**Explain không tìm thông tin bí mật bên trong tệp.** Nó từ chối các tệp có tên phổ biến đã biết, chẳng hạn `.env` hoặc `id_rsa`. Mật khẩu hoặc khóa nằm trong một tệp thông thường sẽ được gửi đi cùng phần còn lại.

## pi-web làm gì để bảo vệ bạn

- pi-web kiểm tra mã token trong thời gian không đổi. Cookie giúp trình duyệt của bạn duy trì đăng nhập không chứa mã token, và các script trên trang không đọc được cookie này.
- Chỉ các trang của chính pi-web mới truy cập được terminal, cùng với [trang web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) đối với những máy tính bạn đã kết nối với trang đó. Terminal của trang web chỉ hiển thị các shell được khởi động qua trang web. Điều đó không bảo vệ các shell khác của bạn trước người dùng được tài khoản của bạn: phần trò chuyện chạy lệnh với quyền người dùng của bạn.
- [Tính năng xem trước](preview.md) bị tắt theo mặc định. pi-web loại bỏ mã token và cookie của nó khỏi mọi thứ được gửi đến ứng dụng. Một trang xấu trong ứng dụng vẫn có thể khiến bạn bị đăng xuất khỏi pi-web trong Firefox.
- pi-web từ chối những yêu cầu do trang web khác gửi đến, kể cả khi không có mã token: thay đổi dữ liệu, cũng như đọc phiên, tệp và cập nhật trực tiếp. Một liên kết trên trang web khác vẫn có thể mở một trang của pi-web.
- Khi không có mã token, pi-web chỉ chấp nhận những tên máy chủ mà nó biết, kể cả với `--insecure`. Nếu không, một trang web có thể trỏ tên miền của nó vào máy tính của bạn.
- Phần trò chuyện hiển thị hình ảnh, video, trang web và tài liệu Markdown từ bất kỳ đâu trên máy tính khi pi tạo hoặc nhắc đến chúng, vì đằng nào pi cũng đọc được. Các tệp chứa khóa và dữ liệu đăng nhập không được hiển thị. Hình ảnh từ web không tự động tải.
- Tệp HTML từ một phiên được xem trước dưới dạng trang riêng. Chúng không đọc được pi-web hay mã token của bạn. Script trong đó vẫn chạy, có thể tải nội dung từ web và đọc các tệp trong thư mục chứa trang cùng các thư mục con, trừ tệp ẩn và tệp có dữ liệu đăng nhập. Nếu nằm trong thư mục chính (home) của bạn, chúng không nhận được tệp dữ liệu nào. Một trang như vậy có thể gửi những gì nó đọc được lên web. Chỉ xem trước những trang bạn tin tưởng.
- Việc xem một dự án không khởi động các chương trình được nêu trong cài đặt git của dự án đó. Bản thân pi và terminal vẫn dùng git như bình thường.
- Thẻ Tệp và phần diff không hiển thị các tệp mà pi và pi-web dùng để lưu dữ liệu đăng nhập của chính chúng, chẳng hạn `auth.json` và mã token truy cập. Đây không phải là ổ khóa: ai dùng được pi-web của bạn vẫn có thể đọc các tệp này qua pi, một lệnh hoặc terminal.
- Nhật ký của pi-web bỏ qua những gì pi và các tiện ích mở rộng nói về một lỗi, vì nội dung đó có thể chứa khóa. Trình duyệt vẫn hiển thị nội dung đó cho bạn. Nhật ký từ beta.49 trở về trước có thể vẫn còn những thông báo như vậy.
- Máy khác có thể gửi dữ liệu cho pi-web, nhưng không gửi được trang hay script.

**Một điều cần biết:** trình duyệt gửi cookie đó đến mọi chương trình trên cùng tên máy chủ, bất kể cổng nào. Một chương trình xấu ở đó có thể dùng cookie để vào pi-web. Vì vậy, chỉ mở những chương trình bạn tin tưởng dưới tên máy chủ của pi-web. Tính năng xem trước đã được bảo vệ khỏi việc này.

## Báo cáo sự cố

Vui lòng không đăng công khai các vấn đề bảo mật. Hãy dùng [báo cáo riêng tư của GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Mã nguồn được mở theo giấy phép MIT, nên bạn có thể [tự mình](https://github.com/ygncode/pi-web) kiểm tra tất cả những điều này.
