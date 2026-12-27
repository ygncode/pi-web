# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Bạn đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là một giao diện web và PWA đẹp mắt dành cho [pi](https://pi.dev) — trợ lý lập trình AI mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở mọi bước.

**pi-web được xây dựng cho hai kiểu người dùng:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên làm việc từ điện thoại, chuyển giao sang máy chủ từ xa, hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không phải lập trình viên** — những người chỉ muốn một ứng dụng AI đẹp và chạy được. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng được tự chọn mô hình và có sự tự do của mã nguồn mở.

---

## Tại sao chọn pi-web?

Bạn đã đang làm việc trôi chảy với pi trong terminal. pi-web giúp bạn giữ đà đó khi rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — bắt đầu công việc ở một phiên trong khi theo dõi phiên khác đang chạy. Duyệt theo dự án, tìm theo tên, nhanh chóng thấy thứ bạn cần.
- **Nền tảng mã nguồn mở** — pi hoàn toàn mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị trói vào một mô hình hay hãng nào. pi-web cũng là mã nguồn mở.
- **Truy cập từ xa an toàn** — tích hợp sẵn xác thực bằng token, nên bạn có thể mở nó trên mạng LAN hoặc Tailscale mà không phải lo.
- **Giữ lại các phiên của bạn** — tải bất kỳ phiên nào xuống dưới dạng JSONL.

> Bạn tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web là không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như một ứng dụng gốc** trên máy tính bàn, laptop, điện thoại hoặc máy tính bảng — không cần kho ứng dụng. Trên máy tính, nó mở trong cửa sổ riêng không có khung trình duyệt, nên trông và cho cảm giác như một ứng dụng desktop thực thụ.

Hãy xem nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm trên máy của bạn — chỉ khác là nó mã nguồn mở và không phụ thuộc mô hình:

- **Bạn làm chủ toàn bộ hệ thống.** Chọn mô hình nào cũng được, đổi lúc nào tùy thích. Chạy mô hình cục bộ thì dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài pi-web trên máy của họ, chỉ cho họ cách dùng một lần là xong. Bố mẹ, người yêu, bạn bè không rành công nghệ của bạn — không terminal, không SSH, chỉ là một giao diện chat quen thuộc.
- **Cài một lần, nhiều người dùng.** Cài trên máy tính bàn và chia sẻ màn hình, hoặc mở nó trên mạng gia đình để người thân truy cập từ thiết bị của họ.

