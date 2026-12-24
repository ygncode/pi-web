# Bienvenido a pi-web 🖥️

<div align="center">

[English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**¿Pensando en probar pi-web? Anímate — te encantará.**

pi-web es una hermosa interfaz web y PWA para [pi](https://pi.dev) — el agente de programación con IA de código abierto. Te permite navegar, leer y continuar tus sesiones de pi desde cualquier navegador, en cualquier dispositivo, con funciones cuidadosamente pensadas en cada detalle.

**pi-web está hecho para dos tipos de personas:**

- 🧑‍💻 **Para desarrolladores** — que viven en la terminal pero quieren continuar sesiones desde el móvil, pasar el relevo a un servidor remoto o supervisar tareas de larga duración desde cualquier lugar.
- ✨ **Para personas no desarrolladoras** — que solo quieren una hermosa app de IA que funcione. Ábrela, escribe, fluye. Sin terminal, sin SSH, sin confusión. Como las herramientas de IA más fáciles de usar, pero con elección de modelo y libertad de código abierto.

---

## ¿Por qué pi-web?

Ya estás inmerso en el flujo con pi en tu terminal. pi-web mantiene ese impulso cuando te levantas de tu escritorio:

- **Retoma desde cualquier lugar** — continúa una sesión desde tu móvil, tableta u otra computadora. Sin SSH, sin Termius — solo abre tu navegador.
- **Panel multisesión** — inicia trabajo en una sesión mientras ves otra transmitirse. Busca entre proyectos, filtra por rama, encuentra lo que necesitas rápido.
- **Base de código abierto** — pi es totalmente de código abierto y agnóstico de proveedor. No estás atado a un solo modelo o proveedor. pi-web también es de código abierto.
- **Acceso remoto seguro** — autenticación con token integrada para que puedas exponerlo en tu LAN o Tailscale sin preocupaciones.
- **Comparte tu trabajo** — exporta sesiones como instantáneas estáticas o Gists secretos de GitHub con un clic.

> ¿Curioso por la historia detrás? [Lee por qué lo construimos →](why.md)

---

## pi-web como tu espacio de trabajo personal de IA 🏠

pi-web es una PWA (Progressive Web App), así que puedes **instalarla como una app nativa** en tu escritorio, laptop, móvil o tableta — sin necesidad de tienda de apps. En escritorio se abre en su propia ventana sin el marco del navegador, por lo que se ve y se siente como una aplicación de escritorio real.

Piénsalo como **tu propio Claude Cowork** — un espacio de trabajo personal de IA que vive en tu máquina — salvo que es de código abierto y agnóstico de modelo:

- **Tú eres dueño del stack.** Elige cualquier modelo, cambia cuando quieras. Ejecuta uno local y tus datos nunca salen de tu máquina.
- **Las personas no técnicas pueden usarlo.** Configura pi-web en su máquina, muéstrales cómo usarlo una vez y listo. Tus padres, tu pareja, tus amigos no técnicos — sin terminal, sin SSH, solo una interfaz de chat familiar.
- **Una configuración, muchos usuarios.** Instálalo en tu escritorio y comparte tu pantalla, o expónlo en tu red doméstica y deja que los miembros de tu familia lo abran en sus propios dispositivos.

¿Quieres más que programar? Conviértelo en un [asistente personal](personal-assistant.md) dedicado que sabe quién eres y vive en tu máquina — como tu propio OpenClaw o Hermes.

> 💡 **Consejo pro:** Instala pi-web como PWA desde Chrome/Edge (haz clic en el icono de instalación en la barra de direcciones) o Safari (Compartir → Añadir al Dock). Se vuelve indistinguible de una app nativa.

---

## Qué puedes hacer con pi-web

| | |
|---|---|
| 📱 **PWA** | Instala pi-web como una aplicación web progresiva en escritorio, móvil o tableta para una sensación nativa. |
| 🔄 **Continuar sesiones** | Retoma cualquier conversación justo donde la dejaste — texto, imágenes, cambio de modelo, todo desde el navegador. |
| 🆕 **Iniciar nuevas sesiones** | Crea sesiones nuevas para cualquier ruta de proyecto, directamente desde la interfaz web. |
| 📡 **Transmisión en vivo** | Observa cómo las respuestas de pi llegan en tiempo real con una latencia de ~ms. El modo Seguir te mantiene en lo más reciente. |
| 🌲 **Vista de árbol** | Navega por el árbol de mensajes nativo de pi — ve la estructura completa de la conversación, salta a cualquier rama y bifurca desde cualquier punto. |
| 🔀 **Bifurcar sesiones** | Bifurca una sesión desde cualquier mensaje o incluso desde una llamada de herramienta específica — explora diferentes direcciones sin perder tu lugar. |
| 🔍 **Explorar y buscar** | Filtra sesiones entre proyectos, busca por nombre, navega por ramas — tu historial completo de sesiones de un vistazo. |
| 🌿 **Integración con Git** | Ve la rama actual y abre un PR de GitHub directamente desde el visor de sesión. |
| 📝 **Bloc de notas** | Anota notas, tareas pendientes o pensamientos rápidos junto a tus sesiones sin cambiar de app. |
| 💬 **Anotaciones** | Resalta y comenta cualquier parte de una sesión — ideal para revisión de código, comentarios o marcar momentos clave. |
| 🎨 **Temas y personalización** | Cambia entre modo oscuro y claro, ajusta la interfaz a tu gusto — haz que pi-web se sienta *tuyo*. |
| 🌐 **Multilenguaje** | 14 idiomas integrados (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Añade tu propio idioma personalizado desde Ajustes. |
| 🐱 **Bienestar y pomodoro** | Demasiado vibe coding no es saludable. Temporizador pomodoro integrado con un gato compañero y recordatorios de descanso para mantenerte en equilibrio. |
| 📤 **Compartir y exportar** | Descarga JSONL, exporta instantáneas estáticas renderizadas con el aspecto nativo de `pi.dev` de pi, o comparte como Gists privados de GitHub — todo renderizado en el lado del cliente. |
| 🔔 **Sonidos de notificación** | Campanillas de notificación personalizables para eventos de sesión — mantente al tanto incluso cuando pi-web está en otra pestaña. |
| ⌨️ **Atajos de teclado** | Navegación al estilo Vim, acciones rápidas — [referencia completa →](keyboard-shortcuts.md) |
| 🤖 **Asistente personal** | Convierte pi-web en tu propio asistente de IA que vive en tu computadora — como OpenClaw o Hermes. [Configúralo →](personal-assistant.md) |
| 🗣️ **Habla con pi-web** | Desde una sesión de pi, di “añade una programación a las 2am hora de Singapur para…”, “renombra esta sesión”, “inicia una sesión en ~/blog y pídele que…”, “escribe esto en las notas” o “cambia a modo oscuro” — `/skill:pi-web`. |

---

## Navegación rápida

| Si buscas… | Lee |
|---|---|
| Cómo instalar, configurar y usar pi-web | [install.md](install.md) |
| Usar pi-web como asistente personal | [personal-assistant.md](personal-assistant.md) |
| Referencia de atajos de teclado | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Por qué existe pi-web | [why.md](why.md) |
| Lo que viene a continuación | [roadmap.md](roadmap.md) |
| ¿Tienes problemas de instalación? Deja que tu LLM lo arregle — pégale el enlace de llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Capturas de pantalla

| Escritorio | Móvil |
|---|---|
| ![Escritorio](../assets/pi-web-desktop-screenshot.png) | ![Móvil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Patrocinio

pi-web se construye con amor y muchas noches largas. Pago de mi bolsillo los planes de programación (Claude Code, OpenCode, etc.) para mantener este proyecto avanzando. Si pi-web te ha resultado útil, tu apoyo significaría muchísimo.

**Formas de ayudar:**

- 💰 **[Patrocina en GitHub](https://github.com/sponsors/setkyar)** — ayuda a cubrir las herramientas que lo hacen posible
- ☕ **[Invítame un café](https://buymeacoffee.com/setkyar)** — cada pequeña ayuda cuenta
- ⭐ **Dale una estrella al repositorio** — no cuesta nada y ayuda a que más gente descubra pi-web
- 📢 **Comparte con amigos y familia** — si conoces a alguien a quien le encantaría pi-web, envíale el enlace

¿No puedes patrocinar? Sin problema — una estrella y compartir ayudan mucho. Gracias por estar aquí. 🙏

---

¡Feliz programación! 🚀
