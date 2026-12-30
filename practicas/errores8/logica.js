// Práctica «Caza el error» de la unidad 8, Geometría (PU2, tarea 269): lógica pura.
//
// Un TIPO es un problema de la unidad (números, enunciado, figura y resultado bueno) con varias RUTAS: formas de
// resolverlo bien y formas con UN error de `ERRORES_TIPICOS` (geometria.js). Una ruta da sus líneas (sin el
// enunciado), la línea falsa (contando el enunciado como la 0), el valor con que acaba, el porqué y la línea bien
// hecha. Los ítems son JSON: las líneas se guardan ya escritas en {es, en}; la figura se vuelve a dibujar al
// pintar, con los números del ítem (`figuraDe`).
//
// Ítem de los ej. 2 y 3: { tipo: 'que' | 'corrige', t, p, ruta, lineas, falsa, error, [opciones, solucion] }.
// Ítem del ej. 1 (en columnas): { tipo: 'donde', t, p, enunciado, columnas: [{ ruta, lineas, falsa, error,
//         porque, corregida }], preguntas, solucion }.
//
// Grados: números sueltos (la base no tiene «°» como unidad); el «°» lo pone el texto.
// Paquetes: cada error sale desde el paquete de su unidad (`PAQUETES_DESDE`): nada que no se haya dado.
// Casos de la hoja y del examen: ver reserva.js.

import { cantidad, mismoValor, aTexto, numeroATexto, leerCantidad } from '../_comun/proporcion.js';
import {
  exacto, contexto, generarDatos, enunciado as enunciadoCtx, ERRORES_TIPICOS as E, normalizarCaso, huella, huellaCaso,
  trianguloAngulos, angulosQueSeCortan, rectangulo, trianguloBaseAltura, trianguloRectangulo, circulo,
} from '../_comun/geometria.js';
import { CASOS_HOJA, HUELLAS_EXAMEN, HUELLAS_OTROS } from './reserva.js';

export { CASOS_HOJA, HUELLAS_EXAMEN, HUELLAS_OTROS };

// ─── Calendario ────────────────────────────────────────────────────────────────

export const PAQUETES_DESDE = { 1: '2027-04-26', 2: '2027-05-04', 3: '2027-05-10', 4: '2027-05-17', 5: '2027-05-24', 6: '2027-05-31' };
const pad = n => String(n).padStart(2, '0');
export const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
/** El último paquete empezado en `fecha` (AAAA-MM-DD); el 1 si es anterior al 26-4. */
export function paqueteHoy(fecha = hoy()) {
  let p = 1;
  for (const [n, desde] of Object.entries(PAQUETES_DESDE)) if (fecha >= desde) p = Number(n);
  return p;
}

// ─── Números y textos ──────────────────────────────────────────────────────────

const R2 = x => Math.round(x * 100) / 100;
const MENOS = '−';
const n = (v, i) => numeroATexto(exacto(String(R2(v))), i);
const q = (v, u, i) => (u ? aTexto(cantidad(exacto(String(R2(v))), u), i) : n(v, i));
const g = (v, i) => `${n(v, i)}°`;
const T = (es, en) => i => (i === 'en' ? en : es);
const L = f => ({ es: f('es'), en: f('en') });
const cuad = u => `${u}²`;
const resp = (txt, i) => `${i === 'en' ? 'Answer' : 'Respuesta'}: ${txt}.`;
const decimalesOk = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
const mismo = (a, b) => a.u === b.u && Math.abs(a.v - b.v) < 1e-9;
const V = (v, u = null) => ({ v: R2(v), u });
/** Un valor de `E[...].fn` (Cantidad o número) como { v, u }; null si el error no sale. */
export const valorDeFn = x => (x === null || x === undefined ? null : typeof x === 'number' ? V(x) : V(x.valor.num / x.valor.den, x.unidad ?? null));
export const aCantidad = x => cantidad(exacto(String(R2(x.v))), x.u);

// ─── Casos que no se pueden repetir ────────────────────────────────────────────

/** Opción A de Juan Luis (16-12-2026): en Pitágoras el caso es lo que se sabe más su contexto (`datos.ctx`); la hoja 3 y el examen 3 solo van por huella. */
export const huellaPit = ({ ctx, ...datos }) => huella(`${normalizarCaso('pitagoras', datos)}|ctx=${ctx}`);
export const esReservado = (tipo, datos) => (tipo === 'pitagoras'
  ? CASOS_HOJA.has(huellaPit(datos)) || HUELLAS_EXAMEN.has(huellaPit(datos))
  : HUELLAS_OTROS.has(huellaCaso(tipo, datos)));

// ─── Tipos y rutas ─────────────────────────────────────────────────────────────

export const TIPOS = {};
const tipo = t => { TIPOS[t.id] = t; return t; };
/** Una ruta con error: `error` (id del catálogo) y `paq` (paquete en que ya se ha dado); `corrige: false` la deja fuera del ej. 3. */
const mala = (id, paq, r) => ({ id, error: id, paq, ...r });
const buena = (id, r) => ({ id, error: null, paq: 1, ...r });

