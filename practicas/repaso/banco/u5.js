// «Repaso de todo», banco de la unidad 5 (números decimales). El contrato está en `../comun.js`.
//
// Todo decimal es un entero escalado (`_comun/decimales.js`): sin coma flotante, con coma en español y
// punto en inglés. Ningún ítem enfrenta dos opciones que valgan lo mismo (0,5 y 0,50): `distintas` quita
// las falsas que coinciden EN VALOR con la buena o entre sí. Los pesos salen de los errores típicos del
// inventario de la unidad. Se recalcula aparte en `tests/practicas-repaso-u5.test.js`.

import { par, pregunta, preguntaNumero, verdaderoFalso } from '../comun.js';
import { fraccion, htmlFraccion } from '../../_comun/fracciones.js';
import {
  decimal, aDecimal, sumar, restar, multiplicar, dividir, porPotenciaDe10, truncar, redondear, redondearEnCadena,
  comparar, aFraccion, deFraccion, denominadorEquivocado, aTexto, dinero, enPalabras, mismoValor, MENOS,
} from '../../_comun/decimales.js';

/** Un texto por idioma a partir de una función de 'es' | 'en'. */
const bi = f => par(f('es'), f('en'));
/** El decimal, escrito en cada idioma tal como está (2,50 se queda en 2,50). */
const T = d => bi(i => aTexto(d, i));
const N = d => aDecimal(d).normalizar();
const H = (num, den) => htmlFraccion(fraccion(num, den), { compacta: true });
const LT = '&lt;';

/** Las falsas { valor, … } cuyo valor no es el de la buena ni el de otra falsa anterior. */
function distintas(buena, falsas) {
  const vistas = [buena];
  return falsas.filter(f => {
    if (!f || vistas.some(v => mismoValor(v, f.valor))) return false;
    vistas.push(f.valor);
    return true;
  }).map(({ valor, texto, error, porque }) => ({ texto: texto ?? T(valor), error, porque }));
}

/** La primera falsa (la que más cometen) sale siempre; de las demás se sortean dos. */
const conLaPrimera = (rng, [primera, ...resto]) => [primera, ...rng.barajar(resto).slice(0, 2)];

const decimas = n => par(`${n} ${n === 1 ? 'décima' : 'décimas'}`, `${n} ${n === 1 ? 'tenth' : 'tenths'}`);
const cifrasDec = n => par(`${n} ${n === 1 ? 'cifra decimal' : 'cifras decimales'}`, `${n} decimal ${n === 1 ? 'place' : 'places'}`);
const lugares = n => par(`${n} ${n === 1 ? 'lugar' : 'lugares'}`, `${n} ${n === 1 ? 'place' : 'places'}`);

// ─── Comparar ──────────────────────────────────────────────────────────────────

/** Cuatro decimales con la misma parte entera y distintas décimas, de 1, 2, 2 y 3 cifras decimales. */
function mayorOMenor(rng) {
  const mayor = rng.azar() < 0.65;
  const entera = rng.azar() < 0.6 ? 0 : rng.entero(1, 9);
  const largos = rng.barajar([1, 2, 2, 3]);
  let dec;
  do { dec = rng.barajar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); } while (dec[largos.indexOf(1)] === 0);
  const lista = largos.map((k, j) => {
    let m = entera * 10 + dec[j];
    for (let c = 1; c < k; c++) m = m * 10 + rng.entero(1, 9);
    return { d: decimal(m, k), dec: dec[j] };
  });
  const buena = lista.reduce((a, b) => ((comparar(b.d, a.d) > 0) === mayor ? b : a));
  const falsas = lista.filter(x => x !== buena).map(x => {
    const enganan = mayor ? x.d.k > buena.d.k : x.d.k < buena.d.k;
    return {
      texto: T(x.d),
      error: enganan ? 'compara-por-cifras' : 'compara-mal',
      porque: bi(i => {
        const [a, b, da, db] = [aTexto(x.d, i), aTexto(buena.d, i), decimas(x.dec)[i], decimas(buena.dec)[i]];
        if (i === 'es') {
          return enganan ? `${a} tiene ${mayor ? 'más' : 'menos'} cifras, pero eso no lo hace ${mayor ? 'mayor' : 'menor'}: tiene ${da}, y ${b} tiene ${db}.`
            : `${a} tiene ${da} y ${b} tiene ${db}: ${b} es ${mayor ? 'mayor' : 'menor'}.`;
        }
        return enganan ? `${a} has ${mayor ? 'more' : 'fewer'} digits, but that does not make it ${mayor ? 'greater' : 'smaller'}: it has ${da}, and ${b} has ${db}.`
          : `${a} has ${da} and ${b} has ${db}: ${b} is ${mayor ? 'greater' : 'smaller'}.`;
      }),
    };
  });
  return pregunta(rng, {
    enunciado: mayor ? par('¿Cuál de estos números es el mayor?', 'Which of these numbers is the greatest (el mayor)?')
      : par('¿Cuál de estos números es el menor?', 'Which of these numbers is the smallest (el menor)?'),
    buena: T(buena.d), falsas,
    solucion: bi(i => (i === 'es'
      ? `La parte entera es la misma, así que se miran las décimas. ${aTexto(buena.d, i)} tiene ${decimas(buena.dec).es}: es el ${mayor ? 'mayor' : 'menor'}. No importa cuántas cifras tenga cada número.`
      : `The whole part is the same, so look at the tenths. ${aTexto(buena.d, i)} has ${decimas(buena.dec).en}: it is the ${mayor ? 'greatest' : 'smallest'}. It does not matter how many digits each number has.`)),
  });
}

/** Los ceros del final no cambian el valor; los de en medio, sí. */
function ceros(rng) {
  const e = rng.entero(0, 9), c = rng.entero(1, 9);
  const d = decimal(e * 10 + c, 1), final = decimal((e * 10 + c) * 10, 2), medio = decimal(e * 100 + c, 2);
  const verdad = rng.azar() < 0.5;
  const forma = rng.elegir(verdad ? ['iguales', 'medio-menor'] : ['final-mayor', 'medio-igual']);
  const [f, g, m] = [T(final), T(d), T(medio)];
  const enunciado = {
    iguales: par(`${g.es} y ${f.es} valen lo mismo.`, `${g.en} and ${f.en} have the same value.`),
    'final-mayor': par(`${f.es} es mayor que ${g.es}.`, `${f.en} is greater than ${g.en}.`),
    'medio-igual': par(`${m.es} y ${g.es} valen lo mismo.`, `${m.en} and ${g.en} have the same value.`),
    'medio-menor': par(`${m.es} es menor que ${g.es}.`, `${m.en} is less than ${g.en}.`),
  }[forma];
  const esFinal = forma === 'iguales' || forma === 'final-mayor';
  return verdaderoFalso(rng, {
    enunciado, verdad,
    error: esFinal ? 'cero-final-cambia-el-valor' : 'cero-en-medio-sin-valor',
    solucion: esFinal
      ? par(`${f.es} = ${g.es}: un cero al final de la parte decimal no cambia el valor.`, `${f.en} = ${g.en}: a zero at the end of the decimal part does not change the value.`)
      : par(`El cero de en medio sí cuenta: ${m.es} tiene 0 décimas y ${g.es} tiene ${decimas(c).es}. Así que ${m.es} ${LT} ${g.es}.`,
        `A zero in the middle does count: ${m.en} has 0 tenths and ${g.en} has ${decimas(c).en}. So ${m.en} ${LT} ${g.en}.`),
  });
}

