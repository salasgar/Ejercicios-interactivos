// Textos propios de «Repartos, escalas y velocidad», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en
// `api.t`. Producto con «·», coma decimal en español y punto en inglés. Las explicaciones («No lo sé» y feedback) son
// funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { aTexto } from '../_comun/decimales.js';
import {
  totalEj1, respuestaEj1, sumaEj2, totalEj2, unidadDe, respuestaEj2, CONTEXTOS_EJ3, realEj3, respuestaEj3,
  distanciaEj4, horasMinutos, respuestaEj4, racional,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const NBSP = '\u00a0';
const mcd2 = (a, b) => (b === 0 ? a : mcd2(b, a % b));

// --- Escritura de números -----------------------------------------------------------------

/** Un entero con separador de miles: 250 000 (es) / 250,000 (en). */
export const miles = (n, idioma) => {
  const s = String(n);
  if (s.length <= 4 && idioma === 'es') return s;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, idioma === 'en' ? ',' : NBSP);
};
/** Un decimal exacto en el idioma, con miles si es entero grande. */
export const num = (d, idioma) => {
  const x = d.normalizar();
  return x.k === 0 ? miles(x.m, idioma) : aTexto(x, idioma);
};
/** Tiempo en horas y minutos: «2 h 15 min», «45 min», «3 h». */
export const tiempoTexto = T => {
  const { h, m } = horasMinutos(T);
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
};
const euros = (n, idioma) => (idioma === 'en' ? `€${n}` : `${n} €`);
/** «13 €», «€13», «13 kg», «13 cards». */
const conU = (n, u, idioma) => (u === '€' ? euros(n, idioma) : `${n} ${u}`);
/** Las de `NOMBRES` (proporcion.js) que son de mujer: con todas mujeres, «cada una». */
const MUJERES = new Set(['Nora', 'Vera', 'Alma', 'Irene', 'Olga', 'Elsa', 'Rita', 'Maya']);

// --- Unidades ------------------------------------------------------------------------------

const UNIDAD_EJ1 = { dinero: { es: '€', en: '€' }, cromos: { es: 'cromos', en: 'cards' }, manzanas: { es: 'kg', en: 'kg' } };
/** Lo que va detrás de cada casilla del ejercicio 1. */
export const unidadEj1 = (ctx, idioma) => UNIDAD_EJ1[ctx][idioma];

const SENTIDO_UNIDAD = (it, idioma) => (it.sentido === 'real' ? CONTEXTOS_EJ3[it.ctx].unidad : 'cm');
export const unidadEj3 = (it, idioma) => SENTIDO_UNIDAD(it, idioma);
export const unidadEj4 = (it, idioma) => (it.tipo === 'distancia' ? 'km' : it.tipo === 'tiempo' ? 'min' : 'km/h');
export const unidadEj2 = () => '€';

// --- Textos ---------------------------------------------------------------------------------

