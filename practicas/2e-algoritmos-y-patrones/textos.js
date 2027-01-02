// Textos de «Patrones y algoritmos» de 2.º (ficha 60 del reparto P2E), siempre { es, en }. Las explicaciones («No lo sé» y feedback)
// son funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con su solución.

import { MENOS, patron, desdeCoeficientes } from '../_comun/polinomios.js';
import {
  terminosVistos, terminoGeneralDe, valorEnK, correr, ramaDe, aplicarPaso, aplicarCuerpo, aplicarCambio, resultadoConCambio,
  resultado2, cambioBueno, fCien, respuesta4, filasTabla, DEFECTO, nombreError, USADOS,
} from './logica.js';

const P = (es, en) => ({ es, en });
const cuenta = t => `<span class="cuenta">${t}</span>`;
const lista = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
// Con el signo menos de verdad y, desde cinco cifras, el espacio de los miles («12 288»), como en el papel (tarea 78).
const n = v => (v < 0 ? `${MENOS}${-v}` : `${v}`).replace(/\d{5,}/, m => m.replace(/\B(?=(\d{3})+$)/g, '\u00a0'));
/** Un número que se resta: entre paréntesis si es negativo («6 − (−3)», no «6 − −3»). */
const nr = v => (v < 0 ? `(${n(v)})` : n(v));
/** d·n sin el 1: «n», «−n», «3n». */
const dn = d => (d === 1 ? 'n' : d === -1 ? `${MENOS}n` : `${n(d)}n`);
const dec = (v, idioma) => String(v).replace('.', idioma === 'en' ? '.' : ',');
const poli = (a, b) => desdeCoeficientes([a, b], 'n').aTexto();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// --- Ej. 1: el término general ------------------------------------------------------------------------------------

export function enunciado1(it, idioma) {
  const instruccion = it.modo === 'general'
    ? P('Escribe el término general, en función de n (por ejemplo 3n + 2).', 'Write the nth term, using n (for example 3n + 2).')
    : P(`Calcula el término que ocupa el lugar ${it.K}. Escribe solo el número.`, `Work out the term in position ${it.K}. Type just the number.`);
  const pregunta = it.modo === 'general'
    ? (it.fuente === 'figuras'
      ? P('Cada figura tiene un cierto número de cuadrados. ¿Cuál es el término general?', 'Each figure has a certain number of squares. What is the nth term?')
      : P('¿Cuál es el término general de esta sucesión?', 'What is the nth term of this sequence?'))
    : (it.fuente === 'figuras'
      ? P(`Este patrón sigue creciendo. ¿Cuántos cuadrados tendrá la figura ${it.K}?`, `This pattern keeps growing. How many squares will figure ${it.K} have?`)
      : P(`¿Qué término ocupa el lugar ${it.K} de esta sucesión?`, `What is the term in position ${it.K} of this sequence?`));
  let dibujo;
  if (it.fuente === 'figuras') {
    dibujo = `<div class="figura-patron">${patron({ a: it.a, b: it.b, figuras: [1, 2, 3, 4], resaltar: false, idioma }).svg}</div>`;
  } else {
    const t = terminosVistos(it).map(n);
    dibujo = `<p class="sucesion">${t.join(', ')}, …</p>`;
  }
  return `<p class="problema">${pregunta[idioma]}</p>${dibujo}<p class="instruccion">${instruccion[idioma]}</p>`;
}

