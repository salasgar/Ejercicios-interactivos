// «Dos clases de cosas» (tarea 291, D6.11 de comun/IDEAS-DE-LA-WEB.md; U6-4A-06, sesión 14): un total de piezas y
// un total de valor (cabezas y patas, monedas, ruedas). Se elige la ecuación con UNA incógnita: x de una clase y
// «total − x» de la otra. Lógica pura y textos { es, en }; sin DOM. Todo exacto (enteros y Fraccion).
//
// Contextos y cotas (repaso de realismo, regla 9 de proyecto.md; las del inventario: en una granja, nada de pulgas
// de 6 patas; monedas que existen; al menos una cosa de cada clase):
//   granja   gallinas (2 patas) y conejos (4 patas), de 6 a 30 cabezas
//   hucha    monedas de 1 € y de 2 €, de 5 a 25 monedas (como mucho 49 €)
//   hucha    monedas de 10 y de 20 céntimos, de 5 a 25 monedas (como mucho 4,90 €; la ecuación, en céntimos)
//   parque   bicis (2 ruedas) y triciclos (3 ruedas), de 5 a 20
// Los exámenes y la hoja 4 de la U6 usan monedas de 20 c y 1 €, de 10 c y 50 c, de 20 c y 50 c, y gallinas con
// cabras: ninguno de esos pares sale aquí. Pero las 30 cabezas y 86 patas de la hoja 4 (gallinas y cabras) son el
// mismo problema con conejos: no salen.
export const RESERVADOS_DOS_CLASES = [{ contexto: 'granja', T: 30, V: 86 }];

import { fraccion } from '../_comun/fracciones.js';

const MENOS = '−';
const bi = (es, en = es) => ({ es, en });

export const CONTEXTOS = {
  granja: {
    min: 6, max: 30, valores: [2, 4], centimos: false,
    clases: [bi('gallinas', 'hens'), bi('conejos', 'rabbits')], una: [bi('gallina', 'hen'), bi('conejo', 'rabbit')],
    enun: (T, V) => bi(`En una granja hay gallinas y conejos. Entre todos tienen ${T} cabezas y ${V} patas.`,
      `On a farm there are hens (gallinas) and rabbits (conejos). Altogether (en total) they have ${T} heads (cabezas) and ${V} legs (patas).`),
    unidad: bi('patas', 'legs'), piezas: bi('cabezas', 'heads'), suman: bi('Las patas', 'The legs'),
    cada: [bi('cada gallina tiene 2 patas', 'each hen has 2 legs'), bi('cada conejo tiene 4 patas', 'each rabbit has 4 legs')],
  },
  euros: {
    min: 5, max: 25, valores: [1, 2], centimos: false,
    clases: [bi('monedas de 1 €', '€1 coins'), bi('monedas de 2 €', '€2 coins')], una: [bi('moneda de 1 €', '€1 coin'), bi('moneda de 2 €', '€2 coin')],
    enun: (T, V) => bi(`En una hucha hay ${T} monedas, unas de 1 € y otras de 2 €. Entre todas suman ${V} €.`,
      `A money box (hucha) has ${T} coins (monedas): some are €1 coins and the rest are €2 coins. Altogether (en total) they are worth €${V}.`),
    unidad: bi('euros', 'euros'), piezas: bi('monedas', 'coins'), suman: bi('Lo que valen', 'What they are worth'),
    cada: [bi('cada moneda de 1 € vale 1 €', 'each €1 coin is worth €1'), bi('cada moneda de 2 € vale 2 €', 'each €2 coin is worth €2')],
  },
  centimos: {
    min: 5, max: 25, valores: [10, 20], centimos: true,
    clases: [bi('monedas de 10 céntimos', '10-cent coins'), bi('monedas de 20 céntimos', '20-cent coins')], una: [bi('moneda de 10 céntimos', '10-cent coin'), bi('moneda de 20 céntimos', '20-cent coin')],
    enun: (T, V) => bi(`En una hucha hay ${T} monedas, unas de 10 céntimos y otras de 20 céntimos. Entre todas suman ${euros(V, 'es')}.`,
      `A money box (hucha) has ${T} coins (monedas): some are 10-cent coins and the rest are 20-cent coins. Altogether (en total) they are worth ${euros(V, 'en')}.`),
    unidad: bi('céntimos', 'cents'), piezas: bi('monedas', 'coins'), suman: bi('Lo que valen, en céntimos', 'What they are worth, in cents'),
    cada: [bi('cada moneda de 10 céntimos vale 10 céntimos', 'each 10-cent coin is worth 10 cents'), bi('cada moneda de 20 céntimos vale 20 céntimos', 'each 20-cent coin is worth 20 cents')],
  },
  parque: {
    min: 5, max: 20, valores: [2, 3], centimos: false,
    clases: [bi('bicis', 'bikes'), bi('triciclos', 'tricycles')], una: [bi('bici', 'bike'), bi('triciclo', 'tricycle')],
    enun: (T, V) => bi(`En un parque hay ${T} bicis y triciclos en total. Entre todos tienen ${V} ruedas.`,
      `In a park there are ${T} bikes and tricycles (triciclos) altogether (en total). They have ${V} wheels (ruedas).`),
    unidad: bi('ruedas', 'wheels'), piezas: bi('vehículos', 'vehicles'), suman: bi('Las ruedas', 'The wheels'),
    cada: [bi('cada bici tiene 2 ruedas', 'each bike has 2 wheels'), bi('cada triciclo tiene 3 ruedas', 'each tricycle has 3 wheels')],
  },
};
export const NOMBRES_CONTEXTO = Object.keys(CONTEXTOS);

