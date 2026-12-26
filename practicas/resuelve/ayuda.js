// «No lo sé» en «Resuelve» (tarea 176): la explicación de cada ejercicio, con los números del ítem.
// También las cuentas de comprobación, que comparten el feedback (practica.js) y la explicación.

import { terminosAHtml, terminosATexto, termino, MENOS } from '../_comun/algebra.js';
import { aTexto as textoFraccion, fraccion, htmlFraccion } from '../_comun/fracciones.js';
import { TX } from './textos.js';
import {
  ecDe, ecuacionAC, ecuacionSolucion, solDe, nombreDe, movimientos, lineasPrevias, lineasDeResolucion, solucionDe, huecoMalo,
  claseDe, errorCuantas,
} from './logica.js';

export const cuenta = html => `<span class="cuenta">${html}</span>`;
// El signo de un término va pegado a su número (espacio duro): una ecuación larga solo se parte entre términos o por el «=».
export const htmlEc = ec => ec.aHtml().replace(/([+−]) (?=[\d<])/g, '$1\u00a0');
export const htmlDatos = datos => htmlEc(ecDe(datos));
export const htmlSol = s => htmlEc(ecuacionSolucion(s));

/** El número entre paréntesis si hace falta (negativo o fracción). */
export const entreParentesis = s => (s.num < 0 || s.den !== 1 ? `(${textoFraccion(s)})` : textoFraccion(s));

/** «4 · 2 + 6»: un miembro con la x sustituida por s. */
function sustituido(terminosLista, s) {
  return terminosLista.map((t, i) => {
    const c = t.coef.simplificar();
    const abs = Math.abs(c.num);
    const cuerpo = t.letra === null ? textoFraccion(fraccion(abs, c.den))
      : (abs === 1 && c.den === 1 ? entreParentesis(s) : `${textoFraccion(fraccion(abs, c.den))} · ${entreParentesis(s)}`);
    const signo = c.num < 0 ? (i === 0 ? MENOS : ` ${MENOS} `) : (i === 0 ? '' : ' + ');
    return `${signo}${cuerpo}`;
  }).join('');
}

/** «Comprobación (x = 2): 4 · 2 + 6 = 14 y 12 + 2 = 14 ✓». */
export function comprobacion(ec, s, tt) {
  const vi = ec.izq.evaluar(s), vd = ec.der.evaluar(s);
  return `${tt(TX.ej3.comprobacion)} (x = ${textoFraccion(s)}): ${cuenta(`${sustituido(ec.terminosIzq, s)} = ${textoFraccion(vi.simplificar())}`)}`
    + ` ${tt(TX.ej3.y)} ${cuenta(`${sustituido(ec.terminosDer, s)} = ${textoFraccion(vd.simplificar())}`)} ✓`;
}

/** La resolución completa de una ecuación: cada línea en su cuenta. */
export const resolucionHtml = ec => [ec, ...ec.pasos().map(p => p.ecuacion)].map(e => cuenta(htmlEc(e))).join(' → ');

/** La suma de los números de una lista de términos, tal como se escribe: «3 − 5». */
export const sumaDeNumeros = ts => terminosATexto(ts.map(t => termino(t.coef, null)));

/** Un entero con el menos U+2212. */
const ent = n => textoFraccion(fraccion(n, 1));
const pasos = lista => `<ol class="pasos-ayuda">${lista.map(p => `<li>${p}</li>`).join('')}</ol>`;
const respuesta = (idioma, t) => (idioma === 'es' ? `La respuesta es ${t}.` : `The answer is ${t}.`);
const comillas = (idioma, t) => (idioma === 'es' ? `«${t}»` : `“${t}”`);

// Revisión 191: la comprobación (compartida con el feedback) escribe las fracciones con barra; en la tarjeta, con raya.
const conRaya = html => html.replace(/(−?)(\d+)\/(\d+)/g, (_, menos, n, d) => htmlFraccion(fraccion(menos ? -Number(n) : Number(n), Number(d))));
const comprobacionConRaya = (ec, s, tt) => conRaya(comprobacion(ec, s, tt));

