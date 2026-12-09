// Práctica «Pitágoras en la figura» (PU2, tarea 263): textos propios, siempre { es, en }; los enunciados, el
// feedback y las explicaciones del botón «No lo sé» con los números del ítem; y la figura de cada ítem, que sale de
// `../_comun/geometria.js` con los datos del ítem. Todo puro (se prueba sin navegador).

import { trianguloRectangulo, rectangulo, exacto, medidaTexto } from '../_comun/geometria.js';
import { conocidos, resultadoDe } from './logica.js';

const dos = (es, en, idioma) => (idioma === 'es' ? es : en);
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const envolver = svg => `<div class="figura-pitagoras">${svg}</div>`;
const N = (v, idioma) => medidaTexto(exacto(v), null, idioma);
const U = (v, unidad, idioma) => medidaTexto(exacto(v), unidad, idioma);
const cuad = v => { const f = exacto(v); return f.multiplicar(f).simplificar(); };

// ─── La figura de cada ítem ────────────────────────────────────────────────────

export function figuraDe(it, idioma) {
  if (it.tipo === 'diagonal') {
    return rectangulo({ base: it.a, altura: it.b, diagonal: true, rotulos: { base: true, altura: true, diagonal: 'x' }, unidad: it.unidad, idioma });
  }
  if (it.tipo === 'lado') {
    return rectangulo({ base: it.a, altura: it.b, diagonal: true, rotulos: { base: it.pide === 'a' ? 'x' : true, altura: it.pide === 'b' ? 'x' : true, diagonal: true }, unidad: it.unidad, idioma });
  }
  return trianguloRectangulo({ a: it.a, b: it.b, c: it.c, incognita: it.pide, rotulos: { a: true, b: true, c: true }, unidad: it.unidad, idioma, giro: it.giro, reflejo: it.reflejo });
}
export const htmlFigura = (it, idioma) => envolver(figuraDe(it, idioma).svg);

// ─── Introducciones (con un ejemplo resuelto y su figura) ──────────────────────

const fig = svg => envolver(svg);
const tri = (o, idioma) => fig(trianguloRectangulo({ rotulos: { a: true, b: true, c: true }, unidad: 'cm', ...o, idioma }).svg);
const rec = idioma => fig(rectangulo({ base: 80, altura: 60, diagonal: true, rotulos: { base: true, altura: true, diagonal: 'x' }, unidad: 'cm', idioma }).svg);
const intro = (titulo, cuerpo, figura) => `<h2>${titulo}</h2>${cuerpo}${figura}`;

