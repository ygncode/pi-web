# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một giao diện web đẹp mắt và PWA dành cho [pi](https://pi.dev) — agent lập trình AI mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi của mình từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng chu đáo ở mọi bước.

**pi-web được xây dựng cho hai kiểu người:**

- 🧑‍💻 **Dành cho các nhà phát triển** — những người sống trong terminal nhưng muốn tiếp tục các phiên từ điện thoại, chuyển giao công việc sang máy chủ từ xa, hoặc theo dõi các tác vụ chạy lâu từ bất kỳ đâu.
- ✨ **Dành cho những người không làm kỹ thuật** — những người chỉ muốn một ứng dụng AI đẹp mắt và hoạt động được. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất với người dùng, nhưng có lựa chọn mô hình và sự tự do mã nguồn mở.

---

## Tại sao chọn pi-web?

Bạn đang rất tập trung với pi trong terminal. pi-web giữ đà đó khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ bất kỳ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không cần SSH, không cần Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc nhiều phiên** — bắt đầu công việc trong một phiên trong khi theo dõi luồng của phiên khác. Duyệt theo dự án, tìm theo tên, tìm thứ bạn cần thật nhanh.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị khóa vào một mô hình hay nhà cung cấp duy nhất. pi-web cũng mã nguồn mở.
- **Truy cập từ xa an toàn** — xác thực bằng token tích hợp sẵn để bạn có thể đưa nó lên mạng LAN hoặc Tailscale mà không lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ một phiên dưới dạng ảnh chụp tĩnh trong GitHub Gist bí mật, hoặc tải xuống dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như một ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần cửa hàng ứng dụng. Trên máy tính để bàn, nó mở trong cửa sổ riêng không có giao diện trình duyệt, nên trông và cảm giác như một ứng dụng máy tính thực thụ.

Hãy nghĩ về nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân sống trên máy của bạn — ngoại trừ việc nó mã nguồn mở và không phụ thuộc mô hình:

- **Bạn sở hữu toàn bộ stack.** Chọn bất kỳ mô hình nào, chuyển đổi bất cứ khi nào bạn muốn. Chạy một mô hình cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài đặt pi-web trên máy của họ, chỉ cho họ cách dùng một lần, và họ đã sẵn sàng. Bố mẹ bạn, bạn đời của bạn, những người bạn không làm kỹ thuật — không terminal, không SSH, chỉ là một giao diện trò chuyện quen thuộc.
- **Một lần cài đặt, nhiều người dùng.** Cài đặt trên máy tính của bạn và chia sẻ màn hình, hoặc đưa nó lên mạng gia đình và để các thành viên trong gia đình mở nó trên thiết bị của riêng họ.