// ─── Ejercicio 1: el primer paso ──────────────────────────────────────────────────────────────

export function explicaPrimerPaso(item, { idioma }) {
  const es = idioma === 'es';
  const m = movimientos(ecDe(item));
  const neg = ts => terminosAHtml(ts.map(t => termino(t.coef.opuesta(), t.letra)));
  const lista = [];
  if (m.xd.length) {
    lista.push(es
      ? `Los términos con x del segundo miembro, ${cuenta(terminosAHtml(m.xd))}, pasan a la izquierda con el signo cambiado: ${cuenta(neg(m.xd))}.`
      : `The terms with x on the right-hand side, ${cuenta(terminosAHtml(m.xd))}, move to the left with their sign changed: ${cuenta(neg(m.xd))}.`);
  }
  if (m.ci.length) {
    lista.push(es
      ? `Los números del primer miembro, ${cuenta(terminosAHtml(m.ci))}, pasan a la derecha con el signo cambiado: ${cuenta(neg(m.ci))}.`
      : `The numbers on the left-hand side, ${cuenta(terminosAHtml(m.ci))}, move to the right with their sign changed: ${cuenta(neg(m.ci))}.`);
  }
  const buena = cuenta(htmlDatos(item.opciones[item.buena]));
  const consejo = es ? ' Consejo: lo que cambia de miembro siempre cambia de signo.' : ' Tip: whatever changes side always changes sign.';
  return `${pasos(lista)}${respuesta(idioma, buena)}${consejo}`;
}

// ─── Ejercicio 2: paso a paso ─────────────────────────────────────────────────────────────────

export function explicaPasoAPaso(item, { idioma, tt }) {
  const es = idioma === 'es';
  const ultima = lineasPrevias(item).at(-1);
  const s = solDe(item);
  const l1 = cuenta(htmlEc(ecuacionAC(item.A, item.C)));
  // Revisión 191: si no es entera, la división se escribe como fracción y se simplifica a la vista.
  const q = fraccion(item.C, item.A);
  const division = `${ent(item.C)} : ${entreParentesis(fraccion(item.A, 1))}`
    + (s.den === 1 ? '' : ` = ${htmlFraccion(q)}${q.num === s.num && q.den === s.den ? '' : ` = ${htmlFraccion(s)}`}`);
  const lista = [es
    ? `Suma los números de la x, cada uno con su signo: ${cuenta(`${sumaDeNumeros(ultima.terminosIzq)} = ${ent(item.A)}`)}.`
    : `Add the numbers in front of x, each with its sign: ${cuenta(`${sumaDeNumeros(ultima.terminosIzq)} = ${ent(item.A)}`)}.`,
  ultima.terminosDer.length < 2
    ? (es ? `El número del segundo miembro se copia: ${cuenta(ent(item.C))}.` : `The number on the right-hand side is copied: ${cuenta(ent(item.C))}.`)
    : (es ? `Suma los números del segundo miembro: ${cuenta(`${sumaDeNumeros(ultima.terminosDer)} = ${ent(item.C)}`)}.` : `Add the numbers on the right-hand side: ${cuenta(`${sumaDeNumeros(ultima.terminosDer)} = ${ent(item.C)}`)}.`),
  es
    ? `Queda ${l1}. El número de la x pasa dividiendo: ${cuenta(division)}, y sale ${cuenta(htmlSol(s))}.`
    : `You get ${l1}. The number in front of x moves across as a division: ${cuenta(division)}, and you get ${cuenta(htmlSol(s))}.`];
  return `${pasos(lista)}${comprobacionConRaya(ecDe(item), s, tt)}. ${respuesta(idioma, `${cuenta(ent(item.A))}, ${cuenta(ent(item.C))} ${es ? 'y' : 'and'} ${cuenta(htmlSol(s))}`)}`;
}

