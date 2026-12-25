# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là giao diện web và PWA tuyệt đẹp dành cho [pi](https://pi.dev) — tác nhân AI lập trình mã nguồn mở. Nó cho phép bạn duyệt, đọc và tiếp tục các phiên pi của mình từ bất kỳ trình duyệt nào, trên mọi thiết bị, với những tính năng được chăm chút ở từng chi tiết.

**pi-web được tạo ra cho hai nhóm người:**

- 🧑‍💻 **Dành cho lập trình viên** — những người gắn bó với terminal nhưng muốn tiếp tục phiên từ điện thoại, chuyển giao sang máy chủ từ xa, hoặc theo dõi các tác vụ chạy dài từ bất cứ đâu.
- ✨ **Dành cho người không phải lập trình viên** — những người chỉ muốn một ứng dụng AI đẹp và chạy tốt. Mở lên, gõ, tận hưởng. Không terminal, không SSH, không rối rắm. Giống như những công cụ AI thân thiện nhất, nhưng có thêm quyền chọn mô hình và sự tự do của mã nguồn mở.

---

## Tại sao chọn pi-web?

Bạn đang làm việc trôi chảy với pi trong terminal. pi-web giữ nguyên đà đó khi bạn rời khỏi bàn làm việc:

- **Tiếp tục từ bất cứ đâu** — tiếp tục một phiên từ điện thoại, máy tính bảng hoặc một máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc đa phiên** — bắt đầu công việc ở một phiên trong khi xem một phiên khác đang truyền trực tiếp. Duyệt theo dự án, tìm theo tên, nhanh chóng tìm thấy thứ bạn cần.
- **Nền tảng mã nguồn mở** — pi hoàn toàn là mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị trói buộc vào một mô hình hay một hãng duy nhất. pi-web cũng là mã nguồn mở.
- **Truy cập từ xa an toàn** — xác thực bằng token được tích hợp sẵn, nên bạn có thể mở pi-web trên mạng LAN hoặc Tailscale mà không phải lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ một phiên dưới dạng bản chụp tĩnh trong GitHub Gist bí mật, hoặc tải về dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng nó →](why.md)

---

## pi-web như không gian làm việc AI cá nhân của bạn 🏠

pi-web là một PWA (Progressive Web App), nên bạn có thể **cài đặt nó như một ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần cửa hàng ứng dụng. Trên máy tính, nó mở trong cửa sổ riêng, không có thanh công cụ của trình duyệt, nên trông và cho cảm giác như một ứng dụng desktop thực thụ.

Hãy xem nó như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân nằm ngay trên máy của bạn — chỉ khác là nó có mã nguồn mở và không phụ thuộc mô hình:

- **Bạn làm chủ toàn bộ hệ thống.** Chọn bất kỳ mô hình nào, đổi bất cứ khi nào bạn thích. Chạy một mô hình cục bộ và dữ liệu của bạn không bao giờ rời khỏi máy.
- **Người không rành kỹ thuật cũng dùng được.** Thiết lập pi-web trên máy của họ, hướng dẫn cách dùng một lần là xong. Bố mẹ, người yêu, bạn bè không rành công nghệ của bạn — không terminal, không SSH, chỉ là một giao diện chat quen thuộc.
- **Một lần thiết lập, nhiều người dùng.** Cài trên máy tính của bạn và chia sẻ màn hình, hoặc mở nó trên mạng gia đình để người thân truy cập từ thiết bị của họ.

