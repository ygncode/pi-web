# Để một phiên quản lý các phiên khác

Một phiên pi có thể khởi chạy các phiên khác, giao việc cho chúng, đọc những gì chúng đã làm và gửi tin nhắn cho chúng. Nhờ vậy, bạn chỉ cần nói chuyện với một phiên, còn nó sẽ lo các phiên còn lại.

[![Một phiên khởi chạy hai phiên khác trong thư mục riêng. Cả hai báo cáo lại, và phiên đầu tiên kiểm tra công việc của chúng](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Mỗi phiên do nó khởi chạy đều là một phiên bình thường. Bạn có thể mở phiên đó ở thanh bên, theo dõi công việc và tự nhắn cho nó.

**Từ beta.64 trở đi, các phiên này được gom lại với nhau.** Trong tab **Dự án**, những phiên do một phiên khởi chạy nằm ngay bên dưới nó. Các phiên không có việc gì làm được gộp vào một dòng, chẳng hạn **3 phiên đang rảnh**. pi-web gọi nhóm như vậy là một swarm, và phiên ở trên cùng là phiên chủ trì. Những gì cần phiên bản mới hơn đều được ghi rõ bên dưới.

## Cách yêu cầu

Hãy nói bạn muốn làm gì và muốn nhận lại gì:

> Có hai việc cho bản phát hành tới: sửa lỗi các ô bản đồ bị xám, và viết một trang trợ giúp về bản đồ ngoại tuyến. Khởi chạy cho mỗi việc một phiên, trong git worktree riêng. Kiểm tra công việc của chúng rồi báo cáo cho tôi. Không được merge bất cứ thứ gì.

Thêm vài ví dụ:

- "Khởi chạy một phiên trong ~/code/recipe-box để cập nhật các gói. Báo cho tôi khi các bài kiểm thử của nó đã qua."
- "Hiện đang có gì chạy, và có gì bị kẹt không?"
- "Hỏi phiên làm về các ô bản đồ xem vì sao nó thay đổi bộ nhớ đệm."
- "Để một phiên khác review thay đổi này. Phiên đó không được sửa gì cả."
- "Lưu trữ những phiên có công việc đã được merge. Cho tôi xem danh sách trước."

Cách này dùng được trong mọi phiên, nhờ skill đi kèm [gói pi](install.md). Nếu pi không nghĩ đến skill đó, hãy bắt đầu tin nhắn bằng `/skill:pi-web`.

### Bắt đầu bằng một swarm

Từ beta.65 trở đi, bạn cũng có thể chọn **Swarm mới** trong menu bên cạnh một dự án ở thanh bên. Thao tác này mở một phiên chủ trì swarm, lúc này chưa có phiên nào khác. Hãy viết điều bạn muốn làm. pi sẽ quyết định cách chia việc.

pi-web đặt các quy tắc lên trước tin nhắn đầu tiên của bạn, ví dụ chỉ chia việc khi việc đó có ích, và hỏi bạn trước khi công bố hay xóa bất cứ thứ gì. Khung chat hiển thị chúng ở dạng thu gọn, với tên **Quy tắc swarm**. Các phiên do nó khởi chạy có quy tắc riêng. Bạn có thể sửa cả hai đoạn văn bản trong **Cài đặt → Swarm**, riêng cho từng máy tính. Một swarm giữ nguyên các quy tắc mà nó có lúc bắt đầu. Đó là văn bản dành cho mô hình, không phải một cái khóa.

## Giao việc cho rõ

Phiên mới không biết gì về cuộc trò chuyện của bạn. Một yêu cầu tốt gồm có:

- **Nhiệm vụ,** và vì sao nó quan trọng
- **Nơi làm:** thư mục, nhánh, những tệp liên quan
- **Giới hạn:** nó không được đụng vào đâu, và việc gì cần bạn cho phép
- **Điểm kết thúc:** những bài kiểm thử nào phải qua
- **Báo cáo:** câu trả lời cuối cùng của nó phải nêu những gì. Từ beta.64 trở đi, pi-web tự gửi câu trả lời đó cho phiên quản lý, nên đừng yêu cầu gửi thêm tin nhắn

Bạn không phải tự viết những điều này. Hãy bảo phiên quản lý đưa chúng vào.

## Trả lời câu hỏi của chúng

Từ beta.64 trở đi, khi một trong các phiên này hỏi bạn điều gì, câu hỏi sẽ hiện thành một thẻ phía trên ô nhập tin nhắn của phiên đã khởi chạy nó, và của phiên chủ trì. Hãy chọn một câu trả lời hoặc tự viết. Bạn không cần mở phiên kia. **pi đề xuất** đánh dấu phương án mà pi sẽ chọn.

## Xem swarm dưới dạng hình

Từ beta.65 trở đi, một nút ở đầu phiên chủ trì sẽ hiển thị swarm thay cho khung chat: các câu hỏi dành cho bạn, phiên chủ trì, và mọi phiên nó đã khởi chạy, kèm trạng thái và việc đang làm. Bấm vào một phiên để mở nó. Tại đó bạn có thể trả lời câu hỏi, tạm dừng và dừng.

## Tạm dừng hoặc dừng tất cả

Từ beta.65 trở đi, menu bên cạnh phiên chủ trì trong tab **Dự án** của thanh bên có:

| | Điều xảy ra |
|---|---|
| **Tạm dừng swarm** | Mỗi phiên làm nốt bước đang làm, nên không lệnh nào bị cắt ngang. Hãy chờ đến khi hiện **Đã tạm dừng. Bạn có thể yên tâm rời đi.** |
| **Dừng tất cả các phiên…** | Tất cả dừng ngay, kể cả khi đang chạy dở một lệnh. pi-web sẽ hỏi lại trước |
| **Tiếp tục swarm** | Các phiên làm tiếp. Chỉ bạn làm được việc này, pi thì không |

Khi swarm đang tạm dừng, không có gì được khởi chạy trong đó, và tin nhắn phải chờ, kể cả tin của bạn. Không có gì bị xóa. Những chương trình mà một phiên để chạy nền vẫn tiếp tục chạy; trang sẽ cho biết pi-web biết được bao nhiêu chương trình như vậy.

## Báo cáo được gửi về thế nào

- **Tự động, từ beta.64 trở đi.** Khi một phiên kết thúc lượt chạy, câu trả lời cuối cùng của nó được gửi đến phiên đã khởi chạy nó, kể cả khi lượt chạy bị lỗi. Trong lúc đó phiên quản lý có thể kết thúc lượt của mình; báo cáo sẽ bắt đầu một lượt mới.
- **Phiên quản lý chờ.** Nó gửi một tin nhắn và tiếp tục bận cho đến khi có câu trả lời. Cách này hợp với câu hỏi ngắn.
- **Phiên kia gửi tin nhắn.** Đây là cách dùng với pi-web cũ hơn, với phiên chạy trong terminal, và giữa các phiên không khởi chạy lẫn nhau. Cách này cần ID của phiên kia.

Một số lượt chạy không được báo cáo: lượt kết thúc bằng một câu hỏi, vì câu hỏi được chuyển cho bạn; lượt do chính bạn bắt đầu trong phiên đó; và lượt mà phiên quản lý đã chờ câu trả lời.

Mỗi báo cáo làm phiên quản lý chạy một lượt, và việc đó tốn token. Để tắt báo cáo cho một swarm, hãy mở menu bên cạnh phiên chủ trì của nó trong tab **Dự án** rồi chọn **Báo cáo cho phiên chủ trì…**.

**Sau 30 lượt chạy do báo cáo khởi động, các báo cáo sẽ chờ bạn.** Khi đó khung chat của phiên chủ trì sẽ thông báo. Hãy bấm **Tiếp tục**, hoặc nhắn một tin trong bất kỳ phiên nào của swarm.

**Tin nhắn do chính một phiên gửi đi** đến một phiên đang bận theo một trong hai cách. Báo cáo tự động luôn chờ đến hết lượt chạy của phiên đó.

| Cách gửi | Phiên đang bận xử lý ra sao |
|---|---|
| Bình thường | Nhận tin ngay trong lượt chạy hiện tại, sau các lệnh đang chạy. Tin có thể làm thay đổi việc phiên đó làm tiếp theo |
| Với `--queue` | Nhận tin khi lượt chạy hiện tại đã kết thúc |

Báo cáo gửi theo cách này nên dùng `--queue` để không làm gián đoạn. Nếu phiên đang bận chạy trong terminal, hoặc đang nén ngữ cảnh, cả hai kiểu tin đều phải chờ. Phiên đang rảnh thì nhận được kiểu nào cũng bắt tay vào làm ngay.

## Bạn được báo những gì

Các phiên trong một swarm rất yên lặng: không phát âm thanh hay gửi thông báo mỗi khi một phiên làm xong. pi-web báo cho bạn khi

- một phiên hỏi bạn điều gì đó
- các báo cáo đang chờ bạn, sau 30 lượt chạy
- cả swarm đã làm xong
- swarm dừng lại vì lỗi

Phiên mà bạn tự nhắn thì vẫn báo cho bạn như thường lệ. Trên [trang web piremotecontrol](remote-access.md#the-piremotecontrol-website), hiện tại các thông báo này đều ghi **Phản hồi đã sẵn sàng**.

## Trên các máy khác của bạn

Khi dùng [nhiều máy](machines.md), một phiên có thể khởi chạy và quản lý các phiên trên tất cả các máy đó:

> Khởi chạy một phiên trên homelab để kiểm tra vì sao bản sao lưu bị chậm.

**Từ beta.65 trở đi, phiên như vậy thuộc về swarm.** Nó được tính vào giới hạn 20 phiên, báo cáo của nó tự gửi về, và câu hỏi của nó đến với bạn trong khung chat của phiên chủ trì. Nếu máy đang tắt, báo cáo sẽ đến khi máy hoạt động trở lại. Bạn thấy phiên này trong [hình swarm](#see-the-swarm-as-a-picture), không phải bên dưới phiên chủ trì ở thanh bên.

- **Tạm dừng và Dừng tất cả** cũng tác động đến nó. Máy đang tắt sẽ nhận lệnh khi hoạt động trở lại. Để tạm dừng, máy đó cũng cần beta.65 trở lên; để dừng thì không cần.
- Điều này áp dụng cho những máy bạn [đã thêm vào pi-web này](machines.md). Nếu bạn mở pi-web này qua một pi-web khác hoặc qua trang web, câu hỏi từ một máy thứ ba sẽ không hiện ở đó.
- Máy kia không kiểm tra xem nó [còn đủ chỗ](#before-you-start-ten-of-them) hay không, và các phiên trên đó không nhận quy tắc swarm. Những gì chúng tự khởi chạy không nằm trong swarm của bạn.
- Chúng tôi đã thử tính năng này với hai pi-web trên một máy tính, chưa thử với hai máy tính.

Với phiên bản cũ hơn, phiên trên máy khác không thể tự báo cáo về. Phiên quản lý phải tự sang đó xem, hoặc chờ câu trả lời.

## Trước khi khởi chạy cả chục phiên

- **Chi phí:** mỗi phiên đều dùng mô hình và hạn mức của bạn, và mỗi báo cáo lại bắt đầu thêm một lượt trong phiên quản lý. Chỉ nên dùng cho những việc đáng như vậy.
- **Tải máy:** mỗi phiên đang làm việc là một tiến trình riêng, với các bài kiểm thử và bản build riêng. Với đa số máy tính xách tay, hai hoặc ba phiên cùng lúc là quá đủ.
- **Chỗ trống:** từ beta.65 trở đi, một phiên do phiên khác khởi chạy sẽ chờ khi máy tính này đang bận: khi có 4 phiên thuộc các swarm đang làm việc, khi còn trống dưới 2 GB bộ nhớ hoặc 5 GB ổ đĩa, hoặc khi bộ xử lý đã đầy tải. Nó tự khởi chạy khi có chỗ. Khung chat của phiên chủ trì cho biết vì sao nó phải chờ, kèm nút **Vẫn khởi chạy**. Bạn có thể đổi các con số trong **Cài đặt → Swarm**; đặt 0 để tắt một mục kiểm tra.
- **Giới hạn:** từ beta.64 trở đi, một swarm có tối đa 20 phiên, tính cả phiên chủ trì, và hai cấp bên dưới phiên chủ trì. Các phiên đã lưu trữ không được tính. Giới hạn này giúp tránh việc một phiên lỡ khởi chạy quá nhiều phiên. Nó không phải là một cái khóa.
- **Tệp:** hai phiên cùng sửa mã trong một thư mục sẽ ghi đè công việc của nhau. Hãy yêu cầu mỗi phiên dùng một git worktree và một nhánh riêng. Các phiên chỉ đọc thì có thể dùng chung thư mục.
- **Nói chuyện không dứt:** hai phiên nhắn qua nhắn lại có thể kéo dài rất lâu. Giới hạn 30 lượt chạy chỉ áp dụng cho báo cáo tự động.

## Báo cáo không phải là sự cho phép của bạn

Tin nhắn mà một phiên gửi cho phiên khác bắt đầu bằng một dòng ghi tên người gửi, và khung chat hiển thị **Được gửi bởi phiên** kèm tên phiên đó. Tin nhắn không có dòng này cũng không chứng minh được là bạn đã viết nó: một chương trình có thể bỏ dòng đó đi. Vì vậy:

- Trong yêu cầu của bạn, hãy nói rõ việc gì cần bạn đồng ý: merge, công bố, xóa, tiêu tiền.
- Để phiên quản lý kiểm tra kết quả. Câu "Mọi bài kiểm thử đều qua" trong báo cáo mới chỉ là lời khẳng định.

Đây là một thỏa thuận, không phải một cái khóa. Mỗi phiên có quyền trên máy tính của bạn ngang với chính bạn. [Bảo mật](security.md)

## Các lệnh đứng phía sau

pi dùng [`pi-web-ctl`](pi-web-ctl.md) cho tất cả những việc trên. Bạn có thể chạy chính các lệnh đó trong terminal hoặc trong script.

Khởi chạy một phiên. Lệnh trả về ID của phiên mới:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` và `--thinking` dùng để chọn mô hình. `--like current` lấy theo thiết lập của phiên đang chạy lệnh.

Gửi tin nhắn, hoặc chờ câu trả lời. Lệnh cuối để lại một tin nhắn cho lúc lượt chạy đã kết thúc:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Không có `--wait`, lệnh kết thúc ngay khi pi-web nhận được tin nhắn. Điều đó không có nghĩa là công việc đã làm xong.
- `--wait` ngừng chờ sau 10 phút. Phiên vẫn tiếp tục làm việc. `--timeout` đặt số giây khác.

Xem các phiên khác đang làm gì, và dọn dẹp:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` cho xem các phiên của một swarm và số phiên tối đa nó được có. `pi-web-ctl swarm reports off` tắt báo cáo của swarm. Từ beta.65 trở đi, `pi-web-ctl swarm pause` và `pi-web-ctl swarm stop` làm đúng như các mục trong menu. Chỉ trang web mới cho swarm tiếp tục được.

`project list` liệt kê các phiên đang chạy của từng dự án trong `runningSessionIds`. Không thể lưu trữ một phiên đang chạy. Việc xóa cần có `--yes`, và pi sẽ hỏi bạn trước.

### Tên và ID

- `current` là phiên đang chạy lệnh. pi cho các lệnh của nó biết đó là phiên nào qua biến `PI_SESSION_FILE`. Trong terminal thông thường thì không có phiên hiện tại.
- Với một phiên khác, `current` lại chỉ chính phiên khác đó. Nếu một phiên phải tự gửi báo cáo, như khi dùng pi-web cũ hơn, thì yêu cầu giao cho nó cần có ID của phiên quản lý: `basename "$PI_SESSION_FILE"` sẽ in ra ID này.
- Dùng tên hoặc một phần của tên cũng được, miễn là chỉ có một phiên khớp. ID đầy đủ, kết thúc bằng `.jsonl`, thì lúc nào cũng dùng được. Với phiên thuộc một dự án bạn đã ẩn khỏi thanh bên, đó là cách duy nhất.

### Trên máy khác

Thêm `--machine`, và ghi đường dẫn đầy đủ của thư mục trên máy đó:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
