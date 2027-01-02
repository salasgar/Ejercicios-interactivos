// Tarea 75 (P2E): barrido de las siete prácticas del tema ENT, 20 000 ítems por ejercicio con su declaración real.
//   node reparto-app-2eso/salidas/75-revision-ent/barrido.mjs [N = 20000] [slug]
// Cada respuesta buena se recalcula por un segundo camino: la cuenta que SE VE en el enunciado (su HTML, con los
// superíndices) se evalúa aquí con un evaluador propio, sin `_comun/enteros.js` ni la lógica de la práctica; las de
// notación científica, con BigInt; y se comprueban la regla de oro (una sola opción buena; las formas equivalentes que
// teclea el alumno, aceptadas con el lector real; ningún error con nombre aceptado), los errores con nombre (en los dos
// idiomas), los textos, la variedad y los rangos (para el realismo).
import { PRACTICAS, declaracion, recorrer, falla, informe } from './comun.mjs';
import { leerEntero } from '../../../practicas/_comun/enteros.js';
import { leerNumero } from '../../../practicas/_comun/piezas.js';
import { leerDecimal, deTexto } from '../../../practicas/_comun/decimales.js';
import { T as TC } from '../../../practicas/_comun/textos.js';

const N = Number(process.argv[2] ?? 20000);
const solo = process.argv[3] ?? null;
const rangos = new Map();
const anotaRango = (k, v) => { const r = rangos.get(k) ?? [Infinity, -Infinity]; rangos.set(k, [Math.min(r[0], v), Math.max(r[1], v)]); };
const mods = {};
const txts = {};
for (const s of PRACTICAS) { mods[s] = await import(`../../../practicas/${s}/logica.js`); txts[s] = await import(`../../../practicas/${s}/textos.js`); }

