# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một web UI và PWA tuyệt đẹp dành cho [pi](https://pi.dev) — AI coding agent mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở mọi ngóc ngách.

**pi-web được xây dựng cho hai kiểu người:**

- 🧑‍💻 **Dành cho developers** — những người sống trong terminal nhưng muốn tiếp tục phiên từ điện thoại, chuyển tiếp sang server từ xa, hoặc theo dõi các tác vụ chạy dài từ bất cứ đâu.
- ✨ **Dành cho người không phải developer** — những người chỉ muốn một ứng dụng AI đẹp và dùng được ngay. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng có quyền chọn model và tự do mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang chìm đắm trong mạch làm việc với pi trên terminal. pi-web giữ cho mạch đó tiếp tục khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — bắt đầu công việc ở phiên này trong khi theo dõi phiên kia đang stream. Duyệt theo dự án, tìm theo tên, tìm thấy thứ bạn cần thật nhanh.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị khóa vào một model hay một hãng. pi-web cũng mã nguồn mở.
- **Truy cập từ xa an toàn** — xác thực bằng token có sẵn để bạn có thể công khai trên LAN hoặc Tailscale mà không lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ một phiên dưới dạng snapshot tĩnh trong một GitHub Gist bí mật, hoặc tải về dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài nó như một ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần app store. Trên máy tính để bàn, nó mở trong cửa sổ riêng không có thanh công cụ trình duyệt, nên trông và cảm giác như một ứng dụng desktop thực thụ.

Hãy nghĩ về nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm trên chính máy của bạn — chỉ khác là nó mã nguồn mở và không phụ thuộc model:

- **Bạn sở hữu toàn bộ stack.** Chọn bất kỳ model nào, đổi sang model khác lúc nào cũng được. Chạy model cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài pi-web lên máy của họ, hướng dẫn họ dùng một lần, và thế là xong. Bố mẹ bạn, người yêu bạn, những người bạn không rành công nghệ — không terminal, không SSH, chỉ là một giao diện chat quen thuộc.
- **Một lần cài, nhiều người dùng.** Cài lên máy để bàn và chia sẻ màn hình, hoặc mở trên mạng nhà và để các thành viên trong gia đình mở trên thiết bị của riêng họ.

Muốn nhiều hơn là viết code? Biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên biệt, biết bạn là ai và sống trên máy của bạn — giống như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (bấm biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Share → Add to Dock). Nó sẽ không khác gì một ứng dụng gốc.

---