/** ¿Qué número está entre 2,3 y 2,4? */
function entreDosDecimas(rng) {
  const a = decimal(rng.entero(0, 8) * 10 + rng.entero(1, 9), 1);
  const b = sumar(a, decimal(1, 1)).normalizar();
  const x = rng.entero(1, 9);
  const buena = decimal(a.m * 10 + x, 2);
  const pasa = sumar(buena, decimal(1, 1)), antes = restar(buena, decimal(1, 1));
  const e = Math.floor(a.m / 10);
  const cero = decimal(e * 1000 + (a.m % 10) * 10 + x, 3);   // 2,035
  const falsas = distintas(buena, [
    { valor: pasa, error: 'se-pasa', porque: bi(i => (i === 'es' ? `${aTexto(pasa, i)} es mayor que ${aTexto(b, i)}: se pasa.` : `${aTexto(pasa, i)} is greater than ${aTexto(b, i)}: it is too big.`)) },
    { valor: antes, error: 'no-llega', porque: bi(i => (i === 'es' ? `${aTexto(antes, i)} es menor que ${aTexto(a, i)}: no llega.` : `${aTexto(antes, i)} is less than ${aTexto(a, i)}: it is too small.`)) },
    { valor: cero, error: 'cero-en-medio-sin-valor', porque: bi(i => (i === 'es' ? `${aTexto(cero, i)} tiene 0 décimas, así que es menor que ${aTexto(a, i)}.` : `${aTexto(cero, i)} has 0 tenths, so it is less than ${aTexto(a, i)}.`)) },
  ]);
  const ninguno = {
    texto: par('No hay ninguno', 'There is none (ninguno)'), error: 'no-hay-ninguno',
    porque: bi(i => (i === 'es' ? `Sí hay: ${aTexto(a, i)} = ${aTexto(a, i, 2)} y ${aTexto(b, i)} = ${aTexto(b, i, 2)}. Entre los dos están, por ejemplo, ${aTexto(decimal(a.m * 10 + 1, 2), i)} y ${aTexto(decimal(a.m * 10 + 2, 2), i)}.`
      : `There are some: ${aTexto(a, i)} = ${aTexto(a, i, 2)} and ${aTexto(b, i)} = ${aTexto(b, i, 2)}. Between them we have, for example, ${aTexto(decimal(a.m * 10 + 1, 2), i)} and ${aTexto(decimal(a.m * 10 + 2, 2), i)}.`)),
  };
  return pregunta(rng, {
    enunciado: bi(i => (i === 'es' ? `¿Qué número está entre ${aTexto(a, i)} y ${aTexto(b, i)}?` : `Which number is between ${aTexto(a, i)} and ${aTexto(b, i)}?`)),
    buena: T(buena), falsas: [...falsas, ninguno],
    solucion: bi(i => (i === 'es'
      ? `Con una cifra más, ${aTexto(a, i)} = ${aTexto(a, i, 2)} y ${aTexto(b, i)} = ${aTexto(b, i, 2)}. ${aTexto(buena, i)} está entre los dos.`
      : `With one more digit, ${aTexto(a, i)} = ${aTexto(a, i, 2)} and ${aTexto(b, i)} = ${aTexto(b, i, 2)}. ${aTexto(buena, i)} is between them.`)),
  });
}

// ─── Sumar y restar ────────────────────────────────────────────────────────────

/** 2,5 + 1,25 y 0,8 − 0,25: distinto número de cifras decimales, sin llevadas largas. */
function sumaYRestaConComa(rng) {
  const resta = rng.azar() < 0.4;
  const P = par('¿Cuánto es?', 'What is the answer?');
  if (!resta) {
    const e = rng.entero(0, 5), d = rng.entero(1, 7), f = rng.entero(0, 4), g = rng.entero(1, 9 - d), h = rng.elegir([5, 5, 5, 1, 2, 3, 4]);
    const a = decimal(e * 10 + d, 1), b = decimal(f * 100 + g * 10 + h, 2);
    const buena = sumar(a, b);
    const derecha = decimal(a.m + b.m, 2);
    const partes = decimal((e + f) * 100 + d + g * 10 + h, 2);
    const corrida = porPotenciaDe10(buena, 1);
    const [x, y] = rng.azar() < 0.5 ? [a, b] : [b, a];
    return pregunta(rng, {
      enunciado: P, cuenta: bi(i => `${aTexto(x, i)} + ${aTexto(y, i)}`), buena: T(buena),
      falsas: distintas(buena, [
        { valor: derecha, error: 'alinea-a-la-derecha', porque: par(`Has sumado ${a.m} + ${b.m} = ${a.m + b.m} sin mirar las comas. La coma va debajo de la coma.`, `You added ${a.m} + ${b.m} = ${a.m + b.m} without looking at the decimal points. Line up the points.`) },
        { valor: partes, error: 'suma-las-partes-decimales', porque: bi(i => (i === 'es'
          ? `Has sumado ${d} + ${g * 10 + h} = ${d + g * 10 + h} detrás de la coma. Pero en ${aTexto(a, i)} el ${d} ${d === 1 ? 'es' : 'son'} ${decimas(d).es}: ${aTexto(a, i)} = ${aTexto(a, i, 2)}.`
          : `You added ${d} + ${g * 10 + h} = ${d + g * 10 + h} after the point. But in ${aTexto(a, i)} the ${d} is ${decimas(d).en}: ${aTexto(a, i)} = ${aTexto(a, i, 2)}.`)) },
        { valor: corrida, error: 'coma-corrida', porque: bi(i => (i === 'es'
          ? `Las cifras están bien, pero la coma no: ${aTexto(a, i)} + ${aTexto(b, i)} no puede ser tanto como ${aTexto(corrida, i)}.`
          : `The digits are right, but the point is not: ${aTexto(a, i)} + ${aTexto(b, i)} cannot be as much as ${aTexto(corrida, i)}.`)) },
      ]),
      solucion: bi(i => (i === 'es'
        ? `Coma debajo de coma, con ceros para tener las mismas cifras: ${aTexto(x, i, 2)} + ${aTexto(y, i, 2)} = ${aTexto(buena, i)}.`
        : `Line up the points, with zeros to have the same number of digits: ${aTexto(x, i, 2)} + ${aTexto(y, i, 2)} = ${aTexto(buena, i)}.`)),
    });
  }
  const f = rng.entero(0, 3), e = f + rng.entero(0, 3), g = rng.entero(1, 6), d = rng.entero(g + 1, 9), h = rng.elegir([5, 5, 5, 1, 2, 4, 8]);
  const a = decimal(e * 10 + d, 1), b = decimal(f * 100 + g * 10 + h, 2);
  const buena = restar(a, b);
  const sube = decimal((e - f) * 100 + (d - g) * 10 + h, 2);
  const [grande, chico] = [Math.max(a.m, b.m), Math.min(a.m, b.m)];
  const olvida = decimal((e - f) * 10 + d - g, 1);
  return pregunta(rng, {
    enunciado: P, cuenta: bi(i => `${aTexto(a, i)} ${MENOS} ${aTexto(b, i)}`), buena: T(buena),
    falsas: distintas(buena, [
      { valor: sube, error: 'resta-la-pequena-de-la-grande', porque: bi(i => (i === 'es'
        ? `Has dejado el ${h} del final tal cual, y ese ${h} hay que restarlo: ${aTexto(a, i)} = ${aTexto(a, i, 2)}, y 10 ${MENOS} ${h} = ${10 - h}.`
        : `You left the last ${h} as it was, but you must subtract it: ${aTexto(a, i)} = ${aTexto(a, i, 2)}, and 10 ${MENOS} ${h} = ${10 - h}.`)) },
      { valor: decimal(grande - chico, 2), error: 'alinea-a-la-derecha', porque: par(`Has restado ${grande} ${MENOS} ${chico} = ${grande - chico} sin mirar las comas. La coma va debajo de la coma.`, `You did ${grande} ${MENOS} ${chico} = ${grande - chico} without looking at the decimal points. Line up the points.`) },
      { valor: olvida, error: 'olvida-las-centesimas', porque: par(`Te has olvidado de restar las ${h} centésimas del final.`.replace('las 1 centésimas', 'la centésima'), `You forgot to subtract the ${h} hundredths at the end.`.replace('1 hundredths', '1 hundredth')) },
    ]),
    solucion: bi(i => (i === 'es'
      ? `Coma debajo de coma y un cero para tener las mismas cifras: ${aTexto(a, i, 2)} ${MENOS} ${aTexto(b, i)} = ${aTexto(buena, i, 2)}.`
      : `Line up the points and add a zero to have the same number of digits: ${aTexto(a, i, 2)} ${MENOS} ${aTexto(b, i)} = ${aTexto(buena, i, 2)}.`)),
  });
}

