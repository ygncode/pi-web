# Cambiar entre la terminal y el navegador

pi-web y pi en la terminal usan los mismos archivos de sesión. Puedes empezar en uno y seguir en el otro.

## De la terminal al navegador

Escribe uno de estos comandos en pi:

| Comando | Qué hace |
|---|---|
| `/web` | Abre esta sesión en el navegador. Por SSH, en su lugar muestra la dirección |
| `/remote` | Muestra un código para escanear y abrir esta sesión en [tu móvil](phone.md) |

O abre pi-web y elige la sesión en la barra lateral. Los mensajes nuevos de la terminal aparecen a medida que llegan.

## Del navegador a la terminal

Elige **Reanudar en terminal** en el menú de la sesión (**⋯**). Copia un comando como este, con el ID de la sesión:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Ejecútalo en el ordenador que tiene la sesión, en la carpeta del proyecto.

## La misma sesión en los dos

Puedes dejar una sesión abierta en los dos sitios:

- Cuando la ejecuta pi-web, la terminal muestra la respuesta encima de su cuadro de entrada mientras se escribe. Después, los mensajes también forman parte de la sesión de la terminal.
- Cuando la ejecuta la terminal, pi-web muestra el progreso. Un mensaje que envíes desde el navegador espera en la cola hasta que esa ejecución termine.
- Si envías un mensaje en la terminal mientras pi-web está respondiendo, pi conserva tu texto en el editor y te pide que esperes. Así ninguno de los dos sobrescribe lo del otro.

`/refresh` en pi carga a mano los mensajes del navegador, si alguna vez lo necesitas.

Para desactivar la respuesta en vivo en la terminal, usa **Ajustes → Otras opciones de la máquina → Mostrar las ejecuciones de pi-web en vivo en la terminal**, o inicia pi con `--no-pi-web-live`.

## Gestionar pi-web desde pi

`/pi-web` muestra si pi-web está en ejecución y sus direcciones. Tiene estos subcomandos:

| Comando | Qué hace |
|---|---|
| `/pi-web status` | Muestra el estado y las direcciones, con el token |
| `/pi-web start`, `stop`, `restart` | Inicia, detiene o reinicia pi-web |
| `/pi-web update` | Instala la versión más reciente y reinicia |
| `/pi-web token` | Muestra el token de acceso |
| `/pi-web set-token TOKEN` | Lo cambia, tras un reinicio |
| `/pi-web version`, `path` | Muestra la versión o dónde está el programa |
| `/pi-web remote` | Lo mismo que `/remote` |
