# Palitan ang mga tema, font at wika

Lahat ng narito ay nasa ilalim ng **Mga Setting** (`⌘,` o `Ctrl+,`). Nalalapat ito sa bawat browser na nagbubukas sa pi-web na ito.

![Mga setting ng Hitsura na may tema, mga font at laki ng font](../assets/media/settings-appearance-dark.webp)

## Mga Tema

Mayroon ang pi-web ng Dark, Light, Nord, Dracula, at dalawa para sa okasyon: Christmas 2026 at New Year 2027. Lumilipat sa susunod ang `⌘⇧L` o `Ctrl+Shift+L`.

## Gumawa ng sarili mong tema

Ang pinakamabilis na paraan ay magtanong sa pi sa kahit anong session:

> Gawan mo ako ng tema ng pi-web na kahawig ng Solarized Dark, at lumipat doon.

Para ikaw mismo ang magsulat, buksan ang **Mga Setting → Hitsura → Iyong mga tema** at piliin ang **Magdagdag ng tema**. Ang tema ay isang piraso ng CSS na nagtatakda ng mga kulay:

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

- Ang pangalan sa loob ng mga bracket ay kailangang pangalan ng tema.
- Ang kulay na iiwan mong blanko ay magpapanatili ng halaga nito mula sa temang Dark. Kaya kailangang itakda ng maliwanag na tema ang lahat ng ito.
- Huwag itakda ang `--line-height`. Nakadepende rito ang layout.

Nasa [skill na ginagamit ng pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes) ang lahat ng pangalan ng kulay. Ang mga tema ay mga file sa `~/.pi/agent/pi-web/themes`. Maaari ka ring maglagay ng `.css` file doon mismo; lalabas ito sa susunod na i-load mo ang pahina.

## Mga Font

Maaari kang magtakda ng tatlong font sa ilalim ng **Mga Setting → Hitsura**: para sa interface, para sa mga mensahe at para sa code. May laki rin ang unang dalawa. Inililista ng **Detect installed fonts** ang mga font sa iyong computer, sa mga browser na nagpapahintulot nito. Sa iba, piliin ang **Custom** at mag-type ng pangalan.

## Wika

Nagsasalita ang pi-web ng English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ at ລາວ. Ginawa ng isang AI model ang mga salin. Kung may tunog na mali, [sabihin sa amin](https://github.com/ygncode/pi-web/issues).

Maaari kang magdagdag ng wika o magtama ng mga indibidwal na salita sa ilalim ng **Mga Setting → Wika → Mga custom na wika**. Bibigyan ka ng template ng **Kopyahin ang mga English key**. Mananatiling English ang mga tekstong iiwan mong walang salin.

## Ang pusa

Pinapaalalahanan ka ng **Cat Gatekeeper** na magpahinga. Pagkatapos ng 25 minutong pagtutok, tatakpan ng pusa ang pahina para sa 5 minutong pahinga. Sa oras ng pagtulog, 23:00 bilang default, pinapatulog ka nito. Maaari kang humingi ng limang minuto pa nang isang beses. Kusang aalis ang pusa sa oras ng paggising, 7:00 bilang default.

Palitan ang mga oras o i-off ito sa ilalim ng **Mga Setting → Cat Gatekeeper**. Ang pahina lang ang tinatakpan nito. Patuloy na gumagana ang pi sa likod nito.

## Iba pang mga setting

| Setting | Saan |
|---|---|
| Ipakita ang mga iniisip at tool call sa chat | Session Display |
| Itago ang mga numero ng CPU at memory | Session Display |
| Ibang animation sa tabi ng mga tumatakbong session | Sessions List |
| Tunog kapag handa na ang sagot | Notifications. Ilagay ang sarili mong mga `.mp3` file sa `~/.pi/agent/pi-web/assets` |
| Walang pagbati sa Bagong Taon | Hitsura |
