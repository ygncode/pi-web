# Revisa el código del agente antes de hacer commit

pi-web muestra lo que ha cambiado en el proyecto desde el último commit. Puedes comentar líneas, como en un pull request, y enviar los comentarios a pi.

## Revisar los cambios

1. Abre el menú de la sesión (**⋯**) y elige **Diferencias**.
2. Lee un archivo. El botón **Archivo siguiente** lo marca como visto y pasa al siguiente. En el último archivo se llama **Listo**.
3. Apunta a una línea y haz clic en el **+** que aparece al lado. En una pantalla táctil, toca primero el número de línea. Escribe tu comentario y guárdalo.
4. Cuando termines, elige **Send comments**. El botón indica cuántos hay. Todos los comentarios quedan ahora en el cuadro de mensaje, ordenados por archivo y línea.
5. Añade una frase si quieres y envíalo.

- Las flechas van de un cambio a otro. Con teclado, pulsa `N` y `P` para los cambios, `J` y `K` para los archivos y `S` para marcar como visto. `J` y `K` no marcan un archivo como visto.
- Las líneas que no cambiaron aparecen plegadas, por ejemplo **17 unchanged lines**. Haz clic ahí para verlas. También puedes comentar estas líneas y pedir que te las expliquen. Se pliegan de nuevo cuando vuelves a abrir el archivo.
- La letra junto a un archivo indica qué le ha pasado: **M** modificado, **A** nuevo, **D** eliminado, **R** renombrado. Haz clic en ella para marcar el archivo como visto. En un teléfono o una tableta, la lista también muestra cuántas líneas se añadieron y se eliminaron.
- La lista muestra primero los archivos de código fuente. Las pruebas, los documentos y los archivos generados y eliminados están plegados en **Probablemente menos importantes**. Esto se decide por sus nombres y carpetas; no se consulta a ningún modelo.
- Si un archivo cambia después de que lo marcaras como visto, vuelve a contar como no visto. Las marcas se guardan en este navegador.
- **Todos los archivos en una página** está en el menú **⋯**.
- El botón con dos columnas alterna entre ver lo antiguo y lo nuevo lado a lado y verlo en una sola columna. En un teléfono siempre hay una sola columna. Las líneas largas se ajustan al ancho.
- Los comentarios guardados permanecen en la sesión hasta que los eliminas, así que puedes cerrar la página y continuar más tarde. Los comentarios sobre líneas que no forman parte de un cambio también aparecen encima del botón de enviar, en **Comments outside the changes**. Cuando ya se ha hecho commit de todo, la ventana muestra todos los comentarios guardados. Un comentario que no hayas guardado se pierde al cerrar el diff.
- La vista muestra todos los cambios del repositorio sin commit, incluidos los archivos nuevos y los cambios que hiciste tú, también cuando la sesión se ejecuta en una subcarpeta. A partir de unos 2 MB, omite los demás archivos nuevos y lo indica. De los archivos nuevos de más de 256 KB solo se muestra el nombre.
- Las líneas plegadas no se pueden mostrar en archivos que suelen contener secretos, como `.env`, en los archivos de inicio de sesión de pi y pi-web, ni cuando el diff con todas las líneas supera los 2 MiB. Si un archivo se editó después de que abrieras el diff, cierra el diff y vuelve a abrirlo para verlas.

El proyecto tiene que ser un repositorio git, y el ordenador necesita git 2.26 o posterior. Los filtros de git configurados solo en el proyecto no se usan, así que sus archivos pueden aparecer como modificados. Si necesitas el filtro, configúralo con `git config --global`. Para leer un archivo que no ha cambiado, usa la [pestaña Archivos](follow-work.md#look-through-the-files-of-a-project).

## Pedir una explicación

Si un cambio es difícil de entender, deja que un modelo te lo explique:

- **Explicar archivo**, en el menú **⋯**, explica los cambios del archivo que estás viendo. Con todos los archivos en una página, está junto al nombre de cada archivo.
- **Explicar líneas marcadas** aparece cuando haces clic en un número de línea o arrastras sobre varios. Explica solo esas líneas.

No se envía nada hasta que pulsas uno de estos botones. Entonces el modelo recibe el cambio o las líneas marcadas, y el nombre del archivo. No recibe tu chat ni otros archivos.

> **Una contraseña o clave en un archivo normal también se envía.** pi-web rechaza los archivos que suelen contener secretos, como `.env`, `.npmrc` o `id_rsa`. Se guía por el nombre y no mira el contenido del archivo.

- Cada pulsación es una solicitud al modelo y consume tokens, igual que un mensaje.
- Una explicación se conserva hasta que cierras la pestaña. Si la cerraste, **Mostrar explicación** en el menú **⋯** la recupera sin una nueva solicitud. Cuando el archivo cambia, una nota avisa de que la explicación es anterior.
- En una solicitud caben unos 24 KB. Si es demasiado, marca menos líneas.
- pi-web usa el modelo de la sesión. Elige otro en **Ajustes → Revisión del diff**, para cada máquina.

## Hacer commit y push, y abrir un pull request

La barra debajo del cuadro de mensaje muestra la rama y un botón para el siguiente paso:

| Situación | Botón |
|---|---|
| En la rama principal, con cambios | **Commit y push** |
| En otra rama, todavía sin pull request | **Crear PR** |
| Hay un pull request abierto y cambios nuevos | **Commit y push**, con **Ver PR** y **Fusionar PR** en el menú de al lado |
| Hay un pull request abierto y nada nuevo | **Ver PR**, con **Fusionar PR** en el menú de al lado |

**Commit y push**, **Crear PR** y **Fusionar PR** escriben un prompt en el cuadro de mensaje. No ocurre nada hasta que lo envías, así que antes puedes leerlo y cambiarlo. Después, pi hace el trabajo con el `git` y el `gh` que tienes en ese ordenador.

Haz clic en el lápiz junto al nombre de la rama para renombrarla. La rama principal no se puede renombrar aquí.

pi-web encuentra los pull requests con la [CLI de GitHub](https://cli.github.com). Instala `gh` e inicia sesión con `gh auth login`.

## Comentar algo que no es código

Para comentar un plan o un texto, selecciónalo en el chat o en la pestaña **Artefactos** y elige **Anotar**. [Más sobre las anotaciones](follow-work.md#write-things-down)
