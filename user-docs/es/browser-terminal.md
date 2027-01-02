# Usar una terminal en el navegador

pi-web tiene una terminal de verdad, debajo del chat. Úsala para mirar algo tú mismo, arrancar un servidor de desarrollo o escribir una contraseña, sin salir de la página.

> **Cualquiera que pueda usar tu pi-web puede usar la terminal,** con tus permisos en ese ordenador. Los límites que configures dentro de pi no se aplican a ella. [Más sobre esto](security.md#the-terminal-and-commands)

## Abrirla

- **En un ordenador o en una tableta en horizontal:** haz clic en el botón **>_** de arriba, o pulsa `` Ctrl+` ``, también en un Mac.
- **En un teléfono o en una tableta en vertical:** elige **Terminal** en el menú de la sesión (**⋯**). Ocupa toda la pantalla.

El primer shell arranca cuando abres la terminal, en la carpeta de la sesión. Es el shell que usas normalmente, o PowerShell en Windows.

| Para | Haz esto |
|---|---|
| Abrir otro shell | Haz clic en **+**. Puede haber hasta 8 en marcha a la vez |
| Hacer el panel más alto | Arrastra su borde superior, o haz clic en **Tamaño completo** |
| Ocultar el panel | Haz clic en la flecha de la derecha; en un teléfono, en la **✕**. Los shells siguen en marcha |
| Terminar un shell | Haz clic en la papelera, o escribe `exit`. En un teléfono, **Finalizar terminal** está en el menú **⋯** |

Copiar y pegar funciona como en otras terminales. En Linux y Windows, `Ctrl+C` copia si hay texto seleccionado, y si no, detiene el programa.

En una pantalla táctil hay teclas adicionales para Esc, Tab, Ctrl, Alt y las flechas, y botones para copiar y pegar. El botón de copiar muestra la salida como texto, para que puedas seleccionar una parte.

## Enseñarle algo a pi

pi no ve la terminal. Para enseñarle algo, selecciona el texto y elige **Añadir al chat**. El texto aparece entonces como cita en el cuadro de mensaje, y puedes escribir tu pregunta debajo.

Si quieres ejecutar un solo comando y tener la salida en el chat, escribe [`!` y el comando](chat.md#run-a-command-yourself) en el cuadro de mensaje.

## Cuánto tiempo sigue en marcha un shell

Un shell sigue en marcha cuando ocultas el panel, cierras la página o pierdes la conexión. Vuelve más tarde, incluso desde otro dispositivo, y seguirá ahí con su salida más reciente. Todas las sesiones de una misma carpeta comparten sus shells.

Un shell termina cuando

- lo terminas tú, o escribes `exit`
- desactivas la terminal
- pi-web se detiene, se reinicia o se actualiza, salvo que el shell se conserve como se describe a continuación

### En Linux, los shells siguen mientras pi-web se reinicia

A partir de la beta.63, tus shells y los programas que hay en ellos siguen en marcha mientras pi-web se reinicia, se actualiza o se cierra por un fallo. La página vuelve a conectarse a ellos. Para esto, pi-web tiene que ejecutarse como servicio de systemd, tal como lo configura el instalador.

- Un shell que abriste con una versión anterior todavía termina con la actualización a la beta.63.
- `/pi-web stop` y la desinstalación terminan todos los shells. También terminan si pi-web no vuelve en 10 minutos, y cuando se reinicia el ordenador.
- En la beta.63, la [ventana de actualización](install.md#update) cuenta también los shells que siguen en marcha. A partir de la beta.64, solo cuenta los que van a terminar.

**En un Mac,** los shells también siguen a partir de la beta.65, pero no en todas las carpetas, como Escritorio o Documentos. [Lo que hay que saber](install.md#on-a-mac-they-go-on-too)

En Windows, y con un pi-web que hayas arrancado a mano, todos los shells terminan junto con pi-web.

## Desactivarla

La terminal está activada de forma predeterminada. No arranca ningún shell hasta que alguien abre uno. Para desactivarla, abre **Ajustes → Terminal**. Eso también termina todos los shells abiertos.

Esto no es un bloqueo: quien pueda usar tu pi-web puede volver a activarla.

## Conviene saber

- En pi-web, la terminal solo funciona en el ordenador cuyo pi-web has abierto. Una sesión en [otra máquina](machines.md) no tiene allí botón de terminal. El [sitio web de piremotecontrol](remote-access.md#open-a-terminal-through-the-website) tiene sus propias terminales para los ordenadores conectados.
- Lo que haces en la terminal no se guarda en ninguna sesión.
- pi funciona en esta terminal como en cualquier otra. [Cambiar entre la terminal y el navegador](terminal.md)
