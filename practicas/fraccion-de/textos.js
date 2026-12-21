// «La fracción de una cantidad»: textos propios, siempre { es, en }. Las frases de cada
// contexto se construyen con los números del ítem; la fracción se pinta con raya
// (`htmlFraccion`), nunca con barra. Producto con «·», división con «:».
//
// Vocabulario de la unidad 4: la palabra no matemática que decide la respuesta lleva su
// aclaración entre paréntesis en el texto inglés (tank (depósito), felt-tip pens
// (rotuladores)…). Las fracciones de los enunciados en inglés se pintan con raya y se leen
// con ordinales («three fifths») en la introducción.

import { fraccion, htmlFraccion } from '../_comun/fracciones.js';
import { CONTEXTOS, ESCENARIOS, F, fraccionQueda, barraResto, aplicaALoQueQueda } from './logica.js';

const fr = (n, d) => htmlFraccion(fraccion(n, d));
const frItem = x => fr(x.n, x.d);
const cuenta = c => `<span class="cuenta">${c}</span>`;
/** Singular cuando `m` es 1 (reabierta del 30-10: «1 partes», «1 litros»). */
const partes = (m, es) => (m === 1 ? (es ? 'parte' : 'part') : (es ? 'partes' : 'parts'));
const singular = (palabra, m) => (m === 1 ? palabra.slice(0, -1) : palabra);

/** «T : d · n = r» (o «T : d = r» si el numerador es 1), para el paso a paso. */
export const cuentaDe = (total, n, d) => (n === 1 ? `${total} : ${d} = ${total / d}` : `${total} : ${d} · ${n} = ${(total / d) * n}`);

// ─── Ejercicio 2: los contextos ────────────────────────────────────────────────

/** Texto y pregunta de cada contexto del ejercicio 2, en los dos idiomas (T = total, F = la fracción en HTML). */
export const FRASES = {
  deposito: {
    es: { texto: (T, F) => `Un depósito de coche tiene ${T} litros de capacidad y está lleno hasta ${F} de su capacidad.`, pregunta: () => '¿Cuántos litros hay en el depósito?' },
    en: { texto: (T, F) => `A car tank (depósito) holds ${T} litres. It is ${F} full.`, pregunta: () => 'How many litres are in the tank?' },
  },
  garrafa: {
    // «Hemos usado», no «se han usado»: con 1/4 se leía «se han usado un cuarto» (revisión de la app, 21-12-2026).
    es: { texto: (T, F) => `Una garrafa tiene ${T} litros de agua y hemos usado ${F} de esa agua.`, pregunta: () => '¿Cuántos litros hemos usado?' },
    en: { texto: (T, F) => `A large water container (garrafa) has ${T} litres of water and ${F} of the water has been used.`, pregunta: () => 'How many litres have been used?' },
  },
  botella: {
    es: { texto: (T, F) => `Una botella de ${T} mililitros está llena hasta ${F} de su capacidad.`, pregunta: () => '¿Cuántos mililitros hay?' },
    en: { texto: (T, F) => `A bottle holds ${T} millilitres. It is ${F} full.`, pregunta: () => 'How many millilitres are in it?' },
  },
  clase: {
    es: { texto: (T, F) => `En una clase de ${T} alumnos, ${F} de los alumnos van al instituto en bici.`, pregunta: () => '¿Cuántos alumnos van en bici?' },
    en: { texto: (T, F) => `In a class of ${T} students, ${F} of the students ride a bike (van en bici) to school.`, pregunta: () => 'How many students ride a bike?' },
  },
  instituto: {
    es: { texto: (T, F) => `Un instituto tiene ${T} alumnos y ${F} de ellos van a la excursión de fin de curso.`, pregunta: () => '¿Cuántos alumnos van a la excursión?' },
    en: { texto: (T, F) => `A school has ${T} students and ${F} of them go on the end-of-year trip (excursión).`, pregunta: () => 'How many students go on the trip?' },
  },
  pizza: {
    es: { texto: (T, F) => `Una pizza tiene ${T} trozos iguales y Marta se come ${F} de la pizza.`, pregunta: () => '¿Cuántos trozos se come?' },
    en: { texto: (T, F) => `A pizza has ${T} equal slices (trozos). Marta eats ${F} of the pizza.`, pregunta: () => 'How many slices does she eat?' },
  },
  ahorro: {
    es: { texto: (T, F) => `Una familia ha ahorrado ${T} € para un viaje y ya ha gastado ${F} de ese dinero.`, pregunta: () => '¿Cuántos euros han gastado?' },
    en: { texto: (T, F) => `A family has saved €${T} for a trip and has already spent ${F} of that money.`, pregunta: () => 'How many euros have they spent?' },
  },
  bici: {
    es: { texto: (T, F) => `Una ciclista tiene que recorrer ${T} km y ya ha hecho ${F} del recorrido.`, pregunta: () => '¿Cuántos kilómetros ha hecho?' },
    en: { texto: (T, F) => `A cyclist has to ride ${T} km and has already done ${F} of the route (recorrido).`, pregunta: () => 'How many kilometres has she done?' },
  },
  coche: {
    es: { texto: (T, F) => `Un viaje en coche es de ${T} km y ya hemos hecho ${F} del camino.`, pregunta: () => '¿Cuántos kilómetros hemos hecho?' },
    en: { texto: (T, F) => `A car journey is ${T} km long and we have already done ${F} of the way (camino).`, pregunta: () => 'How many kilometres have we done?' },
  },
  hora: {
    es: { texto: () => 'Una hora tiene 60 minutos.', pregunta: (T, F) => `¿Cuántos minutos son ${F} de una hora?` },
    en: { texto: () => 'One hour has 60 minutes.', pregunta: (T, F) => `How many minutes are ${F} of an hour?` },
  },
};

// ─── Ejercicio 3: los grupos ───────────────────────────────────────────────────