export const TX = {
  ejercicios: [
    { nombre: { es: 'Reparto directo', en: 'Sharing in a ratio' }, detalle: { es: 'Partes proporcionales a unos números', en: 'Parts in a given ratio' } },
    { nombre: { es: 'Reparto inverso', en: 'Inverse sharing' }, detalle: { es: 'A más faltas o más tiempo, menos parte', en: 'More absences or more time, smaller share' } },
    { nombre: { es: 'Escalas', en: 'Scales' }, detalle: { es: 'Del plano a la realidad y al revés', en: 'From the drawing to real life and back' } },
    { nombre: { es: 'Velocidad, distancia y tiempo', en: 'Speed, distance and time' }, detalle: { es: 'Con horas y minutos', en: 'With hours and minutes' } },
  ],
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Repartir en partes <strong>directamente proporcionales</strong> a 2, 3 y 5 significa que al que le toca «3» recibe 3 veces lo que recibe un «1».</p>
        <ol><li>Suma las partes: 2 + 3 + 5 = 10.</li>
        <li>Calcula lo que vale <strong>una</strong> parte: total : 10. Con 100 €, una parte son 10 €.</li>
        <li>Multiplica cada razón por ese valor: 20 €, 30 € y 50 €. (Suman 100 €.)</li></ol>`,
      en: `<h2>How it works</h2>
        <p>Sharing in <strong>direct proportion</strong> to 2, 3 and 5 means that whoever gets “3” receives 3 times what a “1” gets.</p>
        <ol><li>Add the parts: 2 + 3 + 5 = 10.</li>
        <li>Find what <strong>one</strong> part is worth: total ÷ 10. With €100, one part is €10.</li>
        <li>Multiply each ratio number by that value: €20, €30 and €50. (They add up to €100.)</li></ol>`,
    },
    dinero: {
      es: (ns, rz, t) => `${ns} se reparten ${t} € de premio en partes proporcionales a ${rz}. ¿Cuánto recibe cada uno?`,
      en: (ns, rz, t) => `${ns} share a prize of €${t} in the ratio ${rz}. How much does each one get?`,
    },
    cromos: {
      es: (ns, rz, t) => `${ns} se reparten ${t} cromos en partes proporcionales a ${rz}. ¿Cuántos recibe cada uno?`,
      en: (ns, rz, t) => `${ns} share ${t} cards in the ratio ${rz}. How many does each one get?`,
    },
    manzanas: {
      es: (ns, rz, t) => `${ns} recogen ${t} kg de manzanas y se las reparten en partes proporcionales a ${rz}. ¿Cuántos kilos recibe cada uno?`,
      en: (ns, rz, t) => `${ns} pick ${t} kg of apples and share them in the ratio ${rz}. How many kilos does each one get?`,
    },
    suma: { es: 'Sumamos las partes', en: 'We add the parts' },
    unaParte: { es: 'Una parte vale', en: 'One part is worth' },
    cada: { es: 'Multiplicamos cada razón por lo que vale una parte', en: 'We multiply each ratio number by what one part is worth' },
    y: { es: ' y ', en: ' and ' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Repartir de forma <strong>inversamente proporcional</strong> a 2 y 3 significa que <strong>a más, menos</strong>: al que tiene 2 le toca más que al que tiene 3. Las partes son proporcionales a 1/2 y 1/3, es decir, a 3 y 2 (se «intercambian»).</p>
        <ol><li>Invierte los datos (y simplifica): 2 y 3 → partes 3 y 2.</li>
        <li>Suma las partes: 3 + 2 = 5, y calcula lo que vale una parte: total : 5. Con 100 €, una parte son 20 €.</li>
        <li>Multiplica: al que tiene 2 le tocan 3 · 20 = 60 €, y al que tiene 3, 2 · 20 = 40 €.</li></ol>`,
      en: `<h2>How it works</h2>
        <p>Sharing in <strong>inverse proportion</strong> to 2 and 3 means <strong>the more you have, the less you get</strong>: whoever has 2 gets more than whoever has 3. The shares are proportional to 1/2 and 1/3, that is, to 3 and 2 (they “swap”).</p>
        <ol><li>Swap the data (and simplify): 2 and 3 → parts 3 and 2.</li>
        <li>Add the parts: 3 + 2 = 5, and find what one part is worth: total ÷ 5. With €100, one part is €20.</li>
        <li>Multiply: whoever has 2 gets 3 · 20 = €60, and whoever has 3 gets 2 · 20 = €40.</li></ol>`,
    },
    faltas: {
      es: (n1, n2, a, b, t) => `${n1} y ${n2} se reparten ${t} € de premio por puntualidad, de forma inversamente proporcional a sus faltas de asistencia: ${n1} ha faltado ${a} ${a === 1 ? 'día' : 'días'} y ${n2}, ${b}. ¿Cuánto recibe ${n1}?`,
      en: (n1, n2, a, b, t) => `${n1} and ${n2} share a punctuality prize of €${t} in inverse proportion to their absences: ${n1} was absent ${a} ${a === 1 ? 'day' : 'days'} and ${n2}, ${b}. How much does ${n1} get?`,
    },
    errores: {
      es: (n1, n2, a, b, t) => `${n1} y ${n2} se reparten ${t} € de premio de forma inversamente proporcional a los errores que han cometido en un dictado: ${n1} ha cometido ${a} y ${n2}, ${b}. ¿Cuánto recibe ${n1}?`,
      en: (n1, n2, a, b, t) => `${n1} and ${n2} share a prize of €${t} in inverse proportion to the mistakes they made in a dictation: ${n1} made ${a} and ${n2}, ${b}. How much does ${n1} get?`,
    },
    tiempo: {
      es: (n1, n2, a, b, t) => `${n1} y ${n2} se reparten ${t} € de premio de forma inversamente proporcional al tiempo que han tardado en una prueba: ${n1} ha tardado ${a} min y ${n2}, ${b} min. ¿Cuánto recibe ${n1}?`,
      en: (n1, n2, a, b, t) => `${n1} and ${n2} share a prize of €${t} in inverse proportion to the time they took in a test: ${n1} took ${a} min and ${n2}, ${b} min. How much does ${n1} get?`,
    },
    campo: { es: 'Recibe', en: 'Gets' },
    invertimos: { es: 'Invertimos los datos y simplificamos: las partes son', en: 'We swap the data and simplify: the parts are' },
    suma: { es: 'Sumamos las partes', en: 'We add the parts' },
    unaParte: { es: 'Una parte vale', en: 'One part is worth' },
    primero: { es: 'Multiplicamos la parte de', en: 'We multiply the part of' },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Escala <strong>1 : 50</strong> significa que <strong>1 cm del dibujo son 50 cm de la realidad</strong>.</p>
        <ul><li><strong>Del dibujo a la realidad</strong>: multiplica por la escala y <strong>cambia la unidad</strong>. 8 cm en un plano 1 : 50 son 8 · 50 = 400 cm = 4 m.</li>
        <li><strong>De la realidad al dibujo</strong>: pasa todo a cm y <strong>divide</strong> entre la escala. 4 m = 400 cm, y 400 : 50 = 8 cm.</li></ul>
        <p>100 cm = 1 m y 100 000 cm = 1 km.</p>`,
      en: `<h2>How it works</h2>
        <p>Scale <strong>1 : 50</strong> means that <strong>1 cm on the drawing is 50 cm in real life</strong>.</p>
        <ul><li><strong>From the drawing to real life</strong>: multiply by the scale and <strong>change the unit</strong>. 8 cm on a 1 : 50 plan is 8 · 50 = 400 cm = 4 m.</li>
        <li><strong>From real life to the drawing</strong>: change everything to cm and <strong>divide</strong> by the scale. 4 m = 400 cm, and 400 ÷ 50 = 8 cm.</li></ul>
        <p>100 cm = 1 m and 100,000 cm = 1 km.</p>`,
    },
    mapa: {
      real: { es: (n, cm) => `En un mapa de escala 1 : ${n}, la distancia entre dos pueblos mide ${cm} cm. ¿Cuántos kilómetros hay entre ellos en la realidad?`, en: (n, cm) => `On a map with scale 1 : ${n}, the distance between two villages is ${cm} cm. How many kilometres apart are they in real life?` },
      plano: { es: (n, r) => `Dos pueblos están a ${r} km. ¿Cuántos centímetros los separan en un mapa de escala 1 : ${n}?`, en: (n, r) => `Two villages are ${r} km apart. How many centimetres apart are they on a map with scale 1 : ${n}?` },
    },
    piso: {
      real: { es: (n, cm) => `En el plano de un piso, de escala 1 : ${n}, el salón mide ${cm} cm de largo. ¿Cuántos metros mide en la realidad?`, en: (n, cm) => `On the plan of a flat, with scale 1 : ${n}, the living room is ${cm} cm long. How many metres long is it in real life?` },
      plano: { es: (n, r) => `Un salón mide ${r} m de largo. ¿Cuántos centímetros mide en un plano de escala 1 : ${n}?`, en: (n, r) => `A living room is ${r} m long. How many centimetres long is it on a plan with scale 1 : ${n}?` },
    },
    coche: {
      real: { es: (n, cm) => `Una maqueta de un coche, a escala 1 : ${n}, mide ${cm} cm de largo. ¿Cuántos metros mide el coche de verdad?`, en: (n, cm) => `A model car, at scale 1 : ${n}, is ${cm} cm long. How many metres long is the real car?` },
      plano: { es: (n, r) => `Un coche mide ${r} m de largo. ¿Cuántos centímetros mide su maqueta a escala 1 : ${n}?`, en: (n, r) => `A car is ${r} m long. How many centimetres long is its model at scale 1 : ${n}?` },
    },
    torre: {
      real: { es: (n, cm) => `La maqueta de una torre, a escala 1 : ${n}, mide ${cm} cm de alto. ¿Cuántos metros mide la torre de verdad?`, en: (n, cm) => `A model of a tower, at scale 1 : ${n}, is ${cm} cm tall. How many metres tall is the real tower?` },
      plano: { es: (n, r) => `Una torre mide ${r} m de alto. ¿Cuántos centímetros mide su maqueta a escala 1 : ${n}?`, en: (n, r) => `A tower is ${r} m tall. How many centimetres tall is its model at scale 1 : ${n}?` },
    },
    cmReales: { es: 'En la realidad son', en: 'In real life that is' },
    cmPlano: { es: 'Pasamos a centímetros', en: 'We change to centimetres' },
    escala: {
      mapa: { es: '1 cm del mapa son', en: '1 cm on the map is' },
      piso: { es: '1 cm del plano son', en: '1 cm on the plan is' },
      coche: { es: '1 cm de la maqueta son', en: '1 cm on the model is' },
      torre: { es: '1 cm de la maqueta son', en: '1 cm on the model is' },
    },
    cambio: { es: 'Cambiamos de unidad', en: 'We change the unit' },
    dividimos: { es: 'Dividimos entre la escala', en: 'We divide by the scale' },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Con velocidad constante: <strong>distancia = velocidad · tiempo</strong>, con la velocidad en km/h y el tiempo <strong>en horas</strong>.</p>
        <ul><li>Pasa los minutos a horas: 30 min = 0,5 h, 15 min = 0,25 h. Ojo: <strong>2 h 15 min no es 2,15 h</strong>, es 2,25 h (135 min : 60).</li>
        <li>Distancia: a 80 km/h durante 1 h 30 min (1,5 h), 80 · 1,5 = 120 km.</li>
        <li>Velocidad = distancia : tiempo. Tiempo = distancia : velocidad (sale en horas; ×60 para minutos).</li></ul>`,
      en: `<h2>How it works</h2>
        <p>At constant speed: <strong>distance = speed · time</strong>, with the speed in km/h and the time <strong>in hours</strong>.</p>
        <ul><li>Change the minutes to hours: 30 min = 0.5 h, 15 min = 0.25 h. Careful: <strong>2 h 15 min is not 2.15 h</strong>, it is 2.25 h (135 min ÷ 60).</li>
        <li>Distance: at 80 km/h for 1 h 30 min (1.5 h), 80 · 1.5 = 120 km.</li>
        <li>Speed = distance ÷ time. Time = distance ÷ speed (it comes out in hours; ×60 for minutes).</li></ul>`,
    },
    sujeto: {
      pie: { es: { n: 'Una excursionista', v: 'camina' }, en: { n: 'A hiker', v: 'walks', el: 'she', su: 'her' } },
      bici: { es: { n: 'Un ciclista', v: 'pedalea' }, en: { n: 'A cyclist', v: 'rides', el: 'he', su: 'his' } },
      coche: { es: { n: 'Un coche', v: 'circula' }, en: { n: 'A car', v: 'drives', el: 'it', su: 'its' } },
      tren: { es: { n: 'Un tren', v: 'avanza' }, en: { n: 'A train', v: 'travels', el: 'it', su: 'its' } },
    },
    distancia: {
      es: (s, v, T) => `${s.n} ${s.v} a ${v} km/h, sin parar, durante ${T}. ¿Cuántos kilómetros recorre?`,
      en: (s, v, T) => `${s.n} ${s.v} at ${v} km/h, without stopping, for ${T}. How many kilometres does ${s.el} cover?`,
    },
    tiempo: {
      es: (s, v, d) => `${s.n} ${s.v} a ${v} km/h, sin parar. ¿Cuántos minutos tarda en recorrer ${d} km?`,
      en: (s, v, d) => `${s.n} ${s.v} at ${v} km/h, without stopping. How many minutes does ${s.el} take to cover ${d} km?`,
    },
    velocidad: {
      es: (s, d, T) => `${s.n} recorre ${d} km en ${T}, a velocidad constante. ¿A qué velocidad va, en km/h?`,
      en: (s, d, T) => `${s.n} covers ${d} km in ${T}, at constant speed. What is ${s.su} speed, in km/h?`,
    },
    horas: { es: 'Pasamos el tiempo a horas', en: 'We change the time to hours' },
    hastaAqui: { es: 'Multiplicamos velocidad por tiempo', en: 'We multiply speed by time' },
    velocidadFormula: { es: 'Velocidad = distancia : tiempo', en: 'Speed = distance ÷ time' },
    tiempoFormula: { es: 'Tiempo = distancia : velocidad (en horas)', en: 'Time = distance ÷ speed (in hours)' },
    aMinutos: { es: 'Pasamos a minutos (multiplicamos por 60)', en: 'We change to minutes (multiply by 60)' },
  },
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
    campo: { es: 'Resultado', en: 'Result' },
  },
};