/** Lo que se compra, con su precio creíble en décimas de euro y el billete con el que se paga. */
export const COMPRAS = [
  { es: 'un llavero', en: 'a keyring (llavero)', min: 11, max: 39, billetes: [5, 10] },
  { es: 'unas palomitas', en: 'some popcorn (palomitas)', min: 21, max: 49, billetes: [5, 10] },
  { es: 'un helado', en: 'an ice cream', min: 11, max: 39, billetes: [5, 10] },
  { es: 'un cómic', en: 'a comic', min: 61, max: 99, billetes: [10] },
  { es: 'una pelota', en: 'a ball', min: 31, max: 89, billetes: [10] },
];

/** Un natural menos un decimal: 3 − 0,4, 5 − 0,35, o la vuelta de una compra. */
function naturalMenosDecimal(rng) {
  if (rng.azar() < 0.45) {
    const compra = rng.elegir(COMPRAS), billete = rng.elegir(compra.billetes);
    let p;
    do { p = rng.entero(compra.min, compra.max); } while (p % 5 === 0);
    const e = Math.floor(p / 10), c = p % 10;
    const precio = decimal(p, 1), buena = restar(billete, precio);
    const euros = d => bi(i => dinero(d, i));
    const olvida = sumar(buena, 1), copia = decimal((billete - e) * 10 + c, 1), suma = sumar(billete, precio);
    return pregunta(rng, {
      enunciado: bi(i => (i === 'es'
        ? `Compras ${compra.es} de ${dinero(precio, i)} y pagas con un billete de ${billete} €. ¿Cuánto te devuelven?`
        : `You buy ${compra.en} for ${dinero(precio, i)} and pay with a €${billete} note (billete). How much change (vuelta) do you get?`)),
      buena: euros(buena),
      falsas: distintas(buena, [
        { valor: olvida, texto: euros(olvida), error: 'olvida-la-llevada', porque: bi(i => (i === 'es'
          ? `Te sobra 1 €: ${dinero(precio, i)} + ${dinero(olvida, i)} = ${dinero(billete + 1, i)}, y has pagado ${billete} €.`
          : `That is €1 too much: ${dinero(precio, i)} + ${dinero(olvida, i)} = ${dinero(billete + 1, i)}, and you paid €${billete}.`)) },
        { valor: copia, texto: euros(copia), error: 'copia-los-decimales', porque: bi(i => (i === 'es'
          ? `Has restado los euros (${billete} ${MENOS} ${e} = ${billete - e}) y has copiado los ${c * 10} céntimos. Los céntimos también se restan.`
          : `You subtracted the euros (${billete} ${MENOS} ${e} = ${billete - e}) and copied the ${c * 10} cents. You must subtract the cents too.`)) },
        { valor: suma, texto: euros(suma), error: 'suma-en-vez-de-restar', porque: bi(i => (i === 'es'
          ? `Has sumado. No te pueden devolver ${dinero(suma, i)} si has pagado con ${billete} €: hay que restar.`
          : `You added. You cannot get ${dinero(suma, i)} back if you paid with €${billete}: you must subtract.`)) },
      ]),
      solucion: bi(i => (i === 'es'
        ? `La vuelta es lo que pagas menos lo que cuesta: ${aTexto(aDecimal(billete), i, 2)} ${MENOS} ${aTexto(precio, i, 2)} = ${aTexto(buena, i, 2)}. Te devuelven ${dinero(buena, i)}.`
        : `The change is what you pay minus the price: ${aTexto(aDecimal(billete), i, 2)} ${MENOS} ${aTexto(precio, i, 2)} = ${aTexto(buena, i, 2)}. You get ${dinero(buena, i)}.`)),
    });
  }
  const n = rng.entero(2, 9);
  const dos = rng.azar() < 0.4;
  const b = dos ? decimal(rng.elegir([15, 25, 35, 45, 65, 75, 85]), 2) : decimal(rng.elegir([1, 2, 3, 4, 6, 7, 8, 9]), 1);
  const buena = restar(n, b);
  const olvida = sumar(buena, 1), copia = sumar(n - 1, b), llevada = sumar(buena, decimal(1, 1));
  const derecha = decimal(Math.abs(b.m - n), b.k);
  const resta = `${Math.max(b.m, n)} ${MENOS} ${Math.min(b.m, n)} = ${derecha.m}`;
  return pregunta(rng, {
    enunciado: par('¿Cuánto es?', 'What is the answer?'), cuenta: bi(i => `${n} ${MENOS} ${aTexto(b, i)}`), buena: T(buena),
    falsas: distintas(buena, [
      { valor: olvida, error: 'olvida-la-llevada', porque: bi(i => (i === 'es'
        ? `Si a ${n} le quitas algo, no puede quedar más de ${n}. Al restar los decimales hay que quitar 1 a las unidades.`
        : `If you take something away from ${n}, you cannot get more than ${n}. When you subtract the decimals, you must take 1 from the units.`)) },
      { valor: copia, error: 'copia-los-decimales', porque: bi(i => (i === 'es'
        ? `Has quitado 1 a las unidades y has copiado los decimales. Compruébalo: ${aTexto(copia, i)} + ${aTexto(b, i)} no da ${n}.`
        : `You took 1 from the units and copied the decimals. Check it: ${aTexto(copia, i)} + ${aTexto(b, i)} is not ${n}.`)) },
      dos ? { valor: llevada, error: 'olvida-la-llevada-de-decimas', porque: bi(i => (i === 'es'
        ? `Te sobra una décima: ${aTexto(llevada, i)} + ${aTexto(b, i)} = ${aTexto(sumar(llevada, b), i)}, y tiene que dar ${n}.`
        : `That is one tenth too much: ${aTexto(llevada, i)} + ${aTexto(b, i)} = ${aTexto(sumar(llevada, b), i)}, and it must be ${n}.`)) } : null,
      derecha.esCero() ? null : { valor: derecha, error: 'alinea-a-la-derecha', porque: bi(i => (i === 'es'
        ? `Has restado ${resta} sin mirar las comas. El ${n} son ${n} unidades: ${aTexto(aDecimal(n), i, b.k)}.`
        : `You did ${resta} without looking at the decimal point. The ${n} is ${n} units: ${aTexto(aDecimal(n), i, b.k)}.`)) },
    ]),
    solucion: bi(i => (i === 'es'
      ? `Escribe el ${n} con coma y ceros: ${aTexto(aDecimal(n), i, b.k)} ${MENOS} ${aTexto(b, i)} = ${aTexto(buena, i)}. Compruébalo: ${aTexto(buena, i)} + ${aTexto(b, i)} = ${n}.`
      : `Write ${n} with a point and zeros: ${aTexto(aDecimal(n), i, b.k)} ${MENOS} ${aTexto(b, i)} = ${aTexto(buena, i)}. Check it: ${aTexto(buena, i)} + ${aTexto(b, i)} = ${n}.`)),
  });
}