/** Texto y pregunta de cada grupo (p = la parte, t = el total, o = la otra parte). */
export const GRUPOS_TX = {
  andando: {
    es: { texto: (p, t) => `${p} de los ${t} alumnos de una clase van andando al instituto.`, pregunta: () => '¿Qué fracción de la clase va andando?' },
    en: { texto: (p, t) => `${p} of the ${t} students in a class walk to school.`, pregunta: () => 'What fraction of the class walks to school?' },
  },
  gafas: {
    es: { texto: (p, t) => `${p} de los ${t} alumnos de una clase llevan gafas.`, pregunta: () => '¿Qué fracción de la clase lleva gafas?' },
    en: { texto: (p, t) => `${p} of the ${t} students in a class wear glasses (gafas).`, pregunta: () => 'What fraction of the class wears glasses?' },
  },
  partidos: {
    es: { texto: (p, t) => `Un equipo ha jugado ${t} partidos y ha ganado ${p}.`, pregunta: () => '¿Qué fracción de los partidos ha ganado?' },
    en: { texto: (p, t) => `A team has played ${t} matches and has won ${p}.`, pregunta: () => 'What fraction of the matches has it won?' },
  },
  pegatinas: {
    es: { texto: (p, t) => `Un álbum tiene ${t} huecos y ya hay pegadas ${p} pegatinas.`, pregunta: () => '¿Qué fracción del álbum está completa?' },
    en: { texto: (p, t) => `An album has ${t} spaces and ${p} stickers (pegatinas) are already stuck in.`, pregunta: () => 'What fraction of the album is complete?' },
  },
  preguntas: {
    es: { texto: (p, t) => `En un examen de ${t} preguntas, Lucía ha acertado ${p}.`, pregunta: () => '¿Qué fracción de las preguntas ha acertado?' },
    en: { texto: (p, t) => `In a test with ${t} questions, Lucía got ${p} right.`, pregunta: () => 'What fraction of the questions did she get right?' },
  },
  rotuladores: {
    es: { texto: (p, t, o) => `En una bolsa hay ${p} rotuladores azules y ${o} rojos.`, pregunta: () => '¿Qué fracción de los rotuladores son azules?' },
    en: { texto: (p, t, o) => `In a bag there are ${p} blue felt-tip pens (rotuladores) and ${o} red ones.`, pregunta: () => 'What fraction of the pens are blue?' },
  },
  equipo: {
    es: { texto: (p, t, o) => `En un club de ajedrez hay ${o} chicos y ${p} chicas.`, pregunta: () => '¿Qué fracción del club son chicas?' },
    en: { texto: (p, t, o) => `In a chess club there are ${o} boys and ${p} girls.`, pregunta: () => 'What fraction of the club are girls?' },
  },
};

// ─── Ejercicio 4: los problemas ────────────────────────────────────────────────

/** Texto y pregunta de cada escenario (T = total, F1 y F2 = fracciones en HTML, D = el dato). */
export const PROBLEMAS = {
  queda: {
    clase: {
      es: { texto: (T, F1) => `En una clase de ${T} alumnos, ${F1} de los alumnos van a la excursión.`, pregunta: () => '¿Cuántos alumnos NO van a la excursión?' },
      en: { texto: (T, F1) => `In a class of ${T} students, ${F1} of the students go on the trip (excursión).`, pregunta: () => 'How many students do NOT go on the trip?' },
    },
    ahorro: {
      es: { texto: (T, F1) => `Irene tiene ${T} € ahorrados y gasta ${F1} de ese dinero en un regalo.`, pregunta: () => '¿Cuántos euros le quedan?' },
      en: { texto: (T, F1) => `Irene has €${T} saved and spends ${F1} of that money on a present (regalo).`, pregunta: () => 'How many euros does she have left?' },
    },
    deposito: {
      es: { texto: (T, F1) => `Un depósito de coche tiene ${T} litros y se ha gastado ${F1} de la gasolina.`, pregunta: () => '¿Cuántos litros quedan?' },
      en: { texto: (T, F1) => `A car tank (depósito) holds ${T} litres and ${F1} of the petrol (gasolina) has been used.`, pregunta: () => 'How many litres are left?' },
    },
    viaje: {
      es: { texto: (T, F1) => `Un viaje en coche es de ${T} km y ya hemos hecho ${F1} del camino.`, pregunta: () => '¿Cuántos kilómetros faltan?' },
      en: { texto: (T, F1) => `A car journey is ${T} km and we have already done ${F1} of the way (camino).`, pregunta: () => 'How many kilometres are left (faltan)?' },
    },
    pizza: {
      es: { texto: (T, F1) => `Una pizza tiene ${T} trozos y Mario se come ${F1} de la pizza.`, pregunta: () => '¿Cuántos trozos NO se come?' },
      en: { texto: (T, F1) => `A pizza has ${T} slices and Mario eats ${F1} of the pizza.`, pregunta: () => 'How many slices does he NOT eat?' },
    },
  },
  dos: {
    clase: {
      es: { texto: (T, F1, F2) => `En una clase de ${T} alumnos, ${F1} van al instituto en autobús y ${F2} van en bici. Los demás van andando.`, pregunta: () => '¿Cuántos alumnos van andando?' },
      en: { texto: (T, F1, F2) => `In a class of ${T} students, ${F1} go to school by bus and ${F2} ride a bike. The rest (los demás) walk.`, pregunta: () => 'How many students walk?' },
    },
    ahorro: {
      es: { texto: (T, F1, F2) => `Irene gasta ${F1} de sus ${T} € en ropa y ${F2} en un regalo. El resto lo guarda en el banco.`, pregunta: () => '¿Cuántos euros guarda en el banco?' },
      en: { texto: (T, F1, F2) => `Irene spends ${F1} of her €${T} on clothes (ropa) and ${F2} on a present. She puts the rest (el resto) in the bank.`, pregunta: () => 'How many euros does she put in the bank?' },
    },
    viaje: {
      es: { texto: (T, F1, F2) => `Un camión tiene que recorrer ${T} km. Por la mañana hace ${F1} del camino y por la tarde, ${F2}.`, pregunta: () => '¿Cuántos kilómetros le faltan?' },
      en: { texto: (T, F1, F2) => `A lorry has to travel ${T} km. In the morning it does ${F1} of the way and in the afternoon, ${F2}.`, pregunta: () => 'How many kilometres are left?' },
    },
  },
  parte: {
    clase: {
      es: { texto: (T, F1, F2, D) => `${F1} de los alumnos de una clase son chicas, y son ${D} chicas.`, pregunta: () => '¿Cuántos alumnos tiene la clase?' },
      en: { texto: (T, F1, F2, D) => `${F1} of the students in a class are girls, and that is ${D} girls.`, pregunta: () => 'How many students are in the class?' },
    },
    libro: {
      es: { texto: (T, F1, F2, D) => `Alba ha leído ${F1} de un libro, y son ${D} páginas.`, pregunta: () => '¿Cuántas páginas tiene el libro?' },
      en: { texto: (T, F1, F2, D) => `Alba has read ${F1} of a book, and that is ${D} pages.`, pregunta: () => 'How many pages does the book have?' },
    },
    ahorro: {
      es: { texto: (T, F1, F2, D) => `Marcos ha gastado ${F1} de sus ahorros, y son ${D} €.`, pregunta: () => '¿Cuántos euros tenía?' },
      en: { texto: (T, F1, F2, D) => `Marcos has spent ${F1} of his savings, and that is €${D}.`, pregunta: () => 'How many euros did he have?' },
    },
  },
  restante: {
    deposito: {
      es: { texto: (T, F1, F2, D) => `He llenado ${F1} de un depósito de coche y faltan ${D} litros.`, pregunta: () => '¿Cuántos litros caben en el depósito?' },
      en: { texto: (T, F1, F2, D) => `I have filled ${F1} of a car tank (depósito) and ${D} litres are missing (faltan).`, pregunta: () => 'How many litres does the tank hold?' },
    },
    clase: {
      es: { texto: (T, F1, F2, D) => `${F1} de los alumnos de una clase ya han entregado el trabajo. Faltan ${D} alumnos por entregarlo.`, pregunta: () => '¿Cuántos alumnos tiene la clase?' },
      en: { texto: (T, F1, F2, D) => `${F1} of the students in a class have already handed in the work. ${D} students still have to hand it in.`, pregunta: () => 'How many students are in the class?' },
    },
  },
};

