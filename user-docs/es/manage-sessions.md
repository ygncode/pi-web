# Deja que una sesión gestione las demás

Una sesión de pi puede iniciar otras sesiones, darles trabajo, leer lo que han hecho y enviarles mensajes. Así puedes hablar con una sola sesión y ella se ocupa del resto.

[![Una sesión inicia otras dos, cada una en su propia carpeta. Ambas informan y la primera sesión revisa su trabajo](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Cada sesión que inicia es una sesión normal. Puedes abrirla en la barra lateral, seguir el trabajo y escribirle tú.

**A partir de beta.64, estas sesiones van juntas.** En la pestaña **Proyectos**, las sesiones que otra ha iniciado aparecen debajo de ella. Las que no tienen nada que hacer quedan tras una sola línea, como **3 inactivas**. pi-web llama enjambre a un grupo así, y sesión principal a la que está arriba. Lo que necesita una versión más nueva se indica más abajo.

## Pídelo

Di qué quieres que se haga y qué quieres recibir de vuelta:

> Dos tareas para la próxima versión: arregla las teselas grises del mapa y escribe una página de ayuda sobre los mapas sin conexión. Inicia una sesión para cada una, en su propio git worktree. Revisa su trabajo e infórmame. No fusiones nada.

Más ejemplos:

- "Inicia una sesión en ~/code/recipe-box que actualice los paquetes. Avísame cuando pasen sus pruebas."
- "¿Qué se está ejecutando ahora mismo? ¿Hay algo atascado?"
- "Pregunta a la sesión de las teselas del mapa por qué cambió la caché."
- "Haz que otra sesión revise este cambio. No debe editar nada."
- "Archiva las sesiones cuyo trabajo ya está fusionado. Antes enséñame la lista."

Esto funciona en todas las sesiones, gracias a la skill que incluye el [paquete de pi](install.md). Si a pi no se le ocurre usarla, empieza tu mensaje con `/skill:pi-web`.

### Empieza con un enjambre

A partir de beta.65, también puedes elegir **Nuevo enjambre** en el menú que hay junto a un proyecto en la barra lateral. Esto abre una sesión que dirige un enjambre, todavía sin otras sesiones. Escribe qué quieres que se haga. pi decide cómo repartir el trabajo.

pi-web pone unas reglas antes de tu primer mensaje, por ejemplo, que solo reparta el trabajo cuando sirva de algo y que te pregunte antes de publicar o borrar cualquier cosa. El chat las muestra plegadas, como **Reglas del enjambre**. Las sesiones que inicia reciben sus propias reglas. Puedes cambiar ambos textos en **Ajustes → Enjambre**, en cada ordenador por separado. Un enjambre conserva las reglas con las que empezó. Son texto para el modelo, no un bloqueo.

## Da buenos encargos

Una sesión nueva no sabe nada de tu conversación. Un buen encargo contiene:

- **La tarea,** y por qué importa
- **El lugar:** la carpeta, la rama, los archivos que cuentan
- **Los límites:** qué no debe tocar y qué necesita tu aprobación
- **El final:** qué pruebas tienen que pasar
- **El informe:** qué tiene que decir su última respuesta. A partir de beta.64, pi-web envía esa respuesta por sí solo a la sesión que la gestiona, así que no pidas además un mensaje

No hace falta que lo escribas tú. Pide a la sesión que gestiona que lo incluya.

## Responde a sus preguntas

A partir de beta.64, cuando una de estas sesiones te pregunta algo, la pregunta aparece como una tarjeta encima del cuadro de mensaje de la sesión que la inició y del de la sesión principal. Elige una respuesta o escribe la tuya. No tienes que abrir la otra sesión. **pi recomienda** marca la opción que elegiría pi.

## Mira el enjambre como un dibujo

A partir de beta.65, un botón en la parte superior de la sesión principal muestra el enjambre en lugar del chat: las preguntas para ti, la sesión principal y cada sesión que ha iniciado, con su estado y lo que está haciendo. Haz clic en una sesión para abrirla. Desde ahí puedes responder preguntas, pausar y detener.

## Páusalas o detenlas todas

A partir de beta.65, el menú que hay junto a la sesión principal en la pestaña **Proyectos** de la barra lateral tiene:

| | Qué ocurre |
|---|---|
| **Pausar enjambre** | Cada sesión termina el paso en el que está, así que no se corta ningún comando. Espera a que aparezca **En pausa. Puedes irte sin problema.** |
| **Detener todas las sesiones…** | Todas se detienen a la vez, incluso en mitad de un comando. Antes pide confirmación |
| **Reanudar enjambre** | Siguen trabajando. Solo tú puedes hacerlo, pi no |

Mientras un enjambre está en pausa, no se inicia nada en él y los mensajes esperan, también los tuyos. No se borra nada. Los programas que una sesión haya dejado en segundo plano siguen en marcha; la página indica cuántos conoce pi-web.

## Cómo vuelven los informes

- **Por sí solos, a partir de beta.64.** Cuando una sesión termina su ejecución, su última respuesta se envía a la sesión que la inició, también si la ejecución ha fallado. Mientras tanto, la sesión que gestiona puede terminar su turno; el informe inicia uno nuevo.
- **La sesión que gestiona espera.** Envía un mensaje y sigue ocupada hasta que llega la respuesta. Va bien para una pregunta corta.
- **La sesión envía un mensaje.** Es la forma de hacerlo con un pi-web más antiguo, con una sesión que se ejecuta en un terminal y entre sesiones que no se han iniciado una a otra. Necesita el ID de la otra sesión.

De algunas ejecuciones no se envía informe: una que termina con una pregunta, porque se te pregunta a ti; una que tú hayas iniciado en esa sesión, y una cuya respuesta haya esperado la sesión que gestiona.

Cada informe hace que la sesión que gestiona se ejecute una vez, lo que cuesta tokens. Para desactivar los informes de un enjambre, abre el menú que hay junto a su sesión principal en la pestaña **Proyectos** y elige **Informes a la sesión principal…**.

**Después de 30 ejecuciones iniciadas por informes, estos te esperan.** El chat de la sesión principal lo indica. Pulsa **Continuar** o escribe un mensaje en cualquier sesión del enjambre.

**Los mensajes que una sesión envía por su cuenta** llegan a una sesión ocupada de una de estas dos formas. Los informes automáticos siempre esperan a que termine su ejecución.

| Enviado | Qué hace con él una sesión ocupada |
|---|---|
| Normalmente | Lo recibe durante la ejecución actual, después de los comandos que está ejecutando. Puede cambiar lo que la sesión hace a continuación |
| Con `--queue` | Lo recibe cuando la ejecución actual ha terminado |

Un informe enviado así debe usar `--queue`, para no interrumpir. Si la sesión ocupada se ejecuta en un terminal o está compactando su contexto, los dos tipos esperan. Una sesión inactiva empieza a trabajar enseguida con cualquiera de los dos.

## De qué se te avisa

Las sesiones de un enjambre son silenciosas: no hay sonido ni notificación cada vez que una termina. pi-web te avisa cuando

- una de ellas te pregunta algo
- hay informes esperándote, después de 30 ejecuciones
- todo el enjambre ha terminado
- se ha detenido por un error

Una sesión a la que tú has escrito te avisa como siempre. En el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website), de momento todas estas notificaciones dicen **Respuesta lista**.

## En tus otras máquinas

Con [varias máquinas](machines.md), una sesión puede iniciar y gestionar sesiones en todas ellas:

> Inicia una sesión en homelab que compruebe por qué la copia de seguridad ha ido lenta.

**A partir de beta.65, una sesión así pertenece al enjambre.** Cuenta para el límite de 20, su informe vuelve por sí solo y sus preguntas te llegan en el chat de la sesión principal. Si la máquina está apagada, el informe llega cuando vuelva a estar disponible. La sesión se ve en el [dibujo](#see-the-swarm-as-a-picture), no debajo de la sesión principal en la barra lateral.

- **Pausar y detener todas** también le afectan. Una máquina apagada recibe la orden cuando vuelve a estar disponible. Para pausar, esa máquina también necesita beta.65 o una versión más nueva; para detener, no.
- Esto vale para las máquinas que has [añadido a este pi-web](machines.md). Si abres este pi-web a través de otro o a través del sitio web, ahí no se muestra una pregunta de una tercera máquina.
- La otra máquina no comprueba si [tiene capacidad](#before-you-start-ten-of-them), y sus sesiones no reciben las reglas del enjambre. Lo que ellas mismas inicien no está en tu enjambre.
- Lo hemos probado con dos pi-web en un mismo ordenador, todavía no con dos ordenadores.

Con una versión más antigua, una sesión en otra máquina no puede enviar su informe de vuelta. La sesión que gestiona tiene que ir a mirarlo ella misma o esperar la respuesta.

## Antes de iniciar diez

- **Coste:** cada sesión usa tu modelo y sus límites, y cada informe inicia otro turno en la sesión que gestiona. Úsalo para tareas que lo merezcan.
- **Carga:** cada sesión que trabaja es un proceso propio, con sus propias pruebas y compilaciones. Dos o tres a la vez son más que suficientes para la mayoría de los portátiles.
- **Capacidad:** a partir de beta.65, una sesión que otra inicia espera mientras este ordenador está ocupado: cuando hay 4 sesiones de enjambres trabajando, cuando quedan libres menos de 2 GB de memoria o 5 GB de disco, o cuando el procesador está al máximo. Se inicia sola cuando hay capacidad. El chat de la sesión principal indica por qué espera, con **Iniciar de todos modos**. Cambia los números en **Ajustes → Enjambre**; 0 desactiva una comprobación.
- **Límites:** a partir de beta.64, un enjambre tiene como máximo 20 sesiones, incluida la principal, y dos niveles por debajo de la principal. Las sesiones archivadas no cuentan. Esto evita que una sesión inicie demasiadas por error. No es un bloqueo.
- **Archivos:** dos sesiones que cambian código en la misma carpeta sobrescriben el trabajo de la otra. Pide un git worktree y una rama para cada una. Las sesiones que solo leen pueden compartir carpeta.
- **Conversaciones sin fin:** dos sesiones que se envían mensajes entre sí pueden seguir así mucho tiempo. El límite de 30 ejecuciones es solo para los informes que llegan por sí solos.

## Un informe no es tu aprobación

Un mensaje que una sesión envía a otra empieza con una línea que nombra al remitente, y el chat muestra **Enviado por la sesión** con su nombre. Un mensaje sin ella no demuestra que lo hayas escrito tú: un programa puede omitir la línea. Por eso:

- Di en tu encargo qué necesita un sí por tu parte: fusionar, publicar, borrar, gastar dinero.
- Haz que la sesión que gestiona compruebe el resultado. «Todas las pruebas pasan» en un informe es solo una afirmación.

Esto es un acuerdo, no un bloqueo. Cada sesión tiene en tu ordenador los mismos permisos que tú. [Seguridad](security.md)

## Los comandos que hay detrás

pi usa [`pi-web-ctl`](pi-web-ctl.md) para todo esto. Puedes ejecutar los mismos comandos en un terminal o en un script.

Inicia una sesión. Responde con el ID de la nueva:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` y `--thinking` eligen el modelo. `--like current` toma los de la sesión que ejecuta el comando.

Envía un mensaje o espera una respuesta. El último comando deja un mensaje para cuando la ejecución haya terminado:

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

`pi-web-ctl swarm status` muestra las sesiones de un enjambre y cuántas puede tener. `pi-web-ctl swarm reports off` desactiva sus informes. A partir de beta.65, `pi-web-ctl swarm pause` y `pi-web-ctl swarm stop` hacen lo mismo que el menú. Solo la página puede reanudarlo.

`project list` indica las sesiones en ejecución de cada proyecto en `runningSessionIds`. Una sesión en ejecución no se puede archivar. Para borrar hace falta `--yes`, y pi te pregunta antes.

### Nombres e ID

- `current` es la sesión que ejecuta el comando. pi indica a sus comandos cuál es, en la variable `PI_SESSION_FILE`. En un terminal normal no hay sesión actual.
- Para otra sesión, `current` se referiría a esa otra. Si una sesión tiene que enviar su informe ella misma, como ocurre con un pi-web más antiguo, su encargo necesita el ID de la sesión que gestiona: `basename "$PI_SESSION_FILE"` lo muestra.
- También sirve un nombre o parte de él, siempre que solo coincida una sesión. El ID completo, que termina en `.jsonl`, sirve siempre. Para una sesión de un proyecto que has ocultado de la barra lateral, es la única forma.

### En otra máquina

Añade `--machine` e indica la ruta completa de la carpeta en esa máquina:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
