# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang định dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là giao diện web và PWA tuyệt đẹp dành cho [pi](https://pi.dev) — tác nhân lập trình AI mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi từ bất kỳ trình duyệt nào, trên bất kỳ thiết bị nào, với những tính năng được chăm chút ở mọi chi tiết.

**pi-web được tạo ra cho hai nhóm người:**

- 🧑‍💻 **Dành cho lập trình viên** — những người sống trong terminal nhưng muốn tiếp tục phiên từ điện thoại, chuyển giao sang máy chủ từ xa, hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không phải lập trình viên** — những người chỉ muốn một ứng dụng AI đẹp và chạy tốt. Mở lên, gõ, và tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng có thêm quyền chọn mô hình và sự tự do của mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đang say sưa làm việc với pi trong terminal. pi-web giữ nguyên đà đó khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — khởi động công việc trong một phiên trong khi xem phiên khác đang truyền trực tiếp. Duyệt theo dự án, tìm theo tên, nhanh chóng thấy thứ bạn cần.
- **Nền tảng mã nguồn mở** — pi hoàn toàn là mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị trói buộc vào một mô hình hay nhà cung cấp duy nhất. pi-web cũng là mã nguồn mở.
- **Truy cập từ xa an toàn** — tích hợp sẵn xác thực bằng token để bạn có thể mở pi-web ra mạng LAN hoặc Tailscale mà không phải lo lắng.
- **Giữ lại các phiên của bạn** — tải xuống bất kỳ phiên nào dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web là không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần kho ứng dụng. Trên máy tính, nó mở trong cửa sổ riêng, không có thanh công cụ của trình duyệt, nên trông và dùng như một ứng dụng máy tính thực thụ.

Hãy xem nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm ngay trên máy của bạn — chỉ khác là nó có mã nguồn mở và không phụ thuộc mô hình:

- **Bạn làm chủ toàn bộ hệ thống.** Chọn bất kỳ mô hình nào, chuyển đổi bất cứ khi nào bạn thích. Chạy mô hình cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Cài pi-web trên máy của họ, hướng dẫn cách dùng một lần là xong. Bố mẹ, người yêu, bạn bè không rành công nghệ của bạn — không terminal, không SSH, chỉ là một giao diện trò chuyện quen thuộc.
- **Cài một lần, nhiều người dùng.** Cài trên máy tính để bàn và chia sẻ màn hình, hoặc mở nó ra mạng gia đình để người thân truy cập trên thiết bị của chính họ.

