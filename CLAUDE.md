# Periódico (aplicación)

> Normas comunes de los proyectos personales: leer antes el CLAUDE.md de salvagzpr/ops (privado). Si hay conflicto, prevalecen las de este archivo.

Quiosco español por el que moverse, centrado en las noticias: prensa apilada en las baldas, vídeos en un televisor de bar y pódcast en un transistor. Lo personal (YouTube y Spotify) va en un cajón lateral cerrado.

- Publicado en: https://salvagzpr.github.io/periodico/
- Datos: hoja privada y script de Google, descritos en `salvagzpr/widget-noticias` (privado). Aquí no hay datos.
- Visibilidad: público, porque GitHub Pages gratuito lo exige. Solo código e imágenes propias.

## Normas propias
1. Nunca subir la dirección del script, la clave del enlace personal, los canales ni los artistas de Salvador.
2. El script se cambia y se versiona en `widget-noticias`. Primero el script y después la página.
3. Solo titular, entradilla breve, imagen enlazada y enlace. No copiar artículos ni saltarse suscripciones.
4. Mantener el aspecto realista del quiosco (`docs/diseno.md`). Sin logotipos: los nombres de los medios van en letra genérica.
5. La primera vista son noticias, de cerca y legibles sin tocar nada. Lo personal no sale de «Lo mío» (decisión de Salvador, 28/12/2026).
6. Las condiciones de Spotify prohíben pasar sus datos a una IA: no leer ni capturar el contenido de «Lo mío» ni las pestañas Artistas y Listas; probar con datos inventados y comprobar solo recuentos.
7. Al cambiar un archivo ya publicado, subir su `?v=` en `index.html`, `app.js` y `sw.js`, y el número de `V` en `sw.js`.
8. No eliminar funciones que ya sirven sin una razón escrita en `docs/decisiones.md`.
9. Cada versión, arriba de `NOVEDADES.md`: `## DD/MM/AAAA · Título` y una lista breve en lenguaje de uso.
10. Tras cada cambio medianamente significativo, actualizar los `.md` afectados en el mismo turno. Un tema por archivo, a ser posible menos de 80 líneas.

## Índice
- `docs/pendientes.md`: punto de retorno. Leerlo primero.
- `docs/funcionamiento.md`: qué hace y cómo está hecho.
- `docs/diseno.md`: idea visual y cómo se generan las imágenes.
- `docs/decisiones.md`: decisiones y descartes, con su motivo.
- `docs/aprendizajes.md`: errores resueltos, límites y trucos.
- `docs/pruebas.md`: cómo probar antes de publicar.
- `LICENCIAS.md`: tipografías e imágenes.
