// «Cuenta los ejes» (PU2, tarea 268), unidad 8: la lógica de los tres ejercicios (U8-6C-03).
//   1. ¿Cuántos ejes tiene?       una figura y cuatro números (o «infinitos»)
//   2. ¿Es un eje de simetría?    una figura con una recta de trazos; sí o no
//   3. ¿Cuáles tienen eje?        cuatro figuras o letras; se marcan todas las que cumplen
// Los ejes se calculan con `ejesDeSimetria` de la base (reflejando vértices exactos), nunca se copian de una
// tabla. Los ítems son JSON plano; las figuras las dibuja `figuraEjes`, `circulo` y `letra` de `geometria.js`.
import {
  verticesDe, ejesDeSimetria, figuraEjes, NOMBRES_CUADRILATERO, LETRAS_PALO, huellaCaso,
} from '../_comun/geometria.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const INFINITOS = 'inf';
export const huellaDe = (ej, caso) => huellaCaso('cuenta-ejes', { ej, caso });
export const esReservado = (ej, caso) => CASOS_HOJA.some(([e, c]) => e === ej && c === caso) || HUELLAS_EXAMEN.has(huellaDe(ej, caso));

// ─── Las figuras ───────────────────────────────────────────────────────────────

/** Un tipo por clase de figura. `grupo` es el nombre que ve el alumno: dos figuras con el mismo grupo no salen juntas. */
export const TIPOS = Object.freeze({
  rectangulo: { grupo: 'rectangulo', es: 'rectángulo', en: 'rectangle' },
  cuadrado: { grupo: 'cuadrado', es: 'cuadrado', en: 'square' },
  rombo: { grupo: 'rombo', es: 'rombo', en: 'rhombus' },
  romboide: { grupo: 'romboide', es: 'romboide', en: 'rhomboid' },
  trapecio: { grupo: 'trapecio-isosceles', es: 'trapecio isósceles', en: 'isosceles trapezium' },
  'trapecio-tumbado': { grupo: 'trapecio-isosceles', es: 'trapecio isósceles', en: 'isosceles trapezium' },
  'trapecio-rectangulo': { grupo: 'trapecio-rectangulo', es: 'trapecio rectángulo', en: 'right trapezium' },
  'trapecio-escaleno': { grupo: 'trapecio-escaleno', es: 'trapecio escaleno', en: 'scalene trapezium' },
  equilatero: { grupo: 'equilatero', es: 'triángulo equilátero', en: 'equilateral triangle' },
  isosceles: { grupo: 'isosceles', es: 'triángulo isósceles', en: 'isosceles triangle' },
  'isosceles-tumbado': { grupo: 'isosceles', es: 'triángulo isósceles', en: 'isosceles triangle' },
  escaleno: { grupo: 'escaleno', es: 'triángulo escaleno', en: 'scalene triangle' },
  regular: { grupo: 'regular', es: 'polígono regular', en: 'regular polygon' },
  circulo: { grupo: 'circulo', es: 'círculo', en: 'circle' },
  letra: { grupo: 'letra', es: 'letra', en: 'letter' },
});
const NOMBRE_REGULAR = Object.freeze({
  3: { es: 'triángulo equilátero', en: 'equilateral triangle' }, 5: { es: 'pentágono regular', en: 'regular pentagon' },
  6: { es: 'hexágono regular', en: 'regular hexagon' }, 8: { es: 'octógono regular', en: 'regular octagon' },
});
export const nombreFig = (f, idioma) => (f.tipo === 'regular' ? NOMBRE_REGULAR[f.n][idioma]
  : f.tipo === 'letra' ? `${idioma === 'es' ? 'letra' : 'letter'} ${f.le}` : TIPOS[f.tipo][idioma]);
export const grupoFig = f => (f.tipo === 'regular' ? `regular${f.n}` : f.tipo === 'letra' ? `letra-${f.le}` : TIPOS[f.tipo].grupo);

