# ¿Es seguro usar pi-web?

pi-web se ejecuta en tu computadora y, por defecto, solo se puede abrir desde ella. El riesgo está en lo que controla: **quien pueda abrir tu pi-web puede pedirle a pi que ejecute comandos y lea archivos con tus permisos.** Trata su dirección y su token como una clave SSH.

## Quién puede abrirlo

- pi-web escucha en `127.0.0.1`, una dirección a la que solo llegan los programas de la misma computadora.
- Con Tailscale y un token, también pueden abrirlo los dispositivos de tu red de Tailscale, por HTTPS. Sin token, pi-web no publica ninguna dirección allí. Si Tailscale conserva la dirección de un inicio anterior, pi-web rechaza a todo el que llegue desde allí.
- Detrás de un proxy propio, pi-web necesita un token.
- En cualquier otra dirección se niega a iniciarse sin token, a menos que lo fuerces con `--insecure`.

El token es la única cerradura. No hay usuarios separados: todo el que tenga el token ve todas las sesiones y puede hacer de todo. Quienes comparten un pi-web comparten la computadora.

Sin token, cualquier usuario de la misma computadora puede abrir pi-web y ejecutar comandos en tu nombre. El instalador configura un token. Si lo quitaste y otras personas usan la computadora, vuelve a configurar uno.

## El terminal y los comandos

