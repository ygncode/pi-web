# Instalación y uso

## Funcionalidades

### Control remoto

- Continúa cualquier sesión desde el navegador, con texto o imágenes adjuntas
- Reorienta una respuesta en curso con un mensaje de seguimiento, o pon mensajes en cola para enviarlos cuando termine
- Paleta `/` para plantillas de prompts y skills, y autocompletado con `@` para archivos y carpetas del proyecto
- Inicia una sesión completamente nueva en cualquier ruta de proyecto, directamente desde la interfaz web
- Cambio de modelo y selector de nivel de razonamiento en el navegador, por sesión
- Estado del worker por sesión (inactivo / en ejecución / error) con recuperación automática ante fallos
- Varias sesiones se ejecutan en paralelo: pon trabajo en marcha en una y observa el streaming de otra
- Programaciones que ejecutan un prompt de forma periódica (`/schedules`), cada ejecución en una sesión nueva
- Chats laterales btw flotantes para preguntas rápidas junto a una sesión
- Revisa el diff de git sin confirmar, comenta líneas y envía la revisión a pi
- `PI_WEB_TOKEN` para una exposición segura en la LAN: obligatorio por defecto para cualquier bind explícito que no sea de loopback

### Lectura de sesiones

- Explora las sesiones por proyecto, busca por nombre y navega por el árbol completo de mensajes
- Renombra sesiones, y archiva o elimina sesiones o proyectos enteros, desde la barra lateral
- Títulos de sesión automáticos
- Pestaña de artefactos para los archivos que escribió el agente y los bloques de código más grandes; notas y anotaciones en la misma barra lateral
- Actualizaciones incrementales en vivo mientras pi sigue en ejecución (mediante fsnotify; latencia de ~ms)
- Modo de seguimiento para seguir en directo las sesiones activas
- Enlaces directos a mensajes individuales
- Uso de tokens, coste y modelo por sesión
- Notificaciones sonoras, del navegador y (mediante HTTPS) push cuando una respuesta está lista
- Descarga una sesión como JSONL
- Comandos de pi `/web`, `/remote`, `/refresh` y `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para abrir sesiones, mostrar el QR remoto, sincronizar sesiones y gestionar el servidor y su token
- `/skill:pi-web` (`pi-web-ctl`) para que una sesión pueda controlar pi-web en lenguaje natural: crear y renombrar sesiones y enviarles mensajes, añadir proyectos y gestionar las programaciones, el bloc de notas del proyecto y los ajustes

## Requisitos

- [Go](https://go.dev) 1.25+ (solo para compilar desde el código fuente)
- `pi` en tu `PATH` para el chat en el navegador y el cambio de modelo
- Opcional: `gh` para mostrar y abrir pull requests
- En Windows: pi necesita un shell bash para su herramienta de shell; [Git for Windows](https://git-scm.com/download/win) es suficiente (consulta la documentación de pi para Windows)

## Instalación

### Paquete de pi (recomendado)

```bash
pi install npm:@ygncode/pi-web@beta
```

Este único comando:
- Instala el paquete npm de pi en el directorio de paquetes de pi
- Ejecuta el script `postinstall` del paquete (`install.sh`, o `install.ps1` en Windows)
- Descarga desde GitHub Releases el binario de pi-web correspondiente a la versión de tu paquete y a tu plataforma
- Lo instala en `~/.pi/agent/bin/pi-web` (`pi-web.exe` en Windows)
- Configura el inicio automático al iniciar sesión (launchd en macOS, systemd en Linux, un lanzador mediante clave Run en Windows)
- Registra los comandos de pi `/web`, `/remote`, `/refresh` y `/pi-web` (ejecuta `/pi-web help` para ver sus subcomandos, incluidos `token` y `set-token`)

La asignación automática de títulos a las sesiones está integrada en pi-web (no en la extensión) y se configura en la página `/settings`. Está activada por defecto: pi-web asigna nombres a las sesiones automáticamente con una heurística de palabras integrada y gratuita (sin IA), y actualiza el título con cada mensaje nuevo. Puedes cambiar a un único título por sesión, y/o elegir un modelo que escriba títulos más inteligentes en lugar de la heurística.

En Linux, el inicio automático se configura como un servicio systemd de usuario en `~/.config/systemd/user/pi-web.service`. El instalador reescribe su `ExecStart` con la ruta real del binario instalado. Si Tailscale está disponible en tiempo de ejecución, pi-web publica el servidor de localhost con HTTPS de Tailscale Serve. Si systemd de usuario no está disponible, ejecútalo manualmente con `~/.pi/agent/bin/pi-web -o`.

Para instalarlo solo en un proyecto concreto (compartido con tu equipo mediante `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Después reinicia pi (o ejecuta `/reload`) y usa `/web`, `/pi-web`, `/remote`, `/refresh`. Gestiona tu token de acceso con `/pi-web token` y `/pi-web set-token`.

