# Primeros pasos con pi-web

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web es una interfaz web para [pi](https://pi.dev), el agente de programación de código abierto. Se ejecuta en tu ordenador, junto a pi, y muestra tus sesiones de pi en el navegador. Puedes leerlas, continuarlas y empezar otras nuevas, desde ese ordenador o desde el móvil.

[![Se envía un mensaje en pi-web y los pasos de la respuesta aparecen uno a uno en un panel a la derecha](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Instalar

**¿Aún no tienes pi?** [Una sola línea instala pi y pi-web](install.md). Si ya tienes [pi](https://pi.dev), ejecuta esto en un terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Esto descarga pi-web, lo arranca y vuelve a arrancarlo cada vez que inicias sesión en el ordenador. **Con npm 12,** inicia pi y escribe `/pi-web install` una vez. Compruébalo con `npm -v`. [Por qué](install.md#with-npm-12) Funciona en macOS, Linux y Windows. [Otras formas de instalarlo](install.md)

## Abrirlo

- **En el mismo ordenador:** ve a `http://127.0.0.1:31415`, o escribe `/web` en pi para abrir la sesión en la que estás. Si pi-web pide un token, `/pi-web token` en pi lo muestra.
- **En el móvil:** conecta los dos dispositivos a [Tailscale](https://tailscale.com), escribe `/remote` en pi y escanea el código. [Usar pi en el móvil](phone.md)

¿Todavía no tienes ninguna sesión? pi-web te pide una carpeta de proyecto e inicia allí la primera. Las sesiones que empezaste en el terminal ya aparecen en la lista.

## Qué puedes hacer con pi-web

| Quieres… | Lee |
|---|---|
| Trabajar desde el sofá o el tren | [Usar pi en el móvil](phone.md) |
| Enviar mensajes, imágenes y comandos, o cambiar de rumbo mientras pi trabaja | [Chatear con pi](chat.md) |
| Ver lo que ha hecho pi, paso a paso | [Seguir el trabajo](follow-work.md) |
| Revisar el código antes del commit, o pedir que te lo expliquen | [Revisar cambios](review-changes.md) |
| Leer y editar los archivos de un proyecto | [La pestaña Archivos](follow-work.md#look-through-the-files-of-a-project) |
| Ver la app que pi está creando | [Vista previa de una app en marcha](preview.md) |
| Escribir comandos tú mismo | [Usar un terminal](browser-terminal.md) |
| Buscar, bifurcar, archivar o descargar una sesión | [Gestionar sesiones](sessions.md) |
| Ejecutar un prompt cada mañana | [Programaciones](schedules.md) |
| Usar pi en varios ordenadores desde una sola página | [Varias máquinas](machines.md) |
| Dejar que una sesión inicie otras y las supervise | [Una sesión gestiona otras](manage-sessions.md) |
| Alternar entre el terminal y el navegador | [Terminal y navegador](terminal.md) |
| Tener un asistente para algo más que código | [Asistente personal](personal-assistant.md) |
| Elegir modelos o dar a pi más herramientas | [Modelos y servidores MCP](models-and-mcp.md) |
| Ponerlo a tu gusto | [Temas, fuentes e idioma](customize.md) |
| Dejar que pi controle pi-web por ti | [pi-web-ctl](pi-web-ctl.md) |

## Conviene saber

- **pi-web está en beta.** Las cosas cambian y a veces fallan. Si algo no funciona, empieza por [Solución de problemas](troubleshooting.md).
- **Es un proyecto de la comunidad.** No lo hacen los creadores de pi.
- **Quien pueda abrir tu pi-web puede ejecutar comandos en tu ordenador,** porque pi puede hacerlo. Lee [Seguridad](security.md) antes de compartir una dirección.
- **Puede que un gato tape la página.** Te pide que hagas una pausa al cabo de 25 minutos y que te vayas a dormir a las 23:00. Puedes cambiar las horas o desactivarlo en **Ajustes → Guardián gato**.

## Apoya el proyecto

pi-web es gratuito y de código abierto. Puedes ayudar con una [estrella en GitHub](https://github.com/ygncode/pi-web), un [patrocinio](https://github.com/sponsors/setkyar) o un [café](https://buymeacoffee.com/setkyar). Las preguntas son bienvenidas en el [grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
