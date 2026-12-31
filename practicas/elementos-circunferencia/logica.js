// «Elementos de la circunferencia» (PU2, tarea 266), unidad 8: la lógica de los tres ejercicios (U8-5C-01).
//   1. ¿Qué es lo resaltado?        un elemento resaltado en una circunferencia y los cinco nombres
//   2. ¿Circunferencia o círculo?   una figura o una frase; dos botones
//   3. Elige en la figura           cuatro elementos con letras y «¿cuál es un radio?»: exactamente uno
// Un diámetro es también una cuerda: con un diámetro resaltado «cuerda» no está entre las opciones, y cuando se
// pregunta por una cuerda se pide «que no es un diámetro». Los ítems son JSON plano; la figura la dibuja
// `circulo` de `geometria.js` desde los ángulos del ítem.

import { ERRORES_TIPICOS, huellaCaso } from '../_comun/geometria.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

export const ELEMENTOS = Object.freeze(['centro', 'radio', 'diametro', 'cuerda', 'arco']);
export const NOMBRES = Object.freeze({
  es: { centro: 'centro', radio: 'radio', diametro: 'diámetro', cuerda: 'cuerda', arco: 'arco' },
  en: { centro: 'centre', radio: 'radius', diametro: 'diameter', cuerda: 'chord', arco: 'arc' },
});
export const nombreDe = (e, idioma = 'es') => NOMBRES[idioma][e];

// ─── Casos reservados (la hoja y el examen del paquete 5) ──────────────────────

export const huellaDe = (ej, caso) => huellaCaso('circunferencia-elementos', { ej, caso });
export const esReservado = (ej, caso) => CASOS_HOJA.some(([e, c]) => e === ej && c === caso) || HUELLAS_EXAMEN.has(huellaDe(ej, caso));

// ─── Errores con nombre ────────────────────────────────────────────────────────

/** Nombre del error de quien, siendo `verdad` lo que es, dice que es `creyo` (el de la base si existe). */
export function errorPor(verdad, creyo) {
  for (const [id, e] of Object.entries(ERRORES_TIPICOS)) {
    if (/^(radio|diametro|cuerda|arco)-por-(radio|diametro|cuerda|arco)$/.test(id) && e.fn(verdad) === creyo) return id;
  }
  return `${creyo}-por-${verdad}`;
}

const grados = Math.PI / 180;
const mod = a => ((a % 360) + 360) % 360;
const cubo = (a, n) => Math.floor(mod(a) / (360 / n));
const DISTANCIAS = Object.freeze([0.5, 0.6, 0.7]);

// ─── Ejercicio 1: ¿Qué es lo resaltado? ────────────────────────────────────────

/** Las opciones: los cinco nombres en orden fijo, menos «cuerda» cuando lo resaltado es un diámetro. */
export const opcionesQue = elemento => ELEMENTOS.filter(e => !(elemento === 'diametro' && e === 'cuerda'));

/** Los ángulos con los que `circulo` dibuja el elemento resaltado y los finos de un ítem del ejercicio 1. */
export const angulosQue = it => it.angulos;
/** Primero los finos y al final el resaltado, para que quede encima. */
export const elementosQue = it => ['centro', ...it.extras, ...(it.elemento === 'centro' ? [] : [it.elemento])];

function cuboQue(it) {
  if (it.elemento === 'centro') return 'c';
  if (it.elemento === 'diametro') return `${cubo(it.angulo, 6) % 3}`;
  const base = `${cubo(it.angulo, 6)}`;
  if (it.elemento === 'arco') return `${base}:${it.amplitud}`;
  if (it.elemento === 'cuerda') return `${base}:${it.distancia}`;
  return base;
}
export const casoQue = it => `${it.elemento}:${cuboQue(it)}`;
export const claveQue = it => `${casoQue(it)}|${[...it.extras].sort().join(',')}`;

