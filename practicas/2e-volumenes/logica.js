// Práctica de 2.º «Volúmenes» (`2e-volumenes`, ficha 44 del reparto P2E): lógica pura (sin DOM ni red), probada por fuerza
// bruta en `tests/practicas-2e-volumenes.test.js`. Los volúmenes, sus pasos y la mayoría de los errores salen de
// `_comun/cuerpos.js`. Todas las respuestas son un campo con su unidad (cm³).
//
//   Ej. 1  2E-CUE-14  volumen de un prisma (cubo, ortoedro, base cuadrada, triangular o hexagonal): área de la base por altura
//   Ej. 2  2E-CUE-15  volumen de un cilindro (con el radio o con el diámetro)
//   Ej. 3  2E-CUE-16  volumen de una pirámide cuadrangular o de un cono (la tercera parte; la apotema y la generatriz sobran)
//   Ej. 4  2E-CUE-17  volumen de una esfera (con el radio o con el diámetro)
//   Ej. 5  2E-CUE-18  volumen de un cuerpo compuesto (suma) o hueco (resta)
//
// Medidas en cm; π ≈ 3,14 (la pieza común acepta también el resultado en función de π y el de la tecla π). Todo ítem
// tiene un volumen con 2 decimales como mucho (en inglés, «451.375» se lee como millares o como decimal).

import * as C from '../_comun/cuerpos.js';
import { Fraccion } from '../_comun/fracciones.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'solo-el-area-de-la-base': { nombre: P('Da el área de la base como si fuera el volumen', 'Gives the area of the base as the volume') },
  'arista-por-tres': { nombre: P('Multiplica la arista por 3 en vez de elevarla al cubo', 'Multiplies the edge by 3 instead of cubing it') },
  'sumar-las-medidas': { nombre: P('Suma las medidas en vez de multiplicarlas', 'Adds the measurements instead of multiplying them') },
  'base-sin-mitad': { nombre: P('Olvida dividir entre 2 al calcular el área de la base', 'Forgets to divide by 2 in the area of the base') },
  'radio-sin-cuadrar': { nombre: P('No eleva el radio al cuadrado', 'Does not square the radius') },
  'diametro-como-radio': { nombre: P('Usa el diámetro como si fuera el radio', 'Uses the diameter as the radius') },
  'tercio-de-mas-en-una-parte': { nombre: P('Divide entre 3 una parte que no es un cono ni una pirámide', 'Divides by 3 a part that is not a cone or a pyramid') },
  'tercio-en-ninguna': { nombre: P('Olvida dividir entre 3 la parte cónica o piramidal', 'Forgets to divide by 3 the conical or pyramid part') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? C.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'tercio-de-mas', 'olvidar-el-tercio', 'apotema-en-el-volumen', 'cuadrado-por-doble', 'esfera-cuadrado',
  'esfera-sin-cuatro-tercios', 'area-por-volumen', 'sumar-el-hueco', 'olvidar-el-hueco', 'olvidar-una-parte',
  'unidad-cuadrada-en-volumen', 'unidad-lineal',
  ...Object.keys(ERRORES_PROPIOS),
];

// --- Casos reservados -------------------------------------------------------------------

