# Patakbuhin ang pi ayon sa iskedyul

Ang iskedyul ay nagpapadala ng prompt sa pi sa mga itinakdang oras, halimbawa tuwing alas-siyete, Lunes hanggang Biyernes. Bawat takbo ay bagong session na puwede mong buksan, basahin at ituloy gaya ng iba.

![Tatlong iskedyul na may mga oras at susunod na takbo, at mga button para patakbuhin, i-pause at i-edit ang bawat isa](../assets/media/schedules-dark.webp)

## Gumawa ng iskedyul

1. Piliin ang **Mga Iskedyul** sa menu ng session (**⋯**), pagkatapos ay **Bagong iskedyul**.
2. Bigyan ito ng pangalan, at isulat ang mga tagubilin para sa pi.
3. Piliin ang folder ng proyekto. Kung wala, sa home folder mo magtatrabaho ang pi.
4. Piliin kung gaano kadalas ito tatakbo, at ang time zone.

Puwede ka ring pumili ng model at antas ng pag-iisip para sa mga takbo.

| Dalas | Kailan tumatakbo |
|---|---|
| Oras-oras, Araw-araw, Mga araw ng trabaho, Lingguhan | Sa minuto o oras na pipiliin mo |
| Custom (cron) | Ayon sa cron expression na may limang field, gaya ng `0 9 1 * *` para sa 9:00 tuwing unang araw ng buwan |
| Manual lamang | Kapag na-click mo ang **Patakbuhin ngayon** |

## Sumulat ng mga tagubiling buo na kahit mag-isa

Nagsisimula ang bawat takbo nang walang anumang alaala ng nauna. Sabihin ang lahat ng kailangan ng pi:

- Gumagana: *Basahin ang calendar.md at tasks.md. Sabihin mo sa akin kung ano ang mahalaga ngayong araw, sa limang linya.*
- Hindi gumagana: *Gawin ulit ang ginawa kahapon.*

Para may maipasa mula sa isang takbo papunta sa susunod, ipasulat ito sa pi sa isang file, at ipabasa ang file na iyon sa simula.

## Tingnan kung ano ang nangyari

Nakalista sa **Mga takbo** ng isang iskedyul ang mga naging takbo nito, na may link sa bawat session. Kung hindi nakapagsimula ang isang takbo, nandoon din ang dahilan. Kapag naka-on ang [mga notification](phone.md#get-a-message-when-pi-is-done), makakatanggap ka nito kapag natapos ang isang nakaiskedyul na takbo, kahit habang ginagamit mo ang pi-web.

## Mabuting malaman

- **Kailangang tumatakbo ang pi-web sa oras na iyon.** Kung naka-off ang computer o nakahinto ang pi-web, lalaktawan ang takbo. Kung naka-sleep lang ang computer, mahuhuli ang simula ng takbo, paggising nito.
- Magagawa ng nakaiskedyul na takbo ang anumang kayang gawin ng pi sa folder na iyon, at walang nakabantay. Bigyan ito ng mga gawaing ligtas ulit-ulitin.
- Puwedeng magpasa ng trabaho ang nakaiskedyul na takbo sa ibang mga session. [Session na namamahala ng iba](manage-sessions.md)
- Kapag marami kang machine, ang iskedyul ay pag-aari ng machine kung saan mo ito ginawa at doon ito tumatakbo. Ipinapakita ng page na Mga Iskedyul ang mga iskedyul ng lahat ng machine.

## Ipagawa ito sa pi

Sa kahit anong session, puwede mong sabihin:

> Magdagdag ng iskedyul nang 2 am, oras sa Singapore, na magche-check ng backup.

Gagawin ito ng pi gamit ang [pi-web-ctl](pi-web-ctl.md).
