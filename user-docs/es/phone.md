# Usar pi en el teléfono

Puedes leer y continuar tus sesiones de pi desde un teléfono o una tableta. pi sigue ejecutándose en tu ordenador. El teléfono muestra la página que sirve pi-web, a través de una conexión privada.

[![En un teléfono, se abre una sesión desde la lista, se envía un mensaje y se muestran los pasos de la respuesta](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Configúralo

1. **Instala [Tailscale](https://tailscale.com/download)** en tu ordenador y en tu teléfono, e inicia sesión con la misma cuenta en los dos. Conecta tus dispositivos entre sí, estén donde estén.
2. **Activa HTTPS** en tu red, solo una vez: abre la [página de DNS de la consola de administración de Tailscale](https://login.tailscale.com/admin/dns), activa MagicDNS y después HTTPS Certificates.
3. **Reinicia pi-web** para que encuentre Tailscale: escribe `/pi-web restart` en pi.
4. **Escribe `/remote` en pi** y escanea el código con la cámara del teléfono.

El código abre la sesión en la que estás. Contiene tu token de acceso, así que no compartas ninguna foto de él. Tu teléfono mantiene la sesión iniciada durante 30 días.

> En Linux, puede que Tailscale no deje que pi-web publique su dirección. Ejecuta `sudo tailscale set --operator=$USER` una vez y después reinicia pi-web.

¿Hay algo más que lo impide? Consulta [Acceso remoto](remote-access.md).

## Añádelo a la pantalla de inicio

Como aplicación, pi-web tiene su propio icono y usa toda la pantalla.

- **iPhone y iPad:** abre pi-web en Safari, toca **Share** y después **Add to Home Screen**.
- **Android:** abre pi-web en Chrome, abre el menú y después **Add to Home screen** o **Install app**.

## Recibe un aviso cuando pi termine

Activa **Ajustes → Notificaciones → Avisar cuando una respuesta esté lista** y permite las notificaciones cuando el teléfono te lo pida. Si el ajuste ya está activado porque lo activaste desde otro dispositivo, desactívalo y vuelve a activarlo en el teléfono.

- Para esto se necesita la dirección HTTPS de Tailscale o el [sitio web piremotecontrol](remote-access.md#the-piremotecontrol-website). Una dirección `http://` sin cifrar no puede enviar notificaciones a un teléfono.
- En un iPhone o iPad, primero añade pi-web, o el sitio web, a la pantalla de inicio y activa el ajuste allí. Apple solo permite notificaciones a las aplicaciones web de la pantalla de inicio, a partir de iOS 16.4.
- **Con [varias máquinas](machines.md#notifications)**, el aviso cubre las sesiones de todas ellas e indica el nombre de la máquina.
- También lo recibes mientras usas pi-web, salvo que estés mirando la sesión que ha terminado.
- Cuando terminan varias sesiones, una notificación por cada máquina indica cuántas son. Tócala para abrir la más reciente. Las ejecuciones programadas tienen su propia notificación.
- Las sesiones que [ha iniciado otra sesión](manage-sessions.md#what-you-are-told) no te avisan una por una cuando terminan.
- Suena como máximo una notificación cada 30 segundos.

El ordenador tiene que seguir activo. Un portátil que entra en reposo pone en pausa pi, y pi-web con él.

## Qué cambia en una pantalla pequeña

- La barra lateral con los proyectos y las sesiones se abre con el botón de arriba a la izquierda.
- Los pasos de una ejecución se abren en un panel que sube desde abajo.
- Al abrir una sesión, el teclado permanece cerrado para que puedas leer. Toca el cuadro de mensaje para escribir. Si quieres tener el cursor ahí desde el principio, activa **Ajustes → Vista de sesión → Enfocar el cuadro de mensaje en teléfonos y tabletas**.
- `Enter` en el teclado del teléfono empieza una línea nueva. Toca la flecha para enviar. Mientras pi trabaja, el mensaje se pone en cola; toca la flecha de su fila para enviarlo a la ejecución en curso.
- [Un terminal](browser-terminal.md), la versión y las actualizaciones están en el menú de la sesión (**⋯**).

Cuando vuelves a abrir pi-web, muestra la última sesión que usaste en ese dispositivo. Si esa sesión ya no existe, muestra la más reciente. El mensaje que no habías enviado sigue en el cuadro.

En una tableta en horizontal tienes el diseño de escritorio, con la barra lateral junto al chat.

![pi-web en una tableta en horizontal: la barra lateral a la izquierda y una pregunta de pi con dos respuestas para elegir](../assets/media/ipad-dark.webp)

## Siguientes pasos

- [Chatear con pi](chat.md): imágenes, comandos y cómo cambiar de rumbo mientras pi trabaja
- [Varias máquinas](machines.md): todos tus ordenadores en una sola aplicación
