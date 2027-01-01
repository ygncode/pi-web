# Cambiar temas, fuentes e idioma

Todo esto está en **Ajustes** (`⌘,` o `Ctrl+,`). Se aplica a todos los navegadores que abran este pi-web.

![Ajustes de apariencia con el tema, las fuentes y los tamaños de fuente](../assets/media/settings-appearance-dark.webp)

## Temas

pi-web tiene Dark, Light, Nord, Dracula y dos de temporada: Christmas 2026 y New Year 2027. Dark, Light, Nord y Dracula tienen un aspecto nuevo en beta.64: la conversación destaca más, los paneles laterales son más discretos y los temas traen sus propias fuentes. `⌘⇧L` o `Ctrl+Shift+L` cambia al siguiente.

![La misma sesión en Dark, Light, Nord y Dracula](../assets/media/themes-dark.webp)

## Crea tu propio tema

Lo más rápido es pedírselo a pi en cualquier sesión:

> Hazme un tema de pi-web que se parezca a Solarized Dark y actívalo.

Para escribirlo tú, abre **Ajustes → Apariencia → Tus temas** y elige **Añadir tema**. Un tema es un fragmento de CSS que define colores:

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

- El nombre entre corchetes tiene que ser el nombre del tema.
- Los colores que no pongas conservan un valor oscuro por defecto. Por eso, un tema claro tiene que definirlos todos.
- No definas `--line-height`. El diseño depende de él.

Todos los nombres de los colores están en la [skill que usa pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Los temas son archivos en `~/.pi/agent/pi-web/themes`. También puedes poner tú un archivo `.css` ahí; aparece la próxima vez que cargues la página.

## Fuentes

Puedes elegir tres fuentes en **Ajustes → Apariencia**: para la interfaz, para los mensajes y para el código. **Del tema** es la opción por defecto. La fuente que elijas tú se usa en todos los temas. En las dos primeras también puedes elegir el tamaño. **Detect installed fonts** muestra las fuentes de tu ordenador, en los navegadores que lo permiten. En los demás, elige **Personalizado** y escribe un nombre.

## Idioma

pi-web habla English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ y ລາວ. Las traducciones las hizo un modelo de IA. Si algo te suena mal, [avísanos](https://github.com/ygncode/pi-web/issues).

Puedes añadir un idioma o corregir palabras sueltas en **Ajustes → Idioma → Idiomas personalizados**. **Copiar claves en inglés** te da una plantilla. Los textos que no incluyas se quedan en inglés.

## El gato

El **Guardián gato** te recuerda que descanses. Después de 25 minutos de concentración, un gato tapa la página para que hagas una pausa de 5 minutos. A la hora de acostarte, las 23:00 por defecto, te manda a dormir. Puedes pedir cinco minutos más una sola vez. El gato se va solo a la hora de despertarte, las 7:00 por defecto.

Cambia las horas o desactívalo en **Ajustes → Guardián gato**. Solo tapa la página. pi sigue trabajando por detrás.

## Otros ajustes

| Ajuste | Dónde |
|---|---|
| Mostrar los pensamientos y las llamadas a herramientas en el chat | Session Display |
| Ocultar las cifras de CPU y memoria | Session Display |
| Poner el cursor en el cuadro de mensaje al abrir una sesión en un teléfono o tableta | Session Display |
| Otra animación junto a las sesiones en marcha | Sessions List |
| Sonido cuando una respuesta está lista | Notifications. Pon tus propios archivos `.mp3` en `~/.pi/agent/pi-web/assets` |
| Sin felicitación en Año Nuevo | Apariencia |
