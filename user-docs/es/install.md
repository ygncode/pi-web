# Instalar pi-web

La forma más rápida es a través de pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Después abre `http://127.0.0.1:31415`, o escribe `/web` en pi.

### Con npm 12

Comprueba tu versión con `npm -v`. Con npm 12 hace falta un paso más: inicia pi en un terminal y escribe esto una vez.

```text
/pi-web install
```

npm 12 no ejecuta el instalador de un paquete hasta que lo apruebas. Por eso pi dice "Installed", pero el programa pi-web todavía no está. pi te lo avisa al arrancar.

**Actualizaciones:** a partir de beta.49, el botón de actualizar y `/pi-web update` no necesitan nada más. El programa antiguo sigue ahí después de

- una actualización desde beta.48 o anterior
- `pi update` o `pi install`

En ese caso, inicia pi de nuevo y escribe `/pi-web install`. Primero te pregunta, porque reinicia pi-web y detiene las ejecuciones que este inició.

Si `/pi-web install` no existe, tu paquete es beta.48 o anterior. Estos comandos instalan su programa:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si instalaste con `-l`, usa en su lugar la carpeta `.pi/npm` del proyecto.

Esto solo lo hemos probado en Linux.

## Qué necesitas

- **[pi](https://pi.dev)**, versión 0.80.5 o posterior, con la sesión iniciada en un proveedor de modelos.
- **macOS, Linux o Windows**, en un procesador Intel/AMD o ARM.
- **En Windows**, un shell bash para pi, por ejemplo el de [Git for Windows](https://git-scm.com/download/win).
- **Opcional:** [Tailscale](https://tailscale.com) para abrir pi-web en otros dispositivos, y la CLI de GitHub `gh` para ver y abrir pull requests.

## Qué hace el comando

Con npm 12, los tres primeros puntos solo ocurren después de [`/pi-web install`](#with-npm-12).

- Descarga el programa pi-web para tu ordenador en `~/.pi/agent/bin`.
- Crea un token de acceso en `~/.config/pi-web/env`, salvo que ya tengas uno.
- Arranca pi-web, y lo vuelve a arrancar cada vez que inicias sesión en el ordenador.
- Añade a pi los comandos `/web`, `/remote`, `/refresh` y `/pi-web`. En un pi que ya esté abierto, ejecuta `/reload` para tenerlos.

### Instalar para un solo proyecto

Con `-l`, pi anota el paquete en el archivo `.pi/settings.json` del proyecto actual, para que quienes usen el proyecto también lo tengan:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instalar sin el paquete de pi

Esto instala solo el programa y lo arranca al iniciar sesión en el ordenador. No incluye los comandos en pi ni `pi-web-ctl`.

macOS y Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, en PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Se instala en `/usr/local/bin`, o en `~/.pi/agent/bin` en Windows.

## Descargar el programa por tu cuenta

Cada [release en GitHub](https://github.com/ygncode/pi-web/releases) tiene estos archivos:

| Ordenador | Archivo |
|---|---|
| Mac con Apple silicon | `pi-web-darwin-arm64` |
| Mac con Intel | `pi-web-darwin-amd64` |
| Linux, Intel o AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel o AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

En macOS y Linux, dale permiso de ejecución al archivo y arráncalo:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` abre el navegador. Un pi-web que arrancas así no vuelve a arrancar cuando inicias sesión en el ordenador; consulta [Arranque al iniciar sesión](#start-at-login).

## Compilar desde el código fuente

Necesitas [Go](https://go.dev) 1.26 o posterior, y Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Usa `make build`, no `go build` solo: primero se compilan las páginas web, que pasan a formar parte del programa. Para ejecutar tu compilación en lugar de la instalada, consulta [Ejecutar tu propia compilación](https://github.com/ygncode/pi-web#run-your-own-build).

## Actualizar

pi-web busca una versión nueva cada seis horas. Cuando hay una, **Versión**, en el menú de la sesión (**⋯**), la muestra con un botón para actualizar y reiniciar. En pi, `/pi-web update` hace lo mismo, pero no pregunta antes.

**Con npm 12,** una actualización desde beta.48 o anterior deja el programa antiguo en su sitio. [Qué hacer](#with-npm-12)

Esto funciona con un pi-web que hayas instalado a través de pi. Si usaste el [script sin el paquete de pi](#install-without-the-pi-package), vuelve a ejecutar el script. Si descargaste o compilaste el programa por tu cuenta, vuelve a hacerlo.

Una actualización reinicia pi-web. Eso detiene las ejecuciones que inició pi-web y cierra los [terminales](browser-terminal.md) abiertos, salvo [en Linux, donde siguen funcionando](#on-linux-sessions-go-on-while-pi-web-restarts). Las sesiones en sí se conservan. Los programas que pi inició en segundo plano también pueden cerrarse. Antes de que pulses el botón, la ventana dice cuántas ejecuciones y terminales hay, y de cuántos trabajos en segundo plano tiene constancia. Si mientras tanto empieza una ejecución o se abre un terminal, pi-web no se reinicia y vuelve a preguntar.

Si arrancaste pi-web a mano en macOS o Linux, puede que se quede apagado después de la actualización hasta que lo arranques de nuevo. La ventana te lo advierte.

**Versión** siempre actualiza el pi-web que has abierto, también mientras miras una sesión de otra máquina. Si tienes varias máquinas, actualízalas todas desde **Ajustes → Máquinas**. [Cómo funciona](machines.md#update-pi-web-on-your-machines) Los ordenadores que conectaste al sitio web de piremotecontrol también se pueden [actualizar desde allí](remote-access.md#update-pi-web-from-the-website).

### En Linux, las sesiones siguen mientras pi-web se reinicia

A partir de beta.64, las respuestas en curso, las llamadas a herramientas y los comandos `!` siguen mientras pi-web se reinicia, se actualiza o falla, y también los trabajos en segundo plano de una sesión. La página los vuelve a mostrar después. Para esto, pi-web tiene que funcionar como servicio de systemd, tal como lo configura el instalador. [Los terminales hacen lo mismo](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- La actualización a beta.64 todavía detiene las sesiones en ejecución, porque la hace la versión anterior. Los terminales que abriste en beta.63 siguen.
- La ventana previa a una actualización solo nombra lo que se va a cerrar.
- `/pi-web stop` y la desinstalación lo cierran todo. También se cierra todo si pi-web no vuelve en 10 minutos, y cuando el ordenador se reinicia.
- Antes de instalar a mano una versión anterior, escribe `/pi-web stop`. Si no, dos pi pueden trabajar en la misma sesión.

En macOS, en Windows y con un pi-web que hayas arrancado a mano, todo se cierra con pi-web.

### Actualizar automáticamente

pi-web se actualiza solo por la noche. Esto está **activado** salvo que lo desactives, en cada ordenador por separado: **Ajustes → Máquinas → Actualizar automáticamente**, o `pi-web-ctl server auto-update off`. Una vez desactivado, se queda desactivado.

**Se te avisa antes de la primera actualización.** Un aviso en pi-web lo dice una vez, con un botón para desactivarlo. La primera actualización llega al menos 24 horas después de que lo hayas visto. Un ordenador en el que nadie abre pi-web no se actualiza solo.

Solo se actualiza cuando se cumple todo esto:

- En ese ordenador son entre las 02:00 y las 05:00, y el ordenador está encendido.
- Durante 30 minutos no se ha ejecutado nada: ninguna sesión, ningún terminal, ningún trabajo en segundo plano del que pi-web tenga constancia. Tampoco hay ninguna [programación](schedules.md) a punto de ejecutarse.
- La versión nueva lleva publicada 12 horas. Si en ese tiempo resulta que falla, todavía podemos retirarla.

La próxima vez que abras pi-web, te dice una vez qué versión tiene ahora, o qué ha fallado. Si la versión nueva no arranca, vuelve la anterior, y pi-web no vuelve a probar esa versión por su cuenta. Si no se puede instalar, por ejemplo porque no hay red, pi-web lo intenta como máximo tres noches. Lo mismo si cada vez empieza a ejecutarse algo en el ordenador.

Esto no funciona en Windows, si arrancaste pi-web a mano, si los ajustes de pi mantienen pi-web en una versión concreta, o si pi usa un gestor de paquetes distinto de npm. En esos casos, el interruptor explica el motivo.

## Arranque al iniciar sesión

El instalador configura esto:

| Sistema | Cómo arranca |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario de systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Una entrada en la clave Run del registro, que arranca pi-web sin ventana |

En macOS y Linux también vuelve a arrancar después de un fallo. En Windows, no. En los tres, una nueva sesión de pi arranca pi-web si no está funcionando.

`/pi-web start`, `/pi-web stop` y `/pi-web restart` funcionan en los tres. Si lo detienes, pi-web se queda apagado hasta el próximo inicio de sesión en el ordenador o hasta que vuelvas a iniciar pi. En Linux también puedes usar systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un servicio de usuario de Linux arranca cuando inicias sesión. Para que pi-web funcione desde el arranque del equipo, por ejemplo en un servidor, permite que tus servicios se ejecuten sin iniciar sesión:

```bash
sudo loginctl enable-linger $USER
```

## Usar tus otras máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros ordenadores. Esto tiene su propia página: [Varias máquinas](machines.md).

## Desinstalar

Escribe esto en pi, en un terminal:

```text
/pi-web uninstall
```

Primero te pregunta. Después detiene pi-web, las ejecuciones que inició y sus terminales abiertos, y elimina el programa, el arranque al iniciar sesión y el paquete de pi. Reinicia pi después, para que también desaparezcan sus comandos de pi-web.

- A partir de beta.64, también puedes hacerlo en un terminal de pi-web. Ese terminal se cierra como último paso. Con beta.63 en Linux, usa otro terminal: allí, la desinstalación se queda a medias.
- `pi remove` por sí solo deja pi-web funcionando, porque npm ya no ejecuta el script de desinstalación de un paquete.
- Si usabas Tailscale, elimina también la dirección: `tailscale serve --https=31415 off`.
- Si usabas el [sitio web de piremotecontrol](remote-access.md#the-piremotecontrol-website), la desinstalación elimina aquí su clave. Si puede que otro pi-web de este ordenador use la clave, esta se queda, y el desinstalador te dice dónde está y cómo eliminarla. Quita también el ordenador en el sitio web, en **Settings → Machines**.

### Con beta.48 o anterior

Estas versiones no tienen `/pi-web uninstall`. Ejecuta tú su script de desinstalación y después elimina el paquete.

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
