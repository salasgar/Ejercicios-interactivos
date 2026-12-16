// «¿Hipotenusa o cateto?»: textos propios, siempre { es, en }. Producto con «·», nunca «×»; sin «∠»; la hipotenusa
// nunca se llama «h». Inglés sencillo, con la palabra no matemática aclarada entre paréntesis.

import { enunciado, medidaTexto, contexto } from '../_comun/geometria.js';
import { numeroATexto } from '../_comun/proporcion.js';
import {
  NINGUNO, figuraSenala, planteaSuma, datosSuma, figuraSuma,
  ctxPlantea, datosPlantea, figuraPlantea, ladosConocidos, pideHipotenusa, valorX,
} from './logica.js';

const lista = items => `<ol class="pasos-ayuda">${items.map(l => `<li>${l}</li>`).join('')}</ol>`;
const cuenta = c => `<span class="cuenta">${c}</span>`;
const negrita = t => `<strong>${t}</strong>`;
const respuesta = (texto, idioma) => `${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${texto}.`;
const n2t = (f, idioma) => numeroATexto(f, idioma);
const cuadrado = f => f.multiplicar(f);

export const TX = {
  senala: {
    nombre: { es: 'Señala la hipotenusa', en: 'Spot the hypotenuse' },
    detalle: { es: 'Mira el ángulo recto y señala el lado de enfrente (o di que no hay)', en: 'Look at the right angle and pick the side opposite it (or say there is none)' },
    instruccion: { es: '¿Cuál es la hipotenusa?', en: 'Which side is the hypotenuse?' },
    ninguno: { es: 'No tiene: no es un triángulo rectángulo', en: 'None: it is not a right-angled triangle' },
    lado: { es: 'El lado', en: 'Side' },
  },
  suma: {
    nombre: { es: '¿Se suma o se resta?', en: 'Add or subtract?' },
    detalle: { es: 'Decide si se suman o se restan los cuadrados para hallar la x', en: 'Decide whether to add or subtract the squares to find x' },
    instruccion: { es: 'Para hallar la x, ¿qué se hace con los cuadrados?', en: 'To find x, what do you do with the squares?' },
    suma: { es: 'Se suman los cuadrados', en: 'Add the squares' },
    resta: { es: 'Se restan los cuadrados', en: 'Subtract the squares' },
  },
  plantea: {
    nombre: { es: 'Elige el planteamiento', en: 'Pick the set-up' },
    detalle: { es: 'Una situación con su triángulo: elige la ecuación de Pitágoras que la resuelve', en: 'A situation with its triangle: pick the Pythagoras equation that solves it' },
    instruccion: { es: '¿Cuál es el planteamiento? (la x es lo que piden)', en: 'Which is the set-up? (x is what you are asked for)' },
  },
};

const figura = fig => `<div class="figura-geo">${fig.svg}</div>`;

// ─── Ejercicio 1: señala la hipotenusa ─────────────────────────────────────────

export const figuraSenalaHtml = (it, idioma) => figura(figuraSenala(it, idioma));
export const etiquetaLado = (letra, idioma) => (letra === NINGUNO ? TX.senala.ninguno[idioma] : `${TX.senala.lado[idioma]} ${letra}`);

export function explicaSenala(it, idioma) {
  const es = idioma === 'es';
  const [la, lb, lc] = it.letras;
  if (it.tipo === 'rect') {
    return `${lista([
      es ? `Busca el ángulo recto (la marca cuadrada): lo forman los lados ${negrita(la)} y ${negrita(lb)}.`
        : `Look for the right angle (the square mark): it is made by sides ${negrita(la)} and ${negrita(lb)}.`,
      es ? `Los lados que forman el ángulo recto son los catetos: ${la} y ${lb}.` : `The sides that make the right angle are the legs (catetos): ${la} and ${lb}.`,
      es ? `El lado de enfrente del ángulo recto es la hipotenusa: ${negrita(lc)}.` : `The side opposite the right angle is the hypotenuse: ${negrita(lc)}.`,
    ])}${respuesta(es ? `la hipotenusa es ${lc}` : `the hypotenuse is ${lc}`, idioma)}`;
  }
  return `${lista([
    es ? 'Busca el ángulo recto (la marca cuadrada): ningún ángulo la tiene.' : 'Look for the right angle (the square mark): none of the angles has it.',
    es ? 'Un triángulo sin ángulo recto no es rectángulo: no tiene hipotenusa ni catetos.' : 'A triangle with no right angle is not a right-angled triangle: it has no hypotenuse and no legs.',
    es ? `El lado más largo (${lc}) no es la hipotenusa: solo hay hipotenusa si hay ángulo recto.` : `The longest side (${lc}) is not a hypotenuse: there is a hypotenuse only if there is a right angle.`,
  ])}${respuesta(es ? 'no tiene hipotenusa, porque no es un triángulo rectángulo' : 'it has no hypotenuse, because it is not a right-angled triangle', idioma)}`;
}

