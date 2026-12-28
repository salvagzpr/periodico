# Decisiones

## 28/12/2026: primero, las noticias

**Petición de Salvador:** la vista inicial era demasiado lejana; centrar el quiosco en las noticias, dejar lo suyo de Spotify y YouTube escondido en un lateral, a un toque, y que sus cambios lleguen solos.

| Decisión | Motivo |
|---|---|
| Cajón lateral «Lo mío», no otra aplicación | Lo pidió así: por separado no aporta nada que no tengan ya Spotify y YouTube |
| Expositores, televisor y transistor solo con actualidad | Era lo que distraía en la primera vista |
| Portada al 80 % del ancho y cámara que se detiene en cada una | Se lee sin ampliar y sin quedarse a medias entre dos |
| Franja de las baldas en doble resolución | De cerca, la imagen general se veía borrosa |
| Spotify con aplicación propia («Quiosco personal») y solo lectura | Única vía oficial. Salvador autorizó aceptar las condiciones de desarrollador del 08/12/2026 |
| Permiso guardado en el script (PKCE, sin contraseña de aplicación) | Nada secreto en GitHub, en la hoja ni en el teléfono |

**Sustituido:** el televisor ya no tiene el canal «Mis canales» ni el transistor las emisoras de música; están en «Lo mío».

**Descartado:** hacer públicas sus suscripciones de YouTube para poder leerlas. Es un ajuste de privacidad y no compensa: se resolverá al unir sus dos cuentas.

## 28/12/2026: primera versión

| Decisión | Motivo |
|---|---|
| 3D calculado de antemano, no en vivo | Punto intermedio aceptado por Salvador: aspecto realista sin gastar batería ni exigir un teléfono potente |
| Texto real sobre la imagen | Nítido a cualquier aumento, y lo leen los lectores de pantalla |
| Cinco periódicos por sección y «Más prensa» | Con más, los titulares no se leerían |
| Repositorio público sin datos | Lo exige GitHub Pages gratuito. La dirección del script va en el enlace personal |
| Suscripciones de YouTube copiadas a la hoja | Autorizado por Salvador. Se pueden ocultar o ampliar sin programar |
| Novedades y recomendados con Deezer | Su catálogo es abierto y no exige clave. El enlace abre Spotify |
| Los más escuchados se copiaron una vez (sustituido el mismo día por la sincronización) | La API de Spotify exige registrar una aplicación y mantener su permiso. Después se editan en «Qué aparece» |

## Descartado
- **Reproducir dentro de la aplicación:** Salvador pidió que lleve a Spotify y YouTube.
- **Logotipos de los medios:** son marcas. Se usa el nombre con letra genérica.
- **Listas personales de Spotify con su contenido:** solo se enlazan; sus canciones no son accesibles sin su API.

## 28/12/2026: vídeos en YouTube Morphe
- Los enlaces normales van a la aplicación que Android tenga asociada, o al navegador. Para elegir la modificada se usa un enlace `intent:` con su identificador, `app.morphe.android.youtube` (comprobado en el código de Morphe). Si no está instalada, se abre la dirección normal.
- Solo en Android; en el ordenador nada cambia. El widget tampoco: sigue con la dirección normal.
- Los episodios de Spotify los localiza el script de `widget-noticias` con el permiso que ya tenía.
