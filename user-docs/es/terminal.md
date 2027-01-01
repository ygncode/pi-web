# Cambiar entre la terminal y el navegador

pi-web y pi en la terminal usan los mismos archivos de sesión. Puedes empezar en uno y continuar en el otro.

> ¿Buscas un shell dentro de pi-web? Consulta [Usar un terminal en el navegador](browser-terminal.md).

## De la terminal al navegador

Escribe uno de estos comandos en pi:

| Comando | Qué hace |
|---|---|
| `/web` | Abre esta sesión en el navegador. Por SSH, muestra la dirección en su lugar |
| `/remote` | Muestra un código para escanear y abrir esta sesión en [tu móvil](phone.md) |

O abre pi-web y elige la sesión en la barra lateral. Verás los mensajes nuevos de la terminal a medida que lleguen.

## Del navegador a la terminal

Elige **Reanudar en terminal** en el menú de la sesión (**⋯**). Se copia un comando como este, con el ID de la sesión:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Ejecútalo en el ordenador que tiene la sesión, en la carpeta del proyecto.

## La misma sesión en ambos

Puedes dejar una sesión abierta en los dos sitios:

- Cuando la ejecuta pi-web, la terminal muestra la respuesta encima de su cuadro de entrada mientras se escribe. Después, los mensajes también forman parte de la sesión de la terminal.
- Cuando la ejecuta la terminal, pi-web muestra el progreso. Si envías un mensaje desde el navegador, espera en la cola hasta que termine esa ejecución.
- Si envías un mensaje en la terminal mientras pi-web está respondiendo, pi conserva tu texto en el editor y te pide que esperes. Así, ninguno de los dos sobrescribe lo que escribe el otro.

`/refresh` en pi carga manualmente los mensajes del navegador, si alguna vez lo necesitas.

Para desactivar la respuesta en vivo en la terminal, usa **Ajustes → Otras opciones de la máquina → Mostrar las ejecuciones de pi-web en vivo en la terminal**, o inicia pi con `--no-pi-web-live`.

## Gestionar pi-web desde pi

`/pi-web` muestra si pi-web está en ejecución y cuáles son sus direcciones. Tiene estos subcomandos:

| Comando | Qué hace |
|---|---|
| `/pi-web status` | Muestra el estado y las direcciones, con el token |
| `/pi-web start`, `stop`, `restart` | Inicia, detiene o reinicia pi-web |
| `/pi-web install` | Instala el programa si npm no lo hizo, o si es más antiguo que el paquete. [Cuándo lo necesitas](install.md#with-npm-12) |
| `/pi-web update` | Instala la versión más reciente y reinicia, sin preguntar antes |
| `/pi-web uninstall` | Pregunta primero y luego elimina pi-web. [Qué conserva](install.md#uninstall) |
| `/pi-web token` | Muestra el token de acceso |
| `/pi-web set-token TOKEN` | Lo cambia, tras un reinicio |
| `/pi-web version`, `path` | Muestra la versión, o dónde está el programa |
| `/pi-web remote` | Lo mismo que `/remote` |