// ─── Por y entre 10, 100 y 1000 ────────────────────────────────────────────────

/** Cambios de unidad que son multiplicar por 100 o 1000, con medidas creíbles (texto de `aDecimal`). */
export const CAMBIOS = [
  { p: 2, valores: ['1,05', '1,5', '2,05', '2,4', '3,05', '3,25', '4,5', '0,6', '0,05', '7,08'],
    es: v => `¿Cuántos céntimos son ${v} €?`, en: v => `How many cents are there in €${v}?`, dinero: true, uno: par('1 € son 100 céntimos', '€1 is 100 cents'), u: par('céntimos', 'cents') },
  { p: 2, valores: ['0,8', '1,2', '1,5', '1,05', '1,45', '2,1'],
    es: v => `Una mesa mide ${v} m de largo. ¿Cuántos centímetros son?`, en: v => `A table is ${v} m long. How many centimetres is that?`, uno: par('1 m son 100 cm', '1 m is 100 cm'), u: 'cm' },
  { p: 3, valores: ['0,5', '0,75', '1,5', '1,25', '2,5', '3,2'],
    es: v => `Una bolsa de patatas pesa ${v} kg. ¿Cuántos gramos son?`, en: v => `A bag of potatoes weighs ${v} kg. How many grams is that?`, uno: par('1 kg son 1000 g', '1 kg is 1000 g'), u: 'g' },
  { p: 3, valores: ['1,2', '1,5', '2,5', '3,4', '0,8', '4,05'],
    es: v => `Das un paseo de ${v} km. ¿Cuántos metros son?`, en: v => `You go for a walk of ${v} km. How many metres is that?`, uno: par('1 km son 1000 m', '1 km is 1000 m'), u: 'm' },
];

function porPotencia(rng) {
  if (rng.azar() < 0.35) {
    const c = rng.elegir(CAMBIOS), v = aDecimal(rng.elegir(c.valores)), r = porPotenciaDe10(v, c.p).normalizar().m;
    const ver = i => (c.dinero ? aTexto(v, i, 2) : aTexto(v, i));
    return preguntaNumero({
      enunciado: bi(i => c[i](ver(i))), respuesta: r,
      solucion: bi(i => `${c.uno[i]}: ${ver(i)} · ${10 ** c.p} = ${r} ${c.u[i] ?? c.u}. ${i === 'es' ? `La coma va ${lugares(c.p).es} a la derecha.` : `The point moves ${lugares(c.p).en} to the right.`}`),
    });
  }
  const p = rng.elegir([1, 2, 2, 3]);
  const d = rng.elegir([
    () => decimal(rng.entero(11, 99), 1), () => decimal(rng.entero(1, 9), 1), () => decimal(rng.entero(1, 9), 2), () => decimal(rng.entero(1, 9) * 100 + rng.entero(1, 9), 2),
  ])();
  if (d.m % 10 === 0) return porPotencia(rng);
  const buena = N(porPotenciaDe10(d, p)), diez = 10 ** p;
  const anade = decimal(d.m * 10 ** p, d.k + p);
  const uno = N(porPotenciaDe10(d, 1)), reves = porPotenciaDe10(d, -p), mas = N(porPotenciaDe10(d, p + 1));
  return pregunta(rng, {
    enunciado: par('¿Cuánto es?', 'What is the answer?'), cuenta: bi(i => `${aTexto(d, i)} · ${diez}`), buena: T(buena),
    falsas: conLaPrimera(rng, distintas(buena, [
      { valor: anade, error: 'por-diez-anadiendo-cero', porque: bi(i => (i === 'es'
        ? `Has añadido ${p === 1 ? 'un cero' : `${p === 2 ? 'dos' : 'tres'} ceros`} al final, y eso no cambia el valor: ${aTexto(anade, i)} = ${aTexto(d, i)}. Hay que mover la coma.`
        : `You added ${p === 1 ? 'a zero' : `${p === 2 ? 'two' : 'three'} zeros`} at the end, and that does not change the value: ${aTexto(anade, i)} = ${aTexto(d, i)}. You must move the point.`)) },
      p > 1 ? { valor: uno, error: 'coma-un-solo-lugar', porque: bi(i => (i === 'es'
        ? `Has movido la coma un solo lugar, y eso es multiplicar por 10. ${diez} tiene ${p} ceros: son ${lugares(p).es}.`
        : `You moved the point only one place, and that is multiplying by 10. ${diez} has ${p} zeros: that is ${lugares(p).en}.`)) } : null,
      reves.k > 4 ? null : { valor: reves, error: 'coma-al-reves', porque: bi(i => (i === 'es'
        ? `Has movido la coma hacia la izquierda, y eso es dividir. Al multiplicar por ${diez} el número se hace mayor que ${aTexto(d, i)}.`
        : `You moved the point to the left, and that is dividing. When you multiply by ${diez}, the number gets bigger than ${aTexto(d, i)}.`)) },
      mas.m > 9999 && mas.k === 0 ? null : { valor: mas, error: 'coma-un-lugar-de-mas', porque: par(
        `Has movido la coma ${lugares(p + 1).es}. ${diez} tiene ${p === 1 ? 'un cero: es 1 lugar' : `${p} ceros: son ${lugares(p).es}`}.`,
        `You moved the point ${lugares(p + 1).en}. ${diez} has ${p === 1 ? 'one zero: that is 1 place' : `${p} zeros: that is ${lugares(p).en}`}.`) },
    ])),
    solucion: bi(i => (i === 'es'
      ? `${diez} tiene ${p === 1 ? 'un cero' : `${p} ceros`}: la coma se mueve ${lugares(p).es} a la derecha. ${aTexto(d, i)} · ${diez} = ${aTexto(buena, i)}.`
      : `${diez} has ${p === 1 ? 'one zero' : `${p} zeros`}: the point moves ${lugares(p).en} to the right. ${aTexto(d, i)} · ${diez} = ${aTexto(buena, i)}.`)),
  });
}

