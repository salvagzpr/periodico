# Funcionamiento

## Recorrido
Canales RSS, API de YouTube y catálogo de Deezer → script de Google → hoja privada → `?app=1` → aplicación. El script y su formato se documentan en `widget-noticias/docs/`.

## Enlace personal
`#clave=…` lleva el identificador del script. Lo que sigue a «#» no se envía a GitHub. La aplicación lo guarda en el dispositivo y lo quita de la barra. Quien tenga ese enlace ve el quiosco y puede cambiar qué aparece: no debe compartirse.

## Archivos
| Archivo | Función |
|---|---|
| `index.html` | Estructura |
| `estilo.css` | Aspecto |
| `app.js` | Cámara, baldas, lector, televisor, transistor y libreta |
| `escena.json` | Esquinas de cada periódico, disco y pantalla, en % de la imagen. Lo genera `fuente/quiosco.py` |
| `sw.js` | Abre la aplicación sin conexión. No guarda datos ni imágenes de terceros |

## Piezas
- **Primera vista:** la primera portada de España, a un 80 % del ancho en el móvil (`lectura`); en escritorio, las cinco de la sección.
- **Imán:** al soltar de cerca, la cámara se detiene ante la portada más próxima (`iman`). De lejos o muy ampliado, el movimiento es libre.
- **Periódicos:** texto real colocado sobre cada pila mediante una transformación de perspectiva (`sobre`). La imagen de fondo aporta la luz y las sombras.
- **Un toque lejos acerca; un toque cerca abre** (`pulsa`): por debajo de unos 150 px no se lee y abrir sería a ciegas.
- **Televisor y expositor derecho:** vídeos de actualidad, por secciones. **Transistor y expositor izquierdo:** pódcast de actualidad, una emisora por sección.
- **Lo mío** (`mio`): cajón lateral con vídeos de sus canales, discos nuevos, sus listas y recomendados.
- **Luz:** orto y ocaso calculados para Sevilla, sin pedir la ubicación.
- **Actualización:** al abrir, al volver pasados 15 minutos y cada 30 con la aplicación abierta. La última prensa queda en el dispositivo.

## Conexión con Spotify
1. «Ajustes» > «Sincronización» > «Conectar Spotify» pide al script una dirección de permiso.
2. Spotify devuelve a esta página un código de un solo uso, que se quita de la barra y se envía al script.
3. El script lo canjea y guarda el permiso. La aplicación nunca lo tiene.

«Desconectar Spotify» borra el permiso, los artistas y las listas traídos de allí.
