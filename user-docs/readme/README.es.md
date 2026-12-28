<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web es una interfaz web para [pi](https://pi.dev), el agente de programación de código abierto. Se ejecuta en tu computadora, junto a pi. Lee, continúa e inicia tus sesiones de pi en el navegador, en tu teléfono o en otra computadora.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Sitio web](https://ygncode.github.io/pi-web/)** · **[Documentación](https://ygncode.github.io/pi-web/guide)** · **[Grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web está en **beta**. Las cosas cambian y a veces se rompen.

## Instalación

Necesitas [pi](https://pi.dev). Luego ejecuta:

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web se inicia automáticamente y vuelve a iniciarse en cada inicio de sesión. **Con npm 12,** inicia pi y escribe `/pi-web install` una vez. Compruébalo con `npm -v`. [Por qué](../en/install.md#with-npm-12)

Abre `http://127.0.0.1:31415` o escribe `/web` en pi. Funciona en macOS, Linux y Windows. [Otras formas de instalar](../en/install.md)

**En tu teléfono:** conecta ambos dispositivos a [Tailscale](https://tailscale.com), escribe `/remote` en pi y escanea el código. [Paso a paso](../en/phone.md)

> [!CAUTION]
> Quien pueda abrir tu pi-web puede ejecutar comandos en tu computadora. Por defecto, solo la propia computadora puede hacerlo. [Lee sobre seguridad](../en/security.md) antes de cambiar eso.

## Qué hace

- **[Muestra la respuesta primero.](../en/follow-work.md)** Cada ejecución del trabajo del agente es una sola línea. Ábrela para ver cada comando, edición y pensamiento.
- **[Funciona en tu teléfono.](../en/phone.md)** Añádelo a la pantalla de inicio y recibe una notificación cuando pi termine.
- **[Te permite cambiar de rumbo.](../en/chat.md)** Pon en cola el siguiente mensaje o redirige mientras pi trabaja. Añade imágenes, archivos y comandos.
- **[Revisa código.](../en/review-changes.md)** Comenta en líneas del diff, envía la revisión a pi y luego haz commit y abre un pull request.
- **[Conecta tus computadoras.](../en/machines.md)** Las sesiones de todas tus máquinas en una sola barra lateral.
- **[Permite que una sesión gestione las demás.](../en/manage-sessions.md)** Dale varias tareas. Inicia una sesión para cada una, revisa el trabajo y te informa.
- **[Se ejecuta de forma programada.](../en/schedules.md)** Envía un prompt cada mañana o mediante una expresión cron.
- **[Comparte sesiones con la terminal.](../en/terminal.md)** Empieza en una, continúa en la otra.
- **[Recibe órdenes desde pi.](../en/pi-web-ctl.md)** "Inicia una sesión en ~/blog", "cambia al modo oscuro": solo pídelo.
- **[Se ve como te gusta.](../en/customize.md)** Temas propios, fuentes y 14 idiomas.

## Capturas de pantalla

| Revisa los cambios | Todas las máquinas en una barra lateral |
|---|---|
| ![Dos archivos modificados lado a lado, con un comentario en una línea](../assets/media/diff-dark.webp) | ![Los proyectos de dos máquinas en una barra lateral](../assets/media/machines-dark.webp) |
| **Programaciones** | **Archivos creados por pi** |
| ![Tres programaciones con su próxima ejecución](../assets/media/schedules-light.webp) | ![La vista previa de una página HTML creada por pi](../assets/media/artifacts-light.webp) |

![pi-web en un teléfono: un chat, los pasos de una ejecución y la lista de proyectos](../assets/pi-web-mobile-screenshot.png)

## Comandos en pi

| Comando | Qué hace |
|---|---|
| `/web` | Abre la sesión actual en el navegador |
| `/remote` | Muestra un código para abrirlo en tu teléfono |
| `/pi-web` | Muestra el estado. `/pi-web help` lista los subcomandos: start, stop, restart, install, update, uninstall, token y más |
| `/refresh` | Carga los mensajes del navegador en la sesión de la terminal |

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

- **pi** escribe cada sesión en un archivo en `~/.pi/agent/sessions/`. pi-web lee los mismos archivos, por lo que la terminal y el navegador muestran las mismas sesiones.
- Para cada sesión en la que chateas desde el navegador, pi-web inicia un proceso **`pi --mode rpc`**. Si queda inactivo, se detiene después de 10 minutos.
- **Tailscale Serve** le da a pi-web una dirección HTTPS que solo tus propios dispositivos pueden abrir.

[Arquitectura](../../docs/architecture/README.md) · [Configuración](../en/configuration.md)

## Ayuda

Empieza por [Solución de problemas](../en/troubleshooting.md). Pregunta en el [grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9) o [abre un issue](https://github.com/ygncode/pi-web/issues).

Si pi-web te resulta útil, una estrella ayuda a que otros lo encuentren, y un [patrocinio](https://github.com/sponsors/setkyar) o un [café](https://buymeacoffee.com/setkyar) ayuda a mantenerlo en marcha.

## Desarrollo

pi-web está en una etapa temprana. Por favor, [abre un issue](../../CONTRIBUTING.md) antes de escribir código.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Ejecuta tu propia compilación

Para usar el código más reciente antes de que se publique, ejecuta la compilación de este repositorio como tu pi-web principal:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Usa el mismo servicio, puerto, token y datos que la instalación normal, así que tu URL de Tailscale sigue funcionando. La versión aparece como una compilación de desarrollo (por ejemplo, `v0.0.1-beta.40-3-gabc1234`), y el actualizador integrado no modifica las compilaciones de desarrollo. El primer `make dev-install` guarda el binario de lanzamiento como `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) posterior vuelve a instalar un binario de lanzamiento; ejecuta `make dev-install` de nuevo para volver a tu compilación.

## Licencia

[MIT](../../LICENSE). pi-web es un proyecto comunitario y no está afiliado con pi.
