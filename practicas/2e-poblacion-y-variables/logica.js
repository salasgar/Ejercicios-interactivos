// Práctica de 2.º «Población, muestra y variables» (`2e-poblacion-y-variables`, ficha 46 del reparto P2E): lógica pura
// (sin DOM ni red), probada por fuerza bruta en `tests/practicas-2e-poblacion-y-variables.test.js`. Los estudios y las
// variables salen de `_comun/estadistica.js`; los bancos de recogida y sesgo del ej. 3 son propios de esta práctica.
//
//   Ej. 1  2E-EST-01  población, muestra, individuo, variable o valores de un estudio: elegir entre cuatro
//   Ej. 2  2E-EST-02  tipo de variable: cualitativa, cuantitativa discreta o cuantitativa continua (tres botones)
//   Ej. 3  2E-EST-03  cómo recoger los datos: el método, la muestra o la pregunta que no sesga

import * as E from '../_comun/estadistica.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });

// --- Errores con nombre ------------------------------------------------------------------

const TIPOS1 = ['poblacion', 'muestra', 'individuo', 'variable', 'valores'];
export const NOMBRE_TIPO1 = {
  poblacion: P('la población', 'the population'), muestra: P('la muestra', 'the sample'), individuo: P('el individuo', 'the individual'),
  variable: P('la variable', 'the variable'), valores: P('los valores de la variable', 'the values of the variable'),
};
const TIPOS2 = ['cualitativa', 'discreta', 'continua'];