// 1 · Ángulos de un triángulo (paquete 1)
tipo({
  id: 'triangulo-angulo', peso: 3, clase: 'angulos',
  params(rng) {
    for (;;) {
      const A = 5 * rng.entero(5, 19), B = 5 * rng.entero(5, 19);
      // Tercer ángulo de 25° como mínimo: con 20° el triángulo es tan estrecho que el rótulo de B se va junto a A (revisión de la 296).
      if (180 - A - B >= 25) return { A, B };
    }
  },
  caso: p => ['triangulo-angulos', { A: p.A, B: p.B }],
  enunciado: (p, i) => (i === 'en' ? `Two angles of a triangle are ${g(p.A, i)} and ${g(p.B, i)}. How big is the third angle, x?`
    : `Dos ángulos de un triángulo miden ${g(p.A, i)} y ${g(p.B, i)}. ¿Cuánto mide el tercer ángulo, x?`),
  figura: (p, idioma) => trianguloAngulos({ A: p.A, B: p.B, C: 180 - p.A - p.B, rotulos: { A: true, B: true, C: 'x' }, idioma }),
  bien: p => V(180 - p.A - p.B),
  rutas: [
    buena('suma-y-resta', {
      lineas: p => [i => `${g(p.A, i)} + ${g(p.B, i)} = ${g(p.A + p.B, i)}`, i => `180° ${MENOS} ${g(p.A + p.B, i)} = ${g(180 - p.A - p.B, i)}`],
      valor: p => V(180 - p.A - p.B),
      porque: (p, i) => (i === 'en' ? 'It is right: the three angles add up to 180°, so you add the two you know and take them away from 180°.'
        : 'Está bien: los tres ángulos suman 180°, así que se suman los dos que se conocen y se restan de 180°.'),
    }),
    buena('resta-dos-veces', {
      lineas: p => [i => `180° ${MENOS} ${g(p.A, i)} = ${g(180 - p.A, i)}`, i => `${g(180 - p.A, i)} ${MENOS} ${g(p.B, i)} = ${g(180 - p.A - p.B, i)}`],
      valor: p => V(180 - p.A - p.B),
      porque: (p, i) => (i === 'en' ? 'It is right: you take away from 180° one angle and then the other.' : 'Está bien: de 180° se resta un ángulo y después el otro.'),
    }),
    buena('ecuacion', {
      lineas: p => [i => `${g(p.A, i)} + ${g(p.B, i)} + x = 180°`, i => `x = 180° ${MENOS} ${g(p.A + p.B, i)} = ${g(180 - p.A - p.B, i)}`],
      valor: p => V(180 - p.A - p.B),
      porque: (p, i) => (i === 'en' ? 'It is right: the three angles add up to 180°, so x is what is missing.' : 'Está bien: los tres ángulos suman 180°, así que x es lo que falta.'),
    }),
    mala('restar-de-360', 1, {
      lineas: p => [i => `${g(p.A, i)} + ${g(p.B, i)} = ${g(p.A + p.B, i)}`, i => `360° ${MENOS} ${g(p.A + p.B, i)} = ${g(360 - p.A - p.B, i)}`],
      falsa: 2, valor: p => V(360 - p.A - p.B),
      porque: (p, i) => `180° ${MENOS} ${g(p.A + p.B, i)} = ${g(180 - p.A - p.B, i)}.`,
      corregida: p => i => `180° ${MENOS} ${g(p.A + p.B, i)} = ${g(180 - p.A - p.B, i)}`,
    }),
    mala('sumar-sin-restar', 1, {
      lineas: p => [i => `${g(p.A, i)} + ${g(p.B, i)} = ${g(p.A + p.B, i)}`, T2(p, 'El tercer ángulo mide', 'The third angle is', p.A + p.B)],
      falsa: 2, valor: p => V(p.A + p.B),
      porque: (p, i) => `180° ${MENOS} ${g(p.A + p.B, i)} = ${g(180 - p.A - p.B, i)}.`,
      corregida: p => i => `180° ${MENOS} ${g(p.A + p.B, i)} = ${g(180 - p.A - p.B, i)}`,
    }),
    mala('restar-solo-uno', 1, {
      lineas: p => [i => `180° ${MENOS} ${g(p.A, i)} = ${g(180 - p.A, i)}`, T2(p, 'El tercer ángulo mide', 'The third angle is', 180 - p.A)],
      falsa: 2, valor: p => V(180 - p.A),
      porque: (p, i) => `${g(180 - p.A, i)} ${MENOS} ${g(p.B, i)} = ${g(180 - p.A - p.B, i)}.`,
      corregida: p => i => `${g(180 - p.A, i)} ${MENOS} ${g(p.B, i)} = ${g(180 - p.A - p.B, i)}`,
    }),
  ],
});
/** «El tercer ángulo mide 130°.» */
function T2(p, es, en, v) { return i => `${i === 'en' ? en : es} ${g(v, i)}.`; }

// 2 · Ángulos opuestos por el vértice (paquete 1)
tipo({
  id: 'opuesto', peso: 2, clase: 'angulos',
  params: rng => ({ a: rng.elegir([30, 40, 50, 60, 70, 110, 120, 130, 140, 150]) }),
  caso: p => ['angulos-opuestos', { a: p.a }],
  enunciado: (p, i) => (i === 'en' ? `Two straight lines cross and make an angle of ${g(p.a, i)}. How big is the vertically opposite angle, x?`
    : `Dos rectas se cortan y forman un ángulo de ${g(p.a, i)}. ¿Cuánto mide el ángulo opuesto por el vértice, x?`),
  figura: (p, idioma) => angulosQueSeCortan({ angulo: p.a, rotulos: { a: true, c: 'x' }, idioma }),
  bien: p => V(p.a),
  rutas: [
    buena('son-iguales', {
      lineas: p => [T('Los ángulos opuestos por el vértice son iguales.', 'Vertically opposite angles are equal.'), i => `x = ${g(p.a, i)}`],
      valor: p => V(p.a),
      porque: (p, i) => (i === 'en' ? 'It is right: vertically opposite angles are always equal.' : 'Está bien: los ángulos opuestos por el vértice son siempre iguales.'),
    }),
    buena('por-el-de-al-lado', {
      lineas: p => [i => `${i === 'en' ? 'The angle next to it is' : 'El ángulo de al lado mide'} 180° ${MENOS} ${g(p.a, i)} = ${g(180 - p.a, i)}.`,
        i => `x = 180° ${MENOS} ${g(180 - p.a, i)} = ${g(p.a, i)}`],
      valor: p => V(p.a),
      porque: (p, i) => (i === 'en' ? 'It is right: x is next to the angle of the other pair, and next-door angles add up to 180°.' : 'Está bien: x está al lado del ángulo del otro par, y los ángulos de al lado suman 180°.'),
    }),
    mala('contiguo-por-opuesto', 1, {
      lineas: p => [i => `${i === 'en' ? 'The angle next to it is' : 'El ángulo de al lado mide'} 180° ${MENOS} ${g(p.a, i)} = ${g(180 - p.a, i)}.`, i => `x = ${g(180 - p.a, i)}`],
      falsa: 2, valor: p => V(180 - p.a),
      porque: (p, i) => (i === 'en' ? `The opposite angle is the same as the one you know: x = ${g(p.a, i)}.` : `El opuesto mide lo mismo que el que se conoce: x = ${g(p.a, i)}.`),
      corregida: p => i => `x = ${g(p.a, i)}`,
    }),
  ],
});

