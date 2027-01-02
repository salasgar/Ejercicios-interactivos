// Textos de «Población, muestra y variables» de 2.º (ficha 46 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem y acaban con su solución.

import {
  nombreError, ERRORES_USADOS, ESTUDIOS, solucion, etiqueta1, tipoReal2, textoVariable2,
  muestra3, pregunta3, situacion3, QUE_ES_METODO, ERRORES_MUESTRA, ERRORES_PREGUNTA, etiqueta3, VARIABLES,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;
const solucionHtml = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

// --- Enunciados -----------------------------------------------------------------------------------------------

const PIDE1 = {
  poblacion: P('¿Cuál es la población de este estudio?', 'What is the population of this study?'),
  muestra: P('¿Cuál es la muestra?', 'What is the sample?'),
  individuo: P('¿Cuál es el individuo?', 'What is the individual?'),
  variable: P('¿Cuál es la variable que se estudia?', 'What is the variable being studied?'),
  valores: P('¿Cuáles son los valores de la variable?', 'What are the values of the variable?'),
};
export const enunciado1 = (it, idioma) => {
  const e = ESTUDIOS[it.estudio];
  return problema(idioma === 'en'
    ? `In a study about ${e.poblacion.en}, data are collected on ${e.variable.en} from ${e.muestra.en}.`
    : `En un estudio sobre ${e.poblacion.es}, se recogen datos sobre ${e.variable.es} de ${e.muestra.es}.`)
    + pregunta(PIDE1[it.pide][idioma]);
};

export const enunciado2 = (it, idioma) => pregunta(idioma === 'en'
  ? `What type of variable is “${textoVariable2(it, 'en')}”?`
  : `¿Qué tipo de variable es «${textoVariable2(it, 'es')}»?`);

export const enunciado3 = (it, idioma) => {
  const en = idioma === 'en';
  if (it.tipo === 'metodo') {
    return problema(situacion3(it).texto[idioma]) + pregunta(en ? 'Which way of collecting the data fits best?' : '¿Qué forma de recoger los datos conviene más?');
  }
  if (it.tipo === 'muestra') {
    return problema(en ? `They want to find out ${muestra3(it).quiere.en}.` : `Quieren saber ${muestra3(it).quiere.es}.`)
      + pregunta(en ? 'Which sample represents everyone best?' : '¿Qué muestra representa mejor a todos?');
  }
  return problema(en ? `In a survey they want ${pregunta3(it).quiere.en}.` : `En una encuesta quieren ${pregunta3(it).quiere.es}.`)
    + pregunta(en ? 'Which question is clear, neutral and asks only one thing?' : '¿Qué pregunta es clara, neutra y pregunta una sola cosa?');
};
export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3][ej](it, idioma);

// --- Explicaciones ---------------------------------------------------------------------------------------------

const DEF1 = {
  poblacion: P('La población es el conjunto de todos los individuos que se quiere estudiar.', 'The population is the whole set of individuals we want to study.'),
  muestra: P('La muestra es la parte de la población a la que se mira de verdad.', 'The sample is the part of the population that is actually examined.'),
  individuo: P('El individuo es cada uno de los elementos de la población (una persona, un objeto…).', 'An individual is each element of the population (a person, an object…).'),
  variable: P('La variable es la característica que se estudia en cada individuo.', 'The variable is the characteristic studied in each individual.'),
  valores: P('Los valores son los resultados que puede tomar la variable.', 'The values are the results the variable can take.'),
};
const DEF2 = {
  cualitativa: P('Una variable cualitativa se expresa con palabras o categorías: ni se cuenta ni se mide.', 'A qualitative variable is expressed with words or categories: it is neither counted nor measured.'),
  discreta: P('Una variable cuantitativa discreta se cuenta: toma valores sueltos (0, 1, 2, 3…), sin valores intermedios.', 'A discrete quantitative variable is counted: it takes separate values (0, 1, 2, 3…), with nothing in between.'),
  continua: P('Una variable cuantitativa continua se mide: puede tomar cualquier valor de un intervalo, también con decimales.', 'A continuous quantitative variable is measured: it can take any value in an interval, including decimals.'),
};
const CUALI_NUMERO = P('Aunque el código postal se escribe con cifras, no se cuenta ni se mide ni tiene sentido sumarlos: es una etiqueta.', 'Although a postcode is written with digits, it is not counted or measured and adding two makes no sense: it is a label.');

