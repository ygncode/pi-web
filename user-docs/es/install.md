# Instalar pi-web

La forma más rápida es con pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Después abre `http://127.0.0.1:31415`, o escribe `/web` en pi.

### Con npm 12

Comprueba tu versión con `npm -v`. Con npm 12 hace falta un paso más: inicia pi en una terminal y escribe esto una vez.

```text
/pi-web install
```

npm 12 no ejecuta el instalador de un paquete hasta que lo apruebes. Por eso pi dice "Installed", pero el programa pi-web sigue sin estar. pi te lo avisa al iniciarse.

**Actualizaciones:** desde beta.49, el botón de actualizar y `/pi-web update` no necesitan nada más. El programa antiguo sigue ahí después de

- una actualización desde beta.48 o anterior
- `pi update` o `pi install`

Entonces vuelve a iniciar pi y escribe `/pi-web install`. Antes te pide confirmación, porque reinicia pi-web y detiene las ejecuciones que inició.

Si `/pi-web install` no se reconoce, tu paquete es beta.48 o anterior. Estos comandos instalan su programa:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si instalaste con `-l`, usa en su lugar la carpeta `.pi/npm` del proyecto.

Solo lo hemos probado en Linux.

## Qué necesitas

- **[pi](https://pi.dev)**, versión 0.80.5 o posterior, con sesión iniciada en un proveedor de modelos.
- **macOS, Linux o Windows**, con procesador Intel/AMD o ARM.
- **En Windows**, una shell bash para pi, por ejemplo la de [Git for Windows](https://git-scm.com/download/win).
- **Opcional:** [Tailscale](https://tailscale.com) para abrir pi-web en otros dispositivos, y la CLI de GitHub `gh` para ver y abrir pull requests.

## Qué hace el comando

Con npm 12, los tres primeros puntos solo ocurren después de [`/pi-web install`](#with-npm-12).

- Descarga el programa pi-web para tu equipo en `~/.pi/agent/bin`.
- Crea un token de acceso en `~/.config/pi-web/env`, salvo que ya tengas uno.
- Inicia pi-web y lo vuelve a iniciar en cada inicio de sesión.
- Añade a pi los comandos `/web`, `/remote`, `/refresh` y `/pi-web`. En un pi que ya esté abierto, ejecuta `/reload` para tenerlos.

### Instalar para un proyecto

Con `-l`, pi registra el paquete en `.pi/settings.json` del proyecto actual, para que quienes usen el proyecto también lo reciban:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instalar sin el paquete de pi

Esto instala solo el programa y lo inicia al entrar. No incluye los comandos de pi ni `pi-web-ctl`.

macOS y Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, en PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Se instala en `/usr/local/bin`, o en `~/.pi/agent/bin` en Windows.

> pi-web lee las sesiones que escribe pi. Si nunca has usado pi en este equipo, inícialo una vez y envía un mensaje. Hasta entonces, pi-web se detiene con `sessions directory not found`.

## Descargar el programa tú mismo

Cada [versión en GitHub](https://github.com/ygncode/pi-web/releases) incluye estos archivos:

| Equipo | Archivo |
|---|---|
| Mac con Apple silicon | `pi-web-darwin-arm64` |
| Mac con Intel | `pi-web-darwin-amd64` |
| Linux, Intel o AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel o AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

En macOS y Linux, haz el archivo ejecutable e inícialo:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` abre el navegador. Un pi-web que inicias así no se vuelve a iniciar al entrar; consulta [Iniciar al entrar](#start-at-login).

## Compilar desde el código fuente

Necesitas [Go](https://go.dev) 1.25 o posterior, y Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Usa `make build`, no solo `go build`: primero se construyen las páginas web y pasan a formar parte del programa. Para ejecutar tu compilación en lugar de la instalada, consulta [Ejecutar tu propia compilación](https://github.com/ygncode/pi-web#run-your-own-build).

## Actualizar

pi-web busca una versión nueva cada seis horas. Cuando hay una, **Versión** en el menú de la sesión (**⋯**) la muestra, con un botón para actualizar y reiniciar. En un teléfono, usa **Ajustes → Máquinas**. En pi, `/pi-web update` hace lo mismo.

**Con npm 12,** una actualización desde beta.48 o anterior deja el programa antiguo en su sitio. [Qué hacer](#with-npm-12)

Esto vale para un pi-web instalado mediante pi. Si usaste el [script sin el paquete de pi](#install-without-the-pi-package), vuelve a ejecutar el script. Si descargaste o compilaste el programa tú mismo, repite ese proceso.

Una actualización reinicia pi-web. Eso detiene las ejecuciones que pi-web inició; las sesiones se conservan.

Con varias máquinas, actualízalas todas desde **Ajustes → Máquinas**. [Cómo funciona](machines.md#update-pi-web-on-your-machines)

## Iniciar al entrar

El instalador lo configura:

| Sistema | Cómo se inicia |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario de systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Una entrada en la clave Run del registro, que inicia pi-web sin ventana |

En macOS y Linux también se reinicia tras un fallo. En Windows no. En los tres, una nueva sesión de pi inicia pi-web si no se está ejecutando.

`/pi-web start`, `/pi-web stop` y `/pi-web restart` funcionan en los tres. Tras un stop, pi-web sigue apagado hasta el próximo inicio de sesión o hasta que vuelvas a iniciar pi. En Linux también puedes usar systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un servicio de usuario de Linux se inicia cuando entras. Para que pi-web se ejecute desde el arranque, por ejemplo en un servidor, permite que tus servicios se ejecuten sin iniciar sesión:

```bash
sudo loginctl enable-linger $USER
```

## Usar tus otras máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros equipos. Esto tiene su propia página: [Varias máquinas](machines.md).

## Desinstalar

Escribe esto en pi, en una terminal:

```text
/pi-web uninstall
```

Antes te pide confirmación. Después detiene pi-web y las ejecuciones que inició, y elimina el programa, el inicio al entrar y el paquete de pi. Reinicia pi después, para que también desaparezcan sus comandos de pi-web.

- `pi remove` por sí solo deja pi-web en marcha, porque npm ya no ejecuta el script de desinstalación propio de un paquete.
- Si usaste Tailscale, elimina también la dirección: `tailscale serve --https=31415 off`.

### Con beta.48 o anterior

Estas versiones no tienen `/pi-web uninstall`. Ejecuta tú mismo su script de desinstalación y después elimina el paquete.

macOS y Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, en PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Sin el paquete de pi

Si [instalaste sin el paquete de pi](#install-without-the-pi-package) en macOS o Linux, ejecuta esto:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Tus datos

Tus datos se conservan en todos los casos: las sesiones en `~/.pi/agent/sessions`, la base de datos `~/.pi/agent/pi-web.sqlite` y el token en `~/.config/pi-web/env`. Bórralos a mano si ya no los quieres.
