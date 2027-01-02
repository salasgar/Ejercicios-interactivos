// Textos propios de «Compras, divisas y facturas», siempre { es, en }. Los comunes (Comprobar, Siguiente…) llegan en
// `api.t`. Producto con «·», coma decimal en español y punto en inglés. Las explicaciones («No lo sé» y feedback) son
// funciones puras de (ítem, { idioma, tt }): resuelven ESE ítem con sus números y acaban con la solución.

import { aTexto, decimal as dec } from '../_comun/decimales.js';
import {
  euros, importeExtranjero, respuestaEj1, respuestaEj2, conIvaEj2, factura, respuestaEj3, COTAS_EJ3,
  precioUnidad, correctaEj4,
} from './logica.js';

const cuenta = t => `<span class="cuenta">${t}</span>`;
const NBSP = '\u00a0';

// --- Escritura de cantidades ------------------------------------------------------------------

/** Un Decimal con al menos dos cifras decimales si es dinero (sin ceros de más a partir de la tercera). */
const cant = (d, idioma) => {
  const x = d.normalizar();
  return aTexto(x.k < 2 ? x.conCifras(2) : x, idioma);
};
/** Euros: 12,50 € (es) / €12.50 (en). */
export const dinero = (d, idioma) => (d.m < 0 ? `−${dinero(d.abs(), idioma)}` : idioma === 'en' ? `€${cant(d, 'en')}` : `${cant(d, 'es')}${NBSP}€`);
/** Euros a partir de céntimos enteros. */
const dc = (c, idioma) => dinero(euros(c), idioma);
const SIMBOLO = { usd: '$', gbp: '£', chf: 'CHF' };
/** Cantidad en otra moneda: 137,50 $ (es) / $137.50 (en). */
export const extranjero = (d, moneda, idioma) => (idioma === 'en'
  ? `${SIMBOLO[moneda]}${moneda === 'chf' ? NBSP : ''}${cant(d, 'en')}`
  : `${cant(d, 'es')}${NBSP}${SIMBOLO[moneda]}`);
const tasa = (r, idioma) => aTexto(dec(r, 2), idioma);
const porc = (p, idioma) => (idioma === 'en' ? `${p}%` : `${p}${NBSP}%`);

/** Unidad que va detrás de la casilla. */
export const unidadEj1 = (it) => (it.sentido === 'aMoneda' ? SIMBOLO[it.moneda] : '€');
export const unidadEj2 = () => '€';
export const unidadEj3 = () => '€';

// --- Textos ---------------------------------------------------------------------------------

const NOMBRE_MONEDA = {
  usd: { es: 'dólares', en: 'dollars' },
  gbp: { es: 'libras', en: 'pounds' },
  chf: { es: 'francos suizos', en: 'Swiss francs' },
};
const PAIS = {
  usd: { es: 'Estados Unidos', en: 'the United States' },
  gbp: { es: 'el Reino Unido', en: 'the United Kingdom' },
  chf: { es: 'Suiza', en: 'Switzerland' },
};
const PRODUCTO_TIPO = {
  zapatillas: { es: 'cuestan', en: 'costs' },
  movil: { es: 'cuesta', en: 'costs' },
  menu: { es: 'asciende a', en: 'comes to' },
  hotel: { es: 'cuesta', en: 'costs' },
  libro: { es: 'cuesta', en: 'costs' },
  fruta: { es: 'cuesta', en: 'costs' },
};
const PRODUCTO_S = {
  zapatillas: { es: 'Unas zapatillas', en: 'A pair of trainers' },
  movil: { es: 'Un móvil', en: 'A mobile phone' },
  menu: { es: 'La cuenta de un restaurante', en: 'A restaurant bill' },
  hotel: { es: 'Una noche de hotel', en: 'A night in a hotel' },
  libro: { es: 'Un libro', en: 'A book' },
  fruta: { es: 'Una compra de fruta y verdura', en: 'A fruit and vegetable purchase' },
};
const NOMBRE_OFERTA = ['A', 'B', 'C'];
const PRODUCTOS_EJ4 = {
  yogur: { es: 'yogures', en: 'yoghurts' },
  agua: { es: 'botellas de agua', en: 'bottles of water' },
  atun: { es: 'latas de atún', en: 'cans of tuna' },
  leche: { es: 'briks de leche', en: 'cartons of milk' },
};

