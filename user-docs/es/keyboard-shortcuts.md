# Atajos de teclado

## Página de sesión (`/session?id=...`)

Al abrir pi-web (`/`), vas directamente a tu sesión más reciente, así que estos son los atajos que usarás en todas partes.

### Desplazamiento por la página (estilo Vim)

Funcionan cuando el foco **no** está en un campo de entrada, un área de texto o un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Desplazarse 300px hacia abajo |
| `k` | Desplazarse 300px hacia arriba |
| `g g` | Desplazarse hasta la parte superior de la página |
| `G` (Shift+G) | Desplazarse hasta la parte inferior de la página |
| `I` (Shift+I) | Enfocar el área de texto del compositor del chat |
| `Escape` | Quitar el foco del campo activo para que funcione la navegación con j/k |

### Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Nivel de página | Mostrar u ocultar la barra lateral |
| `⌘K` / `Ctrl+K` | Nivel de página | Abrir la paleta de lista de sesiones |
| `⌘T` / `Ctrl+T` | Nivel de página | Nueva sesión |
| `⌘P` / `Ctrl+P` | Nivel de página | Abrir o cerrar el diálogo de administración de proyectos |
| `⌘/` / `Ctrl+/` | Nivel de página | Mostrar la ventana modal de atajos de teclado |
| `⌘,` / `Ctrl+,` | Nivel de página | Abrir la configuración |
| `⌘⇧L` / `Ctrl+Shift+L` | Nivel de página | Cambiar al siguiente tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tus propios temas) |
| `⌘⇧N` / `Ctrl+Shift+N` | Nivel de página | Mostrar u ocultar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> `⌘K` y `⌘T` también son atajos del navegador (enfocar la barra de direcciones / abrir una pestaña nueva). El navegador puede interceptarlos, a menos que el foco esté dentro de un campo de texto.

### Compositor del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Área de texto del chat | Enviar mensaje (se añade a la cola si pi sigue trabajando) |
| `Ctrl+Enter` / `⌘Enter` | Área de texto del chat | Dirigir la respuesta actual con este mensaje |
| `Shift+Enter` | Área de texto del chat | Insertar un salto de línea |
| `Shift+Tab` | Área de texto del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Área de texto del chat | Abrir la ventana emergente del selector de modelos (escribe para filtrar, Enter para seleccionar; el foco vuelve al área de texto) |
| `Ctrl+L` | Área de texto del chat | Abrir el menú emergente de contexto con **Compactar contexto** seleccionado. `Enter` compacta; `Escape` vuelve al área de texto |

> `Ctrl+L` también usa `Ctrl` en macOS; `⌘L` sigue siendo el atajo del navegador para la barra de direcciones. Antes de que se incorporara la compactación, `Ctrl+L` era un segundo atajo para el selector de modelos.

### Ventanas emergentes de comandos de barra y menciones con @

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Al inicio del mensaje | Abrir la paleta de plantillas de prompts / skills. `/compact` compacta el contexto; el texto que le sigue indica a pi qué debe conservar el resumen |
| `@` | En cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Ventana emergente abierta | Navegar por la lista |
| `Enter` / `Tab` | Ventana emergente abierta | Insertar el elemento resaltado |
| `Escape` | Ventana emergente abierta | Cerrar la ventana emergente |

### Mensajes en cola

Funcionan mientras se muestra el panel de cola y el área de texto del chat está vacía (o el foco está fuera de cualquier campo de entrada).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ahora el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Eliminar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al área de texto |

### Alternar visibilidad de entradas

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `t` | Cuando el foco **no** está en un campo de entrada/área de texto | Alternar la visibilidad del razonamiento |
| `o` | Cuando el foco **no** está en un campo de entrada/área de texto | Alternar la visibilidad de las herramientas |
| `p` | Cuando el foco **no** está en un campo de entrada/área de texto | Alternar las salidas de las herramientas |

### Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Nivel de página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Nivel de página | Abrir la paleta de lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de lista de sesiones | Navegar por los resultados de sesiones |
| `Enter` | Paleta de lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Ventana emergente del selector de modelos | Navegar por la lista de modelos |
| `Enter` | Ventana emergente del selector de modelos | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana modal de bifurcación | Navegar por los mensajes |
| `Enter` | Ventana modal de bifurcación | Crear una bifurcación desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Recorrer los elementos enfocados del panel |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
