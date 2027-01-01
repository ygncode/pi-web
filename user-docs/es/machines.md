# Usar pi en varias máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros ordenadores, por ejemplo un ordenador de sobremesa y un servidor en casa. Abres pi-web en una máquina y este se conecta con las demás a través de Tailscale.

[![En una sola barra lateral con dos máquinas, se abre una sesión de la segunda máquina y esta responde a una pregunta](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Cada máquina conserva sus propias sesiones, archivos, herramientas y credenciales del modelo. No se copia nada entre ellas.

> **Cualquiera que pueda usar este pi-web puede ejecutar comandos en todas las máquinas que le añadas.** Añade solo máquinas tuyas y mantén en secreto ambos tokens. El acceso va en un solo sentido: una máquina que añades no puede usar esta.

## Añadir una máquina

**En la máquina que quieres añadir:**

1. Instala pi e inicia sesión en un proveedor de modelos.
2. Instala Tailscale y únete a la misma red.
3. [Instala pi-web](install.md).
4. En pi, escribe `/pi-web status` para ver su dirección y `/pi-web token` para ver su token. Usa la dirección `remote:`, sin `?token=` ni lo que viene después. Tiene este aspecto: `https://machine.tailnet.ts.net:31415`.

**En la máquina en la que abres pi-web:**

1. Abre **Ajustes → Máquinas** y elige **Añadir máquina**.
2. Introduce la dirección y el token de la otra máquina.
3. Elige **Probar conexión** y después guarda.

Este pi-web necesita su propio token. El instalador crea uno. Si `/pi-web token` no muestra ninguno, defínelo con `/pi-web set-token TOKEN` y después ejecuta `/pi-web restart`.

## Cambiar de máquina

Ahora hay un botón de máquinas en la parte inferior de la barra lateral, en las tres pestañas.

![El menú de máquinas en la parte inferior de la barra lateral, con "Todas las máquinas", esta máquina y una máquina conectada](../assets/media/machines-dark.webp)

- **Todas las máquinas** muestra los proyectos y las sesiones de todas las máquinas en una sola barra lateral, y `⌘K` busca en todos ellos.
- Elige una máquina para ver solo esa. El navegador recuerda tu elección.
- **Con el teclado:** abre `⌘K`, mantén pulsada `⌘` para ver un número junto a cada máquina y púlsalo, por ejemplo `⌘1`. En Windows y Linux, usa `Ctrl`.
- **Para encontrar una que no esté ocupada:** el menú y `⌘K` muestran cuánta CPU y memoria usa cada máquina. Si una máquina no responde a tiempo, en su lugar aparece **Lista**. En el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), las cifras dejan de mostrarse al cabo de un minuto más o menos; vuelve a abrir la lista para ver otras nuevas. Para ocultar las cifras, desactiva **Ajustes → Vista de sesión → Mostrar uso de CPU y memoria**.

**Pregunta a pi cómo de ocupadas están tus máquinas.** Te dice la CPU, la memoria y el espacio libre en disco de este ordenador y de todas las máquinas que has añadido a este pi-web. El disco es el que contiene la carpeta de pi y tus sesiones. Si una máquina no responde, te dice cuál es. Una con un pi-web más antiguo muestra solo los porcentajes hasta que lo actualices. Las máquinas que solo están en el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website) no se incluyen. Para esto hace falta la [skill](pi-web-ctl.md) que viene con el paquete de pi.

El cuadro de mensaje indica en qué máquina se ejecuta una sesión. Sus archivos, git, notas, modelos y servidores MCP son los de esa máquina.

Puedes abrir sesiones de distintas máquinas en distintas pestañas. Para eso, usa la dirección de Tailscale: con `http://127.0.0.1`, es posible que el navegador deje de cargar a partir de la tercera pestaña.