export const TX = {
  hipotenusa: {
    nombre: { es: 'La hipotenusa', en: 'The hypotenuse' },
    detalle: { es: 'Los dos catetos y la raíz', en: 'The two legs and the square root' },
    introduccion: {
      es: intro('Cómo se hace',
        `<p>En un triángulo rectángulo, la <strong>hipotenusa</strong> es el lado que está enfrente del ángulo recto (el cuadradito). Los otros dos son los <strong>catetos</strong>. Siempre pasa que ${cuenta('catetos² + catetos² = hipotenusa²')}.</p>
        <p>Catetos de 6 cm y 8 cm: ${cuenta('x² = 6² + 8² = 36 + 64 = 100')}. ¿Qué número al cuadrado da 100? El 10, porque ${cuenta('10 · 10 = 100')}. La hipotenusa mide ${cuenta('10 cm')}.</p>`, tri({ a: 8, b: 6, c: 10, incognita: 'c' }, 'es')),
      en: intro('How it works',
        `<p>In a right-angled triangle, the <strong>hypotenuse</strong> is the side opposite the right angle (the little square). The other two sides are the <strong>legs</strong>. It is always true that ${cuenta('leg² + leg² = hypotenuse²')}.</p>
        <p>Legs of 6 cm and 8 cm: ${cuenta('x² = 6² + 8² = 36 + 64 = 100')}. Which number squared gives 100? It is 10, because ${cuenta('10 · 10 = 100')}. The hypotenuse is ${cuenta('10 cm')} long.</p>`, tri({ a: 8, b: 6, c: 10, incognita: 'c' }, 'en')),
    },
  },
  cateto: {
    nombre: { es: 'Un cateto', en: 'A leg' },
    detalle: { es: 'La hipotenusa y un cateto', en: 'The hypotenuse and one leg' },
    introduccion: {
      es: intro('Cómo se hace',
        `<p>Si te dan la hipotenusa y un cateto, buscas el otro <strong>restando</strong>: ${cuenta('x² = hipotenusa² − cateto²')}. Un cateto siempre es más corto que la hipotenusa.</p>
        <p>Hipotenusa de 13 cm y un cateto de 5 cm: ${cuenta('x² = 13² − 5² = 169 − 25 = 144')}. ¿Qué número al cuadrado da 144? El 12, porque ${cuenta('12 · 12 = 144')}. El cateto mide ${cuenta('12 cm')}.</p>`, tri({ a: 12, b: 5, c: 13, incognita: 'a' }, 'es')),
      en: intro('How it works',
        `<p>If you are given the hypotenuse and one leg, you find the other leg by <strong>subtracting</strong>: ${cuenta('x² = hypotenuse² − leg²')}. A leg is always shorter than the hypotenuse.</p>
        <p>Hypotenuse of 13 cm and a leg of 5 cm: ${cuenta('x² = 13² − 5² = 169 − 25 = 144')}. Which number squared gives 144? It is 12, because ${cuenta('12 · 12 = 144')}. The leg is ${cuenta('12 cm')} long.</p>`, tri({ a: 12, b: 5, c: 13, incognita: 'a' }, 'en')),
    },
  },
  diagonal: {
    nombre: { es: 'La diagonal del rectángulo', en: 'The diagonal of a rectangle' },
    detalle: { es: 'Un rectángulo y su diagonal', en: 'A rectangle and its diagonal' },
    introduccion: {
      es: intro('Cómo se hace',
        `<p>La <strong>diagonal</strong> de un rectángulo (la línea a trazos) corta el rectángulo en dos triángulos rectángulos. Los lados del rectángulo son los <strong>catetos</strong> y la diagonal es la <strong>hipotenusa</strong>.</p>
        <p>Un rectángulo de 80 cm por 60 cm: ${cuenta('x² = 80² + 60² = 6 400 + 3 600 = 10 000')}. ¿Qué número al cuadrado da 10 000? El 100, porque ${cuenta('100 · 100 = 10 000')}. La diagonal mide ${cuenta('100 cm')}.</p>`, rec('es')),
      en: intro('How it works',
        `<p>The <strong>diagonal</strong> of a rectangle (the dashed line) cuts the rectangle into two right-angled triangles. The sides of the rectangle are the <strong>legs</strong> and the diagonal is the <strong>hypotenuse</strong>.</p>
        <p>A rectangle of 80 cm by 60 cm: ${cuenta('x² = 80² + 60² = 6,400 + 3,600 = 10,000')}. Which number squared gives 10,000? It is 100, because ${cuenta('100 · 100 = 10,000')}. The diagonal is ${cuenta('100 cm')} long.</p>`, rec('en')),
    },
  },
  mezcla: {
    nombre: { es: 'Mezclados', en: 'Mixed' },
    detalle: { es: 'Mira primero dónde está la x', en: 'First look at where x is' },
    introduccion: {
      es: intro('Cómo se hace',
        `<p>Primero mira dónde está la <strong>x</strong>: si está enfrente del cuadradito (o es la diagonal de un rectángulo), es la <strong>hipotenusa</strong> y se <strong>suma</strong>; si no, es un <strong>cateto</strong> y se <strong>resta</strong>.</p>
        <p>Catetos de 1,5 cm y 2 cm: ${cuenta('x² = 1,5² + 2² = 2,25 + 4 = 6,25')}. ¿Qué número al cuadrado da 6,25? El 2,5, porque ${cuenta('2,5 · 2,5 = 6,25')}. La hipotenusa mide ${cuenta('2,5 cm')}.</p>`, tri({ a: 2, b: 1.5, c: 2.5, incognita: 'c' }, 'es')),
      en: intro('How it works',
        `<p>First look at where <strong>x</strong> is: if it is opposite the little square (or it is the diagonal of a rectangle), it is the <strong>hypotenuse</strong> and you <strong>add</strong>; if not, it is a <strong>leg</strong> and you <strong>subtract</strong>.</p>
        <p>Legs of 1.5 cm and 2 cm: ${cuenta('x² = 1.5² + 2² = 2.25 + 4 = 6.25')}. Which number squared gives 6.25? It is 2.5, because ${cuenta('2.5 · 2.5 = 6.25')}. The hypotenuse is ${cuenta('2.5 cm')} long.</p>`, tri({ a: 2, b: 1.5, c: 2.5, incognita: 'c' }, 'en')),
    },
  },
  campo: { es: 'Medida del lado x', en: 'Length of side x' },
};

