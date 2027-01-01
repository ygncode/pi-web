# Thay đổi chủ đề, phông chữ và ngôn ngữ

Mọi thứ ở đây đều nằm trong **Cài đặt** (`⌘,` hoặc `Ctrl+,`). Các thiết lập này áp dụng cho mọi trình duyệt mở pi-web này.

![Phần cài đặt giao diện với chủ đề, phông chữ và cỡ chữ](../assets/media/settings-appearance-dark.webp)

## Chủ đề

pi-web có Dark, Light, Nord, Dracula và hai chủ đề theo mùa: Christmas 2026 và New Year 2027. Nhấn `⌘⇧L` hoặc `Ctrl+Shift+L` để chuyển sang chủ đề tiếp theo.

## Tạo chủ đề của riêng bạn

Cách nhanh nhất là nhờ pi trong bất kỳ phiên nào:

> Tạo cho tôi một chủ đề pi-web trông giống Solarized Dark rồi chuyển sang chủ đề đó.

Để tự viết, hãy mở **Cài đặt → Giao diện → Chủ đề của bạn** và chọn **Thêm chủ đề**. Chủ đề là một đoạn CSS dùng để đặt màu:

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
- Màu nào bạn bỏ qua sẽ giữ giá trị của chủ đề Dark. Vì vậy, chủ đề sáng phải đặt tất cả các màu.
- Không được đặt `--line-height`. Bố cục phụ thuộc vào giá trị này.

Tên của tất cả các màu có trong [skill mà pi sử dụng](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Các chủ đề là những tệp trong `~/.pi/agent/pi-web/themes`. Bạn cũng có thể tự đặt một tệp `.css` vào đó; chủ đề sẽ xuất hiện ở lần tải trang tiếp theo.

## Phông chữ

Bạn có thể đặt ba phông chữ trong **Cài đặt → Giao diện**: cho giao diện, cho tin nhắn và cho mã. Hai phông đầu còn có thể chỉnh cỡ chữ. **Detect installed fonts** liệt kê các phông chữ có trên máy tính của bạn, với những trình duyệt cho phép việc này. Với các trình duyệt khác, hãy chọn **Tùy chỉnh** rồi nhập tên phông chữ.

## Ngôn ngữ

pi-web hỗ trợ English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ và ລາວ. Các bản dịch do một mô hình AI thực hiện. Nếu có chỗ nào nghe không ổn, hãy [báo cho chúng tôi](https://github.com/ygncode/pi-web/issues).

Bạn có thể thêm ngôn ngữ hoặc sửa từng từ trong **Cài đặt → Ngôn ngữ → Ngôn ngữ tùy chỉnh**. **Sao chép khóa tiếng Anh** sẽ cho bạn một bản mẫu. Những đoạn văn bản bạn bỏ qua sẽ vẫn là tiếng Anh.

## Con mèo

**Mèo gác cổng** nhắc bạn nghỉ ngơi. Sau 25 phút tập trung, một con mèo sẽ che kín trang trong 5 phút nghỉ. Đến giờ đi ngủ, mặc định là 23:00, nó sẽ giục bạn đi ngủ. Bạn có thể xin thêm năm phút, nhưng chỉ một lần. Con mèo sẽ tự rời đi vào giờ thức dậy, mặc định là 7:00.

Bạn có thể đổi các mốc thời gian hoặc tắt tính năng này trong **Cài đặt → Mèo gác cổng**. Con mèo chỉ che trang. pi vẫn tiếp tục làm việc phía sau.

## Các cài đặt khác

| Cài đặt | Vị trí |
|---|---|
| Hiển thị suy nghĩ và các lệnh gọi công cụ trong cuộc trò chuyện | Session Display |
| Ẩn số liệu CPU và bộ nhớ | Session Display |
| Đặt con trỏ vào ô nhập tin nhắn khi mở một phiên trên điện thoại hoặc máy tính bảng | Session Display |
| Đổi hiệu ứng động bên cạnh các phiên đang chạy | Sessions List |
| Phát âm thanh khi có câu trả lời | Notifications. Đặt các tệp `.mp3` của riêng bạn vào `~/.pi/agent/pi-web/assets` |
| Không hiện lời chúc vào dịp năm mới | Giao diện |
