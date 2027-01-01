# Encontrar y gestionar tus sesiones de pi

pi-web muestra todas las sesiones que pi ha guardado en tu ordenador, también las de la terminal. Están agrupadas por proyecto, que es la carpeta en la que se inició la sesión.

## Encontrar una sesión

- **Proyectos**, en la barra lateral, muestra cada proyecto con sus sesiones más recientes.
- **Sesiones** muestra las sesiones de un proyecto por fecha, con un campo de búsqueda.
- **`⌘K` o `Ctrl+K`** busca desde cualquier lugar de la página.

Si la barra lateral es estrecha, solo la pestaña abierta muestra su nombre. Las demás muestran un icono.

La búsqueda tiene en cuenta nombres, proyectos, modelos e ID de sesión. No busca dentro de los mensajes.

Un gato en movimiento junto a una sesión significa que pi está trabajando en ella. Cuando termina, queda una marca hasta que abres la sesión.

## Iniciar una sesión

- **En el proyecto en el que estás:** **Nueva**, arriba, o `⌘T` / `Ctrl+T`. Usa el modelo de la sesión abierta. Algunos navegadores reservan `⌘T` para abrir una pestaña nueva.
- **En otro proyecto:** elige **Nueva** en el menú que hay junto al proyecto en la barra lateral.
- **En una carpeta nueva:** abre **Gestionar proyectos**, escribe la ruta en **Registrar una carpeta** y elige **Añadir**. La carpeta ya aparece en la barra lateral y puedes iniciar una sesión en ella.
- **Deja que lo haga pi:** una sesión puede iniciar otras y encargarles trabajo. [Una sesión gestiona otras](manage-sessions.md)

## Elegir qué proyectos ves

Abre **Gestionar proyectos** (`⌘P` / `Ctrl+P`), activa el filtro y marca los proyectos que quieras ver. Los proyectos ocultos no se eliminan.

## Nombres

Las sesiones se ponen nombre solas. De forma predeterminada, pi-web toma las palabras importantes de tus mensajes, lo que no necesita IA y no cuesta nada. En **Ajustes → Títulos de sesión** puedes elegir un modelo para obtener mejores nombres, hacer que cada sesión reciba nombre una sola vez o desactivar esta función.

Con un modelo, pi-web le hace una consulta por **cada mensaje** que envías, y cada una gasta unos pocos tokens. Elige **Una vez por sesión** para que consulte una sola vez, y un modelo pequeño y rápido. Si el modelo falla o tarda más de 25 segundos, la sesión recibe el nombre sencillo.

Un nombre que pones tú nunca se reemplaza: usa **Renombrar** en el menú que hay junto a la sesión.

## Moverte por una sesión larga

Una sesión larga se abre con sus mensajes más recientes. Los anteriores y el esquema llegan un momento después. Hasta entonces, los totales que hay encima del chat muestran **…** y la pestaña **Esquema** indica **Cargando…**.

La pestaña **Esquema** de la barra lateral muestra toda la conversación, incluidos los pasos del agente y todas las ramas. Haz clic en una línea para ir a ese punto.

![El esquema de una sesión: mensajes y llamadas a herramientas en forma de árbol, con filtros arriba](../assets/media/outline-dark.webp)

Los filtros muestran solo tus propios mensajes o solo lo que has etiquetado. Para etiquetar un mensaje, usa el botón de etiqueta que aparece al pasar el puntero sobre él.

El botón de enlace que hay al lado copia un enlace a ese mensaje exacto. Si abres un enlace a un mensaje anterior, el chat se queda ahí cuando llegan respuestas nuevas. Para volver a seguir los mensajes nuevos, desplázate hasta el mensaje más reciente, haz clic en la flecha de abajo o envía un mensaje.

## Probar otro camino

- **Bifurcar** crea una sesión nueva que termina en el mensaje que elijas. Úsalo para probar una segunda idea desde el mismo punto de partida.
- **Clonar** copia la sesión tal como la ves. Las demás ramas del esquema no se copian.

Ambas opciones están en el menú de la sesión (**⋯**) y dejan la original como está.

## Archivar o eliminar

El menú que hay junto a una sesión o un proyecto tiene ambas opciones:

- **Archivar** lo quita de en medio. Se conserva en la sección **Archive**, en la parte inferior de la barra lateral, y puedes restaurarlo.
- **Eliminar** borra los archivos definitivamente.

## Descargar una sesión

El botón **JSONL**, en la parte superior de una sesión, descarga el archivo de la sesión tal como lo escribió pi: un objeto JSON por línea. Los archivos están en tu ordenador, en `~/.pi/agent/sessions`.

Una sesión puede contener contenido de archivos, salida de comandos y secretos que hayan aparecido en ellos, también la salida de los [comandos `!!`](chat.md#run-a-command-yourself). Revísala antes de compartirla.

## Ver tokens y coste

**Uso del modelo**, en el menú de la sesión, muestra los tokens y el coste de la sesión para cada modelo. Las cifras proceden de lo que registró pi.
