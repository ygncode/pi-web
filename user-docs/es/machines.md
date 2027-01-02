# Usar pi en varias máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros ordenadores, por ejemplo un sobremesa y un servidor en casa. Abres pi-web en una máquina y se conecta a las demás por Tailscale.

[![En una sola barra lateral con dos máquinas, se abre una sesión de la segunda máquina y responde a una pregunta](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Cada máquina conserva sus propias sesiones, archivos, herramientas y credenciales de los modelos. No se copia nada entre ellas.

> **Cualquiera que pueda usar este pi-web puede ejecutar comandos en todas las máquinas que le añadas.** Añade solo máquinas que sean tuyas y mantén ambos tokens en secreto. El acceso va en un solo sentido: una máquina que añades no puede usar esta.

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

![El menú de máquinas en la parte inferior de la barra lateral, con «Todas las máquinas», esta máquina y una máquina conectada](../assets/media/machines-dark.webp)

- **Todas las máquinas** muestra los proyectos y las sesiones de todas las máquinas en una sola barra lateral, y `⌘K` busca en todas ellas.
- Elige una máquina para ver solo esa. El navegador recuerda tu elección.
- **Con el teclado:** abre `⌘K`, mantén pulsado `⌘` para ver un número junto a cada máquina y púlsalo, por ejemplo `⌘1`. En Windows y Linux, usa `Ctrl`.
- **Para encontrar una que no esté ocupada:** el menú y `⌘K` muestran cuánta CPU y memoria usa cada máquina. Si una máquina no responde a tiempo, muestra **Lista** en su lugar. En el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), las cifras dejan de mostrarse al cabo de un minuto más o menos; vuelve a abrir la lista para ver otras nuevas. Para ocultar las cifras, desactiva **Ajustes → Vista de sesión → Mostrar uso de CPU y memoria**.

**Pregúntale a pi cómo de ocupadas están tus máquinas.** Te dice la CPU, la memoria y el espacio libre en disco de este ordenador y de cada máquina que hayas añadido a este pi-web. El disco es el que contiene la carpeta de pi y tus sesiones. Si una máquina no responde, la nombra. Una con un pi-web más antiguo muestra solo los porcentajes hasta que lo actualices. No se incluyen las máquinas que solo están en el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website). Para esto hace falta la [skill](pi-web-ctl.md) que viene con el paquete de pi.

El cuadro de mensaje indica en qué máquina se ejecuta una sesión. A partir de beta.65, haz clic en el nombre que aparece ahí para ver la CPU y la memoria de esa máquina. Sus archivos, git, notas, modelos y servidores MCP son los de esa máquina.

Puedes abrir sesiones de máquinas distintas en pestañas distintas. Para eso, usa la dirección de Tailscale: con `http://127.0.0.1`, un navegador puede dejar de cargar en la tercera pestaña.

Una sesión también puede iniciar y consultar sesiones en tus otras máquinas. [Una sesión gestiona otras](manage-sessions.md#on-your-other-machines)

El [terminal](browser-terminal.md) y las [vistas previas](preview.md) solo funcionan en la máquina cuyo pi-web has abierto. Para ejecutar un comando en otra, escribe [`!` y el comando](chat.md#run-a-command-yourself) en una de sus sesiones.

## Notificaciones

Activa las [notificaciones](phone.md#get-a-message-when-pi-is-done) una sola vez, en el pi-web que usas. Así también recibirás una cuando termine una sesión en otra máquina, con el nombre de esa máquina. Al tocarla se abre la sesión allí. Cuando terminan varias, la notificación [las cuenta](phone.md#get-a-message-when-pi-is-done).

- Ambas máquinas necesitan beta.50 o una versión más nueva.
- Si se perdió la conexión con la máquina, la notificación puede llegar hasta con 5 minutos de retraso. Pasado ese tiempo, ya no se envía.
- Si un dispositivo recibe cada notificación dos veces, es que también las activaste en la dirección propia de la otra máquina. Desactívalas allí.

## Ajustes

Los **Ajustes** del pi-web que abres abarcan todas las máquinas:

- **Un ajuste para todas:** tema, fuentes, idioma, notificaciones y lo que muestran las sesiones.
- **Uno por máquina:** modelo predeterminado, servidores MCP, programaciones, títulos de sesión, el modelo que explica un diff y algunos más. Elige la máquina en la parte superior de la sección.

No puedes cambiar los ajustes de una máquina que está sin conexión.

## Estado de las máquinas

| Estado | Qué hacer |
|---|---|
| Lista | Nada |
| Sin conexión | Comprueba que la máquina esté encendida, conectada a Tailscale y ejecutando pi-web. Las demás siguen funcionando |
| Token rechazado | Su token ha cambiado. Edita la máquina e introduce el nuevo |
| Necesita actualizar pi-web | Actualízalo, como se explica más abajo |
| pi no tiene ningún modelo utilizable | Inicia sesión en un proveedor de modelos en pi en esa máquina |

## Actualizar pi-web en tus máquinas

**Ajustes → Máquinas** muestra la versión de cada máquina. **Buscar actualizaciones** comprueba si hay una nueva, **Actualizar** actualiza una máquina y **Actualizar todo**, todas las que lo necesiten. Mientras tanto, puedes cerrar la página.

- pi-web se reinicia en cada máquina. Eso **detiene las ejecuciones que inició allí y cierra sus [terminales](browser-terminal.md) abiertos**. Antes de confirmar ves cuántos son. [En Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), y [en un Mac](install.md#on-a-mac-they-go-on-too) a partir de beta.65, las sesiones y los terminales pueden seguir en marcha; esos no se cuentan aquí.
- Los programas que pi inició en segundo plano, como un servidor de desarrollo o una compilación larga, también pueden terminar. A partir de beta.60, ves cuántos trabajos en segundo plano tienen que despertar a pi cuando acaben. pi-web solo conoce aquellos de los que informa una extensión de pi, así que otros programas pueden terminar sin que se mencionen.
- Si entretanto se inicia otra sesión o terminal, pi-web no se reinicia, para no detenerlo. Vuelve a actualizar más tarde.
- **Actualizar todo** deja para el final la máquina en la que estás. Si falla una actualización, se detiene ahí y muestra el motivo.
- Se omiten las máquinas que están sin conexión, rechazan su token o ejecutan una versión de desarrollo.
- Si en una máquina iniciaste pi-web a mano, reinícialo allí tú mismo después de la actualización.

## Desactivar las páginas de una máquina

Una máquina que solo usas a través de otro pi-web no necesita páginas propias. En modo **headless** sigue funcionando para tu pi-web principal, pero su propia dirección no muestra páginas ni inicio de sesión.

1. Primero añade la máquina a tu pi-web principal y comprueba que aparezca como **Lista**.
2. En esa máquina, añade esta línea a `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Escribe `/pi-web restart` en pi allí. Esto detiene las ejecuciones que pi-web inició en ella.

Para deshacerlo, quita la línea y vuelve a reiniciar. Mientras tu pi-web principal esté apagado, no puedes acceder desde un navegador a una máquina en modo headless. pi en su terminal sigue funcionando.

## Quitar una máquina

**Quitar**, en **Ajustes → Máquinas**, saca una máquina de la lista. Sus sesiones se quedan en ella.

La otra máquina no sabe que la has quitado. Si perdiste el ordenador al que la habías añadido, cambia el token en las máquinas a las que este podía acceder y reinicia pi-web en ellas. Los tokens que introduces se guardan en `~/.pi/agent/pi-web/machines.json`, que solo tu usuario puede leer.
