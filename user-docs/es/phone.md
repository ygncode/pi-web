# Usar pi en el móvil

Puedes leer y continuar tus sesiones de pi desde un móvil o una tableta. pi sigue ejecutándose en tu ordenador. El móvil muestra la página que sirve pi-web, a través de una conexión privada.

[![En un móvil, se abre una sesión desde la lista, se envía un mensaje y se muestran los pasos de la respuesta](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Configuración

1. **Instala [Tailscale](https://tailscale.com/download)** en el ordenador y en el móvil, e inicia sesión con la misma cuenta en los dos. Conecta tus dispositivos entre sí, estén donde estén.
2. **Activa HTTPS** en tu red, una sola vez: abre la [página de DNS de la consola de administración de Tailscale](https://login.tailscale.com/admin/dns), activa MagicDNS y después HTTPS Certificates.
3. **Reinicia pi-web** para que encuentre Tailscale: escribe `/pi-web restart` en pi.
4. **Escribe `/remote` en pi** y escanea el código con la cámara del móvil.

El código abre la sesión en la que estás. Contiene tu Token de acceso, así que no compartas ninguna foto de él. El móvil mantiene la sesión iniciada durante 30 días.

> En Linux, puede que Tailscale no deje a pi-web publicar su dirección. Ejecuta `sudo tailscale set --operator=$USER` una vez y reinicia pi-web.

¿Hay algo más que lo impide? Consulta [Acceso remoto](remote-access.md).

## Añadirlo a la pantalla de inicio

Como aplicación, pi-web tiene su propio icono y ocupa toda la pantalla.

- **iPhone y iPad:** abre pi-web en Safari, toca **Share** y después **Add to Home Screen**.
- **Android:** abre pi-web en Chrome, abre el menú y toca **Add to Home screen** o **Install app**.

## Recibir un aviso cuando pi termine

Activa **Ajustes → Notificaciones → Avisar cuando una respuesta esté lista** y permite las notificaciones cuando el móvil te lo pida. Si el ajuste ya está activado porque lo activaste desde otro dispositivo, desactívalo y vuelve a activarlo en el móvil.

- Para esto necesitas la dirección HTTPS de Tailscale. Una dirección `http://` sin cifrar no puede enviar notificaciones a un móvil.
- En un iPhone o iPad, primero añade pi-web a la pantalla de inicio y activa el ajuste desde ahí. Apple solo permite notificaciones a las aplicaciones web de la pantalla de inicio, a partir de iOS 16.4.

El ordenador tiene que seguir encendido y sin suspenderse. Si un portátil entra en suspensión, pi se pausa, y pi-web con él.

## Qué cambia en una pantalla pequeña

- La barra lateral con los proyectos y las sesiones se abre con el botón de arriba a la izquierda.
- Los pasos de una ejecución se abren en un panel que sube desde abajo.
- `Enter` en el teclado del móvil empieza una línea nueva. Toca la flecha para enviar. Mientras pi trabaja, el mensaje se pone en cola; toca la flecha de su fila para enviarlo a la ejecución en curso.

En una tableta en horizontal verás el diseño de escritorio, con la barra lateral junto al chat.

![pi-web en una tableta en horizontal: la barra lateral a la izquierda y una pregunta de pi con dos respuestas para elegir](../assets/media/ipad-dark.webp)

## Siguiente

- [Chatear con pi](chat.md): imágenes, comandos y cómo cambiar de rumbo mientras pi trabaja
- [Varias máquinas](machines.md): todos tus ordenadores en una sola aplicación
