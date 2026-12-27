# Instalación y uso

## Funcionalidades

### Control remoto

- Continúa cualquier sesión desde el navegador con adjuntos de texto o imagen
- Redirige una respuesta en curso con un mensaje de seguimiento, o pon mensajes en cola para enviarlos cuando termine
- Paleta `/` para plantillas de prompts y skills, autocompletado `@` para archivos y carpetas del proyecto
- Inicia una sesión completamente nueva en cualquier ruta de proyecto, directamente desde la interfaz web
- Cambio de modelo y selector de nivel de razonamiento en el navegador, por sesión
- Estado del worker por sesión (inactivo / en ejecución / error) con recuperación automática tras un fallo
- Varias sesiones se ejecutan en paralelo: lanza trabajo en una y observa otra en streaming
- Programaciones que ejecutan un prompt según un temporizador (`/schedules`), cada ejecución en una sesión nueva
- Chats laterales btw flotantes para preguntas rápidas junto a una sesión
- Revisa el diff de git sin confirmar, comenta líneas y envía la revisión a pi
- `PI_WEB_TOKEN` para exponerlo de forma segura en la LAN; se exige por defecto para cualquier enlace explícito que no sea de loopback

### Lectura de sesiones

- Explora sesiones por proyecto, busca por nombre y navega por el árbol completo de mensajes
- Renombra sesiones, y archiva o elimina sesiones o proyectos enteros, desde la barra lateral
- Títulos de sesión automáticos
- Pestaña de artefactos para los archivos que escribió el agente y los bloques de código más grandes; notas y anotaciones en la misma barra lateral
- Actualizaciones incrementales en vivo mientras pi sigue en ejecución (mediante fsnotify; latencia de ~ms)
- Modo de seguimiento para ver en directo el final de las sesiones activas
- Enlaces directos a mensajes individuales
- Uso de tokens, coste y modelo por sesión
- Notificaciones sonoras, del navegador y (mediante HTTPS) push cuando hay una respuesta lista
- Descarga una sesión como JSONL
- Comandos de pi `/web`, `/remote`, `/refresh` y `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para abrir sesiones, mostrar el QR remoto, sincronizar sesiones y gestionar el servidor y su token
- `/skill:pi-web` (`pi-web-ctl`) para que una sesión pueda manejar pi-web en lenguaje natural: crear, renombrar y enviar mensajes a sesiones, añadir proyectos y gestionar programaciones, el bloc de notas del proyecto y los ajustes

## Requisitos

- [Go](https://go.dev) 1.25+ (solo para compilar desde el código fuente)
- `pi` en tu `PATH` para el chat y el cambio de modelo desde el navegador
- Opcional: `gh` para mostrar y abrir pull requests
- En Windows: pi necesita un shell bash para su herramienta de shell; con [Git for Windows](https://git-scm.com/download/win) es suficiente (consulta la documentación de pi para Windows)

## Instalación

### Paquete de pi (recomendado)

```bash
pi install npm:@ygncode/pi-web@beta
```

Este único comando:
- Instala el paquete npm de pi en el directorio de paquetes de pi
- Ejecuta el script `postinstall` del paquete (`install.sh`, o `install.ps1` en Windows)
- Descarga desde GitHub Releases el binario de pi-web que corresponde a la versión del paquete y a tu plataforma
- Lo instala en `~/.pi/agent/bin/pi-web` (`pi-web.exe` en Windows)
- Configura el arranque automático al iniciar sesión (launchd en macOS, systemd en Linux, un lanzador mediante la clave Run en Windows)
- Registra los comandos de pi `/web`, `/remote`, `/refresh` y `/pi-web` (ejecuta `/pi-web help` para ver sus subcomandos, incluidos `token` y `set-token`)

El titulado automático de sesiones está integrado en pi-web (no en la extensión) y se configura en la página `/settings`. Está activado por defecto: pi-web nombra las sesiones automáticamente con una heurística de palabras integrada y gratuita (sin IA), y vuelve a titularlas con cada mensaje nuevo. Puedes cambiar a titular una sola vez por sesión y/o elegir un modelo para que escriba títulos más inteligentes en lugar de la heurística.

En Linux, el arranque automático se configura como un servicio de usuario de systemd en `~/.config/systemd/user/pi-web.service`. El instalador reescribe su `ExecStart` con la ruta real del binario instalado. Si Tailscale está disponible en tiempo de ejecución, pi-web publica el servidor localhost con HTTPS de Tailscale Serve. Si systemd de usuario no está disponible, ejecútalo manualmente con `~/.pi/agent/bin/pi-web -o`.

Para instalarlo solo en un proyecto concreto (compartido con tu equipo mediante `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Después reinicia pi (o ejecuta `/reload`) y usa `/web`, `/pi-web`, `/remote`, `/refresh`. Gestiona tu token de acceso con `/pi-web token` y `/pi-web set-token`.

