# Opciones, variables y archivos

Casi todo se configura en la página de Ajustes. Esta página recoge lo que se configura fuera de ella.

## Línea de comandos

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opción | Por defecto | Qué hace |
|---|---|---|
| `-p PORT` | `31415` | El puerto en el que escucha |
| `-host ADDRESS` | `127.0.0.1` | La dirección en la que escucha. Cualquier cosa que no sea este ordenador necesita un token |
| `-o` | | Abre el navegador |
| `-headless` | | No sirve páginas web, solo lo que necesita [otro pi-web](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Permite otra dirección sin token. **Peligroso**, solo para pruebas. Solo funciona con direcciones IP y [nombres de este ordenador](remote-access.md#your-local-network) |
| `-version` | | Muestra la versión |

Solo se ejecuta un pi-web a la vez. Con `-host`, pi-web no configura Tailscale.

Las [vistas previas](preview.md) usan los puertos del 31420 al 31519. Con otro puerto para pi-web, empiezan 5 por encima de él.

### Cambiar el puerto

El pi-web que arranca al iniciar sesión tiene su puerto en el archivo que lo arranca.

**Linux:** ejecuta `systemctl --user edit pi-web.service`, escribe estas líneas y guarda. Después escribe `/pi-web restart` en pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** cambia `31415` en `~/Library/LaunchAgents/com.pi-web.plist` y después escribe `/pi-web restart`. Una nueva instalación lo vuelve a dejar como estaba.

**Windows:** todavía no hay ningún ajuste para esto.

## Archivo de entorno

pi-web lee `~/.config/pi-web/env` cuando arranca al iniciar sesión, y pasa las variables a pi. El [terminal](browser-terminal.md) también las recibe, excepto el token. Cada línea es `NAME=value`, sin `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Después de un cambio, escribe `/pi-web restart` en pi. Un pi-web que arrancas a mano en macOS o Linux no lee este archivo. Tiene las variables del terminal desde el que lo arrancas.

| Variable | Qué hace |
|---|---|
| `PI_WEB_TOKEN` | El token de acceso. Sin él, pi-web solo responde en este ordenador y rechaza lo que llega a través de Tailscale o de un proxy |
| `PI_WEB_HEADLESS` | `1` es lo mismo que `-headless` |
| `PI_CODING_AGENT_DIR` | Dónde guarda pi sus datos, si no es en `~/.pi/agent` |
| `PATH` | Dónde encontrar `pi`, `git`, `gh` y los programas que necesitan las extensiones de pi. El instalador guarda el que tenías. A partir de beta.64, pi-web también busca en `~/.local/bin`, y en Windows en `%APPDATA%\npm` |

pi-web busca las sesiones en la carpeta `sessions` de la carpeta de datos de pi. Si moviste solo las sesiones, con `PI_CODING_AGENT_SESSION_DIR` o `--session-dir`, pi-web no las encuentra.

Para el instalador, `PI_WEB_INSTALL_DIR` indica la carpeta en la que se instala el programa.

## Archivos

| Ruta | Qué contiene |
|---|---|
| `~/.pi/agent/sessions/` | Tus sesiones. Las escribe pi; pi-web les añade nombres y etiquetas |
| `~/.pi/agent/archives/` | Sesiones archivadas |
| `~/.pi/agent/pi-web.sqlite` | Ajustes, programaciones, notas, anotaciones y mensajes en cola |
| `~/.pi/agent/pi-web/themes/` | Tus temas |
| `~/.pi/agent/pi-web/machines.json` | Tus otras máquinas y sus tokens |
| `~/.pi/agent/pi-web/session-key` | La clave que mantiene la sesión iniciada en tus navegadores. Sin ella, todos tienen que volver a iniciar sesión |
| `~/.pi/agent/pi-web/remote.json` | La clave para el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), si conectaste este ordenador. Mantenla en secreto |
| `~/.pi/agent/pi-web/previews.json` | Tus [vistas previas](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | El puerto y la dirección del pi-web en ejecución |
| `~/.pi/agent/bin/pi-web` | El programa |
| `~/.config/pi-web/env` | Las variables anteriores |

Para hacer una copia de seguridad, copia `~/.pi/agent` y `~/.config/pi-web`. Contienen tus tokens y credenciales, así que guarda la copia en un lugar seguro.

## Límites

| Qué | Límite |
|---|---|
| Una imagen | 10 MB |
| Un mensaje con sus imágenes | 32 MB |
| Imágenes en espera en la cola de una sesión | Unos 48 MB |
| Mensajes sin enviar que se guardan en un navegador | Los 50 más recientes, durante un máximo de 30 días |
| Terminales abiertos a la vez | 8 |
| Un archivo en la [pestaña Archivos](follow-work.md#look-through-the-files-of-a-project) | 1 MB de texto |
| Una petición para [explicar un diff](review-changes.md#ask-for-an-explanation) | Unos 24 KB |
| Proceso de pi inactivo de una sesión | Termina a los 10 minutos y vuelve a arrancar con el siguiente mensaje |