Muốn nhiều hơn là lập trình? Hãy biến nó thành một [trợ lý cá nhân](personal-assistant.md) chuyên biệt, biết bạn là ai và nằm ngay trên máy của bạn — như OpenClaw hay Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (nhấp vào biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Nó sẽ không khác gì một ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính, điện thoại hoặc máy tính bảng để có cảm giác như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp nối bất kỳ cuộc trò chuyện nào đúng chỗ bạn đã dừng — văn bản, hình ảnh, chuyển đổi mô hình và mức độ suy nghĩ, tất cả ngay từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới cho bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Truyền trực tiếp** | Xem phản hồi của pi truyền về theo thời gian thực với độ trễ ~ms. Chế độ theo dõi luôn giữ bạn ở nội dung mới nhất. |
| 🎯 **Điều hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để điều hướng phản hồi hiện tại, hoặc xếp hàng các tin nhắn (kèm hình ảnh) để gửi khi pi hoàn tất. Tin nhắn trong hàng đợi được lưu trên máy chủ, nên vẫn được gửi đi ngay cả khi bạn đóng trình duyệt. |
| ⚡ **Lệnh slash & @mention** | Gõ `/` để chọn mẫu prompt hoặc skill, hoặc `@` để tự động hoàn thành tệp hay thư mục trong dự án. `/compact` nén ngữ cảnh; thêm chỉ dẫn phía sau để cho biết bản tóm tắt cần giữ lại những gì. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, hãy trả lời bằng cách nhấp vào một lựa chọn. |
| 🌲 **Chế độ xem cây** | Điều hướng cây tin nhắn gốc của pi trong tab Outline — xem toàn bộ cấu trúc cuộc trò chuyện, nhảy đến bất kỳ nhánh nào, lọc cây và gắn nhãn cho các mục bạn muốn tìm lại. |
| 🔀 **Fork & nhân bản** | Fork một phiên từ bất kỳ tin nhắn nào để khám phá hướng đi khác mà không mất vị trí hiện tại, hoặc nhân bản toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt phiên theo dự án trong thanh bên, tìm theo tên, hoặc nhảy nhanh bằng `⌘K` — toàn bộ lịch sử phiên của bạn trong tầm mắt. Chọn dự án nào được hiển thị từ Manage Projects. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên một phiên, và lưu trữ hoặc xóa một phiên hay cả một dự án, ngay từ thanh bên. Các phiên đã lưu trữ nằm trong mục Archive cho đến khi bạn khôi phục chúng. |
| 🏷️ **Tiêu đề tự động** | Các phiên tự đặt tên. Được bật mặc định với thuật toán heuristic tích hợp sẵn miễn phí; chọn một mô hình trong Settings để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, và yêu cầu pi commit & push, mở PR nháp hoặc merge PR đó — ngay từ trình xem phiên. |
| 🧾 **Xem xét diff** | Mở diff của các thay đổi chưa commit trong cây làm việc (chia đôi hoặc hợp nhất), để lại bình luận trên từng dòng và gửi bản đánh giá cho pi. |
| 📦 **Artifacts** | Các tệp pi đã viết và những khối mã lớn, được tập hợp trong một tab ở thanh bên để đọc, sao chép hoặc tải xuống. HTML, SVG và Markdown có bản xem trước. |
| 📝 **Scratchpad** | Ghi nhanh ghi chú, việc cần làm hoặc ý tưởng chợt đến bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và bình luận bất kỳ phần nào của phiên hoặc artifact, rồi gửi ghi chú cho pi — rất hợp để review mã, góp ý hoặc đánh dấu những khoảnh khắc quan trọng. |
| 🗨️ **Chat btw** | Mở một khung chat phụ nổi để hỏi nhanh mà không làm gián đoạn phiên bạn đang mở. |
| 📊 **Mức sử dụng & ngữ cảnh** | Xem cửa sổ ngữ cảnh đã đầy đến đâu ngay từ khung soạn thảo, và số token, chi phí cùng phân tích theo từng mô hình của phiên từ menu phiên. Nhấp vào vòng tròn ngữ cảnh và chọn **Compact context** để tóm tắt các tin nhắn cũ và giải phóng chỗ trống; pi cũng tự làm việc này khi ngữ cảnh gần đầy. |
| 🗓️ **Lịch chạy** | Chạy một prompt theo lịch hẹn — hằng giờ, hằng ngày, các ngày trong tuần, hằng tuần hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy sẽ bắt đầu một phiên mới. |
| 🎨 **Giao diện & tùy chỉnh** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, hoặc các chủ đề của riêng bạn: thêm bao nhiêu tùy thích từ Settings, bằng cách thả một tệp CSS vào thư mục, hoặc nhờ pi tạo giúp. Chọn phông chữ cho giao diện, nội dung và mã cùng kích thước của chúng, và thiết lập việc có hiển thị phần suy nghĩ và lệnh gọi công cụ theo mặc định hay không — biến pi-web thành *của riêng bạn*. |
| 🎉 **Lời chúc theo mùa** | Một lời chúc ngắn vào dịp Năm Mới, hiển thị một lần rồi biến mất sau vài giây. Tắt trong Settings → Appearance. |
| 🌐 **Đa ngôn ngữ** | 14 ngôn ngữ tích hợp sẵn (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh của riêng bạn từ Settings. |
| 🔌 **Máy chủ MCP** | Thêm, sửa, tắt hoặc gỡ các máy chủ MCP toàn cục từ Settings thay vì sửa `mcp.json` bằng tay. Phiên mới sẽ tự nhận thay đổi; gửi `/reload` trong phiên đang chạy. |
| 🐱 **Sức khỏe & pomodoro** | Vibe coding quá nhiều không tốt cho sức khỏe. Đồng hồ pomodoro tích hợp sẵn với một chú mèo đồng hành và lời nhắc đi ngủ giúp bạn giữ cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải phiên về dưới dạng JSONL, hoặc chia sẻ bản chụp tĩnh dưới dạng GitHub Gist bí mật kèm liên kết xem trước `pi.dev`. Sao chép liên kết đến từng tin nhắn bất kỳ. |
| 🔔 **Thông báo** | Âm thanh và thông báo khi phản hồi đã sẵn sàng, với nhiều kiểu chuông để chọn — luôn nắm bắt tình hình ngay cả khi pi-web ở tab khác. Qua HTTPS, bạn còn nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trên tailnet của bạn qua Tailscale HTTPS, được bảo vệ bằng token. `/remote` trong pi hiển thị mã QR để quét. |
| 🗄️ **Nhiều máy** | Dùng các phiên pi trên những máy khác của bạn từ một pi-web duy nhất, và chuyển đổi giữa chúng từ phần đầu trang. [Thiết lập →](install.md#use-your-other-machines) |
| 🖥️ **Chuyển giao sang terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. Một pi trong terminal đang mở cùng phiên sẽ hiển thị câu trả lời của pi-web truyền trực tiếp, và `/refresh` kéo về các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới, rồi cập nhật & khởi động lại từ menu phiên (trên máy tính). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [tham khảo đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn, nằm ngay trên máy tính — như OpenClaw hay Hermes. [Thiết lập →](personal-assistant.md) |
| 🗣️ **Trò chuyện với pi-web** | Từ một phiên pi, hãy nói “thêm lịch chạy lúc 2 giờ sáng giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu một phiên trong ~/blog và yêu cầu nó …”, “viết điều này vào ghi chú” hoặc “chuyển sang chế độ tối” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Bảng tham khảo phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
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

**Các cách giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp chi trả cho các công cụ làm nên dự án này
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — mỗi chút đóng góp đều đáng quý
- ⭐ **Gắn sao cho repo** — không tốn gì cả mà lại giúp nhiều người biết đến pi-web hơn
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy gửi cho họ

Không thể tài trợ? Hoàn toàn không sao — một ngôi sao và một lượt chia sẻ đã giúp ích rất nhiều. Cảm ơn bạn đã ở đây. 🙏

---

Chúc bạn lập trình vui vẻ! 🚀
