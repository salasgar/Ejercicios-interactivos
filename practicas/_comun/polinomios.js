// Polinomios, ecuaciones y sistemas para las prácticas de 2.º de ALG y SIS (reparto P2E, tarea 08): el
// polinomio exacto en una o varias letras, el lector de lo que teclea el alumno (sin `eval`), cómo se escribe
// en texto y en HTML, las ecuaciones de primer y segundo grado y los sistemas 2×2 con su clasificación, los
// generadores con la solución elegida antes, los errores típicos con nombre (de donde salen los
// distractores), dos figuras (el modelo de áreas y el patrón de cuadrados), el término general y la huella
// de un caso. Puro: sin DOM ni red (las figuras se devuelven como cadena SVG). Todo coeficiente es una
// `Fraccion` de `fracciones.js`: nada de coma flotante para decidir nada. Probado en
// `tests/practicas-polinomios.test.js`. La 1.º (`algebra.js`, expresiones lineales) no se toca: esto es lo
// de 2.º, con grado y varias letras.
//
// ─── El polinomio ──────────────────────────────────────────────────────────────
//
//   polinomio(x): un Polinomio desde un Polinomio, un entero, una Fraccion o un texto (lo lee leerPolinomio;
//   lanza si no se lee). monomio(coef, { x: 2, y: 1 }) → 3x²y. variable('x'). desdeCoeficientes([2, −3, 1])
//   → 2x² − 3x + 1 (del grado mayor al término independiente). P0 y P1: el 0 y el 1.
//   Inmutable y siempre REDUCIDO y ORDENADO: sin dos semejantes, sin coeficientes 0, los coeficientes
//   irreducibles; de mayor a menor grado y, a igual grado, por orden alfabético de las letras (x² + xy + y²).
//     p.terminos()                 [{ coef: Fraccion, exps: { x: 2 } }] en ese orden; p.monomios() cada uno
//                                  como Polinomio
//     p.letras(), p.grado()        el grado del término mayor (null para el 0), p.gradoEn('x')
//     p.coeficiente({ x: 2 })      Fraccion (0 si no está); p.terminoIndependiente(); p.coeficientePrincipal()
//     p.esCero(), p.esConstante(), p.esMonomio(), p.numeroDeTerminos(), p.esEntero() (coeficientes enteros)
//     p.sumar(q), p.restar(q), p.multiplicar(q), p.porNumero(k), p.opuesto(), p.potencia(n)
//     p.dividirEntreMonomio(m)     Polinomio, o null si no es exacta (quedaría una letra en el denominador)
//     p.evaluar(v)                 Fraccion; v un número (con una letra) o { x: 2, y: −1 }
//     p.sustituir('y', q)          la y cambiada por el polinomio q (el método de sustitución)
//     p.factorComun()              { factor, cociente, trivial }: el máximo factor común con el número
//                                  positivo (6x² − 4x → 2x · (3x − 2)); trivial si el factor es 1
//     p.equals(q)                  por coeficientes (en Q, lo mismo que por valor): 2(x + 3) = 2x + 6
//     p.clave()                    la forma canónica como texto; sirve para un Set
//     p.aTexto({ orden }), p.aHtml({ orden })   '3x² − 2x + 1', sin 1x, ni + −, ni ×; orden 'creciente'
//                                  da 1 − 2x + 3x²; en HTML la letra en cursiva y el exponente en <sup>
//   esMonomio(m), coeficienteDe(m), parteLiteral(m, { html }), gradoDe(m), sonSemejantes(m1, m2),
//   dividirMonomios(m1, m2) (o null), revisarFactorComun(p, factor, cociente) → { valido, completo,
//   motivo }: el factor con −, también vale (−2x · (−3x + 2)); sin sacar todo, valido pero no completo.
//   identidadNotable(p) → { tipo: 'cuadrado-suma' | 'cuadrado-diferencia' | 'suma-por-diferencia', u, v,
//   texto } o null: 4x² − 12x + 9 → (2x − 3)²; x² − 25 → (x + 5)(x − 5). u y v, monomios positivos.
//   terminoGeneral([3, 5, 7, 9], 'n') → 2n + 1 (lineal con las primeras diferencias iguales; cuadrático con
//   las segundas; null si no). tablaDeValores(p, [−2, −1, 0, 1, 2]) → [{ x, y }]. vertice(p) → { x, y }.
//
// ─── Lo que teclea el alumno ───────────────────────────────────────────────────
//
//   leerExpresion(texto, { letras, maxGrado }) → { ok: true, valor: Polinomio, ast } o { ok: false, motivo,
//   mensaje: { es, en } }. leerPolinomio = lo mismo; deTexto(texto, opciones) → Polinomio o null.
//   leerEcuacion(texto, opciones) → { ok, valor: Ecuacion } (con un «=» exactamente).
//   leerNumero(texto) → Fraccion o null (−3, 2,5, 2.5, 3/4, −3/4, (−3)/4).
//   leerSoluciones(texto) → { ok, valor: Resultado } («−2, 1», «x = 3 o x = −3», «x₁ = 1; x₂ = −2», «±3»,
//   «no tiene solución», «no solution», «∅»). La coma separa soluciones solo seguida de un espacio: «1,5»
//   es el decimal; «1, 5» son dos.
//   Acepta: 3x^2 − 2x + 1, 3x²−2x+1, 2(x+3), (x+1)(x−1), (x + 3)², x·x, 2*x, x/2, 3x/4, (x + 1)/3, x : 2,
//   −x, − – y -, · * × y ⋅, [ ] y { } como paréntesis, coma o punto decimal, X mayúscula, espacios
//   en cualquier sitio. Rechaza, con un motivo y un mensaje para el alumno (MENSAJES): vacio, basura,
//   letra-numero (x2: ¿2x o x²?), numeros-seguidos, fraccion-ambigua (1/2x: ¿la x arriba o abajo?),
//   exponente, exponente-negativo, exponente-letra, exponente-grande (> 12), parentesis, parentesis-vacio,
//   incompleta (3x +), igual, sin-igual, dos-iguales, letra-en-denominador, division-entre-0, otra-letra
//   (con `letras`), grado-alto (con `maxGrado`), dos-comas, numero-largo.
//   El `ast` guarda la expresión TAL COMO SE ESCRIBIÓ: escribir(ast, { html, idioma }) la vuelve a escribir
//   (con la raya de htmlRaya en HTML: (x + 1)/3 sale con la raya y sin el paréntesis de arriba).
//
// ─── Ecuaciones ────────────────────────────────────────────────────────────────
//
//   ecuacion(izq, der) o new Ecuacion(izq, der), cada miembro un texto, un Polinomio, un número o un ast.
//   Se guarda escrita (q.izq, q.der: ast) y reducida (q.izqP, q.derP: Polinomio).
//     q.reducida()                 izq − der; q.letras(); q.grado()
//     q.resolver()                 un Resultado (abajo): primer grado, segundo grado (por la fórmula, exacta;
//                                  si el discriminante no es un cuadrado, `soluciones: null` e `irracional`)
//                                  o sin letra (ninguna / infinitas). Con dos letras, lanza: es un Sistema.
//     q.coeficientes()             { a, b, c } de izq − der = 0 (segundo grado); q.formasValidas(): esa y la
//                                  opuesta (pasarlo todo a la derecha también vale)
//     q.esSolucion(v), q.equivalente(otra) (mismo Resultado), q.clave() (la reducida primitiva, con el
//     primer coeficiente positivo), q.aTexto(idioma), q.aHtml(idioma)
//   Resultado: { tipo: 'una' | 'dos' | 'ninguna' | 'infinitas', numero, soluciones: [Fraccion] ordenadas de
//   menor a mayor | null, doble, discriminante, irracional }. resultado([…]) lo hace desde una lista;
//   NINGUNA, INFINITAS. mismoResultado(r1, r2) compara POR CONJUNTO: {−2, 1} = {1, −2}.
//
// ─── Sistemas 2×2 ──────────────────────────────────────────────────────────────
//
//   sistema(e1, e2, { letras }) o new Sistema(…): dos ecuaciones de grado 1 en dos letras (x e y si no se
//   dice). s.formaGeneral() → [{ a, b, c }, { a, b, c }] de a·x + b·y = c. s.resolver() → { tipo: 'una' |
//   'ninguna' | 'infinitas', clase: 'compatible-determinado' | 'incompatible' | 'compatible-indeterminado',
//   numero, solucion: { x, y } | null }. s.esSolucion({ x, y }), s.clave(), s.aTexto(idioma) (una ecuación
//   por línea), s.aHtml(idioma) (con la llave, estilos en línea).
//   despejar(ecuacion, letra) → Polinomio (la letra en función de la otra) o null.
//   despejadaEn(ecuacion) → la letra que está sola en un miembro y no sale en el otro (y = 2x + 1), o null.
//   metodoMasComodo(s) → 'igualacion' (las dos despejadas en la misma letra), 'sustitucion' (solo una
//   despejada), 'reduccion' (ninguna despejada, una letra con coeficientes opuestos o iguales y ningún
//   coeficiente ±1) o null cuando no hay uno claramente más cómodo (ficha 31: entonces no se pregunta).
//
// ─── Generadores (la solución se elige antes) ──────────────────────────────────
//
//   rng: el de `rng.js` ({ entero, elegir, barajar, azar }). Todos devuelven también el Resultado.
//   generarPrimerGrado(rng, { forma: 'simple' | 'parentesis' | 'denominadores' | 'mixta', solucion:
//     'entera' | 'fraccion', tipo: 'una' | 'ninguna' | 'infinitas', letra }) → { ecuacion, resultado, plantilla }
//   generarSegundoGrado(rng, { forma: 'completa' | 'sin-b' | 'sin-c' | 'preparar', soluciones: 'enteras' |
//     'fracciones', tipo: 'dos' | 'una' | 'ninguna', desordenada, letra }) → { ecuacion, resultado }.
//     sin-b: ax² + c = 0; sin-c: ax² + bx = 0; preparar: con paréntesis, identidades o denominadores (ALG-30);
//     desordenada: términos a los dos lados (ALG-25).
//   generarSistema(rng, { forma: 'general' | 'una-despejada' | 'dos-despejadas' | 'opuestos' | 'iguales' |
//     'parentesis' | 'denominadores', tipo: 'una' | 'ninguna' | 'infinitas', sinUnos, letras })
//     → { sistema, resultado }. Soluciones enteras de −7 a 7 (nunca las dos 0).
//   COTAS: los tamaños que respetan (|coeficiente|, |constante|, |solución|); los tests las comprueban.
//
// ─── Errores típicos y distractores ────────────────────────────────────────────
//
//   ERRORES_TIPICOS[id] = { fn, devuelve, ejemplo, nombre: { es, en } } (el id vale como `error` de
//   api.responder). `fn`, con los datos del ítem, da la respuesta equivocada (un Polinomio, un Resultado,
//   una solución de sistema { x, y } o una factorización { factor, cociente }) o null cuando no se aplica o
//   da lo mismo que la buena. devuelve: 'polinomio' | 'resultado' | 'par' | 'factorizacion'.
//   distractores([[id, …args], …], correcta, { validas }) → [{ valor, error }] sin null, sin lo que valga lo
//   mismo que la correcta o que algo de `validas` (mismaRespuesta: polinomios por coeficientes, soluciones
//   por conjunto, factorizaciones por producto y factor salvo el signo) y sin dos iguales. NO_ES_ERROR.
//
// ─── Figuras (SVG) ─────────────────────────────────────────────────────────────
//
//   Las dos validan sus datos (lanzan ErrorPolinomios con el motivo) y devuelven { svg, alt, alts: { es, en },
//   datos, rotulos, viewBox, … }. `svg`: <svg viewBox=… role="img" aria-label=alt>, ancho máximo `anchoMax`
//   (px), rótulos de 15 unidades del viewBox (≥ 12 px a 375 px). `alt` no da la respuesta; con
//   `oculto: ['…']` lanza si la contiene; con `alt: { es, en }` se pone otro.
//   modeloDeAreas({ filas, columnas, aEscala, longitudLetra, ocultar: [[i, j]], rotularCeldas, idioma })
//     el rectángulo partido de un producto ((x + 3)², (x + 2)(x − 5), 2x(x + 4)): un lado por factor y una
//     celda por producto de términos, rotulada con él. A escala solo si todos los términos son positivos y de
//     grado ≤ 1 (la letra mide `longitudLetra` veces la unidad); si no, una tabla de celdas iguales (el
//     «método de la tabla» de la ficha 58). Por defecto la letra mide 1,25 veces el número mayor (y al menos
//     2,5): si así no caben los rótulos, sale la tabla. datos: { filas, columnas, celdas, producto, aEscala,
//     longitudLetra }; `celdas` da cada celda con su caja en el viewBox (para poner encima un campo).
//   patron({ a, b, figuras: [1, 2, 3, 4], resaltar, idioma }) la figura n tiene a·n + b cuadrados: un bloque
//     de a filas por n columnas y b cuadrados apilados sobre la primera columna (de otro color con `resaltar`,
//     que es una pista: false los pinta iguales). datos: { cuadrados, terminoGeneral }. El alt cuenta los
//     cuadrados de cada figura dibujada (un alumno ciego los necesita); si el ítem pregunta por una figura
//     dibujada, `oculto` o `alt`.
//
// ─── Huella ────────────────────────────────────────────────────────────────────
//
//   huella(s) (la FNV-1a de `proporcion.js`), normalizarCaso(tipo, datos), huellaCaso(tipo, datos): el caso
//   normalizado por valor (2(x + 3) = 10 y 2x + 6 = 10 dan la misma; x = 2 − y con x + y = 2 también; un
//   sistema, sin importar el orden de sus ecuaciones; las soluciones, como conjunto).

import { Fraccion, aFraccion, htmlFraccion, htmlRaya, aTexto as textoFraccion, MENOS } from './fracciones.js';
import { huella as huellaFnv } from './proporcion.js';

export { MENOS };

export class ErrorPolinomios extends Error {
  constructor(codigo, mensaje) {
    super(mensaje ?? codigo);
    this.name = 'ErrorPolinomios';
    this.codigo = codigo;
  }
}

// ─── Números ───────────────────────────────────────────────────────────────────

const CERO = new Fraccion(0, 1);
const UNO = new Fraccion(1, 1);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => (a === 0 || b === 0 ? 0 : Math.abs(a / gcd(a, b) * b));

/** Una Fraccion irreducible desde una Fraccion, un entero o un texto (lo lee leerNumero). */
function Q(x) {
  if (x instanceof Fraccion) return x.simplificar();
  if (Number.isSafeInteger(x)) return new Fraccion(x, 1);
  if (typeof x === 'string') {
    const f = leerNumero(x);
    if (f) return f;
  }
  if (x instanceof Polinomio && x.esConstante()) return x.terminoIndependiente();
  if (x && typeof x === 'object' && Number.isSafeInteger(x.num) && Number.isSafeInteger(x.den)) return aFraccion(x).simplificar();
  throw new ErrorPolinomios('no-exacto', `«${x}» no es un número exacto`);
}
export { Q as exacto };

const esCuadradoEntero = n => n >= 0 && Number.isSafeInteger(n) && Math.round(Math.sqrt(n)) ** 2 === n;
/** La raíz cuadrada exacta de una fracción no negativa (√(9/4) = 3/2), o null. */
export function raizRacional(x) {
  const f = Q(x);
  if (f.num < 0 || !esCuadradoEntero(f.num) || !esCuadradoEntero(f.den)) return null;
  return new Fraccion(Math.round(Math.sqrt(f.num)), Math.round(Math.sqrt(f.den)));
}

const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** 12 → '¹²'. */
export const superindice = n => String(n).split('').map(d => SUPER[Number(d)]).join('');

// ─── El polinomio ──────────────────────────────────────────────────────────────

const LETRA = /^[a-z]$/;

function limpiarExps(exps) {
  const out = {};
  for (const l of Object.keys(exps).sort()) {
    if (!LETRA.test(l)) throw new ErrorPolinomios('letra', `«${l}» no es una letra`);
    const e = exps[l];
    if (!Number.isInteger(e) || e < 0) throw new ErrorPolinomios('exponente', `Exponente ${e}`);
    if (e > 0) out[l] = e;
  }
  return out;
}
const claveParte = exps => Object.keys(exps).map(l => (exps[l] === 1 ? l : `${l}^${exps[l]}`)).join('');
const gradoT = t => Object.values(t.exps).reduce((s, e) => s + e, 0);
const sumarExps = (a, b) => { const o = { ...a }; for (const l of Object.keys(b)) o[l] = (o[l] ?? 0) + b[l]; return o; };