/** Identificador del ítem de una figura: tipo y medidas (el giro no cuenta: la misma figura girada es la misma). */
export function idFig(f) {
  switch (f.tipo) {
    case 'rectangulo': return `rectangulo:${f.base}x${f.altura}`;
    case 'cuadrado': return `cuadrado:${f.lado}`;
    case 'rombo': return `rombo:${f.D}x${f.d}`;
    case 'romboide': return `romboide:${f.base}x${f.altura}+${f.desp}`;
    case 'trapecio': case 'trapecio-tumbado': case 'trapecio-rectangulo': return `${f.tipo}:${f.B}-${f.b}x${f.altura}`;
    case 'trapecio-escaleno': return `${f.tipo}:${f.B}-${f.b}x${f.altura}+${f.desp}`;
    case 'isosceles': case 'isosceles-tumbado': return `${f.tipo}:${f.base}x${f.altura}`;
    case 'escaleno': return `escaleno:${f.v.map(p => p.join(',')).join(';')}`;
    case 'regular': return `regular:${f.n}`;
    case 'letra': return `letra:${f.le}`;
    default: return f.tipo;
  }
}

/** Vértices exactos de un polígono con medidas (null en el regular, el círculo y las letras). */
export function verticesFig(f) {
  switch (f.tipo) {
    case 'rectangulo': return verticesDe('rectangulo', { base: f.base, altura: f.altura });
    case 'cuadrado': return verticesDe('cuadrado', { lado: f.lado });
    case 'rombo': return verticesDe('rombo', { D: f.D, d: f.d });
    case 'romboide': return verticesDe('romboide', { base: f.base, altura: f.altura, desp: f.desp });
    case 'trapecio': return verticesDe('trapecio_isosceles', { B: f.B, b: f.b, altura: f.altura });
    case 'trapecio-tumbado': return verticesDe('trapecio_isosceles', { B: f.B, b: f.b, altura: f.altura }).map(([x, y]) => [y, x]);
    case 'trapecio-rectangulo': return verticesDe('trapecio_rectangulo', { B: f.B, b: f.b, altura: f.altura });
    case 'trapecio-escaleno': return verticesDe('trapecio_escaleno', { B: f.B, b: f.b, altura: f.altura, desp: f.desp });
    case 'isosceles': return [[0, 0], [f.base, 0], [f.base / 2, f.altura]];
    case 'isosceles-tumbado': return [[0, 0], [0, f.base], [f.altura, f.base / 2]];
    case 'escaleno': return f.v;
    default: return null;
  }
}
const aEjes = f => {
  if (f.tipo === 'regular') return { regular: f.n };
  if (f.tipo === 'equilatero') return { regular: 3 };
  if (f.tipo === 'circulo') return { circulo: true };
  if (f.tipo === 'letra') return { letra: f.le };
  return verticesFig(f);
};
/** Los ejes de la figura tal como se dibuja (sin girar), calculados por la base. */
export const ejesFig = f => ejesDeSimetria(aEjes(f));
export const numeroEjes = f => { const n = ejesFig(f).numero; return n === Infinity ? INFINITOS : n; };
/** ¿Tiene la figura, tal como está dibujada (giro 0), un eje vertical? Los regulares y el círculo, sí. */
export const tieneVertical = f => (f.tipo === 'regular' || f.tipo === 'equilatero' || f.tipo === 'circulo' ? true
  : ejesFig(f).ejes.some(e => e.orientacion === 'vertical'));
/** Lo que puede decir de sus ejes: 'vertical' (tiene uno), 'solo-horizontal' o 'ninguno'. */
export const clasificarVertical = f => (tieneVertical(f) ? 'vertical' : numeroEjes(f) === 0 ? 'ninguno' : 'solo-horizontal');

/** La llamada a `figuraEjes` de una figura con medidas: { vertices } o { regular }. */
export function paraFiguraEjes(f) {
  if (f.tipo === 'regular') return { regular: f.n };
  if (f.tipo === 'equilatero') return { regular: 3 };
  return { vertices: verticesFig(f) };
}

