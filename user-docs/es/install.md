# Instalación y uso

## Funciones

### Control remoto

- Continúa cualquier sesión desde el navegador con texto o archivos de imagen adjuntos
- Inicia una sesión completamente nueva contra cualquier ruta de proyecto, directamente desde la interfaz web
- Cambio de modelo y selector de nivel de pensamiento en el navegador, por sesión
- Estado del worker por sesión (inactivo / en ejecución / error) con recuperación automática ante fallos
- Varias sesiones se ejecutan en paralelo: lanza trabajo en una y observa la transmisión de otra
- `PI_WEB_TOKEN` para una exposición segura en la LAN: requerido por defecto para cualquier bind explícito fuera de loopback

### Lectura de sesiones

- Explora sesiones de todos los proyectos con filtros, búsqueda y navegación completa de ramas
- Actualizaciones incrementales en vivo mientras pi sigue ejecutándose (mediante fsnotify; latencia de ~ms)
- Modo seguimiento para supervisar sesiones activas
- Enlaces profundos a mensajes individuales
- Descarga una sesión como JSONL
- Comparte instantáneas estáticas como GitHub Gists secretos
- Extensiones de pi `/web`, `/remote`, `/refresh`, `/pi-web token` y `/pi-web set-token` para abrir sesiones, QR remoto, sincronización de sesiones y gestión de tokens
- `/skill:pi-web` (`pi-web-ctl`) para que una sesión pueda controlar pi-web en lenguaje natural: crear, renombrar y enviar mensajes a sesiones, añadir proyectos y gestionar horarios, el bloc de notas del proyecto y la configuración

## Requisitos

