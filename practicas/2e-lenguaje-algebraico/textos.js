// Textos de «Lenguaje algebraico» de 2.º (ficha 25 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».
// `forma1`, `forma2` y `forma4` dan la respuesta correcta tal como se escribiría; los tests la leen con el lector de la base.

import { polinomio } from '../_comun/polinomios.js';
import { paso, miembros3 } from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
const dec = (n, idioma) => String(n).replace('.', idioma === 'en' ? '.' : ',');
const eur = (n, idioma) => (idioma === 'en' ? `€${dec(n, idioma)}` : `${dec(n, idioma)} €`);
const MENOS = '−';
/** '(x+3)^2-9' → '(x + 3)² − 9' */
const bonito = s => s.replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/(?<=[\w)²³])-/g, ` ${MENOS} `).replace(/^-/, MENOS).replace(/\+/g, ' + ');

const MULT = { 2: P('doble', 'twice'), 3: P('triple', 'three times'), 4: P('cuádruple', 'four times') };
const mult = (k, idioma) => MULT[k]?.[idioma] ?? '';
const Mult = (k, idioma) => { const t = mult(k, idioma); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const PARTE = { 2: P('mitad', 'half of'), 3: P('tercera parte', 'a third of'), 4: P('cuarta parte', 'a quarter of') };

// --- Ejercicio 1: traduce ----------------------------------------------------------------------------

export function enunciado1(it, idioma) {
  const { u, v, a, k, m, d } = it;
  const es = idioma === 'es';
  const frase = {
    'mult-suma': es ? `El ${mult(k, 'es')} de la suma de ${u} y ${a}` : `${Mult(k, 'en')} the sum of ${u} and ${a}`,
    'mult-resta': es ? `El ${mult(k, 'es')} del resultado de restar ${a} a ${u}` : `${Mult(k, 'en')} the result of subtracting ${a} from ${u}`,
    'mas-mult': es ? `${a} más el ${mult(k, 'es')} de ${u}` : `${a} plus ${mult(k, 'en')} ${u}`,
    'mult-menos-mult': es ? `El ${mult(k, 'es')} de ${u} menos el ${mult(m, 'es')} de ${v}` : `${Mult(k, 'en')} ${u} minus ${mult(m, 'en')} ${v}`,
    'parte-mas': es ? `${a} más la ${PARTE[d]?.es} de ${u}` : `${a} plus ${PARTE[d]?.en} ${u}`,
    'cuadrado-suma': es ? `El cuadrado de la suma de ${u} y ${v}` : `The square of the sum of ${u} and ${v}`,
    'suma-cuadrados': es ? `La suma de los cuadrados de ${u} y ${v}` : `The sum of the squares of ${u} and ${v}`,
    'suma-dividida': es ? `La suma de ${u} y ${v}, dividida entre ${d}` : `The sum of ${u} and ${v}, divided by ${d}`,
    'mult-cuadrado': es ? `El ${mult(k, 'es')} del cuadrado de ${u}` : `${Mult(k, 'en')} the square of ${u}`,
    'cuadrado-mult': es ? `El cuadrado del ${mult(k, 'es')} de ${u}` : `The square of ${mult(k, 'en')} ${u}`,
  }[it.tpl];
  const instr = P('Escribe con letras y números:', 'Write it with letters and numbers:')[idioma];
  return `<p class="instruccion">${instr}</p><p class="problema">${frase}.</p>`;
}
export function forma1(it) {
  const { u, v, a, k, m, d } = it;
  return {
    'mult-suma': `${k}(${u} + ${a})`,
    'mult-resta': `${k}(${u} ${MENOS} ${a})`,
    'mas-mult': `${a} + ${k}${u}`,
    'mult-menos-mult': `${k}${u} ${MENOS} ${m}${v}`,
    'parte-mas': `${a} + ${u}/${d}`,
    'cuadrado-suma': `(${u} + ${v})²`,
    'suma-cuadrados': `${u}² + ${v}²`,
    'suma-dividida': `(${u} + ${v})/${d}`,
    'mult-cuadrado': `${k}${u}²`,
    'cuadrado-mult': `(${k}${u})²`,
  }[it.tpl];
}
export function explica1(it, { tt, idioma }) {
  const { u, v, a, k, m, d } = it;
  const S = (es, en) => tt(P(es, en));
  const c = cuenta;
  const pasos = {
    'mult-suma': [
      `${S('«La suma de', '“The sum of')} ${u} ${S('y', 'and')} ${a}${S('»', '”')}: ${c(`${u} + ${a}`)}`,
      `${S(`«El ${mult(k, 'es')} de» algo es ${k} veces ese algo: se multiplica toda la suma, y por eso va entre paréntesis`, `“${Mult(k, 'en')}” something means ${k} times all of it: the whole sum is multiplied, so it goes in brackets`)}: ${c(`${k}(${u} + ${a})`)}`,
    ],
    'mult-resta': [
      `${S(`«Restar ${a} a ${u}»`, `“Subtract ${a} from ${u}”`)}: ${c(`${u} ${MENOS} ${a}`)}`,
      `${S(`«El ${mult(k, 'es')}» del resultado: se multiplica todo, entre paréntesis`, `“${Mult(k, 'en')}” the result: everything is multiplied, in brackets`)}: ${c(`${k}(${u} ${MENOS} ${a})`)}`,
    ],
    'mas-mult': [
      `${S(`«El ${mult(k, 'es')} de ${u}»`, `“${Mult(k, 'en')} ${u}”`)}: ${c(`${k}${u}`)}`,
      `${S(`«${a} más» eso: solo el ${u} se multiplica`, `“${a} plus” that: only the ${u} is multiplied`)}: ${c(`${a} + ${k}${u}`)}`,
    ],
    'mult-menos-mult': [
      `${S(`«El ${mult(k, 'es')} de ${u}»`, `“${Mult(k, 'en')} ${u}”`)}: ${c(`${k}${u}`)}`,
      `${S(`«El ${mult(m, 'es')} de ${v}»`, `“${Mult(m, 'en')} ${v}”`)}: ${c(`${m}${v}`)}`,
      `${S('Se restan, en ese orden', 'Subtract them, in that order')}: ${c(`${k}${u} ${MENOS} ${m}${v}`)}`,
    ],
    'parte-mas': [
      `${S(`«La ${PARTE[d]?.es} de ${u}» es ${u} dividido entre ${d}`, `“${PARTE[d]?.en} ${u}” is ${u} divided by ${d}`)}: ${c(`${u}/${d}`)}`,
      `${S(`«${a} más» eso: solo el ${u} se divide`, `“${a} plus” that: only the ${u} is divided`)}: ${c(`${a} + ${u}/${d}`)}`,
    ],
    'cuadrado-suma': [
      `${S(`«La suma de ${u} y ${v}»`, `“The sum of ${u} and ${v}”`)}: ${c(`${u} + ${v}`)}`,
      `${S('«El cuadrado de» toda la suma: va entre paréntesis', '“The square of” the whole sum: it goes in brackets')}: ${c(`(${u} + ${v})²`)}`,
    ],
    'suma-cuadrados': [
      `${S('Los cuadrados', 'The squares')}: ${c(`${u}²`)} ${S('y', 'and')} ${c(`${v}²`)}`,
      `${S('Se suman los dos cuadrados', 'Add the two squares')}: ${c(`${u}² + ${v}²`)}`,
    ],
    'suma-dividida': [
      `${S(`«La suma de ${u} y ${v}»`, `“The sum of ${u} and ${v}”`)}: ${c(`${u} + ${v}`)}`,
      `${S(`«Dividida entre ${d}»: se divide toda la suma, y por eso va entre paréntesis`, `“Divided by ${d}”: the whole sum is divided, so it goes in brackets`)}: ${c(`(${u} + ${v})/${d}`)}`,
    ],
    'mult-cuadrado': [
      `${S(`«El cuadrado de ${u}»`, `“The square of ${u}”`)}: ${c(`${u}²`)}`,
      `${S(`«El ${mult(k, 'es')}» de eso: solo el ${u} está al cuadrado`, `“${Mult(k, 'en')}” that: only the ${u} is squared`)}: ${c(`${k}${u}²`)}`,
    ],
    'cuadrado-mult': [
      `${S(`«El ${mult(k, 'es')} de ${u}»`, `“${Mult(k, 'en')} ${u}”`)}: ${c(`${k}${u}`)}`,
      `${S('«El cuadrado de» eso: se eleva todo al cuadrado, también el número', '“The square of” that: everything is squared, the number too')}: ${c(`(${k}${u})²`)}`,
    ],
  }[it.tpl];
  return `${lista(pasos)}${final(tt, forma1(it))}`;
}

// --- Ejercicio 2: expresa con letras ------------------------------------------------------------------

const CUANTOS = { 2: P('Dos', 'Two'), 3: P('Tres', 'Three'), 4: P('Cuatro', 'Four') };
export function enunciado2(it, idioma) {
  const { l, k, m, a, c } = it;
  const es = idioma === 'es';
  const parteTipo = { consecutivos: P('consecutivos', 'consecutive'), pares: P('pares consecutivos', 'consecutive even'), impares: P('impares consecutivos', 'consecutive odd') };
  const frase = {
    'edad-dentro': es ? `Una persona tiene ${l} años. ¿Qué edad tendrá dentro de ${k} años?` : `A person is ${l} years old. How old will they be in ${k} years?`,
    'edad-hace': es ? `Una persona tiene ${l} años. ¿Qué edad tenía hace ${k} años?` : `A person is ${l} years old. How old were they ${k} years ago?`,
    'edad-madre': es ? `Una niña tiene ${l} años y su madre tiene el ${mult(m, 'es')} de su edad. ¿Qué edad tendrá la madre dentro de ${k} años?`
      : `A girl is ${l} years old and her mother is ${mult(m, 'en')} as old. How old will the mother be in ${k} years?`,
    compra: es ? `Un cuaderno cuesta ${l} € y un bolígrafo cuesta ${a} €. Compro ${m} cuadernos y un bolígrafo. ¿Cuánto pago, en euros?`
      : `A notebook costs €${l} and a pen costs €${a}. I buy ${m} notebooks and one pen. How much do I pay, in euros?`,
    perimetro: es ? `Un rectángulo tiene de base ${l} cm, y su altura mide ${k} cm más que la base. ¿Cuál es su perímetro, en cm?`
      : `A rectangle has a base of ${l} cm, and its height is ${k} cm longer than the base. What is its perimeter, in cm?`,
    consecutivos: es ? `${CUANTOS[c]?.es} números ${parteTipo[it.tipo]?.es}. El menor es ${l}. ¿Cuánto suman?`
      : `${CUANTOS[c]?.en} ${parteTipo[it.tipo]?.en} numbers. The smallest is ${l}. What do they add up to?`,
    descuento: es ? `Una camiseta cuesta ${l} €, pero hoy hay ${k} € de descuento en cada camiseta. ¿Cuánto cuestan ${m} camisetas, en euros?`
      : `A T-shirt costs €${l}, but today there is a €${k} discount on each T-shirt. How much do ${m} T-shirts cost, in euros?`,
  }[it.ctx];
  const instr = P(`Escribe la expresión con la letra ${l}.`, `Write the expression using the letter ${l}.`)[idioma];
  return `<p class="problema">${frase}</p><p class="instruccion">${instr}</p>`;
}
export function forma2(it) {
  const { l, k, m, a, c } = it;
  return {
    'edad-dentro': `${l} + ${k}`,
    'edad-hace': `${l} ${MENOS} ${k}`,
    'edad-madre': `${m}${l} + ${k}`,
    compra: `${m}${l} + ${a}`,
    perimetro: `4${l} + ${2 * k}`,
    consecutivos: `${c}${l} + ${paso(it) * c * (c - 1) / 2}`,
    descuento: `${m}(${l} ${MENOS} ${k})`,
  }[it.ctx];
}
export function explica2(it, { tt, idioma }) {
  const { l, k, m, a, c } = it;
  const S = (es, en) => tt(P(es, en));
  const cu = cuenta;
  const pasos = {
    'edad-dentro': [
      S(`Dentro de ${k} años se tienen ${k} años más: se suma ${k}`, `In ${k} years you are ${k} years older: add ${k}`),
      `${S('La edad será', 'The age will be')} ${cu(`${l} + ${k}`)}`,
    ],
    'edad-hace': [
      S(`Hace ${k} años se tenían ${k} años menos: se resta ${k}`, `${k} years ago you were ${k} years younger: subtract ${k}`),
      `${S('La edad era', 'The age was')} ${cu(`${l} ${MENOS} ${k}`)}`,
    ],
    'edad-madre': [
      `${S(`Hoy la madre tiene el ${mult(m, 'es')} de ${l}`, `Today the mother is ${mult(m, 'en')} as old as ${l}`)}: ${cu(`${m}${l}`)}`,
      `${S(`Dentro de ${k} años se le suman ${k} a la edad de la madre (no a la de la hija)`, `In ${k} years add ${k} to the mother’s age (not to the girl’s)`)}: ${cu(`${m}${l} + ${k}`)}`,
    ],
    compra: [
      `${S(`${m} cuadernos`, `${m} notebooks`)}: ${cu(`${m} · ${l} = ${m}${l}`)}`,
      `${S(`Más el bolígrafo: ${a} €, que no se multiplica`, `Plus the pen: €${a}, which is not multiplied`)}: ${cu(`${m}${l} + ${a}`)}`,
    ],
    perimetro: [
      `${S(`La altura es ${l} + ${k}`, `The height is ${l} + ${k}`)}`,
      `${S('El perímetro suma los cuatro lados: dos bases y dos alturas', 'The perimeter adds the four sides: two bases and two heights')}: ${cu(`${l} + ${l} + (${l} + ${k}) + (${l} + ${k})`)}`,
      `${S('Se juntan los términos semejantes', 'Collect the like terms')}: ${cu(`4${l} + ${2 * k}`)}`,
    ],
    consecutivos: (() => {
      const sumandos = Array.from({ length: c }, (_, i) => (i === 0 ? l : `(${l} + ${paso(it) * i})`)).join(' + ');
      return [
        `${S(`Cada número se obtiene sumando ${paso(it)} al anterior`, `Each number is found by adding ${paso(it)} to the previous one`)}: ${cu(Array.from({ length: c }, (_, i) => (i === 0 ? l : `${l} + ${paso(it) * i}`)).join(', '))}`,
        `${S('Se suman', 'Add them')}: ${cu(sumandos)}`,
        `${S('Se juntan los términos semejantes', 'Collect the like terms')}: ${cu(`${c}${l} + ${paso(it) * c * (c - 1) / 2}`)}`,
      ];
    })(),
    descuento: [
      `${S(`Cada camiseta cuesta ${l} − ${k}`, `Each T-shirt costs ${l} − ${k}`)}: ${cu(`${l} ${MENOS} ${k}`)}`,
      `${S(`${m} camisetas: se multiplica todo por ${m}, y por eso va entre paréntesis`, `${m} T-shirts: everything is multiplied by ${m}, so it goes in brackets`)}: ${cu(`${m}(${l} ${MENOS} ${k})`)}`,
    ],
  }[it.ctx];
  return `${lista(pasos.map(p => p))}${final(tt, forma2(it))}`;
}

// --- Ejercicio 3: ¿para qué es la letra? ----------------------------------------------------------------

export const ROL = {
  incognita: P('Una incógnita (un valor que hay que hallar)', 'An unknown (a value to find)'),
  variable: P('Una variable (puede cambiar de un caso a otro)', 'A variable (it can change from case to case)'),
  numero: P('Cualquier número (la igualdad siempre es cierta)', 'Any number (the equality is always true)'),
};
const FORMULA = {
  'area-rectangulo': { f: P('A = b · h', 'A = b · h'), q: P('el área de un rectángulo de base b y altura h', 'the area of a rectangle with base b and height h') },
  'perimetro-cuadrado': { f: P('P = 4 · l', 'P = 4 · l'), q: P('el perímetro de un cuadrado de lado l', 'the perimeter of a square with side l') },
  'area-cuadrado': { f: P('A = l²', 'A = l²'), q: P('el área de un cuadrado de lado l', 'the area of a square with side l') },
  'volumen-cubo': { f: P('V = l³', 'V = l³'), q: P('el volumen de un cubo de arista l', 'the volume of a cube with edge l') },
  'area-triangulo': { f: P('A = b · h / 2', 'A = b · h / 2'), q: P('el área de un triángulo de base b y altura h', 'the area of a triangle with base b and height h') },
  distancia: { f: P('d = v · t', 'd = v · t'), q: P('la distancia d recorrida a velocidad constante v durante un tiempo t', 'the distance d travelled at constant speed v for a time t') },
  taxi: { f: P('P = 3 + 0,5 · n', 'P = 3 + 0.5 · n'), q: P('el precio P de un viaje en taxi de n km (3 € de bajada de bandera y 0,5 € por km)', 'the price P of a taxi ride of n km (€3 starting fee and €0.5 per km)') },
  'perimetro-rectangulo': { f: P('P = 2b + 2h', 'P = 2b + 2h'), q: P('el perímetro de un rectángulo de base b y altura h', 'the perimeter of a rectangle with base b and height h') },
};
export const igualdad3 = it => { const [i, d] = miembros3(it); return `${bonito(i)} = ${bonito(d)}`; };

export function enunciado3(it, idioma) {
  const { l, a, b, s } = it;
  const es = idioma === 'es';
  const q = P(`¿Para qué sirve la letra ${l}?`, `What is the letter ${l} for?`)[idioma];
  let frase;
  if (it.tpl === 'pienso') {
    const c = a * s + b;
    frase = es ? `Pienso un número ${l}. Si lo multiplico por ${a} y ${b > 0 ? `le sumo ${b}` : `le resto ${-b}`}, obtengo ${c.toString().replace('-', MENOS)}.`
      : `I think of a number ${l}. If I multiply it by ${a} and ${b > 0 ? `add ${b}` : `subtract ${-b}`}, I get ${c.toString().replace('-', MENOS)}.`;
  } else if (it.tpl === 'formula') {
    const F = FORMULA[it.f];
    frase = es ? `Mira la fórmula ${F.f.es}, que da ${F.q.es}.` : `Look at the formula ${F.f.en}, which gives ${F.q.en}.`;
  } else {
    frase = es ? `Mira la igualdad ${igualdad3(it)}.` : `Look at the equality ${igualdad3(it)}.`;
  }
  return `<p class="problema">${frase}</p><p class="instruccion">${q}</p>`;
}
const valorEn = (texto, v, idioma) => { void idioma; const r = polinomio(texto).evaluar(v); return String(r.num / r.den).replace('-', MENOS); };
export function explica3(it, { tt, idioma }) {
  const S = (es, en) => tt(P(es, en));
  const { l } = it;
  let pasos;
  if (it.rol === 'incognita') {
    const c = it.a * it.s + it.b;
    const [izq] = miembros3(it);
    pasos = [
      S(`Hay que hallar el valor de ${l} que hace cierta la igualdad`, `You have to find the value of ${l} that makes the equality true`),
      `${S('Solo lo cumple un valor', 'Only one value works')}: ${cuenta(`${l} = ${String(it.s).replace('-', MENOS)}`)}`,
      `${S('Se comprueba', 'Check')}: ${cuenta(`${bonito(izq.replace(l, it.s < 0 ? ` · (${MENOS}${-it.s})` : ` · ${it.s}`))} = ${String(c).replace('-', MENOS)}`)}`,
    ];
  } else if (it.rol === 'variable') {
    pasos = [
      S('Es una fórmula: sirve para muchos casos distintos', 'It is a formula: it works for many different cases'),
      S(`Cada caso da un valor distinto a ${l}: la letra cambia de un caso a otro`, `Each case gives ${l} a different value: the letter changes from one case to another`),
    ];
  } else {
    const [izq, der] = miembros3(it);
    const otras = it.v ? { [it.v]: 3 } : {};
    const prueba = n => `${l} = ${n}${it.v ? `, ${it.v} = 3` : ''}: ${cuenta(`${valorEn(izq, { ...otras, [l]: n })} = ${valorEn(der, { ...otras, [l]: n })}`)}`;
    pasos = [
      S('Se prueba con varios valores y la igualdad siempre sale cierta', 'Try several values and the equality always comes out true'),
      prueba(1),
      prueba(4),
      S('Vale para cualquier número: es una identidad', 'It works for any number: it is an identity'),
    ];
  }
  const rol = tt(ROL[it.rol]);
  return `${lista(pasos)}${final(tt, rol[0].toLowerCase() + rol.slice(1))}`;
}

// --- Ejercicio 4: la fórmula de la relación ---------------------------------------------------------------------

export const rotulo4 = it => (it.ctx === 'gimnasio' || it.ctx === 'fiesta' ? 'C' : (it.ctx === 'cuadrado' && it.q === 'perimetro') || it.ctx === 'taxi' || it.ctx === 'movil' ? 'P' : 'A');
const lineal4 = it => ({
  taxi: [it.b, it.ct / 10], gimnasio: [it.i, it.mes], movil: [it.f, it.g / 10], fiesta: [it.c, it.d],
}[it.ctx]);

export function enunciado4(it, idioma) {
  const es = idioma === 'es';
  const { l, k } = it;
  const R = rotulo4(it);
  const [fija, varia] = lineal4(it) ?? [];
  const e = n => eur(n, idioma);
  const frase = {
    taxi: es ? `Un taxi cobra ${e(fija)} de bajada de bandera y ${e(dec(varia, idioma))} por cada kilómetro. Llamamos ${l} al número de kilómetros del viaje. Escribe la fórmula del precio ${R}, en euros.`
      : `A taxi charges ${e(fija)} as a starting fee and ${e(varia)} for each kilometre. Let ${l} be the number of kilometres of the ride. Write the formula for the price ${R}, in euros.`,
    gimnasio: es ? `Un gimnasio cobra ${e(fija)} de inscripción y ${e(varia)} al mes. Llamamos ${l} al número de meses. Escribe la fórmula del coste total ${R}, en euros.`
      : `A gym charges ${e(fija)} to join and ${e(varia)} a month. Let ${l} be the number of months. Write the formula for the total cost ${R}, in euros.`,
    movil: es ? `Una tarifa de móvil cuesta ${e(fija)} al mes, más ${e(varia)} por cada GB extra. Llamamos ${l} al número de GB extra. Escribe la fórmula del precio mensual ${R}, en euros.`
      : `A mobile plan costs ${e(fija)} a month, plus ${e(varia)} for each extra GB. Let ${l} be the number of extra GB. Write the formula for the monthly price ${R}, in euros.`,
    fiesta: es ? `Alquilar un local para una fiesta cuesta ${e(fija)}, y cada invitado paga ${e(varia)} de comida. Llamamos ${l} al número de invitados. Escribe la fórmula del coste total ${R}, en euros.`
      : `Renting a venue for a party costs ${e(fija)}, and each guest pays ${e(varia)} for food. Let ${l} be the number of guests. Write the formula for the total cost ${R}, in euros.`,
    cuadrado: (() => {
      const lado = it.lado === 'x' ? l : `(${l} + ${k})`;
      const que = it.q === 'area' ? P('del área', 'the area')[idioma] : P('del perímetro', 'the perimeter')[idioma];
      return es ? `Un cuadrado tiene de lado ${lado} cm. Escribe la fórmula ${que} ${R}.` : `A square has a side of ${lado} cm. Write the formula for ${que} ${R}.`;
    })(),
    rectangulo: es ? `Un rectángulo tiene de base ${l} cm y de altura ${k} cm más que la base. Escribe la fórmula de su área ${R}.`
      : `A rectangle has a base of ${l} cm and a height ${k} cm longer than the base. Write the formula for its area ${R}.`,
  }[it.ctx];
  return `<p class="problema">${frase}</p><p class="instruccion">${P('Escribe solo lo que va a la derecha del igual.', 'Write only what goes on the right of the equals sign.')[idioma]}</p>`;
}
export function forma4(it, idioma = 'es') {
  const { l, k } = it;
  if (it.ctx === 'cuadrado') {
    if (it.q === 'area') return it.lado === 'x' ? `${l}²` : `(${l} + ${k})²`;
    return it.lado === 'x' ? `4${l}` : `4(${l} + ${k})`;
  }
  if (it.ctx === 'rectangulo') return `${l}(${l} + ${k})`;
  const [fija, varia] = lineal4(it);
  return `${dec(fija, idioma)} + ${dec(varia, idioma)}${l}`;
}
export function explica4(it, { tt, idioma }) {
  const S = (es, en) => tt(P(es, en));
  const { l, k } = it;
  const R = rotulo4(it);
  const cu = cuenta;
  let pasos;
  if (it.ctx === 'cuadrado') {
    const lado = it.lado === 'x' ? l : `(${l} + ${k})`;
    pasos = it.q === 'area'
      ? [S('El área de un cuadrado es lado · lado', 'The area of a square is side · side'), `${S('Con este lado', 'With this side')}: ${cu(`${R} = ${lado} · ${lado}`)}`]
      : [S('Un cuadrado tiene cuatro lados iguales', 'A square has four equal sides'), `${S('Se multiplica el lado por 4', 'Multiply the side by 4')}: ${cu(`${R} = 4 · ${lado}`)}`];
  } else if (it.ctx === 'rectangulo') {
    pasos = [
      S(`La altura es ${l} + ${k}`, `The height is ${l} + ${k}`),
      `${S('El área es base · altura', 'The area is base · height')}: ${cu(`${R} = ${l} · (${l} + ${k})`)}`,
    ];
  } else {
    const [fija, varia] = lineal4(it);
    pasos = [
      `${S('La parte fija se paga una sola vez', 'The fixed part is paid only once')}: ${cu(dec(fija, idioma))}`,
      `${S(`La parte que depende de ${l} se paga en cada unidad: se multiplica`, `The part that depends on ${l} is paid for each unit: it is multiplied`)}: ${cu(`${dec(varia, idioma)} · ${l} = ${dec(varia, idioma)}${l}`)}`,
      `${S('Se suman las dos partes', 'Add the two parts')}: ${cu(`${R} = ${forma4(it, idioma)}`)}`,
    ];
  }
  return `${lista(pasos)}${final(tt, forma4(it, idioma))}`;
}

// --- Textos generales ---------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Traduce', 'Translate'), detalle: P('De las palabras a las letras', 'From words to letters') },
    { nombre: P('Expresa con letras', 'Write it with letters'), detalle: P('Edades, precios, perímetros, consecutivos', 'Ages, prices, perimeters, consecutive numbers') },
    { nombre: P('¿Para qué es la letra?', 'What is the letter for?'), detalle: P('Incógnita, variable o cualquier número', 'Unknown, variable or any number') },
    { nombre: P('La fórmula de la relación', 'The formula'), detalle: P('Escribe la fórmula de una situación', 'Write the formula for a situation') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    escribe: P('Tu expresión', 'Your expression'),
    eligio: P('Has elegido', 'You chose'),
  },
  ej1: {
    introduccion: P(
      `<p>Para pasar una frase a <strong>lenguaje algebraico</strong> se traduce por partes, de dentro afuera. «El doble de» multiplica <strong>todo</strong> lo que viene después: si es una suma o una resta, va entre paréntesis.</p>
        <p><strong>«El triple de la suma de x y 4»: la suma es x + 4, y el triple de todo eso es 3(x + 4).  «4 más el triple de x»: solo la x se multiplica, 4 + 3x.</strong></p>`,
      `<p>To turn a sentence into <strong>algebra</strong> you translate it in parts, from the inside out. “Twice” multiplies <strong>everything</strong> that comes after it: if that is a sum or a difference, it goes in brackets.</p>
        <p><strong>“Three times the sum of x and 4”: the sum is x + 4, and three times all of it is 3(x + 4).  “4 plus three times x”: only the x is multiplied, 4 + 3x.</strong></p>`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Cuando no se sabe un número, se le pone una <strong>letra</strong> y todo lo demás se escribe con ella: si hoy tengo x años, dentro de 5 años tendré <strong>x + 5</strong>; hace 5 años tenía <strong>x − 5</strong>. Lo que se repite en cada unidad se multiplica; lo que se paga una sola vez, se suma.</p>
        <p><strong>Un cuaderno cuesta x € y un lápiz 2 €. Tres cuadernos y un lápiz: 3x + 2.</strong></p>`,
      `<p>When you do not know a number, you give it a <strong>letter</strong> and write everything else with it: if I am x years old today, in 5 years I will be <strong>x + 5</strong>; 5 years ago I was <strong>x − 5</strong>. What repeats for each item is multiplied; what is paid only once is added.</p>
        <p><strong>A notebook costs €x and a pencil €2. Three notebooks and a pencil: 3x + 2.</strong></p>`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Una letra puede hacer <strong>tres trabajos</strong>. <strong>Incógnita</strong>: un valor que hay que hallar, porque solo uno hace cierta la ecuación (3x + 1 = 13, x = 4). <strong>Variable</strong> de una fórmula: un valor que cambia de un caso a otro (A = l², con l = 2, 3, 10…). <strong>Cualquier número</strong> en una identidad: la igualdad es cierta con todos los valores (x + x = 2x).</p>
        <p><strong>En 5x = 20 la x es una incógnita; en P = 4l es una variable; en 2(x + 1) = 2x + 2 es cualquier número.</strong></p>`,
      `<p>A letter can do <strong>three jobs</strong>. <strong>Unknown</strong>: a value you have to find, because only one makes the equation true (3x + 1 = 13, x = 4). <strong>Variable</strong> in a formula: a value that changes from case to case (A = l², with l = 2, 3, 10…). <strong>Any number</strong> in an identity: the equality is true with every value (x + x = 2x).</p>
        <p><strong>In 5x = 20 the x is an unknown; in P = 4l it is a variable; in 2(x + 1) = 2x + 2 it is any number.</strong></p>`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una <strong>fórmula</strong> dice cómo se calcula una cantidad a partir de otra. Si hay una parte fija y otra que depende de n, la fija se suma y la otra se multiplica por n. Para una figura, se escribe su fórmula de área o de perímetro con las medidas de sus lados.</p>
        <p><strong>Un parque de atracciones cobra 5 € de entrada y 2 € por atracción: P = 5 + 2n.  Un cuadrado de lado x tiene de área A = x².</strong></p>`,
      `<p>A <strong>formula</strong> says how to work out one quantity from another. If there is a fixed part and a part that depends on n, the fixed part is added and the other is multiplied by n. For a shape, you write its area or perimeter formula with the measures of its sides.</p>
        <p><strong>A theme park charges €5 to get in and €2 per ride: P = 5 + 2n.  A square with side x has area A = x².</strong></p>`,
    ),
  },
  pista: {
    'mult-solo-primero': P('El doble (o el triple…) multiplica toda la suma o la resta: ponla entre paréntesis.', 'Twice (or three times…) multiplies the whole sum or difference: put it in brackets.'),
    'mult-a-todo': P('Aquí solo se multiplica una parte: la otra se queda como está.', 'Only one part is multiplied here: the other stays as it is.'),
    'resta-al-reves': P('Fíjate en el orden: se resta la segunda cantidad a la primera.', 'Look at the order: the second amount is taken away from the first.'),
    'orden-al-reves': P('Fíjate en el orden: se resta lo segundo a lo primero.', 'Look at the order: the second thing is taken away from the first.'),
    'multiplicadores-cambiados': P('Cada número multiplica a la letra de su frase: no los cambies de sitio.', 'Each number multiplies the letter in its own phrase: do not swap them.'),
    'fraccion-de-todo': P('Solo se divide la letra, no el número que se suma.', 'Only the letter is divided, not the number that is added.'),
    'division-solo-ultimo': P('Se divide toda la suma: va entre paréntesis.', 'The whole sum is divided: it goes in brackets.'),
    'cuadrado-distribuido': P('El cuadrado de una suma no es la suma de los cuadrados: (a + b)² no es a² + b².', 'The square of a sum is not the sum of the squares: (a + b)² is not a² + b².'),
    'suma-al-cuadrado': P('Aquí se elevan al cuadrado los dos números por separado y después se suman.', 'Here you square the two numbers separately and then add them.'),
    'mult-al-cuadrado': P('Solo la letra está al cuadrado: el número que multiplica no.', 'Only the letter is squared: the number that multiplies is not.'),
    'mult-sin-cuadrado': P('Se eleva al cuadrado todo, también el número que multiplica.', 'Everything is squared, the number that multiplies too.'),
    'edad-al-reves': P('Dentro de unos años se tienen más años: se suma.', 'In some years you are older: add.'),
    'multiplica-en-vez-de-sumar': P('Los años que pasan se suman a la edad, no la multiplican.', 'The years that pass are added to the age; they do not multiply it.'),
    'suma-en-vez-de-restar': P('Aquí se quita: hay que restar.', 'Something is taken away here: you have to subtract.'),
    'edad-de-la-hija': P('Se pregunta por la edad de la madre: la madre tiene el doble, el triple… de la edad de la hija.', 'The question is about the mother’s age: the mother is twice, three times… as old as the girl.'),
    'sin-multiplicar': P('Hay varias unidades iguales: se multiplica por cuántas son.', 'There are several equal items: multiply by how many there are.'),
    'sin-duplicar': P('Un rectángulo tiene dos bases y dos alturas.', 'A rectangle has two bases and two heights.'),
    'perimetro-como-area': P('Perímetro y área no son lo mismo: el perímetro suma los lados; el área multiplica base por altura.', 'Perimeter and area are not the same: the perimeter adds the sides; the area multiplies base by height.'),
    'sin-sumar-los-saltos': P('Cada número es mayor que el menor: hay que sumar lo que le falta a cada uno.', 'Each number is bigger than the smallest: you have to add what each one has extra.'),
    'paso-de-uno': P('Los pares (y los impares) consecutivos van de dos en dos.', 'Consecutive even (or odd) numbers go up in twos.'),
    'descuento-solo-una': P('El descuento es en cada camiseta: se multiplica todo el precio rebajado.', 'The discount is on each T-shirt: the whole reduced price is multiplied.'),
    'parte-fija-por-n': P('La parte fija se paga una vez; lo que se multiplica por n es lo que se paga en cada unidad.', 'The fixed part is paid once; what is multiplied by n is what is paid for each unit.'),
    'sin-parte-fija': P('Falta la parte fija, que se paga aunque n sea pequeño.', 'The fixed part is missing; it is paid anyway.'),
    'fija-dentro': P('La parte fija no se multiplica por n.', 'The fixed part is not multiplied by n.'),
    'cuadrado-por-dos': P('Elevar al cuadrado no es multiplicar por 2: es multiplicar el número por sí mismo.', 'Squaring is not multiplying by 2: it is multiplying the number by itself.'),
    'cuadrado-de-cada-termino': P('El cuadrado de una suma no es la suma de los cuadrados: falta el doble producto.', 'The square of a sum is not the sum of the squares: the double product is missing.'),
    'cuadrado-solo-de-x': P('El cuadrado es de todo el lado, no solo de la letra.', 'The square is of the whole side, not just of the letter.'),
    'perimetro-por-dos': P('Un cuadrado tiene cuatro lados.', 'A square has four sides.'),
    'cuatro-solo-al-primero': P('Los cuatro lados valen lo mismo: se multiplica todo el lado por 4.', 'The four sides are equal: multiply the whole side by 4.'),
    'x-cuadrado-mas-k': P('La altura es x + k, y toda ella se multiplica por la base.', 'The height is x + k, and all of it is multiplied by the base.'),
    'area-como-perimetro': P('Eso es el perímetro: el área multiplica el lado por sí mismo.', 'That is the perimeter: the area multiplies the side by itself.'),
    'area-como-suma': P('El área no suma los lados: multiplica la base por la altura.', 'The area does not add the sides: it multiplies the base by the height.'),
    'incognita-como-variable': P('En una ecuación, solo un valor de la letra la hace cierta: es una incógnita.', 'In an equation only one value of the letter makes it true: it is an unknown.'),
    'incognita-como-numero': P('No vale cualquier número: solo uno hace cierta la igualdad.', 'Not every number works: only one makes the equality true.'),
    'variable-como-incognita': P('En una fórmula no se busca un valor: la letra toma el valor de cada caso.', 'In a formula you are not looking for one value: the letter takes the value of each case.'),
    'variable-como-numero': P('Es una fórmula: la letra cambia de un caso a otro.', 'It is a formula: the letter changes from case to case.'),
    'numero-como-incognita': P('Esta igualdad es cierta con todos los valores: no hay que hallar ninguno.', 'This equality is true with every value: there is nothing to find.'),
    'numero-como-variable': P('No es una fórmula de un contexto: es una igualdad cierta con cualquier número.', 'It is not a formula for a context: it is an equality true with any number.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
export function feedbackEleccion(elegida, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.eligio)}: ${cuenta(tt(ROL[elegida]))}.</p>${pista}${explicacion}`;
}