// --- Enunciados -----------------------------------------------------------------------------

const lista = (nombres, idioma) => (nombres.length === 2 ? nombres.join(idioma === 'en' ? ' and ' : ' y ') : `${nombres.slice(0, -1).join(', ')}${idioma === 'en' ? ' and ' : ' y '}${nombres.at(-1)}`);
const razonTexto = razones => razones.join(' : ');

export const enunciado1 = (it, { tt, idioma }) => {
  const texto = tt(TX.ej1[it.ctx])(lista(it.nombres, idioma), razonTexto(it.razones), totalEj1(it));
  return `<p class="instruccion">${idioma === 'es' && it.nombres.every(n => MUJERES.has(n)) ? texto.replace('cada uno', 'cada una') : texto}</p>`;
};

export const enunciado2 = (it, { tt }) =>
  `<p class="instruccion">${tt(TX.ej2[it.ctx])(it.nombres[0], it.nombres[1], it.a, it.b, totalEj2(it))}</p>`;

/** Espacio duro entre el número y su unidad y en «1 : 250»: a 375 px se partía «33 / cm» y «1 / m» (ej. 3; y «km/h», «h», «min» del ej. 4). */
const duro = t => t.replace(/(\d) (?=(?:cm|m|km|h|min)\b)/g, `$1${NBSP}`).replace(/(\d) : (?=\d)/g, `$1${NBSP}:${NBSP}`);

