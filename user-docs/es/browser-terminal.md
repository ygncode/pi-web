# Usar una terminal en el navegador

pi-web tiene una terminal de verdad debajo del chat. Úsala para mirar algo por tu cuenta, iniciar un servidor de desarrollo o escribir una contraseña, sin salir de la página.

> **Cualquiera que pueda usar tu pi-web puede usar la terminal,** con tus permisos en ese ordenador. Los límites que configures dentro de pi no se aplican a ella. [Más información](security.md#the-terminal-and-commands)

## Abrirla

- **En un ordenador o una tableta en horizontal:** haz clic en el botón **>_** de la parte superior o pulsa `` Ctrl+` ``, también en un Mac.
- **En un teléfono o una tableta en vertical:** elige **Terminal** en el menú de la sesión (**⋯**). Ocupa toda la pantalla.

El primer shell se inicia cuando abres la terminal, en la carpeta de la sesión. Es el shell que usas normalmente, o PowerShell en Windows.

| Para | Haz esto |
|---|---|
| Abrir otro shell | Haz clic en **+**. Puede haber hasta 8 abiertos a la vez |
| Hacer más alto el panel | Arrastra su borde superior o haz clic en **Tamaño completo** |
| Ocultar el panel | Haz clic en la flecha de la derecha o, en un teléfono, en la **✕**. Los shells siguen en marcha |
| Finalizar un shell | Haz clic en la papelera o escribe `exit`. En un teléfono, **Finalizar terminal** está en el menú **⋯** |

Copiar y pegar funciona como en otras terminales. En Linux y Windows, `Ctrl+C` copia si hay texto seleccionado y, si no, detiene el programa.

En una pantalla táctil hay teclas adicionales para Esc, Tab, Ctrl, Alt y las flechas, y botones para copiar y pegar. El botón de copiar muestra la salida como texto, para que puedas seleccionar una parte.

## Mostrarle algo a pi

pi no ve la terminal. Para mostrarle algo, selecciona el texto y elige **Añadir al chat**. Aparecerá como cita en el cuadro de mensaje y podrás escribir tu pregunta debajo.

Si solo quieres ejecutar un comando y tener la salida en el chat, escribe [`!` y el comando](chat.md#run-a-command-yourself) en el cuadro de mensaje.

## Cuánto tiempo sigue en marcha un shell

Un shell sigue en marcha cuando ocultas el panel, cierras la página o pierdes la conexión. Vuelve más tarde, incluso desde otro dispositivo, y seguirá ahí con su salida más reciente. Todas las sesiones de una misma carpeta comparten sus shells.

Un shell termina cuando

- lo finalizas o escribes `exit`
- pi-web se detiene, se reinicia o se actualiza. La [ventana de actualización](install.md#update) indica cuántos hay abiertos
- desactivas la terminal

## Desactivarla

La terminal está activada de forma predeterminada. No se inicia ningún shell hasta que alguien abre uno. Para desactivarla, abre **Ajustes → Terminal**. Eso también finaliza todos los shells abiertos.

Esto no es un bloqueo: cualquiera que pueda usar tu pi-web puede volver a activarla.

## Conviene saber

- En pi-web, la terminal solo funciona en el ordenador cuyo pi-web has abierto. Una sesión en [otra máquina](machines.md) no tiene allí botón de terminal. El [sitio web de piremotecontrol](remote-access.md#open-a-terminal-through-the-website) tiene sus propias terminales para los ordenadores conectados.
- Lo que haces en la terminal no se guarda en ninguna sesión.
- En esta terminal, pi funciona como en cualquier otra. [Cambiar entre la terminal y el navegador](terminal.md)
