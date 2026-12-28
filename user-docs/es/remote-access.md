# Abrir pi-web desde otro dispositivo

pi-web solo escucha en tu propio ordenador. Para abrirlo desde otro sitio, usa una de estas opciones:

| Forma | Ideal para | HTTPS | Notificaciones en el móvil |
|---|---|---|---|
| [Tailscale](#tailscale) (recomendada) | Tus dispositivos, estés donde estés | Sí | Sí |
| [La red de casa o de la oficina](#your-local-network) | Echar un vistazo desde la habitación de al lado | No | No |
| [Túnel SSH](#ssh-tunnel) | Un servidor al que ya accedes por SSH | No | No |

> Quien pueda abrir pi-web puede hacer que pi ejecute comandos en ese ordenador. Mantén el Token en secreto y no expongas pi-web a la internet pública. [Más sobre seguridad](security.md)

## Tailscale

[Tailscale](https://tailscale.com) conecta tus dispositivos en una red privada. pi-web usa **Tailscale Serve** para obtener en ella una dirección HTTPS que solo pueden abrir los dispositivos de tu red.

1. Instala Tailscale en los dos dispositivos e inicia sesión.
2. En los [ajustes de DNS de la consola de administración](https://login.tailscale.com/admin/dns), activa MagicDNS y HTTPS Certificates.
3. En pi, escribe `/pi-web restart`.
4. Escribe `/remote` para obtener un código que escanear, o `/pi-web status` para ver la dirección.
5. Si la dirección no se abre, ejecuta `tailscale serve status` en una terminal. Tiene que aparecer el puerto 31415. Si no aparece, falta alguno de los pasos anteriores.

La dirección tiene esta forma: `https://your-computer.your-network.ts.net:31415`. pi-web la configura cada vez que arranca, siempre que Tailscale esté en marcha y haya un Token definido. El instalador crea un Token por ti.

**En macOS**, abre la app de Tailscale, aprueba lo que te pida e inicia sesión antes de reiniciar pi-web.

**En Linux**, puede que `tailscale serve` necesite permisos. Dáselos a tu usuario una sola vez:

```bash
sudo tailscale set --operator=$USER
```

**¿El puerto está ocupado?** Si Tailscale ya está sirviendo otra cosa en el puerto 31415, pi-web no lo toca y lo indica en su registro. [Cambia el puerto de pi-web](configuration.md#change-the-port).

## Tu red local

Arranca pi-web en la dirección que tiene tu ordenador en la red, con un Token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Después, abre `http://192.168.1.50:31415` en el otro dispositivo e introduce el Token.

- Sin Token, pi-web se niega a arrancar en una dirección así. `--insecure` desactiva esa comprobación. Entonces cualquiera en la red puede ejecutar comandos en tu ordenador, así que úsalo solo para pruebas.
- La conexión no está cifrada. Haz esto solo en una red de confianza.
- Antes, detén con `/pi-web stop` el pi-web que se ejecuta en segundo plano.

## Túnel SSH

Si puedes acceder a un ordenador por SSH, no necesitas nada más:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Mientras esa conexión esté abierta, `http://127.0.0.1:31415` en tu ordenador muestra el pi-web del servidor. Si ejecutas pi-web en los dos, usa otro número para el primer puerto, por ejemplo `-L 31500:127.0.0.1:31415`.

## El Token de acceso

El Token está en `~/.config/pi-web/env` como `PI_WEB_TOKEN`.

| En pi | Qué hace |
|---|---|
| `/pi-web token` | Muestra el Token |
| `/pi-web set-token NEW` | Lo cambia. Ejecuta `/pi-web restart` después |

El navegador pide el Token una vez y lo recuerda durante 30 días. Si lo cambias, todos los dispositivos tienen que introducir el nuevo. Así es también como se bloquea un móvil perdido.

Los scripts pueden enviar el Token en una cabecera, `Authorization: Bearer TOKEN` o `X-Pi-Token: TOKEN`. Para la mayoría de los scripts, [pi-web-ctl](pi-web-ctl.md) es más sencillo.
