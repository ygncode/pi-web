# Atajos de teclado

`⌘/` o `Ctrl+/` muestra los atajos más importantes en el propio pi-web. Esta página los reúne todos. Todavía no se pueden cambiar; está [previsto](roadmap.md).

## Desplazamiento de la página (estilo vim)

Funcionan cuando el foco **no** está en un campo de entrada, un textarea ni un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Desplazar 300 px hacia abajo |
| `k` | Desplazar 300 px hacia arriba |
| `g g` | Ir al principio de la página |
| `G` (Shift+G) | Ir al final de la página |
| `I` (Shift+I) | Poner el foco en el campo de texto del chat |
| `Escape` | Quitar el foco del campo activo para que funcione la navegación con j/k |

## Barra lateral y navegación

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toda la página | Mostrar u ocultar la barra lateral |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta con la lista de sesiones |
| `⌘T` / `Ctrl+T` | Toda la página | Nueva sesión |
| `⌘P` / `Ctrl+P` | Toda la página | Abrir o cerrar el diálogo de gestión de proyectos |
| `⌘/` / `Ctrl+/` | Toda la página | Mostrar la ventana de atajos de teclado |
| `⌘,` / `Ctrl+,` | Toda la página | Abrir los ajustes |
| `⌘⇧L` / `Ctrl+Shift+L` | Toda la página | Pasar al siguiente tema (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tus propios temas) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toda la página | Mostrar u ocultar la barra lateral derecha (Bloc de notas, Anotaciones, Artefactos) |

> Algunos navegadores se reservan `⌘T` y `⌘K`.

## Campo de texto del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Campo de texto del chat | Enviar el mensaje (si pi sigue trabajando, lo pone en la cola). En un móvil o una tableta inserta un salto de línea |
| `Ctrl+Enter` / `⌘Enter` | Campo de texto del chat | Dirigir la respuesta en curso con este mensaje |
| `Shift+Enter` | Campo de texto del chat | Insertar un salto de línea |
| `Shift+Tab` | Campo de texto del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Campo de texto del chat | Abrir el selector de modelo (escribe para filtrar, Enter para elegir; el foco vuelve al campo de texto) |
| `Ctrl+L` | Campo de texto del chat | Abrir el panel de contexto con **Compactar contexto** seleccionado. `Enter` compacta, `Escape` vuelve al campo de texto |

> `Ctrl+L` es `Ctrl` también en macOS; `⌘L` sigue siendo la barra de direcciones del navegador.

## Ventanas emergentes de comandos con barra y @menciones

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Inicio del mensaje | Abrir la paleta de plantillas de prompt y skills. `/compact` compacta el contexto; el texto que va después le indica a pi qué debe conservar el resumen. `/reload` vuelve a iniciar pi para esta sesión |
| `@` | En cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `ArrowUp` / `ArrowDown` | Ventana abierta | Moverse por la lista |
| `Enter` / `Tab` | Ventana abierta | Insertar el elemento resaltado |
| `Escape` | Ventana abierta | Cerrar la ventana |

## Mensajes en cola

Funcionan mientras se muestra el panel de la cola y el campo de texto del chat está vacío (o el foco está fuera de cualquier campo de entrada).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ahora el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Quitar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al campo de texto |

## Atajos para mostrar u ocultar entradas

Funcionan cuando el foco **no** está en un campo de entrada ni de texto. `t`, `o` y `p` solo funcionan mientras la [Vista de actividad](follow-work.md) está desactivada.

| Atajo | Acción |
|----------|--------|
| `a` | Activar o desactivar la Vista de actividad |
| `t` | Mostrar u ocultar el razonamiento |
| `o` | Mostrar u ocultar las herramientas |
| `p` | Mostrar u ocultar las salidas de las herramientas |

## Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Toda la página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del Esquema |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta con la lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de la lista de sesiones | Moverse por los resultados de sesiones |
| `Enter` | Paleta de la lista de sesiones | Abrir la sesión seleccionada (o la primera) |
| `ArrowUp` / `ArrowDown` | Selector de modelo | Moverse por la lista de modelos |
| `Enter` | Selector de modelo | Elegir el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana Bifurcar | Moverse por los mensajes |
| `Enter` | Ventana Bifurcar | Bifurcar desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Cambiar el foco dentro del panel |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