Si npm se interrumpe con `ENOTEMPTY` al renombrar `@ygncode/pi-web`, elimina los directorios de respaldo ocultos y obsoletos de npm y vuelve a instalar el canal beta:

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

Esto descarga el binario más reciente de pi-web, lo instala en `/usr/local/bin` (`~/.pi/agent/bin` en Windows) y configura el arranque automático al iniciar sesión. No se necesita Go, Node ni pi.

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

El bundle del frontend lo incrusta `web/assets_embed.go`, así que `go build` necesita
que `web/dist` exista antes. `make build` realiza ambos pasos en orden; si compilas
a mano, ejecuta `npm --prefix web install && npm --prefix web run build` antes de
`go build ./cmd/pi-web`.

### Desarrollar junto a una instancia instalada

Deja la instancia instalada ejecutándose en el puerto `31415` y luego inicia la copia
del código fuente en modo de desarrollo:

```bash
make dev
```

Abre `http://127.0.0.1:31416`. `make dev` establece el entorno de desarrollo interno
`PI_WEB_DEV=1`, de modo que la copia del código fuente comparte sesiones, ajustes y
datos de SQLite con la instancia instalada, pero mantiene su propio bloqueo de
ejecución y archivo de estado de desarrollo. Las instancias instaladas normales y las
lanzadas manualmente no cambian y conservan el comportamiento original de instancia
única.

Para evitar trabajo autónomo duplicado, el modo de desarrollo no ejecuta el bucle de
programaciones, el vaciador de la cola de chat, el titulado automático ni las
notificaciones push. Las solicitudes directas hechas desde la interfaz de desarrollo
siguen funcionando. No manejes la misma sesión de chat desde ambas instancias a la
vez; cada proceso tiene su propio gestor de workers RPC.

