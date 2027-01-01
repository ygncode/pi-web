# Deja que una IA arregle tu instalación

Si pi-web no funciona, pi u otro agente de programación en ese ordenador a menudo puede averiguar por qué. Envíale este mensaje:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Tiene que ser un agente que pueda ejecutar comandos allí, como el propio pi. Un chat en una web solo puede hacer suposiciones.

## Notas para el agente

El usuario instaló pi-web con `pi install npm:@ygncode/pi-web@beta`. Eso ejecuta [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) en Windows, pero **no con npm 12**, mira más abajo. Explica al usuario qué falla y qué quieres hacer para arreglarlo, y espera a que esté de acuerdo antes de cambiar nada. No muestres nunca el valor de `PI_WEB_TOKEN` ni el de otras variables del archivo de entorno.

**Qué tiene una instalación que funciona**

- El programa: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` si el script de instalación lo puso ahí antes de enero de 2027. `pi-web -version` muestra su versión.
- Un archivo de estado mientras está en marcha: `~/.pi/agent/pi-web/pi-web-state.json`, con el puerto, el ID del proceso y la dirección de Tailscale.
- Una respuesta en `http://127.0.0.1:31415`. HTTP 401 es normal: significa que hay un token configurado. HTTP 403 con "runs without a token" en la dirección de Tailscale significa que falta `PI_WEB_TOKEN`.
- La carpeta `~/.pi/agent/sessions`. A partir de beta.60, pi-web la crea si no existe; una versión anterior se cierra con un error hasta que pi la haya creado. Si `PI_CODING_AGENT_DIR` está definida, esa carpeta tiene que existir: pi-web no la crea y se cierra con un error que la nombra.
- El archivo de entorno `~/.config/pi-web/env`, con `PI_WEB_TOKEN` y un `PATH` que contenga `pi`.

**Con npm 12, el programa falta o es antiguo**

Comprueba `npm -v`. npm 12 no ejecuta el instalador de un paquete hasta que el usuario lo aprueba, aunque pi diga "Installed". Pide al usuario que escriba `/pi-web install` en pi en una terminal. Funciona a partir de beta.49, no hace nada en una sesión del navegador y pregunta antes de sustituir un programa más antiguo.

Con un paquete de beta.48 o anterior, estos comandos aprueban esa versión y ejecutan su instalador:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Reinician pi-web si está en marcha. Para una instalación con `pi install -l`, usa la carpeta `.pi/npm` del proyecto. Todo esto se ha probado solo en Linux.

**Cómo se inicia**

| Sistema | Lo inicia | Registro |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | servicio de usuario de systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | clave Run del registro, `~/.config/pi-web/pi-web-start.vbs` | Ninguno |

**Comprobaciones, en este orden**

1. ¿Está el programa y es de la misma versión que el paquete? Si no, comprueba si se trata de npm 12.
2. ¿Está el proceso en marcha y qué dicen las últimas líneas del registro?
3. ¿El puerto lo está usando pi-web u otro programa?
4. ¿El servicio puede encontrar `pi`? Compara el `PATH` del archivo de entorno con `command -v pi`.
5. Si solo fallan las conexiones desde otros dispositivos: ¿funciona `tailscale status`, aparece el puerto en `tailscale serve status` y están activados MagicDNS y HTTPS en `https://login.tailscale.com/admin/dns`? En Linux, `tailscale serve` puede necesitar `sudo tailscale set --operator=$USER`.
6. Si falta un modelo: ¿su credencial es una variable que solo está en los archivos propios del shell? En ese caso, también tiene que estar en el archivo de entorno.

Al reiniciar pi-web se detienen las ejecuciones que haya iniciado. Si tú eres una de ellas, pide al usuario que lo reinicie con `/pi-web restart` en lugar de hacerlo tú.

[Solucionar problemas comunes](troubleshooting.md) tiene las soluciones, y [Opciones, variables y archivos](configuration.md), todas las rutas.