// ─── Creación de figuras ───────────────────────────────────────────────────────

const LETRAS_UNO = Object.freeze(Object.keys(LETRAS_PALO).filter(l => ejesFig({ tipo: 'letra', le: l }).numero === 1));
const LETRAS_HOR = Object.freeze(['B', 'C', 'D', 'E', 'K']);
const LETRAS_VERT = Object.freeze(['A', 'M', 'T', 'U', 'V', 'W', 'Y']);
export const LETRAS_CON_EJE = Object.freeze(Object.keys(LETRAS_PALO).filter(l => ejesFig({ tipo: 'letra', le: l }).numero > 0));
export const LETRAS_SIN_EJE = Object.freeze(Object.keys(LETRAS_PALO).filter(l => ejesFig({ tipo: 'letra', le: l }).numero === 0));
export const LETRAS_DOS = Object.freeze(['H', 'I', 'O', 'X']);
export const TODAS_LETRAS = Object.freeze(Object.keys(LETRAS_PALO));
export { LETRAS_VERT, LETRAS_HOR, LETRAS_UNO };

const mismaLong = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
function crearEscaleno(rng) {
  for (let i = 0; i < 200; i++) {
    const b = rng.entero(5, 8), x = rng.entero(0, 3), y = rng.entero(3, 5);
    const v = [[0, 0], [b, 0], [x, y]];
    const l = [mismaLong(v[0], v[1]), mismaLong(v[1], v[2]), mismaLong(v[2], v[0])];
    if (new Set(l).size === 3 && ejesDeSimetria(v).numero === 0) return { tipo: 'escaleno', v };
  }
  return { tipo: 'escaleno', v: [[0, 0], [6, 0], [1, 4]] };
}

/** Una figura del tipo pedido, con medidas al azar: lados claramente distintos, ángulos claramente no rectos. */
export function crearFig(tipo, rng) {
  switch (tipo) {
    case 'rectangulo': {
      for (;;) { const base = rng.entero(4, 8), altura = rng.entero(2, 5); if (base / altura >= 1.3) return { tipo, base, altura }; }
    }
    case 'cuadrado': return { tipo, lado: rng.entero(3, 6) };
    case 'rombo': {
      for (;;) { const D = rng.elegir([4, 6, 8]), d = rng.elegir([2, 4, 6]); if (D / d >= 1.3) return { tipo, D, d }; }
    }
    case 'romboide': {
      for (;;) {
        const base = rng.entero(5, 7), altura = rng.entero(2, 4), desp = rng.entero(1, 2);
        const lado2 = desp * desp + altura * altura;
        if (lado2 !== base * base && Math.atan2(altura, desp) * 180 / Math.PI <= 70) return { tipo, base, altura, desp };
      }
    }
    case 'trapecio': case 'trapecio-tumbado': {
      const b = rng.elegir([2, 4]), B = b + rng.elegir([2, 4]);
      return { tipo, B, b, altura: rng.entero(2, 4) };
    }
    case 'trapecio-rectangulo': { const b = rng.entero(2, 3), B = b + rng.entero(2, 3); return { tipo, B, b, altura: rng.entero(2, 4) }; }
    case 'trapecio-escaleno': {
      for (;;) {
        const b = rng.entero(2, 3), B = b + rng.entero(2, 4), desp = rng.elegir([0.5, 1, 1.5]);
        if (desp !== (B - b) / 2) return { tipo, B, b, altura: rng.entero(2, 4), desp };
      }
    }
    case 'equilatero': return { tipo };
    case 'isosceles': case 'isosceles-tumbado': return { tipo, base: rng.elegir([4, 6, 8]), altura: rng.entero(3, 6) };
    case 'escaleno': return crearEscaleno(rng);
    case 'circulo': return { tipo };
    default: throw new Error(`cuenta-ejes: figura «${tipo}» desconocida`);
  }
}
export const regular = n => ({ tipo: 'regular', n });
export const letraFig = le => ({ tipo: 'letra', le });

