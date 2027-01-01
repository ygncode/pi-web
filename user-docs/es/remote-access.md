# Abrir pi-web desde otro dispositivo

pi-web solo escucha en tu propio ordenador. Para abrirlo desde otro sitio, usa una de estas formas:

| Forma | Ideal para | HTTPS | Notificaciones en el móvil |
|---|---|---|---|
| [Tailscale](#tailscale) (recomendado) | Tus propios dispositivos, desde cualquier sitio | Sí | Sí |
| [La red de tu casa u oficina](#your-local-network) | Echar un vistazo desde la habitación de al lado | No | No |
| [Túnel SSH](#ssh-tunnel) | Un servidor al que ya accedes por SSH | No | No |
| [El sitio web piremotecontrol](#the-piremotecontrol-website) | Tus propios dispositivos, sin Tailscale | Sí | Sí. En un iPhone o iPad, [añade antes el sitio web a la pantalla de inicio](phone.md#get-a-message-when-pi-is-done) |

> Quien pueda abrir pi-web puede hacer que pi ejecute comandos en ese ordenador. Mantén el token en secreto y no expongas pi-web en la internet pública. [Más sobre la seguridad](security.md)

## Tailscale

[Tailscale](https://tailscale.com) conecta tus dispositivos en una red privada. pi-web usa **Tailscale Serve** para tener en ella una dirección HTTPS, que solo pueden abrir los dispositivos de tu red.

1. Instala Tailscale en los dos dispositivos e inicia sesión.
2. En los [ajustes de DNS de la consola de administración](https://login.tailscale.com/admin/dns), activa MagicDNS y los certificados HTTPS (HTTPS Certificates).
3. En pi, escribe `/pi-web restart`.
4. Escribe `/remote` para obtener un código que escanear, o `/pi-web status` para ver la dirección.
5. Si la dirección no se abre, ejecuta `tailscale serve status` en un terminal. Tiene que aparecer el puerto 31415. Si no aparece, falta alguno de los pasos anteriores.

La dirección tiene esta forma: `https://your-computer.your-network.ts.net:31415`. pi-web la configura cada vez que arranca, siempre que Tailscale esté en marcha y haya un token definido. El instalador crea un token por ti.

**En macOS**, abre la aplicación de Tailscale, aprueba lo que te pida e inicia sesión antes de reiniciar pi-web.

**En Linux**, `tailscale serve` puede necesitar permisos. Dáselos a tu usuario una vez:

```bash
sudo tailscale set --operator=$USER
```

**La dirección sigue en Tailscale cuando pi-web se detiene.** Para quitarla, ejecuta `tailscale serve --https=31415 off`. pi-web la vuelve a añadir la próxima vez que arranque con un token.

**¿El puerto está ocupado?** Si Tailscale ya sirve otra cosa en el puerto 31415, pi-web no la toca y lo indica en su registro. [Cambia el puerto de pi-web](configuration.md#change-the-port).

## Tu red local

Arranca pi-web en la dirección que tiene tu ordenador en la red, con un token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Después, abre `http://192.168.1.50:31415` en el otro dispositivo e introduce el token.

- Sin token, pi-web se niega a arrancar en una dirección así. `--insecure` desactiva esa comprobación. Entonces cualquiera de la red puede ejecutar comandos en tu ordenador, así que úsalo solo para pruebas. En ese caso, abre pi-web con la dirección IP, el nombre propio del ordenador o su nombre de Tailscale. Sin token, rechaza otros nombres, como `mini.lan`.
- La conexión no está cifrada. Haz esto solo en una red en la que confíes.
- Antes, detén con `/pi-web stop` el pi-web que se ejecuta en segundo plano.

## Túnel SSH

Si puedes acceder a un ordenador por SSH, no necesitas nada más:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Mientras esa conexión esté abierta, `http://127.0.0.1:31415` en tu ordenador muestra el pi-web del servidor. Si ejecutas pi-web en los dos, usa otro número para el primer puerto, como en `-L 31500:127.0.0.1:31415`.

## El sitio web piremotecontrol

Puedes usar este ordenador desde [app.piremotecontrol.com](https://app.piremotecontrol.com), sin Tailscale y sin abrir ningún puerto. pi-web abre él mismo la conexión con el sitio web. Si no sigues los pasos de abajo, nunca se conecta a él.

**Necesitas una cuenta en el sitio web. Por ahora, solo se consigue con invitación.**

> **Quien pueda usar tu cuenta en él puede usar el chat, los comandos de shell, las programaciones y los archivos de este ordenador, con tus permisos.** No es un entorno aislado (sandbox). También puede [iniciar una actualización de pi-web](#update-pi-web-from-the-website) en él.
>
> **El sitio web puede leer lo que pasa por él:** chats, respuestas, archivos y la salida de los comandos. Dice que no guarda nada de eso, pero pi-web no puede comprobarlo. Conecta un ordenador solo si confías en el sitio web. [Qué guarda](https://app.piremotecontrol.com/privacy)

1. En el sitio web, abre **Ajustes → Máquinas** y añade una máquina.
2. Ejecuta en un terminal de este ordenador el comando que te muestra.

El sitio web también puede [cambiar archivos](#change-files-through-the-website), [abrir un terminal](#open-a-terminal-through-the-website) y [actualizar pi-web](#update-pi-web-from-the-website) en este ordenador. No tiene vistas previas.

Estos comandos muestran qué sitio web puede usar este ordenador y cortan la conexión:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Si tu pi-web está en `/usr/local/bin`, donde lo ponía el [script de instalación](install.md#install-without-the-pi-package) antes de enero de 2027, escribe `pi-web` en lugar de `~/.pi/agent/bin/pi-web`.

`disconnect` indica el nombre de la clave que ha eliminado. Si no encuentra ninguna clave, o encuentra claves de varios pi-web, no elimina nada y te lo dice. En ese caso, añade `--agent-dir` y la carpeta de agente del pi-web al que te refieres, por ejemplo `--agent-dir ~/.pi/agent`.

Después de desconectar, quita también la máquina en el sitio web. Los terminales abiertos desde el sitio web se cierran, pero las respuestas, los comandos del chat y las programaciones siguen ejecutándose. Detenlos en pi-web.

En Windows, nadie lo ha probado todavía.

### Cambiar archivos desde el sitio web

En la pestaña **Archivos** de una sesión puedes editar y guardar archivos de texto, crear archivos y carpetas, cambiarles el nombre y eliminar un archivo o una carpeta vacía. **Esto ocurre en tu ordenador. Antes de eliminar se pide confirmación, y la eliminación es permanente.** El sitio web te lo advierte una vez en cada navegador antes de ofrecerte nada de esto.

Para esto hace falta beta.59 o una versión más nueva en ese ordenador. Con un pi-web más antiguo, el sitio web muestra los archivos, pero no aparecen **Editar** ni **Gestionar**, y no explica por qué.

**Para desactivarlo en un ordenador,** abre pi-web en ese mismo ordenador, no en el sitio web. Desactiva **Permitir la edición en Archivos** en **Ajustes → Otras opciones de la máquina**. Eso desactiva también los cambios en la pestaña Archivos de ese pi-web. El sitio web muestra si está activado, pero no puede cambiarlo.

> **Este interruptor solo evita accidentes.** Quien pueda usar tu cuenta sigue pudiendo pedir a pi en el chat que cambie archivos.

- Los archivos que suelen contener claves, como `.env`, la carpeta `.git` y los archivos de inicio de sesión de pi y pi-web, no se pueden abrir ni cambiar en Archivos.
- Si mientras tanto el archivo ha cambiado en el ordenador, se te pregunta antes de que tu texto lo sustituya.
- Si la conexión se corta mientras guardas, la página indica que no se ha podido confirmar que se haya guardado. Tu texto se conserva como borrador en esa pestaña del navegador. Si no llega respuesta después de crear, cambiar el nombre o eliminar algo, la página vuelve a cargar la carpeta una vez. Si eso también falla, actualiza la lista cuando vuelva la conexión.

### Abrir un terminal desde el sitio web

**El terminal está activado de forma predeterminada en todos los ordenadores conectados, incluso en los que conectaste antes de esta actualización.** Abre un shell en la carpeta de la sesión con los permisos de tu usuario. Pi no lo registra ni le aplica sus límites. Todo lo que escribes en él, incluidas las contraseñas, pasa por el sitio web.

El sitio web te avisa la primera vez que hay un terminal disponible para un ordenador en ese navegador. El comando que muestra usa la ubicación habitual del paquete de pi en macOS y Linux, `~/.pi/agent/bin/pi-web`, no la ruta de tu ordenador.

Después de actualizar, ejecuta `pi-web remote terminal off` en el ordenador conectado, usando la ruta completa del programa actualizado. Puede que en tu path aparezca antes una copia más antigua. Cuando pi-web se conecta con el terminal activado, su registro en ese ordenador muestra el comando exacto. `remote connect` también lo muestra antes de conectarse. Este comando no está disponible en beta.52 ni en beta.53.

Los terminales abiertos desde el sitio web se cierran en pocos segundos, aunque pi-web no pueda comunicarse con el sitio web. La opción sigue desactivada después de una actualización o si vuelves a conectar usando la misma carpeta de agente. No desactiva los terminales de tu propio pi-web. En cambio, si desactivas **Ajustes → Terminal** en ese pi-web, también se desactivan los terminales del sitio web mientras el ajuste esté desactivado.

Desactivar los terminales del sitio web no impide que alguien con acceso a tu cuenta ejecute comandos a través del chat. Los ordenadores que no has conectado no se ven afectados.

### Actualizar pi-web desde el sitio web

**Ajustes → Máquinas**, en el sitio web, muestra cuándo hay un pi-web más nuevo para un ordenador conectado y tiene un botón para actualizarlo.

**Quien haya iniciado sesión en tu cuenta puede iniciar una actualización en cualquier ordenador conectado,** también en uno que conectaste antes. No hay ningún ajuste que lo desactive. Si no quieres que sea posible, [desconecta el ordenador](#disconnect-a-computer).

**Una actualización reinicia pi-web.** Eso puede detener las respuestas en curso y cierra todos los terminales abiertos, también los que abriste en tu propio pi-web. Los programas que pi haya iniciado en segundo plano, como un servidor de desarrollo o una compilación larga, también pueden terminarse. La página te lo advierte. Si el ordenador tiene beta.60 o una versión más nueva, **Actualizar cuando terminen** espera además a las tareas en segundo plano que deban despertar a pi al terminar. pi-web solo conoce las que le comunica una extensión de pi, y solo mientras pi está abierto para ellas, como máximo dos horas después de su última respuesta. No espera a otros programas. [En Linux, las sesiones y los terminales pueden seguir](install.md#on-linux-sessions-go-on-while-pi-web-restarts) durante una actualización.

El sitio web solo puede pedir una actualización. No puede elegir la versión ni el origen. Tu ordenador descarga por sí mismo nuestra versión publicada más reciente y comprueba que la haya generado el propio proceso de publicación de pi-web. Si esa comprobación falla o no se puede hacer, no se instala nada. Esto no limita a alguien que tenga tu cuenta: de todos modos, puede ejecutar comandos en el ordenador a través del chat.

Funciona a partir de beta.58. Si el pi-web es más antiguo, actualízalo primero en el propio ordenador: [de la forma habitual](install.md#update), o [con este comando](#the-first-update-by-hand) si lo instalaste con el comando del sitio web.

1. En el sitio web, abre **Ajustes → Máquinas**. La primera vez en cada navegador, lee el aviso y confírmalo. Hasta entonces no aparece ningún botón.
2. Elige **Actualizar** junto a un ordenador, o **Actualizar todo**.
3. Si en él hay respuestas en curso o terminales abiertos, la página los indica. Elige qué hacer con ellos:
   - **Actualizar cuando terminen** es la opción elegida al principio. Espera hasta que no haya nada en ejecución, durante un máximo de 24 horas. **No actualizar** cancela la espera. También la cancelan un reinicio de pi-web o una actualización que inicies en el propio ordenador.
   - **Detenerlas y actualizar ahora** los detiene.

Solo cuenta lo que ejecuta pi-web. Un pi abierto en su propio terminal sigue funcionando, y la actualización no lo espera.

**Actualizar todo** aparece cuando hay actualizaciones para más de un ordenador. Los actualiza uno tras otro. Si uno falla, o cierras la página, los demás no se actualizan.

**Si la versión nueva no arranca,** el ordenador vuelve por sí solo a la anterior después de unos dos minutos, y la página lo indica. El sitio web no puede volver a iniciar esa versión en ese ordenador. Espera a la siguiente versión o actualiza en el propio ordenador.

- Si una versión arranca y se detiene más tarde, no se vuelve a la anterior.
- Si el ordenador se apaga justo después del reinicio y la versión nueva no arranca, nada restaura la anterior. [Vuelve a instalar pi-web](install.md) en él.
- Si falla la vuelta a la versión anterior, pi-web se queda apagado y el sitio web solo muestra el ordenador como desconectado.
- Nadie ha probado todavía una actualización con este botón en un Mac.

**Actualizar automáticamente,** en las opciones de cada ordenador en **Ajustes → Máquinas** (la flecha de la derecha), permite que ese ordenador se actualice solo por la noche. En un ordenador con beta.64 o una versión más nueva, está activado a menos que lo desactives. Un aviso lo indica, en el sitio web o en el pi-web de ese ordenador, al menos 24 horas antes de la primera actualización. Con beta.63, está desactivado hasta que lo actives. [Cuándo actualiza y qué dice después](install.md#update-automatically) es igual que en el propio pi-web. Nosotros no podemos cambiarlo por ti, y el registro de tu cuenta muestra cada cambio pedido desde el sitio web. Si desconectas un ordenador, el interruptor se queda como está: desactívalo antes, o en el pi-web de ese ordenador. Un pi-web más antiguo no tiene este interruptor.

**El sitio web no puede actualizar estos:**

| pi-web | Qué hacer |
|---|---|
| En Windows, o con un `npmCommand` propio en los ajustes de pi | Ejecuta `/pi-web update` en pi en ese ordenador |
| Instalado con el [script, sin el paquete de pi](install.md#install-without-the-pi-package) | Vuelve a ejecutar el script en ese ordenador. `/pi-web update` no cambia este programa |
| En otra carpeta de agente (`PI_CODING_AGENT_DIR`) | Actualízalo [con el comando para ese caso](#the-first-update-by-hand) |
| Se le ha indicado a npm que no ejecute el instalador de pi-web (`allowScripts`) | Ejecuta `/pi-web update` en pi en ese ordenador, y después `/pi-web install` |
| No lo ejecuta un servicio, por ejemplo porque se inició a mano | Actualízalo en el propio ordenador |
| Fijado en una versión en los ajustes de pi | Ejecuta `/pi-web update` en pi en ese ordenador una vez. Después ya funciona desde el sitio web |

El sitio web puede intentarlo como máximo tres veces por hora en cada ordenador. Los intentos fallidos también cuentan.

#### La primera actualización a mano

La forma de actualizar depende de cómo se instaló pi-web en ese ordenador:

- **Con el [script de instalación](install.md#install-without-the-pi-package), sin el paquete de pi:** vuelve a ejecutar el script, en un terminal del propio ordenador o por ssh. El resto de este apartado no es para ti.
- **Con el paquete de pi:** actualízalo [de la forma habitual](install.md#update).
- **Con el comando de instalación del sitio web:** sigue leyendo.

Las versiones anteriores del comando de instalación instalaban solo el programa, sin el paquete de pi, así que es posible que el pi de ese ordenador no reconozca `/pi-web update`. El comando actual añade el paquete. Espera hasta que no haya ninguna respuesta en curso ni ningún terminal abierto: esta actualización los detiene sin preguntar. Después, ejecuta esto en el ordenador:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Usa un terminal del propio ordenador o ssh,** no un terminal ni una sesión de pi-web. Ahí la actualización se detendría a sí misma a medias. Si te ha pasado, vuelve a ejecutar el comando en un terminal normal.
- **Si la segunda línea sigue mostrando la versión anterior,** npm 12 no ha ejecutado el instalador. Inicia pi en un terminal y escribe `/pi-web install`.
- **A partir de beta.55,** puedes usar en su lugar el botón de actualización del pi-web de ese mismo ordenador. Con una versión más antigua, pi-web puede quedarse apagado después de pulsar ese botón. En Linux, `systemctl --user start pi-remote-control.service` lo vuelve a iniciar.
- **Si ejecutaste el comando de instalación con `PI_CODING_AGENT_DIR`,** el programa está en la carpeta `bin` de esa carpeta. Usa en su lugar estos comandos, con la ruta de esa carpeta, o acabarás con un segundo pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Si sigue mostrando la versión anterior, inicia pi en el mismo terminal y escribe `/pi-web install`. Sin `PI_WEB_INSTALL_DIR` no encuentra nada que instalar.

Nadie ha probado todavía esta primera actualización en un Mac.

### Desconectar un ordenador

Quita la máquina en **Ajustes → Máquinas** en el sitio web. O ejecuta esto en el ordenador y quítala después en el sitio web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Si tu pi-web está en `/usr/local/bin`, escribe `pi-web` en lugar de `~/.pi/agent/bin/pi-web`.

Al desconectar también se cancela, en cuestión de segundos, una actualización que siga en espera. Si quitas la máquina en el sitio web mientras está desconectada, eso solo ocurre cuando vuelve a conectarse. Una actualización que ya ha empezado continúa. [Más sobre este comando](#the-piremotecontrol-website)

## El token de acceso

El token está en `~/.config/pi-web/env` como `PI_WEB_TOKEN`.

| En pi | Qué hace |
|---|---|
| `/pi-web token` | Muestra el token |
| `/pi-web set-token NEW` | Lo cambia. Ejecuta `/pi-web restart` después |

El navegador pide el token una vez y lo recuerda durante 30 días. Cuando lo cambias, todos los dispositivos tienen que introducir el nuevo. Así es también como impides que un móvil perdido pueda seguir abriendo pi-web.

**Sin token, pi-web solo responde en su propio ordenador,** a menos que uses `--insecure`. Rechaza todo lo que llega a través de Tailscale o de un proxy, como nginx o Caddy.

**Un proxy propio** tiene que transmitir la dirección con la que se le ha llamado: la cabecera `Host`, con el puerto. Si no, puede que pi-web se abra, pero rechazará el token que introduzcas, los mensajes, los comandos `!`, las sesiones nuevas y los cambios en los ajustes. La lista de modelos y git también pueden fallar.

Los scripts pueden enviar el token como cabecera, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para la mayoría de los scripts, [pi-web-ctl](pi-web-ctl.md) es más fácil.
