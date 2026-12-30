// «¿Hipotenusa o cateto?» (PU2, tarea 262), unidad 8: la lógica de los tres ejercicios.
//   1. Señala la hipotenusa   un triángulo con sus lados rotulados con letras: cuál es la hipotenusa (o «no tiene»)  (U8-3C-01)
//   2. ¿Se suma o se resta?   un triángulo rectángulo con una incógnita: ¿se suman o se restan los cuadrados?       (U8-3A-03)
//   3. Elige el planteamiento una situación con su triángulo: cuál es la ecuación de Pitágoras que la resuelve      (U8-3A-03)
//   4. ¿Llega? ¿Cabe?         una escalera y una ventana, o una caja y una varilla: sobra, justo o no               (U8-3A-02)
// Solo ternas del acta; nunca se calcula una raíz que no sea exacta. Los datos, en décimas enteras (JSON plano);
// las comprobaciones, con Fraccion. Las figuras salen de `geometria.js`.

import {
  TERNAS, contexto, dentroDeCota, generarDatos, trianguloLados, trianguloRectangulo, planteamientoPitagoras,
  ERRORES_TIPICOS, normalizarCaso, huella, ternasDe, rectangulo,
} from '../_comun/geometria.js';
import { fraccion } from '../_comun/fracciones.js';
import { cantidad } from '../_comun/proporcion.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const dec = f => { const t = (f.num * 10) / f.den; if (!Number.isInteger(t)) throw new Error('hipotenusa-o-cateto: dato fuera de las décimas'); return t; };
export const deDec = t => fraccion(t, 10).simplificar();
const cuad = t => t * t;

// ─── Casos reservados (la hoja 3, el examen 3 y el final A) ────────────────────

/**
 * Opción A de Juan Luis (16-12-2026): el caso es lo que se sabe más su contexto. `t` = [cateto, cateto, hipotenusa] en
 * décimas; `incognita` = índice (0, 1 o 2) del lado que se pide, o null si se conocen los tres (ejercicio 1);
 * `ctx` = 'triangulo' (el triángulo suelto) o el id del contexto del ejercicio 3.
 */
export const huellaDe = (t, ctx = 'triangulo', incognita = null) => {
  const d = { a: deDec(t[0]), b: deDec(t[1]), c: deDec(t[2]) };
  if (incognita !== null) d.incognita = ['a', 'b', 'c'][incognita];
  return huella(`${normalizarCaso('pitagoras', d)}|ctx=${ctx}`);
};
export const esReservado = (t, ctx = 'triangulo', incognita = null) => {
  const h = huellaDe(t, ctx, incognita);
  return CASOS_HOJA.has(h) || HUELLAS_EXAMEN.has(h);
};

const TERNAS_DEC = Object.freeze(TERNAS.map(([a, b, c]) => [dec(a), dec(b), dec(c)]));
const ternaLibre = rng => { for (let i = 0; i < 200; i++) { const t = rng.elegir(TERNAS_DEC); if (!esReservado(t, 'triangulo', null)) return t; } throw new Error('hipotenusa-o-cateto: sin ternas libres'); };

// ─── Ejercicio 1: señala la hipotenusa ─────────────────────────────────────────

/** Letras de los lados: ninguna es a, b, c, h ni x (la hipotenusa nunca se llama h; a, b y c son los de la ecuación). */
export const LETRAS = Object.freeze(['m', 'n', 'p', 'q', 'r', 's', 't']);
export const NINGUNO = 'ninguno';
/** Cuántos ítems del ejercicio 1 no son rectángulos (la hipotenusa «no existe»). */
export const PROPORCION_NO_RECTANGULOS = 0.25;
/** Posiciones de los triángulos rectángulos: la hipotenusa abajo; girados 0/90/180/270; en cualquier ángulo. */
export const POSICIONES = Object.freeze(['hip-abajo', 'recto', 'libre']);