/** El enunciado completo de un ítem del ejercicio 4. */
export function enunciadoProblema(item, idioma) {
  const p = PROBLEMAS[item.variante][item.esc][idioma];
  const F1 = frItem(item.f1), F2 = item.f2 ? frItem(item.f2) : '';
  return { texto: p.texto(item.total, F1, F2, item.dato), pregunta: p.pregunta() };
}

/** Los números del ítem del ejercicio 4 que usa el paso a paso. */
function numeros(item) {
  const { n, d } = item.f1;
  const T = item.total;
  if (item.variante === 'queda') return { n, d, T, s: (T / d) * n, c: T - (T / d) * n };
  if (item.variante === 'dos') {
    const a = F(item.f1).multiplicar(T).aEntero(), b = F(item.f2).multiplicar(T).aEntero();
    return { n, d, T, a, b, c: T - a - b };
  }
  const m = item.variante === 'parte' ? n : d - n;
  return { n, d, T, m, k: T / d, dato: item.dato };
}

/** El paso a paso de la respuesta buena, en un idioma. */
export function solucionProblema(item, idioma) {
  const es = idioma === 'es';
  const x = numeros(item);
  const F1 = frItem(item.f1);
  if (item.variante === 'queda') {
    return es
      ? `${F1} de ${x.T}: ${cuentaDe(x.T, x.n, x.d)}. Lo que no es esa parte: ${x.T} − ${x.s} = ${cuenta(x.c)}.`
      : `${F1} of ${x.T}: ${cuentaDe(x.T, x.n, x.d)}. What is not that part: ${x.T} − ${x.s} = ${cuenta(x.c)}.`;
  }
  if (item.variante === 'dos') {
    const F2 = frItem(item.f2);
    return es
      ? `${F1} de ${x.T} = ${x.a} y ${F2} de ${x.T} = ${x.b}. Lo que queda: ${x.T} − ${x.a} − ${x.b} = ${cuenta(x.c)}.`
      : `${F1} of ${x.T} = ${x.a} and ${F2} of ${x.T} = ${x.b}. What is left: ${x.T} − ${x.a} − ${x.b} = ${cuenta(x.c)}.`;
  }
  const unidad = fr(1, x.d);
  const parte = item.variante === 'parte' ? F1 : fr(x.d - x.n, x.d);
  const previo = item.variante === 'parte'
    ? ''
    // Sin persona ni verbo: «Si he hecho» no casaba con la clase que entrega un trabajo, y «falta tres octavos»
    // no concuerda (revisión de la app, línea F, 21-12-2026).
    : (es ? `Hecho: ${F1}; falta: ${parte}. ` : `Done: ${F1}; missing: ${parte}. `);
  const divide = x.m === 1 ? '' : (es ? `${x.dato} : ${x.m} = ${x.k}, que es ${unidad}. ` : `${x.dato} : ${x.m} = ${x.k}, which is ${unidad}. `);
  return es
    ? `${previo}${parte} son ${x.dato}. ${divide}El total: ${x.k} · ${x.d} = ${cuenta(x.T)}.`
    : `${previo}${parte} is ${x.dato}. ${divide}The whole: ${x.k} · ${x.d} = ${cuenta(x.T)}.`;
}

// ─── «No lo sé»: la explicación de cada ejercicio, con los números del ítem ────

const pasos = lista => `<ol class="pasos-ayuda">${lista.map(p => `<li>${p}</li>`).join('')}</ol>`;

/** Ejercicios 1 y 2: dividir entre el denominador y multiplicar por el numerador. */
export function explicaCalculo(item, idioma) {
  const es = idioma === 'es';
  const una = item.total / item.d;
  const unidad = item.ctx ? ` ${enunciadoContexto(item, idioma).unidad}` : '';
  // Con contexto, lo que se pide lleva su unidad (revisión del 13-11: «5/6 de 84 litros», no «de 84»).
  const quePiden = item.ctx
    ? (es ? `Hay que calcular ${frItem(item)} de ${item.total}${unidad}. ` : `You have to work out ${frItem(item)} of ${item.total}${unidad}. `)
    : '';
  const lista = [es
    ? `Divide entre el denominador: ${cuenta(`${item.total} : ${item.d} = ${una}`)}. Eso vale una de las ${item.d} partes.`
    : `Divide by the denominator: ${cuenta(`${item.total} : ${item.d} = ${una}`)}. That is one of the ${item.d} parts.`];
  if (item.n > 1) {
    lista.push(es
      ? `Multiplica por el numerador: ${cuenta(`${una} · ${item.n} = ${item.resultado}`)}. Son las ${item.n} partes que te piden.`
      : `Multiply by the numerator: ${cuenta(`${una} · ${item.n} = ${item.resultado}`)}. Those are the ${item.n} parts you need.`);
  }
  // «1 trozo», no «1 trozos» (revisión de la app, línea F, 21-12-2026: 1/3 de una pizza de 3 trozos).
  const conUnidad = `${item.resultado}${singular(unidad, item.resultado)}`;
  const fin = es ? `La respuesta es ${cuenta(conUnidad)}.` : `The answer is ${cuenta(conUnidad)}.`;
  const consejo = item.n > 1
    ? (es ? ' Consejo: divide siempre primero; así los números son más pequeños.' : ' Tip: always divide first; the numbers are smaller that way.')
    : (es ? ' Con un 1 arriba, basta con dividir.' : ' With a 1 on top, you only have to divide.');
  return `${quePiden}${pasos(lista)}${fin}${consejo}`;
}

/** Ejercicio 3: la parte arriba, el total abajo, y simplificar (entre el m.c.d., como en los apuntes de la U4). */
export function explicaParte(item, { tt }) {
  const regla = tt({
    es: 'Arriba se escribe la parte y abajo, el total. Después se dividen los dos entre su m.c.d. para simplificar.',
    en: 'Write the part on top and the whole at the bottom. Then divide both by their GCD to simplify.',
  });
  return `${regla} ${tt(TX.parte.razon)(item)}`;
}

/**
 * La regla de cada variante del ejercicio 4, en una frase, delante del paso a paso (revisión del 13-11:
 * la tarjeta no decía qué se hace en cada tipo de problema).
 */
const REGLA_PROBLEMA = {
  queda: { es: 'Se calcula la parte del enunciado y se resta del total.', en: 'Work out the part in the problem and subtract it from the whole.' },
  dos: { es: 'Se calcula cada parte y se restan las dos del total.', en: 'Work out each part and subtract both from the whole.' },
  parte: { es: 'Se halla lo que vale una parte y se multiplica por el denominador.', en: 'Find what one part is worth and multiply by the denominator.' },
  restante: { es: 'Se mira qué fracción falta, se halla lo que vale una parte y se multiplica por el denominador.', en: 'See what fraction is missing, find what one part is worth and multiply by the denominator.' },
};

/** La respuesta buena del ejercicio 4 tal como sale en su botón («100 kilómetros»). */
export function respuestaProblema(item, idioma) {
  const buena = item.opciones.find(o => o.error === null);
  return `${buena.v} ${ESCENARIOS[item.variante][item.esc].unidad[idioma]}`;
}