// ─── Ejercicio 3: resuélvela ──────────────────────────────────────────────────────────────────

export function explicaResuelve(item, { idioma, tt }) {
  const es = idioma === 'es';
  const ec = ecDe(item);
  const s = solDe(item);
  const regla = es
    ? 'Pasa los términos con x a un miembro y los números al otro (cambian de signo), suma lo semejante y divide entre el número de la x.'
    : 'Move the terms with x to one side and the numbers to the other side (their sign changes), add the like terms and divide by the number in front of x.';
  return `${regla} ${tt(TX.ej3.resolucion)} ${resolucionHtml(ec)}. ${comprobacionConRaya(ec, s, tt)}. ${respuesta(idioma, cuenta(htmlSol(s)))}`;
}

// ─── Ejercicio 4: ¿está bien resuelta? ────────────────────────────────────────────────────────

export function explicaResolucion(item, { idioma, tt }) {
  const es = idioma === 'es';
  const consejo = es ? ' Consejo: comprueba cada paso con la línea de justo encima.' : ' Tip: check each step against the line just above it.';
  if (item.malo === 0) {
    const ec = lineasDeResolucion(item)[0];
    return `${es ? 'Cada paso sale bien de la línea de arriba.' : 'Every step follows correctly from the line above.'} ${comprobacionConRaya(ec, solucionDe(ec), tt)}. ${respuesta(idioma, comillas(idioma, tt(TX.ej4.todoBien)))}${consejo}`;
  }
  const nombre = (nombreDe(item.error)?.[idioma] ?? '').toLowerCase();
  const k = item.malo;
  const frase = es
    ? `El paso ${k} no sale de la línea de arriba. Tendría que ser ${cuenta(htmlDatos(item.correcta))}. Error: ${nombre}.`
    : `Step ${k} does not follow from the line above. It should be ${cuenta(htmlDatos(item.correcta))}. Mistake: ${nombre}.`;
  return `${frase} ${respuesta(idioma, comillas(idioma, tt(TX.ej4.paso)(k)))}${consejo}`;
}

// Feedback de los ejercicios 2 y 3 (aquí, y no en practica.js, para que un test pueda leerlo sin DOM).
export function feedback2(item, mios, { tt }) {
  const ec = ecDe(item);
  const s = solDe(item);
  const l1 = htmlEc(ecuacionAC(item.A, item.C));
  const l2 = htmlSol(s);
  const hueco = huecoMalo(item, mios);
  if (hueco === null) {
    const nota = mios.sol.mismaForma(s) ? '' : tt(TX.ej3.simplifica)(textoFraccion(s));
    return `${tt(TX.ej2.bien)(l1, l2)}${nota} ${comprobacion(ec, s, tt)}`;
  }
  const previas = lineasPrevias(item);
  const ultima = previas[previas.length - 1];
  if (hueco === 'A') return tt(TX.ej2.mal_x)(sumaDeNumeros(ultima.terminosIzq), textoFraccion(fraccion(item.A, 1)), l1);
  if (hueco === 'C') {
    if (ultima.terminosDer.length < 2) return tt(TX.ej2.copia)(l1);
    return tt(TX.ej2.mal_n)(sumaDeNumeros(ultima.terminosDer), textoFraccion(fraccion(item.C, 1)), l1);
  }
  const div = `${textoFraccion(fraccion(item.C, 1))} : ${entreParentesis(fraccion(item.A, 1))}`;
  return tt(TX.ej2.mal_sol)(l1, div, l2);
}

