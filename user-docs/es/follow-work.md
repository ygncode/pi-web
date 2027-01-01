# Ver lo que ha hecho el agente

pi lee archivos, ejecuta comandos y edita código antes de responder. pi-web muestra cada ejecución de ese trabajo como una sola línea en el chat, para que la conversación se lea con facilidad. Haz clic en la línea para ver todos los pasos.

![Una sesión en pi-web: el chat en el centro, con una línea para el trabajo del agente, y sus 13 pasos en un panel a la derecha](../assets/media/session-dark.webp)

Esta es la **vista de actividad**. Viene activada de forma predeterminada.

## Leer la línea

Una línea como *Ejecutó 3 comandos, leyó 2 archivos, editó 3 archivos · 13 pasos · 1 falló* te dice qué ha pasado y cuánto ha tardado. Mientras pi trabaja, muestra el paso actual, un cronómetro y el último pensamiento. Un pequeño icono de imagen indica que al menos un paso tiene una imagen, como una captura de pantalla que pi ha mirado.

*1 falló* significa que un paso ha devuelto un error, por ejemplo al ejecutar los tests. Los agentes a menudo corrigen la causa en los pasos siguientes, así que lee la respuesta de más abajo antes de preocuparte.

## Abrir los pasos

En un ordenador, los pasos se abren en un panel a la derecha. En un móvil se abren en una hoja inferior. Haz clic en un paso para ver sus detalles:

- **Comandos** con su salida y su código de salida
- **Ediciones** en forma de diff
- **Archivos** que pi ha leído o escrito, incluidas las imágenes. En una sesión larga, una imagen se carga cuando abres su paso
- **Pensamientos**, si el modelo los comparte

![El paso abierto muestra el comando, su salida y el código de salida](../assets/media/steps-dark.webp)

Cada paso tiene botones para copiar un enlace a él, ponerle una etiqueta y bifurcar la sesión desde ahí.

## Verlo todo en el chat

Pulsa `A`, o haz clic en **Actividad** en la parte superior de la sesión, para desactivar la vista de actividad en esta sesión. Los pensamientos, las llamadas a herramientas y su salida aparecen entonces en el propio chat. Estas teclas los muestran y ocultan:

| Tecla | Muestra u oculta |
|---|---|
| `T` | Pensamientos |
| `O` | Llamadas a herramientas |
| `P` | Salida de las herramientas |

Para cambiar cómo empiezan todas las sesiones, abre **Ajustes → Vista de sesión**.

## Abrir los archivos que ha creado pi

Las imágenes, los vídeos y los sonidos que pi crea o menciona se muestran en el chat, estén donde estén en el ordenador. Pulsa una imagen para ampliarla y pasa a la siguiente con los botones, las flechas del teclado o deslizando el dedo. Una página web o un documento Markdown se muestra como una tarjeta que abre su vista previa.

Las imágenes de la web no se cargan solas, porque su servidor vería que has leído el mensaje. Aparecen como enlaces.

La pestaña **Artefactos** de la derecha reúne los archivos que pi ha escrito y los fragmentos de código más largos del chat. Los archivos Markdown, HTML y SVG tienen vista previa, y puedes cambiar al código fuente. Una página HTML se ejecuta con los archivos que tiene al lado, como sus imágenes, estilos y scripts. No puede acceder a pi-web. Si dejas una página abierta mucho tiempo, por ejemplo mientras el ordenador está en reposo, puede perder el acceso a sus archivos. En ese caso, una línea encima de ella lo indica, con un botón para abrirla de nuevo.

En una sesión de [otra máquina](machines.md), los archivos solo se muestran en el chat si esa máquina tiene beta.63 o una versión más reciente.

![La pestaña Artefactos muestra la vista previa de una página HTML que ha creado pi](../assets/media/artifacts-dark.webp)

- De forma predeterminada, la lista solo muestra archivos Markdown y HTML. Cambia **Ajustes → Artefactos → Filtro de inclusión** para ver otros.
- Las vistas previas de HTML y SVG se ejecutan en un entorno aislado (sandbox) y no pueden cargar nada de internet, así que una página que lo necesite se ve incompleta ahí.
- pi-web solo conoce los cambios que ha visto en la conversación. Si un comando ha modificado un archivo más tarde, el archivo del disco es más reciente.

## Explorar los archivos de un proyecto

La pestaña **Archivos** de la derecha muestra los archivos de la carpeta de la sesión, en la máquina de la sesión. Ahí puedes leer archivos y editar archivos de texto que ya existan.

- **Todos los archivos** se abre carpeta por carpeta. La búsqueda mira los nombres y las rutas, no el contenido de los archivos.
- Los archivos que git ignora están ocultos. Activa **Mostrar archivos ignorados** para verlos.
- **Cambios** enumera lo que todavía no está en un commit en esta carpeta. **Revisar diff** abre el [diff](review-changes.md), que abarca todo el repositorio.
- Solo se muestra texto de hasta 1 MB. Los enlaces a otros archivos o carpetas no se pueden abrir.
- Los archivos que suelen contener secretos, como `.env` o `id_rsa`, aparecen en la lista, pero no se muestra su contenido. Esto se decide por el nombre: una contraseña en un archivo normal sí se muestra. El [diff](review-changes.md) no oculta esos archivos: muestra un `.env` nuevo que git no ignore.
- Los archivos en los que pi y pi-web guardan sus propios datos de inicio de sesión no se muestran aquí ni en el diff. [Qué significa esto](security.md#what-pi-web-does-to-protect-you)

La lista no se actualiza sola cuando hay cambios. Usa el botón de actualizar. En una sesión de [otra máquina](machines.md), esa máquina necesita beta.51 o una versión más reciente para mostrar archivos, y beta.53 o una más reciente para editarlos.

### Editar un archivo de texto

Abre el archivo y elige **Editar**. **Guardar** escribe tus cambios en el disco. La edición está activada de forma predeterminada. Para desactivarla en una máquina, abre sus ajustes y desactiva **Permitir la edición en Archivos** en **Otras opciones de la máquina**.

- Puedes editar archivos de texto existentes de hasta 1 MiB dentro de la carpeta de la sesión. No se pueden editar los archivos que puedan contener secretos, los metadatos de Git ni los enlaces.
- Los borradores sin guardar se conservan en la misma pestaña del navegador aunque recargues la página. Los encontrarás en **Borradores sin guardar**, incluso si se ha eliminado un archivo. Puedes copiar tu texto si el archivo ya no se puede guardar aquí.
- Si alguien ha cambiado el archivo en el disco, pi-web conserva tu borrador. Elige **Ver versión del disco** para ver qué ha cambiado. **Sobrescribir versión del disco** sustituye esa versión por tu borrador.

## Tomar notas

El panel de la derecha también tiene dos pestañas para notas:

- **Bloc de notas** es una página de notas para todo el proyecto. `Escape` muestra la vista previa, e `i` en la vista previa vuelve al texto.
- **Anotaciones** son comentarios sobre un fragmento de texto. Selecciona texto en un mensaje o en un archivo y elige **Anotar**. Puedes enviar todas tus notas a pi a la vez. Si una nota no se puede guardar, se queda en la lista con un botón **Reintentar** hasta que cierres la pestaña.

## Enterarte cuando termine

**Ajustes → Notificaciones** activa un sonido y una notificación para cuando haya una respuesta lista. Si estás mirando la sesión que ha terminado, oyes el sonido y no recibes ninguna notificación. [Notificaciones en el móvil](phone.md#get-a-message-when-pi-is-done)
