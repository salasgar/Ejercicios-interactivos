// Práctica de 2.º «Analiza los datos» (`2e-analiza-los-datos`, ficha 50 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-analiza-los-datos.test.js`. Datos, medidas, hoja de cálculo, frases y
// errores típicos salen de `_comun/estadistica.js`.
//
//   Ej. 1  2E-EST-17  el dato que falta conocida la media (un número) · cómo cambia la media al añadir o quitar un dato (elegir)
//   Ej. 2  2E-EST-18  qué medida representa mejor los datos (elegir): con un dato atípico o con una variable cualitativa
//   Ej. 3  2E-EST-19  qué función de la hoja de cálculo responde una pregunta, o qué pregunta responde una fórmula (elegir)
//   Ej. 4  2E-EST-20  qué conclusión se sigue de una tabla, o de dos grupos (elegir una verdadera entre tres falsas)

import { Fraccion } from '../_comun/fracciones.js';
import * as E from '../_comun/estadistica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const flo = q => q.num / q.den;
const igual = (a, b) => a.num * b.den === b.num * a.den;
export const num = (x, idioma) => E.num(x, idioma);

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_FALTA = ['falta-es-la-media', 'falta-sin-restar', 'falta-con-n-menos-1'];
export const ERRORES_CAMBIO = ['cambio-elige-sube', 'cambio-elige-baja', 'cambio-elige-igual'];
export const ERRORES_MEDIDA = ['medida-elige-media', 'medida-elige-mediana', 'medida-elige-moda'];
export const FUNCIONES3 = ['promedio', 'mediana', 'moda', 'contarSi'];
export const ERRORES_FUNCION = FUNCIONES3.map(f => `funcion-elige-${f}`);
export const ERRORES_PREGUNTA = FUNCIONES3.map(f => `pregunta-de-${f}`);
export const TIPOS_CONCLUSION = ['moda', 'pct', 'mitad', 'media', 'mediana', 'ninguno', 'grupos-media', 'grupos-mediana', 'grupos-rango'];
export const ERRORES_CONCLUSION = TIPOS_CONCLUSION.map(t => `conclusion-falsa-${t}`);
export const ERRORES_USADOS = [...ERRORES_FALTA, ...ERRORES_CAMBIO, ...ERRORES_MEDIDA, ...ERRORES_FUNCION, ...ERRORES_PREGUNTA, ...ERRORES_CONCLUSION];
const N_ = (es, en) => ({ nombre: { es, en } });
const NOMBRES_FUN = { promedio: ['PROMEDIO', 'AVERAGE'], mediana: ['MEDIANA', 'MEDIAN'], moda: ['MODA', 'MODE'], contarSi: ['CONTAR.SI', 'COUNTIF'] };
const ERRORES_PROPIOS = {
  'cambio-elige-sube': N_('Dice que la media sube sin comparar el dato con ella', 'Says the mean goes up without comparing the datum with it'),
  'cambio-elige-baja': N_('Dice que la media baja sin comparar el dato con ella', 'Says the mean goes down without comparing the datum with it'),
  'cambio-elige-igual': N_('Dice que la media no cambia aunque el dato no sea igual que ella', 'Says the mean does not change although the datum is not equal to it'),
  'medida-elige-media': N_('Elige la media con un dato atípico o con palabras', 'Picks the mean with an outlier or with words'),
  'medida-elige-mediana': N_('Elige la mediana con datos que son palabras', 'Picks the median with data that are words'),
  'medida-elige-moda': N_('Elige la moda cuando ningún valor se repite', 'Picks the mode when no value is repeated'),
  ...Object.fromEntries(FUNCIONES3.flatMap(f => [
    [`funcion-elige-${f}`, N_(`Elige ${NOMBRES_FUN[f][0]} para otra pregunta`, `Picks ${NOMBRES_FUN[f][1]} for another question`)],
    [`pregunta-de-${f}`, N_(`Confunde la fórmula con una de ${NOMBRES_FUN[f][0]}`, `Mistakes the formula for an ${NOMBRES_FUN[f][1]} one`)],
  ])),
  'conclusion-falsa-moda': N_('Da por moda un valor que no es el más repetido', 'Takes as the mode a value that is not the most frequent'),
  'conclusion-falsa-pct': N_('Da un porcentaje que no corresponde a ese valor', 'Gives a percentage that does not match that value'),
  'conclusion-falsa-mitad': N_('Se equivoca al comparar con la mitad de los datos', 'Gets wrong the comparison with half of the data'),
  'conclusion-falsa-media': N_('Se equivoca al comparar la media con un número', 'Gets wrong the comparison of the mean with a number'),
  'conclusion-falsa-mediana': N_('Da por mediana un valor que no está en el centro', 'Takes as the median a value that is not in the middle'),
  'conclusion-falsa-ninguno': N_('Dice que ningún dato pasa de un valor, y sí pasan', 'Says no datum exceeds a value, and some do'),
  'conclusion-falsa-grupos-media': N_('Compara mal las medias de los dos grupos', 'Compares the means of the two groups wrongly'),
  'conclusion-falsa-grupos-mediana': N_('Compara mal las medianas de los dos grupos', 'Compares the medians of the two groups wrongly'),
  'conclusion-falsa-grupos-rango': N_('Compara mal los rangos de los dos grupos', 'Compares the ranges of the two groups wrongly'),
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? E.ERRORES_TIPICOS[id]?.nombre ?? null;

// --- Casos reservados -------------------------------------------------------------------

const huellaDatos = (tipo, xs) => E.huellaCaso(tipo, xs.map(String));
export const clave1 = it => (it.modo === 'falta'
  ? `1|f|${it.ctx}|${it.oculto}|${huellaDatos('d', it.datos)}`
  : `1|c|${it.ctx}|${it.accion}|${it.x}|${huellaDatos('d', it.datos)}`);
export const clave2 = it => `2|${it.modo}|${it.ctx}|${huellaDatos('d', it.datos)}`;
export const clave3 = it => `3|${it.modo}|${it.pregunta}|${it.criterio ?? ''}|${huellaDatos('d', it.datos)}`;
export const clave4 = it => (it.modo === 'tabla'
  ? `4|t|${it.ctx}|${it.correcta}|${huellaDatos('d', it.datos)}`
  : `4|g|${it.ctx}|${it.correcta}|${huellaDatos('a', it.datosA)}|${huellaDatos('b', it.datosB)}`);
const CLAVES = [null, clave1, clave2, clave3, clave4];
export const huellaDe = (ejercicio, item) => E.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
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

// --- Lo común -----------------------------------------------------------------------------

/** Contextos del ej. 1: cada uno con el rango de sus valores y su nombre (los datos son notas, goles…). */
export const CTX1 = Object.freeze({
  notas: { lo: 1, hi: 10 },
  goles: { lo: 0, hi: 5 },
  libros: { lo: 0, hi: 5 },
  'dias-deporte': { lo: 0, hi: 7 },
});
export const N1 = [4, 8];
const mediaDe = xs => F(xs.reduce((a, b) => a + b, 0), xs.length);

// --- Ej. 1: el dato que falta y cómo cambia la media -------------------------------------------------------------

function generar1Falta(rng) {
  const ctx = rng.elegir(Object.keys(CTX1)), { lo, hi } = CTX1[ctx];
  for (let i = 0; i < 2000; i++) {
    const n = rng.entero(N1[0], N1[1]);
    const datos = Array.from({ length: n }, () => rng.entero(lo, hi));
    const m = mediaDe(datos);
    if (!E.esDecimalCorto(m, 1) || new Set(datos).size < 3) continue;
    return { ej: 1, modo: 'falta', ctx, datos, oculto: rng.entero(0, n - 1) };
  }
  throw new Error('generar1Falta: sin datos');
}

function generar1Cambia(rng) {
  const ctx = rng.elegir(Object.keys(CTX1)), { lo, hi } = CTX1[ctx];
  const cambio = rng.elegir(['sube', 'baja', 'igual']), accion = rng.elegir(['anadir', 'quitar']);
  for (let i = 0; i < 4000; i++) {
    const n = rng.entero(accion === 'quitar' ? 5 : N1[0], N1[1]);
    const datos = Array.from({ length: n }, () => rng.entero(lo, hi));
    const m = mediaDe(datos);
    if (!E.esDecimalCorto(m, 1) || new Set(datos).size < 3) continue;
    let x;
    if (accion === 'anadir') {
      const candidatos = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).filter(v => (cambio === 'sube' ? v > flo(m) : cambio === 'baja' ? v < flo(m) : v === flo(m)));
      if (!candidatos.length) continue;
      x = rng.elegir(candidatos);
    } else {
      const candidatos = datos.filter(v => (cambio === 'sube' ? v < flo(m) : cambio === 'baja' ? v > flo(m) : v === flo(m)));
      if (!candidatos.length) continue;
      x = rng.elegir(candidatos);
    }
    return { ej: 1, modo: 'cambia', ctx, datos, accion, x };
  }
  throw new Error('generar1Cambia: sin datos');
}

