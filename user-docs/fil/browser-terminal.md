# Gumamit ng terminal sa browser

May totoong terminal ang pi-web, sa ibaba ng chat. Gamitin ito para tingnan mismo ang isang bagay, mag-start ng dev server o mag-type ng password, nang hindi umaalis sa page.

> **Ang lahat ng puwedeng gumamit ng iyong pi-web ay puwedeng gumamit ng terminal,** nang may mga karapatan mo sa computer na iyon. Hindi sakop nito ang mga limitasyong isine-set up mo sa loob ng pi. [Higit pa tungkol doon](security.md#the-terminal-and-commands)

## Buksan ito

- **Sa computer o tablet na naka-landscape:** i-click ang button na **>_** sa itaas, o pindutin ang `` Ctrl+` ``, pati sa Mac.
- **Sa phone o tablet na naka-portrait:** piliin ang **Terminal** sa menu ng session (**⋯**). Sinasakop nito ang buong screen.

Nagsisimula ang unang shell kapag binuksan mo ang terminal, sa folder ng session. Ito ang shell na karaniwan mong ginagamit, o PowerShell sa Windows.

| Para | Gawin ito |
|---|---|
| Magbukas ng isa pang shell | I-click ang **+**. Hanggang 8 ang puwedeng tumakbo nang sabay-sabay |
| Taasan ang panel | I-drag ang itaas na gilid nito, o i-click ang **Buong laki** |
| Itago ang panel | I-click ang arrow sa kanan, sa phone ang **✕**. Patuloy na tumatakbo ang mga shell |
| Tapusin ang isang shell | I-click ang basurahan, o i-type ang `exit`. Sa phone, nasa menu na **⋯** ang **Tapusin ang terminal** |

Gumagana ang copy at paste gaya sa ibang terminal. Sa Linux at Windows, kumokopya ang `Ctrl+C` kung may napiling text, at pinapahinto ang program kung wala.

Sa touch screen, may mga dagdag na key para sa Esc, Tab, Ctrl, Alt at mga arrow, at mga button para mag-copy at mag-paste. Ipinapakita ng copy button ang output bilang text, para makapili ka ng bahagi nito.

## Magpakita ng isang bagay sa pi

Hindi nakikita ng pi ang terminal. Para may maipakita sa kanya, piliin ang text at piliin ang **Idagdag sa chat**. Mapupunta ito sa message box bilang quote, at puwede mong isulat ang tanong mo sa ibaba nito.

Para magpatakbo ng isang command at mapunta sa chat ang output, i-type na lang ang [`!` at ang command](chat.md#run-a-command-yourself) sa message box.

## Gaano katagal tumatakbo ang shell

Patuloy na tumatakbo ang shell kapag itinago mo ang panel, isinara ang page o nawalan ng koneksyon. Bumalik ka mamaya, kahit mula sa ibang device, at nandoon pa rin ito kasama ang pinakabagong output. Magkakahati sa mga shell ang lahat ng session sa iisang folder.

Natatapos ang shell kapag

- tinapos mo ito, o nag-type ka ng `exit`
- in-off mo ang terminal
- huminto, nag-restart o nag-update ang pi-web, maliban kung napapanatili ito gaya ng inilalarawan sa ibaba

### Sa Linux, tuloy ang mga shell habang nagre-restart ang pi-web

Mula beta.63, patuloy na tumatakbo ang iyong mga shell at ang mga program sa loob nito habang nagre-restart, nag-a-update o nagka-crash ang pi-web. Kumokonekta ulit sa kanila ang page. Kailangan nito ng pi-web na tumatakbo bilang systemd service, gaya ng pagkaka-set up ng installer.

- Ang shell na binuksan mo sa mas lumang bersyon ay matatapos pa rin sa pag-update sa beta.63.
- Tinatapos ng `/pi-web stop` at ng pag-uninstall ang lahat ng shell. Natatapos din ang mga ito kung 10 minutong hindi bumabalik ang pi-web, at kapag nag-restart ang computer.
- Sa beta.63, binibilang din ng [update window](install.md#update) ang mga shell na tutuloy. Mula beta.64, ang matatapos na lang ang binibilang nito.

**Sa Mac,** tumutuloy na rin ang mga shell mula beta.65, pero hindi sa lahat ng folder, gaya ng Desktop o Documents. [Ang dapat malaman](install.md#on-a-mac-they-go-on-too)

Sa Windows at sa pi-web na ikaw mismo ang nag-start, natatapos ang lahat ng shell kasabay ng pi-web.

## I-off ito

Naka-on ang terminal bilang default. Walang shell na nagsisimula hangga't walang nagbubukas nito. Para i-off ito, buksan ang **Mga Setting → Terminal**. Tinatapos din nito ang bawat bukas na shell.

Hindi ito lock: ang sinumang puwedeng gumamit ng iyong pi-web ay puwede itong i-on ulit.

## Mabuting malaman

- Sa pi-web, tumatakbo lang ang terminal sa computer na ang pi-web ang binuksan mo. Ang session sa [ibang machine](machines.md) ay walang button ng terminal doon. Ang [website ng piremotecontrol](remote-access.md#open-a-terminal-through-the-website) ay may sariling mga terminal para sa mga nakakonektang computer.
- Hindi nase-save sa session ang ginagawa mo sa terminal.
- Gumagana ang pi sa terminal na ito gaya sa iba. [Magpalipat-lipat sa terminal at browser](terminal.md)
