// Práctica «Repaso de todo»: qué pregunta toca. Puro. El contrato del banco está en `comun.js`.
//
// Mismo peso para todas las unidades: el ejercicio n reparte las preguntas por RONDAS. En cada ronda sale
// una pregunta de cada unidad de la 1 a la n, en orden al azar; hasta que no se acaba la ronda no se
// repite unidad. Dentro de la unidad se sortea por el `peso` de la plantilla (más, lo que más se falla),
// sin repetir las últimas. El estado de la ronda viaja en el propio ítem (`ronda`), que la base
// devuelve en `sesion.anterior`: al volver a entrar empieza una ronda nueva.

import { PREGUNTAS as U1 } from './banco/u1.js';
import { PREGUNTAS as U2 } from './banco/u2.js';
import { PREGUNTAS as U3 } from './banco/u3.js';
import { PREGUNTAS as U4 } from './banco/u4.js';
import { PREGUNTAS as U5 } from './banco/u5.js';
import { PREGUNTAS as U6 } from './banco/u6.js';
import { PREGUNTAS as U7 } from './banco/u7.js';
import { PREGUNTAS as U8 } from './banco/u8.js';
import { enIdioma, plano } from './comun.js';

export const BANCO = [U1, U2, U3, U4, U5, U6, U7, U8];

/**
 * Los puntos de cada ejercicio: los justos para que, sin fallos, salgan rondas ENTERAS (cada 5 aciertos
 * seguidos dan 1 punto extra, así que q preguntas son q + ⌊q/5⌋ puntos): dos preguntas o más por unidad.
 */
export const PREGUNTAS_SIN_FALLOS = [9, 10, 9, 8, 10, 12, 14, 16];
export const OBJETIVOS = PREGUNTAS_SIN_FALLOS.map(q => q + Math.floor(q / 5));
/** Fallos que se admiten: 5, como en todas, y en los más largos, la mitad de los puntos. */
export const VIDAS_DE = OBJETIVOS.map(o => Math.max(5, Math.ceil(o / 2)));

/** Sorteo con pesos: una de `lista` según su `peso`. */
export function conPeso(rng, lista) {
  let k = rng.azar() * lista.reduce((s, p) => s + p.peso, 0);
  for (const p of lista) { k -= p.peso; if (k < 0) return p; }
  return lista.at(-1);
}

/** El generador del ejercicio n (unidades 1 a n). */
export const generadorDe = (n, banco = BANCO) => (rng, sesion = {}) => {
  const antes = sesion.anterior?.ronda;
  const vistas = antes?.vistas ?? [];
  let quedan = antes?.quedan ?? [];
  if (!quedan.length) {
    quedan = rng.barajar(Array.from({ length: n }, (_, i) => i + 1));
    // La primera de una ronda no es de la misma unidad que la última de la anterior.
    if (n > 1 && quedan[0] === sesion.anterior?.unidad) quedan.push(quedan.shift());
  }
  const [unidad, ...resto] = quedan;
  const preguntas = banco[unidad - 1];
  // Las últimas plantillas vistas de la unidad (la mitad, como mucho) no se repiten.
  const recientes = vistas.filter(id => id.startsWith(`u${unidad}-`)).slice(-Math.floor(preguntas.length / 2));
  const plantilla = conPeso(rng, preguntas.filter(p => !recientes.includes(p.id)));
  return {
    unidad, plantilla: plantilla.id, destreza: plantilla.destreza,
    ...plantilla.generar(rng),
    ronda: { quedan: resto, vistas: [...vistas, plantilla.id].slice(-40) },
  };
};

/** Identifica el ítem sin el estado de la ronda (la base no repite las claves recientes): plantilla, pregunta y respuesta buena. */
export const claveItem = item => [item.plantilla, item.enunciado, item.cuenta ?? '', item.respuesta ?? item.opciones.find(o => o.correcta).texto]
  .map(t => plano(enIdioma(typeof t === 'number' ? String(t) : t, 'es'))).join('|');

/** ¿Acierta? `valor`: la posición de la opción elegida, o el número escrito. */
export const acierta = (item, valor) => (item.tipo === 'numero' ? valor === item.respuesta : Boolean(item.opciones[valor]?.correcta));