export const TX = {
  ejercicios: [
    { nombre: { es: 'Cambio de moneda', en: 'Currency exchange' }, detalle: { es: 'De euros a otra moneda y al revés', en: 'From euros to another currency and back' } },
    { nombre: { es: 'IVA', en: 'VAT' }, detalle: { es: 'El precio con IVA y sin IVA', en: 'The price with and without VAT' } },
    { nombre: { es: 'La factura', en: 'The bill' }, detalle: { es: 'Luz, agua y móvil', en: 'Electricity, water and mobile' } },
    { nombre: { es: '¿Qué oferta sale mejor?', en: 'Which is the best deal?' }, detalle: { es: 'Comparar por el precio de cada unidad', en: 'Compare by the price of each unit' } },
  ],
  ej1: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>El <strong>tipo de cambio</strong> dice cuántas unidades de otra moneda te dan por <strong>1 €</strong>. Con 1 € = 1,10 $:</p>
        <ul><li><strong>De euros a dólares: multiplica.</strong> 200 € son 200 · 1,10 = 220 $.</li>
        <li><strong>De dólares a euros: divide.</strong> 220 $ son 220 : 1,10 = 200 €.</li></ul>
        <p>Comprueba que tiene sentido: si 1 € da más de 1 $, una cantidad en dólares es mayor que la misma cantidad en euros.</p>`,
      en: `<h2>How it works</h2>
        <p>The <strong>exchange rate</strong> tells you how many units of another currency you get for <strong>€1</strong>. With €1 = $1.10:</p>
        <ul><li><strong>From euros to dollars: multiply.</strong> €200 is 200 · 1.10 = $220.</li>
        <li><strong>From dollars to euros: divide.</strong> $220 is 220 ÷ 1.10 = €200.</li></ul>
        <p>Check that it makes sense: if €1 gives more than $1, an amount in dollars is bigger than the same amount in euros.</p>`,
    },
    aMoneda: {
      es: (m, r, e) => `De viaje por ${PAIS[m].es}, el tipo de cambio es 1${NBSP}€ = ${r}${NBSP}${SIMBOLO[m]}. ¿Cuánto recibes en ${NOMBRE_MONEDA[m].es} por ${e}${NBSP}€?`,
      en: (m, r, e) => `Travelling in ${PAIS[m].en}, the exchange rate is €1 = ${SIMBOLO[m]}${m === 'chf' ? NBSP : ''}${r}. How much do you get in ${NOMBRE_MONEDA[m].en} for €${e}?`,
    },
    aEuros: {
      es: (m, r, a) => `Con el tipo de cambio 1${NBSP}€ = ${r}${NBSP}${SIMBOLO[m]}, un turista que está en ${PAIS[m].es} paga ${a} por una compra. ¿Cuántos euros son?`,
      en: (m, r, a) => `With the exchange rate €1 = ${SIMBOLO[m]}${m === 'chf' ? NBSP : ''}${r}, a tourist in ${PAIS[m].en} pays ${a} for a purchase. How many euros is that?`,
    },
    tipo: { es: 'El tipo de cambio', en: 'The exchange rate' },
    multiplicamos: { es: 'De euros a otra moneda se multiplica por el tipo', en: 'From euros to another currency we multiply by the rate' },
    dividimos: { es: 'De otra moneda a euros se divide entre el tipo', en: 'From another currency to euros we divide by the rate' },
    comprobamos: { es: 'Comprobación', en: 'Check' },
  },
  ej2: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>El <strong>IVA</strong> es un porcentaje que se suma al precio: <strong>21 %</strong> (lo general), <strong>10 %</strong> (hostelería, alojamiento) y <strong>4 %</strong> (pan, fruta, verdura, libros).</p>
        <ul><li><strong>Precio con IVA</strong> = precio sin IVA · (1 + IVA). Con un 21 % se multiplica por 1,21: 50 · 1,21 = 60,50 €.</li>
        <li><strong>Precio sin IVA</strong> = precio con IVA : (1 + IVA). 60,50 : 1,21 = 50 €.</li></ul>
        <p>Ojo: el IVA no se quita restando el 21 % del precio final.</p>`,
      en: `<h2>How it works</h2>
        <p><strong>VAT</strong> is a percentage added to the price: <strong>21%</strong> (general), <strong>10%</strong> (restaurants, hotels) and <strong>4%</strong> (bread, fruit, vegetables, books).</p>
        <ul><li><strong>Price with VAT</strong> = price without VAT · (1 + VAT). With 21% we multiply by 1.21: 50 · 1.21 = €60.50.</li>
        <li><strong>Price without VAT</strong> = price with VAT ÷ (1 + VAT). 60.50 ÷ 1.21 = €50.</li></ul>
        <p>Careful: you do not take VAT off by subtracting 21% of the final price.</p>`,
    },
    con: {
      es: (ctx, p, b) => `${PRODUCTO_S[ctx].es} ${PRODUCTO_TIPO[ctx].es} ${b} sin IVA. Con un IVA del ${p}, ¿cuánto cuesta con IVA?`,
      en: (ctx, p, b) => `${PRODUCTO_S[ctx].en} ${PRODUCTO_TIPO[ctx].en} ${b} without VAT. With ${p} VAT, how much is it with VAT?`,
    },
    sin: {
      es: (ctx, p, f) => `${PRODUCTO_S[ctx].es} ${PRODUCTO_TIPO[ctx].es} ${f} con el ${p} de IVA incluido. ¿Cuánto cuesta sin IVA?`,
      en: (ctx, p, f) => `${PRODUCTO_S[ctx].en} ${PRODUCTO_TIPO[ctx].en} ${f} with ${p} VAT included. How much is it without VAT?`,
    },
    factor: { es: 'El factor', en: 'The factor' },
    multiplicamos: { es: 'Precio con IVA = precio sin IVA · factor', en: 'Price with VAT = price without VAT · factor' },
    dividimos: { es: 'Precio sin IVA = precio con IVA : factor', en: 'Price without VAT = price with VAT ÷ factor' },
  },
  ej3: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>En una <strong>factura</strong> se suman las líneas (cuota fija, consumo…), se restan los descuentos y sobre esa <strong>base</strong> se calcula el IVA. El <strong>total</strong> es la base más el IVA.</p>
        <ul><li>Una línea de consumo: <strong>cantidad · precio por unidad</strong>. 200 kWh a 0,15 €/kWh son 200 · 0,15 = 30 €.</li>
        <li>Con 12 € de cuota fija: base = 12 + 30 = 42 €. IVA del 21 %: 42 · 0,21 = 8,82 €.</li>
        <li>Total = 42 + 8,82 = 50,82 €.</li></ul>`,
      en: `<h2>How it works</h2>
        <p>On a <strong>bill</strong> you add the lines (fixed fee, usage…), subtract any discounts, and work out the VAT on that <strong>base</strong>. The <strong>total</strong> is the base plus the VAT.</p>
        <ul><li>A usage line: <strong>quantity · price per unit</strong>. 200 kWh at €0.15/kWh is 200 · 0.15 = €30.</li>
        <li>With a €12 fixed fee: base = 12 + 30 = €42. VAT at 21%: 42 · 0.21 = €8.82.</li>
        <li>Total = 42 + 8.82 = €50.82.</li></ul>`,
    },
    titulo: {
      luz: { es: 'Factura de la luz', en: 'Electricity bill' },
      agua: { es: 'Factura del agua (2 meses)', en: 'Water bill (2 months)' },
      movil: { es: 'Factura del móvil', en: 'Mobile phone bill' },
    },
    fija: {
      luz: { es: 'Potencia contratada (cuota fija)', en: 'Contracted power (fixed fee)' },
      agua: { es: 'Cuota de servicio (fija)', en: 'Service fee (fixed)' },
      movil: { es: 'Tarifa mensual', en: 'Monthly plan' },
    },
    consumo: {
      luz: { es: 'Consumo', en: 'Usage' },
      agua: { es: 'Consumo', en: 'Usage' },
      movil: { es: 'Datos extra', en: 'Extra data' },
    },
    descuento: { es: 'Descuento de promoción', en: 'Promotion discount' },
    iva: { es: 'IVA', en: 'VAT' },
    total: { es: 'Total', en: 'Total' },
    detalle: {
      luz: { es: (q, pc) => `${q}${NBSP}kWh · ${pc}${NBSP}€/kWh`, en: (q, pc) => `${q}${NBSP}kWh · €${pc}/kWh` },
      agua: { es: (q, pc) => `${q}${NBSP}m³ · ${pc}${NBSP}€/m³`, en: (q, pc) => `${q}${NBSP}m³ · €${pc}/m³` },
      movil: { es: (q, pc) => `${q}${NBSP}GB · ${pc}${NBSP}€/GB`, en: (q, pc) => `${q}${NBSP}GB · €${pc}/GB` },
    },
    pregunta: {
      total: { es: '¿Cuánto hay que pagar en total?', en: 'How much is the total to pay?' },
      linea: {
        luz: { es: '¿Cuánto cuesta el consumo (la línea con «?»)?', en: 'How much is the usage (the line with “?”)?' },
        agua: { es: '¿Cuánto cuesta el consumo (la línea con «?»)?', en: 'How much is the usage (the line with “?”)?' },
        movil: { es: '¿Cuánto cuestan los datos extra (la línea con «?»)?', en: 'How much is the extra data (the line with “?”)?' },
      },
      iva: { es: '¿Cuánto es el IVA (la línea con «?»)?', en: 'How much is the VAT (the line with “?”)?' },
    },
    falta: { es: 'falta el importe', en: 'the amount is missing' },
    baseTexto: { es: 'La base (suma de las líneas antes del IVA)', en: 'The base (sum of the lines before VAT)' },
    multiplicamos: { es: 'Cantidad por precio de cada unidad', en: 'Quantity times the price of each unit' },
    ivaDe: { es: 'El IVA es un porcentaje de la base', en: 'The VAT is a percentage of the base' },
    sumamos: { es: 'Total = base + IVA', en: 'Total = base + VAT' },
    comprobamos: { es: 'Comprobación: cuota fija + consumo + IVA', en: 'Check: fixed fee + usage + VAT' },
    comprobamosMovil: { es: 'Comprobación: tarifa + datos extra − descuento + IVA', en: 'Check: monthly plan + extra data − discount + VAT' },
  },
  ej4: {
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para saber qué oferta sale mejor, compara el <strong>precio de cada unidad</strong>: <strong>precio total : número de unidades</strong>. La oferta más barata por unidad es la mejor, aunque no sea la que tiene el precio total más bajo.</p>
        <ul><li>Pack de 6 botellas por 3,00 €: 3,00 : 6 = 0,50 € cada una.</li>
        <li>Formato de 12 botellas por 5,40 €: 5,40 : 12 = 0,45 € cada una. ¡Es más cara en total, pero más barata por botella!</li>
        <li>«Segunda unidad a mitad de precio»: 2 unidades cuestan 1 + 0,5 = 1,5 veces el precio de una.</li></ul>`,
      en: `<h2>How it works</h2>
        <p>To find the best deal, compare the <strong>price of each unit</strong>: <strong>total price ÷ number of units</strong>. The cheapest offer per unit is the best one, even if it does not have the lowest total price.</p>
        <ul><li>A pack of 6 bottles for €3.00: 3.00 ÷ 6 = €0.50 each.</li>
        <li>A pack of 12 bottles for €5.40: 5.40 ÷ 12 = €0.45 each. It is dearer in total, but cheaper per bottle!</li>
        <li>“Second one half price”: 2 units cost 1 + 0.5 = 1.5 times the price of one.</li></ul>`,
    },
    pregunta: { es: '¿Qué oferta sale más barata por cada unidad?', en: 'Which offer is the cheapest per unit?' },
    oferta: { es: 'Oferta', en: 'Offer' },
    pack: { es: (n, prod, T) => `Pack de ${n} ${prod}: ${T}`, en: (n, prod, T) => `Pack of ${n} ${prod}: ${T}` },
    familiar: { es: (n, prod, T) => `Formato familiar de ${n} ${prod}: ${T}`, en: (n, prod, T) => `Family size, ${n} ${prod}: ${T}` },
    'segunda-a-mitad': {
      es: (n, prod, b) => `Si compras 2 ${prod}, la segunda unidad va a mitad de precio. Cada unidad cuesta ${b}.`,
      en: (n, prod, b) => `If you buy 2 ${prod}, the second one is half price. Each one costs ${b}.`,
    },
    'cuatro-por-tres': {
      es: (n, prod, b) => `Lleva 4 ${prod} y paga solo 3. Cada unidad cuesta ${b}.`,
      en: (n, prod, b) => `Take 4 ${prod} and pay for only 3. Each one costs ${b}.`,
    },
    'dos-por-uno': {
      es: (n, prod, b) => `2 por 1: te llevas 2 ${prod} y pagas solo una. Cada unidad cuesta ${b}.`,
      en: (n, prod, b) => `2 for 1: you take 2 ${prod} and pay for only one. Each one costs ${b}.`,
    },
    paga: {
      'segunda-a-mitad': { es: 'Pagas 1 + 0,5 = 1,5 unidades', en: 'You pay 1 + 0.5 = 1.5 units' },
      'cuatro-por-tres': { es: 'Pagas 3 unidades', en: 'You pay for 3 units' },
      'dos-por-uno': { es: 'Pagas 1 unidad', en: 'You pay for 1 unit' },
    },
    porUnidad: { es: 'Precio por unidad = total : unidades', en: 'Price per unit = total ÷ units' },
    mejor: { es: 'La más barata por unidad es la', en: 'The cheapest per unit is' },
  },
  comunes: {
    respuesta: { es: 'La respuesta es', en: 'The answer is' },
    tu_respuesta: { es: 'Tú has escrito', en: 'You wrote' },
    no_se_hacerlo: { es: 'No sé hacerlo', en: 'I don’t know how' },
    campo: { es: 'Resultado', en: 'Result' },
  },
};

