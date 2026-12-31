// Estadística para las prácticas de 2.º (reparto P2E, tarea 12): los datos con contexto y su cota, las tablas de
// frecuencias exactas (absoluta, relativa como `Fraccion`, porcentaje y acumuladas; también agrupadas en intervalos
// con su marca de clase), las medidas con su paso a paso (media, moda, mediana, cuartiles con el criterio de las
// infografías de 2.º, rango), lo que teclea el alumno, los gráficos en SVG generados desde la tabla (barras, polígono
// de frecuencias, sectores, histograma y sus versiones engañosas controladas), una hoja de cálculo dibujada con sus
// fórmulas, los errores típicos (de donde salen los distractores), la huella de un caso y los bancos de contextos,
// variables y estudios. La usan `2e-poblacion-y-variables`, `2e-frecuencias`, `2e-graficos`, `2e-centralizacion`,
// `2e-analiza-los-datos` y las de «Léelo» y «Caza el error» del tema. Probado en `tests/practicas-estadistica.test.js`.
//
// Puro, como `geometria.js`: sin DOM ni red (las figuras se devuelven como cadena SVG). Dos capas que no se mezclan:
// LOS DATOS (enteros o `Fraccion`; las categorías, claves de texto), con los que se calcula y se compara todo, y EL
// DIBUJO (coma flotante), que solo sirve para pintar.
//
// ─── Datos y tablas ────────────────────────────────────────────────────────────
//
//   Un dato es un número exacto (entero, Fraccion, '1,65') o una categoría (una clave de texto: 'futbol').
//   ordenarDatos(datos) → copia ordenada (Fraccion). esCualitativa(datos).
//   tablaFrecuencias(datos, { valores }) → Tabla. `valores`: las categorías o valores que salen en la tabla, en su
//     orden (también los de frecuencia 0); por defecto, los que aparecen (números de menor a mayor; categorías por
//     orden de aparición). tablaDeFrecuencias([[x, f], …]) hace lo mismo desde las frecuencias.
//   tablaIntervalos(datos, { inicio, amplitud, k }) y tablaDeIntervalos([[a, b, f], …]): intervalos [a, b) de la
//     misma amplitud, cerrados por la izquierda como en la infografía («[150, 160) tiene el 150, no el 160»), con su
//     marca de clase. Lanza si algún dato se queda fuera.
//   Tabla { tipo: 'cualitativa' | 'discreta' | 'intervalos', N, filas: [{ x, f, h, pct, F, H, Pct, intervalo, marca }] }
//     h = f/N y H = F/N como Fraccion irreducible; pct y Pct = 100·h y 100·H (Fraccion: el número del %, 35 y no
//     0,35); F, H y Pct son null en las cualitativas (no se acumula sin orden). `x` es la categoría, el número o, en
//     intervalos, la marca (y `intervalo` = [a, b]). fila(tabla, x) y acumuladaHasta(tabla, x, { estricto }) («cuántos
//     sacaron menos de un 7» = estricto). datosDeTabla(tabla) (los datos sueltos, ordenados).
//   marcaDeClase([a, b]) = (a + b) : 2. intervaloDe(x, intervalos) (el [a, b) que contiene x).
//   tablaExacta(tabla, cifras = 2): ¿se escriben h y el % como decimales de `cifras` cifras o menos? N_EXACTOS
//     (los N de 10 a 40 con h siempre decimal de dos cifras: 10, 20, 25) y N_SECTORES (los que dividen a 360:
//     los ángulos salen enteros sea cual sea f).
//
// ─── Medidas (exactas, con pasos) ──────────────────────────────────────────────
//
//   Todas aceptan los datos sueltos o una Tabla (discreta; la media y la moda, también en intervalos, con las
//   marcas) y devuelven { valor, pasos: [{ es, en }], … } (líneas de texto plano, una operación por línea, con los
//   números en el idioma: «x̄ = 32 : 20 = 1,6»).
//   media(e) → { valor, suma, n, pasos } (en tabla, suma = Σ xᵢ·fᵢ). La media no se redondea (infografía): el
//     generador elige datos con media exacta (mediaExacta(e, cifras = 2)).
//   moda(e) → { valores: [x…], frecuencia, unica, pasos }; con todas las frecuencias iguales, `dudosa: true` (unos
//     libros dicen «no hay moda» y otros «todas»: no se pregunta). En intervalos, el intervalo modal (`intervalo`).
//   mediana(e) → { valor, posiciones (1 o 2), pasos }; par: la media de los dos centrales. En tabla, por las F.
//   rango(e) → { valor, pasos }.
//   CUARTILES, el criterio de la infografía «Quartiles» de 2.º (y de CUARTIL/QUARTILE y CUARTIL.INC de la hoja):
//     con los n datos ordenados, del primero al último hay n − 1 pasos; Qk está en la posición 1 + k·(n − 1) : 4; con
//     ,5, la media de los dos datos de al lado (con ,25 o ,75, interpolando: lo mismo que la hoja). cuartiles(e) →
//     { q1, q2, q3, posiciones: [p1, p2, p3], pasos, sencillos } (sencillos: posiciones enteras o con ,5, lo único
//     que explica la infografía; los generadores usan solo esos: n impar). posicionCuartil(n, k).
//     OJO (regla de oro): otros libros y calculadoras usan otras reglas y dan otro Q1 o Q3 (la propia infografía
//     lo avisa). cuartilesOtrasReglas(e) → { mitades, mitadesConMediana, nMasUno, primeroQueSupera } (cada una
//     [q1, q3]) y cuartilSinDudas(e, k) (todas dan lo mismo). Un valor de otra regla NUNCA es distractor:
//     distractores(…, { cuartil: k, datos }) los quita.
//   datoQueFalta(datos con un null, media) → { valor, pasos } y mediaCon(datos, { anadir, quitar }) → { valor,
//     cambio: 'sube' | 'baja' | 'igual', pasos }.
//   datoAtipico(e) → los datos fuera de [Q1 − 3·RI, Q3 + 3·RI] (atípicos claros, sin discusión) y
//     medidaRepresentativa(e) → { validas, noValidas } o null si no hay una respuesta defendible.
//
// ─── Lo que teclea el alumno ───────────────────────────────────────────────────
//
//   leerNumero(texto, { idioma, unidad, palabras }) → { ok: true, valor: Fraccion, porcentaje (escribió %),
//   grados, escrito } o { ok: false, motivo, mensaje: { es, en } }: 1,6, 1.6, 8/5, 35 %, 144°, 144 º, 144 grados,
//   158 cm (si `unidad` es 'cm'), 4 libros (si `palabras` trae 'libros'). Motivos: los de `leerCantidad` de
//   proporcion.js y 'unidad-que-no-toca'. Nunca `eval`.
//   comprobarNumero(texto, correcta, { idioma, unidad, palabras, como }) → { ok, motivo, error, leido }. `como`:
//     'numero' (por defecto), 'relativa' (vale 0,35, 7/20 y 35 %; «35» a secas es el error porcentaje-por-relativa),
//     'porcentaje' (vale 35 y 35 %; «0,35» es relativa-por-porcentaje) o 'grados'. MENSAJES.
//
// ─── Gráficos (SVG) ────────────────────────────────────────────────────────────
//
//   Todos validan sus datos (lanzan ErrorEstadistica si lo rotulado no coincide con lo dibujado o si un valor no se
//   puede leer exacto en la cuadrícula) y devuelven { svg, alt, alts: { es, en }, datos, rotulos, viewBox, engano }
//   como las piezas de geometría (rótulos de LETRA = 14 unidades de un viewBox de 400 de ancho como mucho: 12 px o
//   más a 375 px, que se miden con letraPx). `alt` describe lo que se ve (tipo, ejes, escala, categorías) y nunca
//   los valores que se preguntan; con `alt: { es, en }` se pone otro y con `oculto: ['…']` lanza si lo dice.
//   diagramaBarras(tabla, { eje: 'f' | 'pct' | 'h', desde = 0, paso, valores, titulo, variable, idioma, engano })
//   poligonoFrecuencias(tabla, { eje, acumulado, cerrar, … }) (en intervalos, por las marcas; acumulado: las F;
//     cerrar, solo en intervalos: baja a 0 en la marca de antes y la de después).
//   histograma(tablaIntervalos, { eje, poligono, … }) (barras pegadas; con poligono, el de las marcas encima).
//   diagramaSectores(tabla, { rotulo: 'pct' | 'angulo' | 'f' | 'ninguno', resaltar, … }): desde las 12 en sentido
//     horario, en el orden de la tabla; la leyenda debajo (en el mismo orden), el valor dentro de cada sector.
//   angulosSectores(tabla) → [{ x, angulo: Fraccion, pasos }] (ángulo = hᵢ · 360°).
//   Engaños (EST-12): ENGANOS[id] = { nombre: { es, en }, explicacion }: 'eje-no-empieza-en-0' (barras con
//     `desde` > 0), 'sectores-no-suman-100' (diagramaSectores con `porcentajes` rotulados que no suman 100),
//     'escala-irregular' (barras con `marcasEje` desiguales), 'barras-de-distinto-ancho' (barras con `anchos`).
//     defectos(fig) → la lista de engaños que tiene una figura (calculada de sus datos: el test comprueba que una
//     figura normal no tiene ninguno y que cada engañosa tiene exactamente el suyo).
//   NOMBRES_GRAFICO (barras, poligono, sectores, histograma, lineas: { es, en }) y graficosQueValen({ tipo,
//     agrupada, objetivo }) → { validos, dudosos, noValidos } (EST-11: los distractores, solo de noValidos).
//
// ─── Hoja de cálculo (EST-19) ──────────────────────────────────────────────────
//
//   hojaDeDatos(datos, { encabezado, filasMax = 10 }) → { celdas, rango } (los datos en columna, en A y B si son
//   muchos). hojaCalculo({ celdas, formula, celda, idioma, resultado }) → figura (SVG): la cuadrícula con las letras
//   y los números, la barra de fórmulas «fx =PROMEDIO(A2:A11)» y, si se pide, el resultado en su celda.
//   formula(fn, rango, idioma, criterio) → '=PROMEDIO(A2:A11)' / '=AVERAGE(A2:A11)' / '=CONTAR.SI(A2:A11;2)' /
//   '=COUNTIF(A2:A11,2)'. evaluarFormula(celdas, texto) → el valor exacto (Fraccion, o la categoría) con PROMEDIO,
//   MEDIANA, MODA, CONTAR.SI (número, «>5», «<=3» o texto), CONTAR, SUMA, MAX, MIN y CUARTIL, en los dos idiomas.
//   FUNCIONES_HOJA[clave] = { es, en, medida } y PREGUNTAS_HOJA (preguntas con una sola función que la responde).
//
// ─── Errores típicos, distractores, huella ─────────────────────────────────────
//
//   ERRORES_TIPICOS[id] = { fn, ejemplo, nombre: { es, en } }; el id vale como `error` de api.responder. `fn` da la
//   respuesta equivocada (Fraccion o categoría) o null cuando da lo mismo que la buena o no se aplica. Los
//   argumentos de cada familia, en su comentario. distractores([[id, …args], …], correcta, { cuartil, datos }) →
//   [{ valor, error }] sin null, sin lo que valga lo mismo que la correcta (por valor) ni dos iguales; con
//   `cuartil`, también sin los valores de otras reglas. NO_ES_ERROR.
//   huella(s) (FNV-1a), huellaCaso(tipo, datos): normalizada (los datos, como multiconjunto: el orden no cambia el
//   caso; una tabla, por sus pares).
//
// ─── Contextos, variables y estudios ───────────────────────────────────────────
//
//   CONTEXTOS (cada uno con su tipo, sus valores o su cota, su n, sus pesos y el porqué de la cota), contexto(id),
//   generarDatos(ctx, rng, { n, ns, condicion, conAtipico }) (ns: la lista de n que valen, p. ej. N_EXACTOS;
//   conAtipico: un atípico claro en un grupo pequeño, solo en los contextos que lo tienen), generarTabla(ctx, rng, {
//   …, condicionTabla }), tablaDeContexto(ctx, datos) (discreta: todos los enteros del menor al mayor, también los de
//   f = 0; continua: intervalos sin vacíos delante), dentroDeCota(ctx, datos, { conAtipico }), enunciado(ctx, n,
//   idioma), nombreValor(ctx, x, idioma), textoDato(ctx, x, idioma) ('158 cm'), nombreVariable(ctx) (el rótulo del eje,
//   con su unidad) y nombresDe(ctx) (para las figuras).
//   VARIABLES (EST-02: solo las que no admiten discusión; las discutibles, en VARIABLES_DUDOSAS para no usarlas
//   nunca), NOMBRES_TIPO_VARIABLE, ESTUDIOS (EST-01: población, muestra, individuo, variable y valores).
//   afirmaciones(tabla, ctx) y compararGrupos(a, b, { nombres }) (EST-20) → [{ clave, texto: { es, en }, verdadera }]:
//   frases con su verdad calculada, ninguna en el límite (nunca «más de la mitad» con la mitad justa, ni «la media de
//   A es mayor» con medias iguales). NOMBRES (inventados).

import { Fraccion } from './fracciones.js';
import { exacto } from './geometria.js';
import { leerCantidad, numeroATexto, huella as huellaFnv, NBSP } from './proporcion.js';

export class ErrorEstadistica extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.name = 'ErrorEstadistica';
    this.codigo = codigo;
  }
}
const lanza = (codigo, mensaje) => { throw new ErrorEstadistica(codigo, mensaje); };

// ─── Números ───────────────────────────────────────────────────────────────────

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const CERO = F(0);
const fx = x => exacto(x);
const cmp = (a, b) => { const x = a instanceof Fraccion ? a : fx(a), y = b instanceof Fraccion ? b : fx(b); return Math.sign(x.num * y.den - y.num * x.den); };
const igual = (a, b) => cmp(a, b) === 0;
const sum = lista => lista.reduce((s, x) => s.sumar(fx(x)).simplificar(), CERO);
const mul = (a, b) => fx(a).multiplicar(fx(b)).simplificar();
const div = (a, b) => fx(a).dividir(fx(b)).simplificar();
const flo = q => { const f = fx(q); return f.num / f.den; };
const L = (es, en) => Object.freeze({ es, en });
const esNumero = x => x instanceof Fraccion || typeof x === 'number' || (typeof x === 'string' && /^-?\d+(?:[.,]\d+)?$|^-?\d+\/\d+$/.test(x.trim()));
/** El número en el idioma: '1,6' / '1.6'; los millares con espacio fino desde cinco cifras. */
export const num = (x, idioma = 'es') => numeroATexto(fx(x), idioma);
/** Separador de una lista de datos: «2, 5, 3» en los dos idiomas salvo que haya decimales en español («1,5; 2»). */
export function listaDatos(xs, idioma = 'es') {
  const textos = xs.map(x => (esNumero(x) ? num(x, idioma) : String(x)));
  return textos.join(idioma === 'es' && textos.some(t => t.includes(',')) ? '; ' : ', ');
}
/** ¿Es x un decimal exacto de `cifras` cifras decimales o menos? */
export function esDecimalCorto(x, cifras = 2) {
  const f = fx(x);
  return (f.den === 1 || (10 ** cifras) % f.den === 0);
}

// ─── Datos y tablas ────────────────────────────────────────────────────────────

export const esCualitativa = datos => datos.some(d => !esNumero(d));
const valorDe = d => (esNumero(d) ? fx(d) : d);
const mismoValor = (a, b) => (a instanceof Fraccion && b instanceof Fraccion ? igual(a, b) : a === b);
const claveValor = v => (v instanceof Fraccion ? `n:${v.num}/${v.den}` : `c:${v}`);

/** Los datos ordenados de menor a mayor (copia, como Fraccion). */
export function ordenarDatos(datos) {
  if (esCualitativa(datos)) lanza('cualitativa', 'Las categorías no se ordenan');
  return datos.map(fx).sort(cmp);
}

function filasCon(pares, tipo) {
  if (!pares.length) lanza('vacia', 'Una tabla sin filas');
  for (const [, f] of pares) if (!Number.isSafeInteger(f) || f < 0) lanza('frecuencia', `Frecuencia ${f} no válida`);
  const N = pares.reduce((s, [, f]) => s + f, 0);
  if (N === 0) lanza('vacia', 'Una tabla sin datos');
  const vistos = new Set();
  for (const [x] of pares) { const k = claveValor(x); if (vistos.has(k)) lanza('repetido', `Valor repetido en la tabla: ${x}`); vistos.add(k); }
  let acum = 0;
  const filas = pares.map(([x, f, extra = {}]) => {
    acum += f;
    const h = F(f, N), acumulable = tipo !== 'cualitativa';
    return Object.freeze({ x, f, h, pct: mul(h, 100), F: acumulable ? acum : null, H: acumulable ? F(acum, N) : null,
      Pct: acumulable ? mul(F(acum, N), 100) : null, intervalo: extra.intervalo ?? null, marca: extra.marca ?? null });
  });
  return Object.freeze({ tipo, N, filas: Object.freeze(filas) });
}

/** La tabla de frecuencias de unos datos sueltos (ver la cabecera). */
export function tablaFrecuencias(datos, { valores = null } = {}) {
  if (!datos.length) lanza('vacia', 'Sin datos');
  const cual = esCualitativa(datos);
  const vs = datos.map(valorDe);
  let orden = valores ? valores.map(valorDe) : [];
  if (!valores) for (const v of vs) if (!orden.some(o => mismoValor(o, v))) orden.push(v);
  if (!cual && !valores) orden.sort(cmp);
  if (!cual) for (let i = 1; i < orden.length; i++) if (cmp(orden[i - 1], orden[i]) >= 0) lanza('orden', 'Los valores de una tabla numérica van de menor a mayor');
  for (const v of vs) if (!orden.some(o => mismoValor(o, v))) lanza('fuera', `El dato ${v} no está entre los valores de la tabla`);
  return filasCon(orden.map(o => [o, vs.filter(v => mismoValor(v, o)).length]), cual ? 'cualitativa' : 'discreta');
}