/** Un ángulo está a ≥15° de 90° si cos² ≥ 0,067 (cos 75° = 0,2588): con enteros, sin trigonometría. */
export function sinAngulosCasiRectos(l1, l2, l3) {
  const lados = [l1, l2, l3];
  return lados.every((a, i) => {
    const [b, c] = lados.filter((_, j) => j !== i);
    const num = b * b + c * c - a * a;
    return num * num * 1000 >= 67 * (2 * b * c) ** 2;
  });
}

/** Un triángulo sin ángulo recto que se vea claro (lados enteros de 4 a 16, ángulos entre 15° y 75° de 90°, sin ser isósceles raro). */
function ladosNoRectos(rng) {
  for (let i = 0; i < 500; i++) {
    const l = [rng.entero(4, 16), rng.entero(4, 16), rng.entero(4, 16)].sort((x, y) => x - y);
    if (l[0] + l[1] <= l[2] + 2) continue;
    if (!sinAngulosCasiRectos(...l)) continue;
    if (l[0] === l[1] && l[1] === l[2] && rng.azar() < 0.7) continue;
    return l.map(x => x * 10);
  }
  throw new Error('hipotenusa-o-cateto: sin triángulos no rectángulos');
}

/**
 * Ítem: { tipo: 'rect' | 'no', pos, giro, reflejo, t, letras }.
 *   rect: t = [cateto a, cateto b, hipotenusa] (décimas); letras = [letra de a, de b, de c]; la figura da al lado `a` la posición `pos`.
 *   no:   t = sus tres lados en orden creciente; letras = una letra por lado (en el mismo orden).
 * `giro`: 0 con la hipotenusa abajo; 0/90/180/270 en 'recto'; un ángulo cualquiera en 'libre'.
 */
export function generarSenala(rng) {
  const letras = rng.barajar([...LETRAS]).slice(0, 3);
  const reflejo = rng.azar() < 0.5;
  if (rng.azar() < PROPORCION_NO_RECTANGULOS) {
    for (let i = 0; i < 100; i++) {
      const t = ladosNoRectos(rng);
      const giro = rng.elegir([0, 0, 0, 20, 40, 160, 200, 320]);
      const it = { tipo: 'no', pos: 'no', giro, reflejo, t, letras };
      try { figuraSenala(it, 'es'); return it; } catch { /* triángulo que no se lee: otro */ }
    }
    throw new Error('hipotenusa-o-cateto: sin figura no rectangular');
  }
  const t = ternaLibre(rng);
  const pos = rng.elegir(['hip-abajo', 'recto', 'recto', 'libre']);
  const giro = pos === 'hip-abajo' ? 0 : pos === 'recto' ? rng.elegir([0, 90, 180, 270]) : rng.elegir([25, 35, 55, 125, 145, 215, 235, 305, 325, 340]);
  return { tipo: 'rect', pos, giro, reflejo, t, letras };
}

export const claveSenala = it => `${it.tipo}:${[...it.t].sort((x, y) => x - y).join('-')}:${it.letras.join('')}`;

/** La letra buena: la de la hipotenusa, o NINGUNO si el triángulo no es rectángulo. */
export const buenaSenala = it => (it.tipo === 'rect' ? it.letras[2] : NINGUNO);

/** Las letras del ítem en orden alfabético y la opción «ninguno» al final. */
export const opcionesSenala = it => [...[...it.letras].sort(), NINGUNO];

/** Dónde queda cada lado en la figura: el lado de abajo del dibujo es la letra 0 (cateto a) con giro 0, o la hipotenusa en 'hip-abajo'. */
export const ladoDeAbajo = it => {
  if (it.giro !== 0) return null;
  if (it.tipo === 'rect') return it.pos === 'hip-abajo' ? it.letras[2] : it.letras[0];
  return null;
};

/** El nombre del error de una elección equivocada (null si es la buena). */
export function errorSenala(it, letra) {
  if (letra === buenaSenala(it)) return null;
  if (it.tipo === 'rect') {
    if (letra === NINGUNO) return 'no-ve-el-angulo-recto';
    return letra === ladoDeAbajo(it) ? 'el-lado-de-abajo' : 'cateto-por-hipotenusa';
  }
  return letra === it.letras[2] ? 'el-mas-largo-sin-angulo-recto' : 'lado-sin-angulo-recto';
}

