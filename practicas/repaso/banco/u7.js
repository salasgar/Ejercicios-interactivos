// Banco de «Repaso de todo», unidad 7: proporcionalidad, porcentajes, escalas y unidades de medida.
// El contrato está en `../comun.js`; lo que cada plantilla afirma lo recalcula aparte
// `tests/practicas-repaso-u7.test.js`. Los precios van en euros enteros y se escriben con dos decimales.
// Todo valor que no es entero es una fracción exacta: nada de coma flotante.

import { par, pregunta, preguntaNumero, verdaderoFalso } from '../comun.js';
import { aTexto, cantidad, numeroATexto, escalaATexto, NOMBRES } from '../../_comun/proporcion.js';
import { fraccion, htmlRaya } from '../../_comun/fracciones.js';
import { mcd } from '../../_comun/aritmetica.js';
import { BANCO as SITUACIONES } from '../../directa-o-inversa/logica.js';

const F = (n, d = 1) => fraccion(n, d);
const M = (x, u, i) => aTexto(cantidad(x, u), i);   // una medida: 3,5 km / 3.5 km
const E = (x, i) => M(x, '€', i);                   // dinero: 12,00 € / €12.00
const P = (x, i) => M(x, '%', i);                   // 20 % / 20%
const N = (x, i) => numeroATexto(x, i);             // un número: 0,05 / 0.05
/** El mismo texto hecho en los dos idiomas con los números de cada uno. */
const dos = (es, en) => par(es('es'), en('en'));
const igual = f => par(f('es'), f('en'));
const falsa = (texto, error, porque) => ({ texto, error, porque });

// ─── 1. ¿Directa, inversa o ninguna? ─────────────────────────────────────────────────────────────
// Las situaciones de la práctica «¿Directa, inversa o ninguna?», menos la de metros cuadrados (la
// superficie es de la unidad 8) y la de la hora del día («el doble de las 6» no dice nada).

const FUERA = ['d-pintura', 'n-temperatura'];
export const SITUACIONES_REPASO = SITUACIONES.filter(s => !FUERA.includes(s.id));
const CLASE = { directa: par('Directa', 'Direct'), inversa: par('Inversa', 'Inverse'), ninguna: par('Ninguna de las dos', 'Neither') };

const conUnidad = (v, u, i) => (u.es === '€' ? E(v, i) : `${N(v, i)} ${u[i]}`);

function clasifica(rng) {
  const clase = rng.elegir(['directa', 'inversa', 'ninguna']);
  const s = rng.elegir(SITUACIONES_REPASO.filter(b => b.clase === clase));
  const [x1, y1, x2, y2] = s.par;
  const X = (v, i) => conUnidad(v, s.ux, i), Y = (v, i) => conUnidad(v, s.uy, i);
  const datos = dos(
    i => `Por ejemplo, de ${X(x1, i)} a ${X(x2, i)} es el doble, y se pasa de ${Y(y1, i)} a ${Y(y2, i)}`,
    i => `For example, from ${X(x1, i)} to ${X(x2, i)} is double, and it goes from ${Y(y1, i)} to ${Y(y2, i)}`);
  const conclusion = {
    directa: par('también el doble. Es directa.', 'also double. It is direct.'),
    inversa: par('la mitad. Es inversa.', 'half. It is inverse.'),
    ninguna: par('que no es ni el doble ni la mitad. No es ninguna de las dos.', 'which is neither double nor half. It is neither of them.'),
  }[clase];
  const porque = {
    directa: dos(i => `Si fuera directa, con ${X(x2, i)} serían ${Y(2 * y1, i)}, el doble que con ${X(x1, i)}. Pero son ${Y(y2, i)}.`,
      i => `If it were direct, ${X(x2, i)} would go with ${Y(2 * y1, i)}, double the value for ${X(x1, i)}. But it is ${Y(y2, i)}.`),
    inversa: dos(i => `Si fuera inversa, con ${X(x2, i)} serían ${Y(F(y1, 2), i)}, la mitad que con ${X(x1, i)}. Pero son ${Y(y2, i)}.`,
      i => `If it were inverse, ${X(x2, i)} would go with ${Y(F(y1, 2), i)}, half the value for ${X(x1, i)}. But it is ${Y(y2, i)}.`),
    ninguna: clase === 'directa'
      ? par('Sí hay proporcionalidad: al doble de una le corresponde el doble de la otra.', 'There is proportion here: double one and the other is also double.')
      : par('Sí hay proporcionalidad: al doble de una le corresponde la mitad de la otra.', 'There is proportion here: double one and the other is half.'),
  };
  return pregunta(rng, {
    enunciado: par(`${s.cond.es} ¿Qué proporcionalidad hay entre ${s.x.es} y ${s.y.es}?`,
      `${s.cond.en} What kind of proportion is there between ${s.x.en} and ${s.y.en}?`),
    buena: CLASE[clase],
    falsas: Object.keys(CLASE).filter(k => k !== clase).map(k => falsa(CLASE[k], `${clase}-por-${k}`, porque[k])),
    solucion: par(`${datos.es}, ${conclusion.es}`, `${datos.en}, ${conclusion.en}`),
    fijas: true, orden: Object.values(CLASE),
  });
}

// ─── 2. Directa con números amables ──────────────────────────────────────────────────────────────

export const COMPRAS = [
  { es: ['cuaderno', 'cuadernos iguales'], en: ['notebook', 'identical notebooks'], precio: [2, 4] },
  { es: ['rotulador', 'rotuladores iguales'], en: ['felt-tip pen (rotulador)', 'identical felt-tip pens (rotuladores)'], precio: [2, 3] },
  { es: ['helado', 'helados iguales'], en: ['ice cream', 'identical ice creams'], precio: [2, 3] },
  { es: ['entrada de cine', 'entradas de cine iguales'], en: ['cinema ticket', 'identical cinema tickets'], precio: [5, 9] },
  { es: ['kilo de naranjas', 'kilos de naranjas'], en: ['kilo of oranges', 'kilos of oranges'], precio: [2, 3] },
  { es: ['kilo de fresas', 'kilos de fresas'], en: ['kilo of strawberries (fresas)', 'kilos of strawberries (fresas)'], precio: [3, 6] },
];

