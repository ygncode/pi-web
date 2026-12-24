# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một giao diện web và PWA tuyệt đẹp cho [pi](https://pi.dev) — AI coding agent mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi của mình từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở mọi ngóc ngách.

**pi-web được xây dựng cho hai kiểu người:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên từ điện thoại, chuyển sang server từ xa, hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không chuyên** — những người chỉ muốn một ứng dụng AI đẹp và dùng được ngay. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng có quyền chọn model và tự do mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang tập trung cao độ với pi trong terminal. pi-web giữ đà đó khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ mọi nơi** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — bắt đầu công việc ở một phiên trong khi theo dõi phiên khác đang stream. Duyệt theo dự án, tìm theo tên, tìm thấy thứ cần nhanh chóng.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị khóa vào một model hay một hãng duy nhất. pi-web cũng mã nguồn mở.
- **Truy cập từ xa an toàn** — xác thực bằng token tích hợp sẵn để bạn có thể mở nó trên LAN hoặc Tailscale mà không lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ một phiên dưới dạng ảnh chụp tĩnh trong một GitHub Gist bí mật, hoặc tải xuống dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài nó như một ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần cửa hàng ứng dụng. Trên máy tính để bàn, nó mở trong cửa sổ riêng không có thanh trình duyệt, nên trông và cảm nhận như một ứng dụng gốc thực thụ.

Hãy nghĩ về nó như **Claude Cowork của riêng bạn** — một không gian AI cá nhân sống trên máy của bạn — chỉ có điều nó mã nguồn mở và không phụ thuộc model:

- **Bạn sở hữu toàn bộ stack.** Chọn bất kỳ model nào, đổi bất cứ khi nào bạn muốn. Chạy một model cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không chuyên cũng dùng được.** Cài pi-web trên máy của họ, hướng dẫn một lần, thế là xong. Bố mẹ bạn, người yêu bạn, bạn bè không rành công nghệ — không terminal, không SSH, chỉ một giao diện chat quen thuộc.
- **Một lần cài, nhiều người dùng.** Cài trên máy tính để bàn rồi chia sẻ màn hình, hoặc mở trên mạng gia đình để người nhà tự mở trên thiết bị của họ.

