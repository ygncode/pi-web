# Atajos de teclado

## Página de sesión (`/session?id=...`)

Al abrir pi-web (`/`) se va directamente a tu sesión más reciente, así que estos son los atajos que usas en todas partes.

### Desplazamiento de página (estilo Vim)

Funcionan cuando el foco **no** está en un input, un textarea o un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Desplazarse 300px hacia abajo |
| `k` | Desplazarse 300px hacia arriba |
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
| `⌘P` / `Ctrl+P` | Toda la página | Abrir o cerrar el diálogo de gestión de proyectos |
| `⌘/` / `Ctrl+/` | Toda la página | Mostrar la ventana modal de atajos de teclado |
| `⌘,` / `Ctrl+,` | Toda la página | Abrir los ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | Toda la página | Pasar al siguiente tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tus propios temas) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toda la página | Mostrar u ocultar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> `⌘K` y `⌘T` también son atajos del navegador (enfocar la barra de direcciones / nueva pestaña). El navegador puede interceptarlos, a menos que el foco esté dentro de un campo de texto.

### Editor del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Área de texto del chat | Enviar el mensaje (lo pone en cola si pi sigue trabajando) |
| `Ctrl+Enter` / `⌘Enter` | Área de texto del chat | Redirigir la respuesta actual con este mensaje |
| `Shift+Enter` | Área de texto del chat | Insertar un salto de línea |
| `Shift+Tab` | Área de texto del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Área de texto del chat | Abrir el selector emergente de modelos (escribe para filtrar, Enter para seleccionar, el foco vuelve al área de texto) |
| `Ctrl+L` | Área de texto del chat | Abrir el panel emergente de contexto con **Compactar contexto** seleccionado. `Enter` compacta, `Escape` vuelve al área de texto |

> `Ctrl+L` usa `Ctrl` también en macOS; `⌘L` sigue siendo el atajo de la barra de direcciones del navegador. Antes de que llegara la compactación, `Ctrl+L` era un segundo atajo para el selector de modelos.

### Ventanas emergentes de comandos con barra y @mention

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt / skills. `/compact` compacta el contexto; el texto que le siga le indica a pi qué debe conservar el resumen |
| `@` | Cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Ventana emergente abierta | Recorrer la lista |
| `Enter` / `Tab` | Ventana emergente abierta | Insertar el elemento resaltado |
| `Escape` | Ventana emergente abierta | Cerrar la ventana emergente |

### Mensajes en cola

Funcionan mientras el panel de la cola está visible y el área de texto del chat está vacía (o el foco está fuera de cualquier campo de entrada).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ahora el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Eliminar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al área de texto |

### Visibilidad de las entradas

`t`, `o` y `p` solo funcionan mientras la vista de actividad está desactivada.

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `a` | Cuando el foco **no** está en un input/textarea | Activar o desactivar la vista de actividad |
| `t` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar el razonamiento |
| `o` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las herramientas |
| `p` | Cuando el foco **no** está en un input/textarea | Mostrar u ocultar las salidas de las herramientas |

### Paletas, menús y hojas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Toda la página | Cerrar cualquier paleta, menú u hoja abierta; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta de la lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de la lista de sesiones | Recorrer los resultados de sesiones |
| `Enter` | Paleta de la lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Selector emergente de modelos | Recorrer la lista de modelos |
| `Enter` | Selector emergente de modelos | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana modal de bifurcación | Recorrer los mensajes |
| `Enter` | Ventana modal de bifurcación | Bifurcar desde el mensaje resaltado |
| `Tab` | Hoja a pantalla completa | Alternar el foco dentro de la hoja |
| `Escape` | Hoja a pantalla completa | Cerrar la hoja |