/** Céntimos → «2,70 €» / «€2.70». */
export function euros(c, idioma) {
  const s = `${Math.trunc(c / 100)}${idioma === 'es' ? ',' : '.'}${String(c % 100).padStart(2, '0')}`;
  return idioma === 'es' ? `${s} €` : `€${s}`;
}

export const ERRORES_DOS_CLASES = {
  'misma-x-para-las-dos': bi('Ha usado la x para las dos clases de cosas', 'Used x for both kinds of things'),
  'valores-cambiados': bi('Ha puesto a cada clase el valor de la otra', 'Gave each kind the value of the other kind'),
  'resta-al-reves': bi('Ha restado al revés', 'Subtracted the wrong way round'),
  'parentesis-olvidado': bi('Ha multiplicado solo una parte (faltan los paréntesis)', 'Multiplied only one part (the brackets are missing)'),
  'totales-cambiados': bi('Ha cambiado de sitio los dos totales', 'Swapped the two totals'),
  'mezcla-euros-y-centimos': bi('Ha mezclado euros y céntimos en la misma ecuación', 'Mixed euros and cents in the same equation'),
};

// ─── Las ecuaciones ─────────────────────────────────────────────────────────────────────────────
// Cada una como «p·x + q = r» (para resolverla) y como texto. a = valor de la clase de x; b = el de la otra.

const conCoef = (k, cosa) => (k === 1 ? cosa : `${k}${cosa}`);
const porParentesis = (k, dentro) => (k === 1 ? `(${dentro})` : `${k}(${dentro})`);
const mn = t => t.replace(/ - /g, ` ${MENOS} `);
const dec = (c, idioma) => `${Math.trunc(c / 100)}${idioma === 'es' ? ',' : '.'}${String(c % 100).padStart(2, '0')}`;

/** La ecuación buena y las equivocadas de un problema: [{ id, p, q, r (Fraccion), txt: { es, en } }]. */
export function ecuaciones({ a, b, T, V, centimos }) {
  const F = n => fraccion(n, 1);
  const t = s => bi(mn(s));
  const lista = [
    { id: null, p: a - b, q: b * T, r: F(V), txt: t(`${conCoef(a, 'x')} + ${porParentesis(b, `${T} - x`)} = ${V}`) },
    { id: 'misma-x-para-las-dos', p: a + b, q: 0, r: F(V), txt: t(`${conCoef(a, 'x')} + ${conCoef(b, 'x')} = ${V}`) },
    { id: 'valores-cambiados', p: b - a, q: a * T, r: F(V), txt: t(`${conCoef(b, 'x')} + ${porParentesis(a, `${T} - x`)} = ${V}`) },
    { id: 'resta-al-reves', p: a + b, q: -b * T, r: F(V), txt: t(`${conCoef(a, 'x')} + ${porParentesis(b, `x - ${T}`)} = ${V}`) },
    { id: 'totales-cambiados', p: a - b, q: b * V, r: F(T), txt: t(`${conCoef(a, 'x')} + ${porParentesis(b, `${V} - x`)} = ${T}`) },
  ];
  if (b !== 1) lista.push({ id: 'parentesis-olvidado', p: a - 1, q: b * T, r: F(V), txt: t(`${conCoef(a, 'x')} + ${b} · ${T} - x = ${V}`) });
  if (centimos) {
    lista.push({
      id: 'mezcla-euros-y-centimos', p: a - b, q: b * T, r: fraccion(V, 100),
      txt: { es: mn(`${conCoef(a, 'x')} + ${porParentesis(b, `${T} - x`)} = ${dec(V, 'es')}`), en: mn(`${conCoef(a, 'x')} + ${porParentesis(b, `${T} - x`)} = ${dec(V, 'en')}`) },
    });
  }
  return lista.map(e => ({ ...e, sol: e.p === 0 ? null : e.r.restar(fraccion(e.q, 1)).dividir(fraccion(e.p, 1)).simplificar() }));
}

