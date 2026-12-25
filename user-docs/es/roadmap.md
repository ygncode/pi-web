# Hoja de ruta

pi-web está pensado para dos públicos:

- **Para desarrolladores** — que viven en la terminal, pero quieren continuar sesiones desde el móvil, pasarlas a un servidor remoto o seguir de cerca tareas de larga duración desde cualquier lugar.
- **Para quienes no son desarrolladores** — que solo quieren una aplicación de IA atractiva y funcional. Ábrela, escribe y disfruta. Sin terminal, sin SSH, sin complicaciones. Como las herramientas de IA más fáciles de usar, pero con libertad para elegir modelos y disfrutar del código abierto.

Esto es lo que viene.

---

## Ahora (disponible)

Todo lo que aparece en [la tabla de funciones](README.md#what-you-can-do-with-pi-web) ya está disponible.

Funciones que antes estaban en esta hoja de ruta y ya se han lanzado:

| Función | Qué hace |
|---|---|
| **Control / cola** ([#46](https://github.com/ygncode/pi-web/issues/46)) | Envía instrucciones de seguimiento mientras pi sigue en ejecución o deja mensajes en cola para el siguiente turno. |
| **Programador** ([#44](https://github.com/ygncode/pi-web/issues/44)) | Programa prompts para que se ejecuten automáticamente — reuniones diarias, resúmenes matutinos, tareas recurrentes — desde la página `/schedules`. |
| **Valores predeterminados de visualización configurables** ([#48](https://github.com/ygncode/pi-web/issues/48)) | Define la visibilidad preferida del razonamiento, las herramientas y sus resultados en todas las sesiones. |
| **Diff de Git** (parte de [#47](https://github.com/ygncode/pi-web/issues/47)) | Consulta los cambios sin confirmar del árbol de trabajo en el modal de diff de la sesión, con comentarios de revisión. |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | Compacta una conversación larga desde el menú emergente del contexto o escribiendo `/compact`, sin necesidad de usar la terminal. |

---

## Lo próximo

| # | Función | Qué hace |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Bots de Telegram y Discord** | Chatea con pi a través de Telegram o Discord — ideal para usar asistentes personales cuando estás fuera de casa. |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **Estadísticas de uso** | Seguimiento de tokens entre sesiones, estimación de costes y analíticas — más allá del desglose por sesión del menú de sesión. |

---

## Planificado

| # | Función | Qué hace |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **Explorador de archivos** | Explora directamente el árbol de archivos del proyecto en pi-web. Es opcional, para que no estorbe. |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **Atajos personalizables** | Cambia cualquier atajo de teclado para que se ajuste a tu memoria muscular. |

---

## Visión

El objetivo a largo plazo: pi-web debería ser **la interfaz para pi** — para todos.

- **Quienes no son desarrolladores** lo abren como cualquier otra aplicación. Eligen un modelo. Escriben. Listo. Sin línea de comandos.
- **Los desarrolladores** obtienen una integración profunda — transferencia remota, paneles de varias sesiones, navegación con contexto de Git y bots de mensajería.
- **Todo el mundo** disfruta de libertad para elegir modelos, transparencia de código abierto y una interfaz diseñada con atención en cada detalle.

---

> 💡 ¿Tienes alguna idea? [Abre una incidencia](https://github.com/ygncode/pi-web/issues/new) o participa en el debate.