const ordena = v => (Array.isArray(v) ? v.map(ordena) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort((a, b) => a.localeCompare(b)).map(k => [k, ordena(v[k])])) : v);
const claveSpec = s => JSON.stringify(ordena(s));
export const clave1 = it => `1|${claveSpec(it.spec)}`;
export const clave2 = it => `2|${claveSpec(it.spec)}|${it.dato}`;
export const clave3 = it => `3|${claveSpec(it.spec)}`;
export const clave4 = it => `4|${claveSpec(it.spec)}|${it.dato}`;
export const clave5 = it => `5|${it.familia}|${claveSpec(it.spec)}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
export const huellaDe = (ejercicio, item) => C.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Cotas de realismo (todo en cm; figuras abstractas, sin contexto) --------------------------

export const COTAS = {
  arista: [2, 9], lado: [3, 16], altura: [3, 24], radio: [1, 12], largo: [2, 14],
  // Lo plano se evita: un cono con h < r/2 o una pirámide con h < lado/3 apenas se ve.
  conoMinimo: 0.5, piramideMinimo: 1 / 3,
  // Ninguna respuesta con más de dos decimales (en inglés, «451.375» se lee como millares o decimal) ni de cinco cifras.
  decimalesMax: 2, volumenMax: 9999,
};

export const cuerpoDe = spec => C.cuerpo({ unidad: 'cm', ...spec });
const entero = x => Number.isInteger(Number(x));
const num = x => Number(x);
/** Un número (con decimales) como fracción exacta, para `C.medida`. */
const F = x => new Fraccion(Math.round(x * 1e6), 1e6).simplificar();
const cm3 = x => C.medida(F(x), 'cm³');
/** Un Fraccion o un número de la pieza a número. */
const aNumero = f => (typeof f === 'number' ? f : Number(f.num) / Number(f.den));

// --- Lectura y corrección de lo que teclea el alumno ------------------------------------------

/** El resultado exacto del ítem (`Resultado` de la pieza: exacto con π, unidad, valor, pasos, texto). */
export const solucion = it => C.volumen(cuerpoDe(it.spec));

/** { ok: false, mensaje } | { ok: true }: ¿se entiende lo escrito? */
export function leerRespuesta(it, texto, idioma = 'es') {
  const t = String(texto ?? '').trim();
  if (t === '') return { ok: false, vacio: true };
  const r = C.leerMedida(t, { unidad: solucion(it).unidad, idioma });
  return r.ok || r.motivo === 'unidad-que-no-toca' ? { ok: true } : { ok: false, mensaje: r.mensaje };
}

/** Errores propios del ítem: [{ valor: Medida, error }] (pueden repetir el valor de la correcta: `cands` los filtra). */
function propios(it) {
  const s = it.spec, c = cuerpoDe(s), ab = it.ej <= 3 ? aNumero(C.areaBase(c).valor.valor) : null;
  const pi = aNumero(C.PI);
  const out = [];
  const pon = (error, v) => { if (v !== null && Number.isFinite(v)) out.push({ valor: cm3(v), error }); };
  switch (it.ej) {
    case 1:
      pon('solo-el-area-de-la-base', ab);
      if (s.tipo === 'cubo') pon('arista-por-tres', 3 * s.arista);
      if (s.tipo === 'ortoedro') pon('sumar-las-medidas', s.largo + s.ancho + s.alto);
      if (s.tipo === 'prisma' && s.n === 4) pon('sumar-las-medidas', 2 * s.lado + s.altura);
      if (s.tipo === 'prisma' && s.n === 3) pon('base-sin-mitad', s.lado * s.alturaBase * s.altura);
      if (s.tipo === 'prisma' && s.n === 6) pon('base-sin-mitad', 6 * s.lado * s.apotemaBase * s.altura);
      break;
    case 2: {
      pon('solo-el-area-de-la-base', ab);
      pon('radio-sin-cuadrar', pi * s.radio * s.altura);
      if (it.dato === 'diametro') pon('diametro-como-radio', pi * (2 * s.radio) ** 2 * s.altura);
      break;
    }
    case 3:
      pon('solo-el-area-de-la-base', ab);
      break;
    case 4:
      if (it.dato === 'diametro') pon('diametro-como-radio', (4 / 3) * pi * (2 * s.radio) ** 3);
      break;
    case 5:
      if (s.tipo === 'compuesto') {
        const vs = c.partes.map(p => aNumero(C.volumen(p).valor.valor));
        const redondas = c.partes.map(p => ['piramide', 'cono'].includes(p.tipo));
        // el tercio que falta: la parte cónica o piramidal con su volumen multiplicado por 3
        pon('tercio-en-ninguna', vs.reduce((t, v, k) => t + (redondas[k] ? 3 * v : v), 0));
        // el tercio de más: la otra parte también dividida entre 3
        pon('tercio-de-mas-en-una-parte', vs.reduce((t, v, k) => t + (redondas[k] ? v : v / 3), 0));
      }
      break;
    default: break;
  }
  return out;
}

/** Los candidatos a distractor del ítem, con su error: [{ valor, error }] distintos de la correcta y entre sí. */
export function cands(it) {
  const c = cuerpoDe(it.spec), sol = solucion(it).valor;
  let ids;
  switch (it.ej) {
    case 1: ids = [['tercio-de-mas', c]]; break;
    case 2: ids = [['tercio-de-mas', c], ['cuadrado-por-doble', c]]; break;
    case 3: ids = [['olvidar-el-tercio', c], ['apotema-en-el-volumen', c], ...(c.tipo === 'cono' ? [['cuadrado-por-doble', c]] : [])]; break;
    case 4: ids = [['esfera-cuadrado', c], ['esfera-sin-cuatro-tercios', c], ['area-por-volumen', c]]; break;
    case 5: ids = c.tipo === 'hueco'
      ? [['sumar-el-hueco', c], ['olvidar-el-hueco', c]]
      : [['olvidar-una-parte', c, 0], ['olvidar-una-parte', c, 1]];
      break;
    default: throw new Error(`ejercicio ${it.ej}`);
  }
  const salida = C.distractores(ids, sol);
  for (const p of propios(it)) {
    if (C.mismaMedida(p.valor, sol) || salida.some(x => C.mismaMedida(x.valor, p.valor))) continue;
    salida.push(p);
  }
  return salida;
}

/** Corrige lo escrito: { acierto, error } (error = nombre del error típico, 'otro-error' o null si acierta). */
export function evaluar(it, texto, idioma = 'es') {
  const sol = solucion(it);
  const r = C.comprobarMedida(texto, sol, { idioma });
  if (r.ok) return { acierto: true, error: null };
  if (r.motivo === 'dimension' && ERRORES_USADOS.includes(r.error)) return { acierto: false, error: r.error };
  const leido = C.leerMedida(texto, { unidad: sol.unidad, idioma });
  if (leido.ok) {
    const c = cands(it).find(x => C.mismaMedida(leido.valor, x.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}

// --- Ej. 1: prisma ------------------------------------------------------------------------------

// Alturas de la base «de clase» (una cifra decimal, como en la pizarra): lado → apotema del hexágono y altura del triángulo.
const APOTEMA_HEXAGONO = { 4: 3.5, 6: 5.2, 8: 6.9, 10: 8.7 };
const ALTURA_TRIANGULO = { 4: 3.5, 6: 5.2, 8: 6.9, 10: 8.7 };
export const FAMILIAS1 = ['cubo', 'ortoedro', 'cuadrangular', 'triangular', 'hexagonal'];

export function generar1Bruto(rng) {
  const familia = rng.elegir(FAMILIAS1);
  let spec;
  switch (familia) {
    case 'cubo': spec = { tipo: 'cubo', arista: rng.entero(2, 9) }; break;
    case 'ortoedro': {
      const [a, b, c] = rng.barajar([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 3);
      spec = { tipo: 'ortoedro', largo: Math.max(a, b), ancho: Math.min(a, b), alto: c }; break;
    }
    case 'cuadrangular': { const lado = rng.entero(3, 9); let altura = rng.entero(4, 14); if (altura === lado) altura++; spec = { tipo: 'prisma', n: 4, lado, altura }; break; }
    case 'triangular': { const lado = rng.elegir([4, 6, 8, 10]); spec = { tipo: 'prisma', n: 3, lado, altura: rng.entero(4, 14), alturaBase: ALTURA_TRIANGULO[lado] }; break; }
    default: { const lado = rng.elegir([4, 6, 8, 10]); spec = { tipo: 'prisma', n: 6, lado, altura: rng.entero(4, 12), apotemaBase: APOTEMA_HEXAGONO[lado] }; }
  }
  return { ej: 1, familia, spec };
}
export const generar1 = sinReservados(1, generar1Bruto);

// --- Ej. 2: cilindro ----------------------------------------------------------------------------

export function generar2Bruto(rng) {
  const radio = rng.entero(2, 10), dato = rng.elegir(['radio', 'diametro']);
  return { ej: 2, spec: { tipo: 'cilindro', radio, altura: rng.entero(3, 20) }, dato };
}
export const generar2 = sinReservados(2, generar2Bruto);

// --- Ej. 3: pirámide cuadrangular y cono -----------------------------------------------------------

const comoNumeros = (t, claves) => Object.fromEntries(claves.map(k => [k, num(t[k].valueOf ? t[k].valueOf() : t[k])]));
const divisiblePorTres = (a, b) => (a * a * b) % 3 === 0;

/** Pirámides de base cuadrada con lado, altura y apotema enteros, sin aplastar y con el volumen decimal exacto. */
export const PIRAMIDES = C.ternasCuerpo('piramide', { max: 60 })
  .map(t => comoNumeros(t, ['lado', 'altura', 'apotema']))
  .filter(t => [t.lado, t.altura, t.apotema].every(entero) && t.altura >= t.lado * COTAS.piramideMinimo
    && t.lado >= 4 && t.lado <= COTAS.lado[1] && t.altura <= COTAS.altura[1] && divisiblePorTres(t.lado, t.altura));

/** Conos con radio, altura y generatriz enteros, sin aplastar y con el volumen decimal exacto. */
export const CONOS = C.ternasCuerpo('cono', { max: 60 })
  .map(t => comoNumeros(t, ['radio', 'altura', 'generatriz']))
  .filter(t => [t.radio, t.altura, t.generatriz].every(entero) && t.altura >= t.radio * COTAS.conoMinimo
    && t.radio >= 3 && t.radio <= COTAS.radio[1] && t.altura <= COTAS.altura[1] && divisiblePorTres(t.radio, t.altura));

export function generar3Bruto(rng) {
  if (rng.azar() < 0.5) {
    const t = rng.elegir(PIRAMIDES);
    return { ej: 3, familia: 'piramide', spec: { tipo: 'piramide', n: 4, lado: t.lado, altura: t.altura, apotema: t.apotema } };
  }
  const t = rng.elegir(CONOS);
  return { ej: 3, familia: 'cono', spec: { tipo: 'cono', radio: t.radio, altura: t.altura, generatriz: t.generatriz } };
}
export const generar3 = sinReservados(3, generar3Bruto);

// --- Ej. 4: esfera ------------------------------------------------------------------------------------

/** Radios con el volumen decimal exacto con π ≈ 3,14: V = 14,13 · k³ para r = 1,5 · k. */
export const RADIOS_ESFERA = [1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12];

export function generar4Bruto(rng) {
  return { ej: 4, spec: { tipo: 'esfera', radio: rng.elegir(RADIOS_ESFERA) }, dato: rng.elegir(['radio', 'diametro']) };
}
export const generar4 = sinReservados(4, generar4Bruto);

// --- Ej. 5: compuesto o hueco ------------------------------------------------------------------------

export const FAMILIAS5 = ['cilindro-cono', 'cilindro-semiesfera', 'cubo-piramide', 'caja-hueca', 'tubo'];

function sortear5(rng) {
  const familia = rng.elegir(FAMILIAS5);
  switch (familia) {
    case 'cilindro-cono': {
      const radio = rng.entero(2, 6);
      return { ej: 5, familia, spec: { tipo: 'compuesto', partes: [
        { tipo: 'cilindro', radio, altura: rng.entero(3, 10) }, { tipo: 'cono', radio, altura: rng.elegir([3, 6, 9]) }] } };
    }
    case 'cilindro-semiesfera': {
      const radio = rng.elegir([3, 6, 9]);
      return { ej: 5, familia, spec: { tipo: 'compuesto', partes: [
        { tipo: 'cilindro', radio, altura: rng.entero(3, 12) }, { tipo: 'semiesfera', radio }] } };
    }
    case 'cubo-piramide': {
      const arista = rng.entero(3, 9);
      const alturas = [3, 4, 5, 6, 7, 8, 9].filter(h => divisiblePorTres(arista, h) && h >= arista * COTAS.piramideMinimo);
      return { ej: 5, familia, spec: { tipo: 'compuesto', partes: [
        { tipo: 'cubo', arista }, { tipo: 'piramide', n: 4, lado: arista, altura: rng.elegir(alturas) }] } };
    }
    case 'caja-hueca': {
      const largo = rng.entero(8, 14), ancho = rng.entero(6, 10), alto = rng.entero(5, 12);
      return { ej: 5, familia, spec: { tipo: 'hueco',
        exterior: { tipo: 'ortoedro', largo, ancho, alto },
        interior: { tipo: 'cilindro', radio: rng.entero(1, Math.floor(Math.min(largo, ancho) * 0.48)), altura: rng.entero(Math.ceil(alto / 2), alto) } } };
    }
    default: {
      const radio = rng.entero(4, 9);
      return { ej: 5, familia, spec: { tipo: 'hueco',
        exterior: { tipo: 'cilindro', radio, altura: rng.entero(4, 15) },
        interior: { tipo: 'cilindro', radio: rng.entero(2, radio - 1), altura: 0 } } };
    }
  }
}
/** El tubo tiene el hueco de lado a lado: el interior toma la altura del exterior. */
function cierraTubo(it) {
  if (it.familia === 'tubo') it.spec.interior.altura = it.spec.exterior.altura;
  return it;
}
export const generar5Bruto = rng => cierraTubo(sortear5(rng));
export const generar5 = sinReservados(5, generar5Bruto);

// --- Lo que se rotula en la figura del enunciado ---------------------------------------------------

export function rotulosDe(it) {
  const s = it.spec;
  switch (it.ej) {
    case 1:
      switch (s.tipo) {
        case 'cubo': return { arista: true };
        case 'ortoedro': return { largo: true, ancho: true, alto: true };
        default: return { lado: true, altura: true, ...(s.n === 3 ? { alturaBase: true } : {}), ...(s.n === 6 ? { apotemaBase: true } : {}) };
      }
    case 2: return { [it.dato]: true, altura: true };
    case 3: return s.tipo === 'piramide' ? { lado: true, altura: true, apotema: true } : { radio: true, altura: true, generatriz: true };
    case 4: return { [it.dato]: true };
    case 5:
      switch (it.familia) {
        case 'cilindro-cono': return [{ radio: true, altura: true }, { altura: true }];
        case 'cilindro-semiesfera': return [{ radio: true, altura: true }, {}];
        case 'cubo-piramide': return [{ arista: true }, { altura: true }];
        case 'caja-hueca': return { exterior: { largo: true, ancho: true, alto: true }, interior: { radio: true, altura: true } };
        default: return { exterior: { radio: true, altura: true }, interior: { radio: true } };
      }
    default: throw new Error(`ejercicio ${it.ej}`);
  }
}

/** Las medidas que rotula la figura, para el texto alternativo de los compuestos y los huecos (sin el resultado). */
export function altDe(it, idioma) {
  const s = it.spec, en = idioma === 'en', n = x => C.medidaATexto(C.medida(F(num(x)), 'cm'), idioma);
  if (it.ej !== 5) return null;
  switch (it.familia) {
    case 'cilindro-cono': return en
      ? `A cylinder (radius ${n(s.partes[0].radio)}, height ${n(s.partes[0].altura)}) with a cone on top (height ${n(s.partes[1].altura)}), drawn in perspective.`
      : `Un cilindro (radio ${n(s.partes[0].radio)}, altura ${n(s.partes[0].altura)}) con un cono encima (altura ${n(s.partes[1].altura)}), dibujado en perspectiva.`;
    case 'cilindro-semiesfera': return en
      ? `A cylinder (radius ${n(s.partes[0].radio)}, height ${n(s.partes[0].altura)}) with a hemisphere of the same radius on top, drawn in perspective.`
      : `Un cilindro (radio ${n(s.partes[0].radio)}, altura ${n(s.partes[0].altura)}) con una semiesfera del mismo radio encima, dibujado en perspectiva.`;
    case 'cubo-piramide': return en
      ? `A cube (edge ${n(s.partes[0].arista)}) with a square pyramid on top (height ${n(s.partes[1].altura)}), drawn in perspective.`
      : `Un cubo (arista ${n(s.partes[0].arista)}) con una pirámide cuadrangular encima (altura ${n(s.partes[1].altura)}), dibujado en perspectiva.`;
    case 'caja-hueca': return en
      ? `A block ${n(s.exterior.largo)} long, ${n(s.exterior.ancho)} wide and ${n(s.exterior.alto)} high, with a cylindrical hole open at the top (radius ${n(s.interior.radio)}, ${n(s.interior.altura)} deep), drawn in perspective.`
      : `Un bloque de ${n(s.exterior.largo)} de largo, ${n(s.exterior.ancho)} de ancho y ${n(s.exterior.alto)} de alto, con un agujero cilíndrico abierto por arriba (radio ${n(s.interior.radio)}, ${n(s.interior.altura)} de profundidad), dibujado en perspectiva.`;
    default: return en
      ? `A cylinder of radius ${n(s.exterior.radio)} and height ${n(s.exterior.altura)} with a cylindrical hole of radius ${n(s.interior.radio)} running through it, drawn in perspective.`
      : `Un cilindro de radio ${n(s.exterior.radio)} y altura ${n(s.exterior.altura)} con un hueco cilíndrico de radio ${n(s.interior.radio)} de lado a lado, dibujado en perspectiva.`;
  }
}

export { P };