// --- El evaluador propio ---------------------------------------------------------------------------------------------------
const SUPS = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
/** HTML de una cuenta → texto con «^(n)» en los superíndices, «√(…)» y los signos de aquí. */
function aPlano(html) {
  return String(html)
    .replace(/<sup>([^<]*)<\/sup>/g, '^($1)')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|[  ]/g, ' ').replace(/&minus;/g, '−')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => `^(${[...m].map(c => SUPS[c]).join('')})`)
    .replace(/\s+/g, ' ').trim();
}
/** Evalúa con BigInt racional exacto (num, den): − · : [ ] ( ) ^ √. Lanza si algo no es entero donde debe. */
function evaluarTexto(texto) {
  const s = texto.replace(/−/g, '-').replace(/·/g, '*').replace(/÷/g, ':').replace(/\[/g, '(').replace(/\]/g, ')').replace(/\s+/g, '');
  let i = 0;
  const g = (a, b) => (b === 0n ? (a < 0n ? -a : a) : g(b, a % b));
  const fr = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const k = g(n, d) || 1n; return [n / k, d / k]; };
  const mas = (x, y) => fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
  const por = (x, y) => fr(x[0] * y[0], x[1] * y[1]);
  const entre = (x, y) => { if (y[0] === 0n) throw new Error('entre 0'); return fr(x[0] * y[1], x[1] * y[0]); };
  const elevar = (x, e) => { if (e[1] !== 1n) throw new Error('exponente no entero'); const k = e[0]; return k >= 0n ? fr(x[0] ** k, x[1] ** k) : fr(x[1] ** -k, x[0] ** -k); };
  const raiz = x => { if (x[0] < 0n || x[1] !== 1n) throw new Error('raíz de negativo o de fracción'); let r = 0n; while ((r + 1n) * (r + 1n) <= x[0]) r++; if (r * r !== x[0]) throw new Error('raíz no exacta'); return [r, 1n]; };
  function suma() { let v = producto(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const w = producto(); v = o === '+' ? mas(v, w) : mas(v, [-w[0], w[1]]); } return v; }
  function producto() { let v = unario(); while (s[i] === '*' || s[i] === ':' || s[i] === '/') { const o = s[i++]; const w = unario(); v = o === '*' ? por(v, w) : entre(v, w); } return v; }
  function unario() { if (s[i] === '-') { i++; const v = unario(); return [-v[0], v[1]]; } if (s[i] === '+') { i++; return unario(); } return potencia(); }
  function potencia() { const b = atomo(); if (s[i] === '^') { i++; const e = atomo(); return elevar(b, e); } return b; }
  function atomo() {
    if (s[i] === '(') { i++; const v = suma(); if (s[i++] !== ')') throw new Error(`falta ) en ${s}`); return v; }
    if (s[i] === '√') { i++; return raiz(atomo()); }
    const m = /^\d+/.exec(s.slice(i));
    if (!m) throw new Error(`no se entiende «${s.slice(i)}» en ${s}`);
    i += m[0].length;
    return [BigInt(m[0]), 1n];
  }
  const v = suma();
  if (i !== s.length) throw new Error(`sobra «${s.slice(i)}» en ${s}`);
  return v;
}
const valorDeTexto = t => { const [n, d] = evaluarTexto(t); return d === 1n ? Number(n) : Number(n) / Number(d); };
/** La cuenta de un enunciado: el contenido del primer .operacion / .ecuacion / .expr (o todo el HTML si no hay). */
function cuentaDe(html) {
  const m = /class="(?:operacion|ecuacion|expr|cuenta-grande)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p|span)>\s*(?:<\/div>)?\s*$/.exec(html)
    ?? /class="(?:operacion|ecuacion|expr)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p)>/.exec(html);
  return m ? aPlano(m[1]) : null;
}
const nombreOk = (nombreDe, donde, id) => {
  if (id === null || id === undefined || /^otro-/.test(id)) return;
  const n = nombreDe(id);
  if (!n || !n.es || !n.en) falla(donde, 'error sin nombre en los dos idiomas', id);
};
const finSolucion = (donde, textos, esperado) => {
  for (const [id, t] of Object.entries(textos)) {
    const s = t.explicacion.replace(/[\s  ]+/g, '');
    const e = typeof esperado === 'function' ? esperado(id) : esperado;
    const q = e === null ? null : String(e).replace(/[\s  ]+/g, '').replace(/-/g, '−');
    if (q !== null && !s.includes(q) && !s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').includes(q)) falla(donde, `el «No lo sé» no trae la solución (${id})`, `${e} ⟵ ${s.slice(-200)}`);
  }
};
const unaBuena = (donde, it, buenas, correcta) => {
  const n = buenas.filter(Boolean).length;
  if (n !== 1) falla(donde, `${n} opciones buenas por el segundo camino`, JSON.stringify(it).slice(0, 300));
  else if (buenas.indexOf(true) !== correcta) falla(donde, 'la correcta no es la buena del segundo camino', JSON.stringify(it).slice(0, 300));
};
const distintas = (donde, claves) => { if (new Set(claves).size !== claves.length) falla(donde, 'dos opciones iguales', claves.join(' | ')); };
const enunciadoHtml = (def, it, idioma) => def.enunciado(it, { idioma, t: TC[idioma], tt: o => o[idioma], esc: x => String(x) });
/** Las prácticas sin frase por error: se anota aparte (no es un fallo del barrido, es la regla 4; ver la ENTREGA). */
// Desde los arreglos de esta tarea, las cuatro prácticas de contenido tienen `pistaError(ej, it, id)` (antes ninguna frase).
const fraseOk = (slug, d, id, it) => {
  if (!id || /^otro-/.test(id) || id === 'mantisa-sin-normalizar' || id === 'otra-forma-equivalente') return;
  const X = txts[slug];
  const ej = Number(/ej\. (\d)/.exec(d)[1]);
  const f = X.pistaError ? X.pistaError(ej, it, id) : (X.pistaDe?.(id) ?? X.TX?.error?.[id] ?? X.TX?.errores?.[id]);
  if (!f || !f.es || !f.en) falla(d, 'error sin frase en el feedback (en los dos idiomas)', id);
};
const NOMBRE_COMUN = id => {
  for (const s of PRACTICAS) {
    const X = txts[s]; const L = mods[s];
    const n = L.ERRORES?.[id]?.nombre ?? L.nombreError?.(id) ?? X.nombreError?.(id) ?? X.TX?.error?.[id] ?? X.TX?.errores?.[id];
    if (n && n.es && n.en) return n;
  }
  return null;
};

// --- 2e-combinadas-enteros -------------------------------------------------------------------------------------------------
function combinadas(slug, decl) {
  const L = mods[slug];
  const X = txts[slug];
  // Ej. 1: la cuenta que se ve, evaluada aquí; cada paréntesis (de dentro afuera) y cada paso, dentro de la cota.
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`;
    const html = enunciadoHtml(decl.ejercicios[0], it, 'es');
    const vista = cuentaDe(html) ?? aPlano(L.htmlExpr ? it.expr : it.expr);
    const v = valorDeTexto(aPlano(it.expr));
    if (vista && valorDeTexto(vista) !== v) falla(d, 'lo que se ve no es la cuenta del ítem', `${vista} ≠ ${it.expr}`);
    if (v !== L.respuestaDe(1, it)) falla(d, 'respuesta distinta del segundo camino', `${it.expr}: ${v} ≠ ${L.respuestaDe(1, it)}`);
    // Todos los paréntesis interiores (sin otros dentro), con su valor.
    let t = aPlano(it.expr).replace(/\[/g, '(').replace(/\]/g, ')');
    for (let k = 0; k < 6 && /\(/.test(t); k++) t = t.replace(/\(([^()]*)\)/g, (_, x) => { const w = valorDeTexto(x); anotaRango('comb1 paréntesis', w); if (Math.abs(w) > L.TOPE) falla(d, 'un paréntesis se sale de la cota', it.expr); if (w === 0) falla(d, 'un paréntesis vale 0', it.expr); return w < 0 ? `(−${-w})` : `${w}`; });
    anotaRango('comb1 resultado', v);
    if (v === 0) falla(d, 'resultado 0', it.expr);
    for (const e of L.erroresFinal(it.expr)) { if (e.valor === v) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); if (!X.TX.error[e.id]) falla(d, 'error sin texto', e.id); }
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${v < 0 ? '−' : ''}${Math.abs(v)}.`);
  });
  // Ej. 2: la cuenta con potencias y raíces que se ve, evaluada aquí; cada hueco con su valor.
  recorrer(slug, decl, 1, N, (it, textos) => {
    const d = `${slug} ej. 2`;
    const v = valorDeTexto(aPlano(it.expr));
    if (v !== L.respuestaDe(2, it)) falla(d, 'respuesta distinta del segundo camino', `${it.expr}: ${v} ≠ ${L.respuestaDe(2, it)}`);
    for (const s of it.slots) {
      const w = valorDeTexto(aPlano(L.textoSlot(s)));
      if (w !== s.valor) falla(d, 'un hueco vale otra cosa', `${L.textoSlot(s)}: ${w} ≠ ${s.valor}`);
      for (const e of L.erroresSlot(s)) if (e.valor === s.valor) falla(d, 'un error del hueco da la buena', JSON.stringify(e));
      anotaRango(`comb2 ${s.tipo}`, Math.abs(s.valor));
    }
    const resto = L.textoCon(it.plantilla, it.slots.map(s => s.valor));
    if (valorDeTexto(resto) !== v) falla(d, 'lo que queda no vale lo mismo', resto);
    anotaRango('comb2 resultado', v);
    if (!it.slots.some(s => s.tipo === 'raiz') || !it.slots.some(s => s.tipo === 'pot')) falla(d, 'sin raíz o sin potencia', it.expr);
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${v < 0 ? '−' : ''}${Math.abs(v)}.`);
  });
  // Ej. 3: el problema, rehecho desde el texto de los cambios; rangos por contexto (todos los valores por los que pasa).
  recorrer(slug, decl, 2, N, (it, textos) => {
    const d = `${slug} ej. 3`;
    let x = it.inicio; let lo = x; let hi = x;
    for (const c of it.cambios) { x += c.s * c.c * c.v; lo = Math.min(lo, x); hi = Math.max(hi, x); }
    if (x !== L.respuestaDe(3, it)) falla(d, 'respuesta distinta del segundo camino', JSON.stringify(it));
    const K = L.CONTEXTOS[it.ctx];
    if (lo < K.min || hi > K.max) falla(d, 'un valor se sale de la cota del contexto', JSON.stringify(it));
    anotaRango(`comb3 ${it.ctx} valores`, lo); anotaRango(`comb3 ${it.ctx} valores`, hi);
    anotaRango(`comb3 ${it.ctx} recorrido (máx − mín)`, hi - lo);
    anotaRango(`comb3 ${it.ctx} cambio de una vez`, Math.max(...it.cambios.map(c => c.c * c.v)));
    for (const c of it.cambios) anotaRango(`comb3 ${it.ctx} cantidad × veces (${c.v > 1 ? 'con veces' : 'sola'})`, c.c);
    for (const e of L.erroresProblema(it)) if (e.valor === x) falla(d, 'un error con nombre da la buena', JSON.stringify(e));
    // Lo que se lee: cada cambio está en el texto con su cantidad.
    for (const [id, t] of Object.entries(textos)) for (const c of it.cambios) if (c.c > 1 && !t.enunciado.includes(String(c.c))) falla(d, `falta una cantidad en el enunciado (${id})`, t.enunciado);
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${x < 0 ? '−' : ''}${Math.abs(x)}`);
  });
  // Ej. 4: la cuenta de cabeza, evaluada aquí.
  recorrer(slug, decl, 3, N, (it, textos) => {
    const d = `${slug} ej. 4`;
    const v = valorDeTexto(aPlano(it.expr));
    if (v !== it.valor || v !== L.respuestaDe(4, it)) falla(d, 'respuesta distinta del segundo camino', `${it.expr}: ${v} ≠ ${it.valor}`);
    anotaRango(`comb4 ${it.tipo}${it.forma ? ` ${it.forma}` : ''}`, v);
    for (const e of L.erroresMental(it)) if (e.valor === v) falla(d, 'un error con nombre da la buena', JSON.stringify(e));
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${v < 0 ? '−' : ''}${Math.abs(v)}.`);
    // Las cuentas encadenadas del «No lo sé» tienen que ser verdad tramo a tramo («a + b = c + d = e» solo si a + b = c + d).
    for (const [id, t] of Object.entries(textos)) cadenasCiertas(d, t.html, id);
  });
}
/** En cada <span class="cuenta">, toda igualdad encadenada «A = B = C» es cierta en cada tramo (si se puede evaluar). */
function cadenasCiertas(d, html, idioma) {
  for (const m of String(html).matchAll(/<span class="cuenta">([\s\S]*?)<\/span>/g)) {
    const partes = aPlano(m[1]).split(' = ');
    if (partes.length < 2) continue;
    let vals;
    try { vals = partes.map(p => valorDeTexto(p)); } catch { continue; }
    for (let k = 1; k < vals.length; k++) if (Math.abs(vals[k] - vals[k - 1]) > 1e-9) { falla(d, `igualdad encadenada falsa en el «No lo sé» (${idioma})`, aPlano(m[1])); break; }
  }
}

// --- 2e-potencias -----------------------------------------------------------------------------------------------------------
function potencias(slug, decl) {
  const L = mods[slug];
  // Ej. 1: el valor de lo que se ve; ningún error con nombre da la buena; el lector acepta «−125», «-125», «− 125».
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`;
    const vista = cuentaDe(enunciadoHtml(decl.ejercicios[0], it, 'es'));
    const v = valorDeTexto(vista);
    if (v !== L.valorEj1(it)) falla(d, 'respuesta distinta del segundo camino', `${vista}: ${v} ≠ ${L.valorEj1(it)}`);
    if (Math.abs(v) > 9999) falla(d, 'más de cuatro cifras', vista);
    anotaRango('pot1 |valor|', Math.abs(v));
    for (const f of [String(v), String(v).replace('-', '−'), String(v).replace('-', '− ')]) if (leerEntero(f) !== v) falla(d, 'forma buena rechazada', f);
    for (const e of L.erroresEj1(it)) { if (e.valor === v) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); if (L.errorEj1(it, e.valor) !== e.id) falla(d, 'el error no se reconoce', e.id); fraseOk(slug, d, e.id, it); }
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${v < 0 ? '−' : ''}${Math.abs(v)}.`);
    for (const [id, t] of Object.entries(textos)) cadenasCiertas(d, t.html, id);
  });
  // Ej. 2-4: la potencia buena vale lo mismo que lo que se ve; el enunciado fija la base o el exponente y es ese.
  const casillas = (i, respuesta, errores, esAcierto, errorDe) => recorrer(slug, decl, i, N, (it, textos) => {
    const d = `${slug} ej. ${i + 1}`;
    const html = enunciadoHtml(decl.ejercicios[i], it, 'es');
    const vista = cuentaDe(html);
    const { base, exp } = respuesta(it);
    let vale;
    try { vale = evaluarTexto(vista); } catch (e) { falla(d, 'no se puede evaluar lo que se ve', `${vista} (${e.message})`); return; }
    if (vale[1] !== 1n || vale[0] !== BigInt(base) ** BigInt(exp)) falla(d, 'la respuesta no vale lo que se ve', `${vista} ≠ ${base}^${exp}`);
    anotaRango(`pot${i + 1} exponente`, exp); anotaRango(`pot${i + 1} base`, base);
    const plano = html.replace(/<[^>]+>/g, ' ');
    const fijaBase = /misma base|de base (\d+)/.exec(plano);
    const fijaExp = /de exponente (\d+)/.exec(plano);
    if (!fijaBase && !fijaExp) falla(d, 'el enunciado no fija ni base ni exponente (dos respuestas)', plano);
    if (fijaBase?.[1] && Number(fijaBase[1]) !== base) falla(d, 'la base que fija el enunciado no es la buena', plano);
    if (fijaExp && Number(fijaExp[1]) !== exp) falla(d, 'el exponente que fija el enunciado no es el bueno', plano);
    if (!esAcierto(it, base, exp)) falla(d, 'la buena no se acepta', `${base}^${exp}`);
    for (const e of errores(it)) {
      if (BigInt(e.base) ** BigInt(e.exp) === BigInt(base) ** BigInt(exp)) falla(d, 'un error con nombre vale lo mismo', JSON.stringify(e));
      if (esAcierto(it, e.base, e.exp)) falla(d, 'un error con nombre se acepta', JSON.stringify(e));
      if (errorDe(it, e.base, e.exp) !== e.id) falla(d, 'el error no se reconoce', e.id);
      fraseOk(slug, d, e.id, it);
    }
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${base}^(${exp})`.replace(/\^\((\d+)\)/, '$1'));
  });
  casillas(1, it => ({ base: it.a, exp: L.exponenteEj2(it) }), L.erroresEj2, L.esAciertoEj2, L.errorEj2);
  casillas(2, L.respuestaEj3, L.erroresEj3, L.esAciertoEj3, L.errorEj3);
  casillas(3, it => ({ base: it.c, exp: L.exponenteEj4(it) }), L.erroresEj4, L.esAciertoEj4, L.errorEj4);
}

