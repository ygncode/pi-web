# Cambiar temas, fuentes e idioma

Todo lo que se explica aquí está en **Ajustes** (`⌘,` o `Ctrl+,`). Se aplica a todos los navegadores que abran este pi-web.

![Ajustes de apariencia con el tema, las fuentes y los tamaños de fuente](../assets/media/settings-appearance-dark.webp)

## Temas

pi-web incluye Dark, Light, Nord, Dracula y dos de temporada: Christmas 2026 y New Year 2027. Con `⌘⇧L` o `Ctrl+Shift+L` pasas al siguiente.

## Crea tu propio tema

Lo más rápido es pedírselo a pi en cualquier sesión:

> Hazme un tema de pi-web que se parezca a Solarized Dark y actívalo.

Para escribir uno tú mismo, abre **Ajustes → Apariencia → Tus temas** y elige **Añadir tema**. Un tema es un fragmento de CSS que define colores:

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
- Si omites un color, conserva el valor del tema Dark. Por eso, un tema claro tiene que definirlos todos.
- No definas `--line-height`. El diseño de la página depende de ese valor.

Todos los nombres de los colores están en la [skill que usa pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Los temas son archivos guardados en `~/.pi/agent/pi-web/themes`. También puedes poner ahí un archivo `.css` tú mismo; aparecerá la próxima vez que cargues la página.

## Fuentes

Puedes elegir tres fuentes en **Ajustes → Apariencia**: para la interfaz, para los mensajes y para el código. En las dos primeras también puedes ajustar el tamaño. **Detect installed fonts** muestra las fuentes instaladas en tu ordenador, en los navegadores que lo permiten. En los demás, elige **Personalizado** y escribe un nombre.

## Idioma

pi-web está disponible en English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ y ລາວ. Las traducciones las hizo un modelo de IA. Si algo suena mal, [avísanos](https://github.com/ygncode/pi-web/issues).

Puedes añadir un idioma o corregir palabras sueltas en **Ajustes → Idioma → Idiomas personalizados**. **Copiar claves en inglés** te da una plantilla. Los textos que omitas se quedan en inglés.

## El gato

El **Guardián gato** te recuerda que descanses. Tras 25 minutos de concentración, un gato tapa la página durante una pausa de 5 minutos. A la hora de dormir, las 23:00 de forma predeterminada, te manda a la cama. Puedes pedir cinco minutos más una sola vez. El gato se va solo a la hora de despertar, las 7:00 de forma predeterminada.

Cambia los horarios o desactívalo en **Ajustes → Guardián gato**. Solo tapa la página. pi sigue trabajando detrás.

## Otros ajustes

| Ajuste | Dónde |
|---|---|
| Mostrar los razonamientos y las llamadas a herramientas en el chat | Session Display |
| Ocultar las cifras de CPU y memoria | Session Display |
| Poner el cursor en el cuadro de mensaje al abrir una sesión en un teléfono o una tableta | Session Display |
| Otra animación junto a las sesiones en ejecución | Sessions List |
| Sonido cuando una respuesta está lista | Notifications. Pon tus propios archivos `.mp3` en `~/.pi/agent/pi-web/assets` |
| Sin felicitación en Año Nuevo | Apariencia |
