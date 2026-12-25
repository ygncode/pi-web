# Chào mừng đến với pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · **Tiếng Việt** · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Đang cân nhắc dùng thử pi-web? Cứ thử đi — bạn sẽ mê ngay.**

pi-web là giao diện web đẹp mắt và PWA dành cho [pi](https://pi.dev) — tác nhân lập trình AI mã nguồn mở. Ứng dụng giúp bạn duyệt, đọc và tiếp tục các phiên pi từ bất kỳ trình duyệt nào, trên mọi thiết bị, với những tính năng được chăm chút ở mọi bước.

**pi-web dành cho hai nhóm người dùng:**

- 🧑‍💻 **Dành cho nhà phát triển** — những người làm việc chủ yếu trong terminal nhưng muốn tiếp tục phiên trên điện thoại, chuyển giao cho máy chủ từ xa hoặc theo dõi các tác vụ chạy lâu từ bất cứ đâu.
- ✨ **Dành cho người không chuyên** — những người chỉ muốn một ứng dụng AI đẹp mắt, dễ dùng. Mở lên, nhập nội dung, bắt đầu. Không terminal, không SSH, không rắc rối. Như những công cụ AI thân thiện nhất với người dùng, nhưng có quyền chọn model và sự tự do của mã nguồn mở.

---

## Vì sao chọn pi-web?

Bạn đã quen với nhịp làm việc cùng pi trong terminal. pi-web giúp bạn tiếp tục mạch công việc đó khi rời khỏi bàn làm việc:

- **Tiếp tục ở bất cứ đâu** — tiếp tục phiên từ điện thoại, máy tính bảng hoặc máy tính khác. Không SSH, không Termius — chỉ cần mở trình duyệt.
- **Không gian làm việc nhiều phiên** — bắt đầu công việc trong một phiên trong khi theo dõi phiên khác đang chạy. Duyệt theo dự án, tìm theo tên, nhanh chóng tìm thấy thứ bạn cần.
- **Nền tảng mã nguồn mở** — pi hoàn toàn là mã nguồn mở và không phụ thuộc nhà cung cấp. Bạn không bị bó buộc vào một model hay nhà cung cấp duy nhất. pi-web cũng là mã nguồn mở.
- **Truy cập từ xa an toàn** — tích hợp xác thực bằng token để bạn có thể mở truy cập trong mạng LAN hoặc Tailscale mà không phải lo lắng.
- **Chia sẻ công việc của bạn** — chia sẻ phiên dưới dạng ảnh chụp tĩnh trong GitHub Gist bí mật hoặc tải xuống dưới dạng JSONL.

> Tò mò về câu chuyện phía sau? [Đọc lý do chúng tôi xây dựng pi-web →](why.md)

---

## pi-web là không gian làm việc AI cá nhân của bạn 🏠

pi-web là PWA (Ứng dụng web tiến bộ), nên bạn có thể **cài đặt như một ứng dụng gốc** trên máy tính để bàn, laptop, điện thoại hoặc máy tính bảng — không cần cửa hàng ứng dụng. Trên máy tính để bàn, ứng dụng mở trong cửa sổ riêng, không có thanh trình duyệt, trông và hoạt động như một ứng dụng máy tính thực thụ.

Hãy xem đây như **Claude Cowork của riêng bạn** — một không gian làm việc AI cá nhân ngay trên máy — nhưng mã nguồn mở và không phụ thuộc model:

- **Bạn làm chủ toàn bộ nền tảng.** Chọn bất kỳ model nào, đổi bất cứ lúc nào. Chạy model cục bộ để dữ liệu không bao giờ rời khỏi máy của bạn.
- **Người không chuyên cũng có thể sử dụng.** Cài pi-web trên máy của họ, hướng dẫn một lần là họ có thể tự dùng. Cha mẹ, người thương, bạn bè không rành công nghệ — không terminal, không SSH, chỉ có giao diện trò chuyện quen thuộc.
- **Một lần cài đặt, nhiều người dùng.** Cài trên máy tính để bàn rồi chia sẻ màn hình, hoặc mở truy cập trong mạng gia đình để các thành viên dùng trên thiết bị của riêng họ.

Muốn làm nhiều hơn lập trình? Biến pi-web thành [trợ lý cá nhân](personal-assistant.md) chuyên dụng, hiểu bạn là ai và hoạt động ngay trên máy — như OpenClaw hoặc Hermes của riêng bạn.

> 💡 **Mẹo hay:** Cài pi-web dưới dạng PWA từ Chrome/Edge (nhấp biểu tượng cài đặt trên thanh địa chỉ) hoặc Safari (Chia sẻ → Thêm vào Dock). Ứng dụng sẽ trông y như ứng dụng gốc.

---

## Bạn có thể làm gì với pi-web

| | |
|---|---|
| 📱 **PWA** | Cài pi-web dưới dạng Progressive Web App trên máy tính để bàn, điện thoại hoặc máy tính bảng để có trải nghiệm như ứng dụng gốc. |
| 🔄 **Tiếp tục phiên** | Tiếp tục bất kỳ cuộc trò chuyện nào ngay tại nơi bạn đã dừng — văn bản, hình ảnh, chuyển đổi model và mức độ suy nghĩ, tất cả từ trình duyệt. |
| 🆕 **Bắt đầu phiên mới** | Tạo phiên mới với bất kỳ đường dẫn dự án nào, ngay từ giao diện web. |
| 📡 **Truyền trực tiếp** | Theo dõi phản hồi của pi truyền trực tiếp theo thời gian thực với độ trễ khoảng vài mili giây. Chế độ theo dõi luôn đưa bạn đến nội dung mới nhất. |
| 🎯 **Định hướng & xếp hàng** | Gửi tin nhắn tiếp theo khi pi vẫn đang làm việc để định hướng phản hồi hiện tại, hoặc xếp hàng tin nhắn (kèm hình ảnh) để gửi khi pi hoàn tất. Tin nhắn xếp hàng được lưu trên máy chủ, nên vẫn được gửi đi nếu bạn đóng trình duyệt. |
| ⚡ **Lệnh gạch chéo & @mentions** | Nhập `/` để chọn mẫu prompt hoặc skill, hoặc `@` để tự động hoàn thành tên tệp hay thư mục trong dự án. `/compact` sẽ thu gọn ngữ cảnh; thêm chỉ dẫn phía sau để nêu rõ nội dung cần giữ lại trong bản tóm tắt. |
| ❓ **Thẻ câu hỏi** | Khi pi đặt câu hỏi trắc nghiệm, hãy trả lời bằng cách nhấp vào một lựa chọn. |
| 🌲 **Chế độ xem cây** | Điều hướng cây tin nhắn nguyên bản của pi trong thẻ Outline — xem toàn bộ cấu trúc cuộc trò chuyện, chuyển đến bất kỳ nhánh nào, lọc và gắn nhãn các mục bạn muốn tìm lại. |
| 🔀 **Tách nhánh & sao chép** | Tách nhánh phiên từ bất kỳ tin nhắn nào để khám phá hướng đi khác mà không mất vị trí hiện tại, hoặc sao chép toàn bộ phiên. |
| 🔍 **Duyệt & tìm kiếm** | Duyệt phiên theo dự án trong thanh bên, tìm theo tên hoặc mở nhanh bằng `⌘K` — toàn bộ lịch sử phiên trong tầm mắt. Chọn dự án hiển thị trong Quản lý dự án. |
| 🗄️ **Đổi tên, lưu trữ & xóa** | Đổi tên phiên, lưu trữ hoặc xóa một phiên hay toàn bộ dự án ngay từ thanh bên. Các phiên đã lưu trữ nằm trong mục Lưu trữ cho đến khi bạn khôi phục. |
| 🏷️ **Tiêu đề tự động** | Phiên tự đặt tên. Mặc định bật với phương pháp ước lượng tích hợp miễn phí; chọn model trong Cài đặt để có tiêu đề thông minh hơn. |
| 🌿 **Tích hợp Git** | Xem và đổi tên nhánh hiện tại, đồng thời yêu cầu pi commit & push, mở PR nháp hoặc hợp nhất — ngay trong trình xem phiên. |
| 🧾 **Rà soát diff** | Mở diff chưa commit của cây làm việc (chia đôi hoặc thống nhất), để lại nhận xét trên từng dòng và gửi phần rà soát cho pi. |
| 📦 **Tệp đầu ra** | Các tệp pi đã tạo và những đoạn mã lớn được tập hợp trong một thẻ thanh bên để đọc, sao chép hoặc tải xuống. Có thể xem trước HTML, SVG và Markdown. |
| 📝 **Sổ ghi chú** | Ghi nhanh ghi chú, việc cần làm hoặc ý tưởng bên cạnh các phiên mà không cần chuyển ứng dụng. |
| 💬 **Chú thích** | Tô sáng và nhận xét bất kỳ phần nào trong phiên hoặc tệp đầu ra, rồi gửi ghi chú cho pi — rất hữu ích khi rà soát mã, góp ý hoặc đánh dấu những thời điểm quan trọng. |
| 🗨️ **Trò chuyện btw** | Mở cuộc trò chuyện phụ dạng cửa sổ nổi để hỏi nhanh mà không làm gián đoạn phiên hiện tại. |
| 📊 **Mức sử dụng & ngữ cảnh** | Xem mức độ đầy của cửa sổ ngữ cảnh ngay trong khung soạn thảo, cùng số token, chi phí và phân tích theo model của phiên từ menu phiên. Nhấp vào vòng tròn ngữ cảnh rồi chọn **Thu gọn ngữ cảnh** để tóm tắt tin nhắn cũ và giải phóng dung lượng; pi cũng tự làm việc này khi ngữ cảnh gần đầy. |
| 🗓️ **Lịch chạy** | Chạy prompt theo lịch — mỗi giờ, hằng ngày, các ngày trong tuần, hằng tuần hoặc theo biểu thức cron — từ trang `/schedules`. Mỗi lần chạy sẽ bắt đầu một phiên mới. |
| 🎨 **Giao diện & tùy chỉnh** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 hoặc giao diện do bạn tạo: thêm bao nhiêu tùy thích từ Cài đặt, bằng cách thả tệp CSS vào thư mục hoặc nhờ pi tạo giúp. Chọn phông chữ giao diện, nội dung và mã cùng cỡ chữ; đặt trạng thái hiển thị mặc định cho phần suy nghĩ và lệnh công cụ — để pi-web mang phong cách *của bạn*. |
| 🎉 **Lời chúc theo mùa** | Lời chúc ngắn vào dịp Năm mới, chỉ hiện một lần rồi biến mất sau vài giây. Tắt trong Cài đặt → Giao diện. |
| 🌐 **Đa ngôn ngữ** | Có sẵn 14 ngôn ngữ (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Thêm ngôn ngữ tùy chỉnh trong Cài đặt. |
| 🔌 **Máy chủ MCP** | Thêm, chỉnh sửa, tắt hoặc xóa máy chủ MCP dùng chung từ Cài đặt thay vì tự sửa `mcp.json`. Các phiên mới sẽ nhận thay đổi; gửi `/reload` trong phiên đang chạy để cập nhật. |
| 🐱 **Sức khỏe & pomodoro** | Lập trình theo cảm hứng quá nhiều không tốt cho sức khỏe. Bộ hẹn giờ pomodoro tích hợp cùng mèo đồng hành và lời nhắc nghỉ ngơi giúp bạn giữ cân bằng. |
| 📤 **Chia sẻ & xuất** | Tải phiên xuống dưới dạng JSONL hoặc chia sẻ ảnh chụp tĩnh dưới dạng GitHub Gist bí mật kèm liên kết xem trước `pi.dev`. Sao chép liên kết đến bất kỳ tin nhắn riêng lẻ nào. |
| 🔔 **Thông báo** | Có âm thanh và thông báo khi phản hồi sẵn sàng, với nhiều tiếng chuông để chọn — luôn cập nhật ngay cả khi pi-web đang ở tab khác. Qua HTTPS, bạn cũng nhận được thông báo đẩy. |
| 🌍 **Truy cập từ xa** | Truy cập pi-web từ bất kỳ thiết bị nào trong tailnet qua HTTPS của Tailscale, được bảo vệ bằng token. `/remote` trong pi sẽ hiển thị QR để quét. |
| 🖥️ **Chuyển giao cho terminal** | Sao chép lệnh `pi --session` để tiếp tục phiên trong terminal. pi chạy trong terminal trên cùng phiên sẽ hiển thị trực tiếp câu trả lời của pi-web, còn `/refresh` sẽ nạp các tin nhắn được viết từ trình duyệt. |
| ⬆️ **Cập nhật trong ứng dụng** | Kiểm tra phiên bản mới, cập nhật và khởi động lại từ menu phiên (máy tính để bàn). |
| ⌨️ **Phím tắt** | Điều hướng kiểu Vim, thao tác nhanh — [xem danh sách đầy đủ →](keyboard-shortcuts.md) |
| 🤖 **Trợ lý cá nhân** | Biến pi-web thành trợ lý AI của riêng bạn trên máy tính — như OpenClaw hoặc Hermes. [Thiết lập →](personal-assistant.md) |
| 🗣️ **Trò chuyện với pi-web** | Trong một phiên pi, hãy nói “thêm lịch lúc 2 giờ sáng theo giờ Singapore để …”, “đổi tên phiên này”, “bắt đầu phiên trong ~/blog và yêu cầu nó …”, “ghi nội dung này vào ghi chú” hoặc “chuyển sang giao diện tối” — `/skill:pi-web`. |

---

## Điều hướng nhanh

| Nếu bạn đang tìm… | Hãy đọc |
|---|---|
| Cách cài đặt, cấu hình và sử dụng pi-web | [install.md](install.md) |
| Dùng pi-web làm trợ lý cá nhân | [personal-assistant.md](personal-assistant.md) |
| Danh sách phím tắt | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Lý do pi-web ra đời | [why.md](why.md) |
| Những gì sắp ra mắt | [roadmap.md](roadmap.md) |
| Gặp sự cố cài đặt? Hãy để LLM sửa giúp — gửi cho LLM liên kết llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Ảnh chụp màn hình

| Máy tính để bàn | Điện thoại |
|---|---|
| ![Máy tính để bàn](../assets/pi-web-desktop-screenshot.png) | ![Điện thoại](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Tài trợ

pi-web được xây dựng bằng cả tâm huyết và rất nhiều đêm thức khuya. Tôi tự trả tiền cho các gói lập trình (Claude Code, OpenCode, v.v.) để tiếp tục phát triển dự án này. Nếu pi-web hữu ích với bạn, sự ủng hộ của bạn sẽ vô cùng quý giá.

**Cách giúp đỡ:**

- 💰 **[Tài trợ trên GitHub](https://github.com/sponsors/setkyar)** — giúp trang trải chi phí cho những công cụ làm nên dự án này
- ☕ **[Mời tôi một ly cà phê](https://buymeacoffee.com/setkyar)** — mọi đóng góp dù nhỏ đều có ích
- ⭐ **Đánh dấu sao cho kho mã** — không tốn gì mà giúp nhiều người biết đến pi-web hơn
- 📢 **Chia sẻ với bạn bè & gia đình** — nếu bạn biết ai đó sẽ thích pi-web, hãy giới thiệu cho họ

Không thể tài trợ ư? Không sao cả — một lượt đánh dấu sao và chia sẻ cũng đã giúp ích rất nhiều. Cảm ơn bạn đã đồng hành. 🙏

---

Chúc bạn lập trình vui vẻ! 🚀