export function feedbackSenala(it, elegida, error, idioma) {
  const es = idioma === 'es';
  const lado = elegida === NINGUNO ? '' : negrita(elegida);
  const motivo = {
    'el-lado-de-abajo': es ? `Has elegido ${lado}, el lado de abajo: la hipotenusa no depende de la posición, sino de dónde está el ángulo recto.`
      : `You picked ${lado}, the bottom side: the hypotenuse does not depend on position, but on where the right angle is.`,
    'cateto-por-hipotenusa': es ? `Has elegido ${lado}, pero ese lado toca el ángulo recto: es un cateto.` : `You picked ${lado}, but that side touches the right angle: it is a leg (cateto).`,
    'no-ve-el-angulo-recto': es ? 'Has dicho que no tiene hipotenusa, pero este triángulo sí tiene ángulo recto (la marca cuadrada).' : 'You said there is no hypotenuse, but this triangle does have a right angle (the square mark).',
    'el-mas-largo-sin-angulo-recto': es ? `Has elegido el lado más largo, ${lado}, pero este triángulo no tiene ángulo recto.` : `You picked the longest side, ${lado}, but this triangle has no right angle.`,
    'lado-sin-angulo-recto': es ? `Has elegido ${lado}, pero este triángulo no tiene ángulo recto: ningún lado es hipotenusa.` : `You picked ${lado}, but this triangle has no right angle: no side is a hypotenuse.`,
  }[error];
  return `${motivo} ${explicaSenala(it, idioma)}`;
}

// ─── Ejercicio 2: ¿se suma o se resta? ─────────────────────────────────────────

export const enunciadoSuma = (it, idioma) => enunciado(contexto('figura'), datosSuma(it), idioma, it.pregunta);
export const figuraSumaHtml = (it, idioma) => figura(figuraSuma(it, idioma));

export function explicaSuma(it, idioma) {
  const es = idioma === 'es';
  const hip = it.pregunta === 'c';
  const eq = planteaSuma(it, idioma).correcto;
  return `${lista([
    hip ? (es ? `La ${negrita('x')} está en el lado de enfrente del ángulo recto: es la hipotenusa.` : `${negrita('x')} is on the side opposite the right angle: it is the hypotenuse.`)
      : (es ? `La ${negrita('x')} está en un lado que toca el ángulo recto: es un cateto.` : `${negrita('x')} is on a side that touches the right angle: it is a leg (cateto).`),
    hip ? (es ? 'El cuadrado de la hipotenusa es la suma de los cuadrados de los catetos.' : 'The square of the hypotenuse is the sum of the squares of the legs.')
      : (es ? 'El cuadrado de la hipotenusa es la suma de los de los catetos; para un cateto se le resta al cuadrado de la hipotenusa el del otro cateto.' : 'The square of the hypotenuse is the sum of the squares of the legs; for a leg you subtract the other leg’s square from the hypotenuse’s square.'),
    `${es ? 'Planteamiento' : 'Set-up'}: ${cuenta(eq)}`,
  ])}${respuesta(hip ? (es ? 'se suman los cuadrados' : 'add the squares') : (es ? 'se restan los cuadrados' : 'subtract the squares'), idioma)}`;
}

export function feedbackSuma(it, idioma) {
  const es = idioma === 'es';
  const motivo = it.pregunta === 'c'
    ? (es ? 'Has restado, pero la x es la hipotenusa, el lado mayor: se suman los cuadrados de los catetos.' : 'You subtracted, but x is the hypotenuse, the longest side: you add the squares of the legs.')
    : (es ? 'Has sumado, pero la x es un cateto: la hipotenusa ya está dada y es la mayor, así que se resta.' : 'You added, but x is a leg: the hypotenuse is already given and it is the longest, so you subtract.');
  return `${motivo} ${explicaSuma(it, idioma)}`;
}

// ─── Ejercicio 3: elige el planteamiento ───────────────────────────────────────

export const enunciadoPlantea = (it, idioma) => enunciado(ctxPlantea(it), datosPlantea(it), idioma, it.pregunta);
export const figuraPlanteaHtml = (it, idioma) => figura(figuraPlantea(it, idioma));

