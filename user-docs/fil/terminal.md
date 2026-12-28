# Lumipat sa pagitan ng terminal at browser

Iisang mga session file ang ginagamit ng pi-web at ng pi sa terminal. Puwede kang magsimula sa isa at magpatuloy sa isa pa.

## Mula sa terminal papunta sa browser

I-type ang isa sa mga ito sa pi:

| Utos | Ang ginagawa nito |
|---|---|
| `/web` | Binubuksan ang session na ito sa browser. Kapag naka-SSH, ang address ang ipinapakita nito |
| `/remote` | Nagpapakita ng code na ii-scan para buksan ang session na ito sa [iyong telepono](phone.md) |

O kaya ay buksan ang pi-web at piliin ang session sa sidebar. Makikita mo ang mga bagong mensahe mula sa terminal habang dumarating ang mga ito.

## Mula sa browser papunta sa terminal

Piliin ang **Ipagpatuloy sa Terminal** sa menu ng session (**⋯**). Kokopya ito ng utos na gaya nito, kasama ang ID ng session:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Patakbuhin ito sa computer na may session, sa folder ng proyekto.

## Iisang session sa dalawa

Puwede mong iwang bukas ang isang session sa parehong lugar:

- Kapag ang pi-web ang nagpapatakbo nito, ipinapakita ng terminal ang sagot sa itaas ng input box nito habang isinusulat ito. Pagkatapos, magiging bahagi na rin ng session sa terminal ang mga mensahe.
- Kapag ang terminal ang nagpapatakbo nito, ipinapakita ng pi-web ang progreso. Ang mensaheng ipapadala mo mula sa browser ay maghihintay sa pila hanggang matapos ang pagtakbong iyon.
- Kung magpadala ka ng mensahe sa terminal habang sumasagot ang pi-web, pananatilihin ng pi ang text mo sa editor at pahihintayin ka. Sa ganitong paraan, hindi nagkakapatungan ang sinusulat ng dalawa.

Nilo-load ng `/refresh` sa pi ang mga mensahe mula sa browser nang mano-mano, sakaling kailanganin mo.

Para i-off ang live na sagot sa terminal, gamitin ang **Mga Setting → Iba pang opsyon sa machine → Ipakita nang live ang mga pagtakbo ng pi-web sa terminal**, o simulan ang pi nang may `--no-pi-web-live`.

## Pamahalaan ang pi-web mula sa pi

Ipinapakita ng `/pi-web` kung tumatakbo ang pi-web, at ang mga address nito. Mayroon itong mga subcommand na ito:

| Utos | Ang ginagawa nito |
|---|---|
| `/pi-web status` | Ipinapakita ang status at ang mga address, kasama ang token |
| `/pi-web start`, `stop`, `restart` | Sinisimulan, pinahihinto o nire-restart ang pi-web |
| `/pi-web update` | Ini-install ang pinakabagong bersyon at nagre-restart |
| `/pi-web token` | Ipinapakita ang access token |
| `/pi-web set-token TOKEN` | Pinapalitan ito, pagkatapos ng restart |
| `/pi-web version`, `path` | Ipinapakita ang bersyon, o kung nasaan ang program |
| `/pi-web remote` | Katulad ng `/remote` |
