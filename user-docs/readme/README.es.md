<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Maneja tu agente de programación [pi](https://pi.dev) desde el móvil, la tablet o el portátil: en cualquier lugar de tu red, o de forma remota a través de Tailscale.

Es una PWA completa, así que puedes instalarla y usarla como una aplicación nativa en cualquier dispositivo. Piensa en ella como tu propio espacio de trabajo personal con IA —como Cowork de Claude, pero con distintos modelos—: chatea con varios modelos, programa desde el móvil o conviértela en un [asistente personal](../en/personal-assistant.md) que vive en tu máquina.

Hazla tuya: cambia de tema y de fuente, y úsala en tu propio idioma; pi-web incluye varios idiomas y puedes añadir el tuyo. Hay más funciones en camino, pero no se volverá pesada: todo lo que no necesites se puede desactivar en los ajustes.

</div>

> [!WARNING]
> pi-web está actualmente en **beta**. ¡Habrá cambios y cosas que dejarán de funcionar!

> [!TIP]
> ¿Es tu primera vez aquí? **[Lee la guía de usuario →](../en/README.md)** para ver un recorrido completo por las funciones, los pasos de instalación y consejos. ([Otros idiomas →](../README.md))

## Capturas de pantalla

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Escritorio</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Móvil</em>
</div>

## Cómo encaja todo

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

- **pi** escribe la conversación en formato JSONL en `~/.pi/agent/sessions/` mientras trabaja.
- **pi-web** es un servidor en Go que lee esos archivos, los muestra en el navegador y transmite actualizaciones en vivo mediante SSE.
- Los workers de **pi --mode rpc** gestionan el chat iniciado desde el navegador: uno por sesión, eliminado tras 10 min de inactividad.
- **fsnotify** vigila el directorio de sesiones para que el navegador se recargue a los pocos milisegundos de haber nueva salida.
- **Tailscale Serve** publica el servidor de localhost como un endpoint HTTPS en tu tailnet.

## Instalación

```bash
pi install npm:@ygncode/pi-web@beta
```

Eso es todo: descarga el binario adecuado, configura el inicio automático y registra los comandos `/web`, `/pi-web`, `/remote` y `/refresh`.

Una vez instalado, abre `http://127.0.0.1:31415` en tu navegador. Desde pi, usa `/web` para abrir la sesión actual en el navegador al instante. Si Tailscale se está ejecutando en tu máquina, pi-web publica automáticamente un endpoint HTTPS en tu tailnet; usa `/remote` desde pi para obtener un código QR y una URL para cualquier dispositivo de tu tailnet.

> **Acceso remoto en macOS:** Instala y abre Tailscale de forma interactiva, aprueba la solicitud de administrador e inicia sesión. Después ejecuta `/pi-web restart`, seguido de `/remote`.

Para instalaciones manuales, descargas de binarios o compilación desde el código fuente, consulta [user-docs/install.md](../en/install.md).

## Varias máquinas

Un mismo pi-web también puede usar las sesiones de pi de tus otras máquinas a través de Tailscale: añádelas en **Ajustes → Máquinas** y verás los proyectos y las sesiones de todas ellas en una sola barra lateral, o elige una desde el encabezado. Los **Ajustes** de ese pi-web las gestionan todas. Consulta [cómo configurarlo](../en/install.md#use-your-other-machines).

> [!WARNING]
> Cualquiera que pueda usar un pi-web puede ejecutar comandos en todas las máquinas añadidas a él.

## Integración con pi

Después de ejecutar `pi install npm:@ygncode/pi-web@beta`, obtienes:

| Comando | Qué hace |
|---------|--------------|
| `/web` | Abre la sesión actual en tu navegador (detecta SSH: omite el navegador y solo muestra la URL) |
| `/pi-web` | Muestra el estado, la versión o la ruta del binario; inicia, detiene o reinicia el servidor; muestra o establece el token de acceso; actualiza (`/pi-web help` enumera los subcomandos) |
| `/remote` | Muestra un código QR y una URL para el acceso remoto a través de Tailscale |
| `/refresh` | Trae a la sesión de la terminal los mensajes nuevos escritos desde navegadores remotos |

El **titulado automático** de sesiones está integrado en el propio pi-web y se configura en la página `/settings`. Está **activado por defecto** y pone nombre a las sesiones automáticamente. Puedes elegir:

- **Cuándo titular**: una vez por sesión o con cada mensaje nuevo (la opción predeterminada).
- **Modelo para titular**: por defecto, una **heurística de palabras integrada (sin IA)**, gratuita e instantánea; o elige un modelo (p. ej., uno pequeño o rápido) para obtener títulos más inteligentes, escritos por el modelo.

El paquete también instala el binario de pi-web en `~/.pi/agent/bin/pi-web` y configura el inicio automático al iniciar sesión.

## Inicio automático al iniciar sesión

El comando `pi install npm:@ygncode/pi-web@beta` lo configura automáticamente:

| SO | Mecanismo |
|----|-----------|
| macOS | plist de launchd en `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario de systemd en `~/.config/systemd/user/pi-web.service` |
| Windows | entrada en la clave Run de `HKCU` que lanza un iniciador oculto en `~/.config/pi-web/` |

Para establecer un token para el acceso remoto, crea `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Para más detalles (configuración manual, puertos personalizados, enlaces a direcciones que no sean de loopback), consulta [user-docs/install.md](../en/install.md).

## Desarrollo

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Ejecuta tu propia compilación

Para usar el código más reciente antes de que se publique, ejecuta la compilación de esta copia del repositorio como tu pi-web principal:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Usa el mismo servicio, puerto, token y datos que la instalación normal, así que tu URL de Tailscale sigue funcionando. La versión aparece como una compilación de desarrollo (por ejemplo, `v0.0.1-beta.40-3-gabc1234`), y el actualizador integrado en la aplicación no toca las compilaciones de desarrollo. El primer `make dev-install` conserva el binario publicado como `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` posterior (o `/pi-web update`) vuelve a poner un binario publicado; ejecuta `make dev-install` de nuevo para volver a tu compilación.