function directa(rng) {
  const k = rng.elegir(COMPRAS), u = rng.entero(...k.precio);
  const a = rng.entero(2, 5), c = rng.elegir([2, 3, 4, 5, 6, 7, 8, 10].filter(v => v % a !== 0));
  return preguntaNumero({
    enunciado: dos(i => `${a} ${k.es[1]} cuestan ${E(a * u, i)}. ¿Cuántos euros cuestan ${c}?`,
      i => `${a} ${k.en[1]} cost ${E(a * u, i)}. How many euros do ${c} cost?`),
    respuesta: c * u,
    solucion: dos(i => `Primero, lo que cuesta 1 ${k.es[0]}: ${E(a * u, i)} : ${a} = ${E(u, i)}. Después, ${c} · ${E(u, i)} = ${E(c * u, i)}.`,
      i => `First, the price of 1 ${k.en[0]}: ${E(a * u, i)} : ${a} = ${E(u, i)}. Then, ${c} · ${E(u, i)} = ${E(c * u, i)}.`),
  });
}

// ─── 3. Inversa con números amables ──────────────────────────────────────────────────────────────

const DIAS = { es: ['día', 'días'], en: ['day', 'days'] }, HORAS = { es: ['hora', 'horas'], en: ['hour', 'hours'] };
/** `n`: cuántos hay (2-12); `t`: cotas del tiempo del dato y de la respuesta. */
export const TRABAJOS = [
  { id: 'pintores', u: DIAS, t: [2, 30], quien: par('pintores', 'painters'), uno: par('un solo pintor', 'only one painter'),
    es: (a, t, c) => `${a} pintores tardan ${t} en pintar un edificio. Al mismo ritmo, ¿cuánto tardan ${c} pintores?`,
    en: (a, t, c) => `${a} painters take ${t} to paint a building. At the same rate (al mismo ritmo), how long do ${c} painters take?` },
  { id: 'grifos', u: HORAS, t: [2, 24], quien: par('grifos', 'taps'), uno: par('un solo grifo', 'only one tap'),
    es: (a, t, c) => `${a} grifos iguales tardan ${t} en llenar un depósito. ¿Cuánto tardan ${c} de esos grifos?`,
    en: (a, t, c) => `${a} identical taps (grifos) take ${t} to fill a tank. How long do ${c} of those taps take?` },
  { id: 'maquinas', u: HORAS, t: [2, 24], quien: par('máquinas', 'machines'), uno: par('una sola máquina', 'only one machine'),
    es: (a, t, c) => `${a} máquinas iguales tardan ${t} en hacer un pedido. ¿Cuánto tardan ${c} de esas máquinas?`,
    en: (a, t, c) => `${a} identical machines take ${t} to make an order (pedido). How long do ${c} of those machines take?` },
  { id: 'caballos', u: DIAS, t: [2, 30], quien: par('caballos', 'horses'), uno: par('un solo caballo', 'only one horse'), dura: true,
    es: (a, t, c) => `El pienso de una granja dura ${t} para ${a} caballos. Si todos comen lo mismo, ¿cuánto dura para ${c} caballos?`,
    en: (a, t, c) => `The feed (pienso) on a farm lasts ${t} for ${a} horses. If they all eat the same, how long does it last for ${c} horses?` },
];

function inversa(rng) {
  const k = rng.elegir(TRABAJOS);
  let a, c, t, x;
  // Que ningún error dé la respuesta buena (2 grifos, 4 horas → 4 grifos: 4 − 2 = 2, y son 2 horas).
  const coincide = () => t + a - c === x || t + c - a === x || t * c / a === a * t;
  do {
    a = rng.entero(2, 12); c = rng.elegir([2 * a, 3 * a, a / 2, a / 3]); t = rng.entero(...k.t); x = a * t / c;
  } while (!Number.isInteger(c) || c < 2 || c > 12 || !Number.isInteger(x) || x < k.t[0] || x > k.t[1] || !Number.isInteger(t * c / a) || a * t > 120 || coincide());
  const T = (v, i) => `${v} ${k.u[i][v === 1 ? 0 : 1]}`;
  const mas = c > a, dir = t * c / a, suma = t + c - a, resta = t + a - c;
  const sentido = k.dura
    ? par(`con ${mas ? 'más' : 'menos'} caballos, el pienso dura ${mas ? 'menos' : 'más'} tiempo`, `with ${mas ? 'more' : 'fewer'} horses, the feed lasts ${mas ? 'less' : 'more'} time`)
    : par(`con ${mas ? 'más' : 'menos'} ${k.quien.es} se tarda ${mas ? 'menos' : 'más'}`, `with ${mas ? 'more' : 'fewer'} ${k.quien.en} it takes ${mas ? 'less' : 'more'} time`);
  const total = k.dura ? par(`lo que duraría el pienso para ${k.uno.es}`, `how long the feed would last for ${k.uno.en}`)
    : par(`lo que tardaría ${k.uno.es}`, `the time ${k.uno.en} would take`);
  const falsas = [
    falsa(igual(i => T(dir, i)), 'directa-en-inversa', par(`Lo has hecho como si fuera directa. Es al revés: ${sentido.es}.`, `You worked it out as direct proportion. It is the other way round: ${sentido.en}.`)),
    falsa(igual(i => T(a * t, i)), 'contestar-otra-cosa', par(`${a} · ${t} = ${a * t} es ${total.es}. Falta dividir entre ${c}.`, `${a} · ${t} = ${a * t} is ${total.en}. You still have to divide by ${c}.`)),
  ];
  if (resta > 0) falsas.push(falsa(igual(i => T(resta, i)), 'razonar-sumando', par(`Has ${mas ? 'restado' : 'sumado'} ${Math.abs(a - c)}, la diferencia entre ${a} y ${c}. Aquí se multiplica y se divide.`, `You ${mas ? 'subtracted' : 'added'} ${Math.abs(a - c)}, the difference between ${a} and ${c}. Here you multiply and divide.`)));
  else falsas.push(falsa(igual(i => T(suma, i)), 'razonar-sumando', par(`Has sumado ${c - a}, la diferencia entre ${a} y ${c}. Aquí se multiplica y se divide.`, `You added ${c - a}, the difference between ${a} and ${c}. Here you multiply and divide.`)));
  return pregunta(rng, {
    enunciado: dos(i => k.es(a, T(t, i), c), i => k.en(a, T(t, i), c)),
    buena: igual(i => T(x, i)),
    falsas,
    solucion: dos(i => `Es inversa: ${sentido.es}. El producto es siempre el mismo: ${a} · ${t} = ${a * t}, y ${a * t} : ${c} = ${x}. Son ${T(x, i)}.`,
      i => `It is inverse: ${sentido.en}. The product is always the same: ${a} · ${t} = ${a * t}, and ${a * t} : ${c} = ${x}. The answer is ${T(x, i)}.`),
  });
}

// ─── 4. El 10, el 20, el 25 y el 50 % de cabeza ──────────────────────────────────────────────────

