# Lumipat sa pagitan ng terminal at browser

Iisang session file ang ginagamit ng pi-web at ng pi sa terminal. Puwede kang magsimula sa isa at ituloy sa kabila.

## Mula terminal papunta sa browser

I-type ang isa sa mga ito sa pi:

| Command | Ginagawa nito |
|---|---|
| `/web` | Binubuksan ang session na ito sa browser. Kapag naka-SSH, ipinapakita na lang ang address |
| `/remote` | Nagpapakita ng code na puwedeng i-scan para buksan ang session na ito sa [phone mo](phone.md) |

O buksan ang pi-web at piliin ang session sa sidebar. Lumalabas ang mga bagong mensahe mula sa terminal habang dumarating.

## Mula browser papunta sa terminal

Piliin ang **Ipagpatuloy sa Terminal** sa menu ng session (**⋯**). Kokopyahin nito ang isang command na gaya nito, kasama ang ID ng session:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Patakbuhin ito sa computer kung nasaan ang session, sa folder ng proyekto.

## Iisang session sa dalawa

Puwede mong iwang bukas ang isang session sa dalawang lugar:

- Kapag pi-web ang nagpapatakbo, lumalabas ang sagot sa terminal sa itaas ng input box habang isinusulat ito. Pagkatapos, bahagi na rin ng terminal session ang mga mensahe.
- Kapag terminal ang nagpapatakbo, ipinapakita ng pi-web ang progreso. Ang mensaheng ipapadala mo mula sa browser ay maghihintay sa pila hanggang matapos ang pagtakbong iyon.
- Kapag nagpadala ka ng mensahe sa terminal habang sumasagot ang pi-web, itatago ng pi ang text mo sa editor at pahihintayin ka. Sa ganitong paraan, hindi nagkakapatungan ang sinusulat ng dalawa.

Nilo-load ng `/refresh` sa pi ang mga mensahe mula sa browser nang mano-mano, sakaling kailanganin mo.

Para i-off ang live na sagot sa terminal, gamitin ang **Mga Setting → Iba pang opsyon sa machine → Ipakita nang live ang mga pagtakbo ng pi-web sa terminal**, o simulan ang pi gamit ang `--no-pi-web-live`.

## Pamahalaan ang pi-web mula sa pi

Ipinapakita ng `/pi-web` kung tumatakbo ang pi-web, pati ang mga address nito. Ito ang mga subcommand:

| Command | Ginagawa nito |
|---|---|
| `/pi-web status` | Ipinapakita ang status at ang mga address, kasama ang token |
| `/pi-web start`, `stop`, `restart` | Sinisimulan, itinitigil o nire-restart ang pi-web |
| `/pi-web update` | Ini-install ang pinakabagong bersyon at nagre-restart |
| `/pi-web token` | Ipinapakita ang access token |
| `/pi-web set-token TOKEN` | Pinapalitan ito, pagkatapos ng restart |
| `/pi-web version`, `path` | Ipinapakita ang bersyon, o kung nasaan ang program |
| `/pi-web remote` | Kapareho ng `/remote` |