export function feedback3(item, valor, error, textos) {
  const { tt } = textos;
  const ec = ecDe(item);
  const s = solDe(item);
  const res = `${tt(TX.ej3.resolucion)} ${resolucionHtml(ec)}.`;
  const comp = comprobacion(ec, s, tt);
  if (error === null) {
    const nota = valor.mismaForma(s) ? '' : tt(TX.ej3.simplifica)(textoFraccion(s));
    return `${tt(TX.ej3.bien)(res, comp)}${nota}`;
  }
  const { A, C } = ec.forma();
  const extra = {
    'transponer-sin-signo': () => tt(TX.ej3.mal[error])(),
    'pasar-factor-restando': () => tt(TX.ej3.mal[error])(textoFraccion(A), textoFraccion(C), entreParentesis(A)),
    'multiplicar-en-vez-de-dividir': () => tt(TX.ej3.mal[error])(textoFraccion(A), textoFraccion(C), entreParentesis(A)),
    'invertir-coeficiente': () => tt(TX.ej3.mal[error])(entreParentesis(A), textoFraccion(C)),
    'signo-al-dividir': () => tt(TX.ej3.mal[error])(entreParentesis(A), textoFraccion(C), textoFraccion(s)),
    'signo-de-la-solucion': () => tt(TX.ej3.mal[error])(textoFraccion(s)),
    'otra-respuesta': () => '',
  }[error]();
  return `${extra} ${res} ${comp}`.trim();
}

// ─── Ejercicio 5: ¿cuántas soluciones? (tarea 291) ─────────────────────────────────────────────

/** La resolución hasta «A · x = C» (y «x = s» si hay una solución), sin repetir la última línea. */
export const resolucionCuantas = ec => [ec, ...ec.pasos().filter(p => p.tipo !== 'infinitas' && p.tipo !== 'sin-solucion').map(p => p.ecuacion)]
  .map(e => cuenta(htmlEc(e))).join(' → ');

/** Lo que queda y lo que quiere decir, con los números del ítem; con una solución, también la comprobación. */
export function conclusionCuantas(item, { tt }, { raya = false } = {}) {
  const comprobar = raya ? comprobacionConRaya : comprobacion;
  const ec = ecDe(item);
  const { A, C } = ec.forma();
  const l = htmlEc(ecuacionAC(A, C));
  const x = TX.ej5.conclusion[item.tipo];
  if (item.tipo === 'ninguna') return tt(x)(l, textoFraccion(C));
  if (item.tipo === 'infinitas') return `${tt(x)(l)} ${comprobar(ec, fraccion(1), tt)}. ${comprobar(ec, fraccion(2), tt)}.`;
  const s = solucionDe(ec);
  return `${tt(x)(l, htmlSol(s))} ${comprobar(ec, s, tt)}.`;
}

const segundaPersona = { es: t => t.replace(/^Ha /, 'Has '), en: t => `You ${t.charAt(0).toLowerCase()}${t.slice(1)}` };

/** El feedback al elegir `elegida` ('una', 'ninguna' o 'infinitas'). */
export function feedback5(item, elegida, textos) {
  const { tt, idioma } = textos;
  const error = errorCuantas(item.tipo, elegida);
  const res = `${tt(TX.ej5.resolucion)} ${resolucionCuantas(ecDe(item))}.`;
  const cierre = conclusionCuantas(item, textos);
  if (error === null) return `${res} ${cierre}`;
  return `${segundaPersona[idioma](nombreDe(error)[idioma])}. ${res} ${cierre}`;
}

export function explicaCuantas(item, textos) {
  const { idioma, tt } = textos;
  const es = idioma === 'es';
  const regla = es
    ? 'Pasa los términos con x a un miembro y los números al otro, y reduce: el número que queda delante de la x dice cuántas soluciones hay.'
    : 'Move the terms with x to one side and the numbers to the other side, and add them up: the number left in front of x tells you how many solutions there are.';
  const res = `${tt(TX.ej5.resolucion)} ${resolucionCuantas(ecDe(item))}.`;
  return `${regla} ${res} ${conclusionCuantas(item, textos, { raya: true })} ${respuesta(idioma, comillas(idioma, tt(TX.ej5.opcion[claseDe(item.tipo)])))}`;
}
