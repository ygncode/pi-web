<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

Dirige tu [pi](https://pi.dev) agente de programación desde tu teléfono, tablet o portátil — en cualquier lugar de tu red, o de forma remota a través de Tailscale.

Es una PWA completa, así que puedes instalarla y usarla como una app nativa en cualquier dispositivo. Piensa en ella como tu propio espacio de trabajo personal de IA — como Cowork de Claude, pero con distintos modelos — chatea entre modelos, programa desde tu teléfono, o conviértela en un [asistente personal](user-docs/en/personal-assistant.md) que vive en tu máquina.

Hazla tuya: cambia temas y fuentes, y úsala en tu propio idioma — pi-web incluye varios idiomas y puedes añadir el tuyo. Hay más funciones en camino, pero no se volverá pesada: todo lo que no necesites se puede desactivar en los ajustes.

</div>

> [!WARNING]
> pi-web está actualmente en **beta**. ¡Las cosas cambiarán y se romperán!

> [!TIP]
> ¿Nuevo por aquí? **[Lee la guía de usuario →](user-docs/en/README.md)** para un recorrido completo por las funciones, los pasos de instalación y los consejos. ([Otros idiomas →](../README.md))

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

- **pi** escribe el JSONL de la conversación en `~/.pi/agent/sessions/` mientras trabaja.
- **pi-web** es un servidor Go que lee esos archivos, los muestra en el navegador y transmite actualizaciones en vivo mediante SSE.
- Los workers **pi --mode rpc** gestionan el chat iniciado desde el navegador — uno por sesión, descartados tras 10 min de inactividad.
- **fsnotify** vigila el directorio de sesiones para que el navegador se recargue a los pocos milisegundos de una nueva salida.
- **Tailscale Serve** publica el servidor local como un endpoint HTTPS en tu tailnet.

## Instalación

```bash
pi install npm:@ygncode/pi-web@beta
```

Eso es todo — descarga el binario correspondiente, configura el arranque automático y registra los comandos `/web`, `/pi-web`, `/remote` y `/refresh`.

Una vez instalado, abre `http://127.0.0.1:31415` en tu navegador. Desde pi, usa `/web` para abrir la sesión actual en tu navegador al instante. Si Tailscale se está ejecutando en tu máquina, pi-web publica automáticamente un endpoint HTTPS en tu tailnet — usa `/remote` desde pi para obtener un código QR y una URL para cualquier dispositivo de tu tailnet.

> **Acceso remoto en macOS:** Instala y abre Tailscale de forma interactiva, aprueba la solicitud de administrador e inicia sesión. Luego ejecuta `/pi-web restart`, seguido de `/remote`.

Para instalaciones manuales, descargas de binarios o compilación desde el código fuente, consulta [user-docs/install.md](user-docs/en/install.md).

## Integración con Pi

Después de `pi install npm:@ygncode/pi-web@beta`, obtienes:

| Comando | Qué hace |
|---------|--------------|
| `/web` | Abre la sesión actual en tu navegador (consciente de SSH: omite el navegador y solo muestra la URL) |
| `/pi-web` | Muestra el estado, la versión, inicia/detiene/reinicia el servidor, o actualiza |
| `/remote` | Muestra un código QR y una URL para el acceso remoto a través de Tailscale |
| `/refresh` | Trae los mensajes nuevos escritos desde navegadores remotos de vuelta a la sesión de la terminal |

El **auto-titulado** de sesiones está integrado en pi-web y se configura en la página `/settings`. Está **activado por defecto** y nombra las sesiones automáticamente. Puedes elegir:

- **Cuándo titular** — una vez por sesión, o en cada mensaje nuevo (lo predeterminado).
- **Modelo de títulos** — una **heurística de palabras integrada (sin IA)** gratuita e instantánea por defecto, o elige un modelo (p. ej. uno pequeño/rápido) para títulos más inteligentes escritos por un modelo.

El paquete también instala el binario pi-web en `~/.pi/agent/bin/pi-web` y configura el arranque automático al iniciar sesión.

## Arranque automático al iniciar sesión

El comando `pi install npm:@ygncode/pi-web@beta` configura esto automáticamente:

| SO | Mecanismo |
|----|-----------|
| macOS | launchd plist en `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario systemd en `~/.config/systemd/user/pi-web.service` |
| Windows | entrada de la clave Run `HKCU` que lanza un iniciador oculto en `~/.config/pi-web/` |

Para establecer un token para el acceso remoto, crea `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Para más detalles (configuración manual, puertos personalizados, enlaces que no son de loopback), consulta [user-docs/install.md](user-docs/en/install.md).

## Desarrollo

```bash
make setup   # instala las dependencias del frontend y descarga los módulos de Go
make check   # test/compilación del frontend + test/vet de Go
make build   # prepara si es necesario, compila el frontend y luego compila ./pi-web
```

### Ejecutar tu propia compilación

Para usar el código más reciente antes de que se publique, ejecuta la compilación de este checkout como tu pi-web principal:

```bash
make dev-install     # compila, lo intercambia por el binario instalado y reinicia el servicio pi-web
make dev-status      # qué binario está instalado
make dev-uninstall   # devuelve el binario de la versión publicada y reinicia
```

Usa el mismo servicio, puerto, token y datos que la instalación normal, así que tu URL de Tailscale sigue funcionando. La versión se muestra como una compilación de desarrollo (por ejemplo `v0.0.1-beta.40-3-gabc1234`), y el actualizador dentro de la app deja en paz a las compilaciones de desarrollo. El primer `make dev-install` conserva el binario de la versión publicada como `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` posterior (o `/pi-web update`) vuelve a poner un binario de la versión publicada; ejecuta `make dev-install` de nuevo para volver a tu compilación.