- [Go](https://go.dev) 1.25+ (solo para compilar desde el código fuente)
- `pi` en tu `PATH` para el chat y el cambio de modelo en el navegador
- Opcional: `gh` para compartir
- En Windows: pi necesita un shell bash para su herramienta de shell; [Git for Windows](https://git-scm.com/download/win) es suficiente (consulta la documentación de pi para Windows)

## Instalación

### Paquete de pi (recomendado)

```bash
pi install npm:@ygncode/pi-web@beta
```

Este único comando:
- Instala el paquete npm de pi en el directorio de paquetes de pi
- Ejecuta el script `postinstall` del paquete (`install.sh`, o `install.ps1` en Windows)
- Descarga el binario de pi-web correspondiente a tu versión de paquete y plataforma desde GitHub Releases
- Lo instala en `~/.pi/agent/bin/pi-web` (`pi-web.exe` en Windows)
- Configura el inicio automático al iniciar sesión (launchd en macOS, systemd en Linux, un lanzador en la clave Run en Windows)
- Registra los comandos de pi `/web`, `/remote`, `/refresh`, `/pi-web token` y `/pi-web set-token`

El titulado automático de sesiones está integrado en pi-web (no en la extensión) y se configura en la página `/settings`. Está activado por defecto: pi-web nombra las sesiones automáticamente mediante una heurística de palabras integrada y gratuita (sin IA), volviendo a titularlas con cada nuevo mensaje. Puedes cambiar a titular una sola vez por sesión y/o elegir un modelo para escribir títulos más inteligentes en lugar de la heurística.

En Linux, el inicio automático se configura como un servicio systemd de usuario en `~/.config/systemd/user/pi-web.service`. El instalador reescribe su `ExecStart` con la ruta real del binario instalado. Si Tailscale está disponible en tiempo de ejecución, pi-web publica el servidor localhost con Tailscale Serve HTTPS. Si systemd de usuario no está disponible, ejecútalo manualmente con `~/.pi/agent/bin/pi-web -o`.

Para instalar solo en un proyecto específico (compartido con tu equipo mediante `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Luego reinicia pi (o ejecuta `/reload`) y usa `/web`, `/pi-web`, `/remote`, `/refresh`. Gestiona tu token de acceso con `/pi-web token` y `/pi-web set-token`.

Si npm se aborta con `ENOTEMPTY` al renombrar `@ygncode/pi-web`, elimina los directorios de copia de seguridad ocultos obsoletos de npm y vuelve a instalar el canal beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Instalación rápida (no se necesitan herramientas de compilación)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Esto descarga el binario más reciente de pi-web, lo instala en `/usr/local/bin` (`~/.pi/agent/bin` en Windows) y configura el inicio automático al iniciar sesión. No se requiere Go, Node ni pi.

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

Después muévelo a tu PATH:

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

El paquete del frontend se incorpora mediante `web/assets_embed.go`, por lo que `go build` necesita que `web/dist` exista primero. `make build` hace ambos pasos en orden; si compilas a mano, ejecuta `npm --prefix web install && npm --prefix web run build` antes de `go build ./cmd/pi-web`.

### Desarrollar junto a una instancia instalada

Deja la instancia instalada ejecutándose en el puerto `31415` y luego inicia el checkout del código fuente en modo de desarrollo:

```bash
make dev
```

Abre `http://127.0.0.1:31416`. `make dev` establece el entorno de desarrollo interno `PI_WEB_DEV=1`, de modo que el checkout del código fuente comparte sesiones, configuración y datos de SQLite con la instancia instalada, mientras mantiene un bloqueo de ejecución y un archivo de estado propios para desarrollo. Las instancias instaladas y las lanzadas manualmente de forma habitual no cambian y conservan el comportamiento original de instancia única.

Para evitar trabajo autónomo duplicado, el modo de desarrollo no ejecuta el bucle de horarios, el vaciado de la cola de chat, el titulado automático ni las notificaciones push. Las solicitudes directas realizadas desde la interfaz de desarrollo siguen funcionando. No controles la misma sesión de chat desde ambas instancias a la vez; cada proceso tiene su propio gestor de workers RPC.

`make dev` requiere [Air](https://github.com/air-verse/air) para la recarga en caliente de Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` es infraestructura del entorno de desarrollo, no un modo de instancia múltiple de producción compatible.

## Desinstalación

```bash
pi remove npm:@ygncode/pi-web@beta
```

Esto ejecuta el script `preuninstall` del paquete (`uninstall.sh`, o `uninstall.ps1` en Windows), que detiene la instancia en ejecución y elimina:

- el binario de pi-web (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para instalaciones independientes)
- el archivo de versión (`~/.pi/agent/pi-web-version`)
- el archivo de estado de ejecución (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuración de inicio automático (plist de launchd en macOS, servicio de usuario systemd en Linux, entrada en la clave Run + scripts de lanzamiento en Windows)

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

Por defecto, pi-web se enlaza a `127.0.0.1`. Si Tailscale está ejecutándose con MagicDNS **y `PI_WEB_TOKEN` está definido**, pi-web también ejecuta `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` e imprime la URL HTTPS de la tailnet. Sin token, pi-web permanece solo en loopback y omite Tailscale Serve, de modo que los pares de la tailnet no pueden alcanzar al agente sin autenticación. Cualquier bind explícito fuera de loopback también requiere que `PI_WEB_TOKEN` esté definido; pasa `--insecure` para anularlo en pruebas locales.

## Acceso remoto

Deja pi-web escuchando en local y luego usa la URL HTTPS de Tailscale impresa desde tu teléfono o portátil en la tailnet.

En macOS, instala y abre Tailscale de forma interactiva, aprueba el aviso de administrador e inicia sesión. Luego ejecuta `/pi-web restart` y después `/remote`.

En Linux, permite que tu usuario gestione Tailscale antes de instalar o ejecutar pi-web; de lo contrario, `tailscale serve` puede requerir sudo y el inicio automático puede fallar:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Por defecto, pi-web se niega a enlazarse a una dirección fuera de loopback a menos que `PI_WEB_TOKEN` esté definido; de lo contrario, cualquiera que pueda alcanzar la dirección enlazada podría ver sesiones y enviar instrucciones a pi. Para anular esta protección en pruebas de red local, pasa `--insecure`. **No uses `--insecure` en Tailscale ni en ninguna dirección accesible desde fuera de tu máquina.**
>
> Los clientes pueden pasar el token mediante el encabezado `Authorization: Bearer <token>`, el encabezado `X-Pi-Token`, o una vez mediante `?token=<token>` (o el aviso de inicio de sesión). Cuando el token llega a través de la cadena de consulta, pi-web establece una cookie `pi_token` y redirige a la misma URL sin el token, de modo que no permanece en la barra de direcciones ni en el historial del navegador. Prefiere la forma de encabezado para scripts y automatización.

## Chat en el navegador

Abre la página de una sesión y usa el compositor de la parte inferior para continuar esa sesión exacta.

- `Enter` envía, `Shift+Enter` inserta un salto de línea
- Arrastra y suelta o pega imágenes directamente en el compositor
- El selector de modelo y el selector de nivel de pensamiento están en el encabezado: los cambios se aplican al worker de pi subyacente de inmediato
- Cada sesión activa tiene su propio worker `pi --mode rpc` dedicado, de modo que las distintas sesiones no se bloquean entre sí

## Compartir sesiones

Haz clic en **Compartir** en la página de una sesión para crear un GitHub Gist secreto.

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

> Para que el servicio se inicie al arrancar (antes de iniciar sesión), usa un servicio del sistema en su lugar:
> copia `init/pi-web.service` a `/etc/systemd/system/` y usa `sudo systemctl`.

### Windows

El instalador configura esto automáticamente, sin necesidad de derechos de administrador: una entrada `pi-web` en `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` inicia `~/.config/pi-web/pi-web-start.vbs` al iniciar sesión, que arranca el binario oculto (sin ventana de consola) tras cargar `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Para gestionarlo manualmente:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

No hay supervisión de servicio en Windows: si pi-web se bloquea, permanece caído hasta el siguiente inicio de sesión (launchd/systemd lo reinician automáticamente en las otras plataformas).