// --- Ejercicio 4: texto de una oferta --------------------------------------------------------------

export const etiquetaOferta = (i, idioma, tt = o => o[idioma]) => `${tt(TX.ej4.oferta)} ${NOMBRE_OFERTA[i]}`;
export function textoOferta(ctx, o, idioma) {
  const prod = PRODUCTOS_EJ4[ctx][idioma];
  const f = TX.ej4[o.tipo][idioma];
  return o.tipo === 'pack' || o.tipo === 'familiar' ? f(o.n, prod, dc(o.T, idioma)) : f(o.n, prod, dc(o.b, idioma));
}
/** Texto de la opción i al elegir. */
export const opcion4 = (it, i, idioma) => etiquetaOferta(i, idioma);

// --- Enunciados -----------------------------------------------------------------------------

export const enunciado1 = (it, { tt, idioma }) => {
  const r = tasa(it.r, idioma);
  if (it.sentido === 'aMoneda') return `<p class="instruccion">${tt(TX.ej1.aMoneda)(it.moneda, r, it.e)}</p>`;
  return `<p class="instruccion">${tt(TX.ej1.aEuros)(it.moneda, r, extranjero(importeExtranjero(it), it.moneda, idioma))}</p>`;
};

export const enunciado2 = (it, { tt, idioma }) => {
  const p = porc(it.p, idioma);
  return it.sentido === 'con'
    ? `<p class="instruccion">${tt(TX.ej2.con)(it.ctx, p, dinero(dec(it.b), idioma))}</p>`
    : `<p class="instruccion">${tt(TX.ej2.sin)(it.ctx, p, dinero(conIvaEj2(it), idioma))}</p>`;
};

