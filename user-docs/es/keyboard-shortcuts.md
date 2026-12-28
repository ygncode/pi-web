# Atajos de teclado

`⌘/` o `Ctrl+/` muestra los atajos más importantes en el propio pi-web. En esta página están todos. Todavía no se pueden cambiar; eso está [previsto](roadmap.md).

## Desplazamiento por la página (estilo Vim)

Funcionan cuando el foco **no** está en un input, un textarea o un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Bajar 300px |
| `k` | Subir 300px |
| `g g` | Ir al principio de la página |
| `G` (Shift+G) | Ir al final de la página |
| `I` (Shift+I) | Poner el foco en el cuadro de texto del chat |
| `Escape` | Quitar el foco del campo activo para poder navegar con j/k |

## Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toda la página | Mostrar u ocultar la barra lateral |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta con la lista de sesiones |
| `⌘T` / `Ctrl+T` | Toda la página | Nueva sesión |
| `⌘P` / `Ctrl+P` | Toda la página | Abrir o cerrar el diálogo para gestionar proyectos |
| `⌘/` / `Ctrl+/` | Toda la página | Mostrar la ventana de atajos de teclado |
| `⌘,` / `Ctrl+,` | Toda la página | Abrir los ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | Toda la página | Pasar al siguiente tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tus propios temas) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toda la página | Mostrar u ocultar la barra lateral derecha (bloc de notas, anotaciones, artefactos) |

> Algunos navegadores se reservan `⌘T` y `⌘K`.

## Cuadro de texto del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Cuadro de texto del chat | Enviar el mensaje (lo pone en cola si pi sigue trabajando). En un teléfono o una tableta empieza una línea nueva |
| `Ctrl+Enter` / `⌘Enter` | Cuadro de texto del chat | Redirigir la respuesta en curso con este mensaje |
| `Shift+Enter` | Cuadro de texto del chat | Insertar un salto de línea |
| `Shift+Tab` | Cuadro de texto del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Cuadro de texto del chat | Abrir el selector de modelos (escribe para filtrar, Enter para seleccionar, el foco vuelve al cuadro de texto) |
| `Ctrl+L` | Cuadro de texto del chat | Abrir el panel de contexto con **Compactar contexto** seleccionado. `Enter` compacta, `Escape` vuelve al cuadro de texto |

> En macOS también es `Ctrl+L`, con `Ctrl`; `⌘L` sigue siendo la barra de direcciones del navegador.

## Ventanas emergentes de comandos con barra y @menciones

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt y skills. `/compact` compacta el contexto; el texto que escribas después le indica a pi qué debe conservar el resumen |
| `@` | Cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Ventana emergente abierta | Moverse por la lista |
| `Enter` / `Tab` | Ventana emergente abierta | Insertar el elemento resaltado |
| `Escape` | Ventana emergente abierta | Cerrar la ventana emergente |

## Mensajes en cola

Funcionan cuando el panel de la cola está visible y el cuadro de texto del chat está vacío (o el foco está fuera de cualquier campo).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ya el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Quitar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al cuadro de texto |

## Mostrar u ocultar entradas

Funcionan cuando el foco **no** está en un input o un campo de texto. `t`, `o` y `p` solo funcionan mientras la [vista de actividad](follow-work.md) está desactivada.

| Atajo | Acción |
|----------|--------|
| `a` | Activar o desactivar la vista de actividad |
| `t` | Mostrar u ocultar el razonamiento |
| `o` | Mostrar u ocultar las herramientas |
| `p` | Mostrar u ocultar las salidas de las herramientas |

## Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Toda la página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta con la lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de la lista de sesiones | Moverse por los resultados |
| `Enter` | Paleta de la lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Selector de modelos | Moverse por la lista de modelos |
| `Enter` | Selector de modelos | Seleccionar el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana de bifurcación | Moverse por los mensajes |
| `Enter` | Ventana de bifurcación | Bifurcar desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Recorrer los elementos del panel con el foco |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