// --- 2e-raices ------------------------------------------------------------------------------------------------------------
function raices(slug, decl) {
  const L = mods[slug];
  const isqrt = n => { let r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; };
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`;
    const plano = aPlano(enunciadoHtml(decl.ejercicios[0], it, 'es'));
    const n = Number(/(\d+)\)?\s*$/.exec(plano)?.[1]);
    const r = isqrt(n);
    if (r * r !== n || r !== it.r) falla(d, 'el radicando que se ve no es el del ítem', plano);
    if (it.tipo === 'raiz') {
      if (!L.esAciertoEj1(it, r)) falla(d, 'la buena no se acepta', r);
      if (L.esAciertoEj1(it, -r)) falla(d, 'la raíz negativa se acepta', -r);
    } else {
      if (!L.esAciertoEj1(it, r, -r) || !L.esAciertoEj1(it, -r, r)) falla(d, 'las dos soluciones no se aceptan en cualquier orden', r);
      if (L.esAciertoEj1(it, r, r)) falla(d, 'una sola solución se acepta', r);
    }
    for (const e of L.erroresEj1(it)) { if ((it.tipo === 'raiz' && e.valor === r) || (it.tipo !== 'raiz' && L.esAciertoEj1(it, e.a, e.b))) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); fraseOk(slug, d, e.id, it); }
    anotaRango(`raiz1 ${it.tipo} r`, r);
    finSolucion(d, textos, id => (it.tipo === 'raiz' ? `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${r}.` : `x = ${r}`));
  });
  recorrer(slug, decl, 1, N, (it, textos) => {
    const d = `${slug} ej. 2`;
    const plano = aPlano(enunciadoHtml(decl.ejercicios[1], it, 'es')).replace(/^.*\?\s*/, '');
    let bueno;
    const cr = /^\(√\(?(\d+)\)?\)\^\(2\)$/.exec(plano.replace(/\s/g, ''));
    if (cr) bueno = Number(cr[1]); else
    try { bueno = valorDeTexto(plano); } catch (e) { bueno = /negativo|raíz de negativo/.test(e.message) ? null : undefined; if (bueno === undefined) { falla(d, 'no se puede evaluar', `${plano} ${e.message}`); return; } }
    unaBuena(d, it, it.opciones.map(o => o === bueno), it.opciones.indexOf(it.correcta));
    distintas(d, it.opciones.map(String));
    if (it.opciones.length !== 4) falla(d, 'no son cuatro opciones', it.opciones.length);
    for (const o of it.opciones) if (o !== it.correcta) { const e = L.errorEj2(it, o); if (!e) falla(d, 'fallo sin error', o); fraseOk(slug, d, e, it); }
    anotaRango(`raiz2 ${it.tipo} a`, it.a);
  });
  recorrer(slug, decl, 2, N, (it, textos) => {
    const d = `${slug} ej. 3`;
    const n = it.n;
    const k = isqrt(n);
    if (k * k === n) falla(d, 'raíz exacta', n);
    if (it.tipo === 'entre') {
      unaBuena(d, it, it.opciones.map(o => o * o < n && (o + 1) * (o + 1) > n), it.opciones.indexOf(it.correcta));
      distintas(d, it.opciones.map(String));
      if (it.opciones.some(o => o < 0)) falla(d, 'una opción con un entero negativo', it.opciones);
    } else {
      const bueno = Math.round(Math.sqrt(n) * 10) / 10;
      const centesimas = Math.sqrt(n) * 100;
      const formas = [String(bueno).replace('.', ','), String(bueno), Number.isInteger(bueno) ? `${bueno},0` : `${String(bueno).replace('.', ',')}0`];
      for (const f of formas) { const x = leerDecimal(f); if (!x || !L.esAciertoEj3Decimas(it, x)) falla(d, 'forma buena rechazada', f); }
      const trunc = Math.floor(Math.sqrt(n) * 10) / 10;
      if (trunc !== bueno && L.esAciertoEj3Decimas(it, leerDecimal(String(trunc)))) falla(d, 'el truncado se acepta', trunc);
      if (!Number.isInteger(bueno) && L.esAciertoEj3Decimas(it, leerDecimal(String(k)))) falla(d, 'el entero se acepta', k);
      const dos = Math.round(Math.sqrt(n) * 100) / 100;
      if (Math.round(dos * 10) !== dos * 10 && L.esAciertoEj3Decimas(it, leerDecimal(String(dos)))) falla(d, 'dos decimales se aceptan', dos);
      finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${id === 'es' ? String(bueno).replace('.', ',') : bueno}`);
    }
  });
  recorrer(slug, decl, 3, N, (it, textos) => {
    const d = `${slug} ej. 4`;
    const plano = aPlano(enunciadoHtml(decl.ejercicios[3], it, 'es')).replace(/^.*?(?=√)/, '');
    let v;
    try { v = valorDeTexto(plano); } catch (e) { falla(d, 'no se puede evaluar', `${plano} ${e.message}`); return; }
    if (v !== L.raizEj4(it)) falla(d, 'respuesta distinta del segundo camino', `${plano}: ${v}`);
    anotaRango(`raiz4 ${it.tipo}`, v);
    for (const f of [String(v)]) if (leerNumero(f, 'es') !== v) falla(d, 'forma buena rechazada', f);
    for (const e of L.erroresEj4(it)) { if (e.valor === v) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); if (L.errorEj4(it, e.valor) !== e.id) falla(d, 'el error no se reconoce', e.id); fraseOk(slug, d, e.id, it); }
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${v}.`);
  });
  recorrer(slug, decl, 4, N, (it, textos) => {
    const d = `${slug} ej. 5`;
    const A = Number(/(\d[\d  ,]*)\s*(?:m|cm)/.exec((textos.es ?? textos.en).enunciado)?.[1].replace(/\D/g, ''));
    const l = isqrt(A);
    if (l * l !== A || l !== it.lado) falla(d, 'el área que se ve no es la del ítem', JSON.stringify(it));
    anotaRango(`raiz5 ${it.ctx} lado`, l);
    for (const e of L.erroresEj5(it)) { if (e.valor === l) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); fraseOk(slug, d, e.id, it); }
    finSolucion(d, textos, id => `${l} ${L.contextoEj5(it).unidad}.`);
  });
}

// --- 2e-exponente-negativo --------------------------------------------------------------------------------------------------
function exponente(slug, decl) {
  const L = mods[slug];
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`;
    const vista = cuentaDe(enunciadoHtml(decl.ejercicios[0], it, 'es'));
    const v = valorDeTexto(vista);
    if (v !== L.valorEj1(it)) falla(d, 'respuesta distinta del segundo camino', `${vista}: ${v}`);
    if (v <= 0) falla(d, 'resultado no natural (el campo solo admite naturales)', vista);
    for (const e of L.erroresEj1(it)) { if (e.valor === v) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); fraseOk(slug, d, e.id, it); }
    anotaRango(`exp1 ${it.tipo}`, v);
    finSolucion(d, textos, id => `${id === 'es' ? 'La respuesta es' : 'The answer is'} ${v}.`);
    for (const [id, t] of Object.entries(textos)) cadenasCiertas(d, t.html, id);
  });
  recorrer(slug, decl, 1, N, (it, textos) => {
    const d = `${slug} ej. 2`;
    const vista = cuentaDe(enunciadoHtml(decl.ejercicios[1], it, 'es'));
    const [n, den] = evaluarTexto(vista);
    const b = L.respuestaEj2(it);
    if (BigInt(b.num) * den !== n * BigInt(b.den)) falla(d, 'respuesta distinta del segundo camino', `${vista}: ${n}/${den}`);
    for (const k of [1, 2, 3]) if (!L.esAciertoEj2(it, b.num * k, b.den * k)) falla(d, 'una fracción equivalente no se acepta', `${b.num * k}/${b.den * k}`);
    if (L.esAciertoEj2(it, -b.num, b.den)) falla(d, 'el signo contrario se acepta', b.num);
    for (const e of L.erroresEj2(it)) { if (BigInt(e.num) * den === n * BigInt(e.den)) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); if (L.errorEj2(it, e.num, e.den) !== e.id) falla(d, 'el error no se reconoce', e.id); fraseOk(slug, d, e.id, it); }
    anotaRango('exp2 denominador', b.den);
    finSolucion(d, textos, id => `${b.num < 0 ? '−' : ''}1/${b.den}`);
    for (const [id, t] of Object.entries(textos)) cadenasCiertas(d, t.html, id);
  });
  recorrer(slug, decl, 2, N, (it, textos) => {
    const d = `${slug} ej. 3`;
    const vista = cuentaDe(enunciadoHtml(decl.ejercicios[2], it, 'es'));
    const [n, den] = evaluarTexto(vista);
    const k = L.exponenteEj3(it);
    if (n !== 1n || den !== BigInt(it.a) ** BigInt(k)) falla(d, 'respuesta distinta del segundo camino', `${vista}: ${n}/${den} ≠ 1/${it.a}^${k}`);
    if (k < 1) falla(d, 'k no positivo', k);
    anotaRango('exp3 k', k);
    for (const e of L.erroresEj3(it)) { if (e.valor === k) falla(d, 'un error con nombre da la buena', JSON.stringify(e)); fraseOk(slug, d, e.id, it); }
    finSolucion(d, textos, id => `1/${it.a}^(${k})`.replace(/\^\((\d+)\)/, '$1'));
  });
}

