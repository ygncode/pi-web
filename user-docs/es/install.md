# Instalar pi-web

Con una sola línea se instala lo que falte: pi, pi-web y sus comandos en pi. Pregunta antes de instalar pi, y el instalador de pi puede incluir Node.js.

En macOS y Linux, en un terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

En Windows, en PowerShell, no como administrador:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Después abre `http://127.0.0.1:31415`. Si pi es nuevo en este ordenador, necesita un modelo la primera vez: abre un terminal nuevo, ejecuta `pi`, escribe `/login` y elige un proveedor.

- Si un Linux recién instalado no tiene `curl`, instálalo primero, por ejemplo con `sudo apt install curl`.
- En Windows también te ofrece Git for Windows, que pi necesita para los comandos de shell.
- **En Windows, con beta.64,** el instalador puede terminar con "is installed, but it does not answer yet" aunque pi-web esté funcionando. Abre la dirección de arriba para comprobarlo. La próxima versión lo corrige.
- Lo hemos probado en ordenadores de prueba recién instalados con Linux, macOS (Apple silicon), Windows Server 2025 y Windows 11 en ARM. No hemos probado Windows 10, ni Windows sin permisos de administrador.

### Con pi

Si ya tienes pi, esto es igual en todos los sistemas:

```bash
pi install npm:@ygncode/pi-web@beta
```

Después abre `http://127.0.0.1:31415`, o escribe `/web` en pi.

### Con npm 12

Comprueba tu versión con `npm -v`. Con npm 12, `pi install` necesita un paso más: inicia pi en un terminal y escribe esto una vez.

```text
/pi-web install
```

npm 12 no ejecuta el instalador de un paquete hasta que lo apruebas. Por eso pi dice "Installed", pero el programa pi-web sigue sin estar. pi te lo avisa al iniciarse.

**Actualizaciones:** desde beta.49, el botón de actualizar y `/pi-web update` no necesitan nada más. El programa antiguo sigue ahí después de

- una actualización desde beta.48 o anterior
- `pi update` o `pi install`

En ese caso, vuelve a iniciar pi y escribe `/pi-web install`. Pregunta antes, porque reinicia pi-web y detiene las ejecuciones que ha iniciado.

Si `/pi-web install` no se reconoce, tu paquete es beta.48 o anterior. Estos comandos instalan su programa:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si instalaste con `-l`, usa la carpeta `.pi/npm` del proyecto.

Esto solo lo hemos probado en Linux.

## Qué necesitas