/** Ejercicio 4: la regla, el paso a paso del feedback, la respuesta con su unidad y un consejo. */
export function explicaProblema(item, idioma) {
  const es = idioma === 'es';
  const d = item.f1.d;
  const fin = es ? `La respuesta es ${cuenta(respuestaProblema(item, idioma))}.` : `The answer is ${cuenta(respuestaProblema(item, idioma))}.`;
  // En «dos» la regla ya dice cómo se hace; el consejo de antes («calcula cada parte por separado y después resta») la repetía.
  const consejo = item.variante === 'dos'
    ? ''
    : (es ? ` Consejo: dibújalo como una barra de ${d} partes iguales.` : ` Tip: draw it as a bar of ${d} equal parts.`);
  return `${REGLA_PROBLEMA[item.variante][idioma]} ${solucionProblema(item, idioma)} ${fin}${consejo}`;
}

/** Por qué está mal una opción del ejercicio 4 (con los números del ítem), en un idioma. */
export function explicaOpcion(item, opcion, idioma) {
  const es = idioma === 'es';
  const x = numeros(item);
  const v = opcion.tipo === 'cantidad' ? opcion.v : null;
  const unidad = ESCENARIOS[item.variante][item.esc].unidad[idioma];
  const F1 = frItem(item.f1);
  switch (opcion.error) {
    case 'gastado-como-queda':
      if (item.variante === 'dos') return es ? `${v} es lo que suman las dos partes del enunciado, no lo que queda.` : `${v} is what the two parts in the problem add up to, not what is left.`;
      return es ? `${v} es la parte que dice el enunciado, no lo que queda.` : `${v} is the part in the problem, not what is left.`;
    case 'se-queda-en-la-unitaria':
      return es ? `${x.T} : ${x.d} = ${v} es solo una de las ${x.d} partes; lo que queda son ${x.d - x.n} partes.` : `${x.T} : ${x.d} = ${v} is only one of the ${x.d} parts; what is left is ${x.d - x.n} parts.`;
    case 'resta-el-numerador': {
      const u = singular(unidad, x.n);
      return es ? `${x.T} − ${x.n} resta el ${x.n} del numerador como si fuera${x.n === 1 ? '' : 'n'} ${x.n} ${u}; hay que restar ${F1} de ${x.T}, que son ${x.s}.` : `${x.T} − ${x.n} subtracts the numerator ${x.n} as if it were ${x.n} ${u}; you have to subtract ${F1} of ${x.T}, which is ${x.s}.`;
    }
    case 'da-la-fraccion-en-vez-de-la-cantidad':
      return es ? `Eso es la fracción que queda, y la pregunta pide cuántos ${unidad} son.` : `That is the fraction that is left, and the question asks how many ${unidad} it is.`;
    case 'olvida-restar-la-primera':
      return es ? `${v} = ${x.T} − ${x.b}: has olvidado restar la primera parte (${x.a}).` : `${v} = ${x.T} − ${x.b}: you forgot to subtract the first part (${x.a}).`;
    case 'olvida-restar-la-segunda':
      return es ? `${v} = ${x.T} − ${x.a}: has olvidado restar la segunda parte (${x.b}).` : `${v} = ${x.T} − ${x.a}: you forgot to subtract the second part (${x.b}).`;
    case 'cuenta-una-parte-de-menos': {
      const m = x.d - 1;
      return es ? `${v} son ${m} ${partes(m, es)} de ${x.k} cada una: el total tiene las ${x.d} partes.` : `${v} is ${m} ${partes(m, es)} of ${x.k} each: the whole has all ${x.d} parts.`;
    }
    case 'cuenta-una-parte-de-mas': {
      const m = x.d + 1;
      return es ? `${v} son ${m} ${partes(m, es)} de ${x.k} cada una, y el total tiene solo ${x.d} partes.` : `${v} is ${m} ${partes(m, es)} of ${x.k} each, and the whole has only ${x.d} parts.`;
    }
    case 'duplica-el-dato':
      return es ? `${v} = 2 · ${x.dato} solo valdría si ${x.dato} fuera la mitad del total; aquí ${x.dato} ${x.m === 1 ? 'es' : 'son'} ${x.m} ${partes(x.m, es)} de ${x.d}.` : `${v} = 2 · ${x.dato} would only work if ${x.dato} were half of the whole; here ${x.dato} is ${x.m} ${partes(x.m, es)} out of ${x.d}.`;
    case 'multiplica-el-dato-por-el-denominador':
      return es ? `${x.dato} ${x.m === 1 ? 'es' : 'son'} ${x.m} ${partes(x.m, es)} de ${x.d}, no una: primero se divide ${x.dato} : ${x.m} = ${x.k}.` : `${x.dato} is ${x.m} ${partes(x.m, es)} out of ${x.d}, not one: first divide ${x.dato} : ${x.m} = ${x.k}.`;
    case 'da-el-resto':
      return es ? `${v} es lo que falta (lo que no es esa parte), no el total.` : `${v} is what is missing (what is not that part), not the whole.`;
    case 'da-la-parte-ya-hecha':
      return es ? `${v} es lo que ya hay (${x.n} ${partes(x.n, es)} de ${x.k} cada una), no el total.` : `${v} is what is already there (${x.n} ${partes(x.n, es)} of ${x.k} each), not the whole.`;
    default:
      return '';
  }
}

// ─── Ejercicio 5: «del resto» (tarea 254) ──────────────────────────────────────

/**
 * Texto y pregunta de cada escenario, hacia delante (T = lo que tenía) y hacia atrás (N = lo que queda); F1 y
 * F2, las fracciones en HTML. `compras`: el nombre corto de cada compra, para la leyenda de la barra.
 */
