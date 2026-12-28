# Patakbuhin ang pi ayon sa iskedyul

Nagpapadala ang isang iskedyul ng prompt sa pi sa mga nakatakdang oras, halimbawa tuwing araw ng trabaho nang alas-siyete. Bawat takbo ay bagong session na puwede mong buksan, basahin at ituloy gaya ng iba.

![Tatlong iskedyul kasama ang mga oras nila at ang susunod na takbo, at mga button para patakbuhin, i-pause at i-edit ang bawat isa](../assets/media/schedules-dark.webp)

## Gumawa ng iskedyul

1. Buksan ang **Mga Iskedyul** sa itaas ng page at piliin ang **Bagong iskedyul**.
2. Bigyan ito ng pangalan, at isulat ang mga tagubilin para sa pi.
3. Piliin ang folder ng proyekto. Kung wala, sa iyong home folder magtatrabaho ang pi.
4. Piliin kung gaano kadalas ito tatakbo, at ang time zone.

Puwede ka ring pumili ng model at antas ng pag-iisip para sa mga takbo.

| Dalas | Tumatakbo |
|---|---|
| Oras-oras, Araw-araw, Mga araw ng trabaho, Lingguhan | Sa minuto o oras na pipiliin mo |
| Custom (cron) | Ayon sa cron expression na may limang field, gaya ng `0 9 1 * *` para sa 9:00 tuwing unang araw ng bawat buwan |
| Manual lamang | Kapag na-click mo ang **Patakbuhin ngayon** |

## Sumulat ng mga tagubiling buo na kahit mag-isa

Nagsisimula ang bawat takbo nang walang anumang alaala ng nauna. Sabihin ang lahat ng kailangan ng pi:

- Gumagana: *Basahin ang calendar.md at tasks.md. Sabihin sa akin kung ano ang mahalaga ngayong araw, sa limang linya.*
- Hindi gumagana: *Gawin ulit ang ginawa kahapon.*

Para may maitabi mula sa isang takbo papunta sa susunod, ipasulat ito sa pi sa isang file, at ipabasa ang file na iyon sa simula.

## Tingnan kung ano ang nangyari

Nakalista sa **Mga takbo** ng isang iskedyul ang mga naging takbo nito, na may link sa bawat session. Kung hindi nakapagsimula ang isang takbo, naroon din ang dahilan. Kapag naka-on ang [mga notification](phone.md#get-a-message-when-pi-is-done), makakatanggap ka ng isa kapag natapos na ang isang naka-iskedyul na takbo.

## Mabuting malaman

- **Dapat tumatakbo ang pi-web sa oras na iyon.** Kung nakapatay ang computer o nakahinto ang pi-web, nilalaktawan ang takbo. Kung naka-sleep lang ang computer, mahuhuli ang simula ng takbo, paggising nito.
- Magagawa ng isang naka-iskedyul na takbo ang anumang magagawa ng pi sa folder na iyon, at walang nakabantay. Bigyan ito ng mga gawaing ligtas ulit-ulitin.
- Puwedeng magpasa ng trabaho sa ibang mga session ang isang naka-iskedyul na takbo. [Session na namamahala ng iba](manage-sessions.md)
- Kung marami kang machine, ang iskedyul ay pag-aari ng machine kung saan mo ito ginawa at doon ito tumatakbo. Ipinapakita ng page na Mga Iskedyul ang mga iskedyul ng lahat ng machine.

## Ipagawa ito sa pi

Sa kahit anong session, puwede mong sabihin:

> Magdagdag ng iskedyul nang alas-2 ng madaling-araw, oras sa Singapore, na titingin sa backup.

Ginagawa ito ng pi gamit ang [pi-web-ctl](pi-web-ctl.md).