Muốn nhiều hơn cả lập trình? Hãy biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên biệt, biết bạn là ai và sống ngay trên máy của bạn — như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (nhấp vào biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Khi đó nó không khác gì một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp nối bất kỳ cuộc trò chuyện nào ngay tại nơi bạn dừng lại — văn bản, hình ảnh, chuyển đổi mô hình và mức suy nghĩ, tất cả từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Truyền trực tiếp** | Xem phản hồi của pi truyền về theo thời gian thực với độ trễ chỉ cỡ ~ms. Chế độ theo dõi giữ bạn luôn ở nội dung mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo trong khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi pi hoàn tất. Tin nhắn trong hàng đợi được lưu trên máy chủ, nên vẫn được gửi đi ngay cả khi bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo & @mentions** | Gõ `/` để chọn mẫu prompt hoặc kỹ năng, hoặc `@` để tự động hoàn thành tên tệp hay thư mục trong dự án. `/compact` nén ngữ cảnh; thêm chỉ dẫn phía sau để cho biết bản tóm tắt cần giữ lại những gì. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, hãy trả lời bằng cách nhấp vào một lựa chọn. |
| 🌲 **Chế độ xem cây** | Điều hướng cây tin nhắn gốc của pi trong thẻ Dàn ý — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy đến bất kỳ nhánh nào, lọc cây và gắn nhãn những mục bạn muốn tìm lại. |
| 🔀 **Rẽ nhánh & nhân bản** | Rẽ nhánh phiên từ bất kỳ tin nhắn nào để khám phá hướng đi khác mà không mất vị trí hiện tại, hoặc nhân bản toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt phiên theo dự án trong thanh bên, tìm theo tên, hoặc chuyển nhanh bằng `⌘K` — toàn bộ lịch sử phiên trong tầm mắt. Chọn những dự án sẽ hiển thị trong Quản lý dự án. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên phiên, và lưu trữ hoặc xóa một phiên hay cả dự án, ngay từ thanh bên. Các phiên đã lưu trữ nằm trong mục Lưu trữ cho đến khi bạn khôi phục chúng. |
| 🏷️ **Tiêu đề tự động** | Các phiên tự đặt tên cho mình. Bật theo mặc định với thuật toán heuristic tích hợp miễn phí; chọn một mô hình trong Cài đặt để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, đồng thời yêu cầu pi commit & push, mở PR nháp hoặc merge PR đó — ngay từ trình xem phiên. |
| 🧾 **Đánh giá diff** | Mở diff của những thay đổi chưa commit trong working tree (dạng tách đôi hoặc hợp nhất), để lại bình luận trên từng dòng và gửi bản đánh giá cho pi. |
| 📦 **Tạo phẩm** | Các tệp pi đã viết và những khối mã lớn, được tập hợp trong một thẻ ở thanh bên để đọc, sao chép hoặc tải xuống. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Bảng nháp** | Ghi nhanh ghi chú, việc cần làm hoặc ý tưởng chợt đến bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và bình luận trên bất kỳ phần nào của phiên hoặc tạo phẩm, rồi gửi ghi chú cho pi — rất hợp để đánh giá mã, góp ý hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **Trò chuyện btw** | Mở một khung trò chuyện phụ dạng nổi để hỏi nhanh mà không làm gián đoạn phiên bạn đang dùng. |
| 📊 **Mức sử dụng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu từ khung soạn thảo, cùng số token, chi phí và phân tích theo từng mô hình của phiên từ menu phiên. Nhấp vào vòng ngữ cảnh và chọn **Nén ngữ cảnh** để tóm tắt các tin nhắn cũ và giải phóng chỗ trống; pi cũng tự làm việc này khi ngữ cảnh gần đầy. |
| 🗓️ **Lịch chạy** | Chạy prompt theo lịch hẹn — hằng giờ, hằng ngày, các ngày trong tuần, hằng tuần hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy bắt đầu một phiên mới. |
| 🎨 **Chủ đề & tùy chỉnh** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, hoặc chủ đề của riêng bạn: thêm bao nhiêu tùy thích từ Cài đặt, bằng cách thả tệp CSS vào một thư mục, hoặc nhờ pi tạo giúp. Chọn phông chữ và cỡ chữ cho giao diện, nội dung và mã, đồng thời đặt xem phần suy nghĩ và lệnh gọi công cụ có hiển thị theo mặc định hay không — biến pi-web thành *của riêng bạn*. |
| 🎉 **Lời chúc theo mùa** | Một lời chúc ngắn vào dịp Năm mới, hiện một lần rồi biến mất sau vài giây. Tắt trong Cài đặt → Giao diện. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Cài đặt. |
| 🔌 **Máy chủ MCP** | Thêm, chỉnh sửa, tắt hoặc gỡ các máy chủ MCP toàn cục từ Cài đặt thay vì sửa `mcp.json` thủ công. Các phiên mới sẽ tự nhận thay đổi; hãy gửi `/reload` trong phiên đang chạy. |
| 🐱 **Sức khỏe & pomodoro** | Vibe coding quá nhiều không tốt cho sức khỏe. Đồng hồ pomodoro tích hợp cùng chú mèo đồng hành và lời nhắc đi ngủ giúp bạn giữ cân bằng. |
| 📤 **Xuất** | Tải phiên xuống dưới dạng JSONL. Sao chép liên kết đến bất kỳ tin nhắn nào. |
| 🔔 **Thông báo** | Âm thanh và thông báo khi có phản hồi, với nhiều kiểu chuông để chọn — luôn nắm được tình hình ngay cả khi pi-web nằm ở thẻ khác. Qua HTTPS, bạn còn nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. `/remote` trong pi hiển thị mã QR để quét. |
| 🗄️ **Nhiều máy** | Dùng các phiên pi trên những máy khác của bạn từ một pi-web duy nhất, tất cả trong một thanh bên hoặc từng máy một. [Thiết lập →](install.md#use-your-other-machines) |
| 🖥️ **Chuyển giao sang terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. pi trong terminal đang mở cùng phiên sẽ hiển thị trực tiếp câu trả lời của pi-web khi nó được truyền về, còn `/refresh` lấy về các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới rồi cập nhật & khởi động lại từ menu phiên (máy tính). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [tài liệu tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn, sống ngay trên máy tính của bạn — như OpenClaw hay Hermes. [Thiết lập →](personal-assistant.md) |
| 🗣️ **Trò chuyện với pi-web** | Từ một phiên pi, hãy nói “thêm lịch chạy lúc 2 giờ sáng giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu một phiên trong ~/blog và yêu cầu nó …”, “viết điều này vào ghi chú” hoặc “chuyển sang chế độ tối” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Tài liệu tham khảo phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Vì sao pi-web ra đời | [why.md](why.md) |
| Những gì sắp ra mắt | [roadmap.md](roadmap.md) |
| Gặp trục trặc khi cài đặt? Hãy để LLM của bạn sửa — dán liên kết llm-debug.md cho nó | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính | Di động |
|---|---|
| ![Máy tính](../assets/pi-web-desktop-screenshot.png) | ![Di động](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng tình yêu và rất nhiều đêm thức khuya. Tôi tự bỏ tiền túi trả cho các gói lập trình (Claude Code, OpenCode, v.v.) để dự án này tiếp tục tiến lên. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn sẽ vô cùng ý nghĩa.

**Những cách giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp chi trả cho các công cụ làm nên dự án này
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — một chút thôi cũng đáng quý
- ⭐ **Gắn sao cho repo** — không tốn gì cả và giúp nhiều người biết đến pi-web hơn
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy gửi cho họ

Không thể tài trợ? Hoàn toàn không sao — một ngôi sao và một lượt chia sẻ đã giúp ích rất nhiều. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn lập trình vui vẻ! 🚀