/** Las filas de la factura que se ven: { etiqueta, detalle, importe (texto) | null si falta }. */
export function filasFactura(it, idioma) {
  const f = factura(it);
  const k = COTAS_EJ3[it.tipo];
  const oculta = it.pregunta === 'total' ? 'total' : it.pregunta === 'iva' ? 'iva' : 'consumo';
  const detalle = it.tipo === 'luz' ? TX.ej3.detalle.luz[idioma](it.kwh, cant(euros(it.pc), idioma))
    : it.tipo === 'agua' ? TX.ej3.detalle.agua[idioma](it.m3, cant(euros(it.pc), idioma))
      : TX.ej3.detalle.movil[idioma](it.gb, it.pgb);
  return f.lineas.map(l => {
    const etiqueta = l.id === 'fija' || l.id === 'consumo' ? TX.ej3[l.id][it.tipo][idioma]
      : l.id === 'iva' ? `${TX.ej3.iva[idioma]} (${porc(k.p, idioma)})` : TX.ej3[l.id][idioma];
    return { id: l.id, etiqueta, detalle: l.id === 'consumo' ? detalle : '', importe: l.id === oculta ? null : dc(l.cents, idioma) };
  });
}

/** La factura como SVG (con `esc` para los textos) y su texto alternativo, que no da el importe que falta. */
export function figuraFactura(it, idioma, esc = x => x) {
  const filas = filasFactura(it, idioma);
  const W = 320;
  const titulo = TX.ej3.titulo[it.tipo][idioma];
  let y = 34;
  let cuerpo = '';
  for (const fila of filas) {
    const alto = fila.detalle ? 44 : 30;
    const total = fila.id === 'total';
    if (total) { cuerpo += `<line x1="12" y1="${y - 8}" x2="${W - 12}" y2="${y - 8}" stroke="#334155" stroke-width="1.5"/>`; y += 4; }
    const base = y + 14;
    if (fila.importe === null) cuerpo += `<rect x="${W - 104}" y="${y - 4}" width="92" height="24" rx="4" fill="#fef9c3" stroke="#a16207" stroke-dasharray="4 3"/>`;
    cuerpo += `<text x="12" y="${base}" font-size="13" ${total ? 'font-weight="700"' : ''} fill="#0f172a">${esc(fila.etiqueta)}</text>`;
    // El «?» va en el centro de su casilla (con «end» en W − 12 quedaba encima del borde derecho).
    cuerpo += fila.importe === null
      ? `<text x="${W - 58}" y="${base}" font-size="13" text-anchor="middle" ${total ? 'font-weight="700"' : ''} fill="#0f172a">?</text>`
      : `<text x="${W - 12}" y="${base}" font-size="13" text-anchor="end" ${total ? 'font-weight="700"' : ''} fill="#0f172a">${esc(fila.importe)}</text>`;
    if (fila.detalle) cuerpo += `<text x="12" y="${base + 16}" font-size="12" fill="#475569">${esc(fila.detalle)}</text>`;
    y += alto;
  }
  const alto = y + 10;
  const alt = `${titulo}. ${filas.map(f => (f.importe === null ? `${f.etiqueta}${f.detalle ? ` (${f.detalle})` : ''}: ${TX.ej3.falta[idioma]}` : `${f.etiqueta}${f.detalle ? ` (${f.detalle})` : ''}: ${f.importe}`)).join('; ')}.`;
  const svg = `<svg viewBox="0 0 ${W} ${alto}" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">`
    + `<rect x="1" y="1" width="${W - 2}" height="${alto - 2}" rx="8" fill="#fff" stroke="#94a3b8"/>`
    + `<text x="12" y="22" font-size="14" font-weight="700" fill="#1d4ed8">${esc(titulo)}</text>${cuerpo}</svg>`;
  return { svg, alt };
}

