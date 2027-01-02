# Gamitin ang pi sa maraming machine

Maipapakita at maitutuloy ng isang pi-web ang mga pi session sa iba mo pang computer, halimbawa sa desktop at home server. Binubuksan mo ang pi-web sa isang machine, at kumokonekta ito sa iba gamit ang Tailscale.

[![Sa iisang sidebar na may dalawang machine, binuksan ang isang session sa ikalawang machine at sumasagot ito ng tanong](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

May sariling mga session, file, tool at login sa model ang bawat machine. Walang kinokopya sa pagitan nila.

> **Ang sinumang makagagamit ng pi-web na ito ay makapagpapatakbo ng mga command sa bawat machine na idaragdag mo rito.** Idagdag lang ang mga machine na pag-aari mo, at ilihim ang parehong token. Isang direksyon lang ang access: hindi magagamit ng idinagdag mong machine ang machine na ito.

## Magdagdag ng machine

**Sa machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong network.
3. [I-install ang pi-web](install.md).
4. Sa pi, i-type ang `/pi-web status` para makita ang address nito at `/pi-web token` para sa token nito. Gamitin ang address na `remote:`, nang wala ang `?token=` at ang kasunod nito. Ganito ang itsura nito: `https://machine.tailnet.ts.net:31415`.

**Sa machine kung saan mo binubuksan ang pi-web:**

1. Buksan ang **Mga Setting → Mga Machine** at piliin ang **Magdagdag ng machine**.
2. Ilagay ang address at token ng kabilang machine.
3. Piliin ang **Subukan ang koneksyon**, saka i-save.

Kailangan ng pi-web na ito ng sarili nitong token. Gumagawa ang installer nito. Kung walang ipinapakita ang `/pi-web token`, magtakda gamit ang `/pi-web set-token TOKEN` at pagkatapos ay patakbuhin ang `/pi-web restart`.

## Lumipat sa pagitan ng mga machine

May button na ngayon para sa machine sa ibaba ng sidebar, sa lahat ng tatlong tab.

![Ang menu ng machine sa ibaba ng sidebar, na may "Lahat ng machine", ang machine na ito at isang nakakonektang machine](../assets/media/machines-dark.webp)

- Ipinapakita ng **Lahat ng machine** ang mga proyekto at session ng bawat machine sa iisang sidebar, at hinahanap ng `⌘K` ang lahat ng ito.
- Pumili ng isang machine para iyon lang ang makita. Tinatandaan ng browser ang pinili mo.
- **Gamit ang keyboard:** buksan ang `⌘K`, pindutin nang matagal ang `⌘` para makita ang numero sa tabi ng bawat machine, at pindutin ang numero, halimbawa `⌘1`. Sa Windows at Linux, gamitin ang `Ctrl`.
- **Para makahanap ng hindi abala:** ipinapakita ng menu at ng `⌘K` kung gaano karaming CPU at memory ang ginagamit ng bawat machine. Kung hindi agad sumagot ang isang machine, **Handa na** ang ipinapakita. Sa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website), nawawala ang mga numero pagkalipas ng halos isang minuto; buksan ulit ang listahan para makakita ng bago. Para itago ang mga numero, i-off ang **Mga Setting → Display ng session → Ipakita ang paggamit ng CPU at memory**.

**Tanungin ang pi kung gaano kaabala ang mga machine mo.** Sasabihin nito ang CPU, memory at libreng disk space ng computer na ito at ng bawat machine na idinagdag mo sa pi-web na ito. Ang disk ay iyong kinalalagyan ng folder ng pi at ng mga session mo. Pinapangalanan ang machine na hindi sumasagot. Ang machine na may mas lumang pi-web ay porsiyento lang ang ipinapakita hanggang i-update mo ito. Hindi kasama ang mga machine na nasa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website) lang. Kailangan nito ang [skill](pi-web-ctl.md) na kasama ng pi package.

Sinasabi ng message box kung saang machine tumatakbo ang session. Mula beta.65, i-click ang pangalan doon para makita ang CPU at memory ng machine na iyon. Sa machine na iyon ang mga file, git, note, model at MCP server ng session.

Puwede kang magbukas ng mga session mula sa magkakaibang machine sa magkakaibang tab. Gamitin ang Tailscale address para rito: sa `http://127.0.0.1`, maaaring huminto sa paglo-load ang browser sa ikatlong tab.

