# Atajos de teclado

`⌘/` o `Ctrl+/` muestra los atajos más importantes en el propio pi-web. En una sesión en una pantalla ancha, también están en el menú de la sesión (**⋯**), en **Atajos de teclado**. Esta página los recoge todos, con las teclas que tienen de entrada.

## Cambiar un atajo

1. Abre **Ajustes → Atajos de teclado**.
2. Elige un atajo y pulsa las teclas nuevas en un teclado. `Escape` cancela.

Las teclas nuevas funcionan al instante, en todos los navegadores que usen este pi-web. El botón que está junto a un atajo cambiado recupera sus teclas originales. **Restablecer todos los atajos** hace lo mismo con todos.

- La mayoría de los atajos necesitan `Ctrl` o `⌘`, porque también funcionan mientras escribes. Para desplazarte, mostrar y ocultar, editar el bloc de notas y usar la ventana de Diff basta con una sola tecla.
- Si las teclas ya están en uso, pi-web te dice qué acción las tiene. Para intercambiar dos atajos, primero asigna otras teclas a uno de ellos.
- No puedes usar `Alt`, las flechas ni las teclas de función, ni combinaciones como las de copiar, pegar, deshacer, guardar, buscar, recargar y hacer zoom.
- `g g`, `Enter`, `Escape` y las teclas de los [mensajes en cola](#queued-messages) no se pueden cambiar.
- Algunos navegadores se reservan combinaciones como `Ctrl+T`. Si un atajo no hace nada, elige otras teclas.

## Desplazamiento por la página (estilo vim)

Funcionan cuando el foco **no** está en un input, un textarea o un elemento contenteditable.

| Atajo | Acción |
|----------|--------|
| `j` | Bajar 300px |
| `k` | Subir 300px |
| `g g` | Ir al principio de la página |
| `G` (Shift+G) | Ir al final de la página |
| `I` (Shift+I) | Poner el foco en el cuadro de texto del chat |
| `Escape` | Quitar el foco del campo activo para poder moverte con j/k |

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
| `⌘⇧N` / `Ctrl+Shift+N` | Toda la página | Mostrar u ocultar la barra lateral derecha (archivos, bloc de notas, anotaciones, artefactos) |
| `` Ctrl+` `` | Toda la página | Mostrar u ocultar el [terminal](browser-terminal.md). En macOS también es `Ctrl` |

> Algunos navegadores se reservan `⌘T` y `⌘K`.

## Cuadro de texto del chat

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Enter` | Cuadro de texto del chat | Enviar el mensaje (lo pone en cola si pi aún está trabajando). En un teléfono o una tableta, empieza una línea nueva |
| `Ctrl+Enter` / `⌘Enter` | Cuadro de texto del chat | Redirigir la respuesta en curso con este mensaje |
| `Shift+Enter` | Cuadro de texto del chat | Insertar un salto de línea |
| `Shift+Tab` | Cuadro de texto del chat | Pasar al siguiente nivel de razonamiento (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Cuadro de texto del chat | Abrir el selector de modelos (escribe para filtrar, Enter para elegir; el foco vuelve al cuadro de texto) |
| `Ctrl+L` | Cuadro de texto del chat | Abrir el panel del contexto con **Compactar contexto** seleccionado. `Enter` compacta y `Escape` vuelve al cuadro de texto |

> En macOS, `Ctrl+L` también usa `Ctrl`; `⌘L` sigue llevando a la barra de direcciones del navegador.

## Comandos con barra, @menciones y comandos de shell

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `/` | Principio del mensaje | Abrir la paleta de plantillas de prompt y skills. `/compact` compacta el contexto; el texto que escribas después le indica a pi qué debe conservar el resumen. `/reload` vuelve a iniciar pi para esta sesión |
| `@` | Cualquier parte del mensaje | Abrir el autocompletado de archivos y carpetas |
| `!` / `!!` | Principio del mensaje | [Ejecutar un comando de shell](chat.md#run-a-command-yourself). Con `!!`, pi no ve la salida |
| `ArrowUp` / `ArrowDown` | Ventana emergente abierta | Moverse por la lista |
| `Enter` / `Tab` | Ventana emergente abierta | Insertar el elemento resaltado |
| `Escape` | Ventana emergente abierta | Cerrar la ventana emergente |

## Mensajes en cola

Funcionan mientras se muestra el panel de la cola y el cuadro de texto del chat está vacío (o el foco está fuera de cualquier campo).

| Atajo | Acción |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Moverse entre los mensajes en cola |
| `Enter` | Enviar ahora el mensaje en cola resaltado |
| `E` | Editar el mensaje en cola resaltado |
| `Backspace` / `Delete` | Eliminar el mensaje resaltado |
| `Escape` | Salir de la cola y volver al cuadro de texto |

## Mostrar u ocultar entradas

Funcionan cuando el foco **no** está en un campo de texto. `t`, `o` y `p` solo funcionan mientras la [vista de actividad](follow-work.md) está desactivada.

| Atajo | Acción |
|----------|--------|
| `a` | Activar o desactivar la vista de actividad |
| `t` | Mostrar u ocultar el razonamiento |
| `o` | Mostrar u ocultar las herramientas |
| `p` | Mostrar u ocultar las salidas de las herramientas |

## Bloc de notas

Funcionan mientras el foco está en el [bloc de notas](follow-work.md#write-things-down), por ejemplo después de hacer clic en él.

| Atajo | Acción |
|----------|--------|
| `i` | En la vista previa: editar el texto, con el cursor donde estaba |
| `Escape` | Mientras editas: mostrar la vista previa. Si el bloc de notas está vacío, solo salir del campo de texto |

## Ventana de Diff

Funcionan en [Diff](review-changes.md) mientras no estés escribiendo.

| Atajo | Acción |
|----------|--------|
| `n` / `p` | Cambio siguiente o anterior |
| `j` / `k` | Archivo siguiente o anterior |
| `s` | Marcar el archivo como visto o como no visto |

## Paletas, menús y paneles

| Atajo | Contexto | Acción |
|----------|---------|--------|
| `Escape` | Toda la página | Cerrar cualquier paleta, menú o panel abierto; borrar la búsqueda del esquema |
| `⌘K` / `Ctrl+K` | Toda la página | Abrir la paleta con la lista de sesiones |
| `ArrowUp` / `ArrowDown` | Paleta de sesiones | Moverse por los resultados |
| `Enter` | Paleta de sesiones | Abrir la sesión seleccionada (o la primera) |
| `⌘1` a `⌘9` / `Ctrl+1` a `Ctrl+9` | Paleta de sesiones | Cambiar a la [máquina](machines.md) con ese número. Mantén pulsado `⌘` o `Ctrl` para ver los números |
| `⌘⇧K` / `Ctrl+Shift+K` | Paleta de sesiones | Añadir una máquina, una vez que hayas añadido la primera en Ajustes |
| `ArrowUp` / `ArrowDown` | Selector de modelos | Moverse por la lista de modelos |
| `Enter` | Selector de modelos | Elegir el modelo resaltado |
| `ArrowUp` / `ArrowDown` | Ventana de Bifurcar | Moverse por los mensajes |
| `Enter` | Ventana de Bifurcar | Bifurcar desde el mensaje resaltado |
| `Tab` | Panel a pantalla completa | Mover el foco por los elementos del panel |
| `Escape` | Panel a pantalla completa | Cerrar el panel |
