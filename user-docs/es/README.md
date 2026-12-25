# Te damos la bienvenida a pi-web 🖥️

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**¿Estás pensando en probar pi-web? Adelante: te va a encantar.**

pi-web es una hermosa interfaz web y PWA para [pi](https://pi.dev), el agente de programación con IA de código abierto. Te permite explorar, leer y continuar tus sesiones de pi desde cualquier navegador, en cualquier dispositivo, con detalles bien pensados en cada rincón.

**pi-web está hecho para dos tipos de personas:**

- 🧑‍💻 **Para desarrolladores** — que viven en la terminal pero quieren continuar sus sesiones desde el móvil, pasarlas a un servidor remoto o supervisar tareas largas desde cualquier lugar.
- ✨ **Para quienes no desarrollan** — que solo quieren una aplicación de IA bonita y que funcione. Ábrela, escribe y déjate llevar. Sin terminal, sin SSH, sin confusiones. Como las herramientas de IA más fáciles de usar, pero con elección de modelo y la libertad del código abierto.

---

## ¿Por qué pi-web?

Ya estás totalmente concentrado trabajando con pi en tu terminal. pi-web mantiene ese impulso cuando te alejas del escritorio:

- **Retoma desde cualquier lugar** — continúa una sesión desde tu teléfono, tableta u otro ordenador. Sin SSH, sin Termius: solo abre tu navegador.
- **Espacio de trabajo multisesión** — pon en marcha el trabajo en una sesión mientras ves otra en directo. Explora por proyecto, busca por nombre y encuentra rápido lo que necesitas.
- **Base de código abierto** — pi es totalmente de código abierto e independiente del proveedor. No quedas atado a un único modelo ni proveedor. pi-web también es de código abierto.
- **Acceso remoto seguro** — autenticación por token integrada para que puedas exponerlo en tu LAN o en Tailscale sin preocupaciones.
- **Comparte tu trabajo** — comparte una sesión como instantánea estática en un Gist secreto de GitHub, o descárgala como JSONL.

> ¿Tienes curiosidad por la historia? [Lee por qué lo creamos →](why.md)

---

## pi-web como tu espacio de trabajo personal con IA 🏠

pi-web es una PWA (aplicación web progresiva), así que puedes **instalarla como una aplicación nativa** en tu ordenador de sobremesa, portátil, teléfono o tableta, sin necesidad de una tienda de aplicaciones. En el escritorio se abre en su propia ventana, sin la interfaz del navegador, por lo que se ve y se siente como una auténtica aplicación de escritorio.

Piensa en ella como **tu propio Claude Cowork** — un espacio de trabajo personal con IA que vive en tu máquina — salvo que es de código abierto e independiente del modelo:

- **Todo el stack es tuyo.** Elige cualquier modelo y cambia cuando quieras. Ejecuta uno local y tus datos nunca saldrán de tu máquina.
- **Las personas sin conocimientos técnicos pueden usarlo.** Configura pi-web en su máquina, enséñales a usarlo una vez y listo. Tus padres, tu pareja, tus amigos no técnicos: sin terminal, sin SSH, solo una interfaz de chat familiar.
- **Una instalación, muchos usuarios.** Instálalo en tu ordenador y comparte la pantalla, o exponlo en tu red doméstica y deja que tu familia lo abra en sus propios dispositivos.

¿Quieres algo más que programar? Conviértelo en un [asistente personal](personal-assistant.md) dedicado que sabe quién eres y vive en tu máquina, como tu propio OpenClaw o Hermes.

> 💡 **Consejo:** Instala pi-web como PWA desde Chrome/Edge (haz clic en el icono de instalación de la barra de direcciones) o Safari (Compartir → Añadir al Dock). Se vuelve indistinguible de una aplicación nativa.

---

## Qué puedes hacer con pi-web

| | |
|---|---|
| 📱 **PWA** | Instala pi-web como aplicación web progresiva en el escritorio, el teléfono o la tableta para disfrutar de una experiencia nativa. |
| 🔄 **Continuar sesiones** | Retoma cualquier conversación justo donde la dejaste: texto, imágenes, cambio de modelo y de nivel de razonamiento, todo desde el navegador. |
| 🆕 **Iniciar sesiones nuevas** | Crea sesiones nuevas en la ruta de cualquier proyecto, directamente desde la interfaz web. |
| 📡 **Streaming en directo** | Mira cómo llegan las respuestas de pi en tiempo real con una latencia de ~ms. El modo de seguimiento te mantiene siempre en lo más reciente. |
| 🎯 **Dirigir y encolar** | Envía un mensaje de seguimiento mientras pi sigue trabajando para dirigir la respuesta actual, o pon mensajes en cola (con imágenes) para que se envíen cuando termine. Los mensajes en cola se guardan en el servidor, así que se envían aunque cierres el navegador. |
| ⚡ **Comandos de barra y @menciones** | Escribe `/` para elegir una plantilla de prompt o una skill, o `@` para autocompletar un archivo o carpeta del proyecto. `/compact` compacta el contexto; añade instrucciones después para indicar qué debe conservar el resumen. |
| ❓ **Tarjetas de preguntas** | Cuando pi haga una pregunta de opción múltiple, respóndela haciendo clic en una opción. |
| 🌲 **Vista de árbol** | Navega por el árbol de mensajes nativo de pi en la pestaña Esquema: consulta la estructura completa de la conversación, salta a cualquier rama, fíltralo y etiqueta las entradas que quieras volver a encontrar. |
| 🔀 **Bifurcar y clonar** | Bifurca una sesión desde cualquier mensaje para explorar otra dirección sin perder tu lugar, o clona la sesión completa. |
| 🔍 **Explorar y buscar** | Explora las sesiones por proyecto en la barra lateral, busca por nombre o salta con `⌘K`: todo tu historial de sesiones de un vistazo. Elige qué proyectos aparecen desde Gestionar proyectos. |
| 🗄️ **Renombrar, archivar y eliminar** | Renombra una sesión, y archiva o elimina una sesión o un proyecto entero, desde la barra lateral. Las sesiones archivadas permanecen en la sección Archivo hasta que las restaures. |
| 🏷️ **Títulos automáticos** | Las sesiones se ponen nombre solas. Activado por defecto con una heurística integrada y gratuita; elige un modelo en Ajustes para obtener títulos más inteligentes. |
| 🌿 **Integración con Git** | Consulta y renombra la rama actual, y pídele a pi que haga commit y push, abra un PR en borrador o lo fusione, directamente desde el visor de sesiones. |
| 🧾 **Revisión de diffs** | Abre el diff del árbol de trabajo sin confirmar (dividido o unificado), deja comentarios en las líneas y envía la revisión a pi. |
| 📦 **Artefactos** | Los archivos que escribió pi y los bloques de código más grandes, reunidos en una pestaña de la barra lateral para leerlos, copiarlos o descargarlos. HTML, SVG y Markdown tienen vista previa. |
| 📝 **Bloc de notas** | Apunta notas, tareas pendientes o ideas rápidas junto a tus sesiones sin cambiar de aplicación. |
| 💬 **Anotaciones** | Resalta y comenta cualquier parte de una sesión o un artefacto y luego envía tus notas a pi: ideal para revisar código, dar feedback o marcar momentos clave. |
| 🗨️ **Chats btw** | Abre un chat lateral flotante para una pregunta rápida sin interrumpir la sesión en la que estás. |
| 📊 **Uso y contexto** | Consulta lo llena que está la ventana de contexto desde el cuadro de redacción, y los tokens, el coste y el desglose por modelo de la sesión desde el menú de la sesión. Haz clic en el anillo de contexto y elige **Compactar contexto** para resumir los mensajes antiguos y liberar espacio; pi también lo hace por sí solo cuando el contexto está casi lleno. |
| 🗓️ **Programaciones** | Ejecuta un prompt de forma programada (cada hora, a diario, entre semana, semanalmente o con una expresión cron) desde la página `/schedules`. Cada ejecución inicia una sesión nueva. |
| 🎨 **Temas y personalización** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 o tus propios temas: añade tantos como quieras desde Ajustes, colocando un archivo CSS en una carpeta o pidiéndole a pi que cree uno. Elige las fuentes de la interfaz, del contenido y del código, así como sus tamaños, y define si el razonamiento y las llamadas a herramientas se muestran por defecto: haz que pi-web se sienta *tuyo*. |
| 🎉 **Saludos de temporada** | Un breve saludo en Año Nuevo, que se muestra una sola vez y desaparece en unos segundos. Desactívalo en Ajustes → Apariencia. |
| 🌐 **Multilingüe** | 14 idiomas integrados (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Añade tu propio idioma personalizado desde Ajustes. |
| 🔌 **Servidores MCP** | Añade, edita, desactiva o elimina tus servidores MCP globales desde Ajustes en lugar de editar `mcp.json` a mano. Las sesiones nuevas aplican el cambio; envía `/reload` en una que ya esté en ejecución. |
| 🐱 **Bienestar y pomodoro** | Demasiado vibe coding no es saludable. Temporizador pomodoro integrado con un gato de compañía y recordatorios para dormir que te ayudan a mantener el equilibrio. |
| 📤 **Compartir y exportar** | Descarga una sesión como JSONL, o comparte una instantánea estática como Gist secreto de GitHub con un enlace de vista previa de `pi.dev`. Copia un enlace a cualquier mensaje individual. |
| 🔔 **Notificaciones** | Un sonido y una notificación cuando la respuesta está lista, con varios tonos a elegir: mantente al tanto incluso cuando pi-web está en otra pestaña. Con HTTPS también recibes notificaciones push. |
| 🌍 **Acceso remoto** | Accede a pi-web desde cualquier dispositivo de tu tailnet mediante HTTPS de Tailscale, protegido por un token. `/remote` en pi muestra un código QR para escanear. |
| 🗄️ **Varias máquinas** | Usa las sesiones de pi de tus otras máquinas desde un único pi-web y cambia entre ellas desde el encabezado. [Configúralo →](install.md#use-your-other-machines) |
| 🖥️ **Traspaso a la terminal** | Copia el comando `pi --session` para retomar una sesión en la terminal. Un pi de terminal en la misma sesión muestra en directo la respuesta de pi-web, y `/refresh` trae los mensajes escritos desde el navegador. |
| ⬆️ **Actualizaciones desde la aplicación** | Comprueba si hay una versión nueva y actualiza y reinicia desde el menú de la sesión (escritorio). |
| ⌨️ **Atajos de teclado** | Navegación al estilo Vim, acciones rápidas: [referencia completa →](keyboard-shortcuts.md) |
| 🤖 **Asistente personal** | Convierte pi-web en tu propio asistente de IA que vive en tu ordenador, como OpenClaw o Hermes. [Configúralo →](personal-assistant.md) |
| 🗣️ **Habla con pi-web** | Desde una sesión de pi, di «añade una programación a las 2 a. m., hora de Singapur, para …», «renombra esta sesión», «inicia una sesión en ~/blog y pídele que …», «escribe esto en las notas» o «cambia al modo oscuro» — `/skill:pi-web`. |

---

## Navegación rápida

| Si buscas… | Lee |
|---|---|
| Cómo instalar, configurar y usar pi-web | [install.md](install.md) |
| Usar pi-web como asistente personal | [personal-assistant.md](personal-assistant.md) |
| Referencia de atajos de teclado | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Por qué existe pi-web | [why.md](why.md) |
| Qué viene próximamente | [roadmap.md](roadmap.md) |
| ¿Problemas con la instalación? Deja que tu LLM lo arregle: pégale el enlace a llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| ![Escritorio](../assets/pi-web-desktop-screenshot.png) | ![Móvil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Patrocinar

pi-web está hecho con amor y muchas noches en vela. Pago de mi bolsillo los planes de programación (Claude Code, OpenCode, etc.) para que este proyecto siga avanzando. Si pi-web te ha resultado útil, tu apoyo significaría muchísimo.

**Formas de ayudar:**

- 💰 **[Patrocina en GitHub](https://github.com/sponsors/setkyar)** — ayuda a cubrir las herramientas que hacen esto posible
- ☕ **[Invítame a un café](https://buymeacoffee.com/setkyar)** — cada pequeño aporte ayuda
- ⭐ **Dale una estrella al repositorio** — no cuesta nada y ayuda a que más personas descubran pi-web
- 📢 **Compártelo con amigos y familiares** — si conoces a alguien a quien le encantaría pi-web, házselo llegar

¿No puedes patrocinar? No te preocupes en absoluto: una estrella y compartirlo ayudan muchísimo. Gracias por estar aquí. 🙏

---

¡Feliz programación! 🚀