export const enunciado3 = (it, { tt, idioma }) => {
  const n = miles(it.n, idioma);
  const texto = tt(TX.ej3[it.ctx][it.sentido]);
  return `<p class="instruccion">${duro(it.sentido === 'real' ? texto(n, it.cm) : texto(n, num(realEj3(it), idioma)))}</p>`;
};

export const enunciado4 = (it, { tt }) => {
  const s = tt(TX.ej4.sujeto[it.veh]);
  const d = distanciaEj4(it);
  if (it.tipo === 'distancia') return `<p class="instruccion">${duro(tt(TX.ej4.distancia)(s, it.v, tiempoTexto(it.T)))}</p>`;
  if (it.tipo === 'tiempo') return `<p class="instruccion">${duro(tt(TX.ej4.tiempo)(s, it.v, d))}</p>`;
  return `<p class="instruccion">${duro(tt(TX.ej4.velocidad)(s, d, tiempoTexto(it.T)))}</p>`;
};

// --- Explicaciones ------------------------------------------------------------------------

const ol = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

export function explica1(it, { tt, idioma }) {
  const x = TX.ej1;
  const suma = it.razones.reduce((a, b) => a + b, 0);
  const u = unidadEj1(it.ctx, idioma);
  const total = totalEj1(it);
  const buenas = respuestaEj1(it);
  const pasos = [
    `${tt(x.suma)}: ${cuenta(`${it.razones.join(' + ')} = ${suma}`)}.`,
    `${tt(x.unaParte)}: ${cuenta(`${total} : ${suma} = ${conU(it.k, u, idioma)}`)}.`,
    `${tt(x.cada)}: ${it.razones.map((r, i) => `${it.nombres[i]} ${cuenta(`${r} · ${it.k} = ${buenas[i].m}`)}`).join('; ')}.`,
  ];
  return `${ol(pasos)}${final(tt, cuenta(it.nombres.map((n, i) => `${n}: ${conU(buenas[i].m, u, idioma)}`).join('; ')))}`;
}