export const generar1 = sinReservados(1, rng => (rng.azar() < 0.5 ? generar1Falta(rng) : generar1Cambia(rng)));

/** Los datos del ítem con el que falta como null. */
export const datosConHueco = it => it.datos.map((d, i) => (i === it.oculto ? null : d));
export const mediaItem1 = it => mediaDe(it.datos);
export const cambioDe = it => E.mediaCon(it.datos, it.accion === 'anadir' ? { anadir: [it.x] } : { quitar: [it.x] });

// --- Ej. 2: qué medida representa mejor --------------------------------------------------------------------------

export const CTX2_CUALITATIVOS = ['deporte', 'transporte', 'fruta', 'asignatura'];
export const MEDIDAS = ['media', 'mediana', 'moda'];

export function generar2Bruto(rng) {
  if (rng.azar() < 0.5) {
    const datos = E.generarDatos('minutos', rng, {
      conAtipico: true,
      // Sin valores repetidos (no habría moda que discutir) y el atípico claro: más lejos del dato de al lado que lo
      // que ocupa el resto del grupo (tarea 83: con 7, 10, 12, 15, 16, 17, 18, 29, 47 también el 29 parecía suelto).
      condicion: d => {
        const s = d.map(flo).sort((a, b) => a - b), n = s.length;
        return new Set(s).size === n && Math.max(s[n - 1] - s[n - 2], s[1] - s[0]) > s[n - 2] - s[1];
      },
    });
    return { ej: 2, modo: 'atipico', ctx: 'minutos', datos: datos.map(flo), opciones: rng.barajar(MEDIDAS), correcta: 'mediana' };
  }
  const ctx = rng.elegir(CTX2_CUALITATIVOS);
  const datos = E.generarDatos(ctx, rng, { condicion: d => E.moda(d).unica && !E.moda(d).dudosa });
  return { ej: 2, modo: 'cualitativa', ctx, datos, opciones: rng.barajar(MEDIDAS), correcta: 'moda' };
}
export const generar2 = sinReservados(2, generar2Bruto);

