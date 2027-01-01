# Baguhin ang tema, font at wika

Nasa ilalim ng **Mga Setting** (`⌘,` o `Ctrl+,`) ang lahat ng narito. Nalalapat ito sa bawat browser na nagbubukas ng pi-web na ito.

![Mga setting ng Hitsura na may tema, mga font at laki ng font](../assets/media/settings-appearance-dark.webp)

## Mga tema

May Dark, Light, Nord at Dracula ang pi-web, at dalawa para sa panahong ito: Christmas 2026 at New Year 2027. Lumilipat sa susunod na tema ang `⌘⇧L` o `Ctrl+Shift+L`.

## Gumawa ng sarili mong tema

Ang pinakamabilis na paraan ay hilingin ito sa pi sa alinmang session:

> Gawan mo ako ng tema ng pi-web na kamukha ng Solarized Dark, at lumipat ka roon.

Para ikaw mismo ang sumulat nito, buksan ang **Mga Setting → Hitsura → Iyong mga tema** at piliin ang **Magdagdag ng tema**. Ang tema ay isang piraso ng CSS na nagtatakda ng mga kulay:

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

- Ang pangalan sa loob ng mga bracket ay dapat na pangalan ng tema.
- Ang kulay na hindi mo isinama ay mananatili sa halaga nito mula sa temang Dark. Kaya kailangang itakda ng maliwanag na tema ang lahat ng kulay.
- Huwag itakda ang `--line-height`. Nakadepende rito ang layout.

Nasa [skill na ginagamit ng pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes) ang lahat ng pangalan ng kulay. Ang mga tema ay mga file sa `~/.pi/agent/pi-web/themes`. Puwede ka ring maglagay doon ng sarili mong `.css` file; lalabas ito sa susunod na pag-load mo ng page.

## Mga font

Puwede kang magtakda ng tatlong font sa ilalim ng **Mga Setting → Hitsura**: para sa interface, para sa mga mensahe at para sa code. May laki ring maitatakda para sa unang dalawa. Inililista ng **Detect installed fonts** ang mga font sa iyong computer, sa mga browser na nagpapahintulot nito. Sa iba, piliin ang **Custom** at i-type ang pangalan.

## Wika

Available ang pi-web sa English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ at ລາວ. Isang AI model ang gumawa ng mga salin. Kung may hindi magandang pakinggan, [sabihin sa amin](https://github.com/ygncode/pi-web/issues).

Puwede kang magdagdag ng wika o magtama ng mga indibidwal na salita sa ilalim ng **Mga Setting → Wika → Mga custom na wika**. Binibigyan ka ng template ng **Kopyahin ang mga English key**. Mananatiling English ang mga tekstong hindi mo isinama.

## Ang pusa

Pinaaalalahanan ka ng **Cat Gatekeeper** na magpahinga. Pagkatapos ng 25 minutong pagtutok sa trabaho, may pusang tatakip sa page para sa 5 minutong pahinga. Sa oras ng pagtulog, 23:00 bilang default, patutulugin ka na nito. Isang beses kang puwedeng humingi ng limang minuto pa. Kusang umaalis ang pusa sa oras ng paggising, 7:00 bilang default.

Baguhin ang mga oras o i-off ito sa ilalim ng **Mga Setting → Cat Gatekeeper**. Ang page lang ang tinatakpan nito. Patuloy na gumagana ang pi sa likod nito.

## Iba pang setting

| Setting | Saan |
|---|---|
| Ipakita sa chat ang mga iniisip at mga tool call | Session Display |
| Itago ang mga numero ng CPU at memory | Session Display |
| Ilagay ang cursor sa kahon ng mensahe kapag nagbukas ng session sa telepono o tablet | Session Display |
| Ibang animation sa tabi ng mga tumatakbong session | Sessions List |
| Tunog kapag handa na ang sagot | Notifications. Ilagay ang sarili mong mga `.mp3` file sa `~/.pi/agent/pi-web/assets` |
| Walang pagbati sa Bagong Taon | Hitsura |
