# Bienvenido a pi-web 🖥️

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**¿Estás pensando en probar pi-web? Adelante — te va a encantar.**

pi-web es una hermosa interfaz web y PWA para [pi](https://pi.dev) — el agente de programación con IA de código abierto. Te permite explorar, leer y continuar tus sesiones de pi desde cualquier navegador, en cualquier dispositivo, con funciones bien pensadas en cada paso.

**pi-web está hecho para dos tipos de personas:**

- 🧑‍💻 **Para desarrolladores** — que viven en la terminal pero quieren continuar sesiones desde el móvil, pasar el trabajo a un servidor remoto o supervisar tareas largas desde cualquier lugar.
- ✨ **Para no desarrolladores** — que solo quieren una aplicación de IA hermosa que funcione. Ábrela, escribe, fluye. Sin terminal, sin SSH, sin confusión. Como las herramientas de IA más fáciles de usar, pero con elección de modelo y libertad de código abierto.

---

## ¿Por qué pi-web?

Ya estás en pleno flujo con pi en tu terminal. pi-web mantiene ese impulso cuando te alejas del escritorio:

- **Retoma desde cualquier lugar** — continúa una sesión desde tu teléfono, tablet u otra computadora. Sin SSH, sin Termius — solo abre tu navegador.
- **Espacio de trabajo multisesión** — empieza a trabajar en una sesión mientras ves otra en directo. Explora por proyecto, busca por nombre, encuentra lo que necesitas rápido.
- **Base de código abierto** — pi es completamente de código abierto e independiente del proveedor. No estás atado a un solo modelo o proveedor. pi-web también es de código abierto.
- **Acceso remoto seguro** — autenticación con token integrada para que puedas exponerlo en tu LAN o Tailscale sin preocupaciones.
- **Comparte tu trabajo** — comparte una sesión como una instantánea estática en un GitHub Gist secreto, o descárgala como JSONL.

> ¿Curioso por la historia? [Lee por qué lo construimos →](why.md)

---

## pi-web como tu espacio de trabajo personal de IA 🏠

pi-web es una PWA (Progressive Web App), así que puedes **instalarla como una app nativa** en tu escritorio, laptop, teléfono o tablet — sin necesidad de una tienda de apps. En escritorio se abre en su propia ventana sin la interfaz del navegador, así que se ve y se siente como una aplicación de escritorio real.

Piensa en ella como **tu propio Claude Cowork** — un espacio de trabajo personal de IA que vive en tu máquina — excepto que es de código abierto y agnóstico de modelos:

- **El stack es tuyo.** Elige cualquier modelo, cambia cuando quieras. Ejecuta uno local y tus datos nunca salen de tu máquina.
- **Personas no técnicas pueden usarla.** Configura pi-web en su máquina, muéstrales cómo usarla una vez y listo. Tus padres, tu pareja, tus amigos no técnicos — sin terminal, sin SSH, solo una interfaz de chat familiar.
- **Una configuración, muchos usuarios.** Instálala en tu escritorio y comparte tu pantalla, o expónla en tu red doméstica y deja que los miembros de tu familia la abran en sus propios dispositivos.

¿Quieres más que programar? Conviértela en un [asistente personal](personal-assistant.md) dedicado que sabe quién eres y vive en tu máquina — como tu propio OpenClaw o Hermes.

> 💡 **Consejo pro:** Instala pi-web como PWA desde Chrome/Edge (haz clic en el icono de instalación en la barra de direcciones) o Safari (Compartir → Añadir al Dock). Se vuelve indistinguible de una app nativa.

---

## Qué puedes hacer con pi-web

| | |
|---|---|
| 📱 **PWA** | Instala pi-web como Progressive Web App en escritorio, teléfono o tablet para una sensación nativa. |
| 🔄 **Continuar sesiones** | Retoma cualquier conversación justo donde la dejaste — texto, imágenes, cambio de modelo y nivel de pensamiento, todo desde el navegador. |
| 🆕 **Iniciar nuevas sesiones** | Crea sesiones nuevas para cualquier ruta de proyecto, directamente desde la interfaz web. |
| 📡 **Transmisión en vivo** | Mira las respuestas de pi transmitirse en tiempo real con ~ms de latencia. El modo de seguimiento te mantiene atento a lo más reciente. |
| 🎯 **Dirigir y encolar** | Envía un seguimiento mientras pi sigue trabajando para dirigir la respuesta actual, o encola mensajes (con imágenes) para enviarlos cuando termine. Los mensajes encolados se guardan en el servidor, así que se envían aunque cierres el navegador. |
| ⚡ **Comandos de barra y @menciones** | Escribe `/` para elegir una plantilla de prompt o skill, o `@` para autocompletar un archivo o carpeta del proyecto. |
| ❓ **Tarjetas de preguntas** | Cuando pi hace una pregunta de opción múltiple, responde haciendo clic en una opción. |
| 🌲 **Vista de árbol** | Navega el árbol de mensajes nativo de pi en la pestaña Esquema — ve la estructura completa de la conversación, salta a cualquier rama, fíltrala y etiqueta las entradas que quieras encontrar de nuevo. |
| 🔀 **Bifurcar y clonar** | Bifurca una sesión desde cualquier mensaje para explorar una dirección diferente sin perder tu lugar, o clona la sesión completa. |
| 🔍 **Explorar y buscar** | Explora sesiones por proyecto en la barra lateral, busca por nombre o salta con `⌘K` — tu historial completo de sesiones de un vistazo. Elige qué proyectos aparecen desde Gestionar proyectos. |
| 🗄️ **Renombrar, archivar y eliminar** | Renombra una sesión, y archiva o elimina una sesión o un proyecto completo, desde la barra lateral. Las sesiones archivadas permanecen en la sección Archivo hasta que las restaures. |
| 🏷️ **Títulos automáticos** | Las sesiones se nombran solas. Activado por defecto con una heurística integrada gratuita; elige un modelo en Ajustes para títulos más inteligentes. |
| 🌿 **Integración con Git** | Ve y renombra la rama actual, y pide a pi que haga commit y push, abra un PR borrador o lo una — directamente desde el visor de sesión. |
| 🧾 **Revisión de diffs** | Abre el diff de los cambios sin confirmar del árbol de trabajo (dividido o unificado), deja comentarios en las líneas y envía la revisión a pi. |
| 📦 **Artefactos** | Archivos escritos por pi y bloques de código más grandes, recopilados en una pestaña de la barra lateral para leer, copiar o descargar. HTML, SVG y Markdown tienen vista previa. |
| 📝 **Bloc de notas** | Anota ideas, tareas o pensamientos rápidos junto a tus sesiones sin cambiar de aplicación. |
| 💬 **Anotaciones** | Resalta y comenta cualquier parte de una sesión o artefacto, y luego envía tus notas a pi — ideal para revisión de código, comentarios o marcar momentos clave. |
| 🗨️ **btw chats** | Abre un chat flotante lateral para una pregunta rápida sin interrumpir la sesión en la que estás. |
| 📊 **Uso y contexto** | Ve cuán llena está la ventana de contexto desde el compositor, y el desglose de tokens, costo y por modelo de la sesión desde el menú de sesión. |
| 🗓️ **Programaciones** | Ejecuta un prompt con temporizador — cada hora, diariamente, días laborables, semanalmente o con una expresión cron — desde la página `/schedules`. Cada ejecución inicia una nueva sesión. |
| 🎨 **Temas y personalización** | Oscuro, Claro, Nord, Dracula o tu propio tema personalizado. Elige las fuentes de interfaz, contenido y código y sus tamaños, y define si el pensamiento y las llamadas a herramientas se muestran por defecto — haz que pi-web se sienta *tuya*. |
| 🌐 **Multilenguaje** | 14 idiomas integrados (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Añade tu propio idioma personalizado desde Ajustes. |
| 🔌 **Servidores MCP** | Añade, edita, desactiva o elimina tus servidores MCP globales desde Ajustes en lugar de editar `mcp.json` a mano. Las sesiones nuevas recogen el cambio; envía `/reload` en una que ya esté en ejecución. |
| 🐱 **Bienestar y pomodoro** | Demasiado vibe coding no es saludable. Temporizador pomodoro integrado con un gato compañero y recordatorios de descanso para mantenerte equilibrado. |
| 📤 **Compartir y exportar** | Descarga una sesión como JSONL, o comparte una instantánea estática como GitHub Gist secreto con un enlace de vista previa de `pi.dev`. Copia un enlace a cualquier mensaje individual. |
| 🔔 **Notificaciones** | Un sonido y una notificación cuando una respuesta está lista, con una selección de campanillas — mantente al tanto incluso cuando pi-web está en otra pestaña. Sobre HTTPS también obtienes notificaciones push. |
| 🌍 **Acceso remoto** | Accede a pi-web desde cualquier dispositivo de tu tailnet mediante Tailscale HTTPS, protegido por un token. `/remote` en pi muestra un código QR para escanear. |
| 🖥️ **Traspaso a terminal** | Copia el comando `pi --session` para retomar una sesión en la terminal. Un pi de terminal en la misma sesión muestra la respuesta de pi-web transmitiéndose en vivo, y `/refresh` incorpora los mensajes escritos desde el navegador. |
| ⬆️ **Actualizaciones en la app** | Busca una nueva versión y actualiza y reinicia desde el menú de sesión (escritorio). |
| ⌨️ **Atajos de teclado** | Navegación estilo Vim, acciones rápidas — [referencia completa →](keyboard-shortcuts.md) |
| 🤖 **Asistente personal** | Convierte pi-web en tu propio asistente de IA que vive en tu computadora — como OpenClaw o Hermes. [Configúralo →](personal-assistant.md) |
| 🗓️ **Habla con las programaciones** | Desde una sesión de pi, di “añade una programación a las 2am hora de Singapur para …” — `/skill:pi-web-schedule`. |
| 📝 **Habla con notas y ajustes** | “Escribe esto en las notas” (`/skill:pi-web-notes`) o “cambia a modo oscuro” (`/skill:pi-web-settings`). |

---

## Navegación rápida

| Si buscas… | Lee |
|---|---|
| Cómo instalar, configurar y usar pi-web | [install.md](install.md) |
| Usar pi-web como asistente personal | [personal-assistant.md](personal-assistant.md) |
| Referencia de atajos de teclado | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Por qué existe pi-web | [why.md](why.md) |
| Qué viene después | [roadmap.md](roadmap.md) |
| ¿Problemas con la instalación? Deja que tu LLM lo arregle — pega el enlace de llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| ![Escritorio](../assets/pi-web-desktop-screenshot.png) | ![Móvil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Patrocinar

pi-web está hecho con amor y muchas noches largas. Pago de mi bolsillo los planes de programación (Claude Code, OpenCode, etc.) para que este proyecto siga avanzando. Si pi-web te ha sido útil, tu apoyo significaría muchísimo.

**Formas de ayudar:**

- 💰 **[Patrocina en GitHub](https://github.com/sponsors/setkyar)** — ayuda a cubrir las herramientas que hacen esto posible
- ☕ **[Invítame un café](https://buymeacoffee.com/setkyar)** — cada granito ayuda
- ⭐ **Dale una estrella al repo** — no cuesta nada y ayuda a que más personas descubran pi-web
- 📢 **Comparte con amigos y familia** — si conoces a alguien a quien le encantaría pi-web, envíale el enlace

¿No puedes patrocinar? No te preocupes — una estrella y compartirlo ayudan mucho. Gracias por estar aquí. 🙏

---

¡Feliz programación! 🚀
