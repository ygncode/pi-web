# Solucionar problemas comunes

Empieza con este comando en pi. Muestra si pi-web está en ejecución y cuáles son sus direcciones:

```text
/pi-web status
```

El registro suele indicar la causa:

| Sistema | Registro |
|---|---|
| macOS | `/tmp/pi-web.error.log` y `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Ninguno. Inicia `~/.pi/agent/bin/pi-web.exe` en una terminal para ver los mensajes |

Si pi o una de sus extensiones informa de un error, el registro solo dice qué falló, no el mensaje en sí, porque el mensaje puede contener una clave. Encontrarás el mensaje en la sesión en pi-web; también puedes iniciar pi en una terminal, en la carpeta de la sesión.

## La página no se abre

- **pi-web no está en ejecución:** escribe `/pi-web start`.
- **"sessions directory not found":** tienes la beta.59 o una versión anterior, y pi todavía no ha guardado ninguna sesión en este ordenador. Actualiza pi-web, o inicia `pi`, envía un mensaje y vuelve a iniciar pi-web.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** la carpeta indicada en este ajuste no existe. Si el ajuste es correcto, inicia pi una vez con él o crea la carpeta. Si no, corrígelo en `~/.config/pi-web/env`. Después, vuelve a iniciar pi-web.
- **El instalador dice "is installed, but it does not answer yet":** el programa está instalado, pero pi-web no respondió mientras el instalador lo esperaba. Abre la página otra vez. Si sigue sin abrirse, mira el registro indicado arriba. En Windows, ejecuta el comando que muestra el instalador: así verás los mensajes en esa ventana.
- **El instalador dice "nothing starts it on this computer":** este Linux no ejecuta systemd para tu usuario. Inicia pi-web con el comando que muestra el instalador. No se volverá a iniciar solo cuando inicies sesión en el sistema.
- **Otro programa usa el puerto 31415:** [cambia el puerto](configuration.md#change-the-port).

## Pide un token

Escribe `/pi-web token` en pi e introduce lo que muestra. El instalador crea un token para que otros dispositivos puedan conectarse.

## "Este pi-web funciona sin token"

Has abierto pi-web a través de Tailscale o de un proxy, pero no tiene token. En pi, en ese ordenador, escribe `/pi-web set-token` seguido de un texto largo y aleatorio que elijas tú, y después `/pi-web restart`.

## "pi-web no conoce esta dirección"

pi-web funciona sin token y lo has abierto con un nombre que no conoce, como `mini.lan`. Con `--insecure`, usa la dirección IP del ordenador. Sin esa opción, abre `http://localhost:31415` en el propio ordenador. Para usar cualquier nombre, configura un token como se describe arriba.

## Detrás de un proxy, los mensajes no se envían

pi-web se abre, pero rechaza el token que introduces, los mensajes, los comandos `!`, las sesiones nuevas y los cambios en los ajustes. También pueden fallar la lista de modelos y git. Tu proxy tiene que transmitir la dirección con la que se le llamó: la cabecera `Host`, con el puerto. En nginx, es `proxy_set_header Host $http_host;`.

## Un gato tapa la página

Es el Guardián gato, que te recuerda que descanses y que duermas. pi sigue trabajando. Desactívalo o cambia los horarios en **Ajustes → Guardián gato**. El gato solo tapa las sesiones, así que puedes abrir `http://127.0.0.1:31415/settings?section=catGatekeeper` directamente. O ejecuta:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mi teléfono no puede abrir la dirección