const claveSol = s => (s === null ? 'ninguna' : `${s.num}/${s.den}`);

/**
 * Ítem: { contexto, T, V, x: 0 | 1 (la clase que es x), nx (cuántas de esa clase), opciones: [{ id, txt, sol, correcta }] }.
 * Cuatro opciones: la buena y tres equivocadas, cada una con una solución distinta de la buena y de las demás.
 */
export function generarDosClases(rng) {
  for (let i = 0; i < 1000; i++) {
    const contexto = rng.elegir(NOMBRES_CONTEXTO), C = CONTEXTOS[contexto];
    const T = rng.entero(C.min, C.max), n0 = rng.entero(1, T - 1);
    const V = C.valores[0] * n0 + C.valores[1] * (T - n0);
    if (RESERVADOS_DOS_CLASES.some(r => r.contexto === contexto && r.T === T && r.V === V)) continue;
    const x = rng.azar() < 0.5 ? 0 : 1;
    const a = C.valores[x], b = C.valores[1 - x], nx = x === 0 ? n0 : T - n0;
    const todas = ecuaciones({ a, b, T, V, centimos: C.centimos });
    const [buena, ...malas] = todas;
    if (claveSol(buena.sol) !== `${nx}/1`) throw new Error('La ecuación buena no da la solución');
    const vistas = new Set([claveSol(buena.sol)]);
    const elegidas = [];
    for (const m of rng.barajar(malas)) {
      if (vistas.has(claveSol(m.sol))) continue;
      vistas.add(claveSol(m.sol));
      elegidas.push(m);
      if (elegidas.length === 3) break;
    }
    if (elegidas.length < 3) continue;
    const plano = e => ({ id: e.id, txt: e.txt, sol: e.sol === null ? null : { num: e.sol.num, den: e.sol.den }, correcta: e.id === null });
    return { contexto, T, V, x, nx, opciones: rng.barajar([buena, ...elegidas]).map(plano) };
  }
  throw new Error('generarDosClases: no salen tres ecuaciones equivocadas con soluciones distintas');
}

// ─── Textos ─────────────────────────────────────────────────────────────────────────────────────

const cuenta = h => `<span class="cuenta">${h}</span>`;
const htmlEc = t => cuenta(t.replace(/x/g, '<i>x</i>'));
const lasOtras = (C, it) => C.clases[1 - it.x];
/** «5 gallinas», «1 conejo». */
const cuantas = (C, clase, n, idioma) => `${n} ${(n === 1 ? C.una : C.clases)[clase][idioma]}`;

export const enunciadoDosClases = item => CONTEXTOS[item.contexto].enun(item.T, item.V);
export const preguntaDosClases = item => {
  const C = CONTEXTOS[item.contexto];
  return bi(`¿Qué ecuación plantea el problema, con x = el número de ${C.clases[item.x].es}?`,
    `Which equation sets up the problem, with x = the number of ${C.clases[item.x].en}?`);
};

/** La ecuación buena explicada: qué es cada parte y lo que sale (con su comprobación). */
export function solucionDosClases(item, idioma) {
  const C = CONTEXTOS[item.contexto], es = idioma === 'es';
  const a = C.valores[item.x], b = C.valores[1 - item.x];
  const buena = item.opciones.find(o => o.correcta);
  const nOtra = item.T - item.nx;
  const cx = C.clases[item.x][idioma], co = lasOtras(C, item)[idioma];
  const partes = es
    ? `Si hay <i>x</i> ${cx}, hay ${cuenta(`${item.T} ${MENOS} <i>x</i>`)} ${co}. ${C.suman.es}: ${cuenta(conCoef(a, '<i>x</i>'))} y ${cuenta(porParentesis(b, `${item.T} ${MENOS} <i>x</i>`))}, que suman ${item.V}.`
    : `If there are <i>x</i> ${cx}, there are ${cuenta(`${item.T} ${MENOS} <i>x</i>`)} ${co}. ${C.suman.en}: ${cuenta(conCoef(a, '<i>x</i>'))} and ${cuenta(porParentesis(b, `${item.T} ${MENOS} <i>x</i>`))}, which add up to ${item.V}.`;
  const comp = `${a} · ${item.nx} + ${b} · ${nOtra} = ${a * item.nx} + ${b * nOtra} = ${item.V}`;
  const sale = es
    ? `La ecuación buena es ${htmlEc(buena.txt.es)}. Sale <i>x</i> = ${item.nx}: ${cuantas(C, item.x, item.nx, 'es')} y ${cuantas(C, 1 - item.x, nOtra, 'es')} (${cuenta(comp)}).`
    : `The right equation is ${htmlEc(buena.txt.en)}. It gives <i>x</i> = ${item.nx}: ${cuantas(C, item.x, item.nx, 'en')} and ${cuantas(C, 1 - item.x, nOtra, 'en')} (${cuenta(comp)}).`;
  return `${partes} ${sale}`;
}

