// Textos de «Medir y localizar» de 2.º (ficha 63 del reparto P2E), siempre { es, en }. Las explicaciones
// («No lo sé» y feedback) son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import * as G from '../_comun/geometria2.js';
import {
  nombreError, ERRORES_USADOS, dec, contexto1, valor1, solucion1, ESCALERA_LONG, ESCALERA_SUP, NOMBRE_UNIDAD,
  MAGNITUD_BANCO, UNIDAD_BANCO, ESTIMACION_BANCO, NOMBRE_MAGNITUD, cantidad3, INSTRUMENTOS, LUGARES,
  nombreCelda, celdaDe, casillaCorrecta, camino5, formasCalculo,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const NBSP = ' ';
const num = (x, idioma) => G.medidaTexto(x, null, idioma);
const con = (x, u, idioma) => G.medidaTexto(x, u, idioma);
const solucionP = (tt, texto) => `<p>${tt(P('Solución', 'Solution'))}: ${cuenta(texto)}</p>`;
const pregunta = t => `<p class="instruccion">${t}</p>`;
const problema = t => `<p class="problema">${t}</p>`;

// --- Ej. 1 --------------------------------------------------------------------------------------------

export const enunciado1 = (it, idioma) => {
  const c = contexto1(it.ctx);
  const frase = c[idioma].replace('{v}', con(valor1(it), it.de, idioma));
  const a = NOMBRE_UNIDAD[it.a][idioma];
  return `${problema(frase)}${pregunta(idioma === 'en' ? `Give it in ${a} (${it.a}). Type only the number.` : `Exprésalo en ${a} (${it.a}). Escribe solo el número.`)}`;
};

export function explica1(it, { tt, idioma }) {
  const esc = it.mag === 'long' ? ESCALERA_LONG : ESCALERA_SUP;
  const i = esc.indexOf(it.de), j = esc.indexOf(it.a);
  const n = Math.abs(j - i), pasa = j > i;
  const f = it.mag === 'long' ? 10 : 100;
  const factor = f ** n;
  const ruta = (i < j ? esc.slice(i, j + 1) : esc.slice(j, i + 1).reverse()).join(' → ');
  const guia = it.mag === 'long'
    ? P('En las longitudes cada unidad es 10 veces mayor que la siguiente', 'For lengths each unit is 10 times bigger than the next one')
    : P('En las superficies cada unidad es 100 veces mayor que la siguiente (1 ha = 1 hm² = 10 000 m²)', 'For areas each unit is 100 times bigger than the next one (1 ha = 1 hm² = 10 000 m²)');
  const v = valor1(it), r = solucion1(it);
  const pasos = [
    `${tt(guia)}.`,
    `${tt(P('Escalones', 'Steps'))}: ${cuenta(ruta)} = ${n} ${tt(P(n === 1 ? 'salto' : 'saltos', n === 1 ? 'step' : 'steps'))}.`,
    pasa
      ? `${tt(P('La unidad nueva es más pequeña: cabe más veces, se multiplica', 'The new unit is smaller: more fit, so multiply'))}: ${cuenta(`${num(v, idioma)} · ${num(factor, idioma)} = ${num(r, idioma)}`)}`
      : `${tt(P('La unidad nueva es más grande: caben menos veces, se divide', 'The new unit is bigger: fewer fit, so divide'))}: ${cuenta(`${num(v, idioma)} : ${num(factor, idioma)} = ${num(r, idioma)}`)}`,
  ];
  return `${lista(pasos)}${solucionP(tt, con(r, it.a, idioma))}`;
}

// --- Ej. 2 --------------------------------------------------------------------------------------------

const banco2 = it => (it.modo === 'magnitud' ? MAGNITUD_BANCO : it.modo === 'unidad' ? UNIDAD_BANCO : ESTIMACION_BANCO).find(c => c.id === it.id);

export function enunciado2(it, idioma) {
  const c = banco2(it);
  const en = idioma === 'en';
  if (it.modo === 'magnitud') return problema(en ? `To find out ${c.en}, which quantity do you have to measure?` : `Para saber ${c.es}, ¿qué magnitud hay que medir?`);
  if (it.modo === 'unidad') return problema(en ? `You want to measure ${c.en}. Which unit is the most sensible?` : `Quieres medir ${c.es}. ¿Qué unidad es la más razonable?`);
  return problema(en ? `Which is a sensible value for ${c.en}?` : `¿Cuál es un valor razonable para ${c.es}?`);
}
export const etiqueta2 = (it, i, idioma) => it.opciones[i][idioma];

const DEFINICION = {
  long: P('La longitud mide lo largo que es algo (una línea): se da en m, cm, km…', 'Length measures how long something is (a line): it is given in m, cm, km…'),
  sup: P('La superficie mide cuánto espacio cubre algo (lo que se pinta o se cubre): se da en m², cm², ha…', 'Area measures how much space something covers (what you paint or cover): it is given in m², cm², ha…'),
  ang: P('La amplitud mide cuánto se abre un giro o una inclinación: se da en grados.', 'Angle measures how wide a turn or a tilt is: it is given in degrees.'),
};

export function explica2(it, { tt, idioma }) {
  const c = banco2(it);
  const en = idioma === 'en';
  if (it.modo === 'magnitud') {
    const m = c.mag;
    const pasos = [`${tt(P(`Se trata de ${c.es}.`, `It is about ${c.en}.`))}`, tt(DEFINICION[m])];
    return `${lista(pasos)}${solucionP(tt, tt(NOMBRE_MAGNITUD[m]))}`;
  }
  if (it.modo === 'unidad') {
    const guia = c.mag === 'ang'
      ? P('Los ángulos se miden en grados.', 'Angles are measured in degrees.')
      : c.mag === 'long' ? P('Es una longitud: la unidad tiene que ser de longitud (m, cm, km, mm).', 'It is a length: the unit must be a length unit (m, cm, km, mm).')
        : P('Es una superficie: la unidad tiene que ser de superficie (cuadrada: m², cm², ha, km²).', 'It is an area: the unit must be an area unit (squared: m², cm², ha, km²).');
    const tam = c.mag === 'ang' ? '' : `${tt(P(`Además, ${c.es} es del orden de ${con(c.v, c.u, 'es')}: con esa unidad sale un número manejable.`, `Also, ${c.en} is about ${con(c.v, c.u, 'en')}: with that unit the number is easy to handle.`))}`;
    return `${lista([tt(guia), tam].filter(Boolean))}${solucionP(tt, c.u)}`;
  }
  const otros = it.opciones.filter((_, i) => i !== it.correcta).map(o => o[idioma]).join(en ? ', ' : ', ');
  const pasos = [
    `${tt(P(`Se busca un valor real para ${c.es}: ${con(dec(c.m, c.s), c.u, 'es')}.`, `The real-life value for ${c.en} is ${con(dec(c.m, c.s), c.u, 'en')}.`))}`,
    `${tt(P('Los otros están 10 o 100 veces por encima o por debajo de lo creíble', 'The others are 10 or 100 times above or below anything believable'))}: ${cuenta(otros)}.`,
  ];
  return `${lista(pasos)}${solucionP(tt, it.opciones[it.correcta][idioma])}`;
}

// --- Ej. 3 --------------------------------------------------------------------------------------------

const vez = (k, idioma) => (idioma === 'en' ? `by ${k}` : `por ${k}`);
export function enunciado3(it, idioma) {
  const q = cantidad3(it.q), k = it.k, v = k ** it.dc;
  const acc = q.acc(k)[idioma], cant = q.cant[idioma];
  return `${problema(idioma === 'en'
    ? `A classmate says: “If ${acc}, ${cant} is ${it.dc === 1 ? 'also ' : ''}multiplied ${vez(v, idioma)}.” Is that true?`
    : `Un compañero dice: «Si ${acc}, ${cant} ${it.dc === 1 ? 'también ' : ''}se multiplica ${vez(v, idioma)}». ¿Es verdad?`)}`;
}
export function etiqueta3(it, i, idioma) {
  const { deg } = it.opciones[i];
  const v = it.k ** deg;
  const sent = deg === it.dc ? (idioma === 'en' ? 'Yes, it is true' : 'Sí, es verdad') : (idioma === 'en' ? 'No, it is false' : 'No, es falso');
  const res = deg === 0
    ? (idioma === 'en' ? 'it does not change' : 'no cambia')
    : (idioma === 'en' ? `it is multiplied ${vez(v, idioma)}` : `se multiplica ${vez(v, idioma)}`);
  return `${sent}: ${res}.`;
}
const motivo3 = (q, k, idioma) => {
  if (q.d === 1 && q.porque) return q.porque(k)[idioma];
  return idioma === 'en'
    ? `the area multiplies two measurements (length · width, or radius · radius) and each one is multiplied by ${k}: ${k} · ${k} = ${k * k}`
    : `el área multiplica dos medidas (largo por ancho, o radio por radio) y cada una se multiplica por ${k}: ${k} · ${k} = ${k * k}`;
};
export function explica3(it, { tt, idioma }) {
  const q = cantidad3(it.q), k = it.k;
  const f1 = dec(q.f(1), q.s), fk = dec(q.f(k), q.s);
  const pasos = [
    `${tt(P('Se prueba con números', 'Try it with numbers'))}: ${cuenta(`${q.med(1)[idioma]} → ${con(f1, q.u, idioma)}`)}; ${cuenta(`${q.med(k)[idioma]} → ${con(fk, q.u, idioma)}`)}.`,
    `${tt(P('Se compara', 'Compare'))}: ${cuenta(`${num(fk, idioma)} : ${num(f1, idioma)} = ${num(k ** q.d, idioma)}`)}.`,
    `${tt(P('Porque', 'Because'))} ${motivo3(q, k, idioma)}.`,
  ];
  const v = k ** it.d;
  const dicho = it.dc === it.d ? tt(P('Sí, es verdad', 'Yes, it is true')) : tt(P('No es verdad', 'No, it is not true'));
  return `${lista(pasos)}${solucionP(tt, `${dicho}: ${idioma === 'en' ? `it is multiplied by ${v}` : `se multiplica por ${v}`}`)}`;
}

// --- Ej. 4 --------------------------------------------------------------------------------------------

const DIVISION = {
  regla: P('cada raya es 1 mm', 'each mark is 1 mm'),
  cinta: P('cada raya es 1 cm', 'each mark is 1 cm'),
  rueda: P('cada raya es 1 m', 'each mark is 1 m'),
  calibre: P('cada raya es 0,1 mm', 'each mark is 0.1 mm'),
};
const DIVISION_EN = { calibre: 'each mark is 0.1 mm' };
const instr = it => INSTRUMENTOS.find(c => c.id === it.ctx);
const divisionTexto = (it, idioma) => (idioma === 'en' ? (DIVISION_EN[it.ctx] ?? DIVISION[it.ctx].en) : DIVISION[it.ctx].es);

export function enunciado4(it, idioma) {
  if (it.modo === 'instrumento') {
    const c = instr(it);
    return idioma === 'en'
      ? `${problema(`You measure ${c.objeto.en} with ${c.inst.en}. The end reaches mark number ${it.m} (${divisionTexto(it, 'en')}).`)}${pregunta(`How should the length be written in ${it.u}, with the precision of the instrument (no less, no more)?`)}`
      : `${problema(`Mides ${c.objeto.es} con ${c.inst.es}. El extremo llega a la raya número ${it.m} (${divisionTexto(it, 'es')}).`)}${pregunta(`¿Cómo se escribe la longitud en ${it.u}, con la precisión del instrumento (ni menos ni más)?`)}`;
  }
  const f = formasCalculo(it.dm);
  return idioma === 'en'
    ? `${problema(`The diameter of a round lid is ${con(it.d, 'cm', 'en')}, measured with a ruler marked in millimetres. The calculator gives the circumference 3.14 · ${num(it.d, 'en')} = ${num(f.todas, 'en')} cm.`)}${pregunta('How should the result be given so that it is as precise as the data, no more?')}`
    : `${problema(`El diámetro de una tapa redonda mide ${con(it.d, 'cm', 'es')}, medido con una regla graduada en milímetros. La calculadora da la circunferencia 3,14 · ${num(it.d, 'es')} = ${num(f.todas, 'es')} cm.`)}${pregunta('¿Cómo hay que dar el resultado para que sea tan preciso como los datos, ni más?')}`;
}
export const etiqueta4 = (it, i, idioma) => it.opciones[i][idioma];

export function explica4(it, { tt, idioma }) {
  const bien = it.opciones[it.correcta][idioma];
  if (it.modo === 'instrumento') {
    const c = instr(it);
    const pasos = [
      `${tt(P(`Raya número ${it.m}, y ${divisionTexto(it, 'es')}: la lectura es ${cuenta(bien)}.`, `Mark number ${it.m}, and ${divisionTexto(it, 'en')}: the reading is ${cuenta(bien)}.`))}`,
      `${tt(P(`Ese instrumento llega hasta ${c.dec === 0 ? 'los metros' : c.dec === 1 ? 'las décimas' : 'las centésimas'}: dar menos cifras tira precisión y dar más es inventarlas.`, `That instrument goes down to ${c.dec === 0 ? 'metres' : c.dec === 1 ? 'tenths' : 'hundredths'}: fewer digits throw precision away and more digits make them up.`))}`,
    ];
    return `${lista(pasos)}${solucionP(tt, bien)}`;
  }
  const f = formasCalculo(it.dm);
  const pasos = [
    `${tt(P(`El diámetro tiene una cifra decimal (milímetros): el resultado no puede ser más preciso que eso.`, 'The diameter has one decimal place (millimetres): the result cannot be more precise than that.'))}`,
    `${tt(P('Se redondea a las décimas de centímetro', 'Round to tenths of a centimetre'))}: ${cuenta(`${num(f.todas, idioma)} ≈ ${num(f.decimas, idioma)}`)}.`,
  ];
  return `${lista(pasos)}${solucionP(tt, bien)}`;
}

// --- Ej. 5 --------------------------------------------------------------------------------------------

const lugarDe = (it, i) => it.lugares[i];
const nombreLugar = (l, idioma) => LUGARES.find(x => x.id === l.id).nombre[idioma];
/** «de» o «a» delante del nombre de un lugar, con la contracción del español («del parque», «al teatro»). */
const conPrep = (prep, l) => `${prep} ${nombreLugar(l, 'es')}`.replace(/^de el /, 'del ').replace(/^a el /, 'al ');
const leyenda = (it, idioma) => it.lugares.map(l => `${l.letra} = ${nombreLugar(l, idioma).replace(/^(el|la|the) /, '')}`).join('; ');

export function mapaDe(it, idioma, { conCamino = false } = {}) {
  const lugares = it.lugares.map(l => ({ col: l.col, fila: l.fila, letra: l.letra, nombre: LUGARES.find(x => x.id === l.id).nombre }));
  const oculto = it.modo === 'tocar-coord' || it.modo === 'tocar-lugar' ? [casillaCorrecta(it)] : [];
  return G.mapa({ columnas: it.columnas, filas: it.filas, lugares, idioma, oculto, camino: conCamino ? camino5(it) : undefined });
}

export function enunciado5(it, idioma) {
  const en = idioma === 'en';
  const ley = `<p class="leyenda">${en ? 'Key' : 'Leyenda'}: ${leyenda(it, idioma)}.</p>`;
  if (it.modo === 'tocar-coord') return `${pregunta(en ? `Tap the square ${casillaCorrecta(it)}. (The letter is the column, the number is the row.)` : `Toca la casilla ${casillaCorrecta(it)}. (La letra es la columna y el número, la fila.)`)}`;
  if (it.modo === 'tocar-lugar') {
    const l = it.lugares.find(x => x.id === it.lugarObjetivo);
    return `${ley}${pregunta(en ? `Tap the square where ${nombreLugar(l, 'en')} (${l.letra}) is.` : `Toca la casilla donde está ${nombreLugar(l, 'es')} (${l.letra}).`)}`;
  }
  const a = lugarDe(it, it.desde), b = lugarDe(it, it.hasta);
  if (it.modo === 'recorrido') {
    return `${ley}${pregunta(en ? `To go from ${nombreLugar(a, 'en')} (${a.letra}) to ${nombreLugar(b, 'en')} (${b.letra}), which route is right? (North is up; first east or west, then north or south.)` : `Para ir ${conPrep('de', a)} (${a.letra}) ${conPrep('a', b)} (${b.letra}), ¿qué recorrido es el correcto? (El norte está arriba; primero al este o al oeste y después al norte o al sur.)`)}`;
  }
  return `${ley}${pregunta(en ? `The dashed path goes from ${nombreLugar(a, 'en')} (${a.letra}) to ${nombreLugar(b, 'en')} (${b.letra}). Which route does it show? (North is up.)` : `El camino a trazos va ${conPrep('de', a)} (${a.letra}) ${conPrep('a', b)} (${b.letra}). ¿Qué recorrido representa? (El norte está arriba.)`)}`;
}
export const etiqueta5 = (it, i, idioma) => G.recorridoATexto(it.opciones[i].r, idioma);

export function explica5(it, { tt, idioma }) {
  const en = idioma === 'en';
  if (it.modo === 'tocar-coord' || it.modo === 'tocar-lugar') {
    const o = it.objetivo, nombre = nombreCelda(o);
    const col = G.nombreCasilla(o.col, 1).replace(/\d+/, '');
    const pasos = [
      `${tt(P(`La letra dice la columna (de izquierda a derecha) y el número la fila (de arriba abajo).`, 'The letter gives the column (left to right) and the number gives the row (top to bottom).'))}`,
      `${cuenta(nombre)}: ${tt(P(`columna ${col} (la ${o.col + 1}.ª) y fila ${o.fila}`, `column ${col} (number ${o.col + 1}) and row ${o.fila}`))}.`,
    ];
    return `${lista(pasos)}${solucionP(tt, nombre)}`;
  }
  const d = celdaDe(it, it.desde), h = celdaDe(it, it.hasta);
  const r = G.recorrido(d, h), [a, b] = r;
  const pasos = [
    `${tt(P(`Se sale de la casilla ${nombreCelda(d)} y se llega a la ${nombreCelda(h)}.`, `You start at square ${nombreCelda(d)} and arrive at ${nombreCelda(h)}.`))}`,
    `${tt(P('Columnas', 'Columns'))}: ${cuenta(`${nombreCelda(d).replace(/\d+/, '')} → ${nombreCelda(h).replace(/\d+/, '')}`)} = ${G.recorridoATexto([a], idioma)}.`,
    `${tt(P('Filas (el norte está arriba: el número baja al ir al norte)', 'Rows (north is up: the number goes down when going north)'))}: ${cuenta(`${d.fila} → ${h.fila}`)} = ${G.recorridoATexto([b], idioma)}.`,
  ];
  return `${lista(pasos)}${solucionP(tt, G.recorridoATexto(r, idioma))}`;
}

export const etiquetaOpcion = (ej, it, i, idioma) => [null, null, etiqueta2, etiqueta3, etiqueta4, etiqueta5][ej](it, i, idioma);

// --- Textos generales --------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('Unidades de longitud y superficie', 'Units of length and area'), detalle: P('Cambiar de unidad (con hectáreas)', 'Changing unit (with hectares)') },
    { nombre: P('¿Qué se mide y en qué?', 'What is measured, and in what?'), detalle: P('Magnitud, unidad y estimación', 'Quantity, unit and estimation') },
    { nombre: P('Conjeturas', 'Conjectures'), detalle: P('¿Qué pasa si el lado se multiplica?', 'What if the side is multiplied?') },
    { nombre: P('¿Con qué precisión?', 'How precise?'), detalle: P('Cuántas cifras dar', 'How many digits to give') },
    { nombre: P('En el plano o el mapa', 'On the plan or map'), detalle: P('Casillas y recorridos', 'Squares and routes') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    tu_eleccion: P('Has elegido', 'You chose'),
    tu_casilla: P('Has tocado', 'You tapped'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    aviso: P('Escribe un número (por ejemplo 2500 o 0,35).', 'Type a number (for example 2500 or 0.35).'),
  },
  ej1: {
    introduccion: P(
      `<p>En las <strong>longitudes</strong> cada unidad es <strong>10</strong> veces mayor que la siguiente (km, hm, dam, m, dm, cm, mm). En las <strong>superficies</strong> es <strong>100</strong> veces mayor (km², hm², dam², m², dm², cm², mm²), y el hectómetro cuadrado se llama <strong>hectárea</strong>: 1 ha = 10 000 m². Al pasar a una unidad más pequeña se multiplica; a una más grande, se divide.</p>
        ${ejemplo('3,5 m a cm: un salto de m a dm y otro de dm a cm', '3,5 · 10 · 10 = 350', '3,5 m = 350 cm')}
        ${ejemplo('2 ha a m²: dos saltos de 100', '2 · 100 · 100 = 20 000', '2 ha = 20 000 m²')}`,
      `<p>For <strong>lengths</strong> each unit is <strong>10</strong> times bigger than the next (km, hm, dam, m, dm, cm, mm). For <strong>areas</strong> it is <strong>100</strong> times bigger (km², hm², dam², m², dm², cm², mm²), and the square hectometre is called a <strong>hectare</strong>: 1 ha = 10 000 m². Going to a smaller unit you multiply; to a bigger one, you divide.</p>
        ${ejemplo('3.5 m to cm: one step from m to dm and another from dm to cm', '3.5 · 10 · 10 = 350', '3.5 m = 350 cm')}
        ${ejemplo('2 ha to m²: two steps of 100', '2 · 100 · 100 = 20 000', '2 ha = 20 000 m²')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>La <strong>longitud</strong> mide lo largo (m, cm, km…); la <strong>superficie</strong>, lo que cubre (m², cm², ha…); la <strong>amplitud</strong> de un ángulo, cuánto se abre (grados). Para elegir la unidad: que sea de la magnitud correcta y que el número salga manejable. Para estimar, compara con algo que conoces: una puerta mide unos 2 m.</p>
        ${ejemplo('¿Cuánta pintura hace falta para una pared?', 'Lo que se pinta es lo que cubre', 'Superficie (m²)')}`,
      `<p><strong>Length</strong> measures how long something is (m, cm, km…); <strong>area</strong> measures how much it covers (m², cm², ha…); the <strong>amplitude</strong> of an angle measures how wide it opens (degrees). To choose the unit: it must belong to the right quantity and the number must be easy to handle. To estimate, compare with something you know: a door is about 2 m tall.</p>
        ${ejemplo('How much paint does a wall need?', 'What you paint is what it covers', 'Area (m²)')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Si todas las medidas de una figura se multiplican por <strong>k</strong>: las <strong>longitudes</strong> (lados, perímetro, circunferencia) se multiplican por <strong>k</strong>, y el <strong>área</strong> se multiplica por <strong>k · k = k²</strong>. Si solo crece una de las dos medidas (la base, por ejemplo), el área se multiplica por k. Lo mejor para comprobar una conjetura es probar con números.</p>
        ${ejemplo('Cuadrado de lado 2 cm: área 4 cm²', 'Con lado 6 cm (por 3): área 36 cm² y 36 : 4 = 9', 'El área se multiplica por 3 · 3 = 9')}`,
      `<p>If every measurement of a figure is multiplied by <strong>k</strong>: the <strong>lengths</strong> (sides, perimeter, circumference) are multiplied by <strong>k</strong>, and the <strong>area</strong> is multiplied by <strong>k · k = k²</strong>. If only one of the two measurements grows (the base, say), the area is multiplied by k. The best way to test a conjecture is to try numbers.</p>
        ${ejemplo('Square of side 2 cm: area 4 cm²', 'With side 6 cm (times 3): area 36 cm² and 36 ÷ 4 = 9', 'The area is multiplied by 3 · 3 = 9')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Una medida <strong>no puede ser más precisa que el instrumento</strong>: una regla en milímetros da décimas de centímetro, una cinta en centímetros da centésimas de metro. Dar más cifras es inventarlas; dar menos, tirar precisión. Al <strong>calcular</strong> con datos medidos, el resultado se da con la precisión de los datos, aunque la calculadora saque muchas cifras.</p>
        ${ejemplo('Regla en mm: el extremo llega a la raya 173', '173 mm = 17,3 cm', 'Se escribe 17,3 cm (no 17 ni 17,30)')}`,
      `<p>A measurement <strong>cannot be more precise than the instrument</strong>: a ruler in millimetres gives tenths of a centimetre, a tape in centimetres gives hundredths of a metre. More digits are made up; fewer throw precision away. When you <strong>calculate</strong> with measured data, give the result with the precision of the data, even if the calculator shows many digits.</p>
        ${ejemplo('Ruler in mm: the end reaches mark 173', '173 mm = 17.3 cm', 'Write 17.3 cm (not 17 or 17.30)')}`,
    ),
  },
  ej5: {
    introduccion: P(
      `<p>En un plano con cuadrícula, cada casilla tiene un nombre: la <strong>letra</strong> es la columna (de izquierda a derecha) y el <strong>número</strong> la fila (de arriba abajo). El <strong>norte</strong> está arriba. Para ir de una casilla a otra se cuentan las casillas al este u oeste y después al norte o sur.</p>
        ${ejemplo('De B4 a D2', 'Columnas: de B a D son 2 casillas al este. Filas: de 4 a 2 son 2 casillas al norte', '2 casillas al este y 2 al norte')}`,
      `<p>On a plan with a grid, each square has a name: the <strong>letter</strong> is the column (left to right) and the <strong>number</strong> is the row (top to bottom). <strong>North</strong> is at the top. To go from one square to another, count the squares east or west and then north or south.</p>
        ${ejemplo('From B4 to D2', 'Columns: from B to D is 2 squares east. Rows: from 4 to 2 is 2 squares north', '2 squares east and 2 north')}`,
    ),
  },
  pista: {
    'salto-de-mas': P('Has dado un salto de más: cuenta bien cuántas unidades hay entre las dos.', 'You took one step too many: count how many units lie between the two.'),
    'salto-de-menos': P('Te ha faltado un salto: cuenta bien cuántas unidades hay entre las dos.', 'You took one step too few: count how many units lie between the two.'),
    'sentido-al-reves': P('Has hecho la operación al revés: a una unidad más pequeña se multiplica y a una más grande se divide.', 'You did the operation the wrong way round: to a smaller unit you multiply and to a bigger one you divide.'),
    'superficie-por-diez': P('En superficies cada salto es de 100 (10 · 10), no de 10.', 'For areas each step is 100 (10 · 10), not 10.'),
    'hectarea-100': P('Una hectárea son 10 000 m² (un cuadrado de 100 m de lado), no 100 m².', 'A hectare is 10 000 m² (a square of side 100 m), not 100 m².'),
    'long-como-sup': P('Se pide una longitud, no una superficie: es una medida en línea, no lo que se cubre.', 'A length is asked for, not an area: it is a measurement along a line, not what is covered.'),
    'long-como-ang': P('Es una longitud, no un ángulo: se mide lo largo que es.', 'It is a length, not an angle: you measure how long it is.'),
    'sup-como-long': P('Es una superficie: lo que se cubre o se pinta, no lo largo.', 'It is an area: what is covered or painted, not the length.'),
    'sup-como-ang': P('Es una superficie, no un ángulo: se mide lo que se cubre.', 'It is an area, not an angle: you measure what is covered.'),
    'ang-como-long': P('Es una amplitud (cuánto se abre), no una longitud.', 'It is an angle (how wide it opens), not a length.'),
    'ang-como-sup': P('Es una amplitud (cuánto se abre), no una superficie.', 'It is an angle (how wide it opens), not an area.'),
    'unidad-otra-magnitud': P('Esa unidad es de otra magnitud: para longitudes m, cm, km; para superficies m², cm², ha; para ángulos, grados.', 'That unit belongs to another quantity: m, cm, km for lengths; m², cm², ha for areas; degrees for angles.'),
    'unidad-escala-absurda': P('Es de la magnitud correcta, pero de un tamaño poco razonable: saldría un número enorme o diminuto.', 'It is the right quantity, but an unreasonable size: the number would be huge or tiny.'),
    'estimacion-demasiado-grande': P('Ese valor es mucho mayor que el real: compáralo con algo que conozcas.', 'That value is far bigger than the real one: compare it with something you know.'),
    'estimacion-demasiado-pequena': P('Ese valor es mucho menor que el real: compáralo con algo que conozcas.', 'That value is far smaller than the real one: compare it with something you know.'),
    'no-cambia': P('Al ampliar la figura, su medida sí cambia: prueba con números.', 'When the figure is enlarged, its measurement does change: try numbers.'),
    'proporcional-al-lado': P('Las longitudes crecen igual que el lado, pero el área crece más deprisa: se multiplica por k · k.', 'Lengths grow like the side, but the area grows faster: it is multiplied by k · k.'),
    'cuadrado-sin-razon': P('Solo el área (dos medidas) se multiplica por k · k; una longitud, o un área en la que crece solo una medida, se multiplica por k.', 'Only the area (two measurements) is multiplied by k · k; a length, or an area where only one measurement grows, is multiplied by k.'),
    'cubo-en-figura-plana': P('Elevar al cubo es para volúmenes: en una figura plana, como mucho k · k.', 'Cubing is for volumes: in a flat figure it is k · k at most.'),
    'cifras-de-menos': P('Has dado menos precisión que la de la medida: se tiran cifras que el instrumento sí da.', 'You gave less precision than the measurement has: you threw away digits the instrument does give.'),
    'cifras-de-mas': P('Has dado más cifras de las que el instrumento puede dar: son cifras inventadas.', 'You gave more digits than the instrument can give: they are made up.'),
    'todas-las-cifras': P('Copiar todas las cifras de la calculadora aparenta una precisión que los datos no tienen.', 'Copying every digit from the calculator pretends a precision the data does not have.'),
    'letra-y-numero-cambiados': P('Primero va la letra (la columna) y después el número (la fila): has cambiado el orden.', 'The letter (column) comes first and then the number (row): you swapped them.'),
    'columna-mal': P('La fila es la buena, pero la columna no: la letra marca la columna.', 'The row is right, but not the column: the letter gives the column.'),
    'fila-mal': P('La columna es la buena, pero la fila no: el número marca la fila, contando desde arriba.', 'The column is right, but not the row: the number gives the row, counting from the top.'),
    'este-oeste-cambiados': P('Has cambiado este por oeste: el este está a la derecha y el oeste, a la izquierda.', 'You swapped east and west: east is to the right and west to the left.'),
    'norte-sur-cambiados': P('Has cambiado norte por sur: el norte está arriba (el número de fila baja) y el sur, abajo.', 'You swapped north and south: north is up (the row number goes down) and south is down.'),
    'recorrido-al-reves': P('Ese es el recorrido de vuelta: se pide ir del primer lugar al segundo.', 'That is the way back: you were asked to go from the first place to the second.'),
    'cuentas-cambiadas': P('Las direcciones están bien, pero los números de casillas están cambiados: cuenta las columnas y las filas por separado.', 'The directions are right, but the numbers of squares are swapped: count the columns and the rows separately.'),
    'cuenta-de-mas': P('Has contado una casilla de más: no se cuenta la casilla de la que se sale.', 'You counted one square too many: do not count the square you start from.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = ERRORES_USADOS;

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null, { eleccion = false, casilla = false } = {}) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  const etiqueta = casilla ? TX.comunes.tu_casilla : eleccion ? TX.comunes.tu_eleccion : TX.comunes.tu_respuesta;
  return `<p>${tt(etiqueta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
