// Tarea 83 (P2E): barrido de las siete prácticas del tema EST con su declaración real (`declaracionDe`), 20 000 ítems por
// ejercicio, semillas fijas. Comprueba por un segundo camino propio (cuentas con números de JS, sin `estadistica.js`):
// la respuesta buena y que la corrección la acepte escrita en los dos idiomas; que cada error con nombre dé otro valor y
// se reconozca; en los de elegir, una sola opción buena (recalculada) y opciones distintas; las cotas de realismo; la
// variedad (por `clave`), la reserva y los textos (enunciado, «No lo sé» y feedback de un fallo) en los dos idiomas.
//
//   node reparto-app-2eso/salidas/83-revision-est/barrido.mjs [N] [slug]   (desde la raíz; N = 20000 por defecto)

import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';
import { errorValido } from '../../../practicas/_comun/registro.js';
import * as E from '../../../practicas/_comun/estadistica.js';

const N = Number(process.argv[2] ?? 20000);
const SOLO = process.argv[3] ?? null;
const SLUGS = ['2e-poblacion-y-variables', '2e-frecuencias', '2e-graficos', '2e-centralizacion', '2e-analiza-los-datos', '2e-leelo-est', '2e-errores-est'];
const IDIOMAS = ['es', 'en'];
const ctxT = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) });
const plano = html => String(html).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|[  ]/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

// --- Fallos ------------------------------------------------------------------------------------------------------------
const fallos = new Map(), muestras = new Map(), avisos = new Map();
function avisa(donde, motivo, detalle) { const k = `${donde} · ${motivo}`; if (!avisos.has(k)) avisos.set(k, { n: 0, detalle: JSON.stringify(detalle) }); avisos.get(k).n++; }
let maxAtipico = 0;
function falla(donde, motivo, detalle) {
  const k = `${donde} · ${motivo}`;
  fallos.set(k, (fallos.get(k) ?? 0) + 1);
  if (!muestras.has(k)) muestras.set(k, typeof detalle === 'string' ? detalle : JSON.stringify(detalle));
}