// --- 2e-notacion-cientifica --------------------------------------------------------------------------------------------------
function notacion(slug, decl) {
  const L = mods[slug];
  /** { d, e } → [numerador BigInt, potencia de 10 del denominador] exacto. */
  const exacto = nn => { const m = BigInt(nn.d); const k = nn.e - (nn.d.length - 1); return k >= 0 ? [m * 10n ** BigInt(k), 0] : [m, -k]; };
  const txtDecimal = (nn, idioma) => { const [m, k] = exacto(nn); let s = m.toString(); if (k) { s = s.padStart(k + 1, '0'); s = `${s.slice(0, -k)}${idioma === 'es' ? ',' : '.'}${s.slice(-k)}`; } return s; };
  const mant = (nn, idioma) => (nn.d.length === 1 ? nn.d : `${nn.d[0]}${idioma === 'es' ? ',' : '.'}${nn.d.slice(1)}`);
  // El lector real de la práctica (desde esta tarea está en logica.js): con `millares` en el número con todas sus cifras.
  const leerDecAlumno = (t, idioma, o) => L.leerDec(t, idioma, o);
  const grupos = (s, sep) => s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  for (const [i, acierto, error] of [[0, 'Ej1', 'Ej1'], [1, 'Ej2', 'Ej2']]) {
    recorrer(slug, decl, i, N, (it, textos) => {
      const d = `${slug} ej. ${i + 1}`;
      const nn = it.n;
      const vistaEs = aPlano(enunciadoHtml(decl.ejercicios[i], it, 'es'));
      if (it.tipo === 'cient') {
        // Lo que se ve es el número con todas sus cifras: tiene que ser el del ítem.
        const dig = vistaEs.replace(/^.*?:\s*/, '').replace(/\s/g, '').replace(',', '.');
        if (Number(dig) !== Number(`${nn.d[0]}.${nn.d.slice(1) || '0'}e${nn.e}`)) falla(d, 'el número que se ve no es el del ítem', `${vistaEs} · ${JSON.stringify(nn)}`);
        for (const idioma of ['es', 'en']) for (const f of [mant(nn, idioma), mant(nn, idioma === 'es' ? 'en' : 'es'), `${mant(nn, idioma)}${nn.d.length === 1 ? '' : '0'}`]) {
          const x = leerDecAlumno(f, idioma);
          if (!x || !L.esAciertoCientifica(nn, x, nn.e)) falla(d, `forma buena de la mantisa rechazada (${idioma})`, f);
        }
        const cands = i === 0 ? L.candidatosCientEj1(nn) : L.candidatosCientEj2(nn);
        for (const c of cands) { if (L.esAciertoCientifica(nn, c.x, c.n)) falla(d, 'un error con nombre se acepta', c.id); fraseOk(slug, d, c.id, it); }
        finSolucion(d, textos, id => `${mant(nn, id)} · 10${nn.e}`);
      } else {
        for (const idioma of ['es', 'en']) {
          const base = txtDecimal(nn, idioma);
          const formas = [base, base.includes(',') || base.includes('.') ? base : grupos(base, ' ')];
          if (idioma === 'en' && !base.includes('.')) formas.push(grupos(base, ','));
          if (idioma === 'es' && !base.includes(',')) formas.push(grupos(base, '.'));
          for (const f of formas) { const x = leerDecAlumno(f, idioma, { millares: true }); if (!x || !(i === 0 ? L.esAciertoDecimal(nn, x) : L.esAciertoDecimal(nn, x))) falla(d, `forma buena rechazada (${idioma})`, f); }
        }
        const cands = i === 0 ? L.candidatosDecimalEj1(nn) : L.candidatosDecimalEj2(nn);
        for (const c of cands) { if (L.esAciertoDecimal(nn, c.v)) falla(d, 'un error con nombre se acepta', c.id); fraseOk(slug, d, c.id, it); }
        finSolucion(d, textos, id => txtDecimal(nn, id));
      }
      anotaRango(`nc${i + 1} ${it.tipo} exponente`, nn.e); anotaRango(`nc${i + 1} ${it.tipo} cifras`, nn.d.length);
    });
  }
  recorrer(slug, decl, 2, N, (it, textos) => {
    const d = `${slug} ej. 3`;
    const vals = it.cartas.map(c => Number(`${c.d[0]}.${c.d.slice(1) || '0'}e${c.e}`));
    if (new Set(vals).size !== 4) falla(d, 'dos cartas del mismo valor', JSON.stringify(it.cartas));
    const orden = [0, 1, 2, 3].sort((a, b) => (it.creciente ? vals[a] - vals[b] : vals[b] - vals[a]));
    if (orden.join() !== L.ordenBueno(it).join()) falla(d, 'orden distinto del segundo camino', JSON.stringify(it));
    for (const e of L.erroresEj3(it)) { if (e.orden.join() === orden.join()) falla(d, 'un error con nombre da el orden bueno', e.id); fraseOk(slug, d, e.id, it); }
    anotaRango('nc3 exponente', Math.min(...it.cartas.map(c => c.e))); anotaRango('nc3 exponente', Math.max(...it.cartas.map(c => c.e)));
  });
  recorrer(slug, decl, 3, N, (it, textos) => {
    const d = `${slug} ej. 4`;
    const [ma, ka] = exacto(it.a); const [mb, kb] = exacto(it.b);
    // a = ma / 10^ka, b = mb / 10^kb. Producto o cociente exacto como fracción de BigInt.
    let num, den;
    if (it.op === 'mul') { num = ma * mb; den = 10n ** BigInt(ka + kb); } else { num = ma * 10n ** BigInt(kb); den = mb * 10n ** BigInt(ka); }
    const r = L.resultadoEj4(it);
    const [mr, kr] = exacto(r);
    if (num * 10n ** BigInt(kr) !== mr * den) falla(d, 'resultado distinto del segundo camino', JSON.stringify(it));
    if (r.d.length > 4) falla(d, 'más de cuatro cifras', r.d);
    anotaRango('nc4 exponente del resultado', r.e); anotaRango('nc4 cifras del resultado', r.d.length);
    for (const c of L.candidatosEj4(it)) { if (L.esAciertoEj4(it, c.x, c.n)) falla(d, 'un error con nombre se acepta', c.id); fraseOk(slug, d, c.id, it); }
    finSolucion(d, textos, id => `${mant(r, id)} · 10${r.e}`);
  });
  recorrer(slug, decl, 4, N, (it, textos) => {
    const d = `${slug} ej. 5`;
    const p = L.pantallaEj5(it.n);
    const m = /^(\d)\.(\d+)E([+-])(\d\d)$/.exec(p);
    if (!m) falla(d, 'pantalla mal escrita', p);
    else if (`${m[1]}${m[2]}` !== it.n.d || Number(`${m[3]}${m[4]}`) !== it.n.e) falla(d, 'la pantalla no es el número', p);
    for (const [id, t] of Object.entries(textos)) if (!t.enunciado.includes(p)) falla(d, `la pantalla no se ve en el enunciado (${id})`, t.enunciado);
    for (const c of L.candidatosEj5(it.n)) { if (L.esAciertoEj5(it, c.x, c.n)) falla(d, 'un error con nombre se acepta', c.id); fraseOk(slug, d, c.id, it); }
    finSolucion(d, textos, id => `${mant(it.n, id)} · 10${it.n.e}`);
  });
}

