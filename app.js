// Periódico: un quiosco por el que moverse. Datos: script privado de Google; aquí solo se muestran.
const $ = s => document.querySelector(s), W = 1200, H = 912, MIN = 60000, DIA = 86400000;
const nuevo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('periodico-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('periodico-' + k, JSON.stringify(v)); } catch {} } };
const SEC = [['espana', 'España'], ['mundo', 'Mundo'], ['economia', 'Economía'], ['tecno', 'Tecnología'], ['deportes', 'Deportes'], ['historia', 'Historia']];
const LETRA = { 'El País': 0, 'El Mundo': 1, 'ABC': 2, 'elDiario.es': 3, 'The Guardian': 4, 'Marca': 5, 'La Brújula Verde': 6, 'infoLibre': 5, 'The Objective': 4, 'El Salto': 5, 'Newtral': 3, 'BBC Mundo': 2, 'BBC News': 2, 'BBC Sport': 2, 'El Orden Mundial': 1, 'DW': 3, 'Xataka': 3, 'Hipertextual': 2, 'El Blog Salmón': 4, 'Desperta Ferro': 6 };
const FONDO = ['', '#fff', '#e9f0f7', '#fff', '#f6efe0', '#fff8d6', '#efe4c8'], CORTE = ['der', 'ban', 'tab', 'der', 'ban', 'tab', 'der'];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const enlace = u => /^https:\/\//.test(u || '') ? u : '#';
const letra = m => LETRA[m] ?? [...m].reduce((a, c) => a + c.charCodeAt(0), 0) % 7;
const hora = ms => { if (!ms) return ''; const f = new Date(ms), h = new Date(); return f.toDateString() === h.toDateString() ? f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', ''); };
let aviso_; const aviso = (t, ms = 3200) => { const a = $('#aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(aviso_); aviso_ = setTimeout(() => a.classList.remove('ve'), ms); };

// ENLACE PERSONAL. La clave viaja tras «#», que no llega a GitHub, y se quita de la barra al guardarla.
const enHash = /clave=([\w-]{20,})/.exec(location.hash); if (enHash) { mem.set('clave', enHash[1]); history.replaceState(null, '', location.pathname); }
const clave = () => mem.get('clave', ''), api = () => 'https://script.google.com/macros/s/' + clave() + '/exec';
let D = mem.get('datos', null), E, tanda = mem.get('tanda', {}), soloAbierto = mem.get('abierto', false), leidas = new Set(mem.get('leidas', []));
const lista = s => (D?.w?.[s]?.n || []).map(x => /imrworldwide|pixel/.test(x[6]) ? Object.assign([...x], { 6: '' }) : x).filter(x => !soloAbierto || x[5] & 1);

// HORA Y LUZ. Orto y ocaso aproximados para Sevilla; la imagen cambia de día a tarde y a noche.
function luz() {
  const a = new Date(), n = Math.floor((a - new Date(a.getFullYear(), 0, 0)) / DIA), dec = -23.44 * Math.cos(2 * Math.PI * (n + 10) / 365) * Math.PI / 180, medio = Math.acos(-Math.tan(37.4 * Math.PI / 180) * Math.tan(dec)) * 720 / Math.PI;
  const cenit = 720 + 24 - a.getTimezoneOffset() * 0 + (-a.getTimezoneOffset()), t = a.getHours() * 60 + a.getMinutes(), sale = cenit - medio, pone = cenit + medio;
  return t < sale - 20 || t > pone + 30 ? 'noche' : t > pone - 75 || t < sale + 40 ? 'tarde' : 'dia';
}
function ponLuz() {
  const l = luz(), f = $('#fondos'); $('#capa').className = l; if (f.dataset.l === l) return; f.dataset.l = l;
  const g = nuevo('div'), trae_ = (n, c) => { const i = new Image(); i.alt = ''; i.className = c; i.src = `img/${n}-${l}.webp?v=1`; return i.decode().catch(() => {}).then(() => { g.append(i); requestAnimationFrame(() => i.classList.add('ve')); }); };
  f.append(g); trae_('kiosco', '').then(() => { setTimeout(() => [...f.children].forEach(x => x !== f.lastElementChild && x.remove()), 2600); trae_('kiosco-cerca', 'cerca'); });
}

// Coloca un elemento de w x h sobre cuatro esquinas de la imagen (abajo izq., abajo der., arriba der., arriba izq., en %)
function sobre(e, q, w, h, AW = W, AH = H) {
  const [c, b, a, d] = [q[0], q[1], q[2], q[3]].map(p => [p[0] / 100 * AW, p[1] / 100 * AH]), [x0, y0] = d, [x1, y1] = a, [x2, y2] = b, [x3, y3] = c;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, k = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / k, i = (dx1 * dy3 - dx3 * dy1) / k;
  e.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(9)).join()})`;
  e.classList.add('q'); return e;
}
const marco = q => { const x = q.map(p => p[0] / 100 * W), y = q.map(p => p[1] / 100 * H); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const union = qs => qs.map(marco).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const foto = (src, clase) => { const i = new Image(); i.className = clase || ''; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.referrerPolicy = 'no-referrer'; i.onerror = () => i.remove(); i.src = src; return i; };
const mini = u => { const v = /[?&]v=([\w-]{11})/.exec(u || ''); return v ? 'https://i.ytimg.com/vi/' + v[1] + '/' : ''; };

// PORTADAS EN LAS BALDAS
function portada(x, sec, n, hueco) {
  const f = letra(x[4]), corte = x[6] ? CORTE[(f + hueco) % 7] : 'sin', e = nuevo('button', `hoja f${f} t-${corte}`), cab = nuevo('span', 'cab'), T = x[0], tam = corte === 'sin' ? (T.length < 60 ? 39 : T.length < 95 ? 33 : 28) : corte === 'der' ? (T.length < 60 ? 30 : T.length < 95 ? 25 : 21) : (T.length < 55 ? 30 : T.length < 95 ? 25 : 21);
  const b = nuevo('b', '', x[4]); if (x[4].length > 12) b.style.fontSize = Math.max(19, 400 / x[4].length) + 'px'; cab.append(b, nuevo('i', '', hora(x[3])));
  const t = nuevo('span', 'tit', T); t.style.fontSize = tam + 'px'; t.lang = /Guardian|BBC (News|Sport)/.test(x[4]) ? 'en' : 'es';
  e.style.backgroundColor = FONDO[f]; e.append(cab);
  const ent = nuevo('span', 'ent', x[1]); ent.style.display = 'block'; ent.lang = t.lang;
  if (corte === 'der') e.append(foto(x[6], 'foto'), t, ent), ent.style.columns = 1; else if (corte === 'ban') e.append(t, foto(x[6], 'foto'), ent); else if (corte === 'tab') e.append(t, foto(x[6], 'foto'), ent); else e.append(t, ent);
  if (leidas.has(x[2])) e.classList.add('leida');
  e.setAttribute('aria-label', [x[4], T, x[5] & 1 ? 'en abierto' : '', x[5] & 2 ? 'medio independiente' : ''].filter(Boolean).join('. ')); e.onclick = () => pulsa(e, () => leer(sec, n, e)); return e;
}
const porTanda = 5;
function baldas() {
  $('#capa').querySelectorAll('.hoja,.riel').forEach(e => e.remove());
  SEC.forEach(([s, nom], k) => {
    const l = lista(s), tot = Math.max(1, Math.ceil(l.length / porTanda)), t = (tanda[s] || 0) % tot, base = Math.floor(k / 2) * 10 + (k % 2) * 5;
    for (let i = 0; i < porTanda; i++) { const n = t * porTanda + i, x = l[n]; if (x) $('#capa').append(sobre(portada(x, s, n, i), E.papel[base + i], 360, 305)); }
    const r = sobre(nuevo('button', 'riel'), E.rail[k], 930, 42); r.append(nuevo('span', '', nom)); if (tot > 1) r.append(nuevo('em', '', `Más prensa ${t + 1}/${tot} ›`));
    r.setAttribute('aria-label', `${nom}. Tanda ${t + 1} de ${tot}. Traer más prensa`); r.onclick = () => { tanda[s] = (t + 1) % tot; mem.set('tanda', tanda); baldas(); irA(s); }; $('#capa').append(r);
  });
}
const videos = k => (k ? [SEC[k - 1]] : SEC).flatMap(s => D?.w?.[s[0]]?.v || []).filter((x, i, l) => l.findIndex(y => y[1] === x[1]) === i).sort((a, b) => b[2] - a[2]);
const podcasts = k => (k ? [SEC[k - 1]] : SEC).flatMap(s => (D?.w?.[s[0]]?.a || []).map(x => [...x.slice(0, 4), s[1]])).sort((a, b) => b[2] - a[2]);
const TINTA = ['#a3271c', '#1f5c93', '#8a5a10', '#2c6b45', '#643a78', '#1b1a18'], tinta = m => TINTA[[...m].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];
function escaparate() {
  $('#capa').querySelectorAll('.disco,.peli,.pant,.toca').forEach(e => e.remove());
  const pods = podcasts(0); E.disco.forEach((q, i) => { const x = pods[(i % 4) + (2 - Math.floor(i / 4)) * 4]; if (!x) return; const b = sobre(nuevo('button', 'disco'), q, 200, 200), f = nuevo('span', 'sin'); f.style.background = tinta(x[3]); f.append(nuevo('small', '', x[3]), x[0]); b.append(f); b.setAttribute('aria-label', `Pódcast ${x[3]}: ${x[0]}. Abrir en Spotify`); b.onclick = () => pulsa(b, () => abrir(x[1])); $('#capa').append(b); });
  const v = videos(0); E.peli.forEach((q, i) => { const x = v[i + 1]; if (!x) return; const b = sobre(nuevo('button', 'peli'), q, 300, 169); b.append(foto(mini(x[1]) + 'mqdefault.jpg'), nuevo('b', '', x[0])); b.setAttribute('aria-label', `Vídeo de ${x[3]}: ${x[0]}. Abrir en YouTube`); b.onclick = () => pulsa(b, () => abrir(x[1])); $('#capa').append(b); });
  const p = sobre(nuevo('div', 'pant'), E.tele[0], 400, 300), v0 = v[0]; if (v0) p.append(foto(mini(v0[1]) + 'hqdefault.jpg')); $('#capa').append(p);
  for (const [n, c, f, l] of [['tele', [78.4, 17.5, 90.4, 39], tele, 'Televisor: vídeos de actualidad'], ['radio', [53.4, 36.5, 61.6, 49.8], radio, 'Transistor: pódcast de noticias']]) { const b = nuevo('button', 'toca'); b.style.cssText = `left:${c[0]}%;top:${c[1]}%;width:${c[2] - c[0]}%;height:${c[3] - c[1]}%`; b.setAttribute('aria-label', l); b.onclick = () => { if (!movido) f(); }; $('#capa').append(b); }
}
const abrir = u => { if (enlace(u) === '#') return; const a = fuera_(document.createElement('a'), u); document.body.append(a); a.click(); a.remove(); };
// VÍDEOS: en Android se piden directamente a la aplicación elegida. Si no está instalada, Chrome abre la dirección normal.
const APPS_YT = { morphe: ['YouTube Morphe', 'app.morphe.android.youtube'], oficial: ['YouTube', 'com.google.android.youtube'], web: ['Navegador', ''] };
const destinoV = u => { const m = /^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]{11})/.exec(u || ''), p = (APPS_YT[mem.get('yt', 'morphe')] || APPS_YT.morphe)[1]; return m && p && /Android/i.test(navigator.userAgent) ? `intent://www.youtube.com/watch?v=${m[1]}#Intent;scheme=https;package=${p};S.browser_fallback_url=${encodeURIComponent(u)};end` : enlace(u); };

// CÁMARA: arrastrar, pellizcar, rueda, doble toque y teclas
const calle = $('#calle'), mundo = $('#mundo'); let vista = { x: 0, y: 0, s: 1 }, movido = false, anima = 0; const dedos = new Map();
const minimo = () => Math.max(innerWidth / W, innerHeight / H), maximo = () => Math.max(6, minimo() * 6);
function pinta() { const s = vista.s = Math.min(maximo(), Math.max(minimo(), vista.s)); vista.x = Math.min(0, Math.max(innerWidth - W * s, vista.x)); vista.y = Math.min(0, Math.max(innerHeight - H * s, vista.y)); mundo.style.transform = `translate(${vista.x}px,${vista.y}px) scale(${s})`; }
let reposo_; const mueve = () => { calle.classList.add('mueve'); clearTimeout(reposo_); reposo_ = setTimeout(() => { calle.classList.remove('mueve'); marcaCartel(); }, 160); };
function escala(f, cx, cy) { destino = ''; const s = Math.min(maximo(), Math.max(minimo(), vista.s * f)), k = s / vista.s; vista.x = cx - (cx - vista.x) * k; vista.y = cy - (cy - vista.y) * k; vista.s = s; pinta(); mueve(); }
function vuela(d, ms = 900) {
  cancelAnimationFrame(anima); const a = { ...vista }; d.s = Math.min(maximo(), Math.max(minimo(), d.s)); if (quieto || !ms) { vista = d; pinta(); marcaCartel(); return; }
  const t0 = performance.now(), ca = [(innerWidth / 2 - a.x) / a.s, (innerHeight / 2 - a.y) / a.s], cb = [(innerWidth / 2 - d.x) / d.s, (innerHeight / 2 - d.y) / d.s];
  (function paso(t) { const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = ms < 500 ? 1 - (1 - p) ** 3 : p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, s = a.s * (d.s / a.s) ** e; vista = { s, x: innerWidth / 2 - (ca[0] + (cb[0] - ca[0]) * e) * s, y: innerHeight / 2 - (ca[1] + (cb[1] - ca[1]) * e) * s }; pinta(); mueve(); if (p < 1) anima = requestAnimationFrame(paso); })(t0);
}
const libre = () => innerHeight - 88;
function encuadra([x0, y0, x1, y1], s, izq) { const cx = izq ? null : (x0 + x1) / 2; return { s, x: izq ? 14 - x0 * s : innerWidth / 2 - cx * s, y: libre() / 2 - (y0 + y1) / 2 * s }; }
const HOJA = 88, movil = () => innerWidth <= 800;   // HOJA: ancho de una portada con el quiosco a escala 1
const lectura = () => Math.min(innerWidth * .8 / HOJA, libre() * .62 / 78);   // en el móvil, una portada casi a todo el ancho
const esPrensa = n => SEC.some(s => s[0] === n);
const base = n => { const k = SEC.findIndex(s => s[0] === n); return Math.floor(k / 2) * 10 + (k % 2) * 5; };
const zona = n => esPrensa(n) ? union([...E.papel.slice(base(n), base(n) + 5), E.rail[SEC.findIndex(s => s[0] === n)]]) : n === 'pods' ? union(E.disco) : union([...E.peli, ...E.tele]);
const ante = (q, s) => { const m = marco(q); return { s, x: innerWidth / 2 - (m[0] + m[2]) / 2 * s, y: Math.max(22, (libre() - (m[3] - m[1]) * s) * .16) - m[1] * s }; };   // una portada, centrada y arriba
function destinoDe(n) {
  if (n === 'todo') return { s: minimo(), x: (innerWidth - W * minimo()) / 2, y: (innerHeight - H * minimo()) / 2 };
  const z = zona(n); if (!esPrensa(n)) return encuadra(z, Math.min(innerWidth * .94 / (z[2] - z[0]), libre() / (z[3] - z[1]) * .94));
  if (movil()) return ante(E.papel[base(n)], lectura());
  const s = Math.min(innerWidth * .94 / (z[2] - z[0]), libre() * .8 / (z[3] - z[1])), d = encuadra(z, s); d.y = 26 - z[1] * s; return d;
}
function irA(n, ms) { destino = n; vuela(destinoDe(n), ms); }
// Al soltar de cerca, la cámara se detiene ante la portada más próxima y no a medias entre dos.
function iman(vx, vy) {
  if (!movil() || vista.s < lectura() * .8 || vista.s > lectura() * 1.5) return false;
  const cx = (innerWidth / 2 - vista.x - vx * 190) / vista.s, cy = (libre() * .4 - vista.y - vy * 190) / vista.s; let q, mejor = 1e9;
  for (const p of E.papel) { const m = marco(p), dx = cx - (m[0] + m[2]) / 2, dy = cy - (m[1] + m[3]) / 2, k = Math.hypot(dx, dy); if (k < mejor) { mejor = k; q = p; } }
  if (mejor > 95) return false; vuela(ante(q, vista.s), 380); return true;
}
// Un toque lejos acerca; un toque cerca abre
function pulsa(e, f) { if (movido) return; const r = e.getBoundingClientRect(); if (r.width >= Math.min(150, innerWidth * .36)) return f(); const s = Math.max(vista.s * 1.4, innerWidth * (innerWidth > 800 ? .2 : .6) / (r.width / vista.s)), cx = (r.left + r.width / 2 - vista.x) / vista.s, cy = (r.top + r.height / 2 - vista.y) / vista.s; vuela({ s, x: innerWidth / 2 - cx * s, y: libre() / 2 - cy * s }, 600); }
let tecla = '', vel = [0, 0], ult = 0, ini, sep0;
calle.addEventListener('pointerdown', e => { cancelAnimationFrame(anima); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) { movido = false; ini = [e.clientX, e.clientY]; vel = [0, 0]; } sep0 = 0; });
addEventListener('pointermove', e => {
  const p = dedos.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
  if (dedos.size === 1) { if (!movido && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) < 9) return; movido = true; destino = ''; calle.classList.add('arrastra'); vista.x += dx; vista.y += dy; const t = performance.now(), dt = Math.max(8, t - ult); vel = [vel[0] * .6 + dx / dt * .4, vel[1] * .6 + dy / dt * .4]; ult = t; dedos.set(e.pointerId, [e.clientX, e.clientY]); pinta(); mueve(); return; }
  movido = true; dedos.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...dedos.values()], sep = Math.hypot(a[0] - b[0], a[1] - b[1]); vista.x += dx / 2; vista.y += dy / 2; if (sep0) escala(sep / sep0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); else pinta(); sep0 = sep;
});
const suelta = e => { if (!dedos.delete(e.pointerId)) return; sep0 = 0; if (dedos.size) return; calle.classList.remove('arrastra'); const vivo = performance.now() - ult < 60; if (movido && iman(vivo ? vel[0] : 0, vivo ? vel[1] : 0)) ; else if (movido && !quieto && performance.now() - ult < 60) { let t = performance.now(); (function sigue(n) { const dt = Math.min(40, n - t); t = n; vista.x += vel[0] * dt; vista.y += vel[1] * dt; vel = vel.map(v => v * .94 ** (dt / 16)); pinta(); mueve(); if (Math.hypot(...vel) > .02) anima = requestAnimationFrame(sigue); })(t); } setTimeout(() => { movido = false; }, 30); };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
calle.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anima); escala(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
calle.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible') || tecla !== 'Tab') return; calle.scrollTo(0, 0); const r = e.target.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight - 80) { const cx = (r.left + r.width / 2 - vista.x) / vista.s, cy = (r.top + r.height / 2 - vista.y) / vista.s; vuela({ s: vista.s, x: innerWidth / 2 - cx * vista.s, y: innerHeight / 2 - cy * vista.s }, 300); } });
calle.addEventListener('scroll', () => calle.scrollTo(0, 0));
addEventListener('keydown', e => { tecla = e.key; }, true);
addEventListener('keydown', e => { if ($('dialog[open]')) return; const k = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[e.key]; if (k) { vuela({ s: vista.s, x: vista.x + k[0], y: vista.y + k[1] }, 200); e.preventDefault(); } else if (e.key === '+' || e.key === '-') escala(e.key === '+' ? 1.25 : .8, innerWidth / 2, innerHeight / 2); });
addEventListener('resize', () => { if (destino && destino !== 'todo') vista = destinoDe(destino); pinta(); });

// CARTELES
const CARTELES = [...SEC, ['videos', 'Vídeos'], ['pods', 'Pódcast'], ['todo', 'Todo el quiosco'], ['libreta', 'Ajustes']];
function carteles() { CARTELES.forEach(([id, t]) => { const b = nuevo('button', '', t); b.dataset.id = id; b.onclick = () => id === 'libreta' ? libreta() : irA(id); $('#carteles').append(b); }); }
let destino = '';
function marcaCartel() { const cx = (innerWidth / 2 - vista.x) / vista.s, cy = (libre() * (movil() ? .3 : .5) - vista.y) / vista.s; let cual = destino || 'todo'; if (!destino && vista.s > minimo() * 1.15) for (const id of [...SEC.map(s => s[0]), 'videos', 'pods']) { const z = zona(id); if (cx >= z[0] - 8 && cx <= z[2] + 8 && cy >= z[1] - 12 && cy <= z[3] + 8) cual = id; } for (const b of $('#carteles').children) { const si = b.dataset.id === cual; if (si && b.getAttribute('aria-pressed') !== 'true') $('#carteles').scrollTo({ left: b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); b.setAttribute('aria-pressed', si); } }

// VENTANAS. El botón Atrás del móvil las cierra.
function abre(d) { if (d.open) return; d.showModal(); history.pushState({ v: d.id }, ''); }
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('close', () => { if (history.state?.v === d.id) history.back(); }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
addEventListener('popstate', () => { const d = $('dialog[open]'); if (d) d.close(); });
const cierra = d => { const b = nuevo('button', 'cierra', '×'); b.setAttribute('aria-label', 'Cerrar'); b.onclick = () => d.close(); return b; };

// LECTOR
function leer(sec, n, desde) {
  const l = lista(sec), x = l[n], d = $('#lector'); if (!x) return; const f = letra(x[4]), p = nuevo('article', `plana f${f}`), cab = nuevo('header', 'cab'), pie = nuevo('i'); p.style.backgroundColor = FONDO[f] || '';
  pie.append(nuevo('span', '', SEC.find(s => s[0] === sec)[1]), nuevo('span', '', x[3] ? new Date(x[3]).toLocaleString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '')); cab.append(nuevo('b', '', x[4]), pie);
  const h = nuevo('h2', 'tit', x[0]), a = nuevo('a', 'leer', 'Leer en ' + x[4]); h.lang = /Guardian|BBC (News|Sport)/.test(x[4]) ? 'en' : 'es'; a.href = enlace(x[2]); a.target = '_blank'; a.rel = 'noopener noreferrer'; const ya = () => { leidas.add(x[2]); mem.set('leidas', [...leidas].slice(-400)); desde?.classList.add('leida'); }; a.onclick = ya;
  p.append(cab, h); if (x[6]) p.append(foto(x[6])); const s = nuevo('div', 'sellos'); if (x[5] & 1) s.append(nuevo('span', 'sello ab', 'EN ABIERTO')); if (x[5] & 2) s.append(nuevo('span', 'sello in', 'INDEPENDIENTE')); if (s.children.length) p.append(s); if (x[1]) { const e = nuevo('p', '', x[1]); e.lang = h.lang; p.append(e); } p.append(a);
  const v = (D.w[sec].v || []).find(y => y[4]), o = (D.w[sec].a || []).find(y => y[4]); for (const [y, t] of [[v, 'Vídeo relacionado con la sección'], [o, 'Pódcast relacionado con la sección']]) if (y) { const e = fuera_(nuevo('a', 'sigue'), y[1]); const c = nuevo('span', '', y[0]); c.append(nuevo('small', '', t + ' · ' + y[3])); e.append(c); p.append(e); }
  const nav = nuevo('nav', 'pasa'); for (const [k, t] of [[-1, '‹ Anterior'], [1, 'Siguiente ›']]) { const b = nuevo('button', '', t); if (!l[n + k]) b.style.visibility = 'hidden'; b.onclick = () => leer(sec, n + k); nav.append(b); } p.append(nav);
  d.replaceChildren(p, cierra(d)); const abierta = d.open; abre(d); p.tabIndex = -1; p.focus({ preventScroll: true });
  if (!quieto) { const r = desde?.getBoundingClientRect(), m = p.getBoundingClientRect(); p.animate(r && !abierta ? [{ transform: `translate(${r.left + r.width / 2 - m.left - m.width / 2}px,${r.top + r.height / 2 - m.top - m.height / 2}px) scale(${r.width / m.width}) rotate(-5deg)`, opacity: .4 }, { transform: 'rotate(1deg)', opacity: 1, offset: .75 }, { transform: 'none' }] : [{ transform: 'translateX(34px) rotate(1.4deg)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: abierta ? 240 : 480, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
}

// TELEVISOR
let canal = 0, puesto = 0;
const parrilla = () => videos(canal), CANAL = ['Todo', ...SEC.map(s => s[1])];
function objeto(n, q, w, h, dentro) { const o = nuevo('div', 'obj'), i = new Image(); i.src = `img/${n}.webp?v=1`; i.alt = ''; o.append(i, dentro); dentro.style.width = w + 'px'; dentro.style.height = h + 'px'; const mide = () => sobre(dentro, q, w, h, o.clientWidth, o.clientHeight); new ResizeObserver(mide).observe(o); return o; }
function nieve(c) { if (quieto) return; const x = c.getContext('2d'); c.width = 100; c.height = 75; c.style.opacity = 1; const t0 = performance.now(); (function f(t) { const d = x.createImageData(100, 75); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 230; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); if (t - t0 < 260) requestAnimationFrame(f); else c.style.opacity = 0; })(t0); }
function tele() {
  const d = $('#tele'), p = nuevo('div', 'pant'), num = nuevo('span', 'num'), osd = nuevo('span', 'osd'), n = nuevo('canvas'), caja = nuevo('span'), abajo = nuevo('div', 'abajo'), mando = nuevo('div', 'mando'), guia = nuevo('section', 'guia'), ver = nuevo('a', '', 'Ver en YouTube'); p.append(caja, num, osd, n); p.style.cursor = 'pointer'; p.onclick = () => ver.click();
  const pon = (k, sin) => { const l = parrilla(); puesto = l.length ? (k + l.length) % l.length : 0; const x = l[puesto]; caja.replaceChildren(); num.textContent = canal + 1; if (x) { const f = foto(mini(x[1]) + 'hqdefault.jpg'); f.loading = 'eager'; caja.append(f); osd.replaceChildren(nuevo('small', '', x[3] + ' · ' + hora(x[2])), x[0]); fuera_(ver, x[1]); ver.style.visibility = ''; } else { osd.textContent = 'Sin emisión'; ver.style.visibility = 'hidden'; } if (!sin) nieve(n); guia.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === puesto)); };
  const lista_ = () => { guia.replaceChildren(nuevo('h3', '', 'Programación: ' + (canal ? CANAL[canal] : 'actualidad')), ...parrilla().map((x, i) => { const b = nuevo('button'), c = nuevo('span', '', x[0]); c.prepend(nuevo('b', '', x[3])); b.append(nuevo('time', '', hora(x[2])), c); b.onclick = () => { pon(i); d.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); }; return b; })); };
  const bot = (t, l, f) => { const b = nuevo('button', '', t); b.setAttribute('aria-label', l); b.onclick = f; mando.append(b); return b; };
  bot('▲', 'Vídeo anterior', () => pon(puesto - 1)); bot('▼', 'Vídeo siguiente', () => pon(puesto + 1)); const ch = bot('', 'Cambiar de sección', () => { let k = canal; do k = (k + 1) % 7; while (k && !videos(k).length); canal = k; ch.textContent = 'Canal: ' + CANAL[canal]; lista_(); pon(0); }); ch.className = 'ancho'; ch.textContent = 'Canal: ' + CANAL[canal]; mando.append(ver);
  abajo.append(mando, guia); d.replaceChildren(cierra(d), objeto('tele', E.teleSola, 400, 300, p), abajo); lista_(); pon(puesto, true); abre(d); d.scrollTop = 0; nieve(n);
}

// TRANSISTOR: pódcast de actualidad, una emisora por sección
let emisora = 0;
const fuera_ = (e, u) => { e.href = destinoV(u); if (/^intent:/.test(e.getAttribute('href'))) e.removeAttribute('target'); else e.target = '_blank'; e.rel = 'noopener'; return e; };
const cinta = (t, s, u) => { const a = fuera_(nuevo('a', 'cinta'), u), e = nuevo('span', 'eti'); a.style.setProperty('--c', tinta(s || t)); e.append(nuevo('b', '', t), nuevo('small', '', s)); a.append(e); return a; };
const vinilo = (t, s, u, c) => { const a = fuera_(nuevo('a', 'vinilo'), u), f = nuevo('span', 'funda'), sin = () => nuevo('span', '', t); if (c) { const i = foto(c); i.onerror = () => i.replaceWith(sin()); f.append(i); } else f.append(sin()); a.append(f, nuevo('b', '', t), nuevo('small', '', s)); return a; };
function radio() {
  const d = $('#radio'), dial = nuevo('div', 'dial'), aguja = nuevo('i', 'aguja'), abajo = nuevo('div', 'abajo'), emi = nuevo('div', 'emisoras'), fuera = nuevo('div', 'cintas');
  const sint = k => { emisora = k; for (const b of emi.children) b.setAttribute('aria-pressed', +b.dataset.k === k); aguja.style.top = 27 + k * 9 + '%'; fuera.replaceChildren(...podcasts(k).map(x => cinta(x[0], x[3] + ' · ' + hora(x[2]), x[1]))); if (!fuera.children.length) fuera.append(nuevo('p', '', 'Nada en esta emisora por ahora.')); };
  CANAL.forEach((t, k) => { if (k && !podcasts(k).length) return; const b = nuevo('button', '', t); b.dataset.k = k; b.onclick = () => sint(k); emi.append(b); });
  dial.append(aguja); aguja.style.cssText = 'left:29%;width:42%'; dial.style.cursor = 'pointer'; dial.onclick = () => { const l = [...emi.children].map(b => +b.dataset.k); sint(l[(l.indexOf(emisora) + 1) % l.length]); };
  abajo.append(emi, fuera); d.replaceChildren(cierra(d), objeto('radio', E.radioSola, 430, 740, dial), abajo); sint(emisora); abre(d); d.scrollTop = 0;
}

// LO MÍO: el cajón lateral con sus canales y su música. Cerrado mientras no lo toque.
function mio() {
  const d = $('#mio'), c = nuevo('div', 'cajonera'), e = D?.e || {}, mes = t => new Date(t).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const fila = (t, l, vacio) => { const s = nuevo('section'), f = nuevo('div', 'tira'); s.append(nuevo('h3', '', t)); if (l.length) f.append(...l); s.append(l.length ? f : nuevo('p', '', vacio)); c.append(s); };
  c.append(nuevo('h2', '', 'Lo mío'));
  fila('Mis canales de YouTube', (D?.y || []).slice(0, 40).map(x => { const a = fuera_(nuevo('a', 'vhs'), x[1]); a.append(foto(mini(x[1]) + 'mqdefault.jpg'), nuevo('b', '', x[0]), nuevo('small', '', x[3] + ' · ' + hora(x[2]))); return a; }), 'Sin vídeos recientes.');
  fila('Discos nuevos de mis artistas', (D?.m || []).map(x => vinilo(x[0], `${x[3]} · ${mes(x[2])}`, x[1], x[4])), 'Sin discos recientes.');
  fila('Mis listas de Spotify', (D?.l || []).filter(x => x[3]).map(x => cinta(x[0], x[1], x[2])), 'Sin listas.');
  fila('Para descubrir', (D?.r || []).map(x => vinilo(x[0], x[3], x[1], x[4])), 'Sin recomendados.');
  const pie = nuevo('p', 'pie', `YouTube: ${e.ya ? 'vídeos al día, ' + hora(e.ya) : 'pendiente'}${e.ys === 'otra cuenta' ? '; la lista de canales espera a que una sus dos cuentas' : ''}. Spotify: ${e.sp === 'sí' ? 'al día, ' + hora(e.sa) : e.sp === 'caducada' ? 'la conexión ha caducado' : 'sin conectar'}.`), b = nuevo('button', 'bot', 'Elegir qué aparece'); b.onclick = () => { d.close(); setTimeout(libreta, 60); }; c.append(pie, b);
  d.replaceChildren(c, cierra(d)); abre(d); c.scrollTop = 0;
}
async function conecta() { aviso('Abriendo Spotify…', 9000); try { location.href = (await manda({ a: 'spotify' })).url; } catch (x) { aviso(x.message, 5000); } }
async function vuelve(q) {   // Spotify devuelve aquí el permiso; lo guarda el script, no la aplicación
  if (q.get('error')) return aviso('Spotify no se ha conectado', 5000);
  aviso('Conectando con Spotify…', 60000);
  try { await manda({ a: 'spotifycodigo', code: q.get('code'), state: q.get('state') }); aviso('Spotify conectado. Trayendo sus artistas y listas, tarda un par de minutos…', 200000); await manda({ a: 'sincroniza' }).catch(() => {}); await trae(true); } catch (x) { aviso(x.message, 7000); }
}

// LIBRETA: qué aparece
async function manda(o) { const r = await fetch(api(), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(o) }), j = await r.json(); if (!j.ok) throw new Error(j.error || 'No se ha guardado'); return j; }
function libreta() {
  const d = $('#libreta'), c = nuevo('div', 'cuad'), conf = D?.c || { canales: [], artistas: [] }; c.append(nuevo('h2', '', 'Qué aparece en mi quiosco'));
  const fila = (t, s, si, f) => { const l = nuevo('label', 'fila'), i = nuevo('input'); i.type = 'checkbox'; i.checked = si; i.onchange = () => f(i); l.append(i, nuevo('span', '', t)); if (s) l.append(nuevo('small', '', s)); return l; };
  const guarda = (o, x, k) => async i => { i.disabled = true; try { await manda({ a: 'ver', ver: i.checked, ...o }); x[k] = i.checked ? 1 : 0; mem.set('datos', D); aviso(i.checked ? 'Anotado. Aparecerá en la próxima actualización' : 'Anotado. Dejará de aparecer'); if (!i.checked && o.tipo === 'canal') D.y = D.y.filter(v => v[3] !== x[0]); if (!i.checked && o.tipo === 'artista') D.m = D.m.filter(v => v[3] !== x[0]); mem.set('datos', D); } catch (e) { i.checked = !i.checked; aviso('No se ha guardado: ' + e.message, 5000); } i.disabled = false; };
  c.append(fila('Solo prensa en abierto', '', soloAbierto, i => { soloAbierto = i.checked; mem.set('abierto', soloAbierto); tanda = {}; baldas(); }));
  if (/Android/i.test(navigator.userAgent)) { const l = nuevo('label', 'fila'), s = nuevo('select'); for (const [k, [t]] of Object.entries(APPS_YT)) { const o = nuevo('option', '', t); o.value = k; s.append(o); } s.value = mem.get('yt', 'morphe'); s.onchange = () => { mem.set('yt', s.value); escaparate(); aviso('Los vídeos se abrirán en ' + APPS_YT[s.value][0]); }; l.append(nuevo('span', '', 'Abrir los vídeos en'), s); c.append(l); }
  if (clave()) {
    const bloque = (t, filas, ph, a) => { const e = nuevo('details'), s = nuevo('summary'); s.append(nuevo('span', '', `${t} (${filas.length})`)); e.append(s); if (ph) { const f = nuevo('form', 'pon'), i = nuevo('input'), b = nuevo('button', '', 'Añadir'); i.placeholder = ph; i.setAttribute('aria-label', ph); f.append(i, b); f.onsubmit = async v => { v.preventDefault(); if (!i.value.trim()) return; b.disabled = true; try { const r = await manda({ a, nombre: i.value.trim() }); aviso(`Añadido: ${r.nombre}. Aparecerá en la próxima actualización`, 5000); i.value = ''; } catch (x) { aviso(x.message, 5000); } b.disabled = false; }; e.append(f); } e.append(...filas); return e; };
    c.append(bloque('Canales de YouTube', conf.canales.map(x => fila(x[0], '', x[2], guarda({ tipo: 'canal', id: x[1] }, x, 2))), 'Escriba el @nombre del canal', 'canal'), bloque('Artistas', conf.artistas.map(x => fila(x[0], x[2], x[1], guarda({ tipo: 'artista', id: x[0] }, x, 1))), 'Nombre del artista', 'artista'), bloque('Listas de Spotify', (D?.l || []).map(x => fila(x[0], '', x[3], guarda({ tipo: 'lista', id: x[2] }, x, 3)))));
    const sp = D?.e?.sp, z = nuevo('details'), zb = nuevo('button', 'bot', sp === 'sí' ? 'Volver a conectar' : 'Conectar Spotify'), zs = nuevo('button', 'bot', 'Sincronizar YouTube y Spotify ahora'); z.append(nuevo('summary', '', 'Sincronización'), nuevo('p', '', `YouTube se revisa cada 2 horas y Spotify cada 8. ${D?.e?.ys === 'otra cuenta' ? 'Sus suscripciones están en su otra cuenta de YouTube: se seguirán solas cuando una las dos. ' : ''}Spotify está ${sp === 'sí' ? 'conectado' : sp === 'caducada' ? 'desconectado: el permiso ha caducado' : 'sin conectar'}.`), zs, zb); zb.onclick = conecta;
    zs.onclick = async () => { zs.disabled = true; aviso('Sincronizando, tarda un par de minutos…', 200000); try { await manda({ a: 'sincroniza' }); d.close(); await trae(true); } catch (x) { aviso(x.message, 5000); } zs.disabled = false; };
    if (sp === 'sí') { const zf = nuevo('button', 'bot', 'Desconectar Spotify'); zf.onclick = async () => { if (zf.dataset.s !== '1') { zf.dataset.s = 1; zf.textContent = 'Pulse otra vez: borra sus artistas y listas de aquí'; return; } try { await manda({ a: 'spotifyfuera' }); aviso('Spotify desconectado'); d.close(); trae(); } catch (x) { aviso(x.message, 5000); } }; z.append(zf); } c.append(z);
    const b = nuevo('button', 'bot', 'Traer lo último ahora'); b.style.marginTop = '20px'; b.onclick = () => { d.close(); trae(true); }; c.append(b, nuevo('p', '', D?.at ? 'Prensa reunida el ' + new Date(D.at).toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '. Los medios de noticias se cambian en la hoja «Noticias».' : ''));
    const o = nuevo('details'); o.append(nuevo('summary', '', 'Conectar otro dispositivo')); const q = nuevo('button', 'bot', 'Copiar mi enlace personal'); q.onclick = async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname + '#clave=' + clave()); aviso('Enlace copiado. No lo comparta: da acceso a su quiosco'); } catch { aviso('El navegador no ha dejado copiarlo'); } }; o.append(q); c.append(o);
  } else { const f = nuevo('form', 'pon'), i = nuevo('input'), b = nuevo('button', '', 'Abrir'); i.placeholder = 'Pegue aquí su enlace personal'; i.setAttribute('aria-label', i.placeholder); f.append(i, b); f.onsubmit = e => { e.preventDefault(); const m = /clave=([\w-]{20,})/.exec(i.value); if (!m) return aviso('Ese no es el enlace personal'); mem.set('clave', m[1]); d.close(); trae(true); }; c.append(nuevo('p', '', 'El quiosco está cerrado: falta el enlace personal.'), f); }
  d.replaceChildren(c, cierra(d)); abre(d);
}

