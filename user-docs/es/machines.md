# Usar pi en varias máquinas

Un solo pi-web puede mostrar y continuar las sesiones de pi de tus otros ordenadores, por ejemplo un ordenador de sobremesa y un servidor doméstico. Abres pi-web en una máquina y esta se conecta a las demás a través de Tailscale.

[![En una sola barra lateral con dos máquinas, se abre una sesión de la segunda máquina y esta responde a una pregunta](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Cada máquina conserva sus propias sesiones, archivos, herramientas e inicio de sesión del modelo. No se copia nada entre ellas.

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

Ahora hay un botón de máquinas en la parte inferior de la barra lateral, junto al engranaje de ajustes en la pestaña Proyectos. Cuando la barra lateral está cerrada, está en la parte superior de la página.

![El menú de máquinas en la parte inferior de la barra lateral, con "Todas las máquinas", esta máquina y una máquina conectada](../assets/media/machines-dark.webp)

- **Todas las máquinas** muestra los proyectos y las sesiones de todas las máquinas en una sola barra lateral, y `⌘K` busca en todas ellas.
- Elige una máquina para ver solo esa. El navegador recuerda tu elección.

El cuadro de mensaje indica en qué máquina se ejecuta una sesión. Sus archivos, git, notas, modelos y servidores MCP son los de esa máquina.

Puedes abrir sesiones de distintas máquinas en distintas pestañas. Usa para ello la dirección de Tailscale: con `http://127.0.0.1`, el navegador puede dejar de cargar en la tercera pestaña.

Una sesión también puede iniciar y consultar sesiones en tus otras máquinas. [Una sesión dirige otras](manage-sessions.md#on-your-other-machines)

## Ajustes

Los **Ajustes** del pi-web que abres abarcan todas las máquinas:

- **Un ajuste para todas:** tema, fuentes, idioma, notificaciones y lo que muestran las sesiones.
- **Uno por máquina:** modelo predeterminado, servidores MCP, programaciones, títulos de las sesiones y algunos más. Elige la máquina en la parte superior de la sección.

No puedes cambiar los ajustes de una máquina que está sin conexión.

## Estado de las máquinas

| Estado | Qué hacer |
|---|---|
| Lista | Nada |
| Sin conexión | Comprueba que la máquina esté encendida, conectada a Tailscale y ejecutando pi-web. Las demás siguen funcionando |
| Token rechazado | Su token ha cambiado. Edita la máquina e introduce el nuevo |
| Necesita actualizar pi-web | Actualízalo, consulta más abajo |
| pi no tiene ningún modelo utilizable | Inicia sesión en un proveedor de modelos en pi en esa máquina |

## Actualizar pi-web en tus máquinas

**Ajustes → Máquinas** muestra la versión de cada máquina. **Buscar actualizaciones** comprueba si hay una nueva, **Actualizar** actualiza una máquina y **Actualizar todo**, todas las que lo necesiten. Mientras tanto, puedes cerrar la página.

- pi-web se reinicia en cada máquina, lo que **detiene las ejecuciones que haya iniciado allí**. Antes de confirmar, ves cuántas son.
- Si otra sesión se inicia mientras tanto, pi-web no se reinicia, para no detenerla. Vuelve a actualizar más tarde.
- **Actualizar todo** deja para el final la máquina en la que estás. Si falla una actualización, se detiene ahí y muestra el motivo.
- Se omiten las máquinas que están sin conexión, rechazan su token o ejecutan una compilación de desarrollo.
- Si iniciaste pi-web a mano en una máquina, vuelve a iniciarlo allí después de la actualización.

## Desactivar las páginas de una máquina

Una máquina que solo usas a través de otro pi-web no necesita páginas propias. En modo **headless** sigue funcionando para tu pi-web principal, pero su propia dirección no muestra páginas ni inicio de sesión.

1. Primero añade la máquina a tu pi-web principal y comprueba que aparezca como **Lista**.
2. En esa máquina, añade esta línea a `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Escribe `/pi-web restart` en pi allí. Esto detiene las ejecuciones que pi-web haya iniciado en ella.

Para deshacerlo, quita la línea y vuelve a reiniciar. Mientras tu pi-web principal esté apagado, no puedes acceder desde un navegador a una máquina en modo headless. pi en su terminal sigue funcionando.

## Quitar una máquina

**Quitar**, en **Ajustes → Máquinas**, saca una máquina de la lista. Sus sesiones se quedan en ella.

La otra máquina no sabe que se ha quitado. Si has perdido el ordenador en el que la habías añadido, cambia el token en las máquinas a las que ese ordenador podía acceder y reinicia pi-web en ellas. Los tokens que introduces se guardan en `~/.pi/agent/pi-web/machines.json`, que solo tu usuario puede leer.
