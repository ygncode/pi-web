# Deja que una sesión gestione las demás

Una sesión de pi puede iniciar otras sesiones, darles trabajo, leer lo que han hecho y enviarles mensajes. Así que puedes hablar con una sola sesión y ella se ocupa del resto.

[![Una sesión inicia otras dos, cada una en su propia carpeta. Ambas le informan y la primera sesión revisa su trabajo](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Cada sesión que inicia es una sesión normal. Puedes abrirla en la barra lateral, seguir el trabajo y escribirle tú.

## Pídeselo

Di qué quieres que se haga y qué quieres recibir a cambio:

> Dos tareas para la próxima versión: arregla las teselas grises del mapa y escribe una página de ayuda sobre los mapas sin conexión. Inicia una sesión para cada una, en su propio worktree de Git. Revisa su trabajo e infórmame. No hagas merge de nada.

Más ejemplos:

- «Inicia una sesión en ~/code/recipe-box que actualice los paquetes. Avísame cuando pasen sus tests».
- «¿Qué se está ejecutando ahora mismo? ¿Hay algo atascado?»
- «Pregúntale a la sesión de las teselas del mapa por qué cambió la caché».
- «Que otra sesión revise este cambio. No debe editar nada».
- «Archiva las sesiones cuyo trabajo ya esté en merge. Enséñame antes la lista».

Esto funciona en cualquier sesión, gracias a la skill que incluye el [paquete de pi](install.md). Si a pi no se le ocurre usarla, empieza tu mensaje con `/skill:pi-web`.

## Haz buenos encargos

Una sesión nueva no sabe nada de tu conversación. Un buen encargo incluye:

- **La tarea** y por qué importa
- **El lugar:** la carpeta, la rama y los archivos que cuentan
- **Los límites:** qué no debe tocar y qué necesita tu aprobación
- **El final:** qué tests tienen que pasar
- **El informe:** qué enviar y a qué sesión

No hace falta que lo escribas tú. Pide a la sesión coordinadora que lo incluya.

## Cómo llegan los informes

Hay dos formas:

- **La sesión informa por sí sola.** La sesión coordinadora le da su propio ID y la otra le envía un mensaje cuando termina. Mientras tanto, la coordinadora puede acabar su turno. El informe inicia uno nuevo. Es la mejor forma para trabajos largos.
- **La sesión coordinadora espera.** Envía un mensaje y sigue ocupada hasta que llega la respuesta. Va bien para una pregunta corta.

Un mensaje a una sesión que ya está trabajando llega de una de estas dos maneras:

| Envío | Qué hace con él una sesión ocupada |
|---|---|
| Normal | Lo recibe durante la ejecución actual, después de los comandos que está ejecutando. Puede cambiar lo que la sesión hace a continuación |
| Con `--queue` | Lo recibe cuando termina la ejecución actual |

Los informes deberían usar `--queue`, para no interrumpir. Si la sesión se ejecuta en una terminal o está compactando su contexto, los dos tipos de mensaje esperan. Una sesión inactiva empieza a trabajar con cualquiera de los dos al momento.

## En tus otras máquinas

Con [varias máquinas](machines.md), una sesión puede iniciar y gestionar sesiones en todas ellas:

> Inicia una sesión en homelab que compruebe por qué fue lenta la copia de seguridad.

El acceso va en un solo sentido: una sesión de la otra máquina no puede enviar su informe de vuelta. La sesión coordinadora tiene que ir a mirarlo ella o esperar la respuesta.

## Antes de iniciar diez

- **Coste:** cada sesión usa tu modelo y sus límites, y cada informe inicia otro turno en la sesión coordinadora. Úsalo para tareas que lo merezcan.
- **Carga:** cada sesión que trabaja es un proceso aparte, con sus propios tests y compilaciones. pi-web no pone ningún límite. Para la mayoría de los portátiles, dos o tres a la vez son más que suficientes.
- **Archivos:** dos sesiones que cambian código en la misma carpeta se sobrescriben el trabajo. Pide un worktree de Git y una rama para cada una. Las sesiones que solo leen pueden compartir carpeta.
- **Conversaciones sin fin:** dos sesiones que se responden entre sí pueden seguir así mucho tiempo. Pide un solo informe al final, no una conversación.

## Un informe no es tu aprobación

Un mensaje de otra sesión se ve exactamente igual que uno que hayas escrito tú. pi-web no indica quién lo envió. Así que:

- Di en tu encargo qué necesita un sí tuyo: hacer merge, publicar, borrar, gastar dinero.
- Pide a las sesiones que empiecen cada informe con su nombre, como en *Informe de Map tiles*.
- Deja que la sesión coordinadora compruebe el resultado. Un «todos los tests pasan» en un informe es solo una afirmación.

Esto es un acuerdo, no un bloqueo. Cada sesión tiene en tu ordenador los mismos permisos que tú. [Seguridad](security.md)

## Los comandos que hay detrás

pi usa [`pi-web-ctl`](pi-web-ctl.md) para todo esto. Puedes ejecutar los mismos comandos en una terminal o en un script.

Inicia una sesión. Responde con el ID de la nueva:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` y `--thinking` eligen el modelo. `--like current` toma los de la sesión que ejecuta el comando.

Envía un mensaje, espera una respuesta o deja un informe:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Sin `--wait`, el comando termina en cuanto pi-web tiene el mensaje. Eso no significa que el trabajo esté hecho.
- `--wait` deja de esperar después de 10 minutos. La sesión sigue trabajando. `--timeout` fija otro número de segundos.

Mira qué hacen las demás y haz limpieza:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` indica en `runningSessionIds` las sesiones en ejecución de cada proyecto. Una sesión en ejecución no se puede archivar. Para borrar hace falta `--yes`, y pi te pregunta antes.

### Nombres e IDs

- `current` es la sesión que ejecuta el comando. pi indica a sus comandos cuál es en la variable `PI_SESSION_FILE`. En una terminal normal no hay sesión actual.
- Para otra sesión, `current` se referiría a esa otra. Por eso un encargo necesita el ID de la sesión coordinadora: `basename "$PI_SESSION_FILE"` lo muestra.
- También sirve un nombre o una parte de él, siempre que solo coincida una sesión. El ID completo, que termina en `.jsonl`, funciona siempre. Para una sesión de un proyecto que has ocultado de la barra lateral, es la única forma.

### En otra máquina

Añade `--machine` e indica la ruta completa de la carpeta en esa máquina:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
