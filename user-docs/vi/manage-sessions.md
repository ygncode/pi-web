# Để một phiên quản lý các phiên khác

Một phiên pi có thể khởi động các phiên khác, giao việc cho chúng, đọc những gì chúng đã làm và gửi tin nhắn cho chúng. Vì vậy bạn chỉ cần nói chuyện với một phiên, còn nó lo phần còn lại.

[![Một phiên khởi động hai phiên khác trong thư mục riêng của từng phiên. Cả hai báo cáo lại, và phiên đầu tiên kiểm tra công việc của chúng](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Mỗi phiên do nó khởi động đều là phiên bình thường. Bạn có thể mở phiên đó ở thanh bên, theo dõi công việc và tự nhắn cho nó.

## Cách yêu cầu

Nói rõ bạn muốn làm gì và muốn nhận lại gì:

> Có hai việc cho bản phát hành tiếp theo: sửa lỗi các ô bản đồ bị xám, và viết một trang trợ giúp về bản đồ ngoại tuyến. Hãy khởi động một phiên cho mỗi việc, mỗi phiên trong một git worktree riêng. Kiểm tra công việc của chúng rồi báo cáo cho tôi. Không được merge bất cứ thứ gì.

Thêm vài ví dụ:

- "Khởi động một phiên trong ~/code/recipe-box để cập nhật các gói. Báo cho tôi khi các bài kiểm thử của nó đã qua."
- "Hiện đang có gì chạy, và có gì bị kẹt không?"
- "Hỏi phiên làm về ô bản đồ xem tại sao nó thay đổi bộ nhớ đệm."
- "Để một phiên khác review thay đổi này. Phiên đó không được sửa bất cứ thứ gì."
- "Lưu trữ các phiên mà thay đổi của chúng đã được merge. Cho tôi xem danh sách trước."

Cách này dùng được trong mọi phiên, nhờ skill đi kèm với [gói pi](install.md). Nếu pi không nghĩ đến nó, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

## Giao việc cho rõ

Phiên mới không biết gì về cuộc trò chuyện của bạn. Một yêu cầu giao việc tốt gồm có:

- **Nhiệm vụ,** và vì sao nó quan trọng
- **Nơi làm:** thư mục, nhánh, những tệp liên quan
- **Giới hạn:** những gì không được đụng đến, và những gì cần bạn cho phép
- **Điểm kết thúc:** những bài kiểm thử nào phải qua
- **Báo cáo:** cần gửi gì, và gửi cho phiên nào

Bạn không phải tự viết phần này. Hãy bảo phiên quản lý đưa nó vào.

## Báo cáo được gửi về thế nào

Có hai cách:

- **Phiên tự báo cáo.** Phiên quản lý đưa ID của mình cho phiên kia, và khi làm xong, phiên kia gửi tin nhắn đến đó. Trong lúc chờ, phiên quản lý có thể kết thúc lượt của mình. Báo cáo sẽ mở một lượt mới. Đây là cách tốt hơn cho công việc dài.
- **Phiên quản lý chờ.** Nó gửi tin nhắn và ở trạng thái bận cho đến khi có câu trả lời. Cách này hợp với câu hỏi ngắn.

Tin nhắn gửi đến một phiên đang làm việc sẽ đến theo một trong hai cách:

| Cách gửi | Phiên đang bận xử lý thế nào |
|---|---|
| Bình thường | Nhận trong lần chạy hiện tại, sau các lệnh nó đang chạy. Tin nhắn có thể thay đổi việc phiên đó làm tiếp theo |
| Với `--queue` | Nhận khi lần chạy hiện tại đã kết thúc |

Báo cáo nên dùng `--queue` để không làm gián đoạn. Nếu phiên đang chạy trong terminal, hoặc đang nén ngữ cảnh, cả hai kiểu đều phải chờ. Phiên đang rảnh thì nhận được kiểu nào cũng bắt đầu làm ngay.

## Trên các máy khác của bạn

Khi có [nhiều máy](machines.md), một phiên có thể khởi động và quản lý các phiên trên tất cả các máy đó:

> Khởi động một phiên trên homelab để kiểm tra xem tại sao bản sao lưu bị chậm.

Quyền truy cập chỉ đi một chiều: phiên trên máy kia không thể gửi báo cáo ngược về. Phiên quản lý phải tự sang đó xem, hoặc chờ câu trả lời.

## Trước khi bạn khởi động cả chục phiên

- **Chi phí:** mỗi phiên đều dùng model của bạn và tính vào giới hạn của model, và mỗi báo cáo lại mở thêm một lượt trong phiên quản lý. Chỉ dùng cho những việc đáng làm.
- **Tải:** mỗi phiên đang làm việc là một tiến trình riêng, có kiểm thử và build riêng. pi-web không đặt giới hạn nào. Với hầu hết laptop, hai hoặc ba phiên cùng lúc là đủ.
- **Tệp:** hai phiên cùng sửa mã trong một thư mục sẽ ghi đè công việc của nhau. Hãy yêu cầu một git worktree và một nhánh cho mỗi phiên. Các phiên chỉ đọc có thể dùng chung thư mục.
- **Nói chuyện không dứt:** hai phiên trả lời qua lại có thể kéo dài rất lâu. Hãy yêu cầu một báo cáo ở cuối, đừng yêu cầu trò chuyện.

## Báo cáo không phải là sự cho phép của bạn

Tin nhắn từ một phiên khác trông y hệt tin nhắn do bạn gõ. pi-web không đánh dấu ai đã gửi. Vì vậy:

- Ghi rõ trong yêu cầu giao việc những gì cần bạn đồng ý: merge, xuất bản, xóa, tiêu tiền.
- Bảo các phiên mở đầu báo cáo bằng tên của mình, ví dụ *Báo cáo từ Map tiles*.
- Để phiên quản lý kiểm tra kết quả. Câu "Tất cả bài kiểm thử đều qua" trong báo cáo chỉ là lời khẳng định.

Đây là quy ước, không phải khóa chặn. Mỗi phiên có quyền trên máy tính của bạn y như bạn. [Bảo mật](security.md)

## Các lệnh đằng sau

pi dùng [`pi-web-ctl`](pi-web-ctl.md) cho tất cả những việc này. Bạn có thể chạy cùng các lệnh đó trong terminal hoặc script.

Khởi động một phiên. Lệnh trả về ID của phiên mới:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` và `--thinking` dùng để chọn model và mức độ suy nghĩ. `--like current` lấy theo phiên đang chạy lệnh.

Gửi tin nhắn, chờ câu trả lời, hoặc để lại báo cáo:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Không có `--wait`, lệnh kết thúc ngay khi pi-web nhận được tin nhắn. Điều đó không có nghĩa là công việc đã xong.
- `--wait` ngừng chờ sau 10 phút. Phiên vẫn tiếp tục làm việc. `--timeout` đặt số giây khác.

Xem các phiên khác đang làm gì, và dọn dẹp:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` liệt kê các phiên đang chạy của từng dự án trong `runningSessionIds`. Không thể lưu trữ phiên đang chạy. Muốn xóa phải có `--yes`, và pi sẽ hỏi bạn trước.

### Tên và ID

- `current` là phiên đang chạy lệnh. pi cho các lệnh của nó biết đó là phiên nào qua biến `PI_SESSION_FILE`. Trong terminal thông thường thì không có phiên hiện tại.
- Với một phiên khác, `current` sẽ có nghĩa là chính phiên khác đó. Vì vậy yêu cầu giao việc cần ghi ID của phiên quản lý: `basename "$PI_SESSION_FILE"` sẽ in ra ID này.
- Dùng tên hoặc một phần tên cũng được, miễn là chỉ có một phiên khớp. ID đầy đủ, kết thúc bằng `.jsonl`, thì lúc nào cũng dùng được. Với phiên thuộc một dự án mà bạn đã ẩn khỏi thanh bên, đó là cách duy nhất.

### Trên máy khác

Thêm `--machine`, và ghi đường dẫn đầy đủ của thư mục trên máy đó:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
