# Bienvenido a pi-web 🖥️

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**¿Estás pensando en probar pi-web? ¡Anímate! Te encantará.**

pi-web es una hermosa interfaz web y PWA para [pi](https://pi.dev), el agente de programación con IA de código abierto. Te permite explorar, leer y continuar tus sesiones de pi desde cualquier navegador y dispositivo, con funciones bien pensadas en cada paso.

**pi-web está hecho para dos tipos de personas:**

- 🧑‍💻 **Para desarrolladores** — que viven en la terminal, pero quieren continuar sesiones desde el móvil, transferirlas a un servidor remoto o supervisar tareas largas desde cualquier lugar.
- ✨ **Para quienes no son desarrolladores** — que solo quieren una bonita app de IA que funcione. Ábrela, escribe y déjate llevar. Sin terminal, sin SSH, sin confusiones. Como las herramientas de IA más fáciles de usar, pero con libertad para elegir modelos y disfrutar del código abierto.

---

## ¿Por qué pi-web?

Ya estás inmerso en el flujo de trabajo con pi en la terminal. pi-web mantiene ese impulso cuando te alejas del escritorio:

- **Continúa desde cualquier lugar** — retoma una sesión desde el móvil, la tableta u otro ordenador. Sin SSH ni Termius: solo abre el navegador.
- **Espacio de trabajo con varias sesiones** — empieza a trabajar en una sesión mientras observas otra. Explora por proyecto, busca por nombre y encuentra rápido lo que necesitas.
- **Base de código abierto** — pi es totalmente de código abierto e independiente del proveedor. No estás atado a un único modelo o proveedor. pi-web también es de código abierto.
- **Acceso remoto seguro** — autenticación con token integrada para que puedas exponerlo en tu LAN o Tailscale sin preocupaciones.
- **Comparte tu trabajo** — comparte una sesión como una instantánea estática en un GitHub Gist secreto o descárgala como JSONL.

> ¿Te interesa conocer la historia? [Lee por qué lo creamos →](why.md)

---

## pi-web como tu espacio de trabajo personal de IA 🏠

pi-web es una PWA (aplicación web progresiva), así que puedes **instalarla como una app nativa** en tu ordenador de escritorio, portátil, móvil o tableta, sin necesidad de una tienda de aplicaciones. En el escritorio se abre en su propia ventana, sin los elementos del navegador, así que parece y se siente como una aplicación de escritorio de verdad.

Piensa en ella como **tu propio Claude Cowork**: un espacio de trabajo personal de IA que vive en tu máquina, pero de código abierto e independiente del modelo:

- **Tú controlas la pila.** Elige cualquier modelo y cámbialo cuando quieras. Ejecuta uno local y tus datos nunca saldrán de tu máquina.
- **Quienes no tienen conocimientos técnicos pueden usarla.** Configura pi-web en su máquina, enséñales a usarla una vez y listo. Tus padres, tu pareja, tus amistades sin perfil técnico: sin terminal, sin SSH, solo una interfaz de chat familiar.
- **Una instalación, muchas personas.** Instálala en tu ordenador y comparte la pantalla, o exponla en tu red doméstica para que tus familiares la abran en sus propios dispositivos.

¿Quieres hacer algo más que programar? Conviértela en un [asistente personal](personal-assistant.md) dedicado que sepa quién eres y viva en tu máquina, como tu propio OpenClaw o Hermes.

> 💡 **Consejo:** Instala pi-web como PWA desde Chrome/Edge (haz clic en el icono de instalación de la barra de direcciones) o Safari (Compartir → Añadir al Dock). Será indistinguible de una app nativa.

---

## Qué puedes hacer con pi-web

| | |
|---|---|
| 📱 **PWA** | Instala pi-web como aplicación web progresiva en tu ordenador, móvil o tableta para disfrutar de una experiencia nativa. |
| 🔄 **Continuar sesiones** | Retoma cualquier conversación justo donde la dejaste: texto, imágenes y cambio de modelo o nivel de razonamiento, todo desde el navegador. |
| 🆕 **Iniciar sesiones nuevas** | Crea sesiones nuevas para cualquier ruta de proyecto directamente desde la interfaz web. |
| 📡 **Transmisión en vivo** | Observa las respuestas de pi en tiempo real, con una latencia de ~ms. El modo de seguimiento te mantiene al día. |
| 🎯 **Guiar y poner en cola** | Envía un mensaje de seguimiento mientras pi sigue trabajando para orientar la respuesta actual, o pon mensajes en cola (con imágenes) para enviarlos cuando termine. Los mensajes en cola se guardan en el servidor, así que se enviarán aunque cierres el navegador. |
| ⚡ **Comandos de barra y @menciones** | Escribe `/` para elegir una plantilla de prompt o una skill, o `@` para autocompletar un archivo o carpeta del proyecto. `/compact` compacta el contexto; añade instrucciones después para indicar qué debe conservar el resumen. |
| ❓ **Tarjetas de preguntas** | Cuando pi haga una pregunta de opción múltiple, respóndela haciendo clic en una opción. |
| 🌲 **Vista de árbol** | Navega por el árbol de mensajes nativo de pi en la pestaña Esquema: consulta toda la estructura de la conversación, salta a cualquier rama, fíltrela y etiqueta las entradas que quieras volver a encontrar. |
| 🔀 **Bifurcar y clonar** | Bifurca una sesión desde cualquier mensaje para explorar otra dirección sin perder tu lugar, o clona la sesión completa. |
| 🔍 **Explorar y buscar** | Explora sesiones por proyecto en la barra lateral, busca por nombre o salta a una con `⌘K`: todo tu historial de sesiones de un vistazo. Elige qué proyectos aparecen desde Gestionar proyectos. |
| 🗄️ **Renombrar, archivar y eliminar** | Renombra una sesión y archiva o elimina una sesión o un proyecto completo desde la barra lateral. Las sesiones archivadas permanecen en la sección Archivo hasta que las restaures. |
| 🏷️ **Títulos automáticos** | Las sesiones se asignan un nombre. Está activado de forma predeterminada con una heurística integrada gratuita; elige un modelo en Configuración para obtener títulos más inteligentes. |
| 🌿 **Integración con Git** | Consulta y renombra la rama actual, y pídele a pi que haga commit y push, abra un PR en borrador o lo fusione, directamente desde el visor de sesiones. |
| 🧾 **Revisión de diferencias** | Abre las diferencias sin confirmar del árbol de trabajo (divididas o unificadas), deja comentarios en las líneas y envía la revisión a pi. |
| 📦 **Artefactos** | Archivos creados por pi y bloques de código grandes, reunidos en una pestaña de la barra lateral para leer, copiar o descargar. HTML, SVG y Markdown tienen vista previa. |
| 📝 **Bloc de notas** | Apunta notas, tareas o ideas rápidas junto a tus sesiones sin cambiar de app. |
| 💬 **Anotaciones** | Resalta y comenta cualquier parte de una sesión o artefacto, y luego envía tus notas a pi: ideal para revisar código, dar comentarios o marcar momentos importantes. |
| 🗨️ **Chats btw** | Abre un chat lateral flotante para hacer una pregunta rápida sin interrumpir la sesión actual. |
| 📊 **Uso y contexto** | Consulta desde el compositor cuánto se ha llenado la ventana de contexto, y el desglose de tokens, coste y modelos de la sesión desde su menú. Haz clic en el indicador de contexto y elige **Compactar contexto** para resumir mensajes antiguos y liberar espacio; pi también lo hace automáticamente cuando el contexto está casi lleno. |
| 🗓️ **Programaciones** | Ejecuta un prompt con un temporizador — cada hora, a diario, entre semana, cada semana o con una expresión cron — desde la página `/schedules`. Cada ejecución inicia una sesión nueva. |
| 🎨 **Temas y personalización** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 o temas propios: añade tantos como quieras desde Configuración, soltando un archivo CSS en una carpeta o pidiéndole a pi que cree uno. Elige las fuentes de la interfaz, el contenido y el código, así como sus tamaños, y configura si el razonamiento y las llamadas a herramientas se muestran de forma predeterminada. Haz que pi-web se sienta *tuya*. |
| 🎉 **Saludos de temporada** | Un breve saludo en Año Nuevo, que aparece una vez y desaparece al cabo de unos segundos. Desactívalo en Configuración → Apariencia. |
| 🌐 **Varios idiomas** | 14 idiomas integrados (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Añade tu propio idioma personalizado desde Configuración. |
| 🔌 **Servidores MCP** | Añade, edita, desactiva o elimina tus servidores MCP globales desde Configuración, sin editar `mcp.json` a mano. Las sesiones nuevas aplican los cambios; envía `/reload` en una sesión que ya esté en marcha. |
| 🐱 **Bienestar y pomodoro** | Programar demasiado no es saludable. Temporizador pomodoro integrado, con un gato acompañante y recordatorios para dormir, para mantener el equilibrio. |
| 📤 **Compartir y exportar** | Descarga una sesión como JSONL o comparte una instantánea estática como GitHub Gist secreto con un enlace de vista previa de `pi.dev`. Copia un enlace a cualquier mensaje individual. |
| 🔔 **Notificaciones** | Recibe un sonido y una notificación cuando haya una respuesta lista, con varios tonos para elegir: mantente al tanto incluso cuando pi-web esté en otra pestaña. Por HTTPS también recibirás notificaciones push. |
| 🌍 **Acceso remoto** | Accede a pi-web desde cualquier dispositivo de tu tailnet mediante Tailscale HTTPS, protegido por un token. `/remote` en pi muestra un código QR para escanear. |
| 🖥️ **Continuar en la terminal** | Copia el comando `pi --session` para retomar una sesión en la terminal. Una instancia de pi en la terminal que use la misma sesión muestra en directo cómo se transmite la respuesta de pi-web, y `/refresh` incorpora los mensajes escritos desde el navegador. |
| ⬆️ **Actualizaciones en la app** | Busca una versión nueva, actualiza y reinicia desde el menú de la sesión (escritorio). |
| ⌨️ **Atajos de teclado** | Navegación al estilo Vim y acciones rápidas: [referencia completa →](keyboard-shortcuts.md) |
| 🤖 **Asistente personal** | Convierte pi-web en tu propio asistente de IA que vive en tu ordenador, como OpenClaw o Hermes. [Configúralo →](personal-assistant.md) |
| 🗣️ **Habla con pi-web** | Desde una sesión de pi, di «añade una programación a las 2 a. m., hora de Singapur, para…», «renombra esta sesión», «inicia una sesión en ~/blog y pídele que…», «escribe esto en las notas» o «cambia al modo oscuro»: `/skill:pi-web`. |

---

## Navegación rápida

| Si buscas… | Lee |
|---|---|
| Cómo instalar, configurar y usar pi-web | [install.md](install.md) |
| Usar pi-web como asistente personal | [personal-assistant.md](personal-assistant.md) |
| Referencia de atajos de teclado | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Por qué existe pi-web | [why.md](why.md) |
| Qué viene después | [roadmap.md](roadmap.md) |
| ¿Problemas con la instalación? Deja que tu LLM lo arregle: pégale el enlace a llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| ![Escritorio](../assets/pi-web-desktop-screenshot.png) | ![Móvil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Patrocina

pi-web está hecho con mucho cariño y muchas noches en vela. Pago de mi bolsillo los planes de programación (Claude Code, OpenCode, etc.) para que este proyecto siga avanzando. Si pi-web te ha resultado útil, tu apoyo significaría muchísimo.

**Formas de ayudar:**

- 💰 **[Patrocinar en GitHub](https://github.com/sponsors/setkyar)** — ayuda a cubrir el coste de las herramientas que lo hacen posible
- ☕ **[Invítame a un café](https://buymeacoffee.com/setkyar)** — cualquier aporte, por pequeño que sea, ayuda
- ⭐ **Dale una estrella al repositorio** — no cuesta nada y ayuda a que más personas descubran pi-web
- 📢 **Compártelo con tus amistades y familiares** — si conoces a alguien a quien le encantaría pi-web, cuéntaselo

¿No puedes patrocinar? No te preocupes: una estrella y compartirlo ayudan mucho. Gracias por estar aquí. 🙏

---

¡Feliz programación! 🚀