export const enunciado3 = (it, { tt, idioma, esc }) => {
  const { svg } = figuraFactura(it, idioma, esc ?? (x => x));
  const preg = it.pregunta === 'linea' ? TX.ej3.pregunta.linea[it.tipo] : TX.ej3.pregunta[it.pregunta];
  return `<figure class="factura">${svg}</figure><p class="instruccion">${tt(preg)}</p>`;
};

export const enunciado4 = (it, { tt, idioma }) => {
  const lista = it.ofertas.map((o, i) => `<li><strong>${etiquetaOferta(i, idioma, tt)}.</strong> ${textoOferta(it.ctx, o, idioma)}</li>`).join('');
  return `<ul class="ofertas">${lista}</ul><p class="instruccion">${tt(TX.ej4.pregunta)}</p>`;
};

// --- Explicaciones ------------------------------------------------------------------------

/** «49,92 €» / «€49.92»: el euro, detrás en español y delante en inglés, como en los enunciados. */
const eur = (t, idioma) => (idioma === 'en' ? `€${t}` : `${t}${NBSP}€`);
const unEuro = idioma => (idioma === 'en' ? '€1' : `1${NBSP}€`);

const ol = pasos => `<ol class="pasos-ayuda">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`;
const final = (tt, texto) => `<p>${tt(TX.comunes.respuesta)} ${texto}.</p>`;