export const RESTO_TX = {
  cumple: {
    compras: { es: ['ropa', 'libros'], en: ['clothes', 'books'] },
    es: {
      delante: (T, F1, F2) => `Por su cumpleaños, a Lucía le han regalado ${T} €. Gasta ${F1} del dinero en ropa y ${F2} de lo que le queda en libros.`,
      atras: (N, F1, F2) => `Por su cumpleaños, a Lucía le han regalado dinero. Gasta ${F1} del dinero en ropa y ${F2} de lo que le queda en libros. Al final le quedan ${N} €.`,
      preguntaDelante: '¿Cuántos euros le quedan al final?',
      preguntaAtras: '¿Cuántos euros le han regalado?',
    },
    en: {
      delante: (T, F1, F2) => `For her birthday, Lucía gets €${T}. She spends ${F1} of the money on clothes (ropa) and ${F2} of what is left (de lo que le queda) on books.`,
      atras: (N, F1, F2) => `For her birthday, Lucía gets some money. She spends ${F1} of the money on clothes (ropa) and ${F2} of what is left (de lo que le queda) on books. At the end she has €${N} left.`,
      preguntaDelante: 'How many euros has she got left at the end?',
      preguntaAtras: 'How many euros does she get for her birthday?',
    },
  },
  paga: {
    compras: { es: ['regalo', 'cine'], en: ['present', 'cinema'] },
    es: {
      delante: (T, F1, F2) => `Hugo ha ahorrado ${T} € de su paga. Gasta ${F1} en un regalo para su hermana y ${F2} de lo que le queda en ir al cine con sus amigos.`,
      atras: (N, F1, F2) => `Hugo ha ahorrado dinero de su paga. Gasta ${F1} en un regalo para su hermana y ${F2} de lo que le queda en ir al cine con sus amigos. Al final le quedan ${N} €.`,
      preguntaDelante: '¿Cuántos euros le quedan al final?',
      preguntaAtras: '¿Cuántos euros había ahorrado?',
    },
    en: {
      delante: (T, F1, F2) => `Hugo has saved €${T} from his pocket money (paga). He spends ${F1} on a present for his sister and ${F2} of what is left (de lo que le queda) on going to the cinema with his friends.`,
      atras: (N, F1, F2) => `Hugo has saved some pocket money (paga). He spends ${F1} on a present for his sister and ${F2} of what is left (de lo que le queda) on going to the cinema with his friends. At the end he has €${N} left.`,
      preguntaDelante: 'How many euros has he got left at the end?',
      preguntaAtras: 'How many euros had he saved?',
    },
  },
  fiesta: {
    compras: { es: ['comida', 'decoración'], en: ['food', 'decorations'] },
    es: {
      delante: (T, F1, F2) => `Los alumnos de una clase han reunido ${T} € para la fiesta de fin de curso. Gastan ${F1} en comida y bebida y ${F2} de lo que les queda en decoración.`,
      atras: (N, F1, F2) => `Los alumnos de una clase han reunido dinero para la fiesta de fin de curso. Gastan ${F1} en comida y bebida y ${F2} de lo que les queda en decoración. Al final les quedan ${N} €.`,
      preguntaDelante: '¿Cuántos euros les quedan al final?',
      preguntaAtras: '¿Cuántos euros habían reunido?',
    },
    en: {
      delante: (T, F1, F2) => `The students in a class have collected (han reunido) €${T} for the end-of-year party. They spend ${F1} on food and drinks and ${F2} of what is left (de lo que les queda) on decorations.`,
      atras: (N, F1, F2) => `The students in a class have collected (han reunido) some money for the end-of-year party. They spend ${F1} on food and drinks and ${F2} of what is left (de lo que les queda) on decorations. At the end they have €${N} left.`,
      preguntaDelante: 'How many euros have they got left at the end?',
      preguntaAtras: 'How many euros had they collected?',
    },
  },
};

/** El enunciado de un ítem del ejercicio 5 en un idioma. */
export function enunciadoResto(item, idioma) {
  const p = RESTO_TX[item.esc][idioma];
  const F1 = frItem(item.f1), F2 = frItem(item.f2);
  return item.sentido === 'delante'
    ? { texto: p.delante(item.total, F1, F2), pregunta: p.preguntaDelante }
    : { texto: p.atras(item.queda, F1, F2), pregunta: p.preguntaAtras };
}

/** «x : m · d = r» (o «x · d = r» si m es 1): deshacer una fracción m/d de algo. */
const cuentaAtras = (x, m, d) => (m === 1 ? `${x} · ${d} = ${x * d}` : `${x} : ${m} · ${d} = ${(x / m) * d}`);

/** Si la segunda fracción se tomara del total, ¿no quedaría nada? (el aviso de la ficha: 647 de los 1428 casos). */
export const delTotalSinNada = item => item.total - item.gasto1 - (item.total * item.f2.n) / item.f2.d <= 0;

/** El paso a paso de la respuesta buena del ejercicio 5, en un idioma. */
export function solucionResto(item, idioma) {
  const es = idioma === 'es';
  const { total: T, gasto1: g1, resto: R, gasto2: g2, queda: N } = item;
  const { n: a, d: b } = item.f1, { n: c, d } = item.f2;
  const F1 = frItem(item.f1), F2 = frItem(item.f2);
  if (item.sentido === 'delante') {
    const aviso = delTotalSinNada(item)
      ? (es ? ` Si fuera ${F2} del total, no quedaría nada.` : ` If it were ${F2} of the whole, there would be nothing left.`)
      : '';
    return es
      ? `${F1} de ${T}: ${cuentaDe(T, a, b)}. Quedan ${T} − ${g1} = ${R}. ${F2} es de lo que queda, de ${R}: ${cuentaDe(R, c, d)}. Al final quedan ${R} − ${g2} = ${cuenta(N)}.${aviso}`
      : `${F1} of ${T}: ${cuentaDe(T, a, b)}. Left: ${T} − ${g1} = ${R}. ${F2} is of what is left, of ${R}: ${cuentaDe(R, c, d)}. At the end there is ${R} − ${g2} = ${cuenta(N)} left.${aviso}`;
  }
  // Hacia atrás: lo que queda al final son (d − c)/d de lo de antes de la segunda compra, y eso, (b − a)/b del principio.
  const Q2 = fr(d - c, d), Q1 = fr(b - a, b);
  const ultima = `${b - a === 1 ? `${R} · ${b}` : `${R} : ${b - a} · ${b}`} = ${cuenta(T)}`;
  return es
    ? `Si se gasta ${F2}, queda ${Q2}: ${N} € son ${Q2} de lo que había antes de la segunda compra, ${cuentaAtras(N, d - c, d)}. Si se gasta ${F1}, queda ${Q1}: ${R} € son ${Q1} del dinero del principio, ${ultima}.`
    : `If ${F2} is spent, ${Q2} is left: €${N} is ${Q2} of what there was before the second purchase, ${cuentaAtras(N, d - c, d)}. If ${F1} is spent, ${Q1} is left: €${R} is ${Q1} of what there was at the start, ${ultima}.`;
}