function compararTerminos(a, b) {
  const ga = gradoT(a), gb = gradoT(b);
  if (ga !== gb) return gb - ga;
  const ls = [...new Set([...Object.keys(a.exps), ...Object.keys(b.exps)])].sort();
  for (const l of ls) {
    const d = (b.exps[l] ?? 0) - (a.exps[l] ?? 0);
    if (d) return d;
  }
  return 0;
}

export class Polinomio {
  /** terminos: [{ coef, exps }], sin reducir: se juntan los semejantes y se ordena. */
  constructor(terminos = []) {
    const mapa = new Map();
    for (const t of terminos) {
      const exps = limpiarExps(t.exps ?? {});
      const k = claveParte(exps);
      const c = Q(t.coef);
      const prev = mapa.get(k);
      mapa.set(k, { coef: prev ? prev.coef.sumar(c) : c, exps });
    }
    const lista = [...mapa.values()]
      .map(t => ({ coef: t.coef.simplificar(), exps: t.exps }))
      .filter(t => t.coef.num !== 0)
      .map(t => Object.freeze({ coef: t.coef, exps: Object.freeze(t.exps) }));
    lista.sort(compararTerminos);
    this._t = Object.freeze(lista);
    Object.freeze(this);
  }

  terminos() { return this._t; }
  monomios() { return this._t.map(t => new Polinomio([t])); }
  numeroDeTerminos() { return this._t.length; }
  letras() { return [...new Set(this._t.flatMap(t => Object.keys(t.exps)))].sort(); }
  grado() { return this._t.length ? Math.max(...this._t.map(gradoT)) : null; }
  gradoEn(l) { return this._t.length ? Math.max(0, ...this._t.map(t => t.exps[l] ?? 0)) : null; }
  coeficiente(exps = {}) {
    const k = claveParte(limpiarExps(typeof exps === 'string' ? { [exps]: 1 } : exps));
    return this._t.find(t => claveParte(t.exps) === k)?.coef ?? CERO;
  }
  terminoIndependiente() { return this.coeficiente({}); }
  coeficientePrincipal() { return this._t[0]?.coef ?? CERO; }
  esCero() { return this._t.length === 0; }
  esConstante() { return this._t.every(t => gradoT(t) === 0); }
  esMonomio() { return this._t.length === 1; }
  esEntero() { return this._t.every(t => t.coef.den === 1); }

  sumar(o) { return new Polinomio([...this._t, ...polinomio(o)._t]); }
  restar(o) { return new Polinomio([...this._t, ...polinomio(o).opuesto()._t]); }
  opuesto() { return new Polinomio(this._t.map(t => ({ coef: t.coef.opuesta(), exps: t.exps }))); }
  porNumero(k) { const q = Q(k); return new Polinomio(this._t.map(t => ({ coef: t.coef.multiplicar(q), exps: t.exps }))); }
  multiplicar(o) {
    const p = polinomio(o), ts = [];
    for (const a of this._t) for (const b of p._t) ts.push({ coef: a.coef.multiplicar(b.coef), exps: sumarExps(a.exps, b.exps) });
    return new Polinomio(ts);
  }
  potencia(n) {
    if (!Number.isInteger(n) || n < 0) throw new ErrorPolinomios('exponente', `Exponente ${n}`);
    if (n === 0 && this.esCero()) throw new ErrorPolinomios('exponente', '0 elevado a 0');
    let r = P1;
    for (let i = 0; i < n; i++) r = r.multiplicar(this);
    return r;
  }
  dividirEntreMonomio(m) {
    const d = polinomio(m);
    if (!d.esMonomio()) throw new ErrorPolinomios('no-monomio', `${d.aTexto()} no es un monomio`);
    const [dt] = d._t, ts = [];
    for (const t of this._t) {
      const exps = { ...t.exps };
      for (const l of Object.keys(dt.exps)) {
        exps[l] = (exps[l] ?? 0) - dt.exps[l];
        if (exps[l] < 0) return null;
      }
      ts.push({ coef: t.coef.dividir(dt.coef), exps });
    }
    return new Polinomio(ts);
  }
  evaluar(valores) {
    const vals = normalizarValores(valores, this.letras());
    let s = CERO;
    for (const t of this._t) {
      let v = t.coef;
      for (const [l, e] of Object.entries(t.exps)) {
        if (!(l in vals)) throw new ErrorPolinomios('falta-valor', `Falta el valor de ${l}`);
        v = v.multiplicar(vals[l].potencia(e));
      }
      s = s.sumar(v);
    }
    return s.simplificar();
  }
  sustituir(letra, q) {
    const qq = polinomio(q);
    let r = P0;
    for (const t of this._t) {
      const { [letra]: e = 0, ...resto } = t.exps;
      r = r.sumar(new Polinomio([{ coef: t.coef, exps: resto }]).multiplicar(e ? qq.potencia(e) : P1));
    }
    return r;
  }
  factorComun() {
    if (this.esCero()) return null;
    let g = 0, l = 1;
    for (const t of this._t) { g = gcd(g, t.coef.num); l = lcm(l, t.coef.den); }
    const exps = {};
    for (const le of this.letras()) {
      const m = Math.min(...this._t.map(t => t.exps[le] ?? 0));
      if (m > 0) exps[le] = m;
    }
    const factor = monomio(new Fraccion(g, l), exps);
    return { factor, cociente: this.dividirEntreMonomio(factor), trivial: factor.equals(P1) };
  }
  equals(o) {
    let p;
    try { p = polinomio(o); } catch { return false; }
    return this.clave() === p.clave();
  }
  clave() { return this._t.length ? this._t.map(t => `${t.coef.num}/${t.coef.den}:${claveParte(t.exps)}`).join(';') : '0'; }
  aTexto({ orden = 'decreciente' } = {}) { return juntarTerminos(orden === 'creciente' ? [...this._t].reverse() : this._t, false); }
  aHtml({ orden = 'decreciente' } = {}) { return juntarTerminos(orden === 'creciente' ? [...this._t].reverse() : this._t, true); }
  toString() { return this.aTexto(); }
}

function normalizarValores(valores, letras) {
  if (valores && typeof valores === 'object' && !(valores instanceof Fraccion) && !(valores instanceof Polinomio) && !('num' in valores)) {
    const o = {};
    for (const [l, v] of Object.entries(valores)) o[l] = Q(v);
    return o;
  }
  if (letras.length > 1) throw new ErrorPolinomios('falta-valor', `Hacen falta valores para ${letras.join(', ')}`);
  return { [letras[0] ?? 'x']: Q(valores) };
}

/** Un Polinomio desde un Polinomio, un entero, una Fraccion o un texto. */
export function polinomio(x) {
  if (x instanceof Polinomio) return x;
  if (typeof x === 'string') {
    const r = leerPolinomio(x);
    if (!r.ok) throw new ErrorPolinomios(r.motivo, `«${x}»: ${r.mensaje.es}`);
    return r.valor;
  }
  return new Polinomio([{ coef: Q(x), exps: {} }]);
}
export const monomio = (coef, exps = {}) => new Polinomio([{ coef, exps: typeof exps === 'string' ? { [exps]: 1 } : exps }]);
export const variable = (l = 'x') => monomio(1, { [l]: 1 });
export const P0 = new Polinomio([]);
export const P1 = new Polinomio([{ coef: 1, exps: {} }]);
/** desdeCoeficientes([2, −3, 1], 'x') → 2x² − 3x + 1. */
export function desdeCoeficientes(coefs, l = 'x') {
  const n = coefs.length - 1;
  return new Polinomio(coefs.map((c, i) => ({ coef: c, exps: { [l]: n - i } })));
}

// ─── Monomios ──────────────────────────────────────────────────────────────────

export const esMonomio = m => polinomio(m).esMonomio();
function unMonomio(m) {
  const p = polinomio(m);
  if (!p.esMonomio()) throw new ErrorPolinomios('no-monomio', `${p.aTexto()} no es un monomio`);
  return p.terminos()[0];
}
export const coeficienteDe = m => unMonomio(m).coef;
export const gradoDe = m => gradoT(unMonomio(m));
export const parteLiteral = (m, { html = false } = {}) => textoParte(unMonomio(m).exps, html);
export const sonSemejantes = (m1, m2) => claveParte(unMonomio(m1).exps) === claveParte(unMonomio(m2).exps);
/** m1 : m2, o null si no da un monomio (una letra quedaría abajo). */
export function dividirMonomios(m1, m2) { unMonomio(m1); return polinomio(m1).dividirEntreMonomio(m2); }

/**
 * ¿Está bien sacado el factor común? valido: factor · cociente = p y el factor es un monomio (con −
 * también); completo: además, en el cociente ya no queda nada común (ni número ni letra).
 */
export function revisarFactorComun(p, factor, cociente) {
  const P = polinomio(p), f = polinomio(factor), c = polinomio(cociente);
  if (!f.esMonomio()) return { valido: false, completo: false, motivo: 'factor-no-monomio' };
  if (!f.multiplicar(c).equals(P)) return { valido: false, completo: false, motivo: 'no-da-el-polinomio' };
  const fc = c.factorComun();
  const completo = !!fc && fc.trivial;
  return { valido: true, completo, motivo: completo ? null : 'incompleto' };
}

/** Reconoce un cuadrado de una suma, de una diferencia o una suma por diferencia ya desarrollados. */
export function identidadNotable(p) {
  const P = polinomio(p);
  const raiz = t => {
    const r = raizRacional(t.coef.num < 0 ? t.coef.opuesta() : t.coef);
    if (!r || Object.values(t.exps).some(e => e % 2)) return null;
    const exps = {};
    for (const [l, e] of Object.entries(t.exps)) exps[l] = e / 2;
    return monomio(r, exps);
  };
  const ts = P.terminos();
  if (ts.length === 2) {
    const [t1, t2] = ts;
    if (t1.coef.num * t2.coef.num >= 0) return null;
    const [pos, neg] = t1.coef.num > 0 ? [t1, t2] : [t2, t1];
    const u = raiz(pos), v = raiz(neg);
    if (!u || !v) return null;
    return { tipo: 'suma-por-diferencia', u, v, texto: `(${u.sumar(v).aTexto()})(${u.restar(v).aTexto()})` };
  }
  if (ts.length !== 3) return null;
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
    const k = 3 - i - j;
    const [ti, tj, tk] = [ts[i], ts[j], ts[k]];
    if (ti.coef.num < 0 || tj.coef.num < 0) continue;
    const u = raiz(ti), v = raiz(tj);
    if (!u || !v) continue;
    const doble = u.multiplicar(v).porNumero(2);
    const medio = new Polinomio([tk]);
    if (medio.equals(doble)) return { tipo: 'cuadrado-suma', u, v, texto: `(${u.sumar(v).aTexto()})²` };
    if (medio.equals(doble.opuesto())) return { tipo: 'cuadrado-diferencia', u, v, texto: `(${u.restar(v).aTexto()})²` };
  }
  return null;
}

/** El término general de una sucesión desde su primer término (`desde`, 1 por defecto): lineal o cuadrático. */
export function terminoGeneral(lista, l = 'n', { desde = 1 } = {}) {
  const t = lista.map(Q);
  if (t.length < 3) return null;
  const dif = a => a.slice(1).map((v, i) => v.restar(a[i]).simplificar());
  const iguales = a => a.every(v => v.equals(a[0]));
  const d1 = dif(t);
  const n = variable(l);
  let p = null;
  if (iguales(d1)) {
    const d = d1[0];
    p = n.porNumero(d).sumar(polinomio(t[0].restar(d.multiplicar(desde))));
  } else if (t.length >= 4 && iguales(dif(d1))) {
    // a n² + b n + c por los tres primeros (exacto)
    const [y0, y1, y2] = t, n0 = desde;
    const a = y2.restar(y1.multiplicar(2)).sumar(y0).dividir(2).simplificar();
    const b = y1.restar(y0).restar(a.multiplicar(2 * n0 + 1)).simplificar();
    const c = y0.restar(a.multiplicar(n0 * n0)).restar(b.multiplicar(n0)).simplificar();
    p = new Polinomio([{ coef: a, exps: { [l]: 2 } }, { coef: b, exps: { [l]: 1 } }, { coef: c, exps: {} }]);
  }
  if (!p) return null;
  return t.every((v, i) => p.evaluar(desde + i).equals(v)) ? p : null;
}

export const tablaDeValores = (p, xs) => xs.map(x => ({ x: Q(x), y: polinomio(p).evaluar(x) }));

/** El vértice de la parábola y = ax² + bx + c: x = −b/2a. */
export function vertice(p) {
  const P = polinomio(p);
  const [l] = P.letras();
  if (P.letras().length !== 1 || P.grado() !== 2) throw new ErrorPolinomios('no-parabola', `${P.aTexto()} no es de segundo grado`);
  const a = P.coeficiente({ [l]: 2 }), b = P.coeficiente({ [l]: 1 });
  const x = b.opuesta().dividir(a.multiplicar(2)).simplificar();
  return { x, y: P.evaluar(x), letra: l, maximo: a.num < 0 };
}

// ─── Escritura ─────────────────────────────────────────────────────────────────

function textoParte(exps, html) {
  return Object.keys(exps).map(l => {
    const e = exps[l], L = html ? `<i>${l}</i>` : l;
    if (e === 1) return L;
    return html ? `${L}<sup>${e}</sup>` : `${L}${superindice(e)}`;
  }).join('');
}
function textoTerminoP(t, html) {
  const n = Math.abs(t.coef.num), d = t.coef.den;
  const L = textoParte(t.exps, html);
  if (!L) return html ? htmlFraccion(new Fraccion(n, d)) : textoFraccion(new Fraccion(n, d));
  const arriba = n === 1 ? L : `${n}${L}`;
  if (d === 1) return arriba;
  return html ? htmlRaya(arriba, String(d)) : `${arriba}/${d}`;
}
function juntarTerminos(ts, html) {
  if (!ts.length) return '0';
  return ts.map((t, i) => {
    const neg = t.coef.num < 0, cuerpo = textoTerminoP(t, html);
    if (i === 0) return neg ? `${MENOS}${cuerpo}` : cuerpo;
    return `${neg ? ` ${MENOS} ` : ' + '}${cuerpo}`;
  }).join('');
}
/** Un monomio suelto como texto, con su signo: '−3x²'. */
export const monomioATexto = (m, { html = false } = {}) => juntarTerminos(polinomio(m).terminos(), html);

// ─── El lector ─────────────────────────────────────────────────────────────────

export const MAX_EXPONENTE = 12;

export const MENSAJES = Object.freeze({
  vacio: { es: 'Escribe la respuesta.', en: 'Type your answer.' },
  basura: { es: 'Hay algo que no se entiende. Usa números, letras, + − · / ^ y paréntesis.', en: 'Something can’t be read. Use numbers, letters, + − · / ^ and brackets.' },
  'letra-numero': { es: '¿Qué quieres decir con «x2»? Escribe 2x (dos por x) o x^2 (x al cuadrado).', en: 'What does “x2” mean? Type 2x (two times x) or x^2 (x squared).' },
  'numeros-seguidos': { es: 'Hay dos números seguidos: falta una operación entre ellos.', en: 'There are two numbers in a row: an operation is missing.' },
  'fraccion-ambigua': { es: '¿La letra va arriba o abajo? Escribe x/2 o (1/2)x.', en: 'Is the letter on top or underneath? Type x/2 or (1/2)x.' },
  exponente: { es: 'El exponente tiene que ser un número natural: x^2, x^3…', en: 'The power must be a whole number: x^2, x^3…' },
  'exponente-negativo': { es: 'Aquí no van exponentes negativos.', en: 'Negative powers are not used here.' },
  'exponente-letra': { es: 'El exponente tiene que ser un número, no una letra.', en: 'The power must be a number, not a letter.' },
  'exponente-grande': { es: `Ese exponente es demasiado grande (como mucho, ${MAX_EXPONENTE}).`, en: `That power is too big (${MAX_EXPONENTE} at most).` },
  parentesis: { es: 'Los paréntesis no están bien cerrados.', en: 'The brackets don’t match.' },
  'parentesis-vacio': { es: 'Hay un paréntesis vacío.', en: 'There is an empty bracket.' },
  incompleta: { es: 'Falta algo: la expresión acaba o empieza con una operación.', en: 'Something is missing: it starts or ends with an operation.' },
  igual: { es: 'Aquí va una expresión, sin «=».', en: 'Type an expression here, without “=”.' },
  'sin-igual': { es: 'Una ecuación lleva un «=».', en: 'An equation needs an “=”.' },
  'dos-iguales': { es: 'Hay más de un «=».', en: 'There is more than one “=”.' },
  'letra-en-denominador': { es: 'Aquí no se divide entre una letra.', en: 'Don’t divide by a letter here.' },
  'division-entre-0': { es: 'No se puede dividir entre 0.', en: 'You can’t divide by 0.' },
  'otra-letra': { es: 'Esa letra no sale en el ejercicio.', en: 'That letter is not in the question.' },
  'grado-alto': { es: 'El grado es más alto de lo que se pide.', en: 'The degree is higher than it should be.' },
  'dos-comas': { es: 'Un número lleva como mucho una coma decimal.', en: 'A number has at most one decimal point.' },
  'numero-largo': { es: 'Ese número es demasiado largo.', en: 'That number is too long.' },
  'no-es-numero': { es: 'Escribe un número: entero, decimal o fracción.', en: 'Type a number: whole, decimal or fraction.' },
});