Si npm se interrumpe con `ENOTEMPTY` al renombrar `@ygncode/pi-web`, elimina los directorios de respaldo ocultos y obsoletos de npm y reinstala el canal beta:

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

Esto descarga el binario más reciente de pi-web, lo instala en `/usr/local/bin` (`~/.pi/agent/bin` en Windows) y configura el inicio automático al iniciar sesión. No se necesita Go, Node ni pi.

### Descargar el binario

Cada [GitHub Release](https://github.com/ygncode/pi-web/releases) incluye binarios precompilados.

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

El bundle del frontend se incrusta mediante `web/assets_embed.go`, por lo que `go build` necesita
que `web/dist` exista antes. `make build` realiza ambos pasos en orden; si compilas
a mano, ejecuta `npm --prefix web install && npm --prefix web run build` antes de
`go build ./cmd/pi-web`.

### Desarrollar junto a una instancia instalada

Deja la instancia instalada en ejecución en el puerto `31415` y después inicia la copia
del código fuente en modo de desarrollo:

```bash
make dev
```

Abre `http://127.0.0.1:31416`. `make dev` establece el entorno de desarrollo interno
`PI_WEB_DEV=1`, de modo que la copia del código fuente comparte las sesiones, los ajustes y
los datos de SQLite con la instancia instalada, pero mantiene separados el bloqueo de
ejecución y el archivo de estado de desarrollo. Las instancias instaladas normalmente y las iniciadas a mano
no cambian y conservan el comportamiento original de instancia única.

Para evitar trabajo autónomo duplicado, el modo de desarrollo no ejecuta el
bucle de programaciones, el procesador de la cola de chat, la asignación automática de títulos ni las notificaciones push. Las
solicitudes directas realizadas desde la interfaz de desarrollo siguen funcionando. No controles la misma
sesión de chat desde ambas instancias a la vez; cada proceso tiene su propio gestor de
workers RPC.

`make dev` requiere [Air](https://github.com/air-verse/air) para la recarga en caliente de Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` es infraestructura interna del entorno de desarrollo, no un modo
multiinstancia compatible con producción.

## Desinstalación

```bash
pi remove npm:@ygncode/pi-web@beta
```

Esto ejecuta el script `preuninstall` del paquete (`uninstall.sh`, o `uninstall.ps1`
en Windows), que detiene la instancia en ejecución y elimina:

- el binario de pi-web (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` en instalaciones independientes)
- el archivo de versión (`~/.pi/agent/pi-web-version`)
- el archivo de estado de ejecución (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuración de inicio automático (plist de launchd en macOS, servicio systemd de usuario en Linux, entrada de clave Run y scripts de lanzamiento en Windows)

Tus datos se conservan para que una reinstalación posterior continúe donde lo dejaste:
`~/.pi/agent/pi-web.sqlite`, tus archivos de sesión en `~/.pi/agent/sessions/`
y `~/.config/pi-web/env` (incluido `PI_WEB_TOKEN`). Elimínalos manualmente si quieres empezar de cero.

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

Por defecto, pi-web se vincula a `127.0.0.1`. Si Tailscale está en ejecución con MagicDNS **y `PI_WEB_TOKEN` está definido**, pi-web también ejecuta `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` y muestra la URL HTTPS de la tailnet. Sin un token, pi-web permanece solo en loopback y omite Tailscale Serve, de modo que los demás equipos de la tailnet no pueden acceder al agente sin autenticarse. Cualquier bind explícito que no sea de loopback también requiere que `PI_WEB_TOKEN` esté definido; pasa `--insecure` para anular esta restricción en pruebas locales.

## Acceso remoto

Deja pi-web escuchando localmente y usa la URL HTTPS de Tailscale que se muestra desde tu teléfono o portátil en la tailnet.

En macOS, instala y abre Tailscale de forma interactiva, aprueba la solicitud de administrador e inicia sesión. Después ejecuta `/pi-web restart`, seguido de `/remote`.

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

> Por defecto, pi-web se niega a vincularse a una dirección que no sea de loopback a menos que `PI_WEB_TOKEN` esté definido: de lo contrario, cualquiera que pudiera acceder a esa dirección podría ver las sesiones y enviar instrucciones a pi. Para anular esta protección en pruebas de red local, pasa `--insecure`. **No uses `--insecure` en Tailscale ni en ninguna dirección accesible desde fuera de tu máquina.**
>
> Los clientes pueden pasar el token mediante la cabecera `Authorization: Bearer <token>`, la cabecera `X-Pi-Token`, o una sola vez mediante `?token=<token>` (o el formulario de inicio de sesión). Cuando el token llega en la cadena de consulta, pi-web establece una cookie `pi_token` y redirige a la misma URL sin el token, para que no permanezca en la barra de direcciones ni en el historial del navegador. Para scripts y automatización, es preferible usar la cabecera.

## Usa tus otras máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otras máquinas, por ejemplo un equipo de escritorio y un servidor doméstico. Abres pi-web en una máquina y esta se conecta a las demás mediante Tailscale. Cada máquina conserva sus propias sesiones, repositorios, herramientas e inicio de sesión del modelo.

> **Seguridad:** cualquiera que pueda usar este pi-web puede ejecutar comandos en todas las máquinas que le añadas. Añade solo máquinas que sean tuyas, mantén ambos tokens en secreto y añádelas a un pi-web en el que confíes tanto como en las propias máquinas. El acceso es unidireccional: la máquina que añades no puede usar esta.

**En cada máquina que quieras añadir:**

1. Instala pi e inicia sesión en un proveedor de modelos.
2. Instala Tailscale y únete a la misma tailnet.
3. Instala pi-web. Debe ser una versión que tenga **Ajustes → Máquinas**.
4. Busca su URL con `/pi-web status` y su token con `/pi-web token`, ambos desde pi. Usa la URL de `remote:` y omite `?token=` y todo lo que venga después. Debería tener este aspecto: `https://machine.tailnet.ts.net:31415`.

**En la máquina en la que abres pi-web:**

1. Asegúrate de que también tenga un token. pi-web se niega a añadir máquinas si no lo tiene. Si `/pi-web token` no muestra ninguno, establece uno con `/pi-web set-token <token>` y después ejecuta `/pi-web restart`. Al reiniciar se detienen las sesiones que estén en ejecución.
2. Abre **Ajustes → Máquinas** y elige **Añadir máquina**.
3. Introduce la URL de Tailscale y el token de la otra máquina, elige **Probar conexión** y después guarda.

La cabecera ahora tiene un botón de máquina. Empieza en **Todas las máquinas**, que lo muestra todo en un solo lugar:

- La barra lateral enumera los proyectos y las sesiones de todas las máquinas, agrupados por máquina.
- **Gestionar proyectos** tiene un menú **Máquina** para elegir qué máquina estás modificando.
- La búsqueda (`⌘K`) encuentra sesiones en todas las máquinas en cuanto escribes.

La barra situada bajo el cuadro de mensaje muestra cuánta CPU y memoria está usando la máquina de la sesión. Puedes desactivarla en **Ajustes → Visualización de la sesión**.

Para ver una sola máquina a la vez, elígela con el botón de la cabecera. pi-web recuerda tu elección en este navegador.

Cada sesión sigue ejecutándose en su propia máquina, y el cuadro de mensaje indica en cuál. Los archivos, git, las notas, los modelos y los servidores MCP de la sesión pertenecen a esa máquina, al igual que sus programaciones. El tema, las fuentes, el idioma y los sonidos son los mismos en todas ellas. Puedes tener sesiones de distintas máquinas abiertas en pestañas diferentes. Para mantener varias pestañas de sesión abiertas a la vez, usa la URL HTTPS de Tailscale: con `http://127.0.0.1`, la tercera puede dejar de cargar.

### Ajustes para varias máquinas

Los **Ajustes** del pi-web que abres gestionan todas tus máquinas.

- **Un único conjunto para todas las máquinas:** tema, fuentes, idioma, sonidos, notificaciones y lo que muestran las sesiones. Cámbialo una vez y se aplicará a las sesiones de todas las máquinas.
- **Independientes para cada máquina:** modelo predeterminado, servidores MCP, programaciones, títulos de sesión y algunas opciones más. Elige una máquina en la parte superior de la sección y después cambia sus ajustes. **Programaciones** muestra todas las máquinas a la vez.

La página **Programaciones** enumera las programaciones de todas las máquinas. Cada una se ejecuta en la máquina a la que pertenece, y solo mientras pi-web esté en ejecución en ella.

No puedes cambiar los ajustes de una máquina mientras está sin conexión. Las demás siguen funcionando.

### Estado de las máquinas

| Estado | Qué hacer |
|---|---|
| Lista | Nada |
| Sin conexión | Las demás máquinas siguen funcionando. Comprueba que la máquina esté encendida, conectada a Tailscale y ejecutando pi-web |
| Token rechazado | Su token ha cambiado. Edita la máquina e introduce el nuevo |
| Necesita una actualización de pi-web | Actualiza pi-web en esa máquina |
| pi no tiene ningún modelo utilizable | Inicia sesión en un proveedor de modelos en pi en esa máquina |

Quitar una máquina solo la elimina de la lista; sus sesiones permanecen donde están. Para revocar el acceso, por ejemplo tras perder un portátil, cambia `PI_WEB_TOKEN` en las máquinas que se le habían añadido y después reinicia pi-web en cada una de ellas.

Los tokens que introduces se almacenan en `~/.pi/agent/pi-web/machines.json`, que solo tu usuario puede leer.

### Headless: una máquina sin sus propias páginas web

Si solo usas una máquina a través de otro pi-web, puedes desactivar sus propias páginas web. Esto se llama modo headless. Es el mismo pi-web: las sesiones, las programaciones y los ajustes funcionan como antes, pero solo desde el pi-web al que se ha añadido la máquina. La dirección propia de la máquina no muestra páginas ni formulario de inicio de sesión.

Añade primero la máquina a tu pi-web principal y comprueba que su estado sea **Lista**.

**Para activarlo.** En la máquina que no debe tener páginas:

1. Añade esta línea a `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Ejecuta `/pi-web restart` en pi. Esto detiene las sesiones que estén en ejecución en esa máquina.

**Para desactivarlo.** Elimina la línea y vuelve a ejecutar `/pi-web restart`.

Si inicias pi-web a mano, usa `pi-web --headless` en su lugar. El modo headless necesita un token: pi-web no se inicia sin uno.

> Mientras una máquina esté en modo headless y tu pi-web principal esté apagado, no podrás acceder a esa máquina desde un navegador. Aun así, puedes usar pi en su terminal.

## Chat en el navegador

Abre la página de una sesión y usa el editor de mensajes de la parte inferior para continuar esa misma sesión.

- `Enter` envía, `Shift+Enter` inserta un salto de línea
- Pega imágenes directamente en el editor de mensajes, o selecciónalas con el botón de adjuntar
- El selector de modelo y el de nivel de razonamiento están en la barra de herramientas del editor de mensajes; los cambios se aplican de inmediato al worker de pi subyacente
- Mientras pi está trabajando, `Enter` pone un mensaje en cola hasta que termine la ejecución y `Ctrl+Enter` (o `⌘Enter`) reorienta la respuesta actual. En un teléfono, pon el mensaje en cola y toca la flecha de su fila para reorientar la respuesta. El botón de detener cancela la ejecución
- Escribe `/` al principio de un mensaje para acceder a plantillas de prompts y skills, o `@` en cualquier lugar para una ruta de archivo o carpeta
- Cada sesión activa tiene su propio worker `pi --mode rpc` dedicado, por lo que las distintas sesiones no se bloquean entre sí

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

> Para que el servicio se inicie en el arranque (antes de iniciar sesión), usa en su lugar un servicio del sistema:
> copia `init/pi-web.service` a `/etc/systemd/system/` y usa `sudo systemctl`.

### Windows

El instalador lo configura automáticamente, sin necesidad de permisos de administrador: una
entrada `pi-web` en `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
lanza `~/.config/pi-web/pi-web-start.vbs` al iniciar sesión, que inicia el binario
oculto (sin ventana de consola) tras cargar `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Para gestionarlo a mano:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

En Windows no hay supervisión de servicios: si pi-web falla, permanece detenido
hasta el siguiente inicio de sesión (launchd/systemd lo reinician automáticamente en las demás
plataformas).

## Solución de problemas

### Un proveedor funciona en la terminal, pero sus modelos no aparecen en pi-web

Lo más probable es que el proveedor obtenga su inicio de sesión de una variable que definiste en `~/.zshrc` o `~/.bashrc`. El pi-web que se inicia al iniciar sesión no lee esos archivos. Añade la variable también en `~/.config/pi-web/env`.

Por ejemplo, si Claude Code inicia sesión con `CLAUDE_CODE_OAUTH_TOKEN`:

1. Añade esta línea a `~/.config/pi-web/env`, sin `export` y sin comillas:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Ejecuta `/pi-web restart` en pi. Esto detiene las sesiones que pi-web está ejecutando.

Los modelos aparecerán entonces en el selector de modelos. Si más adelante cambias el token, cámbialo también en este archivo y vuelve a reiniciar.

En macOS, esto requiere una versión posterior a beta.45. Si inicias pi-web a mano en macOS o Linux, no lee este archivo: usa las variables de la terminal desde la que lo inicias.