function entrePotencia(rng) {
  const p = rng.elegir([1, 2, 2, 2, 3]);
  const d = rng.elegir([() => aDecimal(rng.entero(2, 9)), () => aDecimal(rng.entero(11, 99)), () => decimal(rng.entero(11, 99), 1)])();
  if (d.m % 10 === 0 || (p === 3 && d.k > 0)) return entrePotencia(rng);
  const buena = porPotenciaDe10(d, -p), diez = 10 ** p;
  const menos = N(porPotenciaDe10(d, -(p - 1))), mas = porPotenciaDe10(d, -(p + 1)), reves = N(porPotenciaDe10(d, p)), uno = N(porPotenciaDe10(d, -1));
  return pregunta(rng, {
    enunciado: par('¿Cuánto es?', 'What is the answer?'), cuenta: bi(i => `${aTexto(d, i)} : ${diez}`), buena: T(buena),
    falsas: distintas(buena, [
      reves.m > 9999 ? null : { valor: reves, error: 'coma-al-reves', porque: bi(i => (i === 'es'
        ? `Has multiplicado por ${diez}. Al dividir, el resultado tiene que ser menor que ${aTexto(d, i)}.`
        : `You multiplied by ${diez}. When you divide, the answer must be less than ${aTexto(d, i)}.`)) },
      p > 1 ? { valor: uno, error: 'coma-un-solo-lugar', porque: par(
        `Has movido la coma un solo lugar, y eso es dividir entre 10. ${diez} tiene ${p} ceros: son ${lugares(p).es}.`,
        `You moved the point only one place, and that is dividing by 10. ${diez} has ${p} zeros: that is ${lugares(p).en}.`) } : null,
      p > 2 ? { valor: menos, error: 'coma-un-lugar-de-menos', porque: par(
        `Has movido la coma ${lugares(p - 1).es}. ${diez} tiene ${p} ceros: son ${lugares(p).es}.`,
        `You moved the point ${lugares(p - 1).en}. ${diez} has ${p} zeros: that is ${lugares(p).en}.`) } : null,
      { valor: mas, error: 'coma-un-lugar-de-mas', porque: par(
        `Has movido la coma ${lugares(p + 1).es}. ${diez} tiene ${p === 1 ? 'un cero: es 1 lugar' : `${p} ceros: son ${lugares(p).es}`}.`,
        `You moved the point ${lugares(p + 1).en}. ${diez} has ${p === 1 ? 'one zero: that is 1 place' : `${p} zeros: that is ${lugares(p).en}`}.`) },
    ]),
    solucion: bi(i => (i === 'es'
      ? `${diez} tiene ${p === 1 ? 'un cero' : `${p} ceros`}: la coma se mueve ${lugares(p).es} a la izquierda. ${aTexto(d, i)} : ${diez} = ${aTexto(buena, i)}.`
      : `${diez} has ${p === 1 ? 'one zero' : `${p} zeros`}: the point moves ${lugares(p).en} to the left. ${aTexto(d, i)} : ${diez} = ${aTexto(buena, i)}.`)),
  });
}

// ─── Multiplicar y dividir ─────────────────────────────────────────────────────

/** La coma del producto: 0,2 · 0,3 = 0,06, o 1,2 · 3,4 sabiendo que 12 · 34 = 408. */
function comaDelProducto(rng) {
  const hecho = rng.azar() < 0.4;
  let ma, mb, ka, kb;
  if (hecho) {
    do { ma = rng.entero(11, 49); mb = rng.entero(11, 49); } while ((ma * mb) % 10 === 0);
    [ka, kb] = rng.elegir([[1, 0], [0, 1], [1, 1], [1, 1], [2, 1], [1, 2]]);
  } else {
    [ma, mb] = [rng.entero(2, 9), rng.entero(2, 9)];
    if (rng.azar() < 0.25) ma = rng.elegir([11, 12]);
    [ka, kb] = rng.elegir([[1, 1], [1, 1], [1, 1], [0, 1], [2, 1]]);
    if (ma > 9) [ka, kb] = [1, 1];
  }
  const a = decimal(ma, ka), b = decimal(mb, kb), P = ma * mb, k = ka + kb;
  const buena = multiplicar(a, b);
  const cuentan = i => {
    const [x, y, j] = [cifrasDec(ka)[i], cifrasDec(kb)[i], cifrasDec(k)[i]];
    if (!ka || !kb) return i === 'es' ? `Solo ${aTexto(ka ? a : b, i)} tiene decimales: el resultado lleva ${j}` : `Only ${aTexto(ka ? a : b, i)} has decimals: the answer has ${j}`;
    return i === 'es' ? `${aTexto(a, i)} tiene ${x} y ${aTexto(b, i)} tiene ${y}: el resultado lleva ${j}` : `${aTexto(a, i)} has ${x} and ${aTexto(b, i)} has ${y}: the answer has ${j}`;
  };
  const conCifras = j => {
    const v = decimal(P, j);
    return { valor: v, texto: T(v), error: j === 0 ? 'coma-olvidada' : j < k ? 'coma-mal-puesta' : 'coma-de-mas',
      porque: bi(i => (j === 0 ? (i === 'es' ? `Has multiplicado ${ma} · ${mb} y falta la coma. ` : `You multiplied ${ma} · ${mb} and the decimal point is missing. `)
        : (i === 'es' ? `Has puesto ${cifrasDec(j).es}. ` : `You put ${cifrasDec(j).en}. `)) + `${cuentan(i)}.`) };
  };
  const suma = sumar(a, b);
  const falsas = [k - 1, ...[0, 1, 2, 3].filter(j => j !== k && j !== k - 1)].map(conCifras);   // primero, una cifra de menos
  if (!hecho) falsas.push({ valor: suma, error: 'suma-en-vez-de-multiplicar', porque: bi(i => (i === 'es' ? `Has sumado ${aTexto(a, i)} + ${aTexto(b, i)}, y es un producto.` : `You added ${aTexto(a, i)} + ${aTexto(b, i)}, but this is a multiplication.`)) });
  return pregunta(rng, {
    enunciado: hecho ? bi(i => (i === 'es' ? `Sabes que ${ma} · ${mb} = ${P}. ¿Cuánto es ${aTexto(a, i)} · ${aTexto(b, i)}?` : `You know that ${ma} · ${mb} = ${P}. What is ${aTexto(a, i)} · ${aTexto(b, i)}?`))
      : par('¿Cuánto es?', 'What is the answer?'),
    ...(!hecho && { cuenta: bi(i => `${aTexto(a, i)} · ${aTexto(b, i)}`) }),
    buena: T(buena), falsas: conLaPrimera(rng, distintas(buena, falsas)),
    solucion: bi(i => `${ma} · ${mb} = ${P}. ${cuentan(i)}, ${aTexto(buena, i)}${mismaEscritura(buena) ? '' : ` = ${aTexto(N(buena), i)}`}.`),
  });
}
const mismaEscritura = d => N(d).k === d.k;

/** Los divisores fáciles, menores que 1, y cuántas veces caben en 1. */
export const CABEN = [{ d: decimal(5, 1), veces: 2 }, { d: decimal(25, 2), veces: 4 }, { d: decimal(2, 1), veces: 5 }, { d: decimal(1, 1), veces: 10 }];

/** «¿Cuántas veces cabe?» con medidas creíbles: `total` de `min` a `max` unidades enteras. */
export const REPARTOS = [
  { trozos: ['0,5', '0,25'], min: 2, max: 8,
    es: (t, x) => `Tienes ${t} L de zumo y llenas botellas de ${x} L. ¿Cuántas botellas llenas?`, en: (t, x) => `You have ${t} L of juice (zumo) and you fill ${x} L bottles. How many bottles do you fill?`, u: par('botellas', 'bottles') },
  { trozos: ['0,2', '0,25'], min: 2, max: 5,
    es: (t, x) => `Tienes ${t} L de agua y llenas vasos de ${x} L. ¿Cuántos vasos llenas?`, en: (t, x) => `You have ${t} L of water and you fill ${x} L glasses (vasos). How many glasses do you fill?`, u: par('vasos', 'glasses') },
  { trozos: ['0,5', '0,25', '0,2'], min: 2, max: 6,
    es: (t, x) => `Cortas una cuerda de ${t} m en trozos de ${x} m. ¿Cuántos trozos salen?`, en: (t, x) => `You cut a ${t} m rope (cuerda) into ${x} m pieces. How many pieces do you get?`, u: par('trozos', 'pieces') },
];

