# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một giao diện web đẹp mắt và PWA dành cho [pi](https://pi.dev) — tác nhân lập trình AI mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi của mình từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng chu đáo ở mọi bước.

**pi-web được xây dựng cho hai nhóm người:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên từ di động, chuyển giao cho máy chủ từ xa, hoặc theo dõi tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không làm kỹ thuật** — những người chỉ muốn một ứng dụng AI đẹp mắt và hoạt động được. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất với người dùng, nhưng có quyền chọn mô hình và tự do mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang mải mê làm việc với pi ngay trong terminal. pi-web giữ đà đó tiếp diễn khi bạn rời bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không cần SSH, không cần Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — bắt đầu việc trong một phiên trong khi theo dõi phiên khác phát trực tiếp. Duyệt theo dự án, tìm theo tên, tìm thấy thứ bạn cần thật nhanh.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị trói buộc vào một mô hình hay một nhà cung cấp duy nhất. pi-web cũng mã nguồn mở.
- **Truy cập từ xa an toàn** — xác thực bằng token tích hợp sẵn để bạn có thể công khai nó trên LAN hoặc Tailscale mà không phải lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ một phiên dưới dạng ảnh chụp tĩnh trong GitHub Gist bí mật, hoặc tải xuống dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc vì sao chúng tôi xây dựng nó →](why.md)

---

## pi-web là không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như một ứng dụng gốc** trên máy tính để bàn, máy tính xách tay, điện thoại hoặc máy tính bảng — không cần cửa hàng ứng dụng. Trên máy tính để bàn, nó mở trong cửa sổ riêng không có thanh trình duyệt, nên trông và cảm giác như một ứng dụng để bàn thực thụ.

Hãy nghĩ về nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm trên máy của bạn — chỉ khác là nó mã nguồn mở và không phụ thuộc mô hình:

- **Bạn sở hữu toàn bộ stack.** Chọn bất kỳ mô hình nào, đổi bất cứ lúc nào. Chạy một mô hình cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài đặt pi-web trên máy của họ, hướng dẫn họ dùng một lần, thế là xong. Bố mẹ bạn, bạn đời bạn, những người bạn không rành công nghệ — không terminal, không SSH, chỉ có một giao diện trò chuyện quen thuộc.
- **Một lần cài đặt, nhiều người dùng.** Cài đặt nó trên máy tính của bạn và chia sẻ màn hình, hoặc công khai nó trên mạng gia đình để các thành viên mở trên thiết bị của riêng họ.