// --- Ej. 3: la hoja de cálculo ----------------------------------------------------------------------------------------

export const CTX3 = ['hermanos', 'libros', 'mascotas', 'goles', 'notas', 'dias-deporte', 'personas-en-casa'];
export const N3 = [8, 10];
export const PREGUNTAS3 = E.PREGUNTAS_HOJA;
const preguntaDe = id => PREGUNTAS3.find(p => p.id === id);

export function generar3Bruto(rng) {
  const modo = rng.elegir(['funcion', 'pregunta']);
  for (let i = 0; i < 4000; i++) {
    const ctx = rng.elegir(CTX3), c = E.contexto(ctx);
    const n = rng.entero(N3[0], N3[1]);
    const datos = Array.from({ length: n }, () => rng.entero(c.valores[0], c.valores[1]));
    const distintos = [...new Set(datos)];
    if (distintos.length < 4) continue;
    const mo = E.moda(datos.map(x => F(x)));
    if (!mo.unica || mo.dudosa) continue;
    const p = rng.elegir(PREGUNTAS3);
    let criterio = null;
    if (p.id === 'cuantos-valen') criterio = rng.elegir(distintos);
    if (p.id === 'cuantos-mas-de') {
      const posibles = distintos.filter(v => datos.some(d => d > v) && datos.some(d => d <= v));
      if (!posibles.length) continue;
      criterio = rng.elegir(posibles);
    }
    const valorMedia = E.media(datos.map(x => F(x))).valor;
    if (p.funcion === 'promedio' && !E.esDecimalCorto(valorMedia, 2)) continue;
    return { ej: 3, modo, ctx, datos, pregunta: p.id, criterio, opciones: rng.barajar(FUNCIONES3), correcta: p.funcion };
  }
  throw new Error('generar3Bruto: sin datos');
}
export const generar3 = sinReservados(3, generar3Bruto);

