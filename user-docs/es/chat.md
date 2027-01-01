# Chatear con pi en el navegador

Abre una sesión, escribe en el cuadro de abajo y pulsa `Enter`. En un teléfono, toca la flecha. La respuesta aparece a medida que pi la escribe. Cada sesión tiene su propio proceso de pi, así que varias sesiones pueden trabajar al mismo tiempo.

`Shift+Enter` empieza una línea nueva. En un ordenador, `Shift+I` lleva el cursor al cuadro desde cualquier punto de la página.

El texto y las imágenes que no has enviado se quedan en el cuadro, también cuando recargas la página o se cierra la aplicación. Se guardan solo en este navegador, durante un máximo de 30 días.

Si la aplicación se cierra o la conexión se corta mientras se envía un mensaje, pi-web comprueba si llegó. Si encuentra el mensaje, el cuadro queda vacío. Si no lo encuentra, o si no puede saberlo, el texto vuelve con un aviso. En ese caso, mira en el chat antes de enviarlo de nuevo: un mensaje que inicia una skill, por ejemplo, puede volver aunque haya llegado.

## Cambiar el rumbo mientras pi trabaja

No tienes que esperar a que pi termine:

- **Pon en cola** un mensaje con `Enter`. Se envía cuando termina la ejecución actual.
- **Reorienta** a pi con `Ctrl+Enter`, o `⌘Enter` en un Mac. pi recibe el mensaje durante la ejecución actual y lo tiene en cuenta.
- **Detén** la ejecución con el botón de detener. Está visible mientras el cuadro de mensaje está vacío.

![Dos mensajes esperan en la cola encima del cuadro de mensaje, con botones para enviar o quitar cada uno](../assets/media/queue-dark.webp)

Los mensajes en cola se guardan en tu ordenador, no en el navegador. Se envían aunque cierres la página. **Pausar** los retiene hasta que reanudes la cola.

Con el cuadro de mensaje vacío, las teclas de flecha recorren la cola: `E` edita un mensaje, `Backspace` lo quita y `Enter` lo envía ya.

## Añadir archivos e imágenes

Escribe `@` y parte de un nombre para indicarle a pi un archivo o una carpeta del proyecto:

![Al escribir @tra aparecen los archivos que coinciden en una lista encima del cuadro de mensaje](../assets/media/mentions-dark.webp)

Pega una imagen en el cuadro o elige una con el clip. Una imagen puede ocupar hasta 10 MB, y un mensaje, hasta 32 MB.

## Usar comandos y skills

Escribe `/` al principio de un mensaje para ver tus plantillas de prompts y tus skills:

![Al escribir una barra aparecen /compact, /reload, las plantillas de prompts y las skills con sus descripciones](../assets/media/commands-dark.webp)

`/reload` vuelve a iniciar pi para esta sesión, de modo que use los nuevos servidores MCP, extensiones y skills.

Los comandos de las extensiones de pi no están en esta lista. Se crearon para el terminal, y muchos necesitan su pantalla.

## Ejecutar un comando tú mismo

Empieza un mensaje con `!` para ejecutar un comando en la carpeta de la sesión, en la máquina de la sesión:

```text
!git status
```

La salida aparece en el chat. pi la ve con tu siguiente mensaje, igual que en el terminal propio de pi. Con `!!` en lugar de `!`, pi no la ve.

- Una línea encima del texto indica que se ejecuta como comando. Si querías enviar un mensaje, elige ahí **Enviar como mensaje**.
- Se ejecuta de inmediato, también mientras pi trabaja. En cada sesión solo se puede ejecutar un comando a la vez.
- Un comando no puede preguntarte nada y no tiene límite de tiempo. Termínalo con **Detener**. Para cualquier cosa más larga, usa el [terminal](browser-terminal.md).
- **La salida de `!!` también se guarda en el archivo de la sesión.** Solo queda fuera de lo que recibe el modelo. No lo uses para mostrar una contraseña.

## Responder preguntas

Cuando pi necesita una decisión, puede preguntarte con una lista de respuestas. Haz clic en una o escribe tu propia respuesta en el cuadro de mensaje.

![Una pregunta de pi con dos respuestas en las que hacer clic](../assets/media/question-dark.webp)

## Cambiar el modelo o el nivel de razonamiento

Haz clic en el nombre del modelo debajo del cuadro de mensaje, o pulsa `Ctrl+I` en el cuadro, y escribe para buscar. El cambio se aplica a esta sesión, a partir del siguiente mensaje.

![La lista de modelos, agrupada por proveedor, con un campo de búsqueda](../assets/media/models-dark.webp)

Haz clic en el nivel de razonamiento que está al lado, o pulsa `Shift+Tab` en el cuadro, para que pi razone más o menos. Para elegir con qué empiezan las sesiones nuevas, consulta [Modelos y servidores MCP](models-and-mcp.md).

## Liberar espacio en el contexto

El anillo junto al botón de enviar muestra cuánto de la ventana de contexto del modelo está en uso. Haz clic en él para ver las cifras.

![La ventana de contexto: 44.5k de 1.0M tokens usados y un botón para compactar](../assets/media/context-dark.webp)

**Compactar contexto** sustituye los mensajes más antiguos por un resumen, para que vuelva a haber espacio. pi también lo hace por sí solo cuando el contexto está casi lleno.

Puedes indicar qué debe conservar el resumen:

```text
/compact keep the decisions about the database
```

La conversación completa permanece en el archivo de la sesión. Solo se acorta lo que ve el modelo.

## Preguntar algo aparte

**btw**, abajo a la derecha, abre una pequeña ventana de chat para una pregunta rápida. Es una sesión independiente, así que tu conversación principal y su contexto se quedan como están.