// ─── Enunciados (con la figura) ────────────────────────────────────────────────

const CONTEXTO = {
  patio: { es: 'Un patio rectangular mide {a} por {b}.', en: 'A rectangular yard measures {a} by {b}.' },
  campo: { es: 'Un campo rectangular mide {a} por {b}.', en: 'A rectangular field measures {a} by {b}.' },
  tablero: { es: 'Un tablero rectangular mide {a} por {b}.', en: 'A rectangular board measures {a} by {b}.' },
  figura: { es: 'Un rectángulo mide {a} por {b}.', en: 'A rectangle measures {a} by {b}.' },
};
const ORDEN = {
  hipotenusa: { es: 'Calcula la hipotenusa <strong>x</strong> del triángulo rectángulo.', en: 'Find the hypotenuse <strong>x</strong> of the right-angled triangle.' },
  cateto: { es: 'Calcula el cateto <strong>x</strong> del triángulo rectángulo.', en: 'Find the leg <strong>x</strong> of the right-angled triangle.' },
};
export function textoEnunciado(it, idioma) {
  if (it.tipo === 'diagonal') {
    return `${CONTEXTO[it.ctx][idioma].replace('{a}', U(it.a, it.unidad, idioma)).replace('{b}', U(it.b, it.unidad, idioma))} ${dos('¿Cuánto mide su diagonal <strong>x</strong>?', 'How long is its diagonal <strong>x</strong>?', idioma)}`;
  }
  if (it.tipo === 'lado') return dos('Un rectángulo tiene la diagonal y un lado que ves. Calcula el otro lado <strong>x</strong>.', 'A rectangle has the diagonal and one side shown. Find the other side <strong>x</strong>.', idioma);
  if (it.mezcla) return dos('Calcula el lado <strong>x</strong> (la hipotenusa o un cateto).', 'Find side <strong>x</strong> (the hypotenuse or a leg).', idioma);
  return ORDEN[it.tipo][idioma];
}
export const enunciado = (it, { idioma }) => `<p class="instruccion instruccion--enunciado">${textoEnunciado(it, idioma)}</p>${htmlFigura(it, idioma)}`;

// ─── Explicaciones («No lo sé»): una por tipo, pura, con la solución al final ───

const FRASE = {
  hipotenusa: { es: 'La hipotenusa mide', en: 'The hypotenuse is' },
  cateto: { es: 'El cateto mide', en: 'The leg is' },
  diagonal: { es: 'La diagonal mide', en: 'The diagonal is' },
  lado: { es: 'El lado mide', en: 'The side is' },
};

