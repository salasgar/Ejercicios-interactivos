// Tarea 80 (P2E): barrido de las ocho prácticas del tema FUN con su declaración real (`declaracionDe`), N ítems por ejercicio
// (20 000 por defecto), semillas fijas. Comprueba por un segundo camino propio (sin las funciones de solución de la práctica
// siempre que se puede): la respuesta, que haya una sola opción buena (por valor), los errores con nombre, las cotas de
// realismo, la variedad (como la base: hasta 5 regeneraciones si sale el mismo ítem que el anterior) y los textos (enunciado y
// «No lo sé» en los dos idiomas, uno de cada cuatro ítems en los dos).
//
//   node reparto-app-2eso/salidas/80-revision-fun/barrido.mjs [N] [slug]     (desde la raíz del repositorio)

import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';
import { errorValido } from '../../../practicas/_comun/registro.js';
import * as G from '../../../practicas/_comun/graficas.js';

const N = Number(process.argv[2] ?? 20000);
const SOLO = process.argv[3] ?? null;
const SLUGS = ['2e-coordenadas', '2e-lee-la-grafica', '2e-crecimiento', '2e-funcion-lineal', '2e-rectas-y-modelos', '2e-parabolas', '2e-leelo-fun', '2e-errores-fun'];
const ctxT = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) });
const plano = html => String(html).replace(/<title>[^<]*<\/title>/g, '').replace(/<svg\b[\s\S]*?<\/svg>/g, ' ').replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;| | /g, ' ').replace(/\s+/g, ' ').trim();
const v = x => (typeof x === 'number' ? x : x && typeof x === 'object' && 'num' in x ? x.num / x.den : G.exacto(x).valor());
const casi = (a, b) => Math.abs(v(a) - v(b)) < 1e-9;

// --- Fallos ----------------------------------------------------------------------------------------------------------
const fallos = new Map();
const muestras = new Map();
function falla(donde, motivo, detalle) {
  const k = `${donde} · ${motivo}`;
  fallos.set(k, (fallos.get(k) ?? 0) + 1);
  if (!muestras.has(k)) muestras.set(k, String(detalle).slice(0, 400));
}