1. ¿Está Tailscale activado y conectado en ambos dispositivos?
2. Ejecuta `tailscale serve status` en una terminal del ordenador. ¿Aparece el puerto 31415? Si no, escribe `/pi-web restart` en pi y vuelve a mirar. Que la dirección aparezca en `/pi-web status` no demuestra por sí solo que funcione.
3. ¿Sigue sin aparecer? Comprueba que MagicDNS y HTTPS estén activados en los [ajustes de Tailscale](https://login.tailscale.com/admin/dns).
4. En Linux, ejecuta `sudo tailscale set --operator=$USER` una vez y reinicia pi-web.
5. ¿Está el ordenador activo, sin haber entrado en suspensión?

## Las notificaciones no llegan

- ¿Está activado **Ajustes → Notificaciones** y has permitido las notificaciones en el navegador?
- Un teléfono necesita la dirección HTTPS de Tailscale. En un iPhone o iPad, pi-web también tiene que estar en la pantalla de inicio.
- Mientras miras la sesión que ha terminado, suena un aviso, pero no aparece ninguna notificación. En cualquier otra parte de pi-web sí recibes la notificación.
- ¿Una notificación sin sonido? Suena como máximo un aviso cada 30 segundos.
- ¿No llega nada de otra máquina? Actualiza pi-web en ella y en esta. Si se perdió la conexión, la notificación llega con hasta 5 minutos de retraso. Pasado ese tiempo, ya no se envía.

## "pi no aceptó el último mensaje"

Esta línea, encima del cuadro de mensaje, muestra lo que dijo pi sobre el problema; por ejemplo, que falta una credencial. Resuélvelo y vuelve a enviar el mensaje. La línea desaparece con el siguiente mensaje. Revísala antes de publicarla: puede contener una clave.

## Falta un modelo

Si funciona en pi en la terminal, pero no en pi-web, es probable que su credencial sea una variable de `~/.zshrc` o `~/.bashrc`. Cuando pi-web se inicia al entrar en el sistema, no lee esos archivos. Pon la variable también en `~/.config/pi-web/env`, por ejemplo:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Después, escribe `/pi-web restart` en pi. Esto detiene las ejecuciones que inició pi-web. Si más adelante cambias la variable, cámbiala en ambos sitios.

## Puedo leer una sesión, pero no escribir en ella

La carpeta de la sesión ya no existe, así que pi no puede trabajar allí. Vuelve a crear la carpeta para continuar la sesión.

## Falta una sesión

- Puede que su proyecto esté oculto: abre **Gestionar proyectos** y mira el filtro.
- Puede estar en **Archivar**, en la parte inferior de la barra lateral.
- Si guardas las sesiones en otro lugar, consulta [Archivo de entorno](configuration.md#environment-file).

## No hay botón de terminal

- Puede que esté desactivado en **Ajustes → Terminal**.
- Una sesión en otra máquina no tiene terminal. Abre el pi-web de esa máquina.
- En un teléfono, y en una tableta en vertical, está en el menú de la sesión (**⋯**).

## La tercera pestaña no carga

Con `http://127.0.0.1`, el navegador solo abre unas pocas conexiones a la vez, y cada pestaña mantiene ocupadas algunas. Cierra una pestaña o usa la dirección HTTPS de Tailscale, que no tiene este límite.

## Después de instalar, falta pi-web o sigue siendo una versión antigua

pi dice "Installed", pero pi-web no está, o sigue la versión antigua después de una actualización. npm 12 no ejecuta el instalador de un paquete hasta que lo apruebas. Inicia pi en una terminal y escribe:

```text
/pi-web install
```

Si ese comando no se reconoce, tu paquete es la beta.48 o una versión anterior. [Usa estos comandos en su lugar](install.md#with-npm-12)

## Una actualización falla con "this pi-web runs from"

pi-web solo puede actualizar el programa que venía con el paquete de pi. El tuyo se instaló de otra forma, por ejemplo, con el script para instalarlo sin pi. Actualízalo de la misma manera: [vuelve a ejecutar el script](install.md#install-without-the-pi-package).

## La instalación falla con ENOTEMPTY

npm dejó carpetas de un intento anterior. Elimínalas y vuelve a instalar:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Otro problema

Deja que [una IA lo revise](llm-debug.md), pregunta en el [grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9) o [abre una incidencia](https://github.com/ygncode/pi-web/issues) con tu versión (`/pi-web version`), tu sistema y las líneas del registro. Los registros de la beta.49 y versiones anteriores pueden incluir mensajes de error que contengan una clave, así que revísalos antes.
