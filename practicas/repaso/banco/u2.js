// «Repaso de todo»: el banco de la unidad 2 (Divisibilidad). El contrato está en `../comun.js`.
//
// Los pesos salen de los aciertos del curso 2026-27 por destreza: pesan 3 las de menos del 55 %
// (m.c.d. y m.c.m. de dos números pequeños, los imposibles, la coincidencia, la segunda pregunta de un
// problema y los compuestos que parecen primos). Reglas de contenido: «divisor», no «factor», entre
// números; GCD y LCM; ni letras ni «primos entre sí»; el 0 es múltiplo de todos y el 1, divisor de todos,
// así que ninguna falsa se apoya en lo contrario; nunca se pregunta «múltiplo de 0» ni «divisible entre 0».
// Cada contexto lleva sus parejas de datos (`datos`), creíbles en esa situación.

import { criterio, divisores, esPrimo, factorizar, htmlFact, mcd, mcdFact, mcm, mcmFact, parejasDivisores, PRIMOS } from '../../_comun/aritmetica.js';
import { fraseAlReves, fraseRelacion, fraseRelacionNegada } from '../../_comun/relaciones.js';
import { par, pregunta, preguntaNumero, verdaderoFalso } from '../comun.js';

const enumera = (lista, y) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} ${y} ${lista.at(-1)}` : `${lista[0]}`);
const divide = (d, n) => n % d === 0;
/** El par { es, en } de una función del idioma. */
const enLosDos = f => par(f('es'), f('en'));

/** Todas las parejas a < b del intervalo que cumplen la condición. */
function parejas(min, max, vale) {
  const lista = [];
  for (let a = min; a < max; a++) for (let b = a + 1; b <= max; b++) if (vale(a, b)) lista.push([a, b]);
  return lista;
}

// --- m.c.d. y m.c.m. de dos números pequeños ------------------------------------

const MCD_NORMALES = parejas(6, 40, (a, b) => !divide(a, b) && mcd(a, b) >= 3 && b <= 5 * mcd(a, b));
const MCD_UNO_DIVIDE = parejas(4, 36, (a, b) => divide(a, b) && b <= 5 * a && !esPrimo(a));
const MCD_UNO = parejas(4, 15, (a, b) => mcd(a, b) === 1 && !esPrimo(a) && !esPrimo(b));

function mcdDosNumeros(rng) {
  const suerte = rng.azar();
  const [a, b] = rng.elegir(suerte < 0.65 ? MCD_NORMALES : suerte < 0.85 ? MCD_UNO_DIVIDE : MCD_UNO);
  const g = mcd(a, b), m = mcm(a, b);
  const comunes = divisores(g);
  const falsas = [
    { texto: `${m}`, error: 'mcm-por-mcd', porque: par(
      `${m} es el m.c.m.: es múltiplo de ${a} y de ${b}. El m.c.d. es un divisor de los dos, así que no puede pasar de ${a}.`,
      `${m} is the LCM: it is a multiple of ${a} and ${b}. The GCD is a divisor of both, so it cannot be bigger than ${a}.`) },
  ];
  for (const d of comunes.slice(0, -1).slice(-2)) {
    falsas.push({ texto: `${d}`, error: 'divisor-comun-no-mayor', porque: par(
      `${d} es divisor de ${a} y de ${b}, pero no es el mayor: ${g} también divide a los dos.`,
      `${d} is a divisor of ${a} and ${b}, but it is not the greatest one: ${g} divides both too.`) });
  }
  if (!divide(a, b)) {
    falsas.push({ texto: `${a}`, error: 'el-menor-dato', porque: par(
      `${a} no es divisor de ${b}: la división ${b} : ${a} no es exacta. El m.c.d. tiene que dividir a los dos.`,
      `${a} is not a divisor of ${b}: the division ${b} : ${a} is not exact. The GCD has to divide both.`) });
  }
  if (g === 1) {
    falsas.push({ texto: '0', error: 'mcd-cero', porque: par(
      `El 0 no es divisor de ningún número. El 1 divide a ${a} y a ${b}, así que el m.c.d. es, como poco, 1.`,
      `0 is not a divisor of any number. 1 divides ${a} and ${b}, so the GCD is at least 1.`) });
  }
  return pregunta(rng, {
    enunciado: par(`¿Cuál es el m.c.d. de ${a} y ${b}?`, `What is the GCD of ${a} and ${b}?`),
    buena: `${g}`, falsas,
    solucion: g === 1
      ? par(`El único divisor común de ${a} y ${b} es el 1, así que su m.c.d. es 1.`, `The only common divisor of ${a} and ${b} is 1, so their GCD is 1.`)
      : enLosDos(i => {
        const lista = n => enumera(divisores(n), i === 'es' ? 'y' : 'and');
        return i === 'es'
          ? `Divisores de ${a}: ${lista(a)}. El mayor de ellos que también divide a ${b} es ${g}: el m.c.d. es ${g}.`
          : `Divisors of ${a}: ${lista(a)}. The greatest one that also divides ${b} is ${g}: the GCD is ${g}.`;
      }),
  });
}

const MCM_NORMALES = parejas(4, 20, (a, b) => !divide(a, b) && mcd(a, b) >= 2 && mcm(a, b) <= 60 && mcm(a, b) <= 5 * b);
const MCM_UNO_DIVIDE = parejas(3, 24, (a, b) => divide(a, b) && b <= 5 * a);
const MCM_PRODUCTO = parejas(2, 10, (a, b) => mcd(a, b) === 1 && a * b <= 45);

function mcmDosNumeros(rng) {
  const suerte = rng.azar();
  const [a, b] = rng.elegir(suerte < 0.65 ? MCM_NORMALES : suerte < 0.8 ? MCM_UNO_DIVIDE : MCM_PRODUCTO);
  const m = mcm(a, b);
  const lista = Array.from({ length: m / b }, (_, i) => b * (i + 1));
  const ojo = m < a * b && !divide(a, b)
    ? par(` ${a} · ${b} = ${a * b} también es múltiplo de los dos, pero no es el menor.`, ` ${a} · ${b} = ${a * b} is a multiple of both too, but it is not the lowest.`)
    : par('', '');
  return preguntaNumero({
    enunciado: par(`¿Cuál es el m.c.m. de ${a} y ${b}?`, `What is the LCM of ${a} and ${b}?`),
    respuesta: m,
    solucion: lista.length === 1
      ? par(`${b} ya es múltiplo de ${a} (${b} = ${a} · ${b / a}), así que el menor múltiplo común es ${b}.`, `${b} is already a multiple of ${a} (${b} = ${a} · ${b / a}), so the lowest common multiple is ${b}.`)
      : par(`Múltiplos de ${b}: ${lista.join(', ')}… El primero que también es múltiplo de ${a} es ${m}.${ojo.es}`,
        `Multiples of ${b}: ${lista.join(', ')}… The first one that is also a multiple of ${a} is ${m}.${ojo.en}`),
  });
}

// --- El m.c.d. no pasa del menor y el m.c.m. no baja del mayor --------------------

const GRANDES = parejas(12, 60, (a, b) => !divide(a, b) && mcd(a, b) >= 4 && mcm(a, b) <= 240);

function puedeSer(rng) {
  const [a, b] = rng.elegir(GRANDES);
  const g = mcd(a, b), m = mcm(a, b);
  if (rng.azar() < 0.5) {
    const grande = (n, error) => ({ texto: `${n}`, error, porque: par(
      `${n} es mayor que ${a}, y el m.c.d. es un divisor de los dos números: no puede pasar del menor, ${a}.`,
      `${n} is bigger than ${a}, and the GCD is a divisor of both numbers: it cannot be bigger than the smaller one, ${a}.`) });
    const noDivide = rng.elegir(Array.from({ length: a - 2 }, (_, i) => i + 2).filter(n => !divide(n, a) && !divide(n, b) && n <= 2 * g));
    return pregunta(rng, {
      enunciado: par(`Solo uno de estos números puede ser el m.c.d. de ${a} y ${b}. ¿Cuál?`, `Only one of these numbers can be the GCD of ${a} and ${b}. Which one?`),
      buena: `${g}`,
      falsas: [
        grande(m, 'mcm-por-mcd'), grande(a + b, 'suma-los-datos'), grande(b, 'el-mayor-dato'),
        { texto: `${noDivide}`, error: 'no-es-divisor', porque: par(
          `${noDivide} no es divisor de ${a} ni de ${b}, y el m.c.d. tiene que dividir a los dos.`,
          `${noDivide} is not a divisor of ${a} or ${b}, and the GCD has to divide both.`) },
      ],
      solucion: par(
        `El m.c.d. divide a los dos números y no pasa del menor, ${a}. Eso solo lo cumple ${g}: ${a} = ${g} · ${a / g} y ${b} = ${g} · ${b / g}.`,
        `The GCD divides both numbers and is not bigger than the smaller one, ${a}. Only ${g} works: ${a} = ${g} · ${a / g} and ${b} = ${g} · ${b / g}.`),
    });
  }
  const pequeno = (n, error) => ({ texto: `${n}`, error, porque: par(
    `${n} es menor que ${b}, y el m.c.m. es un múltiplo de los dos números: no puede ser menor que el mayor, ${b}.`,
    `${n} is smaller than ${b}, and the LCM is a multiple of both numbers: it cannot be smaller than the bigger one, ${b}.`) });
  return pregunta(rng, {
    enunciado: par(`Solo uno de estos números puede ser el m.c.m. de ${a} y ${b}. ¿Cuál?`, `Only one of these numbers can be the LCM of ${a} and ${b}. Which one?`),
    buena: `${m}`,
    falsas: [
      pequeno(g, 'mcd-por-mcm'), pequeno(a, 'el-menor-dato'),
      { texto: `${a + b}`, error: 'suma-los-datos', porque: par(
        `${a + b} es ${a} + ${b}, y no es múltiplo de ${a}. El m.c.m. tiene que ser múltiplo de los dos.`,
        `${a + b} is ${a} + ${b}, and it is not a multiple of ${a}. The LCM has to be a multiple of both.`) },
      { texto: `${m + a}`, error: 'multiplo-solo-de-uno', porque: par(
        `${m + a} es múltiplo de ${a}, pero no de ${b}. El m.c.m. tiene que ser múltiplo de los dos.`,
        `${m + a} is a multiple of ${a}, but not of ${b}. The LCM has to be a multiple of both.`) },
    ],
    solucion: par(
      `El m.c.m. es múltiplo de los dos números y no baja del mayor, ${b}. Eso solo lo cumple ${m}: ${m} = ${a} · ${m / a} y ${m} = ${b} · ${m / b}.`,
      `The LCM is a multiple of both numbers and is not smaller than the bigger one, ${b}. Only ${m} works: ${m} = ${a} · ${m / a} and ${m} = ${b} · ${m / b}.`),
  });
}

// --- Problemas ----------------------------------------------------------------------

/** Parejas para coincidir: ninguna es múltiplo de la otra, el m.c.m. no es el producto y sale de cabeza. */
const RITMOS = parejas(4, 20, (a, b) => !divide(a, b) && mcd(a, b) >= 2 && mcm(a, b) <= 60);
const RITMOS_CORTOS = RITMOS.filter(([, b]) => b <= 15);

const COINCIDENCIAS = [
  { datos: RITMOS, u: par('minutos', 'minutes'),
    es: (a, b) => `Un autobús pasa cada ${a} minutos y otro cada ${b}, y acaban de pasar juntos`,
    en: (a, b) => `One bus passes every ${a} minutes and another every ${b}, and they have just passed together` },
  { datos: RITMOS, u: par('segundos', 'seconds'),
    es: (a, b) => `Una luz se enciende cada ${a} segundos y otra cada ${b}, y acaban de encenderse juntas`,
    en: (a, b) => `One light flashes (se enciende) every ${a} seconds and another every ${b}, and they have just flashed together` },
  { datos: RITMOS, u: par('segundos', 'seconds'),
    es: (a, b) => `En un videojuego sale una moneda cada ${a} segundos y una estrella cada ${b}, y acaban de salir juntas`,
    en: (a, b) => `In a video game, a coin appears every ${a} seconds and a star every ${b}, and they have just appeared together` },
  { datos: RITMOS_CORTOS, u: par('días', 'days'),
    es: (a, b) => `Riego una planta cada ${a} días y otra cada ${b}, y hoy he regado las dos`,
    en: (a, b) => `I water (riego) one plant every ${a} days and another every ${b}, and today I watered both` },
  { datos: RITMOS_CORTOS, u: par('días', 'days'),
    es: (a, b) => `Voy a la piscina cada ${a} días y a la biblioteca cada ${b}, y hoy he ido a los dos sitios`,
    en: (a, b) => `I go to the pool every ${a} days and to the library every ${b}, and today I went to both` },
];

function coincidencia(rng) {
  const c = rng.elegir(COINCIDENCIAS);
  const [a, b] = rng.elegir(c.datos);
  const g = mcd(a, b), m = mcm(a, b);
  const con = n => par(`${n} ${c.u.es}`, `${n} ${c.u.en}`);
  return pregunta(rng, {
    enunciado: par(
      `${c.es(a, b)}. ¿Dentro de cuántos ${c.u.es} será la próxima vez que coincidan?`,
      `${c.en(a, b)}. How many ${c.u.en} will it be until they coincide again?`),
    buena: con(m),
    falsas: [
      { texto: con(a + b), error: 'suma-los-datos', porque: par(
        `Has sumado ${a} + ${b}, pero ${a + b} no es múltiplo de ${a} ni de ${b}, así que entonces no coinciden.`,
        `You added ${a} + ${b}, but ${a + b} is not a multiple of ${a} or ${b}, so they do not coincide then.`) },
      { texto: con(a * b), error: 'producto-de-los-datos', porque: par(
        `${a} · ${b} = ${a * b} es múltiplo de los dos, pero antes ya han coincidido: ${m} también es múltiplo de ${a} y de ${b}.`,
        `${a} · ${b} = ${a * b} is a multiple of both, but they coincide earlier: ${m} is also a multiple of ${a} and ${b}.`) },
      { texto: con(g), error: 'mcd-por-mcm', porque: par(
        `${g} es el m.c.d. de ${a} y ${b}. Pero para coincidir hace falta un múltiplo de los dos, y ${g} es más pequeño que ${a}.`,
        `${g} is the GCD of ${a} and ${b}. But to coincide you need a multiple of both, and ${g} is smaller than ${a}.`) },
    ],
    solucion: par(
      `Tiene que ser múltiplo de ${a} y de ${b}, y el primero: el m.c.m. de ${a} y ${b} es ${m} (${a} · ${m / a} = ${m} y ${b} · ${m / b} = ${m}).`,
      `It has to be a multiple of ${a} and ${b}, and the first one: the LCM of ${a} and ${b} is ${m} (${a} · ${m / a} = ${m} and ${b} · ${m / b} = ${m}).`),
  });
}

// Cosas que se reparten en lotes iguales: { nombre, artículo con número, cuántos }.
const cosa = (es, f, en) => ({ es, en, los: f ? 'Las' : 'Los', cuantos: f ? 'Cuántas' : 'Cuántos' });
const LOTES = [
  { x: cosa('lápices', false, 'pencils'), y: cosa('gomas', true, 'erasers'), lote: par('bolsa', 'bag'), lotes: par('bolsas', 'bags') },
  { x: cosa('manzanas', true, 'apples'), y: cosa('naranjas', true, 'oranges'), lote: par('cesta', 'basket'), lotes: par('cestas', 'baskets') },
  { x: cosa('galletas', true, 'biscuits'), y: cosa('bombones', false, 'chocolates'), lote: par('caja', 'box'), lotes: par('cajas', 'boxes') },
  { x: cosa('caramelos', false, 'sweets'), y: cosa('chicles', false, 'pieces of gum'), lote: par('bolsa', 'bag'), lotes: par('bolsas', 'bags') },
];
const COCIENTES = parejas(2, 6, (p, q) => mcd(p, q) === 1);

function segundaPregunta(rng) {
  const tipo = rng.azar();
  let [p, q] = rng.elegir(COCIENTES);
  if (tipo < 0.5) {
    if (rng.azar() < 0.5) [p, q] = [q, p];
    const g = rng.entero(4, 9);
    const { x, y, lote, lotes } = rng.elegir(LOTES);
    const [z, total, cada] = rng.azar() < 0.5 ? [x, g * p, p] : [y, g * q, q];
    return preguntaNumero({
      enunciado: par(
        `Con ${g * p} ${x.es} y ${g * q} ${y.es} hacemos ${g} ${lotes.es} iguales, sin que sobre nada. ¿${z.cuantos} ${z.es} hay en cada ${lote.es}?`,
        `With ${g * p} ${x.en} and ${g * q} ${y.en} we make ${g} equal ${lotes.en}, with nothing left over (sin que sobre nada). How many ${z.en} are there in each ${lote.en}?`),
      respuesta: cada,
      solucion: par(
        `${z.los} ${total} ${z.es} se reparten entre las ${g} ${lotes.es}: ${total} : ${g} = ${cada} en cada ${lote.es}. El ${g} es el número de ${lotes.es}.`,
        `The ${total} ${z.en} are shared among the ${g} ${lotes.en}: ${total} : ${g} = ${cada} in each ${lote.en}. The number of ${lotes.en} is ${g}.`),
    });
  }
  if (tipo < 0.8) {
    const [cosas, cual, things, which, u, g] = rng.elegir([
      ['dos cuerdas', 'cuerda', 'two ropes (cuerdas)', 'rope', 'm', rng.entero(3, 9)],
      ['dos cintas', 'cinta', 'two ribbons (cintas)', 'ribbon', 'cm', rng.entero(6, 12)],
    ]);
    return preguntaNumero({
      enunciado: par(
        `Cortamos ${cosas}, una de ${g * p} ${u} y otra de ${g * q} ${u}, en trozos de ${g} ${u}, sin que sobre nada. ¿Cuántos trozos salen en total?`,
        `We cut ${things}, one of ${g * p} ${u} and one of ${g * q} ${u}, into pieces of ${g} ${u}, with nothing left over. How many pieces are there in total?`),
      respuesta: p + q,
      solucion: par(
        `De la primera ${cual} salen ${g * p} : ${g} = ${p} trozos, y de la segunda, ${g * q} : ${g} = ${q}. En total, ${p} + ${q} = ${p + q} trozos.`,
        `The first ${which} gives ${g * p} : ${g} = ${p} pieces, and the second one, ${g * q} : ${g} = ${q}. In total, ${p} + ${q} = ${p + q} pieces.`),
    });
  }
  const g = rng.elegir([10, 15, 20]);
  return preguntaNumero({
    enunciado: par(
      `Cubrimos un panel de ${g * q} cm de largo y ${g * p} cm de ancho con fotos cuadradas de ${g} cm de lado. ¿Cuántas fotos hacen falta?`,
      `We cover a board (panel) ${g * q} cm long and ${g * p} cm wide with square photos of side ${g} cm. How many photos do we need?`),
    respuesta: p * q,
    solucion: par(
      `A lo largo caben ${g * q} : ${g} = ${q} fotos, y a lo ancho, ${g * p} : ${g} = ${p}. Son ${p} filas de ${q} fotos: ${p} · ${q} = ${p * q}.`,
      `Along the length we can fit ${g * q} : ${g} = ${q} photos, and along the width, ${g * p} : ${g} = ${p}. That is ${p} rows of ${q} photos: ${p} · ${q} = ${p * q}.`),
  });
}

/** Datos para repartir o cortar: el m.c.d. es 4 o más y ninguno es múltiplo del otro. */
const REPARTOS = parejas(16, 60, (a, b) => !divide(a, b) && mcd(a, b) >= 4 && b <= 6 * mcd(a, b));
const PANELES = parejas(40, 120, (a, b) => divide(10, a) && divide(10, b) && !divide(a, b) && mcd(a, b) >= 10 && mcd(a, b) <= 30);
const EQUIPOS = parejas(4, 12, (a, b) => !divide(a, b) && mcd(a, b) >= 2 && mcm(a, b) <= 60);

// `que`: lo que se busca, para explicar por qué es un divisor o un múltiplo de los dos datos.
const DECIDIR = [
  { pide: 'mcd', datos: REPARTOS, que: par('Cada trozo cabe un número exacto de veces en las dos cuerdas', 'Each piece goes into both ropes an exact number of times'),
    es: (a, b) => `Cortas una cuerda de ${a} m y otra de ${b} m en trozos iguales, lo más largos posible, sin que sobre nada. ¿Qué calculas para saber cuánto mide cada trozo?`,
    en: (a, b) => `You cut a rope (cuerda) of ${a} m and another of ${b} m into equal pieces, as long as possible, with nothing left over. What do you calculate to find the length of each piece?` },
  { pide: 'mcd', datos: REPARTOS, que: par('Si quieres pocos trozos, tienen que ser largos, y cada uno cabe un número exacto de veces en las dos cintas', 'To get few pieces, they have to be long, and each one goes into both ribbons an exact number of times'),
    es: (a, b) => `Cortas una cinta de ${a} cm y otra de ${b} cm en el menor número posible de trozos iguales, sin que sobre nada. ¿Qué calculas para saber cuánto mide cada trozo?`,
    en: (a, b) => `You cut a ribbon (cinta) of ${a} cm and another of ${b} cm into the smallest number of equal pieces, with nothing left over. What do you calculate to find the length of each piece?` },
  { pide: 'mcd', datos: REPARTOS, que: par('El número de bolsas tiene que dividir a las dos cantidades', 'The number of bags has to divide both amounts'),
    es: (a, b) => `Con ${a} lápices y ${b} gomas quieres hacer el mayor número posible de bolsas iguales, sin que sobre nada. ¿Qué calculas para saber cuántas bolsas salen?`,
    en: (a, b) => `With ${a} pencils and ${b} erasers you want to make as many equal bags as possible, with nothing left over. What do you calculate to find the number of bags?` },
  { pide: 'mcd', datos: PANELES, que: par('Para usar pocas fotos, tienen que ser grandes, y su lado cabe un número exacto de veces en el largo y en el ancho', 'To use few photos, they have to be big, and their side goes into the length and the width an exact number of times'),
    es: (a, b) => `Cubres un panel de ${b} cm por ${a} cm con el menor número posible de fotos cuadradas iguales, sin dejar huecos. ¿Qué calculas para saber cuánto mide el lado de cada foto?`,
    en: (a, b) => `You cover a ${b} cm by ${a} cm board (panel) with the smallest number of equal square photos, with no gaps (huecos). What do you calculate to find the side of each photo?` },
  { pide: 'mcm', datos: RITMOS, que: par('Coinciden cuando los minutos son múltiplo de los dos números', 'They coincide when the minutes are a multiple of both numbers'),
    es: (a, b) => `Un autobús sale cada ${a} minutos y otro cada ${b}, y acaban de salir juntos. ¿Qué calculas para saber cuántos minutos faltan para que vuelvan a salir juntos?`,
    en: (a, b) => `One bus leaves every ${a} minutes and another every ${b}, and they have just left together. What do you calculate to find the minutes until they leave together again?` },
  { pide: 'mcm', datos: RITMOS, que: par('Coinciden cuando los segundos son múltiplo de los dos números', 'They coincide when the seconds are a multiple of both numbers'),
    es: (a, b) => `Una luz se enciende cada ${a} segundos y otra cada ${b}, y acaban de encenderse juntas. ¿Qué calculas para saber cuántos segundos faltan para que coincidan otra vez?`,
    en: (a, b) => `One light flashes (se enciende) every ${a} seconds and another every ${b}, and they have just flashed together. What do you calculate to find the seconds until they coincide again?` },
  { pide: 'mcm', datos: EQUIPOS, que: par('El número de alumnos tiene que ser múltiplo de los dos números', 'The number of students has to be a multiple of both numbers'),
    es: (a, b) => `Los alumnos de un curso se pueden poner en equipos de ${a} y también en equipos de ${b}, sin que sobre nadie. ¿Qué calculas para saber cuántos alumnos hay, como mínimo?`,
    en: (a, b) => `The students in a year can make teams of ${a} and also teams of ${b}, with nobody left over. What do you calculate to find the smallest number of students there can be?` },
  { pide: 'mcm', datos: EQUIPOS, que: par('El número de cromos tiene que ser múltiplo de los dos números', 'The number of stickers has to be a multiple of both numbers'),
    es: (a, b) => `Buscas el menor número de cromos que se puede repartir a partes iguales entre ${a} amigos y también entre ${b}. ¿Qué calculas para saberlo?`,
    en: (a, b) => `You want the smallest number of stickers (cromos) that can be shared equally among ${a} friends and also among ${b}. What do you calculate to find it?` },
];

function mcdOMcm(rng) {
  const pide = rng.elegir(['mcd', 'mcm']);
  const c = rng.elegir(DECIDIR.filter(d => d.pide === pide));
  const [a, b] = rng.elegir(c.datos);
  const texto = { mcd: par(`El m.c.d. de ${a} y ${b}`, `The GCD of ${a} and ${b}`), mcm: par(`El m.c.m. de ${a} y ${b}`, `The LCM of ${a} and ${b}`) };
  const razon = pide === 'mcd'
    ? par(`${c.que.es}: buscas un divisor común, el mayor.`, `${c.que.en}: you are looking for a common divisor, the greatest one.`)
    : par(`${c.que.es}: buscas un múltiplo común, el menor.`, `${c.que.en}: you are looking for a common multiple, the lowest one.`);
  const otro = pide === 'mcd' ? 'mcm' : 'mcd';
  const cruce = pide === 'mcd'
    ? par(`El m.c.m. es, por lo menos, ${b}, y aquí buscas un número que quepa en ${a} y en ${b}.`, `The LCM is at least ${b}, and here you need a number that goes into ${a} and ${b}.`)
    : par(`El m.c.d. no pasa de ${a}, y aquí buscas un número que contenga a ${a} y a ${b} varias veces.`, `The GCD is never bigger than ${a}, and here you need a number that contains ${a} and ${b} several times.`);
  const divideOMultiplo = n => (pide === 'mcd'
    ? par(`${n} no es divisor de ${a} ni de ${b}`, `${n} is not a divisor of ${a} or ${b}`)
    : par(`${n} no es múltiplo de ${a} ni de ${b}`, `${n} is not a multiple of ${a} or ${b}`));
  return pregunta(rng, {
    enunciado: par(c.es(a, b), c.en(a, b)),
    buena: texto[pide],
    falsas: [
      { texto: texto[otro], error: `${otro}-por-${pide}`, porque: cruce },
      { texto: par(`La suma, ${a} + ${b}`, `The sum, ${a} + ${b}`), error: 'suma-los-datos', porque: par(`${a} + ${b} = ${a + b}, y ${divideOMultiplo(a + b).es}: no sirve.`, `${a} + ${b} = ${a + b}, and ${divideOMultiplo(a + b).en}: it does not work.`) },
      { texto: par(`El producto, ${a} · ${b}`, `The product, ${a} · ${b}`), error: 'producto-de-los-datos', porque: pide === 'mcd'
        ? par(`${a} · ${b} es mucho más grande que ${a} y que ${b}, y aquí buscas un número que quepa en los dos.`, `${a} · ${b} is much bigger than ${a} and ${b}, and here you need a number that goes into both.`)
        : par(`${a} · ${b} = ${a * b} es múltiplo de los dos, pero no es el menor: ${mcm(a, b)} también lo es.`, `${a} · ${b} = ${a * b} is a multiple of both, but not the lowest one: ${mcm(a, b)} is one too.`) },
    ],
    solucion: par(`${razon.es} Es el ${pide === 'mcd' ? 'm.c.d.' : 'm.c.m.'} de ${a} y ${b}.`, `${razon.en} It is the ${pide === 'mcd' ? 'GCD' : 'LCM'} of ${a} and ${b}.`),
  });
}

// --- Múltiplos y divisores -------------------------------------------------------------

function divisorOMultiplo(rng) {
  const d = rng.entero(3, 12), k = rng.entero(2, Math.min(9, Math.floor(72 / d)));
  const n = d * k;
  const [relacion, x, y] = rng.elegir([['divisor', d, n], ['multiplo', n, d], ['divisible', n, d]]);
  const quiere = {
    multiplo: (m, i) => (i === 'es' ? `los múltiplos de ${m} son ${m}, ${2 * m}, ${3 * m}…` : `the multiples of ${m} are ${m}, ${2 * m}, ${3 * m}…`),
    divisible: (m, i) => (i === 'es' ? `los números divisibles entre ${m} son ${m}, ${2 * m}, ${3 * m}…` : `the numbers divisible by ${m} are ${m}, ${2 * m}, ${3 * m}…`),
    divisor: (m, i) => (i === 'es' ? `los divisores de ${m} no pasan de ${m}` : `the divisors of ${m} are never bigger than ${m}`),
  };
  const falsa = (r, u, v) => ({
    texto: enLosDos(i => fraseRelacion(r, u, v, i)), error: `${r}-al-reves`,
    porque: enLosDos(i => `${fraseRelacionNegada(r, u, v, i)}: ${quiere[r](v, i)}${quiere[r](v, i).endsWith('…') ? '' : '.'} ${fraseAlReves(r, u, v, i)}`),
  });
  return pregunta(rng, {
    enunciado: par(`Sabemos que ${n} = ${d} · ${k}. ¿Qué frase es verdadera?`, `We know that ${n} = ${d} · ${k}. Which sentence is true?`),
    buena: enLosDos(i => fraseRelacion(relacion, x, y, i)),
    falsas: [falsa('multiplo', d, n), falsa('divisor', n, d), falsa('divisible', d, n)],
    solucion: par(
      `La división ${n} : ${d} = ${k} es exacta. El grande es el múltiplo (${n} es múltiplo de ${d} y divisible entre ${d}) y el pequeño, el divisor (${d} es divisor de ${n}).`,
      `The division ${n} : ${d} = ${k} is exact. The big one is the multiple (${n} is a multiple of ${d} and divisible by ${d}) and the small one is the divisor (${d} is a divisor of ${n}).`),
  });
}

const GENERALES = [
  { verdad: true, error: 'uno-no-divisor', es: n => `El 1 es divisor de ${n}.`, en: n => `1 is a divisor of ${n}.`,
    por: n => par(`Verdadero: ${n} : 1 = ${n}, y la división es exacta. El 1 es divisor de todos los números.`, `True: ${n} : 1 = ${n}, and the division is exact. 1 is a divisor of every number.`) },
  { verdad: true, error: 'cero-no-multiplo', es: n => `El 0 es múltiplo de ${n}.`, en: n => `0 is a multiple of ${n}.`,
    por: n => par(`Verdadero: ${n} · 0 = 0. El 0 es múltiplo de todos los números.`, `True: ${n} · 0 = 0. 0 is a multiple of every number.`) },
  { verdad: true, error: 'no-multiplo-de-si-mismo', es: n => `El ${n} es múltiplo de ${n}.`, en: n => `${n} is a multiple of ${n}.`,
    por: n => par(`Verdadero: ${n} · 1 = ${n}. Todo número es múltiplo de sí mismo.`, `True: ${n} · 1 = ${n}. Every number is a multiple of itself.`) },
  { verdad: true, error: 'no-divisor-de-si-mismo', es: n => `El ${n} es divisor de ${n}.`, en: n => `${n} is a divisor of ${n}.`,
    por: n => par(`Verdadero: ${n} : ${n} = 1, y la división es exacta. Todo número es divisor de sí mismo.`, `True: ${n} : ${n} = 1, and the division is exact. Every number is a divisor of itself.`) },
  { verdad: false, error: 'uno-multiplo-de-todos', es: n => `El 1 es múltiplo de ${n}.`, en: n => `1 is a multiple of ${n}.`,
    por: n => par(`Falso: es al revés, ${n} es múltiplo de 1 (${n} = 1 · ${n}). El 1 es divisor de ${n}, no múltiplo.`, `False: it is the other way round, ${n} is a multiple of 1 (${n} = 1 · ${n}). 1 is a divisor of ${n}, not a multiple.`) },
  { verdad: false, error: 'cero-divisor', es: n => `El 0 es divisor de ${n}.`, en: n => `0 is a divisor of ${n}.`,
    por: n => par(`Falso: no se puede dividir ${n} entre 0. El 0 es múltiplo de ${n} (${n} · 0 = 0), no divisor.`, `False: you cannot divide ${n} by 0. 0 is a multiple of ${n} (${n} · 0 = 0), not a divisor.`) },
  { verdad: false, error: 'numero-divisor-de-uno', es: n => `El ${n} es divisor de 1.`, en: n => `${n} is a divisor of 1.`,
    por: n => par(`Falso: ${n} no cabe en 1. Es al revés: el 1 es divisor de ${n}, porque ${n} : 1 = ${n}.`, `False: ${n} does not go into 1. It is the other way round: 1 is a divisor of ${n}, because ${n} : 1 = ${n}.`) },
  { verdad: false, error: 'multiplos-se-acaban', es: n => `El mayor múltiplo de ${n} es ${10 * n}.`, en: n => `The greatest multiple of ${n} is ${10 * n}.`,
    por: n => par(`Falso: después de ${10 * n} viene ${11 * n}, y luego ${12 * n}… Los múltiplos no se acaban nunca.`, `False: after ${10 * n} comes ${11 * n}, and then ${12 * n}… Multiples never end.`) },
];

function unoYCero(rng) {
  const verdad = rng.azar() < 0.5;
  const g = rng.elegir(GENERALES.filter(x => x.verdad === verdad));
  const n = rng.entero(3, 20);
  return verdaderoFalso(rng, {
    enunciado: par(`¿Verdadero o falso? ${g.es(n)}`, `True or false? ${g.en(n)}`),
    verdad, error: g.error, solucion: g.por(n),
  });
}

const DE_DIVISORES = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 21, 22, 25, 26, 27, 28];

function cuantosDivisores(rng) {
  const n = rng.elegir(DE_DIVISORES);
  const lista = divisores(n), dos = parejasDivisores(n);
  const pares = dos.map(([a, b]) => `${a} · ${b}`).join(' = ');
  const doble = dos.at(-1)[0] === dos.at(-1)[1] ? dos.at(-1)[0] : null;
  return preguntaNumero({
    enunciado: par(`¿Cuántos divisores tiene el ${n}?`, `How many divisors does ${n} have?`),
    respuesta: lista.length,
    solucion: par(
      `Por parejas: ${n} = ${pares}. ${doble ? `El ${doble} se cuenta una sola vez. ` : ''}Son ${enumera(lista, 'y')}: ${lista.length} divisores. El 1 y el ${n} también cuentan.`,
      `In pairs: ${n} = ${pares}. ${doble ? `We count ${doble} only once. ` : ''}They are ${enumera(lista, 'and')}: ${lista.length} divisors. 1 and ${n} count too.`),
  });
}

// --- Criterios del 3 y del 9 ---------------------------------------------------------------

const DE_CRITERIO = Array.from({ length: 880 }, (_, i) => i + 111).filter(n => !String(n).includes('0'));

function criterioTresNueve(rng) {
  const d = rng.azar() < 0.65 ? 9 : 3;
  const acaba = (n, cs) => cs.includes(n % 10);
  const buena = rng.elegir(DE_CRITERIO.filter(n => divide(d, n)));
  const dice = (n, i) => criterio(n, d).razon[i];
  const falsa = (n, error, es, en) => ({ texto: `${n}`, error, porque: par(
    `${es} ${dice(n, 'es').replace(/^la suma/, 'La suma')}.`.trim(), `${en} ${dice(n, 'en').replace(/^the sum/, 'The sum')}.`.trim()) });
  const ultima = n => falsa(n, 'mira-la-ultima-cifra', `Que acabe en ${n % 10} no sirve.`, `The last digit, ${n % 10}, does not help.`);
  const noMultiplos = DE_CRITERIO.filter(n => !divide(3, n));
  let falsas;
  if (d === 9) {
    const [x, y] = rng.barajar(DE_CRITERIO.filter(n => divide(3, n) && !divide(9, n)));
    const deTres = n => falsa(n, 'criterio-del-3-por-el-9', 'Es divisible entre 3, pero no entre 9.', 'It is divisible by 3, but not by 9.');
    falsas = [ultima(rng.elegir(noMultiplos.filter(n => acaba(n, [9])))), deTres(x), deTres(y)];
  } else {
    const [x, y] = rng.barajar(noMultiplos.filter(n => acaba(n, [3, 6, 9])));
    const z = rng.elegir(noMultiplos.filter(n => !acaba(n, [3, 6, 9])));
    falsas = [ultima(x), ultima(y), falsa(z, 'suma-de-cifras', '', '')];
  }
  return pregunta(rng, {
    enunciado: par(`¿Qué número es divisible entre ${d}?`, `Which number is divisible by ${d}?`),
    buena: `${buena}`, falsas,
    solucion: par(
      `Para el ${d} se suman las cifras. En ${buena}, ${dice(buena, 'es')}: es divisible entre ${d}.`,
      `For ${d}, add the digits. In ${buena}, ${dice(buena, 'en')}: it is divisible by ${d}.`),
  });
}

// --- Primos y compuestos ---------------------------------------------------------------------

const TRAMPAS = [51, 57, 87, 91];
const OTRAS_TRAMPAS = [39, 49, 69, 77, 93];
const IMPARES_COMPUESTOS = [9, 15, 21, 25, 27, 33, 35];

/** «51 = 3 · 17: la suma de sus cifras es 5 + 1 = 6, que es múltiplo de 3». */
function porQueCompuesto(n, i) {
  const p = factorizar(n)[0][0];
  const cuenta = `${n} = ${p} · ${n / p}`;
  if (p === 3 && n > 9) return `${cuenta} (${criterio(n, 3).razon[i]})`;
  return cuenta;
}
const primosHastaLaRaiz = n => PRIMOS.filter(p => p * p <= n);

function cualEsPrimo(rng) {
  const primo = rng.azar() < 0.2 ? 2 : rng.elegir(PRIMOS.filter(p => p > 10 && p < 60));
  const compuesto = n => ({ texto: `${n}`, error: 'impar-luego-primo', porque: par(
    `${n} es impar, pero no es primo: ${porQueCompuesto(n, 'es')}.`, `${n} is odd (impar), but it is not prime: ${porQueCompuesto(n, 'en')}.`) });
  return pregunta(rng, {
    enunciado: par('¿Cuál de estos números es primo?', 'Which of these numbers is prime?'),
    buena: `${primo}`,
    falsas: [
      { texto: '1', error: 'uno-es-primo', porque: par(
        'El 1 no es primo ni compuesto: solo tiene un divisor, él mismo, y un primo tiene exactamente dos.',
        '1 is neither prime nor composite: it has only one divisor, itself, and a prime has exactly two.') },
      compuesto(rng.elegir(IMPARES_COMPUESTOS)), compuesto(rng.elegir(TRAMPAS)),
    ],
    solucion: primo === 2
      ? par('El 2 es primo: tiene exactamente dos divisores, 1 y 2. Es el único primo par. El 1 no es primo, porque solo tiene un divisor.', '2 is prime: it has exactly two divisors, 1 and 2. It is the only even prime (primo par). 1 is not prime, because it has only one divisor.')
      : par(`El ${primo} es primo: tiene exactamente dos divisores, 1 y ${primo}. El 1 no es primo, porque solo tiene un divisor.`, `${primo} is prime: it has exactly two divisors, 1 and ${primo}. 1 is not prime, because it has only one divisor.`),
  });
}

function cualEsCompuesto(rng) {
  const n = rng.elegir(rng.azar() < 0.7 ? TRAMPAS : OTRAS_TRAMPAS);
  const p = factorizar(n)[0][0];
  const primos = rng.barajar(PRIMOS.filter(x => x > 20 && x < 100));
  const falsas = primos.slice(0, 3).map(x => ({ texto: `${x}`, error: 'primo-por-compuesto', porque: enLosDos(i => {
    const probados = enumera(primosHastaLaRaiz(x), i === 'es' ? 'ni' : 'or');
    return i === 'es'
      ? `${x} es primo: no es divisible entre ${probados}, así que sus únicos divisores son 1 y ${x}.`
      : `${x} is prime: it is not divisible by ${probados}, so its only divisors are 1 and ${x}.`;
  }) }));
  if (rng.azar() < 0.4) {
    falsas[2] = { texto: '1', error: 'uno-es-compuesto', porque: par(
      'El 1 no es primo ni compuesto: solo tiene un divisor, él mismo, y un compuesto tiene más de dos.',
      '1 is neither prime nor composite: it has only one divisor, itself, and a composite number has more than two.') };
  }
  return pregunta(rng, {
    enunciado: par('¿Cuál de estos números es compuesto?', 'Which of these numbers is composite?'),
    buena: `${n}`, falsas,
    solucion: p === 3
      ? par(`El ${n} parece primo, pero no lo es: ${porQueCompuesto(n, 'es')}.`, `${n} looks prime, but it is not: ${porQueCompuesto(n, 'en')}.`)
      : par(`El ${n} parece primo, pero no lo es: hay que probar también el ${p}, y ${porQueCompuesto(n, 'es')}.`, `${n} looks prime, but it is not: you have to try ${p} too, and ${porQueCompuesto(n, 'en')}.`),
  });
}

// --- Factorización --------------------------------------------------------------------------------

const A_FACTORIZAR = [12, 18, 20, 24, 28, 30, 36, 40, 42, 44, 45, 50, 52, 54, 60, 63, 66, 70, 72, 75, 78, 84, 88, 90, 98, 99, 100];

/** Los productos de factores mayores que 1 que valen n, de menor a mayor: 12 → [2, 6], [3, 4], [2, 2, 3]. */
function productos(n, desde = 2) {
  const lista = [];
  for (let d = desde; d * d <= n; d++) if (divide(d, n)) for (const resto of [[n / d], ...productos(n / d, d)]) lista.push([d, ...resto]);
  return lista;
}
const conPotencias = factores => htmlFact([...new Set(factores)].map(f => [f, factores.filter(x => x === f).length]));

function sinTerminar(rng) {
  const n = rng.elegir(A_FACTORIZAR);
  const f = factorizar(n);
  const largo = f.reduce((s, [, e]) => s + e, 0);
  // Las que se han quedado a medias: algún factor compuesto. Mejor las casi acabadas (más factores).
  const medias = rng.barajar(productos(n).filter(l => l.some(x => !esPrimo(x)))).sort((x, y) => y.length - x.length).slice(0, 3);
  const falsas = medias.map(l => {
    const c = l.find(x => !esPrimo(x)), p = factorizar(c)[0][0];
    return { texto: conPotencias(l), error: 'factorizacion-sin-terminar', porque: par(
      `Vale ${n}, pero no está terminada: ${c} no es primo, ${c} = ${p} · ${c / p}.`, `It equals ${n}, but it is not finished: ${c} is not prime, ${c} = ${p} · ${c / p}.`) };
  });
  const repetido = f.find(([, e]) => e > 1);
  if (repetido) {
    const [p] = repetido, corta = f.map(([q, e]) => [q, q === p ? e - 1 : e]);
    falsas[largo > 3 ? 2 : falsas.length] = { texto: htmlFact(corta), error: 'falta-un-primo', porque: par(
      `Todos son primos, pero eso vale ${n / p}, no ${n}: falta un ${p}.`, `They are all prime, but that equals ${n / p}, not ${n}: one more ${p} is missing (falta).`) };
  }
  return pregunta(rng, {
    enunciado: par(`¿Cuál es la factorización en primos de ${n}?`, `What is the prime factorisation of ${n}?`),
    buena: htmlFact(f), falsas,
    solucion: par(
      `${n} = ${htmlFact(f)}. Está terminada porque ${enumera(f.map(([p]) => p), 'y')} son primos, y al multiplicar sale ${n}.`,
      `${n} = ${htmlFact(f)}. It is finished because ${enumera(f.map(([p]) => p), 'and')} are prime, and when you multiply you get ${n}.`),
  });
}

const FACTORIZADOS = parejas(12, 150, (a, b) => {
  const [f, g] = [factorizar(a), factorizar(b)];
  const deLaApp = h => h.every(([p, e]) => p <= 7 && e <= 3) && h.length >= 2;
  const comunes = f.filter(([p]) => g.some(([q]) => q === p));
  // Un primo común con distinto exponente y otro que solo está en uno: así cada confusión da otro resultado.
  return deLaApp(f) && deLaApp(g) && comunes.some(([p, e]) => g.find(([q]) => q === p)[1] !== e)
    && f.length + g.length > 2 * comunes.length && !divide(a, b);
});

function conFactorizaciones(rng) {
  const [a, b] = rng.elegir(FACTORIZADOS);
  const f = factorizar(a), g = factorizar(b);
  const minimo = mcdFact(f, g), maximo = mcmFact(f, g);
  const esComun = p => f.some(([q]) => q === p) && g.some(([q]) => q === p);
  const comunesMayor = maximo.filter(([p]) => esComun(p));
  const todosMenor = maximo.map(([p, e]) => minimo.find(([q]) => q === p) ?? [p, e]);
  const [comun] = comunesMayor.find(([p, e]) => minimo.find(([q]) => q === p)[1] !== e);
  const sueltos = maximo.map(([p]) => p).filter(p => !esComun(p));
  const varios = sueltos.length > 1;
  const elLos = sueltos.map(p => `el ${p}`), sueltosEs = enumera(elLos, 'y'), sueltosEn = enumera(sueltos, 'and');
  const pot = (h, p) => htmlFact(h.filter(([q]) => q === p));
  const mayor = pot(maximo, comun), menor = pot(minimo, comun);
  const esMcd = rng.azar() < 0.5;
  const falsas = esMcd ? [
    { texto: htmlFact(maximo), error: 'mcm-por-mcd', porque: par(
      `Ese es el m.c.m.: lleva todos los primos con el mayor exponente. Para el m.c.d., solo los comunes, con el menor exponente.`,
      `That is the LCM: it has all the primes with the highest exponent. For the GCD, only the common ones, with the lowest exponent.`) },
    { texto: htmlFact(comunesMayor), error: 'comunes-con-el-mayor', porque: par(
      `Los primos comunes están bien, pero del ${comun} has cogido ${mayor}, y ${mayor} no cabe en los dos números: se coge ${menor}.`,
      `The common primes are right, but for ${comun} you took ${mayor}, and ${mayor} does not go into both numbers: take ${menor}.`) },
    { texto: htmlFact(todosMenor), error: 'no-comunes-en-el-mcd', porque: par(
      varios ? `Sobran ${sueltosEs}: cada uno está solo en uno de los dos números, así que no son divisores comunes.` : `Sobra ${sueltosEs}: solo está en uno de los dos números, así que no es un divisor común.`,
      varios ? `${sueltosEn} should not be there: each one is in only one of the two numbers, so they are not common divisors.` : `${sueltosEn} should not be there: it is in only one of the two numbers, so it is not a common divisor.`) },
  ] : [
    { texto: htmlFact(minimo), error: 'mcd-por-mcm', porque: par(
      `Ese es el m.c.d.: lleva solo los primos comunes con el menor exponente. Para el m.c.m., todos, con el mayor exponente.`,
      `That is the GCD: it has only the common primes with the lowest exponent. For the LCM, all of them, with the highest exponent.`) },
    { texto: htmlFact(comunesMayor), error: 'solo-comunes-en-el-mcm', porque: par(
      varios ? `Faltan ${sueltosEs}: aunque cada uno esté solo en uno de los dos números, el m.c.m. lleva todos los primos.` : `Falta ${sueltosEs}: aunque solo esté en uno de los dos números, el m.c.m. lleva todos los primos.`,
      varios ? `${sueltosEn} are missing (faltan): even if each one is in only one of the two numbers, the LCM has all the primes.` : `${sueltosEn} is missing (falta): even if it is in only one of the two numbers, the LCM has all the primes.`) },
    { texto: htmlFact(todosMenor), error: 'mcm-con-el-menor', porque: par(
      `Están todos los primos, pero del ${comun} has cogido ${menor} y hace falta ${mayor}: el mayor exponente.`,
      `All the primes are there, but for ${comun} you took ${menor} and you need ${mayor}: the highest exponent.`) },
  ];
  const buena = esMcd ? minimo : maximo;
  return pregunta(rng, {
    enunciado: esMcd ? par(`¿Cuál es el m.c.d. de ${a} y ${b}?`, `What is the GCD of ${a} and ${b}?`) : par(`¿Cuál es el m.c.m. de ${a} y ${b}?`, `What is the LCM of ${a} and ${b}?`),
    cuenta: par(`${a} = ${htmlFact(f)} y ${b} = ${htmlFact(g)}`, `${a} = ${htmlFact(f)} and ${b} = ${htmlFact(g)}`),
    buena: htmlFact(buena), falsas,
    solucion: esMcd
      ? par(`Para el m.c.d. se cogen solo los primos comunes, con el menor exponente: ${htmlFact(buena)}.`, `For the GCD, take only the common primes, with the lowest exponent: ${htmlFact(buena)}.`)
      : par(`Para el m.c.m. se cogen todos los primos, comunes y no comunes, con el mayor exponente: ${htmlFact(buena)}.`, `For the LCM, take all the primes, common and non-common, with the highest exponent: ${htmlFact(buena)}.`),
  });
}

export const PREGUNTAS = [
  { id: 'u2-mcd-dos-numeros', destreza: 'U2-1C-16', peso: 3, generar: mcdDosNumeros },
  { id: 'u2-mcm-dos-numeros', destreza: 'U2-1C-16', peso: 3, generar: mcmDosNumeros },
  { id: 'u2-puede-ser', destreza: 'U2-3C-10', peso: 3, generar: puedeSer },
  { id: 'u2-coincidencia', destreza: 'U2-1A-02', peso: 3, generar: coincidencia },
  { id: 'u2-segunda-pregunta', destreza: 'U2-2A-02', peso: 3, generar: segundaPregunta },
  { id: 'u2-cual-es-compuesto', destreza: 'U2-2C-07', peso: 3, generar: cualEsCompuesto },
  { id: 'u2-cual-es-primo', destreza: 'U2-2C-02', peso: 2, generar: cualEsPrimo },
  { id: 'u2-mcd-o-mcm', destreza: 'U2-4A-01', peso: 2, generar: mcdOMcm },
  { id: 'u2-divisor-o-multiplo', destreza: 'U2-1C-02', peso: 2, generar: divisorOMultiplo },
  { id: 'u2-uno-y-cero', destreza: 'U2-1C-04', peso: 2, generar: unoYCero },
  { id: 'u2-criterio-3-9', destreza: 'U2-1C-07', peso: 2, generar: criterioTresNueve },
  { id: 'u2-factorizacion-sin-terminar', destreza: 'U2-2C-09', peso: 2, generar: sinTerminar },
  { id: 'u2-con-factorizaciones', destreza: 'U2-3C-05', peso: 2, generar: conFactorizaciones },
  { id: 'u2-cuantos-divisores', destreza: 'U2-1C-13', peso: 1, generar: cuantosDivisores },
];