class ErrorLectura extends Error { constructor(motivo) { super(motivo); this.motivo = motivo; } }
const lectura = m => new ErrorLectura(m);

const RE_MENOS = /[-−‒–—﹣－]/;
const RE_POR = /[*·×⋅•∙]/;
const RE_ENTRE = /[/:÷⁄∕]/;

function tokenizar(s) {
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9]/.test(s[j])) j++;
      const ent = s.slice(i, j);
      let dec = '';
      if ((s[j] === ',' || s[j] === '.') && /[0-9]/.test(s[j + 1] ?? '')) {
        let k = j + 1;
        while (k < s.length && /[0-9]/.test(s[k])) k++;
        dec = s.slice(j + 1, k);
        j = k;
        if ((s[j] === ',' || s[j] === '.') && /[0-9]/.test(s[j + 1] ?? '')) throw lectura('dos-comas');
      }
      if (ent.length + dec.length > 12) throw lectura('numero-largo');
      const v = dec ? new Fraccion(Number(ent + dec), 10 ** dec.length).simplificar() : new Fraccion(Number(ent), 1);
      toks.push({ k: 'num', v, ent: String(Number(ent)), dec });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) { toks.push({ k: 'var', l: ch.toLowerCase() }); i++; continue; }
    if (SUPER.includes(ch)) {
      let j = i, n = '';
      while (j < s.length && SUPER.includes(s[j])) { n += SUPER.indexOf(s[j]); j++; }
      toks.push({ k: '^' }, { k: 'num', v: new Fraccion(Number(n), 1), ent: n, dec: '' });
      i = j;
      continue;
    }
    if (ch === '⁻') throw lectura('exponente-negativo');
    if (ch === '+') toks.push({ k: '+' });
    else if (RE_MENOS.test(ch)) toks.push({ k: '-' });
    else if (RE_POR.test(ch)) toks.push({ k: '*' });
    else if (RE_ENTRE.test(ch)) toks.push({ k: '/' });
    else if (ch === '^') toks.push({ k: '^' });
    else if ('([{'.includes(ch)) toks.push({ k: '(' });
    else if (')]}'.includes(ch)) toks.push({ k: ')' });
    else if (ch === '=') toks.push({ k: '=' });
    else throw lectura('basura');
    i++;
  }
  return toks;
}

function analizar(toks) {
  let i = 0;
  const ver = () => toks[i];
  const tomar = () => toks[i++];
  function expr() {
    let izq = term();
    while (ver() && (ver().k === '+' || ver().k === '-')) {
      const op = tomar().k;
      if (!ver()) throw lectura('incompleta');
      izq = { t: op, a: izq, b: term() };
    }
    return izq;
  }
  function term() {
    let izq = unario();
    for (;;) {
      const tk = ver();
      if (!tk) break;
      if (tk.k === '*' || tk.k === '/') {
        tomar();
        if (!ver()) throw lectura('incompleta');
        const der = unario();
        if (tk.k === '/') {
          const sig = ver();
          if (sig && (sig.k === 'var' || sig.k === '(')) throw lectura('fraccion-ambigua');
          izq = { t: '/', a: izq, b: der };
        } else izq = { t: '*', a: izq, b: der, implicito: false };
        continue;
      }
      if (tk.k === 'var' || tk.k === '(') { izq = { t: '*', a: izq, b: potencia(), implicito: true }; continue; }
      if (tk.k === 'num') throw lectura(toks[i - 1]?.k === 'var' ? 'letra-numero' : 'numeros-seguidos');
      break;
    }
    return izq;
  }
  function unario() {
    const tk = ver();
    if (tk && (tk.k === '-' || tk.k === '+')) {
      tomar();
      if (!ver()) throw lectura('incompleta');
      const a = unario();
      return tk.k === '-' ? { t: 'neg', a } : a;
    }
    return potencia();
  }
  function potencia() {
    const base = atomo();
    if (ver()?.k !== '^') return base;
    tomar();
    let tk = ver(), paren = false;
    if (tk?.k === '(') { tomar(); paren = true; tk = ver(); }
    if (tk?.k === '-') throw lectura('exponente-negativo');
    if (tk?.k === 'var') throw lectura('exponente-letra');
    if (!tk || tk.k !== 'num' || tk.dec) throw lectura('exponente');
    tomar();
    if (paren) { if (ver()?.k !== ')') throw lectura('parentesis'); tomar(); }
    const n = tk.v.num;
    if (n > MAX_EXPONENTE) throw lectura('exponente-grande');
    if (ver()?.k === '^') throw lectura('exponente');
    return { t: '^', a: base, n };
  }
  function atomo() {
    const tk = tomar();
    if (!tk) throw lectura('incompleta');
    if (tk.k === 'num') return { t: 'num', v: tk.v, ent: tk.ent, dec: tk.dec };
    if (tk.k === 'var') return { t: 'var', l: tk.l };
    if (tk.k === '(') {
      if (ver()?.k === ')') throw lectura('parentesis-vacio');
      if (!ver()) throw lectura('parentesis');
      const a = expr();
      if (ver()?.k !== ')') throw lectura('parentesis');
      tomar();
      return { t: '()', a };
    }
    if (tk.k === ')') throw lectura('parentesis');
    if (tk.k === '=') throw lectura('igual');
    throw lectura('incompleta');
  }
  if (!toks.length) throw lectura('vacio');
  const ast = expr();
  if (i < toks.length) {
    const tk = toks[i];
    throw lectura(tk.k === ')' ? 'parentesis' : tk.k === '=' ? 'igual' : tk.k === '^' ? 'exponente' : 'basura');
  }
  return ast;
}

/** El valor de un ast (Polinomio). Lanza ErrorLectura si divide entre una letra o entre 0. */
function valorAst(n) {
  switch (n.t) {
    case 'num': return polinomio(n.v);
    case 'var': return variable(n.l);
    case '+': return valorAst(n.a).sumar(valorAst(n.b));
    case '-': return valorAst(n.a).restar(valorAst(n.b));
    case 'neg': return valorAst(n.a).opuesto();
    case '*': return valorAst(n.a).multiplicar(valorAst(n.b));
    case '/': {
      const d = valorAst(n.b);
      if (!d.esConstante()) throw lectura('letra-en-denominador');
      if (d.esCero()) throw lectura('division-entre-0');
      return valorAst(n.a).porNumero(UNO.dividir(d.terminoIndependiente()));
    }
    case '^': {
      const b = valorAst(n.a);
      if (b.esCero() && n.n === 0) throw lectura('exponente');
      return b.potencia(n.n);
    }
    case '()': return valorAst(n.a);
    default: throw new ErrorPolinomios('ast', `Nodo desconocido: ${n.t}`);
  }
}

const fallo = motivo => ({ ok: false, motivo, mensaje: MENSAJES[motivo] ?? MENSAJES.basura });

function comprobarLetras(p, { letras = null, maxGrado = null } = {}) {
  if (letras && p.letras().some(l => !letras.includes(l))) throw lectura('otra-letra');
  if (maxGrado !== null && (p.grado() ?? 0) > maxGrado) throw lectura('grado-alto');
}

/** Lee una expresión (ver la cabecera). Nunca `eval`. */
export function leerExpresion(texto, opciones = {}) {
  try {
    const s = String(texto ?? '').trim();
    if (!s) return fallo('vacio');
    const ast = analizar(tokenizar(s));
    const valor = valorAst(ast);
    comprobarLetras(valor, opciones);
    return { ok: true, valor, ast };
  } catch (e) {
    if (e instanceof ErrorLectura) return fallo(e.motivo);
    throw e;
  }
}
export const leerPolinomio = leerExpresion;
export function deTexto(texto, opciones = {}) { const r = leerExpresion(texto, opciones); return r.ok ? r.valor : null; }

/** Lee un número exacto: −3, 2,5, 2.5, 3/4, −3/4, (−3)/4. null si no es un número. */
export function leerNumero(texto) {
  if (typeof texto !== 'string' || !texto.trim()) return null;
  let r;
  try { r = leerExpresion(texto); } catch { return null; }
  if (!r.ok || !r.valor.esConstante()) return null;
  return r.valor.terminoIndependiente();
}

/** Lee una ecuación (con un «=» exactamente). */
export function leerEcuacion(texto, opciones = {}) {
  try {
    const s = String(texto ?? '').trim();
    if (!s) return fallo('vacio');
    const toks = tokenizar(s);
    const iguales = toks.filter(t => t.k === '=').length;
    if (iguales === 0) return fallo('sin-igual');
    if (iguales > 1) return fallo('dos-iguales');
    const k = toks.findIndex(t => t.k === '=');
    if (k === 0 || k === toks.length - 1) return fallo('incompleta');
    const izq = analizar(toks.slice(0, k)), der = analizar(toks.slice(k + 1));
    const q = new Ecuacion(izq, der);
    comprobarLetras(q.izqP.sumar(q.derP), opciones);
    return { ok: true, valor: q };
  } catch (e) {
    if (e instanceof ErrorLectura) return fallo(e.motivo);
    throw e;
  }
}

const NINGUNA_TEXTOS = ['no tiene solucion', 'no tiene soluciones', 'sin solucion', 'ninguna', 'no hay solucion', 'no hay', 'no solution', 'no solutions', 'none', 'no real solutions', 'no real solution', 'ø', '∅', '{}'];

/** Lee un conjunto de soluciones (ver la cabecera). */
export function leerSoluciones(texto) {
  const s0 = String(texto ?? '').trim();
  if (!s0) return fallo('vacio');
  const s = s0.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').replace(/\.$/, '');
  if (NINGUNA_TEXTOS.includes(s)) return { ok: true, valor: NINGUNA };
  const partes = s.split(/\s*;\s*|,\s+|\s+(?:y|o|and|or)\s+|\s*\|\s*/).filter(Boolean);
  const vals = [];
  for (let p of partes) {
    p = p.replace(/^[a-z][₀-₉0-9]*\s*=\s*/, '');
    const pm = /^±\s*(.+)$/.exec(p) ?? /^\+\s*[-−]\s*(.+)$/.exec(p);
    if (pm) {
      const v = leerNumero(pm[1]);
      if (!v) return fallo('no-es-numero');
      vals.push(v, v.opuesta());
      continue;
    }
    const v = leerNumero(p);
    if (!v) return fallo('no-es-numero');
    vals.push(v);
  }
  return { ok: true, valor: resultado(vals) };
}

// ─── Escribir un ast tal como se escribió ──────────────────────────────────────

const quitarParentesis = n => (n.t === '()' ? n.a : n);
const SUMA = new Set(['+', '-']);

/** Vuelve a escribir un ast: { html, idioma } (la coma decimal en español, el punto en inglés). */
export function escribir(n, { html = false, idioma = 'es' } = {}) {
  const w = m => escribir(m, { html, idioma });
  switch (n.t) {
    case 'num':
      if (n.ent !== undefined) return n.dec ? `${n.ent}${idioma === 'en' ? '.' : ','}${n.dec}` : n.ent;
      return html ? htmlFraccion(n.v) : textoFraccion(n.v);
    case 'var': return html ? `<i>${n.l}</i>` : n.l;
    case '+': case '-': {
      const b = n.b.t === 'neg' ? `(${w(n.b)})` : w(n.b);
      return `${w(n.a)} ${n.t === '+' ? '+' : MENOS} ${b}`;
    }
    case 'neg': return `${MENOS}${SUMA.has(n.a.t) ? `(${w(n.a)})` : w(n.a)}`;
    case '*': {
      const lado = m => (SUMA.has(m.t) ? `(${w(m)})` : w(m));
      const b = n.b.t === 'neg' ? `(${w(n.b)})` : lado(n.b);
      return n.implicito ? `${lado(n.a)}${b}` : `${lado(n.a)} · ${b}`;
    }
    case '/':
      if (html) return htmlRaya(w(quitarParentesis(n.a)), w(quitarParentesis(n.b)));
      return `${SUMA.has(n.a.t) ? `(${w(n.a)})` : w(n.a)}/${SUMA.has(n.b.t) || n.b.t === '*' ? `(${w(n.b)})` : w(n.b)}`;
    case '^': {
      const base = ['num', 'var', '()'].includes(n.a.t) ? w(n.a) : `(${w(n.a)})`;
      return html ? `${base}<sup>${n.n}</sup>` : `${base}${superindice(n.n)}`;
    }
    case '()': return `(${w(n.a)})`;
    default: throw new ErrorPolinomios('ast', `Nodo desconocido: ${n.t}`);
  }
}

/** El ast de un Polinomio (su forma reducida y ordenada). */
export function astDe(x) {
  if (x && typeof x === 'object' && typeof x.t === 'string') return x;
  if (typeof x === 'string') {
    const r = leerExpresion(x);
    if (!r.ok) throw new ErrorPolinomios(r.motivo, `«${x}»: ${r.mensaje.es}`);
    return r.ast;
  }
  return analizar(tokenizar(polinomio(x).aTexto()));
}

/** Los sumandos de primer nivel de un ast, con su signo: a − (b + c) → [{ +1, a }, { −1, (b + c) }]. */
export function sumandos(n, signo = 1) {
  if (n.t === '+') return [...sumandos(n.a, signo), ...sumandos(n.b, signo)];
  if (n.t === '-') return [...sumandos(n.a, signo), ...sumandos(n.b, -signo)];
  if (n.t === 'neg') return [{ signo: -signo, e: n.a }];
  return [{ signo, e: n }];
}

// ─── Resultados ────────────────────────────────────────────────────────────────

/** Un Resultado desde una lista de soluciones (repetidas, una sola vez; ordenadas). */
export function resultado(lista, extra = {}) {
  const vistos = new Map();
  for (const v of lista) { const q = Q(v); vistos.set(q.clave(), q); }
  const soluciones = [...vistos.values()].sort((a, b) => a.num * b.den - b.num * a.den);
  const numero = soluciones.length;
  return Object.freeze({ tipo: numero === 0 ? 'ninguna' : numero === 1 ? 'una' : 'dos', numero, soluciones: Object.freeze(soluciones), doble: false, irracional: false, discriminante: null, ...extra });
}
export const NINGUNA = resultado([]);
export const INFINITAS = Object.freeze({ tipo: 'infinitas', numero: Infinity, soluciones: null, doble: false, irracional: false, discriminante: null });
const esResultado = r => r && typeof r === 'object' && typeof r.tipo === 'string' && 'numero' in r;

/** ¿Las mismas soluciones? Por conjunto: {−2, 1} = {1, −2}. */
export function mismoResultado(r1, r2) {
  if (r1.tipo === 'infinitas' || r2.tipo === 'infinitas') return r1.tipo === r2.tipo;
  if (r1.irracional || r2.irracional) {
    return r1.irracional && r2.irracional && r1.discriminante?.equals(r2.discriminante) && claveR(r1) === claveR(r2);
  }
  return claveR(r1) === claveR(r2);
}
const claveR = r => (r.tipo === 'infinitas' ? 'inf' : r.irracional ? `irr:${r.clave}` : (r.soluciones ?? []).map(s => s.clave()).join('|') || 'ninguna');

// ─── La ecuación ───────────────────────────────────────────────────────────────

const astMiembro = x => (x && typeof x === 'object' && typeof x.t === 'string' ? x : astDe(x));