/** 6 : 0,5 = 12, con la cuenta o con un contexto. */
function entreMenorQueUno(rng) {
  const contexto = rng.azar() < 0.4 ? rng.elegir(REPARTOS) : null;
  const trozo = contexto && rng.elegir(contexto.trozos);
  const { d, veces } = contexto ? CABEN.find(c => mismoValor(c.d, trozo)) : rng.elegir(CABEN);
  const n = contexto ? rng.entero(contexto.min, contexto.max) : rng.entero(2, veces === 2 ? 12 : veces === 10 ? 9 : 6);
  const r = n * veces;
  const cuenta = i => `${n} : ${aTexto(d, i)}`;
  return preguntaNumero({
    enunciado: contexto ? bi(i => contexto[i](n, aTexto(d, i))) : par('¿Cuánto es?', 'What is the answer?'),
    ...(!contexto && { cuenta: bi(cuenta) }),
    respuesta: r,
    solucion: bi(i => (i === 'es'
      ? `${contexto ? 'Hay que dividir. ' : ''}${aTexto(d, i)} cabe ${veces} veces en 1, así que en ${n} cabe ${n} · ${veces} = ${r} veces: ${cuenta(i)} = ${r}${contexto ? ` ${contexto.u.es}` : ''}.`
      : `${contexto ? 'You must divide. ' : ''}${aTexto(d, i)} fits (cabe) ${veces} times into 1, so it fits ${n} · ${veces} = ${r} times into ${n}: ${cuenta(i)} = ${r}${contexto ? ` ${contexto.u.en}` : ''}.`)),
  });
}

/** Multiplicar no siempre agranda ni dividir siempre achica: ¿qué cuenta da más (o menos) que n? */
function daMasODaMenos(rng) {
  const n = rng.elegir([4, 6, 8, 10, 12, 20]);
  const x = decimal(rng.elegir([1, 2, 5]), 1), g = decimal(15, 1);
  const mas = rng.azar() < 0.5;
  const cuentas = {
    entreX: { txt: i => `${n} : ${aTexto(x, i)}`, v: dividir(n, x).cociente },
    porX: { txt: i => `${n} · ${aTexto(x, i)}`, v: multiplicar(n, x) },
    porG: { txt: i => `${n} · ${aTexto(g, i)}`, v: multiplicar(n, g) },
    entre2: { txt: () => `${n} : 2`, v: aDecimal(n / 2) },
    masX: { txt: i => `${n} + ${aTexto(x, i)}`, v: sumar(n, x) },
    menosX: { txt: i => `${n} ${MENOS} ${aTexto(x, i)}`, v: restar(n, x) },
  };
  const porque = {
    entreX: i => (i === 'es' ? 'al dividir entre un número menor que 1 sale más' : 'dividing by a number less than 1 gives more'),
    porX: i => (i === 'es' ? 'al multiplicar por un número menor que 1 sale menos' : 'multiplying by a number less than 1 gives less'),
    porG: i => (i === 'es' ? 'al multiplicar por un número mayor que 1 sale más' : 'multiplying by a number greater than 1 gives more'),
    entre2: i => (i === 'es' ? 'al dividir entre un número mayor que 1 sale menos' : 'dividing by a number greater than 1 gives less'),
    masX: i => (i === 'es' ? 'al sumar sale más' : 'adding gives more'),
    menosX: i => (i === 'es' ? 'al restar sale menos' : 'subtracting gives less'),
  };
  const di = id => i => `${cuentas[id].txt(i)} = ${aTexto(N(cuentas[id].v), i)}: ${porque[id](i)}`;
  const [suben, bajan] = [['entreX', 'porG', 'masX'], ['porX', 'entre2', 'menosX']];
  const buena = rng.elegir(mas ? ['entreX', 'entreX', 'porG'] : ['porX', 'porX', 'entre2']);
  return pregunta(rng, {
    enunciado: mas ? par(`¿Qué cuenta da un resultado <strong>mayor</strong> que ${n}?`, `Which calculation gives an answer <strong>greater</strong> than ${n}?`)
      : par(`¿Qué cuenta da un resultado <strong>menor</strong> que ${n}?`, `Which calculation gives an answer <strong>less</strong> than ${n}?`),
    buena: bi(cuentas[buena].txt),
    falsas: (mas ? bajan : suben).map(id => ({
      texto: bi(cuentas[id].txt),
      error: { porX: 'multiplicar-siempre-agranda', entreX: 'dividir-siempre-achica' }[id] ?? 'mira-mal-la-cuenta',
      porque: bi(i => `${di(id)(i)}.`),
    })),
    solucion: bi(i => `${di(buena)(i)} ${i === 'es' ? `que ${n}` : `than ${n}`}.`),
  });
}

// ─── Fracción y decimal ────────────────────────────────────────────────────────

const A_DECIMAL = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 2], [5, 2], [1, 10], [3, 10], [7, 10], [9, 10], [7, 100], [3, 100]];

function fraccionADecimal(rng) {
  const [a, b] = rng.elegir(A_DECIMAL);
  const f = H(a, b), buena = deFraccion(fraccion(a, b));
  const alReves = deFraccion(fraccion(b, a));
  const potencia = b >= 10;
  const pasa = i => (i === 'es' ? `${f} es ${a} : ${b} = ${aTexto(buena, i)}` : `${f} is ${a} : ${b} = ${aTexto(buena, i)}`);
  const F = (valor, error, es, en) => ({ valor, error, porque: bi(i => (i === 'es' ? es : en)(aTexto(valor, i), i)) });
  const corrida = v => F(v, 'coma-corrida', (t, i) => `Las cifras están bien, pero la coma no: ${pasa(i)}.`, (t, i) => `The digits are right, but the point is not: ${pasa(i)}.`);
  const falsas = potencia
    ? [corrida(porPotenciaDe10(buena, 1)), corrida(porPotenciaDe10(buena, -1)),
      b === 10 ? F(decimal(a * 100 + b, 2), 'coma-entre-los-dos', (t, i) => `Has puesto la coma entre el ${a} y el ${b}. La raya es una división: ${pasa(i)}.`, (t, i) => `You put the point between the ${a} and the ${b}. The line means division: ${pasa(i)}.`)
        : corrida(aDecimal(a))]
    : [
      F(decimal(a * 10 + b, 2), 'numerador-como-decimas', (t, i) => `Has puesto el ${a} y el ${b} detrás de la coma. La raya es una división: ${pasa(i)}.`, (t, i) => `You put the ${a} and the ${b} after the point. The line means division: ${pasa(i)}.`),
      F(decimal(a * 10 + b, 1), 'coma-entre-los-dos', (t, i) => `Has puesto la coma entre el ${a} y el ${b}. La raya es una división: ${pasa(i)}.`, (t, i) => `You put the point between the ${a} and the ${b}. The line means division: ${pasa(i)}.`),
      F(decimal(b, 1), 'denominador-como-decimas', (t, i) => `Has puesto el ${b} de abajo detrás de la coma. La raya es una división: ${pasa(i)}.`, (t, i) => `You put the ${b} from the bottom after the point. The line means division: ${pasa(i)}.`),
      alReves && F(alReves, 'fraccion-al-reves', (t, i) => `${t} es ${b} : ${a}. Es al revés: ${pasa(i)}.`, (t, i) => `${t} is ${b} : ${a}. It is the other way round: ${pasa(i)}.`),
    ];
  const grande = porPotenciaDe10(buena, buena.k);   // 0,6 → 6
  return pregunta(rng, {
    enunciado: par('¿Qué decimal es igual a esta fracción?', 'Which decimal is equal to this fraction?'), cuenta: f,
    buena: T(buena), falsas: distintas(buena, falsas),
    solucion: bi(i => {
      const divide = i === 'es' ? `Divide el de arriba entre el de abajo: ${a} : ${b} = ${aTexto(buena, i)}.` : `Divide the top number by the bottom number: ${a} : ${b} = ${aTexto(buena, i)}.`;
      return potencia ? divide : `${divide} ${i === 'es' ? 'También' : 'Also'}: ${f} = ${H(grande.m, 10 ** buena.k)} = ${aTexto(buena, i)}.`;
    }),
  });
}