// ─── Errores con nombre ────────────────────────────────────────────────────────

export const ERRORES = Object.freeze([
  'contar-diagonales-rectangulo', 'olvidar-diagonales-cuadrado', 'ejes-en-el-romboide', 'lados-por-ejes', 'la-mitad',
  'contar-dos-veces', 'n-menos-o-mas-uno', 'solo-uno', 'ninguno-por-alguno', 'ejes-a-ojo', 'numero-finito-en-el-circulo',
  'infinitos-por-muchos-lados',
]);
const lados = f => ({ rectangulo: 4, cuadrado: 4, rombo: 4, romboide: 4, trapecio: 4, 'trapecio-tumbado': 4, 'trapecio-rectangulo': 4,
  'trapecio-escaleno': 4, equilatero: 3, isosceles: 3, 'isosceles-tumbado': 3, escaleno: 3, regular: f.n }[f.tipo] ?? null);

/** Candidatos [valor, error] de una figura: primero los propios de ella, después los generales. */
function candidatos(f, n) {
  const propios = [];
  const generales = [];
  if (f.tipo === 'rectangulo') propios.push([4, 'contar-diagonales-rectangulo']);
  if (f.tipo === 'cuadrado') propios.push([2, 'olvidar-diagonales-cuadrado']);
  if (f.tipo === 'romboide') propios.push([2, 'ejes-en-el-romboide']);
  if (f.tipo === 'circulo') for (const v of [1, 2, 4, 8]) propios.push([v, 'numero-finito-en-el-circulo']);
  const l = lados(f);
  if (l !== null && l !== n) propios.push([l, 'lados-por-ejes']);
  if (f.tipo === 'regular' && n % 2 === 0) propios.push([n / 2, 'la-mitad']);
  if (f.tipo === 'regular') propios.push([2 * n, 'contar-dos-veces']);
  if (f.tipo === 'regular' && n === 8) propios.push([INFINITOS, 'infinitos-por-muchos-lados']);
  if (n !== INFINITOS) {
    generales.push([n + 1, 'n-menos-o-mas-uno']);
    if (n - 1 >= 0) generales.push([n - 1, 'n-menos-o-mas-uno']);
    if (n > 0) generales.push([0, 'ninguno-por-alguno']);
    if (n > 1) generales.push([1, 'solo-uno']);
    if (n === 0) generales.push([1, 'solo-uno']);
    generales.push([2, 'ejes-a-ojo'], [3, 'ejes-a-ojo']);
  }
  return { propios, generales };
}

export function opcionesUno(f, n, rng) {
  const { propios, generales } = candidatos(f, n);
  const vistos = new Set([n]);
  const falsas = [];
  for (const [v, e] of [...rng.barajar(propios), ...rng.barajar(generales)]) {
    if (vistos.has(v)) continue;
    vistos.add(v);
    falsas.push({ valor: v, error: e });
    if (falsas.length === 3) break;
  }
  const todas = [...falsas, { valor: n, error: null }].sort((a, b) => (a.valor === INFINITOS ? 1 : b.valor === INFINITOS ? -1 : a.valor - b.valor));
  return todas;
}

// ─── Ejercicio 1: ¿Cuántos ejes tiene? ─────────────────────────────────────────

const CUADRILATEROS = Object.freeze([['rectangulo', 5], ['cuadrado', 3], ['rombo', 5], ['romboide', 4], ['trapecio', 3]]);
const TRIANGULOS = Object.freeze(['equilatero', 'isosceles', 'escaleno']);
const REGULARES = Object.freeze([5, 6, 8]);

function elegirPonderado(rng, lista) {
  const total = lista.reduce((s, [, p]) => s + p, 0);
  let r = rng.azar() * total;
  for (const [x, p] of lista) { r -= p; if (r < 0) return x; }
  return lista[0][0];
}
const GIROS = Object.freeze([0, 0, 15, 30, 45, 60, 90, 120, 150, 200, 250, 300]);