const ALT_SENALA = it => ({
  es: `Triángulo con sus tres lados rotulados con las letras ${[...it.letras].sort().join(', ')}.`,
  en: `A triangle with its three sides labelled ${[...it.letras].sort().join(', ')}.`,
});

/** La figura del ítem (lanza si no se lee). */
export function figuraSenala(it, idioma) {
  const alt = ALT_SENALA(it);
  const [a, b, c] = it.t.map(deDec);
  const [la, lb, lc] = it.letras;
  const base = { unidad: null, idioma, alt, giro: it.giro, reflejo: it.reflejo, anchoMax: 300 };
  if (it.tipo === 'no') return trianguloLados({ ...base, a: it.t[0] / 10, b: it.t[1] / 10, c: it.t[2] / 10, letrasLados: { a: la, b: lb, c: lc } });
  if (it.pos === 'hip-abajo') return trianguloLados({ ...base, a: c, b: a, c: b, letrasLados: { a: lc, b: la, c: lb } });
  return trianguloRectangulo({ ...base, a, b, c, letrasLados: { a: la, b: lb, c: lc } });
}

// ─── Ejercicio 2: ¿se suma o se resta? ─────────────────────────────────────────

export const OPERACIONES = Object.freeze(['suma', 'resta']);

/** Ítem: { pregunta: 'c' | 'a', t: { a, b, c } (décimas), giro, reflejo }. `pregunta` es el lado que vale x. */
export function generarSuma(rng) {
  const ctx = contexto('figura');
  for (let i = 0; i < 300; i++) {
    const d = generarDatos(ctx, rng);
    const t = { a: dec(d.a.valor), b: dec(d.b.valor), c: dec(d.c.valor) };
    const pregunta = rng.azar() < 0.5 ? 'c' : 'a';
    if (esReservado([t.a, t.b, t.c], 'triangulo', pregunta === 'c' ? 2 : 0)) continue;
    const it = { pregunta, t, giro: rng.elegir([0, 0, 0, 90, 180, 270, 30, 330]), reflejo: rng.azar() < 0.5 };
    try { figuraSuma(it, 'es'); return it; } catch { /* catetos muy desiguales: otro */ }
  }
  throw new Error('hipotenusa-o-cateto: sin datos para el ejercicio 2');
}
export const claveSuma = it => `${it.pregunta}:${[it.t.a, it.t.b, it.t.c].sort((x, y) => x - y).join('-')}`;
export const buenaSuma = it => (it.pregunta === 'c' ? 'suma' : 'resta');
export const errorSuma = (it, op) => (op === buenaSuma(it) ? null : it.pregunta === 'c' ? 'restar-buscando-hipotenusa' : 'sumar-buscando-cateto');
export const datosSuma = it => ({ a: cantidad(deDec(it.t.a), 'cm'), b: cantidad(deDec(it.t.b), 'cm'), c: cantidad(deDec(it.t.c), 'cm') });

/** Los dos lados que se conocen en el planteamiento y el tipo de lado buscado. */
export function planteaSuma(it, idioma) {
  const [a, b, c] = [it.t.a, it.t.b, it.t.c].map(deDec);
  return it.pregunta === 'c' ? planteamientoPitagoras(a, b, 'hipotenusa', idioma) : planteamientoPitagoras(c, b, 'cateto', idioma);
}

export function figuraSuma(it, idioma) {
  const alt = {
    es: 'Triángulo rectángulo con dos lados medidos en centímetros y el tercero marcado con una x.',
    en: 'A right-angled triangle with two sides measured in centimetres and the third one marked x.',
  };
  const [a, b, c] = [it.t.a, it.t.b, it.t.c].map(deDec);
  return trianguloRectangulo({ a, b, c, incognita: it.pregunta, unidad: 'cm', idioma, alt, giro: it.giro, reflejo: it.reflejo, anchoMax: 300 });
}

// ─── Ejercicio 3: elige el planteamiento ───────────────────────────────────────

