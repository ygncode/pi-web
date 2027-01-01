# Patakbuhin ang pi ayon sa iskedyul

Nagpapadala ang iskedyul ng prompt sa pi sa mga itinakdang oras, halimbawa tuwing alas-siyete ng umaga, Lunes hanggang Biyernes. Bawat takbo ay isang bagong session na puwede mong buksan, basahin at ipagpatuloy tulad ng iba.

![Tatlong iskedyul na may kani-kaniyang oras at susunod na takbo, at mga button para patakbuhin, i-pause at i-edit ang bawat isa](../assets/media/schedules-dark.webp)

## Gumawa ng iskedyul

1. Piliin ang **Mga Iskedyul** sa menu ng session (**⋯**), pagkatapos ay **Bagong iskedyul**. Sa mga mas lumang larawan sa mga gabay na ito, nasa itaas pa ito ng page.
2. Bigyan ito ng pangalan, at isulat ang mga tagubilin para sa pi.
3. Piliin ang folder ng proyekto. Kung wala kang pipiliin, sa home folder mo gagana ang pi.
4. Piliin kung gaano kadalas ito tatakbo, at ang time zone.

Puwede ka ring pumili ng model at antas ng pag-iisip para sa mga takbo.

| Dalas | Kailan tumatakbo |
|---|---|
| Oras-oras, Araw-araw, Mga araw ng trabaho, Lingguhan | Sa minuto o oras na pinili mo |
| Custom (cron) | Ayon sa cron expression na may limang field, tulad ng `0 9 1 * *` para sa 9:00 ng umaga sa unang araw ng bawat buwan |
| Manual lamang | Kapag na-click mo ang **Patakbuhin ngayon** |

## Sumulat ng mga tagubiling kumpleto na sa sarili

Nagsisimula ang bawat takbo nang walang anumang alaala ng nauna. Sabihin ang lahat ng kailangan ng pi:

- Gumagana: *Basahin ang calendar.md at tasks.md. Sabihin sa akin kung ano ang mahalaga ngayong araw, sa limang linya.*
- Hindi gumagana: *Gawin ang katulad ng kahapon.*

Para may mapanatili mula sa isang takbo hanggang sa susunod, ipasulat ito sa pi sa isang file, at ipabasa ang file na iyon sa simula.

## Tingnan kung ano ang nangyari

Inililista ng **Mga takbo** sa isang iskedyul ang mga takbo nito, na may link sa bawat session. Kung may takbong hindi nakapagsimula, naroon din ang dahilan. Kapag naka-on ang [mga notification](phone.md#get-a-message-when-pi-is-done), makakatanggap ka ng isa kapag natapos ang isang naka-iskedyul na takbo, kahit habang ginagamit mo ang pi-web.

## Mabuting malaman

- **Kailangang tumatakbo ang pi-web sa oras na iyon.** Kung naka-off ang computer o nakahinto ang pi-web, lalaktawan ang takbo. Kung naka-sleep lang ang computer, mahuhuli ang simula ng takbo, sa paggising nito.
- Magagawa ng naka-iskedyul na takbo ang anumang kayang gawin ng pi sa folder na iyon, at walang nagbabantay. Bigyan ito ng mga gawaing ligtas ulit-ulitin.
- Puwedeng magpasa ng trabaho sa ibang session ang isang naka-iskedyul na takbo. [Session na namamahala ng iba](manage-sessions.md)
- Kung marami kang machine, ang iskedyul ay kabilang sa machine kung saan mo ito ginawa, at doon ito tumatakbo. Ipinapakita sa page na Mga Iskedyul ang mga iskedyul ng lahat ng machine.

## Ipagawa ito sa pi

Sa anumang session, puwede mong sabihin:

> Magdagdag ng iskedyul sa alas-2 ng madaling-araw, oras sa Singapore, na nagsusuri sa backup.

Gagawin ito ng pi gamit ang [pi-web-ctl](pi-web-ctl.md).