const ENTRE = { 10: 10, 20: 5, 25: 4, 50: 2 };
const parteDe = { 10: par('la décima parte', 'one tenth'), 20: par('la quinta parte', 'one fifth'), 25: par('la cuarta parte', 'one quarter'), 50: par('la mitad', 'half') };
const CANTIDADES = {
  10: [20, 30, 40, 50, 60, 70, 80, 90, 120, 150, 200, 300],
  20: [10, 15, 30, 35, 40, 45, 50, 60, 80, 150, 200],
  25: [8, 12, 16, 20, 24, 28, 32, 36, 40, 60, 80, 120, 200],
  50: [12, 18, 24, 30, 36, 40, 60, 70, 80, 90, 120, 200],
};

function porcentaje(rng) {
  const p = rng.elegir([10, 20, 25, 50]), c = rng.elegir(CANTIDADES[p]), d = ENTRE[p], r = c / d;
  const falsas = [
    falsa(igual(i => N(F(c, p), i)), 'dividir-entre-el-porcentaje', dos(i => `Has dividido entre ${p}. El ${P(p, i)} es ${parteDe[p].es}, así que se divide entre ${d}.`, i => `You divided by ${p}. ${P(p, i)} is ${parteDe[p].en}, so you divide by ${d}.`)),
    falsa(igual(i => N(p * c, i)), 'porcentaje-sin-dividir', dos(i => `Has multiplicado ${p} · ${c}, pero falta dividir entre 100: el ${P(p, i)} es ${p} de cada 100.`, i => `You multiplied ${p} · ${c}, but you still have to divide by 100: ${P(p, i)} is ${p} out of every 100.`)),
    falsa(igual(i => N(F(c, 10 * d), i)), 'porcentaje-entre-mil', dos(i => `Has dividido de más: ${parteDe[p].es} de ${c} es ${c} : ${d} = ${r}.`, i => `You divided too many times: ${parteDe[p].en} of ${c} is ${c} : ${d} = ${r}.`)),
  ];
  if (c > p) falsas.push(falsa(igual(i => N(c - p, i)), 'restar-el-porcentaje-como-numero', dos(i => `Has restado ${c} − ${p}. El ${P(p, i)} de ${c} es una parte de ${c}: ${parteDe[p].es}.`, i => `You subtracted ${c} − ${p}. ${P(p, i)} of ${c} is a part of ${c}: ${parteDe[p].en}.`)));
  return pregunta(rng, {
    enunciado: par('Calcula de cabeza:', 'Work it out in your head:'),
    cuenta: dos(i => `el ${P(p, i)} de ${c}`, i => `${P(p, i)} of ${c}`),
    buena: `${r}`,
    falsas,
    solucion: dos(i => `El ${P(p, i)} es ${parteDe[p].es}: se divide entre ${d}. ${c} : ${d} = ${r}.`, i => `${P(p, i)} is ${parteDe[p].en}: you divide by ${d}. ${c} : ${d} = ${r}.`),
  });
}

// ─── 5. Porcentaje, decimal y fracción ───────────────────────────────────────────────────────────

const FRACCIONES = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10]];

function escrituras(rng) {
  const forma = rng.elegir(['a-decimal', 'a-porcentaje', 'fraccion']);
  if (forma === 'fraccion') {
    const [n, d] = rng.elegir(FRACCIONES), p = 100 * n / d;
    const cien = par(`Esta fracción es ${p} de cada 100.`, `This fraction is ${p} out of every 100.`);
    const f = htmlRaya(n, d);
    return pregunta(rng, {
      enunciado: par('¿Qué porcentaje es esta fracción?', 'What percentage is this fraction?'),
      cuenta: f,
      buena: igual(i => P(p, i)),
      falsas: [
        falsa(igual(i => P(d, i)), 'denominador-como-porcentaje', par(`El denominador, ${d}, no es el porcentaje. ${cien.es}`, `The denominator, ${d}, is not the percentage. ${cien.en}`)),
        falsa(igual(i => P(F(n, d), i)), 'fraccion-sin-pasar-a-porcentaje', dos(i => `${n} : ${d} = ${N(F(n, d), i)}, pero para tener el porcentaje falta multiplicar por 100.`, i => `${n} : ${d} = ${N(F(n, d), i)}, but you still have to multiply by 100 to get the percentage.`)),
        ...(d < 10 ? [falsa(igual(i => P(10 * n + d, i)), 'cifras-pegadas', par(`Has juntado el ${n} y el ${d}. ${cien.es}`, `You put the ${n} and the ${d} together. ${cien.en}`))]
          : [falsa(igual(i => P(n, i)), 'numerador-como-porcentaje', par(`Es ${n} de cada 10, no de cada 100. ${cien.es}`, `It is ${n} out of 10, not out of 100. ${cien.en}`))]),
      ],
      solucion: dos(i => `Se busca la fracción equivalente con denominador 100: ${n} · ${100 / d} = ${p} y ${d} · ${100 / d} = 100. Es el ${P(p, i)}.`,
        i => `Find the equivalent fraction with denominator 100: ${n} · ${100 / d} = ${p} and ${d} · ${100 / d} = 100. It is ${P(p, i)}.`),
    });
  }
  // Los de una cifra son los que más se fallan (el 5 % no es 0,5): salen más de la mitad de las veces.
  const p = rng.azar() < 0.6 ? rng.entero(1, 9) : rng.elegir([10, 12, 15, 20, 30, 35, 40, 45, 60, 70, 80, 90]);
  const x = F(p, 100);
  if (forma === 'a-decimal') {
    const bien = igual(i => `${p} : 100 = ${N(x, i)}`);
    return pregunta(rng, {
      enunciado: dos(i => `¿Qué número decimal es el ${P(p, i)}?`, i => `Which decimal number is ${P(p, i)}?`),
      buena: igual(i => N(x, i)),
      falsas: [
        falsa(igual(i => N(F(p, 10), i)), 'porcentaje-entre-diez', par(`Has dividido entre 10. Un porcentaje es «de cada 100»: ${bien.es}.`, `You divided by 10. Per cent means “out of every 100”: ${bien.en}.`)),
        falsa(igual(i => N(F(p, 1000), i)), 'porcentaje-entre-mil', par(`Has dividido entre 1000. Un porcentaje es «de cada 100»: ${bien.es}.`, `You divided by 1000. Per cent means “out of every 100”: ${bien.en}.`)),
        falsa(`${p}`, 'porcentaje-sin-dividir', dos(i => `Has quitado el signo %, y ${p} es mucho más que el ${P(p, i)}. Falta dividir: ${bien.es}.`, i => `You took away the % sign, and ${p} is much more than ${P(p, i)}. You still have to divide: ${bien.en}.`)),
      ],
      solucion: dos(i => `El ${P(p, i)} es ${p} de cada 100. Se divide entre 100: ${bien.es}.`, i => `${P(p, i)} is ${p} out of every 100. Divide by 100: ${bien.en}.`),
    });
  }
  const bien = igual(i => `${N(x, i)} · 100 = ${p}`);
  return pregunta(rng, {
    enunciado: dos(i => `¿Qué porcentaje es ${N(x, i)}?`, i => `What percentage is ${N(x, i)}?`),
    buena: igual(i => P(p, i)),
    falsas: [
      falsa(igual(i => P(10 * p, i)), 'coma-de-mas', dos(i => `Te has pasado un lugar con la coma: ${bien.es}, así que es el ${P(p, i)}.`, i => `You moved the decimal point one place too many: ${bien.en}, so it is ${P(p, i)}.`)),
      falsa(igual(i => P(F(p, 10), i)), 'coma-de-menos', dos(i => `Has multiplicado por 10, y hay que multiplicar por 100: ${bien.es}.`, i => `You multiplied by 10, but you have to multiply by 100: ${bien.en}.`)),
      falsa(igual(i => P(x, i)), 'fraccion-sin-pasar-a-porcentaje', par(`Has puesto el signo % sin cambiar el número. Falta multiplicar por 100: ${bien.es}.`, `You wrote the % sign without changing the number. You still have to multiply by 100: ${bien.en}.`)),
    ],
    solucion: dos(i => `Para pasar un decimal a porcentaje se multiplica por 100: ${bien.es}. Es el ${P(p, i)}.`, i => `To change a decimal into a percentage, multiply by 100: ${bien.en}. It is ${P(p, i)}.`),
  });
}

