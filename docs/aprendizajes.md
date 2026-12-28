# Aprendizajes

- `matrix3d` necesita que el elemento tenga ancho y alto en CSS. Sin ellos la aguja del dial medía 0 px y no se veía.
- `will-change` permanente deja el texto borroso al acercar: solo se activa durante el movimiento.
- Las fotografías se piden sin remitente (`no-referrer`): algunos medios rechazan enlaces desde otras webs. Si una falla, se retira y queda el texto.
- Algún canal RSS incluye como imagen un contador de visitas (`imrworldwide`). La aplicación lo descarta y no llega a pedirlo.
- El canal RSS de YouTube falla a menudo con 503 desde los servidores de Google; su API oficial respondió para los 84 canales sin fallos.
- El script responde con una redirección a `script.googleusercontent.com`. El envío debe ser `text/plain` para que el navegador no exija un permiso previo que Apps Script no contesta.
- El evento `focus` al cerrar una ventana llega antes que `close`: la cámara solo sigue al foco si la última tecla fue el tabulador.
- Para pasar código al editor de Apps Script no conviene el portapapeles: es el de Salvador y puede contener otra cosa. Se escribe en el editor con `monaco.editor.getModels()` y se compara la huella SHA-256 con el archivo local; después, guardar con el botón.
