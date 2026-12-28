// Práctica «Detector de imposibles»: lógica pura (sin DOM ni red).
// Tres ejercicios sobre las desigualdades del m.c.d./m.c.m., la comprobación
// del producto (g · m = a · b) y nombrar la respuesta de un mini-problema.

import { mcd, mcm } from '../_comun/aritmetica.js';
import { BANCO_NOMBRAR, TX } from './textos.js';

// ─── Ejercicio 1: ¿Puede ser? ───────────────────────────────────────────────
// Para que la respuesta sea inequívoca, un ítem en "No" siempre viola una
// desigualdad real (nunca un valor equivocado que las cumpla las dos).

const CONTEXTOS_PUEDE = { mcd: 2, mcm: 2 }; // número de plantillas de contexto por clase (ver textos.js)

// Con contexto de m.c.d. («el mayor número de grupos iguales») solo salen parejas con m.c.d. ≥ 2: con m.c.d. 1 el
// «mayor número de grupos» es 1 y no hay reparto (regla de realismo). Sin contexto, el m.c.d. 1 sigue saliendo.
export const RANGO_CONTEXTO = [3, 20];
export const PAREJAS_MCD_CONTEXTO = (() => {
  const parejas = [];
  for (let a = RANGO_CONTEXTO[0]; a <= RANGO_CONTEXTO[1]; a++) {
    for (let b = RANGO_CONTEXTO[0]; b <= RANGO_CONTEXTO[1]; b++) if (a !== b && mcd(a, b) >= 2) parejas.push([a, b]);
  }
  return parejas;
})();

function generarPuedeNumeros(rng, cantidad, rango, conContexto) {
  let a, b;
  if (conContexto && cantidad === 'mcd') {
    [a, b] = rng.elegir(PAREJAS_MCD_CONTEXTO);
  } else {
    a = rng.entero(...rango);
    b = rng.entero(...rango);
    while (b === a) b = rng.entero(...rango);
  }
  const verdadero = cantidad === 'mcd' ? mcd(a, b) : mcm(a, b);
  const puede = rng.azar() < 0.5;
  if (puede) return { a, b, cantidad, verdadero, puede: true, propuesto: verdadero, violacion: null };
  if (cantidad === 'mcd') {
    // Con contexto no se propone 0 (¿«0 bolsas»?): el enunciado no habla de divisores.
    if (!conContexto && rng.azar() < 0.3) return { a, b, cantidad, verdadero, puede: false, propuesto: 0, violacion: 'cero' };
    const minimo = Math.min(a, b);
    const propuesto = minimo + rng.entero(1, 20);
    return { a, b, cantidad, verdadero, puede: false, propuesto, violacion: 'mayor' };
  }
  const maximo = Math.max(a, b);
  const propuesto = Math.max(1, maximo - rng.entero(1, Math.min(10, maximo - 1)));
  return { a, b, cantidad, verdadero, puede: false, propuesto, violacion: 'menor' };
}

export function generarPuede(rng) {
  const cantidad = rng.elegir(['mcd', 'mcm']);
  const contexto = rng.azar() < 0.3 ? rng.entero(0, CONTEXTOS_PUEDE[cantidad] - 1) : null;
  const rango = contexto === null ? [12, 96] : RANGO_CONTEXTO;
  const base = generarPuedeNumeros(rng, cantidad, rango, contexto !== null);
  return { tipo: 'puede', contexto, ...base };
}

// ─── Ejercicio 2: la comprobación del producto ─────────────────────────────
// g · m = a · b con dos números (g y m etiquetados GCD y LCM, a veces uno de
// los dos está mal); con tres números la comprobación no vale (tipo 'tres': unas veces coincide y otras no).

function generarDos(rng) {
  let a = rng.entero(6, 48);
  let b = rng.entero(6, 48);
  while (b === a) b = rng.entero(6, 48);
  const g = mcd(a, b);
  const m = mcm(a, b);
  if (rng.azar() < 0.5) return { tipo: 'producto', a, b, g, m, cuadra: true };
  if (rng.azar() < 0.5) return { tipo: 'producto', a, b, g: g + 1, m, cuadra: false };
  return { tipo: 'producto', a, b, g, m: m + a, cuadra: false };
}

// Con tres números la comprobación no sirve: unas veces g · m coincide con a · b · c (3, 4, 5) y otras no. El ítem
// pregunta si vale y enseña un caso en que no coincide, así que solo salen tríos de números DISTINTOS con
// g · m ≠ a · b · c. Se enumeran una vez y se sortea de la lista: no hay bucle ni tope de intentos.
export const TRIOS_SIN_COINCIDIR = (() => {
  const trios = [];
  for (let a = 3; a <= 10; a++) {
    for (let b = 3; b <= 10; b++) {
      for (let c = 3; c <= 10; c++) {
        if (a === b || a === c || b === c) continue;
        if (mcd(a, b, c) * mcm(a, b, c) !== a * b * c) trios.push([a, b, c]);
      }
    }
  }
  return trios;
})();