export class Ecuacion {
  constructor(izq, der = 0) {
    this.izq = astMiembro(izq);
    this.der = astMiembro(der);
    try {
      this.izqP = valorAst(this.izq);
      this.derP = valorAst(this.der);
    } catch (e) {
      if (e instanceof ErrorLectura) throw new ErrorPolinomios(e.motivo, MENSAJES[e.motivo]?.es);
      throw e;
    }
    Object.freeze(this);
  }
  reducida() { return this.izqP.restar(this.derP); }
  letras() { return [...new Set([...this.izqP.letras(), ...this.derP.letras()])].sort(); }
  grado() { return this.reducida().grado() ?? 0; }
  resolver() {
    const p = this.reducida();
    const ls = this.letras();
    if (p.letras().length > 1) throw new ErrorPolinomios('dos-letras', 'Con dos letras es un sistema');
    if (p.esCero()) return INFINITAS;
    const g = p.grado();
    if (g === 0) return NINGUNA;
    const l = p.letras()[0] ?? ls[0];
    if (g === 1) return resultado([p.terminoIndependiente().opuesta().dividir(p.coeficiente({ [l]: 1 }))]);
    if (g === 2) return segundoGrado(p.coeficiente({ [l]: 2 }), p.coeficiente({ [l]: 1 }), p.terminoIndependiente());
    throw new ErrorPolinomios('grado', `Grado ${g}: aquí solo hay de primer y segundo grado`);
  }
  coeficientes() {
    const p = this.reducida();
    const l = p.letras()[0] ?? 'x';
    return { a: p.coeficiente({ [l]: 2 }), b: p.coeficiente({ [l]: 1 }), c: p.terminoIndependiente() };
  }
  formasValidas() {
    const { a, b, c } = this.coeficientes();
    return [{ a, b, c }, { a: a.opuesta(), b: b.opuesta(), c: c.opuesta() }];
  }
  esSolucion(v) {
    const ls = this.letras();
    const vals = normalizarValores(v, ls);
    return this.izqP.evaluar(vals).equals(this.derP.evaluar(vals));
  }
  equivalente(otra) { return mismoResultado(this.resolver(), otra.resolver()); }
  clave() { return `${clavePrimitiva(this.reducida())}=0`; }
  aTexto(idioma = 'es') { return `${escribir(this.izq, { idioma })} = ${escribir(this.der, { idioma })}`; }
  aHtml(idioma = 'es') { return `${escribir(this.izq, { html: true, idioma })} = ${escribir(this.der, { html: true, idioma })}`; }
  toString() { return this.aTexto(); }
}
export const ecuacion = (izq, der) => new Ecuacion(izq, der);

/** La forma primitiva: coeficientes enteros sin factor común y el primero positivo (para claves). */
function primitiva(p) {
  if (p.esCero()) return p;
  let l = 1, g = 0;
  for (const t of p.terminos()) l = lcm(l, t.coef.den);
  const q = p.porNumero(l);
  for (const t of q.terminos()) g = gcd(g, t.coef.num);
  const r = q.porNumero(new Fraccion(1, g));
  return r.coeficientePrincipal().num < 0 ? r.opuesto() : r;
}
const clavePrimitiva = p => primitiva(p).clave();

/** ax² + bx + c = 0 por la fórmula, exacta. */
function segundoGrado(a, b, c) {
  const disc = b.multiplicar(b).restar(a.multiplicar(c).multiplicar(4)).simplificar();
  const extra = { discriminante: disc };
  if (disc.num < 0) return resultado([], extra);
  const r = raizRacional(disc);
  const dosA = a.multiplicar(2);
  if (disc.num === 0) return resultado([b.opuesta().dividir(dosA)], { ...extra, doble: true });
  if (!r) {
    return Object.freeze({ tipo: 'dos', numero: 2, soluciones: null, doble: false, irracional: true, discriminante: disc, clave: `${a.clave()}|${b.clave()}|${c.clave()}` });
  }
  return resultado([b.opuesta().sumar(r).dividir(dosA), b.opuesta().restar(r).dividir(dosA)], extra);
}

// ─── Sistemas ──────────────────────────────────────────────────────────────────

export class Sistema {
  constructor(e1, e2, { letras = null } = {}) {
    const aEc = e => (e instanceof Ecuacion ? e : typeof e === 'string' ? leerEcuacionO(e) : new Ecuacion(e[0], e[1]));
    this.ecuaciones = Object.freeze([aEc(e1), aEc(e2)]);
    const usadas = [...new Set(this.ecuaciones.flatMap(e => e.letras()))].sort();
    const ls = letras ?? (usadas.length === 2 ? usadas : ['x', 'y']);
    if (ls.length !== 2 || usadas.some(l => !ls.includes(l))) throw new ErrorPolinomios('letras', `Un sistema de dos ecuaciones con dos letras (${usadas.join(', ')})`);
    for (const e of this.ecuaciones) if ((e.grado() ?? 0) > 1) throw new ErrorPolinomios('grado', 'Las ecuaciones de un sistema son de primer grado');
    this.letras = Object.freeze([...ls]);
    Object.freeze(this);
  }
  formaGeneral() {
    const [L1, L2] = this.letras;
    return this.ecuaciones.map(e => {
      const p = e.reducida();
      return { a: p.coeficiente({ [L1]: 1 }), b: p.coeficiente({ [L2]: 1 }), c: p.terminoIndependiente().opuesta() };
    });
  }
  resolver() {
    const [L1, L2] = this.letras;
    const [{ a: a1, b: b1, c: c1 }, { a: a2, b: b2, c: c2 }] = this.formaGeneral();
    const det = a1.multiplicar(b2).restar(a2.multiplicar(b1)).simplificar();
    if (det.num !== 0) {
      const x = c1.multiplicar(b2).restar(c2.multiplicar(b1)).dividir(det).simplificar();
      const y = a1.multiplicar(c2).restar(a2.multiplicar(c1)).dividir(det).simplificar();
      return Object.freeze({ tipo: 'una', clase: 'compatible-determinado', numero: 1, solucion: Object.freeze({ [L1]: x, [L2]: y }) });
    }
    // det = 0: ¿son la misma recta (proporcionales con c) o paralelas?
    const ceros = [a1, b1, a2, b2].every(v => v.num === 0);
    const r1 = a1.multiplicar(c2).restar(a2.multiplicar(c1)), r2 = b1.multiplicar(c2).restar(b2.multiplicar(c1));
    const compatible = ceros ? c1.num === 0 && c2.num === 0 : r1.num === 0 && r2.num === 0
      && !((a1.num === 0 && b1.num === 0 && c1.num !== 0) || (a2.num === 0 && b2.num === 0 && c2.num !== 0));
    return compatible
      ? Object.freeze({ tipo: 'infinitas', clase: 'compatible-indeterminado', numero: Infinity, solucion: null })
      : Object.freeze({ tipo: 'ninguna', clase: 'incompatible', numero: 0, solucion: null });
  }
  esSolucion(par) {
    const v = {};
    for (const l of this.letras) v[l] = Q(par[l]);
    return this.ecuaciones.every(e => e.esSolucion(v));
  }
  clave() { return this.ecuaciones.map(e => e.clave()).sort().join('&'); }
  aTexto(idioma = 'es') { return this.ecuaciones.map(e => e.aTexto(idioma)).join('\n'); }
  aHtml(idioma = 'es') {
    const filas = this.ecuaciones.map(e => `<span style="display:block;white-space:nowrap">${e.aHtml(idioma)}</span>`).join('');
    return `<span class="sistema" style="display:inline-block;vertical-align:middle;border-left:2px solid currentColor;border-radius:.6em 0 0 .6em;padding:.15em 0 .15em .5em">${filas}</span>`;
  }
  toString() { return this.aTexto(); }
}
function leerEcuacionO(texto) {
  const r = leerEcuacion(texto);
  if (!r.ok) throw new ErrorPolinomios(r.motivo, `«${texto}»: ${r.mensaje.es}`);
  return r.valor;
}
export const sistema = (e1, e2, opciones) => new Sistema(e1, e2, opciones);

/** La letra despejada en función de la otra: 2x + y = 5, 'y' → −2x + 5. null si no se puede. */
export function despejar(ec, letra) {
  const p = (ec instanceof Ecuacion ? ec : leerEcuacionO(ec)).reducida();
  const k = p.coeficiente({ [letra]: 1 });
  if (k.num === 0 || p.gradoEn(letra) !== 1) return null;
  const resto = p.restar(monomio(k, { [letra]: 1 }));
  if (resto.letras().includes(letra)) return null;
  return resto.porNumero(k.inversa().opuesta());
}

/** La letra que está sola en un miembro y no sale en el otro (y = 2x + 1), o null. */
export function despejadaEn(ec) {
  const e = ec instanceof Ecuacion ? ec : leerEcuacionO(ec);
  for (const [lado, otro] of [[e.izq, e.derP], [e.der, e.izqP]]) {
    const n = quitarParentesis(lado);
    if (n.t === 'var' && !otro.letras().includes(n.l)) return n.l;
  }
  return null;
}

/** El método claramente más cómodo, o null (ver la cabecera). */
export function metodoMasComodo(s) {
  const [d1, d2] = s.ecuaciones.map(despejadaEn);
  if (d1 && d2) return d1 === d2 ? 'igualacion' : null;
  if (d1 || d2) return 'sustitucion';
  const [g1, g2] = s.formaGeneral();
  const coefs = [g1.a, g1.b, g2.a, g2.b];
  if (coefs.some(c => c.num === 0)) return null;
  if (coefs.some(c => Math.abs(c.num) === c.den)) return null;
  const casa = (u, v) => u.equals(v) || u.equals(v.opuesta());
  return casa(g1.a, g2.a) || casa(g1.b, g2.b) ? 'reduccion' : null;
}

// ─── Generadores ───────────────────────────────────────────────────────────────

/** Los tamaños de lo generado (los comprueban los tests). */
export const COTAS = Object.freeze({
  primerGrado: { coeficiente: 9, constante: 60, solucionEntera: 9, denominadorSolucion: 5 },
  segundoGrado: { a: 6, b: 40, c: 100, solucion: 12 },
  sistema: { coeficiente: 9, constante: 80, solucion: 7 },
});

/** El mayor número escrito en un texto (para las cotas de lo que se ve). */
export const mayorNumero = t => Math.max(0, ...[...String(t).matchAll(/\d+(?:[.,]\d+)?/g)].map(m => Number(m[0].replace(',', '.'))));
const nz = (rng, a, b) => { let v = 0; while (v === 0) v = rng.entero(a, b); return v; };
const sg = (rng, a, b) => (rng.azar() < 0.5 ? -1 : 1) * rng.entero(a, b);
const num = n => (n < 0 ? `${MENOS}${-n}` : `${n}`);
const mas = n => (n === 0 ? '' : n < 0 ? ` ${MENOS} ${-n}` : ` + ${n}`);
const cl = (k, l) => (k === 0 ? '0' : k === 1 ? l : k === -1 ? `${MENOS}${l}` : `${num(k)}${l}`);
const masL = (k, l) => (k === 0 ? '' : `${k < 0 ? ` ${MENOS} ` : ' + '}${cl(Math.abs(k), l)}`);
const bin = (a, l, p) => `(${cl(a, l)}${mas(p)})`;
const kpar = (k, inner) => (k === 1 ? inner : k === -1 ? `${MENOS}${inner}` : `${num(k)}${inner}`);
const kparPos = (m, inner) => (m === 1 ? inner : `${m}${inner}`);

function solucionAzar(rng, tipo) {
  const C = COTAS.primerGrado;
  if (tipo === 'fraccion') {
    for (;;) {
      const q = rng.entero(2, C.denominadorSolucion), p = sg(rng, 1, 2 * q + 2);
      if (gcd(p, q) === 1) return new Fraccion(p, q);
    }
  }
  return new Fraccion(nz(rng, -C.solucionEntera, C.solucionEntera), 1);
}

/** Cierra una plantilla: la constante r va al final del miembro derecho y se calcula con la solución. */
function cerrar(izq, der, l, sol, tipo, rng, maxR) {
  if (der === '0') der = '';
  const I = polinomio(izq), D = der ? polinomio(der) : P0;
  const dif = I.restar(D);
  if (dif.letras().some(x => x !== l) || (dif.grado() ?? 0) > 1) return null;
  const A = dif.coeficiente({ [l]: 1 }), B = dif.terminoIndependiente();
  let r;
  if (tipo === 'una') { if (A.num === 0) return null; r = A.multiplicar(sol).sumar(B).simplificar(); }
  else { if (A.num !== 0) return null; r = tipo === 'infinitas' ? B : B.sumar(nz(rng, -6, 6)); }
  if (r.den !== 1 || Math.abs(r.num) > maxR) return null;
  const k = r.num;
  const derFinal = der ? `${der}${mas(k)}` : num(k);
  const q = leerEcuacionO(`${izq} = ${derFinal}`);
  if (escribir(q.izq) === escribir(q.der)) return null;
  const res = q.resolver();
  if (tipo === 'una' ? !(res.tipo === 'una' && res.soluciones[0].equals(sol)) : res.tipo !== tipo) return null;
  return q;
}

const PLANTILLAS_1 = {
  simple: [
    (r, l) => [`${cl(nz(r, -9, 9), l)}${mas(nz(r, -9, 9))}`, cl(r.entero(-9, 9), l)],
    (r, l) => [`${cl(nz(r, -9, 9), l)}${mas(nz(r, -9, 9))}${masL(nz(r, -9, 9), l)}`, ''],
    (r, l) => [`${num(nz(r, -9, 9))}${masL(nz(r, -9, 9), l)}`, `${cl(nz(r, -9, 9), l)}`],
  ],
  parentesis: [
    (r, l) => [kpar(sg(r, 2, 6), bin(1, l, nz(r, -9, 9))), cl(r.entero(-5, 5), l)],
    (r, l) => [`${kpar(sg(r, 2, 6), bin(1, l, nz(r, -9, 9)))}${masL(nz(r, -5, 5), l)}`, ''],
    (r, l) => [`${kpar(sg(r, 2, 5), bin(r.entero(1, 3), l, nz(r, -9, 9)))} ${MENOS} ${kparPos(r.entero(1, 5), bin(1, l, nz(r, -9, 9)))}`, ''],
    (r, l) => [`${cl(nz(r, -6, 6), l)} ${MENOS} ${kparPos(r.entero(1, 5), bin(1, l, nz(r, -9, 9)))}`, cl(r.entero(-5, 5), l)],
    (r, l) => [`${kpar(sg(r, 2, 5), bin(r.entero(1, 3), l, nz(r, -9, 9)))}${mas(nz(r, -9, 9))}`, kpar(sg(r, 2, 5), bin(1, l, nz(r, -9, 9)))],
  ],
  denominadores: [
    (r, l) => { const [m, n] = r.barajar([2, 3, 4, 5, 6]); return [`${l}/${m} + ${l}/${n}`, '']; },
    (r, l) => { const [m, n] = r.barajar([2, 3, 4, 5, 6]); return [`${bin(1, l, nz(r, -9, 9))}/${m}`, `${bin(1, l, nz(r, -9, 9))}/${n}`]; },
    (r, l) => { const [m, n] = r.barajar([2, 3, 4, 6]); return [`${bin(r.entero(1, 3), l, nz(r, -9, 9))}/${m} ${MENOS} ${bin(1, l, nz(r, -9, 9))}/${n}`, '']; },
    (r, l) => [`${bin(1, l, nz(r, -9, 9))}/${r.elegir([2, 3, 4, 5])}${mas(nz(r, -9, 9))}`, cl(sg(r, 1, 3), l)],
    (r, l) => { const [m, n] = r.barajar([2, 3, 4, 6]); return [`${cl(r.entero(1, 5), l)}/${m} ${MENOS} ${bin(1, l, nz(r, -9, 9))}/${n}`, '']; },
  ],
  mixta: [
    (r, l) => { const [m, n] = r.barajar([2, 3, 4, 5, 6]), k = sg(r, 2, 5); return gcd(k, m) > 1 ? null : [`${kpar(k, bin(1, l, nz(r, -9, 9)))}/${m} ${MENOS} ${bin(1, l, nz(r, -9, 9))}/${n}`, '']; },
    (r, l) => [`${bin(1, l, nz(r, -9, 9))}/${r.elegir([2, 3, 4, 5])} ${MENOS} ${kparPos(r.entero(2, 5), bin(1, l, nz(r, -9, 9)))}`, cl(r.entero(-5, 5), l)],
    (r, l) => { const [m, n] = r.barajar([2, 3, 4, 5, 6]), k = sg(r, 2, 5); return gcd(k, m) > 1 ? null : [`${kpar(k, bin(1, l, nz(r, -9, 9)))}/${m}`, `${bin(1, l, nz(r, -9, 9))}/${n}`]; },
  ],
};
// Sin solución o con infinitas: la letra se va siempre (A = 0 por construcción).
const PLANTILLAS_1_SIN_LETRA = {
  simple: [
    (r, l) => { const a = nz(r, -9, 9); return [`${cl(a, l)}${mas(nz(r, -9, 9))}`, cl(a, l)]; },
    (r, l) => { const a = nz(r, -9, 9), b = nz(r, -9, 9); return a + b === 0 ? null : [`${cl(a, l)}${mas(nz(r, -9, 9))}${masL(b, l)}`, cl(a + b, l)]; },
  ],
  parentesis: [
    (r, l) => { const k = sg(r, 2, 6); return [`${kpar(k, bin(1, l, nz(r, -9, 9)))}${mas(r.entero(-9, 9))}`, cl(k, l)]; },
    (r, l) => { const a = r.entero(2, 9), m = r.entero(1, 5); return a === m ? null : [`${cl(a, l)} ${MENOS} ${kparPos(m, bin(1, l, nz(r, -9, 9)))}`, cl(a - m, l)]; },
  ],
  denominadores: [
    (r, l) => { const m = r.elegir([2, 3, 4, 5]); return [`${bin(1, l, nz(r, -9, 9))}/${m}`, `${l}/${m}`]; },
  ],
  mixta: [
    (r, l) => { const m = r.elegir([2, 3, 4, 5]), k = r.entero(2, 4); return gcd(k, m) > 1 ? null : [`${kparPos(k, bin(1, l, nz(r, -9, 9)))}/${m}`, `${k}${l}/${m}`]; },
  ],
};