export function explica2(it, { tt, idioma }) {
  const x = TX.ej2;
  const g = unidadDe(it);
  const p = it.a / g;
  const q = it.b / g;
  const suma = sumaEj2(it);
  const resp = respuestaEj2(it);
  const pasos = [
    `${tt(x.invertimos)} ${cuenta(`${it.nombres[0]}: ${q}`)} ${idioma === 'en' ? 'and' : 'y'} ${cuenta(`${it.nombres[1]}: ${p}`)}${g > 1 ? ` (${it.b}, ${it.a} ${idioma === 'en' ? 'divided by' : 'entre'} ${g})` : ''}.`,
    `${tt(x.suma)}: ${cuenta(`${q} + ${p} = ${suma}`)}. ${tt(x.unaParte)}: ${cuenta(`${totalEj2(it)} : ${suma} = ${euros(it.k, idioma)}`)}.`,
    `${tt(x.primero)} ${it.nombres[0]}: ${cuenta(`${q} · ${it.k} = ${euros(resp.m, idioma)}`)}.`,
  ];
  return `${ol(pasos)}${final(tt, cuenta(euros(resp.m, idioma)))}`;
}

export function explica3(it, { tt, idioma }) {
  const x = TX.ej3;
  const c = CONTEXTOS_EJ3[it.ctx];
  const real = realEj3(it);
  const n = miles(it.n, idioma);
  const f = miles(c.f, idioma);
  const pasos = [];
  if (it.sentido === 'real') {
    pasos.push(`${tt(x.escala[it.ctx])} ${cuenta(`${n} cm`)}.`);
    pasos.push(`${tt(x.cmReales)}: ${cuenta(`${it.cm} · ${n} = ${miles(it.cm * it.n, idioma)} cm`)}.`);
    pasos.push(`${tt(x.cambio)} (${f} cm = 1 ${c.unidad}): ${cuenta(`${miles(it.cm * it.n, idioma)} : ${f} = ${num(real, idioma)} ${c.unidad}`)}.`);
    return duro(`${ol(pasos)}${final(tt, cuenta(`${num(real, idioma)} ${c.unidad}`))}`);
  }
  const enCm = racional(real.m * c.f, 10 ** real.k);
  pasos.push(`${tt(x.cmPlano)} (1 ${c.unidad} = ${f} cm): ${cuenta(`${num(real, idioma)} · ${f} = ${num(enCm, idioma)} cm`)}.`);
  pasos.push(`${tt(x.dividimos)}: ${cuenta(`${num(enCm, idioma)} : ${n} = ${it.cm} cm`)}.`);
  return duro(`${ol(pasos)}${final(tt, cuenta(`${it.cm} cm`))}`);
}