/** La tabla desde sus frecuencias: [[x, f], …]. */
export function tablaDeFrecuencias(pares) {
  const cual = pares.some(([x]) => !esNumero(x));
  const ps = pares.map(([x, f]) => [valorDe(x), f]);
  if (!cual) for (let i = 1; i < ps.length; i++) if (cmp(ps[i - 1][0], ps[i][0]) > 0) lanza('orden', 'Los valores de una tabla numérica van de menor a mayor');
  return filasCon(ps, cual ? 'cualitativa' : 'discreta');
}

/** La marca de clase de [a, b): (a + b) : 2. */
export const marcaDeClase = ([a, b]) => div(fx(a).sumar(fx(b)), 2);
/** El intervalo [a, b) de la lista que contiene x, o null. */
export const intervaloDe = (x, intervalos) => intervalos.find(([a, b]) => cmp(x, a) >= 0 && cmp(x, b) < 0) ?? null;

function validarIntervalos(ints) {
  const amp = fx(ints[0][1]).restar(fx(ints[0][0])).simplificar();
  if (cmp(amp, 0) <= 0) lanza('intervalo', 'Un intervalo vacío');
  ints.forEach(([a, b], i) => {
    if (!igual(fx(b).restar(fx(a)), amp)) lanza('amplitud', 'Los intervalos de 2.º tienen todos la misma amplitud');
    if (i > 0 && !igual(a, ints[i - 1][1])) lanza('contiguos', 'Los intervalos van seguidos: cada uno empieza donde acaba el anterior');
  });
  return amp;
}

/** Datos continuos agrupados en k intervalos [a, b) de amplitud `amplitud` desde `inicio`. */
export function tablaIntervalos(datos, { inicio, amplitud, k = null } = {}) {
  const vs = ordenarDatos(datos), a0 = fx(inicio), amp = fx(amplitud);
  const kk = k ?? Math.max(1, Math.floor(flo(div(vs[vs.length - 1].restar(a0), amp))) + 1);
  const ints = Array.from({ length: kk }, (_, i) => [a0.sumar(mul(amp, i)).simplificar(), a0.sumar(mul(amp, i + 1)).simplificar()]);
  for (const v of vs) if (!intervaloDe(v, ints)) lanza('fuera', `El dato ${num(v)} no cae en ningún intervalo`);
  return tablaDeIntervalos(ints.map(([a, b]) => [a, b, vs.filter(v => cmp(v, a) >= 0 && cmp(v, b) < 0).length]));
}

/** La tabla desde los intervalos y sus frecuencias: [[a, b, f], …]. */
export function tablaDeIntervalos(trios) {
  const ints = trios.map(([a, b]) => [fx(a), fx(b)]);
  validarIntervalos(ints);
  return filasCon(trios.map(([, , f], i) => [marcaDeClase(ints[i]), f, { intervalo: Object.freeze(ints[i]), marca: marcaDeClase(ints[i]) }]), 'intervalos');
}

/** La fila de la tabla con ese valor (o ese intervalo, por su marca o por [a, b]). */
export function fila(tabla, x) {
  if (Array.isArray(x)) return tabla.filas.find(r => r.intervalo && igual(r.intervalo[0], x[0]) && igual(r.intervalo[1], x[1])) ?? null;
  const v = valorDe(x);
  return tabla.filas.find(r => mismoValor(r.x, v)) ?? null;
}

/** Cuántos datos valen x o menos (o, con estricto, menos de x). En intervalos, x es un extremo. */
export function acumuladaHasta(tabla, x, { estricto = false } = {}) {
  if (tabla.tipo === 'cualitativa') lanza('cualitativa', 'No se acumula sin orden');
  const v = fx(x);
  if (tabla.tipo === 'intervalos') {
    const r = tabla.filas.filter(r => cmp(r.intervalo[1], v) <= 0);
    if (!tabla.filas.some(r => igual(r.intervalo[0], v) || igual(r.intervalo[1], v))) lanza('extremo', 'En intervalos solo se acumula hasta un extremo');
    return r.reduce((s, r) => s + r.f, 0);
  }
  return tabla.filas.filter(r => (estricto ? cmp(r.x, v) < 0 : cmp(r.x, v) <= 0)).reduce((s, r) => s + r.f, 0);
}

/** Los datos sueltos de una tabla discreta (ordenados) o cualitativa (en el orden de la tabla). */
export function datosDeTabla(tabla) {
  if (tabla.tipo === 'intervalos') lanza('intervalos', 'Los datos de una tabla agrupada no se conocen');
  return tabla.filas.flatMap(r => Array(r.f).fill(r.x));
}

/** ¿Se escriben h y el % con `cifras` cifras decimales o menos (h) y como entero o decimal corto (%)? */
export const tablaExacta = (tabla, cifras = 2) => tabla.filas.every(r => esDecimalCorto(r.h, cifras));
export const N_EXACTOS = Object.freeze([10, 20, 25]);
export const N_SECTORES = Object.freeze([10, 12, 15, 18, 20, 24, 30, 36, 40]);

// ─── Medidas ───────────────────────────────────────────────────────────────────

const P = (es, en) => ({ es, en });
const esTabla = e => e && typeof e === 'object' && !Array.isArray(e) && Array.isArray(e.filas);
const datosNumericos = e => {
  if (esTabla(e)) { if (e.tipo === 'cualitativa') lanza('cualitativa', 'Una variable cualitativa solo tiene moda'); return e; }
  if (!Array.isArray(e) || !e.length) lanza('vacia', 'Sin datos');
  if (esCualitativa(e)) lanza('cualitativa', 'Una variable cualitativa solo tiene moda');
  return e.map(fx);
};

/** La media aritmética, exacta, con sus pasos. */
export function media(e) {
  const d = datosNumericos(e);
  if (esTabla(d)) {
    const prods = d.filas.map(r => mul(r.x, r.f));
    const suma = sum(prods), valor = div(suma, d.N);
    const xs = d.tipo === 'intervalos' ? P('Con las marcas de clase: cada marca por su frecuencia.', 'With the class midpoints: each midpoint times its frequency.') : P('Cada valor por su frecuencia.', 'Each value times its frequency.');
    const cuenta = idioma => d.filas.map(r => `${num(r.x, idioma)}·${r.f}`).join(' + ');
    return { valor, suma, n: d.N, get pasos() { return [
      xs,
      P(`Σ xᵢ·fᵢ = ${cuenta('es')} = ${num(suma, 'es')}`, `Σ xᵢ·fᵢ = ${cuenta('en')} = ${num(suma, 'en')}`),
      P(`x̄ = ${num(suma, 'es')} : ${d.N} = ${num(valor, 'es')}`, `x̄ = ${num(suma, 'en')} : ${d.N} = ${num(valor, 'en')}`),
    ]; } };
  }
  const suma = sum(d), valor = div(suma, d.length);
  const s = idioma => d.map(x => num(x, idioma)).join(' + ');
  return { valor, suma, n: d.length, get pasos() { return [
    P(`Suma de los datos: ${s('es')} = ${num(suma, 'es')}`, `Sum of the data: ${s('en')} = ${num(suma, 'en')}`),
    P(`x̄ = ${num(suma, 'es')} : ${d.length} = ${num(valor, 'es')}`, `x̄ = ${num(suma, 'en')} : ${d.length} = ${num(valor, 'en')}`),
  ]; } };
}
/** ¿La media es un decimal de `cifras` cifras o menos? */
export const mediaExacta = (e, cifras = 2) => esDecimalCorto(media(e).valor, cifras);

/** La moda (una o varias), con sus pasos. */
export function moda(e) {
  const t = esTabla(e) ? e : tablaFrecuencias(e);
  const max = Math.max(...t.filas.map(r => r.f));
  const filas = t.filas.filter(r => r.f === max);
  const dudosa = filas.length === t.filas.length && t.filas.length > 1;
  const intervalo = t.tipo === 'intervalos' ? filas[0].intervalo : null;
  const nombre = (r, idioma) => (r.intervalo ? `[${num(r.intervalo[0], idioma)}, ${num(r.intervalo[1], idioma)})` : (esNumero(r.x) ? num(r.x, idioma) : String(r.x)));
  const vs = idioma => filas.map(r => nombre(r, idioma)).join(idioma === 'es' ? ' y ' : ' and ');
  return { valores: filas.map(r => r.x), frecuencia: max, unica: filas.length === 1, dudosa, intervalo: filas.length === 1 ? intervalo : null, get pasos() { return [
    P(`La frecuencia mayor es ${max}.`, `The biggest frequency is ${max}.`),
    P(`Mo = ${vs('es')}`, `Mode = ${vs('en')}`),
  ]; } };
}

/** El dato que ocupa la posición p (entera) en una tabla discreta, por las acumuladas. */
const enPosicionTabla = (t, p) => t.filas.find(r => r.F >= p).x;

/** La mediana, con sus pasos (par: la media de los dos centrales). */
export function mediana(e) {
  const d = datosNumericos(e);
  if (esTabla(d)) {
    if (d.tipo === 'intervalos') lanza('intervalos', 'En 2.º, la mediana de datos agrupados no se calcula');
    const n = d.N, Fs = idioma => d.filas.map(r => r.F).join(idioma === 'es' ? ', ' : ', ');
    if (n % 2) {
      const p = (n + 1) / 2, v = enPosicionTabla(d, p);
      return { valor: v, posiciones: [p], get pasos() { return [
        P(`N = ${n}, impar: el dato central es el ${p}.º.`, `N = ${n}, odd: the middle datum is number ${p}.`),
        P(`Por las acumuladas (${Fs('es')}), el ${p}.º es ${num(v, 'es')}: Me = ${num(v, 'es')}`, `By the cumulative frequencies (${Fs('en')}), datum ${p} is ${num(v, 'en')}: median = ${num(v, 'en')}`),
      ]; } };
    }
    const p = n / 2, a = enPosicionTabla(d, p), b = enPosicionTabla(d, p + 1), v = div(fx(a).sumar(b), 2);
    return { valor: v, posiciones: [p, p + 1], get pasos() { return [
      P(`N = ${n}, par: los datos ${p}.º y ${p + 1}.º.`, `N = ${n}, even: data number ${p} and ${p + 1}.`),
      P(`Por las acumuladas (${Fs('es')}), son ${num(a, 'es')} y ${num(b, 'es')}.`, `By the cumulative frequencies (${Fs('en')}), they are ${num(a, 'en')} and ${num(b, 'en')}.`),
      P(`Me = (${num(a, 'es')} + ${num(b, 'es')}) : 2 = ${num(v, 'es')}`, `median = (${num(a, 'en')} + ${num(b, 'en')}) : 2 = ${num(v, 'en')}`),
    ]; } };
  }
  const o = [...d].sort(cmp), n = o.length;
  const ord = idioma => o.map(x => num(x, idioma)).join(idioma === 'es' && o.some(x => !x.esEntera()) ? '; ' : ', ');
  const p0 = P(`Ordenados: ${ord('es')}`, `In order: ${ord('en')}`);
  if (n % 2) {
    const p = (n + 1) / 2, v = o[p - 1];
    return { valor: v, posiciones: [p], get pasos() { return [p0, P(`${n} datos, impar: el central es el ${p}.º. Me = ${num(v, 'es')}`, `${n} data, odd: the middle one is number ${p}. Median = ${num(v, 'en')}`)]; } };
  }
  const p = n / 2, a = o[p - 1], b = o[p], v = div(a.sumar(b), 2);
  return { valor: v, posiciones: [p, p + 1], get pasos() { return [p0,
    P(`${n} datos, par: los dos centrales son el ${p}.º y el ${p + 1}.º, ${num(a, 'es')} y ${num(b, 'es')}.`, `${n} data, even: the two in the middle are number ${p} and ${p + 1}, ${num(a, 'en')} and ${num(b, 'en')}.`),
    P(`Me = (${num(a, 'es')} + ${num(b, 'es')}) : 2 = ${num(v, 'es')}`, `median = (${num(a, 'en')} + ${num(b, 'en')}) : 2 = ${num(v, 'en')}`)]; } };
}

/** El rango (recorrido): el mayor menos el menor. */
export function rango(e) {
  const d = datosNumericos(e);
  const vs = esTabla(d) ? d.filas.filter(r => r.f > 0).map(r => fx(r.x)) : d;
  const max = vs.reduce((m, x) => (cmp(x, m) > 0 ? x : m)), min = vs.reduce((m, x) => (cmp(x, m) < 0 ? x : m));
  const v = max.restar(min).simplificar();
  return { valor: v, max, min, get pasos() { return [P(`Rango = ${num(max, 'es')} − ${num(min, 'es')} = ${num(v, 'es')}`, `Range = ${num(max, 'en')} − ${num(min, 'en')} = ${num(v, 'en')}`)]; } };
}

// ─── Cuartiles ─────────────────────────────────────────────────────────────────

/** La posición de Qk con n datos, con la regla de la infografía: 1 + k·(n − 1) : 4. */
export const posicionCuartil = (n, k) => F(4 + k * (n - 1), 4);
const ordenadosDe = e => (esTabla(e) ? datosDeTabla(e).map(fx) : datosNumericos(e).slice().sort(cmp));
/** El dato en la posición p (1, 2, …; con decimales, interpolando entre los dos de al lado). */
function enPosicion(o, p) {
  const i = Math.floor(flo(p)), resto = fx(p).restar(i).simplificar();
  if (resto.esCero()) return o[i - 1];
  return o[i - 1].sumar(mul(o[i].restar(o[i - 1]), resto)).simplificar();
}

/** Los tres cuartiles con la regla de la infografía de 2.º (= CUARTIL de la hoja de cálculo), con sus pasos. */
export function cuartiles(e) {
  const o = ordenadosDe(e), n = o.length;
  if (n < 4) lanza('pocos', 'Con menos de 4 datos no se calculan cuartiles');
  const ps = [1, 2, 3].map(k => posicionCuartil(n, k));
  const [q1, q2, q3] = ps.map(p => enPosicion(o, p));
  const parte = F(n - 1, 4);
  const sencillos = ps.every(p => p.den === 1 || p.den === 2);
  const ord = idioma => o.map(x => num(x, idioma)).join(idioma === 'es' && o.some(x => !x.esEntera()) ? '; ' : ', ');
  const linea = (k, p, q, idioma) => {
    const pos = `1 + ${k === 1 ? '' : `${k} · `}${num(parte, idioma)} = ${num(p, idioma)}`;
    if (p.den === 1) return idioma === 'es' ? `Q${k}: posición ${pos} → Q${k} = ${num(q, 'es')}` : `Q${k}: position ${pos} → Q${k} = ${num(q, 'en')}`;
    const i = Math.floor(flo(p)), a = o[i - 1], b = o[i];
    if (p.den === 2) return idioma === 'es' ? `Q${k}: posición ${pos} → la media de ${num(a, 'es')} y ${num(b, 'es')}: Q${k} = ${num(q, 'es')}` : `Q${k}: position ${pos} → the mean of ${num(a, 'en')} and ${num(b, 'en')}: Q${k} = ${num(q, 'en')}`;
    return idioma === 'es' ? `Q${k}: posición ${pos} → entre ${num(a, 'es')} y ${num(b, 'es')}: Q${k} = ${num(q, 'es')}` : `Q${k}: position ${pos} → between ${num(a, 'en')} and ${num(b, 'en')}: Q${k} = ${num(q, 'en')}`;
  };
  return { q1, q2, q3, posiciones: ps, sencillos, get pasos() { return [
    P(`Ordenados: ${ord('es')}`, `In order: ${ord('en')}`),
    P(`${n} datos: del primero al último, ${n - 1} pasos. Cada parte: ${n - 1} : 4 = ${num(parte, 'es')}`, `${n} data: from the first to the last, ${n - 1} steps. Each part: ${n - 1} : 4 = ${num(parte, 'en')}`),
    ...[[1, ps[0], q1], [2, ps[1], q2], [3, ps[2], q3]].map(([k, p, q]) => P(linea(k, p, q, 'es'), linea(k, p, q, 'en'))),
  ]; } };
}

const medianaDe = o => (o.length % 2 ? o[(o.length - 1) / 2] : div(o[o.length / 2 - 1].sumar(o[o.length / 2]), 2));

/** Q1 y Q3 con las otras reglas de los libros y las calculadoras (nunca son distractores). */
export function cuartilesOtrasReglas(e) {
  const o = ordenadosDe(e), n = o.length, h = Math.floor(n / 2);
  const abajo = o.slice(0, h), arriba = o.slice(n - h);
  const abajoM = o.slice(0, Math.ceil(n / 2)), arribaM = o.slice(Math.floor(n / 2));
  const tipo6 = k => { const p = F(k * (n + 1), 4); if (cmp(p, 1) < 0) return o[0]; if (cmp(p, n) >= 0) return o[n - 1]; return enPosicion(o, p); };
  // La de muchos libros de ESO: el primer dato cuya F supera n·k/4; si la iguala, la media con el siguiente.
  const primero = k => { const p = F(n * k, 4); if (p.den === 1) return div(o[p.num - 1].sumar(o[p.num]), 2); return o[Math.ceil(flo(p)) - 1]; };
  return { mitades: [medianaDe(abajo), medianaDe(arriba)], mitadesConMediana: [medianaDe(abajoM), medianaDe(arribaM)],
    nMasUno: [tipo6(1), tipo6(3)], primeroQueSupera: [primero(1), primero(3)] };
}
/** ¿Todas las reglas dan el mismo Qk (k = 1 o 3)? Con k = 2, siempre (es la mediana). */
export function cuartilSinDudas(e, k) {
  if (k === 2) return true;
  const q = cuartiles(e)[`q${k}`], otras = cuartilesOtrasReglas(e), i = k === 1 ? 0 : 1;
  return Object.values(otras).every(par => igual(par[i], q));
}

