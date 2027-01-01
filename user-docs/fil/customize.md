# Palitan ang tema, mga font at wika

Nasa **Mga Setting** (`⌘,` o `Ctrl+,`) ang lahat ng narito. Nalalapat ito sa bawat browser na nagbubukas ng pi-web na ito.

![Mga setting ng Hitsura na may tema, mga font at laki ng font](../assets/media/settings-appearance-dark.webp)

## Mga Tema

May Dark, Light, Nord, Dracula ang pi-web, at dalawang pang-okasyon: Christmas 2026 at New Year 2027. May bagong hitsura ang Dark, Light, Nord at Dracula sa beta.64: mas litaw ang usapan, mas tahimik ang mga panel sa gilid, at may sariling mga font ang mga tema. Lumilipat sa susunod na tema ang `⌘⇧L` o `Ctrl+Shift+L`.

![Iisang session sa Dark, Light, Nord at Dracula](../assets/media/themes-dark.webp)

## Gumawa ng sarili mong tema

Ang pinakamabilis na paraan ay magpagawa sa pi sa kahit anong session:

> Igawa mo ako ng pi-web na tema na kamukha ng Solarized Dark, at lumipat ka roon.

Kung ikaw mismo ang susulat, buksan ang **Mga Setting → Hitsura → Iyong mga tema** at piliin ang **Magdagdag ng tema**. Ang tema ay isang piraso ng CSS na nagtatakda ng mga kulay:

```css
[data-theme="forest"] {
  --body-bg: #10160f;
  --surface: #151d14;
  --surface-2: #1c261a;
  --text: #e4ebe0;
  --text-soft: #b9c6b3;
  --muted: #87967f;
  --dim: #2a3727;
  --accent: #9fcf83;
  --border-accent: #9fcf83;
  --userMessageBg: #22301f;
}
```

- Dapat na pangalan ng tema ang pangalang nasa loob ng bracket.
- Mananatiling madilim ang default na value ng kulay na hindi mo isinama. Kaya kailangang itakda ng isang maliwanag na tema ang lahat ng kulay.
- Huwag itakda ang `--line-height`. Nakadepende rito ang layout.

Nasa [skill na ginagamit ng pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes) ang lahat ng pangalan ng kulay. Ang mga tema ay mga file sa `~/.pi/agent/pi-web/themes`. Puwede ka ring maglagay roon ng sarili mong `.css` file; lalabas ito sa susunod na i-load mo ang page.

## Mga Font

Tatlong font ang puwede mong itakda sa **Mga Setting → Hitsura**: para sa interface, para sa mga mensahe at para sa code. **Mula sa tema** ang default. Ang font na ikaw mismo ang pumili ay gagamitin sa lahat ng tema. May laki rin ang unang dalawa. Inililista ng **Detect installed fonts** ang mga font sa computer mo, sa mga browser na pumapayag nito. Sa iba, piliin ang **Custom** at i-type ang pangalan.

## Wika

Nagsasalita ang pi-web ng English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ at ລາວ. Isang AI model ang gumawa ng mga salin. Kung may mukhang mali, [sabihan kami](https://github.com/ygncode/pi-web/issues).

Puwede kang magdagdag ng wika o magtama ng mga indibidwal na salita sa **Mga Setting → Wika → Mga custom na wika**. Bibigyan ka ng template ng **Kopyahin ang mga English key**. Mananatiling English ang mga text na hindi mo isinama.

## Ang pusa

Pinapaalalahanan ka ng **Cat Gatekeeper** na magpahinga. Pagkatapos ng 25 minutong pagtutok, tatakpan ng pusa ang page para sa 5 minutong break. Sa oras ng pagtulog, 23:00 bilang default, patutulugin ka nito. Puwede kang humingi ng limang minuto pa nang isang beses. Kusang umaalis ang pusa sa oras ng paggising, 7:00 bilang default.

Palitan ang mga oras o i-off ito sa **Mga Setting → Cat Gatekeeper**. Ang page lang ang tinatakpan nito. Tuloy pa rin ang trabaho ng pi sa likod nito.

## Iba pang setting

| Setting | Saan |
|---|---|
| Ipakita sa chat ang mga pag-iisip at tool call | Session Display |
| Itago ang mga numero ng CPU at memory | Session Display |
| Ilagay ang cursor sa kahon ng mensahe kapag nagbukas ng session sa phone o tablet | Session Display |
| Ibang animation sa tabi ng mga tumatakbong session | Sessions List |
| Tunog kapag handa na ang sagot | Notifications. Ilagay ang sarili mong mga `.mp3` file sa `~/.pi/agent/pi-web/assets` |
| Walang pagbati sa Bagong Taon | Hitsura |
