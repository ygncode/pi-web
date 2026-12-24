# Atajos de teclado

## Página de sesión (`/session?id=...`)

Abrir pi-web (`/`) va directamente a tu sesión más reciente, así que estos son los atajos que usas en todas partes.

### Desplazamiento de página (estilo vim)

Funcionan cuando el foco **no** está en un elemento input, textarea o contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Desplazar hacia abajo 300px |
| `k` | Desplazar hacia arriba 300px |
| `g g` | Ir al inicio de la página |
| `G` (Shift+G) | Ir al final de la página |
| `I` (Shift+I) | Enfocar el textarea del compositor de chat |
| `Escape` | Quitar el foco del input activo para que funcione la navegación con j/k |

### Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | A nivel de página | Alternar visibilidad de la barra lateral |
| `⌘K` / `Ctrl+K` | A nivel de página | Abrir la paleta de lista de sesiones |
| `⌘T` / `Ctrl+T` | A nivel de página | Nueva sesión |
| `⌘/` / `Ctrl+/` | A nivel de página | Mostrar el modal de atajos de teclado |
| `⌘,` / `Ctrl+,` | A nivel de página | Abrir ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | A nivel de página | Ciclar al siguiente tema (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | A nivel de página | Alternar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> `⌘K` y `⌘T` también son atajos del navegador (enfocar la barra de direcciones / nueva pestaña). El navegador puede interceptarlos a menos que el foco esté dentro de un campo de texto.

### Compositor de chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Textarea del chat | Enviar mensaje (desvía la respuesta actual si pi sigue trabajando) |
| `Shift+Enter` | Textarea del chat | Insertar salto de línea |
| `Shift+Tab` | Textarea del chat | Ciclar al siguiente nivel de pensamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea del chat | Abrir el popup del selector de modelo (escribe para filtrar, Enter para seleccionar, el foco vuelve al textarea) |

### Popups de comandos con barra diagonal y @menciones

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt / skills |
| `@` | En cualquier lugar del mensaje | Abrir autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Popup abierto | Navegar por la lista |
| `Enter` / `Tab` | Popup abierto | Insertar el elemento resaltado |
| `Escape` | Popup abierto | Cerrar el popup |

### Mensajes en cola

Funcionan mientras se muestra el panel de cola y el textarea del chat está vacío (o el foco está fuera de cualquier input).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar el mensaje en cola resaltado ahora |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Eliminar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al textarea |

### Alternar visibilidad de entradas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `t` | Cuando el foco **no** está en un input/textarea | Alternar visibilidad del pensamiento |
| `o` | Cuando el foco **no** está en un input/textarea | Alternar visibilidad de las herramientas |
| `p` | Cuando el foco **no** está en un input/textarea | Alternar salidas de herramientas |

### Paletas, menús y hojas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | A nivel de página | Cerrar cualquier paleta, menú o hoja abiertos; limpiar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | A nivel de página | Abrir la paleta de lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de lista de sesiones | Navegar por los resultados de sesiones |
| `Enter` | Paleta de lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Popup del selector de modelo | Navegar por la lista de modelos |
| `Enter` | Popup del selector de modelo | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Modal de fork | Navegar por los mensajes |
| `Enter` | Modal de fork | Hacer fork desde el mensaje resaltado |
| `Tab` | Hoja de pantalla completa | Ciclar el foco dentro de la hoja |
| `Escape` | Hoja de pantalla completa | Cerrar la hoja |