/** Una ecuación de primer grado con la solución elegida antes (ver la cabecera). */
export function generarPrimerGrado(rng, { forma = 'simple', solucion = 'entera', tipo = 'una', letra = 'x' } = {}) {
  const banco = (tipo === 'una' ? PLANTILLAS_1 : PLANTILLAS_1_SIN_LETRA)[forma];
  if (!banco) throw new ErrorPolinomios('forma', `Forma desconocida: ${forma}`);
  for (let intento = 0; intento < 5000; intento++) {
    const i = rng.entero(0, banco.length - 1);
    const pl = banco[i](rng, letra);
    if (!pl) continue;
    const sol = tipo === 'una' ? solucionAzar(rng, solucion) : null;
    const q = cerrar(pl[0], pl[1], letra, sol, tipo, rng, COTAS.primerGrado.constante);
    if (q) return { ecuacion: q, resultado: q.resolver(), plantilla: `${forma}-${i + 1}` };
  }
  throw new ErrorPolinomios('generador', `No sale una ecuación ${forma} ${solucion} ${tipo}`);
}

function ecuacionDesdeReducida(rng, p, l, desordenada) {
  if (!desordenada) return new Ecuacion(p.aTexto(), 0);
  // Algunos términos pasan al otro miembro (con el signo cambiado) y a veces se suma lo mismo a los dos.
  for (;;) {
    const ts = p.monomios();
    const pasa = ts.map(() => rng.azar() < 0.5);
    if (pasa.every(Boolean) || !pasa.some(Boolean)) pasa[rng.entero(0, ts.length - 1)] = !pasa[0];
    let I = new Polinomio(ts.filter((_, i) => !pasa[i]).flatMap(t => t.terminos()));
    let D = new Polinomio(ts.filter((_, i) => pasa[i]).flatMap(t => t.terminos())).opuesto();
    if (rng.azar() < 0.5) { const extra = monomio(nz(rng, -5, 5), rng.azar() < 0.5 ? { [l]: 1 } : {}); I = I.sumar(extra); D = D.sumar(extra); }
    if (I.esCero() || D.esCero()) continue;
    const orden = rng.azar() < 0.5 ? 'decreciente' : 'creciente';
    const q = new Ecuacion(I.aTexto({ orden }), D.aTexto({ orden: rng.azar() < 0.5 ? 'decreciente' : 'creciente' }));
    if (mayorNumero(q.aTexto()) > COTAS.segundoGrado.c) return null;
    return q;
  }
}

function raizSimple(rng, fracciones) {
  if (!fracciones || rng.azar() < 0.5) return new Fraccion(nz(rng, -9, 9), 1);
  for (;;) { const q = rng.elegir([2, 3]), p = sg(rng, 1, 3 * q); if (gcd(p, q) === 1) return new Fraccion(p, q); }
}

const PLANTILLAS_PREPARAR = [
  (r, l) => `${bin(1, l, nz(r, -6, 6))}² = ${cl(r.entero(-9, 9), l)}${mas(r.entero(-20, 20))}`,
  (r, l) => `${l}${bin(r.entero(1, 3), l, nz(r, -9, 9))} = ${cl(r.entero(-9, 9), l)}${mas(r.entero(-30, 30))}`,
  (r, l) => { const p = r.entero(1, 6); return `${bin(1, l, p)}${bin(1, l, -p)}${masL(nz(r, -9, 9), l)} = ${num(r.entero(-30, 30))}`; },
  (r, l) => `${bin(1, l, nz(r, -6, 6))}${bin(1, l, nz(r, -6, 6))} = ${num(r.entero(-30, 30))}`,
  (r, l) => { const [m, n] = r.barajar([2, 3, 4, 6]); return `(${l}²${mas(r.entero(-20, 20))})/${m} = ${bin(1, l, r.entero(-9, 9))}/${n}`; },
  (r, l) => { const m = r.elegir([2, 3, 4]); return `${l}²/${m}${masL(nz(r, -5, 5), l)} = ${num(r.entero(-20, 20))}`; },
];

/** Una ecuación de segundo grado con las soluciones elegidas antes (ver la cabecera). */
export function generarSegundoGrado(rng, { forma = 'completa', soluciones = 'enteras', tipo = 'dos', desordenada = false, letra = 'x' } = {}) {
  const C = COTAS.segundoGrado, l = letra, x = variable(l), fr = soluciones === 'fracciones';
  const dentro = p => {
    const { a, b, c } = { a: p.coeficiente({ [l]: 2 }), b: p.coeficiente({ [l]: 1 }), c: p.terminoIndependiente() };
    return p.esEntero() && Math.abs(a.num) <= C.a && Math.abs(b.num) <= C.b && Math.abs(c.num) <= C.c && a.num !== 0;
  };
  for (let intento = 0; intento < 5000; intento++) {
    let p;
    if (forma === 'preparar') {
      const q = leerEcuacionO(PLANTILLAS_PREPARAR[rng.entero(0, PLANTILLAS_PREPARAR.length - 1)](rng, l));
      const r = q.reducida();
      if (r.grado() !== 2) continue;
      const res = q.resolver();
      if (res.tipo !== 'dos' || res.irracional || res.soluciones.some(s => s.den > 4 || Math.abs(s.valor()) > C.solucion)) continue;
      if (!dentro(primitiva(r))) continue;
      return { ecuacion: q, resultado: res };
    }
    if (forma === 'sin-c') {
      const r = raizSimple(rng, fr);
      p = x.multiplicar(x.porNumero(r.den).restar(polinomio(r.num))).porNumero(sg(rng, 1, Math.max(1, Math.floor(C.a / r.den))));
    } else if (forma === 'sin-b') {
      const a = sg(rng, 1, C.a);
      if (tipo === 'ninguna') p = desdeCoeficientes([a, 0, Math.sign(a) * rng.entero(1, 50)], l);
      else {
        const r = fr ? raizSimple(rng, true) : new Fraccion(rng.entero(1, 10), 1);
        if (r.num === 0) continue;
        const k = r.den === 1 ? a : Math.sign(a);
        p = x.porNumero(r.den).potencia(2).restar(polinomio(r.num * r.num)).porNumero(k);
      }
    } else if (forma === 'completa') {
      if (tipo === 'ninguna') {
        const a = rng.entero(1, 4), b = nz(rng, -8, 8), c = rng.entero(1, 12);
        if (b * b >= 4 * a * c) continue;
        p = desdeCoeficientes([a, b, c], l).porNumero(rng.azar() < 0.3 ? -1 : 1);
      } else {
        const r1 = raizSimple(rng, fr), r2 = tipo === 'una' ? r1 : raizSimple(rng, fr && rng.azar() < 0.5);
        if (tipo === 'dos' && r1.equals(r2)) continue;
        const f = r => x.porNumero(r.den).restar(polinomio(r.num));
        const k = r1.den === 1 && r2.den === 1 ? rng.elegir([1, 1, 1, -1, 2, -2, 3]) : rng.elegir([1, -1]);
        p = f(r1).multiplicar(f(r2)).porNumero(k);
        if (p.terminoIndependiente().num === 0 || p.coeficiente({ [l]: 1 }).num === 0) continue;
      }
    } else throw new ErrorPolinomios('forma', `Forma desconocida: ${forma}`);
    if (!dentro(p)) continue;
    const q = ecuacionDesdeReducida(rng, p, l, desordenada);
    if (!q) continue;
    const res = q.resolver();
    if (tipo === 'ninguna' ? res.tipo !== 'ninguna' : res.irracional || res.soluciones.some(s => Math.abs(s.valor()) > C.solucion)) continue;
    if (tipo === 'una' && res.tipo !== 'una') continue;
    if (tipo === 'dos' && res.tipo !== 'dos') continue;
    return { ecuacion: q, resultado: res };
  }
  throw new ErrorPolinomios('generador', `No sale una ecuación de segundo grado ${forma} ${soluciones} ${tipo}`);
}

function cerrarSistema(izq, der, x0, y0, L) {
  const I = polinomio(izq), D = der ? polinomio(der) : P0;
  const v = { [L[0]]: x0, [L[1]]: y0 };
  const r = I.evaluar(v).restar(D.evaluar(v)).simplificar();
  if (r.den !== 1 || Math.abs(r.num) > COTAS.sistema.constante) return null;
  if (!der) return `${izq} = ${num(r.num)}`;
  return r.num === 0 ? `${izq} = ${der}` : `${izq} = ${der}${mas(r.num)}`;
}

/** Un sistema 2×2 con la solución elegida antes (ver la cabecera). */
export function generarSistema(rng, { forma = 'general', tipo = 'una', sinUnos = false, letras = ['x', 'y'] } = {}) {
  const L = letras, [X, Y] = L, C = COTAS.sistema;
  const co = () => sg(rng, sinUnos ? 2 : 1, 6);
  const general = (a, b) => `${cl(a, X)}${masL(b, Y)}`;
  for (let intento = 0; intento < 5000; intento++) {
    const x0 = rng.entero(-C.solucion, C.solucion), y0 = rng.entero(-C.solucion, C.solucion);
    if (x0 === 0 && y0 === 0) continue;
    let textos;
    if (tipo !== 'una') {
      const a1 = co(), b1 = co(), k = rng.elegir([2, 3, -2, -1]);
      const e1 = cerrarSistema(general(a1, b1), '', x0, y0, L);
      if (!e1) continue;
      const cc = polinomio(general(a1, b1)).evaluar({ [X]: x0, [Y]: y0 }).num;
      const c2 = k * cc + (tipo === 'ninguna' ? nz(rng, -5, 5) : 0);
      if (Math.abs(c2) > C.constante) continue;
      textos = [e1, `${general(k * a1, k * b1)} = ${num(c2)}`];
      if (forma === 'una-despejada' && Math.abs(b1) === 1) {
        // y = (c1 − a1 x)/b1 escrita despejada
        const m = -a1 * b1, n = cc * b1;
        textos[0] = `${Y} = ${cl(m, X)}${mas(n)}`;
      }
    } else if (forma === 'general' || forma === 'opuestos' || forma === 'iguales') {
      const a1 = co(), b1 = co();
      let a2 = co(), b2 = co();
      if (forma !== 'general') {
        if (Math.abs(b1) < 2 && Math.abs(a1) < 2) continue;
        const sobreY = rng.azar() < 0.5;
        const s = forma === 'opuestos' ? -1 : 1;
        if (sobreY) b2 = s * b1; else a2 = s * a1;
        if ([a1, b1, a2, b2].some(v => Math.abs(v) < 2)) continue;
      }
      if (a1 * b2 - a2 * b1 === 0) continue;
      textos = [cerrarSistema(general(a1, b1), '', x0, y0, L), cerrarSistema(general(a2, b2), '', x0, y0, L)];
    } else if (forma === 'una-despejada' || forma === 'dos-despejadas') {
      const sola = rng.azar() < 0.7 ? Y : X, otra = sola === Y ? X : Y;
      const v0 = { [X]: x0, [Y]: y0 };
      const desp = () => { const m = nz(rng, -5, 5); const n = v0[sola] - m * v0[otra]; return Math.abs(n) > C.constante ? null : { m, n, texto: `${sola} = ${cl(m, otra)}${mas(n)}` }; };
      const d1 = desp();
      if (!d1) continue;
      if (forma === 'dos-despejadas') {
        const d2 = desp();
        if (!d2 || d2.m === d1.m) continue;
        textos = [d1.texto, d2.texto];
      } else {
        const a2 = co(), b2 = co();
        const e2 = cerrarSistema(general(a2, b2), '', x0, y0, L);
        textos = rng.azar() < 0.5 ? [d1.texto, e2] : [e2, d1.texto];
      }
    } else if (forma === 'parentesis') {
      const P = [
        () => `${kpar(sg(rng, 2, 4), bin(1, X, nz(rng, -6, 6)))}${masL(co(), Y)}`,
        () => `${cl(co(), X)} ${MENOS} ${kparPos(rng.entero(1, 4), bin(1, Y, nz(rng, -6, 6)))}`,
        () => `${kpar(sg(rng, 2, 3), `(${cl(1, X)}${masL(nz(rng, -3, 3), Y)})`)}${mas(nz(rng, -6, 6))}`,
      ];
      textos = [cerrarSistema(rng.elegir(P)(), '', x0, y0, L), rng.azar() < 0.5 ? cerrarSistema(rng.elegir(P)(), '', x0, y0, L) : cerrarSistema(general(co(), co()), '', x0, y0, L)];
    } else if (forma === 'denominadores') {
      const D = [
        () => { const [m, n] = rng.barajar([2, 3, 4, 5]); return `${X}/${m} + ${Y}/${n}`; },
        () => `${bin(1, X, nz(rng, -6, 6))}/${rng.elegir([2, 3, 4])}${masL(co(), Y)}`,
        () => `${cl(co(), X)} ${MENOS} ${bin(1, Y, nz(rng, -6, 6))}/${rng.elegir([2, 3, 5])}`,
      ];
      textos = [cerrarSistema(rng.elegir(D)(), '', x0, y0, L), rng.azar() < 0.5 ? cerrarSistema(rng.elegir(D)(), '', x0, y0, L) : cerrarSistema(general(co(), co()), '', x0, y0, L)];
    } else throw new ErrorPolinomios('forma', `Forma desconocida: ${forma}`);
    if (textos.some(t => !t)) continue;
    let s;
    try { s = new Sistema(textos[0], textos[1], { letras: L }); } catch { continue; }
    const res = s.resolver();
    if (res.tipo !== tipo) continue;
    if (tipo === 'una' && !(res.solucion[X].equals(x0) && res.solucion[Y].equals(y0))) continue;
    const fg = s.formaGeneral();
    const den = forma === 'denominadores' ? 6 : 1;
    if (fg.some(g => [g.a, g.b, g.c].some(v => v.den > den) || [g.a, g.b].some(v => Math.abs(v.num) > C.coeficiente) || Math.abs(g.c.num) > C.constante)) continue;
    if (fg.some(g => g.a.num === 0 || g.b.num === 0)) continue;
    return { sistema: s, resultado: res };
  }
  throw new ErrorPolinomios('generador', `No sale un sistema ${forma} ${tipo}`);
}

// ─── Errores típicos ───────────────────────────────────────────────────────────

const siDistinto = (mal, bien) => (mal === null || mismaRespuesta(mal, bien) ? null : mal);
const M = m => polinomio(m);
const cuadradoBien = (u, v) => M(u).sumar(M(v)).potencia(2);
const ecu = q => (q instanceof Ecuacion ? q : leerEcuacionO(q));
const solucionLineal = (A, B) => (A.num === 0 ? (B.num === 0 ? INFINITAS : NINGUNA) : resultado([B.dividir(A)]));
const resolverPoli = p => (p.esCero() ? INFINITAS : new Ecuacion(p.aTexto(), 0).resolver());

