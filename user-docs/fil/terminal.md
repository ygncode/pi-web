# Lumipat sa pagitan ng terminal at browser

Iisang session file ang ginagamit ng pi-web at ng pi sa terminal. Puwede kang magsimula sa isa at magpatuloy sa kabila.

> Naghahanap ng shell sa loob ng pi-web? Tingnan ang [Gumamit ng terminal sa browser](browser-terminal.md).

## Mula sa terminal papunta sa browser

I-type ang isa sa mga ito sa pi:

| Command | Ano ang ginagawa nito |
|---|---|
| `/web` | Binubuksan ang session na ito sa browser. Kapag naka-SSH, ipinapakita na lang nito ang address |
| `/remote` | Nagpapakita ng code na i-scan para mabuksan ang session na ito sa [iyong phone](phone.md) |

O buksan ang pi-web at piliin ang session sa sidebar. Makikita mo ang mga bagong mensahe mula sa terminal habang dumarating ang mga ito.

## Mula sa browser papunta sa terminal

Piliin ang **Ipagpatuloy sa Terminal** sa menu ng session (**⋯**). Kinokopya nito ang isang command na tulad nito, kasama ang ID ng session:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Patakbuhin ito sa computer kung nasaan ang session, sa folder ng proyekto.

## Parehong session sa dalawang lugar

Puwede mong iwang bukas ang isang session sa parehong lugar:

- Kapag ang pi-web ang nagpapatakbo nito, ipinapakita ng terminal ang sagot sa itaas ng input box nito habang isinusulat ang sagot. Pagkatapos, bahagi na rin ng session sa terminal ang mga mensahe.
- Kapag ang terminal ang nagpapatakbo nito, ipinapakita ng pi-web ang progreso. Ang mensaheng ipinadala mo mula sa browser ay maghihintay sa pila hanggang matapos ang pagtakbong iyon.
- Kung magpapadala ka ng mensahe sa terminal habang sumasagot ang pi-web, pananatilihin ng pi ang text mo sa editor at hihilingin nitong maghintay ka. Sa ganitong paraan, hindi nila napapatungan ang isinusulat ng isa't isa.

Kung sakaling kailanganin mo, manu-manong nilo-load ng `/refresh` sa pi ang mga mensahe mula sa browser.

Para i-off ang live na sagot sa terminal, gamitin ang **Mga Setting → Iba pang opsyon sa machine → Ipakita nang live ang mga pagtakbo ng pi-web sa terminal**, o simulan ang pi nang may `--no-pi-web-live`.

## Pamahalaan ang pi-web mula sa pi

Ipinapakita ng `/pi-web` kung tumatakbo ang pi-web, at ang mga address nito. Mayroon itong mga subcommand na ito:

| Command | Ano ang ginagawa nito |
|---|---|
| `/pi-web status` | Ipinapakita ang status at ang mga address, kasama ang token |
| `/pi-web start`, `stop`, `restart` | Sinisimulan, inihihinto o nire-restart ang pi-web |
| `/pi-web install` | Ini-install ang program kung hindi ito na-install ng npm, o kung mas luma ito kaysa sa package. [Kailan mo ito kailangan](install.md#with-npm-12) |
| `/pi-web update` | Ini-install ang pinakabagong bersyon at nagre-restart, nang hindi muna nagtatanong |
| `/pi-web uninstall` | Nagtatanong muna, saka inaalis ang pi-web. [Ano ang itinitira nito](install.md#uninstall) |
| `/pi-web token` | Ipinapakita ang access token |
| `/pi-web set-token TOKEN` | Pinapalitan ang token, pagkatapos ng restart |
| `/pi-web version`, `path` | Ipinapakita ang bersyon, o kung nasaan ang program |
| `/pi-web remote` | Kapareho ng `/remote` |
