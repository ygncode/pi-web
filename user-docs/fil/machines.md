# Gamitin ang pi sa ilang machine

Kayang ipakita at ipagpatuloy ng isang pi-web ang mga session ng pi sa iba mo pang computer, halimbawa sa isang desktop at isang home server. Binubuksan mo ang pi-web sa isang machine, at kumokonekta ito sa iba sa pamamagitan ng Tailscale.

[![Sa iisang sidebar na may dalawang machine, binuksan ang isang session sa ikalawang machine at sumagot ito sa isang tanong](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

May sariling mga session, file, tool at model login ang bawat machine. Walang kinokopya sa pagitan nila.

> **Ang sinumang nakakagamit ng pi-web na ito ay makakapagpatakbo ng mga command sa bawat machine na idaragdag mo rito.** Magdagdag lang ng mga machine na pag-aari mo, at panatilihing lihim ang dalawang token. Isang direksyon lang ang access: hindi magagamit ng machine na idinagdag mo ang machine na ito.

## Magdagdag ng machine

**Sa machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong network.
3. [I-install ang pi-web](install.md).
4. Sa pi, i-type ang `/pi-web status` para sa address nito at ang `/pi-web token` para sa token nito. Gamitin ang address na `remote:`, nang wala ang `?token=` at ang kasunod nito. Ganito ang itsura nito: `https://machine.tailnet.ts.net:31415`.

**Sa machine kung saan mo binubuksan ang pi-web:**

1. Buksan ang **Mga Setting → Mga Machine** at piliin ang **Magdagdag ng machine**.
2. Ilagay ang address at ang token ng kabilang machine.
3. Piliin ang **Subukan ang koneksyon**, saka i-save.

Kailangan ng pi-web na ito ng sarili nitong token. Gumagawa ng isa ang installer. Kung walang ipinapakita ang `/pi-web token`, itakda ito gamit ang `/pi-web set-token TOKEN` at pagkatapos ay patakbuhin ang `/pi-web restart`.

## Magpalipat-lipat sa mga machine

Mayroon na ngayong button ng machine sa ibaba ng sidebar, sa lahat ng tatlong tab.

![Ang menu ng machine sa ibaba ng sidebar, na may "Lahat ng machine", ang machine na ito at isang nakakonektang machine](../assets/media/machines-dark.webp)

Mula sa mas lumang bersyon ang larawan: nananatili na ngayon ang menu sa loob ng sidebar.

- Ipinapakita ng **Lahat ng machine** ang mga proyekto at session ng bawat machine sa iisang sidebar, at hinahanapan ng `⌘K` ang lahat ng ito.
- Pumili ng isang machine para iyon lang ang makita. Tinatandaan ng browser ang pinili mo.
- **Gamit ang keyboard:** buksan ang `⌘K`, pindutin nang matagal ang `⌘` para makita ang isang numero sa tabi ng bawat machine, at pindutin ang numerong iyon, halimbawa `⌘1`. Sa Windows at Linux, gamitin ang `Ctrl`.
- **Para makahanap ng hindi abala:** ipinapakita ng menu at ng `⌘K` kung gaano karaming CPU at memory ang ginagamit ng bawat machine. Kapag hindi nakasagot sa oras ang isang machine, **Handa na** ang ipinapakita nito. Para itago ang mga numero, i-off ang **Mga Setting → Display ng session → Ipakita ang paggamit ng CPU at memory**.

**Tanungin ang pi kung gaano kaabala ang mga machine mo.** Sasabihin nito ang CPU, memory at libreng espasyo sa disk ng computer na ito at ng bawat machine na idinagdag mo sa pi-web na ito. Ang disk na tinutukoy ay ang kinalalagyan ng folder ng pi at ng mga session mo. Pinapangalanan ang machine na hindi sumasagot. Mga porsiyento lang ang ipinapakita ng machine na may mas lumang pi-web hangga't hindi mo ito ina-update. Hindi kasama ang mga machine na nasa [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website) lang. Kailangan nito ang [skill](pi-web-ctl.md) na kasama sa pi package.

Nakasaad sa kahon ng mensahe kung saang machine tumatakbo ang isang session. Ang mga file, git, tala, model at MCP server nito ay ang sa machine na iyon.

Puwede mong buksan ang mga session ng iba't ibang machine sa magkakaibang tab. Gamitin ang Tailscale address para dito: sa `http://127.0.0.1`, maaaring huminto sa paglo-load ang browser sa ikatlong tab.

Kaya rin ng isang session na magsimula at tumingin ng mga session sa iba mo pang machine. [Session na namamahala ng iba](manage-sessions.md#on-your-other-machines)

Gumagana lang ang [terminal](browser-terminal.md) at ang mga [preview](preview.md) sa machine na may pi-web na binuksan mo. Para magpatakbo ng command sa ibang machine, i-type ang [`!` at ang command](chat.md#run-a-command-yourself) sa isa sa mga session nito.

## Mga notification

I-on ang mga [notification](phone.md#get-a-message-when-pi-is-done) nang isang beses, sa pi-web na ginagamit mo. Makakatanggap ka na rin ng notification kapag natapos ang isang session sa ibang machine, kasama ang pangalan ng machine na iyon. Kapag tinap mo ito, bubukas ang session doon. Kapag ilan ang natapos, [binibilang ang mga ito](phone.md#get-a-message-when-pi-is-done) ng notification.

- Kailangan ng parehong machine ang beta.50 o mas bago.
- Kung naputol ang koneksyon sa machine, maaaring mahuli ang notification nang hanggang 5 minuto. Lampas doon, hindi na ito ipinapadala.
- Kung dalawang beses natatanggap ng isang device ang bawat notification, na-on mo rin ang mga ito sa sariling address ng kabilang machine. I-off ang mga ito roon.

## Mga setting

Saklaw ng **Mga Setting** sa pi-web na binuksan mo ang lahat ng machine:

- **Iisang setting para sa lahat:** tema, mga font, wika, mga notification at kung ano ang ipinapakita ng mga session.
- **Isa bawat machine:** default na model, mga MCP server, mga iskedyul, mga pamagat ng session, ang model na nagpapaliwanag ng diff at ilan pa. Piliin ang machine sa itaas ng seksyon.

Hindi mo mababago ang mga setting ng machine na offline.

## Katayuan ng machine

| Katayuan | Ano ang gagawin |
|---|---|
| Handa na | Wala |
| Offline | Tiyaking naka-on ang machine, nakakonekta sa Tailscale, at pinapatakbo ang pi-web. Patuloy na gumagana ang iba |
| Tinanggihan ang token | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Kailangang i-update ang pi-web | I-update ito, tingnan sa ibaba |
| Walang magagamit na model ang pi | Mag-log in sa isang model provider sa pi sa machine na iyon |

## I-update ang pi-web sa mga machine mo

Ipinapakita ng **Mga Setting → Mga Machine** ang bersyon ng bawat machine. Tumitingin ang **Maghanap ng update** kung may bago, ina-update ng **I-update** ang isang machine, at ina-update ng **I-update lahat** ang bawat machine na nangangailangan nito. Puwede mong isara ang page habang ginagawa ito.

- Nagre-restart ang pi-web sa bawat machine. **Inihihinto nito ang mga run na sinimulan ng pi-web doon at isinasara ang mga bukas na [terminal](browser-terminal.md) nito**. Makikita mo kung ilan ang mga ito bago ka magkumpirma.
- Maaari ding magsara ang mga program na sinimulan ng pi sa background, gaya ng dev server o mahabang build. Mula beta.60, makikita mo kung ilang background job ang gigising sa pi kapag natapos ang mga ito. Ang alam lang ng pi-web ay ang mga iniuulat ng isang extension ng pi, kaya maaaring magsara ang ibang program nang hindi nababanggit.
- Kung may ibang session o terminal na magsimula habang ginagawa ito, hindi magre-restart ang pi-web para hindi iyon mahinto. Mag-update ulit mamaya.
- Huling ina-update ng **I-update lahat** ang machine na ginagamit mo. Kung may isang update na pumalya, hihinto ito roon at ipapakita kung bakit.
- Hindi isinasama ang mga machine na offline, tumatanggi sa token nila o nagpapatakbo ng development build.
- Kung mano-mano mong sinimulan ang pi-web sa isang machine, ikaw mismo ang mag-restart nito roon pagkatapos ng update.

## I-off ang mga page ng isang machine

Hindi kailangan ng sariling mga page ang machine na ginagamit mo lang sa pamamagitan ng ibang pi-web. Sa **headless** mode, patuloy itong gumagana para sa pangunahin mong pi-web, pero walang ipinapakitang page o login ang sarili nitong address.

1. Idagdag muna ang machine sa pangunahin mong pi-web, at tiyaking **Handa na** ito.
2. Sa machine na iyon, idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. I-type ang `/pi-web restart` sa pi roon. Inihihinto nito ang mga run na sinimulan ng pi-web sa machine na iyon.

Para ibalik ito sa dati, alisin ang linya at mag-restart ulit. Habang naka-off ang pangunahin mong pi-web, hindi mo maaabot ang isang headless na machine mula sa browser. Gumagana pa rin ang pi sa terminal nito.

## Mag-alis ng machine

Inaalis ng **Alisin ang** sa **Mga Setting → Mga Machine** ang isang machine sa listahan. Nananatili sa machine ang mga session nito.

Hindi alam ng kabilang machine na inalis ito. Kung nawala mo ang computer kung saan mo ito idinagdag, palitan ang token sa mga machine na naaabot ng computer na iyon, at i-restart ang pi-web sa mga ito. Naka-store ang mga token na inilalagay mo sa `~/.pi/agent/pi-web/machines.json`, na ang user mo lang ang makakabasa.
