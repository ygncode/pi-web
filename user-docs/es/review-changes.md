# Revisa el código del agente antes de hacer commit

pi-web muestra lo que ha cambiado en el proyecto desde el último commit. Puedes comentar líneas, como en un pull request, y enviar los comentarios a pi.

[![Se escribe un comentario en una línea modificada, se envía la revisión a pi y pi corrige el código](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Revisar los cambios

1. Abre el menú de la sesión (**⋯**) y elige **Diferencias**.
2. Coloca el puntero sobre una línea y haz clic en el **+** que aparece al lado. Escribe tu comentario y guárdalo.
3. Cuando termines, elige **Enviar revisión**. Ahora todos los comentarios están en el cuadro de mensaje, ordenados por archivo y línea.
4. Añade una frase si quieres y envíalo.

![Dos archivos modificados en dos columnas, con un comentario en la línea 13](../assets/media/diff-dark.webp)

- **Dividida** muestra lo antiguo y lo nuevo lado a lado. **Unificada** los muestra en una sola columna.
- Los comentarios se guardan con la sesión hasta que los borres, así que puedes cerrar la página y seguir más tarde.
- La vista muestra todos los cambios de la carpeta que aún no están en un commit, incluidos los archivos nuevos y los cambios que hayas hecho tú. Los muy grandes se recortan: la vista se detiene en unos 2 MB, y de los archivos nuevos de más de 256 KB solo aparece el nombre.

El proyecto tiene que ser un repositorio git.

## Hacer commit, push y abrir un pull request

La barra situada debajo del cuadro de mensaje muestra la rama y un botón para el siguiente paso:

| Situación | Botón |
|---|---|
| En la rama principal, con cambios | **Commit y push** |
| En otra rama, todavía sin pull request | **Crear PR** |
| Hay un pull request abierto y cambios nuevos | **Commit y push**, con **Ver PR** y **Fusionar PR** en el menú de al lado |
| Hay un pull request abierto y nada nuevo | **Ver PR**, con **Fusionar PR** en el menú de al lado |

**Commit y push**, **Crear PR** y **Fusionar PR** escriben un prompt en el cuadro de mensaje. No pasa nada hasta que lo envías, así que antes puedes leerlo y cambiarlo. Después, pi hace el trabajo con el `git` y el `gh` que tengas en ese ordenador.

Haz clic en el lápiz junto al nombre de la rama para cambiarle el nombre. La rama principal no se puede renombrar aquí.

pi-web encuentra los pull requests con la [CLI de GitHub](https://cli.github.com). Instala `gh` e inicia sesión con `gh auth login`.

## Comentar algo que no es código

Para comentar un plan o un texto, selecciónalo en el chat o en la pestaña **Artefactos** y elige **Anotar**. [Más sobre las anotaciones](follow-work.md#write-things-down)