Muốn nhiều hơn là viết code? Biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên biệt, biết bạn là ai và sống trên máy của bạn — giống OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (bấm biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó trở nên không khác gì một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web như một Progressive Web App trên máy tính để bàn, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp tục bất kỳ cuộc trò chuyện nào đúng chỗ bạn dừng lại — văn bản, hình ảnh, đổi model và mức suy nghĩ, tất cả từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Stream trực tiếp** | Theo dõi phản hồi của pi hiện ra theo thời gian thực với độ trễ cỡ ~ms. Chế độ theo dõi giúp bạn luôn bám sát nội dung mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi pi xong. Tin nhắn xếp hàng được lưu trên server, nên vẫn được gửi đi dù bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo & @mention** | Gõ `/` để chọn prompt template hoặc skill, hoặc `@` để tự động hoàn thành tệp hay thư mục trong dự án. |
| ❓ **Thẻ câu hỏi** | Khi pi hỏi một câu hỏi trắc nghiệm, bạn trả lời bằng cách bấm vào một lựa chọn. |
| 🌲 **Dạng cây** | Duyệt cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy tới bất kỳ nhánh nào, lọc nó, và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Fork & clone** | Fork một phiên từ bất kỳ tin nhắn nào để khám phá hướng khác mà không mất chỗ đang làm, hoặc clone toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt phiên theo dự án ở thanh bên, tìm theo tên, hoặc nhảy nhanh với `⌘K` — toàn bộ lịch sử phiên của bạn trong nháy mắt. Chọn dự án nào hiển thị từ Manage Projects. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên phiên, lưu trữ hoặc xóa một phiên hay cả một dự án, ngay từ thanh bên. Phiên đã lưu trữ nằm trong mục Archive cho đến khi bạn khôi phục. |
| 🏷️ **Tự đặt tiêu đề** | Phiên tự đặt tên cho mình. Bật mặc định với một heuristic miễn phí tích hợp sẵn; chọn một model trong Settings để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở draft PR, hoặc merge — ngay từ trình xem phiên. |
| 🧾 **Xem diff** | Mở diff của working tree chưa commit (dạng chia đôi hoặc hợp nhất), để lại bình luận trên từng dòng, và gửi bản review cho pi. |
| 📦 **Artifacts** | Các tệp pi đã viết và những khối code lớn hơn, được gom vào một tab thanh bên để đọc, sao chép hoặc tải xuống. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Scratchpad** | Ghi chú, việc cần làm hoặc suy nghĩ nhanh bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Bôi đậm và bình luận về bất kỳ phần nào của phiên hoặc artifact, rồi gửi ghi chú cho pi — rất hợp cho code review, phản hồi hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **btw chats** | Mở một cửa sổ chat nổi bên cạnh để hỏi nhanh mà không làm gián đoạn phiên bạn đang ở. |
| 📊 **Mức dùng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu từ ô soạn tin, và xem token, chi phí và phân tích theo từng model của phiên trong menu phiên. |
| 🗓️ **Lịch chạy** | Chạy một prompt theo hẹn giờ — mỗi giờ, hằng ngày, ngày trong tuần, hằng tuần, hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy mở một phiên mới. |
| 🎨 **Giao diện & tùy biến** | Dark, Light, Nord, Dracula, hoặc giao diện tùy chỉnh của riêng bạn. Chọn font giao diện, font nội dung và font code cùng cỡ chữ, và đặt mặc định có hiển thị phần suy nghĩ và gọi công cụ hay không — biến pi-web thành của riêng *bạn*. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Settings. |
| 🔌 **MCP servers** | Thêm, sửa, tắt hoặc xóa MCP server toàn cục từ Settings thay vì sửa `mcp.json` bằng tay. Phiên mới sẽ nhận thay đổi; gửi `/reload` trong một phiên đang chạy. |
| 🐱 **Sức khỏe & pomodoro** | Vibe coding quá nhiều không tốt cho sức khỏe. Có sẵn pomodoro timer với bạn mèo đồng hành và nhắc nhở đi ngủ để giữ cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải phiên xuống dạng JSONL, hoặc chia sẻ ảnh chụp tĩnh dưới dạng GitHub Gist bí mật kèm link xem trước `pi.dev`. Sao chép link tới bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Có âm thanh và thông báo khi phản hồi sẵn sàng, kèm lựa chọn tiếng chuông — luôn nắm tình hình dù pi-web đang ở tab khác. Trên HTTPS bạn còn có thêm push notification. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. Gõ `/remote` trong pi để hiện mã QR để quét. |
| 🖥️ **Chuyển sang terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. Một pi chạy terminal trên cùng phiên sẽ hiện câu trả lời của pi-web theo thời gian thực, và `/refresh` kéo về những tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới và cập nhật & khởi động lại từ menu phiên (trên máy tính để bàn). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, hành động nhanh — [tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn sống trên máy tính — giống OpenClaw hay Hermes. [Cài đặt →](personal-assistant.md) |
| 🗓️ **Nói chuyện với lịch chạy** | Từ một phiên pi, nói “thêm lịch chạy lúc 2 giờ sáng giờ Singapore để …” — `/skill:pi-web-schedule`. |
| 📝 **Nói chuyện với ghi chú & cài đặt** | “Ghi điều này vào ghi chú” (`/skill:pi-web-notes`) hoặc “chuyển sang chế độ tối” (`/skill:pi-web-settings`). |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tham khảo phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Vì sao pi-web tồn tại | [why.md](why.md) |
| Những gì sắp ra mắt | [roadmap.md](roadmap.md) |
| Gặp rắc rối khi cài đặt? Để LLM của bạn sửa — dán link llm-debug.md cho nó | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính để bàn | Di động |
|---|---|
| ![Máy tính để bàn](../assets/pi-web-desktop-screenshot.png) | ![Di động](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả cho các gói lập trình (Claude Code, OpenCode, v.v.) để dự án tiếp tục tiến lên. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn có ý nghĩa rất lớn.

**Những cách giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải các công cụ giúp dự án này khả thi
- ☕ **[Mời tôi một cốc cà phê](https://buymeacoffee.com/setkyar)** — mỗi chút một cũng đáng quý
- ⭐ **Star repo** — chẳng tốn gì mà giúp nhiều người hơn khám phá pi-web
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy gửi cho họ

Không tài trợ được? Không sao cả — một star và một lần chia sẻ đã giúp rất nhiều. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn code vui! 🚀
