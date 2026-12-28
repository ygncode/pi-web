# ¿Es seguro usar pi-web?

pi-web se ejecuta en tu ordenador y, por defecto, solo se puede abrir desde él. El riesgo está en lo que controla: **quien pueda abrir tu pi-web puede decirle a pi que ejecute comandos y lea archivos con tus permisos.** Trata su dirección y su Token como una clave SSH.

## Quién puede abrirlo

- pi-web escucha en `127.0.0.1`, al que solo pueden acceder los programas del mismo ordenador.
- Con Tailscale y un token, los dispositivos de tu red de Tailscale también pueden abrirlo, por HTTPS. Sin token, pi-web no publica ninguna dirección allí.
- En cualquier otra dirección se niega a iniciarse sin un token, a menos que lo fuerces con `--insecure`.

El token es el único cerrojo. No hay usuarios separados: todos los que tienen el token ven todas las sesiones y pueden hacerlo todo. Quienes comparten un pi-web comparten el ordenador.

## Cómo mantenerlo seguro

- No pongas pi-web en internet público: nada de redirección de puertos, ni Tailscale Funnel, ni proxy público. No fue diseñado para eso.
- No compartas el código ni el enlace que muestra `/remote`. Contienen el token.
- ¿Perdiste un dispositivo? Cambia el token con `/pi-web set-token`, reinicia pi-web y quita el dispositivo de Tailscale.
- Añade una máquina en [Varias máquinas](machines.md) solo si es tuya.
- Una sesión puede iniciar y dirigir otras, y sus mensajes parecen tuyos. Indica qué cosas necesitan tu aprobación. [Una sesión dirige otras](manage-sessions.md#a-report-is-not-your-approval)
- Para limitar lo que pi puede alcanzar, ejecútalo con un usuario propio, o en un contenedor o una máquina virtual. pi tiene [una página sobre eso](https://pi.dev/docs/latest/security).

## Qué sale de tu ordenador

pi-web no tiene cuentas, ni analítica de uso, ni servidor propio. Existen estas conexiones:

| A | Para qué |
|---|---|
| Tu proveedor de modelos | pi envía tus mensajes y lo que lee para responderlos. Si eliges un modelo para los títulos de las sesiones, recibe el texto con el que le pone nombre a una sesión |
| npm, y GitHub para las notas de la versión | pi-web consulta la versión más reciente cada seis horas |
| GitHub | `gh` busca el pull request de la rama en la que estás |
| El servicio push de tu navegador | Solo con las notificaciones activadas: un breve "Respuesta lista", cifrado, de camino a tu dispositivo |
| Tus otras máquinas | Solo las que añadiste |

Con un modelo que se ejecuta en tu propio ordenador, tus mensajes y archivos no salen de él.

## Qué hace pi-web para protegerte

- Comprueba el token en tiempo constante y lo guarda en una cookie que los scripts de la página no pueden leer.
- Rechaza los cambios que vienen de otros sitios web, también sin token.
- Los archivos HTML de una sesión se muestran en una vista previa dentro de un sandbox. No pueden leer pi-web ni tu token, y no pueden cargar nada desde la red. En Firefox, Safari y versiones antiguas de Chrome y Edge, un script de un archivo así aún puede enviar fuera lo que contiene el propio archivo. Previsualiza solo archivos de confianza.
- Otra máquina puede enviarle datos, pero no páginas ni scripts.

## Informar de un problema

Por favor, no publiques problemas de seguridad en público. Usa el [informe privado de GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

El código es abierto bajo la licencia MIT, así que puedes comprobar todo esto [tú mismo](https://github.com/ygncode/pi-web).