const segunda = { es: t => t.replace(/^Ha /, 'Has '), en: t => `You ${t.charAt(0).toLowerCase()}${t.slice(1)}` };
const fraccionTexto = (s, idioma) => {
  if (s === null) return null;
  if (s.den === 1) return `${s.num < 0 ? MENOS : ''}${Math.abs(s.num)}`;
  for (const k of [1, 2]) {
    const p = 10 ** k;
    if ((s.num * p) % s.den === 0) {
      const v = Math.abs(s.num * p / s.den);
      return `${s.num < 0 ? MENOS : ''}${Math.trunc(v / p)}${idioma === 'es' ? ',' : '.'}${String(v % p).padStart(k, '0')}`;
    }
  }
  return `${s.num < 0 ? MENOS : ''}${Math.abs(s.num)}/${s.den}`;
};

/** Por qué no vale una ecuación equivocada, con los números del ítem y lo que daría. */
export function porQueDosClases(item, op, idioma) {
  const C = CONTEXTOS[item.contexto], es = idioma === 'es';
  const a = C.valores[item.x], b = C.valores[1 - item.x];
  const cx = C.clases[item.x][idioma], co = lasOtras(C, item)[idioma], T = item.T;
  const Vt = C.centimos ? `${item.V} ${C.unidad[idioma]}` : `${item.V} ${C.unidad[idioma]}`;
  const detalle = {
    'misma-x-para-las-dos': es ? `si hay <i>x</i> ${cx}, de la otra clase no hay <i>x</i> otra vez.`
      : `if there are <i>x</i> ${cx}, there are not <i>x</i> of the other kind as well.`,
    'valores-cambiados': es ? `${C.cada[item.x].es} y ${C.cada[1 - item.x].es}: ${cuenta(conCoef(a, '<i>x</i>'))} y ${cuenta(porParentesis(b, `${T} ${MENOS} <i>x</i>`))}.`
      : `${C.cada[item.x].en} and ${C.cada[1 - item.x].en}: ${cuenta(conCoef(a, '<i>x</i>'))} and ${cuenta(porParentesis(b, `${T} ${MENOS} <i>x</i>`))}.`,
    'resta-al-reves': es ? `de la otra clase hay lo que falta hasta ${T}, ${cuenta(`${T} ${MENOS} <i>x</i>`)}; ${cuenta(`<i>x</i> ${MENOS} ${T}`)} sería un número negativo.`
      : `the other kind is what is left up to ${T}, ${cuenta(`${T} ${MENOS} <i>x</i>`)}; ${cuenta(`<i>x</i> ${MENOS} ${T}`)} would be a negative number.`,
    'parentesis-olvidado': es ? `el ${b} multiplica a la cantidad entera de ${co}, ${cuenta(`${T} ${MENOS} <i>x</i>`)}: se escribe ${cuenta(`${b}(${T} ${MENOS} <i>x</i>)`)}, con paréntesis.`
      : `the ${b} multiplies the whole number of ${co}, ${cuenta(`${T} ${MENOS} <i>x</i>`)}: you write ${cuenta(`${b}(${T} ${MENOS} <i>x</i>)`)}, with brackets.`,
    'totales-cambiados': es ? `hay ${T} ${C.piezas.es} y ${Vt}: el ${T} va dentro del paréntesis y el ${item.V}, detrás del «=».`
      : `there are ${T} ${C.piezas.en} and ${Vt}: ${T} goes inside the brackets and ${item.V} after the “=”.`,
    'mezcla-euros-y-centimos': es ? `${cuenta(conCoef(a, '<i>x</i>'))} y ${cuenta(`${b}(${T} ${MENOS} <i>x</i>)`)} son céntimos, así que el total también: ${euros(item.V, 'es')} son ${item.V} céntimos.`
      : `${cuenta(conCoef(a, '<i>x</i>'))} and ${cuenta(`${b}(${T} ${MENOS} <i>x</i>)`)} are in cents, so the total must be too: ${euros(item.V, 'en')} is ${item.V} cents.`,
  }[op.id];
  const sol = fraccionTexto(op.sol, idioma);
  const da = sol === null
    ? (es ? ' Esa ecuación ni siquiera tiene solución.' : ' That equation does not even have a solution.')
    : (es ? ` Esa ecuación da <i>x</i> = ${sol}, y con ese valor no se cumple el enunciado.` : ` That equation gives <i>x</i> = ${sol}, and with that value the statement is not true.`);
  return `${segunda[idioma](ERRORES_DOS_CLASES[op.id][idioma])}: ${detalle}${da}`;
}

export const claveDosClases = item => `dos-clases|${item.contexto}|${item.T}|${item.V}|${item.x}`;
