# Mở pi-web từ thiết bị khác

pi-web chỉ lắng nghe trên chính máy tính của bạn. Để mở nó từ nơi khác, hãy dùng một trong các cách sau:

| Cách | Phù hợp với | HTTPS | Thông báo trên điện thoại |
|---|---|---|---|
| [Tailscale](#tailscale) (khuyên dùng) | Thiết bị của riêng bạn, ở bất cứ đâu | Có | Có |
| [Mạng ở nhà hoặc cơ quan](#your-local-network) | Xem nhanh từ phòng bên cạnh | Không | Không |
| [Đường hầm SSH](#ssh-tunnel) | Máy chủ mà bạn đã truy cập được qua SSH | Không | Không |

> Bất cứ ai mở được pi-web đều có thể khiến pi chạy lệnh trên máy tính đó. Hãy giữ bí mật mã token, và không được đưa pi-web lên internet công cộng. [Tìm hiểu thêm về bảo mật](security.md)

## Tailscale

[Tailscale](https://tailscale.com) kết nối các thiết bị của bạn trong một mạng riêng. pi-web dùng **Tailscale Serve** để có một địa chỉ HTTPS trong mạng đó, và chỉ những thiết bị trong mạng của bạn mới mở được.

1. Cài Tailscale trên cả hai thiết bị rồi đăng nhập.
2. Trong [phần cài đặt DNS của trang quản trị](https://login.tailscale.com/admin/dns), bật MagicDNS và HTTPS Certificates.
3. Trong pi, gõ `/pi-web restart`.
4. Gõ `/remote` để lấy mã để quét, hoặc `/pi-web status` để xem địa chỉ.
5. Nếu không mở được địa chỉ, hãy chạy `tailscale serve status` trong terminal. Kết quả phải có cổng 31415. Nếu không có, bạn đã bỏ sót một trong các bước trên.

Địa chỉ có dạng `https://your-computer.your-network.ts.net:31415`. pi-web thiết lập địa chỉ này mỗi lần khởi động, miễn là Tailscale đang chạy và đã đặt mã token. Trình cài đặt sẽ tạo sẵn một mã token cho bạn.

**Trên macOS**, hãy mở ứng dụng Tailscale, chấp thuận những gì nó yêu cầu và đăng nhập trước khi khởi động lại pi-web.

**Trên Linux**, `tailscale serve` có thể cần được cấp quyền. Bạn chỉ cần cấp quyền cho người dùng của mình một lần:

```bash
sudo tailscale set --operator=$USER
```

**Cổng đã bị chiếm?** Nếu Tailscale đang phục vụ thứ khác trên cổng 31415, pi-web sẽ để nguyên và ghi điều đó vào log của nó. [Đổi cổng của pi-web](configuration.md#change-the-port).

## Mạng cục bộ của bạn

Khởi động pi-web trên địa chỉ mà máy tính của bạn có trong mạng, kèm theo mã token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Sau đó mở `http://192.168.1.50:31415` trên thiết bị kia và nhập mã token.

- Nếu không có mã token, pi-web sẽ không chịu khởi động trên địa chỉ như vậy. `--insecure` tắt bước kiểm tra này. Khi đó bất cứ ai trong mạng đều có thể chạy lệnh trên máy tính của bạn, nên chỉ dùng nó để thử nghiệm.
- Kết nối không được mã hóa. Chỉ làm cách này trong mạng mà bạn tin tưởng.
- Trước tiên hãy dừng pi-web đang chạy nền bằng `/pi-web stop`.

## Đường hầm SSH

Nếu bạn truy cập được một máy tính qua SSH thì không cần gì thêm:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Khi kết nối đó còn mở, `http://127.0.0.1:31415` trên máy tính của bạn sẽ hiển thị pi-web của máy chủ. Nếu bạn chạy pi-web trên cả hai máy, hãy dùng một cổng đầu tiên khác, chẳng hạn `-L 31500:127.0.0.1:31415`.

## Mã token truy cập

Mã token nằm trong `~/.config/pi-web/env` dưới tên `PI_WEB_TOKEN`.

| Trong pi | Tác dụng |
|---|---|
| `/pi-web token` | Hiện mã token |
| `/pi-web set-token NEW` | Đổi mã token. Sau đó chạy `/pi-web restart` |

Trình duyệt chỉ hỏi mã token một lần và nhớ nó trong 30 ngày. Sau khi bạn đổi mã, mọi thiết bị đều phải nhập mã mới. Đó cũng là cách để chặn một chiếc điện thoại bị mất, không cho nó mở pi-web nữa.

Script có thể gửi mã token dưới dạng header, `Authorization: Bearer TOKEN` hoặc `X-Pi-Token: TOKEN`. Với hầu hết script, dùng [pi-web-ctl](pi-web-ctl.md) sẽ dễ hơn.