export function explica1(it, { tt }) {
  const [t1, t2] = terminosVistos(it);
  const d = it.a;
  const c = t1 - d;
  const pasos = [
    tt(P('Mira cuánto crece cada vez (la diferencia)', 'See how much it grows each time (the difference)')) + `: ${cuenta(`${n(t2)} ${MENOS} ${nr(t1)} = ${n(d)}`)}`,
    tt(P('El término general empieza por la diferencia por n', 'The nth term starts with the difference times n')) + `: ${cuenta(dn(d))}`,
    tt(P('Ajusta con un número para que n = 1 dé el primer término', 'Adjust with a number so that n = 1 gives the first term'))
      + `: ${cuenta(`${n(t1)} ${MENOS} ${nr(d)} = ${n(c)}`)}`,
    tt(P('Término general', 'The nth term')) + `: ${cuenta(`aₙ = ${poli(it.a, it.b)}`)}`,
  ];
  if (it.modo === 'general') return `${lista(pasos)}<p>${tt(P('Solución:', 'Answer:'))} ${cuenta(`aₙ = ${poli(it.a, it.b)}`)}.</p>`;
  pasos.push(tt(P(`Sustituye n = ${it.K}`, `Substitute n = ${it.K}`)) + `: ${cuenta(`${d === 1 ? it.K : d === -1 ? `${MENOS}${it.K}` : `${n(d)} · ${it.K}`}${c === 0 ? '' : ` ${c < 0 ? MENOS : '+'} ${Math.abs(c)}`} = ${n(valorEnK(it))}`)}`);
  return `${lista(pasos)}<p>${tt(P('Solución:', 'Answer:'))} ${cuenta(n(valorEnK(it)))}.</p>`;
}

// --- Algoritmos: texto de los pasos y diagrama --------------------------------------------------------------------------

const VERBO = { '+': P('Suma', 'Add'), '-': P('Resta', 'Subtract'), '*': P('Multiplica por', 'Multiply by') };
export const textoPaso = (p, idioma) => `${VERBO[p.o][idioma]} ${p.n}`;
const simboloPaso = p => (p.o === '*' ? `x · ${p.n}` : p.o === '+' ? `x + ${p.n}` : `x ${MENOS} ${p.n}`);
const flecha = p => `x ${p.o === '*' ? '·' : p.o === '+' ? '+' : MENOS} ${p.n}`;

/** El programa como lista numerada (sin dar el resultado). */
export function programaEnPasos(prog, x0, idioma) {
  const entrada = `<li>${P(`Empieza con x = ${x0}.`, `Start with x = ${x0}.`)[idioma]}</li>`;
  const fin = `<li>${P('El resultado es el valor final de x.', 'The result is the final value of x.')[idioma]}</li>`;
  let cuerpo;
  if (prog.tipo === 'lineal') cuerpo = prog.cuerpo.map(p => `<li>${textoPaso(p, idioma)}.</li>`).join('');
  else if (prog.tipo === 'bucle') {
    cuerpo = `<li>${P(`Repite ${prog.veces} veces:`, `Repeat ${prog.veces} times:`)[idioma]}<ul>${prog.cuerpo.map(p => `<li>${textoPaso(p, idioma)}.</li>`).join('')}</ul></li>`;
  } else {
    cuerpo = `<li>${P(`Si x es mayor que ${prog.k}: ${textoPaso(prog.si[0], 'es').toLowerCase()}. Si no: ${textoPaso(prog.no[0], 'es').toLowerCase()}.`,
      `If x is greater than ${prog.k}: ${textoPaso(prog.si[0], 'en').toLowerCase()}. Otherwise: ${textoPaso(prog.no[0], 'en').toLowerCase()}.`)[idioma]}</li>`;
  }
  return `<ol class="programa">${entrada}${cuerpo}${fin}</ol>`;
}

const altDiagrama = (prog, x0, idioma) => {
  const base = idioma === 'en' ? `Flow chart. Input: x = ${x0}. ` : `Diagrama de flujo. Entrada: x = ${x0}. `;
  if (prog.tipo === 'lineal') {
    return base + (idioma === 'en' ? 'Boxes in order: ' : 'Cajas en orden: ') + prog.cuerpo.map(p => textoPaso(p, idioma)).join(', ') + (idioma === 'en' ? '. Output: x.' : '. Salida: x.');
  }
  if (prog.tipo === 'bucle') {
    return base + (idioma === 'en'
      ? `A dashed frame repeats ${prog.veces} times: ${prog.cuerpo.map(p => textoPaso(p, 'en')).join(', ')}. Output: x.`
      : `Un marco discontinuo se repite ${prog.veces} veces: ${prog.cuerpo.map(p => textoPaso(p, 'es')).join(', ')}. Salida: x.`);
  }
  return base + (idioma === 'en'
    ? `A diamond asks whether x is greater than ${prog.k}. Yes: ${textoPaso(prog.si[0], 'en')}. No: ${textoPaso(prog.no[0], 'en')}. Output: x.`
    : `Un rombo pregunta si x es mayor que ${prog.k}. Sí: ${textoPaso(prog.si[0], 'es')}. No: ${textoPaso(prog.no[0], 'es')}. Salida: x.`);
};