// ─── 6. El precio después de una rebaja ──────────────────────────────────────────────────────────

/** `precio`: cotas en euros. `reb`: rebajado, rebajada, rebajadas… y el verbo en singular o plural. */
export const PRENDAS = [
  { es: 'Una camiseta', en: 'A T-shirt', reb: 'está rebajada', precio: [10, 30] },
  { es: 'Una sudadera', en: 'A sweatshirt', reb: 'está rebajada', precio: [20, 60] },
  { es: 'Una mochila', en: 'A backpack', reb: 'está rebajada', precio: [20, 60] },
  { es: 'Un balón', en: 'A ball', reb: 'está rebajado', precio: [10, 40] },
  { es: 'Un juego de mesa', en: 'A board game', reb: 'está rebajado', precio: [20, 50] },
  { es: 'Unas zapatillas', en: 'A pair of trainers (zapatillas)', reb: 'están rebajadas', pl: true, precio: [40, 90] },
];

function descuento(rng) {
  const k = rng.elegir(PRENDAS), p = rng.elegir([10, 20, 25]);
  const c = rng.elegir([10, 20, 30, 40, 50, 60, 70, 80, 90].filter(v => v >= k.precio[0] && v <= k.precio[1] && (p !== 25 || v % 20 === 0)));
  const d = c * p / 100, f = c - d;
  const falsas = [
    falsa(igual(i => E(d, i)), 'descuento-por-precio-final', dos(i => `${E(d, i)} es lo que te descuentan. Falta restarlo: ${E(c, i)} − ${E(d, i)} = ${E(f, i)}.`, i => `${E(d, i)} is the discount. You still have to subtract it: ${E(c, i)} − ${E(d, i)} = ${E(f, i)}.`)),
    falsa(igual(i => E(c + d, i)), 'aumento-por-descuento', dos(i => `Has sumado ${E(d, i)}. Es una rebaja: se resta y pagas menos de ${E(c, i)}.`, i => `You added ${E(d, i)}. It is a reduction (rebaja): you subtract it and pay less than ${E(c, i)}.`)),
  ];
  if (c > p) falsas.push(falsa(igual(i => E(c - p, i)), 'restar-el-porcentaje-como-numero', dos(i => `Has restado ${p} euros, pero el descuento es el ${P(p, i)} de ${E(c, i)}, que son ${E(d, i)}.`, i => `You took off ${p} euros, but the discount is ${P(p, i)} of ${E(c, i)}, which is ${E(d, i)}.`)));
  return pregunta(rng, {
    enunciado: dos(i => `${k.es} ${k.pl ? 'cuestan' : 'cuesta'} ${E(c, i)} y ${k.reb} un ${P(p, i)}. ¿Cuánto pagas?`,
      i => `${k.en} costs ${E(c, i)} and there is a ${P(p, i)} discount (descuento). How much do you pay?`),
    buena: igual(i => E(f, i)),
    falsas,
    solucion: dos(i => `El descuento es el ${P(p, i)} de ${E(c, i)}: ${E(d, i)}. Pagas ${E(c, i)} − ${E(d, i)} = ${E(f, i)}.`,
      i => `The discount is ${P(p, i)} of ${E(c, i)}: ${E(d, i)}. You pay ${E(c, i)} − ${E(d, i)} = ${E(f, i)}.`),
  });
}

// ─── 7. El total, conocidos la parte y el porcentaje ─────────────────────────────────────────────

const vecesParte = { 10: 10, 20: 5, 25: 4, 50: 2 };

function total(rng) {
  const p = rng.elegir([10, 20, 25, 50]), a = rng.elegir([2, 3, 4, 6, 7, 8, 9, 10, 12]), v = vecesParte[p], T = a * v;
  return pregunta(rng, {
    enunciado: dos(i => `El ${P(p, i)} de un número es ${a}. ¿Cuál es ese número?`, i => `${P(p, i)} of a number is ${a}. What is the number?`),
    buena: `${T}`,
    falsas: [
      falsa(igual(i => N(F(a * p, 100), i)), 'porcentaje-del-dato', dos(i => `Has calculado el ${P(p, i)} de ${a}, pero ${a} ya es la parte: el número que buscas es mayor que ${a}.`, i => `You worked out ${P(p, i)} of ${a}, but ${a} is already the part: the number you want is greater than ${a}.`)),
      falsa(`${a + p}`, 'sumar-el-porcentaje-como-numero', dos(i => `Has sumado ${a} + ${p}. El ${P(p, i)} es ${parteDe[p].es}, así que el número es ${v} veces ${a}.`, i => `You added ${a} + ${p}. ${P(p, i)} is ${parteDe[p].en}, so the number is ${v} times ${a}.`)),
      falsa(`${a * p}`, 'multiplicar-por-el-porcentaje', dos(i => `Has multiplicado ${a} · ${p}. En el 100 % el ${P(p, i)} cabe ${v} veces, así que se multiplica por ${v}.`, i => `You multiplied ${a} · ${p}. ${P(p, i)} fits ${v} times into 100%, so you multiply by ${v}.`)),
    ],
    solucion: dos(i => `El ${P(p, i)} es ${parteDe[p].es} del número, y esa parte es ${a}. El número es ${v} · ${a} = ${T}.`,
      i => `${P(p, i)} is ${parteDe[p].en} of the number, and that part is ${a}. The number is ${v} · ${a} = ${T}.`),
  });
}