/** La hoja del ítem: { celdas, rango } con los datos en columna, sin fórmula. */
export const hojaDe = (it, idioma) => E.hojaDeDatos(it.datos.map(x => F(x)), { encabezado: E.contexto(it.ctx).variable, filasMax: 10, idioma });
/** La fórmula de la pregunta del ítem en el idioma: '=PROMEDIO(A2:A11)'. */
export function formulaDe(it, idioma) {
  const p = preguntaDe(it.pregunta), { rango } = hojaDe(it, idioma);
  const crit = it.pregunta === 'cuantos-mas-de' ? `>${it.criterio}` : it.criterio;
  return E.formula(p.funcion, rango, idioma, crit === null ? null : crit);
}
export const criterioTexto = it => (it.pregunta === 'cuantos-mas-de' ? `>${it.criterio}` : String(it.criterio));
/** Lo que da la fórmula en la hoja (Fraccion). */
export function resultadoHoja(it, idioma = 'es') {
  const { celdas } = hojaDe(it, idioma);
  return E.evaluarFormula(celdas, formulaDe(it, idioma));
}
export const preguntaDeItem = it => preguntaDe(it.pregunta);

// --- Ej. 4: conclusiones -------------------------------------------------------------------------------------------

export const CTX4 = ['hermanos', 'libros', 'mascotas', 'goles', 'notas', 'dias-deporte', 'personas-en-casa'];
export const NOMBRES_GRUPOS = {
  hermanos: [E_l('la clase A', 'class A'), E_l('la clase B', 'class B')],
  libros: [E_l('la clase A', 'class A'), E_l('la clase B', 'class B')],
  mascotas: [E_l('la clase A', 'class A'), E_l('la clase B', 'class B')],
  goles: [E_l('el equipo A', 'team A'), E_l('el equipo B', 'team B')],
  notas: [E_l('la clase A', 'class A'), E_l('la clase B', 'class B')],
  'dias-deporte': [E_l('la clase A', 'class A'), E_l('la clase B', 'class B')],
  'personas-en-casa': [E_l('la clase A', 'class A'), E_l('la clase B', 'class B')],
};
function E_l(es, en) { return { es, en }; }

