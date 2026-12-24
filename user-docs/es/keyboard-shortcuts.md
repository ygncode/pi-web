# Atajos de teclado

## Página de sesión (`/session?id=...`)

Al abrir pi-web (`/`) se va directamente a tu sesión más reciente, así que estos son los atajos que usarás en todas partes.

### Desplazamiento de página (estilo vim)

Funcionan cuando el foco **no** está en un input, un textarea o un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Desplazar 300px hacia abajo |
| `k` | Desplazar 300px hacia arriba |
| `g g` | Desplazar al principio de la página |
| `G` (Shift+G) | Desplazar al final de la página |
| `I` (Shift+I) | Enfocar el área de texto del editor de chat |
| `Escape` | Quitar el foco del campo activo para que funcione la navegación con j/k |

### Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Nivel de página | Mostrar u ocultar la barra lateral |
| `⌘K` / `Ctrl+K` | Nivel de página | Abrir la paleta de lista de sesiones |
| `⌘T` / `Ctrl+T` | Nivel de página | Nueva sesión |
| `⌘/` / `Ctrl+/` | Nivel de página | Mostrar la ventana modal de atajos de teclado |
| `⌘,` / `Ctrl+,` | Nivel de página | Abrir los ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | Nivel de página | Cambiar al siguiente tema (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Nivel de página | Mostrar u ocultar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> `⌘K` y `⌘T` también son atajos del navegador (enfocar la barra de direcciones / nueva pestaña). El navegador puede interceptarlos a menos que el foco esté dentro de un campo de texto.

### Editor de chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Área de texto del chat | Enviar el mensaje (lo pone en cola si pi sigue trabajando) |
| `Ctrl+Enter` / `⌘Enter` | Área de texto del chat | Redirigir la respuesta actual con este mensaje |
| `Shift+Enter` | Área de texto del chat | Insertar un salto de línea |
| `Shift+Tab` | Área de texto del chat | Cambiar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Área de texto del chat | Abrir el selector de modelo emergente (escribe para filtrar, Enter para seleccionar, el foco vuelve al área de texto) |

### Ventanas emergentes de comandos con barra y @menciones

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt / skills |
| `@` | En cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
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

### Visibilidad de las entradas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `t` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar el razonamiento |
| `o` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las herramientas |
| `p` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las salidas de las herramientas |

### Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Nivel de página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Nivel de página | Abrir la paleta de lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de lista de sesiones | Navegar por los resultados de sesiones |
| `Enter` | Paleta de lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Selector de modelo emergente | Navegar por la lista de modelos |
| `Enter` | Selector de modelo emergente | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana modal de bifurcación | Navegar por los mensajes |
| `Enter` | Ventana modal de bifurcación | Bifurcar desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Recorrer el foco dentro del panel |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
