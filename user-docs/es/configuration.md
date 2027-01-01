# Opciones, variables y archivos

La mayoría de las cosas se configuran en la página Settings. Esta página recoge lo que se configura fuera de ella.

## Línea de comandos

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opción | Valor por defecto | Qué hace |
|---|---|---|
| `-p PORT` | `31415` | El puerto en el que escucha |
| `-host ADDRESS` | `127.0.0.1` | La dirección en la que escucha. Cualquiera que no sea la de este ordenador necesita un token |
| `-o` | | Abre el navegador |
| `-headless` | | No sirve páginas web, solo lo que necesita [otro pi-web](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Permite otra dirección sin token. **Peligroso**, solo para pruebas. Funciona únicamente con direcciones IP y [nombres de este ordenador](remote-access.md#your-local-network) |
| `-version` | | Muestra la versión |

Solo puede haber un pi-web en ejecución a la vez. Con `-host`, pi-web no configura Tailscale.

Las [vistas previas](preview.md) usan los puertos del 31420 al 31519. Si pi-web usa otro puerto, empiezan 5 por encima de él.

### Cambiar el puerto

El pi-web que arranca al iniciar sesión en el ordenador tiene su puerto en el archivo que lo inicia.

**Linux:** ejecuta `systemctl --user edit pi-web.service`, escribe estas líneas y guarda. Después escribe `/pi-web restart` en pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** cambia `31415` en `~/Library/LaunchAgents/com.pi-web.plist` y después escribe `/pi-web restart`. Una nueva instalación restablece el valor original.

**Windows:** todavía no hay ningún ajuste para esto.

## Archivo de entorno

pi-web lee `~/.config/pi-web/env` cuando arranca al iniciar sesión en el ordenador y pasa las variables a pi. El [terminal](browser-terminal.md) también las recibe, excepto el token. Cada línea tiene la forma `NAME=value`, sin `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Después de un cambio, escribe `/pi-web restart` en pi. Si inicias pi-web a mano en macOS o Linux, no lee este archivo. Tiene las variables del terminal desde el que lo inicias.

| Variable | Qué hace |
|---|---|
| `PI_WEB_TOKEN` | El token de acceso. Sin él, pi-web solo responde en este ordenador y rechaza lo que llega a través de Tailscale o de un proxy |
| `PI_WEB_HEADLESS` | `1` equivale a `-headless` |
| `PI_CODING_AGENT_DIR` | Dónde guarda pi sus datos, si no es en `~/.pi/agent` |
| `PATH` | Dónde encontrar `pi`, `git` y `gh`. El instalador guarda el que tenías |

pi-web busca las sesiones en la carpeta `sessions` de la carpeta de datos de pi. Si moviste solo las sesiones, con `PI_CODING_AGENT_SESSION_DIR` o `--session-dir`, pi-web no las encuentra.

Para el instalador, `PI_WEB_INSTALL_DIR` define la carpeta en la que se instala el programa.

## Archivos

| Ruta | Qué contiene |
|---|---|
| `~/.pi/agent/sessions/` | Tus sesiones. pi las escribe; pi-web añade nombres y etiquetas |
| `~/.pi/agent/archives/` | Las sesiones archivadas |
| `~/.pi/agent/pi-web.sqlite` | Ajustes, programaciones, notas, anotaciones y mensajes en cola |
| `~/.pi/agent/pi-web/themes/` | Tus temas |
| `~/.pi/agent/pi-web/machines.json` | Tus otras máquinas y sus tokens |
| `~/.pi/agent/pi-web/session-key` | La clave que mantiene abierto el acceso en tus navegadores. Sin ella, hay que volver a identificarse en todos |
| `~/.pi/agent/pi-web/remote.json` | La clave para el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), si conectaste este ordenador. Mantenla en secreto |
| `~/.pi/agent/pi-web/previews.json` | Tus [vistas previas](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | El puerto y la dirección del pi-web en ejecución |
| `~/.pi/agent/bin/pi-web` | El programa |
| `~/.config/pi-web/env` | Las variables de arriba |

Para hacer una copia de seguridad, copia `~/.pi/agent` y `~/.config/pi-web`. Contienen tus tokens y credenciales, así que guarda la copia en un lugar seguro.

## Límites

| Qué | Límite |
|---|---|
| Una imagen | 10 MB |
| Un mensaje con sus imágenes | 32 MB |
| Imágenes a la espera en la cola de una sesión | Unos 48 MB |
| Mensajes sin enviar guardados en un navegador | Los 50 más recientes, durante un máximo de 30 días |
| Terminales abiertos a la vez | 8 |
| Un archivo en la [pestaña Archivos](follow-work.md#look-through-the-files-of-a-project) | 1 MB de texto |
| Una petición para [explicar un diff](review-changes.md#ask-for-an-explanation) | Unos 24 KB |
| Proceso de pi inactivo de una sesión | Termina a los 10 minutos y vuelve a iniciarse con el siguiente mensaje |
