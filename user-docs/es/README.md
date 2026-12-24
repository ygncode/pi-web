# Bienvenido a pi-web 🖥️

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**¿Pensando en probar pi-web? Adelante: te vas a enamorar.**

pi-web es una elegante interfaz web y PWA para [pi](https://pi.dev), el agente de programación con IA de código abierto. Te permite navegar, leer y continuar tus sesiones de pi desde cualquier navegador, en cualquier dispositivo, con funciones cuidadas en cada detalle.

**pi-web está pensado para dos tipos de personas:**

- 🧑‍💻 **Para desarrolladores** — que viven en la terminal pero quieren continuar sesiones desde el móvil, pasar el trabajo a un servidor remoto o vigilar tareas de larga duración desde cualquier lugar.
- ✨ **Para quienes no programan** — que solo quieren una app de IA bonita que funcione. Ábrela, escribe, disfruta del vibe. Sin terminal, sin SSH, sin complicaciones. Como las herramientas de IA más fáciles de usar, pero con elección de modelo y libertad de código abierto.

---

## ¿Por qué pi-web?

Ya estás en pleno estado de flow con pi en tu terminal. pi-web mantiene ese impulso cuando te alejas de tu escritorio:

- **Retoma desde cualquier lugar** — continúa una sesión desde tu teléfono, tableta u otro ordenador. Sin SSH, sin Termius: solo abre tu navegador.
- **Espacio de trabajo multis sesión** — empieza trabajo en una sesión mientras ves otra transmitir en directo. Navega por proyecto, busca por nombre y encuentra lo que necesitas rápido.
- **Base de código abierto** — pi es totalmente de código abierto y agnóstico de proveedor. No estás atado a un único modelo o proveedor. pi-web también es de código abierto.
- **Acceso remoto seguro** — autenticación por token integrada para que puedas exponerlo en tu LAN o Tailscale sin preocupaciones.
- **Comparte tu trabajo** — comparte una sesión como instantánea estática en un Gist secreto de GitHub, o descárgala como JSONL.

> ¿Curiosidad por la historia? [Lee por qué lo construimos →](why.md)

---

## pi-web como tu espacio de trabajo personal de IA 🏠

pi-web es una PWA (Progressive Web App), así que puedes **instalarla como una app nativa** en tu escritorio, portátil, teléfono o tableta, sin necesidad de tienda de apps. En el escritorio se abre en su propia ventana sin los controles del navegador, así que se ve y se siente como una aplicación de escritorio de verdad.

Piénsalo como **tu propio Claude Cowork** — un espacio de trabajo personal de IA que reside en tu máquina — solo que es de código abierto y agnóstico de modelo:

- **La pila es tuya.** Elige cualquier modelo y cambia cuando quieras. Ejecuta uno local y tus datos nunca salen de tu máquina.
- **Personas no técnicas pueden usarlo.** Configura pi-web en su máquina, enséñales a usarlo una vez y listo. Tus padres, tu pareja, tus amigos no técnicos: sin terminal, sin SSH, solo una interfaz de chat familiar.
- **Una configuración, muchos usuarios.** Instálalo en tu escritorio y comparte tu pantalla, o expónlo en tu red doméstica para que familiares lo abran en sus propios dispositivos.

¿Quieres algo más que programar? Conviértelo en un [asistente personal](personal-assistant.md) dedicado que sepa quién eres y viva en tu máquina, como tu propio OpenClaw o Hermes.

> 💡 **Consejo:** instala pi-web como PWA desde Chrome/Edge (haz clic en el icono de instalación de la barra de direcciones) o Safari (Compartir → Añadir al Dock). Se vuelve indistinguible de una app nativa.

---

## Qué puedes hacer con pi-web

| | |
|---|---|
| 📱 **PWA** | Instala pi-web como Progressive Web App en escritorio, teléfono o tableta para sentirla nativa. |
| 🔄 **Continuar sesiones** | Retoma cualquier conversación justo donde la dejaste: texto, imágenes, cambio de modelo y de nivel de razonamiento, todo desde el navegador. |
| 🆕 **Iniciar sesiones nuevas** | Crea sesiones nuevas sobre cualquier ruta de proyecto, directamente desde la interfaz web. |
| 📡 **Transmisión en directo** | Mira cómo las respuestas de pi llegan en tiempo real con una latencia de ~ms. El modo seguimiento te mantiene fijado en lo último. |
| 🎯 **Dirigir y encolar** | Envía un seguimiento mientras pi sigue trabajando para dirigir la respuesta actual, o encola mensajes (con imágenes) para enviarlos cuando termine. Los mensajes encolados se guardan en el servidor, así que se envían aunque cierres el navegador. |
| ⚡ **Comandos de barra y @menciones** | Escribe `/` para elegir una plantilla de prompt o una skill, o `@` para autocompletar un archivo o carpeta del proyecto. |
| ❓ **Tarjetas de pregunta** | Cuando pi hace una pregunta de opción múltiple, respóndela haciendo clic en una opción. |
| 🌲 **Vista de árbol** | Navega por el árbol de mensajes nativo de pi en la pestaña Esquema: ve la estructura completa de la conversación, salta a cualquier rama, fíltrala y etiqueta las entradas que quieras encontrar de nuevo. |
| 🔀 **Fork y clone** | Haz fork de una sesión desde cualquier mensaje para explorar otra dirección sin perder el lugar, o clona la sesión entera. |
| 🔍 **Navegar y buscar** | Navega por sesiones según el proyecto en la barra lateral, busca por nombre o salta con `⌘K`: todo tu historial de sesiones de un vistazo. Elige qué proyectos aparecen desde Gestionar proyectos. |
| 🗄️ **Renombrar, archivar y eliminar** | Renombra una sesión y archiva o elimina una sesión o un proyecto entero desde la barra lateral. Las sesiones archivadas se quedan en la sección Archivo hasta que las restaures. |
| 🏷️ **Títulos automáticos** | Las sesiones se nombran solas. Activado por defecto con una heurística integrada gratuita; elige un modelo en Ajustes para títulos más inteligentes. |
| 🌿 **Integración con Git** | Ve y renombra la rama actual, y pide a pi que haga commit y push, abra un PR en borrador o lo fusione, directamente desde el visor de sesión. |
| 🧾 **Revisión de diffs** | Abre el diff del árbol de trabajo sin confirmar (dividido o unificado), deja comentarios en las líneas y envía la revisión a pi. |
| 📦 **Artefactos** | Archivos que pi escribió y bloques de código más grandes, reunidos en una pestaña de la barra lateral para leer, copiar o descargar. HTML, SVG y Markdown tienen vista previa. |
| 📝 **Bloc de notas** | Apunta notas, tareas pendientes o ideas rápidas junto a tus sesiones sin cambiar de app. |
| 💬 **Anotaciones** | Resalta y comenta cualquier parte de una sesión o artefacto, y luego envía tus notas a pi: ideal para revisión de código, comentarios o marcar momentos clave. |
| 🗨️ **chats btw** | Abre un chat lateral flotante para una pregunta rápida sin interrumpir la sesión en la que estás. |
| 📊 **Uso y contexto** | Ve desde el compositor cuán llena está la ventana de contexto, y desde el menú de sesión el desglose de tokens, coste y por modelo de la sesión. |
| 🗓️ **Programaciones** | Ejecuta un prompt con temporizador — cada hora, a diario, días laborables, semanalmente o con una expresión cron — desde la página `/schedules`. Cada ejecución inicia una sesión nueva. |
| 🎨 **Temas y personalización** | Oscuro, Claro, Nord, Drácula o tu propio tema personalizado. Elige las fuentes de interfaz, contenido y código y sus tamaños, y decide si el razonamiento y las llamadas a herramientas se muestran por defecto: haz que pi-web se sienta *tuya*. |
| 🌐 **Multiidioma** | 14 idiomas integrados (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Añade tu propio idioma personalizado desde Ajustes. |
| 🔌 **Servidores MCP** | Añade, edita, desactiva o elimina tus servidores MCP globales desde Ajustes en lugar de editar `mcp.json` a mano. Las sesiones nuevas recogen el cambio; envía `/reload` en una que ya esté en marcha. |
| 🐱 **Bienestar y pomodoro** | Demasiado vibe coding no es sano. Temporizador pomodoro integrado con un gato compañero y recordatorios de descanso para mantener el equilibrio. |
| 📤 **Compartir y exportar** | Descarga una sesión como JSONL o comparte una instantánea estática como Gist secreto de GitHub con un enlace de vista previa `pi.dev`. Copia un enlace a cualquier mensaje individual. |
| 🔔 **Notificaciones** | Un sonido y una notificación cuando una respuesta está lista, con variedad de tonos para elegir: mantente al tanto aunque pi-web esté en otra pestaña. Con HTTPS también recibes notificaciones push. |
| 🌍 **Acceso remoto** | Accede a pi-web desde cualquier dispositivo de tu tailnet mediante Tailscale HTTPS, protegido por un token. `/remote` en pi muestra un código QR para escanear. |
| 🖥️ **Traspaso a terminal** | Copia el comando `pi --session` para retomar una sesión en la terminal. Un pi de terminal en la misma sesión muestra la respuesta de pi-web en directo, y `/refresh` incorpora los mensajes escritos desde el navegador. |
| ⬆️ **Actualizaciones desde la app** | Comprueba si hay una versión nueva y actualiza y reinicia desde el menú de sesión (escritorio). |
| ⌨️ **Atajos de teclado** | Navegación al estilo Vim y acciones rápidas — [referencia completa →](keyboard-shortcuts.md) |
| 🤖 **Asistente personal** | Convierte pi-web en tu propio asistente de IA que vive en tu ordenador, como OpenClaw o Hermes. [Configúralo →](personal-assistant.md) |
| 🗣️ **Habla con pi-web** | Desde una sesión de pi, di “añade una programación a las 2am hora de Singapur para…”, “renombra esta sesión”, “inicia una sesión en ~/blog y pídele que…”, “escribe esto en las notas” o “cambia al modo oscuro” — `/skill:pi-web`. |

---

## Navegación rápida

| Si buscas… | Lee |
|---|---|
| Cómo instalar, configurar y usar pi-web | [install.md](install.md) |
| Usar pi-web como asistente personal | [personal-assistant.md](personal-assistant.md) |
| Referencia de atajos de teclado | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Por qué existe pi-web | [why.md](why.md) |
| Qué viene después | [roadmap.md](roadmap.md) |
| ¿Problemas de instalación? Deja que tu LLM lo arregle: pégale el enlace a llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| ![Escritorio](../assets/pi-web-desktop-screenshot.png) | ![Móvil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Patrocina

pi-web está hecho con cariño y muchas noches largas. Pago de mi bolsillo los planes de programación (Claude Code, OpenCode, etc.) para que este proyecto siga adelante. Si pi-web te ha sido útil, tu apoyo significaría muchísimo.

**Formas de ayudar:**

- 💰 **[Patrocina en GitHub](https://github.com/sponsors/setkyar)** — ayuda a cubrir las herramientas que lo hacen posible
- ☕ **[Invítame a un café](https://buymeacoffee.com/setkyar)** — cada granito cuenta
- ⭐ **Dale una estrella al repo** — no cuesta nada y ayuda a que más gente descubra pi-web
- 📢 **Comparte con amigos y familia** — si conoces a alguien a quien le encantaría pi-web, envíalo

¿No puedes patrocinar? Sin problema: una estrella y compartirlo ayudan mucho. Gracias por estar aquí. 🙏

---

¡Feliz código! 🚀