/** Diagrama de flujo en SVG (viewBox de 340 de ancho). */
export function diagrama(prog, x0, idioma) {
  const W = 340, cx = W / 2, f = 13;
  const si = idioma === 'en' ? 'Yes' : 'Sí';
  const no = 'No';
  const txt = (x, y, s, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${f}" fill="#111" ${extra}>${esc(s)}</text>`;
  const caja = (x, y, w, s) => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="3" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>${txt(x, y, s)}`;
  const ovalo = (x, y, s) => `<rect x="${x - 70}" y="${y - 16}" width="140" height="32" rx="16" fill="#eef2ff" stroke="#1d4ed8" stroke-width="2"/>${txt(x, y, s)}`;
  const lin = (x1, y1, x2, y2, punta = true) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#333" stroke-width="1.6" fill="none"${punta ? ' marker-end="url(#pta)"' : ''}/>`;
  const defs = '<defs><marker id="pta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#333"/></marker></defs>';
  let cuerpo = '', y = 24;
  const entrada = idioma === 'en' ? `Input x = ${x0}` : `Entrada x = ${x0}`;
  const salida = idioma === 'en' ? 'Output: x' : 'Salida: x';
  cuerpo += ovalo(cx, y, entrada);
  let alto;
  if (prog.tipo === 'lineal' || prog.tipo === 'bucle') {
    const marco = prog.tipo === 'bucle';
    const ini = y + 16;
    let yy = y + 50;
    const yMarco = yy - 28;
    if (marco) yy += 26;
    const ys = [];
    for (const p of prog.cuerpo) { ys.push(yy); yy += 52; }
    const ultimo = ys[ys.length - 1];
    let prev = ini;
    ys.forEach(py => { cuerpo += lin(cx, prev, cx, py - 16 - (marco && py === ys[0] ? 0 : 0)); prev = py + 16; });
    prog.cuerpo.forEach((p, i) => { cuerpo += caja(cx, ys[i], 180, simboloPaso(p)); });
    if (marco) {
      const yFin = ultimo + 16 + 12;
      cuerpo += `<rect x="${cx - 110}" y="${yMarco + 6}" width="220" height="${yFin - yMarco - 6}" rx="8" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="6 4"/>`;
      cuerpo += `<text x="${cx - 104}" y="${yMarco + 22}" text-anchor="start" dominant-baseline="central" font-size="${f}" fill="#b45309" font-weight="700">${esc(idioma === 'en' ? `Repeat ${prog.veces} times` : `Repite ${prog.veces} veces`)}</text>`;
      cuerpo += lin(cx, yFin, cx, yFin + 22);
      cuerpo += ovalo(cx, yFin + 38, salida);
      alto = yFin + 62;
    } else {
      cuerpo += lin(cx, ultimo + 16, cx, ultimo + 38);
      cuerpo += ovalo(cx, ultimo + 54, salida);
      alto = ultimo + 78;
    }
  } else {
    const yr = y + 64;
    cuerpo += lin(cx, y + 16, cx, yr - 34);
    cuerpo += `<path d="M${cx} ${yr - 34}L${cx + 80} ${yr}L${cx} ${yr + 34}L${cx - 80} ${yr}Z" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>${txt(cx, yr, `x > ${prog.k} ?`)}`;
    const yc = yr + 86;
    cuerpo += lin(cx - 80, yr, 90, yr).replace('marker-end="url(#pta)"', '');
    cuerpo += lin(90, yr, 90, yc - 16);
    cuerpo += lin(cx + 80, yr, 250, yr).replace('marker-end="url(#pta)"', '');
    cuerpo += lin(250, yr, 250, yc - 16);
    cuerpo += txt(66, yr + 24, si, 'font-weight="700"') + txt(274, yr + 24, no, 'font-weight="700"');
    cuerpo += caja(90, yc, 140, simboloPaso(prog.si[0])) + caja(250, yc, 140, simboloPaso(prog.no[0]));
    const yj = yc + 52;
    cuerpo += lin(90, yc + 16, 90, yj, false) + lin(250, yc + 16, 250, yj, false) + lin(90, yj, 250, yj, false);
    cuerpo += lin(cx, yj, cx, yj + 24);
    cuerpo += ovalo(cx, yj + 40, salida);
    alto = yj + 64;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${alto}" role="img" aria-label="${esc(altDiagrama(prog, x0, idioma))}" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto" font-family="system-ui, sans-serif" font-size="${f}">${defs}${cuerpo}</svg>`;
  return svg;
}

// --- Ej. 2: sigue el algoritmo --------------------------------------------------------------------------------------------

export const enunciado2 = (it, idioma) => `<p class="problema">${P('Sigue el algoritmo paso a paso. ¿Qué resultado sale?', 'Follow the algorithm step by step. What result comes out?')[idioma]}</p>${
  it.forma === 'diagrama' ? `<div class="figura-diagrama">${diagrama(it.prog, it.x0, idioma)}</div>` : programaEnPasos(it.prog, it.x0, idioma)
}<p class="instruccion">${P('Escribe solo el número que sale.', 'Type just the number that comes out.')[idioma]}</p>`;

const traza = (pasos, x) => {
  const partes = [];
  let v = x;
  for (const p of pasos) { const w = aplicarPaso(p, v); partes.push(cuenta(`${n(v)} ${p.o === '*' ? '·' : p.o === '+' ? '+' : MENOS} ${p.n} = ${n(w)}`)); v = w; }
  return { texto: partes.join('; '), v };
};

export function explica2(it, { tt }) {
  const { prog, x0 } = it;
  const pasos = [tt(P('Empieza con', 'Start with')) + ` ${cuenta(`x = ${n(x0)}`)}`];
  if (prog.tipo === 'lineal') {
    let v = x0;
    prog.cuerpo.forEach((p, i) => { const t = traza([p], v); v = t.v; pasos.push(`${tt(P(`Paso ${i + 1}`, `Step ${i + 1}`))}: ${textoPaso(p, 'es') && tt(P(textoPaso(p, 'es').toLowerCase(), textoPaso(p, 'en').toLowerCase()))} → ${t.texto}`); });
  } else if (prog.tipo === 'bucle') {
    let v = x0;
    for (let i = 1; i <= prog.veces; i++) { const t = traza(prog.cuerpo, v); v = t.v; pasos.push(`${tt(P(`Vuelta ${i} de ${prog.veces}`, `Round ${i} of ${prog.veces}`))}: ${t.texto}`); }
  } else {
    const r = ramaDe(prog, x0);
    // La condición tal como está escrita, como pregunta: «¿5 > 7? → no» (decía «5 ≤ 7 → no», que parece falso: tarea 78).
    const cmp = `${n(x0)} > ${n(prog.k)}`;
    pasos.push(tt(P('Mira la condición', 'Check the condition')) + `: ${cuenta(tt(P(`¿${cmp}?`, `${cmp}?`)))} → ${tt(r === 'si' ? P('sí', 'yes') : P('no', 'no'))}`);
    pasos.push(`${tt(P('Hace el paso de ese camino', 'Do the step on that branch'))}: ${traza(prog[r], x0).texto}`);
  }
  return `${lista(pasos)}<p>${tt(P('Resultado:', 'Result:'))} ${cuenta(n(resultado2(it)))}.</p>`;
}

// --- Ej. 3: cámbialo ---------------------------------------------------------------------------------------------------------

export function textoCambio(m, it, idioma) {
  if (m.t === 'umbral') return P(`Cambia la condición a «x mayor que ${m.nuevo}»`, `Change the condition to “x greater than ${m.nuevo}”`)[idioma];
  if (m.t === 'veces') return P(`Repite ${m.nuevo} veces`, `Repeat ${m.nuevo} times`)[idioma];
  const p = { ...it.prog.cuerpo[m.i], n: m.nuevo };
  return P(`En el paso ${m.i + 1}: «${textoPaso(p, 'es')}»`, `In step ${m.i + 1}: “${textoPaso(p, 'en')}”`)[idioma];
}

export const enunciado3 = (it, idioma) => `<p class="problema">${P(
  `Este algoritmo, con x = ${n(it.x0)}, da ${n(it.R)}. Queremos que dé ${n(it.T)}. ¿Qué cambio lo consigue?`,
  `This algorithm, starting with x = ${n(it.x0)}, gives ${n(it.R)}. We want it to give ${n(it.T)}. Which change does it?`,
)[idioma]}</p>${programaEnPasos(it.prog, it.x0, idioma)}<p class="instruccion">${P('Elige el único cambio que da el resultado pedido.', 'Choose the one change that gives the wanted result.')[idioma]}</p>`;

export function explica3(it, { tt, idioma }) {
  const I = idioma === 'en' ? 'en' : 'es';
  const bueno = cambioBueno(it);
  const filas = it.opciones.map(o => {
    const r = resultadoConCambio(it, o.mod);
    return `${textoCambio(o.mod, it, I)} → ${cuenta(n(r))} ${r === it.T ? '✔' : '✘'}`;
  });
  const pasos = [
    tt(P('Primero comprueba que el algoritmo original da', 'First check that the original algorithm gives')) + ` ${cuenta(n(it.R))}`,
    tt(P('Prueba cada cambio con el mismo valor de partida', 'Try each change with the same starting value')) + `: <ul>${filas.map(f => `<li>${f}</li>`).join('')}</ul>`,
    tt(P('Solo uno da el resultado pedido', 'Only one gives the wanted result')) + ` ${cuenta(n(it.T))}`,
  ];
  return `${lista(pasos)}<p>${tt(P('Solución:', 'Answer:'))} ${cuenta(textoCambio(bueno, it, I))}.</p>`;
}

// --- Ej. 4: por tanteo --------------------------------------------------------------------------------------------------------

const valorTexto = (k, b, idioma) => dec((fCien(b, k) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, ''), idioma);
const xTexto = (k, idioma) => dec((k / 10).toFixed(1), idioma);
const ecuacion4 = it => `x² + ${it.b === 1 ? '' : it.b}x = ${it.T}`;

export function enunciado4(it, idioma) {
  const filas = filasTabla(it).map(k => `<tr><td>${xTexto(k, idioma)}</td><td>${valorTexto(k, it.b, idioma)}</td></tr>`).join('');
  const sentido = it.sentido === DEFECTO
    ? P('por defecto (el mayor valor de x de la tabla que se queda por debajo)', 'rounded down (the greatest x in the table that stays below)')
    : P('por exceso (el menor valor de x de la tabla que se pasa)', 'rounded up (the smallest x in the table that goes above)');
  const cab = it.b === 1 ? 'x² + x' : `x² + ${it.b}x`;
  return `<p class="problema">${P(`Queremos resolver ${ecuacion4(it)} por tanteo. Esta tabla da el valor de ${cab} para cada x:`,
    `We want to solve ${ecuacion4(it)} by trial and improvement. This table gives the value of ${cab} for each x:`)[idioma]}</p>
    <table class="tabla-tanteo"><thead><tr><th scope="col">x</th><th scope="col">${esc(cab)}</th></tr></thead><tbody>${filas}</tbody></table>
    <p class="instruccion">${P(`¿Qué valor de x, con un decimal, es la solución aproximada ${sentido.es}?`, `Which value of x, with one decimal place, is the approximate solution ${sentido.en}?`)[idioma]}</p>`;
}

export function explica4(it, { tt, idioma }) {
  const I = idioma === 'en' ? 'en' : 'es';
  const k = it.k;
  const pasos = [
    tt(P('Busca entre qué dos filas el valor pasa de quedarse por debajo a pasarse', 'Look for the two rows where the value goes from below to above'))
      + ` ${cuenta(it.T)}: ${cuenta(`x = ${xTexto(k, I)} → ${valorTexto(k, it.b, I)} < ${it.T}`)} ${tt(P('y', 'and'))} ${cuenta(`x = ${xTexto(k + 1, I)} → ${valorTexto(k + 1, it.b, I)} > ${it.T}`)}`,
    tt(P('Luego la solución está entre', 'So the solution lies between')) + ` ${cuenta(xTexto(k, I))} ${tt(P('y', 'and'))} ${cuenta(xTexto(k + 1, I))}`,
    it.sentido === DEFECTO
      ? tt(P('Por defecto es el valor de x de la izquierda, el que se queda por debajo', 'Rounded down is the left value of x, the one that stays below'))
      : tt(P('Por exceso es el valor de x de la derecha, el que se pasa', 'Rounded up is the right value of x, the one that goes above')),
  ];
  const r = it.sentido === DEFECTO ? k : k + 1;
  return `${lista(pasos)}<p>${tt(P('Solución:', 'Answer:'))} ${cuenta(`x ≈ ${xTexto(r, I)}`)}.</p>`;
}

// --- Textos generales ------------------------------------------------------------------------------------------------------------

const ejemplo = (...lineas) => lineas.map((l, i) => (i === lineas.length - 1 ? `<p><strong>${l}</strong></p>` : `<p>${l}</p>`)).join('');

export const TX = {
  ejercicios: [
    { nombre: P('El término general', 'The nth term'), detalle: P('De las figuras y los números a la fórmula', 'From figures and numbers to the formula') },
    { nombre: P('Sigue el algoritmo', 'Follow the algorithm'), detalle: P('Pasos, condiciones y repeticiones', 'Steps, conditions and repetitions') },
    { nombre: P('Cámbialo', 'Change it'), detalle: P('Qué cambio da el resultado pedido', 'Which change gives the wanted result') },
    { nombre: P('Por tanteo', 'Trial and improvement'), detalle: P('Aproxima una solución con una tabla', 'Approximate a solution with a table') },
  ],
  comunes: {
    tu_respuesta: P('Tú has escrito', 'You wrote'),
    has_elegido: P('Has elegido', 'You chose'),
    no_se_hacerlo: P('No sé hacerlo', 'I don’t know how'),
    resultado: P('Solución', 'Answer'),
  },
  ej1: {
    introduccion: P(
      `<p>En una <strong>sucesión</strong> que crece siempre lo mismo, ese aumento es la <strong>diferencia</strong> d. El <strong>término general</strong> es <strong>d·n + c</strong>, donde n es el lugar del término y c es lo que hay que sumar para que n = 1 dé el primer término: <strong>c = primer término − d</strong>. Con él se calcula cualquier término sin escribir los anteriores. En un patrón de figuras, se cuentan los cuadrados de cada una.</p>
        ${ejemplo('5, 8, 11, 14, …', 'Diferencia: 3, luego 3n. Para n = 1: 3 + c = 5, c = 2', 'Término general: 3n + 2 (el de lugar 10 es 3 · 10 + 2 = 32)')}`,
      `<p>In a <strong>sequence</strong> that always grows by the same amount, that amount is the <strong>difference</strong> d. The <strong>nth term</strong> is <strong>d·n + c</strong>, where n is the position and c is what you must add so that n = 1 gives the first term: <strong>c = first term − d</strong>. With it you can find any term without writing the ones before. In a pattern of figures, count the squares in each one.</p>
        ${ejemplo('5, 8, 11, 14, …', 'Difference: 3, so 3n. For n = 1: 3 + c = 5, c = 2', 'nth term: 3n + 2 (the term in position 10 is 3 · 10 + 2 = 32)')}`,
    ),
  },
  ej2: {
    introduccion: P(
      `<p>Un <strong>algoritmo</strong> es una lista de pasos que se siguen en orden. Puede llevar una <strong>condición</strong> (según sea x, se hace una cosa u otra) o una <strong>repetición</strong> (los mismos pasos varias veces, y cada vuelta parte del resultado de la anterior). Un <strong>diagrama de flujo</strong> lo dibuja con cajas y flechas: el rombo es la pregunta. Hay que seguir las flechas sin saltarse ningún paso.</p>
        ${ejemplo('Empieza con x = 4. Multiplica por 3 y después suma 2.', '4 · 3 = 12; 12 + 2 = 14', 'Sale 14')}`,
      `<p>An <strong>algorithm</strong> is a list of steps followed in order. It can have a <strong>condition</strong> (depending on x, you do one thing or another) or a <strong>repetition</strong> (the same steps several times, each round starting from the result of the last). A <strong>flow chart</strong> draws it with boxes and arrows: the diamond is the question. Follow the arrows without skipping any step.</p>
        ${ejemplo('Start with x = 4. Multiply by 3 and then add 2.', '4 · 3 = 12; 12 + 2 = 14', 'The result is 14')}`,
    ),
  },
  ej3: {
    introduccion: P(
      `<p>Para <strong>cambiar</strong> un algoritmo y conseguir otro resultado, prueba cada cambio <strong>con el mismo valor de partida</strong> y calcula qué sale. Un cambio en un paso afecta a todos los pasos que vienen después. Cuidado: un mismo número puesto en otro paso da otro resultado.</p>
        ${ejemplo('Con x = 2: suma 3 y multiplica por 4 da 20. Queremos 28.', 'Si el producto es por 5: (2 + 3) · 5 = 25. Si se suma 5: (2 + 5) · 4 = 28', 'El cambio es sumar 5 en el primer paso')}`,
      `<p>To <strong>change</strong> an algorithm and get a different result, try each change <strong>with the same starting value</strong> and work out what comes out. A change in one step affects all the steps after it. Careful: the same number put in another step gives another result.</p>
        ${ejemplo('With x = 2: add 3 and multiply by 4 gives 20. We want 28.', 'If you multiply by 5: (2 + 3) · 5 = 25. If you add 5: (2 + 5) · 4 = 28', 'The change is to add 5 in the first step')}`,
    ),
  },
  ej4: {
    introduccion: P(
      `<p>Si no se sabe resolver una ecuación, se puede <strong>tantear</strong>: se prueban valores de x y se mira el resultado. Se busca la pareja de filas de la tabla en la que el valor <strong>pasa de quedarse por debajo a pasarse</strong> del número pedido. La solución está entre esas dos x. La <strong>aproximación por defecto</strong> es la x más pequeña (la que se queda por debajo); la <strong>aproximación por exceso</strong>, la más grande (la que se pasa).</p>
        ${ejemplo('x² + x = 10; con x = 2,7 sale 9,99 y con x = 2,8 sale 10,64', 'La solución está entre 2,7 y 2,8', 'Por defecto: 2,7. Por exceso: 2,8')}`,
      `<p>If you cannot solve an equation, you can <strong>trial and improve</strong>: try values of x and look at the result. Look for the pair of rows in the table where the value <strong>goes from below to above</strong> the wanted number. The solution lies between those two x values. The <strong>approximation rounded down</strong> is the smaller x (the one below); the <strong>approximation rounded up</strong> is the larger (the one above).</p>
        ${ejemplo('x² + x = 10; with x = 2.7 you get 9.99 and with x = 2.8 you get 10.64', 'The solution lies between 2.7 and 2.8', 'Rounded down: 2.7. Rounded up: 2.8')}`,
    ),
  },
  pista: {
    'solo-la-diferencia': P('La diferencia por n no basta: para n = 1 tiene que salir el primer término, y hay que sumar un número.', 'The difference times n is not enough: for n = 1 you must get the first term, so you need to add a number.'),
    'primer-termino-como-constante': P('Lo que se suma es el primer término menos la diferencia, no el primer término entero.', 'What you add is the first term minus the difference, not the whole first term.'),
    'diferencia-sumada': P('La diferencia multiplica a n (d · n); no se suma a n.', 'The difference multiplies n (d · n); it is not added to n.'),
    'sin-b': P('Después de multiplicar la posición por la diferencia falta sumar el número que ajusta el primer término.', 'After multiplying the position by the difference you still need to add the number that fits the first term.'),
    'uno-de-mas': P('Del primer término al término K hay K − 1 saltos, no K.', 'From the first term to term K there are K − 1 jumps, not K.'),
    'primer-termino-por-posicion': P('La sucesión crece sumando, no multiplicando: el término K no es el primero por K.', 'The sequence grows by adding, not by multiplying: term K is not the first term times K.'),
    'orden-cambiado': P('Los pasos se hacen en el orden en que están escritos: cambiar el orden cambia el resultado.', 'The steps are done in the order they are written: changing the order changes the result.'),
    'olvida-el-ultimo-paso': P('Hay que hacer todos los pasos, también el último.', 'You must do every step, including the last one.'),
    'rama-contraria': P('Si x es mayor que el número de la condición se sigue el camino del «sí»; si es igual o menor, el del «no».', 'If x is greater than the number in the condition you follow the “yes” branch; if it is equal or smaller, the “no” branch.'),
    'una-vuelta-de-menos': P('Cuenta las vueltas: se repite exactamente el número de veces que indica el algoritmo.', 'Count the rounds: it repeats exactly as many times as the algorithm says.'),
    'una-vuelta-de-mas': P('Cuenta las vueltas: se repite exactamente el número de veces que indica el algoritmo, ni una más.', 'Count the rounds: it repeats exactly as many times as the algorithm says, not one more.'),
    'una-sola-vuelta': P('Hay que repetir los pasos todas las veces, y cada vuelta parte del resultado de la anterior.', 'You must repeat the steps every time, and each round starts from the result of the last.'),
    'paso-equivocado': P('Ese número no da el resultado en ese paso: prueba el cambio con los números de verdad.', 'That number does not give the result in that step: try the change with the real numbers.'),
    'casi-el-numero': P('Un número que se queda cerca no basta: calcula qué sale exactamente.', 'A number that is close is not enough: work out exactly what comes out.'),
    'no-cambia-la-rama': P('Cambiar la condición solo sirve si cambia el camino que se sigue con ese valor de x.', 'Changing the condition only helps if it changes the branch followed with that value of x.'),
    'otro-cambio': P('Prueba el cambio con el mismo valor de partida: no da el resultado pedido.', 'Try the change with the same starting value: it does not give the wanted result.'),
    'defecto-por-exceso': P('Por defecto es el x que se queda por debajo del número; por exceso, el que se pasa.', 'Rounded down is the x below the number; rounded up is the one above.'),
    'solo-la-parte-entera': P('Te piden un decimal: no basta con la parte entera.', 'You are asked for one decimal place: the whole part is not enough.'),
    'valor-de-la-tabla': P('Te piden el valor de x (primera columna), no el de la segunda columna.', 'You are asked for the value of x (first column), not the second column.'),
  },
};
export const pistaDe = error => TX.pista[error] ?? null;
export const nombreDe = nombreError;
export const ERRORES_CON_PISTA = [...new Set(Object.values(USADOS).flat())];

export const enunciadoDe = (ej, it, idioma) => [null, enunciado1, enunciado2, enunciado3, enunciado4][ej](it, idioma);

export function feedback(suya, explicacion, { tt }, error = null) {
  const pista = error && pistaDe(error) ? `<p>${tt(pistaDe(error))}</p>` : '';
  return `<p>${tt(TX.comunes.tu_respuesta)} ${cuenta(suya)}.</p>${pista}${explicacion}`;
}