// ─── 8. Subir y bajar el mismo tanto por ciento ──────────────────────────────────────────────────

export const CAROS = [
  { es: 'Una bici', en: 'A bike', precio: [1, 5] },
  { es: 'Un móvil', en: 'A phone', precio: [1, 6] },
  { es: 'Una consola', en: 'A games console', precio: [2, 5] },
  { es: 'Una tableta', en: 'A tablet', precio: [1, 5] },
];

function subeYBaja(rng) {
  const k = rng.elegir(CAROS), c = 100 * rng.entero(...k.precio), p = rng.elegir([10, 20]), sube = rng.azar() < 0.6;
  const medio = sube ? c + c * p / 100 : c - c * p / 100, cambio = medio * p / 100, fin = sube ? medio - cambio : medio + cambio;
  const dice = rng.azar() < 0.5 ? 'menos' : rng.elegir(['igual', 'igual', 'mas']);
  const frase = { menos: par('cuesta menos que al principio', 'it costs less than at the start'), igual: par('cuesta lo mismo que al principio', 'it costs the same as at the start'), mas: par('cuesta más que al principio', 'it costs more than at the start') }[dice];
  return verdaderoFalso(rng, {
    enunciado: dos(
      i => `${k.es} cuesta ${E(c, i)}. Primero ${sube ? 'sube' : 'baja'} un ${P(p, i)} y después ${sube ? 'baja' : 'sube'} un ${P(p, i)}. Al final ${frase.es}.`,
      i => `${k.en} costs ${E(c, i)}. First the price goes ${sube ? 'up' : 'down'} by ${P(p, i)} and then it goes ${sube ? 'down' : 'up'} by ${P(p, i)}. In the end ${frase.en}.`),
    verdad: dice === 'menos', error: dice === 'mas' ? 'sube-y-baja-queda-mas-caro' : 'sube-y-baja-se-queda-igual',
    solucion: dos(
      i => `Primero ${sube ? 'sube' : 'baja'} a ${E(medio, i)}. El segundo ${P(p, i)} se calcula sobre ${E(medio, i)} y son ${E(cambio, i)}, no ${E(c * p / 100, i)}. Al final cuesta ${E(fin, i)}: menos que al principio.`,
      i => `First it goes ${sube ? 'up' : 'down'} to ${E(medio, i)}. The second ${P(p, i)} is worked out on ${E(medio, i)} and it is ${E(cambio, i)}, not ${E(c * p / 100, i)}. In the end it costs ${E(fin, i)}: less than at the start.`),
  });
}

// ─── 9. ¿Qué porcentaje es? ──────────────────────────────────────────────────────────────────────

/** `pct`: cotas creíbles del porcentaje; `totales`: los tamaños posibles. */
export const GRUPOS = [
  { id: 'gafas', totales: [20, 25], pct: [10, 50],
    es: (a, T) => `En una clase de ${T} alumnos, ${a} llevan gafas. ¿Qué porcentaje de la clase lleva gafas?`,
    en: (a, T) => `In a class of ${T} students, ${a} wear glasses. What percentage of the class wear glasses?` },
  { id: 'test', totales: [10, 20, 25, 50], pct: [40, 95],
    es: (a, T) => `Un test tiene ${T} preguntas y aciertas ${a}. ¿Qué porcentaje de las preguntas aciertas?`,
    en: (a, T) => `A test has ${T} questions and you get ${a} right (aciertas). What percentage do you get right?` },
  { id: 'tiros', totales: [10, 20, 25, 50], pct: [30, 90],
    es: (a, T) => `Una jugadora de baloncesto lanza ${T} tiros libres y mete ${a}. ¿Qué porcentaje mete?`,
    en: (a, T) => `A basketball player takes ${T} free throws and scores ${a} of them. What percentage does she score?` },
  { id: 'caramelos', totales: [10, 20, 25, 50], pct: [10, 80],
    es: (a, T) => `En una bolsa hay ${T} caramelos y ${a} son de fresa. ¿Qué porcentaje son de fresa?`,
    en: (a, T) => `There are ${T} sweets in a bag and ${a} are strawberry (de fresa). What percentage are strawberry?` },
];

function quePorcentaje(rng) {
  const k = rng.elegir(GRUPOS), T = rng.elegir(k.totales), v = 100 / T;
  const p = rng.elegir([10, 20, 30, 40, 50, 60, 70, 80, 90, 25, 75].filter(q => q >= k.pct[0] && q <= k.pct[1] && Number.isInteger(q * T / 100) && q * T / 100 >= 2));
  const a = p * T / 100;
  const bien = igual(i => `${a} · ${v} = ${p} de cada 100`);
  const falsas = [
    falsa(igual(i => P(a, i)), 'parte-como-porcentaje', dos(i => `Son ${a} de cada ${T}, no de cada 100: ${bien.es}, el ${P(p, i)}.`, i => `It is ${a} out of ${T}, not out of 100: ${a} · ${v} = ${p} out of 100, which is ${P(p, i)}.`)),
    falsa(igual(i => P(T - a, i)), 'resta-como-porcentaje', par(`Has restado ${T} − ${a}. Un porcentaje compara la parte con el total: ${a} de ${T}.`, `You subtracted ${T} − ${a}. A percentage compares the part with the whole: ${a} out of ${T}.`)),
    falsa(igual(i => P(100 - p, i)), 'porcentaje-del-resto', dos(i => `El ${P(100 - p, i)} son los otros ${T - a}. Preguntan por ${a} de ${T}.`, i => `${P(100 - p, i)} is the other ${T - a}. The question is about ${a} out of ${T}.`)),
  ];
  if (T % a === 0) falsas.push(falsa(igual(i => P(T / a, i)), 'porcentaje-al-reves', par(`Has dividido ${T} : ${a}, al revés. Es la parte entre el total: ${a} : ${T}.`, `You divided ${T} : ${a}, the wrong way round. It is the part divided by the whole: ${a} : ${T}.`)));
  return pregunta(rng, {
    enunciado: par(k.es(a, T), k.en(a, T)),
    buena: igual(i => P(p, i)),
    falsas,
    solucion: dos(i => `Son ${a} de ${T}. Para llegar a 100 se multiplica por ${v}: ${a} · ${v} = ${p} y ${T} · ${v} = 100. Es el ${P(p, i)}.`,
      i => `It is ${a} out of ${T}. To get to 100, multiply by ${v}: ${a} · ${v} = ${p} and ${T} · ${v} = 100. It is ${P(p, i)}.`),
  });
}