/** El valor de un ast con un error de procedimiento (modo) y cuántas veces se aplicó. */
function valorCon(n, modo, cuenta) {
  const v = m => valorCon(m, modo, cuenta);
  const sumaDentro = m => { const q = quitarParentesis(m); return m.t === '()' && SUMA.has(q.t) ? sumandos(q) : null; };
  const primeroYResto = ts => ({ primero: ts[0], resto: ts.slice(1) });
  const valT = t => v(t.e).porNumero(t.signo);
  switch (n.t) {
    case '*': {
      if (modo === 'distributiva') {
        for (const [k, s] of [[n.a, n.b], [n.b, n.a]]) {
          const ts = sumaDentro(s);
          const kv = (() => { try { return valorAst(k); } catch { return null; } })();
          if (ts && ts.length > 1 && kv && kv.esConstante()) {
            cuenta.n++;
            const { primero, resto } = primeroYResto(ts);
            return valT(primero).multiplicar(kv).sumar(resto.reduce((acc, t) => acc.sumar(valT(t)), P0));
          }
        }
      }
      return v(n.a).multiplicar(v(n.b));
    }
    case '-': {
      const ts = modo === 'menos' ? sumaDentro(n.b) : null;
      if (ts && ts.length > 1) {
        cuenta.n++;
        const { primero, resto } = primeroYResto(ts);
        return v(n.a).restar(valT(primero)).sumar(resto.reduce((acc, t) => acc.sumar(valT(t)), P0));
      }
      return v(n.a).restar(v(n.b));
    }
    case 'neg': {
      const ts = modo === 'menos' ? sumaDentro(n.a) : null;
      if (ts && ts.length > 1) {
        cuenta.n++;
        const { primero, resto } = primeroYResto(ts);
        return valT(primero).opuesto().sumar(resto.reduce((acc, t) => acc.sumar(valT(t)), P0));
      }
      return v(n.a).opuesto();
    }
    case '+': return v(n.a).sumar(v(n.b));
    case '/': return v(n.a).porNumero(UNO.dividir(valorAst(n.b).terminoIndependiente()));
    case '^': return v(n.a).potencia(n.n);
    case '()': return v(n.a);
    default: return valorAst(n);
  }
}

function errorEnEcuacion(q, modo) {
  const e = ecu(q), cuenta = { n: 0 };
  const I = valorCon(e.izq, modo, cuenta), D = valorCon(e.der, modo, cuenta);
  if (!cuenta.n) return null;
  return siDistinto(resolverPoli(I.restar(D)), e.resolver());
}

/** Quitar denominadores con un error (modo) en los sumandos de primer nivel de los dos miembros. */
function errorDenominadores(q, modo) {
  const e = ecu(q);
  const miembros = [sumandos(e.izq), sumandos(e.der)];
  const den = t => (t.e.t === '/' ? valorAst(t.e.b).terminoIndependiente() : null);
  let m = 1;
  for (const ts of miembros) for (const t of ts) {
    if (t.e.t === '/' && !valorAst(t.e.b).esConstante()) return null;
    const d = den(t);
    if (d) { if (d.den !== 1) return null; m = lcm(m, Math.abs(d.num)); }
  }
  if (m === 1) return null;
  let aplicado = 0;
  const lado = ts => ts.reduce((acc, t) => {
    const d = den(t);
    if (!d) {
      const val = valorAst(t.e).porNumero(t.signo);
      if (modo === 'sin-multiplicar-enteros') { aplicado++; return acc.sumar(val); }
      return acc.sumar(val.porNumero(m));
    }
    const f = new Fraccion(m, 1).dividir(d);
    const N = quitarParentesis(t.e.a);
    const ts2 = SUMA.has(N.t) ? sumandos(N) : null;
    if (ts2 && ts2.length > 1 && modo === 'mcm-solo-al-primero') {
      aplicado++;
      const [p, ...r] = ts2;
      const val = valorAst(p.e).porNumero(p.signo).porNumero(f).sumar(r.reduce((a2, x) => a2.sumar(valorAst(x.e).porNumero(x.signo)), P0));
      return acc.sumar(val.porNumero(t.signo));
    }
    if (ts2 && ts2.length > 1 && modo === 'menos-fraccion' && t.signo === -1) {
      aplicado++;
      const [p, ...r] = ts2;
      const val = valorAst(p.e).porNumero(p.signo).porNumero(f).opuesto().sumar(r.reduce((a2, x) => a2.sumar(valorAst(x.e).porNumero(x.signo).porNumero(f)), P0));
      return acc.sumar(val);
    }
    return acc.sumar(valorAst(N).porNumero(f).porNumero(t.signo));
  }, P0);
  const I = lado(miembros[0]), D = lado(miembros[1]);
  if (!aplicado) return null;
  return siDistinto(resolverPoli(I.restar(D)), e.resolver());
}

/** a x + b = c x + d (los miembros reducidos, una letra). */
function lineal(q) {
  const e = ecu(q);
  if (e.letras().length !== 1 || e.grado() !== 1 || (e.izqP.grado() ?? 0) > 1 || (e.derP.grado() ?? 0) > 1) return null;
  const [l] = e.letras();
  return { a: e.izqP.coeficiente({ [l]: 1 }), b: e.izqP.terminoIndependiente(), c: e.derP.coeficiente({ [l]: 1 }), d: e.derP.terminoIndependiente(), e };
}
/** ax² + bx + c = 0 */
function cuadratica(q) {
  const e = ecu(q);
  if (e.letras().length !== 1 || e.grado() !== 2) return null;
  return { ...e.coeficientes(), e };
}
const conFormula = (a, b, disc, { menosB = true, divisor = null } = {}) => {
  const r = raizRacional(disc);
  if (disc.num < 0) return NINGUNA;
  if (!r) return null;
  const nb = menosB ? b.opuesta() : b;
  const d = divisor ?? a.multiplicar(2);
  if (d.num === 0) return null;
  return resultado([nb.sumar(r).dividir(d), nb.restar(r).dividir(d)]);
};
const discriminante = ({ a, b, c }) => b.multiplicar(b).restar(a.multiplicar(c).multiplicar(4));

/** Un sistema en forma general con la letra despejable (coeficiente ±1). */
function sistemaGeneral(s) {
  const S = s instanceof Sistema ? s : new Sistema(s[0], s[1]);
  return { S, g: S.formaGeneral(), L: S.letras, bien: S.resolver() };
}
const parBien = r => (r.tipo === 'una' ? r.solucion : null);
const par = (L, x, y) => Object.freeze({ [L[0]]: x.simplificar(), [L[1]]: y.simplificar() });

/** Resuelve a·x + b·y = c, d·x + e·y = f, o null si no tiene una solución. */
function cramer(a, b, c, d, e, f) {
  const det = a.multiplicar(e).restar(b.multiplicar(d));
  if (det.num === 0) return null;
  return [c.multiplicar(e).restar(b.multiplicar(f)).dividir(det), a.multiplicar(f).restar(c.multiplicar(d)).dividir(det)];
}

/**
 * Sustitución con un error: en la ecuación i se despeja la letra k (coeficiente ±1 o el que haya), con
 * `despejeMal` (sin cambiar un signo, sin dividir) o bien, y se sustituye en la otra con `sinParentesis`.
 */
function sustitucionCon(s, { despeje = 'bien', sinParentesis = false }) {
  const { g, L, bien } = sistemaGeneral(s);
  if (bien.tipo !== 'una') return null;
  for (const i of [0, 1]) for (const k of [1, 0]) {
    const ec = g[i], otra = g[1 - i];
    const cK = k === 0 ? ec.a : ec.b, cO = k === 0 ? ec.b : ec.a;
    if (cK.num === 0 || cO.num === 0) continue;
    const unitario = Math.abs(cK.num) === cK.den;
    if (despeje === 'sin-dividir' ? unitario : !unitario) continue;
    // letra K = m·O + n
    let m = cO.opuesta().dividir(cK), n = ec.c.dividir(cK);
    if (despeje === 'signo') m = m.opuesta();
    if (despeje === 'sin-dividir') { m = cO.opuesta(); n = ec.c; }
    const oK = k === 0 ? otra.a : otra.b, oO = k === 0 ? otra.b : otra.a;
    // oK·(m·O + n) + oO·O = c'  (sin paréntesis: oK·m·O + n + oO·O = c')
    const A = oK.multiplicar(m).sumar(oO), B = sinParentesis ? n : oK.multiplicar(n);
    if (A.num === 0) return null;
    const O = otra.c.restar(B).dividir(A);
    const K = m.multiplicar(O).sumar(n);
    return siDistinto(k === 0 ? par(L, K, O) : par(L, O, K), parBien(bien));
  }
  return null;
}

/** Reducción eliminando la segunda letra (o la primera si en la segunda hay un 0) con un error. */
function reduccionCon(s, modo) {
  const { g, L, bien } = sistemaGeneral(s);
  if (bien.tipo !== 'una') return null;
  const [e1, e2] = g;
  if (e1.b.num === 0 || e2.b.num === 0) return null;
  // e1·b2 − e2·b1 elimina y: (a1 b2 − a2 b1) x = c1 b2 ± c2 b1
  const A = e1.a.multiplicar(e2.b).restar(e2.a.multiplicar(e1.b));
  if (A.num === 0) return null;
  let B;
  if (modo === 'sumar-constantes') B = e1.c.multiplicar(e2.b).sumar(e2.c.multiplicar(e1.b));
  else if (modo === 'sin-multiplicar-c') B = e1.c.restar(e2.c);
  else return null;
  const x = B.dividir(A);
  const y = e1.c.restar(e1.a.multiplicar(x)).dividir(e1.b);
  return siDistinto(par(L, x, y), parBien(bien));
}

/** Los productos término a término de dos polinomios (en el orden escrito). */
function terminosDe(p) { return polinomio(p).monomios(); }