// 3 · Longitud de la circunferencia, con el diámetro (paquete 1)
const PI_TXT = i => n(3.14, i);
const lc = i => (i === 'en' ? 'C' : 'L');
tipo({
  id: 'circunferencia', peso: 2, clase: 'circulo',
  params(rng) {
    const ctx = contexto(rng.elegir(['rueda-bici', 'pizza', 'rotonda']));
    const d = generarDatos(ctx, rng).diametro;
    return { ctx: ctx.id, d: d.valor.num / d.valor.den, u: d.unidad };
  },
  caso: p => ['circunferencia', { diametro: p.d, unidad: p.u }],
  enunciado: (p, i) => enunciadoCtx(contexto(p.ctx), { diametro: cantidad(exacto(String(p.d)), p.u) }, i, 'longitud'),
  figura: (p, idioma) => circulo({ radio: p.d / 2, elementos: ['centro', 'diametro'], rotulos: { diametro: true }, unidad: p.u, idioma }),
  bien: p => V(3.14 * p.d, p.u),
  rutas: [
    buena('por-el-diametro', {
      lineas: p => [i => `${lc(i)} = π · d`, i => `${lc(i)} = ${PI_TXT(i)} · ${q(p.d, p.u, i)} = ${q(3.14 * p.d, p.u, i)}`],
      valor: p => V(3.14 * p.d, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: the length of a circle is π times the diameter.' : 'Está bien: la longitud de una circunferencia es π por el diámetro.'),
    }),
    buena('por-el-radio', {
      lineas: p => [i => `r = ${q(p.d, p.u, i)} : 2 = ${q(p.d / 2, p.u, i)}`, i => `${lc(i)} = 2 · ${PI_TXT(i)} · ${q(p.d / 2, p.u, i)} = ${q(3.14 * p.d, p.u, i)}`],
      valor: p => V(3.14 * p.d, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: first the radius (half the diameter) and then 2 · π · r.' : 'Está bien: primero el radio (la mitad del diámetro) y después 2 · π · r.'),
    }),
    mala('diametro-como-radio', 1, {
      lineas: p => [i => `${lc(i)} = 2 · π · r`, i => `${lc(i)} = 2 · ${PI_TXT(i)} · ${q(p.d, p.u, i)} = ${q(6.28 * p.d, p.u, i)}`],
      falsa: 2, valor: p => V(6.28 * p.d, p.u),
      porque: (p, i) => `r = ${q(p.d, p.u, i)} : 2 = ${q(p.d / 2, p.u, i)}; ${lc(i)} = 2 · ${PI_TXT(i)} · ${q(p.d / 2, p.u, i)} = ${q(3.14 * p.d, p.u, i)}.`,
      corregida: p => i => `${lc(i)} = ${PI_TXT(i)} · ${q(p.d, p.u, i)} = ${q(3.14 * p.d, p.u, i)}`,
    }),
  ],
});

// 4 · Perímetro de un rectángulo (paquete 2)
const IDS_RECT = ['habitacion', 'aula', 'campo-futbol', 'jardin', 'mesa'];
const paramsRect = rng => {
  const ctx = contexto(rng.elegir(IDS_RECT)), d = generarDatos(ctx, rng);
  return { ctx: ctx.id, b: d.base.valor.num / d.base.valor.den, h: d.altura.valor.num / d.altura.valor.den, u: d.base.unidad, ...(d.nombres ? { nombres: d.nombres } : {}) };
};
const datosRect = p => ({ base: cantidad(exacto(String(p.b)), p.u), altura: cantidad(exacto(String(p.h)), p.u), ...(p.nombres ? { nombres: p.nombres } : {}) });
const figuraRect = (p, idioma) => rectangulo({ base: p.b, altura: p.h, unidad: p.u, idioma });
tipo({
  id: 'perimetro-rectangulo', peso: 3, clase: 'plana',
  params: paramsRect,
  caso: p => ['rectangulo', { base: p.b, altura: p.h }],
  enunciado: (p, i) => enunciadoCtx(contexto(p.ctx), datosRect(p), i, 'perimetro'),
  figura: figuraRect,
  bien: p => V(2 * (p.b + p.h), p.u),
  rutas: [
    buena('dos-y-dos', {
      lineas: p => [i => `2 · ${q(p.b, p.u, i)} = ${q(2 * p.b, p.u, i)}`, i => `2 · ${q(p.h, p.u, i)} = ${q(2 * p.h, p.u, i)}`, i => `${q(2 * p.b, p.u, i)} + ${q(2 * p.h, p.u, i)} = ${q(2 * (p.b + p.h), p.u, i)}`],
      valor: p => V(2 * (p.b + p.h), p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: two sides of each length, added up.' : 'Está bien: dos lados de cada medida, y se suman.'),
    }),
    buena('suma-y-doble', {
      lineas: p => [i => `${q(p.b, p.u, i)} + ${q(p.h, p.u, i)} = ${q(p.b + p.h, p.u, i)}`, i => `2 · ${q(p.b + p.h, p.u, i)} = ${q(2 * (p.b + p.h), p.u, i)}`],
      valor: p => V(2 * (p.b + p.h), p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: base plus height is half the edge, so you double it.' : 'Está bien: base más altura es la mitad del borde, y se dobla.'),
    }),
    buena('cuatro-sumandos', {
      lineas: p => [i => `${q(p.b, p.u, i)} + ${q(p.h, p.u, i)} + ${q(p.b, p.u, i)} + ${q(p.h, p.u, i)} = ${q(2 * (p.b + p.h), p.u, i)}`],
      valor: p => V(2 * (p.b + p.h), p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: the four sides added up.' : 'Está bien: se suman los cuatro lados.'),
    }),
    mala('perimetro-por-area', 2, {
      lineas: p => [i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} = ${q(p.b * p.h, cuad(p.u), i)}`, i => resp(q(p.b * p.h, cuad(p.u), i), i)],
      falsa: 2, valor: p => V(p.b * p.h, cuad(p.u)),
      porque: (p, i) => `2 · (${q(p.b, p.u, i)} + ${q(p.h, p.u, i)}) = ${q(2 * (p.b + p.h), p.u, i)}.`,
      corregida: p => i => resp(q(2 * (p.b + p.h), p.u, i), i),
    }),
    mala('medio-perimetro', 2, {
      lineas: p => [i => `${q(p.b, p.u, i)} + ${q(p.h, p.u, i)} = ${q(p.b + p.h, p.u, i)}`, i => resp(q(p.b + p.h, p.u, i), i)],
      falsa: 2, valor: p => V(p.b + p.h, p.u),
      porque: (p, i) => `2 · ${q(p.b + p.h, p.u, i)} = ${q(2 * (p.b + p.h), p.u, i)}.`,
      corregida: p => i => resp(q(2 * (p.b + p.h), p.u, i), i),
    }),
    mala('lado-por-cuatro', 2, {
      lineas: p => [i => (i === 'en' ? `All four sides measure ${q(p.b, p.u, i)}.` : `Los cuatro lados miden ${q(p.b, p.u, i)}.`), i => `4 · ${q(p.b, p.u, i)} = ${q(4 * p.b, p.u, i)}`],
      falsa: 1, valor: p => V(4 * p.b, p.u),
      porque: (p, i) => `2 · ${q(p.b, p.u, i)} + 2 · ${q(p.h, p.u, i)} = ${q(2 * (p.b + p.h), p.u, i)}.`,
      corregida: p => i => (i === 'en' ? `Two sides measure ${q(p.b, p.u, i)} and two measure ${q(p.h, p.u, i)}.` : `Dos lados miden ${q(p.b, p.u, i)} y dos miden ${q(p.h, p.u, i)}.`),
    }),
    mala('unidad-cambiada', 2, {
      lineas: p => [i => `${q(p.b, p.u, i)} + ${q(p.h, p.u, i)} = ${q(p.b + p.h, p.u, i)}`, i => `2 · ${q(p.b + p.h, p.u, i)} = ${q(2 * (p.b + p.h), cuad(p.u), i)}`],
      falsa: 2, corrige: false, valor: p => V(2 * (p.b + p.h), cuad(p.u)),
      porque: (p, i) => (i === 'en' ? `A perimeter is a length, so its unit is ${p.u}, not ${cuad(p.u)}.` : `Un perímetro es una longitud, así que se mide en ${p.u}, no en ${cuad(p.u)}.`),
      corregida: p => i => `2 · ${q(p.b + p.h, p.u, i)} = ${q(2 * (p.b + p.h), p.u, i)}`,
    }),
  ],
});

// 5 · Área de un rectángulo (paquete 2)
tipo({
  id: 'area-rectangulo', peso: 2, clase: 'plana',
  params: paramsRect,
  caso: p => ['rectangulo', { base: p.b, altura: p.h }],
  enunciado: (p, i) => enunciadoCtx(contexto(p.ctx), datosRect(p), i, 'area'),
  figura: figuraRect,
  bien: p => V(p.b * p.h, cuad(p.u)),
  rutas: [
    buena('base-por-altura', {
      lineas: p => [i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} = ${q(p.b * p.h, cuad(p.u), i)}`],
      valor: p => V(p.b * p.h, cuad(p.u)),
      porque: (p, i) => (i === 'en' ? 'It is right: the area of a rectangle is base times height.' : 'Está bien: el área de un rectángulo es base por altura.'),
    }),
    buena('altura-por-base', {
      lineas: p => [i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.h, p.u, i)} · ${q(p.b, p.u, i)} = ${q(p.b * p.h, cuad(p.u), i)}`],
      valor: p => V(p.b * p.h, cuad(p.u)),
      porque: (p, i) => (i === 'en' ? 'It is right: base times height, in either order.' : 'Está bien: base por altura, en el orden que sea.'),
    }),
    mala('area-por-perimetro', 2, {
      lineas: p => [i => `${i === 'en' ? 'Perimeter' : 'Perímetro'} = 2 · (${q(p.b, p.u, i)} + ${q(p.h, p.u, i)}) = ${q(2 * (p.b + p.h), p.u, i)}`, i => resp(q(2 * (p.b + p.h), p.u, i), i)],
      falsa: 2, valor: p => V(2 * (p.b + p.h), p.u),
      porque: (p, i) => `${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} = ${q(p.b * p.h, cuad(p.u), i)}.`,
      corregida: p => i => resp(q(p.b * p.h, cuad(p.u), i), i),
    }),
    mala('unidad-cambiada', 2, {
      lineas: p => [i => `${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} = ${q(p.b * p.h, cuad(p.u), i)}`, i => resp(q(p.b * p.h, p.u, i), i)],
      falsa: 2, corrige: false, valor: p => V(p.b * p.h, p.u),
      porque: (p, i) => (i === 'en' ? `An area is a surface, so its unit is ${cuad(p.u)}, not ${p.u}.` : `Un área es una superficie, así que se mide en ${cuad(p.u)}, no en ${p.u}.`),
      corregida: p => i => resp(q(p.b * p.h, cuad(p.u), i), i),
    }),
  ],
});

// 6 · Área de un triángulo (paquete 2)
const TRIANGULOS = [
  { id: 'generico', u: 'cm', b: [4, 20], h: [3, 16], es: (b, h) => `Un triángulo tiene una base de ${b} y una altura de ${h}. ¿Cuál es su área?`, en: (b, h) => `A triangle has a base of ${b} and a height of ${h}. What is its area?` },
  { id: 'vela', u: 'm', b: [2, 6], h: [3, 8], es: (b, h) => `La vela triangular de un barco mide ${b} de base y ${h} de altura. ¿Cuántos metros cuadrados de tela tiene?`, en: (b, h) => `The triangular sail of a boat has a base of ${b} and a height of ${h}. How many square metres of cloth does it have?` },
];
const trianguloDe = p => TRIANGULOS[p.k];
const medioPorDos = v => (Number.isInteger(v) ? v : null);
tipo({
  id: 'area-triangulo', peso: 2, clase: 'plana',
  params(rng) {
    for (;;) {
      const k = rng.entero(0, TRIANGULOS.length - 1), t = TRIANGULOS[k], b = rng.entero(...t.b), h = rng.entero(...t.h);
      // La altura es un lado (triángulo rectángulo, el ángulo recto a la izquierda o a la derecha): con la altura dentro,
      // su rótulo pisaba el lado del triángulo (revisión de la 296; el dibujo de la base lo pone entre los dos).
      if ((b * h) % 2 === 0 && b !== h) return { k, b, h, u: t.u, recto: rng.azar() < 0.5 ? 'izq' : 'der' };
    }
  },
  caso: p => ['triangulo-base-altura', { base: p.b, altura: p.h }],
  enunciado: (p, i) => trianguloDe(p)[i](q(p.b, p.u, i), q(p.h, p.u, i)),
  figura: (p, idioma) => trianguloBaseAltura({ base: p.b, altura: p.h, pie: 0, reflejo: p.recto === 'der', unidad: p.u, idioma }),
  bien: p => V(p.b * p.h / 2, cuad(p.u)),
  rutas: [
    buena('mitad-al-final', {
      lineas: p => [i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} : 2`, i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.b * p.h, cuad(p.u), i)} : 2 = ${q(p.b * p.h / 2, cuad(p.u), i)}`],
      valor: p => V(p.b * p.h / 2, cuad(p.u)),
      porque: (p, i) => (i === 'en' ? 'It is right: base times height, divided by 2.' : 'Está bien: base por altura, dividido entre 2.'),
    }),
    buena('mitad-de-la-base', {
      vale: p => p.b % 2 === 0,
      lineas: p => [i => `${q(p.b, p.u, i)} : 2 = ${q(p.b / 2, p.u, i)}`, i => `${q(p.b / 2, p.u, i)} · ${q(p.h, p.u, i)} = ${q(p.b * p.h / 2, cuad(p.u), i)}`],
      valor: p => V(p.b * p.h / 2, cuad(p.u)),
      porque: (p, i) => (i === 'en' ? 'It is right: half of the base times the height is the same as base times height divided by 2.' : 'Está bien: la mitad de la base por la altura es lo mismo que base por altura entre 2.'),
    }),
    buena('mitad-de-la-altura', {
      vale: p => p.h % 2 === 0,
      lineas: p => [i => `${q(p.h, p.u, i)} : 2 = ${q(p.h / 2, p.u, i)}`, i => `${q(p.b, p.u, i)} · ${q(p.h / 2, p.u, i)} = ${q(p.b * p.h / 2, cuad(p.u), i)}`],
      valor: p => V(p.b * p.h / 2, cuad(p.u)),
      porque: (p, i) => (i === 'en' ? 'It is right: the base times half of the height.' : 'Está bien: la base por la mitad de la altura.'),
    }),
    mala('olvidar-entre-dos', 2, {
      lineas: p => [i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} = ${q(p.b * p.h, cuad(p.u), i)}`, i => resp(q(p.b * p.h, cuad(p.u), i), i)],
      falsa: 1, valor: p => V(p.b * p.h, cuad(p.u)),
      porque: (p, i) => `${q(p.b * p.h, cuad(p.u), i)} : 2 = ${q(p.b * p.h / 2, cuad(p.u), i)}.`,
      corregida: p => i => `${i === 'en' ? 'Area' : 'Área'} = ${q(p.b, p.u, i)} · ${q(p.h, p.u, i)} : 2 = ${q(p.b * p.h / 2, cuad(p.u), i)}`,
    }),
  ],
});