// ─── 10. Del plano a la realidad ─────────────────────────────────────────────────────────────────

/** Cada escala con los centímetros que se miden: una habitación, de 2 a 10 m; dos pueblos, de 2 a 20 km. */
export const PLANOS = [
  { tipo: 'plano', n: 50, cm: [4, 6, 8, 10, 12, 14, 16, 20] }, { tipo: 'plano', n: 100, cm: [2, 3, 4, 5, 6, 7, 8, 9, 10] }, { tipo: 'plano', n: 200, cm: [2, 3, 4, 5] },
  { tipo: 'mapa', n: 50000, cm: [4, 6, 8, 10, 12, 14, 16, 20] }, { tipo: 'mapa', n: 100000, cm: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12] }, { tipo: 'mapa', n: 200000, cm: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
];

function escala(rng) {
  const k = rng.elegir(PLANOS), c = rng.elegir(k.cm), cm = c * k.n, esc = escalaATexto(k.n);
  const u = k.tipo === 'plano' ? 'm' : 'km', salto = k.tipo === 'plano' ? 100 : 100000, r = cm / salto;
  const bien = igual(i => `${M(cm, 'cm', i)} = ${M(r, u, i)}`);
  const recuerda = igual(i => `1 ${u} = ${M(salto, 'cm', i)}`);
  const falsas = [
    falsa(igual(i => M(cm, 'm', i)), 'escala-sin-cambio-de-unidad', dos(i => `${c} · ${N(k.n, i)} = ${N(cm, i)}, pero son centímetros, no metros: ${bien.es}.`, i => `${c} · ${N(k.n, i)} = ${N(cm, i)}, but they are centimetres, not metres: ${bien.en}.`)),
    falsa(igual(i => M(10 * r, u, i)), 'salto-de-unidad-de-mas', par(`Te sobra un cero al cambiar de unidad. Recuerda: ${recuerda.es}. Entonces, ${bien.es}.`, `There is one zero too many when you change the unit. Remember: ${recuerda.en}. So ${bien.en}.`)),
  ];
  if (c !== r) falsas.push(falsa(igual(i => M(c, u, i)), 'un-centimetro-una-unidad', dos(i => `Has contado 1 ${u} por cada centímetro. Con esta escala, 1 cm son ${M(F(k.n, salto), u, i)}.`, i => `You counted 1 ${u} for every centimetre. With this scale, 1 cm is ${M(F(k.n, salto), u, i)}.`)));
  else falsas.push(falsa(igual(i => M(F(r, 10), u, i)), 'salto-de-unidad-de-menos', par(`Te falta un cero al cambiar de unidad. Recuerda: ${recuerda.es}. Entonces, ${bien.es}.`, `There is one zero missing when you change the unit. Remember: ${recuerda.en}. So ${bien.en}.`)));
  return pregunta(rng, {
    enunciado: k.tipo === 'plano'
      ? par(`En un plano a escala ${esc}, una habitación mide ${c} cm de largo. ¿Cuánto mide de largo en la realidad?`, `On a plan with a scale of ${esc}, a room is ${c} cm long. How long is it in real life?`)
      : par(`En un mapa a escala ${esc}, dos pueblos están a ${c} cm. ¿A qué distancia están en la realidad?`, `On a map with a scale of ${esc}, two villages are ${c} cm apart (separados). How far apart are they in real life?`),
    buena: igual(i => M(r, u, i)),
    falsas,
    solucion: dos(i => `Cada centímetro del ${k.tipo} son ${M(k.n, 'cm', i)} en la realidad: ${c} · ${N(k.n, i)} = ${M(cm, 'cm', i)}. Como ${recuerda.es}, son ${M(r, u, i)}.`,
      i => `Every centimetre on the ${k.tipo === 'plano' ? 'plan' : 'map'} is ${M(k.n, 'cm', i)} in real life: ${c} · ${N(k.n, i)} = ${M(cm, 'cm', i)}. Since ${recuerda.en}, the answer is ${M(r, u, i)}.`),
  });
}

// ─── 11. Cambios de unidad ───────────────────────────────────────────────────────────────────────

