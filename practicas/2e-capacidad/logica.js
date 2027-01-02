// Práctica de 2.º «Volumen y capacidad» (`2e-capacidad`, ficha 45 del reparto P2E): lógica pura (sin DOM ni red), probada por
// fuerza bruta en `tests/practicas-2e-capacidad.test.js`. Las medidas, los cambios de unidad, los llenados, las estimaciones y
// las situaciones salen de `_comun/cuerpos.js`.
//
//   Ej. 1  2E-CUE-13  cambiar de unidad (m³, dm³, cm³, L, mL): un campo con la unidad de llegada
//   Ej. 2  2E-CUE-19  litros de un ortoedro y minutos que tarda en llenarse: un campo en minutos
//   Ej. 3  2E-CUE-20  qué se mide y en qué unidad: elegir entre cuatro «magnitud (unidad)»
//   Ej. 4  2E-CUE-21  la estimación creíble de un objeto cotidiano: elegir entre cuatro órdenes de magnitud
//
// Toda respuesta numérica tiene como mucho 2 decimales (en inglés, «1.125» se lee como millares o como decimal).

import * as C from '../_comun/cuerpos.js';
import { Fraccion } from '../_comun/fracciones.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = x => new Fraccion(Math.round(x * 1e6), 1e6).simplificar();
const aNumero = f => (typeof f === 'number' ? f : Number(f.num) / Number(f.den));
const decimales = x => (String(Math.round(x * 1e6) / 1e6).split('.')[1] ?? '').length;

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'sin-pasar-a-litros': { nombre: P('Divide los m³ entre el caudal sin pasarlos a litros', 'Divides the m³ by the flow rate without changing them into litres') },
  'confunde-longitud': { nombre: P('Confunde con una longitud', 'Mixes it up with a length') },
  'confunde-superficie': { nombre: P('Confunde con una superficie', 'Mixes it up with an area') },
  'confunde-volumen': { nombre: P('Confunde con un volumen', 'Mixes it up with a volume') },
  'confunde-capacidad': { nombre: P('Confunde con una capacidad', 'Mixes it up with a capacity') },
  'confunde-masa': { nombre: P('Confunde con una masa', 'Mixes it up with a mass') },
  'demasiado-grande': { nombre: P('Elige una cantidad mucho mayor de lo creíble', 'Picks a quantity far too big to be realistic') },
  'demasiado-pequeno': { nombre: P('Elige una cantidad mucho menor de lo creíble', 'Picks a quantity far too small to be realistic') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? C.ERRORES_TIPICOS[id]?.nombre ?? null;
export const ERRORES_USADOS = [
  'saltos-de-10', 'saltos-de-100', 'subir-por-bajar', 'litro-es-cm3', 'litro-es-m3',
  'multiplicar-por-caudal', 'caudal-entre-volumen', ...Object.keys(ERRORES_PROPIOS),
];

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.valor}|${it.de}|${it.a}`;
export const clave2 = it => `2|${it.contexto}|${it.largo}|${it.ancho}|${it.alto}|${it.caudal}`;
export const clave3 = it => `3|${it.situacion}`;
export const clave4 = it => `4|${it.objeto}`;
const CLAVES = [null, clave1, clave2, clave3, clave4];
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

// --- Ej. 1: cambiar de unidad --------------------------------------------------------------------

export const PARES1 = [
  ['m³', 'dm³'], ['dm³', 'm³'], ['dm³', 'cm³'], ['cm³', 'dm³'], ['m³', 'L'], ['L', 'm³'], ['dm³', 'L'], ['L', 'dm³'],
  ['cm³', 'mL'], ['mL', 'cm³'], ['L', 'mL'], ['mL', 'L'], ['cm³', 'L'], ['L', 'cm³'],
];
export const VALORES1 = [
  0.5, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 12, 15, 20, 25, 40, 50, 75, 120, 250, 300, 450, 500, 600, 750, 800,
  1200, 1500, 2000, 2500, 3000, 4500, 5000, 8000, 12000, 15000, 25000,
];
export const COTAS1 = { decimalesMax: 2, min: 0.01, max: 99999 };

export const medida1 = it => C.medida(F(it.valor), it.de);
export const cambio1 = it => C.cambiarUnidadVolumen(medida1(it), it.a);
const valido1 = it => {
  const v = aNumero(cambio1(it).resultado.valor);
  return v >= COTAS1.min && v <= COTAS1.max && decimales(v) <= COTAS1.decimalesMax && v !== it.valor;
};
export function generar1Bruto(rng) {
  for (;;) {
    const [de, a] = rng.elegir(PARES1), it = { ej: 1, valor: rng.elegir(VALORES1), de, a };
    if (valido1(it)) return it;
  }
}
export const generar1 = sinReservados(1, generar1Bruto);

// --- Ej. 2: un ortoedro que se llena ----------------------------------------------------------------

const rango = (a, b, paso) => { const v = []; for (let x = a; x <= b + 1e-9; x += paso) v.push(Math.round(x * 100) / 100); return v; };
export const CONTEXTOS2 = [
  { id: 'acuario', unidad: 'dm', largo: rango(6, 12, 1), ancho: rango(3, 5, 1), alto: rango(3, 6, 1), litros: [40, 150], caudal: [6, 12] },
  { id: 'hinchable', unidad: 'm', largo: rango(1.5, 3, 0.5), ancho: rango(1, 2, 0.5), alto: [0.5, 1], litros: [1000, 5000], caudal: [15, 25] },
  { id: 'deposito', unidad: 'dm', largo: rango(10, 20, 1), ancho: rango(8, 12, 1), alto: rango(5, 12, 1), litros: [500, 2000], caudal: [15, 25] },
];
const factorLitros = c => (c.unidad === 'm' ? 1000 : 1);
/** Todas las combinaciones creíbles de cada contexto: el volumen y el caudal en su intervalo y el tiempo con una cifra decimal como mucho. */
export const COMBOS2 = Object.fromEntries(CONTEXTOS2.map(c => {
  const lista = [];
  for (const largo of c.largo) for (const ancho of c.ancho) for (const alto of c.alto) {
    const litros = Math.round(largo * ancho * alto * factorLitros(c));
    if (litros < c.litros[0] || litros > c.litros[1]) continue;
    for (let caudal = c.caudal[0]; caudal <= c.caudal[1]; caudal++) {
      if ((litros * 10) % caudal === 0) lista.push({ largo, ancho, alto, caudal });
    }
  }
  return [c.id, lista];
}));

export function generar2Bruto(rng) {
  const c = rng.elegir(CONTEXTOS2);
  return { ej: 2, contexto: c.id, unidad: c.unidad, ...rng.elegir(COMBOS2[c.id]) };
}
export const generar2 = sinReservados(2, generar2Bruto);

export const cuerpo2 = it => C.cuerpo({ tipo: 'ortoedro', unidad: it.unidad, largo: it.largo, ancho: it.ancho, alto: it.alto });
const litros2 = it => Math.round(it.largo * it.ancho * it.alto * (it.unidad === 'm' ? 1000 : 1));

// --- Ej. 3: qué se mide ---------------------------------------------------------------------------------

export const UNIDAD_TIPICA = { longitud: 'm', superficie: 'm²', volumen: 'm³', capacidad: 'L', masa: 'kg' };
/** Situaciones sin doble lectura: se han quitado las que pueden medirse con otra magnitud (la carga de un camión, la tierra de un hoyo…). */
export const SITUACIONES3 = C.SITUACIONES_MEDIDA.filter(s => !['camion', 'hoyo', 'ducha'].includes(s.id));
const sit3 = id => SITUACIONES3.find(s => s.id === id);
export const clavePar = (magnitud, unidad) => `${magnitud}|${unidad}`;
export const separaPar = p => { const [magnitud, unidad] = p.split('|'); return { magnitud, unidad }; };

export function generar3Bruto(rng) {
  const s = rng.elegir(SITUACIONES3);
  const correctaMag = s.validas.includes('capacidad') ? 'capacidad' : s.validas[0];
  const pool = Object.keys(UNIDAD_TIPICA).filter(m => !s.validas.includes(m)
    && !(['volumen', 'capacidad'].includes(correctaMag) && ['volumen', 'capacidad'].includes(m)));
  const malos = rng.barajar(pool).slice(0, 3).map(m => clavePar(m, UNIDAD_TIPICA[m]));
  const correcta = clavePar(correctaMag, s.unidad);
  return { ej: 3, situacion: s.id, correcta, opciones: rng.barajar([correcta, ...malos]) };
}
export const generar3 = sinReservados(3, generar3Bruto);
export const correcta3 = it => it.opciones.indexOf(it.correcta);
export const error3 = (it, i) => `confunde-${separaPar(it.opciones[i]).magnitud}`;
export const etiqueta3 = (par, idioma) => {
  const { magnitud, unidad } = separaPar(par), t = C.MAGNITUDES[magnitud][idioma];
  return `${t[0].toUpperCase()}${t.slice(1)} (${unidad})`;
};
export const textoSituacion3 = (it, idioma) => sit3(it.situacion).texto[idioma];

// --- Ej. 4: estimaciones ---------------------------------------------------------------------------------

export const OBJETOS4 = C.ESTIMACIONES.map(e => e.id);
const guardar4 = m => ({ v: aNumero(m.valor), u: m.unidad });
export const medida4 = o => C.medida(F(o.v), o.u);

export function generar4Bruto(rng) {
  const id = rng.elegir(OBJETOS4), e = C.ESTIMACIONES.find(x => x.id === id);
  for (let i = 0; i < 200; i++) {
    const r = C.opcionesEstimacion(e.id, rng);
    const ops = r.opciones.map(guardar4);
    // Un dado de parchís (≈ 1,6 cm de arista, ≈ 4 cm³) queda entre 2 cm³ y 20 cm³: ahí el ×10 hacia arriba no es inequívoco.
    const dudosa = o => e.id === 'dado' && C.mismaMedida(medida4(o), C.medida(F(20), 'cm³'));
    if (ops.every(o => o.v >= 0.01 && o.v <= 99999 && decimales(o.v) <= 2 && !dudosa(o))) {
      return { ej: 4, objeto: e.id, escala: e.escala, correcta: guardar4(r.correcta), opciones: ops };
    }
  }
  throw new Error(`estimación «${e.id}» sin opciones legibles`);
}
export const generar4 = sinReservados(4, generar4Bruto);
export const correcta4 = it => it.opciones.findIndex(o => C.mismaMedida(medida4(o), medida4(it.correcta)));
export const error4 = (it, i) => (Number(medida4(it.opciones[i]).valorBase().num) / Number(medida4(it.opciones[i]).valorBase().den)
  > Number(medida4(it.correcta).valorBase().num) / Number(medida4(it.correcta).valorBase().den) ? 'demasiado-grande' : 'demasiado-pequeno');
export const objeto4 = (it, idioma) => C.ESTIMACIONES.find(e => e.id === it.objeto).objeto[idioma];
export const rango4 = it => C.ESTIMACIONES.find(e => e.id === it.objeto).rango;
/** Cuántas veces mayor (o menor) es la opción que la creíble, redondeado a la potencia de 10 más cercana. */
export function veces4(it, i) {
  const a = medida4(it.opciones[i]).valorBase(), b = medida4(it.correcta).valorBase();
  const r = (Number(a.num) / Number(a.den)) / (Number(b.num) / Number(b.den));
  return r >= 1 ? Math.round(r) : Math.round(1 / r);
}

// --- Solución, lectura y corrección (ej. 1 y 2, con campo) -----------------------------------------------

/** { valor: Medida, unidad, texto(idioma), pasos: [{es,en}] } */
export function solucion(it) {
  if (it.ej === 1) {
    const { resultado, pasos } = cambio1(it);
    return { valor: resultado, unidad: it.a, texto: i => C.medidaATexto(resultado, i), pasos };
  }
  if (it.ej === 2) {
    const v = C.volumen(cuerpo2(it));
    const t = C.tiempoDeLlenado(v.valor, it.caudal);
    return { valor: t.valor, unidad: 'min', texto: i => C.medidaATexto(t.valor, i), pasos: [...v.pasos, ...t.pasos], volumen: v };
  }
  if (it.ej === 3) { const t = i => etiqueta3(it.correcta, i); return { texto: t, unidad: null, pasos: [] }; }
  const t = i => C.medidaATexto(medida4(it.correcta), i);
  return { texto: t, unidad: null, pasos: [] };
}

/** { ok: false, mensaje } | { ok: true }: ¿se entiende lo escrito? */
export function leerRespuesta(it, texto, idioma = 'es') {
  const t = String(texto ?? '').trim();
  if (t === '') return { ok: false, vacio: true };
  const r = C.leerMedida(t, { unidad: solucion(it).unidad, idioma });
  return r.ok || r.motivo === 'unidad-que-no-toca' ? { ok: true } : { ok: false, mensaje: r.mensaje };
}

function propios2(it) {
  if (it.unidad !== 'm') return [];
  const m3 = it.largo * it.ancho * it.alto / it.caudal;
  return [{ valor: C.medida(F(m3), 'min'), error: 'sin-pasar-a-litros' }];
}

/** Los candidatos a distractor del ítem, con su error: [{ valor, error }] distintos de la correcta y entre sí. */
export function cands(it) {
  const sol = solucion(it).valor;
  let salida;
  if (it.ej === 1) {
    const m = medida1(it);
    salida = C.distractores([['saltos-de-10', m, it.a], ['saltos-de-100', m, it.a], ['subir-por-bajar', m, it.a], ['litro-es-cm3', m, it.a], ['litro-es-m3', m, it.a]], sol);
  } else if (it.ej === 2) {
    const v = solucion(it).volumen.valor;
    salida = C.distractores([['multiplicar-por-caudal', v, it.caudal], ['caudal-entre-volumen', v, it.caudal]], sol);
    for (const p of propios2(it)) if (!C.mismaMedida(p.valor, sol) && !salida.some(x => C.mismaMedida(x.valor, p.valor))) salida.push(p);
  } else throw new Error(`ejercicio ${it.ej}`);
  return salida;
}

/** Corrige lo escrito: { acierto, error } (error = nombre del error típico, 'otro-error' o null si acierta). */
export function evaluar(it, texto, idioma = 'es') {
  const sol = solucion(it);
  const r = C.comprobarMedida(texto, sol.valor, { idioma });
  if (r.ok) return { acierto: true, error: null };
  const leido = C.leerMedida(texto, { unidad: sol.unidad, idioma });
  if (leido.ok) {
    const c = cands(it).find(x => C.mismaMedida(leido.valor, x.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}

export { P, litros2, F, aNumero };
