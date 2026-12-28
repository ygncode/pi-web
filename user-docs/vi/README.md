# Chào mừng bạn đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang tính dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một web UI và PWA đẹp mắt cho [pi](https://pi.dev) — AI coding agent mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở từng bước.

**pi-web được xây dựng cho hai nhóm người:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên trên điện thoại, chuyển sang máy chủ từ xa, hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không phải lập trình viên** — những người chỉ muốn một ứng dụng AI đẹp và chạy được. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng được tự chọn model và có sự tự do của mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang làm việc rất nhập tâm với pi trong terminal. pi-web giữ nhịp đó khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — bắt đầu công việc ở một phiên trong khi theo dõi một phiên khác đang chạy. Duyệt theo dự án, tìm theo tên, tìm thứ bạn cần thật nhanh.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị khóa vào một model hay một hãng nào. pi-web cũng là mã nguồn mở.
- **Truy cập từ xa an toàn** — tích hợp sẵn xác thực bằng token, nên bạn có thể mở nó trên mạng LAN hoặc Tailscale mà không phải lo.
- **Giữ lại các phiên của bạn** — tải bất kỳ phiên nào về dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc vì sao chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như một ứng dụng gốc** trên máy tính bàn, laptop, điện thoại hoặc máy tính bảng — không cần kho ứng dụng. Trên máy tính, nó mở trong cửa sổ riêng không có khung trình duyệt, nên trông và cho cảm giác như một ứng dụng desktop thật sự.

Hãy coi nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm ngay trên máy của bạn — chỉ khác là nó mã nguồn mở và không phụ thuộc model:

- **Bạn làm chủ toàn bộ hệ thống.** Chọn model nào cũng được, đổi lúc nào tùy thích. Chạy model cục bộ thì dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài pi-web trên máy của họ, chỉ cách dùng một lần là xong. Bố mẹ, người yêu, bạn bè không rành công nghệ — không terminal, không SSH, chỉ là một giao diện chat quen thuộc.
- **Cài một lần, nhiều người dùng.** Cài trên máy tính bàn và chia sẻ màn hình, hoặc mở nó trên mạng gia đình để người thân truy cập từ thiết bị của họ.