const FRASE = {
  largo: { es: 'La escalera mide', en: 'The ladder is' },
  altura: { es: 'La altura es de', en: 'The height is' },
  pie: { es: 'El pie de la escalera está a', en: 'The foot of the ladder is' },
  cable: { es: 'El cable mide', en: 'The cable is' },
  poste: { es: 'El poste mide', en: 'The pole is' },
  distancia: { es: 'La distancia es de', en: 'The distance is' },
  cuerda: { es: 'La cuerda tensa mide', en: 'The tight string is' },
  rampa: { es: 'La rampa mide', en: 'The ramp is' },
  horizontal: { es: 'La distancia horizontal es de', en: 'The horizontal distance is' },
  sombra: { es: 'La sombra mide', en: 'The shadow is' },
};

/** Las líneas de la cuenta completa: planteamiento, números, x² y x. */
export function cuentaPlantea(it, idioma) {
  const [p, q] = ladosConocidos(it);
  const hip = pideHipotenusa(it);
  const [p2, q2] = [cuadrado(p), cuadrado(q)];
  const x = valorX(it), x2 = cuadrado(x);
  const t = f => n2t(f, idioma);
  const op = hip ? '+' : '−';
  return {
    plantea: hip ? `x² = ${t(p)}² + ${t(q)}²` : `x² = ${t(p)}² − ${t(q)}²`,
    cuadrados: `x² = ${t(p2)} ${op} ${t(q2)}`,
    valor: `x² = ${t(x2)}`,
    raiz: `x = ${t(x)}`,
    x, x2,
  };
}

export function explicaPlantea(it, idioma) {
  const es = idioma === 'es';
  const c = cuentaPlantea(it, idioma);
  const hip = pideHipotenusa(it);
  const u = ctxPlantea(it).unidad;
  const frase = FRASE[it.pregunta]?.[idioma] ?? (es ? 'La respuesta es' : 'The answer is');
  return `${lista([
    hip ? (es ? `Lo que piden es el lado de enfrente del ángulo recto: la hipotenusa. Se suman los cuadrados de los catetos.` : 'You are asked for the side opposite the right angle: the hypotenuse. You add the squares of the legs.')
      : (es ? 'Lo que piden es un cateto (la hipotenusa ya está dada). Se resta del cuadrado de la hipotenusa el del otro cateto.' : 'You are asked for a leg (the hypotenuse is already given). You subtract the other leg’s square from the hypotenuse’s square.'),
    `${es ? 'Planteamiento' : 'Set-up'}: ${cuenta(c.plantea)}`,
    `${cuenta(c.cuadrados)}`,
    `${cuenta(c.valor)}, ${es ? 'luego' : 'so'} ${cuenta(c.raiz)}`,
  ])}${respuesta(`${frase.charAt(0).toLowerCase()}${frase.slice(1)} ${medidaTexto(c.x, u, idioma)}`, idioma)}`;
}

export function feedbackPlantea(it, error, idioma) {
  const es = idioma === 'es';
  const motivo = {
    'restar-buscando-hipotenusa': es ? 'Has restado, pero lo que piden es la hipotenusa, el lado mayor: se suma.' : 'You subtracted, but you are asked for the hypotenuse, the longest side: you add.',
    'sumar-buscando-cateto': es ? 'Has sumado, pero lo que piden es un cateto: la hipotenusa ya está dada y es la mayor, así que se resta.' : 'You added, but you are asked for a leg: the hypotenuse is already given and it is the longest, so you subtract.',
    'sin-cuadrados': es ? 'Falta elevar al cuadrado: Pitágoras relaciona los cuadrados de los lados, no los lados.' : 'The squares are missing: Pythagoras relates the squares of the sides, not the sides.',
    'sin-cuadrado-en-la-x': es ? 'Falta el cuadrado de la x: lo que sale de la cuenta es x², no x.' : 'The square of x is missing: the calculation gives x², not x.',
  }[error];
  return `${motivo} ${explicaPlantea(it, idioma)}`;
}

// ─── Introducciones (con un ejemplo resuelto y su figura) ──────────────────────

const EJ_SENALA = { tipo: 'rect', pos: 'recto', giro: 0, reflejo: false, t: [30, 40, 50], letras: ['m', 'n', 'p'] };
const EJ_NO = { tipo: 'no', pos: 'no', giro: 0, reflejo: false, t: [60, 80, 110], letras: ['t', 'm', 'n'] };
const EJ_SUMA = { pregunta: 'c', t: { a: 60, b: 80, c: 100 }, giro: 0, reflejo: false };
const EJ_SUMA_CATETO = { pregunta: 'a', t: { a: 60, b: 80, c: 100 }, giro: 0, reflejo: false };
const EJ_PLANTEA = { ctx: 'escalera', pregunta: 'altura', d: { largo: 50, pie: 30, altura: 40 }, orden: [0, 1, 2, 3], reflejo: false };