const NOMBRE_MUESTRA = { grupo: 'grupo', conv: 'conveniencia', pocos: 'pocos' };
export function explica(it, { tt, idioma }) {
  const en = idioma === 'en', r = solucion(it);
  let pasos;
  if (it.ej === 1) {
    const fin = r.texto(idioma).endsWith('…') ? '' : '.';
    pasos = [DEF1[it.pide][idioma], en ? `In this study: ${r.texto(idioma)}${fin}` : `En este estudio: ${r.texto(idioma)}${fin}`];
  } else if (it.ej === 2) {
    const tipo = tipoReal2(it);
    pasos = [DEF2[tipo][idioma]];
    if (VARIABLES[it.variable].texto.es === 'el código postal') pasos.push(CUALI_NUMERO[idioma]);
    pasos.push(en ? `“${textoVariable2(it, 'en')}” is ${r.texto('en')}.` : `«${textoVariable2(it, 'es')}» es ${r.texto('es')}.`);
  } else if (it.tipo === 'metodo') {
    pasos = [`${situacion3(it).texto[idioma]}`, (en ? 'The best way is ' : 'Lo que conviene es ') + QUE_ES_METODO[it.correcta][idioma] + '.'];
  } else if (it.tipo === 'muestra') {
    const m = muestra3(it);
    pasos = [en ? 'A good sample is chosen at random from the whole population and is big enough.' : 'Una buena muestra se elige al azar de toda la población y es de un tamaño razonable.'];
    for (const o of it.opciones) {
      if (o === 'ok') continue;
      const t = etiqueta3(it, o, idioma);
      pasos.push(en
        ? `“${t}”: ${o === 'pocos' ? `only ${m.chico} out of ${m.N} cannot show what everyone is like` : o === 'grupo' ? 'it is one particular group, which may answer differently from the rest' : 'it depends on who is easy to find or who wants to answer, not on chance'}.`
        : `«${t}»: ${o === 'pocos' ? `con solo ${m.chico} de ${m.N} no se puede saber cómo son todos` : o === 'grupo' ? 'es un grupo concreto, que puede contestar distinto del resto' : 'depende de quién es fácil de encontrar o de quién quiere contestar, no del azar'}.`);
    }
    pasos.push(en ? `The right one is “${r.texto('en')}”.` : `La buena es «${r.texto('es')}».`);
  } else {
    const q = pregunta3(it);
    pasos = [en ? 'A good question asks one thing, in a clear and neutral way.' : 'Una buena pregunta pregunta una sola cosa, de forma clara y neutra.'];
    for (const o of it.opciones) {
      if (o === 'ok') continue;
      const t = q[o][idioma];
      pasos.push(en
        ? `“${t}” ${o === 'dirigida' ? 'pushes people to answer in a certain way' : o === 'doble' ? 'asks two things at once' : 'is vague: everyone understands it in their own way'}.`
        : `«${t}» ${o === 'dirigida' ? 'empuja a contestar de una manera' : o === 'doble' ? 'pregunta dos cosas a la vez' : 'es vaga: cada uno la entiende a su manera'}.`);
    }
  }
  return `${lista(pasos)}${solucionHtml(tt, r.texto(idioma))}`;
}

