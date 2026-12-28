# Usa pi en tu teléfono

Puedes leer y continuar tus sesiones de pi desde un teléfono o una tableta. pi sigue ejecutándose en tu ordenador. El teléfono muestra la página que sirve pi-web, a través de una conexión privada.

[![En un teléfono, se abre una sesión desde la lista, se envía un mensaje y se ven los pasos de la respuesta](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Configúralo

1. **Instala [Tailscale](https://tailscale.com/download)** en tu ordenador y en tu teléfono, e inicia sesión con la misma cuenta en los dos. Conecta tus propios dispositivos entre sí, estén donde estén.
2. **Activa HTTPS** en tu red, una sola vez: abre la [página DNS de la consola de administración de Tailscale](https://login.tailscale.com/admin/dns), activa MagicDNS y después HTTPS Certificates.
3. **Reinicia pi-web** para que encuentre Tailscale: escribe `/pi-web restart` en pi.
4. **Escribe `/remote` en pi** y escanea el código con la cámara del teléfono.

El código abre la sesión en la que estás. Contiene tu token de acceso, así que no compartas ninguna foto de él. Tu teléfono mantiene la sesión iniciada durante 30 días.

> En Linux, puede que Tailscale no permita a pi-web publicar su dirección. Ejecuta `sudo tailscale set --operator=$USER` una vez y después reinicia pi-web.

¿Hay algo más que lo impide? Consulta [Acceso remoto](remote-access.md).

## Añádelo a la pantalla de inicio

Como aplicación, pi-web tiene su propio icono y usa toda la pantalla.

- **iPhone y iPad:** abre pi-web en Safari, toca **Share** y después **Add to Home Screen**.
- **Android:** abre pi-web en Chrome, abre el menú y después toca **Add to Home screen** o **Install app**.

## Recibe un aviso cuando pi termine

Activa **Ajustes → Notificaciones → Avisar cuando una respuesta esté lista** y permite las notificaciones cuando el teléfono te lo pida. Si el ajuste ya está activado porque lo activaste desde otro dispositivo, desactívalo y vuelve a activarlo en el teléfono.

- Para esto hace falta la dirección HTTPS de Tailscale. Una dirección `http://` sin cifrar no puede enviar notificaciones a un teléfono.
- En un iPhone o iPad, primero añade pi-web a la pantalla de inicio y activa el ajuste allí. Apple solo permite notificaciones a las aplicaciones web que están en la pantalla de inicio, a partir de iOS 16.4.

El ordenador tiene que seguir encendido y sin suspenderse. Si un portátil entra en suspensión, pi se pausa, y pi-web también.

## Qué cambia en una pantalla pequeña

- La barra lateral con los proyectos y las sesiones se abre con el botón de arriba a la izquierda.
- Los pasos de una ejecución se abren en un panel desde abajo.
- `Enter` en el teclado del teléfono empieza una línea nueva. Toca la flecha para enviar. Mientras pi trabaja, el mensaje queda en cola; toca la flecha de su fila para enviarlo a la ejecución actual.

En una tableta en horizontal tienes el diseño de escritorio, con la barra lateral junto al chat.

![pi-web en una tableta en horizontal: la barra lateral a la izquierda y una pregunta de pi con dos respuestas a elegir](../assets/media/ipad-dark.webp)

## Siguientes pasos

- [Chatear con pi](chat.md): imágenes, comandos y cómo cambiar de rumbo mientras pi trabaja
- [Varias máquinas](machines.md): todos tus ordenadores en una sola aplicación