El [terminal](browser-terminal.md) está activado por defecto, y [`!` en el cuadro de mensaje](chat.md#run-a-command-yourself) ejecuta un comando. Ninguno de los dos da acceso a quien no lo tenía: quien pueda abrir tu pi-web ya podía pedirle a pi que ejecutara algo. Pero hay diferencias:

- **Los límites que configures dentro de pi no se aplican al terminal,** por ejemplo, una extensión que bloquea algunos comandos. En el caso de `!`, la extensión tiene que comprobar los comandos que escribes tú, no solo las herramientas de pi.
- **Ninguna sesión registra lo que ocurre en el terminal.** La salida de `!` y `!!` se guarda en el archivo de la sesión.
- pi y el modelo no ven el terminal. El modelo recibe la salida de `!` con tu siguiente mensaje, pero no la de `!!`.

Puedes desactivar el terminal en **Ajustes → Terminal**. Quien pueda usar pi-web puede volver a activarlo.

## Cómo mantenerlo seguro

- No expongas pi-web a la internet pública: nada de redirección de puertos, ni Tailscale Funnel, ni proxy público. No se creó para eso.
- No compartas el código ni el enlace que muestra `/remote`. Contienen el token.
- ¿Perdiste un dispositivo? Cambia el token con `/pi-web set-token`, reinicia pi-web y quita el dispositivo de Tailscale.
- El texto y las imágenes sin enviar se guardan sin cifrar en el navegador donde los escribiste, hasta 30 días. Quien pueda usar ese perfil del navegador puede leerlos. Vacía el cuadro de mensaje en una computadora compartida.
- Quien pueda usar tu cuenta del [sitio web de piremotecontrol](remote-access.md#the-piremotecontrol-website) tiene tus permisos en todas las computadoras que hayas conectado a él, y puede [iniciar una actualización de pi-web](remote-access.md#update-pi-web-from-the-website) en ellas. Protege esa cuenta como una clave SSH.
- Añade una máquina en [Varias máquinas](machines.md) solo si es tuya.
- Una sesión puede iniciar y dirigir otras, y sus mensajes parecen tuyos. Indica qué necesita tu aprobación. [Una sesión gestiona otras](manage-sessions.md#a-report-is-not-your-approval)
- Para limitar a qué puede acceder pi, ejecútalo con un usuario propio, o en un contenedor o una máquina virtual. pi tiene [una página sobre eso](https://pi.dev/docs/latest/security).

## Qué sale de tu computadora

pi-web no tiene cuentas, ni analítica de uso, ni servidor propio, a menos que conectes esta computadora al [sitio web de piremotecontrol](remote-access.md#the-piremotecontrol-website). Existen estas conexiones:

| Hacia | Para qué |
|---|---|
| Tu proveedor de modelos | pi envía tus mensajes, lo que lee para responderlos y la salida de los comandos con `!`. Si eliges un modelo para los títulos de las sesiones, este recibe el mensaje a partir del cual pone nombre a la sesión. [Explain](review-changes.md#ask-for-an-explanation), en el diff, envía el cambio o las líneas marcadas y el nombre del archivo, solo cuando lo pulsas |
| npm, y GitHub para las notas de la versión | pi-web consulta cuál es la versión más reciente cada seis horas |
| GitHub | `gh` busca el pull request de la rama en la que estás |
| El servicio push de tu navegador | Solo con las notificaciones activadas: un breve "Response ready", el nombre de la máquina o de la programación y de qué sesión se trata. Todo va cifrado hasta tu dispositivo |
| Tus otras máquinas | Solo las que hayas añadido |
| El sitio web de piremotecontrol | Solo si conectaste esta computadora: todo lo que ves y haces allí |

Con un modelo que se ejecuta en tu propia computadora, tus mensajes no salen de ella.

**El sitio web de piremotecontrol puede leer lo que pasa por él:** chats, respuestas, archivos y salida de comandos. Afirma que no guarda nada de eso. pi-web no puede comprobarlo, así que conecta una computadora solo si confías en el sitio web. Lo que sí guarda está en [su página de privacidad](https://app.piremotecontrol.com/privacy).

**Explain no busca secretos dentro de un archivo.** Rechaza archivos con nombres muy conocidos, como `.env` o `id_rsa`. Una contraseña o clave en un archivo corriente se envía con todo lo demás.

## Qué hace pi-web para protegerte

- Comprueba el token en tiempo constante. La cookie que mantiene tu sesión iniciada en el navegador no contiene el token, y los scripts de la página no pueden leerla.
- El acceso al terminal está limitado a las páginas del propio pi-web y al [sitio web de piremotecontrol](remote-access.md#open-a-terminal-through-the-website) en el caso de las computadoras que hayas conectado a él. El terminal del sitio web solo muestra las shells iniciadas a través del sitio web. Eso no protege tus otras shells de alguien que pueda usar tu cuenta: el chat ejecuta comandos con los permisos de tu usuario.
- Las [vistas previas](preview.md) están desactivadas por defecto. pi-web elimina su token y su cookie de todo lo que se envía a la app. Aun así, una página maliciosa en una app podría cerrar tu sesión en pi-web en Firefox.
- Rechaza lo que envían otros sitios web, también sin token: los cambios y la lectura de sesiones, archivos y actualizaciones en vivo. Un enlace en otro sitio web sí puede abrir una página de pi-web.
- Sin token solo acepta nombres que conoce, también con `--insecure`. De lo contrario, un sitio web podría hacer que un nombre suyo apuntara a tu computadora.
- El chat muestra imágenes, videos, páginas web y documentos Markdown de cualquier lugar de la computadora cuando pi los crea o los menciona, porque pi puede leerlos de todos modos. Los archivos con claves y datos de inicio de sesión no se muestran. Las imágenes de la web no se cargan solas.
- Los archivos HTML de una sesión se muestran en la vista previa como páginas separadas. No pueden leer pi-web ni tu token. Sus scripts se ejecutan, pueden cargar cosas de la web y pueden leer archivos de la carpeta de la página y de sus subcarpetas, excepto los archivos ocultos y los que tienen datos de inicio de sesión. En tu carpeta personal no reciben ningún archivo de datos. Una página así podría enviar a la web lo que lee. Abre la vista previa solo de páginas en las que confíes.
- Ver un proyecto no inicia los programas que indique su configuración de git. El propio pi y el terminal usan git como siempre.
- La pestaña Archivos y el diff no muestran los archivos en los que pi y pi-web guardan sus propios datos de inicio de sesión, como `auth.json` y el token de acceso. Esto no es una cerradura: quien pueda usar tu pi-web puede leerlos igualmente a través de pi, de un comando o del terminal.
- Su registro omite lo que pi y las extensiones dicen sobre un error, porque puede contener una clave. El navegador sí te lo muestra. Los registros de beta.49 y versiones anteriores todavía pueden tener esos mensajes.
- Otra máquina puede enviarle datos, pero no páginas ni scripts.

**Algo que debes saber:** los navegadores envían esa cookie a todos los programas del mismo nombre de host, sea cual sea su puerto. Un programa malicioso que esté allí puede usarla para entrar en pi-web. Por eso, abre bajo el nombre de host de pi-web solo programas en los que confíes. Las vistas previas están protegidas contra esto.

## Informar de un problema

No publiques problemas de seguridad en público. Usa [el informe privado de GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

El código es abierto, con licencia MIT, así que puedes comprobar todo esto [por tu cuenta](https://github.com/ygncode/pi-web).