export const ERRORES_TIPICOS = Object.freeze({
  // Identidades notables: (u + v)² con u y v monomios (v con su signo: (x − 3)² es u = x, v = −3).
  'cuadrado-sin-doble-producto': { devuelve: 'polinomio', ejemplo: '(x + 3)² = x² + 9', nombre: { es: 'Olvidar el doble producto: (a + b)² no es a² + b²', en: 'Forgetting the middle term: (a + b)² is not a² + b²' }, fn: (u, v) => siDistinto(M(u).potencia(2).sumar(M(v).potencia(2)), cuadradoBien(u, v)) },
  'doble-producto-sin-2': { devuelve: 'polinomio', ejemplo: '(x + 3)² = x² + 3x + 9', nombre: { es: 'El doble producto sin el 2', en: 'The middle term without the 2' }, fn: (u, v) => siDistinto(M(u).potencia(2).sumar(M(u).multiplicar(v)).sumar(M(v).potencia(2)), cuadradoBien(u, v)) },
  'signo-doble-producto': { devuelve: 'polinomio', ejemplo: '(x − 3)² = x² + 6x + 9', nombre: { es: 'El signo del doble producto', en: 'The sign of the middle term' }, fn: (u, v) => siDistinto(M(u).potencia(2).restar(M(u).multiplicar(v).porNumero(2)).sumar(M(v).potencia(2)), cuadradoBien(u, v)) },
  'cuadrado-negativo': { devuelve: 'polinomio', ejemplo: '(x − 3)² = x² − 6x − 9', nombre: { es: 'El cuadrado del segundo con signo menos', en: 'The last square with a minus sign' }, fn: (u, v) => (M(v).coeficientePrincipal().num > 0 && M(u).coeficientePrincipal().num > 0 ? null : siDistinto(M(u).potencia(2).sumar(M(u).multiplicar(v).porNumero(2)).restar(M(v).potencia(2)), cuadradoBien(u, v))) },
  'coeficiente-sin-elevar': { devuelve: 'polinomio', ejemplo: '(3x + 2)² = 3x² + 12x + 4', nombre: { es: 'Elevar la letra y no el número que la acompaña', en: 'Squaring the letter but not its number' }, fn: (u, v) => {
    const [t] = M(u).terminos();
    if (Math.abs(t.coef.num) === t.coef.den || !Object.keys(t.exps).length) return null;
    const exps = {}; for (const [l, e] of Object.entries(t.exps)) exps[l] = 2 * e;
    return siDistinto(monomio(t.coef, exps).sumar(M(u).multiplicar(v).porNumero(2)).sumar(M(v).potencia(2)), cuadradoBien(u, v));
  } },
  'suma-por-diferencia-mas': { devuelve: 'polinomio', ejemplo: '(x + 5)(x − 5) = x² + 25', nombre: { es: 'Suma por diferencia con +: es diferencia de cuadrados', en: 'Using + : it is a difference of squares' }, fn: (u, v) => siDistinto(M(u).potencia(2).sumar(M(v).potencia(2)), M(u).potencia(2).restar(M(v).potencia(2))) },
  'suma-por-diferencia-como-cuadrado': { devuelve: 'polinomio', ejemplo: '(x + 5)(x − 5) = x² − 10x + 25', nombre: { es: 'Hacer la suma por diferencia como un cuadrado', en: 'Treating it as a square' }, fn: (u, v) => siDistinto(M(u).restar(v).potencia(2), M(u).potencia(2).restar(M(v).potencia(2))) },
  // Operaciones con monomios y polinomios.
  'sumar-exponentes-al-sumar': { devuelve: 'polinomio', ejemplo: '3x² + 2x² = 5x⁴', nombre: { es: 'Sumar los exponentes al sumar monomios', en: 'Adding the powers when adding terms' }, fn: (m1, m2) => {
    const [a] = M(m1).terminos(), [b] = M(m2).terminos();
    const c = a.coef.sumar(b.coef);
    if (c.num === 0) return null;
    return siDistinto(monomio(c, sumarExps(a.exps, b.exps)), M(m1).sumar(m2));
  } },
  'juntar-no-semejantes': { devuelve: 'polinomio', ejemplo: '3x² + 2x = 5x²', nombre: { es: 'Sumar monomios que no son semejantes', en: 'Adding unlike terms' }, fn: (m1, m2) => {
    if (sonSemejantes(m1, m2)) return null;
    const [a] = M(m1).terminos(), [b] = M(m2).terminos();
    const c = a.coef.sumar(b.coef);
    return c.num === 0 ? null : siDistinto(monomio(c, a.exps), M(m1).sumar(m2));
  } },
  'multiplicar-exponentes': { devuelve: 'polinomio', ejemplo: 'x² · x³ = x⁶', nombre: { es: 'Multiplicar los exponentes al multiplicar potencias', en: 'Multiplying the powers instead of adding them' }, fn: (m1, m2) => {
    const [a] = M(m1).terminos(), [b] = M(m2).terminos();
    const exps = { ...a.exps, ...b.exps };
    for (const l of Object.keys(a.exps)) if (l in b.exps) exps[l] = a.exps[l] * b.exps[l];
    return siDistinto(monomio(a.coef.multiplicar(b.coef), exps), M(m1).multiplicar(m2));
  } },
  'sumar-coeficientes-al-multiplicar': { devuelve: 'polinomio', ejemplo: '3x · 2x = 5x²', nombre: { es: 'Sumar los números al multiplicar monomios', en: 'Adding the numbers when multiplying' }, fn: (m1, m2) => {
    const [a] = M(m1).terminos(), [b] = M(m2).terminos();
    const c = a.coef.sumar(b.coef);
    return c.num === 0 ? null : siDistinto(monomio(c, sumarExps(a.exps, b.exps)), M(m1).multiplicar(m2));
  } },
  'dividir-exponentes': { devuelve: 'polinomio', ejemplo: 'x⁶ : x² = x³', nombre: { es: 'Dividir los exponentes al dividir potencias', en: 'Dividing the powers instead of subtracting them' }, fn: (m1, m2) => {
    const [a] = M(m1).terminos(), [b] = M(m2).terminos();
    const exps = { ...a.exps };
    for (const l of Object.keys(b.exps)) { if (!(l in a.exps) || a.exps[l] % b.exps[l]) return null; exps[l] = a.exps[l] / b.exps[l]; }
    const bien = dividirMonomios(m1, m2);
    return bien ? siDistinto(monomio(a.coef.dividir(b.coef), exps), bien) : null;
  } },
  'restar-solo-el-primero': { devuelve: 'polinomio', ejemplo: '(3x² + 2x) − (x² − 5x) = 2x² − 3x', nombre: { es: 'Cambiar de signo solo el primer término del que resta', en: 'Changing the sign of the first term only' }, fn: (P, Qp) => {
    const ts = terminosDe(Qp);
    if (ts.length < 2) return null;
    return siDistinto(M(P).restar(ts[0]).sumar(ts.slice(1).reduce((a, t) => a.sumar(t), P0)), M(P).restar(Qp));
  } },
  'restar-sumando': { devuelve: 'polinomio', ejemplo: '(3x² + 2x) − (x² − 5x) = 4x² − 3x', nombre: { es: 'No cambiar los signos del que resta', en: 'Not changing the signs of the one being subtracted' }, fn: (P, Qp) => siDistinto(M(P).sumar(Qp), M(P).restar(Qp)) },
  'distributiva-solo-primero': { devuelve: 'polinomio', ejemplo: '3(x + 2) = 3x + 2', nombre: { es: 'Multiplicar solo el primer término del paréntesis', en: 'Multiplying only the first term in the bracket' }, fn: (k, Qp) => {
    const ts = terminosDe(Qp);
    if (ts.length < 2) return null;
    return siDistinto(ts[0].multiplicar(k).sumar(ts.slice(1).reduce((a, t) => a.sumar(t), P0)), M(Qp).multiplicar(k));
  } },
  'distributiva-signo': { devuelve: 'polinomio', ejemplo: '−2(x − 3) = −2x − 6', nombre: { es: 'El signo menos de delante solo cambia el primer término', en: 'The minus in front only changes the first term' }, fn: (k, Qp) => {
    const ts = terminosDe(Qp), K = M(k);
    if (ts.length < 2 || K.coeficientePrincipal().num > 0) return null;
    return siDistinto(ts[0].multiplicar(K).sumar(ts.slice(1).reduce((a, t) => a.sumar(t.multiplicar(K.opuesto())), P0)), M(Qp).multiplicar(K));
  } },
  'producto-sin-cruzados': { devuelve: 'polinomio', ejemplo: '(x + 2)(x + 3) = x² + 6', nombre: { es: 'Multiplicar solo primero por primero y segundo por segundo', en: 'Multiplying only first by first and last by last' }, fn: (P, Qp) => {
    const a = terminosDe(P), b = terminosDe(Qp);
    if (a.length !== 2 || b.length !== 2) return null;
    return siDistinto(a[0].multiplicar(b[0]).sumar(a[1].multiplicar(b[1])), M(P).multiplicar(Qp));
  } },
  // Factor común: devuelven { factor, cociente }.
  'factor-comun-incompleto': { devuelve: 'factorizacion', ejemplo: '6x² − 4x = x(6x − 4)', nombre: { es: 'No sacar todo lo común', en: 'Not taking out everything in common' }, fn: P => {
    const fc = M(P).factorComun();
    if (!fc || fc.trivial) return null;
    const [t] = fc.factor.terminos();
    const opciones = [monomio(1, t.exps), monomio(t.coef, {})].filter(f => !f.equals(fc.factor) && !f.equals(P1));
    if (!opciones.length) return null;
    const factor = opciones[0];
    return { factor, cociente: M(P).dividirEntreMonomio(factor) };
  } },
  'factor-comun-sin-dividir-letras': { devuelve: 'factorizacion', ejemplo: '6x² − 4x = 2x(3x² − 2x)', nombre: { es: 'Dividir los números pero no las letras', en: 'Dividing the numbers but not the letters' }, fn: P => {
    const fc = M(P).factorComun();
    if (!fc || fc.trivial || !Object.keys(fc.factor.terminos()[0].exps).length) return null;
    return siDistinto({ factor: fc.factor, cociente: M(P).porNumero(UNO.dividir(fc.factor.coeficientePrincipal())) }, { factor: fc.factor, cociente: fc.cociente });
  } },
  'factor-comun-sin-el-uno': { devuelve: 'factorizacion', ejemplo: 'x² + x = x(x)', nombre: { es: 'Perder el 1 cuando un término es el propio factor', en: 'Losing the 1 when a term is the factor itself' }, fn: P => {
    const fc = M(P).factorComun();
    const k = fc?.cociente.terminoIndependiente();
    if (!fc || fc.trivial || !k || Math.abs(k.num) !== 1 || k.den !== 1) return null;
    const cociente = fc.cociente.restar(polinomio(fc.cociente.terminoIndependiente()));
    if (cociente.esCero()) return null;
    return { factor: fc.factor, cociente };
  } },
  // Ecuaciones de primer grado: devuelven el Resultado equivocado.
  'transponer-numero-sin-signo': { devuelve: 'resultado', ejemplo: 'x + 3 = 10 → x = 13', nombre: { es: 'Pasar un número al otro miembro sin cambiarle el signo', en: 'Moving a number across without changing its sign' }, fn: q => {
    const L = lineal(q); if (!L || L.b.num === 0) return null;
    return siDistinto(solucionLineal(L.a.restar(L.c), L.d.sumar(L.b)), L.e.resolver());
  } },
  'transponer-letra-sin-signo': { devuelve: 'resultado', ejemplo: '5x = 2x + 9 → 7x = 9', nombre: { es: 'Pasar un término con x sin cambiarle el signo', en: 'Moving an x term across without changing its sign' }, fn: q => {
    const L = lineal(q); if (!L || L.c.num === 0 || L.a.num === 0) return null;
    return siDistinto(solucionLineal(L.a.sumar(L.c), L.d.restar(L.b)), L.e.resolver());
  } },
  'despejar-al-reves': { devuelve: 'resultado', ejemplo: '3x = 12 → x = 3/12', nombre: { es: 'Dividir al revés al despejar', en: 'Dividing the wrong way round' }, fn: q => {
    const L = lineal(q); if (!L) return null;
    const A = L.a.restar(L.c), B = L.d.restar(L.b);
    return A.num === 0 || B.num === 0 ? null : siDistinto(resultado([A.dividir(B)]), L.e.resolver());
  } },
  'despejar-restando': { devuelve: 'resultado', ejemplo: '3x = 12 → x = 9', nombre: { es: 'Restar el número que multiplica en vez de dividir', en: 'Subtracting instead of dividing' }, fn: q => {
    const L = lineal(q); if (!L) return null;
    const A = L.a.restar(L.c), B = L.d.restar(L.b);
    return A.num === 0 || A.equals(1) ? null : siDistinto(resultado([B.restar(A)]), L.e.resolver());
  } },
  'despejar-signo': { devuelve: 'resultado', ejemplo: '−3x = 12 → x = 4', nombre: { es: 'Perder el signo del número que multiplica a la x', en: 'Losing the sign of the number in front of x' }, fn: q => {
    const L = lineal(q); if (!L) return null;
    const A = L.a.restar(L.c), B = L.d.restar(L.b);
    return A.num >= 0 || B.num === 0 ? null : siDistinto(resultado([B.dividir(A.opuesta())]), L.e.resolver());
  } },
  'parentesis-solo-primero': { devuelve: 'resultado', ejemplo: '3(x + 2) = 12 → 3x + 2 = 12', nombre: { es: 'Multiplicar solo el primer término del paréntesis', en: 'Multiplying only the first term in the bracket' }, fn: q => errorEnEcuacion(q, 'distributiva') },
  'menos-parentesis-solo-primero': { devuelve: 'resultado', ejemplo: '5 − (x − 2) = 1 → 5 − x − 2 = 1', nombre: { es: 'El menos delante del paréntesis solo cambia el primer signo', en: 'The minus before the bracket only changes the first sign' }, fn: q => errorEnEcuacion(q, 'menos') },
  'mcm-solo-al-primero': { devuelve: 'resultado', ejemplo: '(x + 1)/2 = … (por 6) → 3x + 1', nombre: { es: 'Al quitar denominadores, multiplicar solo el primer término del numerador', en: 'Multiplying only the first term on top when clearing fractions' }, fn: q => errorDenominadores(q, 'mcm-solo-al-primero') },
  'sin-multiplicar-enteros': { devuelve: 'resultado', ejemplo: 'x/2 + 3 = x/3 (por 6) → 3x + 3 = 2x', nombre: { es: 'Al quitar denominadores, no multiplicar los términos sin denominador', en: 'Not multiplying the terms without a fraction' }, fn: q => errorDenominadores(q, 'sin-multiplicar-enteros') },
  'menos-delante-de-fraccion': { devuelve: 'resultado', ejemplo: '− (x − 3)/4 (por 12) → −3x − 9', nombre: { es: 'El menos delante de una fracción solo cambia el primer término', en: 'The minus before a fraction only changes the first term' }, fn: q => errorDenominadores(q, 'menos-fraccion') },
  // Ecuaciones de segundo grado.
  'raiz-solo-positiva': { devuelve: 'resultado', ejemplo: 'x² = 9 → x = 3', nombre: { es: 'Quedarse solo con la raíz positiva', en: 'Keeping only the positive root' }, fn: q => {
    const C = cuadratica(q); if (!C || C.b.num !== 0) return null;
    const r = raizRacional(C.c.opuesta().dividir(C.a));
    return r && r.num !== 0 ? siDistinto(resultado([r]), C.e.resolver()) : null;
  } },
  'raiz-sin-dividir-entre-a': { devuelve: 'resultado', ejemplo: '4x² = 36 → x = ±6', nombre: { es: 'Sacar la raíz sin dividir antes entre el número de x²', en: 'Taking the root before dividing by the number in front of x²' }, fn: q => {
    const C = cuadratica(q); if (!C || C.b.num !== 0 || C.a.equals(1)) return null;
    const k = C.c.opuesta();
    if (k.num < 0) return siDistinto(NINGUNA, C.e.resolver());
    const r = raizRacional(k);
    return r ? siDistinto(resultado([r, r.opuesta()]), C.e.resolver()) : null;
  } },
  'perder-la-solucion-cero': { devuelve: 'resultado', ejemplo: 'x² − 5x = 0 → x = 5', nombre: { es: 'Dividir entre x y perder la solución x = 0', en: 'Dividing by x and losing x = 0' }, fn: q => {
    const C = cuadratica(q); if (!C || C.c.num !== 0 || C.b.num === 0) return null;
    return siDistinto(resultado([C.b.opuesta().dividir(C.a)]), C.e.resolver());
  } },
  'factor-comun-signo': { devuelve: 'resultado', ejemplo: 'x² − 5x = 0 → x = 0, x = −5', nombre: { es: 'El signo de la segunda solución al sacar factor común', en: 'The sign of the second solution after factorising' }, fn: q => {
    const C = cuadratica(q); if (!C || C.c.num !== 0 || C.b.num === 0) return null;
    return siDistinto(resultado([0, C.b.dividir(C.a)]), C.e.resolver());
  } },
  'formula-sin-menos-b': { devuelve: 'resultado', ejemplo: 'x² − 5x + 6 = 0 → x = −2, x = −3', nombre: { es: 'Olvidar el menos de −b en la fórmula', en: 'Forgetting the minus in −b' }, fn: q => {
    const C = cuadratica(q); if (!C || C.b.num === 0) return null;
    const r = conFormula(C.a, C.b, discriminante(C), { menosB: false });
    return r && r.tipo !== 'ninguna' ? siDistinto(r, C.e.resolver()) : null;
  } },
  'formula-entre-a': { devuelve: 'resultado', ejemplo: '2x² − 5x + 2 = 0 → x = 4, x = 1', nombre: { es: 'Dividir entre a en vez de entre 2a', en: 'Dividing by a instead of 2a' }, fn: q => {
    const C = cuadratica(q); if (!C || C.b.num === 0 || C.c.num === 0) return null;
    const r = conFormula(C.a, C.b, discriminante(C), { divisor: C.a });
    return r && r.tipo !== 'ninguna' ? siDistinto(r, C.e.resolver()) : null;
  } },
  'formula-entre-2': { devuelve: 'resultado', ejemplo: '2x² − 5x + 2 = 0 → x = (5 ± 3)/2', nombre: { es: 'Dividir solo entre 2 y no entre 2a', en: 'Dividing by 2 only, not by 2a' }, fn: q => {
    const C = cuadratica(q); if (!C || C.a.equals(1) || C.b.num === 0 || C.c.num === 0) return null;
    const r = conFormula(C.a, C.b, discriminante(C), { divisor: new Fraccion(2, 1) });
    return r && r.tipo !== 'ninguna' ? siDistinto(r, C.e.resolver()) : null;
  } },
  'discriminante-mas-4ac': { devuelve: 'resultado', ejemplo: 'b² + 4ac en lugar de b² − 4ac', nombre: { es: 'Sumar 4ac en el discriminante', en: 'Adding 4ac in the discriminant' }, fn: q => {
    const C = cuadratica(q); if (!C || C.c.num === 0) return null;
    const d = C.b.multiplicar(C.b).sumar(C.a.multiplicar(C.c).multiplicar(4));
    const r = conFormula(C.a, C.b, d);
    return r ? siDistinto(r, C.e.resolver()) : null;
  } },
  // Sistemas: devuelven el par { x, y } equivocado.
  'sustitucion-sin-parentesis': { devuelve: 'par', ejemplo: 'y = 2x + 1 en 3x − 2y = 4 → 3x − 4x + 1 = 4', nombre: { es: 'Sustituir sin paréntesis: el número solo multiplica al primer término', en: 'Substituting without brackets' }, fn: s => sustitucionCon(s, { sinParentesis: true }) },
  'despejar-signo-sistema': { devuelve: 'par', ejemplo: '2x + y = 5 → y = 5 + 2x', nombre: { es: 'Cambiar mal el signo al despejar', en: 'Getting the sign wrong when rearranging' }, fn: s => sustitucionCon(s, { despeje: 'signo' }) },
  'despejar-sin-dividir': { devuelve: 'par', ejemplo: '2x + 3y = 12 → y = 12 − 2x', nombre: { es: 'Despejar sin dividir entre el número de la letra', en: 'Rearranging without dividing by the number in front' }, fn: s => sustitucionCon(s, { despeje: 'sin-dividir' }) },
  'reduccion-sumar-constantes': { devuelve: 'par', ejemplo: 'restar las ecuaciones pero sumar los términos independientes', nombre: { es: 'Al reducir, restar las letras pero sumar los números', en: 'Subtracting the letters but adding the numbers' }, fn: s => reduccionCon(s, 'sumar-constantes') },
  'reduccion-sin-multiplicar-c': { devuelve: 'par', ejemplo: 'multiplicar la ecuación por 3 sin multiplicar el segundo miembro', nombre: { es: 'Multiplicar una ecuación sin multiplicar el número del otro miembro', en: 'Multiplying an equation but not its right-hand side' }, fn: s => reduccionCon(s, 'sin-multiplicar-c') },
});

/** Lo que nunca se corrige como fallo (regla 1). */
export const NO_ES_ERROR = Object.freeze({
  'otro-orden': 'Escribir los términos en otro orden: 1 − 2x + 3x² es 3x² − 2x + 1.',
  'sin-desarrollar': 'Dejar una expresión equivalente sin desarrollar cuando no se pide desarrollar: 2(x + 3) = 2x + 6.',
  'diferencia-al-reves': '(x − 3)² y (3 − x)² son iguales.',
  'factor-con-menos': 'Sacar el factor común con signo menos: −2x(−3x + 2) = 2x(3x − 2).',
  'abc-opuestos': 'Pasarlo todo al otro miembro: a, b y c cambiados de signo describen la misma ecuación.',
  'soluciones-en-otro-orden': 'Dar las soluciones en otro orden: {−2, 1} = {1, −2}.',
  'fraccion-sin-simplificar': 'Dar una solución como fracción sin simplificar o como decimal exacto: 6/4 = 3/2 = 1,5.',
});

/** ¿La misma respuesta? Polinomios por coeficientes, soluciones por conjunto, pares por valor, factorizaciones por producto y factor salvo el signo. */
export function mismaRespuesta(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return a === b;
  if (esResultado(a) || esResultado(b)) return esResultado(a) && esResultado(b) && mismoResultado(a, b);
  if (a && typeof a === 'object' && 'factor' in a) {
    if (!(b && typeof b === 'object' && 'factor' in b)) return false;
    const fa = polinomio(a.factor), fb = polinomio(b.factor);
    return fa.multiplicar(a.cociente).equals(fb.multiplicar(b.cociente)) && (fa.equals(fb) || fa.equals(fb.opuesto()));
  }
  if (a instanceof Polinomio || b instanceof Polinomio || typeof a === 'string' || typeof b === 'string') {
    try { return polinomio(a).equals(polinomio(b)); } catch { return false; }
  }
  if (a instanceof Fraccion || Number.isInteger(a)) { try { return Q(a).equals(Q(b)); } catch { return false; } }
  if (typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
    return ka.join() === kb.join() && ka.every(k => Q(a[k]).equals(Q(b[k])));
  }
  return false;
}

/** Los distractores que sirven: sin null, sin lo que valga lo mismo que la correcta o que `validas`, sin repetidos. */
export function distractores(candidatos, correcta, { validas = [] } = {}) {
  const vistos = [correcta, ...validas];
  const salida = [];
  for (const [id, ...args] of candidatos) {
    const e = ERRORES_TIPICOS[id];
    if (!e) throw new ErrorPolinomios('error-desconocido', `Error típico desconocido: ${id}`);
    const valor = e.fn(...args);
    if (valor === null || valor === undefined) continue;
    if (vistos.some(v => mismaRespuesta(v, valor))) continue;
    vistos.push(valor);
    salida.push({ valor, error: id });
  }
  return salida;
}

