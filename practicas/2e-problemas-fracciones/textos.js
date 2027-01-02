// Textos propios de «Problemas con fracciones y decimales», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en
// `api.t`. Producto con «·», división con «:», coma decimal en español y punto en inglés. Las explicaciones («No lo sé» y
// feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con «La respuesta es …».

import { decimal, aTexto } from '../_comun/decimales.js';
import {
  cantidades1, respuestaEj1, respuestaEj2, respuestaEj3, cuentaCambio, cuentaPeso, cuentaTrozos, ARTICULOS, PRODUCTOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(P('La respuesta es', 'The answer is'))} ${cuenta(texto)}.</p>`;
export const frac = (a, b) => `<span class="frac-mini"><sup>${a}</sup>⁄<sub>${b}</sub></span>`;
const dec = (m, k, idioma) => aTexto(decimal(m, k), idioma);
const cent = (c, idioma) => dec(c, 2, idioma);
const euros = (c, idioma) => (idioma === 'en' ? `€${cent(c, 'en')}` : `${cent(c, 'es')} €`);
const metros = (cm, idioma) => `${aTexto(decimal(cm, 2).normalizar(), idioma)} m`;
const kilos = (g, idioma) => `${aTexto(decimal(g, 3).normalizar(), idioma)} kg`;

/** «240 €», «360 litros»… según el contexto. */
export function cantidad(ctx, n, idioma) {
  switch (ctx) {
    case 'dinero': return idioma === 'en' ? `€${n}` : `${n} €`;
    case 'litros': return `${n} ${idioma === 'en' ? 'litres' : 'litros'}`;
    case 'paginas': return `${n} ${idioma === 'en' ? 'pages' : 'páginas'}`;
    case 'km': return `${n} km`;
    default: return `${n} ${idioma === 'en' ? 'students' : 'alumnos'}`;
  }
}
export const UNIDAD = {
  dinero: P('€', '€'), litros: P('litros', 'litres'), paginas: P('páginas', 'pages'), km: P('km', 'km'), personas: P('alumnos', 'students'),
  trozos: P('trozos', 'pieces'),
};

export const TX = {
  ejercicios: [
    { nombre: P('Fracción de, de una fracción y del resto', 'Fraction of, of a fraction and of the rest'), detalle: P('Calcula la parte con la barra', 'Find the part with the bar') },
    { nombre: P('El total a partir de una parte', 'The whole from a part'), detalle: P('Si conoces la parte, halla el total', 'If you know the part, find the whole') },
    { nombre: P('Varios pasos con decimales', 'Multi-step problems with decimals'), detalle: P('Dinero, medidas y respuestas con sentido', 'Money, measures and sensible answers') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Resultado', 'Result'),
  },
  ej1: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Para hallar <strong>${frac(3, 4)} de una cantidad</strong>, divide la cantidad en 4 partes iguales (<strong>: 4</strong>) y toma 3 (<strong>· 3</strong>).</p>
        <p><strong>${frac(3, 4)} de 80 € → 80 : 4 = 20 → 20 · 3 = 60 €</strong></p>
        <p>«De lo que queda» es otra cantidad: primero calcula lo que queda y después aplica la segunda fracción a eso, no al total.</p>`,
      `<h2>How it works</h2>
        <p>To find <strong>${frac(3, 4)} of an amount</strong>, split the amount into 4 equal parts (<strong>: 4</strong>) and take 3 (<strong>· 3</strong>).</p>
        <p><strong>${frac(3, 4)} of €80 → 80 : 4 = 20 → 20 · 3 = €60</strong></p>
        <p>«Of what is left» is another amount: first find what is left and then apply the second fraction to that, not to the whole.</p>`,
    ),
    pregunta: P('Resuelve el problema. Escribe solo el número.', 'Solve the problem. Write only the number.'),
  },
  ej2: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Si conoces lo que vale una parte, divídela entre el <strong>numerador</strong> para saber cuánto vale <strong>una</strong> parte y multiplica por el <strong>denominador</strong> para hallar el total.</p>
        <p><strong>${frac(3, 4)} del total son 60 € → 60 : 3 = 20 → 20 · 4 = 80 €</strong></p>
        <p>Si se gasta ${frac(1, 4)} y quedan 60 €, quedan ${frac(3, 4)} del total (4 − 1 = 3 partes).</p>`,
      `<h2>How it works</h2>
        <p>If you know what a part is worth, divide it by the <strong>numerator</strong> to find what <strong>one</strong> part is worth and multiply by the <strong>denominator</strong> to find the whole.</p>
        <p><strong>${frac(3, 4)} of the whole is €60 → 60 : 3 = 20 → 20 · 4 = €80</strong></p>
        <p>If ${frac(1, 4)} is spent and €60 is left, ${frac(3, 4)} of the whole is left (4 − 1 = 3 parts).</p>`,
    ),
    pregunta: P('Halla el total. Escribe solo el número.', 'Find the whole. Write only the number.'),
  },
  ej3: {
    introduccion: P(
      `<h2>Cómo se hace</h2>
        <p>Calcula paso a paso y, al final, da una respuesta que tenga sentido: en dinero, <strong>a los céntimos</strong> (2 cifras decimales, redondeando la tercera); si cuentas trozos, solo los <strong>enteros</strong>.</p>
        <p><strong>0,350 kg a 7,40 € el kilo → 7,40 · 0,35 = 2,59 €</strong></p>
        <p><strong>3 m en trozos de 0,8 m → 3 : 0,8 = 3,75 → 3 trozos enteros</strong></p>`,
      `<h2>How it works</h2>
        <p>Work step by step and give an answer that makes sense: with money, <strong>to the cent</strong> (2 decimal places, rounding the third); if you count pieces, only <strong>whole</strong> ones.</p>
        <p><strong>0.350 kg at €7.40 a kilo → 7.40 · 0.35 = €2.59</strong></p>
        <p><strong>3 m cut into pieces of 0.8 m → 3 : 0.8 = 3.75 → 3 whole pieces</strong></p>`,
    ),
    pregunta: P('Resuelve el problema. Escribe solo el número.', 'Solve the problem. Write only the number.'),
  },
  pista: {
    'calcula-lo-que-queda': P('Se pide la parte, no lo que queda.', 'The part is asked for, not what is left.'),
    'divide-sin-multiplicar': P('Después de dividir entre el denominador, hay que multiplicar por el numerador.', 'After dividing by the denominator you must multiply by the numerator.'),
    'fraccion-al-reves': P('Mira cuál es el numerador y cuál el denominador: has usado la fracción al revés.', 'Check which is the numerator and which the denominator: you used the fraction upside down.'),
    'solo-primer-paso': P('Aún falta un paso: la segunda fracción se aplica a la parte que ya has calculado.', 'One step is missing: the second fraction is applied to the part you have already found.'),
    'fraccion-del-total': P('La segunda fracción no es del total, sino de la parte anterior.', 'The second fraction is not of the whole but of the previous part.'),
    'olvida-numeradores': P('Dividir entre los denominadores no basta: hay que multiplicar también por los numeradores.', 'Dividing by the denominators is not enough: you must multiply by the numerators too.'),
    'queda-en-vez-de-parte': P('Relee la pregunta: te piden otra cantidad.', 'Read the question again: another amount is asked for.'),
    'total-en-vez-de-resto': P('Esa es la cantidad de antes: aún hay que aplicar la segunda fracción.', 'That is the amount before: the second fraction still has to be applied.'),
    'fraccion-de-la-parte': P('La cantidad que te dan ya es la parte: no hay que calcular su fracción.', 'The amount you are given already is the part: you do not take a fraction of it.'),
    'multiplica-por-denominador': P('Antes de multiplicar por el denominador, divide la parte entre el numerador.', 'Before multiplying by the denominator, divide the part by the numerator.'),
    'suma-la-fraccion-al-resto': P('Lo que queda es una parte del total: no se le suma nada.', 'What is left is a part of the whole: you do not add anything to it.'),
    'olvida-lo-que-queda': P('Lo que queda no es 1 parte: son (denominador − numerador) partes.', 'What is left is not 1 part: it is (denominator − numerator) parts.'),
    'divide-solo-entre-lo-que-queda': P('Eso es lo que vale una parte: falta multiplicar por el denominador.', 'That is what one part is worth: you still have to multiply by the denominator.'),
    'olvida-un-articulo': P('Cuenta los dos artículos que compra.', 'Count both items that are bought.'),
    'da-el-gasto': P('Eso es lo que cuesta; lo que devuelven es lo que falta hasta el billete.', 'That is the cost; the change is what is missing up to the note.'),
    'coma-corrida': P('Revisa dónde queda la coma: el resultado no puede ser 10 veces mayor ni menor.', 'Check where the decimal point goes: the result cannot be 10 times bigger or smaller.'),
    'no-redondea': P('En dinero no hay fracciones de céntimo: redondea a 2 cifras decimales.', 'With money there are no fractions of a cent: round to 2 decimal places.'),
    'redondea-truncando': P('Redondear no es cortar: si la cifra siguiente es 5 o más, sube la anterior.', 'Rounding is not cutting: if the next digit is 5 or more, round up.'),
    'redondea-al-alza': P('Un trozo incompleto no cuenta: solo los trozos enteros.', 'An incomplete piece does not count: only whole pieces.'),
    'redondea-al-mas-cercano': P('Un trozo incompleto no cuenta, aunque casi llegue: solo los enteros.', 'An incomplete piece does not count, even if it is almost complete: only whole ones.'),
    'cociente-con-decimales': P('Los trozos se cuentan enteros: no hay «medios trozos».', 'Pieces are counted whole: there are no “half pieces”.'),
  },
};

export const pistaDe = error => TX.pista[error] ?? null;

// --- Enunciados ------------------------------------------------------------------------------

const ENUN1 = {
  dinero: {
    de: { es: (T, F) => `Marta tiene ${T} ahorrados y gasta ${F} de ese dinero en un regalo. ¿Cuántos euros gasta?`, en: (T, F) => `Marta has saved ${T} and spends ${F} of it on a present. How many euros does she spend?` },
    dede: { es: (T, F, G) => `Marta tiene ${T} ahorrados. Gasta ${F} en ropa y ${G} de lo que gasta en ropa es para una chaqueta. ¿Cuántos euros cuesta la chaqueta?`, en: (T, F, G) => `Marta has saved ${T}. She spends ${F} of it on clothes and ${G} of what she spends on clothes is for a jacket. How many euros does the jacket cost?` },
    resto: {
      es: (T, F, G, ask) => `Marta tiene ${T}. Gasta ${F} en un regalo y, de lo que le queda, ${G} en comida. ${ask === 'final' ? '¿Cuántos euros le quedan al final?' : '¿Cuántos euros gasta en comida?'}`,
      en: (T, F, G, ask) => `Marta has ${T}. She spends ${F} on a present and, of what is left, ${G} on food. ${ask === 'final' ? 'How many euros does she have left at the end?' : 'How many euros does she spend on food?'}`,
    },
  },
  litros: {
    de: { es: (T, F) => `Un depósito contiene ${T} de agua y se usan ${F} de su contenido. ¿Cuántos litros se usan?`, en: (T, F) => `A tank holds ${T} of water and ${F} of it is used. How many litres are used?` },
    dede: { es: (T, F, G) => `Un depósito contiene ${T} de agua. ${F} del contenido es agua de lluvia y ${G} de esa agua de lluvia está filtrada. ¿Cuántos litros de agua filtrada hay?`, en: (T, F, G) => `A tank holds ${T} of water. ${F} of it is rainwater and ${G} of that rainwater is filtered. How many litres of filtered water are there?` },
    resto: {
      es: (T, F, G, ask) => `De un depósito de ${T} se gasta ${F} por la mañana y, de lo que queda, ${G} por la tarde. ${ask === 'final' ? '¿Cuántos litros quedan al final?' : '¿Cuántos litros se gastan por la tarde?'}`,
      en: (T, F, G, ask) => `From a tank of ${T}, ${F} is used in the morning and, of what is left, ${G} in the afternoon. ${ask === 'final' ? 'How many litres are left at the end?' : 'How many litres are used in the afternoon?'}`,
    },
  },
  paginas: {
    de: { es: (T, F) => `Un libro tiene ${T} y Hugo ha leído ${F} del libro. ¿Cuántas páginas ha leído?`, en: (T, F) => `A book has ${T} and Hugo has read ${F} of it. How many pages has he read?` },
    dede: { es: (T, F, G) => `Un libro tiene ${T}. ${F} del libro son de cuentos y ${G} de esos cuentos son de misterio. ¿Cuántas páginas son de misterio?`, en: (T, F, G) => `A book has ${T}. ${F} of the book is stories and ${G} of those stories are mysteries. How many pages are mysteries?` },
    resto: {
      es: (T, F, G, ask) => `Lucía lee ${F} de un libro de ${T} el sábado y, de lo que le queda, ${G} el domingo. ${ask === 'final' ? '¿Cuántas páginas le quedan por leer?' : '¿Cuántas páginas lee el domingo?'}`,
      en: (T, F, G, ask) => `Lucía reads ${F} of a book of ${T} on Saturday and, of what is left, ${G} on Sunday. ${ask === 'final' ? 'How many pages does she still have to read?' : 'How many pages does she read on Sunday?'}`,
    },
  },
  km: {
    de: { es: (T, F) => `Una ruta ciclista mide ${T} y Pablo ha recorrido ${F} de la ruta. ¿Cuántos kilómetros ha recorrido?`, en: (T, F) => `A cycling route is ${T} long and Pablo has ridden ${F} of it. How many kilometres has he ridden?` },
    dede: { es: (T, F, G) => `Una ruta mide ${T}. ${F} de la ruta es de montaña y ${G} de la parte de montaña es de subida. ¿Cuántos kilómetros son de subida?`, en: (T, F, G) => `A route is ${T} long. ${F} of the route is in the mountains and ${G} of the mountain part is uphill. How many kilometres are uphill?` },
    resto: {
      es: (T, F, G, ask) => `Pablo recorre ${F} de una ruta de ${T} por la mañana y, de lo que le queda, ${G} por la tarde. ${ask === 'final' ? '¿Cuántos kilómetros le quedan al acabar la tarde?' : '¿Cuántos kilómetros recorre por la tarde?'}`,
      en: (T, F, G, ask) => `Pablo rides ${F} of a ${T} route in the morning and, of what is left, ${G} in the afternoon. ${ask === 'final' ? 'How many kilometres are left when the afternoon ends?' : 'How many kilometres does he ride in the afternoon?'}`,
    },
  },
  personas: {
    de: { es: (T, F) => `En un instituto hay ${T} y ${F} de ellos van en autobús. ¿Cuántos alumnos van en autobús?`, en: (T, F) => `A school has ${T} and ${F} of them go by bus. How many students go by bus?` },
    dede: { es: (T, F, G) => `En un instituto hay ${T}. ${F} de ellos van a una excursión y ${G} de los que van a la excursión son de 2.º. ¿Cuántos alumnos de 2.º van?`, en: (T, F, G) => `A school has ${T}. ${F} of them go on a trip and ${G} of those who go on the trip are in year 8. How many year 8 students go?` },
    resto: {
      es: (T, F, G, ask) => `De los ${T} de un instituto, ${F} se apuntan a la primera visita y, de los que quedan, ${G} a la segunda. ${ask === 'final' ? '¿Cuántos alumnos no van a ninguna?' : '¿Cuántos alumnos van a la segunda visita?'}`,
      en: (T, F, G, ask) => `Of the ${T} of a school, ${F} sign up for the first visit and, of those left, ${G} for the second. ${ask === 'final' ? 'How many students go to neither?' : 'How many students go to the second visit?'}`,
    },
  },
};

export function enunciado1(it, idioma) {
  const T = cantidad(it.ctx, it.T, idioma);
  const F = frac(it.a, it.b);
  const G = it.c ? frac(it.c, it.d) : '';
  return ENUN1[it.ctx][it.tipo][idioma](T, F, G, it.ask);
}

const ENUN2 = {
  dinero: {
    parte: { es: (V, F) => `Marta gasta ${F} de sus ahorros en un regalo y le cuesta ${V}. ¿Cuántos euros tenía ahorrados?`, en: (V, F) => `Marta spends ${F} of her savings on a present and it costs ${V}. How many euros had she saved?` },
    queda: { es: (V, F) => `Marta gasta ${F} de sus ahorros y le quedan ${V}. ¿Cuántos euros tenía al principio?`, en: (V, F) => `Marta spends ${F} of her savings and has ${V} left. How many euros did she have at the start?` },
  },
  litros: {
    parte: { es: (V, F) => `Se han gastado ${V} de un depósito, que son ${F} de su capacidad. ¿Cuántos litros caben en el depósito?`, en: (V, F) => `${V} have been used from a tank, which is ${F} of its capacity. How many litres does the tank hold?` },
    queda: { es: (V, F) => `De un depósito lleno se gastan ${F} y quedan ${V}. ¿Cuántos litros caben en el depósito?`, en: (V, F) => `${F} of a full tank is used and ${V} are left. How many litres does the tank hold?` },
  },
  paginas: {
    parte: { es: (V, F) => `Hugo ha leído ${V}, que son ${F} de un libro. ¿Cuántas páginas tiene el libro?`, en: (V, F) => `Hugo has read ${V}, which is ${F} of a book. How many pages does the book have?` },
    queda: { es: (V, F) => `Hugo ha leído ${F} de un libro y le quedan ${V} por leer. ¿Cuántas páginas tiene el libro?`, en: (V, F) => `Hugo has read ${F} of a book and has ${V} left to read. How many pages does the book have?` },
  },
  km: {
    parte: { es: (V, F) => `Pablo ha recorrido ${V}, que son ${F} de una ruta. ¿Cuántos kilómetros mide la ruta?`, en: (V, F) => `Pablo has ridden ${V}, which is ${F} of a route. How many kilometres long is the route?` },
    queda: { es: (V, F) => `Pablo ha recorrido ${F} de una ruta y le quedan ${V}. ¿Cuántos kilómetros mide la ruta?`, en: (V, F) => `Pablo has ridden ${F} of a route and has ${V} left. How many kilometres long is the route?` },
  },
  personas: {
    parte: { es: (V, F) => `En un instituto, ${V} van en autobús, que son ${F} de todos los alumnos. ¿Cuántos alumnos tiene el instituto?`, en: (V, F) => `In a school, ${V} go by bus, which is ${F} of all the students. How many students does the school have?` },
    queda: { es: (V, F) => `De los alumnos de un instituto, ${F} van de excursión y se quedan ${V} en clase. ¿Cuántos alumnos tiene el instituto?`, en: (V, F) => `Of the students in a school, ${F} go on a trip and ${V} stay in class. How many students does the school have?` },
  },
};

export function enunciado2(it, idioma) {
  return ENUN2[it.ctx][it.tipo][idioma](cantidad(it.ctx, it.v, idioma), frac(it.a, it.b));
}

const ART = {
  cuadernos: P('cuadernos', 'notebooks'), boligrafos: P('bolígrafos', 'pens'), rotuladores: P('rotuladores', 'markers'),
  lapices: P('lápices', 'pencils'), bocadillos: P('bocadillos', 'sandwiches'), zumos: P('zumos', 'juices'), yogures: P('yogures', 'yoghurts'),
};
const PROD = {
  manzanas: P('manzanas', 'apples'), patatas: P('patatas', 'potatoes'), queso: P('queso', 'cheese'), jamon: P('jamón', 'ham'), merluza: P('merluza', 'hake'),
};
const CORTE = {
  cinta: { es: 'Una cinta', en: 'A ribbon' }, cuerda: { es: 'Una cuerda', en: 'A rope' }, tabla: { es: 'Una tabla', en: 'A board' },
};

export function enunciado3(it, idioma) {
  if (it.tipo === 'cambio') {
    const A = ART[ARTICULOS[it.o1].id][idioma], B = ART[ARTICULOS[it.o2].id][idioma];
    return idioma === 'en'
      ? `Lucía buys ${it.n1} ${A} at ${euros(it.p1, 'en')} each and ${it.n2} ${B} at ${euros(it.p2, 'en')} each. She pays with a ${euros(it.pago * 100, 'en').replace('.00', '')} note. How much change does she get?`
      : `Lucía compra ${it.n1} ${A} a ${euros(it.p1, 'es')} cada uno y ${it.n2} ${B} a ${euros(it.p2, 'es')} cada uno. Paga con un billete de ${it.pago} €. ¿Cuánto le devuelven?`;
  }
  if (it.tipo === 'peso') {
    const prod = PROD[PRODUCTOS[it.prod].id][idioma];
    return idioma === 'en'
      ? `Hugo buys ${kilos(it.q, 'en')} of ${prod} at ${euros(it.p, 'en')} a kilo. How much does he pay? (You pay in euros and cents.)`
      : `Hugo compra ${kilos(it.q, 'es')} de ${prod} a ${euros(it.p, 'es')} el kilo. ¿Cuánto paga? (Se paga en euros y céntimos.)`;
  }
  const obj = CORTE[['cinta', 'cuerda', 'tabla'][it.obj]][idioma];
  return idioma === 'en'
    ? `${obj} ${metros(it.L, 'en')} long is cut into pieces ${metros(it.l, 'en')} long. How many whole pieces do you get?`
    : `${obj} de ${metros(it.L, 'es')} se corta en trozos de ${metros(it.l, 'es')}. ¿Cuántos trozos enteros se obtienen?`;
}

export const unidadEj = (ejercicio, it) => (ejercicio === 3 ? (it.tipo === 'trozos' ? UNIDAD.trozos : UNIDAD.dinero) : UNIDAD[it.ctx]);

// --- La barra del reparto (SVG generado desde los datos del ítem) -----------------------------

const colorTexto = '#0f172a';
const sombreada = n => (n === 1 ? 'sombreada' : 'sombreadas');

function filaBarra(y, partes, sombreadas, etiqueta, titulo) {
  const ancho = 340;
  const w = ancho / partes;
  let s = `<text x="10" y="${y + 12}" font-size="12" fill="${colorTexto}">${titulo}</text>`;
  for (let i = 0; i < partes; i++) {
    const marcada = sombreadas.includes(i);
    s += `<rect x="${(10 + i * w).toFixed(2)}" y="${y + 18}" width="${w.toFixed(2)}" height="34" fill="${marcada ? '#93c5fd' : '#ffffff'}" stroke="#1d4ed8" stroke-width="1.5"/>`;
    if (etiqueta !== null) s += `<text x="${(10 + i * w + w / 2).toFixed(2)}" y="${y + 40}" font-size="12" text-anchor="middle" fill="${colorTexto}">${etiqueta}</text>`;
  }
  return s;
}
const rango = (desde, n) => Array.from({ length: n }, (_, i) => desde + i);

/** { filas: [{ partes, sombreadas, etiqueta, titulo }], alt } para el ítem del ejercicio 1 o 2; sin números en el texto alternativo. */
export function barraDe(ejercicio, it, idioma) {
  const es = idioma === 'es';
  let filas, alt;
  if (ejercicio === 1) {
    const q = cantidades1(it);
    const unaParte = it.T / it.b;
    filas = [{ partes: it.b, sombreadas: rango(0, it.a), etiqueta: unaParte, titulo: es ? `Total: ${it.T}` : `Whole: ${it.T}` }];
    alt = es ? `Barra dividida en ${it.b} partes iguales con ${it.a} ${sombreada(it.a)}` : `Bar split into ${it.b} equal parts with ${it.a} shaded`;
    if (it.tipo !== 'de') {
      const baseY = it.tipo === 'dede' ? q.X : q.R;
      const titulo = it.tipo === 'dede' ? (es ? `La primera parte: ${q.X}` : `The first part: ${q.X}`) : (es ? `Lo que queda: ${q.R}` : `What is left: ${q.R}`);
      filas.push({ partes: it.d, sombreadas: rango(0, it.c), etiqueta: baseY / it.d, titulo });
      alt += es ? `; debajo, otra barra dividida en ${it.d} partes iguales con ${it.c} ${sombreada(it.c)}` : `; below, another bar split into ${it.d} equal parts with ${it.c} shaded`;
    }
  } else {
    const parteConocida = it.tipo === 'parte' ? it.a : it.b - it.a;
    const unaParte = it.v / parteConocida;
    const sombreadas = it.tipo === 'parte' ? rango(0, it.a) : rango(it.a, it.b - it.a);
    filas = [{ partes: it.b, sombreadas, etiqueta: unaParte, titulo: es ? 'Lo que se conoce, sombreado' : 'What is known, shaded' }];
    alt = es ? `Barra dividida en ${it.b} partes iguales con ${parteConocida} ${sombreada(parteConocida)}` : `Bar split into ${it.b} equal parts with ${parteConocida} shaded`;
  }
  return { filas, alt };
}

export function barraSVG(ejercicio, it, idioma) {
  const { filas, alt } = barraDe(ejercicio, it, idioma);
  const alto = 8 + filas.length * 62;
  const cuerpo = filas.map((f, i) => filaBarra(8 + i * 62, f.partes, f.sombreadas, f.etiqueta, f.titulo)).join('');
  return `<svg class="barra-problema" viewBox="0 0 360 ${alto}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${cuerpo}</svg>`;
}