// ─── El dato que falta, la media al añadir o quitar, atípicos ──────────────────

/** El dato que falta (el null de la lista) sabiendo la media. */
export function datoQueFalta(datos, mediaDada) {
  const n = datos.length, conocidos = datos.filter(d => d !== null).map(fx);
  if (conocidos.length !== n - 1) lanza('falta', 'Tiene que faltar exactamente un dato');
  const m = fx(mediaDada), total = mul(m, n), s = sum(conocidos), v = total.restar(s).simplificar();
  const sumaT = idioma => conocidos.map(x => num(x, idioma)).join(' + ');
  return { valor: v, total, sumaConocidos: s, get pasos() { return [
    P(`Si la media de ${n} datos es ${num(m, 'es')}, entre todos suman ${num(m, 'es')} · ${n} = ${num(total, 'es')}.`, `If the mean of ${n} data is ${num(m, 'en')}, together they add up to ${num(m, 'en')} · ${n} = ${num(total, 'en')}.`),
    P(`Los que conocemos suman ${sumaT('es')} = ${num(s, 'es')}.`, `The ones we know add up to ${sumaT('en')} = ${num(s, 'en')}.`),
    P(`El que falta: ${num(total, 'es')} − ${num(s, 'es')} = ${num(v, 'es')}`, `The missing one: ${num(total, 'en')} − ${num(s, 'en')} = ${num(v, 'en')}`),
  ]; } };
}

/** La media nueva al añadir o quitar datos, y si sube, baja o se queda igual. */
export function mediaCon(datos, { anadir = [], quitar = [] } = {}) {
  const antes = media(datos).valor;
  const resto = datos.map(fx);
  for (const q of quitar) { const i = resto.findIndex(x => igual(x, q)); if (i < 0) lanza('quitar', `No hay ningún ${q} que quitar`); resto.splice(i, 1); }
  const nuevos = [...resto, ...anadir.map(fx)];
  const m = media(nuevos);
  const c = cmp(m.valor, antes);
  return { valor: m.valor, antes, cambio: c > 0 ? 'sube' : c < 0 ? 'baja' : 'igual', pasos: m.pasos };
}

/** Los atípicos claros: fuera de [Q1 − 3·RI, Q3 + 3·RI], con RI = Q3 − Q1 (los de la infografía: 50 entre 5, 8, 8, 9). */
export function datoAtipico(e) {
  const o = ordenadosDe(e);
  const { q1, q3 } = cuartiles(o);
  const ri = q3.restar(q1).simplificar(), tres = mul(ri, 3);
  const abajo = q1.restar(tres), arriba = q3.sumar(tres);
  return o.filter(x => cmp(x, abajo) < 0 || cmp(x, arriba) > 0);
}

/** EST-18: qué medidas representan bien los datos y cuáles no; null si no hay una respuesta defendible. */
export function medidaRepresentativa(e) {
  if (Array.isArray(e) && esCualitativa(e)) return { validas: ['moda'], noValidas: ['media', 'mediana'], motivo: 'cualitativa' };
  if (esTabla(e) && e.tipo === 'cualitativa') return { validas: ['moda'], noValidas: ['media', 'mediana'], motivo: 'cualitativa' };
  const at = datoAtipico(e);
  if (!at.length) return null;
  const o = ordenadosDe(e), { q1, q3 } = cuartiles(o), mo = moda(o.map(x => x));
  const validas = ['mediana'];
  if (mo.unica && !mo.dudosa && cmp(mo.valores[0], q1) >= 0 && cmp(mo.valores[0], q3) <= 0) validas.push('moda');
  // La media solo es «no válida» si se sale de verdad: fuera de [Q1, Q3].
  const m = media(o).valor;
  if (cmp(m, q1) >= 0 && cmp(m, q3) <= 0) return null;
  return { validas, noValidas: ['media'], atipicos: at, motivo: 'atipico' };
}

// ─── Lo que teclea el alumno ───────────────────────────────────────────────────

export const MENSAJES = Object.freeze({
  vacio: L('Escribe un número.', 'Type a number.'),
  basura: L('Eso no es un número.', 'That is not a number.'),
  'unidad-que-no-toca': L('Esa unidad no es la de los datos.', 'That unit is not the one of the data.'),
  'porcentaje-que-no-toca': L('Aquí no se pide un porcentaje: escribe el número sin %.', 'This is not a percentage: type the number without %.'),
  expresion: L('Escribe solo el resultado, sin la cuenta.', 'Type only the result, without the working.'),
  periodico: L('La respuesta es un decimal exacto: escríbelo entero.', 'The answer is an exact decimal: type it in full.'),
  'dos-comas': L('Ese número tiene dos comas.', 'That number has two decimal points.'),
  'millares-con-punto': L('Escribe los millares sin punto (50 000).', 'Type thousands without a comma (50 000).'),
});
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const GRADOS = /\s*(?:°|º|grados?|degrees?|deg)\.?\s*$/i;

/** Lo que teclea el alumno: ver la cabecera. */
export function leerNumero(texto, { idioma = 'es', unidad = null, palabras = [] } = {}) {
  const escrito = String(texto ?? '').trim();
  let s = escrito, grados = false;
  const quitar = [unidad, ...palabras].filter(Boolean).sort((a, b) => b.length - a.length);
  for (const u of quitar) {
    const re = new RegExp(`\\s*${escRe(u)}\\.?\\s*$`, 'i');
    if (re.test(s) && /\d/.test(s.replace(re, ''))) { s = s.replace(re, ''); break; }
  }
  if (GRADOS.test(s) && /\d/.test(s.replace(GRADOS, ''))) { s = s.replace(GRADOS, ''); grados = true; }
  const r = leerCantidad(s, { idioma });
  if (!r.ok) return { ok: false, motivo: r.motivo, mensaje: MENSAJES[r.motivo] ?? r.mensaje ?? MENSAJES.basura };
  const u = r.valor.unidad;
  if (u !== null && u !== '%') return { ok: false, motivo: 'unidad-que-no-toca', mensaje: MENSAJES['unidad-que-no-toca'] };
  return { ok: true, valor: r.valor.valor, porcentaje: u === '%', grados, escrito };
}

/** ¿Es correcta la respuesta escrita? Ver la cabecera (`como`: numero, relativa, porcentaje, grados). */
export function comprobarNumero(texto, correcta, { idioma = 'es', unidad = null, palabras = [], como = 'numero' } = {}) {
  const r = leerNumero(texto, { idioma, unidad, palabras });
  if (!r.ok) return { ok: false, motivo: r.motivo, error: null, leido: r };
  const c = valorDe(correcta);
  let v = r.valor;
  const no = (motivo, error = null) => ({ ok: false, motivo, error, leido: r });
  if (como === 'relativa') {
    if (r.porcentaje) v = div(v, 100);
    else if (!igual(v, c) && igual(div(v, 100), c)) return no('porcentaje-sin-dividir', 'porcentaje-por-relativa');
  } else if (como === 'porcentaje') {
    if (!r.porcentaje && !igual(v, c) && igual(mul(v, 100), c)) return no('relativa-sin-multiplicar', 'relativa-por-porcentaje');
  } else if (r.porcentaje) {
    return no('porcentaje-que-no-toca');
  }
  if (r.grados && como !== 'grados' && !/°/.test(unidad ?? '')) return no('unidad-que-no-toca');
  return igual(v, c) ? { ok: true, motivo: null, error: null, leido: r } : no('valor');
}

// ─── Figuras: lo común (coma flotante, solo para pintar) ───────────────────────

