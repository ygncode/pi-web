# Instalar pi-web

Lo más rápido es hacerlo desde pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Después abre `http://127.0.0.1:31415` o escribe `/web` en pi.

### Con npm 12

Comprueba tu versión con `npm -v`. Con npm 12 hace falta un paso más: inicia pi en un terminal y escribe esto una sola vez.

```text
/pi-web install
```

npm 12 no ejecuta el instalador de un paquete hasta que tú lo apruebas. Por eso pi dice "Installed", pero el programa pi-web todavía falta. pi te avisa de ello al iniciarse.

**Actualizaciones:** a partir de beta.49, el botón de actualización y `/pi-web update` no necesitan nada más. El programa antiguo sigue ahí después de

- una actualización desde beta.48 o anterior
- `pi update` o `pi install`

En ese caso, vuelve a iniciar pi y escribe `/pi-web install`. Antes te pide confirmación, porque reinicia pi-web y detiene las ejecuciones que este inició.

Si `/pi-web install` no se reconoce, tu paquete es beta.48 o anterior. Estos comandos instalan su programa:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si instalaste con `-l`, usa en su lugar la carpeta `.pi/npm` del proyecto.

Solo lo hemos probado en Linux.

## Qué necesitas

- **[pi](https://pi.dev)**, versión 0.80.5 o posterior, con la sesión iniciada en un proveedor de modelos.
- **macOS, Linux o Windows**, en un procesador Intel/AMD o ARM.
- **En Windows**, un shell bash para pi, por ejemplo el de [Git for Windows](https://git-scm.com/download/win).
- **Opcional:** [Tailscale](https://tailscale.com) para abrir pi-web en otros dispositivos, y la CLI de GitHub `gh` para ver y abrir pull requests.

## Qué hace el comando

Con npm 12, los tres primeros puntos solo ocurren después de [`/pi-web install`](#with-npm-12).

- Descarga el programa pi-web para tu ordenador en `~/.pi/agent/bin`.
- Crea un token de acceso en `~/.config/pi-web/env`, salvo que ya tengas uno.
- Inicia pi-web y lo vuelve a iniciar cada vez que inicias sesión en el ordenador.
- Añade a pi los comandos `/web`, `/remote`, `/refresh` y `/pi-web`. Si ya tienes un pi abierto, ejecuta `/reload` en él para que aparezcan.

### Instalar para un solo proyecto

Con `-l`, pi anota el paquete en el archivo `.pi/settings.json` del proyecto actual, para que también lo reciban las demás personas que usan el proyecto:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instalar sin el paquete de pi

Esto instala solo el programa y lo inicia cuando inicias sesión en el ordenador. No incluye los comandos de pi ni `pi-web-ctl`.

macOS y Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, en PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Se instala en `/usr/local/bin` o, en Windows, en `~/.pi/agent/bin`.

## Descargar el programa tú mismo

Cada [versión publicada en GitHub](https://github.com/ygncode/pi-web/releases) tiene estos archivos:

| Ordenador | Archivo |
|---|---|
| Mac con Apple silicon | `pi-web-darwin-arm64` |
| Mac con Intel | `pi-web-darwin-amd64` |
| Linux, Intel o AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel o AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

En macOS y Linux, haz ejecutable el archivo e inícialo:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` abre el navegador. Si inicias pi-web de esta forma, no se vuelve a iniciar cuando inicias sesión en el ordenador; consulta [Iniciar al entrar en el ordenador](#start-at-login).

## Compilar desde el código fuente

Necesitas [Go](https://go.dev) 1.26 o posterior y Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Usa `make build`, no solo `go build`: primero se compilan las páginas web, que pasan a formar parte del programa. Para ejecutar tu compilación en lugar de la versión instalada, consulta [Ejecutar tu propia compilación](https://github.com/ygncode/pi-web#run-your-own-build).

## Actualizar

pi-web busca una versión nueva cada seis horas. Cuando la hay, **Versión**, en el menú de la sesión (**⋯**), la muestra con un botón para actualizar y reiniciar. En pi, `/pi-web update` hace lo mismo, pero no pide confirmación antes.

**Con npm 12,** una actualización desde beta.48 o anterior deja el programa antiguo en su sitio. [Qué hacer](#with-npm-12)

Esto funciona si instalaste pi-web a través de pi. Si usaste el [script sin el paquete de pi](#install-without-the-pi-package), vuelve a ejecutar el script. Si descargaste o compilaste el programa tú mismo, vuelve a hacerlo.

Una actualización reinicia pi-web. Eso detiene las ejecuciones que pi-web inició y cierra los [terminales](browser-terminal.md) abiertos. Las sesiones en sí se conservan. También pueden cerrarse programas que pi inició en segundo plano. Antes de que pulses el botón, la ventana indica cuántas ejecuciones y terminales hay, y de cuántos trabajos en segundo plano tiene constancia. Si mientras tanto empieza una ejecución o se abre un terminal, pi-web no se reinicia y vuelve a preguntar.

Si iniciaste pi-web a mano en macOS o Linux, puede quedarse apagado después de la actualización hasta que lo vuelvas a iniciar. La ventana te avisa.

**Versión** siempre actualiza el pi-web que abriste, aunque estés viendo una sesión de otra máquina. Si tienes varias máquinas, actualízalas todas desde **Ajustes → Máquinas**. [Cómo funciona](machines.md#update-pi-web-on-your-machines) Los ordenadores que conectaste al sitio web piremotecontrol también se pueden [actualizar desde allí](remote-access.md#update-pi-web-from-the-website).

### Actualizar automáticamente

pi-web también puede actualizarse solo por la noche. Esta opción está en **desactivado** hasta que la actives, en cada ordenador por separado: **Ajustes → Máquinas → Actualizar automáticamente**, o `pi-web-ctl server auto-update on`.

Solo se actualiza cuando se cumple todo esto:

- Son entre las 02:00 y las 05:00 en ese ordenador, y el ordenador está encendido.
- Durante 30 minutos no ha habido nada en marcha: ninguna sesión, ningún terminal, ningún trabajo en segundo plano del que pi-web tenga constancia. Tampoco hay ninguna [programación](schedules.md) a punto de ejecutarse.
- La versión nueva lleva 12 horas publicada. Si en ese tiempo resulta que está rota, todavía podemos retirarla.

La próxima vez que abras pi-web, te dice una sola vez qué versión tiene ahora o qué salió mal. Si la versión nueva no se inicia, vuelve la anterior, y pi-web no intenta de nuevo esa versión por su cuenta. Si no se puede instalar, por ejemplo por falta de red, pi-web lo intenta tres noches como máximo. Lo mismo ocurre si cada vez empieza a ejecutarse algo en el ordenador.

Esto no funciona en Windows, ni si iniciaste pi-web a mano, ni si los ajustes de pi mantienen pi-web en una versión fija, ni si pi usa un gestor de paquetes distinto de npm. En esos casos, la página indica el motivo.

## Iniciar al entrar en el ordenador

El instalador lo configura así:

| Sistema | Cómo se inicia |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario de systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Una entrada en la clave Run del registro, que inicia pi-web sin ventana |

En macOS y Linux también se vuelve a iniciar después de un fallo. En Windows no. En los tres, una sesión nueva de pi inicia pi-web si no está en marcha.

`/pi-web start`, `/pi-web stop` y `/pi-web restart` funcionan en los tres. Después de detenerlo, pi-web sigue apagado hasta que vuelvas a iniciar sesión en el ordenador o a iniciar pi. En Linux también puedes usar systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

En Linux, un servicio de usuario se inicia cuando inicias sesión en el ordenador. Para que pi-web esté en marcha desde el arranque, por ejemplo en un servidor, permite que tus servicios se ejecuten sin que hayas iniciado sesión:

```bash
sudo loginctl enable-linger $USER
```

## Usar tus otras máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros ordenadores. Este tema tiene su propia página: [Varias máquinas](machines.md).

## Desinstalar

Escribe esto en pi, en un terminal:

```text
/pi-web uninstall
```

Primero pide confirmación. Después detiene pi-web y las ejecuciones que este inició, y elimina el programa, el inicio automático y el paquete de pi. Al terminar, reinicia pi para que desaparezcan también sus comandos de pi-web.

- `pi remove` por sí solo deja pi-web en marcha, porque npm ya no ejecuta el script de desinstalación propio de un paquete.
- Si usaste Tailscale, elimina también la dirección: `tailscale serve --https=31415 off`.
- Si usaste el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), la desinstalación elimina su clave de este ordenador. Si es posible que otro pi-web de este ordenador use la clave, esta se conserva, y el desinstalador indica dónde está y cómo eliminarla. Quita también el ordenador en el sitio web, en **Ajustes → Máquinas**.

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

Tus datos se conservan en todos los casos: las sesiones en `~/.pi/agent/sessions`, la base de datos `~/.pi/agent/pi-web.sqlite` y el token en `~/.config/pi-web/env`. Si ya no los quieres, bórralos a mano.
