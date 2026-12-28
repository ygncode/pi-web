# Để một phiên quản lý các phiên khác

Một phiên pi có thể khởi động các phiên khác, giao việc cho chúng, đọc những gì chúng đã làm và gửi tin nhắn cho chúng. Nhờ vậy bạn chỉ cần nói chuyện với một phiên, còn nó lo phần còn lại.

[![Một phiên khởi động hai phiên khác, mỗi phiên trong thư mục riêng. Cả hai báo cáo lại, rồi phiên đầu tiên kiểm tra kết quả của chúng](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Mọi phiên do nó khởi động đều là phiên bình thường. Bạn có thể mở phiên đó ở thanh bên, theo dõi công việc và tự nhắn cho nó.

## Cách yêu cầu

Hãy nói bạn muốn làm gì và muốn nhận lại gì:

> Có hai việc cho bản phát hành tới: sửa lỗi các ô bản đồ bị xám, và viết một trang trợ giúp về bản đồ ngoại tuyến. Hãy khởi động một phiên cho mỗi việc, mỗi phiên trong git worktree riêng. Kiểm tra kết quả của chúng rồi báo cáo cho tôi. Không được merge bất cứ thứ gì.

Thêm vài ví dụ:

- "Khởi động một phiên trong ~/code/recipe-box để cập nhật các package. Báo cho tôi khi test của nó đã qua."
- "Hiện giờ đang có gì chạy, và có gì bị kẹt không?"
- "Hỏi phiên làm phần ô bản đồ xem tại sao nó thay đổi cache."
- "Cho một phiên khác review thay đổi này. Phiên đó không được sửa gì."
- "Lưu trữ các phiên đã được merge công việc. Cho tôi xem danh sách trước."

Cách này dùng được trong mọi phiên, nhờ skill đi kèm [gói pi](install.md). Nếu pi không tự nghĩ đến skill này, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

## Giao việc cho rõ

Phiên mới không biết gì về cuộc trò chuyện của bạn. Một yêu cầu giao việc tốt gồm:

- **Nhiệm vụ,** và vì sao nó quan trọng
- **Nơi làm việc:** thư mục, nhánh, các file cần quan tâm
- **Giới hạn:** những gì không được đụng vào, và những gì phải được bạn đồng ý
- **Điểm kết thúc:** những test nào phải qua
- **Báo cáo:** gửi nội dung gì, và gửi cho phiên nào

Bạn không cần tự viết những điều này. Hãy bảo phiên quản lý đưa chúng vào.

## Báo cáo được gửi về thế nào

Có hai cách:

- **Phiên tự báo cáo.** Phiên quản lý đưa ID của mình cho phiên kia, và khi làm xong, phiên kia gửi tin nhắn đến đó. Trong lúc chờ, phiên quản lý có thể kết thúc lượt của nó. Báo cáo sẽ mở một lượt mới. Đây là cách tốt hơn cho công việc dài.
- **Phiên quản lý chờ.** Nó gửi một tin nhắn và vẫn ở trạng thái bận cho đến khi có câu trả lời. Cách này hợp với câu hỏi ngắn.

Tin nhắn gửi đến một phiên đang làm việc sẽ đến theo một trong hai cách:

| Cách gửi | Phiên đang bận xử lý thế nào |
|---|---|
| Bình thường | Nhận ngay trong lượt chạy hiện tại, sau các lệnh đang chạy. Tin nhắn có thể thay đổi việc phiên làm tiếp theo |
| Với `--queue` | Nhận khi lượt chạy hiện tại đã kết thúc |

Báo cáo nên dùng `--queue` để không làm gián đoạn. Nếu phiên đang chạy trong terminal, hoặc đang nén ngữ cảnh, thì cả hai loại đều phải chờ. Phiên đang rảnh sẽ bắt tay vào làm ngay với cả hai loại.

## Trên các máy khác của bạn

Với [nhiều máy](machines.md), một phiên có thể khởi động và quản lý các phiên trên tất cả các máy đó:

> Khởi động một phiên trên homelab để kiểm tra vì sao bản sao lưu chạy chậm.

Quyền truy cập chỉ đi một chiều: phiên trên máy kia không gửi báo cáo ngược lại được. Phiên quản lý phải tự sang đó xem, hoặc chờ câu trả lời.

## Trước khi bạn khởi động cả chục phiên

- **Chi phí:** mỗi phiên đều dùng model của bạn và tính vào giới hạn của model, và mỗi báo cáo lại mở thêm một lượt ở phiên quản lý. Chỉ nên dùng cho những việc đáng làm như vậy.
- **Tải:** mỗi phiên đang làm việc là một tiến trình riêng, với test và build riêng. pi-web không đặt giới hạn nào. Với phần lớn laptop, hai hoặc ba phiên cùng lúc là đủ nhiều rồi.
- **File:** hai phiên cùng sửa mã trong một thư mục sẽ ghi đè công việc của nhau. Hãy yêu cầu mỗi phiên dùng một git worktree và một nhánh riêng. Các phiên chỉ đọc thì dùng chung thư mục được.
- **Nói qua nói lại mãi:** hai phiên cứ trả lời nhau có thể kéo dài rất lâu. Hãy yêu cầu một báo cáo ở cuối, đừng yêu cầu chúng trò chuyện.

## Báo cáo không phải là sự đồng ý của bạn

Tin nhắn từ phiên khác trông y hệt tin nhắn do bạn gõ. pi-web không đánh dấu ai là người gửi. Vì vậy:

- Trong yêu cầu giao việc, hãy nói rõ việc gì cần bạn đồng ý: merge, phát hành, xóa, tiêu tiền.
- Bảo các phiên mở đầu báo cáo bằng tên của mình, ví dụ *Báo cáo từ Map tiles*.
- Để phiên quản lý kiểm tra kết quả. Câu "Tất cả test đều qua" trong báo cáo mới chỉ là lời khẳng định.

Đây là quy ước, không phải khóa chặn. Mỗi phiên có quyền trên máy tính của bạn ngang với chính bạn. [Bảo mật](security.md)

## Các lệnh đằng sau

pi dùng [`pi-web-ctl`](pi-web-ctl.md) cho tất cả những việc này. Bạn có thể chạy các lệnh đó trong terminal hoặc script.

Khởi động một phiên. Lệnh trả về ID của phiên mới:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` và `--thinking` dùng để chọn model. `--like current` lấy theo phiên đang chạy lệnh.

Gửi tin nhắn, chờ câu trả lời hoặc để lại báo cáo:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Không có `--wait`, lệnh kết thúc ngay khi pi-web nhận được tin nhắn. Điều đó không có nghĩa là công việc đã xong.
- `--wait` ngừng chờ sau 10 phút. Phiên vẫn tiếp tục làm việc. `--timeout` đặt một số giây khác.

Xem các phiên khác đang làm gì, và dọn dẹp:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` liệt kê các phiên đang chạy của từng dự án trong `runningSessionIds`. Không thể lưu trữ một phiên đang chạy. Muốn xóa thì cần `--yes`, và pi sẽ hỏi bạn trước.

### Tên và ID

- `current` là phiên đang chạy lệnh. pi cho các lệnh của mình biết đó là phiên nào qua biến `PI_SESSION_FILE`. Trong terminal thông thường thì không có phiên hiện tại.
- Với một phiên khác, `current` sẽ là chính phiên khác đó. Vì vậy yêu cầu giao việc cần có ID của phiên quản lý: `basename "$PI_SESSION_FILE"` sẽ in ra ID này.
- Dùng tên hoặc một phần của tên cũng được, miễn là chỉ có một phiên khớp. ID đầy đủ, kết thúc bằng `.jsonl`, thì lúc nào cũng dùng được. Với phiên thuộc dự án mà bạn đã ẩn khỏi thanh bên, đây là cách duy nhất.

### Trên máy khác

Thêm `--machine`, và ghi đường dẫn đầy đủ của thư mục trên máy đó:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