// --- Textos ----------------------------------------------------------------------------------------------------------
const RESTOS = /undefined|NaN|\[object|\bnull\b|Infinity|×|\$\{/;
const NOMBRES = new Set(G.NOMBRES ?? []);
function revisarTexto(donde, texto, idioma) {
  const bilingue = donde.startsWith('2e-leelo-fun');   // «Léelo» enseña a propósito las glosas en español también en inglés
  const p = plano(texto);
  if (RESTOS.test(p)) falla(donde, `resto en el texto (${idioma})`, p);
  if (idioma === 'en') {
    if (/\d,\d/.test(p)) falla(donde, 'coma decimal en inglés', p);
    const sinNombres = p.split(/\s+/).filter(w => !NOMBRES.has(w.replace(/’s$/, '').replace(/[^\p{L}]/gu, ''))).join(' ');
    if (!bilingue && /[áéíóúñ¿¡]/i.test(sinNombres)) falla(donde, 'letras del español en un texto inglés', p);
    if (!bilingue && /«|»/.test(p)) falla(donde, 'comillas españolas en inglés', p);
  } else {
    if (/\d\.\d/.test(p)) falla(donde, 'punto decimal en español', p);
    if (/÷/.test(p)) falla(donde, '÷ en español', p);
    if (/\b(juntos|juntas|cada uno)\b/.test(p)) falla(donde, 'concordancia con nombres que no se sabe de quién son', p);
  }
  if (/\d\s?\*\s?\d/.test(p)) falla(donde, `asterisco como producto (${idioma})`, p);
  if (/--|\+ -|- -/.test(p)) falla(donde, `guion como signo menos (${idioma})`, p);
  if (/\+ −|− −|[\d)] [:÷] −/.test(p)) falla(donde, `dos signos seguidos (${idioma})`, p);
  if (/(^|[^\d,./])1x\b|[x²] [+−] 0\b(?![,.]\d)|(^|[^\d])−0\b(?![,.]\d)/.test(p)) falla(donde, `1x, + 0 o −0 (${idioma})`, p);
  if (/ [;,.] /.test(p.replace(/\(\d+, /g, ''))) falla(donde, `signo de puntuación suelto (${idioma})`, p);
  if (/\d[,.]\d €|€\d+[,.]\d(?!\d)/.test(p)) falla(donde, `dinero con una sola cifra de céntimos (${idioma})`, p);
  if (/\by = \d+ \/ \d+\b/.test(p)) falla(donde, `«y = a / b» que parece una fracción (${idioma})`, p);
  return p;
}

// --- Variedad, como la base ------------------------------------------------------------------------------------------
function variedad(donde, claves) {
  const primeros = new Map();
  for (const k of claves.slice(0, 3000)) primeros.set(k, (primeros.get(k) ?? 0) + 1);
  const max3000 = Math.max(...primeros.values());
  if (max3000 / Math.min(3000, claves.length) > 0.1) falla(donde, 'un ítem pasa del 10 % de 3000', `${max3000}`);
  let seguidos = 0;
  for (let i = 1; i < claves.length; i++) if (claves[i] === claves[i - 1]) seguidos++;
  if (seguidos) falla(donde, 'el mismo ítem dos veces seguidas (tras 5 regeneraciones)', `${seguidos}`);
  return { distintos: new Set(claves).size, max3000: max3000 / Math.min(3000, claves.length) };
}

// --- Opciones genéricas ----------------------------------------------------------------------------------------------
const sinError = o => JSON.stringify(o, (k, x) => (['error', 'correcta', 'buena', 'id'].includes(k) ? undefined : x));
function revisarOpciones(donde, it) {
  if (!Array.isArray(it.opciones)) return;
  const claves = it.opciones.map(sinError);
  if (new Set(claves).size !== it.opciones.length) falla(donde, 'opciones repetidas', claves.join(' | '));
  const marcadas = it.opciones.filter(o => o.correcta === true || (o.error === null && 'error' in o)).length;
  if (typeof it.correcta === 'number') {
    if (it.correcta < 0 || it.correcta >= it.opciones.length) falla(donde, 'correcta fuera de rango', JSON.stringify(it).slice(0, 300));
    if (marcadas > 1) falla(donde, 'más de una opción marcada como buena', claves.join(' | '));
  }
  for (const o of it.opciones) if (o.error && !errorValido(o.error)) falla(donde, `id de error no válido para el registro: ${o.error}`, '');
}

// --- Comprobaciones por práctica, por un segundo camino -----------------------------------------------------------------
const L = {};
for (const s of SLUGS) L[s] = await import(`../../../practicas/${s}/logica.js`);
const yRecta = (m, n, x) => v(m) * x + v(n);
const E = {
  '2e-coordenadas': {
    1(it, d) {
      const [x, y] = it.punto;
      if (x === y || Math.abs(x) > 5 || Math.abs(y) > 5) falla(d, 'punto fuera de cota o con x = y', it.punto);
      if (L[it.__s].error1(it, [x, y]) !== null) falla(d, 'la buena no se acepta', it.punto);
      for (const [p, id] of [[[y, x], 'coordenadas-al-reves'], [[-x, y], 'signo-de-x'], [[x, -y], 'signo-de-y']]) {
        if (p[0] === x && p[1] === y) continue;
        const e = L[it.__s].error1(it, p);
        if (e === null) falla(d, 'un punto equivocado se da por bueno', `${p}`);
        else if (!errorValido(e)) falla(d, 'error no válido', e);
        if (e !== id && !(id === 'signo-de-x' && x === 0) && !(id === 'signo-de-y' && y === 0) && e !== 'coordenadas-al-reves') falla(d, `error mal nombrado (${id} → ${e})`, `${it.punto}`);
      }
      for (const t of [`(${x}, ${y})`, `(${x},${y})`, `( ${x} , ${y} )`, `(${String(x).replace('-', '−')}, ${String(y).replace('-', '−')})`]) {
        const r = L[it.__s].leerPunto(t);
        if (!r.ok || L[it.__s].error1(it, r.punto) !== null) falla(d, 'forma equivalente no aceptada', t);
      }
    },
    2(it, d) {
      if (it.variante === 'grafica') {
        const esF = ['recta', 'horizontal', 'parabola', 'curva'].includes(it.forma);
        if (L[it.__s].esFuncionGrafica(it) !== esF) falla(d, 'la pieza común y la forma no coinciden', it.forma);
        return;
      }
      const esF = t => { const m = new Map(); for (const [x, y] of t) { if (m.has(x) && m.get(x) !== y) return false; m.set(x, y); } return true; };
      const buenas = it.opciones.map((t, i) => [t, i]).filter(([t]) => esF(t) === (it.pregunta === 'si'));
      if (buenas.length !== 1 || buenas[0][1] !== it.correcta) falla(d, `${buenas.length} tablas cumplen la pregunta`, JSON.stringify(it.opciones));
      for (const t of it.opciones) for (const [x, y] of t) if (Math.abs(x) > 8 || Math.abs(y) > 9) falla(d, 'tabla fuera de cota', JSON.stringify(t));
    },
    3(it, d) {
      const r = L[it.__s].relacion(it.relacion);
      if (it.variante === 'unidad') {
        if (it.unidades[it.correcta] !== r.dep.unidad) falla(d, 'la unidad buena no es la de la dependiente', it.relacion);
        const dim = id => L[it.__s].UNIDADES.find(u => u.id === id).dim;
        const dd = dim(r.dep.unidad);
        it.unidades.forEach((u, i) => { if (i !== it.correcta && dim(u) === dd) falla(d, 'una unidad mala mide lo mismo que la buena', `${u} ~ ${r.dep.unidad}`); });
      }
    },
    4(it, d) {
      const x = it.xs[it.hueco];
      if (it.solucion !== it.m * x + it.n) falla(d, 'el hueco no es m·x + n', JSON.stringify(it));
      if (it.xs.some(z => Math.abs(it.m * z + it.n) > 24)) falla(d, 'tabla fuera de cota', JSON.stringify(it));
      for (const e of L[it.__s].errores4(it)) if (e.valor === it.solucion) falla(d, 'error igual a la buena', e.id);
    },
  },
  '2e-lee-la-grafica': {
    1(it, d) {
      if (!G.dentroDeCota(it.ctx, it.caso)) falla(d, 'fuera de cota', it.ctx);
      const g = it.caso.grafica;
      if (it.modo === 'y-de-x') { if (!casi(G.valorEn(g, it.dada), it.resp)) falla(d, 'la y leída no es la de la gráfica', it.ctx); }
      else {
        const dv = G.dondeVale(g, it.dada);
        if (dv.intervalos.length || dv.puntos.length !== 1 || !casi(dv.puntos[0], it.resp)) falla(d, 'la x de esa y no es única o no es la buena', it.ctx);
      }
      for (const e of L[it.__s].errores1(it)) if (casi(e.valor, it.resp)) falla(d, 'error igual a la buena', e.id);
    },
    2(it, d) {
      if (it.ctx === 'taxi') falla(d, 'taxi en el ej. 2 («Recorrido» en el eje)', '');
      const xs = it.caso.grafica.tramos.flatMap(t => [v(t.de[0]), v(t.a[0])]), ys = it.caso.grafica.tramos.flatMap(t => [v(t.de[1]), v(t.a[1])]);
      const [lo, hi] = it.pide === 'dominio' ? [Math.min(...xs), Math.max(...xs)] : [Math.min(...ys), Math.max(...ys)];
      const s = L[it.__s].solucion2(it);
      if (!casi(s.de, lo) || !casi(s.a, hi)) falla(d, 'el intervalo no es el de la gráfica', `${lo}-${hi}`);
    },
    3(it, d) {
      const tr = it.caso.grafica.tramos;
      let salta = false;
      for (let i = 1; i < tr.length; i++) if (!casi(tr[i].de[0], tr[i - 1].a[0]) || !casi(tr[i].de[1], tr[i - 1].a[1])) salta = true;
      if (salta !== (it.tipo === 'discontinua')) falla(d, 'la continuidad no es la que dice el ítem', it.ctx);
    },
    4(it, d) {
      const g = it.caso.grafica;
      const y0 = G.valorEn(g, 0);
      if (!it.cortes.some(p => casi(p[0], 0) && casi(p[1], y0))) falla(d, 'falta el corte con el eje vertical', it.ctx);
      for (const p of it.cortes) if (!casi(p[0], 0) && !casi(G.valorEn(g, p[0]), 0)) falla(d, 'un corte no está en el eje', JSON.stringify(p));
      if (it.cortes.length > 3) falla(d, 'más de 3 cortes', it.cortes.length);
    },
  },
  '2e-crecimiento': {
    1(it, d) {
      const tr = it.caso.grafica.tramos;
      const sg = tr.map(t => Math.sign(v(t.a[1]) - v(t.de[1])));
      const mio = sg.flatMap((s, i) => (s === (it.que === 'crece' ? 1 : -1) ? [i] : []));
      if (JSON.stringify(mio) !== JSON.stringify(L[it.__s].solucion1(it))) falla(d, 'los tramos no coinciden', it.ctx);
      if (!G.dentroDeCota(it.ctx, it.caso)) falla(d, 'fuera de cota', it.ctx);
    },
    2(it, d) {
      const s = L[it.__s].solucion2(it);
      if (it.caso.grafica) {
        const pts = it.caso.grafica.tramos.flatMap(t => [t.de, t.a]).map(p => [v(p[0]), v(p[1])]);
        const ys = pts.map(p => p[1]);
        const obj = it.pide === 'maximo' ? Math.max(...ys) : Math.min(...ys);
        const en = [...new Set(pts.filter(p => p[1] === obj).map(p => p[0]))];
        if (en.length !== 1 || !casi(s[0], en[0]) || !casi(s[1], obj)) falla(d, 'el extremo no es único o no es el bueno', it.ctx);
      } else {
        const f = it.caso.funcion;
        const xv = -v(f.b) / (2 * v(f.a));
        if (!casi(s[0], xv)) falla(d, 'el máximo del cohete no está en −b/2a', JSON.stringify(f));
      }
    },
    3(it, d) {
      const perf = it.opciones.map(o => o.perfil);
      if (new Set(perf).size !== 4) falla(d, 'perfiles repetidos', perf.join(','));
      for (const o of it.opciones) {
        const tr = o.caso.grafica.tramos;
        const mio = tr.map(t => { const s = Math.sign(v(t.a[1]) - v(t.de[1])); return s > 0 ? '+' : s < 0 ? '-' : '0'; }).join('');
        if (mio !== o.perfil) falla(d, 'la gráfica no hace lo que dice su perfil', `${o.perfil} ≠ ${mio}`);
        if (!G.dentroDeCota(it.ctx, o.caso)) falla(d, 'fuera de cota', it.ctx);
      }
    },
    4(it, d) {
      const t = it.caso.graficas.map(g => v(g.tramos[g.tramos.length - 1].a[0]));
      if (t[0] === t[1]) falla(d, 'llegan a la vez', '');
      const gana = t[0] < t[1] ? 0 : 1;
      const r = it.modo === 'quien' ? gana : it.modo === 'cuanto' ? t[it.quien] : Math.abs(t[0] - t[1]);
      if (it.modo === 'antes' && it.quien !== gana) falla(d, '«llegó antes» quien no ganó', '');
      if (!casi(it.resp, r)) falla(d, 'la respuesta no es la de las gráficas', `${v(it.resp)} ≠ ${r}`);
      if (Math.max(...t) > 120) falla(d, 'carrera de más de 2 h', Math.max(...t));
      for (const e of L[it.__s].errores4(it)) if (casi(e.valor, it.resp)) falla(d, 'error igual a la buena', e.id);
    },
  },
  '2e-funcion-lineal': {
    1(it, d) {
      const directas = it.opciones.map((o, i) => [o, i]).filter(([o]) => v(o.n) === 0 && v(o.m) !== 0);
      if (directas.length !== 1 || directas[0][1] !== it.correcta) falla(d, `${directas.length} opciones son y = mx`, JSON.stringify(it.opciones));
    },
    2(it, d) {
      let mio = v(it.m);
      if (it.puntos) { const [[a, b], [c, e]] = it.puntos; mio = (e - b) / (c - a); if (!casi(yRecta(it.m, it.n, a), b) || !casi(yRecta(it.m, it.n, c), e)) falla(d, 'un punto no está en la recta', JSON.stringify(it.puntos)); }
      if (it.marcados) for (const [a, b] of it.marcados) if (!casi(yRecta(it.m, it.n, a), b)) falla(d, 'un punto marcado no está en la recta', JSON.stringify(it.marcados));
      if (!casi(it.resp, mio)) falla(d, 'la pendiente no es la buena', '');
      for (const e of L[it.__s].errores2(it)) if (casi(e.valor, it.resp)) falla(d, 'error igual a la buena', e.id);
    },
    3(it, d) { if (!casi(it.resp, yRecta(it.m, it.n, 0))) falla(d, 'la ordenada no es y(0)', ''); },
    4(it, d) {
      const mio = v(it.m) === 0 ? 'constante' : v(it.n) === 0 ? 'directa' : 'afin';
      if (mio !== it.tipo) falla(d, 'el tipo no es el de m y n', `${mio} ≠ ${it.tipo}`);
      if (it.tipo === 'constante' && v(it.n) === 0) falla(d, 'y = 0: constante y directa a la vez', '');
    },
  },
  '2e-rectas-y-modelos': {
    1(it, d) {
      const [[a, b], [c, e]] = L[it.__s].puntosPendiente(it);
      const m = (e - b) / (c - a);
      if (!casi(m, it.m) || !casi(b - m * a, it.n)) falla(d, 'm o n no salen de los puntos', JSON.stringify([[a, b], [c, e]]));
      for (const x of L[it.__s].errores1(it)) if (casi(x.m, it.m) && casi(x.n, it.n)) falla(d, 'error igual a la buena', x.id);
    },
    2(it, d) {
      const c = L[it.__s].CONTEXTOS2[it.ctx];
      const r = c.signo === 1 ? v(it.a) + v(it.b) * v(it.x) : v(it.a) - v(it.b) * v(it.x);
      if (!casi(it.resp, r)) falla(d, 'la predicción no es la buena', `${v(it.resp)} ≠ ${r}`);
      if (r < 0) falla(d, 'queda una cantidad negativa', it.ctx);
      const cotas = { taxi: 60, gimnasio: 600, bici: 60, fontanero: 300, tarjeta: 50, deposito: 5000 };
      if (r > cotas[it.ctx]) falla(d, 'fuera de cota', `${it.ctx} ${r}`);
      if (it.ctx === 'deposito' && (v(it.a) / v(it.b) < 10 || v(it.a) / v(it.b) > 180)) falla(d, 'el depósito se vacía en un tiempo increíble', `${v(it.a) / v(it.b)} min`);
      for (const e of L[it.__s].errores2(it)) if (casi(e.valor, it.resp)) falla(d, 'error igual a la buena', e.id);
    },
    3(it, d) {
      const iguales = it.opciones.map((o, i) => [o, i]).filter(([o]) => casi(o.m, it.m) && casi(o.n, it.n));
      if (iguales.length !== 1 || iguales[0][1] !== it.correcta) falla(d, `${iguales.length} opciones son la misma función`, JSON.stringify(it.opciones));
    },
  },
  '2e-parabolas': {
    1(it, d) {
      const y = x => it.a * x * x + it.b * x + it.c;
      if (it.modo === 'valor' && y(it.x) !== it.resp) falla(d, 'el valor no es a·x² + b·x + c', JSON.stringify(it));
      if (it.modo === 'grafica') {
        const iguales = it.opciones.filter(o => o.a === it.a && o.b === it.b && o.c === it.c);
        if (iguales.length !== 1) falla(d, `${iguales.length} gráficas son la buena`, JSON.stringify(it.opciones));
        for (const o of it.opciones) if (Math.abs(o.h) > 6 || Math.abs(o.k) > 6) falla(d, 'vértice fuera del plano', JSON.stringify(o));
      }
      if (it.modo === 'valor') for (const e of L[it.__s].errores1Valor(it)) if (e.valor === it.resp) falla(d, 'error igual a la buena', e.id);
    },
    2(it, d) {
      const h = -it.b / (2 * it.a), k = it.a * h * h + it.b * h + it.c;
      if (it.modo.startsWith('vertice') && (!casi(it.resp[0], h) || !casi(it.resp[1], k))) falla(d, 'el vértice no es el de −b/2a', JSON.stringify(it));
      if (it.modo === 'eje' && !casi(it.resp, h)) falla(d, 'el eje no es −b/2a', '');
      if (it.modo.startsWith('extremo') && it.resp !== (it.a > 0 ? 'minimo' : 'maximo')) falla(d, 'máximo y mínimo al revés', '');
    },
    3(it, d) {
      const t = L[it.__s].tipoDe(it);
      const mio = { directa: 'directa', afin: 'afin', cuadratica: 'cuadratica', inversa: 'inversa' }[t] ?? t;
      if (mio !== it.tipo) falla(d, 'el tipo no es el de la función', `${t} ≠ ${it.tipo}`);
    },
    4(it, d) {
      const dif = a => a.slice(1).map((x, i) => x - a[i]);
      const d1 = dif(it.datos.ys), d2 = dif(d1);
      const mio = d1.every(x => x === d1[0]) ? 'lineal' : d2.every(x => x === d2[0]) ? 'cuadratica' : null;
      if (mio !== it.tipo) falla(d, 'la tabla no es del tipo del ítem', JSON.stringify(it.datos));
      if (!L[it.__s].dentroDeCota4(it)) falla(d, 'fuera de cota', it.ctx);
    },
  },
  '2e-leelo-fun': Object.fromEntries([1, 2, 3, 4].map(ej => [ej, (it, d) => {
    if (it.opciones.filter(o => o.correcta).length !== 1) falla(d, 'no hay exactamente una buena', JSON.stringify(it.opciones));
    if (ej === 4 && /the number (\S+) is/.test(it.textoFrase ?? '')) {
      const m = /In (y = [^,]*), the number (\S+) is/.exec(it.textoFrase);
      if (m && !m[1].replace(/\s/g, '').includes(m[2].replace('−', ''))) falla(d, 'el número no se ve en la recta', it.textoFrase);
    }
  }])),
  '2e-errores-fun': {
    1(it, d) { const o = it.opciones[it.correcta]; if (o.x !== it.punto[0] || o.y !== it.punto[1]) falla(d, 'la buena no es el punto', ''); },
    2(it, d) {
      const g = it.caso.grafica;
      const r = it.modo === 'y-de-x' ? G.valorEn(g, it.dada) : G.dondeVale(g, it.dada).puntos[0];
      if (!casi(it.opciones[it.correcta].valor, r)) falla(d, 'la buena no es la lectura', '');
      for (const o of it.opciones) {
        const e = o.error === 'lee-en-el-otro-eje' ? (it.modo === 'y-de-x' ? it.caso.ejes.x : it.caso.ejes.y) : (it.modo === 'y-de-x' ? it.caso.ejes.y : it.caso.ejes.x);
        const k = (v(o.valor) - v(e.min)) / v(e.paso);
        if (o.error !== 'cuadros-sin-escala' && Math.abs(k - Math.round(k)) > 1e-9) falla(d, 'opción que no se lee en la cuadrícula', `${o.error} ${v(o.valor)}`);
      }
    },
    3(it, d) { const [[a, b], [c, e]] = L[it.__s].puntosDe(it); if (!casi(it.opciones[it.correcta].valor, (e - b) / (c - a))) falla(d, 'la buena no es la pendiente', ''); },
    4(it, d) { const h = -it.b / (2 * it.a), k = it.a * h * h + it.b * h + it.c; const o = it.opciones[it.correcta]; if (!casi(o.x ?? o.valor?.[0], h) || !casi(o.y ?? o.valor?.[1], k)) falla(d, 'la buena no es el vértice', JSON.stringify(o)); },
  },
};

// --- Bucle ------------------------------------------------------------------------------------------------------------
const resumen = [];
for (const slug of SLUGS) {
  if (SOLO && slug !== SOLO) continue;
  const decl = await declaracionDe(CATALOGO.find(f => f.slug === slug));
  for (const [i, def] of decl.ejercicios.entries()) {
    const ej = i + 1, donde = `${slug} ej. ${ej}`;
    const rng = crearRng(80_000 + 100 * SLUGS.indexOf(slug) + ej);
    const claves = [];
    let anterior = null;
    const t0 = Date.now();
    for (let n = 0; n < N; n++) {
      const idioma = n % 2 ? 'en' : 'es';
      const sesion = { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior, idioma };
      let it = def.generar(rng, sesion);
      for (let k = 0; k < 5 && anterior !== null && def.clave(it) === def.clave(anterior); k++) it = def.generar(rng, sesion);
      anterior = it;
      claves.push(def.clave(it));
      it.__s = slug;
      try { E[slug]?.[ej]?.(it, donde); } catch (e) { falla(donde, `excepción en la comprobación: ${e.message}`, JSON.stringify(it).slice(0, 300)); }
      delete it.__s;
      revisarOpciones(donde, it);
      for (const id of (n % 4 === 0 ? ['es', 'en'] : [idioma])) {
        try {
          revisarTexto(`${donde} (enunciado)`, def.enunciado(it, { ...ctxT(id), idioma: id }), id);
          revisarTexto(`${donde} (No lo sé)`, def.explicacion(it, ctxT(id)), id);
        } catch (e) { falla(donde, `excepción al escribir: ${e.message}`, ''); }
      }
    }
    const va = variedad(donde, claves);
    resumen.push(`${donde}: ${N} ítems, ${va.distintos} distintos, el más repetido ${(100 * va.max3000).toFixed(1)} % de 3000, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}

console.log(resumen.join('\n'));
console.log(`\nFallos: ${[...fallos.values()].reduce((a, b) => a + b, 0)}`);
for (const [k, c] of [...fallos.entries()].sort()) console.log(`  ${c} × ${k}\n      p. ej.: ${muestras.get(k)}`);