export const INTRO = {
  senala: {
    es: `<h2>Cómo se hace</h2>
      <p>Busca la marca cuadrada del <strong>ángulo recto</strong>. Los dos lados que lo forman son los <strong>catetos</strong>; el lado de enfrente es la <strong>hipotenusa</strong>.</p>
      ${figuraSenalaHtml(EJ_SENALA, 'es')}
      <p>Aquí la hipotenusa es <strong>p</strong>, aunque no esté abajo. Si el triángulo no tiene ángulo recto, no tiene hipotenusa.</p>
      ${figuraSenalaHtml(EJ_NO, 'es')}
      <p>Este triángulo no tiene ángulo recto: el lado más largo no es hipotenusa.</p>`,
    en: `<h2>How it works</h2>
      <p>Look for the square mark of the <strong>right angle</strong>. The two sides that make it are the <strong>legs</strong> (catetos); the side opposite it is the <strong>hypotenuse</strong>.</p>
      ${figuraSenalaHtml(EJ_SENALA, 'en')}
      <p>Here the hypotenuse is <strong>p</strong>, even though it is not at the bottom. If a triangle has no right angle, it has no hypotenuse.</p>
      ${figuraSenalaHtml(EJ_NO, 'en')}
      <p>This triangle has no right angle: its longest side is not a hypotenuse.</p>`,
  },
  suma: {
    es: `<h2>Cómo se hace</h2>
      <p>La x puede ser la hipotenusa o un cateto. Si es la <strong>hipotenusa</strong> (la de enfrente del ángulo recto), se <strong>suman</strong> los cuadrados de los catetos.</p>
      ${figuraSumaHtml(EJ_SUMA, 'es')}
      <p>${cuenta(planteaSuma(EJ_SUMA, 'es').correcto)}</p>
      <p>Si la x es un <strong>cateto</strong>, la hipotenusa ya está dada y se <strong>resta</strong>: ${cuenta(planteaSuma(EJ_SUMA_CATETO, 'es').correcto)}.</p>
      <p>Aquí solo hay que decidir si se suma o se resta.</p>`,
    en: `<h2>How it works</h2>
      <p>x can be the hypotenuse or a leg. If it is the <strong>hypotenuse</strong> (the side opposite the right angle), you <strong>add</strong> the squares of the legs.</p>
      ${figuraSumaHtml(EJ_SUMA, 'en')}
      <p>${cuenta(planteaSuma(EJ_SUMA, 'en').correcto)}</p>
      <p>If x is a <strong>leg</strong>, the hypotenuse is already given and you <strong>subtract</strong>: ${cuenta(planteaSuma(EJ_SUMA_CATETO, 'en').correcto)}.</p>
      <p>Here you only have to decide whether to add or subtract.</p>`,
  },
  plantea: {
    es: `<h2>Cómo se hace</h2>
      <p>Se dibuja el triángulo, se pone la <strong>x</strong> en lo que piden y se plantea Pitágoras: la hipotenusa va sola (o es la que se queda con el cuadrado grande).</p>
      <p>${enunciado(contexto('escalera'), datosPlantea(EJ_PLANTEA), 'es', 'altura')}</p>
      ${figuraPlanteaHtml(EJ_PLANTEA, 'es')}
      <p>La x es un cateto (la escalera, de 5 m, es la hipotenusa): ${cuenta(cuentaPlantea(EJ_PLANTEA, 'es').plantea)}.</p>
      <p>Aquí solo hay que elegir el planteamiento, sin resolverlo.</p>`,
    en: `<h2>How it works</h2>
      <p>Draw the triangle, put <strong>x</strong> on what you are asked for and set up Pythagoras: the hypotenuse is the one with the big square.</p>
      <p>${enunciado(contexto('escalera'), datosPlantea(EJ_PLANTEA), 'en', 'altura')}</p>
      ${figuraPlanteaHtml(EJ_PLANTEA, 'en')}
      <p>x is a leg (the 5 m ladder is the hypotenuse): ${cuenta(cuentaPlantea(EJ_PLANTEA, 'en').plantea)}.</p>
      <p>Here you only have to pick the set-up, without solving it.</p>`,
  },
};