export const casoUno = it => idFig(it.fig);
export const claveUno = casoUno;
export function generarUno(rng) {
  for (let i = 0; i < 500; i++) {
    const r = rng.azar();
    let fig;
    if (r < 0.4) fig = crearFig(elegirPonderado(rng, CUADRILATEROS), rng);
    else if (r < 0.6) fig = crearFig(rng.elegir(TRIANGULOS), rng);
    else if (r < 0.8) { const k = rng.entero(0, 3); fig = k === 3 ? { tipo: 'circulo' } : regular(REGULARES[k]); }
    else fig = letraFig(rng.elegir(TODAS_LETRAS));
    if (esReservado(1, casoUno({ fig }))) continue;
    const n = numeroEjes(fig);
    const giro = fig.tipo === 'letra' ? 0 : rng.elegir(GIROS);
    const opciones = opcionesUno(fig, n, rng);
    return { fig, giro, n, opciones: opciones.map(o => o.valor), errores: opciones.map(o => o.error), correcta: opciones.findIndex(o => o.error === null) };
  }
  throw new Error('cuenta-ejes: sin ítem en el ejercicio 1');
}

// ─── Ejercicio 2: ¿Es un eje de simetría? ──────────────────────────────────────

/**
 * Las rectas posibles de una figura: { id, punto, direccion } con coordenadas exactas (enteros o mitades).
 * `si`: son ejes de verdad; `no`: cada una con el error típico que representa.
 */
export function rectasDe(f) {
  const si = [], no = [];
  const R = (id, punto, direccion) => ({ id, punto, direccion });
  switch (f.tipo) {
    case 'rectangulo': {
      const { base: b, altura: h } = f;
      si.push(R('eje-vertical', [b / 2, h / 2], [0, 1]), R('eje-horizontal', [b / 2, h / 2], [1, 0]));
      no.push(R('diagonal-rectangulo', [0, 0], [b, h]), R('diagonal-rectangulo', [b, 0], [-b, h]));
      for (const k of [-1, 1]) no.push(R('paralela-desplazada', [b / 2 + k, h / 2], [0, 1]));
      break;
    }
    case 'cuadrado': {
      const l = f.lado;
      si.push(R('eje-vertical', [l / 2, l / 2], [0, 1]), R('eje-horizontal', [l / 2, l / 2], [1, 0]), R('diagonal-cuadrado', [0, 0], [1, 1]), R('diagonal-cuadrado', [l, 0], [-1, 1]));
      for (const k of [-1, 1]) no.push(R('paralela-desplazada', [l / 2 + k, l / 2], [0, 1]), R('paralela-desplazada', [l / 2, l / 2 + k], [1, 0]));
      break;
    }
    case 'rombo': {
      const { D, d } = f;
      si.push(R('diagonal-rombo', [0, 0], [1, 0]), R('diagonal-rombo', [0, 0], [0, 1]));
      no.push(R('puntos-medios-rombo', [0, 0], [D, d]), R('puntos-medios-rombo', [0, 0], [D, -d]));
      for (const k of [-1, 1]) no.push(R('paralela-desplazada', [k, 0], [0, 1]));
      break;
    }
    case 'romboide': {
      const { base: b, altura: h, desp: s } = f;
      no.push(R('diagonal-romboide', [0, 0], [b + s, h]), R('diagonal-romboide', [b, 0], [s - b, h]),
        R('puntos-medios-romboide', [b / 2, 0], [s, h]), R('puntos-medios-romboide', [s / 2, h / 2], [1, 0]));
      break;
    }
    case 'trapecio': {
      const { B, b, altura: h } = f;
      si.push(R('eje-vertical', [B / 2, 0], [0, 1]));
      no.push(R('diagonal-trapecio', [0, 0], [B + b, 2 * h]), R('diagonal-trapecio', [B, 0], [-(B + b), 2 * h]));
      for (const k of [-1, 1]) no.push(R('paralela-desplazada', [B / 2 + k, 0], [0, 1]));
      break;
    }
    case 'isosceles': {
      const { base: b, altura: h } = f;
      si.push(R('eje-vertical', [b / 2, 0], [0, 1]));
      no.push(R('mediana-isosceles', [0, 0], [3 * b, 2 * h]), R('mediana-isosceles', [b, 0], [-3 * b, 2 * h]));
      for (const k of [-1, 1]) no.push(R('paralela-desplazada', [b / 2 + k, 0], [0, 1]));
      break;
    }
    case 'escaleno': {
      const [A, B, C] = f.v;
      const med = (P, Q, S) => R('mediana-escaleno', P, [Q[0] + S[0] - 2 * P[0], Q[1] + S[1] - 2 * P[1]]);
      no.push(med(A, B, C), med(B, A, C), med(C, A, B));
      break;
    }
    case 'equilatero':
      for (const a of [30, 90, 150]) si.push({ id: 'eje-equilatero', angulo: a });
      break;
    default: throw new Error(`cuenta-ejes: sin rectas para «${f.tipo}»`);
  }
  return { si, no };
}
const FIGURAS_DOS_SI = Object.freeze([['rectangulo', 2], ['cuadrado', 3], ['rombo', 2], ['trapecio', 2], ['isosceles', 2], ['equilatero', 2]]);
const FIGURAS_DOS_NO = Object.freeze([['rectangulo', 2], ['cuadrado', 1], ['rombo', 2], ['romboide', 3], ['trapecio', 2], ['isosceles', 2], ['escaleno', 2]]);