export const LETRA = 14;                 // tamaño de los rótulos (unidades del viewBox)
export const ANCHO = 400;                // ancho máximo del viewBox: 14 · 343 / 400 = 12 px en un móvil de 375 px
export const ANCHO_375 = 343;            // el ancho útil de la tarjeta en un móvil de 375 px
const TINTA = '#111827', GRIS = '#4b5563', REJILLA = '#d1d5db', BARRA = '#bfdbfe', BORDE = '#1d4ed8', RESALTE = '#fcd34d', RESALTE_BORDE = '#b45309';
export const COLORES = Object.freeze(['#93c5fd', '#fca5a5', '#86efac', '#fde68a', '#c4b5fd', '#fdba74', '#a5f3fc', '#f9a8d4']);
const r2 = x => Math.round(x * 100) / 100;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ancho aproximado de un texto a LETRA (el de graficas.js). */
export function anchoTexto(t, letra = LETRA) {
  let w = 0;
  for (const ch of String(t).normalize('NFD')) {
    if (/[̀-ͯ]/.test(ch)) continue;
    w += ch === ' ' || ch === NBSP ? 0.3 : /[.,:;'′()[\]|]/.test(ch) ? 0.34 : /[mwMW%]/.test(ch) ? 0.85 : /[A-Z]/.test(ch) ? 0.68 : 0.56;
  }
  return w * letra;
}
/** El tamaño en px de los rótulos de una figura mostrada a `anchoPx` (por defecto, en un móvil de 375 px). */
export function letraPx(fig, anchoPx = ANCHO_375) {
  const m = /max-width:(\d+)px/.exec(fig.svg);
  return (LETRA * Math.min(anchoPx, m ? Number(m[1]) : anchoPx)) / fig.viewBox[2];
}

function lienzo() {
  const partes = [], rotulos = [];
  const texto = (t, x, y, { anchor = 'middle', color = TINTA, negrita = false, letra = LETRA } = {}) => {
    const w = anchoTexto(t, letra), h = letra * 1.1;
    const cx = anchor === 'start' ? x + w / 2 : anchor === 'end' ? x - w / 2 : x;
    partes.push(`<text x="${r2(x)}" y="${r2(y)}" font-size="${letra}" text-anchor="${anchor}" dominant-baseline="central" fill="${color}"${negrita ? ' font-weight="bold"' : ''}>${esc(t)}</text>`);
    rotulos.push({ texto: String(t), x: cx, y, w, h });
  };
  return { partes, rotulos, texto };
}

function cerrarFigura({ partes, rotulos }, W, H, alts, idioma, o, datos, clase) {
  const alt = o.alt ? o.alt[idioma] ?? o.alt : alts[idioma];
  for (const oc of o.oculto ?? []) {
    const norm = s => String(s).replace(/[  ]/g, ' ').toLowerCase();
    if (norm(alt).includes(norm(oc))) lanza('alt', `El texto alternativo dice «${oc}»`);
  }
  const maxPx = o.maxPx ?? Math.round(W);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="${clase}" viewBox="0 0 ${r2(W)} ${r2(H)}" role="img" aria-label="${esc(alt)}" style="width:100%;max-width:${maxPx}px;height:auto;display:block;margin:0 auto"><title>${esc(alt)}</title>${partes.join('')}</svg>`;
  return Object.freeze({ svg, alt, alts: Object.freeze(alts), datos: Object.freeze(datos), rotulos: Object.freeze(rotulos), viewBox: Object.freeze([0, 0, r2(W), r2(H)]), engano: datos.engano ?? null });
}

const textoDe = (t, idioma) => (t === null || t === undefined ? null : typeof t === 'string' ? t : t[idioma]);
/** El rótulo de una fila: la categoría (con `nombres`), el número o el intervalo. */
function etiqueta(r, idioma, nombres) {
  if (r.intervalo) return `[${num(r.intervalo[0], idioma)}, ${num(r.intervalo[1], idioma)})`;
  if (r.x instanceof Fraccion) return num(r.x, idioma);
  const n = nombres?.[r.x];
  return n ? textoDe(n, idioma) : String(r.x);
}
const porcentajeTexto = (v, idioma) => (idioma === 'en' ? `${num(v, 'en')}%` : `${num(v, 'es')}${NBSP}%`);
const valorEje = (r, eje) => (eje === 'f' ? F(r.f) : eje === 'pct' ? r.pct : eje === 'h' ? r.h : eje === 'F' ? F(r.F) : eje === 'Pct' ? r.Pct : lanza('eje', `Eje «${eje}» desconocido`));
const NOMBRE_EJE = { f: L('frecuencia', 'frequency'), pct: L('%', '%'), h: L('frecuencia relativa', 'relative frequency'), F: L('frecuencia acumulada', 'cumulative frequency'), Pct: L('% acumulado', 'cumulative %') };
const PASOS_EJE = [1, 2, 5, 10, 20, 25, 50, 100].map(n => F(n));
const PASOS_H = [F(1, 20), F(1, 10), F(1, 5), F(1, 4), F(1, 2)];

/**
 * La escala del eje vertical: desde, paso (de la cuadrícula) y tope, con todos los valores en una línea de la
 * cuadrícula, como mucho MAX_LINEAS líneas, y rótulos cada `cada` líneas (como mucho 11 rótulos, en valores redondos).
 */
export const MAX_LINEAS = 41;            // con frecuencias de hasta 40 (n ≤ 40), la cuadrícula de 1 en 1 siempre vale
function escalaVertical(vals, { eje, desde = 0, paso = null, marcasEje = null }) {
  const d = fx(desde);
  if (marcasEje) {
    const ms = marcasEje.map(fx);
    for (let i = 1; i < ms.length; i++) if (cmp(ms[i - 1], ms[i]) >= 0) lanza('marcas', 'Las marcas del eje van de menor a mayor');
    for (const v of vals) if (!ms.some(m => igual(m, v))) lanza('ilegible', `El valor ${num(v)} no cae en una marca del eje`);
    return { desde: ms[0], tope: ms[ms.length - 1], paso: null, cada: 1, marcas: ms, lineas: ms };
  }
  for (const v of vals) if (cmp(v, d) < 0) lanza('desde', `El valor ${num(v)} queda por debajo del principio del eje`);
  const candidatos = paso !== null ? [fx(paso)] : (eje === 'h' || eje === 'H' ? PASOS_H : PASOS_EJE);
  const max = vals.reduce((m, v) => (cmp(v, m) > 0 ? v : m));
  // El paso más grande que deja todos los valores en una línea y al menos 4 líneas (35 %, 30 %, 15 %: de 5 en 5).
  const validos = candidatos.filter(p => vals.every(v => fx(v).restar(d).dividir(p).esEntera()) && Math.floor(flo(div(fx(max).restar(d), p))) + 1 <= MAX_LINEAS);
  const elegido = [...validos].reverse().find(p => Math.floor(flo(div(fx(max).restar(d), p))) + 1 >= 4) ?? validos[0];
  for (const p of elegido ? [elegido] : []) {
    const n = Math.floor(flo(div(fx(max).restar(d), p))) + 1;
    // Rótulos cada 1, 2, 5 o 10 líneas: los primeros que dejan 11 rótulos o menos.
    const cada = [1, 2, 5, 10].find(c => Math.ceil(n / c) <= 10) ?? 10;
    const lineasN = Math.ceil(n / cada) * cada;
    const lineas = Array.from({ length: lineasN + 1 }, (_, i) => d.sumar(mul(p, i)).simplificar());
    return { desde: d, tope: lineas[lineas.length - 1], paso: p, cada, lineas, marcas: lineas.filter((_, i) => i % cada === 0) };
  }
  return lanza('ilegible', `Con esos valores (${vals.map(v => num(v)).join(', ')}) no hay una cuadrícula en la que se lean exactos`);
}

/** El marco de ejes con la cuadrícula; devuelve la función y(v) y el rectángulo del gráfico. */
function ejes(lz, esc_, { W, arriba, alto: alto0, nombreY, idioma }) {
  const etiquetas = esc_.marcas.map(m => (esc_.ejeTexto ? esc_.ejeTexto(m) : num(m, idioma)));
  const anchoY = Math.max(...etiquetas.map(t => anchoTexto(t))) + 10;
  const nL = esc_.lineas.length - 1;
  const alto = Math.max(alto0, nL * 9.5);
  const x0 = Math.max(anchoY + 4, 30), x1 = W - 12, y0 = arriba + alto, y1 = arriba;
  const ms = esc_.lineas;
  // Las líneas, equiespaciadas (con una escala irregular, también: eso es lo que engaña).
  const yDe = v => {
    const fv = fx(v);
    if (esc_.paso) return y0 - (flo(fv.restar(esc_.desde)) / flo(esc_.tope.restar(esc_.desde))) * (y0 - y1);
    for (let i = 0; i < nL; i++) if (cmp(fv, ms[i]) >= 0 && cmp(fv, ms[i + 1]) <= 0) return y0 - ((i + flo(fv.restar(ms[i])) / flo(ms[i + 1].restar(ms[i]))) / nL) * (y0 - y1);
    return y0;
  };
  ms.forEach((m, i) => {
    const y = y0 - (i / nL) * (y0 - y1), rotulada = i % esc_.cada === 0;
    lz.partes.push(`<line x1="${r2(x0)}" y1="${r2(y)}" x2="${r2(x1)}" y2="${r2(y)}" stroke="${i === 0 ? TINTA : rotulada ? '#9ca3af' : REJILLA}" stroke-width="${i === 0 ? 1.5 : 1}"/>`);
    if (rotulada) lz.texto(etiquetas[i / esc_.cada], x0 - 6, y, { anchor: 'end', color: GRIS });
  });
  lz.partes.push(`<line x1="${r2(x0)}" y1="${r2(y0)}" x2="${r2(x0)}" y2="${r2(y1 - 8)}" stroke="${TINTA}" stroke-width="1.5"/>`);
  lz.texto(nombreY, Math.max(4, x0 - anchoY), y1 - 18, { anchor: 'start', color: GRIS });
  return { x0, x1, y0, y1, yDe };
}

/** Los rótulos de las categorías bajo el eje: en una fila o, si no caben, alternando en dos. */
function rotulosX(lz, textos, xs, hueco, y, idioma) {
  const anchoMax = Math.max(...textos.map(t => anchoTexto(t)));
  const filas = anchoMax <= hueco - 4 ? 1 : anchoMax <= 2 * hueco - 4 ? 2 : lanza('rotulos', 'Los rótulos de las categorías no caben a 375 px');
  // Por debajo del «0» del eje vertical (que está a la altura del eje), para no pisarlo.
  textos.forEach((t, i) => lz.texto(t, xs[i], y + 18 + (filas === 2 && i % 2 ? 18 : 0)));
  return filas;
}

function cabecera(lz, titulo, W) {
  if (!titulo) return 8;
  lz.texto(titulo, W / 2, 14, { negrita: true });
  return 30;
}

const listaCategorias = (filas, idioma, nombres) => filas.map(r => etiqueta(r, idioma, nombres)).join(idioma === 'es' ? '; ' : ', ');
const escalaAlt = (e, idioma) => (e.paso
  ? (idioma === 'es' ? `de ${num(e.desde, 'es')} a ${num(e.tope, 'es')}, con líneas de ${num(e.paso, 'es')} en ${num(e.paso, 'es')}${e.cada > 1 ? ` y números cada ${num(mul(e.paso, e.cada), 'es')}` : ''}` : `from ${num(e.desde, 'en')} to ${num(e.tope, 'en')}, with lines every ${num(e.paso, 'en')}${e.cada > 1 ? ` and numbers every ${num(mul(e.paso, e.cada), 'en')}` : ''}`)
  : (idioma === 'es' ? `con las marcas ${e.marcas.map(m => num(m, 'es')).join('; ')}` : `with the marks ${e.marcas.map(m => num(m, 'en')).join(', ')}`));

// ─── Diagrama de barras ────────────────────────────────────────────────────────

/** Diagrama de barras de una tabla cualitativa o discreta (ver la cabecera). */
export function diagramaBarras(tabla, o = {}) {
  const { eje = 'f', idioma = 'es', nombres = null, valores = false, resaltar = null, anchos = null, marcasEje = null } = o;
  if (tabla.tipo === 'intervalos') lanza('intervalos', 'Los datos agrupados van en un histograma');
  const desde = fx(o.desde ?? 0);
  const engano = o.engano ?? null;
  if (cmp(desde, 0) > 0 && engano !== 'eje-no-empieza-en-0') lanza('engano', 'Un eje que no empieza en 0 solo se dibuja a propósito (engano: \'eje-no-empieza-en-0\')');
  if (marcasEje && engano !== 'escala-irregular') lanza('engano', 'Las marcas del eje a mano solo para el engaño \'escala-irregular\'');
  if (anchos && engano !== 'barras-de-distinto-ancho') lanza('engano', 'Barras de distinto ancho solo para el engaño \'barras-de-distinto-ancho\'');
  if (anchos && anchos.length !== tabla.filas.length) lanza('anchos', 'Un ancho por barra');
  const vals = tabla.filas.map(r => valorEje(r, eje));
  const e = escalaVertical(vals, { eje, desde, paso: o.paso ?? null, marcasEje });
  if (eje === 'pct') e.ejeTexto = m => num(m, idioma);
  const lz = lienzo(), W = ANCHO, titulo = textoDe(o.titulo, idioma);
  const arriba = cabecera(lz, titulo, W) + 24, alto = 190;
  const nombreY = textoDe(o.nombreEje ?? NOMBRE_EJE[eje], idioma);
  const { x0, x1, y0, yDe } = ejes(lz, e, { W, arriba, alto, nombreY, idioma });
  const n = tabla.filas.length, hueco = (x1 - x0) / n;
  const xs = tabla.filas.map((_, i) => x0 + hueco * (i + 0.5));
  const maxAncho = anchos ? Math.max(...anchos) : 1;
  tabla.filas.forEach((r, i) => {
    const w = hueco * (anchos ? 0.85 * anchos[i] / maxAncho : 0.56), y = yDe(vals[i]);
    const res = resaltar !== null && mismoValor(r.x, valorDe(resaltar));
    lz.partes.push(`<rect x="${r2(xs[i] - w / 2)}" y="${r2(y)}" width="${r2(w)}" height="${r2(y0 - y)}" fill="${res ? RESALTE : BARRA}" stroke="${res ? RESALTE_BORDE : BORDE}" stroke-width="1.5"/>`);
    if (valores) lz.texto(eje === 'pct' ? porcentajeTexto(vals[i], idioma) : num(vals[i], idioma), xs[i], y - 10, { color: TINTA });
  });
  const filas = rotulosX(lz, tabla.filas.map(r => etiqueta(r, idioma, nombres)), xs, hueco, y0, idioma);
  const variable = textoDe(o.variable, idioma);
  let H = y0 + 18 + filas * 18;
  if (variable) { lz.texto(variable, (x0 + x1) / 2, H + 6, { color: GRIS }); H += 22; }
  const t = titulo ? ` «${titulo}»` : '';
  const alts = {
    es: `Diagrama de barras${t}. Eje horizontal${variable ? ` (${variable})` : ''}: ${listaCategorias(tabla.filas, 'es', nombres)}. Eje vertical (${textoDe(o.nombreEje ?? NOMBRE_EJE[eje], 'es')}), ${escalaAlt(e, 'es')}.${valores ? ' Cada barra lleva su valor encima.' : ''}`,
    en: `Bar chart${t}. Horizontal axis${textoDe(o.variable, 'en') ? ` (${textoDe(o.variable, 'en')})` : ''}: ${listaCategorias(tabla.filas, 'en', nombres)}. Vertical axis (${textoDe(o.nombreEje ?? NOMBRE_EJE[eje], 'en')}), ${escalaAlt(e, 'en')}.${valores ? ' Each bar has its value on top.' : ''}`,
  };
  return cerrarFigura(lz, W, H, alts, idioma, o, { tipo: 'barras', eje, valores: tabla.filas.map((r, i) => ({ x: r.x, v: vals[i] })), desde: e.desde, tope: e.tope, paso: e.paso, marcas: e.lineas, irregular: Boolean(marcasEje), anchos: anchos ? [...anchos] : null, engano }, 'est-barras');
}

// ─── Polígono de frecuencias e histograma ──────────────────────────────────────

/** Eje horizontal lineal entre dos valores (para el polígono y el histograma). */
function ejeLineal(x0, x1, a, b) { const A = flo(a), B = flo(b); return v => x0 + ((flo(v) - A) / (B - A)) * (x1 - x0); }

/** Polígono de frecuencias (discreta: por los valores; intervalos: por las marcas). */
export function poligonoFrecuencias(tabla, o = {}) {
  const { eje = 'f', idioma = 'es', acumulado = false, cerrar = false, resaltar = null } = o;
  if (tabla.tipo === 'cualitativa') lanza('cualitativa', 'El polígono de frecuencias es para variables cuantitativas');
  const ejeV = acumulado ? (eje === 'pct' ? 'Pct' : 'F') : eje;
  let puntos;
  if (tabla.tipo === 'intervalos' && acumulado) {
    puntos = [[tabla.filas[0].intervalo[0], CERO], ...tabla.filas.map(r => [r.intervalo[1], valorEje(r, ejeV)])];
  } else {
    puntos = tabla.filas.map(r => [fx(r.x), valorEje(r, ejeV)]);
    if (cerrar && tabla.tipo !== 'intervalos') lanza('cerrar', 'Solo se cierra el polígono de datos agrupados: en una discreta saldría un valor imposible (−1 libros)');
    if (cerrar && !acumulado) {
      const d = tabla.filas[0].intervalo[1].restar(tabla.filas[0].intervalo[0]);
      puntos = [[puntos[0][0].restar(d).simplificar(), CERO], ...puntos, [puntos[puntos.length - 1][0].sumar(d).simplificar(), CERO]];
    }
  }
  const e = escalaVertical(puntos.map(p => p[1]), { eje: ejeV, paso: o.paso ?? null });
  const lz = lienzo(), W = ANCHO, titulo = textoDe(o.titulo, idioma);
  const arriba = cabecera(lz, titulo, W) + 24, alto = 190;
  const nombreY = textoDe(o.nombreEje ?? NOMBRE_EJE[ejeV], idioma);
  const { x0, x1, y0, yDe } = ejes(lz, e, { W, arriba, alto, nombreY, idioma });
  const xsV = puntos.map(p => p[0]);
  const margen = (x1 - x0) * 0.06;
  const X = ejeLineal(x0 + margen, x1 - margen, xsV[0], xsV[xsV.length - 1]);
  const pts = puntos.map(([x, y]) => [X(x), yDe(y)]);
  lz.partes.push(`<polyline points="${pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(' ')}" fill="none" stroke="${BORDE}" stroke-width="2.5"/>`);
  pts.forEach(([x, y], i) => {
    const res = resaltar !== null && igual(puntos[i][0], resaltar);
    lz.partes.push(`<circle cx="${r2(x)}" cy="${r2(y)}" r="${res ? 6 : 4.5}" fill="${res ? RESALTE : BORDE}" stroke="${res ? RESALTE_BORDE : BORDE}" stroke-width="1.5"/>`);
    lz.partes.push(`<line x1="${r2(x)}" y1="${r2(y0)}" x2="${r2(x)}" y2="${r2(y0 + 5)}" stroke="${TINTA}" stroke-width="1.5"/>`);
  });
  const textos = puntos.map(p => num(p[0], idioma));
  const hueco = Math.min(...pts.slice(1).map((p, i) => p[0] - pts[i][0]), x1 - x0);
  const filas = rotulosX(lz, textos, pts.map(p => p[0]), hueco, y0, idioma);
  const variable = textoDe(o.variable, idioma);
  let H = y0 + 18 + filas * 18;
  if (variable) { lz.texto(variable, (x0 + x1) / 2, H + 6, { color: GRIS }); H += 22; }
  const t = titulo ? ` «${titulo}»` : '';
  const nom = { es: acumulado ? 'Polígono de frecuencias acumuladas' : 'Polígono de frecuencias', en: acumulado ? 'Cumulative frequency polygon' : 'Frequency polygon' };
  const alts = {
    es: `${nom.es}${t}: puntos unidos por segmentos. Eje horizontal${variable ? ` (${variable})` : ''}, con los puntos en ${textos.map((_, i) => num(puntos[i][0], 'es')).join('; ')}. Eje vertical (${textoDe(o.nombreEje ?? NOMBRE_EJE[ejeV], 'es')}), ${escalaAlt(e, 'es')}.`,
    en: `${nom.en}${t}: points joined by segments. Horizontal axis${textoDe(o.variable, 'en') ? ` (${textoDe(o.variable, 'en')})` : ''}, with points at ${puntos.map(p => num(p[0], 'en')).join(', ')}. Vertical axis (${textoDe(o.nombreEje ?? NOMBRE_EJE[ejeV], 'en')}), ${escalaAlt(e, 'en')}.`,
  };
  return cerrarFigura(lz, W, H, alts, idioma, o, { tipo: 'poligono', eje: ejeV, puntos: puntos.map(([x, v]) => ({ x, v })), desde: e.desde, tope: e.tope, paso: e.paso, marcas: e.lineas, irregular: false, anchos: null, engano: null }, 'est-poligono');
}

/** Histograma de una tabla en intervalos (barras pegadas). */
export function histograma(tabla, o = {}) {
  const { eje = 'f', idioma = 'es', poligono = false, resaltar = null } = o;
  if (tabla.tipo !== 'intervalos') lanza('histograma', 'El histograma es para datos agrupados en intervalos');
  const vals = tabla.filas.map(r => valorEje(r, eje));
  const e = escalaVertical(vals, { eje, paso: o.paso ?? null });
  const lz = lienzo(), W = ANCHO, titulo = textoDe(o.titulo, idioma);
  const arriba = cabecera(lz, titulo, W) + 24, alto = 190;
  const nombreY = textoDe(o.nombreEje ?? NOMBRE_EJE[eje], idioma);
  const { x0, x1, y0, yDe } = ejes(lz, e, { W, arriba, alto, nombreY, idioma });
  const a0 = tabla.filas[0].intervalo[0], bk = tabla.filas[tabla.filas.length - 1].intervalo[1];
  const amp = tabla.filas[0].intervalo[1].restar(a0);
  const extremoIzq = poligono ? a0.restar(amp) : a0, extremoDer = poligono ? bk.sumar(amp) : bk;
  const margen = poligono ? 0 : (x1 - x0) * 0.05;
  const X = ejeLineal(x0 + margen, x1 - margen, extremoIzq, extremoDer);
  tabla.filas.forEach((r, i) => {
    const xa = X(r.intervalo[0]), xb = X(r.intervalo[1]), y = yDe(vals[i]);
    const res = resaltar !== null && (Array.isArray(resaltar) ? igual(resaltar[0], r.intervalo[0]) : igual(resaltar, r.marca));
    lz.partes.push(`<rect x="${r2(xa)}" y="${r2(y)}" width="${r2(xb - xa)}" height="${r2(y0 - y)}" fill="${res ? RESALTE : BARRA}" stroke="${res ? RESALTE_BORDE : BORDE}" stroke-width="1.5"/>`);
  });
  if (poligono) {
    const pts = [[a0.restar(amp.dividir(2)), CERO], ...tabla.filas.map((r, i) => [r.marca, vals[i]]), [bk.sumar(amp.dividir(2)), CERO]];
    lz.partes.push(`<polyline points="${pts.map(([x, y]) => `${r2(X(x))},${r2(yDe(y))}`).join(' ')}" fill="none" stroke="${RESALTE_BORDE}" stroke-width="2.5"/>`);
    pts.forEach(([x, y]) => lz.partes.push(`<circle cx="${r2(X(x))}" cy="${r2(yDe(y))}" r="4" fill="${RESALTE_BORDE}"/>`));
  }
  const limites = [a0, ...tabla.filas.map(r => r.intervalo[1])];
  limites.forEach(l => lz.partes.push(`<line x1="${r2(X(l))}" y1="${r2(y0)}" x2="${r2(X(l))}" y2="${r2(y0 + 5)}" stroke="${TINTA}" stroke-width="1.5"/>`));
  const filas = rotulosX(lz, limites.map(l => num(l, idioma)), limites.map(X), X(limites[1]) - X(limites[0]), y0, idioma);
  const variable = textoDe(o.variable, idioma);
  let H = y0 + 18 + filas * 18;
  if (variable) { lz.texto(variable, (x0 + x1) / 2, H + 6, { color: GRIS }); H += 22; }
  const t = titulo ? ` «${titulo}»` : '';
  const alts = {
    es: `Histograma${t}: barras pegadas, una por intervalo. Eje horizontal${variable ? ` (${variable})` : ''}, con los límites ${limites.map(l => num(l, 'es')).join('; ')}. Eje vertical (${textoDe(o.nombreEje ?? NOMBRE_EJE[eje], 'es')}), ${escalaAlt(e, 'es')}.${poligono ? ' Encima, el polígono de frecuencias por las marcas de clase.' : ''}`,
    en: `Histogram${t}: touching bars, one for each interval. Horizontal axis${textoDe(o.variable, 'en') ? ` (${textoDe(o.variable, 'en')})` : ''}, with the limits ${limites.map(l => num(l, 'en')).join(', ')}. Vertical axis (${textoDe(o.nombreEje ?? NOMBRE_EJE[eje], 'en')}), ${escalaAlt(e, 'en')}.${poligono ? ' On top, the frequency polygon through the class midpoints.' : ''}`,
  };
  return cerrarFigura(lz, W, H, alts, idioma, o, { tipo: 'histograma', eje, valores: tabla.filas.map((r, i) => ({ intervalo: r.intervalo, v: vals[i] })), desde: e.desde, tope: e.tope, paso: e.paso, marcas: e.lineas, irregular: false, anchos: null, engano: null }, 'est-histograma');
}

// ─── Diagrama de sectores ──────────────────────────────────────────────────────

/** El ángulo de cada sector: hᵢ · 360°, con sus pasos (si h no es un decimal corto, fᵢ · 360° : N). */
export function angulosSectores(tabla) {
  return tabla.filas.map(r => {
    const a = mul(r.h, 360);
    const pasos = esDecimalCorto(r.h, 4)
      ? [P(`h = ${r.f} : ${tabla.N} = ${num(r.h, 'es')}`, `h = ${r.f} : ${tabla.N} = ${num(r.h, 'en')}`),
        P(`ángulo = ${num(r.h, 'es')} · 360° = ${num(a, 'es')}°`, `angle = ${num(r.h, 'en')} · 360° = ${num(a, 'en')}°`)]
      : [P(`ángulo = ${r.f} · 360° : ${tabla.N} = ${num(a, 'es')}°`, `angle = ${r.f} · 360° : ${tabla.N} = ${num(a, 'en')}°`)];
    return { x: r.x, f: r.f, angulo: a, pasos };
  });
}

/** Diagrama de sectores (ver la cabecera). */
export function diagramaSectores(tabla, o = {}) {
  const { idioma = 'es', nombres = null, rotulo = 'pct', resaltar = null, porcentajes = null } = o;
  const engano = o.engano ?? null;
  if (tabla.tipo === 'intervalos') lanza('intervalos', 'Los datos agrupados van en un histograma');
  let pcts = tabla.filas.map(r => r.pct);
  if (porcentajes) {
    if (engano !== 'sectores-no-suman-100') lanza('engano', 'Porcentajes a mano solo para el engaño \'sectores-no-suman-100\'');
    if (porcentajes.length !== tabla.filas.length) lanza('porcentajes', 'Un porcentaje por sector');
    pcts = porcentajes.map(fx);
    if (igual(sum(pcts), 100)) lanza('engano', 'Esos porcentajes suman 100: no engañan');
    if (rotulo !== 'pct') lanza('engano', 'El engaño de los sectores se ve en los porcentajes rotulados');
  }
  const total = sum(pcts);
  const angulos = pcts.map(p => mul(div(p, total), 360));
  if (!igual(sum(angulos), 360)) lanza('sectores', 'Los sectores no suman 360°');
  for (const p of pcts) if (rotulo === 'pct' && !esDecimalCorto(p, 1)) lanza('ilegible', `El ${num(p)} % no se escribe con una cifra decimal`);
  for (const a of angulos) if (rotulo === 'angulo' && !esDecimalCorto(a, 1)) lanza('ilegible', `El ángulo ${num(a)}° no se escribe con una cifra decimal`);
  const lz = lienzo(), W = ANCHO, titulo = textoDe(o.titulo, idioma);
  const arriba = cabecera(lz, titulo, W);
  const R = 105, cx = W / 2, cy = arriba + 22 + R;
  let ang = 0;
  const pt = (a, r) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  const textoRot = i => (rotulo === 'pct' ? porcentajeTexto(pcts[i], idioma) : rotulo === 'angulo' ? `${num(angulos[i], idioma)}°` : rotulo === 'f' ? String(tabla.filas[i].f) : null);
  tabla.filas.forEach((r, i) => {
    const a = flo(angulos[i]), res = resaltar !== null && mismoValor(r.x, valorDe(resaltar));
    if (a <= 0) return;
    const color = COLORES[i % COLORES.length];
    if (a >= 359.999) lz.partes.push(`<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${R}" fill="${color}" stroke="${TINTA}" stroke-width="1.5"/>`);
    else {
      const [xa, ya] = pt(ang, R), [xb, yb] = pt(ang + a, R);
      lz.partes.push(`<path d="M${r2(cx)},${r2(cy)} L${r2(xa)},${r2(ya)} A${R},${R} 0 ${a > 180 ? 1 : 0} 1 ${r2(xb)},${r2(yb)} Z" fill="${color}" stroke="${res ? RESALTE_BORDE : TINTA}" stroke-width="${res ? 3.5 : 1.5}"/>`);
    }
    ang += a;
  });
  // Los rótulos, después de todos los sectores (encima).
  ang = 0;
  tabla.filas.forEach((r, i) => {
    const a = flo(angulos[i]), t = textoRot(i);
    if (t && a > 0) {
      const medio = ang + a / 2, dentro = a >= 34;
      const [x, y] = pt(medio, dentro ? R * 0.62 : R + 16);
      const anchor = dentro ? 'middle' : (Math.sin(medio * Math.PI / 180) >= 0 ? 'start' : 'end');
      lz.texto(t, dentro ? x : x + (anchor === 'start' ? 2 : -2), y, { anchor });
    }
    ang += a;
  });
  // La leyenda, en el orden de los sectores (desde las 12, en el sentido de las agujas del reloj).
  const nombresL = tabla.filas.map(r => etiqueta(r, idioma, nombres));
  const anchoEntrada = Math.max(...nombresL.map(t => anchoTexto(t))) + 26;
  const columnas = anchoEntrada * 2 + 16 <= W - 16 ? 2 : 1;
  if (anchoEntrada > W - 16) lanza('rotulos', 'Un nombre de la leyenda no cabe a 375 px');
  const yl = cy + R + 34, xl0 = columnas === 2 ? W / 2 - anchoEntrada - 8 : (W - anchoEntrada) / 2;
  nombresL.forEach((t, i) => {
    const col = columnas === 2 ? i % 2 : 0, fil = columnas === 2 ? Math.floor(i / 2) : i;
    const x = xl0 + col * (anchoEntrada + 16), y = yl + fil * 22;
    lz.partes.push(`<rect x="${r2(x)}" y="${r2(y - 7)}" width="14" height="14" fill="${COLORES[i % COLORES.length]}" stroke="${TINTA}" stroke-width="1"/>`);
    lz.texto(t, x + 20, y, { anchor: 'start' });
  });
  const H = yl + Math.ceil(nombresL.length / columnas) * 22;
  const t = titulo ? ` «${titulo}»` : '';
  const queRot = { pct: L('el porcentaje', 'the percentage'), angulo: L('el ángulo', 'the angle'), f: L('la frecuencia', 'the frequency') }[rotulo];
  const alts = {
    es: `Diagrama de sectores${t}. Sectores desde arriba en el sentido de las agujas del reloj: ${listaCategorias(tabla.filas, 'es', nombres)}.${queRot ? ` Cada sector lleva ${queRot.es}.` : ''} La leyenda está debajo.`,
    en: `Pie chart${t}. Sectors from the top, clockwise: ${listaCategorias(tabla.filas, 'en', nombres)}.${queRot ? ` Each sector shows ${queRot.en}.` : ''} The key is below.`,
  };
  return cerrarFigura(lz, W, H, alts, idioma, o, { tipo: 'sectores', rotulo, sectores: tabla.filas.map((r, i) => ({ x: r.x, pct: pcts[i], angulo: angulos[i] })), sumaPct: total, engano }, 'est-sectores');
}

