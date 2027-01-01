# Abrir pi-web desde otro dispositivo

pi-web solo escucha en tu propio ordenador. Para abrirlo desde otro lugar, usa una de estas opciones:

| Opción | Adecuada para | HTTPS | Notificaciones en el móvil |
|---|---|---|---|
| [Tailscale](#tailscale) (recomendada) | Tus propios dispositivos, en cualquier lugar | Sí | Sí |
| [La red de tu casa u oficina](#your-local-network) | Echar un vistazo rápido desde la habitación de al lado | No | No |
| [Túnel SSH](#ssh-tunnel) | Un servidor al que ya accedes por SSH | No | No |
| [El sitio web piremotecontrol](#the-piremotecontrol-website) | Tus propios dispositivos, sin Tailscale | Sí | Sí. En un iPhone o iPad, primero [añade el sitio web a la pantalla de inicio](phone.md#get-a-message-when-pi-is-done) |

> Quien pueda abrir pi-web puede hacer que pi ejecute comandos en ese ordenador. Mantén el token en secreto y no expongas pi-web a la internet pública. [Más sobre seguridad](security.md)

## Tailscale

[Tailscale](https://tailscale.com) conecta tus dispositivos en una red privada. pi-web usa **Tailscale Serve** para obtener allí una dirección HTTPS que solo pueden abrir los dispositivos de tu red.

1. Instala Tailscale en ambos dispositivos e inicia sesión.
2. En los [ajustes de DNS de la consola de administración](https://login.tailscale.com/admin/dns), activa MagicDNS y HTTPS Certificates.
3. En pi, escribe `/pi-web restart`.
4. Escribe `/remote` para obtener un código que puedes escanear, o `/pi-web status` para ver la dirección.
5. Si la dirección no se abre, ejecuta `tailscale serve status` en una terminal. Debe aparecer el puerto 31415. Si no aparece, falta alguno de los pasos anteriores.

La dirección tiene este aspecto: `https://your-computer.your-network.ts.net:31415`. pi-web la configura en cada inicio, siempre que Tailscale esté en ejecución y haya un token definido. El instalador crea un token por ti.

**En macOS**, abre la app de Tailscale, aprueba lo que te pida e inicia sesión antes de reiniciar pi-web.

**En Linux**, `tailscale serve` puede necesitar permisos. Concédeselos a tu usuario una sola vez:

```bash
sudo tailscale set --operator=$USER
```

**La dirección permanece en Tailscale cuando pi-web se detiene.** Para quitarla, ejecuta `tailscale serve --https=31415 off`. pi-web vuelve a añadirla la próxima vez que se inicie con un token.

**¿El puerto está ocupado?** Si Tailscale ya sirve otra cosa en el puerto 31415, pi-web no la toca y lo indica en su registro. [Cambia el puerto de pi-web](configuration.md#change-the-port).

## Tu red local

Inicia pi-web en la dirección que tiene tu ordenador en la red, con un token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Después abre `http://192.168.1.50:31415` en el otro dispositivo e introduce el token.

- Sin un token, pi-web se niega a iniciarse en una dirección de ese tipo. `--insecure` desactiva esa comprobación. En ese caso, cualquiera que esté en la red puede ejecutar comandos en tu ordenador, así que úsalo solo para pruebas. Abre entonces pi-web con la dirección IP, el nombre propio del ordenador o su nombre de Tailscale. Sin un token, rechaza otros nombres, como `mini.lan`.
- La conexión no está cifrada. Hazlo solo en una red de confianza.
- Detén antes el pi-web que se ejecuta en segundo plano, con `/pi-web stop`.

## Túnel SSH

Si puedes acceder a un ordenador por SSH, no necesitas nada más:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Mientras esa conexión esté abierta, `http://127.0.0.1:31415` en tu ordenador muestra el pi-web del servidor. Si ejecutas pi-web en ambos, usa otro primer puerto, como `-L 31500:127.0.0.1:31415`.

## El sitio web piremotecontrol

Puedes usar este ordenador desde [app.piremotecontrol.com](https://app.piremotecontrol.com), sin Tailscale y sin abrir ningún puerto. Es el propio pi-web quien abre la conexión con el sitio web. Si no sigues los pasos de abajo, nunca se conecta a él.

**Necesitas una cuenta en el sitio web. Por ahora solo se consigue con invitación.**

> **Quien pueda usar tu cuenta allí puede usar el chat, los comandos de shell, las programaciones y los archivos de este ordenador, con tus permisos.** No es un entorno aislado. También puede [iniciar una actualización de pi-web](#update-pi-web-from-the-website) aquí.
>
> **El sitio web puede leer lo que pasa por él:** chats, respuestas, archivos y la salida de los comandos. Afirma que no guarda nada de eso, pero pi-web no puede comprobarlo. Conecta un ordenador solo si confías en el sitio web. [Qué guarda](https://app.piremotecontrol.com/privacy)

1. En el sitio web, abre **Ajustes → Máquinas** y añade una máquina.
2. Ejecuta el comando que muestra en una terminal de este ordenador.

El sitio web también puede [modificar archivos](#change-files-through-the-website), [abrir una terminal](#open-a-terminal-through-the-website) y [actualizar pi-web](#update-pi-web-from-the-website) en este ordenador. No tiene vistas previas.

Estos comandos muestran qué sitio web puede usar este ordenador y terminan la conexión:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Si instalaste pi-web en macOS o Linux [sin el paquete de pi](install.md#install-without-the-pi-package), escribe `pi-web` en lugar de `~/.pi/agent/bin/pi-web`.

`disconnect` indica qué clave ha eliminado. Si no encuentra ninguna clave, o encuentra claves de varios pi-web, no elimina nada y te lo dice. En ese caso, añade `--agent-dir` y la carpeta de agente del pi-web al que te refieres, por ejemplo `--agent-dir ~/.pi/agent`.

Después de desconectar, quita también la máquina en el sitio web. Las terminales abiertas a través del sitio web se cierran, pero las respuestas, los comandos del chat y las programaciones siguen en marcha. Detenlos en pi-web.

En Windows, nadie lo ha probado todavía.

### Modificar archivos a través del sitio web

En la pestaña **Archivos** de una sesión puedes editar y guardar archivos de texto, crear archivos y carpetas, cambiarles el nombre y eliminar un solo archivo o una sola carpeta vacía. **Esto ocurre en tu ordenador. Antes de eliminar se pide confirmación, y la eliminación es permanente.** El sitio web te lo advierte una vez en cada navegador antes de ofrecerte cualquiera de estas acciones.

Esto requiere beta.59 o posterior en ese ordenador. Con un pi-web más antiguo, el sitio web muestra los archivos, pero no **Editar** ni **Gestionar**, y no dice por qué.

**Para desactivarlo en un ordenador,** abre pi-web en ese mismo ordenador, no en el sitio web. Desactiva **Permitir la edición en Archivos** en **Ajustes → Otras opciones de la máquina**. Eso también desactiva los cambios en la pestaña Archivos de ese pi-web. El sitio web muestra si está activado, pero no puede cambiarlo.

> **Este interruptor solo evita accidentes.** Quien pueda usar tu cuenta puede seguir haciendo que pi modifique archivos a través del chat.

- Los archivos que suelen contener claves, como `.env`, la carpeta `.git` y los archivos de inicio de sesión de pi y pi-web, no se pueden abrir ni modificar en Archivos.
- Si el archivo ha cambiado entretanto en el ordenador, se te pregunta antes de que tu texto lo reemplace.
- Si la conexión se corta mientras guardas, la página indica que no se ha podido confirmar el guardado. Tu texto se conserva como borrador en esa pestaña del navegador. Si no llega respuesta después de crear, cambiar de nombre o eliminar algo, la página vuelve a cargar la carpeta una vez. Si eso también falla, actualiza la lista cuando se recupere la conexión.

### Abrir una terminal a través del sitio web

**La terminal está activada de forma predeterminada en todos los ordenadores conectados, incluso en los que conectaste antes de esta actualización.** Abre un shell en la carpeta de la sesión con los permisos de tu usuario. Pi no lo registra ni le aplica sus límites. Todo lo que escribes allí, incluidas las contraseñas, pasa por el sitio web.

El sitio web te avisa la primera vez que una terminal está disponible para un ordenador en ese navegador. El comando que aparece en el aviso muestra la ubicación habitual del paquete de pi en macOS y Linux, `~/.pi/agent/bin/pi-web`, no la ruta de tu ordenador.

Después de actualizar, ejecuta `pi-web remote terminal off` en el ordenador conectado, con la ruta completa del programa actualizado. Puede que una copia más antigua aparezca antes en tu path. Cuando pi-web se conecta con la terminal activada, su registro en ese ordenador muestra el comando exacto. `remote connect` también lo muestra antes de conectarse. Este comando no está disponible en beta.52 ni beta.53.

Las terminales abiertas desde el sitio web se cierran en unos segundos, aunque pi-web no pueda acceder al sitio web. La opción sigue desactivada después de una actualización o si vuelves a conectarte con la misma carpeta de agente. No desactiva las terminales de tu propio pi-web. Si desactivas **Ajustes → Terminal** en ese pi-web, también se desactivan las terminales del sitio web mientras el ajuste esté desactivado.

Desactivar las terminales del sitio web no impide que alguien con acceso a tu cuenta ejecute comandos a través del chat. Los ordenadores que no has conectado no se ven afectados.

### Actualizar pi-web desde el sitio web

**Ajustes → Máquinas** en el sitio web muestra cuándo hay un pi-web más reciente para un ordenador conectado, y tiene un botón para actualizarlo.

**Quien haya iniciado sesión en tu cuenta puede iniciar una actualización de todos los ordenadores conectados,** también de los que conectaste antes. No hay ningún ajuste que lo desactive. Si no lo quieres, [desconecta el ordenador](#disconnect-a-computer).

**Una actualización reinicia pi-web.** Eso puede detener las respuestas en curso y cerrar todas las terminales abiertas, también las que abriste en tu propio pi-web. También pueden terminar los programas que pi inició en segundo plano, como un servidor de desarrollo o una compilación larga. La página te lo advierte. Si el ordenador tiene beta.60 o posterior, **Actualizar cuando terminen** también espera a las tareas en segundo plano que deben despertar a pi cuando acaben. pi-web solo conoce las que comunica una extensión de pi, y solo mientras pi siga abierto para ellas, como máximo dos horas después de su última respuesta. No espera a otros programas.

El sitio web solo puede pedir una actualización. No puede elegir una versión ni un origen. Tu ordenador obtiene por sí mismo nuestra última versión publicada y comprueba que la haya creado el propio proceso de publicación de pi-web. Si esa comprobación falla o no se puede hacer, no se instala nada. Esto no limita a alguien que tenga tu cuenta: de todos modos puede ejecutar comandos allí a través del chat.

Esto funciona a partir de beta.58. Si tienes un pi-web más antiguo, actualízalo primero en el propio ordenador: [de la forma habitual](install.md#update), o [con este comando](#the-first-update-by-hand) si lo instalaste con el del sitio web.

1. En el sitio web, abre **Ajustes → Máquinas**. La primera vez en cada navegador, lee el aviso y confírmalo. Antes de eso no hay ningún botón.
2. Elige **Actualizar** junto a un ordenador, o **Actualizar todo**.
3. Si allí hay respuestas en curso o terminales abiertas, la página las enumera. Elige qué ocurre con ellas:
   - **Actualizar cuando terminen** es la opción seleccionada al principio. Espera hasta que no haya nada en ejecución, durante un máximo de 24 horas. **No actualizar** pone fin a la espera. También lo hace un reinicio de pi-web, o una actualización que inicies en el propio ordenador.
   - **Detenerlas y actualizar ahora** las termina.

Solo cuenta lo que ejecuta pi-web. Un pi que esté en su propia terminal sigue funcionando, y la actualización no lo espera.

**Actualizar todo** aparece cuando más de un ordenador tiene una actualización. Los actualiza uno tras otro. Si uno falla, o si cierras la página, los demás no se actualizan.

**Si la nueva versión no se inicia,** el ordenador vuelve por sí solo a la anterior al cabo de unos dos minutos, y la página lo indica. El sitio web no puede volver a iniciar la actualización a esa versión allí. Espera a la próxima versión, o actualiza en el propio ordenador.

- Si una versión se inicia y se detiene más tarde, no se vuelve a la anterior.
- Si el ordenador se apaga justo después del reinicio y la nueva versión no se inicia, nada restaura la anterior. [Vuelve a instalar pi-web](install.md) allí.
- Si falla la vuelta a la versión anterior, pi-web queda detenido y el sitio web solo muestra el ordenador como desconectado.
- Nadie ha probado todavía una actualización con este botón en un Mac.

**Update automatically,** en las opciones de cada ordenador en **Ajustes → Máquinas** (la flecha de la derecha), permite que ese ordenador se actualice solo por la noche. Está desactivado hasta que lo actives. [Cuándo se actualiza y qué indica después](install.md#update-automatically) es igual que en el propio pi-web. Nosotros no podemos activarlo por ti, y el registro de tu cuenta muestra cada cambio solicitado aquí. Si desconectas un ordenador, el interruptor se queda como está: desactívalo antes, o hazlo en el pi-web de ese ordenador. Un pi-web más antiguo no tiene este interruptor.

**El sitio web no puede actualizar estos:**

| pi-web | Qué hacer |
|---|---|
| En Windows, o con un `npmCommand` propio en los ajustes de pi | Ejecuta `/pi-web update` en el pi de ese ordenador |
| Instalado con el [script, sin el paquete de pi](install.md#install-without-the-pi-package) | Vuelve a ejecutar el script allí. `/pi-web update` no modifica este programa |
| En otra carpeta de agente (`PI_CODING_AGENT_DIR`) | Actualízalo [con el comando para ese caso](#the-first-update-by-hand) |
| Se indicó a npm que no ejecutara el instalador de pi-web (`allowScripts`) | Ejecuta `/pi-web update` en el pi de ese ordenador y después `/pi-web install` |
| No lo ejecuta un servicio, por ejemplo si se inició a mano | Actualízalo en el propio ordenador |
| Fijado en una versión en los ajustes de pi | Ejecuta `/pi-web update` una vez en el pi de ese ordenador. Después ya funciona desde el sitio web |

El sitio web puede intentarlo como máximo tres veces por hora en cada ordenador. Los intentos fallidos también cuentan.

#### La primera actualización a mano

La forma de actualizar depende de cómo se instaló pi-web en ese ordenador:

- **Con el [script de instalación](install.md#install-without-the-pi-package), sin el paquete de pi:** vuelve a ejecutar el script, en la propia terminal del ordenador o por ssh. El resto de este apartado no es para ti.
- **Con el paquete de pi:** actualízalo [de la forma habitual](install.md#update).
- **Con el comando de instalación del sitio web:** sigue leyendo.

El comando de instalación solo instala el programa, sin el paquete de pi, así que puede que el pi de ese ordenador no conozca `/pi-web update`. Espera hasta que no haya ninguna respuesta en curso ni ninguna terminal abierta: esta actualización las detiene sin preguntar. Después ejecuta esto en el ordenador:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Usa la propia terminal del ordenador o ssh,** no una terminal ni una sesión de pi-web. Allí la actualización se detendría a sí misma a medias. Si te ha pasado, vuelve a ejecutar el comando en una terminal normal.
- **Si la segunda línea sigue mostrando la versión anterior,** npm 12 no ejecutó el instalador. Inicia pi en una terminal y escribe `/pi-web install`.
- **A partir de beta.55,** puedes usar en su lugar el botón de actualización del propio pi-web de ese ordenador. Con una versión más antigua, pi-web puede quedarse detenido después de usar ese botón. En Linux, `systemctl --user start pi-remote-control.service` lo vuelve a iniciar.
- **Si ejecutaste el comando de instalación con `PI_CODING_AGENT_DIR`,** el programa está en la carpeta `bin` de esa carpeta. Usa entonces estos comandos, con la ruta de esa carpeta, o acabarás con un segundo pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Si sigue mostrando la versión anterior, inicia pi en la misma terminal y escribe `/pi-web install`. Sin `PI_WEB_INSTALL_DIR` no encuentra nada que instalar.

Nadie ha probado todavía esta primera actualización en un Mac.

### Desconectar un ordenador

Quita la máquina en **Ajustes → Máquinas** en el sitio web. O ejecuta esto en el ordenador y quítala después en el sitio web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Si instalaste pi-web con el script, escribe `pi-web` en lugar de `~/.pi/agent/bin/pi-web`.

Al desconectar también se descarta, en cuestión de segundos, una actualización que todavía esté en espera. Si quitas la máquina en el sitio web mientras está desconectada, eso no ocurre hasta que vuelva a conectarse. Una actualización que ya ha empezado continúa. [Más sobre este comando](#the-piremotecontrol-website)

## El token de acceso

El token está en `~/.config/pi-web/env` como `PI_WEB_TOKEN`.

| En pi | Qué hace |
|---|---|
| `/pi-web token` | Muestra el token |
| `/pi-web set-token NEW` | Lo cambia. Ejecuta `/pi-web restart` después |

El navegador pide el token una vez y lo recuerda durante 30 días. Después de cambiarlo, hay que introducir el nuevo en todos los dispositivos. Así también puedes impedir que un móvil perdido siga abriendo pi-web.

**Sin un token, pi-web solo responde en su propio ordenador,** a menos que uses `--insecure`. Rechaza todo lo que llega a través de Tailscale o de un proxy, como nginx o Caddy.

**Si usas tu propio proxy,** debe transmitir la dirección con la que se le llamó: la cabecera `Host`, con el puerto. De lo contrario, puede que pi-web se abra, pero rechaza el token que introduces, los mensajes, los comandos `!`, las sesiones nuevas y los cambios en los ajustes. También pueden fallar la lista de modelos y git.

Los scripts pueden enviar el token como cabecera, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para la mayoría de los scripts, [pi-web-ctl](pi-web-ctl.md) es más fácil.
