# Deja que pi controle pi-web

pi puede usar pi-web por ti. En cualquier sesión, di lo que quieres:

- «Inicia una sesión en ~/blog y pídele que escriba el borrador de la entrada de esta semana.»
- «Añade una programación a las 2 de la madrugada, hora de Singapur, que compruebe la copia de seguridad.»
- «Cambia el nombre de esta sesión a clasificación de la bandeja de entrada.»
- «¿Qué se está ejecutando en todas mis máquinas?»
- «¿Qué carga tienen mis máquinas?»
- «Escribe esto en las notas.»

Esto funciona gracias a una skill que viene con el [paquete de pi](install.md). Si a pi no se le ocurre usarla por sí solo, empieza tu mensaje con `/skill:pi-web`.

## La herramienta de línea de comandos

La skill usa `pi-web-ctl`, y tus propios scripts también pueden usarla. Necesita Python 3 y que pi-web esté en ejecución. Está en `~/.pi/agent/bin`, una carpeta que pi conoce, pero puede que tu terminal no. Añade la carpeta para esta terminal, o pon la línea en `~/.bashrc` o `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Después:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

La salida es JSON, salvo donde la ayuda indique otra cosa.

### Sesiones

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Puedes indicar una sesión por su título o una parte de él, por su ID o los primeros caracteres del ID, o como `current` desde dentro de pi. Si coinciden varias, obtienes una lista para elegir.

Cómo trabajan juntas las sesiones, y cómo una gestiona las demás, se explica en su propia página: [Una sesión gestiona otras](manage-sessions.md).

`--wait` espera la respuesta y la muestra. `--queue` envía el mensaje cuando termina la ejecución actual.

### Programaciones

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Ajustes, temas y notas

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Otras máquinas

Añade `--machine NAME` para ejecutar un comando en una de [tus otras máquinas](machines.md). `--machine all` funciona con `session list` y `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` muestra la CPU, la memoria y el espacio libre en disco. Indícale el nombre de una máquina, o `all`. Sin nombre, se refiere a este ordenador.

## Qué pregunta antes de actuar

Eliminar una sesión, un proyecto o un tema, quitar una máquina de la lista y actualizar o reiniciar pi-web requieren `--yes`. Eliminar una programación o un comentario no lo requiere. Con `--machine`, una actualización se rechaza mientras haya sesiones en ejecución o terminales abiertas en esa máquina. El comando las enumera, y tú aceptas cada cosa con `--stop-sessions` y `--end-terminals`. La skill indica a pi que lo use solo después de que hayas aceptado exactamente esa acción.

Aun así, pi puede hacer todo lo que le permitan sus herramientas. `--yes` protege contra errores, no contra alguien con acceso a tu ordenador.

## Cualquier otro endpoint

`pi-web-ctl api` llama directamente a la API HTTP, con tu token:

```bash
pi-web-ctl api GET /api/version
```

La [lista de endpoints](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) forma parte de la documentación para desarrolladores. Puede cambiar entre versiones.
