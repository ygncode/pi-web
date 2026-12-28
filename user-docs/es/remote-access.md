# Abrir pi-web desde otro dispositivo

pi-web solo escucha en tu propio ordenador. Para abrirlo desde otro sitio, usa una de estas opciones:

| Opción | Ideal para | HTTPS | Notificaciones en el móvil |
|---|---|---|---|
| [Tailscale](#tailscale) (recomendado) | Tus propios dispositivos, en cualquier parte | Sí | Sí |
| [La red de tu casa u oficina](#your-local-network) | Un vistazo rápido desde la habitación de al lado | No | No |
| [Túnel SSH](#ssh-tunnel) | Un servidor al que ya accedes por SSH | No | No |

> Quien pueda abrir pi-web puede hacer que pi ejecute comandos en ese ordenador. Mantén el token en secreto y no expongas pi-web a la internet pública. [Más sobre seguridad](security.md)

## Tailscale

[Tailscale](https://tailscale.com) conecta tus dispositivos en una red privada. pi-web usa **Tailscale Serve** para obtener allí una dirección HTTPS que solo pueden abrir los dispositivos de tu red.

1. Instala Tailscale en los dos dispositivos e inicia sesión.
2. En los [ajustes de DNS de la consola de administración](https://login.tailscale.com/admin/dns), activa MagicDNS y HTTPS Certificates.
3. En pi, escribe `/pi-web restart`.
4. Escribe `/remote` para obtener un código que escanear, o `/pi-web status` para ver la dirección.
5. Si la dirección no se abre, ejecuta `tailscale serve status` en una terminal. Tiene que aparecer el puerto 31415. Si no aparece, falta alguno de los pasos anteriores.

La dirección tiene este aspecto: `https://your-computer.your-network.ts.net:31415`. pi-web la configura en cada arranque, siempre que Tailscale esté en marcha y haya un token definido. El instalador crea un token por ti.

**En macOS**, abre la aplicación de Tailscale, aprueba lo que te pida e inicia sesión antes de reiniciar pi-web.

**En Linux**, `tailscale serve` puede necesitar permisos. Dáselos a tu usuario una sola vez:

```bash
sudo tailscale set --operator=$USER
```

**¿El puerto está ocupado?** Si Tailscale ya sirve otra cosa en el puerto 31415, pi-web no la toca y lo indica en su registro. [Cambia el puerto de pi-web](configuration.md#change-the-port).

## Tu red local

Arranca pi-web en la dirección que tiene tu ordenador en la red, con un token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Después, abre `http://192.168.1.50:31415` en el otro dispositivo e introduce el token.

- Sin token, pi-web se niega a arrancar en una dirección así. `--insecure` desactiva esa comprobación. En ese caso, cualquiera en la red puede ejecutar comandos en tu ordenador, así que úsalo solo para pruebas.
- La conexión no está cifrada. Haz esto solo en una red en la que confíes.
- Antes, detén con `/pi-web stop` el pi-web que se ejecuta en segundo plano.

## Túnel SSH

Si puedes acceder a un ordenador por SSH, no necesitas nada más:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Mientras esa conexión esté abierta, `http://127.0.0.1:31415` en tu ordenador muestra el pi-web del servidor. Si ejecutas pi-web en ambos, usa otro número como primer puerto, por ejemplo `-L 31500:127.0.0.1:31415`.

## El token de acceso

El token está en `~/.config/pi-web/env` como `PI_WEB_TOKEN`.

| En pi | Qué hace |
|---|---|
| `/pi-web token` | Muestra el token |
| `/pi-web set-token NEW` | Lo cambia. Después, ejecuta `/pi-web restart` |

El navegador pide el token una vez y lo recuerda durante 30 días. Cuando lo cambies, todos los dispositivos tendrán que introducir el nuevo. Así es también como impides que un móvil perdido siga abriendo pi-web.

Los scripts pueden enviar el token en una cabecera, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para la mayoría de los scripts, [pi-web-ctl](pi-web-ctl.md) es más fácil.