export function generarQue(rng) {
  for (let i = 0; i < 500; i++) {
    const elemento = rng.azar() < 0.06 ? 'centro' : rng.elegir(['radio', 'radio', 'diametro', 'diametro', 'cuerda', 'cuerda', 'cuerda', 'arco', 'arco', 'arco']);
    const finos = rng.barajar(['radio', 'diametro', 'cuerda'].filter(e => e !== elemento));
    const extras = finos.slice(0, rng.elegir([0, 1, 1, 2])).sort();
    const distancia = rng.elegir(DISTANCIAS);
    const angulos = repartirAngulos(rng, [...extras, ...(elemento === 'centro' ? [] : [elemento])], distancia);
    const it = { elemento, extras, distancia, angulos };
    if (elemento === 'arco') { it.angulo = angulos.arco[0]; it.amplitud = angulos.arco[1] - angulos.arco[0]; }
    else if (elemento !== 'centro') it.angulo = angulos[elemento];
    else it.angulo = 0;
    if (esReservado(1, casoQue(it))) continue;
    return { ...it, opciones: opcionesQue(elemento) };
  }
  throw new Error('elementos-circunferencia: sin ítem en el ejercicio 1');
}
export const erroresQue = it => it.opciones.map(m => (m === it.elemento ? null : errorPor(it.elemento, m)));

// ─── Ejercicio 2: ¿Circunferencia o círculo? ───────────────────────────────────

export const PARTES = Object.freeze(['circunferencia', 'circulo']);
export const NOMBRES_PARTE = Object.freeze({
  es: { circunferencia: 'circunferencia', circulo: 'círculo' },
  en: { circunferencia: 'circumference', circulo: 'circle' },
});
/** `borde` = una línea (circunferencia); `superficie` = el interior (círculo). */
export const BANCO = Object.freeze([
  { id: 'borde-moneda', parte: 'borde', es: 'el borde de una moneda', en: 'the edge of a coin' },
  { id: 'aro-gimnasia', parte: 'borde', es: 'un aro de gimnasia', en: 'a gym hoop' },
  { id: 'anillo', parte: 'borde', es: 'un anillo de oro', en: 'a gold ring' },
  { id: 'raya-compas', parte: 'borde', es: 'la raya que pinta el compás', en: 'the line a compass draws' },
  { id: 'borde-reloj', parte: 'borde', es: 'el borde de un reloj de pared', en: 'the edge of a wall clock' },
  { id: 'pulsera', parte: 'borde', es: 'una pulsera de hilo', en: 'a string bracelet' },
  { id: 'borde-tapadera', parte: 'borde', es: 'el borde de una tapadera redonda', en: 'the edge of a round lid' },
  { id: 'valla-rotonda', parte: 'borde', es: 'la valla que rodea una rotonda', en: 'the fence around a roundabout' },
  { id: 'borde-pizza', parte: 'borde', es: 'el borde de una pizza', en: 'the edge of a pizza' },
  { id: 'superficie-pizza', parte: 'superficie', es: 'la superficie de una pizza', en: 'the top of a pizza' },
  { id: 'tapa-tapadera', parte: 'superficie', es: 'lo que tapa una tapadera redonda', en: 'what a round lid covers' },
  { id: 'moneda-entera', parte: 'superficie', es: 'una moneda entera', en: 'a whole coin' },
  { id: 'posavasos', parte: 'superficie', es: 'un posavasos', en: 'a coaster' },
  { id: 'cesped-rotonda', parte: 'superficie', es: 'el césped de dentro de una rotonda', en: 'the grass inside a roundabout' },
  { id: 'dentro-aro', parte: 'superficie', es: 'el espacio de dentro de un aro', en: 'the space inside a hoop' },
  { id: 'pista-patinaje', parte: 'superficie', es: 'la pista de patinaje redonda', en: 'a round skating rink' },
  { id: 'esfera-reloj', parte: 'superficie', es: 'la esfera de un reloj de pared', en: 'the face of a wall clock' },
  { id: 'mantel', parte: 'superficie', es: 'un mantel redondo', en: 'a round tablecloth' },
]);
export const parteDeFrase = f => (f.parte === 'borde' ? 'circunferencia' : 'circulo');

const VARIANTES = Object.freeze([[], ['centro'], ['centro', 'radio'], ['diametro'], ['cuerda'], ['centro', 'radio', 'diametro']]);
const ANGULOS_BASE = Object.freeze({ radio: 75, diametro: 140, cuerda: 235 });