/** La recta como la espera `figuraEjes`: { punto, direccion } o { angulo }. */
export const rectaParaDibujar = r => (r.angulo !== undefined ? { angulo: r.angulo } : { punto: r.punto, direccion: r.direccion });

/** ¿Es la recta un eje? El cálculo exacto de la base (se refleja la figura y se comparan sus lados). */
export function esEjeExacto(fig, r) {
  return figuraEjes({ ...paraFiguraEjes(fig), recta: rectaParaDibujar(r) }).datos.esEje;
}

export const casoDos = it => `${idFig(it.fig)}|${it.recta.id}|${it.recta.angulo ?? it.recta.punto.join(',') + '/' + it.recta.direccion.join(',')}`;
export const claveDos = casoDos;
export function generarDos(rng) {
  for (let i = 0; i < 500; i++) {
    const quiere = rng.azar() < 0.5;
    const fig = crearFig(elegirPonderado(rng, quiere ? FIGURAS_DOS_SI : FIGURAS_DOS_NO), rng);
    const opciones = rectasDe(fig)[quiere ? 'si' : 'no'];
    if (!opciones.length) continue;
    const recta = rng.elegir(opciones);
    const it = { fig, recta, esEje: quiere };
    if (esReservado(2, casoDos(it))) continue;
    if (esEjeExacto(fig, recta) !== quiere) continue;
    return it;
  }
  throw new Error('cuenta-ejes: sin ítem en el ejercicio 2');
}
export const errorDos = it => (it.esEje ? null : it.recta.id);
/** Las respuestas del ejercicio 2: 'si' / 'no'. */
export const respuestaDos = it => (it.esEje ? 'si' : 'no');
export const errorDosElegida = (it, elegida) => (elegida === respuestaDos(it) ? null : (it.esEje ? 'dice-no-a-un-eje' : it.recta.id));

// ─── Ejercicio 3: ¿Cuáles tienen eje? ──────────────────────────────────────────

const FIGS_CON_EJE = Object.freeze(['rectangulo', 'cuadrado', 'rombo', 'trapecio', 'trapecio-tumbado', 'isosceles', 'isosceles-tumbado', 'equilatero', 'regular5', 'regular6', 'circulo']);
const FIGS_SIN_EJE = Object.freeze(['romboide', 'escaleno', 'trapecio-rectangulo', 'trapecio-escaleno']);
const crearPorNombre = (id, rng) => (id.startsWith('regular') ? regular(Number(id.slice(7))) : crearFig(id, rng));

