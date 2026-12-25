# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang tính dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một giao diện web kiêm PWA đẹp mắt cho [pi](https://pi.dev) — trợ lý lập trình AI mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở từng bước.

**pi-web được xây dựng cho hai kiểu người dùng:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên làm việc từ điện thoại, chuyển giao sang máy chủ từ xa, hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không phải lập trình viên** — những người chỉ muốn một ứng dụng AI đẹp và dùng được ngay. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng được tự chọn mô hình và có sự tự do của mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang làm việc rất nhập tâm với pi trong terminal. pi-web giúp bạn giữ nguyên đà đó khi rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — nối tiếp một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — khởi động công việc ở một phiên trong khi theo dõi một phiên khác đang chạy. Duyệt theo dự án, tìm theo tên, nhanh chóng thấy thứ bạn cần.
- **Nền tảng mã nguồn mở** — pi hoàn toàn là mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị trói vào một mô hình hay một hãng duy nhất. pi-web cũng là mã nguồn mở.
- **Truy cập từ xa an toàn** — tích hợp sẵn xác thực bằng token, nên bạn có thể mở nó trên mạng LAN hoặc Tailscale mà không phải lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ một phiên dưới dạng bản chụp tĩnh trong một GitHub Gist bí mật, hoặc tải về dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như một ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần kho ứng dụng. Trên máy tính, nó mở trong cửa sổ riêng không có thanh công cụ của trình duyệt, nên trông và dùng như một ứng dụng desktop thực thụ.

Hãy xem nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm ngay trên máy của bạn — chỉ khác là nó mã nguồn mở và không phụ thuộc mô hình:

- **Bạn làm chủ toàn bộ hệ thống.** Chọn bất kỳ mô hình nào, đổi lúc nào tùy thích. Chạy mô hình cục bộ thì dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài pi-web trên máy của họ, chỉ cho họ cách dùng một lần là xong. Bố mẹ, người yêu, bạn bè không rành công nghệ — không terminal, không SSH, chỉ là một giao diện chat quen thuộc.
- **Cài một lần, nhiều người dùng.** Cài trên máy tính để bàn rồi chia sẻ màn hình, hoặc mở trên mạng gia đình để người nhà truy cập từ thiết bị của riêng họ.