/** Lo que se escribe como respuesta final de cada ejercicio, para la explicación (y para los tests). */
export function textoRespuesta(ejercicio, it, idioma) {
  if (ejercicio === 1) return it.sentido === 'aMoneda' ? extranjero(respuestaEj1(it), it.moneda, idioma) : dinero(respuestaEj1(it), idioma);
  if (ejercicio === 2) return dinero(respuestaEj2(it), idioma);
  if (ejercicio === 3) return dinero(respuestaEj3(it), idioma);
  return etiquetaOferta(correctaEj4(it), idioma);
}

export function explica1(it, { tt, idioma }) {
  const x = TX.ej1;
  const r = tasa(it.r, idioma);
  const A = importeExtranjero(it);
  const sim = m => extranjero(m, it.moneda, idioma);
  const pasos = it.sentido === 'aMoneda'
    ? [
      `${tt(x.tipo)}: ${cuenta(`${unEuro(idioma)} = ${sim(dec(it.r, 2))}`)}.`,
      `${tt(x.multiplicamos)}: ${cuenta(`${it.e} · ${r} = ${cant(A, idioma)}`)}.`,
    ]
    : [
      `${tt(x.tipo)}: ${cuenta(`${unEuro(idioma)} = ${sim(dec(it.r, 2))}`)}.`,
      `${tt(x.dividimos)}: ${cuenta(`${cant(A, idioma)} : ${r} = ${it.e}`)}.`,
      `${tt(x.comprobamos)}: ${cuenta(`${it.e} · ${r} = ${cant(A, idioma)}`)}.`,
    ];
  return `${ol(pasos)}${final(tt, cuenta(textoRespuesta(1, it, idioma)))}`;
}