// --- 2e-leelo-ent -------------------------------------------------------------------------------------------------------------
// Un lector de lecturas propio (palabras → números), para el ej. 2.
const NUM_EN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const palabrasANum = s => s.split('-').reduce((t, w) => { if (!(w in NUM_EN)) throw new Error(`palabra «${w}»`); return t + NUM_EN[w]; }, 0);
function leerLectura(s) {
  let m;
  if ((m = /^([a-z-]+) to the power of ([a-z-]+)$/.exec(s))) return `pot:${palabrasANum(m[1])}^${palabrasANum(m[2])}`;
  if ((m = /^([a-z-]+) times ([a-z-]+)$/.exec(s))) return `prod:${palabrasANum(m[1])}*${palabrasANum(m[2])}`;
  if ((m = /^the square root of ([a-z-]+)$/.exec(s))) return `raiz:${palabrasANum(m[1])}`;
  if ((m = /^([a-z-]+) squared$/.exec(s))) return `cuad:${palabrasANum(m[1])}`;
  if ((m = /^([a-z]+) point ([a-z]+) times ten to the power of (minus )?([a-z]+)$/.exec(s))) return `cient:${palabrasANum(m[1])}.${palabrasANum(m[2])}e${m[3] ? '-' : ''}${palabrasANum(m[4])}`;
  throw new Error(`lectura que no se entiende: ${s}`);
}
function leerNotacion(h) {
  const p = aPlano(h).replace(/\s/g, '');
  let m;
  if ((m = /^(\d+)\^\((\d+)\)$/.exec(p))) return m[2] === '2' ? [`pot:${m[1]}^2`, `cuad:${m[1]}`] : [`pot:${m[1]}^${m[2]}`];
  if ((m = /^(\d+)·(\d+)$/.exec(p))) return [`prod:${m[1]}*${m[2]}`];
  if ((m = /^√(\d+)$/.exec(p))) return [`raiz:${m[1]}`];
  if ((m = /^(\d)[.,](\d)·10\^\(([−-]?)(\d+)\)$/.exec(p))) return [`cient:${m[1]}.${m[2]}e${m[3] ? '-' : ''}${m[4]}`];
  throw new Error(`notación que no se entiende: ${p}`);
}
function leelo(slug, decl) {
  const L = mods[slug];
  const X = txts[slug];
  const opcionesDe = (it, idioma) => it.opciones.map(o => X.textoOpcion(it, o, idioma));
  recorrer(slug, decl, 0, N, (it) => {
    const d = `${slug} ej. 1`;
    unaBuena(d, it, it.opciones.map(o => o.id === it.termino), L.correctaDe(it));
    distintas(d, it.opciones.map(o => o.id));
    const fams = it.opciones.map(o => L.terminoDe(o.id).fam);
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (fams[a].some(f => fams[b].includes(f))) falla(d, 'dos términos de la misma familia en la misma pregunta', it.opciones.map(o => o.id).join(', '));
  }, { mezcla: true });
  recorrer(slug, decl, 1, N, (it, textos) => {
    const d = `${slug} ej. 2`;
    for (const idioma of ['es', 'en']) {
      const html = X.enunciado(it, idioma);
      let arriba;
      try {
        arriba = it.sentido === 'lee' ? leerNotacion(/<p class="ecuacion">([\s\S]*?)<\/p>/.exec(html)[1]) : [leerLectura(/<p class="texto-en" lang="en">([\s\S]*?)<\/p>/.exec(html)[1])];
        const ops = it.opciones.map(o => (it.sentido === 'lee' ? [leerLectura(X.textoOpcion(it, o, idioma))] : leerNotacion(L.textoDeOpcion(it, o, idioma))));
        unaBuena(d, it, ops.map(o => o.some(x => arriba.includes(x))), L.correctaDe(it));
        distintas(d, ops.map(o => o[0]));
        if (idioma === 'es' && it.forma === 'cientifica' && /\d\.\d/.test(html.replace(/<[^>]+>/g, ''))) falla(d, 'punto decimal en español', html);
      } catch (e) { falla(d, 'no se entiende', e.message); }
    }
  }, { mezcla: true });
  recorrer(slug, decl, 2, N, (it) => {
    const d = `${slug} ej. 3`;
    unaBuena(d, it, it.opciones.map(o => o.id === it.consigna), L.correctaDe(it));
    distintas(d, it.opciones.map(o => o.texto));
  }, { mezcla: true });
  recorrer(slug, decl, 3, N, (it) => {
    const d = `${slug} ej. 4`;
    distintas(d, it.opciones.map(o => o.texto));
    if (it.opciones.filter(o => o.correcta).length !== 1) falla(d, 'no hay una sola buena', JSON.stringify(it.opciones));
  }, { mezcla: true });
}