// --- Explicaciones -----------------------------------------------------------------------------

const con = (ctx, n, idioma) => cantidad(ctx, n, idioma);

/** «se toma 1» / «se toman 3». */
const seToman = n => (n === 1 ? 'se toma 1' : `se toman ${n}`);

export function explica1(it, { tt, idioma }) {
  const { T, a, b, c, d } = it;
  const q = cantidades1(it);
  const fin = con(it.ctx, respuestaEj1(it), idioma);
  const F = frac(a, b);
  const G = c ? frac(c, d) : '';
  const pasos = [];
  pasos.push(cuenta(`${T} : ${b} = ${T / b}`), cuenta(`${T / b} · ${a} = ${q.X}`));
  let intro = `${tt(P(`${F} del total: se divide en ${b} partes iguales y ${seToman(a)}.`, `${F} of the whole: split it into ${b} equal parts and take ${a}.`))}`;
  if (it.tipo === 'dede') {
    pasos.push(cuenta(`${q.X} : ${d} = ${q.X / d}`), cuenta(`${q.X / d} · ${c} = ${q.Y}`));
    intro += ' ' + tt(P(`Luego ${G} de esa parte (${q.X}): se divide en ${d} y ${seToman(c)}.`, `Then ${G} of that part (${q.X}): split it into ${d} and take ${c}.`));
  } else if (it.tipo === 'resto') {
    pasos.push(cuenta(`${T} − ${q.X} = ${q.R}`), cuenta(`${q.R} : ${d} = ${q.R / d}`), cuenta(`${q.R / d} · ${c} = ${q.Y}`));
    intro += ' ' + tt(P(`Lo que queda es ${T} − ${q.X} = ${q.R}; ${G} se calcula sobre eso, no sobre el total.`, `What is left is ${T} − ${q.X} = ${q.R}; ${G} is taken of that, not of the whole.`));
    if (it.ask === 'final') pasos.push(cuenta(`${q.R} − ${q.Y} = ${q.F}`));
  }
  return `<p>${intro}</p>${lista(pasos)}${final(tt, fin)}`;
}