// ─── Engaños y elección del gráfico ────────────────────────────────────────────

export const ENGANOS = Object.freeze({
  'eje-no-empieza-en-0': Object.freeze({ nombre: L('el eje vertical no empieza en 0', 'the vertical axis does not start at 0'), explicacion: L('Con el eje cortado, una barra parece varias veces más alta que otra aunque la diferencia sea pequeña.', 'With a cut axis, one bar looks several times taller than another although the difference is small.') }),
  'sectores-no-suman-100': Object.freeze({ nombre: L('los porcentajes no suman el 100 %', 'the percentages do not add up to 100%'), explicacion: L('Un diagrama de sectores reparte un todo: sus porcentajes tienen que sumar el 100 %.', 'A pie chart shares out a whole: its percentages must add up to 100%.') }),
  'escala-irregular': Object.freeze({ nombre: L('las marcas del eje no van de igual en igual', 'the marks on the axis are not evenly spaced'), explicacion: L('Marcas a la misma distancia con saltos distintos deforman las alturas de las barras.', 'Marks at the same distance with different jumps distort the heights of the bars.') }),
  'barras-de-distinto-ancho': Object.freeze({ nombre: L('las barras tienen distinto ancho', 'the bars have different widths'), explicacion: L('En un diagrama de barras manda la altura: una barra más ancha parece más importante sin serlo.', 'In a bar chart only the height counts: a wider bar looks more important without being so.') }),
});

/** Los engaños de una figura, calculados de sus datos (no de lo que dice que es). */
export function defectos(fig) {
  const d = fig.datos, out = [];
  if (d.tipo === 'sectores') { if (!igual(d.sumaPct, 100)) out.push('sectores-no-suman-100'); return out; }
  if (cmp(d.desde, 0) > 0) out.push('eje-no-empieza-en-0');
  if (d.marcas && d.marcas.length > 2) {
    const saltos = d.marcas.slice(1).map((m, i) => m.restar(d.marcas[i]));
    if (saltos.some(s => !igual(s, saltos[0]))) out.push('escala-irregular');
  }
  if (d.anchos && d.anchos.some(a => a !== d.anchos[0])) out.push('barras-de-distinto-ancho');
  return out;
}

export const NOMBRES_GRAFICO = Object.freeze({
  barras: L('diagrama de barras', 'bar chart'),
  poligono: L('polígono de frecuencias', 'frequency polygon'),
  sectores: L('diagrama de sectores', 'pie chart'),
  histograma: L('histograma', 'histogram'),
  lineas: L('gráfico de líneas', 'line graph'),
});

/** EST-11: qué gráficos valen para un caso. Los distractores, solo de `noValidos`; nunca uno de `dudosos`. */
export function graficosQueValen({ tipo, agrupada = false, objetivo = null }) {
  if (objetivo === 'evolucion') return { validos: ['lineas'], dudosos: ['barras', 'poligono'], noValidos: ['sectores', 'histograma'] };
  if (tipo === 'cualitativa') {
    if (objetivo === 'partes-del-todo') return { validos: ['sectores'], dudosos: ['barras'], noValidos: ['histograma', 'poligono', 'lineas'] };
    return { validos: ['barras', 'sectores'], dudosos: [], noValidos: ['histograma', 'poligono', 'lineas'] };
  }
  if (tipo === 'discreta' && !agrupada) return { validos: ['barras', 'poligono'], dudosos: ['sectores', 'lineas'], noValidos: ['histograma'] };
  if (tipo === 'continua' || agrupada) return { validos: ['histograma', 'poligono'], dudosos: ['sectores', 'lineas'], noValidos: ['barras'] };
  return lanza('tipo', `Tipo de variable «${tipo}» desconocido`);
}

// ─── Hoja de cálculo (EST-19) ──────────────────────────────────────────────────

export const FUNCIONES_HOJA = Object.freeze({
  promedio: Object.freeze({ es: 'PROMEDIO', en: 'AVERAGE', medida: 'media' }),
  mediana: Object.freeze({ es: 'MEDIANA', en: 'MEDIAN', medida: 'mediana' }),
  moda: Object.freeze({ es: 'MODA', en: 'MODE', medida: 'moda' }),
  contarSi: Object.freeze({ es: 'CONTAR.SI', en: 'COUNTIF', medida: 'recuento' }),
  contar: Object.freeze({ es: 'CONTAR', en: 'COUNT', medida: 'n' }),
  suma: Object.freeze({ es: 'SUMA', en: 'SUM', medida: 'suma' }),
  max: Object.freeze({ es: 'MAX', en: 'MAX', medida: 'maximo' }),
  min: Object.freeze({ es: 'MIN', en: 'MIN', medida: 'minimo' }),
  cuartil: Object.freeze({ es: 'CUARTIL', en: 'QUARTILE', medida: 'cuartil' }),
});
/** Preguntas con una sola función que las responde (EST-19); `criterio`: CONTAR.SI necesita uno. */
export const PREGUNTAS_HOJA = Object.freeze([
  Object.freeze({ id: 'media', funcion: 'promedio', texto: L('¿Cuál es la media de los datos?', 'What is the mean of the data?') }),
  Object.freeze({ id: 'reparto', funcion: 'promedio', texto: L('Si todos tuvieran lo mismo, ¿cuánto tendría cada uno?', 'If everyone had the same, how much would each one have?') }),
  Object.freeze({ id: 'centro', funcion: 'mediana', texto: L('Con los datos ordenados, ¿cuál queda en el centro?', 'With the data in order, which one is in the middle?') }),
  Object.freeze({ id: 'mediana', funcion: 'mediana', texto: L('¿Cuál es la mediana de los datos?', 'What is the median of the data?') }),
  Object.freeze({ id: 'mas-repetido', funcion: 'moda', texto: L('¿Qué valor se repite más veces?', 'Which value appears most often?') }),
  Object.freeze({ id: 'cuantos-valen', funcion: 'contarSi', criterio: true, texto: L('¿Cuántos datos valen {x}?', 'How many data are equal to {x}?') }),
  Object.freeze({ id: 'cuantos-mas-de', funcion: 'contarSi', criterio: true, texto: L('¿Cuántos datos son mayores que {x}?', 'How many data are greater than {x}?') }),
]);

const LETRAS = 'ABCDEFGHIJ';
const celdaA = (col, fil) => `${LETRAS[col]}${fil + 1}`;
const deCelda = ref => { const m = /^([A-J])(\d{1,2})$/i.exec(ref.trim()); if (!m) lanza('celda', `Celda «${ref}» no válida`); return [LETRAS.indexOf(m[1].toUpperCase()), Number(m[2]) - 1]; };

/** Los datos en columna (en A; si son más de `filasMax`, también en B, C…), con el encabezado en la fila 1. */
export function hojaDeDatos(datos, { encabezado = null, filasMax = 10, idioma = 'es' } = {}) {
  const cols = Math.ceil(datos.length / filasMax);
  if (cols > 4) lanza('hoja', 'Demasiados datos para una hoja que se lea a 375 px');
  const filas = Math.min(datos.length, filasMax);
  const celdas = Array.from({ length: filas + 1 }, () => Array(cols).fill(null));
  celdas[0][0] = textoDe(encabezado, idioma);
  datos.forEach((d, i) => { celdas[1 + (i % filasMax)][Math.floor(i / filasMax)] = valorDe(d); });
  return { celdas, rango: `A2:${celdaA(cols - 1, filas)}` };
}

/** El texto de una fórmula en el idioma de la hoja: '=PROMEDIO(A2:A11)', '=COUNTIF(A2:A11,2)'. */
export function formula(fn, rango, idioma = 'es', criterio = null) {
  const f = FUNCIONES_HOJA[fn] ?? lanza('funcion', `Función «${fn}» desconocida`);
  const sep = idioma === 'es' ? ';' : ',';
  if (criterio === null) return `=${f[idioma]}(${rango})`;
  const c = typeof criterio === 'number' || criterio instanceof Fraccion ? num(criterio, idioma) : `"${criterio}"`;
  return `=${f[idioma]}(${rango}${sep}${c})`;
}

function celdasDeRango(celdas, rango) {
  const [a, b] = rango.split(':');
  const [c0, f0] = deCelda(a), [c1, f1] = deCelda(b ?? a);
  const out = [];
  for (let c = Math.min(c0, c1); c <= Math.max(c0, c1); c++) for (let f = Math.min(f0, f1); f <= Math.max(f0, f1); f++) {
    const v = celdas[f]?.[c];
    if (v !== null && v !== undefined) out.push(v);
  }
  return out;
}

/** El valor de una fórmula sobre las celdas (exacto). MODA, como la hoja: con empate, la primera que aparece. */
export function evaluarFormula(celdas, texto) {
  const m = /^=\s*([A-Za-zÁÉÍÓÚáéíóú.]+)\s*\(\s*([A-Ja-j]\d{1,2}(?::[A-Ja-j]\d{1,2})?)\s*(?:[;,]\s*(.+?))?\s*\)\s*$/.exec(String(texto).trim());
  if (!m) lanza('formula', `«${texto}» no es una fórmula que se entienda`);
  const nombre = m[1].toUpperCase();
  const fn = Object.keys(FUNCIONES_HOJA).find(k => FUNCIONES_HOJA[k].es === nombre || FUNCIONES_HOJA[k].en === nombre) ?? lanza('funcion', `Función «${m[1]}» desconocida`);
  const vals = celdasDeRango(celdas, m[2]);
  const nums = vals.filter(v => v instanceof Fraccion);
  const arg = m[3] ?? null;
  switch (fn) {
    case 'promedio': return media(nums).valor;
    case 'mediana': return mediana(nums).valor;
    case 'moda': {
      const distintos = nums.filter((v, i) => nums.findIndex(w => igual(w, v)) === i);
      const veces = distintos.map(v => nums.filter(w => igual(w, v)).length), max = Math.max(...veces);
      if (max < 2) lanza('moda', 'La hoja da error: ningún valor se repite');
      return distintos[veces.indexOf(max)];
    }
    case 'contar': return F(nums.length);
    case 'suma': return sum(nums);
    case 'max': return nums.reduce((a, b) => (cmp(b, a) > 0 ? b : a));
    case 'min': return nums.reduce((a, b) => (cmp(b, a) < 0 ? b : a));
    case 'cuartil': {
      const k = Number(arg);
      if (![0, 1, 2, 3, 4].includes(k)) lanza('cuartil', 'CUARTIL lleva 0, 1, 2, 3 o 4');
      const o = [...nums].sort(cmp);
      return k === 0 ? o[0] : k === 4 ? o[o.length - 1] : cuartiles(o)[`q${k}`];
    }
    case 'contarSi': {
      if (arg === null) lanza('criterio', 'CONTAR.SI lleva un criterio');
      const s = arg.replace(/^"|"$/g, '').trim();
      const c = /^(<=|>=|<>|<|>|=)?\s*(-?\d+(?:[.,]\d+)?)$/.exec(s);
      if (c) {
        const v = fx(c[2].replace(',', '.').replace(/^(-?\d+)\.(\d+)$/, '$1,$2')), op = c[1] ?? '=';
        const ok = { '=': x => igual(x, v), '<>': x => !igual(x, v), '<': x => cmp(x, v) < 0, '>': x => cmp(x, v) > 0, '<=': x => cmp(x, v) <= 0, '>=': x => cmp(x, v) >= 0 }[op];
        return F(nums.filter(ok).length);
      }
      const norm = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      return F(vals.filter(v => !(v instanceof Fraccion) && norm(v) === norm(s)).length);
    }
    default: return lanza('funcion', fn);
  }
}