// --- 2e-errores-ent ------------------------------------------------------------------------------------------------------------
function errores(slug, decl) {
  const L = mods[slug];
  const X = txts[slug];
  const valorOpcion = (i, it, o) => {
    if (i === 3 && it.tipo === 'ecuacion') return aPlano(X.textoOpcion[4](it, o, 'es')).replace(/\s/g, '');
    return String(valorDeTexto(aPlano(X.textoOpcion[i + 1](it, o, 'es'))));
  };
  for (let i = 0; i < 4; i++) {
    recorrer(slug, decl, i, N, (it, textos) => {
      const d = `${slug} ej. ${i + 1}`;
      const html = X.enunciadoDe[i + 1](it, 'es');
      const vista = aPlano(/class="ecuacion"[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '');
      let bueno;
      if (i < 3) bueno = String(valorDeTexto(vista));
      else if (it.tipo === 'raiz') bueno = String(valorDeTexto(vista));
      else { const a = Number(/= (\d+)/.exec(vista)[1]); const r = Math.round(Math.sqrt(a)); bueno = `x=${r}yx=−${r}`; }
      const vals = it.opciones.map(o => valorOpcion(i, it, o));
      unaBuena(d, it, vals.map(v => v === bueno), it.correcta);
      distintas(d, vals);
      for (const o of it.opciones) if (o.error) nombreOk(NOMBRE_COMUN, d, o.error);
      if (new Set(it.opciones.filter(o => o.error).map(o => o.error)).size !== 3) falla(d, 'dos distractores con el mismo error', JSON.stringify(it.opciones));
      for (const v of vals) if (i !== 3 && /^-?\d+$/.test(v)) anotaRango(`err${i + 1} |opción|`, Math.abs(Number(v)));
    });
  }
}

// --- Todo -----------------------------------------------------------------------------------------------------------------------
const FUNC = { '2e-combinadas-enteros': combinadas, '2e-potencias': potencias, '2e-raices': raices, '2e-exponente-negativo': exponente, '2e-notacion-cientifica': notacion, '2e-leelo-ent': leelo, '2e-errores-ent': errores };
for (const slug of PRACTICAS) {
  if (solo && slug !== solo) continue;
  const decl = await declaracion(slug);
  if (!decl) { falla(slug, 'sin declaración', ''); continue; }
  const t0 = Date.now();
  FUNC[slug](slug, decl);
  console.log(`${slug}: ${decl.ejercicios.length} ejercicios × ${N} ítems, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
console.log('\nRANGOS');
for (const [k, [a, b]] of [...rangos.entries()].sort()) console.log(`- ${k}: ${a} a ${b}`);
process.exitCode = informe() ? 1 : 0;