Muốn nhiều hơn là viết code? Hãy biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên dụng, biết bạn là ai và sống trên máy của bạn — giống như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo:** Cài pi-web dưới dạng PWA từ Chrome/Edge (bấm biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó sẽ không khác gì một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp tục bất kỳ cuộc trò chuyện nào ngay chỗ bạn dừng lại — văn bản, hình ảnh, đổi model và mức độ suy luận, tất cả ngay trong trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ web UI. |
| 📡 **Streaming trực tiếp** | Xem phản hồi của pi truyền về theo thời gian thực với độ trễ cỡ ms. Chế độ bám theo giúp bạn luôn ở nội dung mới nhất. |
| 🧭 **Chế độ xem hoạt động** | Mỗi đợt suy nghĩ và gọi công cụ được gói thành một dòng trong khung chat, ví dụ "Ran 4 commands, read 2 files". Bấm vào để xem các bước trong bảng bên cạnh, hoặc trong tấm trượt trên điện thoại. Nhấn `A` để tắt cho một phiên, hoặc đổi mặc định trong Settings → Session Display. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp tin nhắn (kèm hình ảnh) vào hàng đợi để gửi khi nó xong. Tin nhắn trong hàng đợi được lưu trên máy chủ, nên vẫn được gửi đi dù bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo & @mentions** | Gõ `/` để chọn mẫu prompt hoặc skill, hoặc `@` để tự động hoàn thành tên tệp hay thư mục trong dự án. `/compact` thu gọn ngữ cảnh; thêm chỉ dẫn phía sau để nêu bản tóm tắt cần giữ lại gì. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, trả lời bằng cách bấm vào một lựa chọn. |
| 🌲 **Chế độ xem cây** | Duyệt cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy đến bất kỳ nhánh nào, lọc và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Fork & clone** | Fork một phiên từ bất kỳ tin nhắn nào để thử một hướng khác mà không mất vị trí hiện tại, hoặc clone cả phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt các phiên theo dự án ở thanh bên, tìm theo tên, hoặc nhảy nhanh bằng `⌘K` — toàn bộ lịch sử phiên trong tầm mắt. Chọn dự án nào được hiển thị trong Manage Projects. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên một phiên, và lưu trữ hoặc xóa một phiên hay cả dự án, ngay từ thanh bên. Các phiên đã lưu trữ nằm trong mục Archive cho đến khi bạn khôi phục. |
| 🏷️ **Tự đặt tiêu đề** | Các phiên tự đặt tên. Bật sẵn với một thuật toán heuristic miễn phí tích hợp; chọn một model trong Settings để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở PR nháp hoặc merge — ngay trong trình xem phiên. |
| 🧾 **Review diff** | Mở diff của những thay đổi chưa commit trong working tree (dạng chia đôi hoặc gộp), bình luận trên từng dòng và gửi bản review cho pi. |
| 📦 **Artifacts** | Các tệp pi đã ghi và các khối code lớn, được gom vào một tab ở thanh bên để đọc, sao chép hoặc tải về. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Sổ nháp** | Ghi chú, việc cần làm hoặc ý tưởng chợt đến ngay bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và bình luận trên bất kỳ phần nào của phiên hoặc artifact, rồi gửi ghi chú cho pi — rất hợp để review code, góp ý hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **Chat btw** | Mở một cửa sổ chat phụ nổi để hỏi nhanh mà không làm gián đoạn phiên đang làm. |
| 📊 **Mức dùng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu ngay tại ô soạn tin, và xem token, chi phí cùng phân tích theo từng model của phiên trong menu phiên. Bấm vào vòng ngữ cảnh và chọn **Compact context** để tóm tắt các tin nhắn cũ và giải phóng chỗ trống; pi cũng tự làm việc này khi ngữ cảnh gần đầy. |
| 🗓️ **Lịch chạy** | Chạy một prompt theo hẹn giờ — hằng giờ, hằng ngày, ngày trong tuần, hằng tuần hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy sẽ bắt đầu một phiên mới. |
| 🎨 **Giao diện & tùy biến** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, hoặc giao diện của riêng bạn: thêm bao nhiêu tùy thích từ Settings, bằng cách thả một tệp CSS vào thư mục, hoặc nhờ pi tạo giúp. Chọn phông chữ và cỡ chữ cho giao diện, nội dung và code, và đặt việc phần suy nghĩ và lệnh gọi công cụ có hiển thị mặc định hay không — để pi-web thật sự là *của bạn*. |
| 🎉 **Lời chúc theo mùa** | Một lời chúc ngắn dịp Năm mới, chỉ hiện một lần và biến mất sau vài giây. Tắt trong Settings → Appearance. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Settings. |
| 🔌 **Máy chủ MCP** | Thêm, sửa, tắt hoặc gỡ các máy chủ MCP toàn cục từ Settings thay vì sửa tay `mcp.json`. Phiên mới sẽ nhận thay đổi; với phiên đang chạy, hãy gửi `/reload`. |
| 🐱 **Sức khỏe & pomodoro** | Vibe code quá nhiều thì không tốt cho sức khỏe. Đồng hồ pomodoro tích hợp kèm một bạn mèo đồng hành và nhắc nhở đi ngủ để bạn giữ cân bằng. |
| 📤 **Xuất dữ liệu** | Tải một phiên về dưới dạng JSONL. Sao chép liên kết đến từng tin nhắn. |
| 🔔 **Thông báo** | Âm thanh và thông báo khi có phản hồi, với nhiều kiểu chuông để chọn — bạn vẫn nắm được tình hình dù pi-web đang ở tab khác. Qua HTTPS, bạn còn nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet qua HTTPS của Tailscale, được bảo vệ bằng token. `/remote` trong pi hiển thị mã QR để quét. |
| 🗄️ **Nhiều máy** | Dùng các phiên pi trên những máy khác của bạn từ một pi-web duy nhất, gộp chung trong một thanh bên hoặc xem từng máy. [Thiết lập →](install.md#use-your-other-machines) |
| 🖥️ **Chuyển sang terminal** | Sao chép lệnh `pi --session` để tiếp tục một phiên trong terminal. pi trong terminal đang mở cùng phiên sẽ hiện câu trả lời của pi-web theo thời gian thực, và `/refresh` kéo về các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới rồi cập nhật & khởi động lại từ menu phiên (trên máy tính), hoặc cập nhật pi-web trên [tất cả các máy](install.md#update-pi-web-on-your-machines) cùng lúc. |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [tài liệu đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn, sống ngay trên máy tính — giống như OpenClaw hay Hermes. [Thiết lập →](personal-assistant.md) |
| 🗣️ **Trò chuyện với pi-web** | Từ một phiên pi, hãy nói “thêm lịch chạy lúc 2 giờ sáng giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu một phiên trong ~/blog và bảo nó …”, “ghi cái này vào sổ ghi chú” hoặc “chuyển sang chế độ tối” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Danh sách phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Vì sao pi-web ra đời | [why.md](why.md) |
| Những gì sắp tới | [roadmap.md](roadmap.md) |
| Gặp trục trặc khi cài đặt? Để LLM của bạn sửa — dán liên kết llm-debug.md cho nó | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính | Di động |
|---|---|
| ![Máy tính](../assets/pi-web-desktop-screenshot.png) | ![Di động](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả các gói coding (Claude Code, OpenCode, v.v.) để dự án tiếp tục tiến lên. Nếu pi-web có ích với bạn, sự ủng hộ của bạn sẽ vô cùng ý nghĩa.

**Cách để giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — góp phần trang trải các công cụ giúp dự án này thành hiện thực
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — mỗi chút đều đáng quý
- ⭐ **Gắn sao cho repo** — không tốn gì mà giúp thêm nhiều người biết đến pi-web
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai sẽ thích pi-web, hãy giới thiệu cho họ

Không thể tài trợ? Hoàn toàn không sao — một ngôi sao và một lượt chia sẻ đã giúp được rất nhiều. Cảm ơn bạn đã ghé thăm. 🙏

---

Chúc bạn code vui! 🚀
