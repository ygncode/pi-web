# Elegir modelos y añadir servidores MCP

pi-web usa los modelos y las credenciales que tienes en pi. No tiene cuentas ni claves propias.

## Inicia sesión en un proveedor

Inicia sesión con pi en la terminal:

```bash
pi
```

Escribe `/login` allí y elige un proveedor. Los modelos aparecerán entonces en pi-web. Si no aparecen, recarga la lista con el botón de la parte superior del menú de modelos. pi tiene la [lista de proveedores](https://pi.dev/docs/latest/providers) y explica cómo usar [un modelo en tu propio ordenador](https://pi.dev/docs/latest/models).

## Elige el modelo para las nuevas sesiones

**Ajustes → Modelo predeterminado** define el modelo y el nivel de razonamiento con los que empiezan las nuevas sesiones. Cambia el ajuste propio de pi, así que también se aplica en la terminal.

Para cambiar el modelo en una sola sesión, haz clic en su nombre debajo del cuadro de mensaje. [Más información](chat.md#switch-the-model-or-the-thinking-level)

## Añade un servidor MCP

Los servidores [MCP](https://modelcontextprotocol.io) dan más herramientas a pi, por ejemplo para un calendario, una base de datos o un gestor de incidencias.

Esto requiere pi 0.99 o posterior.

1. Abre **Ajustes → Servidores MCP** y elige **Añadir servidor**.
2. Dale un nombre formado por letras, dígitos, `_` y `-`.
3. Elige el tipo:
   - **Local command** inicia un programa en este ordenador. Escribe el programa en **Comando** y cada argumento en su propia línea.
   - **Remote URL** se conecta a un servidor de la red. La dirección suele terminar en `/mcp`.
4. Escribe una frase sobre lo que ofrece el servidor. Ayuda a pi a encontrar las herramientas.
5. Guarda.

Las nuevas sesiones tienen las herramientas de inmediato. En una sesión que ya está abierta, envía `/reload`: pi se reinicia para esa sesión, con el mismo modelo y nivel de razonamiento.

Si la sesión se ejecuta en [otra máquina](machines.md) con pi-web beta.48 o anterior, `/reload` llega al modelo como un mensaje normal. Actualiza antes pi-web en esa máquina.

Para las claves, usa `${NAME}` para leer una variable de entorno, de modo que la clave no quede en el archivo. Las claves que escribes se guardan y después se muestran como `********`.

Estos servidores están disponibles en todos los proyectos. Se guardan en `~/.pi/agent/mcp.json`, que es el archivo propio de pi; también puedes editarlo a mano. Para un servidor que requiere iniciar sesión, se hace con pi, en la terminal: consulta [la página de pi sobre MCP](https://pi.dev/docs/latest/mcp).

Los servidores del archivo `.pi/mcp.json` de un proyecto no se muestran aquí.
