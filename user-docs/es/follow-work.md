# Ver lo que ha hecho el agente

pi lee archivos, ejecuta comandos y edita código antes de responder. pi-web muestra cada ejecución de ese trabajo como una sola línea en el chat, para que la conversación sea fácil de leer. Haz clic en la línea para ver todos los pasos.

![Una sesión en pi-web: el chat en el centro con una línea para el trabajo del agente, y sus 13 pasos en un panel a la derecha](../assets/media/session-dark.webp)

Esta es la **Vista de actividad**. Está activada por defecto.

## Leer la línea

Una línea como *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* te dice qué ha pasado y cuánto ha tardado. Mientras pi trabaja, muestra el paso actual, un cronómetro y el último pensamiento.

*1 failed* significa que un paso ha devuelto un error, por ejemplo al ejecutar las pruebas. Los agentes suelen corregir la causa en los pasos siguientes, así que lee la respuesta de abajo antes de preocuparte.

## Abrir los pasos

En un ordenador, los pasos se abren en un panel a la derecha. En un móvil, se abren en una hoja. Haz clic en un paso para ver sus detalles:

- **Comandos**, con su salida y código de salida
- **Ediciones**, en forma de diff
- **Archivos** que pi ha leído o escrito
- **Pensamientos**, si el modelo los comparte

![El paso abierto muestra el comando, su salida y el código de salida](../assets/media/steps-dark.webp)

Cada paso tiene botones para copiar un enlace a él, ponerle una etiqueta y bifurcar la sesión desde ahí.

## Ver todo en el chat

Pulsa `A`, o haz clic en **Actividad** en la parte superior de la sesión, para desactivar la Vista de actividad en esta sesión. Los pensamientos, las llamadas a herramientas y su salida aparecen entonces en el propio chat. Estas teclas los muestran y ocultan:

| Tecla | Muestra u oculta |
|---|---|
| `T` | Pensamientos |
| `O` | Llamadas a herramientas |
| `P` | Salida de las herramientas |

Para cambiar con qué empieza cada sesión, abre **Ajustes → Vista de sesión**.

## Abrir los archivos que ha creado pi

La pestaña **Artefactos** de la derecha reúne los archivos que pi ha escrito y los fragmentos de código más largos del chat. Los archivos Markdown, HTML y SVG tienen vista previa.

![La pestaña Artefactos muestra la vista previa de una página HTML que ha creado pi](../assets/media/artifacts-dark.webp)

- Por defecto, la lista solo muestra archivos Markdown y HTML. Cambia **Ajustes → Artefactos → Filtro de inclusión** para ver otros.
- Las vistas previas de HTML y SVG se ejecutan en un entorno aislado y no pueden cargar nada de internet, así que una página de ese tipo se ve incompleta ahí.
- pi-web solo conoce los cambios que ha visto en la conversación. Si un comando ha modificado un archivo después, el archivo en disco es más reciente.

## Tomar notas

El panel de la derecha tiene otras dos pestañas:

- **Bloc de notas** es una página de notas para todo el proyecto.
- **Anotaciones** son comentarios sobre un fragmento de texto. Selecciona texto en un mensaje o archivo y elige **Anotar**. Puedes enviar todas tus notas a pi a la vez.

## Enterarte cuando termine

**Ajustes → Notificaciones** activa un sonido y una notificación cuando hay una respuesta lista. [Notificaciones en el móvil](phone.md#get-a-message-when-pi-is-done)