// 7 · Cambio de unidades de superficie (paquete 2)
const SALTOS = [['m²', 'dm²'], ['dm²', 'cm²'], ['cm²', 'mm²']];
tipo({
  id: 'superficie', peso: 2, clase: 'plana',
  params: rng => ({ s: rng.entero(0, SALTOS.length - 1), v: rng.elegir([2, 3, 4, 5, 6, 7, 8, 9, 1.5, 2.5, 3.5, 4.5]) }),
  caso: p => ['superficie', { v: p.v, de: SALTOS[p.s][0], a: SALTOS[p.s][1] }],
  enunciado: (p, i) => (i === 'en' ? `Change ${n(p.v, i)} ${SALTOS[p.s][0]} to ${SALTOS[p.s][1]}.` : `Pasa ${n(p.v, i)} ${SALTOS[p.s][0]} a ${SALTOS[p.s][1]}.`),
  figura: () => null,
  bien: p => V(p.v * 100, SALTOS[p.s][1]),
  rutas: [
    buena('cada-salto-100', {
      lineas: p => [i => `1 ${SALTOS[p.s][0]} = 100 ${SALTOS[p.s][1]}`, i => `${n(p.v, i)} · 100 = ${q(p.v * 100, SALTOS[p.s][1], i)}`],
      valor: p => V(p.v * 100, SALTOS[p.s][1]),
      porque: (p, i) => (i === 'en' ? 'It is right: for area, each step between units is 100.' : 'Está bien: en superficie, cada salto de unidad es de 100.'),
    }),
    buena('cien-veces-mas', {
      lineas: p => [T('En superficie, cada unidad cabe 100 veces en la anterior.', 'For area, each unit fits 100 times into the one before.'), i => `${n(p.v, i)} ${SALTOS[p.s][0]} = ${q(p.v * 100, SALTOS[p.s][1], i)}`],
      valor: p => V(p.v * 100, SALTOS[p.s][1]),
      porque: (p, i) => (i === 'en' ? 'It is right: you multiply by 100 for each step down.' : 'Está bien: se multiplica por 100 en cada salto hacia abajo.'),
    }),
    mala('superficie-por-diez', 2, {
      lineas: p => [i => `1 ${SALTOS[p.s][0]} = 10 ${SALTOS[p.s][1]}`, i => `${n(p.v, i)} · 10 = ${q(p.v * 10, SALTOS[p.s][1], i)}`],
      falsa: 1, valor: p => V(p.v * 10, SALTOS[p.s][1]),
      porque: (p, i) => `${n(p.v, i)} · 100 = ${q(p.v * 100, SALTOS[p.s][1], i)}.`,
      corregida: p => i => `1 ${SALTOS[p.s][0]} = 100 ${SALTOS[p.s][1]}`,
    }),
  ],
});