/** Los ángulos de una figura del ejercicio 2: los de siempre, girados `giro` grados. */
export function angulosFigura(it) {
  return { radio: ANGULOS_BASE.radio + it.giro, diametro: ANGULOS_BASE.diametro + it.giro, cuerda: ANGULOS_BASE.cuerda + it.giro };
}
export const casoCual = it => (it.tipo === 'frase' ? it.id : `figura:${it.parte}:${it.variante}:${cubo(it.giro, 4)}`);
export const claveCual = casoCual;
export function generarCual(rng) {
  for (let i = 0; i < 500; i++) {
    let it;
    if (rng.azar() < 0.5) {
      const parte = rng.elegir(PARTES);
      it = { tipo: 'figura', parte, variante: rng.entero(0, VARIANTES.length - 1), giro: rng.entero(0, 359) };
    } else {
      const f = rng.elegir(BANCO);
      it = { tipo: 'frase', id: f.id, parte: parteDeFrase(f) };
    }
    if (it.tipo === 'frase' && esReservado(2, it.id)) continue;
    return it;
  }
  throw new Error('elementos-circunferencia: sin ítem en el ejercicio 2');
}
export const elementosFigura = it => VARIANTES[it.variante];
export const fraseDe = it => BANCO.find(f => f.id === it.id);
export const errorCual = (it, elegida) => (elegida === it.parte ? null : errorPor(it.parte, elegida));

// ─── Ejercicio 3: Elige en la figura ───────────────────────────────────────────

export const PREGUNTAS = Object.freeze(['radio', 'diametro', 'cuerda', 'arco']);
export const ELEMENTOS3 = Object.freeze(['radio', 'diametro', 'cuerda', 'arco', 'senuelo-interior', 'senuelo-centro']);
export const LETRAS = Object.freeze(['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K']);
const LETRAS_DE = Object.freeze({ radio: 1, diametro: 2, cuerda: 2, arco: 2, 'senuelo-interior': 1, 'senuelo-centro': 2 });

/** Las letras de cada elemento, en el orden en que `circulo` los rotula (O es el centro; las demás, A, B, C…). */
export function letrasDe(elementos) {
  let k = 1;
  return elementos.map(e => LETRAS.slice(k, (k += LETRAS_DE[e])));
}
/** El nombre del elemento en la figura: solo sus letras («OA», «BC», «DE»); el arco se distingue por dibujarse grueso. */
export function etiquetaDe(e, letras) {
  return e === 'radio' || e === 'senuelo-interior' ? `O${letras[0]}` : letras.join('');
}
export const etiquetas = it => letrasDe(it.elementos).map((l, i) => etiquetaDe(it.elementos[i], l));

const dif = (a, b) => { const d = mod(a - b); return Math.min(d, 360 - d); };

// `circulo` de geometria.js pone la letra O debajo del centro, a la izquierda (dirección [-0,6, -1], unos 239°).
// Con letras, ningún segmento que sale del centro va por ahí: la tacharía y parecería «Ø».
export const ANGULO_O = 239;
export const HUECO_O = 35;
/** Las direcciones en las que sale del centro el elemento `e` dibujado con el ángulo `a` (ninguna si no pasa por él). */
export const rayosDelCentro = (e, a) => (e === 'radio' || e === 'senuelo-interior' ? [a] : e === 'diametro' || e === 'senuelo-centro' ? [a, a + 180] : []);

/**
 * Ángulos para los cuatro elementos: ninguna punta a menos de `sep` grados de otra ni dentro del arco y, con
 * `libreO`, ningún segmento que salga del centro a menos de HUECO_O grados de la letra O.
 */
export function repartirAngulos(rng, elementos, distancia, { libreO = false } = {}) {
  const h = Math.round(Math.acos(distancia) / grados);
  const sep = 26;
  const puntasDe = (e, a) => {
    if (e === 'radio' || e === 'senuelo-interior') return [a];
    if (e === 'diametro' || e === 'senuelo-centro') return [a, a + 180];
    if (e === 'cuerda') return [a - h, a + h];
    return [a[0], a[1]];
  };
  const dentro = (p, [a0, a1]) => { const d = mod(p - a0); return d > 0 && d < a1 - a0; };
  for (let vuelta = 0; vuelta < 200; vuelta++) {
    const ang = {};
    let puntas = [];
    let arco = null;
    let ok = true;
    for (const e of elementos) {
      let puesto = false;
      for (let i = 0; i < 300 && !puesto; i++) {
        const a = e === 'arco' ? (() => { const a0 = rng.entero(0, 359); return [a0, a0 + rng.elegir([60, 70, 80, 90])]; })() : rng.entero(0, 359);
        const nuevas = puntasDe(e, a);
        const juntas = [...puntas, ...nuevas];
        const bien = nuevas.every((p, j) => puntas.every(q => dif(p, q) >= sep) && nuevas.every((q, k) => k <= j || dif(p, q) >= sep))
          && (!arco || nuevas.every(p => !dentro(p, arco)))
          && (e !== 'arco' || puntas.every(q => !dentro(q, a)))
          && (!libreO || rayosDelCentro(e, a).every(r => dif(r, ANGULO_O) >= HUECO_O));
        if (bien) { ang[e] = a; puntas = juntas; if (e === 'arco') arco = a; puesto = true; }
      }
      if (!puesto) { ok = false; break; }
    }
    if (ok) return ang;
  }
  throw new Error('elementos-circunferencia: sin reparto de ángulos');
}

