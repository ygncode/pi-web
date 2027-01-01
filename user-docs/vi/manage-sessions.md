# Để một phiên quản lý các phiên khác

Một phiên pi có thể khởi động các phiên khác, giao việc cho chúng, đọc những gì chúng đã làm và gửi tin nhắn cho chúng. Nhờ vậy, bạn chỉ cần nói chuyện với một phiên, còn phiên đó lo những phiên còn lại.

[![Một phiên khởi động hai phiên khác trong thư mục riêng của chúng. Cả hai báo cáo lại, và phiên đầu tiên kiểm tra công việc của chúng](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Mỗi phiên do nó khởi động đều là một phiên bình thường. Bạn có thể mở phiên đó ở thanh bên, theo dõi công việc và tự nhắn cho nó.

**Từ beta.64 trở đi, các phiên này được gom lại với nhau.** Trong tab **Dự án**, các phiên do một phiên khởi động nằm ngay bên dưới nó. Những phiên không có việc gì làm được gộp sau một dòng, chẳng hạn **3 phiên đang rảnh**. pi-web gọi một nhóm như vậy là swarm, và phiên ở trên cùng là phiên chủ trì.

## Cứ yêu cầu

Hãy nói bạn muốn làm gì và muốn nhận lại gì:

> Có hai việc cho bản phát hành tới: sửa lỗi ô bản đồ bị xám, và viết một trang trợ giúp về bản đồ ngoại tuyến. Khởi động một phiên cho mỗi việc, mỗi phiên trong một git worktree riêng. Kiểm tra công việc của chúng rồi báo cáo cho tôi. Không được merge bất cứ thứ gì.

Thêm vài ví dụ:

- "Khởi động một phiên trong ~/code/recipe-box để cập nhật các gói. Báo cho tôi khi các bài kiểm thử của nó đã qua."
- "Hiện đang có gì chạy, và có gì bị kẹt không?"
- "Hỏi phiên làm phần ô bản đồ xem tại sao nó thay đổi bộ nhớ đệm."
- "Để một phiên khác review thay đổi này. Nó không được sửa gì cả."
- "Lưu trữ những phiên có phần việc đã được merge. Cho tôi xem danh sách trước."

Cách này dùng được trong mọi phiên, nhờ skill đi kèm với [gói pi](install.md). Nếu pi không nghĩ đến skill đó, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

## Giao việc cho rõ

Phiên mới không biết gì về cuộc trò chuyện của bạn. Một lời giao việc tốt gồm:

- **Nhiệm vụ,** và vì sao nó quan trọng
- **Nơi làm:** thư mục, nhánh, những tệp cần chú ý
- **Giới hạn:** những gì nó không được đụng vào, và những gì cần bạn phê duyệt
- **Đích đến:** những bài kiểm thử nào phải qua
- **Báo cáo:** câu trả lời cuối cùng của nó phải nêu gì. Từ beta.64 trở đi, pi-web tự gửi câu trả lời đó cho phiên quản lý, nên đừng yêu cầu nó gửi thêm tin nhắn

Bạn không cần tự viết những điều này. Hãy bảo phiên quản lý đưa chúng vào.

## Trả lời câu hỏi của chúng

Từ beta.64 trở đi, khi một trong các phiên này hỏi bạn điều gì, câu hỏi sẽ hiện thành một thẻ phía trên ô nhập tin nhắn của phiên đã khởi động nó, và của phiên chủ trì. Chọn một câu trả lời hoặc tự viết câu của bạn. Bạn không cần mở phiên kia. **pi đề xuất** đánh dấu lựa chọn mà pi sẽ chọn.

## Báo cáo quay về bằng cách nào

- **Tự động, từ beta.64 trở đi.** Khi một phiên kết thúc lượt chạy, câu trả lời cuối cùng của nó được gửi đến phiên đã khởi động nó, kể cả khi lượt chạy thất bại. Trong lúc đó, phiên quản lý có thể kết thúc lượt của mình; báo cáo sẽ mở một lượt mới.
- **Phiên quản lý chờ.** Nó gửi một tin nhắn và ở trạng thái bận cho đến khi có câu trả lời. Cách này hợp với câu hỏi ngắn.
- **Phiên con gửi tin nhắn.** Đây là cách dùng với pi-web đời cũ, với phiên chạy trong terminal, và giữa những phiên không khởi động nhau. Cách này cần ID của phiên kia.

Một số lượt chạy không được báo cáo: lượt kết thúc bằng một câu hỏi, vì lúc đó câu hỏi được gửi đến bạn; lượt do chính bạn bắt đầu trong phiên đó; và lượt mà phiên quản lý đã chờ lấy câu trả lời.

Mỗi báo cáo khiến phiên quản lý chạy một lượt, và lượt đó tốn token. Để tắt báo cáo cho một swarm, hãy mở menu bên cạnh phiên chủ trì ở thanh bên rồi chọn **Báo cáo cho phiên chủ trì…**.

**Sau 30 lượt chạy do báo cáo khởi động, các báo cáo sẽ chờ bạn.** Khi đó khung chat của phiên chủ trì sẽ thông báo. Nhấn **Tiếp tục**, hoặc nhắn một tin trong bất kỳ phiên nào của swarm.

**Tin nhắn do một phiên tự gửi** đến một phiên đang bận theo một trong hai cách. Báo cáo tự động thì luôn đợi đến khi lượt chạy của phiên đó kết thúc.

| Cách gửi | Phiên đang bận xử lý thế nào |
|---|---|
| Bình thường | Nhận ngay trong lượt chạy hiện tại, sau các lệnh đang chạy. Tin nhắn có thể làm thay đổi việc phiên đó làm tiếp theo |
| Với `--queue` | Nhận khi lượt chạy hiện tại đã kết thúc |

Báo cáo gửi theo cách này nên dùng `--queue` để không cắt ngang. Nếu phiên đang bận chạy trong terminal, hoặc đang nén ngữ cảnh, thì cả hai loại đều phải đợi. Phiên đang rảnh thì nhận loại nào cũng bắt tay vào làm ngay.

## Bạn được báo những gì

Các phiên trong một swarm đều im lặng: không có âm thanh hay thông báo mỗi khi một phiên làm xong. pi-web báo cho bạn khi

- một phiên trong đó hỏi bạn điều gì
- các báo cáo đang chờ bạn, sau 30 lượt chạy
- cả swarm đã xong
- swarm dừng vì lỗi

Phiên mà bạn đã tự nhắn thì vẫn thông báo như thường lệ. Trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), hiện tại các thông báo này đều ghi là **Phản hồi đã sẵn sàng**.

## Trên các máy khác của bạn

Khi có [nhiều máy](machines.md), một phiên có thể khởi động và quản lý các phiên trên tất cả các máy đó:

> Khởi động một phiên trên homelab để kiểm tra vì sao việc sao lưu bị chậm.

Quyền truy cập chỉ đi một chiều: phiên trên máy kia không thể gửi báo cáo về, và nó không thuộc swarm. Phiên quản lý phải tự sang đó xem, hoặc chờ câu trả lời.

## Trước khi bạn khởi động cả chục phiên

- **Chi phí:** mỗi phiên đều dùng mô hình của bạn và tính vào giới hạn của mô hình, và mỗi báo cáo lại mở thêm một lượt trong phiên quản lý. Chỉ nên dùng cho những việc đáng làm.
- **Tải máy:** mỗi phiên đang làm việc là một tiến trình riêng, với các bài kiểm thử và bản build riêng. Với đa số máy tính xách tay, hai hoặc ba phiên cùng lúc là đủ nhiều rồi.
- **Giới hạn:** từ beta.64 trở đi, một swarm có tối đa 20 phiên, tính cả phiên chủ trì, và hai cấp bên dưới phiên chủ trì. Phiên đã lưu trữ không được tính. Giới hạn này giúp một phiên không lỡ khởi động quá nhiều phiên. Nó không phải là khóa bảo vệ.
- **Tệp:** hai phiên cùng sửa mã trong một thư mục sẽ ghi đè công việc của nhau. Hãy yêu cầu một git worktree và một nhánh cho mỗi phiên. Những phiên chỉ đọc thì có thể dùng chung thư mục.
- **Nói chuyện không dứt:** hai phiên gửi tin nhắn qua lại có thể kéo dài rất lâu. Giới hạn 30 lượt chạy chỉ áp dụng cho báo cáo tự động gửi đến.

## Báo cáo không phải là sự phê duyệt của bạn

Tin nhắn mà một phiên gửi cho phiên khác bắt đầu bằng một dòng ghi tên người gửi, và khung chat hiển thị **Được gửi bởi phiên** kèm tên của phiên đó. Tin nhắn không có dòng này cũng chưa chứng minh được là bạn viết: một chương trình có thể bỏ dòng đó đi. Vì vậy:

- Nói rõ trong lời giao việc những gì cần bạn đồng ý: merge, phát hành, xóa, tiêu tiền.
- Để phiên quản lý kiểm tra kết quả. "Tất cả bài kiểm thử đã qua" trong báo cáo chỉ là lời nói, chưa được xác minh.

Đây là một thỏa thuận, không phải khóa bảo vệ. Mỗi phiên đều có quyền trên máy tính của bạn giống như bạn. [Bảo mật](security.md)

## Các lệnh đằng sau

pi dùng [`pi-web-ctl`](pi-web-ctl.md) cho tất cả những việc này. Bạn có thể chạy cùng các lệnh đó trong terminal hoặc trong script.

Khởi động một phiên. Lệnh trả về ID của phiên mới:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` và `--thinking` dùng để chọn mô hình. `--like current` lấy các thiết lập đó từ phiên đang chạy lệnh.

Gửi tin nhắn, hoặc chờ câu trả lời. Lệnh cuối cùng để lại một tin nhắn sẽ được nhận khi lượt chạy đã kết thúc:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Không có `--wait`, lệnh kết thúc ngay khi pi-web nhận được tin nhắn. Điều đó không có nghĩa là công việc đã làm xong.
- `--wait` ngừng chờ sau 10 phút. Phiên vẫn tiếp tục làm việc. `--timeout` đặt một số giây khác.

Xem các phiên khác đang làm gì, và dọn dẹp:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` cho xem các phiên của một swarm và số phiên tối đa mà swarm được có. `pi-web-ctl swarm reports off` tắt báo cáo của swarm.

`project list` liệt kê các phiên đang chạy của từng dự án trong `runningSessionIds`. Không thể lưu trữ một phiên đang chạy. Muốn xóa thì cần `--yes`, và pi sẽ hỏi bạn trước.

### Tên và ID

- `current` là phiên đang chạy lệnh. pi cho các lệnh của nó biết đó là phiên nào qua biến `PI_SESSION_FILE`. Trong terminal thông thường thì không có phiên hiện tại.
- Với một phiên khác, `current` sẽ chỉ chính phiên khác đó. Nếu một phiên phải tự gửi báo cáo, như khi dùng pi-web đời cũ, lời giao việc cho nó cần có ID của phiên quản lý: `basename "$PI_SESSION_FILE"` sẽ in ra ID đó.
- Dùng tên hoặc một phần tên cũng được, miễn là chỉ có một phiên khớp. ID đầy đủ, kết thúc bằng `.jsonl`, thì lúc nào cũng dùng được. Với phiên thuộc một dự án mà bạn đã ẩn khỏi thanh bên, đó là cách duy nhất.

### Trên máy khác

Thêm `--machine`, và ghi đầy đủ đường dẫn của thư mục trên máy đó:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