export const ERRORES_PROPIOS = {
  'confunde-con-poblacion': { nombre: P('Toma la población por otra parte del estudio', 'Takes the population for another part of the study') },
  'confunde-con-muestra': { nombre: P('Toma la muestra por otra parte del estudio', 'Takes the sample for another part of the study') },
  'confunde-con-individuo': { nombre: P('Toma el individuo por otra parte del estudio', 'Takes the individual for another part of the study') },
  'confunde-con-variable': { nombre: P('Toma la variable por otra parte del estudio', 'Takes the variable for another part of the study') },
  'confunde-con-valores': { nombre: P('Toma los valores por otra parte del estudio', 'Takes the values for another part of the study') },
  'discreta-por-cualitativa': { nombre: P('Toma una variable cualitativa por discreta', 'Takes a qualitative variable for a discrete one') },
  'continua-por-cualitativa': { nombre: P('Toma una variable cualitativa por continua', 'Takes a qualitative variable for a continuous one') },
  'cualitativa-por-discreta': { nombre: P('Toma una variable discreta por cualitativa', 'Takes a discrete variable for a qualitative one') },
  'continua-por-discreta': { nombre: P('Toma una variable discreta por continua', 'Takes a discrete variable for a continuous one') },
  'cualitativa-por-continua': { nombre: P('Toma una variable continua por cualitativa', 'Takes a continuous variable for a qualitative one') },
  'discreta-por-continua': { nombre: P('Toma una variable continua por discreta', 'Takes a continuous variable for a discrete one') },
  'muestra-de-un-grupo': { nombre: P('Elige un grupo concreto, que no representa a todos', 'Chooses one particular group, which does not represent everyone') },
  'muestra-de-conveniencia': { nombre: P('Elige a los que son fáciles de encontrar o se ofrecen', 'Chooses those who are easy to find or volunteer') },
  'muestra-demasiado-pequena': { nombre: P('Elige una muestra demasiado pequeña', 'Chooses a sample that is far too small') },
  'pregunta-dirigida': { nombre: P('Elige una pregunta que empuja a contestar de una manera', 'Chooses a question that pushes people to answer in one way') },
  'pregunta-doble': { nombre: P('Elige una pregunta que pregunta dos cosas a la vez', 'Chooses a question that asks two things at once') },
  'pregunta-vaga': { nombre: P('Elige una pregunta vaga, que cada uno entiende a su manera', 'Chooses a vague question that everyone understands differently') },
  'elige-encuesta': { nombre: P('Elige la encuesta cuando no toca', 'Chooses a survey when it does not fit') },
  'elige-observacion': { nombre: P('Elige la observación cuando no toca', 'Chooses observation when it does not fit') },
  'elige-experimento': { nombre: P('Elige el experimento cuando no toca', 'Chooses an experiment when it does not fit') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES_USADOS = Object.keys(ERRORES_PROPIOS);

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.estudio}|${it.pide}`;
export const clave2 = it => `2|${it.variable}`;
export const clave3 = it => `3|${it.tipo}|${it.id}`;
const CLAVES = [null, clave1, clave2, clave3];
export const huellaDe = (ejercicio, item) => E.huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Ej. 1: las partes de un estudio ------------------------------------------------------------------------------

export const ESTUDIOS = E.ESTUDIOS;
export const TIPOS_EJ1 = TIPOS1;

export function generar1Bruto(rng) {
  const estudio = rng.entero(0, ESTUDIOS.length - 1), pide = rng.elegir(TIPOS1);
  const malos = rng.barajar(TIPOS1.filter(t => t !== pide)).slice(0, 3);
  return { ej: 1, estudio, pide, opciones: rng.barajar([pide, ...malos]) };
}
export const generar1 = sinReservados(1, generar1Bruto);
export const correcta1 = it => it.opciones.indexOf(it.pide);
export const error1 = (it, i) => `confunde-con-${it.opciones[i]}`;
export const etiqueta1 = (it, tipo, idioma) => ESTUDIOS[it.estudio][tipo][idioma];

// --- Ej. 2: el tipo de variable ------------------------------------------------------------------------------------

export const VARIABLES = E.VARIABLES;
export function generar2Bruto(rng) {
  return { ej: 2, variable: rng.entero(0, VARIABLES.length - 1), opciones: [...TIPOS2] };
}
export const generar2 = sinReservados(2, generar2Bruto);
export const tipoReal2 = it => VARIABLES[it.variable].tipo;
export const correcta2 = it => it.opciones.indexOf(tipoReal2(it));
export const error2 = (it, i) => `${it.opciones[i]}-por-${tipoReal2(it)}`;
export const etiqueta2 = (tipo, idioma) => E.NOMBRES_TIPO_VARIABLE[tipo][idioma];
export const textoVariable2 = (it, idioma) => VARIABLES[it.variable].texto[idioma];

// --- Ej. 3: recogida y sesgo ---------------------------------------------------------------------------------------

export const METODOS3 = ['encuesta', 'observacion', 'experimento'];
export const NOMBRE_METODO = {
  encuesta: P('Encuesta', 'Survey'), observacion: P('Observación', 'Observation'), experimento: P('Experimento', 'Experiment'),
};
export const QUE_ES_METODO = {
  encuesta: P('una encuesta: se pregunta a las personas lo que piensan, prefieren o hacen', 'a survey: people are asked what they think, prefer or do'),
  observacion: P('una observación: se mira y se cuenta lo que ocurre, sin cambiar nada', 'an observation: you watch and count what happens, without changing anything'),
  experimento: P('un experimento: se cambia algo a propósito y se compara lo que pasa', 'an experiment: you change something on purpose and compare what happens'),
};
export const SITUACIONES_METODO = [
  { id: 'coches', metodo: 'observacion', texto: P('Quieren saber cuántos coches pasan por delante del instituto cada hora.', 'They want to know how many cars go past the school every hour.') },
  { id: 'musica', metodo: 'encuesta', texto: P('Quieren saber qué música prefieren los alumnos de 2.º.', 'They want to know what music the students in 2.º ESO prefer.') },
  { id: 'planta', metodo: 'experimento', texto: P('Quieren saber si una planta crece más con luz azul que con luz roja.', 'They want to know whether a plant grows more under blue light than under red light.') },
  { id: 'autobus', metodo: 'observacion', texto: P('Quieren saber cuántos minutos se detiene el autobús en cada parada.', 'They want to know how many minutes the bus waits at each stop.') },
  { id: 'helado', metodo: 'encuesta', texto: P('Quieren saber qué sabor de helado prefieren los vecinos de un barrio.', 'They want to know which ice-cream flavour the people in a neighbourhood prefer.') },
  { id: 'pelota', metodo: 'experimento', texto: P('Quieren saber si una pelota rebota más alto sobre madera que sobre arena, y la dejan caer ellos mismos desde la misma altura.', 'They want to know whether a ball bounces higher on wood than on sand, and they drop it themselves from the same height.') },
  { id: 'tienda', metodo: 'observacion', texto: P('Quieren saber cuántas personas entran en una tienda cada hora.', 'They want to know how many people go into a shop every hour.') },
  { id: 'tomates', metodo: 'experimento', texto: P('Quieren saber si un abono nuevo aumenta la cosecha de tomates, y lo echan solo en la mitad de las plantas.', 'They want to know whether a new fertiliser increases the tomato harvest, and they put it on only half of the plants.') },
  { id: 'deporte', metodo: 'encuesta', texto: P('Quieren saber qué deporte prefieren los socios de un club.', 'They want to know which sport the members of a club prefer.') },
];

export const ERRORES_MUESTRA = { grupo: 'muestra-de-un-grupo', conv: 'muestra-de-conveniencia', pocos: 'muestra-demasiado-pequena' };
/** Cada estudio con su población N (número de individuos), su muestra buena n y la muestra ridícula `pocos`; todo creíble. */
export const MUESTRAS = [
  { id: 'instituto', N: 600, n: 30, chico: 4, quiere: P('qué deporte prefieren los 600 alumnos de un instituto', 'which sport the 600 students in a school prefer'),
    ok: n => P(`${n} alumnos elegidos al azar de la lista de todo el instituto`, `${n} students chosen at random from the list of the whole school`),
    grupo: P('los jugadores del equipo de fútbol del instituto', 'the players in the school football team'),
    conv: P('los primeros alumnos que entran al instituto por la mañana', 'the first students who come into the school in the morning'),
    pocos: n => P(`${n} alumnos elegidos al azar de la lista de todo el instituto`, `${n} students chosen at random from the list of the whole school`) },
  { id: 'barrio', N: 2400, n: 120, chico: 4, quiere: P('cuánto tardan en ir al trabajo los 2400 vecinos de un barrio', 'how long the 2400 people in a neighbourhood take to get to work'),
    ok: n => P(`${n} vecinos elegidos al azar del padrón del barrio`, `${n} people chosen at random from the neighbourhood register`),
    grupo: P('los vecinos de la calle donde vive quien hace el estudio', 'the people in the street where the person doing the study lives'),
    conv: P('los vecinos que pasan por la plaza un domingo por la mañana', 'the people who walk through the square on a Sunday morning'),
    pocos: n => P(`${n} vecinos elegidos al azar del padrón del barrio`, `${n} people chosen at random from the neighbourhood register`) },
  { id: 'gimnasio', N: 1500, n: 75, chico: 3, quiere: P('cuántas horas a la semana entrenan los 1500 socios de un gimnasio', 'how many hours a week the 1500 members of a gym train'),
    ok: n => P(`${n} socios elegidos al azar de la lista de socios`, `${n} members chosen at random from the list of members`),
    grupo: P('los socios que van a la clase de las 7 de la mañana', 'the members who go to the 7 a.m. class'),
    conv: P('los socios que se ofrecen voluntarios para contestar', 'the members who volunteer to answer'),
    pocos: n => P(`${n} socios elegidos al azar de la lista de socios`, `${n} members chosen at random from the list of members`) },
  { id: 'colegio', N: 900, n: 45, chico: 3, quiere: P('cuántas horas duermen los 900 alumnos de un colegio', 'how many hours the 900 students in a school sleep'),
    ok: n => P(`${n} alumnos elegidos al azar de todos los cursos`, `${n} students chosen at random from the whole school`),
    grupo: P('los alumnos de 6.º de Primaria', 'the students in the last year of primary school'),
    conv: P('los alumnos que se apuntan voluntarios para contar cuánto duermen', 'the students who volunteer to say how much they sleep'),
    pocos: n => P(`${n} alumnos elegidos al azar de todos los cursos`, `${n} students chosen at random from the whole school`) },
  { id: 'salud', N: 3000, n: 150, chico: 4, quiere: P('cuánto miden los 3000 pacientes de un centro de salud', 'how tall the 3000 patients of a health centre are'),
    ok: n => P(`${n} pacientes elegidos al azar del listado del centro`, `${n} patients chosen at random from the centre’s list`),
    grupo: P('los pacientes de la consulta de pediatría', 'the patients of the children’s clinic'),
    conv: P('los primeros pacientes que llegan un martes por la mañana', 'the first patients who arrive on a Tuesday morning'),
    pocos: n => P(`${n} pacientes elegidos al azar del listado del centro`, `${n} patients chosen at random from the centre’s list`) },
  { id: 'pilas', N: 5000, n: 200, chico: 3, quiere: P('cuántas horas dura cada una de las 5000 pilas que fabrica una máquina en un día', 'how many hours each of the 5000 batteries a machine makes in a day lasts'),
    ok: n => P(`${n} pilas elegidas al azar de toda la producción del día`, `${n} batteries chosen at random from the whole day’s production`),
    grupo: P('las pilas de la primera caja que sale de la máquina', 'the batteries in the first box that comes out of the machine'),
    conv: P('las pilas que el encargado escoge porque se ven más nuevas', 'the batteries the manager picks because they look newer'),
    pocos: n => P(`${n} pilas elegidas al azar de toda la producción del día`, `${n} batteries chosen at random from the whole day’s production`) },
];

export const ERRORES_PREGUNTA = { dirigida: 'pregunta-dirigida', doble: 'pregunta-doble', vaga: 'pregunta-vaga' };
export const PREGUNTAS = [
  { id: 'comedor', quiere: P('saber cuántos días a la semana comen en el comedor del instituto', 'to find out how many days a week students eat in the school canteen'),
    ok: P('¿Cuántos días a la semana comes en el comedor del instituto?', 'How many days a week do you eat in the school canteen?'),
    dirigida: P('¿No crees que el comedor es tan bueno que deberías comer en él todos los días?', 'Don’t you think the canteen is so good that you should eat there every day?'),
    doble: P('¿Cuántos días a la semana comes en el comedor y cuántos de esos días repites postre?', 'How many days a week do you eat in the canteen, and on how many of those days do you have a second dessert?'),
    vaga: P('¿Comes en el comedor con frecuencia?', 'Do you often eat in the canteen?') },
  { id: 'movil', quiere: P('saber cuántas horas al día usan el móvil', 'to find out how many hours a day they use the mobile phone'),
    ok: P('¿Cuántas horas al día usas el móvil?', 'How many hours a day do you use your mobile phone?'),
    dirigida: P('Como todo el mundo usa el móvil demasiado, ¿cuántas horas al día lo usas tú?', 'Since everybody uses the phone too much, how many hours a day do you use it?'),
    doble: P('¿Cuántas horas al día usas el móvil y cuántas ves la tele?', 'How many hours a day do you use your phone, and how many do you watch TV?'),
    vaga: P('¿Usas mucho el móvil?', 'Do you use your phone a lot?') },
  { id: 'deporte', quiere: P('saber cuántos días a la semana hacen deporte', 'to find out how many days a week they do sport'),
    ok: P('¿Cuántos días a la semana haces deporte?', 'How many days a week do you do sport?'),
    dirigida: P('El deporte es buenísimo para la salud: ¿cuántos días a la semana haces deporte?', 'Sport is great for your health: how many days a week do you do sport?'),
    doble: P('¿Cuántos días a la semana haces deporte y cuántos vas andando al instituto?', 'How many days a week do you do sport, and how many do you walk to school?'),
    vaga: P('¿Haces bastante deporte?', 'Do you do enough sport?') },
  { id: 'recreo', quiere: P('saber qué opinan de la duración del recreo', 'to find out what they think about the length of the break'),
    ok: P('¿Qué te parece la duración del recreo: corta, adecuada o larga?', 'What do you think of the length of the break: short, about right or long?'),
    dirigida: P('¿No te parece que el recreo es ridículamente corto?', 'Don’t you think the break is ridiculously short?'),
    doble: P('¿Te parece que el recreo es corto y que el patio es pequeño?', 'Do you think the break is short and the playground is small?'),
    vaga: P('¿Qué tal el recreo?', 'How is the break?') },
  { id: 'lectura', quiere: P('saber cuántos libros leen al mes', 'to find out how many books they read a month'),
    ok: P('¿Cuántos libros lees al mes?', 'How many books do you read a month?'),
    dirigida: P('Leer es lo más inteligente que se puede hacer: ¿cuántos libros lees al mes?', 'Reading is the smartest thing you can do: how many books do you read a month?'),
    doble: P('¿Cuántos libros lees al mes y cuántos compras?', 'How many books do you read a month, and how many do you buy?'),
    vaga: P('¿Lees bastante?', 'Do you read a lot?') },
];

const TIPOS3 = ['metodo', 'muestra', 'pregunta'];
export function generar3Bruto(rng) {
  const tipo = rng.elegir(TIPOS3);
  if (tipo === 'metodo') {
    const s = rng.elegir(SITUACIONES_METODO);
    return { ej: 3, tipo, id: s.id, correcta: s.metodo, opciones: [...METODOS3] };
  }
  if (tipo === 'muestra') {
    const m = rng.elegir(MUESTRAS);
    return { ej: 3, tipo, id: m.id, correcta: 'ok', opciones: rng.barajar(['ok', 'grupo', 'conv', 'pocos']) };
  }
  const q = rng.elegir(PREGUNTAS);
  return { ej: 3, tipo, id: q.id, correcta: 'ok', opciones: rng.barajar(['ok', 'dirigida', 'doble', 'vaga']) };
}
export const generar3 = sinReservados(3, generar3Bruto);
export const correcta3 = it => it.opciones.indexOf(it.correcta);
export const muestra3 = it => MUESTRAS.find(m => m.id === it.id);
export const pregunta3 = it => PREGUNTAS.find(q => q.id === it.id);
export const situacion3 = it => SITUACIONES_METODO.find(s => s.id === it.id);
export const error3 = (it, i) => {
  const o = it.opciones[i];
  if (it.tipo === 'metodo') return `elige-${o}`;
  return (it.tipo === 'muestra' ? ERRORES_MUESTRA : ERRORES_PREGUNTA)[o];
};
export function etiqueta3(it, opcion, idioma) {
  if (it.tipo === 'metodo') return NOMBRE_METODO[opcion][idioma];
  if (it.tipo === 'muestra') { const m = muestra3(it); return (opcion === 'ok' ? m.ok(m.n) : opcion === 'pocos' ? m.pocos(m.chico) : m[opcion])[idioma]; }
  return pregunta3(it)[opcion][idioma];
}

// --- Solución de cualquier ítem ----------------------------------------------------------------------------------

/** { texto(idioma): la respuesta que el ejercicio da por buena } */
export function solucion(it) {
  if (it.ej === 1) return { texto: i => etiqueta1(it, it.pide, i) };
  if (it.ej === 2) return { texto: i => etiqueta2(tipoReal2(it), i) };
  return { texto: i => etiqueta3(it, it.correcta, i) };
}
export const correcta = it => [null, correcta1, correcta2, correcta3][it.ej](it);
export const errorDe = (it, i) => [null, error1, error2, error3][it.ej](it, i);
export const etiqueta = (it, i, idioma) => (it.ej === 1 ? etiqueta1(it, it.opciones[i], idioma) : it.ej === 2 ? etiqueta2(it.opciones[i], idioma) : etiqueta3(it, it.opciones[i], idioma));