Muốn nhiều hơn cả lập trình? Biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên dụng biết bạn là ai và sống trên máy của bạn — như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài đặt pi-web dưới dạng PWA từ Chrome/Edge (nhấp vào biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó trở nên không thể phân biệt với một ứng dụng gốc.

---

## Những gì bạn có thể làm với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài đặt pi-web dưới dạng Progressive Web App trên máy tính để bàn, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp tục bất kỳ cuộc trò chuyện nào ngay tại chỗ bạn dừng lại — văn bản, hình ảnh, chuyển đổi mô hình và mức độ suy nghĩ, tất cả từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Truyền phát trực tiếp** | Xem phản hồi của pi truyền về theo thời gian thực với độ trễ ~ms. Chế độ theo dõi giúp bạn luôn bám sát phần mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi nó hoàn tất. Tin nhắn trong hàng đợi được lưu trên máy chủ, nên chúng vẫn được gửi đi nếu bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo & @mentions** | Gõ `/` để chọn mẫu prompt hoặc kỹ năng, hoặc `@` để tự động hoàn thành tệp hoặc thư mục từ dự án. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, trả lời bằng cách nhấp vào một tùy chọn. |
| 🌲 **Chế độ xem cây** | Điều hướng cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy đến bất kỳ nhánh nào, lọc nó, và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Fork & nhân bản** | Fork một phiên từ bất kỳ tin nhắn nào để khám phá một hướng khác mà không mất chỗ đang ở, hoặc nhân bản toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt các phiên theo dự án ở thanh bên, tìm theo tên, hoặc nhảy nhanh với `⌘K` — toàn bộ lịch sử phiên của bạn trong nháy mắt. Chọn dự án nào hiển thị từ Quản lý dự án. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên một phiên, và lưu trữ hoặc xóa một phiên hay toàn bộ dự án, từ thanh bên. Các phiên đã lưu trữ ở lại trong mục Lưu trữ cho đến khi bạn khôi phục chúng. |
| 🏷️ **Tự động đặt tiêu đề** | Các phiên tự đặt tên cho mình. Bật mặc định với một heuristic tích hợp miễn phí; chọn một mô hình trong Cài đặt để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở một PR nháp, hoặc hợp nhất nó — ngay từ trình xem phiên. |
| 🧾 **Xem xét diff** | Mở diff của working-tree chưa commit (chia đôi hoặc hợp nhất), để lại nhận xét trên các dòng, và gửi bản xem xét cho pi. |
| 📦 **Sản phẩm** | Các tệp pi đã viết và các khối mã lớn hơn, được thu thập trong một tab thanh bên để đọc, sao chép hoặc tải xuống. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Sổ ghi chú** | Ghi lại ghi chú, việc cần làm hoặc suy nghĩ nhanh bên cạnh các phiên của bạn mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Đánh dấu và bình luận trên bất kỳ phần nào của phiên hoặc sản phẩm, rồi gửi ghi chú của bạn cho pi — tuyệt vời cho việc xem xét mã, phản hồi hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **Trò chuyện btw** | Mở một cuộc trò chuyện bên nổi để hỏi nhanh mà không làm gián đoạn phiên bạn đang ở. |
| 📊 **Sử dụng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đầy đến đâu từ ô soạn thảo, và phân tích token, chi phí và theo từng mô hình của phiên từ menu phiên. |
| 🗓️ **Lịch trình** | Chạy một prompt theo hẹn giờ — hàng giờ, hàng ngày, các ngày trong tuần, hàng tuần hoặc biểu thức cron — từ trang `/schedules`. Mỗi lần chạy bắt đầu một phiên mới. |
| 🎨 **Chủ đề & tùy chỉnh** | Tối, Sáng, Nord, Dracula hoặc chủ đề tùy chỉnh của riêng bạn. Chọn phông chữ giao diện, nội dung và mã cùng kích thước của chúng, và đặt xem suy nghĩ và lệnh gọi công cụ có hiển thị mặc định hay không — biến pi-web thành của riêng *bạn*. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Cài đặt. |
| 🔌 **Máy chủ MCP** | Thêm, chỉnh sửa, vô hiệu hóa hoặc xóa các máy chủ MCP toàn cục của bạn từ Cài đặt thay vì chỉnh sửa `mcp.json` bằng tay. Các phiên mới sẽ nhận thay đổi; gửi `/reload` trong phiên đang chạy. |
| 🐱 **Sức khỏe & pomodoro** | Vibe coding quá nhiều không tốt cho sức khỏe. Bộ hẹn giờ pomodoro tích hợp với bạn đồng hành mèo và lời nhắc ngủ để giữ bạn cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải xuống một phiên dưới dạng JSONL, hoặc chia sẻ một ảnh chụp tĩnh dưới dạng GitHub Gist bí mật với liên kết xem trước `pi.dev`. Sao chép liên kết đến bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Một âm thanh và thông báo khi phản hồi sẵn sàng, với lựa chọn âm thanh chuông — luôn nắm bắt tình hình ngay cả khi pi-web ở tab khác. Qua HTTPS, bạn cũng nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trên tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. `/remote` trong pi hiển thị mã QR để quét. |
| 🖥️ **Chuyển giao terminal** | Sao chép lệnh `pi --session` để tiếp tục một phiên trong terminal. Một pi trong terminal trên cùng phiên sẽ hiển thị câu trả lời của pi-web truyền trực tiếp, và `/refresh` kéo vào các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới và cập nhật & khởi động lại từ menu phiên (máy tính để bàn). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [tài liệu đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn sống trên máy tính của bạn — như OpenClaw hay Hermes. [Thiết lập nó →](personal-assistant.md) |
| 🗣️ **Nói chuyện với pi-web** | Từ một phiên pi, nói “thêm một lịch trình lúc 2 giờ sáng giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu một phiên trong ~/blog và yêu cầu nó …”, “viết điều này vào ghi chú” hoặc “chuyển sang chế độ tối” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Sử dụng pi-web như trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tham khảo phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Lý do pi-web tồn tại | [why.md](why.md) |
| Điều gì sắp tới | [roadmap.md](roadmap.md) |
| Gặp sự cố cài đặt? Để LLM của bạn sửa nó — dán liên kết llm-debug.md cho họ | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính để bàn | Điện thoại |
|---|---|
| ![Máy tính để bàn](../assets/pi-web-desktop-screenshot.png) | ![Điện thoại](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Nhà tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm muộn. Tôi tự bỏ tiền túi trả cho các gói lập trình (Claude Code, OpenCode, v.v.) để giữ dự án này tiến lên. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn sẽ có ý nghĩa rất lớn.

**Các cách để giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải các công cụ làm nên điều này
- ☕ **[Mua cho tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — từng chút một đều có ích
- ⭐ **Gắn sao cho repo** — không tốn gì và giúp nhiều người hơn khám phá pi-web
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy gửi nó cho họ

Không thể tài trợ? Đừng lo gì cả — một ngôi sao và một lần chia sẻ cũng đã quý lắm rồi. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn code vui vẻ! 🚀
