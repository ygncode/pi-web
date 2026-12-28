# Convierte a pi en tu asistente personal

pi puede hacer más que escribir código. Dale una carpeta propia y una descripción de su trabajo, y tendrás un asistente que se ejecuta en tu ordenador, usa el modelo que tú elijas y funciona desde tu móvil.

## Configúralo

### 1. Crea una carpeta

```bash
mkdir ~/assistant
```

### 2. Describe tu asistente

Crea en esa carpeta un archivo llamado `AGENTS.md`. pi lo lee al principio de cada sesión que se inicie allí.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Inicia una sesión allí

En pi-web, abre **Gestionar proyectos**, escribe `~/assistant` en **Registrar una carpeta** y elige **Añadir**. Después abre el menú que está junto a la carpeta en la barra lateral, elige **Nueva** y saluda.

### 4. Llévalo en el móvil

Configura [pi-web en tu móvil](phone.md) y añádelo a la pantalla de inicio.

> **¿Usas `APPEND_SYSTEM.md`?** Las versiones anteriores de esta página decían que pusieras ese archivo en la carpeta. pi no lo lee ahí. Cámbiale el nombre a `AGENTS.md`. Si quieres que el texto vaya en el propio prompt del sistema, mueve el archivo a `.pi/APPEND_SYSTEM.md`, abre pi una vez en esa carpeta desde una terminal y escribe `/trust`: pi ignora ese archivo en una carpeta en la que no hayas confiado.

## Dale algo que saber

Todo lo que haya en la carpeta puede servir: notas, listas, documentos. pi abre los archivos cuando los necesita. Menciona los importantes en `AGENTS.md`, para que sepa que están ahí.

| Asistente para | Qué conviene poner en la carpeta |
|---|---|
| Planificar | Tareas, citas, objetivos |
| La casa | Lista de la compra, lo que le gusta comer a cada uno, manuales |
| Estudiar | Apuntes, una lista de temas, cómo te gusta que te expliquen las cosas |
| Escribir | Textos de los que te sientas orgulloso, notas sobre tu estilo |

Para conectarlo a un calendario o a otro servicio, añade un [servidor MCP](models-and-mcp.md#add-an-mcp-server).

## Deja que trabaje por su cuenta

Usa una [programación](schedules.md) para las cosas que se repiten:

> Cada día de lunes a viernes a las 7:00, lee tasks.md y calendar.md y dime qué es lo importante hoy.

Una programación inicia cada vez una sesión nueva. Lo que el asistente deba recordar tiene que estar en un archivo.

## Deja que gestione pi-web

Puedes pedírselo con tus propias palabras:

- «Recuérdame todos los viernes a las cinco que escriba mi informe.»
- «Inicia una sesión en ~/blog y pídele que redacte la entrada de esta semana.»
- «Apunta esto en las notas.»
- «Pon pi-web en modo oscuro.»

[Más sobre lo que puede hacer](pi-web-ctl.md)

## Qué debes tener en cuenta

- El asistente tiene los mismos permisos que tu usuario en ese ordenador. No está limitado a su carpeta.
- Tus mensajes y los archivos que lee se envían al proveedor del modelo que hayas elegido. Con un modelo en tu propio ordenador, se quedan allí.
