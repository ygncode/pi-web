# Để một phiên quản lý các phiên khác

Một phiên pi có thể mở các phiên khác, giao việc cho chúng, đọc những gì chúng đã làm và gửi tin nhắn cho chúng. Nhờ vậy, bạn chỉ cần nói chuyện với một phiên, còn phiên đó lo phần còn lại.

[![Một phiên mở hai phiên khác, mỗi phiên trong thư mục riêng. Cả hai báo cáo lại, và phiên đầu tiên kiểm tra kết quả của chúng](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Mỗi phiên được mở theo cách này đều là một phiên bình thường. Bạn có thể mở nó từ thanh bên, theo dõi công việc và tự nhắn cho nó.

**Từ beta.64 trở đi, các phiên này được gom lại với nhau.** Trong tab **Dự án**, những phiên do một phiên mở ra nằm ngay bên dưới phiên đó. Các phiên không có việc gì làm được thu vào một dòng, chẳng hạn **3 idle**. pi-web gọi một nhóm như vậy là swarm, còn phiên đứng đầu là phiên chủ trì.

## Cách yêu cầu

Hãy nói bạn muốn làm gì và muốn nhận lại gì:

> Có hai việc cho bản phát hành tới: sửa lỗi ô bản đồ bị xám, và viết một trang trợ giúp về bản đồ ngoại tuyến. Mở cho mỗi việc một phiên, mỗi phiên trong một git worktree riêng. Kiểm tra kết quả của chúng rồi báo cáo cho tôi. Không được merge bất cứ thứ gì.

Thêm vài ví dụ:

- "Mở một phiên trong ~/code/recipe-box để cập nhật các gói. Báo cho tôi khi các bài test của nó chạy qua."
- "Hiện giờ đang chạy những gì, và có gì bị kẹt không?"
- "Hỏi phiên làm về ô bản đồ xem tại sao nó thay đổi bộ nhớ đệm."
- "Cho một phiên khác review thay đổi này. Phiên đó không được sửa gì cả."
- "Lưu trữ những phiên có phần việc đã được merge. Đưa tôi xem danh sách trước."

Phiên nào cũng làm được việc này, nhờ skill đi kèm [gói pi](install.md). Nếu pi không nghĩ đến nó, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

## Giao việc cho rõ

Phiên mới không biết gì về cuộc trò chuyện của bạn. Một lời giao việc tốt gồm có:

- **Nhiệm vụ,** và vì sao nó quan trọng
- **Nơi làm việc:** thư mục, nhánh, các file cần quan tâm
- **Giới hạn:** những gì nó không được đụng vào, và việc gì cần bạn cho phép
- **Điểm kết thúc:** những bài test nào phải chạy qua
- **Báo cáo:** câu trả lời cuối cùng của nó phải nêu những gì. Từ beta.64 trở đi, pi-web tự gửi câu trả lời đó cho phiên quản lý, nên đừng yêu cầu gửi thêm tin nhắn

Bạn không cần tự viết những điều này. Hãy bảo phiên quản lý đưa chúng vào.

## Trả lời câu hỏi của các phiên

Khi một trong các phiên này hỏi bạn điều gì, câu hỏi sẽ hiện thành một thẻ phía trên ô nhập tin nhắn của phiên đã mở nó, và của phiên chủ trì. Hãy chọn một câu trả lời hoặc tự viết. Bạn không cần mở phiên kia. **pi đề xuất** đánh dấu phương án mà pi sẽ chọn.

## Báo cáo được gửi về bằng cách nào

- **Tự động, từ beta.64 trở đi.** Khi một phiên kết thúc lượt chạy, câu trả lời cuối cùng của nó được gửi đến phiên đã mở nó, kể cả khi lượt chạy bị lỗi. Trong lúc đó, phiên quản lý có thể kết thúc lượt trả lời của mình; khi báo cáo đến, một lượt mới sẽ bắt đầu.
- **Phiên quản lý chờ.** Nó gửi một tin nhắn và ở trạng thái bận cho đến khi có câu trả lời. Cách này hợp với câu hỏi ngắn.
- **Phiên kia gửi tin nhắn.** Dùng cách này với pi-web phiên bản cũ, với phiên chạy trong terminal, và giữa các phiên không mở lẫn nhau. Phiên gửi cần biết ID của phiên nhận.

Một số lượt chạy không được báo cáo: lượt kết thúc bằng một câu hỏi, vì câu hỏi đó được chuyển cho bạn; lượt do chính bạn bắt đầu trong phiên đó; và lượt mà phiên quản lý đã chờ lấy câu trả lời.

Mỗi báo cáo làm phiên quản lý chạy thêm một lượt, và việc này tốn token. Để tắt báo cáo cho một swarm, hãy mở menu bên cạnh phiên chủ trì của nó trên thanh bên và chọn **Báo cáo cho phiên chủ trì…**.

**Sau 30 lượt chạy do báo cáo khởi động, các báo cáo sẽ chờ bạn.** Khi đó khung chat của phiên chủ trì sẽ thông báo. Nhấn **Tiếp tục**, hoặc nhắn một tin trong bất kỳ phiên nào của swarm.

**Tin nhắn do một phiên tự gửi** đến một phiên đang bận theo một trong hai cách. Báo cáo tự động thì luôn chờ lượt chạy của phiên đó kết thúc.

| Cách gửi | Phiên đang bận xử lý thế nào |
|---|---|
| Bình thường | Nhận ngay trong lượt chạy hiện tại, sau các lệnh đang chạy. Tin nhắn có thể làm thay đổi việc phiên đó làm tiếp theo |
| Với `--queue` | Nhận khi lượt chạy hiện tại đã kết thúc |

Báo cáo gửi theo cách này nên dùng `--queue` để không làm gián đoạn. Nếu phiên đang bận chạy trong terminal, hoặc đang nén ngữ cảnh, thì cả hai loại đều phải chờ. Phiên đang rảnh nhận được loại nào cũng bắt tay vào làm ngay.

## Bạn được thông báo những gì

Các phiên trong một swarm đều im lặng: không có âm thanh hay thông báo mỗi khi một phiên làm xong. pi-web báo cho bạn khi

- một phiên trong đó hỏi bạn điều gì
- có báo cáo đang chờ bạn, sau 30 lượt chạy
- cả swarm đã làm xong
- swarm dừng lại vì lỗi

Phiên mà bạn đã tự nhắn thì vẫn thông báo như thường lệ. Trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), hiện tại tất cả các thông báo này đều ghi **Phản hồi đã sẵn sàng**.

## Trên các máy khác của bạn

Khi có [nhiều máy](machines.md), một phiên có thể mở và quản lý các phiên trên tất cả các máy đó:

> Mở một phiên trên homelab để kiểm tra vì sao bản sao lưu chạy chậm.

Quyền truy cập chỉ đi một chiều: phiên trên máy kia không thể gửi báo cáo về, và nó không thuộc swarm. Phiên quản lý phải tự sang đó xem, hoặc chờ câu trả lời.

## Trước khi mở cả chục phiên

- **Chi phí:** phiên nào cũng dùng mô hình của bạn và tính vào giới hạn của mô hình, và mỗi báo cáo lại khởi động thêm một lượt trong phiên quản lý. Chỉ nên dùng cho những việc đáng làm.
- **Tải:** mỗi phiên đang làm việc là một tiến trình riêng, có test và build riêng. Với đa số laptop, chạy hai hoặc ba phiên cùng lúc là đủ nhiều.
- **Giới hạn:** từ beta.64 trở đi, một swarm có tối đa 20 phiên, tính cả phiên chủ trì, và hai cấp bên dưới phiên chủ trì. Các phiên đã lưu trữ không được tính. Giới hạn này ngăn một phiên mở quá nhiều phiên do nhầm lẫn. Nó không phải là khóa bảo vệ.
- **File:** hai phiên cùng sửa code trong một thư mục sẽ ghi đè lên việc của nhau. Hãy yêu cầu mỗi phiên dùng một git worktree và một nhánh riêng. Các phiên chỉ đọc thì dùng chung thư mục được.
- **Trò chuyện không dứt:** hai phiên gửi tin nhắn qua lại có thể kéo dài rất lâu. Giới hạn 30 lượt chạy chỉ áp dụng cho các báo cáo được gửi tự động.

## Báo cáo không phải là sự cho phép của bạn

Tin nhắn mà một phiên gửi cho phiên khác bắt đầu bằng một dòng ghi tên người gửi, và khung chat hiển thị **Được gửi bởi phiên** kèm tên phiên đó. Một tin nhắn không có dòng này cũng không chứng tỏ là bạn đã viết nó: một chương trình có thể bỏ dòng đó đi. Vì vậy:

- Nêu rõ trong lời giao việc những gì cần bạn đồng ý: merge, phát hành, xóa, tiêu tiền.
- Để phiên quản lý kiểm tra kết quả. "Tất cả test đã qua" trong báo cáo mới chỉ là lời khẳng định.

Đây là một thỏa thuận, không phải khóa bảo vệ. Mỗi phiên đều có quyền trên máy tính của bạn giống như chính bạn. [Bảo mật](security.md)

## Các lệnh đằng sau

pi dùng [`pi-web-ctl`](pi-web-ctl.md) cho tất cả những việc này. Bạn có thể chạy chính các lệnh đó trong terminal hoặc trong script.

Mở một phiên. Lệnh trả về ID của phiên mới:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` và `--thinking` dùng để chọn mô hình. `--like current` lấy theo mô hình và mức độ suy nghĩ của phiên đang chạy lệnh.

Gửi tin nhắn, hoặc chờ câu trả lời. Lệnh cuối cùng để lại một tin nhắn cho lúc lượt chạy đã kết thúc:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Không có `--wait`, lệnh kết thúc ngay khi pi-web nhận được tin nhắn. Điều đó không có nghĩa là công việc đã làm xong.
- `--wait` ngừng chờ sau 10 phút. Phiên kia vẫn tiếp tục làm việc. Dùng `--timeout` để đặt số giây khác.

Xem các phiên khác đang làm gì, và dọn dẹp:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` hiển thị các phiên của một swarm và số phiên tối đa mà swarm được có. `pi-web-ctl swarm reports off` tắt báo cáo của swarm.

`project list` liệt kê các phiên đang chạy của từng dự án trong `runningSessionIds`. Không thể lưu trữ một phiên đang chạy. Muốn xóa thì phải có `--yes`, và pi sẽ hỏi bạn trước.

### Tên và ID

- `current` là phiên đang chạy lệnh. pi cho các lệnh của mình biết đó là phiên nào qua biến `PI_SESSION_FILE`. Trong một terminal thông thường thì không có phiên hiện tại.
- Với một phiên khác, `current` sẽ chỉ chính phiên khác đó. Nếu một phiên phải tự gửi báo cáo, như với pi-web phiên bản cũ, thì lời giao việc cho nó cần có ID của phiên quản lý: `basename "$PI_SESSION_FILE"` sẽ in ra ID đó.
- Bạn cũng có thể dùng tên hoặc một phần của tên, miễn là chỉ có một phiên khớp. ID đầy đủ, kết thúc bằng `.jsonl`, thì lúc nào cũng dùng được. Với một phiên thuộc dự án mà bạn đã ẩn khỏi thanh bên, đó là cách duy nhất.

### Trên máy khác

Thêm `--machine`, và ghi đường dẫn đầy đủ của thư mục trên máy đó:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