/** Por qué está mal una opción del ejercicio 5 (con los números del ítem), en un idioma. */
export function explicaOpcionResto(item, opcion, idioma) {
  const es = idioma === 'es';
  const v = opcion.v;
  const { total: T, gasto1: g1, resto: R, gasto2: g2, queda: N } = item;
  const F1 = frItem(item.f1), F2 = frItem(item.f2);
  const q = fraccionQueda(item);
  const Q = fr(q.num, q.den), m = q.num, k = N / q.num;
  switch (opcion.error) {
    case 'del-resto-como-del-total':
      return item.sentido === 'delante'
        ? (es ? `${v} sale de tomar ${F2} de los ${T} € del principio, pero ${F2} es de lo que queda tras la primera compra (${R} €).` : `${v} comes from taking ${F2} of the €${T} at the start, but ${F2} is of what is left after the first purchase (€${R}).`)
        : (es ? `${v} sale de tomar ${F1} y ${F2} las dos del total, pero ${F2} es de lo que quedaba tras la primera compra.` : `${v} comes from taking both ${F1} and ${F2} of the whole, but ${F2} is of what was left after the first purchase.`);
    case 'olvida-restar-la-segunda':
      return es ? `${R} € es lo que queda tras la primera compra; falta restar la segunda (${g2} €).` : `€${R} is what is left after the first purchase; you still have to subtract the second one (€${g2}).`;
    case 'gastado-como-queda':
      return es ? `${v} € es lo que se gasta en las dos compras (${g1} + ${g2}), no lo que queda.` : `€${v} is what is spent on the two purchases (${g1} + ${g2}), not what is left.`;
    case 'da-la-segunda-compra':
      return es ? `${v} € es lo que cuesta la segunda compra, no lo que queda.` : `€${v} is what the second purchase costs, not what is left.`;
    case 'da-la-fraccion-en-vez-de-la-cantidad':
      return es ? 'Eso es la fracción que queda, y la pregunta pide cuántos euros son.' : 'That is the fraction that is left, and the question asks how many euros it is.';
    case 'aplica-la-fraccion-a-lo-que-queda': {
      const p = aplicaALoQueQueda(item);
      const b = item.f1.d, a = item.f1.n;
      const luego = p.dos
        ? (es ? ` y después ${F1} de eso, ${p.suma} + ${p.otro} = ${v}` : ` and then ${F1} of that, ${p.suma} + ${p.otro} = ${v}`)
        : (es ? ` y deshacer después la primera compra, ${b - a === 1 ? `${p.suma} · ${b}` : `${p.suma} : ${b - a} · ${b}`} = ${v}` : ` and then undoing the first purchase, ${b - a === 1 ? `${p.suma} · ${b}` : `${p.suma} : ${b - a} · ${b}`} = ${v}`);
      return es
        ? `${v} € sale de sumar ${F2} de ${N} € a los ${N} € (${N} + ${p.mas} = ${p.suma})${luego}. Pero ${F2} no es de lo que queda al final: es de lo que había antes de la segunda compra.`
        : `€${v} comes from adding ${F2} of €${N} to the €${N} (${N} + ${p.mas} = ${p.suma})${luego}. But ${F2} is not of what is left at the end: it is of what there was before the second purchase.`;
    }
    case 'olvida-deshacer-la-primera':
      return es ? `${R} € es lo que había después de la primera compra; falta deshacerla.` : `€${R} is what there was after the first purchase; you still have to undo it.`;
    case 'cuenta-una-parte-de-menos':
    case 'cuenta-una-parte-de-mas': {
      const menos = opcion.error === 'cuenta-una-parte-de-menos';
      const p = menos ? q.den - 1 : q.den + 1;
      const queda = es
        ? `Al final queda ${Q} del total: ${m === 1 ? `${N} € es una de las ${q.den} partes` : `${N} € son ${m} partes de ${k} € cada una`}.`
        : `At the end, ${Q} of the whole is left: ${m === 1 ? `€${N} is one of the ${q.den} parts` : `€${N} is ${m} parts of €${k} each`}.`;
      return es
        ? `${queda} ${v} son ${p} ${partes(p, es)} de ${k} €, y el total tiene ${menos ? '' : 'solo '}${q.den}.`
        : `${queda} ${v} is ${p} ${partes(p, es)} of €${k}, and the whole has ${menos ? '' : 'only '}${q.den}.`;
    }
    case 'duplica-el-dato':
      return es ? `${v} = 2 · ${N} solo valdría si lo que queda fuera la mitad del total; aquí es ${Q}.` : `${v} = 2 · ${N} would only work if what is left were half of the whole; here it is ${Q}.`;
    default:
      return '';
  }
}

// La barra partida dos veces: la primera compra, la segunda y lo que queda (colores con los de `dibujo-fracciones.js`).
const COLOR_RESTO = {
  gasto1: 'fill:var(--primario,#1d4ed8);fill-opacity:.55',
  gasto2: 'fill:#f59e0b;fill-opacity:.75',
  queda: 'fill:var(--tarjeta,#fff)',
};
const TRAZO = 'stroke:var(--texto,#1f2933);stroke-width:1.5;stroke-linejoin:round';
const muestra = tipo => `<span aria-hidden="true" style="display:inline-block;width:.9em;height:.9em;vertical-align:-.1em;border:1px solid var(--texto,#1f2933);border-radius:2px;${COLOR_RESTO[tipo].replace(/fill-opacity/, 'opacity').replace(/fill:/, 'background:')}"></span>`;

/** La barra del ejercicio 5 en SVG, con su leyenda (las compras con lo que cuestan y lo que queda). */
export function htmlBarraResto(item, idioma) {
  const es = idioma === 'es';
  const geo = barraResto(item);
  const [c1, c2] = RESTO_TX[item.esc].compras[idioma];
  const euros = x => (es ? `${x} €` : `€${x}`);
  const rects = geo.trozos.map(t => `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" style="${COLOR_RESTO[t.tipo]};${TRAZO}"/>`).join('');
  const nombre = es ? `Barra: ${c1}, ${c2} y lo que queda` : `Bar: ${c1}, ${c2} and what is left`;
  const queda = es ? 'queda' : 'left';
  return `<svg class="barra-resto" viewBox="0 0 ${geo.ancho} ${geo.alto}" role="img" aria-label="${nombre}" style="display:block;width:100%;height:auto;max-width:520px;margin:.5rem auto .2rem">${rects}</svg>`
    + `<span class="leyenda-resto" style="display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem 1rem;font-size:.95rem">`
    + `<span>${muestra('gasto1')} ${c1} (${euros(item.gasto1)})</span><span>${muestra('gasto2')} ${c2} (${euros(item.gasto2)})</span><span>${muestra('queda')} ${queda} (${euros(item.queda)})</span></span>`;
}

/** La regla de cada sentido del ejercicio 5, delante del paso a paso. */
const REGLA_RESTO = {
  delante: { es: 'La segunda fracción se calcula sobre lo que queda tras la primera compra, no sobre el total.', en: 'The second fraction is worked out on what is left after the first purchase, not on the whole.' },
  atras: { es: 'Se deshace el camino desde el final: lo que queda es una fracción de lo que había antes de la segunda compra, y eso es una fracción del total.', en: 'Undo the steps from the end: what is left is a fraction of what there was before the second purchase, and that is a fraction of the whole.' },
};

/** Ejercicio 5 («No lo sé»): la regla, el paso a paso, la respuesta con su unidad y la barra. */
export function explicaResto(item, idioma) {
  const es = idioma === 'es';
  const v = item.sentido === 'delante' ? item.queda : item.total;
  const fin = es ? `La respuesta es ${cuenta(`${v} euros`)}.` : `The answer is ${cuenta(`${v} euros`)}.`;
  return `${REGLA_RESTO[item.sentido][idioma]} ${solucionResto(item, idioma)} ${fin}${htmlBarraResto(item, idioma)}`;
}

// ─── Los textos de los cinco ejercicios ────────────────────────────────────────

