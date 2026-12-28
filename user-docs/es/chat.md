# Chatea con pi en el navegador

Abre una sesión, escribe en el cuadro de abajo y pulsa `Enter`. En el teléfono, toca la flecha. La respuesta va apareciendo mientras pi la escribe. Cada sesión tiene su propio proceso de pi, así que varias sesiones pueden trabajar a la vez.

`Shift+Enter` empieza una línea nueva. En un ordenador, `Shift+I` pone el cursor en el cuadro desde cualquier parte de la página.

## Cambia el rumbo mientras pi trabaja

No tienes que esperar a que pi termine:

- **Pon en cola** un mensaje con `Enter`. Se envía cuando termina la ejecución actual.
- **Redirige** a pi con `Ctrl+Enter`, o `⌘Enter` en un Mac. pi recibe el mensaje durante la ejecución actual y lo tiene en cuenta.
- **Detén** la ejecución con el botón de detener. Aparece cuando el cuadro de mensaje está vacío.

![Dos mensajes esperan en la cola encima del cuadro de mensaje, con botones para enviar o quitar cada uno](../assets/media/queue-dark.webp)

Los mensajes en cola se guardan en tu ordenador, no en el navegador. Se envían aunque cierres la página. **Pausar** los retiene hasta que reanudes.

Con el cuadro de mensaje vacío, las flechas recorren la cola: `E` edita un mensaje, `Backspace` lo quita y `Enter` lo envía ahora.

## Añade archivos e imágenes

Escribe `@` y parte de un nombre para señalarle a pi un archivo o una carpeta del proyecto:

![Al escribir @tra, se muestran los archivos que coinciden en una lista encima del cuadro de mensaje](../assets/media/mentions-dark.webp)

Pega una imagen en el cuadro, o elige una con el clip. Una imagen puede ocupar hasta 10 MB, y un mensaje hasta 32 MB.

## Usa comandos y skills

Escribe `/` al principio de un mensaje para ver tus plantillas de prompts y tus skills:

![Al escribir una barra, se muestran /compact, las plantillas de prompts y las skills con sus descripciones](../assets/media/commands-dark.webp)

Los comandos de las extensiones de pi no están en esta lista. Se hicieron para la terminal, y muchos necesitan su pantalla.

## Responde preguntas

Cuando pi necesita que decidas algo, puede preguntarte con una lista de respuestas. Haz clic en una, o escribe tu propia respuesta en el cuadro de mensaje.

![Una pregunta de pi con dos respuestas en las que hacer clic](../assets/media/question-dark.webp)

## Cambia el modelo o el nivel de razonamiento

Haz clic en el nombre del modelo debajo del cuadro de mensaje, o pulsa `Ctrl+I` en el cuadro, y escribe para buscar. El cambio se aplica a esta sesión, a partir del siguiente mensaje.

![La lista de modelos, agrupados por proveedor, con un campo de búsqueda](../assets/media/models-dark.webp)

Haz clic en el nivel de razonamiento que está al lado, o pulsa `Shift+Tab` en el cuadro, para que razone más o menos. Para elegir con qué empiezan las sesiones nuevas, consulta [Modelos y servidores MCP](models-and-mcp.md).

## Libera contexto

El anillo junto al botón de enviar muestra cuánto está ocupado de la ventana de contexto del modelo. Haz clic en él para ver las cifras.

![La ventana de contexto: 44.5k de 1.0M tokens usados, y un botón para compactar](../assets/media/context-dark.webp)

**Compactar contexto** sustituye los mensajes antiguos por un resumen, para que vuelva a haber espacio. pi también lo hace por sí solo cuando el contexto está casi lleno.

Puedes indicar qué debe conservar el resumen:

```text
/compact keep the decisions about the database
```

Toda la conversación se conserva en el archivo de la sesión. Solo se acorta lo que ve el modelo.

## Pregunta algo aparte

**btw**, abajo a la derecha, abre una pequeña ventana de chat para una pregunta rápida. Es una sesión aparte, así que tu conversación principal y su contexto se quedan como están.
