# Deja que una IA arregle tu instalación

Si pi-web no funciona, pi u otro agente de programación en ese ordenador suele poder averiguar por qué. Dale este mensaje:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Tiene que ser un agente que pueda ejecutar comandos allí, como el propio pi. Un chat en una web solo puede adivinar.

## Notas para el agente

El usuario instaló pi-web con `pi install npm:@ygncode/pi-web@beta`. Eso ejecuta [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) en Windows. Dile al usuario qué falla y qué quieres hacer para arreglarlo, y espera a que esté de acuerdo antes de cambiar nada. Nunca muestres el valor de `PI_WEB_TOKEN` ni de otras variables del archivo de entorno.

**Lo que tiene una instalación que funciona**

- El programa: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` en una instalación sin pi. `pi-web -version` muestra su versión.
- Un archivo de estado mientras se ejecuta: `~/.pi/agent/pi-web/pi-web-state.json`, con el puerto, el ID del proceso y la dirección de Tailscale.
- Una respuesta en `http://127.0.0.1:31415`. Un HTTP 401 es normal: significa que hay un token configurado.
- La carpeta `~/.pi/agent/sessions`. pi-web termina con un error hasta que pi la haya creado.
- El archivo de entorno `~/.config/pi-web/env`, con `PI_WEB_TOKEN` y un `PATH` que contenga `pi`.

**Cómo se inicia**

| Sistema | Lo inicia | Registro |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | servicio de usuario de systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | clave Run, `~/.config/pi-web/pi-web-start.vbs` | Ninguno |

**Comprobaciones, en este orden**

1. ¿Está en marcha el proceso y qué dicen las últimas líneas del registro?
2. ¿El puerto lo está usando pi-web u otro programa?
3. ¿El servicio encuentra `pi`? Compara el `PATH` del archivo de entorno con `command -v pi`.
4. Si solo fallan las conexiones desde otros dispositivos: ¿funciona `tailscale status`, aparece el puerto en `tailscale serve status` y están activados MagicDNS y HTTPS en `https://login.tailscale.com/admin/dns`? En Linux, `tailscale serve` puede necesitar `sudo tailscale set --operator=$USER`.
5. Si falta un modelo: ¿su inicio de sesión es una variable que solo está en los archivos propios del shell? En ese caso, también tiene que estar en el archivo de entorno.

Al reiniciar pi-web se detienen las ejecuciones que haya iniciado. Si tú eres una de ellas, en lugar de reiniciarlo, dile al usuario que lo haga con `/pi-web restart`.

[Solucionar problemas comunes](troubleshooting.md) tiene las soluciones, y [Opciones, variables y archivos](configuration.md), todas las rutas.