export const IDS_PLANTEA = Object.freeze(['escalera', 'cable-poste', 'cometa', 'rampa', 'arbol']);
/** Qué dato del contexto va en el lado horizontal y cuál en el vertical de la figura (la hipotenusa es `roles.c`). */
export const LADOS_FIGURA = Object.freeze({
  escalera: { h: 'pie', v: 'altura' },
  'cable-poste': { h: 'distancia', v: 'poste' },
  cometa: { h: 'distancia', v: 'altura' },
  rampa: { h: 'horizontal', v: 'altura' },
  arbol: { h: 'sombra', v: 'arbol' },
});
export const ctxPlantea = it => contexto(it.ctx);
const hipDe = ctx => ctx.roles.c;
const catetosDe = ctx => ctx.roles.catetos ?? [ctx.roles.menor, ctx.roles.mayor];

/** Ítem: { ctx, pregunta (clave del lado que se pide), d: { clave: décimas }, nombres?, orden, reflejo }. */
export function generarPlantea(rng) {
  const ctx = contexto(rng.elegir(IDS_PLANTEA));
  for (let i = 0; i < 300; i++) {
    const d = generarDatos(ctx, rng);
    const dd = {};
    for (const k of Object.keys(d)) if (k !== 'nombres') dd[k] = dec(d[k].valor);
    const hip = hipDe(ctx), cat = catetosDe(ctx);
    const pregunta = rng.azar() < 0.5 ? hip : rng.elegir(cat.filter(k => ctx.es[k]));
    if (esReservado([dd[cat[0]], dd[cat[1]], dd[hip]], ctx.id, pregunta === hip ? 2 : cat.indexOf(pregunta))) continue;
    const it = { ctx: ctx.id, pregunta, d: dd, orden: rng.barajar([0, 1, 2, 3]), reflejo: rng.azar() < 0.5 };
    if (d.nombres) it.nombres = d.nombres;
    try { figuraPlantea(it, 'es'); return it; } catch { /* catetos muy desiguales: otro */ }
  }
  throw new Error('hipotenusa-o-cateto: sin datos para el ejercicio 3');
}
export const clavePlantea = it => `${it.ctx}:${it.pregunta}:${[...Object.values(it.d)].sort((x, y) => x - y).join('-')}`;

/** Los datos del ítem como los entiende la base (`Cantidad`), para `dentroDeCota` y `enunciado`. */
export const datosPlantea = it => ({ ...Object.fromEntries(Object.entries(it.d).map(([k, t]) => [k, cantidad(deDec(t), ctxPlantea(it).unidad)])), ...(it.nombres ? { nombres: it.nombres } : {}) });
export const cotaPlantea = it => dentroDeCota(ctxPlantea(it), datosPlantea(it));

/** ¿Se pide la hipotenusa? Entonces se suman los cuadrados de los catetos; si no, se resta del cuadrado de la hipotenusa. */
export const pideHipotenusa = it => it.pregunta === hipDe(ctxPlantea(it));
/** Los dos números del planteamiento (los dos lados conocidos) en el orden de la ecuación: [x, y] para `planteamientoPitagoras`. */
export function ladosConocidos(it) {
  const ctx = ctxPlantea(it), hip = hipDe(ctx), [c1, c2] = catetosDe(ctx);
  if (pideHipotenusa(it)) return [deDec(it.d[c1]), deDec(it.d[c2])];
  const otro = it.pregunta === c1 ? c2 : c1;
  return [deDec(it.d[hip]), deDec(it.d[otro])];
}
/** Lo que vale la incógnita (exacto) y su cuadrado. */
export const valorX = it => deDec(it.d[it.pregunta]);

/**
 * Las cuatro opciones: el planteamiento bueno, la operación contraria, sin cuadrados y sin el cuadrado de la x.
 * Los números van en el mismo orden en todas. El orden en pantalla es `it.orden`.
 */
