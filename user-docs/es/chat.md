# Chatea con pi en el navegador

Abre una sesión, escribe en el cuadro de abajo y pulsa `Enter`. En un teléfono, toca la flecha. La respuesta aparece mientras pi la escribe. Cada sesión tiene su propio proceso de pi, así que varias sesiones pueden trabajar al mismo tiempo.

`Shift+Enter` inicia una nueva línea. En un ordenador, `Shift+I` coloca el cursor en el cuadro desde cualquier lugar de la página.

## Cambia de rumbo mientras pi trabaja

No tienes que esperar a que pi termine:

- **Pon en cola** un mensaje con `Enter`. Se envía cuando termina la ejecución actual.
- **Redirige** con `Ctrl+Enter`, o `⌘Enter` en Mac. pi recibe el mensaje durante la ejecución actual y lo tiene en cuenta.
- **Detén** la ejecución con el botón de detener. Aparece mientras el cuadro de mensajes está vacío.

![Dos mensajes esperan en la cola encima del cuadro de mensajes, con botones para enviar o eliminar cada uno](../assets/media/queue-dark.webp)

Los mensajes en cola se guardan en tu ordenador, no en el navegador. Se envían aunque cierres la página. **Pausar** los retiene hasta que los reanudes.

Con el cuadro de mensajes vacío, las teclas de flecha se mueven por la cola: `E` edita un mensaje, `Backspace` lo elimina y `Enter` lo envía ahora.

## Añade archivos e imágenes

Escribe `@` y parte de un nombre para indicar a pi un archivo o una carpeta del proyecto:

![Al escribir @tra se muestran los archivos coincidentes en una lista encima del cuadro de mensajes](../assets/media/mentions-dark.webp)

Pega una imagen en el cuadro o elige una con el icono del clip. Una imagen puede pesar hasta 10 MB, y un mensaje hasta 32 MB.

## Usa comandos y habilidades

Escribe `/` al principio de un mensaje para ver tus plantillas de prompts y habilidades:

![Al escribir una barra se listan /compact, /reload, las plantillas de prompts y las habilidades con sus descripciones](../assets/media/commands-dark.webp)

`/reload` vuelve a iniciar pi para esta sesión, de modo que utilice los nuevos servidores MCP, extensiones y habilidades.

Los comandos de las extensiones de pi no aparecen en esta lista. Se crearon para la terminal y muchos necesitan su pantalla.

## Responde preguntas

Cuando pi necesita una decisión, puede preguntar con una lista de respuestas. Haz clic en una o escribe tu propia respuesta en el cuadro de mensajes.

![Una pregunta de pi con dos respuestas para hacer clic](../assets/media/question-dark.webp)

## Cambia el modelo o el nivel de razonamiento

Haz clic en el nombre del modelo debajo del cuadro de mensajes, o pulsa `Ctrl+I` en el cuadro, y escribe para buscar. El cambio se aplica a esta sesión a partir del siguiente mensaje.

![La lista de modelos, agrupados por proveedor, con un campo de búsqueda](../assets/media/models-dark.webp)

Haz clic en el nivel de razonamiento que está al lado, o pulsa `Shift+Tab` en el cuadro, para usar más o menos razonamiento. Para elegir con qué empiezan las nuevas sesiones, consulta [Modelos y servidores MCP](models-and-mcp.md).

## Libera el contexto

El anillo junto al botón de enviar muestra cuánto espacio de la ventana de contexto del modelo está en uso. Haz clic en él para ver las cifras.

![La ventana de contexto: 44.5k de 1.0M tokens usados, y un botón para compactar](../assets/media/context-dark.webp)

**Compactar contexto** reemplaza los mensajes antiguos por un resumen para volver a tener espacio. pi también lo hace por su cuenta cuando el contexto está casi lleno.

Puedes indicar qué debe conservar el resumen:

```text
/compact keep the decisions about the database
```

Toda la conversación se conserva en el archivo de la sesión. Solo se acorta lo que ve el modelo.

## Pregunta algo aparte

**btw**, en la esquina inferior derecha, abre una pequeña ventana de chat para una pregunta rápida. Es una sesión separada, así que tu conversación principal y su contexto se mantienen tal como están.