export function explica2(it, { tt, idioma }) {
  const x = TX.ej2;
  const factor = aTexto(dec(100 + it.p, 2).normalizar(), idioma);
  const F = conIvaEj2(it);
  const pasos = [`${tt(x.factor)} (${porc(100, idioma)} + ${porc(it.p, idioma)}): ${cuenta(`1 + ${aTexto(dec(it.p, 2).normalizar(), idioma)} = ${factor}`)}.`];
  if (it.sentido === 'con') pasos.push(`${tt(x.multiplicamos)}: ${cuenta(`${it.b} · ${factor} = ${eur(cant(F, idioma), idioma)}`)}.`);
  else pasos.push(`${tt(x.dividimos)}: ${cuenta(`${cant(F, idioma)} : ${factor} = ${eur(it.b, idioma)}`)}.`);
  return `${ol(pasos)}${final(tt, cuenta(textoRespuesta(2, it, idioma)))}`;
}

export function explica3(it, { tt, idioma }) {
  const x = TX.ej3;
  const f = factura(it);
  const m = c => cant(euros(c), idioma);
  const p = f.p;
  const factorIva = aTexto(dec(p, 2).normalizar(), idioma);
  const lineasBase = f.lineas.filter(l => l.id === 'fija' || l.id === 'consumo' || l.id === 'descuento');
  const sumaBase = lineasBase.map((l, i) => (i === 0 ? m(l.cents) : l.cents < 0 ? `− ${m(-l.cents)}` : `+ ${m(l.cents)}`)).join(' ');
  const unidad = it.tipo === 'luz' ? it.kwh : it.tipo === 'agua' ? it.m3 : it.gb;
  const precio = it.tipo === 'movil' ? it.pgb : euros(it.pc);
  const precioTxt = it.tipo === 'movil' ? String(precio) : cant(precio, idioma);
  const pMultiplica = `${unidad} · ${precioTxt} = ${m(f.variable)}`;
  const pBase = `${tt(x.baseTexto)}: ${cuenta(`${sumaBase} = ${m(f.base)}`)}.`;
  const pIva = `${tt(x.ivaDe)} (${porc(p, idioma)}): ${cuenta(`${m(f.base)} · ${factorIva} = ${m(f.iva)}`)}.`;
  let pasos;
  if (it.pregunta === 'total') pasos = [`${tt(x.multiplicamos)}: ${cuenta(pMultiplica)}.`, pBase, pIva, `${tt(x.sumamos)}: ${cuenta(`${m(f.base)} + ${m(f.iva)} = ${m(f.total)}`)}.`];
  else if (it.pregunta === 'linea') pasos = [`${tt(x.multiplicamos)}: ${cuenta(pMultiplica)}.`, `${tt(it.tipo === 'movil' ? x.comprobamosMovil : x.comprobamos)}: ${cuenta(`${sumaBase} + ${m(f.iva)} = ${m(f.total)}`)}.`];
  else pasos = [`${tt(x.multiplicamos)}: ${cuenta(pMultiplica)}.`, pBase, pIva];
  return `${ol(pasos)}${final(tt, cuenta(textoRespuesta(3, it, idioma)))}`;
}

export function explica4(it, { tt, idioma }) {
  const x = TX.ej4;
  const pasos = it.ofertas.map((o, i) => {
    const t = o.tipo === 'pack' || o.tipo === 'familiar' ? '' : `${tt(x.paga[o.tipo])}: ${cuenta(`${dc(o.T, idioma)}`)}. `;
    return `${etiquetaOferta(i, idioma, tt)}. ${t}${tt(x.porUnidad)}: ${cuenta(`${cant(euros(o.T), idioma)} : ${o.n} = ${eur(cant(precioUnidad(o), idioma), idioma)}`)}.`;
  });
  return `${ol(pasos)}${final(tt, cuenta(textoRespuesta(4, it, idioma)))}`;
}

// --- Feedback de un fallo --------------------------------------------------------------------

/** Fallo: lo que escribió el alumno (HTML ya formado) seguido de la explicación del ítem. */
export function feedback(ejercicio, it, escrito, textos) {
  const explica = { 1: explica1, 2: explica2, 3: explica3, 4: explica4 }[ejercicio](it, textos);
  return `<p>${textos.tt(TX.comunes.tu_respuesta)} ${cuenta(escrito)}.</p>${explica}`;
}
