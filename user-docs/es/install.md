# Instalación y uso

## Características

### Control remoto

- Continúa cualquier sesión desde el navegador con texto o archivos adjuntos de imagen
- Dirige una respuesta en curso con un seguimiento, o pon mensajes en cola para enviarlos cuando termine
- Paleta `/` para plantillas de prompts y skills, autocompletado `@` para archivos y carpetas del proyecto
- Inicia una sesión completamente nueva en cualquier ruta de proyecto, directamente desde la interfaz web
- Cambio de modelo y selector de nivel de razonamiento en el navegador, por sesión
- Estado del worker por sesión (idle / running / error) con recuperación automática ante fallos
- Varias sesiones se ejecutan en paralelo: lanza trabajo en una y observa cómo fluye otra
- Programaciones que ejecutan un prompt con un temporizador (`/schedules`), cada ejecución en una sesión nueva
- Chats laterales flotantes btw para preguntas rápidas junto a una sesión
- Revisa el diff de git sin confirmar, comenta en líneas y envía la revisión a pi
- `PI_WEB_TOKEN` para exponer con seguridad en la LAN: obligatorio por defecto para cualquier bind explícito que no sea loopback

### Lectura de sesiones

- Explora sesiones por proyecto, busca por nombre y navega por el árbol completo de mensajes
- Renombra sesiones y archiva o elimina sesiones o proyectos completos desde la barra lateral
- Títulos automáticos de sesión
- Pestaña de artefactos para archivos que escribió el agente y bloques de código más grandes; notas y anotaciones en la misma barra lateral
- Actualizaciones incrementales en vivo mientras pi sigue ejecutándose (mediante fsnotify; latencia de ~ms)
- Modo follow para seguir sesiones activas
- Enlaces directos a mensajes individuales
- Tokens, coste y uso de modelo por sesión
- Notificaciones de sonido, navegador y (a través de HTTPS) push cuando una respuesta está lista
- Descarga una sesión como JSONL
- Comparte instantáneas estáticas como Gists secretos de GitHub
- Comandos pi `/web`, `/remote`, `/refresh` y `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para abrir sesiones, QR remoto, sincronización de sesiones y gestión del servidor y su token
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) para que una sesión pueda gestionar programaciones, el bloc de notas del proyecto y la configuración en lenguaje natural

## Requisitos

- [Go](https://go.dev) 1.25+ (solo para compilar desde el código fuente)
- `pi` en tu `PATH` para el chat en el navegador y el cambio de modelo
- Opcional: `gh` para compartir
- En Windows: pi necesita un shell bash para su herramienta de shell: [Git for Windows](https://git-scm.com/download/win) es suficiente (consulta la documentación de pi para Windows)

## Instalación

### Paquete de Pi (recomendado)

```bash
pi install npm:@ygncode/pi-web@beta
```

Este único comando:
- Instala el paquete npm de pi en el directorio de paquetes de pi
- Ejecuta el script `postinstall` del paquete (`install.sh`, o `install.ps1` en Windows)
- Descarga el binario de pi-web correspondiente a tu versión de paquete y plataforma desde GitHub Releases
- Lo instala en `~/.pi/agent/bin/pi-web` (`pi-web.exe` en Windows)
- Configura el inicio automático al iniciar sesión (launchd en macOS, systemd en Linux, un lanzador en la clave Run en Windows)
- Registra los comandos pi `/web`, `/remote`, `/refresh` y `/pi-web` (ejecuta `/pi-web help` para ver sus subcomandos, incluidos `token` y `set-token`)

El titulado automático de sesiones está integrado en pi-web (no en la extensión) y se configura en la página `/settings`. Está activado por defecto: pi-web nombra las sesiones automáticamente usando una heurística gratuita integrada basada en palabras (sin IA), y vuelve a titular en cada mensaje nuevo. Puedes cambiar a titular una vez por sesión, y/o elegir un modelo para escribir títulos más inteligentes en lugar de la heurística.

En Linux, el inicio automático se configura como un servicio de systemd de usuario en `~/.config/systemd/user/pi-web.service`. El instalador reescribe su `ExecStart` con la ruta real del binario instalado. Si Tailscale está disponible en tiempo de ejecución, pi-web publica el servidor localhost con Tailscale Serve HTTPS. Si el systemd de usuario no está disponible, ejecútalo manualmente con `~/.pi/agent/bin/pi-web -o`.

Para instalar solo para un proyecto específico (compartido con tu equipo mediante `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Después reinicia pi (o ejecuta `/reload`) y usa `/web`, `/pi-web`, `/remote`, `/refresh`. Gestiona tu token de acceso con `/pi-web token` y `/pi-web set-token`.

