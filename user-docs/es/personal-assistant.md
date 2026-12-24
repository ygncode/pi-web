# pi-web como tu asistente personal

pi-web no es solo para programar: puedes convertirlo en un **asistente personal de IA** que vive en tu ordenador, como tener tu propio OpenClaw o Hermes.

## Cómo funciona

Creas una carpeta dedicada en tu máquina: ahí es donde vive tu asistente. Dentro, colocas un archivo `APPEND_SYSTEM.md` que define quién es tu asistente, qué sabe y cómo se comporta. pi-web te ofrece una bonita interfaz de chat para hablar con él desde cualquier dispositivo.

## Paso a paso

### 1. Crea la carpeta de tu asistente

Elige una carpeta en tu ordenador. Algo como:

```
~/my-assistant/
```

### 2. Define a tu asistente

Crea un archivo `APPEND_SYSTEM.md` dentro de esa carpeta. Aquí es donde le dices a pi quién es tu asistente:

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi añade esto automáticamente al prompt de sistema de cada conversación, así que tu asistente siempre sabe quién eres y cómo ayudarte.

### 3. Inicia una sesión en esa carpeta

En pi-web, crea una nueva sesión que apunte a `~/my-assistant/` (o como la hayas llamado). Eso es todo: ya estás hablando con tu asistente personal.

### 4. Úsalo desde cualquier lugar

Instala pi-web como PWA en tu teléfono, tableta o portátil. Tu asistente siempre está ahí: pregúntale lo que sea, cuando quieras.

## Ideas para tu asistente

| Rol | Qué poner en APPEND_SYSTEM.md |
|---|---|
| 🧠 **Coach de vida** | Tus objetivos, los hábitos que estás trabajando, preguntas para escribir en tu diario |
| 🏠 **Gestor del hogar** | Formato de la lista de la compra, preferencias de la familia, planificación de comidas |
| 💼 **Compañero de trabajo** | Tu puesto, proyectos actuales, formato de las notas de reuniones, contexto de la empresa |
| 📚 **Compañero de estudio** | Qué estás aprendiendo, estilo de explicación preferido, modo de preguntas tipo test |
| ✍️ **Asistente de redacción** | Tu estilo de escritura, preferencias de tono, formatos que usas habitualmente |

## Añade más contexto

Puedes poner en la carpeta de tu asistente cualquier cosa que ayude a pi a ser más útil:

- `notes/` — archivos de referencia que tu asistente puede leer
- `context.md` — información de fondo sobre tu vida o tu trabajo
- `projects.md` — proyectos actuales y su estado

pi puede leer los archivos de la carpeta, así que cuanto más contexto le des, mejor será.

## Pídele cosas a pi-web

Después de `pi install npm:@ygncode/pi-web@beta`, las sesiones pueden comunicarse con el propio pi-web.
Prueba con:

- “Añade una programación a las 2am, hora de Singapur, para resumir mi bandeja de entrada”
- “Lista mis programaciones de pi-web”
- “Pausa la programación de la bandeja de entrada”
- “Apunta esto en las notas”
- “Cambia pi-web al modo oscuro / desactiva el título automático”
- “Hazme un tema de pi-web que se parezca a Solarized y cambia a él”
- “Cambia el nombre de esta sesión a ‘triaje de la bandeja de entrada’”
- “Inicia una sesión en ~/blog y pídele que redacte la publicación de esta semana”
- “Añade ~/work/api como proyecto”

La skill **/skill:pi-web** incluida hace todo esto a través de la propia API de pi-web, así que
el resultado es el mismo que si lo hicieras en el navegador. Una programación que cree es una
programación real de pi-web (las mismas que editas en `/schedules`). Cada ejecución inicia una sesión
**nueva**, así que las instrucciones tienen que entenderse por sí solas: “resume el correo sin leer de
~/inbox” funciona; “continúa con lo que estábamos haciendo” no.

Las programaciones solo se ejecutan mientras pi-web está en marcha.

---

> 💡 **Consejo:** Empieza con algo sencillo. Solo unas líneas sobre quién eres y cómo quieres que se comporte el asistente. Ve ajustándolo con el tiempo a medida que descubras qué funciona.