`make dev` requiere [Air](https://github.com/air-verse/air) para la recarga en caliente de Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` es infraestructura interna para el desarrollo, no un modo multiinstancia
admitido en producción.

## Desinstalación

```bash
pi remove npm:@ygncode/pi-web@beta
```

Esto ejecuta el script `preuninstall` del paquete (`uninstall.sh`, o `uninstall.ps1`
en Windows), que detiene la instancia en ejecución y elimina:

- el binario de pi-web (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` en instalaciones independientes)
- el archivo de versión (`~/.pi/agent/pi-web-version`)
- el archivo de estado de ejecución (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuración de arranque automático (plist de launchd en macOS, servicio de usuario de systemd en Linux, entrada de la clave Run + scripts lanzadores en Windows)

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

Por defecto, pi-web se enlaza a `127.0.0.1`. Si Tailscale está en ejecución con MagicDNS **y `PI_WEB_TOKEN` está definido**, pi-web también ejecuta `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` e imprime la URL HTTPS de la tailnet. Sin token, pi-web se queda solo en loopback y omite Tailscale Serve, de modo que los equipos de la tailnet no pueden acceder al agente sin autenticarse. Cualquier enlace explícito que no sea de loopback también requiere que `PI_WEB_TOKEN` esté definido; pasa `--insecure` para saltarte esta exigencia en pruebas locales.

## Acceso remoto

Deja pi-web escuchando en local y usa desde tu teléfono o portátil, dentro de la tailnet, la URL HTTPS de Tailscale que se imprime.

En macOS, instala y abre Tailscale de forma interactiva, aprueba la solicitud de administrador e inicia sesión. Después ejecuta `/pi-web restart` y, a continuación, `/remote`.

En Linux, permite que tu usuario gestione Tailscale antes de instalar o ejecutar pi-web; de lo contrario, `tailscale serve` puede requerir sudo y el arranque automático puede fallar:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Por defecto, pi-web se niega a enlazarse a una dirección que no sea de loopback si `PI_WEB_TOKEN` no está definido; de lo contrario, cualquiera que pudiera llegar a la dirección enlazada podría ver las sesiones y enviar instrucciones a pi. Para saltarte esta protección en pruebas en la red local, pasa `--insecure`. **No uses `--insecure` en Tailscale ni en ninguna dirección accesible desde fuera de tu equipo.**
>
> Los clientes pueden pasar el token mediante la cabecera `Authorization: Bearer <token>`, la cabecera `X-Pi-Token` o, una sola vez, mediante `?token=<token>` (o el formulario de inicio de sesión). Cuando el token llega en la cadena de consulta, pi-web establece una cookie `pi_token` y redirige a la misma URL sin el token, para que no permanezca en la barra de direcciones ni en el historial del navegador. En scripts y automatizaciones, es preferible usar la cabecera.

## Usa tus otros equipos

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros equipos, por ejemplo un ordenador de sobremesa y un servidor doméstico. Abres pi-web en un equipo y este se conecta a los demás a través de Tailscale. Cada equipo conserva sus propias sesiones, repositorios, herramientas y acceso a los modelos.

> **Seguridad:** cualquiera que pueda usar este pi-web puede ejecutar comandos en todos los equipos que añadas. Añade solo equipos que sean tuyos, mantén ambos tokens en secreto y añádelos a un pi-web en el que confíes tanto como en los propios equipos. El acceso es en un solo sentido: el equipo que añades no puede usar este.

**En cada equipo que quieras añadir:**

1. Instala pi e inicia sesión en un proveedor de modelos.
2. Instala Tailscale y únete a la misma tailnet.
3. Instala pi-web. Debe ser una versión que tenga **Settings → Machines**.
4. Averigua su URL con `/pi-web status` y su token con `/pi-web token`, ambos desde dentro de pi. Usa la URL `remote:` y omite `?token=` y todo lo que venga después. Debería tener un aspecto como `https://machine.tailnet.ts.net:31415`.

**En el equipo en el que abres pi-web:**

1. Asegúrate de que también tenga un token. pi-web se niega a añadir equipos sin él. Si `/pi-web token` no muestra ninguno, define uno con `/pi-web set-token <token>` y luego ejecuta `/pi-web restart`. Al reiniciar se detienen las sesiones que estén en ejecución.
2. Abre **Settings → Machines** y elige **Add machine**.
3. Introduce la URL de Tailscale y el token del otro equipo, elige **Test connection** y guarda.

La cabecera tiene ahora un botón de equipos. Empieza en **All machines**, que lo muestra todo en un solo lugar:

- La barra lateral enumera los proyectos y sesiones de todos los equipos, agrupados por equipo.
- **Manage Projects** tiene un menú **Machine** para elegir en qué equipo estás haciendo cambios.
- La búsqueda (`⌘K`) encuentra sesiones en todos los equipos en cuanto escribes.

La barra situada debajo del cuadro de mensaje muestra cuánta CPU y memoria está usando el equipo de la sesión. Puedes desactivarla en **Settings → Session Display**.

Para ver un solo equipo a la vez, elígelo en el botón de la cabecera. pi-web recuerda tu elección en este navegador.

Cada sesión sigue ejecutándose en su propio equipo, y el cuadro de mensaje muestra en cuál. Los archivos, git, notas, modelos y servidores MCP de la sesión pertenecen a ese equipo, y también sus programaciones. Tu tema, fuentes, idioma y sonidos son los mismos en todos. Puedes tener sesiones de distintos equipos abiertas en pestañas diferentes. Para mantener varias pestañas de sesión abiertas a la vez, usa la URL HTTPS de Tailscale: mediante `http://127.0.0.1`, una tercera puede dejar de cargar.

### Ajustes para varios equipos

**Settings**, en el pi-web que abres, gestiona todos tus equipos.

- **Un único conjunto para todos los equipos:** tema, fuentes, idioma, sonidos, notificaciones y lo que muestran las sesiones. Cámbialo una vez y se aplica a las sesiones de todos los equipos.
- **Independientes para cada equipo:** modelo predeterminado, servidores MCP, programaciones, títulos de sesión y algunas otras opciones. Elige un equipo en la parte superior de la sección y luego cambia sus ajustes. **Schedules** enumera todos los equipos a la vez.

La página **Schedules** enumera las programaciones de todos los equipos. Cada una se ejecuta en el equipo al que pertenece, y solo mientras pi-web esté en ejecución allí.

No puedes cambiar los ajustes de un equipo mientras está sin conexión. Los demás siguen funcionando.

### Estado de los equipos

| Estado | Qué hacer |
|---|---|
| Ready | Nada |
| Offline | Los demás equipos siguen funcionando. Comprueba que el equipo esté encendido, conectado a Tailscale y ejecutando pi-web |
| Token rejected | Su token ha cambiado. Edita el equipo e introduce el nuevo |
| Needs a pi-web update | Actualízalo desde aquí, consulta más abajo |
| pi has no usable model | Inicia sesión en un proveedor de modelos en pi en ese equipo |

### Actualizar pi-web en tus equipos

**Settings → Machines** muestra la versión de cada equipo, incluido el que estás usando. **Check for updates** busca una nueva versión. **Update** actualiza un equipo, y **Update all** actualiza todos los equipos que lo necesiten. Mientras tanto, puedes cerrar la página.

- pi-web se reinicia en cada equipo después de actualizarse. **Esto detiene las sesiones que pi-web está ejecutando allí**, y pi-web indica cuántas son antes de que confirmes. Si otra sesión se inicia allí antes del reinicio, pi-web no se reinicia: el equipo sigue ejecutando la versión anterior y puedes actualizarlo de nuevo más tarde. Aun así, un mensaje enviado en los últimos segundos antes de un reinicio puede perderse, así que evita empezar trabajo en un equipo mientras se actualiza.
- **Update all** actualiza primero los demás equipos y en último lugar el que estás usando. Si uno falla, se detiene ahí y muestra qué ha ido mal.
- Se omiten los equipos que están apagados, rechazan su token o ejecutan una compilación de desarrollo.
- Si iniciaste pi-web a mano en un equipo, nada puede volver a iniciarlo tras la actualización. En ese caso, pi-web instala la actualización y te pide que lo reinicies allí. Las versiones beta.45 y anteriores no pueden detectarlo: pi-web se detiene en ese equipo y tienes que iniciarlo de nuevo.

También puedes pedírselo a pi, por ejemplo «update pi-web on all my machines».

Quitar un equipo solo lo elimina de la lista; sus sesiones se quedan donde están. Para revocar el acceso, por ejemplo después de perder un portátil, cambia `PI_WEB_TOKEN` en los equipos que se habían añadido en él y luego reinicia pi-web en cada uno de ellos.

Los tokens que introduces se guardan en `~/.pi/agent/pi-web/machines.json`, que solo tu usuario puede leer.

### Headless: un equipo sin sus propias páginas web

Si solo usas un equipo a través de otro pi-web, puedes desactivar sus propias páginas web. Esto se llama modo headless. Es el mismo pi-web: las sesiones, programaciones y ajustes funcionan como antes, pero solo desde el pi-web al que se ha añadido el equipo. La dirección propia del equipo no muestra páginas ni formulario de inicio de sesión.

Primero añade el equipo a tu pi-web principal y comprueba que su estado sea **Ready**.

**Activarlo.** En el equipo que no debe tener páginas:

1. Añade esta línea a `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Ejecuta `/pi-web restart` en pi. Esto detiene las sesiones que se estén ejecutando en ese equipo.

**Desactivarlo.** Elimina la línea y vuelve a ejecutar `/pi-web restart`.

Si inicias pi-web a mano, usa `pi-web --headless` en su lugar. El modo headless necesita un token: pi-web no arranca sin él.

> Mientras un equipo está en modo headless y tu pi-web principal está apagado, no puedes acceder a ese equipo desde un navegador. Aún puedes usar pi en su terminal.

## Chat en el navegador

Abre la página de una sesión y usa el editor de la parte inferior para continuar exactamente esa sesión.

- `Enter` envía, `Shift+Enter` inserta una línea nueva
- Pega imágenes directamente en el editor o selecciónalas con el botón de adjuntar
- El selector de modelo y el de nivel de razonamiento están en la barra de herramientas del editor; los cambios se aplican de inmediato al worker de pi subyacente
- Mientras pi está trabajando, `Enter` pone un mensaje en cola hasta que termine la ejecución y `Ctrl+Enter` (o `⌘Enter`) redirige la respuesta actual. En un teléfono, pon el mensaje en cola y toca la flecha de su fila para redirigir. El botón de detener cancela la ejecución
- Escribe `/` al principio de un mensaje para ver plantillas de prompts y skills, o `@` en cualquier parte para indicar la ruta de un archivo o carpeta
- Cada sesión activa tiene su propio worker `pi --mode rpc` dedicado, por lo que las distintas sesiones no se bloquean entre sí

## Arranque automático al iniciar sesión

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

> Para que el servicio se inicie al arrancar el equipo (antes de iniciar sesión), usa en su lugar un servicio del sistema:
> copia `init/pi-web.service` a `/etc/systemd/system/` y usa `sudo systemctl`.

### Windows

El instalador lo configura automáticamente, sin necesidad de permisos de administrador: una
entrada `pi-web` en `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ejecuta `~/.config/pi-web/pi-web-start.vbs` al iniciar sesión, que arranca el binario
oculto (sin ventana de consola) después de cargar `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Para gestionarlo a mano:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

En Windows no hay supervisión del servicio: si pi-web falla, permanece detenido
hasta el siguiente inicio de sesión (launchd/systemd lo reinician automáticamente en las
demás plataformas).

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