export function opcionesPlantea(it, idioma) {
  const E = ERRORES_TIPICOS;
  const buscado = pideHipotenusa(it) ? 'hipotenusa' : 'cateto';
  const [x, y] = ladosConocidos(it);
  const buena = planteamientoPitagoras(x, y, buscado, idioma).correcto;
  const contraria = planteamientoPitagoras(x, y, buscado === 'hipotenusa' ? 'cateto' : 'hipotenusa', idioma).correcto;
  const lista = [
    { texto: buena, error: null },
    { texto: contraria, error: buscado === 'hipotenusa' ? 'restar-buscando-hipotenusa' : 'sumar-buscando-cateto' },
    { texto: E['sin-cuadrados'].fn(x, y, buscado, idioma), error: 'sin-cuadrados' },
    { texto: E['sin-cuadrado-en-la-x'].fn(x, y, buscado, idioma), error: 'sin-cuadrado-en-la-x' },
  ];
  return it.orden.map(i => lista[i]);
}
/** Todas las formas de escribir el planteamiento bueno (para comprobar que ningún distractor lo es). */
export const buenasPlantea = (it, idioma) => {
  const [x, y] = ladosConocidos(it);
  return planteamientoPitagoras(x, y, pideHipotenusa(it) ? 'hipotenusa' : 'cateto', idioma).equivalentes;
};

export function figuraPlantea(it, idioma) {
  const ctx = ctxPlantea(it), L = LADOS_FIGURA[it.ctx], hip = hipDe(ctx);
  const incognita = it.pregunta === L.h ? 'a' : it.pregunta === L.v ? 'b' : 'c';
  const alt = {
    es: 'Triángulo rectángulo con dos lados medidos en metros y el tercero marcado con una x.',
    en: 'A right-angled triangle with two sides measured in metres and the third one marked x.',
  };
  return trianguloRectangulo({
    a: deDec(it.d[L.h]), b: deDec(it.d[L.v]), c: deDec(it.d[hip]), incognita, unidad: ctx.unidad, idioma, alt, reflejo: it.reflejo, anchoMax: 300,
  });
}

// ─── Ejercicio 4: ¿llega?, ¿cabe? (tarea 293, idea D8.7) ───────────────────────

/**
 * Pitágoras para decidir: se calcula un lado y se compara con otra medida. Dos contextos:
 *   escalera  la de `geometria.js` (lo alto, al menos 2,5 veces el pie): ¿llega a una ventana? Lo que se calcula es la altura.
 *   caja      el fondo de una caja, de una terna del acta con lados enteros de 12 a 80 cm: ¿cabe una varilla tumbada?
 *             Lo que se calcula es la diagonal.
 * La otra medida es la de lo calculado (justo), un poco menos (sobra) o un poco más (no): de 0,1 a 0,5 m en la ventana, de
 * 1 a 10 cm en la varilla. Un tercio de cada. Y siempre hace falta Pitágoras: la ventana nunca está más alta que lo que mide
 * la escalera, y la varilla que cabe es siempre más larga que el lado largo del fondo (si no, se contesta sin calcular).
 * Ítem: { ctx, t: [cateto, cateto, hipotenusa] en décimas (escalera: [pie, altura, largo] en m; caja: [lado corto, lado largo,
 * diagonal] en cm), objetivo: la ventana o la varilla, en décimas }.
 */
export const CTX_LLEGA = Object.freeze(['escalera', 'caja']);
export const UNIDAD_LLEGA = Object.freeze({ escalera: 'm', caja: 'cm' });
export const RESULTADOS = Object.freeze(['sobra', 'justo', 'no']);
/** Las escaleras son pocas (dos libres): van en el 40 % de los ítems, para que ninguno pase del 10 %. */
export const PROPORCION_ESCALERA = 0.4;
export const COTA_CAJA = Object.freeze({ lado: [12, 80] });
/** Cuánto se separa la otra medida de lo calculado, en décimas: [mín, máx, paso]. */
export const HOLGURA = Object.freeze({ escalera: [1, 5, 1], caja: [10, 100, 10] });
/** La holgura más grande que hace falta calcular para contestar: la ventana, hasta lo que mide la escalera; la varilla que cabe, más larga que el lado largo. */
export function holguraMax(ctx, t, resultado) {
  const max = HOLGURA[ctx][1];
  if (ctx === 'escalera' && resultado === 'no') return Math.min(max, t[2] - t[1]);
  if (ctx === 'caja' && resultado === 'sobra') return Math.min(max, t[2] - t[1] - HOLGURA.caja[2]);
  return max;
}

