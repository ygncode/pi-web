# Gumamit ng terminal sa browser

May totoong terminal ang pi-web, sa ibaba ng chat. Gamitin ito para tumingin ng isang bagay nang ikaw mismo, magsimula ng dev server o mag-type ng password, nang hindi umaalis sa page.

> **Magagamit ng lahat ng nakakagamit ng iyong pi-web ang terminal,** nang may mga karapatan mo sa computer na iyon. Hindi saklaw nito ang mga limitasyong itinakda mo sa loob ng pi. [Higit pa tungkol dito](security.md#the-terminal-and-commands)

## Buksan ito

- **Sa computer o sa tablet na nakapahiga:** i-click ang button na **>_** sa itaas, o pindutin ang `` Ctrl+` ``, pati sa Mac.
- **Sa telepono o sa tablet na nakatayo:** piliin ang **Terminal** sa menu ng session (**⋯**). Pupunuin nito ang screen.

Nagsisimula ang unang shell kapag binuksan mo ang terminal, sa folder ng session. Ito ang shell na karaniwan mong ginagamit, o PowerShell sa Windows.

| Para | Gawin ito |
|---|---|
| Magbukas ng isa pang shell | I-click ang **+**. Hanggang 8 ang puwedeng tumakbo nang sabay-sabay |
| Pataasin ang panel | I-drag ang itaas na gilid nito, o i-click ang **Buong laki** |
| Itago ang panel | I-click ang arrow sa kanan, o ang **✕** sa telepono. Patuloy na tatakbo ang mga shell |
| Tapusin ang isang shell | I-click ang basurahan, o i-type ang `exit`. Sa telepono, nasa menu na **⋯** ang **Tapusin ang terminal** |

Gumagana ang pagkopya at pag-paste gaya ng sa ibang terminal. Sa Linux at Windows, kumokopya ang `Ctrl+C` kung may napiling text, at pinapahinto nito ang program kung wala.

Sa touch screen, may mga dagdag na key para sa Esc, Tab, Ctrl, Alt at mga arrow, at mga button para kumopya at mag-paste. Ipinapakita ng button na pangkopya ang output bilang text, para mapili mo ang isang bahagi nito.

## Magpakita ng isang bagay sa pi

Hindi nakikita ng pi ang terminal. Para may ipakita rito, piliin ang text at piliin ang **Idagdag sa chat**. Mapupunta ito sa kahon ng mensahe bilang quote, at maisusulat mo ang iyong tanong sa ibaba nito.

Para magpatakbo ng iisang command at makuha ang output sa chat, i-type na lang ang [`!` at ang command](chat.md#run-a-command-yourself) sa kahon ng mensahe.

## Gaano katagal tumatakbo ang shell

Patuloy na tumatakbo ang shell kapag itinago mo ang panel, isinara ang page o nawalan ng koneksyon. Bumalik ka mamaya, kahit mula sa ibang device, at naroon pa rin ito kasama ang pinakahuling output nito. Pinaghahatian ng lahat ng session sa iisang folder ang mga shell nila.

Natatapos ang shell kapag

- tinapos mo ito, o nag-type ka ng `exit`
- huminto, nag-restart o nag-update ang pi-web. Sinasabi ng [window ng pag-update](install.md#update) kung ilan ang nakabukas
- in-off mo ang terminal

## I-off ito

Naka-on ang terminal bilang default. Walang shell na magsisimula hangga't walang nagbubukas nito. Para i-off ito, buksan ang **Mga Setting → Terminal**. Tatapusin din nito ang lahat ng nakabukas na shell.

Hindi ito kandado: maaari itong i-on muli ng sinumang nakakagamit ng iyong pi-web.

## Mabuting malaman

- Sa pi-web, tumatakbo lang ang terminal sa computer na may pi-web na binuksan mo. Walang button ng terminal doon ang session na nasa [ibang machine](machines.md). May sariling mga terminal ang [website ng piremotecontrol](remote-access.md#open-a-terminal-through-the-website) para sa mga nakakonektang computer.
- Hindi sine-save sa session ang ginagawa mo sa terminal.
- Gumagana ang pi sa terminal na ito gaya ng sa iba pang terminal. [Lumipat sa pagitan ng terminal at browser](terminal.md)