const NOMBRE = {
  km: par('kilómetros', 'kilometres'), m: par('metros', 'metres'), cm: par('centímetros', 'centimetres'), mm: par('milímetros', 'millimetres'),
  kg: par('kilogramos', 'kilograms'), g: par('gramos', 'grams'), L: par('litros', 'litres'), mL: par('mililitros', 'millilitres'),
};
/** [grande, pequeña, cuántas pequeñas hay en una grande]. */
const PAREJAS = [['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['kg', 'g', 1000], ['L', 'mL', 1000]];

function unidades(rng) {
  const [G, Q, k] = rng.elegir(PAREJAS), baja = rng.azar() < 0.5;
  // El número en la unidad grande, en décimas (o en centésimas de 25 en 25, solo si k ≥ 100).
  const grande = k >= 100 && rng.azar() < 0.3 ? F(25 * rng.elegir([1, 3, 5, 7, 9]), 100) : F(rng.elegir([2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 18, 24, 25, 32, 35, 45]), 10);
  const chica = grande.multiplicar(k).simplificar();
  const [x, de, r, a] = baja ? [grande, G, chica, Q] : [chica, Q, grande, G];
  const regla = igual(i => `1 ${G} = ${M(k, Q, i)}`);
  const cuenta = igual(i => `${N(x, i)} ${baja ? '·' : ':'} ${k} = ${N(r, i)}`);
  return pregunta(rng, {
    enunciado: dos(i => `Pasa ${M(x, de, i)} a ${NOMBRE[a].es}.`, i => `Change ${M(x, de, i)} to ${NOMBRE[a].en}.`),
    buena: igual(i => M(r, a, i)),
    falsas: [
      falsa(igual(i => M(r.multiplicar(10).simplificar(), a, i)), 'salto-de-unidad-de-mas', par(`Te has pasado un lugar con la coma. Como ${regla.es}, la cuenta es ${cuenta.es}.`, `You moved the decimal point to the wrong place: the number is 10 times too big. Since ${regla.en}, the calculation is ${cuenta.en}.`)),
      falsa(igual(i => M(r.dividir(10).simplificar(), a, i)), 'salto-de-unidad-de-menos', par(`El número es 10 veces más pequeño de lo que toca. Como ${regla.es}, la cuenta es ${cuenta.es}.`, `The number is 10 times too small. Since ${regla.en}, the calculation is ${cuenta.en}.`)),
      falsa(igual(i => M((baja ? x.dividir(k) : x.multiplicar(k)).simplificar(), a, i)), 'subir-por-bajar',
        par(`Has ${baja ? 'dividido' : 'multiplicado'}, y es al revés: de ${de} a ${a} se ${baja ? `multiplica por ${k}` : `divide entre ${k}`}, porque ${regla.es}.`,
          `You ${baja ? 'divided' : 'multiplied'}, but it is the other way round: from ${de} to ${a} you ${baja ? 'multiply' : 'divide'} by ${k}, because ${regla.en}.`)),
    ],
    solucion: dos(i => `Como ${regla.es}, para pasar de ${de} a ${a} se ${baja ? `multiplica por ${k}` : `divide entre ${k}`}: ${cuenta.es}. Son ${M(r, a, i)}.`,
      i => `Since ${regla.en}, to change from ${de} to ${a} you ${baja ? 'multiply' : 'divide'} by ${k}: ${cuenta.en}. The answer is ${M(r, a, i)}.`),
  });
}

// ─── 12. Horas con decimales y minutos ───────────────────────────────────────────────────────────

const CUARTOS = [
  { cent: 25, min: 15, es: 'un cuarto de hora', en: 'a quarter of an hour' },
  { cent: 50, min: 30, es: 'media hora', en: 'half an hour' },
  { cent: 75, min: 45, es: 'tres cuartos de hora', en: 'three quarters of an hour' },
];
const hm = (h, m) => `${h} h ${m} min`;

function horas(rng) {
  const h = rng.entero(1, 4), q = rng.elegir(CUARTOS), otro = rng.elegir(CUARTOS.filter(c => c !== q));
  const x = F(100 * h + q.cent, 100), parte = F(q.cent, 100), xOtro = F(100 * h + otro.cent, 100);
  const forma = rng.elegir(['a-h-min', 'a-min', 'a-horas']);
  const clave = dos(i => `${M(parte, 'h', i)} es ${q.es}, ${q.min} min`, i => `${M(parte, 'h', i)} is ${q.en}, ${q.min} min`);
  const noCien = dos(i => `Una hora tiene 60 minutos, no 100: ${clave.es}.`, i => `An hour has 60 minutes, not 100: ${clave.en}.`);
  const delOtro = dos(i => `${hm(h, otro.min)} son ${M(xOtro, 'h', i)}. Aquí, ${clave.es}.`, i => `${hm(h, otro.min)} is ${M(xOtro, 'h', i)}. Here, ${clave.en}.`);
  if (forma === 'a-h-min') {
    return pregunta(rng, {
      enunciado: dos(i => `¿Cuántas horas y minutos son ${M(x, 'h', i)}?`, i => `How many hours and minutes is ${M(x, 'h', i)}?`),
      buena: hm(h, q.min),
      falsas: [
        falsa(hm(h, q.cent), 'hora-decimal-como-minutos', noCien),
        falsa(hm(h, otro.min), 'otro-cuarto-de-hora', delOtro),
        ...(q.cent === 50 ? [falsa(hm(h, 5), 'cifra-decimal-como-minutos', par(`El 5 de los decimales no son 5 minutos: ${clave.es}.`, `The 5 after the point is not 5 minutes: ${clave.en}.`))] : []),
      ],
      solucion: dos(i => `${clave.es[0].toUpperCase()}${clave.es.slice(1)}. Entonces, ${M(x, 'h', i)} son ${hm(h, q.min)}.`, i => `${clave.en}. So ${M(x, 'h', i)} is ${hm(h, q.min)}.`),
    });
  }
  if (forma === 'a-min') {
    const r = 60 * h + q.min;
    return pregunta(rng, {
      enunciado: dos(i => `¿Cuántos minutos son ${M(x, 'h', i)}?`, i => `How many minutes is ${M(x, 'h', i)}?`),
      buena: `${r} min`,
      falsas: [
        falsa(`${100 * h + q.cent} min`, 'cien-en-vez-de-sesenta', par(`Has multiplicado por 100. ${noCien.es}`, `You multiplied by 100. ${noCien.en}`)),
        falsa(`${60 * h + q.cent} min`, 'hora-decimal-como-minutos', dos(i => `Has contado ${N(parte, i)} como ${q.cent} minutos, pero ${clave.es}.`, i => `You counted ${N(parte, i)} as ${q.cent} minutes, but ${clave.en}.`)),
        falsa(`${60 * h + otro.min} min`, 'otro-cuarto-de-hora', delOtro),
      ],
      solucion: par(`${h} h ${h === 1 ? 'es' : 'son'} ${60 * h} min y ${clave.es}. En total, ${60 * h} + ${q.min} = ${r} min.`, `${h} h is ${60 * h} min and ${clave.en}. In total, ${60 * h} + ${q.min} = ${r} min.`),
    });
  }
  return pregunta(rng, {
    enunciado: par(`¿Cuántas horas, con decimales, son ${hm(h, q.min)}?`, `How many hours, as a decimal, is ${hm(h, q.min)}?`),
    buena: igual(i => M(x, 'h', i)),
    falsas: [
      falsa(igual(i => `${numeroATexto(F(100 * h + q.min, 100), i, { cifras: 2 })} h`), 'minutos-como-hora-decimal', par(`Has puesto los ${q.min} minutos detrás de la coma. ${noCien.es}`, `You put the ${q.min} minutes after the decimal point. ${noCien.en}`)),
      falsa(igual(i => M(xOtro, 'h', i)), 'otro-cuarto-de-hora', delOtro),
      falsa(`${60 * h + q.min} h`, 'contestar-otra-cosa', dos(i => `${60 * h + q.min} son los minutos, no las horas. En horas, ${clave.es}.`, i => `${60 * h + q.min} is the number of minutes, not hours. In hours, ${clave.en}.`)),
    ],
    solucion: dos(i => `${q.min} min son ${q.es}: ${q.min} : 60 = ${N(parte, i)}. Entonces, ${hm(h, q.min)} son ${M(x, 'h', i)}.`, i => `${q.min} min is ${q.en}: ${q.min} : 60 = ${N(parte, i)}. So ${hm(h, q.min)} is ${M(x, 'h', i)}.`),
  });
}

// ─── 13. De «por cada 2 hay 3» a la fracción del total ───────────────────────────────────────────

const RAZONES = Array.from({ length: 6 }, (_, i) => i + 2).flatMap(a => [2, 3, 4, 5, 6, 7].map(b => [a, b])).filter(([a, b]) => a !== b && a + b <= 10 && mcd(a, b) === 1);
const MEZCLAS = [
  { de: par('de la clase', 'of the class'), que: par('la clase', 'the class'), a: par('chicos', 'boys'), b: par('chicas', 'girls'), donde: par('En una clase', 'In a class') },
  { de: par('de la clase', 'of the class'), que: par('la clase', 'the class'), a: par('chicas', 'girls'), b: par('chicos', 'boys'), donde: par('En una clase', 'In a class') },
  { de: par('de las canicas', 'of the marbles'), que: par('las canicas', 'the marbles'), a: par('canicas rojas', 'red marbles'), b: par('azules', 'blue ones'), otra: par('azules', 'blue'), dice: par('rojas', 'red'), donde: par('En una bolsa solo hay canicas rojas y azules:', 'A bag only has red and blue marbles (canicas):') },
  { de: par('de los globos', 'of the balloons'), que: par('los globos', 'the balloons'), a: par('globos blancos', 'white balloons'), b: par('verdes', 'green ones'), otra: par('verdes', 'green'), dice: par('blancos', 'white'), donde: par('En una fiesta solo hay globos blancos y verdes:', 'At a party there are only white and green balloons (globos):') },
];

function parteTodo(rng) {
  const k = rng.elegir(MEZCLAS), [a, b] = rng.elegir(RAZONES), s = a + b;
  const A = k.dice ?? k.a, B = k.otra ?? k.b, coma = k.dice ? '' : ',';
  return pregunta(rng, {
    enunciado: par(`${k.donde.es}${coma} por cada ${a} ${k.a.es} hay ${b} ${k.b.es}. ¿Qué fracción ${k.de.es} son ${A.es}?`,
      `${k.donde.en}${coma} for every ${a} ${k.a.en} there are ${b} ${k.b.en}. What fraction ${k.de.en} are ${A.en}?`),
    buena: htmlRaya(a, s),
    falsas: [
      falsa(htmlRaya(a, b), 'parte-parte-como-parte-todo', par(`${a} y ${b} comparan ${A.es} con ${B.es}. El total son ${a} + ${b} = ${s} partes.`, `${a} and ${b} compare ${A.en} with ${B.en}. The whole is ${a} + ${b} = ${s} parts.`)),
      falsa(htmlRaya(b, s), 'la-otra-parte', par(`Esa es la fracción de ${B.es}: ${b} de cada ${s}. Preguntan por ${A.es}.`, `That is the fraction for ${B.en}: ${b} out of ${s}. The question is about ${A.en}.`)),
      falsa(htmlRaya(b, a), 'invertir-razon', par(`${b} y ${a} comparan ${B.es} con ${A.es}. El total son ${a} + ${b} = ${s} partes.`, `${b} and ${a} compare ${B.en} with ${A.en}. The whole is ${a} + ${b} = ${s} parts.`)),
    ],
    solucion: par(`El total son ${a} + ${b} = ${s} partes. De cada ${s}, ${a} son ${A.es}: ${htmlRaya(a, s)}.`, `The whole is ${a} + ${b} = ${s} parts. Out of every ${s}, ${a} are ${A.en}: ${htmlRaya(a, s)}.`),
  });
}

// ─── 14. Reparto pequeño ─────────────────────────────────────────────────────────────────────────

const REPARTOS = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1], [3, 4]];