// Las letras de los puntos de dentro del círculo (los extremos de los dos señuelos) van junto al punto: si otro
// segmento pasa cerca, la tacha o parece que el punto está en él. Se mide en el dibujo de `circulo` (radio 2) y con
// coma flotante, que aquí solo sirve para dibujar: ninguna respuesta depende de ello.
export const HOLGURA_LETRA = 0.5;
const R_DIBUJO = 2;
const enDir = (a, r) => [Math.cos(a * grados) * r, Math.sin(a * grados) * r];
/** Los segmentos que dibuja `circulo` para cada elemento y los puntos de dentro que llevan letra. */
export function trazosDe(elementos, angulos, distancia) {
  return elementos.map(e => {
    const a = angulos[e];
    if (e === 'radio') return { e, seg: [[0, 0], enDir(a, R_DIBUJO)], dentro: [] };
    if (e === 'diametro') return { e, seg: [enDir(a, R_DIBUJO), enDir(a, -R_DIBUJO)], dentro: [] };
    if (e === 'senuelo-interior') { const P = enDir(a, R_DIBUJO * 0.6); return { e, seg: [[0, 0], P], dentro: [P] }; }
    if (e === 'senuelo-centro') { const P = enDir(a, R_DIBUJO * 0.75), Q = enDir(a, -R_DIBUJO * 0.45); return { e, seg: [P, Q], dentro: [P, Q] }; }
    if (e === 'cuerda') {
      const m = enDir(a, 1), t = [-m[1], m[0]], semi = R_DIBUJO * Math.sqrt(1 - distancia * distancia);
      const M = [m[0] * R_DIBUJO * distancia, m[1] * R_DIBUJO * distancia];
      return { e, seg: [[M[0] + t[0] * semi, M[1] + t[1] * semi], [M[0] - t[0] * semi, M[1] - t[1] * semi]], dentro: [] };
    }
    return { e, seg: null, dentro: [] };
  });
}
const distanciaASegmento = ([px, py], [[ax, ay], [bx, by]]) => {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};
/** ¿Queda cada punto de dentro con letra a HOLGURA_LETRA o más de los segmentos de los demás elementos? */
export function letrasLibres(elementos, angulos, distancia) {
  const tr = trazosDe(elementos, angulos, distancia);
  return tr.every(a => a.dentro.every(P => tr.every(b => b === a || !b.seg || distanciaASegmento(P, b.seg) >= HOLGURA_LETRA)));
}

/** ¿Cumple el elemento `e` lo que pide la pregunta `q`? (la cuerda de la pregunta no es un diámetro) */
export const cumple = (e, q) => e === q;

export function generarElige(rng) {
  for (let i = 0; i < 500; i++) {
    const pregunta = rng.elegir(PREGUNTAS);
    const otros = rng.barajar(ELEMENTOS3.filter(e => e !== pregunta && !(pregunta === 'cuerda' && e === 'diametro'))).slice(0, 3);
    const elementos = rng.barajar([pregunta, ...otros]);
    const distancia = rng.elegir(DISTANCIAS);
    const caso = `${pregunta}:${[...elementos].sort().join(',')}`;
    if (esReservado(3, caso)) continue;
    // Se repiten solo los ángulos (cambiar de pregunta haría salir menos las que llevan cuerda).
    for (let j = 0; j < 100; j++) {
      const angulos = repartirAngulos(rng, elementos, distancia, { libreO: true });
      if (letrasLibres(elementos, angulos, distancia)) return { pregunta, elementos, distancia, angulos, buena: elementos.indexOf(pregunta) };
    }
  }
  throw new Error('elementos-circunferencia: sin ítem en el ejercicio 3');
}
export const claveElige = it => `${it.pregunta}:${it.elementos.join(',')}`;
/** Lo que es de verdad cada elemento dibujado (para nombrar el error). */
export const NOMBRE_VERDAD = Object.freeze({ 'senuelo-interior': 'segmento-interior', 'senuelo-centro': 'segmento-por-el-centro' });
export const erroresElige = it => it.elementos.map((e, i) => (i === it.buena ? null : errorPor(NOMBRE_VERDAD[e] ?? e, it.pregunta)));