Muốn nhiều hơn là viết code? Biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên dụng, biết bạn là ai và sống ngay trên máy của bạn — giống như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (bấm biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Share → Add to Dock). Khi đó nó chẳng khác gì một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Nối lại bất kỳ cuộc trò chuyện nào đúng chỗ bạn dừng — văn bản, hình ảnh, đổi mô hình và mức độ suy luận, tất cả ngay trên trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Truyền trực tiếp** | Xem phản hồi của pi hiện ra theo thời gian thực với độ trễ cỡ ~ms. Chế độ bám theo giữ bạn luôn ở nội dung mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin tiếp theo khi pi vẫn đang làm việc để lái phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi pi làm xong. Tin nhắn trong hàng đợi được lưu trên máy chủ, nên vẫn được gửi đi dù bạn đóng trình duyệt. |
| ⚡ **Lệnh slash & @mentions** | Gõ `/` để chọn mẫu prompt hoặc skill, hoặc `@` để tự động hoàn thành tên tệp hay thư mục trong dự án. |
| ❓ **Thẻ câu hỏi** | Khi pi hỏi một câu trắc nghiệm, trả lời bằng cách bấm vào một lựa chọn. |
| 🌲 **Dạng cây** | Điều hướng cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy đến bất kỳ nhánh nào, lọc và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Fork & clone** | Fork một phiên từ bất kỳ tin nhắn nào để thử hướng khác mà không mất chỗ đang làm, hoặc clone toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt phiên theo dự án ở thanh bên, tìm theo tên, hoặc nhảy nhanh bằng `⌘K` — toàn bộ lịch sử phiên trong tầm mắt. Chọn dự án nào được hiển thị trong Manage Projects. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên một phiên, và lưu trữ hoặc xóa một phiên hay cả dự án, ngay từ thanh bên. Phiên đã lưu trữ nằm trong mục Archive cho đến khi bạn khôi phục. |
| 🏷️ **Tự đặt tiêu đề** | Phiên tự đặt tên cho mình. Mặc định bật với thuật toán heuristic miễn phí tích hợp sẵn; chọn một mô hình trong Settings để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, yêu cầu pi commit & push, mở draft PR hoặc merge — ngay từ trình xem phiên. |
| 🧾 **Xem lại diff** | Mở diff của cây làm việc chưa commit (chia đôi hoặc hợp nhất), bình luận trên từng dòng và gửi bản đánh giá cho pi. |
| 📦 **Artifacts** | Các tệp pi đã viết và những khối code lớn, được gom vào một tab ở thanh bên để đọc, sao chép hoặc tải về. HTML, SVG và Markdown có chế độ xem trước. |
| 📝 **Sổ nháp** | Ghi chú, việc cần làm hay ý tưởng chợt đến ngay bên cạnh các phiên mà không phải chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và bình luận bất kỳ phần nào của phiên hoặc artifact, rồi gửi ghi chú cho pi — rất hợp để review code, góp ý hoặc đánh dấu các khoảnh khắc quan trọng. |
| 🗨️ **Chat btw** | Mở một khung chat phụ nổi để hỏi nhanh mà không làm gián đoạn phiên bạn đang làm. |
| 📊 **Mức dùng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy bao nhiêu ngay từ khung soạn tin, cùng số token, chi phí và thống kê theo từng mô hình của phiên từ menu phiên. |
| 🗓️ **Lịch hẹn** | Chạy prompt theo hẹn giờ — hằng giờ, hằng ngày, các ngày trong tuần, hằng tuần hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy sẽ bắt đầu một phiên mới. |
| 🎨 **Giao diện & tùy biến** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, hoặc giao diện của riêng bạn: thêm bao nhiêu tùy thích từ Settings, bằng cách thả một tệp CSS vào thư mục, hoặc nhờ pi tạo cho. Chọn phông chữ và cỡ chữ cho giao diện, nội dung và code, đồng thời đặt việc phần suy nghĩ và lời gọi công cụ có hiển thị mặc định hay không — làm cho pi-web mang chất *của bạn*. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Settings. |
| 🔌 **Máy chủ MCP** | Thêm, sửa, tắt hoặc gỡ các máy chủ MCP toàn cục từ Settings thay vì sửa tay `mcp.json`. Phiên mới sẽ nhận thay đổi; với phiên đang chạy, hãy gửi `/reload`. |
| 🐱 **Sức khỏe & pomodoro** | Vibe code quá nhiều thì không tốt cho sức khỏe. Tích hợp sẵn đồng hồ pomodoro với bạn mèo đồng hành và nhắc đi ngủ để bạn giữ được cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải phiên về dưới dạng JSONL, hoặc chia sẻ bản chụp tĩnh dưới dạng GitHub Gist bí mật kèm liên kết xem trước `pi.dev`. Sao chép liên kết đến bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Âm thanh và thông báo khi phản hồi đã sẵn sàng, có nhiều tiếng chuông để chọn — vẫn nắm được tình hình ngay cả khi pi-web nằm ở tab khác. Qua HTTPS bạn còn nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. `/remote` trong pi hiển thị mã QR để quét. |
| 🖥️ **Chuyển giao sang terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. Một pi trong terminal đang mở cùng phiên sẽ hiển thị câu trả lời của pi-web theo thời gian thực, và `/refresh` kéo về các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới rồi cập nhật & khởi động lại từ menu phiên (trên máy tính). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [tài liệu đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn, sống ngay trên máy tính — giống như OpenClaw hoặc Hermes. [Thiết lập →](personal-assistant.md) |
| 🗣️ **Trò chuyện với pi-web** | Từ một phiên pi, hãy nói “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” hoặc “switch to dark mode” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tài liệu tra cứu phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Vì sao pi-web ra đời | [why.md](why.md) |
| Sắp tới có gì | [roadmap.md](roadmap.md) |
| Gặp trục trặc khi cài đặt? Để LLM của bạn sửa — dán liên kết llm-debug.md cho nó | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính | Di động |
|---|---|
| ![Máy tính](../assets/pi-web-desktop-screenshot.png) | ![Di động](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng cả tâm huyết và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả các gói lập trình (Claude Code, OpenCode, v.v.) để dự án tiếp tục tiến lên. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn sẽ có ý nghĩa vô cùng.

**Những cách để giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — góp phần trang trải các công cụ làm nên dự án này
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — chút ít nào cũng đáng quý
- ⭐ **Gắn sao cho repo** — không tốn gì mà giúp thêm nhiều người biết đến pi-web
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai sẽ thích pi-web, hãy gửi cho họ

Không tài trợ được? Không sao cả — một ngôi sao và một lượt chia sẻ cũng đã giúp ích rất nhiều. Cảm ơn bạn đã ghé qua. 🙏

---

Chúc bạn lập trình vui vẻ! 🚀