Si npm aborta con `ENOTEMPTY` al renombrar `@ygncode/pi-web`, elimina los directorios de respaldo ocultos obsoletos de npm y reinstala el canal beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Instalación rápida (sin herramientas de compilación)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Esto descarga el binario más reciente de pi-web, lo instala en `/usr/local/bin` (`~/.pi/agent/bin` en Windows) y configura el inicio automático al iniciar sesión. No requiere Go, Node ni pi.

### Descargar el binario

Los binarios precompilados se adjuntan a cada [GitHub Release](https://github.com/ygncode/pi-web/releases).

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Luego muévelo a tu PATH:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Compilar desde el código fuente

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

El bundle del frontend se incrusta mediante `web/assets_embed.go`, por lo que `go build` necesita que `web/dist` exista primero. `make build` hace ambos pasos en orden; si compilas manualmente, ejecuta `npm --prefix web install && npm --prefix web run build` antes de `go build ./cmd/pi-web`.

### Desarrollar junto a una instancia instalada

Deja que la instancia instalada siga ejecutándose en el puerto `31415` y luego inicia el checkout del código fuente en modo desarrollo:

```bash
make dev
```

Abre `http://127.0.0.1:31416`. `make dev` establece el entorno de desarrollo interno `PI_WEB_DEV=1`, por lo que el checkout del código fuente comparte sesiones, configuración y datos de SQLite con la instancia instalada, mientras mantiene un runtime lock y un archivo de estado de desarrollo separados. Las instancias regulares instaladas y lanzadas manualmente no cambian y conservan el comportamiento original de instancia única.

Para evitar trabajo autónomo duplicado, el modo desarrollo no ejecuta el bucle de programaciones, el drenador de colas de chat, el titulado automático ni las notificaciones push. Las peticiones directas realizadas a través de la interfaz de desarrollo siguen funcionando. No controles la misma sesión de chat desde ambas instancias a la vez; cada proceso tiene su propio gestor de workers RPC.

`make dev` requiere [Air](https://github.com/air-verse/air) para la recarga en caliente de Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` es infraestructura del arnés de desarrollo, no un modo de instancias múltiples de producción soportado.

## Desinstalación

```bash
pi remove npm:@ygncode/pi-web@beta
```

Esto ejecuta el script `preuninstall` del paquete (`uninstall.sh`, o `uninstall.ps1` en Windows), que detiene la instancia en ejecución y elimina:

- el binario de pi-web (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para instalaciones independientes)
- el archivo de versión (`~/.pi/agent/pi-web-version`)
- el archivo de estado en tiempo de ejecución (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuración de inicio automático (plist de launchd en macOS, servicio de usuario de systemd en Linux, entrada de la clave Run + scripts de lanzamiento en Windows)

Tus datos se conservan para que una reinstalación posterior retome donde lo dejaste: `~/.pi/agent/pi-web.sqlite`, tus archivos de sesión en `~/.pi/agent/sessions/` y `~/.config/pi-web/env` (incluido `PI_WEB_TOKEN`). Elimínalos manualmente si quieres empezar de cero.

## Uso

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

Por defecto, pi-web se vincula a `127.0.0.1`. Si Tailscale está en ejecución con MagicDNS **y `PI_WEB_TOKEN` está definido**, pi-web también ejecuta `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` e imprime la URL HTTPS del tailnet. Sin un token, pi-web permanece solo en loopback y omite Tailscale Serve, de modo que los pares del tailnet no pueden acceder al agente sin autenticación. Cualquier bind explícito que no sea loopback también requiere que `PI_WEB_TOKEN` esté definido; pasa `--insecure` para sobrescribir esto en pruebas locales.

## Acceso remoto

Deja que pi-web escuche localmente y luego usa la URL HTTPS de Tailscale impresa desde tu teléfono o portátil en el tailnet.

En macOS, instala y abre Tailscale de forma interactiva, aprueba el aviso de administrador e inicia sesión. Después ejecuta `/pi-web restart`, seguido de `/remote`.

En Linux, permite que tu usuario gestione Tailscale antes de instalar/ejecutar pi-web; de lo contrario, `tailscale serve` puede requerir sudo y el inicio automático puede fallar:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Por defecto, pi-web se niega a vincularse a una dirección que no sea loopback a menos que `PI_WEB_TOKEN` esté definido; de lo contrario, cualquiera que pueda alcanzar la dirección vinculada podría ver sesiones y enviar instrucciones a pi. Para sobrescribir esta protección en pruebas de red local, pasa `--insecure`. **No uses `--insecure` en Tailscale ni en ninguna dirección accesible desde fuera de tu máquina.**
>
> Los clientes pueden pasar el token mediante la cabecera `Authorization: Bearer <token>`, la cabecera `X-Pi-Token`, o una vez mediante `?token=<token>` (o el aviso de inicio de sesión). Cuando el token llega a través de la query string, pi-web establece una cookie `pi_token` y redirige a la misma URL con el token eliminado, para que no permanezca en la barra de direcciones ni en el historial del navegador. Prefiere la forma de cabecera para scripts y automatización.

## Chat en el navegador

Abre la página de una sesión y usa el compositor en la parte inferior para continuar esa sesión exacta.

- `Enter` envía, `Shift+Enter` inserta un salto de línea
- Pega imágenes directamente en el compositor o selecciónalas con el botón de adjuntar
- El selector de modelo y el selector de nivel de razonamiento están en la barra de herramientas del compositor: los cambios se aplican inmediatamente al worker de pi subyacente
- Mientras pi trabaja, `Enter` dirige la respuesta actual; el botón Queue retiene un mensaje hasta que termine la ejecución
- Escribe `/` al principio de un mensaje para plantillas de prompts y skills, o `@` en cualquier lugar para una ruta de archivo o carpeta
- Cada sesión activa tiene su propio worker dedicado `pi --mode rpc`, por lo que sesiones diferentes no se bloquean entre sí

## Compartir sesiones

Abre el menú de acciones de la sesión en la página de una sesión y elige **Compartir** para crear un Gist secreto de GitHub.

Requisitos:
- `gh` instalado
- `gh auth login` completado

Compartir devuelve:
- la URL del gist secreto
- una URL de vista previa en `https://pi.dev/session/#<gistId>`

Los gists compartidos son instantáneas y no se actualizan en vivo.

## Inicio automático al iniciar sesión

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> Para que el servicio se inicie en el arranque (antes del inicio de sesión), usa en su lugar un servicio del sistema:
> copia `init/pi-web.service` en `/etc/systemd/system/` y usa `sudo systemctl`.

### Windows

El instalador configura esto automáticamente, sin necesitar derechos de administrador: una entrada `pi-web` en `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` lanza `~/.config/pi-web/pi-web-start.vbs` al iniciar sesión, lo que inicia el binario oculto (sin ventana de consola) después de cargar `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Para gestionarlo manualmente:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

No hay supervisión de servicios en Windows: si pi-web falla, permanece caído hasta el siguiente inicio de sesión (launchd/systemd lo reinician automáticamente en las otras plataformas).
