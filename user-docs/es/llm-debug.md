# Deja que una IA arregle tu instalación

Si pi-web no funciona, pi u otro agente de programación en ese ordenador a menudo puede averiguar por qué. Envíale este mensaje:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Tiene que ser un agente que pueda ejecutar comandos allí, como el propio pi. Una web de chat solo puede hacer suposiciones.

## Notas para el agente

El usuario instaló pi-web con `pi install npm:@ygncode/pi-web@beta`. Eso ejecuta [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), o [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) en Windows, pero **no con npm 12**, como se explica más abajo. Dile al usuario qué falla y qué quieres hacer al respecto, y espera a que esté de acuerdo antes de cambiar nada. No muestres nunca el valor de `PI_WEB_TOKEN` ni el de otras variables del archivo de entorno.

**Qué tiene una instalación que funciona**

- El programa: `~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` en una instalación sin pi. `pi-web -version` muestra su versión.
- Un archivo de estado mientras está en marcha: `~/.pi/agent/pi-web/pi-web-state.json`, con el puerto, el ID del proceso y la dirección de Tailscale.
- Una respuesta en `http://127.0.0.1:31415`. Un HTTP 401 es correcto: significa que hay un token configurado. Un HTTP 403 con "runs without a token" en la dirección de Tailscale significa que falta `PI_WEB_TOKEN`.
- La carpeta `~/.pi/agent/sessions`. A partir de la beta.60, pi-web la crea si falta; una versión anterior se cierra con un error hasta que pi la haya creado. Si `PI_CODING_AGENT_DIR` está definida, esa carpeta tiene que existir: pi-web no la crea y se cierra con un error que indica su nombre.
- El archivo de entorno `~/.config/pi-web/env`, con `PI_WEB_TOKEN` y un `PATH` que contenga `pi`.

**Con npm 12, el programa falta o es antiguo**

Comprueba `npm -v`. npm 12 no ejecuta el instalador de un paquete hasta que el usuario lo aprueba, aunque pi diga "Installed". Pide al usuario que escriba `/pi-web install` en pi, en una terminal. Funciona a partir de la beta.49, no hace nada en una sesión del navegador y pregunta antes de reemplazar un programa más antiguo.

Con un paquete de la beta.48 o anterior, estos comandos aprueban esa versión y ejecutan su instalador:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Reinician pi-web si está en marcha. En una instalación con `pi install -l`, usa la carpeta `.pi/npm` del proyecto. Todo esto se ha probado solo en Linux.

**Cómo se inicia**

| Sistema | Lo inicia | Registro |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | servicio de usuario de systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | clave Run del Registro, `~/.config/pi-web/pi-web-start.vbs` | Ninguno |

**Comprobaciones, en este orden**

1. ¿Está el programa y es la versión del paquete? Si no, comprueba si se usa npm 12.
2. ¿Está el proceso en marcha y cuáles son las últimas líneas del registro?
3. ¿El puerto lo usa pi-web u otro programa?
4. ¿Puede el servicio encontrar `pi`? Compara el `PATH` del archivo de entorno con `command -v pi`.
5. Si solo fallan las conexiones desde otros dispositivos: ¿funciona `tailscale status`, aparece el puerto en `tailscale serve status` y están activados MagicDNS y HTTPS en `https://login.tailscale.com/admin/dns`? En Linux, `tailscale serve` puede necesitar `sudo tailscale set --operator=$USER`.
6. Si falta un modelo: ¿su credencial es una variable que solo está en los archivos propios del shell? En ese caso, también tiene que estar en el archivo de entorno.

Al reiniciar pi-web se detienen las ejecuciones que inició. Si tú eres una de ellas, dile al usuario que lo reinicie con `/pi-web restart` en lugar de hacerlo tú.

[Soluciona problemas comunes](troubleshooting.md) contiene las soluciones, y [Opciones, variables y archivos](configuration.md), todas las rutas.
