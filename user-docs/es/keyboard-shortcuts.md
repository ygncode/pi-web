# Atajos de teclado

## Página de sesión (`/session?id=...`)

Al abrir pi-web (`/`) se va directamente a tu sesión más reciente, así que estos son los atajos que usas en todas partes.

### Desplazamiento de página (estilo Vim)

Funcionan cuando el foco **no** está en un input, un textarea o un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Desplazar 300px hacia abajo |
| `k` | Desplazar 300px hacia arriba |
| `g g` | Ir al principio de la página |
| `G` (Shift+G) | Ir al final de la página |
| `I` (Shift+I) | Poner el foco en el área de texto del editor del chat |
| `Escape` | Quitar el foco del campo activo para que funcione la navegación con j/k |

### Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toda la página | Mostrar u ocultar la barra lateral |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta de la lista de sesiones |
| `⌘T` / `Ctrl+T` | Toda la página | Nueva sesión |
| `⌘/` / `Ctrl+/` | Toda la página | Mostrar la ventana modal de atajos de teclado |
| `⌘,` / `Ctrl+,` | Toda la página | Abrir los ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | Toda la página | Pasar al siguiente tema (Oscuro → Claro → Nord → Dracula → Personalizado → tus propios temas) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toda la página | Mostrar u ocultar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> `⌘K` y `⌘T` también son atajos del navegador (enfocar la barra de direcciones / nueva pestaña). El navegador puede interceptarlos a menos que el foco esté dentro de un campo de texto.

### Editor del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Área de texto del chat | Enviar el mensaje (redirige la respuesta actual si pi todavía está trabajando) |
| `Shift+Enter` | Área de texto del chat | Insertar una línea nueva |
| `Shift+Tab` | Área de texto del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Área de texto del chat | Abrir la ventana emergente de selección de modelo (escribe para filtrar, Enter para seleccionar, el foco vuelve al área de texto) |

### Ventanas emergentes de comandos con barra y @menciones

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt / skills |
| `@` | Cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Ventana emergente abierta | Navegar por la lista |
| `Enter` / `Tab` | Ventana emergente abierta | Insertar el elemento resaltado |
| `Escape` | Ventana emergente abierta | Cerrar la ventana emergente |

### Mensajes en cola

Funcionan mientras se muestra el panel de la cola y el área de texto del chat está vacía (o el foco está fuera de cualquier campo de entrada).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ahora el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Eliminar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al área de texto |

### Controles de visibilidad de las entradas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `t` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar el razonamiento |
| `o` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las herramientas |
| `p` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las salidas de las herramientas |

### Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Toda la página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta de la lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de la lista de sesiones | Navegar por los resultados de sesiones |
| `Enter` | Paleta de la lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Ventana emergente de selección de modelo | Navegar por la lista de modelos |
| `Enter` | Ventana emergente de selección de modelo | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana modal de bifurcación | Navegar por los mensajes |
| `Enter` | Ventana modal de bifurcación | Bifurcar desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Recorrer el foco dentro del panel |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
