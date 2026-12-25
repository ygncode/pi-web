# Atajos de teclado

## Página de sesión (`/session?id=...`)

Al abrir pi-web (`/`) vas directamente a tu sesión más reciente, así que estos son los atajos que usarás en todas partes.

### Desplazamiento de página (estilo vim)

Funcionan cuando el foco **no** está en un input, un textarea ni un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Bajar 300px |
| `k` | Subir 300px |
| `g g` | Ir al principio de la página |
| `G` (Shift+G) | Ir al final de la página |
| `I` (Shift+I) | Enfocar el textarea del editor del chat |
| `Escape` | Quitar el foco del input activo para que funcione la navegación con j/k |

### Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toda la página | Mostrar u ocultar la barra lateral |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta de lista de sesiones |
| `⌘T` / `Ctrl+T` | Toda la página | Nueva sesión |
| `⌘P` / `Ctrl+P` | Toda la página | Abrir o cerrar el diálogo de gestión de proyectos |
| `⌘/` / `Ctrl+/` | Toda la página | Mostrar el modal de atajos de teclado |
| `⌘,` / `Ctrl+,` | Toda la página | Abrir los ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | Toda la página | Pasar al siguiente tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tus propios temas) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toda la página | Mostrar u ocultar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> `⌘K` y `⌘T` también son atajos del navegador (enfocar la barra de direcciones / nueva pestaña). El navegador puede interceptarlos a menos que el foco esté dentro de un campo de texto.

### Editor del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Textarea del chat | Enviar el mensaje (lo pone en cola si pi sigue trabajando) |
| `Ctrl+Enter` / `⌘Enter` | Textarea del chat | Reorientar la respuesta actual con este mensaje |
| `Shift+Enter` | Textarea del chat | Insertar una nueva línea |
| `Shift+Tab` | Textarea del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea del chat | Abrir el selector emergente de modelos (escribe para filtrar, Enter para seleccionar, el foco vuelve al textarea) |

### Ventanas emergentes de comandos slash y @menciones

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt / skills |
| `@` | Cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Ventana emergente abierta | Navegar por la lista |
| `Enter` / `Tab` | Ventana emergente abierta | Insertar el elemento resaltado |
| `Escape` | Ventana emergente abierta | Cerrar la ventana emergente |

### Mensajes en cola

Funcionan mientras se muestra el panel de la cola y el textarea del chat está vacío (o el foco está fuera de cualquier campo de entrada).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ahora el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Eliminar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al textarea |

### Controles de visibilidad de entradas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `t` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar el razonamiento |
| `o` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las herramientas |
| `p` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las salidas de las herramientas |

### Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Toda la página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta de lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de lista de sesiones | Navegar por los resultados de sesiones |
| `Enter` | Paleta de lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Selector emergente de modelos | Navegar por la lista de modelos |
| `Enter` | Selector emergente de modelos | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Modal de fork | Navegar por los mensajes |
| `Enter` | Modal de fork | Hacer fork desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Recorrer el foco dentro del panel |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