// --- Textos fijos ------------------------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: P('Población, muestra, individuo y variable', 'Population, sample, individual and variable'), detalle: P('Las partes de un estudio', 'The parts of a study') },
    { nombre: P('¿Qué tipo de variable?', 'What type of variable?'), detalle: P('Cualitativa, discreta o continua', 'Qualitative, discrete or continuous') },
    { nombre: P('Recogida y sesgo', 'Collecting data and bias'), detalle: P('Método, muestra y pregunta', 'Method, sample and question') },
  ],
  comunes: {
    tu_eleccion: P('Tú has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
  },
  ej1: {
    introduccion: P(
      `<p>En estadística, la <strong>población</strong> es todo el grupo que se quiere estudiar; cada elemento es un <strong>individuo</strong>. Como mirar a todos suele ser imposible, se estudia una parte, la <strong>muestra</strong>. Lo que se observa en cada individuo es la <strong>variable</strong>, y lo que sale son sus <strong>valores</strong>.</p>
        ${ejemplo('Se quiere saber la altura de los 200 árboles de un parque y se miden 20', 'Población: los 200 árboles · muestra: los 20 medidos · individuo: cada árbol · variable: la altura · valores: 4,5 m, 7,2 m…', 'Variable: la altura')}`,
      `<p>In statistics the <strong>population</strong> is the whole group we want to study; each element is an <strong>individual</strong>. Since looking at everyone is usually impossible, we study a part, the <strong>sample</strong>. What we observe in each individual is the <strong>variable</strong>, and what we get are its <strong>values</strong>.</p>
        ${ejemplo('We want the height of the 200 trees in a park and we measure 20', 'Population: the 200 trees · sample: the 20 measured · individual: each tree · variable: the height · values: 4.5 m, 7.2 m…', 'Variable: the height')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Una variable es <strong>cualitativa</strong> si se expresa con palabras o categorías (el color de los ojos). Es <strong>cuantitativa</strong> si son números: <strong>discreta</strong> si se cuenta y da valores sueltos (el número de hermanos) y <strong>continua</strong> si se mide y puede tomar cualquier valor de un intervalo (la estatura, con decimales).</p>
        ${ejemplo('¿Qué tipo de variable es «el número de mascotas»?', 'Se cuenta: 0, 1, 2… y no hay valores intermedios', 'Cuantitativa discreta')}`,
      `<p>A variable is <strong>qualitative</strong> if it is expressed with words or categories (eye colour). It is <strong>quantitative</strong> if it is numbers: <strong>discrete</strong> if it is counted and takes separate values (the number of brothers and sisters) and <strong>continuous</strong> if it is measured and can take any value in an interval (height, with decimals).</p>
        ${ejemplo('What type of variable is “the number of pets”?', 'It is counted: 0, 1, 2… with nothing in between', 'Discrete quantitative')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Hay tres formas de recoger datos: la <strong>encuesta</strong> (se pregunta), la <strong>observación</strong> (se mira y se cuenta sin cambiar nada) y el <strong>experimento</strong> (se cambia algo a propósito y se compara). Y los datos pueden salir <strong>sesgados</strong>, es decir, torcidos hacia un lado: por una muestra que no representa a todos (un grupo concreto, voluntarios, muy pocos) o por una pregunta que empuja la respuesta, pregunta dos cosas o es vaga.</p>
        ${ejemplo('¿Qué muestra es mejor para conocer a todo un instituto: 30 alumnos al azar o los del equipo de fútbol?', 'El equipo de fútbol es un grupo concreto; el azar da a todos la misma oportunidad', '30 alumnos al azar')}`,
      `<p>There are three ways to collect data: a <strong>survey</strong> (you ask), <strong>observation</strong> (you watch and count without changing anything) and an <strong>experiment</strong> (you change something on purpose and compare). And data can be <strong>biased</strong>, that is, twisted to one side: by a sample that does not represent everyone (one particular group, volunteers, far too few) or by a question that pushes the answer, asks two things or is vague.</p>
        ${ejemplo('Which sample is better to know a whole school: 30 students at random or the football team?', 'The football team is one particular group; chance gives everyone the same opportunity', '30 students at random')}`,
    ),
  },
  pista: {
    'confunde-con-poblacion': P('Eso no es la población: la población es todo el grupo que se quiere estudiar.', 'That is not the population: the population is the whole group we want to study.'),
    'confunde-con-muestra': P('Eso no es la muestra: la muestra es solo la parte a la que se mira de verdad.', 'That is not the sample: the sample is only the part we really look at.'),
    'confunde-con-individuo': P('Eso no es el individuo: el individuo es cada elemento, uno solo.', 'That is not the individual: an individual is one single element.'),
    'confunde-con-variable': P('Eso no es la variable: la variable es la característica que se observa en cada individuo.', 'That is not the variable: the variable is the characteristic observed in each individual.'),
    'confunde-con-valores': P('Eso no son los valores: los valores son los resultados que toma la variable.', 'Those are not the values: the values are the results the variable takes.'),
    'discreta-por-cualitativa': P('Una variable cualitativa se expresa con palabras o etiquetas, no con cantidades que se cuentan.', 'A qualitative variable is expressed with words or labels, not with quantities that are counted.'),
    'continua-por-cualitativa': P('Una variable cualitativa se expresa con palabras o etiquetas, no con cantidades que se miden.', 'A qualitative variable is expressed with words or labels, not with quantities that are measured.'),
    'cualitativa-por-discreta': P('Se cuenta con números sueltos: es cuantitativa, no cualitativa.', 'It is counted with separate numbers: it is quantitative, not qualitative.'),
    'continua-por-discreta': P('Se cuenta y da valores sueltos, sin intermedios: es discreta, no continua.', 'It is counted and gives separate values, with nothing in between: it is discrete, not continuous.'),
    'cualitativa-por-continua': P('Se mide con números: es cuantitativa, no cualitativa.', 'It is measured with numbers: it is quantitative, not qualitative.'),
    'discreta-por-continua': P('Se mide y admite valores intermedios, con decimales: es continua, no discreta.', 'It is measured and allows in-between values, with decimals: it is continuous, not discrete.'),
    'muestra-de-un-grupo': P('Un grupo concreto no representa a todos: puede contestar distinto del resto.', 'One particular group does not represent everyone: it may answer differently from the rest.'),
    'muestra-de-conveniencia': P('Elegir a quien es fácil de encontrar o se ofrece no es elegir al azar: los datos salen torcidos.', 'Choosing whoever is easy to find or volunteers is not choosing at random: the data come out twisted.'),
    'muestra-demasiado-pequena': P('Con tan pocos individuos no se puede saber cómo es toda la población.', 'With so few individuals you cannot tell what the whole population is like.'),
    'pregunta-dirigida': P('Una pregunta que ya sugiere la respuesta empuja a contestar de esa manera.', 'A question that already suggests the answer pushes people to give it.'),
    'pregunta-doble': P('Una pregunta que pregunta dos cosas a la vez no se puede contestar con un solo dato.', 'A question that asks two things at once cannot be answered with a single piece of data.'),
    'pregunta-vaga': P('Si la pregunta es vaga, cada uno la entiende a su manera y los datos no se pueden comparar.', 'If the question is vague, everyone understands it differently and the data cannot be compared.'),
    'elige-encuesta': P('Aquí no basta con preguntar: conviene otra forma de recoger los datos.', 'Asking is not enough here: another way of collecting the data fits better.'),
    'elige-observacion': P('Aquí no basta con mirar y contar: conviene otra forma de recoger los datos.', 'Watching and counting is not enough here: another way of collecting the data fits better.'),
    'elige-experimento': P('Aquí no hace falta cambiar nada a propósito: conviene otra forma de recoger los datos.', 'There is no need to change anything on purpose here: another way of collecting the data fits better.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  // Sin punto detrás si lo elegido es una pregunta o una frase con su signo («Has elegido ¿Qué tal el recreo?», no «…?.»; tarea 83).
  return `<p>${tt(TX.comunes.tu_eleccion)} ${cuenta(suya)}${/[.?!]$/.test(String(suya).trim()) ? '' : '.'}</p>${pista}${explicacion}`;
}

export { etiqueta1, ERRORES_MUESTRA, ERRORES_PREGUNTA, NOMBRE_MUESTRA };