Puwede ring magsimula at tumingin ng mga session ang isang session sa iba mo pang machine. [Session na namamahala ng iba](manage-sessions.md#on-your-other-machines)

Gumagana ang [terminal](browser-terminal.md) at mga [preview](preview.md) sa machine lang na ang pi-web ang binuksan mo. Para magpatakbo ng command sa ibang machine, i-type ang [`!` at ang command](chat.md#run-a-command-yourself) sa isa sa mga session nito.

## Mga notification

I-on nang isang beses ang [mga notification](phone.md#get-a-message-when-pi-is-done), sa pi-web na ginagamit mo. Makatatanggap ka na rin ng notification kapag natapos ang isang session sa ibang machine, kasama ang pangalan ng machine na iyon. Kapag in-tap mo, bubuksan ang session doon. Kapag ilan ang natapos, [binibilang sila ng notification](phone.md#get-a-message-when-pi-is-done).

- Kailangang beta.50 o mas bago ang parehong machine.
- Kung naputol ang koneksyon sa machine, maaaring mahuli ang notification nang hanggang 5 minuto. Lampas doon, hindi na ito ipapadala.
- Kung dalawang beses dumarating sa isang device ang bawat notification, in-on mo rin ang mga ito sa sariling address ng kabilang machine. I-off ang mga ito roon.

## Mga Setting

Sakop ng **Mga Setting** sa pi-web na binuksan mo ang lahat ng machine:

- **Iisang setting para sa lahat:** tema, mga font, wika, mga notification at kung ano ang ipinapakita ng mga session.
- **Isa sa bawat machine:** default na model, mga MCP server, mga iskedyul, mga pamagat ng session, ang model na nagpapaliwanag ng diff at ilan pa. Piliin ang machine sa itaas ng seksyon.

Hindi mo mababago ang mga setting ng machine na offline.

## Katayuan ng machine

| Katayuan | Ang dapat gawin |
|---|---|
| Handa na | Wala |
| Offline | Tiyaking naka-on ang machine, nakakonekta sa Tailscale at pinapatakbo ang pi-web. Patuloy na gumagana ang iba |
| Tinanggihan ang token | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Kailangang i-update ang pi-web | I-update ito, tingnan sa ibaba |
| Walang magagamit na model ang pi | Mag-log in sa isang model provider sa pi sa machine na iyon |

## I-update ang pi-web sa mga machine mo

Ipinapakita ng **Mga Setting → Mga Machine** ang bersyon ng bawat machine. Naghahanap ng bago ang **Maghanap ng update**, nag-a-update ng isang machine ang **I-update**, at ina-update ng **I-update lahat** ang bawat machine na nangangailangan. Puwede mong isara ang page habang ginagawa ito.

- Nagre-restart ang pi-web sa bawat machine. **Pinahihinto nito ang mga run na sinimulan nito roon at tinatapos ang mga bukas nitong [terminal](browser-terminal.md)**. Makikita mo kung ilan bago ka magkumpirma. [Sa Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), at [sa Mac](install.md#on-a-mac-they-go-on-too) mula beta.65, maaaring magpatuloy ang mga session at terminal; hindi binibilang ang mga iyon dito.
- Maaari ring matapos ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Mula beta.60, makikita mo kung ilang background job ang nakatakdang gumising sa pi kapag natapos sila. Ang mga iniuulat lang ng isang extension ng pi ang alam ng pi-web, kaya maaaring matapos ang ibang program nang hindi pinapangalanan.
- Kung may ibang session o terminal na magsimula habang ginagawa ito, hindi magre-restart ang pi-web, para hindi ito mahinto. Mag-update ulit mamaya.
- Huling ina-update ng **I-update lahat** ang machine na ginagamit mo. Kung pumalya ang isang update, humihinto ito roon at ipinapakita kung bakit.
- Hindi isinasama ang mga machine na offline, tumatanggi sa token nila o nagpapatakbo ng development build.
- Kung ikaw mismo ang nag-start ng pi-web sa isang machine, ikaw rin ang mag-restart nito roon pagkatapos ng update.

## I-off ang mga page ng isang machine

Hindi kailangan ng sariling mga page ng machine na ginagamit mo lang sa pamamagitan ng ibang pi-web. Sa **headless** mode, patuloy itong gumagana para sa pangunahin mong pi-web, pero walang ipinapakitang page at login ang sarili nitong address.

1. Idagdag muna ang machine sa pangunahin mong pi-web, at tiyaking **Handa na** ito.
2. Sa machine na iyon, idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. I-type ang `/pi-web restart` sa pi roon. Pahihintuin nito ang mga run na sinimulan ng pi-web doon.

Para bawiin ito, alisin ang linya at mag-restart ulit. Habang naka-off ang pangunahin mong pi-web, hindi mo maaabot mula sa browser ang headless na machine. Gumagana pa rin ang pi sa terminal nito.

## Alisin ang isang machine

Inaalis ng **Alisin ang** sa **Mga Setting → Mga Machine** ang isang machine sa listahan. Nananatili sa machine ang mga session nito.

Hindi malalaman ng kabilang machine na inalis ito. Kung nawala mo ang computer kung saan mo ito idinagdag, palitan ang token sa mga machine na naaabot nito, at i-restart ang pi-web sa mga iyon. Naka-store sa `~/.pi/agent/pi-web/machines.json` ang mga token na inilagay mo, na user mo lang ang makababasa.
