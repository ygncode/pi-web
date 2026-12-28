# Thay đổi chủ đề, phông chữ và ngôn ngữ

Mọi thiết lập ở đây đều nằm trong **Cài đặt** (`⌘,` hoặc `Ctrl+,`) và áp dụng cho mọi trình duyệt mở pi-web này.

![Cài đặt Giao diện với chủ đề, phông chữ và cỡ chữ](../assets/media/settings-appearance-dark.webp)

## Chủ đề

pi-web có sẵn Dark, Light, Nord, Dracula và hai chủ đề theo mùa: Christmas 2026 và New Year 2027. Nhấn `⌘⇧L` hoặc `Ctrl+Shift+L` để chuyển sang chủ đề tiếp theo.

## Tạo chủ đề của riêng bạn

Cách nhanh nhất là yêu cầu pi trong bất kỳ phiên nào:

> Hãy tạo cho tôi một chủ đề pi-web giống Solarized Dark và chuyển sang dùng nó.

Để tự viết chủ đề, hãy mở **Cài đặt → Giao diện → Chủ đề của bạn** và chọn **Thêm chủ đề**. Một chủ đề là một đoạn CSS dùng để thiết lập màu sắc:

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

- Tên trong dấu ngoặc vuông phải trùng với tên của chủ đề.
- Màu nào bạn bỏ trống sẽ giữ nguyên giá trị từ chủ đề Dark. Do đó, một chủ đề sáng phải thiết lập tất cả các màu.
- Không đặt `--line-height`. Bố cục của trang phụ thuộc vào thuộc tính này.

Tất cả tên màu đều có trong [skill mà pi sử dụng](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Các chủ đề là những tệp nằm trong `~/.pi/agent/pi-web/themes`. Bạn cũng có thể tự đặt tệp `.css` vào đó; chủ đề sẽ xuất hiện ở lần tải lại trang tiếp theo.

## Phông chữ

Bạn có thể đặt ba phông chữ trong **Cài đặt → Giao diện**: cho giao diện, cho tin nhắn và cho mã nguồn. Hai mục đầu còn có thêm tùy chọn cỡ chữ. **Detect installed fonts** liệt kê các phông chữ trên máy tính của bạn ở những trình duyệt cho phép. Ở các trình duyệt khác, hãy chọn **Tùy chỉnh** và nhập tên phông chữ.

## Ngôn ngữ

pi-web hỗ trợ English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ và ລາວ. Các bản dịch được tạo bởi mô hình AI. Nếu thấy chỗ nào chưa ổn, hãy [báo cho chúng tôi](https://github.com/ygncode/pi-web/issues).

Bạn có thể thêm ngôn ngữ mới hoặc sửa từng từ trong **Cài đặt → Ngôn ngữ → Ngôn ngữ tùy chỉnh**. **Sao chép khóa tiếng Anh** sẽ cung cấp cho bạn một mẫu sẵn. Những văn bản bạn bỏ trống sẽ giữ nguyên tiếng Anh.

## Con mèo

**Mèo gác cổng** nhắc bạn nghỉ ngơi. Sau 25 phút tập trung, một con mèo sẽ che phủ trang trong 5 phút để bạn giải lao. Đến giờ đi ngủ (mặc định là 23:00), nó sẽ giục bạn đi ngủ. Bạn có thể xin thêm 5 phút một lần. Con mèo sẽ tự rời đi vào giờ thức dậy (mặc định là 7:00).

Bạn có thể đổi khung giờ hoặc tắt tính năng này trong **Cài đặt → Mèo gác cổng**. Nó chỉ che phần giao diện trang, còn pi vẫn tiếp tục làm việc ở phía sau.

## Các cài đặt khác

| Cài đặt | Vị trí |
|---|---|
| Hiển thị suy nghĩ và các lệnh gọi công cụ trong cuộc trò chuyện | Session Display |
| Ẩn các chỉ số CPU và bộ nhớ | Session Display |
| Hiệu ứng động khác bên cạnh các phiên đang chạy | Sessions List |
| Phát âm thanh khi có phản hồi | Notifications. Đặt các tệp `.mp3` của riêng bạn vào `~/.pi/agent/pi-web/assets` |
| Không hiển thị lời chúc Năm mới | Giao diện |