Muốn nhiều hơn cả lập trình? Biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên dụng biết bạn là ai và sống trên máy của bạn — giống như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài đặt pi-web như một PWA từ Chrome/Edge (nhấp vào biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó trở nên không thể phân biệt với một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài đặt pi-web như một Progressive Web App trên máy tính để bàn, điện thoại hoặc máy tính bảng để có cảm giác gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp tục bất kỳ cuộc hội thoại nào ngay từ chỗ bạn dừng lại — văn bản, hình ảnh, chuyển đổi mô hình và mức độ suy nghĩ, tất cả từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Phát trực tiếp** | Xem phản hồi của pi phát trực tiếp theo thời gian thực với độ trễ ~ms. Chế độ Theo dõi giúp bạn luôn bám sát nội dung mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi pi xong. Tin nhắn xếp hàng được lưu trên máy chủ, nên chúng vẫn được gửi đi ngay cả khi bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo & @mention** | Gõ `/` để chọn mẫu prompt hoặc skill, hoặc `@` để tự động hoàn thành tệp hoặc thư mục trong dự án. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, bạn trả lời bằng cách nhấp vào một tùy chọn. |
| 🌲 **Dạng cây** | Điều hướng cây tin nhắn gốc của pi trong tab Dàn ý — xem toàn bộ cấu trúc hội thoại, nhảy tới bất kỳ nhánh nào, lọc nó, và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Fork & nhân bản** | Fork một phiên từ bất kỳ tin nhắn nào để khám phá một hướng khác mà không mất vị trí, hoặc nhân bản toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt các phiên theo dự án ở thanh bên, tìm theo tên, hoặc nhảy nhanh với `⌘K` — toàn bộ lịch sử phiên của bạn trong nháy mắt. Chọn dự án nào hiển thị từ Quản lý dự án. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên một phiên, và lưu trữ hoặc xóa một phiên hay cả một dự án, ngay từ thanh bên. Phiên đã lưu trữ vẫn nằm trong phần Lưu trữ cho đến khi bạn khôi phục. |
| 🏷️ **Tự động đặt tên** | Các phiên tự đặt tên cho nhau. Bật mặc định với một heuristic tích hợp miễn phí; chọn một mô hình trong Cài đặt để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở PR nháp, hoặc merge nó — ngay từ trình xem phiên. |
| 🧾 **Xem diff** | Mở diff cây làm việc chưa commit (chia đôi hoặc hợp nhất), để lại nhận xét trên từng dòng, và gửi bản xem xét cho pi. |
| 📦 **Artifact** | Các tệp pi đã viết và những khối mã lớn hơn, được thu thập trong một tab thanh bên để đọc, sao chép hoặc tải xuống. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Sổ ghi chú** | Ghi lại ghi chú, việc cần làm hoặc suy nghĩ nhanh bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và bình luận về bất kỳ phần nào của một phiên hoặc artifact, rồi gửi ghi chú của bạn cho pi — rất hợp để xem xét mã, phản hồi, hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **Trò chuyện btw** | Mở một cuộc trò chuyện nổi bên cạnh để hỏi nhanh mà không làm gián đoạn phiên bạn đang ở. |
| 📊 **Mức dùng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu từ khung soạn thảo, và phân tích token, chi phí và theo từng mô hình của phiên từ menu phiên. |
| 🗓️ **Lịch chạy** | Chạy một prompt theo hẹn giờ — mỗi giờ, hằng ngày, các ngày trong tuần, hằng tuần, hoặc một biểu thức cron — từ trang `/schedules`. Mỗi lần chạy bắt đầu một phiên mới. |
| 🎨 **Chủ đề & tùy chỉnh** | Tối, Sáng, Nord, Dracula, hoặc chủ đề tùy chỉnh của bạn. Chọn phông chữ giao diện, nội dung và mã cùng cỡ chữ của chúng, và đặt xem suy nghĩ và lời gọi công cụ có hiển thị mặc định hay không — biến pi-web thành của *riêng bạn*. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Cài đặt. |
| 🐱 **Chăm sóc sức khỏe & pomodoro** | Vibe coding quá nhiều không tốt cho sức khỏe. Bộ đếm pomodoro tích hợp cùng một bạn mèo đồng hành và nhắc nhở đi ngủ để giữ bạn cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải xuống một phiên dưới dạng JSONL, hoặc chia sẻ một ảnh chụp tĩnh dưới dạng GitHub Gist bí mật với liên kết xem trước `pi.dev`. Sao chép liên kết tới bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Một âm thanh và thông báo khi phản hồi đã sẵn sàng, với nhiều lựa chọn tiếng chuông — luôn nắm bắt thông tin ngay cả khi pi-web ở tab khác. Qua HTTPS bạn còn nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. `/remote` trong pi hiển thị một mã QR để quét. |
| 🖥️ **Chuyển giao terminal** | Sao chép lệnh `pi --session` để tiếp tục một phiên trong terminal. Một pi chạy terminal trên cùng phiên sẽ hiển thị câu trả lời của pi-web phát trực tiếp, và `/refresh` kéo vào các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới và cập nhật & khởi động lại từ menu phiên (máy tính để bàn). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, hành động nhanh — [tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn sống trên máy tính — giống như OpenClaw hay Hermes. [Thiết lập ngay →](personal-assistant.md) |
| 🗓️ **Trò chuyện với lịch chạy** | Từ một phiên pi, hãy nói “thêm lịch chạy lúc 2 giờ sáng giờ Singapore để …” — `/skill:pi-web-schedule`. |
| 📝 **Trò chuyện với ghi chú & cài đặt** | “Viết điều này vào ghi chú” (`/skill:pi-web-notes`) hoặc “chuyển sang chế độ tối” (`/skill:pi-web-settings`). |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web như một trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tham khảo phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Vì sao pi-web tồn tại | [why.md](why.md) |
| Những gì sắp ra mắt | [roadmap.md](roadmap.md) |
| Gặp rắc rối khi cài đặt? Để LLM của bạn sửa — dán liên kết llm-debug.md cho họ | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính để bàn | Di động |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả cho các gói lập trình (Claude Code, OpenCode, v.v.) để giữ dự án này tiếp tục tiến lên. Nếu pi-web đã hữu ích với bạn, sự ủng hộ của bạn sẽ có ý nghĩa vô cùng.

**Những cách để giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải các công cụ làm nên điều này
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — mỗi chút một đều đáng quý
- ⭐ **Gắn sao cho repo** — không tốn gì cả và giúp nhiều người hơn khám phá pi-web
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy gửi cho họ

Không thể tài trợ? Không sao cả — một ngôi sao và một lần chia sẻ đã là rất nhiều. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn lập trình vui vẻ! 🚀