Una sesión también puede iniciar y consultar sesiones en tus otras máquinas. [Una sesión gestiona otras](manage-sessions.md#on-your-other-machines)

El [terminal](browser-terminal.md) y las [vistas previas](preview.md) solo funcionan en la máquina cuyo pi-web has abierto. Para ejecutar un comando en otra, escribe [`!` y el comando](chat.md#run-a-command-yourself) en una de sus sesiones.

## Notificaciones

Activa las [notificaciones](phone.md#get-a-message-when-pi-is-done) una sola vez, en el pi-web que usas. Así también recibirás una cuando una sesión termine en otra máquina, con el nombre de esa máquina. Al tocarla, se abre la sesión allí. Cuando terminan varias, la notificación [las cuenta](phone.md#get-a-message-when-pi-is-done).

- Las dos máquinas necesitan beta.50 o posterior.
- Si se perdió la conexión con la máquina, la notificación puede llegar hasta 5 minutos tarde. Pasado ese tiempo, ya no se envía.
- Si un dispositivo recibe cada notificación dos veces, es que también las activaste en la dirección propia de la otra máquina. Desactívalas allí.

## Ajustes

**Ajustes**, en el pi-web que abres, abarca todas las máquinas:

- **Un ajuste para todas:** tema, fuentes, idioma, notificaciones y lo que muestran las sesiones.
- **Uno por máquina:** modelo predeterminado, servidores MCP, programaciones, títulos de las sesiones, el modelo que explica un diff y algunos más. Elige la máquina en la parte superior de la sección.

No puedes cambiar los ajustes de una máquina que está sin conexión.

## Estado de las máquinas

| Estado | Qué hacer |
|---|---|
| Lista | Nada |
| Sin conexión | Comprueba que la máquina esté encendida, conectada a Tailscale y ejecutando pi-web. Las demás siguen funcionando |
| Token rechazado | Su token ha cambiado. Edita la máquina e introduce el nuevo |
| Necesita actualizar pi-web | Actualízalo; mira más abajo |
| pi no tiene ningún modelo utilizable | Inicia sesión en un proveedor de modelos en pi en esa máquina |

## Actualizar pi-web en tus máquinas

**Ajustes → Máquinas** muestra la versión de cada máquina. **Buscar actualizaciones** comprueba si hay una nueva, **Actualizar** actualiza una máquina y **Actualizar todo**, todas las que lo necesiten. Mientras tanto, puedes cerrar la página.

- pi-web se reinicia en cada máquina. Eso **detiene las ejecuciones que inició allí y cierra sus [terminales](browser-terminal.md) abiertos**. Antes de confirmar, ves cuántos son. En Linux, [las sesiones y los terminales pueden continuar](install.md#on-linux-sessions-go-on-while-pi-web-restarts); esos no se cuentan aquí.
- Los programas que pi inició en segundo plano, como un servidor de desarrollo o una compilación larga, también pueden cerrarse. A partir de beta.60, ves cuántos trabajos en segundo plano tienen que despertar a pi cuando terminen. pi-web solo conoce los que comunica una extensión de pi, así que otros programas pueden cerrarse sin que se mencionen.
- Si entretanto se inicia otra sesión u otro terminal, pi-web no se reinicia, para que no se detenga. Vuelve a actualizar más tarde.
- **Actualizar todo** deja para el final la máquina en la que estás. Si una actualización falla, se detiene ahí y muestra el motivo.
- Se omiten las máquinas que están sin conexión, que rechazan su token o que ejecutan una versión de desarrollo.
- Si iniciaste pi-web a mano en una máquina, reinícialo allí tú mismo después de la actualización.

## Desactivar las páginas de una máquina

Una máquina que solo usas a través de otro pi-web no necesita tener sus propias páginas. En modo **headless** sigue funcionando para tu pi-web principal, pero su propia dirección no muestra páginas ni inicio de sesión.

1. Primero añade la máquina a tu pi-web principal y comprueba que aparezca como **Lista**.
2. En esa máquina, añade esta línea a `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Escribe `/pi-web restart` en pi en esa máquina. Esto detiene las ejecuciones que pi-web inició en ella.

Para deshacerlo, quita la línea y vuelve a reiniciar. Mientras tu pi-web principal esté apagado, no puedes acceder desde un navegador a una máquina en modo headless. pi sigue funcionando en su terminal.

## Quitar una máquina

**Quitar**, en **Ajustes → Máquinas**, saca una máquina de la lista. Sus sesiones se quedan en ella.

La otra máquina no sabe que la has quitado. Si perdiste el ordenador en el que la habías añadido, cambia el token en las máquinas a las que ese ordenador podía acceder y reinicia pi-web en ellas. Los tokens que introduces se guardan en `~/.pi/agent/pi-web/machines.json`, que solo tu usuario puede leer.