/** El tipo de una conclusión (su clave sin el dato): para el error con nombre y la pista. */
export function tipoConclusion(clave, modo) {
  if (modo === 'grupos') return `grupos-${clave.split(':')[0]}`;
  const k = clave.split(':')[0];
  if (k.startsWith('mediana')) return 'mediana';
  if (k.startsWith('media')) return 'media';
  if (k.startsWith('ninguno')) return 'ninguno';
  return k;
}
const noTrivial = datos => a => {
  const m = /^media>(\d+)$/.exec(a.clave);
  return !m || (Number(m[1]) > Math.min(...datos) && Number(m[1]) < Math.max(...datos));
};
// Revisión de la tarea 83: `E.afirmaciones` escribe las falsas de porcentaje con el de otra fila, que puede no ser un
// decimal corto («El 125/6 % de los datos es 10»); esas no se usan.
const sinFraccion = a => !/\d\/\d/.test(a.texto.es);
// «La mediana de el equipo B…» → «del equipo B» (tarea 83: las plantillas de `compararGrupos` ponen «de ${nombre}» y los
// equipos llevan «el»).
const contraer = t => t.replace(/\bde el\b/g, 'del').replace(/\ba el\b/g, 'al');
const conContracciones = a => ({ ...a, texto: { ...a.texto, es: contraer(a.texto.es) } });
export const afirmacionesDe = it => (it.modo === 'tabla'
  ? E.afirmaciones(E.tablaFrecuencias(it.datos.map(x => F(x))), it.ctx).filter(noTrivial(it.datos)).filter(sinFraccion)
  : E.compararGrupos(E.tablaFrecuencias(it.datosA.map(x => F(x))), E.tablaFrecuencias(it.datosB.map(x => F(x))), { nombres: NOMBRES_GRUPOS[it.ctx] }).map(conContracciones));
const familia = clave => tipoConclusion(clave, 'tabla');

export function generar4Bruto(rng) {
  const modo = rng.elegir(['tabla', 'grupos']);
  for (let i = 0; i < 600; i++) {
    const ctx = rng.elegir(CTX4);
    let it;
    if (modo === 'tabla') {
      const datos = E.generarDatos(ctx, rng, { condicion: d => new Set(d.map(flo)).size >= 4 && new Set(d.map(flo)).size <= 8 });
      it = { ej: 4, modo, ctx, datos: datos.map(flo) };
    } else {
      const a = E.generarDatos(ctx, rng, { ns: [15, 16, 17, 18, 19, 20] }), b = E.generarDatos(ctx, rng, { ns: [15, 16, 17, 18, 19, 20] });
      it = { ej: 4, modo, ctx, datosA: a.map(flo), datosB: b.map(flo) };
    }
    const todas = afirmacionesDe(it);
    const verdaderas = todas.filter(a => a.verdadera), falsas = todas.filter(a => !a.verdadera);
    if (!verdaderas.length || falsas.length < 3) continue;
    const buena = rng.elegir(verdaderas);
    // tres falsas de familias distintas mientras se pueda
    const mezcla = rng.barajar(falsas), vistas = new Set(), elegidas = [];
    for (const f of mezcla) { const k = familia(f.clave); if (!vistas.has(k) && elegidas.length < 3) { vistas.add(k); elegidas.push(f); } }
    for (const f of mezcla) if (elegidas.length < 3 && !elegidas.includes(f)) elegidas.push(f);
    if (elegidas.length < 3) continue;
    it.opciones = rng.barajar([buena, ...elegidas]).map(a => a.clave);
    it.correcta = buena.clave;
    return it;
  }
  throw new Error('generar4Bruto: sin ítem');
}
export const generar4 = sinReservados(4, generar4Bruto);

// --- Interfaz común de los ejercicios de elegir ---------------------------------------------------------------------

const ETIQ_CAMBIO = { sube: { es: 'Sube', en: 'It goes up' }, baja: { es: 'Baja', en: 'It goes down' }, igual: { es: 'Se queda igual', en: 'It stays the same' } };
const ETIQ_MEDIDA = { media: { es: 'La media', en: 'The mean' }, mediana: { es: 'La mediana', en: 'The median' }, moda: { es: 'La moda', en: 'The mode' } };

/** ¿El ítem se responde escribiendo un número? (solo el dato que falta) */
export const esNumerico = it => it.ej === 1 && it.modo === 'falta';

