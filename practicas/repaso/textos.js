// Práctica «Repaso de todo»: los textos de la práctica (los de las preguntas están en `banco/`).

import { UNIDADES } from '../_comun/catalogo.js';

const titulo = n => UNIDADES.find(u => u.n === n).titulo;

// «1 y 2», pero «1 a 5».
const hasta = n => (n === 2 ? { es: '1 y 2', en: '1 and 2' } : { es: `1 a ${n}`, en: `1 to ${n}` });

export const TX = {
  nombre: n => (n === 1
    ? { es: 'Unidad 1', en: 'Unit 1' }
    : { es: `Unidades ${hasta(n).es}`, en: `Units ${hasta(n).en}` }),
  detalle: n => ({
    es: `Para después del examen final de la unidad ${n} (${titulo(n).es})`,
    en: `For after the final exam of unit ${n} (${titulo(n).en})`,
  }),
  introduccion: (n, preguntas) => ({
    es: `<h2>${n === 1 ? 'Repaso de la unidad 1' : `Repaso de las unidades ${hasta(n).es}`}</h2>
      <p>${n === 1 ? 'Preguntas cortas de lo más importante de la unidad.' : `Preguntas cortas de lo más importante de las ${n} unidades que has dado, mezcladas: de cada unidad salen las mismas.`}</p>
      <p>Se contestan de cabeza, sin operaciones largas. Si no fallas ninguna, terminas con unas ${preguntas} preguntas.</p>`,
    en: `<h2>${n === 1 ? 'Unit 1 review' : `Review of units ${hasta(n).en}`}</h2>
      <p>${n === 1 ? 'Short questions about the most important ideas in the unit.' : `Short questions about the most important ideas in the ${n} units you have studied, all mixed: every unit has the same number of questions.`}</p>
      <p>You can answer them in your head, with no long calculations. If you get them all right, you finish in about ${preguntas} questions.</p>`,
  }),
  // Detrás de la explicación de un fallo: dónde repasarlo.
  esDe: {
    es: n => `Esto es de la unidad ${n}, ${titulo(n).es}.`,
    en: n => `This is from unit ${n}, ${titulo(n).en}.`,
  },
  tuRespuesta: { es: 'Tu respuesta', en: 'Your answer' },
};