- **[pi](https://pi.dev)**, versión 0.80.5 o posterior, con la sesión iniciada en un proveedor de modelos. La línea para un ordenador nuevo puede instalarlo.
- **macOS, Linux o Windows**, en un procesador Intel/AMD o ARM.
- **En Windows**, un shell bash para pi, por ejemplo el de [Git for Windows](https://git-scm.com/download/win).
- **Opcional:** [Tailscale](https://tailscale.com) para abrir pi-web en otros dispositivos, y la CLI de GitHub `gh` para ver y abrir pull requests.

## Qué hace el comando

Con npm 12, los tres primeros puntos solo ocurren después de [`/pi-web install`](#with-npm-12).

- Descarga el programa pi-web para tu ordenador en `~/.pi/agent/bin`.
- Crea un token de acceso en `~/.config/pi-web/env`, si no tienes ya uno.
- Inicia pi-web, y vuelve a iniciarlo cada vez que inicias sesión en el ordenador.
- Añade a pi los comandos `/web`, `/remote`, `/refresh` y `/pi-web`. En un pi que ya esté abierto, ejecuta `/reload` para tenerlos.

### Instalar para un solo proyecto

Con `-l`, pi registra el paquete en `.pi/settings.json` del proyecto actual, para que las demás personas que usen el proyecto también lo tengan:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instalación sin el paquete de pi

Hasta principios de enero de 2027, la línea para un ordenador nuevo instalaba solo el programa: en `/usr/local/bin`, o en `~/.pi/agent/bin` en Windows. Los comandos en pi no se incluían. Ahora pone el programa en `~/.pi/agent/bin` y añade el paquete de pi. Solo si falta pi y no dejas que lo instale, obtienes únicamente el programa.

Si tienes pi-web en `/usr/local/bin`, [la misma línea](#install-pi-web) lo actualiza ahí, sin los comandos en pi. Para tenerlos, espera a que no haya nada en ejecución, elimina el programa y vuelve a ejecutar [la línea](#install-pi-web):

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

A partir de entonces, pi-web se inicia desde `~/.pi/agent/bin`. Tus sesiones, ajustes y token se conservan. Haz lo mismo si has ejecutado `pi install` teniendo el programa antiguo: si no, quedan dos, y la línea solo actualiza el antiguo.

## Descargar el programa por tu cuenta

Cada [versión publicada en GitHub](https://github.com/ygncode/pi-web/releases) tiene estos archivos:

| Ordenador | Archivo |
|---|---|
| Mac con Apple silicon | `pi-web-darwin-arm64` |
| Mac con Intel | `pi-web-darwin-amd64` |
| Linux, Intel o AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel o AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

En macOS y Linux, haz que el archivo sea ejecutable e inícialo:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` abre el navegador. Un pi-web que inicias así no vuelve a iniciarse cuando inicias sesión en el ordenador; consulta [Inicio al iniciar sesión](#start-at-login).

## Compilar desde el código fuente

Necesitas [Go](https://go.dev) 1.26 o posterior, y Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Usa `make build`, no solo `go build`: primero se generan las páginas web, que pasan a formar parte del programa. Para ejecutar tu compilación en lugar de la instalada, consulta [Run your own build](https://github.com/ygncode/pi-web#run-your-own-build).

## Actualizar

pi-web busca una versión nueva cada seis horas. Cuando la hay, **Versión** en el menú de la sesión (**⋯**) la muestra, con un botón para actualizar y reiniciar. En pi, `/pi-web update` hace lo mismo, pero no pregunta antes.

**Con npm 12,** una actualización desde beta.48 o anterior deja el programa antiguo. [Qué hacer](#with-npm-12)

Esto funciona con un pi-web que hayas instalado a través de pi. Si usaste el [script sin el paquete de pi](#install-without-the-pi-package), vuelve a ejecutar el script. Si descargaste o compilaste el programa por tu cuenta, vuelve a hacerlo.

Una actualización reinicia pi-web. Eso detiene las ejecuciones que pi-web ha iniciado y cierra los [terminales](browser-terminal.md) abiertos, excepto [en Linux, donde siguen funcionando](#on-linux-sessions-go-on-while-pi-web-restarts). Las sesiones en sí se conservan. Los programas que pi inició en segundo plano también pueden terminar. La ventana indica cuántas ejecuciones y terminales hay antes de que pulses el botón, y cuántas tareas en segundo plano conoce. Si entretanto empieza una ejecución o se abre un terminal, pi-web no se reinicia y vuelve a preguntar.

Si iniciaste pi-web a mano en macOS o Linux, puede quedarse apagado después de la actualización hasta que lo inicies de nuevo. La ventana te avisa.

**Versión** siempre actualiza el pi-web que has abierto, también cuando estás viendo una sesión de otra máquina. Con varias máquinas, actualízalas todas desde **Ajustes → Máquinas**. [Cómo funciona](machines.md#update-pi-web-on-your-machines) Los ordenadores que hayas conectado al sitio web de piremotecontrol también se pueden [actualizar desde allí](remote-access.md#update-pi-web-from-the-website).

### En Linux, las sesiones continúan mientras pi-web se reinicia

Desde beta.64, las respuestas en curso, las llamadas a herramientas y los comandos `!` continúan mientras pi-web se reinicia, se actualiza o falla, y también las tareas en segundo plano de una sesión. La página vuelve a mostrarlos después. Para esto, pi-web tiene que funcionar como servicio de systemd, tal como lo configura el instalador. [Los terminales hacen lo mismo](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- La propia actualización a beta.64 todavía detiene las sesiones en ejecución, porque la hace la versión antigua. Los terminales que abriste en beta.63 siguen funcionando.
- La ventana previa a una actualización solo nombra lo que va a terminar.
- `/pi-web stop` y la desinstalación lo terminan todo. También termina todo si pi-web está ausente durante 10 minutos, y cuando el ordenador se reinicia.
- Antes de instalar a mano una versión anterior, escribe `/pi-web stop`. Si no, dos pi pueden trabajar en la misma sesión.

En macOS, en Windows y con un pi-web que hayas iniciado a mano, todo termina junto con pi-web.

### Actualizar automáticamente

pi-web se actualiza solo por la noche. Esto está **activado** a menos que lo desactives, en cada ordenador por separado: **Ajustes → Máquinas → Actualizar automáticamente**, o `pi-web-ctl server auto-update off`. Una vez desactivado, se queda desactivado.

**Se te avisa antes de la primera actualización.** Un aviso en pi-web lo dice una vez, con un botón para desactivarlo. La primera actualización llega al menos 24 horas después de que lo hayas visto. Un ordenador cuyo pi-web nadie abre no se actualiza solo.

Solo se actualiza cuando se cumple todo esto:

- Son entre las 02:00 y las 05:00 en ese ordenador, y el ordenador está encendido.
- Durante 30 minutos no se ha ejecutado nada: ninguna sesión, ningún terminal, ninguna tarea en segundo plano que pi-web conozca. Tampoco está a punto de tocar ninguna de las [programaciones](schedules.md).
- La versión nueva lleva 12 horas publicada. Si en ese tiempo resulta que está rota, todavía podemos retirarla.

La siguiente vez que abres pi-web, te dice una vez qué versión tiene ahora, o qué ha fallado. Si la versión nueva no arranca, vuelve la antigua, y pi-web no intenta instalar otra vez esa versión por su cuenta. Si no se puede instalar, por ejemplo por falta de red, pi-web lo intenta como máximo tres noches. Lo mismo si cada vez empieza a ejecutarse algo en el ordenador.

Esto no funciona en Windows, si iniciaste pi-web a mano, si los ajustes de pi mantienen pi-web en una versión concreta o si pi usa un gestor de paquetes distinto de npm. En ese caso, el interruptor indica el motivo.

## Inicio al iniciar sesión

El instalador lo configura:

| Sistema | Cómo se inicia |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario de systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Una entrada en la clave Run del registro, que inicia pi-web sin ventana |

En macOS y Linux también vuelve a iniciarse después de un fallo. En Windows no. En los tres, una nueva sesión de pi inicia pi-web si no está funcionando.

`/pi-web start`, `/pi-web stop` y `/pi-web restart` funcionan en los tres. Después de detenerlo, pi-web se queda apagado hasta la próxima vez que inicies sesión en el ordenador o hasta que vuelvas a iniciar pi. En Linux también puedes usar systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un servicio de usuario de Linux se inicia cuando inicias sesión. Para que pi-web funcione desde el arranque, por ejemplo en un servidor, permite que tus servicios se ejecuten sin que inicies sesión:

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

Pregunta antes. Después detiene pi-web, las ejecuciones que ha iniciado y sus terminales abiertos, y elimina el programa, el inicio automático y el paquete de pi. Reinicia pi a continuación, para que desaparezcan también sus comandos de pi-web.

- Desde beta.64, también puedes hacerlo en un terminal de pi-web. Ese terminal se cierra como último paso. Con beta.63 en Linux, usa otro terminal: allí, la desinstalación se queda a medias.
- `pi remove` por sí solo deja pi-web funcionando, porque npm ya no ejecuta el script de desinstalación propio de un paquete.
- Si usaste Tailscale, elimina también la dirección: `tailscale serve --https=31415 off`.
- Si usaste el [sitio web de piremotecontrol](remote-access.md#the-piremotecontrol-website), la desinstalación elimina aquí su clave. Si es posible que otro pi-web de este ordenador use la clave, esta se conserva, y el desinstalador indica dónde está y cómo eliminarla. Quita también el ordenador en el sitio web, en **Ajustes → Máquinas**.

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
