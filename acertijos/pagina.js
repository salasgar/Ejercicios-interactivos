// Página de acertijos: carga catalogo.json (o catalogo-ejemplo.json si no existe) y pinta tarjetas con filtros.
import { TIPOS, NIVELES, IDIOMAS, normalizarCatalogo, unidadesDe, filtrar, ordenar, contador, alAzar, enlaceDe, deHash, filtroDeHash } from './logica.js';

const $ = id => document.getElementById(id);
let catalogo = [];

async function cargar() {
  for (const url of ['catalogo.json', 'catalogo-ejemplo.json']) {
    try {
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok) continue;
      const datos = normalizarCatalogo(await r.json());
      if (datos.length) return datos;
    } catch { /* se prueba el siguiente */ }
  }
  return [];
}

function opciones(sel, pares) {
  for (const [v, t] of pares) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
}

const filtrosActuales = () => ({ tipo: $('f-tipo').value, nivel: $('f-nivel').value, unidad: $('f-unidad').value, idioma: $('f-idioma').value, texto: $('f-texto').value });

function el(tag, clase, texto) { const e = document.createElement(tag); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; return e; }
function plegable(clase, titulo, texto) {
  const d = el('details', clase); d.append(el('summary', '', titulo), el('p', '', texto)); return d;
}

function dibujo(src, alt) { const i = el('img'); i.src = src; i.alt = alt; i.loading = 'lazy'; return i; }

function tarjeta(a) {
  const t = el('article', 'tarjeta'); t.id = a.id;
  const h = el('h2'); const enlace = el('a', '', a.titulo); enlace.href = enlaceDe(a);
  const est = el('span', 'estrellas', a.nivel); est.title = NIVELES[a.nivel]; est.setAttribute('aria-label', `Nivel: ${NIVELES[a.nivel]}`);
  h.append(enlace, est); t.append(h);
  const et = el('ul', 'etiquetas');
  et.append(el('li', '', TIPOS[a.tipo]));
  if (a.unidad !== null) et.append(el('li', '', `Unidad ${a.unidad}`));
  if (a.idioma !== 'es') et.append(el('li', '', IDIOMAS[a.idioma] || a.idioma));
  t.append(et, el('p', 'enunciado', a.enunciado));
  for (const src of [a.imagen, ...a.imagenes].filter(Boolean)) t.append(dibujo(src, `Dibujo de «${a.titulo}»`));
  if (a.enlaces.length) {
    const ul = el('ul', 'enlaces');
    for (const e of a.enlaces) { const li = el('li'); const x = el('a', '', e.texto); x.href = e.url; x.target = '_blank'; x.rel = 'noopener'; li.append(x); ul.append(li); }
    t.append(ul);
  }
  if (a.pista) t.append(plegable('pista', 'Ver pista', a.pista));
  if (a.solucion || a.imagen_solucion) {
    const d = plegable('solucion', 'Ver solución', a.solucion);
    if (a.imagen_solucion) d.append(dibujo(a.imagen_solucion, `Solución de «${a.titulo}»`));
    t.append(d);
  }
  if (a.fuente) t.append(el('p', 'fuente', `Fuente: ${a.fuente}`));
  return t;
}

function pintar(lista, marcar = '') {
  $('contador').textContent = contador(lista.length);
  const cont = $('lista'); cont.replaceChildren();
  if (!lista.length) { cont.append(el('p', 'vacio', 'Ningún acertijo con esos filtros.')); return; }
  for (const a of lista) cont.append(tarjeta(a));
  if (marcar) { const t = document.getElementById(marcar); if (t) { t.classList.add('tarjeta--marcada'); t.scrollIntoView({ block: 'start' }); } }
}

function actualizar() { pintar(ordenar(filtrar(catalogo, filtrosActuales()))); }

async function iniciar() {
  catalogo = await cargar();
  if (!catalogo.length) { $('lista').append(el('p', 'vacio', 'No se ha podido cargar el catálogo.')); $('contador').textContent = ''; return; }
  opciones($('f-tipo'), Object.entries(TIPOS));
  opciones($('f-nivel'), Object.entries(NIVELES).map(([k, v]) => [k, `${k} ${v}`]));
  opciones($('f-unidad'), unidadesDe(catalogo).map(u => [u, `Unidad ${u}`]));
  opciones($('f-idioma'), [...new Set(catalogo.map(a => a.idioma))].map(i => [i, IDIOMAS[i] || i]));
  for (const id of ['f-tipo', 'f-nivel', 'f-unidad', 'f-idioma']) $(id).addEventListener('change', actualizar);
  $('f-texto').addEventListener('input', actualizar);
  $('b-limpiar').addEventListener('click', () => { $('filtros').reset(); history.replaceState(null, '', location.pathname + location.search); actualizar(); });
  $('b-azar').addEventListener('click', () => {
    const a = alAzar(filtrar(catalogo, filtrosActuales()));
    if (!a) return;
    history.replaceState(null, '', enlaceDe(a)); pintar([a], a.id);
  });
  const aplicarUnidad = ({ unidad }) => {
    $('filtros').reset();
    const sel = $('f-unidad');
    if (![...sel.options].some(o => o.value === String(unidad))) {
      opciones(sel, [[unidad, `Unidad ${unidad}`]]);
      [...sel.options].sort((x, y) => (x.value === '') ? -1 : (y.value === '') ? 1 : x.value - y.value).forEach(o => sel.append(o));
    }
    sel.value = String(unidad);
    actualizar();
  };
  const alCambiarHash = () => {
    const f = filtroDeHash(location.hash);
    if (f) { aplicarUnidad(f); return true; }
    const a = deHash(location.hash, catalogo);
    if (a) { $('filtros').reset(); pintar(ordenar(catalogo), a.id); return true; }
    return false;
  };
  window.addEventListener('hashchange', alCambiarHash);
  if (!alCambiarHash()) actualizar();
}
iniciar();
