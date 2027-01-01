# Ver una aplicación en marcha

pi crea un sitio web y quieres verlo en tu teléfono. **Vista previa** abre en tu navegador una aplicación que se ejecuta en el mismo ordenador que pi-web, como un servidor de desarrollo.

## Abrir una aplicación

1. Activa **Ajustes → Vista previa**. Viene desactivada de forma predeterminada.
2. Inicia tu aplicación, por ejemplo con `npm run dev` en el [terminal](browser-terminal.md), o pide a pi que lo haga.
3. Introduce el puerto que usa la aplicación, como `5173`, y elige **Añadir**.
4. Elige **Abrir**. La aplicación se abre en una pestaña nueva.

La lista muestra si cada aplicación está en marcha. pi-web no inicia ni detiene aplicaciones. Si una aplicación se ha detenido, vuelve a iniciarla y recarga su pestaña.

**Cerrar** termina una vista previa y **Cerrar todas** las termina todas. La aplicación en sí sigue en marcha.

## Verla junto al chat

Mientras Vista previa está activada, también está disponible en todas las sesiones de este ordenador:

- **En un ordenador o una tableta en horizontal,** es la pestaña **Vista previa** de la derecha. Arrastra el borde para cambiar el ancho. Si hay poco espacio, la lista de proyectos se oculta mientras la pestaña está abierta.
- **En un teléfono o una tableta en vertical,** elige **Vista previa** en el menú de la sesión (**⋯**). Ocupa toda la pantalla.
- **Haz clic en un enlace** como `http://localhost:5173` en el chat para ver esa aplicación en Vista previa. Si la aplicación aún no está en la lista, así se añade.

Cuando la aplicación se detiene, Vista previa lo indica y vuelve a mostrarla en cuanto está en marcha. **Pedir a pi que la inicie** escribe un mensaje por ti, pero no lo envía.

**pi puede mostrarte una aplicación por su cuenta** mientras Vista previa está activada. En ese caso, debajo de su respuesta aparece un botón con el nombre de la aplicación. En un ordenador o una tableta en horizontal, Vista previa también se abre sola si estás viendo esa sesión. En un teléfono, toca el botón.

Si pi-web dejó de mostrar una aplicación porque acaparaba el teclado una y otra vez, pi no puede volver a mostrarla; tú sí, con **Mostrar de nuevo** o con el botón.

Si tú o pi añadís una aplicación en una sesión, su vista previa se cierra cuando archivas o eliminas esa sesión.

## Quién puede abrirla

- **Con Tailscale y un token,** todos tus dispositivos pueden abrir una vista previa. Tienen que estar en tu red de Tailscale y haber iniciado sesión en pi-web.
- **Sin ellos,** una vista previa solo se abre en el propio ordenador.

**Usa la vista previa solo con aplicaciones en las que confíes.** Si una aplicación que está junto al chat acapara el teclado una y otra vez mientras escribes en otro sitio, pi-web deja de mostrarla y te avisa. **Mostrar de nuevo** la recupera, pero lo que habías escrito en la aplicación se pierde. Antes de eso, una o dos letras pueden llegar a la aplicación, y si una aplicación lo hace despacio, pi-web no lo detecta.

Una vista previa nunca es pública. pi-web mantiene su propio token y su inicio de sesión fuera del alcance de la aplicación. [Más sobre la seguridad](security.md)

## Qué no funciona

- Las aplicaciones de tus [otras máquinas](machines.md) y las sesiones que hay en ellas. Abre en su lugar el pi-web de esa máquina.
- Las páginas que cargan algo de un segundo servidor en `localhost`, por ejemplo una API en otro puerto.
- Los servicios de inicio de sesión que solo redirigen a `localhost`.
- La recarga en vivo, si la aplicación le asigna un puerto fijo. En los demás casos funciona.

Cada aplicación recibe una dirección propia, con un puerto entre 31420 y 31519. Conserva esa dirección, así que el navegador recuerda lo que la aplicación ha guardado.