/** `cumple(f, pregunta)`: ¿tiene la figura lo que se pide (ningún giro: tal como está dibujada)? */
export const cumple = (f, pregunta) => (pregunta === 'vertical' ? tieneVertical(f) : numeroEjes(f) !== 0);
export const PREGUNTAS = Object.freeze(['alguno', 'vertical']);

function elegirFiguras(rng, pregunta) {
  const k = rng.entero(1, 3);
  const letras = rng.azar() < 0.5;
  const piezas = [];
  const grupos = new Set();
  const poner = f => { const g = grupoFig(f); if (grupos.has(g)) return false; grupos.add(g); piezas.push(f); return true; };
  if (letras) {
    const si = pregunta === 'vertical' ? [...LETRAS_VERT, ...LETRAS_DOS] : LETRAS_CON_EJE;
    const no = pregunta === 'vertical' ? [...LETRAS_HOR, ...LETRAS_SIN_EJE] : LETRAS_SIN_EJE;
    for (const l of rng.barajar(si).slice(0, k)) poner(letraFig(l));
    for (const l of rng.barajar(no).slice(0, 4 - k)) poner(letraFig(l));
  } else {
    const si = pregunta === 'vertical' ? ['rectangulo', 'cuadrado', 'rombo', 'trapecio', 'isosceles', 'equilatero', 'regular5', 'regular6', 'circulo'] : FIGS_CON_EJE;
    const no = pregunta === 'vertical' ? [...FIGS_SIN_EJE, 'trapecio-tumbado', 'isosceles-tumbado'] : FIGS_SIN_EJE;
    for (const id of rng.barajar(si)) { if (piezas.length >= k) break; poner(crearPorNombre(id, rng)); }
    for (const id of rng.barajar(no)) { if (piezas.length >= 4) break; poner(crearPorNombre(id, rng)); }
    for (const id of rng.barajar(no)) { if (piezas.length >= 4) break; poner(crearPorNombre(id, rng)); }
  }
  return piezas;
}

export const claveTres = it => `${it.pregunta}:${it.figuras.map(idFig).sort().join(',')}`;
export const casoTres = claveTres;
export function generarTres(rng) {
  for (let i = 0; i < 500; i++) {
    const pregunta = rng.azar() < 1 / 3 ? 'vertical' : 'alguno';
    const piezas = elegirFiguras(rng, pregunta);
    if (piezas.length !== 4) continue;
    const buenas = piezas.map(f => cumple(f, pregunta));
    const cuantas = buenas.filter(Boolean).length;
    if (cuantas < 1 || cuantas > 3) continue;
    const orden = rng.barajar([0, 1, 2, 3]);
    const figuras = orden.map(j => piezas[j]);
    // un giro por figura, solo cuando la pregunta no depende de cómo esté puesta
    const giros = figuras.map(f => (pregunta === 'vertical' || f.tipo === 'letra' ? 0 : rng.elegir(GIROS)));
    const it = { pregunta, tipo: figuras[0].tipo === 'letra' ? 'letras' : 'figuras', figuras, giros };
    if (esReservado(3, casoTres(it))) continue;
    return it;
  }
  throw new Error('cuenta-ejes: sin ítem en el ejercicio 3');
}
export const buenasTres = it => it.figuras.map(f => cumple(f, it.pregunta));

/** El error de cada figura marcada o dejada sin marcar mal (null si bien). */
export function erroresTres(it, marcadas) {
  const out = [];
  it.figuras.forEach((f, i) => {
    const buena = cumple(f, it.pregunta);
    const marca = marcadas.includes(i);
    if (marca === buena) return;
    if (marca) out.push(f.tipo === 'romboide' ? 'ejes-en-el-romboide' : it.pregunta === 'vertical' && numeroEjes(f) !== 0 ? 'vertical-por-horizontal' : 'marcar-sin-eje');
    else out.push('olvidar-ejes');
  });
  return out;
}
