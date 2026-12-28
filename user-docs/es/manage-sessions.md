# Deja que una sesión gestione a las demás

Una sesión de pi puede iniciar otras sesiones, darles trabajo, leer lo que han hecho y enviarles mensajes. Así hablas con una sola sesión y ella se ocupa del resto.

[![Una sesión inicia otras dos en sus propias carpetas. Ambas informan y la primera sesión revisa su trabajo](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Cada sesión que inicia es una sesión normal. Puedes abrirla en la barra lateral, seguir el trabajo y escribirle tú mismo.

## Pídelo

Di qué quieres que se haga y qué quieres recibir de vuelta:

> Dos tareas para la próxima versión: arregla las teselas grises del mapa y escribe una página de ayuda sobre los mapas sin conexión. Inicia una sesión para cada una, en su propio git worktree. Revisa su trabajo e infórmame. No hagas merge de nada.

Más ejemplos:

- "Inicia una sesión en ~/code/recipe-box que actualice los paquetes. Avísame cuando pasen sus tests."
- "¿Qué se está ejecutando ahora mismo? ¿Hay algo atascado?"
- "Pregunta a la sesión de las teselas del mapa por qué cambió la caché."
- "Deja que otra sesión revise este cambio. No debe editar nada."
- "Archiva las sesiones cuyo trabajo ya esté fusionado. Enséñame antes la lista."

Esto funciona en cualquier sesión, gracias a la skill que viene con el [paquete de pi](install.md). Si a pi no se le ocurre usarla, empieza tu mensaje con `/skill:pi-web`.

## Da buenos encargos

Una sesión nueva no sabe nada de tu conversación. Un buen encargo incluye:

- **La tarea,** y por qué importa
- **El lugar:** la carpeta, la rama, los archivos que cuentan
- **Los límites:** qué no debe tocar y qué necesita tu aprobación
- **El final:** qué tests tienen que pasar
- **El informe:** qué enviar y a qué sesión

No tienes que escribirlo tú. Pide a la sesión gestora que lo incluya.

## Cómo llegan los informes

Hay dos formas:

- **La sesión informa por su cuenta.** La sesión gestora le da su propio ID y la otra envía allí un mensaje cuando termina. Mientras tanto, la sesión gestora puede acabar su turno. El informe inicia uno nuevo. Es la mejor opción para trabajos largos.
- **La sesión gestora espera.** Envía un mensaje y sigue ocupada hasta que llega la respuesta. Va bien para una pregunta corta.

Un mensaje a una sesión que ya está trabajando llega de una de estas dos formas:

| Enviado | Qué hace con él una sesión ocupada |
|---|---|
| De forma normal | Lo recibe durante la ejecución actual, después de los comandos que está ejecutando. Puede cambiar lo que la sesión haga a continuación |
| Con `--queue` | Lo recibe cuando termina la ejecución actual |

Los informes deberían usar `--queue`, para no interrumpir. Si la sesión se ejecuta en una terminal, o está compactando su contexto, los dos tipos esperan. Una sesión inactiva empieza a trabajar enseguida con cualquiera de ellos.

## En tus otras máquinas

Con [varias máquinas](machines.md), una sesión puede iniciar y gestionar sesiones en todas ellas:

> Inicia una sesión en homelab que compruebe por qué la copia de seguridad fue lenta.

El acceso va en un solo sentido: una sesión en la otra máquina no puede devolver su informe. La sesión gestora tiene que ir a mirarlo allí o esperar la respuesta.

## Antes de iniciar diez

- **Coste:** cada sesión usa tu modelo y sus límites, y cada informe inicia otro turno en la sesión gestora. Úsalo para trabajos que lo merezcan.
- **Carga:** cada sesión que trabaja es un proceso propio, con sus propios tests y compilaciones. pi-web no pone límite. Dos o tres a la vez son de sobra para la mayoría de los portátiles.
- **Archivos:** dos sesiones que cambian código en la misma carpeta se sobrescriben el trabajo. Pide un git worktree y una rama para cada una. Las sesiones que solo leen pueden compartir carpeta.
- **Charla sin fin:** dos sesiones que se responden entre sí pueden seguir durante mucho tiempo. Pide un solo informe al final, no una conversación.

## Un informe no es tu aprobación

Un mensaje de otra sesión se ve exactamente igual que uno escrito por ti. pi-web no indica quién lo envió. Así que:

- Di en tu encargo qué necesita un sí tuyo: hacer merge, publicar, borrar, gastar dinero.
- Pide a las sesiones que empiecen cada informe con su nombre, como en *Informe de Teselas del mapa*.
- Deja que la sesión gestora compruebe el resultado. "Todos los tests pasan" en un informe es solo una afirmación.

Esto es un acuerdo, no un candado. Cada sesión tiene en tu ordenador los mismos permisos que tú. [Seguridad](security.md)

## Los comandos que hay detrás

pi usa [`pi-web-ctl`](pi-web-ctl.md) para todo esto. Puedes ejecutar los mismos comandos en una terminal o en un script.

Inicia una sesión. El comando responde con el ID de la nueva:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` y `--thinking` eligen el modelo y el nivel de razonamiento. `--like current` toma los de la sesión que ejecuta el comando.

Envía un mensaje, espera una respuesta o deja un informe:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Sin `--wait`, el comando termina en cuanto pi-web tiene el mensaje. Eso no significa que el trabajo esté hecho.
- `--wait` se rinde a los 10 minutos. La sesión sigue trabajando. `--timeout` fija otro número de segundos.

Mira qué hacen las demás y haz limpieza:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` muestra las sesiones en ejecución de cada proyecto en `runningSessionIds`. Una sesión en ejecución no se puede archivar. Para borrar hace falta `--yes`, y pi te pregunta antes.

### Nombres e ID

- `current` es la sesión que ejecuta el comando. pi indica a sus comandos cuál es, en la variable `PI_SESSION_FILE`. En una terminal normal no hay sesión actual.
- Para otra sesión, `current` se referiría a esa otra. Por eso un encargo necesita el ID de la sesión gestora: `basename "$PI_SESSION_FILE"` lo muestra.
- También sirve un nombre o parte de él, siempre que coincida una sola sesión. El ID completo, que termina en `.jsonl`, funciona siempre. Para una sesión de un proyecto que has ocultado de la barra lateral, es la única forma.

### En otra máquina

Añade `--machine` e indica la ruta completa de la carpeta en esa máquina:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
