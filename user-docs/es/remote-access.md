# Abrir pi-web desde otro dispositivo

pi-web solo escucha en tu propio ordenador. Para abrirlo desde otro sitio, usa una de estas opciones:

| Forma | Útil para | HTTPS | Notificaciones en el móvil |
|---|---|---|---|
| [Tailscale](#tailscale) (recomendado) | Tus propios dispositivos, desde cualquier sitio | Sí | Sí |
| [La red de tu casa u oficina](#your-local-network) | Un vistazo rápido desde la habitación de al lado | No | No |
| [Túnel SSH](#ssh-tunnel) | Un servidor al que ya accedes por SSH | No | No |
| [El sitio web de piremotecontrol](#the-piremotecontrol-website) | Tus propios dispositivos, sin Tailscale | Sí | Sí. En un iPhone o iPad, antes [añade el sitio web a la pantalla de inicio](phone.md#get-a-message-when-pi-is-done) |

> Quien pueda abrir pi-web puede hacer que pi ejecute comandos en ese ordenador. Mantén el token en secreto y no expongas pi-web a la internet pública. [Más sobre seguridad](security.md)

## Tailscale

[Tailscale](https://tailscale.com) conecta tus dispositivos en una red privada. pi-web usa **Tailscale Serve** para obtener en ella una dirección HTTPS que solo pueden abrir los dispositivos de tu red.

1. Instala Tailscale en los dos dispositivos e inicia sesión.
2. En los [ajustes de DNS de la consola de administración](https://login.tailscale.com/admin/dns), activa MagicDNS y HTTPS Certificates.
3. En pi, escribe `/pi-web restart`.
4. Escribe `/remote` para obtener un código que escanear, o `/pi-web status` para ver la dirección.
5. Si la dirección no se abre, ejecuta `tailscale serve status` en un terminal. Tiene que aparecer el puerto 31415. Si no aparece, falta alguno de los pasos anteriores.

La dirección tiene este aspecto: `https://your-computer.your-network.ts.net:31415`. pi-web la configura en cada arranque, siempre que Tailscale esté en marcha y haya un token definido. El instalador crea un token por ti.

**En macOS**, abre la app de Tailscale, aprueba lo que te pida e inicia sesión antes de reiniciar pi-web.

**En Linux**, `tailscale serve` puede necesitar permisos. Dáselos a tu usuario una vez:

```bash
sudo tailscale set --operator=$USER
```

**La dirección se queda en Tailscale cuando pi-web se detiene.** Para quitarla, ejecuta `tailscale serve --https=31415 off`. pi-web la vuelve a añadir en el siguiente arranque con un token.

**¿El puerto está ocupado?** Si Tailscale ya sirve otra cosa en el puerto 31415, pi-web no la toca y lo indica en su registro. [Cambia el puerto de pi-web](configuration.md#change-the-port).

## Tu red local

Inicia pi-web en la dirección que tiene tu ordenador en la red, con un token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Después, abre `http://192.168.1.50:31415` en el otro dispositivo e introduce el token.

- Sin un token, pi-web se niega a arrancar en una dirección así. `--insecure` desactiva esa comprobación. Entonces cualquiera en la red puede ejecutar comandos en tu ordenador, así que úsalo solo para pruebas. En ese caso, abre pi-web con la dirección IP, el nombre del propio ordenador o su nombre de Tailscale. Sin un token, rechaza otros nombres, como `mini.lan`.
- La conexión no está cifrada. Haz esto solo en una red de confianza.
- Antes, detén con `/pi-web stop` el pi-web que se ejecuta en segundo plano.

## Túnel SSH

Si puedes acceder a un ordenador por SSH, no necesitas nada más:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Mientras esa conexión esté abierta, `http://127.0.0.1:31415` en tu ordenador muestra el pi-web del servidor. Si ejecutas pi-web en los dos, usa otro primer puerto, como `-L 31500:127.0.0.1:31415`.

## El sitio web de piremotecontrol

Puedes usar este ordenador desde [app.piremotecontrol.com](https://app.piremotecontrol.com), sin Tailscale y sin ningún puerto abierto. Es pi-web el que abre la conexión con el sitio web. Si no sigues los pasos de abajo, nunca se conecta a él.

**Necesitas una cuenta en el sitio web. Por ahora solo se consigue con invitación.**

> **Quien pueda usar tu cuenta allí puede usar el chat, los comandos de shell, las programaciones y los archivos de este ordenador, con tus permisos.** No es un entorno aislado (sandbox). También puede [iniciar una actualización de pi-web](#update-pi-web-from-the-website) aquí.
>
> **El sitio web puede leer lo que pasa por él:** chats, respuestas, archivos y la salida de los comandos. Dice que no guarda nada de eso, pero pi-web no puede comprobarlo. Conecta un ordenador solo si confías en el sitio web. [Qué guarda](https://app.piremotecontrol.com/privacy)

1. En el sitio web, abre **Ajustes → Máquinas** y añade una máquina.
2. Ejecuta en un terminal de este ordenador el comando que te muestra.

El sitio web también puede [cambiar archivos](#change-files-through-the-website), [abrir un terminal](#open-a-terminal-through-the-website) y [actualizar pi-web](#update-pi-web-from-the-website) en este ordenador. No tiene vistas previas.

Estos comandos muestran qué sitio web puede usar este ordenador y ponen fin a la conexión:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Si instalaste pi-web en macOS o Linux [sin el paquete de pi](install.md#install-without-the-pi-package), escribe `pi-web` en lugar de `~/.pi/agent/bin/pi-web`.

`disconnect` indica el nombre de la clave que ha eliminado. Si no encuentra ninguna clave, o encuentra claves de varios pi-web, no elimina nada y lo dice. En ese caso, añade `--agent-dir` y la carpeta del agente del pi-web al que te refieres, por ejemplo `--agent-dir ~/.pi/agent`.

Después de desconectar, quita la máquina también en el sitio web. Los terminales abiertos a través del sitio web se cierran, pero las respuestas, los comandos del chat y las programaciones siguen en marcha. Detenlos en pi-web.

En Windows, nadie lo ha probado todavía.

### Cambiar archivos a través del sitio web

En la pestaña **Archivos** de una sesión puedes editar y guardar archivos de texto, crear archivos y carpetas, cambiarles el nombre y eliminar un archivo o una carpeta vacía cada vez. **Esto ocurre en tu ordenador. Antes de eliminar se te pide confirmación, y la eliminación es permanente.** El sitio web te lo advierte una vez en cada navegador antes de ofrecerte nada de esto.

Para esto, ese ordenador necesita beta.59 o posterior. Con un pi-web más antiguo, el sitio web muestra los archivos, pero no **Editar** ni **Gestionar**, y no explica por qué.

**Para desactivarlo en un ordenador,** abre pi-web en ese mismo ordenador, no el sitio web. Desactiva **Permitir la edición en Archivos** en **Ajustes → Otras opciones de la máquina**. Eso también desactiva los cambios en la pestaña Archivos de ese pi-web. El sitio web muestra si está activado, pero no puede cambiarlo.

> **Este interruptor solo evita accidentes.** Quien pueda usar tu cuenta puede seguir haciendo que pi cambie archivos a través del chat.

- En Archivos no se pueden abrir ni cambiar los archivos que suelen contener claves, como `.env`, la carpeta `.git` y los archivos de inicio de sesión de pi y pi-web.
- Si mientras tanto el archivo ha cambiado en el ordenador, se te pregunta antes de que tu texto lo sustituya.
- Si la conexión se corta mientras guardas, la página indica que no se ha podido confirmar el guardado. Tu texto se conserva como borrador en esa pestaña del navegador. Si no llega respuesta después de crear, cambiar el nombre o eliminar algo, la página vuelve a cargar la carpeta una vez. Si eso también falla, actualiza la lista cuando vuelva la conexión.

### Abrir un terminal a través del sitio web

**El terminal está activado de forma predeterminada en todos los ordenadores conectados, incluso en los que conectaste antes de esta actualización.** Abre un shell en la carpeta de la sesión con los permisos de tu usuario. Pi no lo registra ni le aplica sus límites. Todo lo que escribas allí, contraseñas incluidas, pasa por el sitio web.

El sitio web te avisa la primera vez que hay un terminal disponible para un ordenador en ese navegador. Su comando muestra la ubicación habitual del paquete de pi en macOS y Linux, `~/.pi/agent/bin/pi-web`, no la ruta de tu ordenador.

Después de actualizar, ejecuta `pi-web remote terminal off` en el ordenador conectado, usando la ruta completa del programa actualizado. Puede que en tu path aparezca antes una copia más antigua. Cuando pi-web se conecta con el terminal activado, su registro en ese ordenador muestra el comando exacto. `remote connect` también lo muestra antes de conectarse. Este comando no está disponible en beta.52 ni en beta.53.

Los terminales abiertos desde el sitio web se cierran en unos segundos, incluso si pi-web no puede acceder al sitio web. El terminal sigue desactivado después de una actualización o si vuelves a conectar usando la misma carpeta del agente. Esto no desactiva los terminales de tu propio pi-web. En cambio, si desactivas **Ajustes → Terminal** en ese pi-web, los terminales del sitio web también quedan desactivados mientras el ajuste esté desactivado.

Desactivar los terminales del sitio web no impide que alguien con acceso a tu cuenta ejecute comandos a través del chat. Los ordenadores que no has conectado no se ven afectados.

### Actualizar pi-web desde el sitio web

**Ajustes → Máquinas** en el sitio web muestra cuándo un ordenador conectado puede obtener un pi-web más reciente, y tiene un botón para actualizarlo.

**Quien haya iniciado sesión en tu cuenta puede iniciar una actualización de todos los ordenadores conectados,** también de los que conectaste antes. No hay ningún ajuste que lo desactive. Si no lo quieres, [desconecta el ordenador](#disconnect-a-computer).

**Una actualización reinicia pi-web.** Eso puede detener las respuestas que estén en curso y cierra todos los terminales abiertos, también los que abriste en tu propio pi-web. También pueden terminar los programas que pi haya iniciado en segundo plano, como un servidor de desarrollo o una compilación larga. La página te avisa, pero no indica cuáles están en marcha, y **Actualizar cuando terminen** no los espera.

El sitio web solo puede pedir una actualización. No puede elegir la versión ni el origen. Tu ordenador descarga por sí mismo nuestra versión publicada más reciente y comprueba que la haya compilado el propio proceso de publicación de pi-web. Si esa comprobación falla o no se puede hacer, no se instala nada. Esto no limita a alguien que tenga tu cuenta: de todos modos, puede ejecutar comandos allí a través del chat.

Esto funciona a partir de beta.58. Un pi-web más antiguo hay que actualizarlo primero en el propio ordenador: [de la forma habitual](install.md#update), o [con este comando](#the-first-update-by-hand) si lo instalaste con el comando del sitio web.

1. En el sitio web, abre **Ajustes → Máquinas**. La primera vez en cada navegador, lee el aviso y confírmalo. Hasta entonces no hay ningún botón.
2. Elige **Actualizar** junto a un ordenador, o **Actualizar todo**.
3. Si allí hay respuestas en curso o terminales abiertos, la página los indica. Elige qué pasa con ellos:
   - Al principio está elegido **Actualizar cuando terminen**. Espera hasta que no haya nada en marcha, durante un máximo de 24 horas. **No actualizar** pone fin a la espera. También lo hacen un reinicio de pi-web o una actualización que inicies en el propio ordenador.
   - **Detenerlas y actualizar ahora** les pone fin.

Solo cuenta lo que ejecuta pi-web. Un pi en un terminal propio sigue funcionando, y la actualización no lo espera.

**Actualizar todo** aparece cuando hay actualización para más de un ordenador. Los actualiza uno tras otro. Si uno falla, o cierras la página, los demás no se actualizan.

**Si la nueva versión no arranca,** el ordenador vuelve por sí solo a la anterior al cabo de unos dos minutos, y la página lo indica. El sitio web no puede volver a iniciar esa versión allí. Espera a la siguiente versión, o actualiza en el propio ordenador.

- Si una versión arranca y se detiene más tarde, no se revierte.
- Si el ordenador se apaga justo después del reinicio y la nueva versión no arranca, nada la revierte. [Vuelve a instalar pi-web](install.md) allí.
- Si la vuelta a la versión anterior falla, pi-web se queda apagado, y el sitio web solo muestra el ordenador como desconectado.
- Nadie ha probado todavía una actualización con este botón en un Mac.

**El sitio web no puede actualizar estos:**

| pi-web | Qué hacer |
|---|---|
| En Windows, o con un `npmCommand` propio en los ajustes de pi | Ejecuta `/pi-web update` en pi allí |
| Instalado con el [script, sin el paquete de pi](install.md#install-without-the-pi-package) | Vuelve a ejecutar el script allí. `/pi-web update` no cambia este programa |
| En otra carpeta del agente (`PI_CODING_AGENT_DIR`) | Actualízalo [con el comando para ese caso](#the-first-update-by-hand) |
| Se indicó a npm que no ejecute el instalador de pi-web (`allowScripts`) | Ejecuta `/pi-web update` en pi allí y después `/pi-web install` |
| No lo ejecuta un servicio, por ejemplo, se inició a mano | Actualízalo en el propio ordenador |
| Fijado en una versión en los ajustes de pi | Ejecuta `/pi-web update` una vez en pi allí. Después ya funciona desde el sitio web |

El sitio web puede intentarlo como máximo tres veces por hora en cada ordenador. Los intentos fallidos también cuentan.

#### La primera actualización a mano

La forma de actualizar depende de cómo se instaló pi-web en ese ordenador:

- **Con el [script de instalación](install.md#install-without-the-pi-package), sin el paquete de pi:** vuelve a ejecutar el script, en un terminal del propio ordenador o por ssh. El resto de este apartado no es para ti.
- **Con el paquete de pi:** actualízalo [de la forma habitual](install.md#update).
- **Con el comando de configuración del sitio web:** sigue leyendo.

El comando de configuración instala solo el programa, sin el paquete de pi, así que puede que pi en ese ordenador no reconozca `/pi-web update`. Espera hasta que no haya ninguna respuesta en curso ni ningún terminal abierto: esta actualización los detiene sin preguntar. Después, ejecuta esto en el ordenador:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Usa un terminal del propio ordenador o ssh,** no un terminal ni una sesión de pi-web. Desde ahí, la actualización se detendría a sí misma a medias. Si te ha pasado, vuelve a ejecutar el comando en un terminal normal.
- **Si la segunda línea sigue mostrando la versión antigua,** npm 12 no ejecutó el instalador. Inicia pi en un terminal y escribe `/pi-web install`.
- **A partir de beta.55,** puedes usar en su lugar el botón de actualizar del propio pi-web de ese ordenador. Con una versión más antigua, pi-web puede quedarse apagado después de pulsar ese botón. En Linux, `systemctl --user start pi-remote-control.service` lo vuelve a iniciar.
- **Si ejecutaste el comando de configuración con `PI_CODING_AGENT_DIR`,** el programa está en la carpeta `bin` de esa carpeta. Usa en su lugar estos comandos, con la ruta de esa carpeta, o tendrás un segundo pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Si sigue mostrando la versión antigua, inicia pi en el mismo terminal y escribe `/pi-web install`. Sin `PI_WEB_INSTALL_DIR` no encuentra nada que instalar.

Nadie ha probado todavía esta primera actualización en un Mac.

### Desconectar un ordenador

Quita la máquina en **Ajustes → Máquinas** en el sitio web. O ejecuta esto en el ordenador y después quítalo en el sitio web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Si instalaste pi-web con el script, escribe `pi-web` en lugar de `~/.pi/agent/bin/pi-web`.

Al desconectar, también se descarta en unos segundos una actualización que aún esté esperando. Si quitas la máquina en el sitio web mientras está sin conexión, eso solo ocurre cuando vuelve a conectarse. Una actualización que ya ha empezado continúa. [Más sobre este comando](#the-piremotecontrol-website)

## El token de acceso

El token está en `~/.config/pi-web/env` como `PI_WEB_TOKEN`.

| En pi | Qué hace |
|---|---|
| `/pi-web token` | Muestra el token |
| `/pi-web set-token NEW` | Lo cambia. Después ejecuta `/pi-web restart` |

El navegador pide el token una vez y lo recuerda durante 30 días. Cuando lo cambies, todos los dispositivos tendrán que introducir el nuevo. Así es también como impides que un móvil perdido pueda seguir abriendo pi-web.

**Sin un token, pi-web solo responde en su propio ordenador,** salvo que uses `--insecure`. Rechaza todo lo que llega a través de Tailscale o de un proxy, como nginx o Caddy.

**Un proxy propio** tiene que transmitir la dirección con la que se le ha llamado: la cabecera `Host`, con el puerto. Si no, puede que pi-web se abra, pero rechaza el token que introduzcas, los mensajes, los comandos `!`, las nuevas sesiones y los cambios de ajustes. La lista de modelos y git también pueden fallar.

Los scripts pueden enviar el token como cabecera, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para la mayoría de los scripts, [pi-web-ctl](pi-web-ctl.md) es más fácil.