/** La hoja dibujada (SVG): barra de fórmulas arriba, letras de columna y números de fila. */
export function hojaCalculo({ celdas, formula: fml = null, celda = null, idioma = 'es', resultado = false, nombres = null, resaltar = true, ...o } = {}) {
  const lz = lienzo();
  const filas = celdas.length;
  let cols = Math.max(...celdas.map(r => r.length));
  const [cc, cf] = celda ? deCelda(celda) : [null, null];
  if (celda) cols = Math.max(cols, cc + 1);
  const textoCelda = v => (v === null || v === undefined ? '' : v instanceof Fraccion ? num(v, idioma) : textoDe(nombres?.[v], idioma) ?? String(v));
  const contenido = (f, c) => (celda && f === cf && c === cc ? (resultado && fml ? textoCelda(evaluarFormula(celdas, fml)) : '') : textoCelda(celdas[f]?.[c]));
  const filasT = Math.max(filas, celda ? cf + 1 : 0);
  const anchoCol = Array.from({ length: cols }, (_, c) => Math.max(56, ...Array.from({ length: filasT }, (_, f) => anchoTexto(contenido(f, c)) + 14)));
  const X0 = 6, CAB = 30, ALTO = 24, Yf = 6, altoF = 28;
  const W = X0 + CAB + anchoCol.reduce((a, b) => a + b, 0) + 6;
  const textoF = fml ?? '';
  const Wf = Math.max(W, X0 + 40 + anchoTexto(textoF) + 12);
  if (Wf > ANCHO) lanza('hoja', 'La hoja no cabe a 375 px');
  // La barra de fórmulas.
  lz.partes.push(`<rect x="${X0}" y="${Yf}" width="${r2(Wf - 2 * X0)}" height="${altoF}" fill="#fff" stroke="${GRIS}" stroke-width="1"/>`);
  lz.texto('fx', X0 + 8, Yf + altoF / 2, { anchor: 'start', color: GRIS });
  lz.partes.push(`<line x1="${X0 + 30}" y1="${Yf + 4}" x2="${X0 + 30}" y2="${Yf + altoF - 4}" stroke="${GRIS}"/>`);
  if (textoF) lz.texto(textoF, X0 + 38, Yf + altoF / 2, { anchor: 'start', color: TINTA });
  const Y0 = Yf + altoF + 10;
  const enRango = new Set();
  if (fml && resaltar) {
    const m = /\(\s*([A-J]\d{1,2})(?::([A-J]\d{1,2}))?/i.exec(fml);
    if (m) { const [c0, f0] = deCelda(m[1]), [c1, f1] = deCelda(m[2] ?? m[1]); for (let c = c0; c <= c1; c++) for (let f = f0; f <= f1; f++) enRango.add(`${c},${f}`); }
  }
  // Cabeceras.
  let x = X0 + CAB;
  lz.partes.push(`<rect x="${X0}" y="${Y0}" width="${r2(W - X0 - 6)}" height="${ALTO}" fill="#e5e7eb"/>`);
  lz.partes.push(`<rect x="${X0}" y="${Y0}" width="${CAB}" height="${r2(ALTO * (filasT + 1))}" fill="#e5e7eb"/>`);
  for (let c = 0; c < cols; c++) { lz.texto(LETRAS[c], x + anchoCol[c] / 2, Y0 + ALTO / 2, { color: GRIS }); x += anchoCol[c]; }
  for (let f = 0; f < filasT; f++) lz.texto(String(f + 1), X0 + CAB / 2, Y0 + ALTO * (f + 1.5), { color: GRIS });
  // Celdas.
  for (let f = 0; f < filasT; f++) {
    x = X0 + CAB;
    for (let c = 0; c < cols; c++) {
      const y = Y0 + ALTO * (f + 1), activa = celda && f === cf && c === cc;
      const fondo = activa ? '#fff' : enRango.has(`${c},${f}`) ? '#dbeafe' : '#fff';
      lz.partes.push(`<rect x="${r2(x)}" y="${r2(y)}" width="${r2(anchoCol[c])}" height="${ALTO}" fill="${fondo}" stroke="${activa ? '#047857' : REJILLA}" stroke-width="${activa ? 2.5 : 1}"/>`);
      const t = contenido(f, c);
      if (t) {
        const esNum = activa ? true : celdas[f]?.[c] instanceof Fraccion;
        lz.texto(t, esNum ? x + anchoCol[c] - 6 : x + 6, y + ALTO / 2, { anchor: esNum ? 'end' : 'start', negrita: f === 0 && !esNum });
      }
      x += anchoCol[c];
    }
  }
  const H = Y0 + ALTO * (filasT + 1) + 6;
  const datosRango = fml ? (/\(\s*([A-J]\d{1,2}(?::[A-J]\d{1,2})?)/i.exec(fml)?.[1] ?? null) : null;
  const alts = {
    es: `Hoja de cálculo con ${filasT} filas y ${cols} columna${cols > 1 ? 's' : ''}${celdas[0]?.[0] && !(celdas[0][0] instanceof Fraccion) ? `; en A1, «${textoCelda(celdas[0][0])}»` : ''}.${fml ? ` Barra de fórmulas: ${fml}${datosRango ? ` (las celdas ${datosRango}, resaltadas)` : ''}.` : ' Barra de fórmulas vacía.'}${celda ? ` Celda ${celda} seleccionada${resultado && fml ? `, con el resultado` : ''}.` : ''}`,
    en: `Spreadsheet with ${filasT} rows and ${cols} column${cols > 1 ? 's' : ''}${celdas[0]?.[0] && !(celdas[0][0] instanceof Fraccion) ? `; in A1, «${textoCelda(celdas[0][0])}»` : ''}.${fml ? ` Formula bar: ${fml}${datosRango ? ` (cells ${datosRango}, highlighted)` : ''}.` : ' Empty formula bar.'}${celda ? ` Cell ${celda} selected${resultado && fml ? ', with the result' : ''}.` : ''}`,
  };
  return cerrarFigura(lz, Wf, H, alts, idioma, o, { tipo: 'hoja', formula: fml, celda, celdas, engano: null }, 'est-hoja');
}

// ─── Errores típicos ───────────────────────────────────────────────────────────

const nulo = (mal, bien) => (mal === null || mal === undefined || (bien !== null && bien !== undefined && mismoValor(valorDe(mal), valorDe(bien))) ? null : valorDe(mal));
const E = (fn, ejemplo, es, en) => Object.freeze({ fn, ejemplo, nombre: L(es, en) });
const comoDatos = e => (esTabla(e) ? datosDeTabla(e) : e).map(fx);
const centroSinOrdenar = d => (d.length % 2 ? fx(d[(d.length - 1) / 2]) : div(fx(d[d.length / 2 - 1]).sumar(fx(d[d.length / 2])), 2));

export const ERRORES_TIPICOS = Object.freeze({
  // Frecuencias (EST-04, 07): (f, N)
  'relativa-al-reves': E((f, N) => (f === 0 ? null : nulo(F(N, f), F(f, N))), 'h = 20 : 7 en vez de 7 : 20', 'dividir el total entre la frecuencia', 'dividing the total by the frequency'),
  'absoluta-por-relativa': E((f, N) => nulo(F(f), F(f, N)), 'h = 7 en vez de 7 : 20 = 0,35', 'dar la frecuencia absoluta en vez de la relativa', 'giving the absolute frequency instead of the relative one'),
  'porcentaje-por-relativa': E((f, N) => nulo(mul(F(f, N), 100), F(f, N)), 'h = 35 en vez de 0,35', 'dar el porcentaje como frecuencia relativa', 'giving the percentage as the relative frequency'),
  'relativa-por-porcentaje': E((f, N) => nulo(F(f, N), mul(F(f, N), 100)), '0,35 % en vez de 35 %', 'no multiplicar por 100 para el porcentaje', 'not multiplying by 100 to get the percentage'),
  // Acumuladas (EST-05): (tabla, x)
  'acumulada-sin-sumar': E((t, x) => { const r = fila(t, x); return r ? nulo(F(r.f), F(acumuladaHasta(t, x))) : null; }, 'F = 6 (la f del 2) en vez de 16', 'dar la frecuencia del valor en vez de la acumulada', 'giving the frequency of the value instead of the cumulative one'),
  'menos-de-con-el-valor': E((t, x) => nulo(F(acumuladaHasta(t, x)), F(acumuladaHasta(t, x, { estricto: true }))), '«menos de 7» contando también los 7', 'contar también el valor en «menos de»', 'counting the value itself in «less than»'),
  'hasta-sin-el-valor': E((t, x) => nulo(F(acumuladaHasta(t, x, { estricto: true })), F(acumuladaHasta(t, x))), '«7 o menos» sin contar los 7', 'dejar fuera el valor en «o menos»', 'leaving the value out in «or less»'),
  'mas-de-con-la-acumulada': E((t, x) => nulo(F(acumuladaHasta(t, x)), F(t.N - acumuladaHasta(t, x))), '«más de 2» = F(2) en vez de N − F(2)', 'dar la acumulada cuando se pregunta «más de»', 'giving the cumulative frequency when asked «more than»'),
  // Intervalos (EST-06): ([a, b]) y (datos, [a, b])
  'marca-extremo-inferior': E(([a, b]) => nulo(fx(a), marcaDeClase([a, b])), '[150, 160): 150 en vez de 155', 'dar el extremo de abajo como marca de clase', 'giving the lower limit as the midpoint'),
  'marca-extremo-superior': E(([a, b]) => nulo(fx(b), marcaDeClase([a, b])), '[150, 160): 160 en vez de 155', 'dar el extremo de arriba como marca de clase', 'giving the upper limit as the midpoint'),
  'marca-es-la-amplitud': E(([a, b]) => nulo(fx(b).restar(fx(a)), marcaDeClase([a, b])), '[150, 160): 10 en vez de 155', 'restar los extremos en vez de hacer su media', 'subtracting the limits instead of finding their mean'),
  'marca-sin-dividir': E(([a, b]) => nulo(fx(a).sumar(fx(b)), marcaDeClase([a, b])), '[150, 160): 310 en vez de 155', 'sumar los extremos sin dividir entre 2', 'adding the limits without dividing by 2'),
  'limite-en-el-de-abajo': E((datos, [a, b]) => { const vs = datos.map(fx); return nulo(F(vs.filter(v => cmp(v, a) > 0 && cmp(v, b) <= 0).length), F(vs.filter(v => cmp(v, a) >= 0 && cmp(v, b) < 0).length)); }, 'contar el 160 en [150, 160)', 'meter el dato del límite en el intervalo de abajo', 'putting a datum on the limit in the interval below'),
  // Ángulo del sector (EST-09): (f, N)
  'angulo-es-el-porcentaje': E((f, N) => nulo(mul(F(f, N), 100), mul(F(f, N), 360)), '40 % → 40° en vez de 144°', 'dar el porcentaje como ángulo', 'giving the percentage as the angle'),
  'angulo-es-la-frecuencia': E((f, N) => nulo(F(f), mul(F(f, N), 360)), 'f = 8 → 8° en vez de 144°', 'dar la frecuencia como ángulo', 'giving the frequency as the angle'),
  'angulo-sobre-180': E((f, N) => nulo(mul(F(f, N), 180), mul(F(f, N), 360)), '0,4 · 180° en vez de 0,4 · 360°', 'multiplicar por 180° en vez de por 360°', 'multiplying by 180° instead of 360°'),
  // Leer un diagrama de sectores (EST-08): (pct, N) y (angulo, N) → cuántos
  'porcentaje-por-numero': E((pct, N) => nulo(fx(pct), div(mul(pct, N), 100)), '40 % de 20 → 40 en vez de 8', 'dar el porcentaje como número de datos', 'giving the percentage as the number of data'),
  'angulo-por-numero': E((ang, N) => nulo(fx(ang), div(mul(ang, N), 360)), '144° de 20 → 144 en vez de 8', 'dar el ángulo como número de datos', 'giving the angle as the number of data'),
  // Media (EST-13): (datos o tabla)
  'media-entre-n-menos-1': E(e => { const m = media(e); return m.n > 1 ? nulo(div(m.suma, m.n - 1), m.valor) : null; }, '20 : 4 en vez de 20 : 5', 'dividir entre un dato menos', 'dividing by one datum fewer'),
  'media-entre-n-mas-1': E(e => { const m = media(e); return nulo(div(m.suma, m.n + 1), m.valor); }, '20 : 6 en vez de 20 : 5', 'dividir entre un dato más', 'dividing by one datum more'),
  'media-sin-dividir': E(e => { const m = media(e); return nulo(m.suma, m.valor); }, 'x̄ = 20 (la suma) en vez de 4', 'sumar los datos y no dividir', 'adding the data and not dividing'),
  'media-entre-filas': E(e => (esTabla(e) && e.filas.length !== e.N ? nulo(div(media(e).suma, e.filas.length), media(e).valor) : null), '32 : 5 = 6,4 en vez de 32 : 20', 'dividir entre el número de filas en vez de entre N', 'dividing by the number of rows instead of by N'),
  'media-de-los-valores': E(e => (esTabla(e) ? nulo(div(sum(e.filas.map(r => r.x)), e.filas.length), media(e).valor) : null), '(0 + 1 + 2 + 3 + 4) : 5 = 2, sin las frecuencias', 'hacer la media de los valores sin sus frecuencias', 'averaging the values without their frequencies'),
  'media-de-las-frecuencias': E(e => (esTabla(e) ? nulo(F(e.N, e.filas.length), media(e).valor) : null), '(3 + 7 + 6 + 3 + 1) : 5 = 4', 'hacer la media de las frecuencias', 'averaging the frequencies'),
  'media-sin-frecuencias': E(e => (esTabla(e) ? nulo(div(sum(e.filas.map(r => r.x)), e.N), media(e).valor) : null), '(0 + 1 + 2 + 3 + 4) : 20', 'sumar los valores sin multiplicar por su frecuencia', 'adding the values without multiplying by their frequency'),
  // Mediana (EST-14, 15): (los datos tal como se dan, o la tabla)
  'mediana-sin-ordenar': E(e => (esTabla(e) ? null : nulo(centroSinOrdenar(e), mediana(e).valor)), '6, 9, 4, 8, 5, 7, 7 → 8 en vez de 7', 'buscar el centro sin ordenar los datos', 'finding the middle without putting the data in order'),
  'mediana-par-el-de-abajo': E(e => { const d = comoDatos(e).sort(cmp); return d.length % 2 ? null : nulo(d[d.length / 2 - 1], mediana(e).valor); }, '1, 2, 3, 4, 5, 6 → 3 en vez de 3,5', 'quedarse con el central de abajo (número par de datos)', 'taking the lower middle value (even number of data)'),
  'mediana-par-el-de-arriba': E(e => { const d = comoDatos(e).sort(cmp); return d.length % 2 ? null : nulo(d[d.length / 2], mediana(e).valor); }, '1, 2, 3, 4, 5, 6 → 4 en vez de 3,5', 'quedarse con el central de arriba (número par de datos)', 'taking the upper middle value (even number of data)'),
  'mediana-es-la-posicion': E(e => { const n = comoDatos(e).length; return nulo(F(n + 1, 2), mediana(e).valor); }, '7 datos → 4 (la posición) en vez del dato 4.º', 'dar la posición del centro en vez del dato', 'giving the position of the middle instead of the datum'),
  'mediana-de-los-valores': E(e => (esTabla(e) ? nulo(medianaDe(e.filas.map(r => fx(r.x))), mediana(e).valor) : null), 'el valor del centro de la columna xᵢ, sin las frecuencias', 'buscar el centro de la columna de valores sin las frecuencias', 'finding the middle of the column of values without the frequencies'),
  'mediana-es-la-media': E(e => nulo(media(e).valor, mediana(e).valor), 'dar x̄ = 16 en vez de Me = 8', 'calcular la media en vez de la mediana', 'working out the mean instead of the median'),
  // Moda (EST-14, 15): (datos o tabla)
  'moda-es-la-frecuencia': E(e => { const m = moda(esTabla(e) ? e : e.map(valorDe)); return m.unica ? nulo(F(m.frecuencia), m.valores[0]) : null; }, 'Mo = 7 (las veces) en vez de 1', 'dar cuántas veces se repite en vez del valor', 'giving how many times it appears instead of the value'),
  'moda-mayor-valor': E(e => { const d = comoDatos(e), m = moda(esTabla(e) ? e : d); return m.unica ? nulo(d.reduce((a, b) => (cmp(b, a) > 0 ? b : a)), m.valores[0]) : null; }, 'Mo = 4 (el mayor) en vez de 1', 'dar el valor más alto en vez del más repetido', 'giving the highest value instead of the most frequent one'),
  // Cuartiles (EST-16): (los datos tal como se dan, k = 1 o 3)
  'cuartil-sin-ordenar': E((datos, k) => { const p = posicionCuartil(datos.length, k); return nulo(enPosicion(datos.map(fx), p), cuartiles(datos)[`q${k}`]); }, '165, 152, 190… → Q1 = 190 en vez de 158', 'contar las posiciones sin ordenar los datos', 'counting positions without putting the data in order'),
  'cuartil-es-la-posicion': E((datos, k) => nulo(posicionCuartil(datos.length, k), cuartiles(datos)[`q${k}`]), 'Q1 = 3 (la posición) en vez de 158', 'dar la posición en vez del dato', 'giving the position instead of the datum'),
  'cuartil-q1-por-q3': E((datos, k) => (k === 2 ? null : nulo(cuartiles(datos)[`q${4 - k}`], cuartiles(datos)[`q${k}`])), 'Q1 = 183 en vez de 158', 'confundir el primer cuartil con el tercero', 'mixing up the lower and the upper quartile'),
  'cuartil-es-la-mediana': E((datos, k) => (k === 2 ? null : nulo(cuartiles(datos).q2, cuartiles(datos)[`q${k}`])), 'Q1 = 171 (la mediana) en vez de 158', 'dar la mediana en vez del cuartil', 'giving the median instead of the quartile'),
  // El dato que falta (EST-17): (datos con un null, media)
  'falta-es-la-media': E((datos, m) => nulo(fx(m), datoQueFalta(datos, m).valor), 'dar la media (6) como dato que falta', 'dar la media como el dato que falta', 'giving the mean as the missing value'),
  'falta-sin-restar': E((datos, m) => nulo(mul(m, datos.length), datoQueFalta(datos, m).valor), 'dar 6 · 4 = 24 sin restar los conocidos', 'multiplicar la media por n y no restar', 'multiplying the mean by n and not subtracting'),
  'falta-con-n-menos-1': E((datos, m) => { const v = mul(m, datos.length - 1).restar(sum(datos.filter(d => d !== null))).simplificar(); return nulo(v, datoQueFalta(datos, m).valor); }, '6 · 3 − 18 en vez de 6 · 4 − 18', 'multiplicar la media por los datos que se conocen', 'multiplying the mean by the number of known data'),
  // Rango: (los datos tal como se dan)
  'rango-suma': E(datos => { const r = rango(datos); return nulo(r.max.sumar(r.min), r.valor); }, '200 + 140 en vez de 200 − 140', 'sumar el mayor y el menor', 'adding the largest and the smallest'),
  'rango-sin-ordenar': E(datos => { const v = fx(datos[datos.length - 1]).restar(fx(datos[0])).simplificar(); return cmp(v, 0) > 0 ? nulo(v, rango(datos).valor) : null; }, 'último menos primero, sin ordenar', 'restar el último y el primero sin ordenar', 'subtracting the last and the first without ordering'),
});

/** Lo que nunca es distractor ni fallo. */
export const NO_ES_ERROR = Object.freeze({
  'cuartil-otra-regla': L('Un Q1 o un Q3 de otra regla (la de las mitades, la de (n + 1) : 4, la del primer dato que supera n : 4): la infografía avisa de que las calculadoras usan otras.', 'A Q1 or Q3 from another rule (the halves, (n + 1) : 4, the first datum beyond n : 4): the infographic warns that calculators use others.'),
  'relativa-en-fraccion': L('7/20, 0,35 y 35 % son la misma frecuencia relativa.', '7/20, 0.35 and 35% are the same relative frequency.'),
  'media-que-no-es-un-dato': L('Que la media no sea uno de los datos (1,6 libros) no es un error, y no se redondea.', 'A mean that is not one of the data (1.6 books) is not a mistake, and it is not rounded.'),
  'moda-con-empate': L('Con dos valores igual de repetidos, los dos son moda.', 'With two values equally frequent, both are modes.'),
});

/** [[id, …args], …] → [{ valor, error }], sin null, sin lo que valga lo mismo que la correcta ni dos iguales. */
export function distractores(candidatos, correcta, { cuartil = null, datos = null } = {}) {
  const c = valorDe(correcta);
  const prohibidos = cuartil && cuartil !== 2 && datos ? Object.values(cuartilesOtrasReglas(datos)).map(par => par[cuartil === 1 ? 0 : 1]) : [];
  const out = [];
  for (const [id, ...args] of candidatos) {
    const e = ERRORES_TIPICOS[id] ?? lanza('error', `Error típico «${id}» desconocido`);
    const v = e.fn(...args);
    if (v === null || v === undefined) continue;
    const vv = valorDe(v);
    if (mismoValor(vv, c) || prohibidos.some(p => mismoValor(p, vv)) || out.some(o => mismoValor(o.valor, vv))) continue;
    out.push({ valor: vv, error: id });
  }
  return out;
}

// ─── Huella ────────────────────────────────────────────────────────────────────

export const huella = huellaFnv;
const claveCaso = v => (v === null ? '?' : esNumero(v) ? fx(v).clave() : String(v));
/** El caso normalizado: los datos como multiconjunto (ordenados), una tabla por sus pares, un objeto por sus claves. */
export function normalizarCaso(tipo, datos) {
  const norm = d => {
    if (esTabla(d)) return d.filas.map(r => `${r.intervalo ? r.intervalo.map(claveCaso).join('-') : claveCaso(r.x)}:${r.f}`).join('|');
    if (Array.isArray(d)) {
      const ks = d.map(claveCaso);
      const numerico = d.every(x => x === null || esNumero(x));
      return (numerico ? [...d].map((x, i) => [x === null ? Infinity : flo(x), ks[i]]).sort((a, b) => a[0] - b[0]).map(p => p[1]) : [...ks].sort()).join(',');
    }
    if (d && typeof d === 'object' && !(d instanceof Fraccion)) return Object.keys(d).sort().map(k => `${k}=${norm(d[k])}`).join(';');
    return claveCaso(d);
  };
  return `${tipo}#${norm(datos)}`;
}
export const huellaCaso = (tipo, datos) => huella(normalizarCaso(tipo, datos));

// ─── Contextos (cada uno con su cota) ──────────────────────────────────────────
//
// tipo 'discreta': valores [min, max] enteros, con `pesos` (uno por valor: lo que sale más a menudo). 'cualitativa':
// `categorias` (claves) con sus `nombres` y sus `pesos`. 'continua': `cota` [min, max] (lo creíble), `tipico` (donde
// caen casi todos), `cifras` decimales e `intervalos` { inicio, amplitud } para agruparlos. `n`: cuántos datos se
// pueden contar a mano en ese contexto (una clase de 2.º tiene como mucho 30 alumnos). `porque`: de dónde sale la cota.

const CTX = o => Object.freeze(o);
export const CONTEXTOS = Object.freeze([
  CTX({ id: 'hermanos', tipo: 'discreta', valores: [0, 4], pesos: [3, 7, 5, 2, 1], n: [15, 30], unidad: null,
    variable: L('número de hermanos', 'number of brothers and sisters'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Se ha preguntado a {n} alumnos de una clase de 2.º cuántos hermanos tienen.', '{n} students in a 2.º ESO class were asked how many brothers and sisters they have.'),
    palabras: ['hermanos', 'hermano', 'brothers and sisters', 'siblings', 'sibling'], porque: 'familias de hoy: 0 a 4 hermanos; una clase, hasta 30' }),
  CTX({ id: 'libros', tipo: 'discreta', valores: [0, 5], pesos: [3, 7, 6, 3, 1, 1], n: [15, 40], unidad: null,
    variable: L('libros leídos en verano', 'books read in the summer'), individuos: L('alumnos de 2.º', 'students in 2.º ESO'),
    enunciado: L('Se ha preguntado a {n} alumnos de 2.º cuántos libros leyeron el verano pasado.', '{n} students in 2.º ESO were asked how many books they read last summer.'),
    palabras: ['libros', 'libro', 'books', 'book'], porque: 'la infografía (0 a 4); hasta 5 en un verano' }),
  CTX({ id: 'mascotas', tipo: 'discreta', valores: [0, 3], pesos: [6, 6, 3, 1], n: [15, 30], unidad: null,
    variable: L('número de mascotas', 'number of pets'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Se ha preguntado a {n} alumnos de una clase cuántas mascotas tienen en casa.', '{n} students in a class were asked how many pets they have at home.'),
    palabras: ['mascotas', 'mascota', 'pets', 'pet'], porque: 'de 0 a 3 en un piso o una casa' }),
  CTX({ id: 'goles', tipo: 'discreta', valores: [0, 5], pesos: [4, 6, 5, 3, 1, 1], n: [20, 34], unidad: null,
    variable: L('goles por partido', 'goals per match'), individuos: L('partidos de un equipo en una temporada', 'matches of a team in a season'),
    enunciado: L('Estos son los goles que marcó un equipo en cada uno de sus {n} partidos de la temporada.', 'These are the goals a team scored in each of its {n} matches of the season.'),
    palabras: ['goles', 'gol', 'goals', 'goal'], porque: 'una liga tiene de 20 a 34 jornadas; más de 5 goles en un partido es rarísimo' }),
  CTX({ id: 'notas', tipo: 'discreta', valores: [1, 10], pesos: [1, 1, 2, 3, 5, 6, 6, 5, 3, 2], n: [15, 30], unidad: null,
    variable: L('nota del examen (sin decimales)', 'mark in the test (whole numbers)'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Estas son las notas (sin decimales) de un examen de los {n} alumnos de una clase.', 'These are the marks (whole numbers) of the {n} students of a class in a test.'),
    palabras: [], porque: 'notas enteras de 1 a 10; una clase, hasta 30. No vale para clasificar la variable (VARIABLES_DUDOSAS)' }),
  CTX({ id: 'dias-deporte', tipo: 'discreta', valores: [0, 7], pesos: [2, 3, 4, 5, 4, 3, 2, 1], n: [15, 30], unidad: null,
    variable: L('días de deporte a la semana', 'days of sport a week'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Se ha preguntado a {n} alumnos cuántos días a la semana hacen deporte.', '{n} students were asked how many days a week they do sport.'),
    palabras: ['días', 'dias', 'día', 'dia', 'days', 'day'], porque: 'una semana tiene 7 días' }),
  CTX({ id: 'personas-en-casa', tipo: 'discreta', valores: [2, 6], pesos: [4, 7, 6, 2, 1], n: [15, 30], unidad: null,
    variable: L('personas que viven en casa', 'people living at home'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Se ha preguntado a {n} alumnos cuántas personas viven en su casa, contándose ellos.', '{n} students were asked how many people live in their home, counting themselves.'),
    palabras: ['personas', 'persona', 'people', 'person'], porque: 'un alumno de 13 años vive al menos con un adulto: de 2 a 6' }),
  CTX({ id: 'deporte', tipo: 'cualitativa', categorias: ['futbol', 'baloncesto', 'natacion', 'tenis', 'balonmano', 'voleibol'], pesos: [8, 6, 4, 3, 2, 2], n: [15, 40], unidad: null,
    nombres: { futbol: L('fútbol', 'football'), baloncesto: L('baloncesto', 'basketball'), natacion: L('natación', 'swimming'), tenis: L('tenis', 'tennis'), balonmano: L('balonmano', 'handball'), voleibol: L('voleibol', 'volleyball') },
    variable: L('deporte favorito', 'favourite sport'), individuos: L('alumnos de 2.º', 'students in 2.º ESO'),
    enunciado: L('Se ha preguntado a {n} alumnos de 2.º cuál es su deporte favorito.', '{n} students in 2.º ESO were asked about their favourite sport.'), porque: 'la infografía' }),
  CTX({ id: 'transporte', tipo: 'cualitativa', categorias: ['andando', 'bici', 'autobus', 'coche', 'patinete'], pesos: [8, 3, 5, 5, 2], n: [15, 40], unidad: null,
    nombres: { andando: L('andando', 'on foot'), bici: L('en bici', 'by bike'), autobus: L('en autobús', 'by bus'), coche: L('en coche', 'by car'), patinete: L('en patinete', 'by scooter') },
    variable: L('cómo van al instituto', 'how they get to school'), individuos: L('alumnos de 2.º', 'students in 2.º ESO'),
    enunciado: L('Se ha preguntado a {n} alumnos cómo van al instituto.', '{n} students were asked how they get to school.'), porque: '—' }),
  CTX({ id: 'fruta', tipo: 'cualitativa', categorias: ['manzana', 'platano', 'naranja', 'fresa', 'sandia'], pesos: [5, 5, 4, 6, 3], n: [15, 40], unidad: null,
    nombres: { manzana: L('manzana', 'apple'), platano: L('plátano', 'banana'), naranja: L('naranja', 'orange'), fresa: L('fresa', 'strawberry'), sandia: L('sandía', 'watermelon') },
    variable: L('fruta favorita', 'favourite fruit'), individuos: L('alumnos de 2.º', 'students in 2.º ESO'),
    enunciado: L('Se ha preguntado a {n} alumnos cuál es su fruta favorita.', '{n} students were asked about their favourite fruit.'), porque: '—' }),
  CTX({ id: 'asignatura', tipo: 'cualitativa', categorias: ['matematicas', 'ingles', 'educacion-fisica', 'musica', 'tecnologia'], pesos: [4, 3, 7, 3, 4], n: [15, 40], unidad: null,
    nombres: { matematicas: L('Matemáticas', 'Maths'), ingles: L('Inglés', 'English'), 'educacion-fisica': L('Ed. Física', 'PE'), musica: L('Música', 'Music'), tecnologia: L('Tecnología', 'Technology') },
    variable: L('asignatura favorita', 'favourite subject'), individuos: L('alumnos de 2.º', 'students in 2.º ESO'),
    enunciado: L('Se ha preguntado a {n} alumnos de 2.º cuál es su asignatura favorita.', '{n} students in 2.º ESO were asked about their favourite subject.'), porque: '—' }),
  CTX({ id: 'estatura', tipo: 'continua', cota: [140, 185], tipico: [146, 180], cifras: 0, intervalos: { inicio: 140, amplitud: 10 }, n: [15, 30], unidad: 'cm',
    variable: L('estatura', 'height'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Estas son las estaturas, en cm, de los {n} alumnos de una clase de 2.º.', 'These are the heights, in cm, of the {n} students in a 2.º ESO class.'), porque: 'a los 13-14 años, de 140 a 185 cm' }),
  CTX({ id: 'salto', tipo: 'continua', cota: [120, 228], tipico: [130, 220], cifras: 0, intervalos: { inicio: 120, amplitud: 20 }, n: [15, 30], unidad: 'cm',
    variable: L('salto de longitud sin carrera', 'standing long jump'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('En Educación Física, {n} alumnos han hecho el salto de longitud sin carrera. Estas son sus marcas, en cm.', 'In PE, {n} students did the standing long jump. These are their results, in cm.'), porque: 'la infografía (140-200); a los 13-14 años, de 120 a 228 cm' }),
  CTX({ id: 'carrera-100m', tipo: 'continua', cota: [12, 19.9], tipico: [13, 19], cifras: 1, intervalos: { inicio: 12, amplitud: 2 }, n: [15, 30], unidad: 's',
    variable: L('tiempo en 100 m', 'time in the 100 m'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Estos son los tiempos, en segundos, de {n} alumnos en una carrera de 100 m.', 'These are the times, in seconds, of {n} students in a 100 m race.'), porque: 'a los 13-14 años, de 12 a 20 s' }),
  CTX({ id: 'mochila', tipo: 'continua', cota: [3, 9.9], tipico: [3.5, 9], cifras: 1, intervalos: { inicio: 3, amplitud: 2 }, n: [15, 30], unidad: 'kg',
    variable: L('peso de la mochila', 'weight of the school bag'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Se ha pesado la mochila de {n} alumnos. Estos son los pesos, en kg.', 'The school bags of {n} students were weighed. These are the weights, in kg.'), porque: 'una mochila de clase, de 3 a 10 kg' }),
  CTX({ id: 'minutos', tipo: 'continua', cota: [2, 34], tipico: [3, 30], cifras: 0, intervalos: { inicio: 0, amplitud: 5 }, n: [15, 30], unidad: 'min', atipico: [45, 60], nAtipico: [5, 9],
    variable: L('minutos para llegar al instituto', 'minutes to get to school'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('Se ha preguntado a {n} alumnos cuántos minutos tardan en llegar al instituto.', '{n} students were asked how many minutes it takes them to get to school.'), porque: 'la infografía: de 2 a 34 min; quien vive en una pedanía, de 45 a 60 (el atípico, en un grupo de 5 a 9 amigos: con 25 datos un atípico apenas mueve la media)' }),
  CTX({ id: 'temperatura', tipo: 'continua', cota: [17, 31], tipico: [18, 30], cifras: 0, intervalos: { inicio: 16, amplitud: 4 }, n: [30, 30], unidad: '°C',
    variable: L('temperatura máxima', 'highest temperature'), individuos: L('días de abril en Murcia', 'days of April in Murcia'),
    enunciado: L('Estas son las temperaturas máximas, en °C, de los {n} días de abril en Murcia.', 'These are the highest temperatures, in °C, of the {n} days of April in Murcia.'), porque: 'abril en Murcia: máximas de 17 a 31 °C; abril tiene 30 días' }),
  CTX({ id: 'sueno', tipo: 'continua', cota: [6, 10.5], tipico: [6.5, 10], cifras: 1, intervalos: { inicio: 6, amplitud: 1 }, n: [15, 30], unidad: 'h',
    variable: L('horas de sueño', 'hours of sleep'), individuos: L('alumnos de una clase de 2.º', 'students in a 2.º ESO class'),
    enunciado: L('{n} alumnos han apuntado cuántas horas durmieron la noche del domingo al lunes.', '{n} students wrote down how many hours they slept on Sunday night.'), porque: 'un adolescente en día de clase, de 6 a 10,5 h' }),
]);

/** El contexto con ese id (lanza si no existe). */
export const contexto = id => (typeof id === 'object' ? id : CONTEXTOS.find(c => c.id === id) ?? lanza('contexto', `Contexto «${id}» desconocido`));
const valoresDe = ctx => (ctx.tipo === 'cualitativa' ? ctx.categorias : Array.from({ length: ctx.valores[1] - ctx.valores[0] + 1 }, (_, i) => ctx.valores[0] + i));
const porPeso = (rng, vs, pesos) => { const t = pesos.reduce((a, b) => a + b, 0); let u = rng.azar() * t; for (let i = 0; i < vs.length; i++) { u -= pesos[i]; if (u < 0) return vs[i]; } return vs[vs.length - 1]; };

/** Datos al azar del contexto, dentro de su cota (y, con `condicion`, que la cumplan). Con `conAtipico`, uno atípico. */
export function generarDatos(ctxOId, rng, { n = null, ns = null, condicion = null, conAtipico = false, intentos = 2000 } = {}) {
  const ctx = contexto(ctxOId);
  if (conAtipico && !ctx.atipico) lanza('atipico', `El contexto «${ctx.id}» no tiene atípico creíble`);
  for (let k = 0; k < intentos; k++) {
    const rn = conAtipico ? ctx.nAtipico : ctx.n;
    const m = n ?? (ns ? rng.elegir(ns.filter(x => x >= rn[0] && x <= rn[1])) : rng.entero(rn[0], rn[1]));
    if (m === undefined) lanza('n', `Ningún n de la lista cabe en el contexto «${ctx.id}» (${rn.join('-')})`);
    let datos;
    if (ctx.tipo === 'continua') {
      const [a, b] = ctx.tipico, p = 10 ** ctx.cifras;
      datos = Array.from({ length: m - (conAtipico ? 1 : 0) }, () => {
        const u = (rng.azar() + rng.azar()) / 2;
        return F(Math.round((a + u * (b - a)) * p), p);
      });
      if (conAtipico) datos.splice(rng.entero(0, datos.length), 0, F(rng.entero(ctx.atipico[0], ctx.atipico[1])));
    } else {
      const vs = valoresDe(ctx);
      datos = Array.from({ length: m }, () => porPeso(rng, vs, ctx.pesos));
      if (ctx.tipo === 'discreta') datos = datos.map(x => F(x));
    }
    if (!dentroDeCota(ctx, datos, { conAtipico })) continue;
    // El atípico, claro: el único que lo es, y la media deja de representar (medidaRepresentativa no es null).
    if (conAtipico && (datoAtipico(datos).length !== 1 || flo(datoAtipico(datos)[0]) < ctx.atipico[0] || medidaRepresentativa(datos) === null)) continue;
    if (condicion && !condicion(datos)) continue;
    return datos;
  }
  return lanza('generar', `No salen datos del contexto «${ctx.id}» que cumplan la condición`);
}

/** La tabla de unos datos al azar del contexto (en intervalos si es continua). */
export function generarTabla(ctxOId, rng, opciones = {}) {
  const ctx = contexto(ctxOId);
  const { condicionTabla = null, ...resto } = opciones;
  let tabla = null;
  generarDatos(ctx, rng, { ...resto, condicion: d => { tabla = tablaDeContexto(ctx, d); return (!resto.condicion || resto.condicion(d)) && (!condicionTabla || condicionTabla(tabla)); } });
  return tabla;
}
/** La tabla de unos datos del contexto: las categorías en su orden, los valores de menor a mayor, o los intervalos. */
export function tablaDeContexto(ctxOId, datos) {
  const ctx = contexto(ctxOId);
  if (ctx.tipo === 'continua') {
    // Sin intervalos vacíos delante: se empieza en el primer extremo de la rejilla del contexto que no pasa del menor dato.
    const { inicio, amplitud } = ctx.intervalos, min = ordenarDatos(datos)[0];
    const k = Math.floor(flo(div(fx(min).restar(inicio), amplitud)));
    return tablaIntervalos(datos, { inicio: fx(inicio).sumar(mul(amplitud, k)), amplitud });
  }
  if (ctx.tipo === 'cualitativa') return tablaFrecuencias(datos, { valores: ctx.categorias.filter(c => datos.includes(c)) });
  // Discreta: todos los enteros del menor al mayor, también los que no salen (f = 0), como se hace en clase.
  const o = ordenarDatos(datos), a = flo(o[0]), b = flo(o[o.length - 1]);
  return tablaFrecuencias(datos, { valores: Array.from({ length: b - a + 1 }, (_, i) => F(a + i)) });
}

/** ¿Son creíbles esos datos en ese contexto? (lo que afirman los tests) */
export function dentroDeCota(ctxOId, datos, { conAtipico = false } = {}) {
  const ctx = contexto(ctxOId);
  const rn = conAtipico ? ctx.nAtipico : ctx.n;
  if (datos.length < rn[0] || datos.length > rn[1]) return false;
  if (ctx.tipo === 'cualitativa') return datos.every(d => ctx.categorias.includes(d));
  if (ctx.tipo === 'discreta') return datos.every(d => esNumero(d) && fx(d).esEntera() && flo(d) >= ctx.valores[0] && flo(d) <= ctx.valores[1]);
  let fuera = 0;
  for (const d of datos) {
    if (!esNumero(d) || !esDecimalCorto(d, ctx.cifras)) return false;
    const v = flo(d);
    if (v >= ctx.cota[0] && v <= ctx.cota[1]) continue;
    if (conAtipico && ctx.atipico && v >= ctx.atipico[0] && v <= ctx.atipico[1]) { fuera++; continue; }
    return false;
  }
  return conAtipico ? fuera === 1 : true;
}

/** El enunciado del contexto en el idioma, con su n. */
export const enunciado = (ctxOId, n, idioma = 'es') => contexto(ctxOId).enunciado[idioma].replace('{n}', String(n));
/** El nombre de una categoría (o el número) en el idioma. */
export function nombreValor(ctxOId, x, idioma = 'es') {
  const ctx = contexto(ctxOId);
  return ctx.tipo === 'cualitativa' ? ctx.nombres[x][idioma] : num(x, idioma);
}
/** Un dato con su unidad: '158 cm', '15,4 s', '25 °C'. */
export function textoDato(ctxOId, x, idioma = 'es') {
  const ctx = contexto(ctxOId);
  return ctx.unidad ? `${nombreValor(ctx, x, idioma)}${NBSP}${ctx.unidad}` : nombreValor(ctx, x, idioma);
}
/** El rótulo del eje de la variable, con su unidad: { es: 'estatura (cm)', en: 'height (cm)' }. */
export const nombreVariable = ctxOId => { const c = contexto(ctxOId); return c.unidad ? L(`${c.variable.es} (${c.unidad})`, `${c.variable.en} (${c.unidad})`) : c.variable; };
/** Los `nombres` del contexto en el formato de las figuras ({ clave: { es, en } }). */
export const nombresDe = ctxOId => contexto(ctxOId).nombres ?? null;

// ─── Variables (EST-02) y estudios (EST-01) ────────────────────────────────────

export const NOMBRES_TIPO_VARIABLE = Object.freeze({
  cualitativa: L('cualitativa', 'qualitative'),
  discreta: L('cuantitativa discreta', 'discrete quantitative'),
  continua: L('cuantitativa continua', 'continuous quantitative'),
});
const V = (tipo, es, en) => Object.freeze({ tipo, texto: L(es, en) });
/** Solo variables sin discusión: las cualitativas son palabras o etiquetas; las discretas se cuentan; las continuas se miden. */
export const VARIABLES = Object.freeze([
  V('cualitativa', 'el deporte favorito', 'favourite sport'), V('cualitativa', 'el color de los ojos', 'eye colour'),
  V('cualitativa', 'el medio de transporte para ir al instituto', 'how you get to school'), V('cualitativa', 'el código postal', 'the postcode'),
  V('cualitativa', 'la marca del móvil', 'the brand of mobile phone'), V('cualitativa', 'el lugar de nacimiento', 'place of birth'),
  V('cualitativa', 'el grupo sanguíneo', 'blood group'), V('cualitativa', 'el instrumento musical que tocan', 'the musical instrument they play'),
  V('cualitativa', 'la fruta favorita', 'favourite fruit'), V('cualitativa', 'el idioma que hablan en casa', 'the language spoken at home'),
  V('discreta', 'el número de hermanos', 'the number of brothers and sisters'), V('discreta', 'los goles marcados en un partido', 'the goals scored in a match'),
  V('discreta', 'el número de mascotas', 'the number of pets'), V('discreta', 'los libros leídos en verano', 'the books read in the summer'),
  V('discreta', 'el número de habitaciones de la casa', 'the number of rooms in the house'), V('discreta', 'las faltas de ortografía en un dictado', 'the spelling mistakes in a dictation'),
  V('discreta', 'los mensajes recibidos en un día', 'the messages received in a day'), V('discreta', 'el número de alumnos de cada clase', 'the number of students in each class'),
  V('discreta', 'los días de lluvia de cada mes', 'the rainy days in each month'), V('discreta', 'el número de personas que viven en casa', 'the number of people living at home'),
  V('continua', 'la estatura', 'height'), V('continua', 'el peso de la mochila', 'the weight of the school bag'),
  V('continua', 'el tiempo en correr 100 m', 'the time to run 100 m'), V('continua', 'la temperatura máxima de cada día', 'the highest temperature each day'),
  V('continua', 'la distancia de casa al instituto', 'the distance from home to school'), V('continua', 'la longitud del palmo', 'the length of the hand span'),
  V('continua', 'las horas de sueño', 'the hours of sleep'), V('continua', 'el agua que bebe cada uno en un día', 'the water each person drinks in a day'),
  V('continua', 'el salto de longitud', 'the long jump'), V('continua', 'la masa de un recién nacido', 'the mass of a newborn baby'),
]);
/** Discutibles: no se usan nunca en «¿qué tipo de variable?» (la edad en años, la nota, el precio, la talla…). */
export const VARIABLES_DUDOSAS = Object.freeze(['la edad', 'la nota de un examen', 'el precio', 'la talla de ropa', 'el número de calzado', 'el sueldo']);

const ES = (pob, mue, ind, vari, vals) => Object.freeze({ poblacion: pob, muestra: mue, individuo: ind, variable: vari, valores: vals });
/** EST-01: estudios con su población, su muestra, su individuo, su variable y unos valores (todo en los dos idiomas). */
export const ESTUDIOS = Object.freeze([
  ES(L('los 120 alumnos de 2.º del instituto', 'the 120 students in 2.º ESO at the school'), L('20 alumnos de 2.º elegidos al azar', '20 students in 2.º ESO chosen at random'), L('cada alumno de 2.º', 'each student in 2.º ESO'), L('los libros leídos en verano', 'the books read in the summer'), L('0, 1, 2, 3, 4', '0, 1, 2, 3, 4')),
  ES(L('los vecinos de un pueblo', 'the people living in a village'), L('200 vecinos elegidos al azar', '200 people chosen at random'), L('cada vecino', 'each person'), L('el medio de transporte que usan', 'the means of transport they use'), L('coche, autobús, bici, andando', 'car, bus, bike, on foot')),
  ES(L('las bombillas fabricadas en un día', 'the light bulbs made in a day'), L('50 bombillas elegidas al azar', '50 bulbs chosen at random'), L('cada bombilla', 'each bulb'), L('las horas que dura encendida', 'the hours it lasts'), L('980 h, 1012,5 h…', '980 h, 1012.5 h…')),
  ES(L('los socios de un club de natación', 'the members of a swimming club'), L('40 socios elegidos al azar', '40 members chosen at random'), L('cada socio', 'each member'), L('el estilo que prefieren', 'the stroke they prefer'), L('crol, braza, espalda, mariposa', 'front crawl, breaststroke, backstroke, butterfly')),
  ES(L('los árboles de un parque', 'the trees in a park'), L('30 árboles elegidos al azar', '30 trees chosen at random'), L('cada árbol', 'each tree'), L('la altura', 'the height'), L('4,5 m, 7,2 m…', '4.5 m, 7.2 m…')),
  ES(L('las familias de una ciudad', 'the families in a town'), L('300 familias elegidas al azar', '300 families chosen at random'), L('cada familia', 'each family'), L('el número de hijos', 'the number of children'), L('0, 1, 2, 3…', '0, 1, 2, 3…')),
  ES(L('los partidos de una liga', 'the matches of a league'), L('25 partidos elegidos al azar', '25 matches chosen at random'), L('cada partido', 'each match'), L('los goles marcados', 'the goals scored'), L('0, 1, 2, 3…', '0, 1, 2, 3…')),
  ES(L('los clientes de un supermercado en un mes', 'the customers of a supermarket in a month'), L('100 clientes elegidos al azar', '100 customers chosen at random'), L('cada cliente', 'each customer'), L('la fruta que más compran', 'the fruit they buy most'), L('manzanas, plátanos, naranjas…', 'apples, bananas, oranges…')),
]);

// ─── Conclusiones (EST-20) ─────────────────────────────────────────────────────

const af = (clave, es, en, verdadera) => Object.freeze({ clave, texto: L(es, en), verdadera });
const pctTexto = (v, idioma) => porcentajeTexto(v, idioma);

/** Frases sobre una tabla (discreta o cualitativa) con su verdad calculada; ninguna en el límite. */
export function afirmaciones(tabla, ctxOId = null) {
  const ctx = ctxOId ? contexto(ctxOId) : null;
  const nom = (x, idioma) => (ctx ? nombreValor(ctx, x, idioma) : (x instanceof Fraccion ? num(x, idioma) : String(x)));
  const out = [];
  const N = tabla.N, mo = moda(tabla);
  if (mo.unica) for (const r of tabla.filas) out.push(af(`moda:${claveCaso(r.x)}`, `El valor más repetido es ${nom(r.x, 'es')}.`, `The most frequent value is ${nom(r.x, 'en')}.`, mismoValor(r.x, mo.valores[0])));
  for (const r of tabla.filas) if (r.f > 0 && esDecimalCorto(r.pct, 1)) {
    out.push(af(`pct:${claveCaso(r.x)}`, `El ${pctTexto(r.pct, 'es')} de los datos es ${nom(r.x, 'es')}.`, `${pctTexto(r.pct, 'en')} of the data are ${nom(r.x, 'en')}.`, true));
    for (const s of tabla.filas) if (s !== r && s.f > 0 && !igual(s.pct, r.pct)) out.push(af(`pct:${claveCaso(r.x)}:${claveCaso(s.x)}`, `El ${pctTexto(s.pct, 'es')} de los datos es ${nom(r.x, 'es')}.`, `${pctTexto(s.pct, 'en')} of the data are ${nom(r.x, 'en')}.`, false));
  }
  if (tabla.tipo === 'cualitativa') {
    for (const a of tabla.filas) for (const b of tabla.filas) if (a !== b && a.f !== b.f) out.push(af(`mas:${claveCaso(a.x)}:${claveCaso(b.x)}`, `Hay más datos de ${nom(a.x, 'es')} que de ${nom(b.x, 'es')}.`, `There are more data for ${nom(a.x, 'en')} than for ${nom(b.x, 'en')}.`, a.f > b.f));
    return out;
  }
  for (const r of tabla.filas.slice(1)) {
    const c = N - acumuladaHasta(tabla, r.x, { estricto: true });
    if (2 * c !== N) out.push(af(`mitad:${claveCaso(r.x)}`, `Más de la mitad de los datos valen ${nom(r.x, 'es')} o más.`, `More than half of the data are ${nom(r.x, 'en')} or more.`, 2 * c > N));
  }
  const m = media(tabla).valor, me = mediana(tabla).valor;
  const enteros = [...new Set(tabla.filas.map(r => Math.round(flo(r.x))))];
  for (const k of enteros) if (!igual(m, k)) out.push(af(`media>${k}`, `La media es mayor que ${num(k, 'es')}.`, `The mean is greater than ${num(k, 'en')}.`, cmp(m, k) > 0));
  for (const r of tabla.filas) out.push(af(`mediana:${claveCaso(r.x)}`, `La mediana es ${nom(r.x, 'es')}.`, `The median is ${nom(r.x, 'en')}.`, igual(me, r.x)));
  const max = tabla.filas.filter(r => r.f > 0).map(r => fx(r.x)).reduce((a, b) => (cmp(b, a) > 0 ? b : a));
  for (const r of tabla.filas.slice(0, -1)) out.push(af(`ninguno>${claveCaso(r.x)}`, `Ningún dato pasa de ${nom(r.x, 'es')}.`, `No datum is greater than ${nom(r.x, 'en')}.`, cmp(max, r.x) <= 0));
  return out;
}

/** Frases que comparan dos grupos (dos tablas discretas del mismo contexto); ninguna con empate. */
export function compararGrupos(a, b, { nombres = [L('el grupo A', 'group A'), L('el grupo B', 'group B')] } = {}) {
  const out = [];
  const [A, B] = nombres;
  const par = (clave, va, vb, es, en) => {
    const c = cmp(va, vb);
    if (c === 0) return;
    out.push(af(`${clave}:A`, es(A.es, B.es), en(A.en, B.en), c > 0));
    out.push(af(`${clave}:B`, es(B.es, A.es), en(B.en, A.en), c < 0));
  };
  par('media', media(a).valor, media(b).valor, (x, y) => `La media de ${x} es mayor que la de ${y}.`, (x, y) => `The mean of ${x} is greater than that of ${y}.`);
  par('mediana', mediana(a).valor, mediana(b).valor, (x, y) => `La mediana de ${x} es mayor que la de ${y}.`, (x, y) => `The median of ${x} is greater than that of ${y}.`);
  par('rango', rango(a).valor, rango(b).valor, (x, y) => `Los datos de ${x} están más dispersos (tienen más rango) que los de ${y}.`, (x, y) => `The data of ${x} are more spread out (bigger range) than those of ${y}.`);
  return out;
}

/** Nombres inventados (ningún alumno real). */
export const NOMBRES = Object.freeze(['Nora', 'Iker', 'Bruno', 'Vera', 'Teo', 'Alma', 'Gael', 'Irene', 'Marco', 'Olga', 'Hugo', 'Elsa', 'Rita', 'Leo', 'Maya', 'Óscar']);
