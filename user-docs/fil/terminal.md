# Lumipat sa pagitan ng terminal at browser

Parehong session file ang ginagamit ng pi-web at ng pi sa terminal. Puwede kang magsimula sa isa at magpatuloy sa kabila.

## Mula sa terminal papunta sa browser

I-type ang isa sa mga ito sa pi:

| Utos | Ano ang ginagawa |
|---|---|
| `/web` | Binubuksan ang session na ito sa browser. Kapag naka-SSH, ipinapakita nito ang address sa halip |
| `/remote` | Nagpapakita ng code na i-scan para buksan ang session na ito sa [iyong phone](phone.md) |

O kaya, buksan ang pi-web at piliin ang session sa sidebar. Makikita mo ang mga bagong mensahe mula sa terminal habang dumarating ang mga ito.

## Mula sa browser papunta sa terminal

Piliin ang **Ipagpatuloy sa Terminal** sa menu ng session (**⋯**). Kinokopya nito ang isang utos na tulad nito, kasama ang ID ng session:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Patakbuhin ito sa computer na may session, sa folder ng proyekto.

## Iisang session sa dalawa

Puwede mong iwang bukas ang session sa dalawang lugar:

- Kapag pi-web ang nagpapatakbo nito, ipinapakita ng terminal ang sagot sa itaas ng input box habang isinusulat ito. Pagkatapos, magiging bahagi rin ng session sa terminal ang mga mensahe.
- Kapag ang terminal ang nagpapatakbo nito, ipinapakita ng pi-web ang progreso. Ang mensaheng ipapadala mo mula sa browser ay maghihintay sa pila hanggang matapos ang pagtakbong iyon.
- Kung magpadala ka ng mensahe sa terminal habang sumasagot ang pi-web, pananatilihin ng pi ang iyong teksto sa editor at hihilingin kang maghintay. Sa ganitong paraan, hindi mapapatungan ng isa ang isinusulat ng isa.

Nilo-load ng `/refresh` sa pi ang mga mensahe mula sa browser nang mano-mano, sakaling kailanganin mo.

Para i-off ang live na sagot sa terminal, gamitin ang **Mga Setting → Iba pang opsyon sa machine → Ipakita nang live ang mga pagtakbo ng pi-web sa terminal**, o simulan ang pi gamit ang `--no-pi-web-live`.

## Pamahalaan ang pi-web mula sa pi

Ipinapakita ng `/pi-web` kung tumatakbo ang pi-web, at ang mga address nito. May mga subcommand ito:

| Utos | Ano ang ginagawa |
|---|---|
| `/pi-web status` | Ipinapakita ang status at ang mga address, kasama ang token |
| `/pi-web start`, `stop`, `restart` | Sinisimulan, ihinihinto o nire-restart ang pi-web |
| `/pi-web update` | Ini-install ang pinakabagong bersiyon at nagre-restart |
| `/pi-web token` | Ipinapakita ang access token |
| `/pi-web set-token TOKEN` | Pinapalitan ang token, pagkatapos ng restart |
| `/pi-web version`, `path` | Ipinapakita ang bersiyon, o kung nasaan ang program |
| `/pi-web remote` | Kapareho ng `/remote` |