// DATOS
let trayendo = false;
async function trae(avisa) {
  if (!clave()) return libreta(); if (trayendo) return; trayendo = true; const primera = !D; if (avisa) aviso('Llega el reparto…', 30000);
  try { const r = await fetch(api() + '?app=1'); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); if (!j.at || !j.w?.espana) throw new Error('sin prensa todavía'); const cambia = j.at !== D?.at || JSON.stringify([j.c, j.e, j.l]) !== JSON.stringify([D?.c, D?.e, D?.l]); D = j; mem.set('datos', D); mem.set('visto', Date.now()); if (cambia) { baldas(); escaparate(); } if (primera) $('#aviso').classList.remove('ve'); else if (avisa) aviso(cambia ? 'Prensa recién colocada' : 'Ya tenía lo último'); }
  catch (e) { if (avisa || !D) aviso(D ? 'Sin conexión: se queda la prensa que había' : 'No llega el reparto. Pruebe en unos minutos', 5000); console.warn(e.message); }
  trayendo = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { ponLuz(); if (clave() && Date.now() - mem.get('visto', 0) > 15 * MIN) trae(); } });
setInterval(() => { ponLuz(); if (!document.hidden && clave() && Date.now() - mem.get('visto', 0) > 30 * MIN) trae(); }, 5 * MIN);

E = await (await fetch('escena.json?v=1')).json();
carteles(); ponLuz(); vista = destinoDe('espana'); destino = 'espana'; pinta(); baldas(); escaparate(); marcaCartel(); $('#asa').onclick = mio;
const vuelta = new URLSearchParams(location.search); if (vuelta.has('state')) { history.replaceState(null, '', location.pathname); if (clave()) vuelve(vuelta); } else trae(!D);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
