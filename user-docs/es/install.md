# Instalar pi-web

Una sola línea instala lo que falta: pi, pi-web y sus comandos en pi. Pregunta antes de instalar pi, y el instalador propio de pi puede traer Node.js.

En macOS y Linux, en un terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

En Windows, en PowerShell, no como administrador:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Después abre `http://127.0.0.1:31415`. Si pi es nuevo en este equipo, necesita un modelo la primera vez: abre un terminal nuevo, ejecuta `pi`, escribe `/login` y elige un proveedor.

- Si un Linux recién instalado no tiene `curl`, instálalo primero, por ejemplo con `sudo apt install curl`.
- En Windows también te ofrece Git for Windows, que pi necesita para los comandos de shell.
- Lo hemos probado en equipos de prueba recién instalados con Linux, macOS (Apple silicon), Windows Server 2025 y Windows 11 en ARM. No hemos probado Windows 10, ni Windows sin permisos de administrador.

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

npm 12 no ejecuta el instalador de un paquete hasta que lo apruebas. Por eso pi dice "Installed", pero el programa pi-web sigue faltando. pi te lo avisa al iniciarse.

**Actualizaciones:** a partir de beta.49, el botón de actualizar y `/pi-web update` no necesitan nada más. El programa antiguo sigue ahí después de

- una actualización desde beta.48 o anterior
- `pi update` o `pi install`

En ese caso, vuelve a iniciar pi y escribe `/pi-web install`. Pregunta primero, porque reinicia pi-web y detiene las ejecuciones que este inició.

Si `/pi-web install` no existe, tu paquete es beta.48 o anterior. Estos comandos instalan su programa:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si instalaste con `-l`, usa en su lugar la carpeta `.pi/npm` del proyecto.

Esto solo lo hemos probado en Linux.

## Qué necesitas

