# Ejecutar pi de forma programada

Una programación envía un prompt a pi a horas fijas, por ejemplo de lunes a viernes a las siete. Cada ejecución es una sesión nueva que puedes abrir, leer y continuar como cualquier otra.

![Tres programaciones con sus horarios y la próxima ejecución, y botones para ejecutar, pausar y editar cada una](../assets/media/schedules-dark.webp)

## Crear una programación

1. Elige **Programaciones** en el menú de la sesión (**⋯**) y luego **Nueva programación**. Las imágenes más antiguas de estas guías todavía la muestran en la parte superior de la página.
2. Ponle un nombre y escribe las instrucciones para pi.
3. Elige la carpeta del proyecto. Si no eliges ninguna, pi trabaja en tu carpeta personal.
4. Elige cada cuánto se ejecuta y la zona horaria.

También puedes elegir un modelo y un nivel de razonamiento para las ejecuciones.

| Frecuencia | Cuándo se ejecuta |
|---|---|
| Cada hora, Diaria, Días laborables, Semanal | En el minuto o a la hora que elijas |
| Personalizada (cron) | Según una expresión cron de cinco campos, como `0 9 1 * *` para las 9:00 del primer día de cada mes |
| Solo manual | Cuando haces clic en **Ejecutar ahora** |

## Escribe instrucciones que se entiendan por sí solas

Cada ejecución empieza sin ningún recuerdo de la anterior. Di todo lo que pi necesita:

- Funciona: *Lee calendar.md y tasks.md. Dime qué es lo importante hoy, en cinco líneas.*
- No funciona: *Haz lo mismo que ayer.*

Para conservar algo de una ejecución a otra, pide a pi que lo escriba en un archivo y que lea ese archivo al empezar.

## Ver qué ha pasado

**Ejecuciones**, en una programación, muestra la lista de sus ejecuciones, con un enlace a cada sesión. Si una ejecución no pudo iniciarse, ahí también aparece el motivo. Con las [notificaciones](phone.md#get-a-message-when-pi-is-done) activadas, recibes una cuando termina una ejecución programada, también mientras usas pi-web.

## Conviene saber

- **pi-web tiene que estar en marcha a esa hora.** Si el ordenador está apagado o pi-web está detenido, la ejecución se omite. Si el ordenador solo está en suspensión, la ejecución empieza tarde, cuando se reactiva.
- Una ejecución programada puede hacer todo lo que pi puede hacer en esa carpeta, y nadie está mirando. Dale tareas que se puedan repetir sin riesgo.
- Una ejecución programada puede pasar trabajo a otras sesiones. [Una sesión gestiona otras](manage-sessions.md)
- Si tienes varias máquinas, una programación pertenece a la máquina en la que la creas y se ejecuta allí. La página Programaciones muestra las de todas las máquinas.

## Pídeselo a pi

En cualquier sesión, puedes decir:

> Añade una programación a las 2 de la madrugada, hora de Singapur, que compruebe la copia de seguridad.

pi la crea con [pi-web-ctl](pi-web-ctl.md).
