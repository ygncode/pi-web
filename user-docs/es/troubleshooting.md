# Solucionar problemas comunes

Empieza con este comando en pi. Muestra si pi-web está en marcha y cuáles son sus direcciones:

```text
/pi-web status
```

El registro suele indicar la causa:

| Sistema | Registro |
|---|---|
| macOS | `/tmp/pi-web.error.log` y `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Ninguno. Inicia `~/.pi/agent/bin/pi-web.exe` en una terminal para ver los mensajes |

## La página no se abre

- **pi-web no está en marcha:** escribe `/pi-web start`.
- **"sessions directory not found":** pi todavía no ha guardado ninguna sesión en este ordenador. Inicia `pi`, envía un mensaje y vuelve a iniciar pi-web.
- **Otro programa usa el puerto 31415:** [cambia el puerto](configuration.md#change-the-port).

## Pide un token

Escribe `/pi-web token` en pi e introduce lo que muestra. El instalador crea un token para que otros dispositivos puedan conectarse.

## Un gato tapa la página

Es el Guardián gato, que te recuerda hacer pausas y dormir. pi sigue trabajando. Desactívalo o cambia los horarios en **Ajustes → Guardián gato**. El gato tapa solo las sesiones, así que puedes abrir directamente `http://127.0.0.1:31415/settings?section=catGatekeeper`. O ejecuta:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mi teléfono no puede abrir la dirección

1. ¿Tailscale está encendido y conectado en los dos dispositivos?
2. Ejecuta `tailscale serve status` en una terminal del ordenador. ¿Aparece el puerto 31415? Si no, escribe `/pi-web restart` en pi y vuelve a mirar. La dirección que muestra `/pi-web status` no basta para demostrar que funciona.
3. ¿Sigue sin abrirse? Comprueba que MagicDNS y HTTPS estén activados en los [ajustes de Tailscale](https://login.tailscale.com/admin/dns).
4. En Linux, ejecuta una vez `sudo tailscale set --operator=$USER` y reinicia pi-web.
5. ¿El ordenador está encendido y despierto?

## No llegan las notificaciones

- ¿Está activado **Ajustes → Notificaciones** y has permitido las notificaciones en el navegador?
- Un teléfono necesita la dirección HTTPS de Tailscale. En un iPhone o iPad, pi-web además tiene que estar en la pantalla de inicio.
- Mientras estás viendo pi-web, suena un aviso pero no aparece ninguna notificación.

## Falta un modelo

Si funciona en pi en la terminal pero no en pi-web, lo más probable es que su credencial sea una variable en `~/.zshrc` o `~/.bashrc`. Un pi-web que se inicia al iniciar sesión no lee esos archivos. Pon la variable también en `~/.config/pi-web/env`, por ejemplo:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Después escribe `/pi-web restart` en pi. Esto detiene las ejecuciones que pi-web inició. Si más adelante cambias la variable, cámbiala en los dos sitios.

## Puedo leer una sesión pero no escribir en ella

La carpeta de la sesión ya no existe, así que pi no puede trabajar allí. Vuelve a crear la carpeta para continuar la sesión.

## Falta una sesión

- Puede que su proyecto esté oculto: abre **Gestionar proyectos** y mira el filtro.
- Puede estar en **Archivar**, al final de la barra lateral.
- Si guardas las sesiones en otro lugar, consulta [Environment file](configuration.md#environment-file).

## La tercera pestaña no carga

Con `http://127.0.0.1`, el navegador abre solo unas pocas conexiones a la vez y cada pestaña ocupa algunas. Cierra una pestaña o usa la dirección HTTPS de Tailscale, que no tiene este límite.

## Falta pi-web o está desactualizado después de instalar

pi dice "Installed", pero no hay pi-web, o sigue la versión antigua después de actualizar. npm 12 no ejecuta el instalador de un paquete hasta que lo apruebes. Inicia pi en una terminal y escribe:

```text
/pi-web install
```

Si ese comando no se reconoce, tu paquete es beta.48 o anterior. [Usa estos comandos en su lugar](install.md#with-npm-12)

## Una actualización falla con "this pi-web runs from"

pi-web solo puede actualizar el programa que venía con el paquete de pi. El tuyo se instaló de otra forma, por ejemplo con el script para instalar sin pi. Actualízalo de la misma forma: [ejecuta el script otra vez](install.md#install-without-the-pi-package).

## La instalación falla con ENOTEMPTY

npm dejó carpetas de un intento anterior. Bórralas e instala de nuevo:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Otro problema

Haz que [una IA lo revise](llm-debug.md), pregunta en el [grupo de Telegram](https://t.me/+NJvFOTTa0wNjNTc9) o [abre una incidencia](https://github.com/ygncode/pi-web/issues) con tu versión (`/pi-web version`), tu sistema y las líneas del registro.
