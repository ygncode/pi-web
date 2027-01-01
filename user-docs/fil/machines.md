# Gamitin ang pi sa maraming machine

Kayang ipakita at ituloy ng isang pi-web ang mga session ng pi sa iba mo pang computer, halimbawa sa isang desktop at sa isang home server. Bubuksan mo ang pi-web sa isang machine, at kokonekta ito sa iba sa pamamagitan ng Tailscale.

[![Sa iisang sidebar na may dalawang machine, binubuksan ang isang session sa pangalawang machine at sumasagot ito sa isang tanong](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Bawat machine ay may sariling mga session, file, tool at login ng model. Walang kinokopya sa pagitan ng mga ito.

> **Sinumang makakagamit sa pi-web na ito ay makakapagpatakbo ng mga command sa bawat machine na idinagdag mo rito.** Mga machine na pag-aari mo lang ang idagdag, at panatilihing lihim ang parehong token. Isang direksyon lang ang access: hindi magagamit ng idinagdag mong machine ang isang ito.

## Magdagdag ng machine

**Sa machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong network.
3. [I-install ang pi-web](install.md).
4. Sa pi, i-type ang `/pi-web status` para sa address nito at `/pi-web token` para sa token nito. Gamitin ang `remote:` na address, nang wala ang `?token=` at ang kasunod nito. Ganito ang hitsura nito: `https://machine.tailnet.ts.net:31415`.

**Sa machine kung saan mo binubuksan ang pi-web:**

1. Buksan ang **Mga Setting → Mga Machine** at piliin ang **Magdagdag ng machine**.
2. Ilagay ang address at ang token ng kabilang machine.
3. Piliin ang **Subukan ang koneksyon**, saka i-save.

Kailangan ng pi-web na ito ng sarili nitong token. Gumagawa ng isa ang installer. Kung walang ipinapakita ang `/pi-web token`, itakda ito gamit ang `/pi-web set-token TOKEN` at pagkatapos ay patakbuhin ang `/pi-web restart`.

## Magpalipat-lipat sa mga machine

May button na ngayon para sa machine sa ibaba ng sidebar, sa tatlong tab.

![Ang menu ng machine sa ibaba ng sidebar, na may "Lahat ng machine", ang machine na ito at isang nakakonektang machine](../assets/media/machines-dark.webp)

- Ipinapakita ng **Lahat ng machine** ang mga proyekto at session ng bawat machine sa iisang sidebar, at hinahanap ng `⌘K` ang lahat ng ito.
- Pumili ng isang machine para iyon lang ang makita. Tinatandaan ng browser ang pinili mo.
- **Gamit ang keyboard:** buksan ang `⌘K`, pindutin nang matagal ang `⌘` para makita ang numero sa tabi ng bawat machine, at pindutin ito, halimbawa `⌘1`. Sa Windows at Linux, `Ctrl` ang gamitin.
- **Para makahanap ng hindi busy:** ipinapakita ng menu at ng `⌘K` kung gaano karaming CPU at memory ang ginagamit ng bawat machine. Ang machine na hindi sumagot sa oras ay **Handa na** ang ipinapakita. Para itago ang mga numero, i-off ang **Mga Setting → Display ng session → Ipakita ang paggamit ng CPU at memory**.

**Tanungin ang pi kung gaano ka-busy ang mga machine mo.** Sasabihin nito ang CPU, memory at libreng disk space ng computer na ito at ng bawat machine na idinagdag mo sa pi-web na ito. Ang disk ay iyong kinalalagyan ng folder ng pi at ng mga session mo. Pinapangalanan ang machine na hindi sumasagot. Ang may mas lumang pi-web ay mga porsyento lang ang ipinapakita hanggang i-update mo ito. Hindi kasama ang mga machine na nasa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website) lang. Kailangan nito ang [skill](pi-web-ctl.md) na kasama ng pi package.

Sinasabi ng message box kung saang machine tumatakbo ang isang session. Ang mga file, git, note, model at MCP server nito ay ang sa machine na iyon.

Puwede kang magbukas ng mga session ng iba't ibang machine sa magkakaibang tab. Tailscale address ang gamitin para doon: sa `http://127.0.0.1`, maaaring huminto sa paglo-load ang browser pagdating sa pangatlong tab.

Puwede ring magsimula at mag-check ang isang session ng mga session sa iba mo pang machine. [Session na namamahala ng iba](manage-sessions.md#on-your-other-machines)

Ang [terminal](browser-terminal.md) at mga [preview](preview.md) ay gumagana lang sa machine na ang pi-web ang binuksan mo. Para magpatakbo ng command sa iba, i-type ang [`!` at ang command](chat.md#run-a-command-yourself) sa isa sa mga session nito.

## Mga notification

I-on nang isang beses ang [mga notification](phone.md#get-a-message-when-pi-is-done), sa pi-web na ginagamit mo. Makakatanggap ka na rin kapag natapos ang isang session sa ibang machine, kasama ang pangalan ng machine na iyon. Kapag tinap mo, bubukas ang session doon. Kapag marami ang natapos, [binibilang ang mga ito](phone.md#get-a-message-when-pi-is-done) ng notification.

- Kailangang beta.50 o mas bago ang parehong machine.
- Kung naputol ang koneksyon sa machine, maaaring mahuli nang hanggang 5 minuto ang notification. Lampas doon, hindi na ito ipapadala.
- Kung dalawang beses natatanggap ng isang device ang bawat notification, na-on mo rin ang mga ito sa sariling address ng kabilang machine. I-off ang mga ito roon.

## Mga Setting

Sakop ng **Mga Setting** sa pi-web na binuksan mo ang lahat ng machine:

- **Isang setting para sa lahat:** tema, mga font, wika, mga notification at kung ano ang ipinapakita ng mga session.
- **Isa bawat machine:** default na model, mga MCP server, mga iskedyul, mga pamagat ng session, ang model na nagpapaliwanag ng diff at ilan pa. Piliin ang machine sa itaas ng section.

Hindi mo mababago ang mga setting ng machine na offline.

## Katayuan ng machine

| Katayuan | Ano ang gagawin |
|---|---|
| Handa na | Wala |
| Offline | Tiyaking naka-on ang machine, nakakonekta sa Tailscale at pinapatakbo ang pi-web. Patuloy na gumagana ang iba |
| Tinanggihan ang token | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Kailangang i-update ang pi-web | I-update ito, tingnan sa ibaba |
| Walang magagamit na model ang pi | Mag-log in sa isang model provider sa pi sa machine na iyon |

## I-update ang pi-web sa mga machine mo

Ipinapakita ng **Mga Setting → Mga Machine** ang bersyon ng bawat machine. Naghahanap ng bago ang **Maghanap ng update**, ina-update ng **I-update** ang isang machine, at ng **I-update lahat** ang bawat machine na nangangailangan nito. Puwede mong isara ang page habang ginagawa ito.

- Nagre-restart ang pi-web sa bawat machine. **Pinahihinto nito ang mga run na sinimulan nito roon at tinatapos ang mga bukas nitong [terminal](browser-terminal.md)**. Makikita mo kung ilan bago ka mag-confirm. Sa Linux, [puwedeng magpatuloy ang mga session at terminal](install.md#on-linux-sessions-go-on-while-pi-web-restarts); hindi binibilang ang mga iyon dito.
- Maaari ding matapos ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Mula beta.60, makikita mo kung ilang background job ang nakatakdang gumising sa pi kapag natapos. Ang alam lang ng pi-web ay iyong mga iniuulat ng isang extension ng pi, kaya maaaring matapos ang ibang program nang hindi nababanggit.
- Kung may ibang session o terminal na magsimula habang nag-a-update, hindi magre-restart ang pi-web, para hindi ito mahinto. Mag-update ulit mamaya.
- Huling ina-update ng **I-update lahat** ang machine na gamit mo. Kung may pumalyang update, doon ito titigil at ipapakita kung bakit.
- Hindi isinasama ang mga machine na offline, tumatanggi sa token nila o nagpapatakbo ng development build.
- Kung mano-mano mong sinimulan ang pi-web sa isang machine, ikaw mismo ang mag-restart nito roon pagkatapos ng update.

## I-off ang mga page ng isang machine

Ang machine na ginagamit mo lang sa pamamagitan ng ibang pi-web ay hindi kailangan ng sariling mga page. Sa **headless** mode, patuloy itong gumagana para sa pangunahin mong pi-web, pero walang ipinapakitang page o login ang sarili nitong address.

1. Idagdag muna ang machine sa pangunahin mong pi-web, at tiyaking **Handa na** ito.
2. Sa machine na iyon, idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. I-type ang `/pi-web restart` sa pi roon. Pinahihinto nito ang mga run na sinimulan ng pi-web doon.

Para ibalik sa dati, alisin ang linya at mag-restart ulit. Habang naka-off ang pangunahin mong pi-web, hindi mo maaabot ang isang headless na machine mula sa browser. Gumagana pa rin ang pi sa terminal nito.

## Alisin ang isang machine

Inaalis ng **Alisin ang** sa **Mga Setting → Mga Machine** ang isang machine sa listahan. Nananatili roon ang mga session nito.

Hindi alam ng kabilang machine na inalis ito. Kung nawala mo ang computer na pinagdagdagan mo nito, palitan ang token sa mga machine na naaabot nito, at i-restart ang pi-web doon. Ang mga token na inilagay mo ay naka-store sa `~/.pi/agent/pi-web/machines.json`, na ang user mo lang ang makakabasa.
