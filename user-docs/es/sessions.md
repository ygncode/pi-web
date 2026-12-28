# Encuentra y gestiona tus sesiones de pi

pi-web muestra todas las sesiones que pi ha guardado en tu ordenador, también las de la terminal. Están agrupadas por proyecto, que es la carpeta en la que se inició la sesión.

## Encontrar una sesión

- **Proyectos**, en la barra lateral, muestra cada proyecto con sus últimas sesiones.
- **Sesiones** lista las sesiones de un proyecto por fecha, con un campo de búsqueda.
- **`⌘K` o `Ctrl+K`** busca desde cualquier parte de la página.

La búsqueda mira nombres, proyectos, modelos e ID de sesión. No busca dentro de los mensajes.

Un gato en movimiento junto a una sesión significa que pi está trabajando en ella. Cuando termina, queda una marca hasta que abres la sesión.

## Iniciar una sesión

- **En el proyecto en el que estás:** **Nueva**, arriba, o `⌘T` / `Ctrl+T`. Usa el modelo de la sesión abierta. Algunos navegadores reservan `⌘T` para abrir una pestaña nueva.
- **En otro proyecto:** elige **Nueva** en el menú junto al proyecto, en la barra lateral.
- **En una carpeta nueva:** abre **Gestionar proyectos**, escribe la ruta en **Registrar una carpeta** y elige **Añadir**. La carpeta aparece en la barra lateral y ya puedes iniciar una sesión allí.
- **Deja que lo haga pi:** una sesión puede iniciar otras y encargarles trabajo. [Una sesión gestiona otras](manage-sessions.md)

## Elegir qué proyectos ves

Abre **Gestionar proyectos** (`⌘P` / `Ctrl+P`), activa el filtro y marca los proyectos que quieras. Los proyectos ocultos no se eliminan.

## Nombres

Las sesiones se ponen nombre solas. Por defecto, pi-web toma las palabras importantes de tus mensajes, algo que no necesita IA ni cuesta nada. En **Ajustes → Títulos de sesión** puedes elegir un modelo para obtener mejores nombres, poner nombre a cada sesión solo una vez o desactivarlo.

Un nombre que pongas tú nunca se sustituye: usa **Renombrar** en el menú junto a la sesión.

## Moverte por una sesión larga

La pestaña **Esquema** muestra toda la conversación, incluidos los pasos del agente y todas las ramas. Haz clic en una línea para ir allí.

![El esquema de una sesión: mensajes y llamadas a herramientas en forma de árbol, con filtros arriba](../assets/media/outline-dark.webp)

Los filtros muestran solo tus mensajes, o solo lo que has etiquetado. Para etiquetar un mensaje, usa el botón de etiqueta que aparece al pasar el cursor por encima.

El botón de enlace que está al lado copia un enlace a ese mensaje exacto.

## Probar otro camino

- **Bifurcar** crea una sesión nueva que termina en el mensaje que elijas. Úsalo para probar una segunda idea desde el mismo punto de partida.
- **Clonar** copia la sesión tal como la ves. Las otras ramas del esquema no se copian.

Las dos opciones están en el menú de la sesión (**⋯**) y dejan la original como está.

## Archivar o eliminar

El menú junto a una sesión o un proyecto tiene las dos opciones:

- **Archivar** lo quita de en medio. Se guarda en la sección **Archive**, al final de la barra lateral, y puedes restaurarlo.
- **Eliminar** borra los archivos para siempre.

## Descargar una sesión

El botón **JSONL**, en la parte superior de una sesión, descarga el archivo de la sesión tal como lo escribió pi: un objeto JSON por línea. Los archivos de tu ordenador están en `~/.pi/agent/sessions`.

Una sesión puede contener el contenido de archivos, la salida de comandos y los secretos que aparecieran en ellos. Revísala antes de compartirla.

## Ver tokens y coste

**Uso del modelo**, en el menú de la sesión, muestra los tokens y el coste de la sesión para cada modelo. Las cifras salen de lo que pi registró.
