# Encuentra y gestiona tus sesiones de pi

pi-web muestra todas las sesiones que pi ha guardado en tu ordenador, también las de la terminal. Están agrupadas por proyecto, que es la carpeta en la que se inició cada sesión.

## Encontrar una sesión

- **Proyectos**, en la barra lateral, muestra cada proyecto con sus últimas sesiones.
- **Sesiones** muestra las sesiones de un proyecto por fecha, con un campo de búsqueda.
- **`⌘K` o `Ctrl+K`** busca en todos los proyectos que no estén [ocultos](#choose-which-projects-you-see), desde cualquier parte de la página. Mientras no escribas nada, muestra el proyecto abierto. Antes de beta.65, solo buscaba en el proyecto abierto si no tenías otras máquinas.

Si la barra lateral es estrecha, solo la pestaña abierta muestra su nombre. Las demás muestran un icono.

La búsqueda mira los nombres, los proyectos, los modelos y los ID de sesión. No busca dentro de los mensajes.

Un gato en movimiento junto a una sesión significa que pi está trabajando en ella. Cuando termina, queda una marca hasta que abres la sesión.

## Iniciar una sesión

- **En el proyecto en el que estás:** **Nueva**, arriba, o `⌘T` / `Ctrl+T`. Usa el modelo de la sesión abierta. Algunos navegadores reservan `⌘T` para abrir una pestaña nueva.
- **En otro proyecto:** elige **Nueva** en el menú que está junto al proyecto en la barra lateral.
- **En una carpeta nueva:** abre **Gestionar proyectos**, escribe la ruta en **Registrar una carpeta** y elige **Añadir**. La carpeta ya aparece en la barra lateral y puedes iniciar una sesión en ella.
- **Deja que lo haga pi:** una sesión puede iniciar otras y encargarles trabajo. [Una sesión gestiona otras](manage-sessions.md)

## Elegir qué proyectos ves

Para ocultar un proyecto, elige **Ocultar** (a partir de beta.65) en el menú que está junto a él. No se elimina nada, y lo que se esté ejecutando en él sigue adelante. El proyecto en el que estás sigue visible hasta que abras otro. Para volver a verlo, elige **Deshacer**, o selecciona **1 proyecto oculto** debajo de la lista y márcalo allí.

Para elegir entre muchos, abre **Gestionar proyectos** (`⌘P` / `Ctrl+P`), activa el filtro y marca los proyectos que quieras. Si activas el filtro tú, los proyectos nuevos permanecen ocultos hasta que los marques. Si lo activó **Ocultar**, los proyectos nuevos se siguen mostrando.

## Nombres

Las sesiones se ponen nombre solas. De forma predeterminada, pi-web toma las palabras importantes de tus mensajes, lo que no necesita IA y no cuesta nada. En **Ajustes → Títulos de sesión** puedes elegir un modelo para obtener mejores nombres, poner nombre a cada sesión una sola vez o desactivar esta función.

Con un modelo, pi-web le consulta una vez por **cada mensaje** que envías, y cada consulta gasta unos pocos tokens. Elige **Una vez por sesión** para consultarle solo una vez, y un modelo pequeño y rápido. Si el modelo falla o tarda más de 25 segundos, la sesión recibe el nombre sencillo.

Un nombre que pongas tú nunca se sustituye: usa **Renombrar** en el menú que está junto a la sesión.

## Moverte por una sesión larga

Una sesión larga se abre con sus mensajes más recientes. Los anteriores y el esquema llegan un momento después. Hasta entonces, los totales encima del chat muestran **…** y la pestaña **Esquema** indica **Cargando…**.

La pestaña **Esquema** de la barra lateral muestra toda la conversación, incluidos los pasos del agente y todas las ramas. Haz clic en una línea para ir allí.

![El esquema de una sesión: mensajes y llamadas a herramientas en forma de árbol, con filtros arriba](../assets/media/outline-dark.webp)

Los filtros muestran solo tus mensajes, o solo lo que hayas etiquetado. Para etiquetar un mensaje, usa el botón de etiqueta que aparece al pasar el puntero por encima.

El botón de enlace que está al lado copia un enlace a ese mensaje exacto. Si abres un enlace a un mensaje antiguo, el chat se queda allí cuando llegan respuestas nuevas. Para volver a seguir los mensajes nuevos, desplázate hasta el más reciente, haz clic en la flecha de la parte inferior o envía un mensaje.

## Probar otro camino

- **Bifurcar** crea una sesión nueva que termina en el mensaje que elijas. Úsalo para probar una segunda idea desde el mismo punto de partida.
- **Clonar** copia la sesión tal como la ves. Las demás ramas del esquema no se copian.

Las dos opciones están en el menú de la sesión (**⋯**) y dejan la original como está.

## Archivar o eliminar

El menú que está junto a una sesión o un proyecto tiene las dos opciones:

- **Archivar** la quita de en medio. Se conserva en la sección **Archivar**, al final de la barra lateral, y puedes restaurarla.
- **Eliminar** borra los archivos definitivamente.

## Descargar una sesión

El botón **JSONL** en la parte superior de una sesión descarga el archivo de la sesión tal como lo escribió pi: un objeto JSON por línea. Los archivos de tu ordenador están en `~/.pi/agent/sessions`.

Una sesión puede contener el contenido de archivos, la salida de comandos y los secretos que aparecieran en ellos, también la salida de los [comandos `!!`](chat.md#run-a-command-yourself). Revísala antes de compartirla.

## Ver los tokens y el coste

**Uso del modelo**, en el menú de la sesión, muestra los tokens y el coste de la sesión para cada modelo. Las cifras salen de lo que registró pi.

**Estadísticas**, en el mismo menú, a partir de beta.65, suma todas las sesiones de este ordenador, también las archivadas: tokens, coste estimado y tiempo de trabajo de los últimos 7, 30 o 90 días o de todo el historial, con los modelos, proyectos y horas correspondientes. La primera vez tarda un momento si tienes muchas sesiones.

- El coste es lo que cuestan los modelos según los precios de lista de sus API. Con una suscripción no pagas esa cantidad.
- El tiempo de trabajo es el tiempo que pi estuvo respondiendo y ejecutando herramientas. Las sesiones que se ejecutaron a la vez se suman.
- Las sesiones eliminadas no se cuentan.
- Si has añadido [otras máquinas](machines.md), **Todas las máquinas** las suma y muestra cada una. Si una máquina está apagada o tiene una versión anterior de pi-web, se indica cuál es y no se incluye en los totales.
- Tus otras máquinas solo envían cifras y nombres de modelos, nunca sesiones ni proyectos.