export const TX = {
  pista: { es: 'Pista', en: 'Hint' },
  // El botón «No lo sé» de la base, con el texto de un ejercicio de procedimiento.
  no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },

  calculo: {
    nombre: { es: 'Calcula', en: 'Work it out' },
    detalle: { es: 'Calcula la fracción de una cantidad', en: 'Work out a fraction of an amount' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para calcular <strong>una fracción de una cantidad</strong>: <strong>divides</strong> la cantidad entre el <strong>denominador</strong> (así sale lo que vale una parte) y <strong>multiplicas</strong> por el <strong>numerador</strong> (las partes que te piden).</p>
        <p>Por ejemplo, ${fr(3, 5)} de 40: <strong>40 : 5 = 8</strong> y <strong>8 · 3 = 24</strong>. Si la fracción es ${fr(1, 4)}, basta dividir: ${fr(1, 4)} de 36 es <strong>36 : 4 = 9</strong>.</p>
        <p>Si te atascas, el botón <strong>Pista</strong> te da los pasos uno a uno (y cuenta como ayuda).</p>`,
      en: `<h2>How it works</h2>
        <p>To work out <strong>a fraction of an amount</strong>: <strong>divide</strong> the amount by the <strong>denominator</strong> (that gives the value of one part) and <strong>multiply</strong> by the <strong>numerator</strong> (the parts you are asked for).</p>
        <p>For example, ${fr(3, 5)} of 40: <strong>40 : 5 = 8</strong> and <strong>8 · 3 = 24</strong>. If the fraction is ${fr(1, 4)}, just divide: ${fr(1, 4)} of 36 is <strong>36 : 4 = 9</strong>.</p>
        <p>If you get stuck, the <strong>Hint</strong> button gives you the steps one by one (and it counts as help).</p>`,
    },
    instruccion: { es: 'Calcula y escribe el resultado.', en: 'Work it out and write the result.' },
    de: { es: 'de', en: 'of' },
    nombre_campo: { es: 'Resultado', en: 'Result' },
    // Las dos pistas, en orden: dividir y multiplicar.
    pista1: { es: item => `Primero divide entre el denominador: ${item.total} : ${item.d} = ${item.total / item.d}.`, en: item => `First divide by the denominator: ${item.total} : ${item.d} = ${item.total / item.d}.` },
    pista2: { es: item => `Después multiplica por el numerador: ${item.total / item.d} · ${item.n} = ${item.resultado}.`, en: item => `Then multiply by the numerator: ${item.total / item.d} · ${item.n} = ${item.resultado}.` },
    razon: {
      es: item => `${frItem(item)} de ${item.total}: ${cuentaDe(item.total, item.n, item.d)}. La respuesta es ${cuenta(item.resultado)}.`,
      en: item => `${frItem(item)} of ${item.total}: ${cuentaDe(item.total, item.n, item.d)}. The answer is ${cuenta(item.resultado)}.`,
    },
    escribio: { es: v => `Has escrito ${v}.`, en: v => `You wrote ${v}.` },
    fallo: {
      'fraccion-de-al-reves': {
        es: item => `Has dividido entre el numerador (${item.n}) y multiplicado por el denominador (${item.d}), al revés. Se divide entre el denominador y se multiplica por el numerador.`,
        en: item => `You divided by the numerator (${item.n}) and multiplied by the denominator (${item.d}), the wrong way round. Divide by the denominator and multiply by the numerator.`,
      },
      'se-queda-en-la-unitaria': {
        es: item => `${item.total / item.d} es solo ${fr(1, item.d)} de ${item.total}: falta multiplicar por el numerador (${item.n}).`,
        en: item => `${item.total / item.d} is only ${fr(1, item.d)} of ${item.total}: you still have to multiply by the numerator (${item.n}).`,
      },
      'multiplica-por-el-denominador': {
        es: item => `Has multiplicado por el denominador (${item.d}); para hallar una parte hay que dividir entre ${item.d}.`,
        en: item => `You multiplied by the denominator (${item.d}); to find one part you have to divide by ${item.d}.`,
      },
      'multiplica-sin-dividir': {
        es: item => `Has multiplicado ${item.total} por el numerador (${item.n}) sin dividir antes entre el denominador (${item.d}).`,
        en: item => `You multiplied ${item.total} by the numerator (${item.n}) without dividing by the denominator (${item.d}) first.`,
      },
      'otro-error': { es: () => '', en: () => '' },
    },
  },

  contexto: {
    nombre: { es: 'Con contexto', en: 'In context' },
    detalle: { es: 'La fracción de una cantidad en un problema', en: 'A fraction of an amount in a problem' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Es la misma cuenta, pero dentro de un problema: <strong>«de»</strong> quiere decir <strong>multiplicar</strong>. Lees el texto, calculas la fracción de la cantidad y escribes cuántos hay.</p>
        <p>Por ejemplo: un depósito de 120 litros está lleno hasta ${fr(3, 4)}. <strong>120 : 4 = 30</strong> y <strong>30 · 3 = 90</strong>: hay <strong>90 litros</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>It is the same calculation, but inside a problem: <strong>“of”</strong> means <strong>multiply</strong>. You read the text, work out the fraction of the amount and write how many there are.</p>
        <p>For example: a 120-litre tank is ${fr(3, 4)} full. <strong>120 : 4 = 30</strong> and <strong>30 · 3 = 90</strong>: there are <strong>90 litres</strong>.</p>`,
    },
    nombre_campo: { es: 'Resultado', en: 'Result' },
    razon: {
      es: item => `${frItem(item)} de ${item.total}: ${cuentaDe(item.total, item.n, item.d)}. La respuesta es ${cuenta(item.resultado)}.`,
      en: item => `${frItem(item)} of ${item.total}: ${cuentaDe(item.total, item.n, item.d)}. The answer is ${cuenta(item.resultado)}.`,
    },
  },

  parte: {
    nombre: { es: '¿Qué fracción es?', en: 'What fraction is it?' },
    detalle: { es: 'Escribe la fracción simplificada que representa una parte', en: 'Write the simplest fraction that a part represents' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>La fracción que representa una parte es <strong>la parte arriba y el total abajo</strong>. Después se <strong>simplifica</strong>: se divide arriba y abajo entre el mismo número.</p>
        <p>Por ejemplo: 18 de los 30 alumnos van andando. Es ${fr(18, 30)}; dividiendo arriba y abajo entre 6, queda <strong>${fr(3, 5)}</strong>.</p>
        <p>A veces el enunciado da <strong>las dos partes</strong> y no el total: 6 azules y 18 rojas son 24 en total, y los azules son ${fr(6, 24)} = <strong>${fr(1, 4)}</strong>.</p>
        <p>Escribes el numerador en la casilla de arriba y el denominador en la de abajo.</p>`,
      en: `<h2>How it works</h2>
        <p>The fraction that a part represents is <strong>the part on top and the whole on the bottom</strong>. Then you <strong>simplify</strong>: you divide top and bottom by the same number.</p>
        <p>For example: 18 of the 30 students walk. That is ${fr(18, 30)}; dividing top and bottom by 6 gives <strong>${fr(3, 5)}</strong>.</p>
        <p>Sometimes the text gives <strong>both parts</strong> and not the whole: 6 blue and 18 red make 24 in total, and the blue ones are ${fr(6, 24)} = <strong>${fr(1, 4)}</strong>.</p>
        <p>Write the numerator in the top box and the denominator in the bottom box.</p>`,
    },
    instruccion: { es: 'Escribe la fracción, simplificada al máximo.', en: 'Write the fraction in its simplest form.' },
    arriba: { es: 'Numerador', en: 'Numerator' },
    abajo: { es: 'Denominador', en: 'Denominator' },
    razon: {
      es: item => {
        const total = item.tipo === 'partes' ? `El total es ${item.parte} + ${item.otra} = ${item.total}. ` : '';
        const r = respuesta(item);
        const g = item.parte && mcdLocal(item.parte, item.total);
        const simp = g > 1
          ? `Dividiendo arriba y abajo entre ${g}: ${item.parte} : ${g} = ${item.parte / g} y ${item.total} : ${g} = ${item.total / g}.`
          : `${fr(item.parte, item.total)} ya no se simplifica: su único divisor común es 1.`;
        return `${total}${fr(item.parte, item.total)}. ${simp} La respuesta es ${cuenta(r)}.`;
      },
      en: item => {
        const total = item.tipo === 'partes' ? `The whole is ${item.parte} + ${item.otra} = ${item.total}. ` : '';
        const r = respuesta(item);
        const g = item.parte && mcdLocal(item.parte, item.total);
        const simp = g > 1
          ? `Dividing top and bottom by ${g}: ${item.parte} : ${g} = ${item.parte / g} and ${item.total} : ${g} = ${item.total / g}.`
          : `${fr(item.parte, item.total)} cannot be simplified: its only common divisor is 1.`;
        return `${total}${fr(item.parte, item.total)}. ${simp} The answer is ${cuenta(r)}.`;
      },
    },
    escribio: { es: f => `Has escrito ${f}.`, en: f => `You wrote ${f}.` },
    fallo: {
      'parte-entre-el-resto': {
        es: item => (item.tipo === 'partes'
          ? `Has comparado una parte con la otra (${item.parte} y ${item.otra}). Hay que compararla con el total: ${item.parte} + ${item.otra} = ${item.total}.`
          : `Has puesto la parte entre lo que no es de esa parte (${item.parte} y ${item.total - item.parte}). Hay que ponerla entre el total, ${item.total}.`),
        en: item => (item.tipo === 'partes'
          ? `You compared one part with the other (${item.parte} and ${item.otra}). It has to be compared with the whole: ${item.parte} + ${item.otra} = ${item.total}.`
          : `You put the part over what is not that part (${item.parte} and ${item.total - item.parte}). It has to go over the whole, ${item.total}.`),
      },
      'sin-simplificar': {
        es: () => 'Vale lo mismo, pero se pedía la fracción simplificada al máximo.',
        en: () => 'It has the same value, but the fraction had to be in its simplest form.',
      },
      'otro-error': { es: () => '', en: () => '' },
    },
  },

  problema: {
    nombre: { es: 'El problema', en: 'The problem' },
    detalle: { es: 'Problemas de dos pasos: elige la respuesta', en: 'Two-step problems: choose the answer' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Cada problema tiene dos pasos y <strong>cuatro respuestas</strong>: solo una es buena. Lee bien la <strong>pregunta</strong>: a veces pide lo que <strong>queda</strong> o lo que <strong>NO</strong> es, y a veces pide el <strong>total</strong>.</p>
        <p>Por ejemplo: en una clase de 24 alumnos, ${fr(3, 4)} van a la excursión. ¿Cuántos <strong>NO</strong> van? <strong>24 : 4 · 3 = 18</strong> van, así que no van <strong>24 − 18 = 6</strong>.</p>
        <p>Y si ${fr(3, 5)} de los alumnos de otra clase son 15 chicas, ${fr(1, 5)} son <strong>15 : 3 = 5</strong> y el total es <strong>5 · 5 = 25</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Each problem has two steps and <strong>four answers</strong>: only one is right. Read the <strong>question</strong> carefully: sometimes it asks for what is <strong>left</strong> or what is <strong>NOT</strong>, and sometimes it asks for the <strong>whole</strong>.</p>
        <p>For example: in a class of 24 students, ${fr(3, 4)} go on the trip. How many do <strong>NOT</strong> go? <strong>24 : 4 · 3 = 18</strong> go, so <strong>24 − 18 = 6</strong> do not.</p>
        <p>And if ${fr(3, 5)} of the students in another class are 15 girls, ${fr(1, 5)} is <strong>15 : 3 = 5</strong> and the whole is <strong>5 · 5 = 25</strong>.</p>`,
    },
    instruccion: { es: 'Lee el problema y elige la respuesta.', en: 'Read the problem and choose the answer.' },
  },

  resto: {
    nombre: { es: 'Fracción del resto', en: 'A fraction of what is left' },
    detalle: { es: 'Problemas «del resto», hacia delante y hacia atrás: elige la respuesta', en: '“Of the rest” problems, forwards and backwards: choose the answer' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Lucía tiene 60 €. Gasta ${fr(1, 4)} en ropa y ${fr(2, 3)} <strong>de lo que le queda</strong> en libros. La segunda fracción es <strong>del resto</strong>, no del total.</p>
        <p><strong>Hacia delante</strong>: ropa, <strong>60 : 4 = 15</strong>; le quedan <strong>60 − 15 = 45</strong>. Libros, ${fr(2, 3)} de 45: <strong>45 : 3 · 2 = 30</strong>. Al final le quedan <strong>45 − 30 = 15 €</strong>.</p>
        <p><strong>Hacia atrás</strong>: si al final le quedan 15 €, como gasta ${fr(2, 3)}, le queda ${fr(1, 3)}: antes de los libros tenía <strong>15 · 3 = 45</strong>. Como gasta ${fr(1, 4)}, le quedan ${fr(3, 4)}: al principio tenía <strong>45 : 3 · 4 = 60 €</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Lucía has €60. She spends ${fr(1, 4)} on clothes and ${fr(2, 3)} <strong>of what is left</strong> on books. The second fraction is <strong>of the rest</strong>, not of the whole.</p>
        <p><strong>Forwards</strong>: clothes, <strong>60 : 4 = 15</strong>; she has <strong>60 − 15 = 45</strong> left. Books, ${fr(2, 3)} of 45: <strong>45 : 3 · 2 = 30</strong>. At the end she has <strong>45 − 30 = 15</strong> euros left.</p>
        <p><strong>Backwards</strong>: if she has €15 left at the end, as she spends ${fr(2, 3)}, ${fr(1, 3)} is left: before the books she had <strong>15 · 3 = 45</strong>. As she spends ${fr(1, 4)}, ${fr(3, 4)} is left: at the start she had <strong>45 : 3 · 4 = 60</strong> euros.</p>`,
    },
    instruccion: { es: 'Lee el problema y elige la respuesta.', en: 'Read the problem and choose the answer.' },
  },
};

const mcdLocal = (a, b) => (b === 0 ? a : mcdLocal(b, a % b));
const respuesta = item => fr(item.parte / mcdLocal(item.parte, item.total), item.total / mcdLocal(item.parte, item.total));

/** El HTML del enunciado de un ítem del ejercicio 2 en un idioma. */
export function enunciadoContexto(item, idioma) {
  const f = FRASES[item.ctx][idioma];
  const Fr = frItem(item);
  return { texto: f.texto(item.total, Fr), pregunta: f.pregunta(item.total, Fr), unidad: CONTEXTOS[item.ctx].unidad[idioma] };
}

/** El HTML del enunciado de un ítem del ejercicio 3 en un idioma. */
export function enunciadoParte(item, idioma) {
  const g = GRUPOS_TX[item.ctx][idioma];
  return { texto: g.texto(item.parte, item.total, item.otra), pregunta: g.pregunta() };
}