export function explica2(it, { tt, idioma }) {
  const { a, b, v } = it;
  const T = respuestaEj2(it);
  const fin = con(it.ctx, T, idioma);
  if (it.tipo === 'parte') {
    const p = v / a;
    return `<p>${tt(P(`${v} es ${frac(a, b)} del total, o sea ${a} partes de ${b}. Una parte vale ${v} : ${a}.`, `${v} is ${frac(a, b)} of the whole, that is ${a} parts out of ${b}. One part is worth ${v} : ${a}.`))}</p>${lista([cuenta(`${v} : ${a} = ${p}`), cuenta(`${p} · ${b} = ${T}`)])}${final(tt, fin)}`;
  }
  const r = b - a;
  const p = v / r;
  const uno = r === 1;
  return `<p>${tt(P(`Sin ${frac(a, b)} del total, ${uno ? 'queda' : 'quedan'} ${b} − ${a} = ${r} ${uno ? 'parte' : 'partes'} de ${b}, y ${uno ? 'vale' : 'valen'} ${v}. Una parte vale ${v} : ${r}.`, `Without ${frac(a, b)} of the whole, ${b} − ${a} = ${r} ${uno ? 'part' : 'parts'} out of ${b} ${uno ? 'is' : 'are'} left, and ${uno ? 'it is' : 'they are'} worth ${v}. One part is worth ${v} : ${r}.`))}</p>${lista([cuenta(`${b} − ${a} = ${r}`), cuenta(`${v} : ${r} = ${p}`), cuenta(`${p} · ${b} = ${T}`)])}${final(tt, fin)}`;
}

