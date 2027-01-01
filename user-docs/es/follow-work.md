# Ver qué hizo el agente

pi lee archivos, ejecuta comandos y edita código antes de responder. pi-web muestra cada ejecución de ese trabajo como una sola línea en el chat, así que la conversación sigue siendo fácil de leer. Haz clic en la línea para ver todos los pasos.

![Una sesión en pi-web: el chat en el centro, con una línea para el trabajo del agente, y sus 13 pasos en un panel a la derecha](../assets/media/session-dark.webp)

Esta es la **vista de actividad**. Está activada de forma predeterminada.

## Leer la línea

Una línea como *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* te dice qué pasó y cuánto tardó. Mientras pi trabaja, muestra el paso actual, un cronómetro y el razonamiento más reciente. Un pequeño icono de imagen significa que al menos un paso tiene una imagen, por ejemplo una captura de pantalla que pi miró.

*1 failed* significa que un paso devolvió un error, por ejemplo al ejecutar pruebas. Los agentes suelen corregir la causa en los pasos siguientes, así que lee la respuesta que aparece debajo antes de preocuparte.

## Abrir los pasos

En un ordenador, los pasos se abren en un panel a la derecha. En un móvil, se abren en un panel deslizante. Haz clic en un paso para ver sus detalles:

- **Comandos**, con su salida y su código de salida
- **Ediciones**, en forma de diff
- **Archivos** que pi leyó o escribió, incluidas las imágenes. En una sesión larga, cada imagen se carga cuando abres su paso
- **Razonamientos**, si el modelo los comparte

![El paso abierto muestra el comando, su salida y el código de salida](../assets/media/steps-dark.webp)

Cada paso tiene botones para copiar un enlace a él, ponerle una etiqueta y bifurcar la sesión desde ahí.

## Ver todo en el chat

Pulsa `A`, o haz clic en **Actividad** en la parte superior de la sesión, para desactivar la vista de actividad en esta sesión. Los razonamientos, las llamadas a herramientas y su salida aparecen entonces en el propio chat. Estas teclas los muestran y ocultan:

| Tecla | Muestra u oculta |
|---|---|
| `T` | Razonamientos |
| `O` | Llamadas a herramientas |
| `P` | Salida de las herramientas |

Para cambiar cómo empieza cada sesión, abre **Ajustes → Vista de sesión**.

## Abrir los archivos que creó pi

Las imágenes, los vídeos y los sonidos que pi crea o menciona se muestran en el chat, estén donde estén en el ordenador. Pulsa una imagen para ampliarla y pasa a la siguiente con los botones, las teclas de flecha o deslizando el dedo. Una página web o un documento Markdown aparece como una tarjeta que abre su vista previa.

Las imágenes de la web no se cargan solas, porque su servidor vería que has leído el mensaje. Se muestran como enlaces.

La pestaña **Artefactos**, a la derecha, reúne los archivos que escribió pi y los fragmentos de código más largos del chat. Los archivos Markdown, HTML y SVG tienen vista previa, y puedes cambiar al código fuente. Una página HTML se ejecuta con los archivos que tiene al lado, como sus imágenes, estilos y scripts. No puede acceder a pi-web.

![La pestaña Artefactos muestra la vista previa de una página HTML que creó pi](../assets/media/artifacts-dark.webp)

- De forma predeterminada, la lista solo muestra archivos Markdown y HTML. Cambia **Ajustes → Artefactos → Filtro de inclusión** para ver otros.
- Las vistas previas de HTML y SVG se ejecutan en un entorno aislado y no pueden cargar nada de internet, así que una página que lo necesite se ve incompleta ahí.
- pi-web solo conoce los cambios que vio en la conversación. Si un comando modificó un archivo después, el archivo del disco es más reciente.

## Explorar los archivos de un proyecto

La pestaña **Archivos**, a la derecha, muestra los archivos de la carpeta de la sesión, en la máquina de la sesión. Ahí puedes leer archivos y editar archivos de texto existentes.

- **Todos los archivos** se abre carpeta por carpeta. La búsqueda mira los nombres y las rutas, no el contenido de los archivos.
- Los archivos que Git ignora están ocultos. Activa **Mostrar archivos ignorados** para verlos.
- **Cambios** muestra lo que aún no tiene commit en esta carpeta. **Revisar diff** abre el [diff](review-changes.md), que abarca todo el repositorio.
- Solo se muestra texto de hasta 1 MB. Los enlaces a otros archivos o carpetas no se pueden abrir.
- Los archivos que suelen contener secretos, como `.env` o `id_rsa`, aparecen en la lista, pero no se muestra su contenido. Esto depende del nombre: una contraseña en un archivo corriente sí se muestra. El [diff](review-changes.md) no oculta esos archivos: muestra un `.env` nuevo que Git no ignore.
- Los archivos en los que pi y pi-web guardan sus propios datos de inicio de sesión no se muestran ni aquí ni en el diff. [Qué significa esto](security.md#what-pi-web-does-to-protect-you)

La lista no se actualiza sola cuando hay cambios. Usa el botón de actualizar. Para una sesión en [otra máquina](machines.md), esa máquina necesita la beta.51 o posterior para mostrar archivos, y la beta.53 o posterior para editarlos.

### Editar un archivo de texto

Abre el archivo y elige **Editar**. **Guardar** escribe tus cambios en el disco. La edición está activada de forma predeterminada. Para desactivarla en una máquina, abre sus ajustes y desactiva **Permitir la edición en Archivos** en **Otras opciones de la máquina**.

- Puedes editar archivos de texto existentes de hasta 1 MiB dentro de la carpeta de la sesión. Los archivos que puedan contener secretos, los metadatos de Git y los enlaces no se pueden editar.
- Los borradores sin guardar se conservan en la misma pestaña del navegador aunque recargues la página. Los encuentras en **Borradores sin guardar**, incluso si se eliminó el archivo. Puedes copiar tu texto si el archivo ya no se puede guardar aquí.
- Si alguien cambió el archivo en el disco, pi-web conserva tu borrador. Elige **Ver versión del disco** para ver qué cambió. **Sobrescribir versión del disco** reemplaza esa versión por tu borrador.

## Tomar notas

El panel de la derecha también tiene dos pestañas para notas:

- **Bloc de notas** es una página de notas para todo el proyecto.
- **Anotaciones** son comentarios sobre un fragmento de texto. Selecciona texto en un mensaje o archivo y elige **Anotar**. Puedes enviar todas tus notas a pi a la vez. Si una nota no se puede guardar, se queda en la lista con un botón **Reintentar** hasta que cierres la pestaña.

## Oír cuándo ha terminado

**Ajustes → Notificaciones** activa un sonido y una notificación para cuando una respuesta está lista. Si estás mirando la sesión que terminó, oyes el sonido y no recibes ninguna notificación. [Notificaciones en el móvil](phone.md#get-a-message-when-pi-is-done)
