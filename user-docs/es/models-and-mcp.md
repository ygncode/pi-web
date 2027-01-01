# Elegir modelos y añadir servidores MCP

pi-web usa los modelos y las credenciales que tienes en pi. No tiene cuentas ni claves propias.

## Iniciar sesión en un proveedor

Inicia sesión con pi en la terminal:

```bash
pi
```

Escribe `/login` allí y elige un proveedor. Los modelos aparecerán entonces en pi-web. Si no aparecen, vuelve a cargar la lista con el botón de la parte superior del menú de modelos. pi tiene la [lista de proveedores](https://pi.dev/docs/latest/providers) y explica cómo usar [un modelo en tu propio ordenador](https://pi.dev/docs/latest/models).

## Elegir el modelo para las sesiones nuevas

**Ajustes → Modelo predeterminado** define el modelo y el nivel de razonamiento con los que empiezan las sesiones nuevas. Cambia el ajuste del propio pi, así que también se aplica en la terminal.

Para cambiar el modelo en una sola sesión, haz clic en su nombre debajo del cuadro de mensaje. [Más información](chat.md#switch-the-model-or-the-thinking-level)

Puedes elegir modelos específicos para los [nombres de las sesiones](sessions.md#names) y para [explicar un diff](review-changes.md#ask-for-an-explanation).

## Añadir un servidor MCP

Los servidores [MCP](https://modelcontextprotocol.io) dan a pi más herramientas, por ejemplo para un calendario, una base de datos o un gestor de incidencias.

Para esto necesitas pi 0.99 o posterior.

1. Abre **Ajustes → Servidores MCP** y elige **Añadir servidor**.
2. Ponle un nombre formado por letras, dígitos, `_` y `-`.
3. Elige el tipo:
   - **Local command** inicia un programa en este ordenador. Escribe el programa en **Comando** y cada argumento en su propia línea.
   - **Remote URL** se conecta a un servidor de la red. La dirección suele terminar en `/mcp`.
4. Escribe una frase sobre lo que ofrece el servidor. Ayuda a pi a encontrar las herramientas.
5. Guarda.

Las sesiones nuevas tienen las herramientas de inmediato. En una sesión que ya esté abierta, envía `/reload`: pi se reinicia para esa sesión, con el mismo modelo y nivel de razonamiento.

Si la sesión se ejecuta en [otra máquina](machines.md) con pi-web beta.48 o anterior, `/reload` llega al modelo como un mensaje normal. Actualiza primero pi-web en esa máquina.

Para las claves, usa `${NAME}` para leer una variable de entorno, de modo que la clave no esté en el archivo. Las claves que escribes directamente se guardan y después se muestran como `********`.

Estos servidores están disponibles en todos los proyectos. Se guardan en `~/.pi/agent/mcp.json`, que es un archivo del propio pi; también puedes editarlo a mano. Si un servidor requiere iniciar sesión, hazlo con pi, en la terminal: consulta [la página de pi sobre MCP](https://pi.dev/docs/latest/mcp).

Los servidores del archivo `.pi/mcp.json` de un proyecto no se muestran aquí.