export const respuestaTexto3 = (it, idioma) => {
  const r = respuestaEj3(it);
  return it.tipo === 'trozos' ? `${aTexto(r, idioma)}` : euros(r.m, idioma);
};

export function explica3(it, { tt, idioma }) {
  const fin = it.tipo === 'trozos' ? `${aTexto(respuestaEj3(it), idioma)} ${tt(UNIDAD.trozos)}` : respuestaTexto3(it, idioma);
  if (it.tipo === 'cambio') {
    const { gasto, cambio } = cuentaCambio(it);
    const A = ART[ARTICULOS[it.o1].id][idioma], B = ART[ARTICULOS[it.o2].id][idioma];
    return `<p>${tt(P('Primero, lo que cuesta cada compra; después, el total, y el cambio es lo que falta hasta el billete.', 'First, what each purchase costs; then the total, and the change is what is missing up to the note.'))}</p>${lista([
      cuenta(`${it.n1} · ${cent(it.p1, idioma)} = ${cent(it.n1 * it.p1, idioma)} (${A})`),
      cuenta(`${it.n2} · ${cent(it.p2, idioma)} = ${cent(it.n2 * it.p2, idioma)} (${B})`),
      cuenta(`${cent(it.n1 * it.p1, idioma)} + ${cent(it.n2 * it.p2, idioma)} = ${cent(gasto, idioma)}`),
      cuenta(`${it.pago} − ${cent(gasto, idioma)} = ${cent(cambio, idioma)}`),
    ])}${final(tt, fin)}`;
  }
  if (it.tipo === 'peso') {
    const c = cuentaPeso(it);
    const bruto = aTexto(decimal(c.bruto, 5).normalizar(), idioma);
    return `<p>${tt(P('El precio es el del kilo por los kilos comprados. Como se paga en euros y céntimos, se redondea a 2 cifras decimales.', 'The price is the price per kilo times the kilos bought. Since you pay in euros and cents, round to 2 decimal places.'))}</p>${lista([
      cuenta(`${cent(it.p, idioma)} · ${aTexto(decimal(it.q, 3).normalizar(), idioma)} = ${bruto}`),
      cuenta(`${bruto} ≈ ${cent(c.redondeado, idioma)}`),
    ])}${final(tt, fin)}`;
  }
  const { enteros, resto } = cuentaTrozos(it);
  const q = decimal(Math.floor((it.L * 100) / it.l), 2);
  return `<p>${tt(P('Se divide la longitud entre lo que mide cada trozo y solo cuentan los trozos enteros.', 'Divide the length by the length of each piece; only whole pieces count.'))}</p>${lista([
    cuenta(`${metros(it.L, idioma)} : ${metros(it.l, idioma)} = ${aTexto(q.normalizar(), idioma)}${(it.L * 100) % it.l ? '…' : ''}`),
    cuenta(`${enteros} · ${metros(it.l, idioma)} = ${metros(enteros * it.l, idioma)}`),
    cuenta(`${tt(P('Sobran', 'Left over'))} ${metros(resto, idioma)} (${tt(P('no llega para otro trozo', 'not enough for another piece'))})`),
  ])}${final(tt, fin)}`;
}

// --- El feedback de un fallo ---------------------------------------------------------------------

export function feedback(suya, explicacion, { tt }, error = null, figura = '') {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${figura}${explicacion}`;
}