// 8 y 9 · Pitágoras (paquete 3)
const CTX_PIT = ['cable-poste', 'cometa', 'rampa', 'arbol', 'figura', 'escalera'];
const num = c => c.valor.num / c.valor.den;
const catetosDe = ctx => ctx.roles.catetos ?? [ctx.roles.menor, ctx.roles.mayor];
const raiz = (S, i) => `√${n(S, i)}`;
function paramsPit(rng, buscaHipotenusa) {
  const ctx = contexto(rng.elegir(CTX_PIT));
  const preguntas = Object.keys(ctx.es).filter(k => (buscaHipotenusa ? k === ctx.roles.c : catetosDe(ctx).includes(k)));
  if (!preguntas.length) return null;
  const k = rng.elegir(preguntas), d = generarDatos(ctx, rng);
  const [c1, c2] = catetosDe(ctx).map(x => num(d[x])), c = num(d[ctx.roles.c]);
  const p = { ctx: ctx.id, k, c, u: ctx.unidad, cv: Object.fromEntries(catetosDe(ctx).map(x => [x, num(d[x])])), ...(d.nombres ? { nombres: d.nombres } : {}) };
  if (buscaHipotenusa) return { ...p, a: Math.min(c1, c2), b: Math.max(c1, c2) };
  const buscado = catetosDe(ctx).indexOf(k) === 0 ? c1 : c2, otro = catetosDe(ctx).indexOf(k) === 0 ? c2 : c1;
  return { ...p, s: buscado, o: otro, datos: Object.fromEntries(catetosDe(ctx).map(x => [x, num(d[x])])) };
}
// Lado horizontal y vertical de la figura por contexto (como LADOS_FIGURA de hipotenusa-o-cateto): el dibujo dice lo que el enunciado.
const LADOS_FIGURA = { escalera: { h: 'pie', v: 'altura' }, 'cable-poste': { h: 'distancia', v: 'poste' }, cometa: { h: 'distancia', v: 'altura' }, rampa: { h: 'horizontal', v: 'altura' }, arbol: { h: 'sombra', v: 'arbol' } };
function figuraPit(p, idioma, busca) {
  const L = LADOS_FIGURA[p.ctx];
  if (!L) return trianguloRectangulo(busca ? { a: p.s, b: p.o, c: p.c, incognita: 'a', unidad: p.u, idioma } : { a: p.a, b: p.b, c: p.c, incognita: 'c', unidad: p.u, idioma });
  const a = p.cv[L.h], b = p.cv[L.v];
  return trianguloRectangulo({ a, b, c: p.c, incognita: busca ? (p.k === L.h ? 'a' : 'b') : 'c', unidad: p.u, idioma });
}
const datosPit = p => {
  const ctx = contexto(p.ctx), cat = catetosDe(ctx), d = { [ctx.roles.c]: cantidad(exacto(String(p.c)), p.u), ...(p.nombres ? { nombres: p.nombres } : {}) };
  if (p.datos) for (const x of cat) d[x] = cantidad(exacto(String(p.datos[x])), p.u);
  else { d[cat[0]] = cantidad(exacto(String(p.a)), p.u); d[cat[1]] = cantidad(exacto(String(p.b)), p.u); }
  return d;
};
tipo({
  id: 'hipotenusa', peso: 3, clase: 'pitagoras',
  params(rng) { for (;;) { const p = paramsPit(rng, true); if (p) return p; } },
  caso: p => ['pitagoras', { a: p.a, b: p.b, c: p.c, incognita: 'c', ctx: p.ctx }],
  enunciado: (p, i) => enunciadoCtx(contexto(p.ctx), datosPit(p), i, p.k),
  figura: (p, idioma) => figuraPit(p, idioma, false),
  bien: p => V(p.c, p.u),
  rutas: [
    buena('cuadrados-y-raiz', {
      lineas: p => [i => `x² = ${n(p.a, i)}² + ${n(p.b, i)}²`, i => `x² = ${n(p.a * p.a, i)} + ${n(p.b * p.b, i)} = ${n(p.c * p.c, i)}`, i => `x = ${raiz(p.c * p.c, i)} = ${q(p.c, p.u, i)}`],
      valor: p => V(p.c, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: x² = a² + b², and then the square root.' : 'Está bien: x² = a² + b², y después la raíz cuadrada.'),
    }),
    buena('raiz-de-la-suma', {
      lineas: p => [i => `x = √(${n(p.a, i)}² + ${n(p.b, i)}²)`, i => `x = √(${n(p.a * p.a, i)} + ${n(p.b * p.b, i)}) = ${raiz(p.c * p.c, i)}`, i => `x = ${q(p.c, p.u, i)}`],
      valor: p => V(p.c, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: the square root of the sum of the squares.' : 'Está bien: la raíz cuadrada de la suma de los cuadrados.'),
    }),
    mala('sumar-sin-cuadrados', 3, {
      lineas: p => [i => `${n(p.a, i)} + ${n(p.b, i)} = ${n(p.a + p.b, i)}`, i => `x = ${q(p.a + p.b, p.u, i)}`],
      falsa: 2, valor: p => V(p.a + p.b, p.u),
      porque: (p, i) => `x² = ${n(p.a, i)}² + ${n(p.b, i)}² = ${n(p.c * p.c, i)}; x = ${raiz(p.c * p.c, i)} = ${q(p.c, p.u, i)}.`,
      corregida: p => i => `x = ${raiz(p.c * p.c, i)} = ${q(p.c, p.u, i)}`,
    }),
    mala('olvidar-la-raiz', 3, {
      lineas: p => [i => `x² = ${n(p.a * p.a, i)} + ${n(p.b * p.b, i)} = ${n(p.c * p.c, i)}`, i => `x = ${q(p.c * p.c, p.u, i)}`],
      falsa: 2, valor: p => V(p.c * p.c, p.u),
      porque: (p, i) => `x = ${raiz(p.c * p.c, i)} = ${q(p.c, p.u, i)}.`,
      corregida: p => i => `x = ${raiz(p.c * p.c, i)} = ${q(p.c, p.u, i)}`,
    }),
    mala('doble-por-cuadrado', 3, {
      lineas: p => [i => `${n(p.a, i)}² = ${n(2 * p.a, i)}  ${i === 'en' ? 'and' : 'y'}  ${n(p.b, i)}² = ${n(2 * p.b, i)}`, i => `x² = ${n(2 * p.a, i)} + ${n(2 * p.b, i)} = ${n(2 * (p.a + p.b), i)}`],
      falsa: 1, corrige: false, valor: p => V(2 * (p.a + p.b), p.u),
      porque: (p, i) => `${n(p.a, i)}² = ${n(p.a * p.a, i)}  ${i === 'en' ? 'and' : 'y'}  ${n(p.b, i)}² = ${n(p.b * p.b, i)}.`,
      corregida: p => i => `${n(p.a, i)}² = ${n(p.a * p.a, i)}  ${i === 'en' ? 'and' : 'y'}  ${n(p.b, i)}² = ${n(p.b * p.b, i)}`,
    }),
  ],
});
tipo({
  id: 'cateto', peso: 2, clase: 'pitagoras',
  params(rng) { for (;;) { const p = paramsPit(rng, false); if (p) return p; } },
  caso: p => ['pitagoras', { a: p.s, b: p.o, c: p.c, incognita: 'a', ctx: p.ctx }],
  enunciado: (p, i) => enunciadoCtx(contexto(p.ctx), datosPit(p), i, p.k),
  figura: (p, idioma) => figuraPit(p, idioma, true),
  bien: p => V(p.s, p.u),
  rutas: [
    buena('cuadrados-y-raiz', {
      lineas: p => [i => `x² + ${n(p.o, i)}² = ${n(p.c, i)}²`, i => `x² = ${n(p.c * p.c, i)} ${MENOS} ${n(p.o * p.o, i)} = ${n(p.s * p.s, i)}`, i => `x = ${raiz(p.s * p.s, i)} = ${q(p.s, p.u, i)}`],
      valor: p => V(p.s, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: x² + b² = c², so x² = c² − b², and then the square root.' : 'Está bien: x² + b² = c², así que x² = c² − b², y después la raíz cuadrada.'),
    }),
    buena('raiz-de-la-resta', {
      lineas: p => [i => `x = √(${n(p.c, i)}² ${MENOS} ${n(p.o, i)}²)`, i => `x = √(${n(p.c * p.c, i)} ${MENOS} ${n(p.o * p.o, i)}) = ${raiz(p.s * p.s, i)}`, i => `x = ${q(p.s, p.u, i)}`],
      valor: p => V(p.s, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: the square root of the hypotenuse squared minus the other leg squared.' : 'Está bien: la raíz cuadrada de la hipotenusa al cuadrado menos el otro cateto al cuadrado.'),
    }),
    mala('restar-los-lados', 3, {
      lineas: p => [i => `${n(p.c, i)} ${MENOS} ${n(p.o, i)} = ${n(p.c - p.o, i)}`, i => `x = ${q(p.c - p.o, p.u, i)}`],
      falsa: 2, valor: p => V(p.c - p.o, p.u),
      porque: (p, i) => `x² = ${n(p.c * p.c, i)} ${MENOS} ${n(p.o * p.o, i)} = ${n(p.s * p.s, i)}; x = ${raiz(p.s * p.s, i)} = ${q(p.s, p.u, i)}.`,
      corregida: p => i => `x = ${raiz(p.s * p.s, i)} = ${q(p.s, p.u, i)}`,
    }),
    mala('olvidar-la-raiz', 3, {
      lineas: p => [i => `x² = ${n(p.c * p.c, i)} ${MENOS} ${n(p.o * p.o, i)} = ${n(p.s * p.s, i)}`, i => `x = ${q(p.s * p.s, p.u, i)}`],
      falsa: 2, valor: p => V(p.s * p.s, p.u),
      porque: (p, i) => `x = ${raiz(p.s * p.s, i)} = ${q(p.s, p.u, i)}.`,
      corregida: p => i => `x = ${raiz(p.s * p.s, i)} = ${q(p.s, p.u, i)}`,
    }),
  ],
});

// 10 · Radio de una circunferencia (paquete 5)
tipo({
  id: 'radio', peso: 1, clase: 'circulo',
  params(rng) {
    const ctx = contexto('rueda-bici'), d = generarDatos(ctx, rng).diametro;
    return { d: num(d), u: d.unidad };
  },
  caso: p => ['circunferencia', { diametro: p.d, unidad: p.u, pide: 'radio' }],
  enunciado: (p, i) => enunciadoCtx(contexto('rueda-bici'), { diametro: cantidad(exacto(String(p.d)), p.u) }, i, 'radio'),
  figura: (p, idioma) => circulo({ radio: p.d / 2, elementos: ['centro', 'diametro'], rotulos: { diametro: true }, unidad: p.u, idioma }),
  bien: p => V(p.d / 2, p.u),
  rutas: [
    buena('mitad-del-diametro', {
      lineas: p => [i => `r = d : 2`, i => `r = ${q(p.d, p.u, i)} : 2 = ${q(p.d / 2, p.u, i)}`],
      valor: p => V(p.d / 2, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: the radius is half of the diameter.' : 'Está bien: el radio es la mitad del diámetro.'),
    }),
    buena('dividir-sin-formula', {
      lineas: p => [T('El radio es la mitad del diámetro.', 'The radius is half of the diameter.'), i => `${q(p.d, p.u, i)} : 2 = ${q(p.d / 2, p.u, i)}`],
      valor: p => V(p.d / 2, p.u),
      porque: (p, i) => (i === 'en' ? 'It is right: you divide the diameter by 2.' : 'Está bien: se divide el diámetro entre 2.'),
    }),
    mala('multiplicar-en-vez-de-dividir', 5, {
      lineas: p => [T('El radio es el doble del diámetro.', 'The radius is double the diameter.'), i => `2 · ${q(p.d, p.u, i)} = ${q(2 * p.d, p.u, i)}`],
      falsa: 1, valor: p => V(2 * p.d, p.u),
      porque: (p, i) => `${q(p.d, p.u, i)} : 2 = ${q(p.d / 2, p.u, i)}.`,
      corregida: p => T('El radio es la mitad del diámetro.', 'The radius is half of the diameter.'),
    }),
  ],
});

// ─── Clases, vecinos y nombres que no valen de distractor ──────────────────────

/** Errores que describen la misma cuenta que otro (nunca juntos de distractor): se confundirían. */
export const VECINOS = {
  'restar-solo-uno': ['contiguo-por-opuesto'], 'contiguo-por-opuesto': ['restar-solo-uno'],
  'perimetro-por-area': ['olvidar-entre-dos', 'unidad-cambiada', 'area-por-perimetro'], 'olvidar-entre-dos': ['perimetro-por-area'],
  'area-por-perimetro': ['unidad-cambiada', 'perimetro-por-area'],
  'medio-perimetro': ['sumar-sin-cuadrados'], 'sumar-sin-cuadrados': ['medio-perimetro'],
  'diametro-como-radio': ['multiplicar-en-vez-de-dividir'], 'multiplicar-en-vez-de-dividir': ['diametro-como-radio'],
};
/** «Ha puesto la unidad que no es» podría describir cualquier respuesta con unidad mal: no sale de distractor. */
export const NUNCA_DISTRACTOR = new Set(['unidad-cambiada']);

const rutasMalas = () => Object.values(TIPOS).flatMap(t => t.rutas.filter(r => r.error).map(r => ({ t, r })));
export const CLASE_DE = {};
export const PAQUETE_DE = {};
for (const { t, r } of rutasMalas()) { CLASE_DE[r.error] = CLASE_DE[r.error] ?? t.clase; PAQUETE_DE[r.error] = r.paq; }
/** unidad-cambiada sale en dos tipos de la misma clase. */
export const ERRORES = Object.keys(CLASE_DE);

export const LETRAS = ['A', 'B', 'C', 'D'];

// ─── Generación ────────────────────────────────────────────────────────────────

const rutaDe = (t, id) => TIPOS[t].rutas.find(r => r.id === id);
const rutaDeItem = item => rutaDe(item.t, item.ruta);
const rutaOk = (tp, r, p, bien) => {
  if (r.vale && !r.vale(p)) return false;
  const v = r.valor(p);
  if (!v || !decimalesOk(v.v) || Math.abs(v.v) > 100000) return false;
  // Un resultado malo con el mismo número que el bueno (18 m² contra 18 m) se daría por bueno al teclearlo.
  // Salvo en las rutas fuera del ej. 3 (donde no se teclea nada), que fallan justo por la unidad.
  return r.error ? (r.corrige === false ? !mismo(v, bien) : Math.abs(v.v - bien.v) > 1e-9) : mismo(v, bien);
};

/** Números de un tipo que no son un caso reservado, con la figura que se puede dibujar y el resultado exacto. */
export function conParams(tp, rng) {
  for (let k = 0; k < 800; k++) {
    const p = tp.params(rng);
    if (esReservado(...tp.caso(p))) continue;
    const bien = tp.bien(p);
    if (!decimalesOk(bien.v)) continue;
    try { tp.figura(p, 'es'); } catch { continue; }
    return p;
  }
  throw new Error(`El tipo «${tp.id}» no encuentra números`);
}

const tiposCon = (fecha, conError = true) => Object.values(TIPOS).filter(t => t.rutas.some(r => (conError ? r.error && r.paq <= paqueteHoy(fecha) : true)));
const sorteo = lista => lista.flatMap(t => Array(t.peso).fill(t));

const lineasDe = (tp, p, r) => [tp.enunciado(p, 'es') && L(i => tp.enunciado(p, i)), ...r.lineas(p).map(L)];

/** Las columnas posibles de un tipo con unos números (como mucho una por error), hasta el paquete de `fecha`. */
export function columnasPosibles(tp, p, fecha = hoy()) {
  const bien = tp.bien(p), vistas = new Set(), errores = new Set(), paq = paqueteHoy(fecha);
  const columna = r => {
    if (!rutaOk(tp, r, p, bien)) return null;
    const lineas = lineasDe(tp, p, r), k = JSON.stringify(lineas);
    if (vistas.has(k)) return null;
    vistas.add(k);
    return { ruta: r.id, lineas, falsa: r.error ? r.falsa : null, error: r.error, porque: L(i => r.porque(p, i)), corregida: r.error ? L(r.corregida(p)) : null };
  };
  const buenas = tp.rutas.filter(r => !r.error).map(columna).filter(Boolean);
  const malas = tp.rutas.filter(r => r.error && r.paq <= paq).map(columna).filter(c => c && !errores.has(c.error) && errores.add(c.error));
  return { bien: buenas, mal: malas };
}

/** Los distractores posibles de la pregunta de un error: de otro tipo de problema primero, sin vecinos ni «unidad»; solo errores ya dados. */
export function distractoresDe(error, fecha = hoy()) {
  const paq = paqueteHoy(fecha);
  const posibles = ERRORES.filter(d => d !== error && PAQUETE_DE[d] <= paq && !NUNCA_DISTRACTOR.has(d) && !(VECINOS[error] ?? []).includes(d));
  return { otros: posibles.filter(d => CLASE_DE[d] !== CLASE_DE[error]), mismos: posibles.filter(d => CLASE_DE[d] === CLASE_DE[error]) };
}

function elegirDistractores(rng, error, fecha, cuantos) {
  const { otros, mismos } = distractoresDe(error, fecha);
  return [...rng.barajar(otros), ...rng.barajar(mismos)].slice(0, cuantos);
}

/** Ejercicio 1: el mismo problema en 2-4 columnas, 1-2 bien y 1-2 mal. */
export function generarDonde(rng, sesion) {
  const fecha = typeof sesion === 'string' ? sesion : sesion?.fecha ?? hoy();
  const tipos = sorteo(tiposCon(fecha));
  for (let intento = 0; intento < 500; intento++) {
    const tp = rng.elegir(tipos), p = conParams(tp, rng), { bien, mal } = columnasPosibles(tp, p, fecha);
    if (!bien.length || !mal.length) continue;
    const dos = () => (rng.azar() < 0.6 ? 2 : 1);
    const elegidas = [...rng.barajar(bien).slice(0, dos()), ...rng.barajar(mal).slice(0, dos())];
    const columnas = rng.barajar(elegidas);
    const preguntas = columnas.map((c, col) => ({ c, col })).filter(({ c }) => c.error)
      .map(({ c, col }) => ({ col, opciones: rng.barajar([c.error, ...elegirDistractores(rng, c.error, fecha, 2)]), solucion: c.error }));
    if (preguntas.some(x => x.opciones.length < 3)) continue;
    return { tipo: 'donde', t: tp.id, p, enunciado: columnas[0].lineas[0], columnas, preguntas, solucion: columnas.map(c => c.falsa) };
  }
  throw new Error('generarDonde: no salen columnas');
}

const baseItem = (tipoItem, tp, p, r, extra = {}) => ({
  tipo: tipoItem, t: tp.id, p, ruta: r.id, lineas: lineasDe(tp, p, r), falsa: r.falsa, error: r.error, ...extra,
});

function generarUna(rng, fecha, filtro) {
  const tipos = sorteo(tiposCon(fecha).filter(t => t.rutas.some(r => r.error && r.paq <= paqueteHoy(fecha) && filtro(r))));
  for (let intento = 0; intento < 500; intento++) {
    const tp = rng.elegir(tipos), p = conParams(tp, rng), bien = tp.bien(p);
    const rutas = tp.rutas.filter(r => r.error && r.paq <= paqueteHoy(fecha) && filtro(r) && rutaOk(tp, r, p, bien));
    if (rutas.length) return { tp, p, r: rng.elegir(rutas) };
  }
  throw new Error('generarUna: no sale ninguna ruta');
}

/** Los cuatro nombres del ejercicio 2: el bueno y tres que no se han cometido, barajados. */
export function opcionesDeNombre(rng, error, fecha = hoy()) {
  return rng.barajar([error, ...elegirDistractores(rng, error, fecha, 3)]);
}

/** Ejercicio 2: ¿qué error es? */
export function generarQue(rng, sesion) {
  const fecha = typeof sesion === 'string' ? sesion : sesion?.fecha ?? hoy();
  const { tp, p, r } = generarUna(rng, fecha, () => true);
  return baseItem('que', tp, p, r, { opciones: opcionesDeNombre(rng, r.error, fecha), solucion: r.error });
}

/** Ejercicio 3: corrígelo (se teclea el resultado bueno). */
export function generarCorrige(rng, sesion) {
  const fecha = typeof sesion === 'string' ? sesion : sesion?.fecha ?? hoy();
  const { tp, p, r } = generarUna(rng, fecha, x => x.corrige !== false);
  return baseItem('corrige', tp, p, r, {});
}

export const resultadoBueno = item => aCantidad(TIPOS[item.t].bien(item.p));
export const resultadoMalo = item => aCantidad(rutaDeItem(item).valor(item.p));
export const unidadDe = item => TIPOS[item.t].bien(item.p).u;

/** Lo que escribe el alumno en «Corrígelo»: un número (con «°» o la unidad, si quiere) o null. */
export function leerResultado(texto, item, idioma = 'es') {
  const limpio = String(texto ?? '').replace(/[°º]/g, '').trim();
  const r = leerCantidad(limpio, { unidad: unidadDe(item) ?? undefined, idioma });
  return r.ok ? r.valor : null;
}

/** { acierto, error }: 'repite-el-error' si pone el resultado malo del compañero, 'otro-resultado' en el resto. */
export function corregirCorrige(item, escrito) {
  if (mismoValor(escrito, resultadoBueno(item))) return { acierto: true, error: null };
  const malo = resultadoMalo(item);
  const mismoNumero = escrito.valor.num * malo.valor.den === malo.valor.num * escrito.valor.den;
  return { acierto: false, error: mismoNumero ? 'repite-el-error' : 'otro-resultado' };
}

/** El resultado como texto, con «°» si son grados. */
export const textoResultado = (x, idioma, grados) => (grados ? `${aTexto(x, idioma)}°` : aTexto(x, idioma));
export const esAngulo = item => TIPOS[item.t].clase === 'angulos';

export const porque = (item, idioma) => rutaDeItem(item).porque(item.p, idioma);
/** La línea mala, bien hecha ({es, en}). */
export const lineaBuena = item => L(rutaDeItem(item).corregida(item.p));
/** La figura del problema, dibujada con los números del ítem (null si no lleva). */
export const figuraDe = (item, idioma) => TIPOS[item.t].figura(item.p, idioma);

export const claveItem = item => (item.columnas
  ? `${item.t}|${JSON.stringify(item.p)}|${item.columnas.map(c => c.ruta).join(',')}`
  : `${item.t}|${JSON.stringify(item.p)}|${item.ruta}`);

const ESCAPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const esc = s => String(s).replace(/[&<>]/g, c => ESCAPE[c]);
export const htmlLinea = (l, idioma) => esc(l[idioma]);

// ─── Ejercicio 4: elige el resultado (JL, 16-12-2026) ─────────────────────────────────────────────────────────
// Como en la U4-U7: los ejercicios 1-3 se retiran y en su lugar sale el problema de un tipo, con su figura, y 3 o 4
// resultados: el bueno y los de sus rutas malas ya dadas (paquete de la fecha), con esos números. Para que todos los
// tipos tengan dos distractores se añaden: π por el radio en la circunferencia (nombre y regla en textos.js), la
// unidad cambiada en el área del triángulo y dividir entre 100 en vez de multiplicar en la superficie. El ángulo
// opuesto y el radio, con un solo error, no salen. Ningún distractor vale lo mismo (número y unidad) que otro.
// Ítem: { tipo: 'elige', t, p, ruta: 'elige', enunciado: {es, en}, solucion (texto 'es'), opciones: [{ texto (es), en,
//         error }], como: [{es, en}] (las líneas de la primera ruta buena) }.

/** V() redondea a las centésimas: un valor con más decimales no es lo que da el error (0,035 no es 0,04). */
const sinRedondeo = (x, u) => (decimalesOk(x) ? V(x, u) : null);
const MAS_ELIGE = {
  circunferencia: [{ error: 'pi-por-radio', paq: 1, valor: p => sinRedondeo(1.57 * p.d, p.u) }],
  'area-triangulo': [{ error: 'unidad-cambiada', paq: 2, valor: p => V(p.b * p.h / 2, p.u) }],
  superficie: [{ error: 'subir-por-bajar', paq: 2, valor: p => sinRedondeo(p.v / 100, SALTOS[p.s][1]) }],
};
const textoV = (v, i, grados) => textoResultado(aCantidad(v), i, grados);

/** Los distractores de un tipo con unos números, hasta el paquete de `fecha`: { texto, en, error }, sin dos iguales. */
export function distractoresElige(tp, p, fecha = hoy()) {
  const paq = paqueteHoy(fecha), bien = tp.bien(p), vistos = [bien], grados = tp.clase === 'angulos', fuera = [];
  for (const r of [...tp.rutas.filter(x => x.error), ...(MAS_ELIGE[tp.id] ?? [])]) {
    if (r.paq > paq || (r.vale && !r.vale(p)) || fuera.some(o => o.error === r.error)) continue;
    const v = r.valor(p);
    if (!v || !decimalesOk(v.v) || v.v <= 0 || Math.abs(v.v) > 100000 || vistos.some(w => mismo(v, w))) continue;
    vistos.push(v);
    fuera.push({ texto: textoV(v, 'es', grados), en: textoV(v, 'en', grados), error: r.error });
  }
  return fuera;
}

export function generarElige(rng, sesion) {
  const fecha = typeof sesion === 'string' ? sesion : sesion?.fecha ?? hoy();
  const tipos = sorteo(Object.values(TIPOS).filter(t => t.rutas.some(r => r.error && r.paq <= paqueteHoy(fecha))));
  for (let intento = 0; intento < 500; intento++) {
    const tp = rng.elegir(tipos), p = conParams(tp, rng), malos = distractoresElige(tp, p, fecha);
    if (malos.length < 2) continue;
    const bien = tp.bien(p), grados = tp.clase === 'angulos';
    const buena1 = tp.rutas.find(r => !r.error && (!r.vale || r.vale(p)));
    const opciones = rng.barajar([{ texto: textoV(bien, 'es', grados), en: textoV(bien, 'en', grados), error: null }, ...rng.barajar(malos).slice(0, 3)]);
    return {
      tipo: 'elige', t: tp.id, p, ruta: 'elige', enunciado: L(i => tp.enunciado(p, i)), solucion: textoV(bien, 'es', grados),
      opciones, como: buena1.lineas(p).map(L),
    };
  }
  throw new Error('generarElige: no sale ningún ítem');
}
