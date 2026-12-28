# Magpalipat-lipat sa terminal at browser

Parehong mga session file ang ginagamit ng pi-web at ng pi sa terminal. Maaari kang magsimula sa isa at magpatuloy sa kabila.

## Mula sa terminal patungong browser

I-type ang isa sa mga ito sa pi:

| Command | Ginagawa nito |
|---|---|
| `/web` | Binubuksan ang session na ito sa browser. Kapag gamit ang SSH, ang address ang ipinapakita sa halip |
| `/remote` | Nagpapakita ng code na i-scan para buksan ang session na ito sa [iyong telepono](phone.md) |

O buksan ang pi-web at piliin ang session sa sidebar. Makikita mo agad ang mga bagong mensahe mula sa terminal habang dumarating ang mga ito.

## Mula sa browser patungong terminal

Piliin ang **Ipagpatuloy sa Terminal** sa menu ng session (**⋯**). Kokopyahin nito ang isang command na tulad nito, kasama ang ID ng session:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Patakbuhin ito sa computer kung saan nandoon ang session, sa loob ng folder ng proyekto.

## Ang parehong session sa dalawa

Maaari mong iwang nakabukas ang isang session sa parehong lugar:

- Kapag pinapatakbo ito ng pi-web, ipinapakita ng terminal ang sagot sa itaas ng input box nito habang isinusulat ito. Pagkatapos, magiging bahagi na rin ng terminal session ang mga mensahe.
- Kapag pinapatakbo ito ng terminal, ipinapakita ng pi-web ang progreso. Maghihintay sa pila ang mensaheng ipapadala mo mula sa browser hanggang matapos ang pagpapatakbong iyon.
- Kung magpapadala ka ng mensahe sa terminal habang sumasagot ang pi-web, pananatilihin ng pi ang iyong text sa editor at sasabihang maghintay ka muna. Sa ganitong paraan, hindi magpapatong ang dalawa.

Mano-manong nilo-load ng `/refresh` sa pi ang mga mensahe mula sa browser, kung sakaling kailanganin mo ito.

Para i-off ang live na sagot sa terminal, gamitin ang **Mga Setting → Iba pang opsyon sa machine → Ipakita nang live ang mga pagtakbo ng pi-web sa terminal**, o simulan ang pi gamit ang `--no-pi-web-live`.

## Pamahalaan ang pi-web mula sa pi

Ipinapakita ng `/pi-web` kung gumagana ang pi-web, pati ang mga address nito. Mayroon itong mga subcommand na ito:

| Command | Ginagawa nito |
|---|---|
| `/pi-web status` | Ipinapakita ang status at mga address, kasama ang token |
| `/pi-web start`, `stop`, `restart` | Sinisimulan, itinitigil, o nire-restart ang pi-web |
| `/pi-web install` | Ini-install ang program kung hindi ito na-install ng npm, o kung mas luma ito kaysa sa package. [Kailan mo ito kailangan](install.md#with-npm-12) |
| `/pi-web update` | Ini-install ang pinakabagong bersyon at nagre-restart |
| `/pi-web uninstall` | Nagtatanong muna, pagkatapos ay inaalis ang pi-web. [Ano ang pinapanatili nito](install.md#uninstall) |
| `/pi-web token` | Ipinapakita ang access token |
| `/pi-web set-token TOKEN` | Pinapalitan ito, pagkatapos ng restart |
| `/pi-web version`, `path` | Ipinapakita ang bersyon, o kung nasaan ang program |
| `/pi-web remote` | Kapareho ng `/remote` |
