# Te damos la bienvenida a pi-web 🖥️

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**¿Estás pensando en probar pi-web? Adelante: te vas a enamorar.**

pi-web es una bonita interfaz web y PWA para [pi](https://pi.dev), el agente de programación con IA de código abierto. Te permite explorar, leer y continuar tus sesiones de pi desde cualquier navegador y en cualquier dispositivo, con funciones bien pensadas en cada paso.

**pi-web está pensado para dos tipos de personas:**

- 🧑‍💻 **Para desarrolladores**, que viven en la terminal pero quieren continuar sesiones desde el móvil, pasarlas a un servidor remoto o vigilar tareas de larga duración desde cualquier lugar.
- ✨ **Para quienes no desarrollan**, y solo quieren una app de IA bonita que funcione. Ábrela, escribe y déjate llevar. Sin terminal, sin SSH, sin líos. Como las herramientas de IA más fáciles de usar, pero con libertad para elegir modelo y las ventajas del código abierto.

---

## ¿Por qué pi-web?

Ya estás en plena concentración con pi en tu terminal. pi-web mantiene ese impulso cuando te alejas del escritorio:

- **Retoma desde cualquier lugar**: continúa una sesión desde tu teléfono, tableta u otro ordenador. Sin SSH y sin Termius: solo abre el navegador.
- **Espacio de trabajo multisesión**: pon en marcha una tarea en una sesión mientras observas cómo avanza otra. Explora por proyecto, busca por nombre y encuentra rápido lo que necesitas.
- **Base de código abierto**: pi es totalmente de código abierto e independiente del proveedor. No quedas atado a un único modelo ni a una sola empresa. pi-web también es de código abierto.
- **Acceso remoto seguro**: autenticación por token integrada para que puedas exponerlo en tu red local o en Tailscale sin preocupaciones.
- **Comparte tu trabajo**: comparte una sesión como instantánea estática en un Gist secreto de GitHub, o descárgala como JSONL.

> ¿Te pica la curiosidad por la historia? [Lee por qué lo creamos →](why.md)

---

## pi-web como tu espacio de trabajo personal con IA 🏠

pi-web es una PWA (Progressive Web App), así que puedes **instalarlo como una app nativa** en tu ordenador de sobremesa, portátil, teléfono o tableta, sin necesidad de ninguna tienda de aplicaciones. En el escritorio se abre en su propia ventana, sin los controles del navegador, así que se ve y se siente como una auténtica aplicación de escritorio.

Piensa en él como **tu propio Claude Cowork** (un espacio de trabajo personal con IA que vive en tu máquina), solo que es de código abierto y no depende de ningún modelo concreto:

- **Todo el sistema es tuyo.** Elige cualquier modelo y cámbialo cuando quieras. Ejecuta uno local y tus datos nunca saldrán de tu máquina.
- **Personas sin conocimientos técnicos pueden usarlo.** Configura pi-web en su máquina, enséñales una vez a usarlo y listo. Tus padres, tu pareja, tus amigos no técnicos: sin terminal, sin SSH, solo una interfaz de chat que ya les resulta familiar.
- **Una instalación, muchos usuarios.** Instálalo en tu ordenador y comparte tu pantalla, o exponlo en tu red doméstica y deja que tu familia lo abra en sus propios dispositivos.

¿Quieres algo más que programar? Conviértelo en un [asistente personal](personal-assistant.md) dedicado que sabe quién eres y vive en tu máquina, como tu propio OpenClaw o Hermes.

> 💡 **Consejo:** Instala pi-web como PWA desde Chrome/Edge (haz clic en el icono de instalación de la barra de direcciones) o desde Safari (Compartir → Añadir al Dock). Será imposible distinguirlo de una app nativa.

---

## Qué puedes hacer con pi-web

| | |
|---|---|
| 📱 **PWA** | Instala pi-web como Progressive Web App en el ordenador, el teléfono o la tableta para que se sienta como una app nativa. |
| 🔄 **Continuar sesiones** | Retoma cualquier conversación justo donde la dejaste (texto, imágenes, cambio de modelo y de nivel de razonamiento), todo desde el navegador. |
| 🆕 **Iniciar sesiones nuevas** | Crea sesiones nuevas en la ruta de cualquier proyecto, directamente desde la interfaz web. |
| 📡 **Transmisión en directo** | Mira cómo llegan las respuestas de pi en tiempo real con una latencia de ~ms. El modo de seguimiento te mantiene siempre en lo más reciente. |
| 🎯 **Redirigir y encolar** | Envía un mensaje mientras pi sigue trabajando para redirigir la respuesta actual, o pon mensajes en cola (con imágenes) para enviarlos cuando termine. Los mensajes en cola se guardan en el servidor, así que se envían aunque cierres el navegador. |
| ⚡ **Comandos de barra y @menciones** | Escribe `/` para elegir una plantilla de prompt o una skill, o `@` para autocompletar un archivo o una carpeta del proyecto. |
| ❓ **Tarjetas de preguntas** | Cuando pi haga una pregunta de opción múltiple, respóndela haciendo clic en una opción. |
| 🌲 **Vista de árbol** | Navega por el árbol de mensajes nativo de pi en la pestaña Outline: consulta toda la estructura de la conversación, salta a cualquier rama, fíltrala y etiqueta las entradas que quieras volver a encontrar. |
| 🔀 **Bifurcar y clonar** | Bifurca una sesión desde cualquier mensaje para explorar otra dirección sin perder tu posición, o clona la sesión entera. |
| 🔍 **Explorar y buscar** | Explora las sesiones por proyecto en la barra lateral, busca por nombre o salta con `⌘K`: todo tu historial de sesiones de un vistazo. Elige qué proyectos aparecen desde Manage Projects. |
| 🗄️ **Renombrar, archivar y eliminar** | Renombra una sesión, y archiva o elimina una sesión o un proyecto entero desde la barra lateral. Las sesiones archivadas permanecen en la sección Archive hasta que las restaures. |
| 🏷️ **Títulos automáticos** | Las sesiones se ponen nombre solas. Activado de forma predeterminada con una heurística integrada y gratuita; elige un modelo en Settings para obtener títulos más inteligentes. |
| 🌿 **Integración con Git** | Consulta y renombra la rama actual, y pide a pi que haga commit y push, abra un PR en borrador o lo fusione, directamente desde el visor de sesiones. |
| 🧾 **Revisión de diffs** | Abre el diff de los cambios sin confirmar del árbol de trabajo (dividido o unificado), deja comentarios en las líneas y envía la revisión a pi. |
| 📦 **Artefactos** | Los archivos que pi ha escrito y los bloques de código más grandes, reunidos en una pestaña de la barra lateral para leerlos, copiarlos o descargarlos. HTML, SVG y Markdown tienen vista previa. |
| 📝 **Bloc de notas** | Apunta notas, tareas pendientes o ideas rápidas junto a tus sesiones sin cambiar de aplicación. |
| 💬 **Anotaciones** | Resalta y comenta cualquier parte de una sesión o artefacto y envía tus notas a pi: ideal para revisar código, dar feedback o marcar momentos clave. |
| 🗨️ **Chats btw** | Abre un chat lateral flotante para una pregunta rápida sin interrumpir la sesión en la que estás. |
| 📊 **Uso y contexto** | Consulta desde el cuadro de redacción lo llena que está la ventana de contexto, y desde el menú de la sesión los tokens, el coste y el desglose por modelo de la sesión. |
| 🗓️ **Programaciones** | Ejecuta un prompt de forma programada (cada hora, a diario, en días laborables, cada semana o con una expresión cron) desde la página `/schedules`. Cada ejecución inicia una sesión nueva. |
| 🎨 **Temas y personalización** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 o tus propios temas: añade tantos como quieras desde Settings, dejando un archivo CSS en una carpeta o pidiéndole a pi que cree uno. Elige las fuentes de la interfaz, del contenido y del código y sus tamaños, y define si el razonamiento y las llamadas a herramientas se muestran de forma predeterminada: haz que pi-web se sienta *tuyo*. |
| 🌐 **Multilingüe** | 14 idiomas integrados (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Añade tu propio idioma personalizado desde Settings. |
| 🔌 **Servidores MCP** | Añade, edita, desactiva o elimina tus servidores MCP globales desde Settings en lugar de editar `mcp.json` a mano. Las sesiones nuevas aplican el cambio; envía `/reload` en una que ya esté en ejecución. |
| 🐱 **Bienestar y pomodoro** | Demasiado vibe coding no es sano. Temporizador pomodoro integrado con un gato de compañía y recordatorios para dormir que te ayudan a mantener el equilibrio. |
| 📤 **Compartir y exportar** | Descarga una sesión como JSONL, o comparte una instantánea estática como Gist secreto de GitHub con un enlace de vista previa en `pi.dev`. Copia el enlace a cualquier mensaje concreto. |
| 🔔 **Notificaciones** | Un sonido y una notificación cuando hay una respuesta lista, con varios tonos para elegir: mantente al tanto aunque pi-web esté en otra pestaña. Con HTTPS también recibes notificaciones push. |
| 🌍 **Acceso remoto** | Accede a pi-web desde cualquier dispositivo de tu tailnet mediante HTTPS de Tailscale, protegido con un token. `/remote` en pi muestra un código QR para escanear. |
| 🖥️ **Traspaso a la terminal** | Copia el comando `pi --session` para retomar una sesión en la terminal. Un pi en la terminal sobre la misma sesión muestra en directo la respuesta de pi-web, y `/refresh` trae los mensajes escritos desde el navegador. |
| ⬆️ **Actualizaciones desde la app** | Comprueba si hay una versión nueva, actualiza y reinicia desde el menú de la sesión (escritorio). |
| ⌨️ **Atajos de teclado** | Navegación al estilo Vim y acciones rápidas: [referencia completa →](keyboard-shortcuts.md) |
| 🤖 **Asistente personal** | Convierte pi-web en tu propio asistente de IA que vive en tu ordenador, como OpenClaw o Hermes. [Configúralo →](personal-assistant.md) |
| 🗣️ **Habla con pi-web** | Desde una sesión de pi, di “añade una programación a las 2 a. m. hora de Singapur para …”, “renombra esta sesión”, “inicia una sesión en ~/blog y pídele que …”, “escribe esto en las notas” o “cambia al modo oscuro” — `/skill:pi-web`. |

---

## Navegación rápida

| Si buscas… | Lee |
|---|---|
| Cómo instalar, configurar y usar pi-web | [install.md](install.md) |
| Usar pi-web como asistente personal | [personal-assistant.md](personal-assistant.md) |
| Referencia de atajos de teclado | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Por qué existe pi-web | [why.md](why.md) |
| Lo que está por venir | [roadmap.md](roadmap.md) |
| ¿Problemas con la instalación? Deja que tu LLM lo arregle: pásale el enlace a llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| ![Escritorio](../assets/pi-web-desktop-screenshot.png) | ![Móvil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Patrocina

pi-web está hecho con cariño y muchas noches en vela. Pago de mi bolsillo los planes de programación (Claude Code, OpenCode, etc.) para que este proyecto siga avanzando. Si pi-web te ha resultado útil, tu apoyo significaría muchísimo.

**Formas de ayudar:**

- 💰 **[Patrocina en GitHub](https://github.com/sponsors/setkyar)**: ayuda a cubrir las herramientas que hacen esto posible
- ☕ **[Invítame a un café](https://buymeacoffee.com/setkyar)**: cualquier aportación, por pequeña que sea, ayuda
- ⭐ **Dale una estrella al repositorio**: no cuesta nada y ayuda a que más gente descubra pi-web
- 📢 **Compártelo con amigos y familia**: si conoces a alguien a quien le encantaría pi-web, envíaselo

¿No puedes patrocinar? No pasa nada: una estrella y compartirlo ayudan muchísimo. Gracias por estar aquí. 🙏

---

¡Feliz programación! 🚀