const ESCALERAS = Object.freeze(ternasDe(contexto('escalera')).map(([a, b, c]) => Object.freeze([dec(a), dec(b), dec(c)])));
export const CAJAS = Object.freeze(TERNAS
  .filter(([a, b]) => a.esEntera() && b.esEntera() && a.num >= COTA_CAJA.lado[0] && b.num <= COTA_CAJA.lado[1])
  .map(([a, b, c]) => Object.freeze([dec(a), dec(b), dec(c)])));
/** Las escaleras y cajas que no son casos del papel (lo que se sabe: el largo y el pie, o los dos lados del fondo). */
export const escalerasLibres = () => ESCALERAS.filter(t => !esReservado(t, 'escalera', 1));
export const cajasLibres = () => CAJAS.filter(t => !esReservado(t, 'caja', 2));

/** Lo que se calcula: la altura a la que llega la escalera o la diagonal del fondo (en décimas). */
export const alcanceLlega = it => (it.ctx === 'escalera' ? it.t[1] : it.t[2]);
const veredicto = (alcance2, objetivo) => (objetivo * objetivo < alcance2 ? 'sobra' : objetivo * objetivo === alcance2 ? 'justo' : 'no');
export const buenaLlega = it => veredicto(alcanceLlega(it) ** 2, it.objetivo);

export function generarLlega(rng) {
  const ctx = rng.azar() < PROPORCION_ESCALERA ? 'escalera' : 'caja';
  const resultado = rng.elegir(RESULTADOS);
  const t = rng.elegir(ctx === 'escalera' ? escalerasLibres() : cajasLibres());
  if (!t) throw new Error(`hipotenusa-o-cateto: sin ${ctx} libre`);
  const [min, , paso] = HOLGURA[ctx];
  const d = paso * rng.entero(min / paso, Math.floor(holguraMax(ctx, t, resultado) / paso));
  const alcance = ctx === 'escalera' ? t[1] : t[2];
  return { ctx, t: [...t], objetivo: resultado === 'justo' ? alcance : resultado === 'sobra' ? alcance - d : alcance + d };
}
export const claveLlega = it => `${it.ctx}:${it.t.join('-')}:${it.objetivo}`;

/**
 * Las cuentas equivocadas con nombre, como cuadrados (en décimas²) para comparar con la otra medida sin raíces. El error de
 * una respuesta es el de la primera cuenta que la da; si ninguna, `elegida-por-buena`.
 */
export const CUENTAS_MAL = Object.freeze({
  escalera: [
    ['comparar-con-la-escalera', ([, , c]) => c * c],
    ['sumar-los-cuadrados', ([a, , c]) => c * c + a * a],
    ['restar-sin-cuadrados', ([a, , c]) => (c - a) ** 2],
  ],
  caja: [
    ['comparar-con-el-lado-largo', ([, b]) => b * b],
    ['sumar-los-lados', ([a, b]) => (a + b) ** 2],
  ],
});
export function errorLlega(it, elegida) {
  const buena = buenaLlega(it);
  if (elegida === buena) return null;
  const m = CUENTAS_MAL[it.ctx].find(([, f]) => veredicto(f(it.t), it.objetivo) === elegida);
  return m ? m[0] : `${elegida}-por-${buena}`;
}

/** La figura de la explicación: el triángulo de la escalera, con la altura como x, o el fondo con su diagonal. */
export function figuraLlega(it, idioma) {
  const [a, b, c] = it.t.map(deDec);
  if (it.ctx === 'escalera') {
    const alt = {
      es: 'Triángulo rectángulo: la escalera, la pared y el suelo, con la altura de la pared marcada con una x.',
      en: 'A right-angled triangle: the ladder, the wall and the ground, with the height on the wall marked x.',
    };
    return trianguloRectangulo({ a, b, c, incognita: 'b', unidad: 'm', idioma, alt, anchoMax: 260 });
  }
  return rectangulo({ base: b, altura: a, diagonal: true, rotulos: { base: true, altura: true }, unidad: 'cm', idioma, anchoMax: 300 });
}
