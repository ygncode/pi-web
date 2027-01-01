<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
pi-web es una interfaz web para [pi](https://pi.dev), el agente de programación de código abierto. Se ejecuta en tu computadora, junto a pi. Lee, continúa e inicia tus sesiones de pi en el navegador, en tu teléfono o en otra computadora.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Sitio web](https://ygncode.github.io/pi-web/)** · **[Documentación](https://ygncode.github.io/pi-web/guide)** · **[Grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web está en **beta**. Las cosas cambian y a veces fallan.

## Instalación

En macOS y Linux, en una terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

En Windows, en PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Si falta [pi](https://pi.dev), te pregunta si quieres instalarlo. pi-web se inicia y vuelve a iniciarse cada vez que inicias sesión.

Si ya tienes pi, `pi install npm:@ygncode/pi-web@beta` hace lo mismo. **Con npm 12,** inicia después pi y escribe `/pi-web install` una vez. Compruébalo con `npm -v`. [Por qué](../en/install.md#with-npm-12)

Abre `http://127.0.0.1:31415`, o escribe `/web` en pi. Funciona en macOS, Linux y Windows. [Otras formas de instalarlo](../en/install.md)

**En tu teléfono:** conecta ambos dispositivos a [Tailscale](https://tailscale.com), escribe `/remote` en pi y escanea el código. [Paso a paso](../en/phone.md)

> [!CAUTION]
> Cualquiera que pueda abrir tu pi-web puede ejecutar comandos en tu computadora. De forma predeterminada, solo puede hacerlo la propia computadora. [Lee sobre la seguridad](../en/security.md) antes de cambiar eso.

## Qué hace

- **[Muestra primero la respuesta.](../en/follow-work.md)** Cada tanda de trabajo del agente ocupa una línea. Ábrela para ver cada comando, edición y razonamiento.
- **[Funciona en tu teléfono.](../en/phone.md)** Añádelo a la pantalla de inicio y recibe una notificación cuando pi termine, en cualquiera de tus máquinas.
- **[Te permite cambiar de rumbo.](../en/chat.md)** Pon en cola el siguiente mensaje o redirige a pi mientras trabaja. Añade imágenes y archivos, o ejecuta un comando con `!`.
- **[Revisa código.](../en/review-changes.md)** Lee el diff archivo por archivo y pide a un modelo que lo explique. Comenta líneas, envía la revisión a pi y luego haz commit y abre un pull request. Lee los demás archivos del proyecto [junto al chat](../en/follow-work.md#look-through-the-files-of-a-project).
- **[Tiene una terminal.](../en/browser-terminal.md)** Abre un shell en la carpeta de una sesión, también desde tu teléfono.
- **[Muestra tu aplicación.](../en/preview.md)** Abre un servidor de desarrollo de tu computadora desde cualquiera de tus dispositivos.
- **[Conecta tus computadoras.](../en/machines.md)** Las sesiones de todas tus máquinas en una sola barra lateral.
- **[Permite que una sesión gestione las demás.](../en/manage-sessions.md)** Dale varios trabajos. Inicia una sesión para cada uno, comprueba el trabajo y te informa.
- **[Se ejecuta según un horario.](../en/schedules.md)** Envía un prompt cada mañana, o según una expresión cron.
- **[Comparte sesiones con la terminal.](../en/terminal.md)** Empieza en una y continúa en la otra.
- **[Recibe órdenes de pi.](../en/pi-web-ctl.md)** «Inicia una sesión en ~/blog», «cambia al modo oscuro»: solo pídelo.
- **[Se ve como tú quieras.](../en/customize.md)** Temas propios, fuentes y 14 idiomas.

## Capturas de pantalla

Algunas imágenes son de una versión anterior y todavía muestran **Schedules** en la parte superior de la página. Ahora está en el menú de la sesión (**⋯**).

| Todas las máquinas en una barra lateral | Archivos creados por pi |
|---|---|
| ![Los proyectos de dos máquinas en una sola barra lateral](../assets/media/machines-dark.webp) | ![La vista previa de una página HTML creada por pi](../assets/media/artifacts-light.webp) |

![Tres tareas programadas con su próxima ejecución](../assets/media/schedules-light.webp)

![pi-web en un teléfono: un chat, los pasos de una ejecución y la lista de proyectos](../assets/pi-web-mobile-screenshot.png)

## Comandos en pi

| Comando | Qué hace |
|---|---|
| `/web` | Abre la sesión actual en el navegador |
| `/remote` | Muestra un código para abrirla en tu teléfono |
| `/pi-web` | Muestra el estado. `/pi-web help` enumera los subcomandos: start, stop, restart, install, update, uninstall, token y más |
| `/refresh` | Carga en la sesión de la terminal los mensajes del navegador |

## Cómo funciona

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** escribe cada sesión en un archivo en `~/.pi/agent/sessions/`. pi-web lee los mismos archivos, así que la terminal y el navegador muestran las mismas sesiones.
- Por cada sesión en la que chateas desde el navegador, pi-web inicia un proceso **`pi --mode rpc`**. Si queda inactivo, termina a los 10 minutos.
- **Tailscale Serve** le da a pi-web una dirección HTTPS que solo tus propios dispositivos pueden abrir.

[Arquitectura](../../docs/architecture/README.md) · [Configuración](../en/configuration.md)

## Ayuda

Empieza por [Solución de problemas](../en/troubleshooting.md). Pregunta en el [grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9) o [abre un issue](https://github.com/ygncode/pi-web/issues).

Si pi-web te resulta útil, una estrella ayuda a que otros lo encuentren, y un [patrocinio](https://github.com/sponsors/setkyar) o un [café](https://buymeacoffee.com/setkyar) ayudan a que siga adelante.

## Desarrollo

pi-web está en una fase temprana. Por favor, [abre un issue](../../CONTRIBUTING.md) antes de escribir código.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Ejecuta tu propia compilación

Para usar el código más reciente antes de que se publique, ejecuta la compilación de este checkout como tu pi-web principal:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Usa el mismo servicio, puerto, token y datos que la instalación normal, así que tu URL de Tailscale sigue funcionando. La versión aparece como una compilación de desarrollo (por ejemplo, `v0.0.1-beta.40-3-gabc1234`), y el actualizador integrado en la aplicación no toca las compilaciones de desarrollo. El primer `make dev-install` conserva el binario de la versión publicada como `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` posterior (o `/pi-web update`) vuelve a poner un binario publicado; ejecuta `make dev-install` de nuevo para volver a tu compilación.

## Licencia

[MIT](../../LICENSE). pi-web es un proyecto de la comunidad y no está afiliado a pi.