/** ¿Hay en la lista dos respuestas iguales? */
export function hayEquivalentes(lista) {
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (mismaRespuesta(lista[i], lista[j])) return true;
  return false;
}

// ─── Figuras ───────────────────────────────────────────────────────────────────

const ANCHO_VB = 360;
const FUENTE = 15;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Ancho aproximado de un rótulo (px del viewBox): para que no se salga ni se pise. */
export const anchoTexto = (s, f = FUENTE) => [...String(s)].reduce((a, c) => a + (/[²³⁴⁵⁶⁷⁸⁹¹⁰]/.test(c) ? 0.45 : /[ijl1().,· ]/.test(c) ? 0.35 : /[mw−+=]/.test(c) ? 0.75 : 0.6), 0) * f;

function cerrarFigura({ ancho, alto, cuerpo, alts, idioma, anchoMax, oculto, alt }) {
  const textos = alt ?? alts;
  const a = textos[idioma] ?? textos.es;
  for (const o of oculto ?? []) {
    for (const t of Object.values(textos)) if (t.includes(o)) throw new ErrorPolinomios('alt-da-respuesta', `El texto alternativo contiene «${o}»`);
  }
  const vb = `0 0 ${ANCHO_VB} ${Math.ceil(alto)}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${esc(a)}" style="width:100%;max-width:${anchoMax}px;height:auto;display:block" font-family="system-ui, sans-serif" font-size="${FUENTE}">${cuerpo}</svg>`;
  void ancho;
  return { svg, alt: a, alts: textos, viewBox: vb };
}

/** Los términos de un factor en el orden escrito: «x + 3» → [x, 3]; un Polinomio, en su orden. */
function terminosEscritos(f) {
  if (f instanceof Polinomio) return f.monomios();
  if (typeof f === 'string') {
    const r = leerExpresion(f);
    if (!r.ok) throw new ErrorPolinomios(r.motivo, `«${f}»: ${r.mensaje.es}`);
    const ts = sumandos(quitarParentesis(r.ast)).map(t => valorAst(t.e).porNumero(t.signo));
    if (ts.some(t => !t.esMonomio())) throw new ErrorPolinomios('no-monomio', `«${f}»: cada sumando tiene que ser un monomio`);
    return ts;
  }
  if (Array.isArray(f)) return f.map(polinomio);
  return polinomio(f).monomios();
}

/** El modelo de áreas de un producto (ver la cabecera). */
export function modeloDeAreas({ filas, columnas, aEscala = null, longitudLetra = null, ocultar = [], rotularCeldas = true, rotularLados = true, idioma = 'es', anchoMax = 360, oculto = [], alt = null } = {}) {
  const F = terminosEscritos(filas), Cs = terminosEscritos(columnas);
  if (!F.length || !Cs.length || F.length > 4 || Cs.length > 4) throw new ErrorPolinomios('terminos', 'Cada factor, de 1 a 4 términos');
  if (F.some(t => t.esCero()) || Cs.some(t => t.esCero())) throw new ErrorPolinomios('terminos', 'Un término no puede ser 0');
  for (const [i, j] of ocultar) if (!(i >= 0 && i < F.length && j >= 0 && j < Cs.length)) throw new ErrorPolinomios('ocultar', `No hay celda [${i}, ${j}]`);
  const medible = t => { const [m] = t.terminos(); return m.coef.num > 0 && m.coef.den === 1 && m.coef.num <= 10 && gradoT(m) <= 1; };
  const puedeEscala = [...F, ...Cs].every(medible);
  if (aEscala === true && !puedeEscala) throw new ErrorPolinomios('no-a-escala', 'A escala solo con términos positivos de grado 0 o 1');
  // La letra se dibuja más larga que el número mayor (si no, (x + 3)² parece decir que x < 3).
  const constantes = [...F, ...Cs].filter(t => t.esConstante()).map(t => Math.abs(t.coeficientePrincipal().valor()));
  const lLetra = longitudLetra ?? Math.max(2.5, 1.25 * Math.max(0, ...constantes));
  const largo = t => { const [m] = t.terminos(); return m.coef.num * (gradoT(m) ? lLetra : 1); };
  const texto = p => monomioATexto(p);
  const celdas = F.map(f => Cs.map(c => f.multiplicar(c)));
  const izq = rotularLados ? Math.max(...F.map(f => anchoTexto(texto(f)))) + 12 : 8;
  const arriba = rotularLados ? FUENTE + 12 : 8;
  const disponible = ANCHO_VB - izq - 8;

  const intentar = escala => {
    const anchos = Cs.map(c => (escala ? largo(c) : 1)), altos = F.map(f => (escala ? largo(f) : 1));
    const W = anchos.reduce((a, b) => a + b), H = altos.reduce((a, b) => a + b);
    const s = escala ? Math.min(disponible / W, 300 / H) : Math.min(disponible / W, 110);
    const anchoC = anchos.map(a => a * s), altoC = escala ? altos.map(a => a * s) : altos.map(() => Math.min(64, 300 / F.length));
    const cajas = [];
    let y = arriba;
    for (let i = 0; i < F.length; i++) {
      let x = izq;
      for (let j = 0; j < Cs.length; j++) {
        const oc = ocultar.some(([a, b]) => a === i && b === j);
        const t = oc ? '?' : rotularCeldas ? texto(celdas[i][j]) : '';
        if (t && (anchoTexto(t) + 6 > anchoC[j] || FUENTE + 4 > altoC[i])) return null;
        cajas.push({ i, j, x, y, ancho: anchoC[j], alto: altoC[i], texto: t, oculta: oc, valor: celdas[i][j] });
        x += anchoC[j];
      }
      y += altoC[i];
    }
    if (rotularLados && Cs.some((c, j) => anchoTexto(texto(c)) + 4 > anchoC[j])) return null;
    if (rotularLados && altoC.some(h => FUENTE > h + 2)) return null;
    return { cajas, anchoC, altoC, s, alto: y + 8 };
  };
  let escala = aEscala ?? puedeEscala;
  let r = intentar(escala);
  if (!r && escala && aEscala === null) { escala = false; r = intentar(false); }
  if (!r) throw new ErrorPolinomios('no-cabe', 'Los rótulos no caben en las celdas');
  if (escala) {
    // Lo dibujado tiene que corresponder con lo rotulado: cada lado, proporcional a su término.
    const k0 = r.anchoC[0] / largo(Cs[0]);
    Cs.forEach((c, j) => { if (Math.abs(r.anchoC[j] / largo(c) - k0) > 1e-9) throw new ErrorPolinomios('escala', 'Lados sin escala'); });
    F.forEach((f, i) => { if (Math.abs(r.altoC[i] / largo(f) - k0) > 1e-9) throw new ErrorPolinomios('escala', 'Lados sin escala'); });
  }
  const rotulos = [];
  let cuerpo = '';
  for (const c of r.cajas) {
    cuerpo += `<rect class="celda" x="${c.x.toFixed(2)}" y="${c.y.toFixed(2)}" width="${c.ancho.toFixed(2)}" height="${c.alto.toFixed(2)}" fill="${c.oculta ? '#fff6d6' : '#eaf2fb'}" stroke="#1f3b57" stroke-width="1.5"/>`;
    if (c.texto) {
      const cx = c.x + c.ancho / 2, cy = c.y + c.alto / 2 + FUENTE * 0.35;
      cuerpo += `<text x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" text-anchor="middle" fill="#13293d">${esc(c.texto)}</text>`;
      rotulos.push({ x: cx - anchoTexto(c.texto) / 2, y: cy - FUENTE, ancho: anchoTexto(c.texto), alto: FUENTE, texto: c.texto });
    }
  }
  if (rotularLados) {
    let x = izq;
    Cs.forEach((c, j) => {
      const t = texto(c), cx = x + r.anchoC[j] / 2;
      cuerpo += `<text x="${cx.toFixed(2)}" y="${(arriba - 7).toFixed(2)}" text-anchor="middle" font-weight="600" fill="#7a2e0e">${esc(t)}</text>`;
      rotulos.push({ x: cx - anchoTexto(t) / 2, y: arriba - 7 - FUENTE, ancho: anchoTexto(t), alto: FUENTE, texto: t });
      x += r.anchoC[j];
    });
    let y = arriba;
    F.forEach((f, i) => {
      const t = texto(f), cy = y + r.altoC[i] / 2 + FUENTE * 0.35;
      cuerpo += `<text x="${(izq - 6).toFixed(2)}" y="${cy.toFixed(2)}" text-anchor="end" font-weight="600" fill="#7a2e0e">${esc(t)}</text>`;
      rotulos.push({ x: izq - 6 - anchoTexto(t), y: cy - FUENTE, ancho: anchoTexto(t), alto: FUENTE, texto: t });
      y += r.altoC[i];
    });
  }
  const mismo = F.length === Cs.length && F.every((f, i) => f.equals(Cs[i]));
  const ladoF = F.map(texto).join(' + ').replaceAll(`+ ${MENOS}`, `${MENOS} `), ladoC = Cs.map(texto).join(' + ').replaceAll(`+ ${MENOS}`, `${MENOS} `);
  const n = F.length * Cs.length;
  const conLetra = escala && [...F, ...Cs].some(t => !t.esConstante());
  const figEs = mismo && escala ? 'Un cuadrado partido' : escala ? 'Un rectángulo partido' : 'Una tabla partida';
  const figEn = mismo && escala ? 'A square' : escala ? 'A rectangle' : 'A table';
  const alts = {
    es: `${figEs} en ${n} partes. Arriba: ${ladoC}. A la izquierda: ${ladoF}.${rotularCeldas ? ' Cada parte lleva su producto' : ''}${ocultar.length ? `; ${ocultar.length === 1 ? 'una parte tiene' : `${ocultar.length} partes tienen`} un signo de interrogación` : ''}${rotularCeldas || ocultar.length ? '.' : ''}${conLetra ? ' Los lados con letra no están a escala.' : ''}`,
    en: `${figEn} split into ${n} parts. Along the top: ${ladoC}. Down the left: ${ladoF}.${rotularCeldas ? ' Each part shows its product' : ''}${ocultar.length ? `; ${ocultar.length === 1 ? 'one part has' : `${ocultar.length} parts have`} a question mark` : ''}${rotularCeldas || ocultar.length ? '.' : ''}${conLetra ? ' The sides with a letter are not to scale.' : ''}`,
  };
  const fig = cerrarFigura({ ancho: ANCHO_VB, alto: r.alto, cuerpo, alts, idioma, anchoMax, oculto, alt });
  const producto = F.reduce((a, f) => a.sumar(f), P0).multiplicar(Cs.reduce((a, c) => a.sumar(c), P0));
  return { ...fig, datos: { filas: F, columnas: Cs, celdas, producto, aEscala: escala, longitudLetra: escala ? lLetra : null }, celdas: r.cajas, rotulos, escala: r.s };
}

/** Un patrón lineal de cuadrados: la figura n tiene a·n + b (ver la cabecera). */
export function patron({ a, b = 0, figuras = [1, 2, 3, 4], resaltar = true, idioma = 'es', anchoMax = 360, oculto = [], alt = null } = {}) {
  if (!Number.isInteger(a) || a < 1 || a > 4) throw new ErrorPolinomios('patron', 'a, de 1 a 4');
  if (!Number.isInteger(b) || b < 0 || b > 5) throw new ErrorPolinomios('patron', 'b, de 0 a 5');
  if (!figuras.length || figuras.length > 5 || figuras.some(n => !Number.isInteger(n) || n < 1 || n > 8)) throw new ErrorPolinomios('patron', 'De 1 a 5 figuras, cada una de 1 a 8');
  const etiqueta = n => (idioma === 'en' ? `Fig. ${n}` : `Fig. ${n}`);
  const fuente = 13;
  let lado = 0, huecos = 0;
  for (let c = 36; c >= 10; c--) {
    const slots = figuras.map(n => Math.max(n * c, anchoTexto(etiqueta(n), fuente) + 4));
    const total = slots.reduce((s, x) => s + x, 0) + 14 * (figuras.length - 1);
    if (total <= ANCHO_VB - 16 && (a + b) * c <= 220) { lado = c; huecos = (ANCHO_VB - total) / 2; break; }
  }
  if (!lado) throw new ErrorPolinomios('no-cabe', 'El patrón no cabe a 375 px');
  const alto = (a + b) * lado + 8 + fuente + 10;
  let x = huecos, cuerpo = '';
  const cuadrados = [], rotulos = [];
  for (const n of figuras) {
    const slot = Math.max(n * lado, anchoTexto(etiqueta(n), fuente) + 4);
    const x0 = x + (slot - n * lado) / 2, base = 8 + (a + b) * lado;
    let cuenta = 0;
    cuerpo += `<g class="figura" data-n="${n}">`;
    for (let fila = 0; fila < a; fila++) for (let col = 0; col < n; col++) {
      cuerpo += `<rect class="cuadro" x="${(x0 + col * lado).toFixed(2)}" y="${(base - (fila + 1) * lado).toFixed(2)}" width="${lado}" height="${lado}" fill="#9cc3e6" stroke="#1f3b57" stroke-width="1.5"/>`;
      cuenta++;
    }
    for (let k = 0; k < b; k++) {
      cuerpo += `<rect class="cuadro" x="${x0.toFixed(2)}" y="${(base - (a + k + 1) * lado).toFixed(2)}" width="${lado}" height="${lado}" fill="${resaltar ? '#f2c36b' : '#9cc3e6'}" stroke="#1f3b57" stroke-width="1.5"/>`;
      cuenta++;
    }
    cuerpo += '</g>';
    const cx = x + slot / 2, ty = base + fuente + 6;
    cuerpo += `<text x="${cx.toFixed(2)}" y="${ty.toFixed(2)}" text-anchor="middle" font-size="${fuente}" fill="#13293d">${esc(etiqueta(n))}</text>`;
    rotulos.push({ x: cx - anchoTexto(etiqueta(n), fuente) / 2, y: ty - fuente, ancho: anchoTexto(etiqueta(n), fuente), alto: fuente, texto: etiqueta(n) });
    if (cuenta !== a * n + b) throw new ErrorPolinomios('patron', 'Lo dibujado no es a·n + b');
    cuadrados.push(cuenta);
    x += slot + 14;
  }
  const alts = {
    es: `${figuras.length} figuras hechas con cuadrados, una al lado de otra. ${figuras.map((n, i) => `${i ? 'la' : 'La'} figura ${n} tiene ${cuadrados[i]} cuadrados`).join('; ')}.`,
    en: `${figuras.length} figures made of squares, side by side. ${figuras.map((n, i) => `Figure ${n} has ${cuadrados[i]} squares`).join('; ')}.`,
  };
  const fig = cerrarFigura({ ancho: ANCHO_VB, alto, cuerpo, alts, idioma, anchoMax, oculto, alt });
  return { ...fig, datos: { a, b, figuras: [...figuras], cuadrados, terminoGeneral: new Polinomio([{ coef: a, exps: { n: 1 } }, { coef: b, exps: {} }]) }, rotulos, lado };
}

// ─── Huella ────────────────────────────────────────────────────────────────────

/** FNV-1a de 32 bits en base 36, la de `proporcion.js`. */
export const huella = huellaFnv;

function claveValor(v) {
  if (v === null || v === undefined) return 'x';
  if (typeof v === 'string' || typeof v === 'boolean') return String(v);
  if (v instanceof Polinomio) return `P:${v.clave()}`;
  if (v instanceof Ecuacion) return `E:${v.clave()}`;
  if (v instanceof Sistema) return `S:${v.clave()}`;
  if (v instanceof Fraccion || Number.isInteger(v)) { const q = Q(v); return `${q.num}/${q.den}`; }
  if (esResultado(v)) return `R:${claveR(v)}`;
  if (Array.isArray(v)) return `[${v.map(claveValor).join(',')}]`;
  if (typeof v === 'object') return `{${Object.keys(v).sort().map(k => `${k}=${claveValor(v[k])}`).join(',')}}`;
  return String(v);
}

/** El caso normalizado por valor (ver la cabecera). Una lista de primer nivel se ordena (es un conjunto). */
export function normalizarCaso(tipo, datos) {
  if (Array.isArray(datos)) return `${tipo}|${datos.map(claveValor).sort().join('|')}`;
  if (datos instanceof Polinomio || datos instanceof Ecuacion || datos instanceof Sistema || datos instanceof Fraccion || typeof datos !== 'object' || datos === null) return `${tipo}|${claveValor(datos)}`;
  return `${tipo}|${Object.keys(datos).sort().map(k => `${k}=${claveValor(datos[k])}`).join('|')}`;
}
export const huellaCaso = (tipo, datos) => huella(normalizarCaso(tipo, datos));
