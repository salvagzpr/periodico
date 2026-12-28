# Diseño

## Idea
Pedida por Salvador el 28/12/2026 con dos fotografías: un quiosco de calle con toldo verde y cuerpo metálico, y un transistor plateado FM/AM. Para los vídeos, un televisor pequeño de tubo colgado en una esquina, como en los bares.

## Norma de `ops`
- **Fichas redondeadas:** no hay. Se leen periódicos, vinilos, casetes, una guía de televisión y una libreta.
- **Color fijo de fondo:** no hay. Es un lugar, con tres luces.
- **Dinamismo:** desplazamiento con inercia, acercamiento, periódico que se levanta de su pila, nieve en el televisor y aguja en el dial.
- Se respeta la preferencia de movimiento reducido.

## Imágenes
Modeladas en 3D y ya calculadas, para que el teléfono solo mueva una imagen:

`python3 fuente/quiosco.py <kiosco|tele|radio> <dia|tarde|noche> <ancho> <muestras> [cerca]`

- Requiere `pip install bpy`. Publicadas: quiosco a 2400 px y 36 muestras (unos 10 a 20 minutos cada luz, sin tarjeta gráfica); televisor y transistor a 1200 px y 40.
- Con `cerca` calcula solo la franja de las baldas (57 % a 92 % de la altura), a 4800 px y 20 muestras: `img/kiosco-cerca-*.webp`.
- Deja el PNG en `fuente/salida/` (no se sube) y las esquinas en `fuente/*.json`. Si cambia la cámara o una balda, hay que regenerar las tres luces y `escena.json`.
- `fuente/recortes.py` crea después `img/`, `escena.json` y las piezas del widget (`widget/`), que lee `widget-noticias`: no renombrarlas.
