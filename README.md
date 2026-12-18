# Rotativa

Estudio local para crear carruseles de LinkedIn. Organiza artículos por serie, diseña cada lámina con una vista previa y exporta el carrusel en PDF junto con el texto de la publicación.

![Biblioteca de Rotativa con tres portadas ilustradas de ejemplo sobre idempotencia, reintentos y mensajería](docs/images/biblioteca.png)

## Primeros pasos

Con Docker Compose, ejecuta estos comandos y abre [Rotativa en tu navegador](http://127.0.0.1:4180).

```bash
git clone https://github.com/juanpavasgarzon/rotativa.git
cd rotativa
docker compose up -d --build
```

También puedes usar **Node.js 24**. Desde la carpeta del proyecto, ejecuta `npm ci` y luego `npm run studio`. La dirección es la misma.

Al iniciar por primera vez encontrarás una serie base y la biblioteca vacía. Los artículos de las capturas son ejemplos.

## Crea tu primer carrusel

1. **Datos.** Pulsa **Nuevo artículo**, elige la serie y escribe un título. Cada serie define la tipografía, los colores y el estilo de las portadas.
2. **Láminas.** Empieza con una portada. Añade una comparación, un flujo o una foto según lo que quieras contar. La vista previa se actualiza al editar.
3. **Publicación.** Escribe el texto que acompañará al PDF. Si asignas una fecha, podrás consultarla en el calendario local.
4. **Revisión.** Corrige los avisos de contenido y pulsa **Finalizar y exportar**.

![Editor de láminas con los campos de la portada a la izquierda y la ilustración de un pedido duplicado a la derecha](docs/images/editor.png)

### Guardar o exportar

| Acción | Resultado |
| --- | --- |
| **Guardar** | Guarda el artículo como borrador desde cualquier paso, incluso si tenía otro estado, y vuelve a la lista de la serie. |
| **Descargar PDF** | Descarga una copia del carrusel sin salir del editor. |
| **Finalizar y exportar** | Valida el contenido, cambia el borrador a Listo, genera ambos archivos y vuelve a la serie. |

Encontrarás `Carrusel.pdf` y `Publicacion.txt` en una carpeta por edición dentro de `content/exports/`. Para publicar en LinkedIn, adjunta el PDF y pega el texto. El calendario solo registra fechas en Rotativa.

## Datos locales y asistente opcional

Los artículos se guardan en `content/articles/` y las series en `content/series/`. Docker monta esa misma carpeta desde tu equipo. Git excluye `content/`, así que guarda una copia de esa carpeta si quieres trasladar tu trabajo.

Puedes escribir y exportar sin clave de API. Para generar un borrador con Claude, define `ANTHROPIC_API_KEY` en un archivo `.env` en la raíz del proyecto y reinicia el estudio. Con Docker, ejecuta de nuevo `docker compose up -d`. Al solicitar un borrador, el servidor envía el tema a la API de Anthropic.

## Desarrollo

La interfaz está hecha con Angular y PrimeNG. El servidor Node.js y la CLI comparten las [reglas de contenido](src/app/core/models.ts) y el [almacenamiento local](server/store.mjs).

| Comando | Uso |
| --- | --- |
| `npm run api` | Inicia el servidor con recarga automática. |
| `npm start` | Inicia Angular en [localhost:4200](http://localhost:4200). Ejecútalo en otra terminal con la API activa. |
| `npm run cli -- list` | Lista series y artículos. |
| `npm run cli -- check` | Valida el contenido local. |
| `npm run typecheck` | Comprueba los tipos y detecta variables y parámetros sin usar. |
| `npm test` | Ejecuta las pruebas del almacenamiento. |
