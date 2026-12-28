# Patakbuhin ang pi ayon sa iskedyul

Ang iskedyul ay nagpapadala ng prompt sa pi sa mga itinakdang oras, halimbawa, tuwing Lunes hanggang Biyernes nang alas-siyete. Bawat takbo ay isang bagong session na mabubuksan, mababasa at maitutuloy mo gaya ng iba.

![Tatlong iskedyul na may mga oras at susunod na takbo, at mga button para patakbuhin, i-pause at i-edit ang bawat isa](../assets/media/schedules-dark.webp)

## Gumawa ng iskedyul

1. Buksan ang **Mga Iskedyul** sa itaas ng page at piliin ang **Bagong iskedyul**.
2. Bigyan ito ng pangalan, at isulat ang mga tagubilin para sa pi.
3. Piliin ang folder ng proyekto. Kapag wala, sa home folder mo magtatrabaho ang pi.
4. Piliin kung gaano ito kadalas tatakbo, at ang time zone.

Puwede ka ring pumili ng model at antas ng pag-iisip para sa mga takbo.

| Dalas | Kailan tumatakbo |
|---|---|
| Hourly, Daily, Weekdays, Weekly | Sa minuto o oras na pipiliin mo |
| Custom | Ayon sa cron expression na may limang field, gaya ng `0 9 1 * *` para sa 9:00 sa unang araw ng bawat buwan |
| Manual only | Kapag na-click mo ang **Patakbuhin ngayon** |

## Sumulat ng mga tagubiling buo na kahit mag-isa

Walang naaalala ang bawat takbo mula sa nauna. Sabihin ang lahat ng kailangan ng pi:

- Gumagana: *Basahin ang calendar.md at tasks.md. Sabihin sa akin sa limang linya kung ano ang mahalaga ngayong araw.*
- Hindi gumagana: *Gawin ulit ang ginawa kahapon.*

Para may maipasa mula sa isang takbo papunta sa susunod, sabihan ang pi na isulat ito sa isang file, at basahin ang file na iyon sa simula.

## Tingnan kung ano ang nangyari

Nakalista sa **Mga takbo** ng isang iskedyul ang mga naging takbo nito, na may link sa bawat session. Kung hindi nakapagsimula ang isang takbo, naroon din ang dahilan. Kapag naka-on ang [mga notification](phone.md#get-a-message-when-pi-is-done), makakatanggap ka nito kapag tapos na ang naka-iskedyul na takbo.

## Mabuting malaman

- **Kailangang tumatakbo ang pi-web sa oras na iyon.** Kung nakapatay ang computer o nakahinto ang pi-web, lalaktawan ang takbo. Kung naka-sleep lang ang computer, mahuhuli ang simula ng takbo, pagkagising nito.
- Magagawa ng naka-iskedyul na takbo ang anumang kayang gawin ng pi sa folder na iyon, at walang nagbabantay. Bigyan ito ng mga gawaing ligtas ulit-ulitin.
- Puwedeng ipasa ng naka-iskedyul na takbo ang trabaho sa ibang mga session. [Isang session ang namamahala sa iba](manage-sessions.md)
- Kapag marami kang machine, ang iskedyul ay pag-aari ng machine kung saan mo ito ginawa at doon ito tumatakbo. Ipinapakita ng page na Mga Iskedyul ang mga iskedyul ng lahat ng machine.

## Ipagawa ito sa pi

Sa kahit anong session, puwede mong sabihin:

> Magdagdag ng iskedyul nang 2 am, oras sa Singapore, na nagche-check ng backup.

Gagawin ito ng pi gamit ang [pi-web-ctl](pi-web-ctl.md).