Muốn nhiều hơn là lập trình? Hãy biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên dụng, biết bạn là ai và nằm trên máy của bạn — giống như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (bấm biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó sẽ không khác gì một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Nối lại bất kỳ cuộc trò chuyện nào đúng chỗ bạn đã dừng — văn bản, hình ảnh, chuyển đổi mô hình và mức độ suy luận, tất cả ngay trên trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Phát trực tiếp** | Xem phản hồi của pi hiện ra theo thời gian thực với độ trễ tính bằng ~ms. Chế độ bám theo giữ bạn luôn ở nội dung mới nhất. |
| 🎯 **Điều hướng và xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi nó làm xong. Tin nhắn trong hàng đợi được lưu trên máy chủ, nên vẫn được gửi đi dù bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo và @mentions** | Gõ `/` để chọn mẫu prompt hoặc skill, hoặc `@` để tự động hoàn thành tên tệp hay thư mục trong dự án. `/compact` thu gọn ngữ cảnh; thêm chỉ dẫn phía sau để nói rõ bản tóm tắt cần giữ lại gì. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, hãy trả lời bằng cách bấm vào một lựa chọn. |
| 🌲 **Chế độ xem cây** | Điều hướng cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy đến bất kỳ nhánh nào, lọc cây và gắn nhãn cho những mục bạn muốn tìm lại. |
| 🔀 **Rẽ nhánh và nhân bản** | Rẽ nhánh một phiên từ bất kỳ tin nhắn nào để thử hướng khác mà không mất chỗ đang làm, hoặc nhân bản cả phiên. |
| 🔍 **Duyệt và tìm kiếm** | Duyệt phiên theo dự án ở thanh bên, tìm theo tên, hoặc nhảy nhanh bằng `⌘K` — toàn bộ lịch sử phiên trong tầm mắt. Chọn dự án nào được hiển thị từ Manage Projects. |
| 🗄️ **Đổi tên, lưu trữ và xóa** | Đổi tên một phiên, và lưu trữ hoặc xóa một phiên hay cả dự án, ngay từ thanh bên. Các phiên đã lưu trữ nằm trong mục Archive cho đến khi bạn khôi phục. |
| 🏷️ **Tự đặt tiêu đề** | Các phiên tự đặt tên. Bật sẵn theo mặc định với thuật toán heuristic tích hợp miễn phí; chọn một mô hình trong Settings để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở PR nháp hoặc merge — ngay từ trình xem phiên. |
| 🧾 **Xem xét diff** | Mở diff của các thay đổi chưa commit trong cây làm việc (dạng chia đôi hoặc hợp nhất), bình luận trên từng dòng và gửi phần review cho pi. |
| 📦 **Artifacts** | Các tệp pi đã ghi và những khối mã lớn, được gom vào một tab ở thanh bên để đọc, sao chép hoặc tải xuống. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Scratchpad** | Ghi nhanh ghi chú, việc cần làm hoặc ý tưởng bên cạnh các phiên mà không phải chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và bình luận bất kỳ phần nào của phiên hoặc artifact, rồi gửi ghi chú cho pi — rất hợp để review mã, góp ý hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **Trò chuyện btw** | Mở một khung chat phụ nổi để hỏi nhanh mà không làm gián đoạn phiên bạn đang làm. |
| 📊 **Mức dùng và ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu ngay từ ô soạn tin, cùng số token, chi phí và chi tiết theo từng mô hình của phiên từ menu phiên. Bấm vào vòng ngữ cảnh và chọn **Compact context** để tóm tắt các tin nhắn cũ và giải phóng chỗ trống; pi cũng tự làm việc này khi ngữ cảnh gần đầy. |
| 🗓️ **Lịch chạy** | Chạy một prompt theo hẹn giờ — hằng giờ, hằng ngày, ngày trong tuần, hằng tuần hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy sẽ bắt đầu một phiên mới. |
| 🎨 **Giao diện và tùy chỉnh** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, hoặc giao diện của riêng bạn: thêm bao nhiêu tùy thích từ Settings, bằng cách thả một tệp CSS vào thư mục, hoặc nhờ pi tạo giúp. Chọn phông chữ và cỡ chữ cho giao diện, nội dung và mã, đồng thời đặt việc phần suy luận và lệnh gọi công cụ có hiển thị mặc định hay không — để pi-web mang đúng chất *của bạn*. |
| 🎉 **Lời chúc theo mùa** | Một lời chúc ngắn dịp Năm mới, hiện một lần và biến mất sau vài giây. Tắt trong Settings → Appearance. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Settings. |
| 🔌 **Máy chủ MCP** | Thêm, sửa, tắt hoặc gỡ các máy chủ MCP toàn cục từ Settings thay vì sửa `mcp.json` bằng tay. Các phiên mới sẽ nhận thay đổi; với phiên đang chạy, hãy gửi `/reload`. |
| 🐱 **Sức khỏe và pomodoro** | Vibe code quá nhiều không tốt cho sức khỏe. Tích hợp sẵn đồng hồ pomodoro kèm bạn mèo đồng hành và nhắc nhở đi ngủ để giúp bạn cân bằng. |
| 📤 **Xuất** | Tải một phiên xuống dưới dạng JSONL. Sao chép liên kết đến bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Âm thanh và thông báo khi phản hồi đã sẵn sàng, có nhiều tiếng chuông để chọn — bạn vẫn nắm được tình hình dù pi-web nằm ở tab khác. Qua HTTPS, bạn còn nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. `/remote` trong pi hiển thị mã QR để quét. |
| 🗄️ **Nhiều máy** | Dùng các phiên pi trên những máy khác của bạn từ một pi-web duy nhất, gộp chung trong một thanh bên hoặc xem từng máy một. [Cách thiết lập →](install.md#use-your-other-machines) |
| 🖥️ **Chuyển sang terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. pi trong terminal đang mở cùng phiên sẽ hiển thị trực tiếp câu trả lời của pi-web, và `/refresh` kéo về các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới rồi cập nhật và khởi động lại từ menu phiên (trên máy tính), hoặc cập nhật pi-web trên [tất cả máy của bạn](install.md#update-pi-web-on-your-machines) cùng lúc. |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [tài liệu tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn, nằm trên máy tính của bạn — giống như OpenClaw hay Hermes. [Cách thiết lập →](personal-assistant.md) |
| 🗣️ **Trò chuyện với pi-web** | Từ một phiên pi, hãy nói “thêm lịch chạy lúc 2 giờ sáng giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu một phiên trong ~/blog và bảo nó …”, “ghi điều này vào ghi chú” hoặc “chuyển sang chế độ tối” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tài liệu tham khảo phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Lý do pi-web ra đời | [why.md](why.md) |
| Những gì sắp ra mắt | [roadmap.md](roadmap.md) |
| Gặp trục trặc khi cài đặt? Để LLM của bạn sửa — dán liên kết llm-debug.md cho nó | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính | Điện thoại |
|---|---|
| ![Máy tính](../assets/pi-web-desktop-screenshot.png) | ![Điện thoại](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả các gói lập trình (Claude Code, OpenCode, v.v.) để dự án này tiếp tục tiến lên. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn sẽ vô cùng ý nghĩa.

**Các cách giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải chi phí cho những công cụ làm nên dự án này
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — mỗi chút đều đáng quý
- ⭐ **Gắn sao cho repo** — không tốn gì cả mà giúp thêm nhiều người biết đến pi-web
- 📢 **Chia sẻ với bạn bè và người thân** — nếu bạn biết ai đó sẽ thích pi-web, hãy giới thiệu cho họ

Không thể tài trợ? Không sao cả — một ngôi sao và một lượt chia sẻ đã giúp được rất nhiều. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn lập trình vui vẻ! 🚀
