# Đổi chủ đề, phông chữ và ngôn ngữ

Mọi thứ ở đây đều nằm trong **Cài đặt** (`⌘,` hoặc `Ctrl+,`). Các thiết lập này áp dụng cho mọi trình duyệt mở pi-web này.

![Cài đặt giao diện với chủ đề, phông chữ và cỡ chữ](../assets/media/settings-appearance-dark.webp)

## Chủ đề

pi-web có Dark, Light, Nord, Dracula và hai chủ đề theo mùa: Christmas 2026 và New Year 2027. Dark, Light, Nord và Dracula có diện mạo mới trong beta.64: cuộc trò chuyện nổi bật hơn, các bảng bên dịu hơn, và mỗi chủ đề có phông chữ riêng. `⌘⇧L` hoặc `Ctrl+Shift+L` chuyển sang chủ đề tiếp theo.

![Cùng một phiên trong Dark, Light, Nord và Dracula](../assets/media/themes-dark.webp)

## Tự tạo chủ đề

Cách nhanh nhất là nhờ pi trong bất kỳ phiên nào:

> Tạo cho tôi một chủ đề pi-web trông giống Solarized Dark rồi chuyển sang chủ đề đó.

Nếu muốn tự viết, hãy mở **Cài đặt → Giao diện → Chủ đề của bạn** và chọn **Thêm chủ đề**. Chủ đề là một đoạn CSS dùng để đặt màu:

```css
[data-theme="forest"] {
  --body-bg: #10160f;
  --surface: #151d14;
  --surface-2: #1c261a;
  --text: #e4ebe0;
  --text-soft: #b9c6b3;
  --muted: #87967f;
  --dim: #2a3727;
  --accent: #9fcf83;
  --border-accent: #9fcf83;
  --userMessageBg: #22301f;
}
```

- Tên trong ngoặc phải là tên của chủ đề.
- Màu nào bạn bỏ qua sẽ giữ giá trị tối mặc định. Vì vậy, chủ đề sáng phải đặt tất cả các màu.
- Không được đặt `--line-height`. Bố cục phụ thuộc vào giá trị này.

Tên của tất cả các màu có trong [skill mà pi dùng](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Chủ đề là các tệp trong `~/.pi/agent/pi-web/themes`. Bạn cũng có thể tự đặt một tệp `.css` vào đó; nó sẽ xuất hiện vào lần tải trang tiếp theo.

## Phông chữ

Bạn có thể đặt ba phông chữ trong **Cài đặt → Giao diện**: cho giao diện, cho tin nhắn và cho mã. Mặc định là **Theo chủ đề**. Phông chữ bạn tự chọn sẽ được dùng trong mọi chủ đề. Hai loại đầu còn có tùy chọn cỡ chữ. **Detect installed fonts** liệt kê các phông chữ trên máy tính của bạn, nếu trình duyệt cho phép. Với các trình duyệt khác, hãy chọn **Tùy chỉnh** rồi nhập tên phông chữ.

## Ngôn ngữ

pi-web hỗ trợ English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ và ລາວ. Các bản dịch do một mô hình AI thực hiện. Nếu thấy chỗ nào nghe không ổn, [hãy cho chúng tôi biết](https://github.com/ygncode/pi-web/issues).

Bạn có thể thêm ngôn ngữ hoặc sửa từng từ trong **Cài đặt → Ngôn ngữ → Ngôn ngữ tùy chỉnh**. **Sao chép khóa tiếng Anh** cung cấp cho bạn một bản mẫu. Những đoạn chữ bạn bỏ qua vẫn giữ tiếng Anh.

## Con mèo

**Mèo gác cổng** nhắc bạn nghỉ ngơi. Sau 25 phút tập trung, một con mèo che trang để bạn nghỉ 5 phút. Đến giờ đi ngủ, mặc định là 23:00, mèo sẽ bắt bạn đi ngủ. Bạn có thể xin thêm năm phút một lần. Con mèo tự rời đi vào giờ thức dậy, mặc định là 7:00.

Bạn có thể đổi giờ hoặc tắt tính năng này trong **Cài đặt → Mèo gác cổng**. Mèo chỉ che trang. pi vẫn tiếp tục làm việc phía sau.

## Các cài đặt khác

| Cài đặt | Vị trí |
|---|---|
| Hiện suy nghĩ và lệnh gọi công cụ trong cuộc trò chuyện | Session Display |
| Ẩn số liệu CPU và bộ nhớ | Session Display |
| Đặt con trỏ vào ô nhập tin nhắn khi mở một phiên trên điện thoại hoặc máy tính bảng | Session Display |
| Một hiệu ứng động khác bên cạnh các phiên đang chạy | Sessions List |
| Âm thanh khi câu trả lời đã sẵn sàng | Notifications. Đặt các tệp `.mp3` của riêng bạn vào `~/.pi/agent/pi-web/assets` |
| Không hiện lời chúc vào dịp Năm mới | Giao diện |
