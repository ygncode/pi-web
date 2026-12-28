# Để một phiên quản lý các phiên khác

Một phiên pi có thể khởi động các phiên khác, giao việc cho chúng, đọc xem chúng đã làm gì và gửi tin nhắn cho chúng. Vậy nên bạn chỉ cần nói chuyện với một phiên, còn nó lo phần còn lại.

[![Một phiên khởi động hai phiên khác, mỗi phiên trong thư mục riêng. Cả hai báo cáo lại, và phiên đầu tiên kiểm tra kết quả của chúng](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Mọi phiên được nó khởi động đều là phiên bình thường. Bạn có thể mở phiên đó ở thanh bên, theo dõi công việc và tự nhắn cho nó.

## Cứ yêu cầu

Hãy nói bạn muốn làm gì và muốn nhận lại gì:

> Có hai việc cho bản phát hành tới: sửa lỗi ô bản đồ bị xám, và viết một trang trợ giúp về bản đồ ngoại tuyến. Mỗi việc hãy khởi động một phiên, trong git worktree riêng. Kiểm tra kết quả của chúng rồi báo cáo cho tôi. Đừng merge gì cả.

Thêm vài ví dụ:

- "Khởi động một phiên trong ~/code/recipe-box để cập nhật các gói. Báo cho tôi khi các bài kiểm thử của nó chạy qua."
- "Hiện giờ đang chạy những gì, và có phiên nào bị kẹt không?"
- "Hỏi phiên làm về ô bản đồ xem vì sao nó thay đổi bộ nhớ đệm."
- "Nhờ một phiên khác review thay đổi này. Nó không được sửa gì cả."
- "Lưu trữ những phiên mà phần việc đã được merge. Cho tôi xem danh sách trước."

Cách này dùng được trong mọi phiên, nhờ skill đi kèm [gói pi](install.md). Nếu pi không nghĩ đến nó, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

## Giao việc cho rõ

Phiên mới không biết gì về cuộc trò chuyện của bạn. Một yêu cầu tốt gồm:

- **Công việc,** và vì sao nó quan trọng
- **Nơi làm:** thư mục, nhánh, những tệp cần quan tâm
- **Giới hạn:** những gì không được đụng vào, và những gì cần bạn đồng ý
- **Điểm kết thúc:** những bài kiểm thử nào phải chạy qua
- **Báo cáo:** gửi nội dung gì, và gửi cho phiên nào

Bạn không cần tự viết phần này. Hãy bảo phiên quản lý đưa nó vào.

## Báo cáo được gửi về thế nào

Có hai cách:

- **Phiên tự báo cáo.** Phiên quản lý đưa ID của mình cho phiên kia, và khi làm xong, phiên kia gửi tin nhắn đến đó. Trong lúc ấy, phiên quản lý có thể kết thúc lượt của mình. Báo cáo sẽ mở một lượt mới. Đây là cách tốt hơn cho công việc dài.
- **Phiên quản lý chờ.** Nó gửi tin nhắn rồi ở trạng thái bận cho đến khi có câu trả lời. Cách này hợp với câu hỏi ngắn.

Tin nhắn gửi đến một phiên đang làm việc sẽ tới theo một trong hai cách:

| Cách gửi | Phiên đang bận xử lý thế nào |
|---|---|
| Bình thường | Nhận ngay trong lượt chạy hiện tại, sau các lệnh đang chạy. Tin nhắn có thể thay đổi việc phiên làm tiếp theo |
| Với `--queue` | Nhận khi lượt chạy hiện tại đã kết thúc |

Báo cáo nên dùng `--queue` để không làm gián đoạn. Nếu phiên chạy trong terminal, hoặc đang nén ngữ cảnh, cả hai loại đều phải chờ. Phiên đang rảnh thì bắt tay vào làm ngay với cả hai loại.

## Trên các Máy khác của bạn

Khi có [nhiều máy](machines.md), một phiên có thể khởi động và quản lý các phiên trên tất cả các Máy đó:

> Khởi động một phiên trên homelab để kiểm tra vì sao bản sao lưu chạy chậm.

Quyền truy cập chỉ đi một chiều: phiên trên Máy kia không gửi báo cáo về được. Phiên quản lý phải tự sang đó xem, hoặc chờ câu trả lời.

## Trước khi bạn khởi động cả chục phiên

- **Chi phí:** phiên nào cũng dùng mô hình và hạn mức của bạn, và mỗi báo cáo lại mở thêm một lượt trong phiên quản lý. Chỉ nên dùng cho những việc đáng làm.
- **Tải:** mỗi phiên đang làm việc là một tiến trình riêng, chạy kiểm thử và build riêng. pi-web không đặt giới hạn. Với đa số laptop, hai hoặc ba phiên cùng lúc là đủ.
- **Tệp:** hai phiên cùng sửa mã trong một thư mục sẽ ghi đè lên việc của nhau. Hãy yêu cầu mỗi phiên dùng một git worktree và một nhánh riêng. Các phiên chỉ đọc thì dùng chung thư mục được.
- **Nói chuyện không dứt:** hai phiên trả lời qua lại có thể kéo dài rất lâu. Hãy yêu cầu một báo cáo khi xong việc, đừng yêu cầu trò chuyện.

## Báo cáo không phải là sự chấp thuận của bạn

Tin nhắn từ phiên khác trông giống hệt tin nhắn do bạn gõ. pi-web không đánh dấu ai là người gửi. Vì vậy:

- Ghi rõ trong yêu cầu những việc nào cần bạn đồng ý: merge, phát hành, xóa, tiêu tiền.
- Yêu cầu các phiên mở đầu báo cáo bằng tên của mình, ví dụ *Báo cáo từ Map tiles*.
- Để phiên quản lý kiểm tra kết quả. "Mọi bài kiểm thử đều qua" trong báo cáo mới chỉ là lời nói.

Đây là quy ước, không phải ổ khóa. Mỗi phiên có quyền trên máy tính của bạn giống hệt bạn. [Bảo mật](security.md)

## Các lệnh đằng sau

pi dùng [`pi-web-ctl`](pi-web-ctl.md) cho tất cả những việc này. Bạn có thể chạy các lệnh đó trong terminal hoặc trong script.

Khởi động một phiên. Lệnh trả về ID của phiên mới:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` và `--thinking` dùng để chọn mô hình. `--like current` lấy theo phiên đang chạy lệnh.

Gửi tin nhắn, chờ câu trả lời, hoặc để lại báo cáo:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Không có `--wait` thì lệnh kết thúc ngay khi pi-web nhận được tin nhắn. Điều đó không có nghĩa là công việc đã xong.
- `--wait` ngừng chờ sau 10 phút. Phiên vẫn tiếp tục làm việc. `--timeout` đặt số giây khác.

Xem các phiên khác đang làm gì, và dọn dẹp:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` liệt kê các phiên đang chạy của từng dự án trong `runningSessionIds`. Không thể lưu trữ một phiên đang chạy. Việc xóa cần có `--yes`, và pi sẽ hỏi bạn trước.

### Tên và ID

- `current` là phiên đang chạy lệnh. pi cho các lệnh của nó biết đó là phiên nào qua biến `PI_SESSION_FILE`. Trong terminal thông thường thì không có phiên hiện tại.
- Với một phiên khác, `current` sẽ có nghĩa là chính phiên khác đó. Vì vậy yêu cầu giao việc phải có ID của phiên quản lý: `basename "$PI_SESSION_FILE"` sẽ in ra ID này.
- Dùng tên hoặc một phần tên cũng được, miễn là chỉ có một phiên khớp. ID đầy đủ, kết thúc bằng `.jsonl`, thì luôn dùng được. Với phiên thuộc một dự án bạn đã ẩn khỏi thanh bên, đó là cách duy nhất.

### Trên Máy khác

Thêm `--machine`, và ghi đường dẫn đầy đủ của thư mục trên Máy đó:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
