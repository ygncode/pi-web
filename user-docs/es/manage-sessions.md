# Deja que una sesión gestione las demás

Una sesión de pi puede iniciar otras sesiones, darles trabajo, leer lo que han hecho y enviarles mensajes. Así puedes hablar con una sola sesión y ella se ocupa del resto.

[![Una sesión inicia otras dos, cada una en su propia carpeta. Las dos le informan y la primera sesión revisa su trabajo](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Cada sesión que inicia es una sesión normal. Puedes abrirla en la barra lateral, seguir el trabajo y escribirle tú.

**A partir de beta.64, estas sesiones van juntas.** En la pestaña **Proyectos**, las sesiones que ha iniciado una sesión aparecen debajo de ella. Las que no tienen nada que hacer quedan recogidas en una sola línea, como **3 idle**. pi-web llama enjambre a un grupo así, y sesión principal a la que está arriba.

## Pídelo

Di qué quieres que se haga y qué quieres recibir:

> Dos tareas para la próxima versión: arregla los mosaicos grises del mapa y escribe una página de ayuda sobre los mapas sin conexión. Inicia una sesión para cada una, en su propio git worktree. Revisa su trabajo e infórmame. No hagas merge de nada.

Más ejemplos:

- "Inicia una sesión en ~/code/recipe-box que actualice los paquetes. Avísame cuando pasen sus pruebas."
- "¿Qué se está ejecutando ahora mismo? ¿Hay algo atascado?"
- "Pregúntale a la sesión de los mosaicos del mapa por qué cambió la caché."
- "Haz que otra sesión revise este cambio. No debe editar nada."
- "Archiva las sesiones cuyos cambios ya estén fusionados. Enséñame primero la lista."

Esto funciona en cualquier sesión, mediante la skill que viene con el [paquete de pi](install.md). Si a pi no se le ocurre usarla, empieza tu mensaje con `/skill:pi-web`.

## Da buenos encargos

Una sesión nueva no sabe nada de tu conversación. Un buen encargo contiene:

- **La tarea** y por qué importa
- **El lugar:** la carpeta, la rama y los archivos que cuentan
- **Los límites:** qué no debe tocar y qué necesita tu aprobación
- **El final:** qué pruebas tienen que pasar
- **El informe:** qué tiene que decir en su última respuesta. A partir de beta.64, pi-web envía esa respuesta por sí solo a la sesión coordinadora, así que no pidas además un mensaje

No hace falta que lo escribas tú. Pide a la sesión coordinadora que lo incluya.

## Responde a sus preguntas

Cuando una de estas sesiones te pregunta algo, la pregunta aparece como una tarjeta encima del cuadro de mensaje de la sesión que la inició y del de la sesión principal. Elige una respuesta o escribe la tuya. No tienes que abrir la otra sesión. **pi recomienda** marca la opción que elegiría pi.

## Cómo vuelven los informes

- **Solos, a partir de beta.64.** Cuando una sesión termina su ejecución, su última respuesta llega a la sesión que la inició, también si la ejecución ha fallado. Mientras tanto, la sesión coordinadora puede terminar su turno; el informe inicia uno nuevo.
- **La sesión coordinadora espera.** Envía un mensaje y sigue ocupada hasta que llega la respuesta. Va bien para una pregunta corta.
- **La sesión envía un mensaje.** Es la forma de hacerlo con un pi-web más antiguo, con una sesión que se ejecuta en un terminal y entre sesiones que no se han iniciado la una a la otra. Necesita el ID de la otra sesión.

De algunas ejecuciones no se informa: una que termina con una pregunta, porque en ese caso se te pregunta a ti; una que has iniciado tú en esa sesión; y una cuya respuesta ha esperado la sesión coordinadora.

Cada informe provoca una ejecución de la sesión coordinadora, y eso cuesta tokens. Para desactivar los informes de un enjambre, abre el menú que está junto a su sesión principal en la barra lateral y elige **Informes a la sesión principal…**.

**Después de 30 ejecuciones iniciadas por informes, los siguientes te esperan.** El chat de la sesión principal te lo indica. Pulsa **Continuar** o escribe un mensaje en cualquier sesión del enjambre.

**Los mensajes que una sesión envía por su cuenta** llegan a una sesión ocupada de una de dos formas. Los informes automáticos siempre esperan a que termine su ejecución.

| Enviado | Qué hace con él una sesión ocupada |
|---|---|
| De forma normal | Lo recibe durante la ejecución actual, después de los comandos que está ejecutando en ese momento. Puede cambiar lo que la sesión haga a continuación |
| Con `--queue` | Lo recibe cuando ha terminado la ejecución actual |

Un informe enviado de esta forma debería usar `--queue`, para no interrumpir. Si la sesión ocupada se ejecuta en un terminal o está compactando su contexto, los dos tipos esperan. Una sesión inactiva se pone a trabajar enseguida con cualquiera de los dos que le llegue.

## De qué se te avisa

Las sesiones de un enjambre son silenciosas: no hay sonido ni notificación cada vez que una termina. pi-web te avisa cuando

- una de ellas te pregunta algo
- hay informes esperándote, después de 30 ejecuciones
- todo el enjambre ha terminado
- se ha detenido por un error

Una sesión en la que has escrito tú te avisa como siempre. En el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), de momento todas estas notificaciones dicen **Respuesta lista**.

## En tus otras máquinas

Con [varias máquinas](machines.md), una sesión puede iniciar y gestionar sesiones en todas ellas:

> Inicia una sesión en homelab que averigüe por qué la copia de seguridad fue lenta.

El acceso va en un solo sentido: una sesión en la otra máquina no puede devolver su informe y no forma parte del enjambre. La sesión coordinadora tiene que ir a mirar allí o esperar la respuesta.

## Antes de iniciar diez

- **Coste:** cada sesión usa tu modelo y consume sus límites, y cada informe inicia otro turno en la sesión coordinadora. Úsalo para tareas que lo merezcan.
- **Carga:** cada sesión que está trabajando es un proceso aparte, con sus propias pruebas y compilaciones. Para la mayoría de los portátiles, dos o tres a la vez son más que suficientes.
- **Límites:** a partir de beta.64, un enjambre tiene como máximo 20 sesiones, incluida la principal, y dos niveles por debajo de la principal. Las sesiones archivadas no cuentan. Esto evita que una sesión inicie demasiadas por error. No es un candado.
- **Archivos:** dos sesiones que cambian código en la misma carpeta sobrescriben el trabajo de la otra. Pide un git worktree y una rama para cada una. Las sesiones que solo leen pueden compartir carpeta.
- **Conversaciones sin fin:** dos sesiones que se envían mensajes pueden seguir así mucho tiempo. El límite de 30 ejecuciones solo vale para los informes que llegan solos.

## Un informe no es tu aprobación

Un mensaje que una sesión envía a otra empieza con una línea que nombra al remitente, y el chat muestra **Enviado por la sesión** con su nombre. Que un mensaje no la tenga no demuestra que lo hayas escrito tú: un programa puede omitir esa línea. Por eso:

- Di en tu encargo qué necesita un sí tuyo: hacer merge, publicar, borrar, gastar dinero.
- Haz que la sesión coordinadora compruebe el resultado. "Todas las pruebas pasan" en un informe es solo una afirmación.

Esto es un acuerdo, no un candado. Cada sesión tiene en tu ordenador los mismos permisos que tú. [Seguridad](security.md)

## Los comandos que hay detrás

pi usa [`pi-web-ctl`](pi-web-ctl.md) para todo esto. Puedes ejecutar los mismos comandos en un terminal o en un script.

Inicia una sesión. El comando responde con el ID de la nueva:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` y `--thinking` eligen el modelo. `--like current` usa los de la sesión que ejecuta el comando.

Envía un mensaje o espera una respuesta. El último comando deja un mensaje para cuando haya terminado la ejecución:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Sin `--wait`, el comando termina en cuanto pi-web tiene el mensaje. Eso no significa que el trabajo haya terminado.
- `--wait` deja de esperar a los 10 minutos. La sesión sigue trabajando. `--timeout` fija otro número de segundos.

Mira qué hacen las demás y haz limpieza:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` muestra las sesiones de un enjambre y cuántas puede tener. `pi-web-ctl swarm reports off` desactiva sus informes.

`project list` indica en `runningSessionIds` las sesiones en ejecución de cada proyecto. Una sesión en ejecución no se puede archivar. Para borrar hace falta `--yes`, y pi te pregunta antes.

### Nombres e ID

- `current` es la sesión que ejecuta el comando. pi indica a sus comandos cuál es en la variable `PI_SESSION_FILE`. En un terminal normal no hay sesión actual.
- Para otra sesión, `current` significaría esa otra. Si una sesión tiene que enviar ella misma su informe, como con un pi-web más antiguo, su encargo necesita el ID de la sesión coordinadora: `basename "$PI_SESSION_FILE"` lo muestra.
- También sirve un nombre o una parte de él, siempre que solo coincida una sesión. El ID completo, que termina en `.jsonl`, funciona siempre. Para una sesión de un proyecto que has ocultado de la barra lateral, es la única forma.

### En otra máquina

Añade `--machine` e indica la ruta completa de la carpeta en esa máquina:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