export function opcionesDe(it) {
  if (it.ej === 1) return ['sube', 'baja', 'igual'];
  return it.opciones;
}
export function correctaDe(it) {
  if (it.ej === 1) return opcionesDe(it).indexOf(cambioDe(it).cambio);
  return it.opciones.indexOf(it.correcta);
}
export function errorDe(it, i) {
  const o = opcionesDe(it)[i];
  if (it.ej === 1) return `cambio-elige-${o}`;
  if (it.ej === 2) return `medida-elige-${o}`;
  if (it.ej === 3) return it.modo === 'funcion' ? `funcion-elige-${o}` : `pregunta-de-${o}`;
  return `conclusion-falsa-${tipoConclusion(o, it.modo)}`;
}
export function etiqueta(it, i, idioma) {
  const o = opcionesDe(it)[i];
  if (it.ej === 1) return ETIQ_CAMBIO[o][idioma];
  if (it.ej === 2) return ETIQ_MEDIDA[o][idioma];
  if (it.ej === 3) {
    if (it.modo === 'funcion') return E.FUNCIONES_HOJA[o][idioma];
    return textoPregunta(it, o, idioma);
  }
  return afirmacionesDe(it).find(a => a.clave === o).texto[idioma];
}
/** La pregunta que responde una fórmula de la función `fn` con el criterio del ítem. */
export function textoPregunta(it, fn, idioma) {
  if (fn === 'contarSi') {
    const id = it.pregunta === 'cuantos-mas-de' ? 'cuantos-mas-de' : 'cuantos-valen';
    return preguntaDe(id).texto[idioma].replace('{x}', String(it.criterio ?? it.datos[0]));
  }
  return preguntaDe(fn === 'promedio' ? 'media' : fn === 'mediana' ? 'mediana' : 'mas-repetido').texto[idioma];
}

// --- El número del dato que falta ----------------------------------------------------------------------------------------

const palabrasDe = ctx => [...(E.contexto(ctx).palabras ?? []), 'puntos', 'points', 'notas', 'goles', 'libros', 'días', 'days'];

export function solucion1(it) {
  const datos = datosConHueco(it).map(d => (d === null ? null : F(d))), m = mediaItem1(it);
  const r = E.datoQueFalta(datos, m);
  return { valor: r.valor, como: 'numero', unidad: null, texto: idioma => num(r.valor, idioma), palabras: palabrasDe(it.ctx), medida: r, media: m };
}
export function candidatos1(it) {
  const s = solucion1(it), datos = datosConHueco(it).map(d => (d === null ? null : F(d)));
  return E.distractores(ERRORES_FALTA.map(id => [id, datos, s.media]), s.valor).map(d => ({ valor: d.valor, error: d.error }));
}

export function solucion(it) {
  if (esNumerico(it)) return solucion1(it);
  const i = correctaDe(it);
  return { indice: i, texto: idioma => etiqueta(it, i, idioma) };
}

const mensajeLegible = m => (typeof m === 'string' ? { es: m, en: m } : m);

/** { ok: false, vacio } | { ok: false, mensaje } | { ok: true }: ¿se entiende lo escrito? */
export function leerRespuesta(it, texto, idioma = 'es') {
  const t = String(texto ?? '').trim();
  if (t === '') return { ok: false, vacio: true };
  const s = solucion1(it);
  const r = E.leerNumero(t, { idioma, unidad: s.unidad, palabras: s.palabras });
  return r.ok || r.motivo === 'unidad-que-no-toca' ? { ok: true } : { ok: false, mensaje: mensajeLegible(r.mensaje) };
}

/** Corrige lo escrito en el ej. 1 (dato que falta): { acierto, error }. */
export function evaluar(it, texto, idioma = 'es') {
  const s = solucion1(it);
  const opciones = { idioma, unidad: s.unidad, palabras: s.palabras, como: s.como };
  const r = E.comprobarNumero(texto, s.valor, opciones);
  if (r.ok) return { acierto: true, error: null };
  const leido = E.leerNumero(texto, { idioma, unidad: s.unidad, palabras: s.palabras });
  if (leido.ok) {
    const c = candidatos1(it).find(x => igual(x.valor, leido.valor));
    if (c) return { acierto: false, error: c.error };
  }
  return { acierto: false, error: 'otro-error' };
}