function generarTres(rng) {
  const [a, b, c] = rng.elegir(TRIOS_SIN_COINCIDIR);
  return { tipo: 'tres', a, b, c, g: mcd(a, b, c), m: mcm(a, b, c), cuadra: false };
}

export function generarProducto(rng) {
  return rng.azar() < 0.2 ? generarTres(rng) : generarDos(rng);
}

// ─── Ejercicio 3: nómbralo ──────────────────────────────────────────────────
// Cuatro opciones como expresiones (GCD/LCM/producto); el valor de cada una
// tiene que ser distinto, o la pregunta tendría dos respuestas correctas.

export function valorExpr(fn, x, y) {
  if (fn === 'prod') return x * y;
  return fn === 'mcd' ? mcd(x, y) : mcm(x, y);
}

function claveExpr(fn, x, y) {
  return `${fn}_${x}_${y}`;
}

function opcionesNombrar(rng, clase, a, b) {
  const base = valorExpr(clase, a, b);
  const contraria = clase === 'mcm' ? 'mcd' : 'mcm';
  const correcta = { fn: clase, x: a, y: b };
  const candidatos = [
    { fn: contraria, x: a, y: b },
    { fn: 'prod', x: a, y: b },
    { fn: clase, x: a, y: base },
    { fn: contraria, x: a, y: base },
    { fn: clase, x: b, y: base },
    { fn: contraria, x: b, y: base },
  ];
  const vistos = new Set([base]);
  const distractores = [];
  for (const cand of rng.barajar(candidatos)) {
    const v = valorExpr(cand.fn, cand.x, cand.y);
    if (vistos.has(v)) continue;
    vistos.add(v);
    distractores.push(cand);
    if (distractores.length === 3) break;
  }
  if (distractores.length < 3) return null;
  const opciones = rng.barajar([correcta, ...distractores]).map(o => ({ ...o, valor: claveExpr(o.fn, o.x, o.y) }));
  const solucion = claveExpr(correcta.fn, correcta.x, correcta.y);
  return { opciones, solucion };
}

export function generarNombrar(rng) {
  for (let intento = 0; intento < 30; intento++) {
    const plantilla = rng.elegir(BANCO_NOMBRAR);
    const [a, b] = plantilla.numeros(rng);
    const res = opcionesNombrar(rng, plantilla.clase, a, b);
    if (!res) continue;
    return {
      tipo: 'nombrar',
      plantilla: BANCO_NOMBRAR.indexOf(plantilla),
      a, b,
      cantidad: plantilla.clase,
      opciones: res.opciones,
      solucion: res.solucion,
    };
  }
  throw new Error('No se pudo generar un ítem de "nombrar" sin opciones de valor repetido');
}

// ─── «No lo sé»: cómo se hace cada ítem ─────────────────────────────────────

const AY = TX.ayuda;

/** El feedback de «¿Puede ser?»: el porqué con los números del ítem. */
export function feedbackPuede(item, idioma) {
  const F = TX.feedbackPuede;
  const previo = item.contexto !== null ? `${F.contexto[item.cantidad][idioma](item.a, item.b, item.contexto)} ` : '';
  if (item.puede) return previo + F.correcto[item.cantidad][idioma](item.propuesto, item.a, item.b);
  if (item.violacion === 'cero') return previo + F.cero[idioma];
  if (item.violacion === 'mayor') return previo + F.mayor[idioma](item.propuesto, Math.min(item.a, item.b));
  return previo + F.menor[idioma](item.propuesto, Math.max(item.a, item.b));
}

/**
 * Las dos líneas del ej. 2. Con dos números (tarea 290), el producto de los datos va hecho y
 * «m.c.d. · m.c.m.» sin el resultado: la multiplicación la hace el alumno, que es la comprobación. Con tres
 * números las dos van hechas: ahí se pregunta si la comprobación vale, y la desigualdad lo enseña.
 */
export function lineasProducto(item, idioma) {
  const nombres = idioma === 'es' ? 'm.c.d. · m.c.m.' : 'GCD · LCM';
  if (item.tipo === 'tres') {
    return [`${item.a} · ${item.b} · ${item.c} = ${item.a * item.b * item.c}`, `${nombres} = ${item.g} · ${item.m} = ${item.g * item.m}`];
  }
  return [`${item.a} · ${item.b} = ${item.a * item.b}`, `${nombres} = ${item.g} · ${item.m}`];
}