- **[pi](https://pi.dev)**, versión 0.80.5 o posterior, con la sesión iniciada en un proveedor de modelos. La línea para un equipo nuevo puede instalarlo.
- **macOS, Linux o Windows**, en un procesador Intel/AMD o ARM.
- **En Windows**, un shell bash para pi, por ejemplo el de [Git for Windows](https://git-scm.com/download/win).
- **Opcional:** [Tailscale](https://tailscale.com) para abrir pi-web en otros dispositivos, y la CLI de GitHub `gh` para ver y abrir pull requests.

## Qué hace el comando

Con npm 12, los tres primeros puntos solo ocurren después de [`/pi-web install`](#with-npm-12).

- Descarga el programa pi-web para tu equipo en `~/.pi/agent/bin`.
- Crea un token de acceso en `~/.config/pi-web/env`, salvo que ya tengas uno.
- Inicia pi-web, y lo vuelve a iniciar cada vez que entras en tu cuenta del equipo.
- Añade a pi los comandos `/web`, `/remote`, `/refresh` y `/pi-web`. En un pi que ya esté abierto, ejecuta `/reload` para tenerlos.

### Instalar para un solo proyecto

Con `-l`, pi anota el paquete en `.pi/settings.json` del proyecto actual, para que quienes usen el proyecto también lo tengan:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instalar sin el paquete de pi

Hasta principios de enero de 2027, la línea para un equipo nuevo instalaba solo el programa: en `/usr/local/bin`, o en `~/.pi/agent/bin` en Windows. Los comandos de pi no estaban incluidos. Ahora pone el programa en `~/.pi/agent/bin` y añade el paquete de pi. Solo si falta pi y no le dejas instalarlo, obtienes únicamente el programa.

Si tienes pi-web en `/usr/local/bin`, [la misma línea](#install-pi-web) lo actualiza ahí, sin los comandos en pi. Para tenerlos, espera a que no haya nada en marcha, quita el programa y vuelve a ejecutar [la línea](#install-pi-web):

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

A partir de entonces, pi-web se inicia desde `~/.pi/agent/bin`. Tus sesiones, ajustes y token se conservan. Haz lo mismo si has ejecutado `pi install` teniendo ya el programa antiguo: si no, quedan dos, y la línea solo actualiza el antiguo.

## Descargar el programa por tu cuenta

Cada [versión publicada en GitHub](https://github.com/ygncode/pi-web/releases) tiene estos archivos:

| Equipo | Archivo |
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

`-o` abre el navegador. Un pi-web que inicias así no se vuelve a iniciar cuando entras en tu cuenta; consulta [Inicio automático](#start-at-login).

## Compilar desde el código fuente

Necesitas [Go](https://go.dev) 1.26 o posterior, y Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Usa `make build`, no solo `go build`: primero se compilan las páginas web, que pasan a formar parte del programa. Para ejecutar tu compilación en lugar de la instalada, consulta [Ejecutar tu propia compilación](https://github.com/ygncode/pi-web#run-your-own-build).

## Actualizar

pi-web busca una versión nueva cada seis horas. Cuando hay una, **Versión**, en el menú de la sesión (**⋯**), la muestra junto con un botón para actualizar y reiniciar. En pi, `/pi-web update` hace lo mismo, pero no pregunta primero.

**Con npm 12,** una actualización desde beta.48 o anterior deja el programa antiguo. [Qué hacer](#with-npm-12)

Esto sirve para un pi-web que instalaste a través de pi. Si usaste el [script sin el paquete de pi](#install-without-the-pi-package), vuelve a ejecutar el script. Si descargaste o compilaste el programa por tu cuenta, vuelve a hacerlo.

Una actualización reinicia pi-web. Eso detiene las ejecuciones que pi-web inició y cierra los [terminales](browser-terminal.md) abiertos, salvo [en Linux](#on-linux-sessions-go-on-while-pi-web-restarts) y [en un Mac](#on-a-mac-they-go-on-too), donde pueden seguir. Las sesiones en sí se conservan. Los programas que pi inició en segundo plano también pueden cerrarse. Antes de que pulses el botón, la ventana indica cuántas ejecuciones y terminales hay, y cuántos trabajos en segundo plano conoce. Si mientras tanto empieza una ejecución o se abre un terminal, pi-web no se reinicia y vuelve a preguntar.

Si iniciaste pi-web a mano en macOS o Linux, puede quedarse apagado después de la actualización hasta que lo vuelvas a iniciar. La ventana te avisa.

**Versión** siempre actualiza el pi-web que abriste, también mientras miras una sesión de otra máquina. Con varias máquinas, actualízalas todas desde **Ajustes → Máquinas**. [Cómo funciona](machines.md#update-pi-web-on-your-machines) Los equipos que conectaste al sitio web piremotecontrol también se pueden [actualizar desde allí](remote-access.md#update-pi-web-from-the-website).

### En Linux, las sesiones siguen mientras pi-web se reinicia

A partir de beta.64, las respuestas en curso, las llamadas a herramientas y los comandos `!` siguen mientras pi-web se reinicia, se actualiza o se cuelga, y también los trabajos en segundo plano de una sesión. La página los vuelve a mostrar después. Para esto, pi-web tiene que ejecutarse como servicio de systemd, tal como lo configura el instalador. [Los terminales hacen lo mismo](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- La propia actualización a beta.64 todavía detiene las sesiones en marcha, porque la hace la versión anterior. Los terminales que abriste en beta.63 siguen.
- La ventana previa a una actualización solo nombra lo que se va a cerrar.
- `/pi-web stop` y la desinstalación lo cierran todo. También se cierra si pi-web está ausente durante 10 minutos, y cuando se reinicia el equipo.
- Antes de instalar a mano una versión anterior, escribe `/pi-web stop`. Si no, dos pi pueden trabajar en la misma sesión.

En Windows, y con un pi-web que iniciaste a mano, todo termina junto con pi-web.

### En un Mac, también siguen

A partir de beta.65, las sesiones en marcha y los terminales abiertos también siguen mientras pi-web se reinicia, se actualiza o se cuelga en un Mac. Lo que se dice arriba sobre los 10 minutos, `/pi-web stop`, la desinstalación y las versiones anteriores vale igual aquí.

- **La propia actualización a beta.65 todavía los cierra una vez.** La ventana los nombra antes.
- **No en algunas carpetas:** en Escritorio, Documentos, Descargas, iCloud Drive, las carpetas de otras nubes y en otros discos, terminan junto con pi-web, como antes. macOS protege estas carpetas, y puede que tu permiso para pi-web no valga para lo que sigue sin él. La ventana previa a una actualización nombra lo que se va a cerrar.
- Si una sesión de otra carpeta abre algo en una de esas carpetas después de un reinicio, macOS puede denegárselo o preguntarte.
- No hemos probado un Mac que entre en reposo mientras tanto, ni uno que llegue a pedir ese permiso.

### Actualizar automáticamente

pi-web se actualiza solo por la noche. Está **activado** salvo que lo desactives, en cada equipo por separado: **Ajustes → Máquinas → Actualizar automáticamente**, o `pi-web-ctl server auto-update off`. Una vez desactivado, sigue desactivado.

**Se te avisa antes de la primera actualización.** Un aviso en pi-web lo dice una vez, con un botón para desactivarlo. La primera actualización llega como mínimo 24 horas después de que lo hayas visto. Un equipo cuyo pi-web nadie abre no se actualiza solo.

Solo se actualiza cuando se cumple todo esto:

- Son entre las 02:00 y las 05:00 en ese equipo, y el equipo está encendido.
- Durante 30 minutos no se ha ejecutado nada: ninguna sesión, ningún terminal, ningún trabajo en segundo plano que pi-web conozca. Tampoco hay ninguna [programación](schedules.md) a punto de ejecutarse.
- La versión nueva lleva 12 horas publicada. Si en ese tiempo resulta que está rota, todavía podemos retirarla.

La próxima vez que abras pi-web, te dice una vez qué versión tiene ahora, o qué ha fallado. Si la versión nueva no arranca, vuelve la anterior, y pi-web no vuelve a intentar esa versión por su cuenta. Si no se puede instalar, por ejemplo por falta de red, pi-web lo intenta como máximo tres noches. Lo mismo si cada vez algo empieza a ejecutarse en el equipo.

Esto no funciona en Windows, si iniciaste pi-web a mano, si los ajustes de pi mantienen pi-web en una versión fija, o si pi usa un gestor de paquetes distinto de npm. En ese caso, el interruptor indica el motivo.

## Inicio automático

El instalador lo configura:

| Sistema | Cómo se inicia |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | servicio de usuario de systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Una entrada en la clave Run del registro, que inicia pi-web sin ventana |

En macOS y Linux también se vuelve a iniciar si se cuelga. En Windows no. En los tres, una nueva sesión de pi inicia pi-web si no está en marcha.

`/pi-web start`, `/pi-web stop` y `/pi-web restart` funcionan en los tres. Si lo detienes, pi-web se queda apagado hasta que vuelvas a entrar en tu cuenta o hasta que inicies pi de nuevo. En Linux también puedes usar systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un servicio de usuario de Linux se inicia cuando entras en tu cuenta. Para que pi-web funcione desde el arranque, por ejemplo en un servidor, permite que tus servicios se ejecuten sin que hayas entrado:

```bash
sudo loginctl enable-linger $USER
```

## Usar tus otras máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros equipos. Esto tiene su propia página: [Varias máquinas](machines.md).

## Desinstalar

Escribe esto en pi, en un terminal:

```text
/pi-web uninstall
```

Pregunta primero. Después detiene pi-web, las ejecuciones que inició y sus terminales abiertos, y elimina el programa, el inicio automático y el paquete de pi. Reinicia pi después, para que también desaparezcan sus comandos de pi-web.

- A partir de beta.64, también puedes hacerlo en un terminal de pi-web. Ese terminal se cierra como último paso. Con beta.63 en Linux, usa otro terminal: allí, la desinstalación se queda a medias.
- `pi remove` por sí solo deja pi-web en marcha, porque npm ya no ejecuta el script de desinstalación de los paquetes.
- Si usaste Tailscale, quita también la dirección: `tailscale serve --https=31415 off`.
- Si usaste el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), la desinstalación elimina aquí su clave. Si otro pi-web de este equipo puede estar usando la clave, esta se conserva, y el desinstalador dice dónde está y cómo eliminarla. Quita también el equipo en el sitio web, en **Ajustes → Máquinas**.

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
