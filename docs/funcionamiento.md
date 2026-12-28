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
- **Periódicos:** texto real colocado sobre cada pila mediante una transformación de perspectiva (`sobre`). La imagen de fondo aporta la luz y las sombras.
- **Un toque lejos acerca; un toque cerca abre** (`pulsa`): por debajo de unos 150 px no se lee y abrir sería a ciegas.
- **Televisor:** canal 1, los canales de Salvador; canal 2, actualidad.
- **Transistor:** novedades, recomendados, listas y pódcast.
- **Luz:** orto y ocaso calculados para Sevilla, sin pedir la ubicación.
- **Actualización:** al abrir, al volver pasados 15 minutos y cada 30 con la aplicación abierta. La última prensa queda en el dispositivo.
