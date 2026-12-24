# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là giao diện web đẹp mắt và PWA dành cho [pi](https://pi.dev) — AI coding agent mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi của mình từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở mọi ngóc ngách.

**pi-web được xây dựng cho hai kiểu người:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên từ điện thoại, chuyển sang server từ xa, hoặc theo dõi các tác vụ chạy dài từ bất cứ đâu.
- ✨ **Dành cho người không phải lập trình viên** — những người chỉ muốn một ứng dụng AI đẹp mắt và dùng được ngay. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng có quyền chọn model và tự do mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang chìm đắm trong mạch làm việc với pi trong terminal. pi-web giữ mạch đó tiếp diễn khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hay máy tính khác. Không cần SSH, không cần Termius — chỉ cần mở trình duyệt.
- **Bảng điều khiển đa phiên** — khởi động công việc ở phiên này trong khi theo dõi phiên khác đang stream. Tìm kiếm xuyên các project, lọc theo branch, tìm thứ bạn cần thật nhanh.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không bị ràng buộc vào nhà cung cấp nào. Bạn không bị khóa vào một model hay một nhà cung cấp duy nhất. pi-web cũng mã nguồn mở.
- **Truy cập từ xa an toàn** — xác thực bằng token tích hợp sẵn để bạn có thể mở nó trên LAN hoặc Tailscale mà không phải lo lắng.
- **Chia sẻ công việc của bạn** — xuất phiên thành ảnh chụp tĩnh hoặc GitHub Gist bí mật chỉ với một cú nhấp.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài nó như một ứng dụng native** trên desktop, laptop, điện thoại hoặc máy tính bảng — không cần app store. Trên desktop, nó mở trong cửa sổ riêng không có thanh trình duyệt, nên trông và cảm giác như một ứng dụng desktop thực thụ.

Hãy nghĩ về nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm ngay trên máy của bạn — chỉ khác là nó mã nguồn mở và không phụ thuộc vào model nào:

- **Bạn sở hữu toàn bộ stack.** Chọn bất kỳ model nào, đổi bất cứ lúc nào. Chạy model cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài pi-web trên máy của họ, chỉ họ cách dùng một lần, thế là xong. Bố mẹ bạn, người yêu bạn, những người bạn không rành công nghệ — không terminal, không SSH, chỉ là một giao diện chat quen thuộc.
- **Một lần cài đặt, nhiều người dùng.** Cài trên desktop và chia sẻ màn hình, hoặc mở nó trên mạng gia đình để các thành viên mở trên thiết bị của riêng họ.

Muốn nhiều hơn là chỉ lập trình? Biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên biệt, biết bạn là ai và sống ngay trên máy bạn — giống như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (nhấp biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó sẽ chẳng khác nào một ứng dụng native.

---

## Những gì bạn có thể làm với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web như một Progressive Web App trên desktop, điện thoại hay máy tính bảng để có cảm giác native. |
| 🔄 **Tiếp tục phiên** | Đón tiếp bất kỳ cuộc trò chuyện nào ngay nơi bạn dừng lại — văn bản, hình ảnh, chuyển model, tất cả từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn project nào, ngay từ giao diện web. |
| 📡 **Stream trực tiếp** | Xem phản hồi của pi truyền về theo thời gian thực với độ trễ ~ms. Chế độ theo dõi giúp bạn bám sát nội dung mới nhất. |
| 🌲 **Dạng cây** | Điều hướng cây tin nhắn gốc của pi — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy tới bất kỳ nhánh nào và fork từ bất kỳ điểm nào. |
| 🔀 **Fork phiên** | Fork một phiên từ bất kỳ tin nhắn nào hoặc thậm chí từ một lần gọi công cụ cụ thể — khám phá các hướng khác nhau mà không mất vị trí. |
| 🔍 **Duyệt & tìm kiếm** | Lọc phiên xuyên các project, tìm theo tên, điều hướng các nhánh — toàn bộ lịch sử phiên của bạn trong nháy mắt. |
| 🌿 **Tích hợp Git** | Xem branch hiện tại và mở GitHub PR ngay từ trình xem phiên. |
| 📝 **Scratchpad** | Ghi chú, việc cần làm hoặc ý tưởng nhanh bên cạnh phiên mà không cần đổi ứng dụng. |
| 💬 **Chú thích** | Đánh dấu và bình luận về bất kỳ phần nào của phiên — rất hợp để review code, góp ý hoặc đánh dấu khoảnh khắc quan trọng. |
| 🎨 **Giao diện & tùy biến** | Chuyển giữa chế độ tối và sáng, tinh chỉnh giao diện theo ý bạn — biến pi-web thành của *riêng bạn*. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của bạn từ Settings. |
| 🐱 **Wellness & pomodoro** | Vibe coding quá nhiều không tốt cho sức khỏe. Bộ đếm pomodoro tích hợp kèm bạn mèo đồng hành và nhắc nghỉ ngơi để giữ cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải về JSONL, xuất ảnh chụp tĩnh được render theo phong cách `pi.dev` gốc của pi, hoặc chia sẻ dưới dạng GitHub Gist bí mật — tất cả được render phía client. |
| 🔔 **Âm thanh thông báo** | Tùy chỉnh tiếng chuông thông báo cho các sự kiện của phiên — luôn nắm tin ngay cả khi pi-web đang ở tab khác. |
| ⌨️ **Phím tắt bàn phím** | Điều hướng kiểu Vim, hành động nhanh — [tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn, sống trên máy tính của bạn — như OpenClaw hay Hermes. [Thiết lập ngay →](personal-assistant.md) |
| 🗣️ **Nói chuyện với pi-web** | Từ một phiên pi, hãy nói “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” hoặc “switch to dark mode” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tham khảo phím tắt bàn phím | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Lý do pi-web tồn tại | [why.md](why.md) |
| Những gì sắp tới | [roadmap.md](roadmap.md) |
| Gặp trục trặc khi cài đặt? Để LLM của bạn sửa — dán link llm-debug.md cho họ | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng cả tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả cho các gói coding (Claude Code, OpenCode, v.v.) để dự án này tiếp tục tiến về phía trước. Nếu pi-web đã hữu ích với bạn, sự ủng hộ của bạn sẽ có ý nghĩa rất lớn.

**Những cách để giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải các công cụ giúp điều này thành hiện thực
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — mỗi chút một cũng đáng quý
- ⭐ **Gắn sao repo** — chẳng tốn gì mà còn giúp nhiều người hơn biết đến pi-web
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ mê pi-web, hãy gửi cho họ

Không thể tài trợ? Không sao cả — một ngôi sao và một lần chia sẻ cũng đã giúp rất nhiều. Cảm ơn bạn đã ghé đây. 🙏

---

Chúc bạn code vui vẻ! 🚀
