# Cambiar temas, fuentes e idioma

Todo esto está en **Ajustes** (`⌘,` o `Ctrl+,`). Se aplica a todos los navegadores que abran este pi-web.

![Ajustes de apariencia con el tema, las fuentes y los tamaños de fuente](../assets/media/settings-appearance-dark.webp)

## Temas

pi-web incluye Dark, Light, Nord, Dracula y dos de temporada: Christmas 2026 y New Year 2027. `⌘⇧L` o `Ctrl+Shift+L` cambia al siguiente.

## Crea tu propio tema

La forma más rápida es pedírselo a pi en cualquier sesión:

> Hazme un tema de pi-web parecido a Solarized Dark y cámbiate a él.

Para escribir uno tú mismo, abre **Ajustes → Apariencia → Tus temas** y elige **Añadir tema**. Un tema es un trozo de CSS que define colores:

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
- Un color que omitas conserva su valor del tema Dark. Por eso, un tema claro tiene que definirlos todos.
- No definas `--line-height`. El diseño depende de él.

Todos los nombres de colores están en la [skill que usa pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Los temas son archivos en `~/.pi/agent/pi-web/themes`. También puedes poner allí tú mismo un archivo `.css`; aparece la próxima vez que cargues la página.

## Fuentes

Puedes definir tres fuentes en **Ajustes → Apariencia**: para la interfaz, para los mensajes y para el código. Las dos primeras también tienen un tamaño. **Detect installed fonts** muestra las fuentes de tu equipo, en los navegadores que lo permiten. En los demás, elige **Personalizado** y escribe un nombre.

## Idioma

pi-web habla English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ y ລາວ. Las traducciones las hizo un modelo de IA. Si algo suena mal, [cuéntanoslo](https://github.com/ygncode/pi-web/issues).

Puedes añadir un idioma o corregir palabras sueltas en **Ajustes → Idioma → Idiomas personalizados**. **Copiar claves en inglés** te da una plantilla. Los textos que omitas se quedan en inglés.

## El gato

**Guardián gato** te recuerda que descanses. Después de 25 minutos de concentración, un gato cubre la página durante un descanso de 5 minutos. A la hora de dormir, por defecto las 23:00, te manda a la cama. Puedes pedir cinco minutos más una sola vez. El gato se va solo a la hora de despertar, por defecto las 7:00.

Cambia las horas o desactívalo en **Ajustes → Guardián gato**. Solo cubre la página. pi sigue trabajando detrás.

## Otros ajustes

| Ajuste | Dónde |
|---|---|
| Mostrar los pensamientos y las llamadas a herramientas en el chat | Session Display |
| Ocultar los números de CPU y memoria | Session Display |
| Otra animación junto a las sesiones en ejecución | Sessions List |
| Sonido cuando una respuesta está lista | Notifications. Pon tus propios archivos `.mp3` en `~/.pi/agent/pi-web/assets` |
| Sin felicitación en Año Nuevo | Apariencia |