export function explicacion(it, { idioma }) {
  const u = it.unidad, r = resultadoDe(it);
  const [p, q] = conocidos(it);
  const suma = it.pide === 'c';
  const cp = cuad(p), cq = cuad(q);
  const total = suma ? cp.sumar(cq).simplificar() : cp.restar(cq).simplificar();
  const t = v => N(v, idioma);
  const primero = it.tipo === 'lado'
    ? dos(`La diagonal (${U(p, u, idioma)}) es la hipotenusa de un triángulo rectángulo y el lado que se ve (${U(q, u, idioma)}) es un cateto: <strong>x</strong> es el otro cateto.`,
      `The diagonal (${U(p, u, idioma)}) is the hypotenuse of a right-angled triangle and the side you can see (${U(q, u, idioma)}) is a leg: <strong>x</strong> is the other leg.`, idioma)
    : it.tipo === 'diagonal'
    ? dos('La diagonal parte el rectángulo en dos triángulos rectángulos: sus lados son los catetos y la diagonal <strong>x</strong> es la hipotenusa.',
      'The diagonal cuts the rectangle into two right-angled triangles: its sides are the legs and the diagonal <strong>x</strong> is the hypotenuse.', idioma)
    : suma
      ? dos(`<strong>x</strong> es la hipotenusa (enfrente del cuadradito) y los catetos miden ${U(p, u, idioma)} y ${U(q, u, idioma)}.`,
        `<strong>x</strong> is the hypotenuse (opposite the little square) and the legs are ${U(p, u, idioma)} and ${U(q, u, idioma)}.`, idioma)
      : dos(`<strong>x</strong> es un cateto (no está enfrente del cuadradito): la hipotenusa mide ${U(p, u, idioma)} y el otro cateto, ${U(q, u, idioma)}.`,
        `<strong>x</strong> is a leg (it is not opposite the little square): the hypotenuse is ${U(p, u, idioma)} and the other leg is ${U(q, u, idioma)}.`, idioma);
  const plan = suma
    ? cuenta(`x² = ${t(p)}² + ${t(q)}² = ${t(cp)} + ${t(cq)} = ${t(total)}`)
    : cuenta(`x² = ${t(p)}² − ${t(q)}² = ${t(cp)} − ${t(cq)} = ${t(total)}`);
  const pasos = [
    primero,
    suma ? dos(`Se suman los cuadrados: ${plan}.`, `Add the squares: ${plan}.`, idioma) : dos(`Se restan los cuadrados: ${plan}.`, `Subtract the squares: ${plan}.`, idioma),
    dos(`¿Qué número al cuadrado da ${t(total)}? El ${t(r)}, porque ${cuenta(`${t(r)} · ${t(r)} = ${t(total)}`)}.`, `Which number squared gives ${t(total)}? It is ${t(r)}, because ${cuenta(`${t(r)} · ${t(r)} = ${t(total)}`)}.`, idioma),
  ];
  return `${lista(pasos)}${FRASE[it.tipo][idioma]} ${cuenta(U(r, u, idioma))}.`;
}

// ─── Feedback: una frase por error con nombre y, detrás, la misma explicación ──

const APARTE = {
  'sumar-sin-cuadrados': (it, m, i, [p, q]) => dos(`${m} sale de sumar ${N(p, i)} + ${N(q, i)}: antes hay que elevar cada lado al cuadrado.`, `${m} comes from adding ${N(p, i)} + ${N(q, i)}: first you have to square each side.`, i),
  'sumar-los-lados': (it, m, i, [p, q]) => dos(`${m} sale de sumar los dos lados, ${N(p, i)} + ${N(q, i)}: la diagonal se calcula con Pitágoras.`, `${m} comes from adding the two sides, ${N(p, i)} + ${N(q, i)}: the diagonal comes from Pythagoras.`, i),
  'restar-los-lados': (it, m, i, [p, q]) => dos(`${m} sale de restar ${N(p, i)} − ${N(q, i)}: antes hay que elevar cada lado al cuadrado.`, `${m} comes from subtracting ${N(p, i)} − ${N(q, i)}: first you have to square each side.`, i),
  'olvidar-la-raiz': (it, m, i) => dos(`${m} es <strong>x</strong> al cuadrado, no <strong>x</strong>: falta buscar el número que, elevado al cuadrado, da ${m}.`, `${m} is <strong>x</strong> squared, not <strong>x</strong>: you still have to find the number whose square is ${m}.`, i),
  'doble-por-cuadrado': (it, m, i, [p]) => dos(`Elevar al cuadrado no es multiplicar por 2: ${N(p, i)}² = ${N(p, i)} · ${N(p, i)}.`, `Squaring is not multiplying by 2: ${N(p, i)}² = ${N(p, i)} · ${N(p, i)}.`, i),
  'sumar-buscando-cateto': (it, m, i) => dos(`${m} es más largo que la hipotenusa, y un cateto nunca lo es. Para buscar un cateto se resta.`, `${m} is longer than the hypotenuse, and a leg never is. To find a leg you subtract.`, i),
  'calcular-el-area': (it, m, i) => dos(`${m} es el área del rectángulo (base por altura). Se pide la diagonal: se calcula con Pitágoras.`, `${m} is the area of the rectangle (base times height). The diagonal comes from Pythagoras.`, i),
  'otro-valor': (it, m, i) => dos(`${m} no es. Mira dónde está <strong>x</strong>: ¿es la hipotenusa o un cateto?`, `${m} is not right. Look at where <strong>x</strong> is: is it the hypotenuse or a leg?`, i),
};
export function feedback(it, error, valor, idioma) {
  const m = N(valor, idioma);
  const aparte = error && APARTE[error] ? `<p>${APARTE[error](it, m, idioma, conocidos(it))}</p>` : '';
  return `${aparte}${explicacion(it, { idioma })}`;
}