// --- Aritmética propia (números de JS) ------------------------------------------------------------------------------------
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const val = v => (typeof v === 'number' ? v : v && typeof v === 'object' && 'num' in v ? v.num / v.den : Number(v));
const suma = xs => xs.reduce((a, b) => a + b, 0);
const mediaDe = xs => suma(xs) / xs.length;
const ordenados = xs => [...xs].sort((a, b) => a - b);
function medianaDe(xs) { const s = ordenados(xs), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
function modasDe(xs) {
  const c = new Map(); xs.forEach(x => c.set(x, (c.get(x) ?? 0) + 1));
  const m = Math.max(...c.values()); return [...c].filter(([, f]) => f === m).map(([x]) => x);
}
function cuartilInc(xs, k) {          // CUARTIL.INC: posición 1 + k(n − 1)/4, interpolando
  const s = ordenados(xs), p = 1 + (k * (s.length - 1)) / 4, i = Math.floor(p), r = p - i;
  return r === 0 ? s[i - 1] : s[i - 1] + r * (s[i] - s[i - 1]);
}
const expandir = pares => pares.flatMap(([x, f]) => Array(f).fill(x));
/** Texto de un número como lo escribiría un alumno: entero, decimal exacto (coma en español) o fracción. */
function escrito(v, idioma) {
  const x = val(v);
  if (Number.isInteger(x)) return String(x);
  for (let d = 1; d <= 4; d++) { const y = Math.round(x * 10 ** d); if (casi(y / 10 ** d, x)) { const s = (y / 10 ** d).toFixed(d); return idioma === 'es' ? s.replace('.', ',') : s; } }
  const f = typeof v === 'object' && 'num' in v ? v : null;
  return f ? `${f.num}/${f.den}` : String(x);
}

// --- Textos ------------------------------------------------------------------------------------------------------------
const RESTOS = /undefined|NaN|\[object|\bnull\b|Infinity|×|\$\{/;
const LETRAS_ES = /[áéíóúñ¿¡]/i;
function revisarTexto(donde, html, idioma, { mezcla = false } = {}) {
  const p = plano(html);
  if (RESTOS.test(p)) falla(donde, `resto en el texto (${idioma})`, p.slice(0, 300));
  if (/\.\.(?!\.)|…\./.test(p)) falla(donde, `punto doble (${idioma})`, p.slice(-200));
  if (/\s[,;]\s/.test(p)) falla(donde, `signo suelto (${idioma})`, p.slice(0, 300));
  if (idioma === 'en') {
    if (/\d,\d/.test(p.replace(/\d, \d/g, '').replace(/\([A-Z]+\d+:[A-Z]+\d+,[^)]*\)/g, ''))) falla(donde, 'coma decimal en inglés', p.slice(0, 300));
    if (!mezcla && LETRAS_ES.test(p)) falla(donde, 'letras del español en un texto inglés', p.slice(0, 300));
  } else {
    if (/\d\.\d/.test(p)) falla(donde, 'punto decimal en español', p.slice(0, 300));
    if (/÷/.test(p)) falla(donde, '÷ en español', p.slice(0, 300));
  }
  if (/\d\s?\*\s?\d/.test(p)) falla(donde, 'asterisco como producto', p.slice(0, 300));
  if (/\d ?x ?\d/.test(p)) falla(donde, '«x» como producto', p.slice(0, 300));
  if (/(^|\s)-\d/.test(p)) falla(donde, `guion como signo menos (${idioma})`, p.slice(0, 300));
  if (/(^|[^\d.,])\d{5,}/.test(p.replace(/\d{5,}\/\d+/g, ''))) falla(donde, `cinco cifras sin espacio (${idioma})`, p.slice(0, 300));
  if (/\d+\/\d+ ?%/.test(p)) falla(donde, `porcentaje con fracción (${idioma})`, p.slice(0, 300));
  return p;
}
function revisarSvg(donde, html, idioma) {
  for (const m of String(html).matchAll(/<svg[\s\S]*?<\/svg>/g)) {
    const s = m[0];
    if (!/viewBox=/.test(s)) falla(donde, 'SVG sin viewBox', s.slice(0, 120));
    if (!/role="img"/.test(s) || !/aria-label="[^"]+"/.test(s)) falla(donde, `SVG sin role=img o sin aria-label (${idioma})`, s.slice(0, 160));
    if (RESTOS.test(s)) falla(donde, `resto en el SVG (${idioma})`, s.slice(0, 200));
  }
}

// --- Variedad ----------------------------------------------------------------------------------------------------------
function variedad(donde, claves) {
  const primeros = new Map();
  for (const k of claves.slice(0, 3000)) primeros.set(k, (primeros.get(k) ?? 0) + 1);
  const max3000 = Math.max(...primeros.values()) / Math.min(3000, claves.length);
  if (max3000 > 0.1) falla(donde, 'un ítem pasa del 10 % de 3000', `${(100 * max3000).toFixed(1)} %`);
  const todos = new Set(claves).size;
  return { distintos: todos, max3000 };
}

// --- La respuesta buena por el segundo camino ---------------------------------------------------------------------------
const filaDe = (pares, x) => pares.find(([v]) => v === x);
const RESPUESTA = {
  '2e-frecuencias': {
    1: it => { const f = it.datos.filter(d => d === it.x).length, n = it.datos.length; return it.pide === 'absoluta' ? f : it.pide === 'relativa' ? f / n : (100 * f) / n; },
    2: it => suma(it.pares.filter(([x]) => (it.tipo === 'menos' ? x < it.x : it.tipo === 'hasta' ? x <= it.x : x > it.x)).map(([, f]) => f)),
    3: it => (it.tipo === 'marca' ? (it.a + it.b) / 2 : it.datos.filter(d => d >= it.a && d < it.b).length),
    4: it => { const n = suma(it.pares.map(([, f]) => f)), f = it.pares[it.fila][1]; return it.tipo === 'total' ? n : it.tipo === 'resto' ? (it.col === 'h' ? f / n : (100 * f) / n) : f; },
  },
  '2e-graficos': {
    1: it => filaDe(it.pares, it.x)[1],
    2: it => { const n = suma(it.pares.map(([, f]) => f)), f = filaDe(it.pares, it.x)[1]; return it.tipo === 'angulo' ? (360 * f) / n : f; },
    3: it => { const fs = it.pares.map(p => p[2]); return it.tipo === 'barra' ? fs[it.i] : it.tipo === 'desde' ? suma(fs.slice(it.i)) : suma(fs.slice(0, it.i + 1)); },
  },
  '2e-centralizacion': {
    1: it => (it.tipo === 'tabla' ? mediaDe(expandir(it.pares)) : mediaDe(it.datos)),
    2: it => { if (it.pide === 'mediana') return medianaDe(it.datos); const m = modasDe(it.datos); return m.length === 1 ? m[0] : NaN; },
    3: it => { const d = expandir(it.pares); if (it.pide === 'mediana') return medianaDe(d); const m = modasDe(d); return m.length === 1 ? m[0] : NaN; },
    4: it => cuartilInc(it.datos, it.k),
  },
  '2e-analiza-los-datos': { 1: it => (it.modo === 'falta' ? it.datos[it.oculto] : null) },
};
// Que las otras reglas de cuartil den lo mismo (si no, el ítem es dudoso): exclusiva de Tukey y «la mediana de cada mitad».
function cuartilesOtras(xs, k) {
  const s = ordenados(xs), n = s.length, mitad = k === 1 ? s.slice(0, Math.floor(n / 2)) : s.slice(Math.ceil(n / 2));
  const mitadCon = k === 1 ? s.slice(0, Math.ceil(n / 2)) : s.slice(Math.floor(n / 2));
  const p = (k * (n + 1)) / 4, i = Math.floor(p), r = p - i, exc = r === 0 ? s[i - 1] : s[i - 1] + r * (s[i] - s[i - 1]);
  return [medianaDe(mitad), medianaDe(mitadCon), exc];
}

// --- La verdad de las opciones de los de elegir ----------------------------------------------------------------------------
const VALIDOS4 = {   // mi tabla: qué gráfico vale para cada tipo de datos (sin los dudosos)
  cualitativa: { si: ['barras', 'sectores'], no: ['histograma', 'poligono', 'lineas'] },
  discreta: { si: ['barras', 'poligono'], no: ['histograma'] },
  continua: { si: ['histograma', 'poligono'], no: ['barras'] },
};
function verdadConclusion(it, clave) {
  if (it.modo === 'grupos') {
    const [k, g] = clave.split(':'), A = it.datosA, B = it.datosB;
    const f = { media: mediaDe, mediana: medianaDe, rango: xs => Math.max(...xs) - Math.min(...xs) }[k];
    return g === 'A' ? f(A) > f(B) : f(B) > f(A);
  }
  const d = it.datos, n = d.length, cuenta = x => d.filter(v => String(v) === String(x)).length;
  const num = s => (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s);
  let m;
  if ((m = /^moda:(.+)$/.exec(clave))) { const mo = modasDe(d); return mo.length === 1 && String(mo[0]) === m[1]; }
  if ((m = /^pct:([^:]+):(.+)$/.exec(clave))) return cuenta(num(m[1])) === cuenta(num(m[2]));
  if ((m = /^pct:(.+)$/.exec(clave))) return true;
  if ((m = /^mas:([^:]+):(.+)$/.exec(clave))) return cuenta(m[1]) > cuenta(m[2]);
  if ((m = /^mitad:(.+)$/.exec(clave))) return 2 * d.filter(v => v >= Number(m[1])).length > n;
  if ((m = /^media>(.+)$/.exec(clave))) return mediaDe(d) > Number(m[1]);
  if ((m = /^mediana:(.+)$/.exec(clave))) return casi(medianaDe(d), Number(m[1]));
  if ((m = /^ninguno>(.+)$/.exec(clave))) return Math.max(...d) <= Number(m[1]);
  return null;
}

// --- El barrido ----------------------------------------------------------------------------------------------------------
const informe = [];
for (const slug of SLUGS) {
  if (SOLO && slug !== SOLO) continue;
  const decl = await declaracionDe(CATALOGO.find(f => f.slug === slug));
  const L = await import(`../../../practicas/${slug}/logica.js`);
  const TXm = await import(`../../../practicas/${slug}/textos.js`);
  for (const [i, def] of decl.ejercicios.entries()) {
    const ej = i + 1, donde = `${slug} ej. ${ej}`, claves = [];
    const rng = crearRng(83_000 + 97 * SLUGS.indexOf(slug) + ej);
    let anterior = null, numericos = 0, eleccion = 0;
    for (let n = 0; n < N; n++) {
      const idiomaItem = IDIOMAS[n % 2];
      let it;
      try { it = def.generar(rng, { aciertos: n % 7, fallos: n % 3, puntos: n % 50, vidas: 5, anterior, idioma: idiomaItem }); } catch (e) { falla(donde, 'generar lanza', e.message); continue; }
      anterior = it;
      claves.push(def.clave(it));
      if (L.esReservado && (() => { try { return L.esReservado(ej, it); } catch { return false; } })()) falla(donde, 'sale un caso reservado', it);

      // Realismo: los datos numéricos, dentro de la cota de su contexto; N creíble.
      if (it.ctx && E.contexto(it.ctx)?.cota) {
        const [lo, hi] = E.contexto(it.ctx).cota;
        const todos = [...(it.datos ?? []), ...(it.datosA ?? []), ...(it.datosB ?? []), ...((it.pares ?? []).filter(p => p.length === 2).map(p => p[0]))].filter(x => typeof x === 'number');
        if (slug === '2e-analiza-los-datos' && ej === 2 && it.modo === 'atipico') { maxAtipico = Math.max(maxAtipico, ...it.datos); if (Math.max(...it.datos) > 90) falla(donde, 'un atípico de más de 90 min', it); if (it.datos.filter(x => x < lo || x > hi).length > 1) falla(donde, 'más de un dato fuera de la cota', it); }
        else if (todos.some(x => x < lo || x > hi)) falla(donde, 'un dato fuera de la cota del contexto', { ctx: it.ctx, cota: [lo, hi], fuera: todos.filter(x => x < lo || x > hi) });
        const total = it.pares ? suma(it.pares.map(p => p[p.length - 1])) : (it.datos ?? []).length;
        if (total > 40) falla(donde, 'más de 40 datos', { ctx: it.ctx, total });
      }

      const esNum = typeof L.evaluar === 'function' && (L.esNumerico ? L.esNumerico(it) : !Array.isArray(it.opciones));
      const mirarTextos = n % 4 < 2;
      for (const idioma of (mirarTextos ? (it.idioma ? [it.idioma] : IDIOMAS) : [])) {
        const tx = ctxT(idioma);
        const enun = def.enunciado(it, { idioma });
        revisarTexto(`${donde} enunciado`, enun, idioma, { mezcla: /leelo/.test(slug) });
        revisarSvg(`${donde} enunciado`, enun, idioma);
        const exp = def.explicacion(it, tx);
        revisarTexto(`${donde} «No lo sé»`, exp, idioma, { mezcla: /leelo/.test(slug) });
        if (/leelo/.test(slug)) { const ok = it.opciones.find(o => o.correcta); const t = plano(TXm.textoOpcion ? TXm.textoOpcion(it, ok, idioma) : ok.texto); if (!plano(exp).includes(t.replace(/\.$/, ''))) falla(donde, `el «No lo sé» no dice la respuesta (${idioma})`, { t, exp: plano(exp).slice(-200) }); }
        else if (!/Solución|Solution/.test(plano(exp))) falla(donde, `el «No lo sé» no acaba con la solución (${idioma})`, plano(exp).slice(-150));
      }

      if (esNum) {
        numericos++;
        const s = L.solucion(it), mia = RESPUESTA[slug]?.[ej]?.(it);
        if (mia === undefined) { falla(donde, 'sin respuesta propia en el barrido', it); continue; }
        if (!Number.isFinite(mia)) { falla(donde, 'la respuesta propia no es única (moda doble)', it); continue; }
        if (!casi(val(s.valor), mia)) falla(donde, 'la respuesta de la práctica no es la mía', { it, suya: val(s.valor), mia });
        if (ej === 4 && slug === '2e-centralizacion' && cuartilesOtras(it.datos, it.k).some(v => !casi(v, mia))) falla(donde, 'otra regla de cuartil da otro valor', { it, mia, otras: cuartilesOtras(it.datos, it.k) });
        for (const idioma of IDIOMAS) {
          const texto = escrito(s.valor, idioma) + (s.como === 'porcentaje' ? ' %' : '');
          const r = L.evaluar(it, texto, idioma);
          if (!r.acierto) falla(donde, `no acepta la respuesta buena escrita (${idioma})`, { it, texto, r });
          if (s.como === 'relativa') { const r2 = L.evaluar(it, `${escrito(100 * mia, idioma)} %`, idioma); if (!r2.acierto) falla(donde, `no acepta la relativa como porcentaje (${idioma})`, { it }); }
          if (Number.isInteger(mia) && L.evaluar(it, `${mia + 1}`, idioma).acierto) falla(donde, `acepta un valor equivocado (${idioma})`, it);
        }
        const cands = (L.candidatosDe ?? L.candidatos1)(it);
        cands.forEach((c, k) => {
          if (casi(val(c.valor), mia)) falla(donde, 'un error con nombre da el valor bueno', { it, c });
          if (cands.some((o, j) => j !== k && casi(val(o.valor), val(c.valor)))) falla(donde, 'dos errores con nombre dan el mismo valor', { it, c });
          if (!errorValido(c.error) || !L.nombreError(c.error)) falla(donde, 'error sin nombre o con id inválido', c.error);
          const nom = L.nombreError(c.error); if (nom && (!nom.es || !nom.en)) falla(donde, 'nombre de error sin los dos idiomas', c.error);
          if (TXm.pistaDe && !TXm.pistaDe(c.error)) falla(donde, 'error sin pista', c.error);
          const idioma = IDIOMAS[k % 2], texto = escrito(c.valor, idioma) + (s.como === 'porcentaje' && !/porcentaje-por|relativa-por-porcentaje/.test(c.error) ? ' %' : '');
          const r = L.evaluar(it, texto, idioma);
          if (r.acierto) falla(donde, 'un error con nombre se da por bueno', { it, c, texto });
          else if (r.error === 'otro-error') { if (!L.leerRespuesta(it, texto, idioma).ok) avisa(donde, `el lector común no lee «${/^\d+[.,]\d{3}$/.test(texto) ? 'n,ddd / n.ddd' : texto}» (${idioma}) y no se nombra el error`, { error: c.error, texto }); else falla(donde, 'un error con nombre no se reconoce', { error: c.error, texto, it }); }
          if (n % 4 === 0 && k === 0) revisarTexto(`${donde} feedback`, TXm.feedback(texto, def.explicacion(it, ctxT(idioma)), ctxT(idioma), r.error), idioma);
        });
        continue;
      }

      // --- De elegir ---
      eleccion++;
      let ops, buena;
      if (slug === '2e-leelo-est' || slug === '2e-errores-est') { ops = it.opciones; buena = ops.findIndex(o => o.correcta ?? o.error === null); }
      else { ops = L.opcionesDe ? L.opcionesDe(it) : it.opciones; buena = L.correcta ? L.correcta(it) : L.correctaDe(it); }
      if (!(buena >= 0 && buena < ops.length)) { falla(donde, 'sin opción buena', it); continue; }
      if (slug === '2e-leelo-est' && ops.filter(o => o.correcta).length !== 1) falla(donde, 'no hay exactamente una opción marcada buena', it);
      for (const idioma of (it.idioma ? [it.idioma] : IDIOMAS)) {
        const textos = ops.map((o, k) => plano(slug === '2e-leelo-est' || slug === '2e-errores-est' ? TXm.textoOpcion(it, o, idioma) : L.etiqueta(it, k, idioma)));
        if (new Set(textos).size !== textos.length) falla(donde, `dos opciones con el mismo texto (${idioma})`, textos);
        textos.forEach(t => revisarTexto(`${donde} opción`, t, idioma, { mezcla: /leelo/.test(slug) }));
      }
      ops.forEach((o, k) => {
        if (k === buena) return;
        const e = slug === '2e-leelo-est' || slug === '2e-errores-est' ? o.error : L.errorDe(it, k);
        if (!e || !errorValido(e)) falla(donde, 'opción falsa sin error con nombre', { it, k });
        else if (!(TXm.nombreError ?? L.nombreError)(e)) falla(donde, 'error sin nombre', e);
        if (TXm.pistaDe && e && !TXm.pistaDe(e)) falla(donde, 'error sin pista', e);
      });
      if (n % 4 === 0) {
        const k = (buena + 1) % ops.length, idioma = it.idioma ?? IDIOMAS[n % 8 < 4 ? 0 : 1], tx = ctxT(idioma);
        const e = slug === '2e-leelo-est' || slug === '2e-errores-est' ? ops[k].error : L.errorDe(it, k);
        revisarTexto(`${donde} feedback`, TXm.feedback('X', def.explicacion(it, tx), tx, e), idioma, { mezcla: /leelo/.test(slug) });
      }
      // La verdad, por el segundo camino.
      if (slug === '2e-poblacion-y-variables') {
        if (ej === 1) { if (ops[buena] !== it.pide || new Set(ops).size !== 4) falla(donde, 'la buena no es la pieza pedida', it); }
        if (ej === 2) { if (ops[buena] !== L.VARIABLES[it.variable].tipo) falla(donde, 'el tipo de variable no es el de la lista', it); if (E.VARIABLES_DUDOSAS.includes(L.VARIABLES[it.variable].texto.es)) falla(donde, 'sale una variable dudosa', it); }
        if (ej === 3) { if (it.tipo !== 'metodo' && ops[buena] !== 'ok') falla(donde, 'la buena no es la neutra', it); if (it.tipo === 'metodo' && ops[buena] !== L.situacion3(it).metodo) falla(donde, 'el método no es el de la situación', it); }
      } else if (slug === '2e-graficos') {
        if (ej === 4) {
          if (it.modo === 'evolucion') { if (ops[buena] !== 'lineas') falla(donde, 'la evolución no es el de líneas', it); }
          else {
            const tipo = E.contexto(it.ctx).tipo === 'cualitativa' ? 'cualitativa' : E.contexto(it.ctx).tipo;
            const v = VALIDOS4[tipo] ?? VALIDOS4.discreta;
            const [bien, mal] = it.modo === 'sirve' ? [v.si, v.no] : [v.no, v.si];
            if (!bien.includes(ops[buena])) falla(donde, `la buena no está en mi tabla (${it.modo}, ${tipo})`, it);
            ops.forEach((o, k) => { if (k !== buena && !mal.includes(o)) falla(donde, `un distractor no es inequívocamente falso (${it.modo}, ${tipo}: ${o})`, it); });
          }
        }
        if (ej === 5) { const d = E.defectos(L.figura5(it, 'es')); if (d.length !== 1 || d[0] !== it.engano || ops[buena] !== it.engano) falla(donde, 'la figura no tiene exactamente el defecto pedido', { it, d }); }
      } else if (slug === '2e-analiza-los-datos') {
        if (ej === 1) {
          const m = mediaDe(it.datos), x = it.x, nuevo = it.accion === 'quitar' ? [...it.datos] : [...it.datos, x];
          if (it.accion === 'quitar') nuevo.splice(nuevo.indexOf(x), 1);
          const mn = mediaDe(nuevo), esperado = casi(mn, m) ? 'igual' : mn > m ? 'sube' : 'baja';
          if (ops[buena] !== esperado) falla(donde, 'el cambio de la media no es el mío', { it, m, mn });
          if (it.accion === 'quitar' && !it.datos.includes(x)) falla(donde, 'se quita un dato que no está', it);
        }
        if (ej === 2) {
          if (it.modo === 'atipico') {
            const s = ordenados(it.datos), med = medianaDe(s), resto = s.filter(v => v !== s[0] && v !== s[s.length - 1]);
            if (new Set(s).size !== s.length) falla(donde, 'hay un valor repetido (habría moda)', it);
            const lejos = Math.max(s[s.length - 1] - s[s.length - 2], s[1] - s[0]), dentro = resto.length > 1 ? Math.max(...resto) - Math.min(...resto) : 0;
            if (!(lejos > dentro)) falla(donde, 'el atípico no está claro', it);
            if (ops[buena] !== 'mediana') falla(donde, 'con atípico la buena no es la mediana', { it, med });
          } else if (ops[buena] !== 'moda' || modasDe(it.datos).length !== 1) falla(donde, 'con palabras la buena no es la moda única', it);
        }
        if (ej === 3) {
          const p = E.PREGUNTAS_HOJA.find(q => q.id === it.pregunta);
          if (it.modo === 'funcion' && ops[buena] !== p.funcion) falla(donde, 'la función no es la de la pregunta', it);
          if (it.modo === 'pregunta') ops.forEach((o, k) => { const q = E.PREGUNTAS_HOJA.find(qq => qq.id === o) ?? E.PREGUNTAS_HOJA.find(qq => qq.funcion === o); if (k !== buena && q && q.funcion === p.funcion) falla(donde, 'dos preguntas de la misma función', it); });
        }
        if (ej === 4) ops.forEach((c, k) => { const v = verdadConclusion(it, c); if (v === null) falla(donde, `conclusión sin comprobar (${c.split(/[:>]/)[0]})`, c); else if (v !== (k === buena)) falla(donde, k === buena ? 'la conclusión buena es falsa' : 'una conclusión falsa es verdadera', { it, c }); });
      } else if (slug === '2e-errores-est') {
        const src = it.fuente, mia = src === 'frec'
          ? (it.n === 1 ? RESPUESTA['2e-frecuencias'][1](it) : RESPUESTA['2e-frecuencias'][2](it))
          : (it.n === 3 ? RESPUESTA['2e-centralizacion'][1](it) : RESPUESTA['2e-centralizacion'][2]({ ...it, pide: 'mediana' }));
        ops.forEach((o, k) => { if ((k === buena) !== casi(val(o.valor), mia)) falla(donde, k === buena ? 'la buena no es mi valor' : 'una falsa vale lo mismo que la buena', { it, mia }); });
        if (new Set(ops.map(o => val(o.valor).toFixed(9))).size !== ops.length) falla(donde, 'dos opciones con el mismo valor', it);
      }
    }
    const v = variedad(donde, claves);
    informe.push(`${donde}: ${N} ítems (${numericos} de escribir, ${eleccion} de elegir), ${v.distintos} claves distintas, el más repetido ${(100 * v.max3000).toFixed(1)} % de los 3000 primeros`);
  }
}

console.log(informe.join('\n'));
console.log(`\nEl atípico más alto de 2e-analiza-los-datos ej. 2: ${maxAtipico} min`);
console.log(`\nAVISOS (no son fallos de la práctica): ${avisos.size === 0 ? 'ninguno' : ''}`);
for (const [k, v] of avisos) console.log(`- ${k}: ${v.n}\n    p. ej. ${v.detalle.slice(0, 300)}`);
console.log(`\nFALLOS: ${fallos.size === 0 ? 'ninguno' : ''}`);
for (const [k, n] of [...fallos].sort((a, b) => b[1] - a[1])) console.log(`- ${k}: ${n}\n    p. ej. ${muestras.get(k).slice(0, 500)}`);
process.exitCode = fallos.size ? 1 : 0;