const A_FRACCION = ['0,5', '0,25', '0,75', '0,2', '0,4', '0,6', '0,8', '0,3', '0,7', '0,9', '0,05', '0,07', '0,03', '1,5', '2,5'];

function decimalAFraccion(rng) {
  const d = aDecimal(rng.elegir(A_FRACCION)), buena = aFraccion(d);
  const e = Math.floor(d.m / 10 ** d.k), dec = d.m % 10 ** d.k;   // 1 y 5 en 1,5; 0 y 25 en 0,25
  const mala = denominadorEquivocado(d), bien = H(d.m, 10 ** d.k);
  const F = (num, den, error, porque) => ({ valor: fraccion(num, den), texto: H(num, den), error, porque: bi(porque) });
  const reves = den => i => (i === 'es' ? `Está al revés: ${H(buena.den, buena.num)} es ${den} que 1, y ${aTexto(d, i)} es ${den === 'mayor' ? 'menor' : 'mayor'}.`
    : `It is upside down: ${H(buena.den, buena.num)} is ${den === 'mayor' ? 'greater' : 'less'} than 1, and ${aTexto(d, i)} is ${den === 'mayor' ? 'less' : 'greater'}.`);
  const nulos = d.k === 1 ? par('una cifra decimal', 'one decimal place') : par('dos cifras decimales', 'two decimal places');
  return pregunta(rng, {
    enunciado: bi(i => (i === 'es' ? `¿Qué fracción es igual a ${aTexto(d, i)}?` : `Which fraction is equal to ${aTexto(d, i)}?`)),
    buena: H(buena.num, buena.den),
    falsas: distintas(buena, [
      F(mala.num, mala.den, 'denominador-equivocado', i => (i === 'es'
        ? `${aTexto(d, i)} tiene ${nulos.es}, así que debajo va ${10 ** d.k}, no ${mala.den}: ${aTexto(d, i)} = ${bien}.`
        : `${aTexto(d, i)} has ${nulos.en}, so the bottom number is ${10 ** d.k}, not ${mala.den}: ${aTexto(d, i)} = ${bien}.`)),
      e === 0 && F(1, dec, 'decimales-como-denominador', i => (i === 'es'
        ? `Has puesto el ${dec} debajo. ${H(1, dec)} es 1 : ${dec}, y no da ${aTexto(d, i)}.`
        : `You put the ${dec} at the bottom. ${H(1, dec)} is 1 : ${dec}, and that is not ${aTexto(d, i)}.`)),
      (e > 0 || dec >= 10) && F(e > 0 ? e : Math.floor(dec / 10), e > 0 ? dec : dec % 10, 'cifras-como-fraccion', i => {
        const [p, q] = e > 0 ? [e, dec] : [Math.floor(dec / 10), dec % 10];
        return i === 'es' ? `Has puesto las cifras ${p} y ${q} arriba y abajo. Pero ${H(p, q)} es ${p} : ${q}, y no da ${aTexto(d, i)}.`
          : `You put the digits ${p} and ${q} at the top and bottom. But ${H(p, q)} is ${p} : ${q}, and that is not ${aTexto(d, i)}.`;
      }),
      buena.num > 1 && F(buena.den, buena.num, 'fraccion-al-reves', reves(buena.den > buena.num ? 'mayor' : 'menor')),
    ]),
    solucion: bi(i => {
      const simple = buena.den === 10 ** d.k ? '' : ` = ${H(buena.num, buena.den)}`;
      return i === 'es' ? `${aTexto(d, i)} tiene ${nulos.es}, así que se escribe con ${10 ** d.k} debajo${simple && ' y se simplifica'}: ${aTexto(d, i)} = ${bien}${simple}.`
        : `${aTexto(d, i)} has ${nulos.en}, so write it with ${10 ** d.k} at the bottom${simple && ' and simplify'}: ${aTexto(d, i)} = ${bien}${simple}.`;
    }),
  });
}

// ─── Redondear, leer y escribir ────────────────────────────────────────────────

function redondeo(rng) {
  const aUnidad = rng.azar() < 0.35, tres = !aUnidad && rng.azar() < 0.45;
  // Sin 9 que arrastre (3,96 → 4,0) ni otra cifra que haga coincidir dos redondeos.
  const e = rng.entero(2, 9), t = rng.entero(aUnidad ? 1 : 2, 8), c = rng.entero(1, tres ? 8 : 9), m = rng.entero(1, 9);
  const d = tres ? decimal(e * 1000 + t * 100 + c * 10 + m, 3) : decimal(e * 100 + t * 10 + c, 2);
  const k = aUnidad ? 0 : 1;
  const buena = redondear(d, k), corte = truncar(d, k), paso = decimal(1, k);
  const mira = aUnidad ? t : c;
  const sube = mira >= 5;
  const cadena = redondearEnCadena(d, k);
  const orden = aUnidad ? par('las unidades', 'the units') : par('las décimas', 'the tenths');
  const regla = i => (i === 'es' ? `La cifra siguiente a ${orden.es} es ${mira}` : `The digit after ${orden.en} is ${mira}`);
  const F = (valor, error, es, en) => ({ valor, error, porque: bi(i => (i === 'es' ? es : en)(aTexto(valor, i), i)) });
  const arriba = sumar(corte, paso), abajo = restar(corte, paso);
  const decima = redondear(d, 1), centesima = redondear(d, 2), unidad = redondear(d, 0);
  // Con dos cifras decimales, siempre 3 opciones, y con tres, 4: que el número de opciones no diga si se sube.
  const restaUno = !sube && (tres || rng.azar() < 0.3);
  const falsas = distintas(buena, [
    sube ? F(corte, 'redondea-truncando', (v, i) => `Has cortado el número. ${regla(i)}, y con 5 o más se sube 1.`, (v, i) => `You cut the number. ${regla(i)}, and with 5 or more you go up by 1.`)
      : cadena ? F(cadena, 'redondea-en-cadena', (v, i) => `Has redondeado dos veces, empezando por el final. Solo se mira una cifra: ${regla(i).replace('La', 'la')}, y no se sube.`, (v, i) => `You rounded twice, starting from the end. Look at one digit only: ${regla(i).replace('The', 'the')}, so you do not go up.`)
        : F(arriba, 'sube-sin-tocar', (v, i) => `${regla(i)}, menor que 5: no se sube.`, (v, i) => `${regla(i)}, less than 5: you do not go up.`),
    restaUno && F(abajo, 'resta-uno-al-redondear', (v, i) => `Redondear hacia abajo no es restar 1: ${orden.es} se quedan como están.`, (v, i) => `Rounding down does not mean subtracting 1: ${orden.en} stay the same.`),
    aUnidad ? F(decima, 'redondea-otro-orden', v => `${v} es el redondeo a la décima, y se pide a la unidad.`, v => `${v} is rounded to one decimal place, but you need a whole number.`)
      : F(unidad, 'redondea-otro-orden', v => `${v} es el redondeo a la unidad, y se pide a la décima.`, v => `${v} is rounded to the nearest whole number, but you need one decimal place.`),
    tres && F(centesima, 'redondea-otro-orden', v => `${v} es el redondeo a la centésima, y se pide a la décima.`, v => `${v} is rounded to two decimal places, but you need one decimal place.`),
  ]);
  return pregunta(rng, {
    enunciado: bi(i => (i === 'es' ? `Redondea ${aTexto(d, i)} a la ${aUnidad ? 'unidad' : 'décima'}.`
      : aUnidad ? `Round ${aTexto(d, i)} to the nearest whole number (la unidad).` : `Round ${aTexto(d, i)} to one decimal place (la décima).`)),
    buena: T(buena), falsas: tres ? falsas : restaUno ? [falsas[rng.entero(0, 1)], falsas[2]] : falsas,
    solucion: bi(i => (i === 'es'
      ? `${regla(i)}. Es ${sube ? '5 o más, así que se sube 1' : 'menor que 5, así que no se sube'}: ${aTexto(buena, i)}.`
      : `${regla(i)}. It is ${sube ? '5 or more, so go up by 1' : 'less than 5, so do not go up'}: ${aTexto(buena, i)}.`)),
  });
}