/** El feedback de la comprobación del producto. */
export function feedbackProducto(item, idioma) {
  const P = TX.producto;
  if (item.tipo === 'tres') return P.feedbackTres[idioma](item.a, item.b, item.c, item.g, item.m);
  return (item.cuadra ? P.feedbackCuadra : P.feedbackNoCuadra)[idioma](item.a, item.b, item.g, item.m);
}

/** «La respuesta es «No cuadra».» / «The answer is “It checks out”.» (el texto del botón, entre comillas). */
const respuestaBoton = (texto, idioma) => (idioma === 'es'
  ? `${AY.respuesta.es} «<strong>${texto}</strong>».`
  : `${AY.respuesta.en} “<strong>${texto}</strong>”.`);

/**
 * Revisión 193: primero qué se busca (si hay contexto) y la regla; después, la comparación con los números del
 * ítem, sin repetir la regla (el feedback la repite, así que no se reutiliza aquí).
 */
export function explicaPuede(item, idioma) {
  const F = TX.feedbackPuede, C = AY.compara;
  const previo = item.contexto !== null ? `${F.contexto[item.cantidad][idioma](item.a, item.b, item.contexto)} ` : '';
  const comparacion = item.puede ? C.correcto[item.cantidad][idioma](item.propuesto, item.a, item.b)
    : item.violacion === 'cero' ? C.cero[idioma]
      : item.violacion === 'mayor' ? C.mayor[idioma](item.propuesto, Math.min(item.a, item.b))
        : C.menor[idioma](item.propuesto, Math.max(item.a, item.b));
  const boton = item.puede ? AY.si[idioma] : AY.no[idioma];
  return `<ol class="pasos-ayuda"><li>${previo}${AY.reglaPuede[item.cantidad][idioma]}</li><li>${comparacion}</li></ol>`
    + `<p>${respuestaBoton(boton, idioma)}</p><p>${AY.consejoPuede[idioma]}</p>`;
}

export function explicaProducto(item, idioma) {
  const tres = item.tipo === 'tres';
  const regla = tres ? AY.reglaTres[idioma] : AY.reglaProducto[idioma](item.a, item.b);
  const cuenta = tres ? AY.cuentaTres[idioma](item.a, item.b, item.c, item.g, item.m) : feedbackProducto(item, idioma);
  const boton = TX.producto.boton[item.cuadra ? 'cuadra' : 'noCuadra'][idioma];
  return `<ol class="pasos-ayuda"><li>${regla}</li><li>${cuenta}</li></ol>`
    + `<p>${respuestaBoton(boton, idioma)}</p>`;
}

/** «m.c.d.(12, 18)» o «GCD(12, 18)». */
export const etiquetaExpr = (fn, x, y, idioma) => TX.etiquetaExpr[fn][idioma](x, y);

/** El texto de una opción de «Nómbralo»: «m.c.d.(12, 18)», «GCD(12, 18)» o «12 · 18». */
export const textoExpr = (o, idioma) => (o.fn === 'prod' ? `${o.x} · ${o.y}` : etiquetaExpr(o.fn, o.x, o.y, idioma));

/**
 * El feedback de «Nómbralo» (texto plano): la cuenta de lo elegido y, si no es la respuesta, la de la respuesta.
 * Al acertar dice también la cuenta (antes, «✓ ¡Bien! ✓ Es la respuesta.», sin los números del ítem).
 */
export function feedbackNombrar(item, valor, idioma) {
  const N = TX.nombrar;
  const cuenta = o => N.valorDe[idioma](textoExpr(o, idioma), valorExpr(o.fn, o.x, o.y));
  const correcta = item.opciones.find(o => o.valor === item.solucion);
  if (valor === item.solucion) return N.bienElEraRespuesta[idioma](cuenta(correcta));
  const elegida = item.opciones.find(o => o.valor === valor);
  return `${cuenta(elegida)}, ${N.yLaRespuestaEra[idioma]} ${cuenta(correcta)}.`;
}

export function explicaNombrar(item, idioma) {
  const valor = valorExpr(item.cantidad, item.a, item.b);
  const expr = etiquetaExpr(item.cantidad, item.a, item.b, idioma);
  return `<ol class="pasos-ayuda"><li>${AY.pregunta[item.cantidad][idioma](item.a, item.b, valor)}</li><li>${AY.calculo[idioma](expr, valor)}</li></ol>`
    + `<p>${AY.respuesta[idioma]} <strong>${expr}</strong>.</p><p>${AY.consejoNombrar[idioma]}</p>`;
}