/** d : v horas, simplificado: «3», «2,5» o «7/4». */
const horasDe = (d, v, idioma) => {
  const h = racional(d, v);
  if (h) return num(h, idioma);
  const g = mcd2(d, v);
  return `${d / g}/${v / g}`;
};

export function explica4(it, { tt, idioma }) {
  const x = TX.ej4;
  const d = distanciaEj4(it);
  const hr = racional(it.T, 60);
  const horasAprox = hr ? `${num(hr, idioma)} h` : `${it.T / mcd2(it.T, 60)}/${60 / mcd2(it.T, 60)} h`;
  // «3 h 40 min = 3 · 60 + 40 = 220 min = 220 : 60 = 11/3 h»: de dónde sale el 220, no solo el 220.
  const aMin = it.T > 60 ? ` = ${Math.floor(it.T / 60)} · 60 + ${it.T % 60} = ${it.T} min` : '';
  const horas = `${tt(x.horas)}: ${cuenta(`${tiempoTexto(it.T)}${aMin} = ${it.T} : 60 = ${horasAprox}`)}.`;
  const resp = respuestaEj4(it);
  const u = unidadEj4(it, idioma);
  // Con horas enteras («2 h») el tiempo ya está en horas: nada que pasar.
  const enteras = it.T % 60 === 0 ? it.T / 60 : null;
  let pasos;
  if (it.tipo === 'distancia' && enteras) {
    pasos = [`${tt(x.hastaAqui)}: ${cuenta(`${it.v} · ${enteras} = ${d}`)} km.`];
  } else if (it.tipo === 'distancia') {
    pasos = [horas, `${tt(x.hastaAqui)}: ${cuenta(`${it.v} · ${it.T} : 60 = ${d}`)} km.`];
  } else if (it.tipo === 'velocidad' && enteras) {
    pasos = [`${tt(x.velocidadFormula)}: ${cuenta(`${d} : ${enteras} = ${it.v}`)} km/h.`];
  } else if (it.tipo === 'velocidad') {
    pasos = [horas, `${tt(x.velocidadFormula)}: ${cuenta(`${d} : (${it.T} : 60) = ${d} · 60 : ${it.T} = ${it.v}`)} km/h.`];
  } else {
    pasos = [
      `${tt(x.tiempoFormula)}: ${cuenta(`${d} : ${it.v} = ${horasDe(d, it.v, idioma)} h`)}.`,
      `${tt(x.aMinutos)}: ${cuenta(`${d} · 60 : ${it.v} = ${it.T}`)} min.`,
    ];
  }
  return duro(`${ol(pasos)}${final(tt, cuenta(`${num(resp, idioma)} ${u}`))}`);
}

// --- Feedback de un fallo --------------------------------------------------------------------

/** Fallo: lo que escribió el alumno (HTML ya formado) seguido de la explicación del ítem. */
export function feedback(ejercicio, it, escrito, textos) {
  const explica = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 }[ejercicio](it, textos);
  return `<p>${textos.tt(TX.comunes.tu_respuesta)} ${cuenta(escrito)}.</p>${explica}`;
}

export const respuestaCorrecta = { 1: respuestaEj1, 2: respuestaEj2, 3: respuestaEj3, 4: respuestaEj4 };