## Những gì bạn có thể làm với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính để bàn, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp tục bất kỳ cuộc trò chuyện nào ngay tại chỗ bạn dừng lại — văn bản, hình ảnh, chuyển đổi model và mức thinking, tất cả ngay trên trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Stream trực tiếp** | Xem phản hồi của pi hiện ra theo thời gian thực với độ trễ khoảng vài ms. Chế độ theo dõi giúp bạn luôn bám sát phần mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi nó hoàn tất. Tin nhắn xếp hàng được giữ trên server, nên vẫn được gửi đi dù bạn đóng trình duyệt. |
| ⚡ **Lệnh slash & @mentions** | Gõ `/` để chọn prompt template hoặc skill, hoặc `@` để tự động hoàn thành tên file hay thư mục trong dự án. |
| ❓ **Thẻ câu hỏi** | Khi pi hỏi câu hỏi trắc nghiệm, hãy trả lời bằng cách bấm vào một lựa chọn. |
| 🌲 **Chế độ xem cây** | Điều hướng cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy tới bất kỳ nhánh nào, lọc cây và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Fork & clone** | Fork một phiên từ bất kỳ tin nhắn nào để khám phá hướng khác mà không mất chỗ đang làm, hoặc clone toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt các phiên theo dự án ở sidebar, tìm theo tên, hoặc nhảy nhanh bằng `⌘K` — toàn bộ lịch sử phiên của bạn trong nháy mắt. Chọn dự án nào hiển thị từ Manage Projects. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên phiên, và lưu trữ hoặc xóa một phiên hay cả một dự án, ngay từ sidebar. Các phiên đã lưu trữ nằm trong mục Archive cho đến khi bạn khôi phục lại. |
| 🏷️ **Tự động đặt tên** | Các phiên tự đặt tên cho mình. Bật sẵn theo mặc định với heuristic miễn phí; chọn một model trong Settings để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở draft PR, hoặc merge — ngay từ trình xem phiên. |
| 🧾 **Xem diff** | Mở diff của working tree chưa commit (dạng split hoặc unified), để lại bình luận trên từng dòng, và gửi bản review cho pi. |
| 📦 **Artifacts** | Các file pi đã viết và những block code lớn, được gom vào một tab ở sidebar để đọc, sao chép hoặc tải về. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Scratchpad** | Ghi chú, việc cần làm hay suy nghĩ nhanh bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Annotations** | Tô sáng và bình luận trên bất kỳ phần nào của phiên hoặc artifact, rồi gửi ghi chú của bạn cho pi — rất hợp để review code, góp ý hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **btw chats** | Mở một cuộc chat phụ nổi để hỏi nhanh mà không làm gián đoạn phiên bạn đang làm. |
| 📊 **Sử dụng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu ngay từ ô soạn thảo, và xem token, chi phí cùng phân tích theo từng model từ menu phiên. |
| 🗓️ **Schedules** | Chạy một prompt theo hẹn giờ — mỗi giờ, hằng ngày, các ngày trong tuần, hằng tuần, hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy sẽ bắt đầu một phiên mới. |
| 🎨 **Giao diện & tùy biến** | Dark, Light, Nord, Dracula, hoặc theme tùy chỉnh của riêng bạn. Chọn font giao diện, nội dung và code cùng cỡ chữ, và đặt có hiển thị thinking cùng tool call theo mặc định hay không — để pi-web thực sự là *của bạn*. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ có sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Settings. |
| 🐱 **Sức khỏe & pomodoro** | Vibe coding quá nhiều không hề lành mạnh. Có sẵn hẹn giờ pomodoro với bạn mèo đồng hành và lời nhắc ngủ để giữ cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải một phiên về dưới dạng JSONL, hoặc chia sẻ snapshot tĩnh qua một GitHub Gist bí mật với link xem trước `pi.dev`. Sao chép link tới bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Có âm thanh và thông báo khi phản hồi xong, với nhiều lựa chọn âm thanh — luôn theo kịp kể cả khi pi-web mở ở tab khác. Qua HTTPS bạn còn có push notification. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. Lệnh `/remote` trong pi sẽ hiện QR code để quét. |
| 🖥️ **Bàn giao terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. Một pi chạy terminal trên cùng phiên sẽ thấy phản hồi của pi-web hiện ra trực tiếp, và `/refresh` kéo về những tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới và cập nhật & khởi động lại từ menu phiên (desktop). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, các thao tác nhanh — [tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn sống trên máy tính — giống OpenClaw hay Hermes. [Thiết lập ngay →](personal-assistant.md) |
| 🗣️ **Nói chuyện với pi-web** | Từ một phiên pi, nói “thêm lịch vào 2 giờ sáng giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu một phiên trong ~/blog và hỏi nó …”, “ghi cái này vào notes” hoặc “chuyển sang dark mode” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web như một trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Danh mục phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Lý do pi-web ra đời | [why.md](why.md) |
| Những gì sắp tới | [roadmap.md](roadmap.md) |
| Gặp trục trặc khi cài đặt? Để LLM của bạn sửa — dán link llm-debug.md cho họ | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả cho các gói dịch vụ coding (Claude Code, OpenCode, v.v.) để giữ dự án này tiếp tục tiến lên. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn có ý nghĩa vô cùng.

**Những cách để giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải các công cụ giúp điều này thành hiện thực
- ☕ **[Mua cho tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — từng chút một đều quý giá
- ⭐ **Star repo** — không tốn gì và giúp nhiều người khám phá pi-web hơn
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy gửi cho họ

Không thể tài trợ? Không sao cả — một star và một lần chia sẻ đã là rất nhiều rồi. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn code vui vẻ! 🚀