function reparto(rng) {
  const [p, q] = rng.elegir(REPARTOS), k = rng.elegir([2, 3, 4, 5, 6, 10]), s = p + q, T = k * s;
  const [X, Y] = rng.barajar(NOMBRES.filter(n => !/^[IÍ]/.test(n))).slice(0, 2);   // sin «y Irene»
  const [quien, n] = rng.elegir([[X, p], [Y, q]]);
  const partes = m => `${m} ${m === 1 ? 'parte' : 'partes'}`, parts = m => `${m} ${m === 1 ? 'part' : 'parts'}`;
  return preguntaNumero({
    enunciado: dos(i => `${X} y ${Y} se reparten ${E(T, i)} en la razón ${p} : ${q}: ${partes(p)} para ${X} y ${q} para ${Y}. ¿Cuántos euros recibe ${quien}?`,
      i => `${X} and ${Y} share (se reparten) ${E(T, i)} in the ratio ${p} : ${q}: ${parts(p)} for ${X} and ${q} for ${Y}. How many euros does ${quien} get?`),
    respuesta: n * k,
    solucion: dos(i => `En total hay ${p} + ${q} = ${s} partes. Cada parte es ${E(T, i)} : ${s} = ${E(k, i)}. ${quien} recibe ${n} · ${E(k, i)} = ${E(n * k, i)}.`,
      i => `There are ${p} + ${q} = ${s} parts in total. Each part is ${E(T, i)} : ${s} = ${E(k, i)}. ${quien} gets ${n} · ${E(k, i)} = ${E(n * k, i)}.`),
  });
}

export const PREGUNTAS = [
  { id: 'u7-directa-inversa-o-ninguna', destreza: 'U7-2C-02', peso: 3, generar: clasifica },
  { id: 'u7-directa-precio', destreza: 'U7-1A-02', peso: 1, generar: directa },
  { id: 'u7-inversa-tiempo', destreza: 'U7-2A-01', peso: 2, generar: inversa },
  { id: 'u7-porcentaje-de-cabeza', destreza: 'U7-3C-02', peso: 2, generar: porcentaje },
  { id: 'u7-porcentaje-decimal-fraccion', destreza: 'U7-3C-01', peso: 3, generar: escrituras },
  { id: 'u7-precio-rebajado', destreza: 'U7-3A-05', peso: 3, generar: descuento },
  { id: 'u7-hallar-el-total', destreza: 'U7-3C-07', peso: 2, generar: total },
  { id: 'u7-sube-y-baja', destreza: 'U7-3C-13', peso: 2, generar: subeYBaja },
  { id: 'u7-que-porcentaje', destreza: 'U7-3C-06', peso: 2, generar: quePorcentaje },
  { id: 'u7-escala', destreza: 'U7-4A-01', peso: 2, generar: escala },
  { id: 'u7-cambio-de-unidad', destreza: 'U7-4C-04', peso: 2, generar: unidades },
  { id: 'u7-horas-decimales', destreza: 'U7-1C-12', peso: 3, generar: horas },
  { id: 'u7-parte-del-total', destreza: 'U7-1C-05', peso: 3, generar: parteTodo },
  { id: 'u7-reparto', destreza: 'U7-2C-04', peso: 2, generar: reparto },
];