const ORDEN = [
  null,
  { es: 'décimas', en: 'tenths', confunde: 10, conEs: 'decenas', conEn: 'tens' },
  { es: 'centésimas', en: 'hundredths', confunde: 100, conEs: 'centenas', conEn: 'hundreds' },
  { es: 'milésimas', en: 'thousandths', confunde: 1000, conEs: 'unidades de millar', conEn: 'thousands' },
];

/** «Two point nought five» o «5 centésimas», con cifras. */
function escribeConCifras(rng) {
  const F = (valor, error, es, en) => ({ valor, error, porque: bi(i => (i === 'es' ? es : en)(aTexto(valor, i))) });
  if (rng.azar() < 0.45) {
    const k = rng.elegir([1, 2, 2, 3]), c = rng.entero(2, 9), buena = decimal(c, k), o = ORDEN[k];
    return pregunta(rng, {
      enunciado: par(`¿Qué número son ${c} ${o.es}?`, `Which number is ${c} ${o.en}?`), buena: T(buena),
      falsas: distintas(buena, [
        ...[1, 2, 3].filter(j => j !== k).map(j => F(decimal(c, j), 'decimas-por-centesimas', v => `${v} son ${c} ${ORDEN[j].es}, no ${c} ${o.es}.`, v => `${v} is ${c} ${ORDEN[j].en}, not ${c} ${o.en}.`)),
        F(aDecimal(c * o.confunde), 'confunde-con-los-enteros', v => `${v} son ${c} ${o.conEs}. Las ${o.es} van detrás de la coma.`, v => `${v} is ${c} ${o.conEn}. With -ths (${o.en}), the digit goes after the point.`),
      ]),
      solucion: bi(i => (i === 'es'
        ? `Detrás de la coma van las décimas, las centésimas y las milésimas, en ese orden: ${c} ${o.es} son ${aTexto(buena, i)}.`
        : `After the point come the tenths, the hundredths and the thousandths, in that order: ${c} ${o.en} is ${aTexto(buena, i)}.`)),
    });
  }
  const e = rng.azar() < 0.3 ? 0 : rng.entero(1, 9);
  const conCero = rng.azar() < 0.65;
  const x = conCero ? 0 : rng.entero(1, 9);
  let y;
  do { y = rng.entero(1, 9); } while (y === x);
  const buena = decimal(e * 100 + x * 10 + y, 2), dicho = enPalabras(buena, 'en');
  const una = decimal(e * 10 + y, 1), mil = decimal(e * 1000 + x * 10 + y, 3), corrida = decimal(buena.m, 1), giro = decimal(e * 100 + y * 10 + x, 2);
  return pregunta(rng, {
    enunciado: par(`En inglés, ¿qué número es «${dicho}»?`, `Which number is “${dicho}”?`), buena: T(buena),
    falsas: distintas(buena, [
      conCero && F(una, 'pierde-el-cero', v => `En ${v} falta el cero: «nought» es un 0, y va justo detrás de la coma.`, v => `There is a zero missing in ${v}: “nought” is a 0, and it goes just after the point.`),
      F(mil, 'cero-de-mas', v => `En ${v} sobra un cero: detrás de «point» se escriben las cifras tal como se leen, una a una.`, v => `There is one zero too many in ${v}: after “point”, write the digits just as you read them, one by one.`),
      F(corrida, 'coma-corrida', v => `En ${v} la coma no está en su sitio: «point» es la coma, y delante solo se lee «${dicho.split(' ')[0]}».`, v => `In ${v} the point is in the wrong place: before “point” you only read “${dicho.split(' ')[0]}”.`),
      !conCero && F(giro, 'cambia-el-orden', v => `En ${v} has cambiado el orden de las dos últimas cifras: se escriben en el orden en que se leen.`, v => `In ${v} the last two digits are the other way round: write them in the order you read them.`),
    ]),
    solucion: bi(i => (i === 'es'
      ? `«Point» es la coma y detrás se leen las cifras una a una${conCero ? ' («nought» es 0)' : ''}: «${dicho}» es ${aTexto(buena, i)}.`
      : `After “point” we read the digits one by one${conCero ? ' (“nought” is 0)' : ''}: “${dicho}” is ${aTexto(buena, i)}.`)),
  });
}

export const PREGUNTAS = [
  { id: 'u5-mayor-o-menor', destreza: 'U5-1C-07', peso: 3, generar: mayorOMenor },
  { id: 'u5-ceros', destreza: 'U5-1C-05', peso: 2, generar: ceros },
  { id: 'u5-entre-dos', destreza: 'U5-1C-09', peso: 1, generar: entreDosDecimas },
  { id: 'u5-suma-y-resta', destreza: 'U5-1C-13', peso: 3, generar: sumaYRestaConComa },
  { id: 'u5-natural-menos-decimal', destreza: 'U5-1C-14', peso: 3, generar: naturalMenosDecimal },
  { id: 'u5-por-10-100-1000', destreza: 'U5-1C-15', peso: 3, generar: porPotencia },
  { id: 'u5-entre-10-100-1000', destreza: 'U5-1C-16', peso: 2, generar: entrePotencia },
  { id: 'u5-coma-del-producto', destreza: 'U5-2C-02', peso: 3, generar: comaDelProducto },
  { id: 'u5-entre-menor-que-1', destreza: 'U5-2C-06', peso: 3, generar: entreMenorQueUno },
  { id: 'u5-da-mas-o-da-menos', destreza: 'U5-2C-06', peso: 2, generar: daMasODaMenos },
  { id: 'u5-fraccion-a-decimal', destreza: 'U5-2C-08', peso: 2, generar: fraccionADecimal },
  { id: 'u5-decimal-a-fraccion', destreza: 'U5-2C-10', peso: 2, generar: decimalAFraccion },
  { id: 'u5-redondeo', destreza: 'U5-1C-10', peso: 2, generar: redondeo },
  { id: 'u5-escribe-con-cifras', destreza: 'U5-1B-03', peso: 2, generar: escribeConCifras },
];
