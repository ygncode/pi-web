# Deja que una IA arregle tu instalación

Si pi-web no funciona, pi u otro agente de programación en ese equipo muchas veces puede averiguar por qué. Dale este mensaje:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Tiene que ser un agente que pueda ejecutar comandos en ese equipo, como el propio pi. Un sitio web de chat solo puede adivinar.

## Notas para el agente

El usuario instaló pi-web con `pi install npm:@ygncode/pi-web@beta`. Eso ejecuta [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) en Windows, pero **no con npm 12**, ver más abajo. Dile al usuario qué falla y qué quieres hacer al respecto, y espera su confirmación antes de cambiar nada. Nunca muestres el valor de `PI_WEB_TOKEN` ni el de otras variables del archivo de entorno.

**Qué tiene una instalación que funciona**

- El programa: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` en una instalación sin pi. `pi-web -version` muestra su versión.
- Un archivo de estado mientras se ejecuta: `~/.pi/agent/pi-web/pi-web-state.json`, con el puerto, el ID del proceso y la dirección de Tailscale.
- Una respuesta en `http://127.0.0.1:31415`. HTTP 401 es normal: significa que hay un token configurado.
- La carpeta `~/.pi/agent/sessions`. pi-web termina con un error hasta que pi la crea.
- El archivo de entorno `~/.config/pi-web/env`, con `PI_WEB_TOKEN` y un `PATH` que contenga `pi`.

**Con npm 12, el programa falta o es antiguo**

Comprueba `npm -v`. npm 12 no ejecuta el instalador de un paquete hasta que el usuario lo aprueba, aunque pi diga "Installed". Pide al usuario que escriba `/pi-web install` en pi, en una terminal. Funciona desde beta.49, no hace nada en una sesión del navegador y pregunta antes de reemplazar un programa más antiguo.

Con un paquete beta.48 o anterior, estos comandos aprueban esa versión y ejecutan su instalador:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Reinician pi-web si se está ejecutando. Para una instalación con `pi install -l`, usa la carpeta `.pi/npm` del proyecto. Todo esto se probó solo en Linux.

**Cómo se inicia**

| Del sistema | Lo inicia | Registro |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | servicio de usuario de systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Clave Run, `~/.config/pi-web/pi-web-start.vbs` | Ninguno |

**Comprobaciones, en este orden**

1. ¿Está el programa y es la versión del paquete? Si no, comprueba si hay npm 12.
2. ¿Se está ejecutando el proceso y cuáles son las últimas líneas del registro?
3. ¿El puerto pertenece a pi-web o a otro programa?
4. ¿Encuentra el servicio a `pi`? Compara `PATH` en el archivo de entorno con `command -v pi`.
5. Si solo fallan las conexiones desde otros dispositivos: ¿funciona `tailscale status`, aparece el puerto en `tailscale serve status` y están activados MagicDNS y HTTPS en `https://login.tailscale.com/admin/dns`? En Linux, `tailscale serve` puede necesitar `sudo tailscale set --operator=$USER`.
6. Si falta un modelo: ¿su credencial es una variable que solo está en los archivos propios del shell? Entonces también tiene que estar en el archivo de entorno.

Reiniciar pi-web detiene las ejecuciones que inició. Si eres una de ellas, dile al usuario que lo reinicie con `/pi-web restart`.

[Solución de problemas](troubleshooting.md) tiene las soluciones, y [Opciones, variables y archivos](configuration.md) todas las rutas.
