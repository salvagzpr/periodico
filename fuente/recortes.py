"""Convierte los PNG de salida/ en las imágenes publicadas. Uso, desde la raíz: python3 fuente/recortes.py
Crea img/*.webp y escena.json (aplicación) y widget/*.png|jpg (piezas del widget, vistas de frente)."""
import json, os, cv2, numpy as np
S = 'fuente/salida/'
lee = lambda n: cv2.imread(S + n + '.png')[:, :, :3]
os.makedirs('img', exist_ok=True); os.makedirs('widget', exist_ok=True)
k, t, r = [json.load(open(f'fuente/{n}.json')) for n in ('kiosco', 'tele', 'radio')]
red = lambda q: [[round(c, 3) for c in p] for p in q]
E = {a: [red(q) for q in k[a]] for a in ('papel', 'rail', 'disco', 'peli', 'tele', 'radio')}
E['teleSola'], E['radioSola'] = red(t['tele'][0]), red(r['radio'][0])
json.dump(E, open('escena.json', 'w'), separators=(',', ':'))
for n, o in (*(('kiosco-' + c + l,) * 2 for c in ('', 'cerca-') for l in ('dia', 'tarde', 'noche')), ('tele-dia', 'tele'), ('radio-dia', 'radio')):
    cv2.imwrite(f'img/{o}.webp', lee(n), [cv2.IMWRITE_WEBP_QUALITY, 82])

def frente(im, q, w, h, m):
    """Endereza una pieza y deja un margen (izquierda, arriba, derecha, abajo) en fracción de su tamaño."""
    H, W = im.shape[:2]; l, a, d, b = m
    q = (np.array(q) * [W / 100, H / 100]).astype(np.float32)
    s = np.array([[l * w, h * (1 + a)], [w * (1 + l), h * (1 + a)], [w * (1 + l), a * h], [l * w, a * h]], np.float32)
    return cv2.warpPerspective(im, cv2.getPerspectiveTransform(q, s), (int(w * (1 + l + d)), int(h * (1 + a + b))), flags=cv2.INTER_CUBIC)

for luz in ('dia', 'noche'):
    im = lee('kiosco-' + luz)
    p = frente(im, E['papel'][12], 600, 508, (.012, .008, .02, .072))
    if luz == 'noche': p = np.clip(p.astype(np.float32) * 1.03, 0, 255).astype(np.uint8)
    cv2.imwrite(f'widget/pila-{luz}.jpg', p, [cv2.IMWRITE_JPEG_QUALITY, 88])
    cv2.imwrite(f'widget/balda-{luz}.jpg', frente(im, E['rail'][0], 900, 90, (-.3, -.1, -.35, -.1)), [cv2.IMWRITE_JPEG_QUALITY, 88])
cv2.imwrite('widget/tele.jpg', cv2.resize(lee('tele-dia'), (400, 392), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86])
cv2.imwrite('widget/radio.jpg', cv2.resize(lee('radio-dia'), (400, 392), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86])
