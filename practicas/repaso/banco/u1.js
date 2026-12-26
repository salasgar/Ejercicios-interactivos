// «Repaso de todo», banco de la unidad 1: números naturales, potencias y raíces. Puro (sin DOM ni red).
// El contrato está en `../comun.js`; los pesos salen del informe de la unidad por destreza (acierto en los
// tipo test y en el final). Solo naturales: ninguna cuenta de una opción da un resultado negativo, salvo la
// igualdad falsa de la resta al revés, que es justo lo que se pregunta.
//
// Los generadores construyen los números para que ningún error dé la respuesta buena, y todo cabe en tres cifras.

import { par, pregunta, preguntaNumero } from '../comun.js';
import { raizEntera } from '../../_comun/aritmetica.js';
import { redondear } from '../../redondeo/logica.js';

const pot = (b, e) => `${b}<sup>${e}</sup>`;
const frac = (arriba, abajo) => `<span class="frac"><span>${arriba}</span><span>${abajo}</span></span>`;
/** Un texto con divisiones: «:» en español y «÷» en inglés. */
const conDiv = f => par(f(':'), f('÷'));
/** a · a · … (n veces). */
const veces = (a, n) => Array(n).fill(a).join(' · ');

const CUANTO = par('¿Cuánto vale?', 'What is the value?');

/** Todos distintos: dos errores que dieran el mismo número compartirían un «porque» que quizá no es el suyo. */
const distintos = (...v) => new Set(v).size === v.length;

/** Repite el sorteo hasta que los números sirvan. */
function sortea(generar, vale) {
  for (let i = 0; i < 500; i++) {
    const x = generar();
    if (vale(x)) return x;
  }
  throw new Error('No salen números que valgan');
}

// ─── square / square root ─────────────────────────────────────────────────────

function cuadradoORaiz(rng) {
  const k = rng.entero(3, 12);
  const n = k * k;
  const caso = rng.elegir(['es-el-cuadrado', 'es-la-raiz', 'cuadrado-de', 'raiz-de']);
  if (caso === 'es-el-cuadrado' || caso === 'es-la-raiz') {
    const cuadrado = caso === 'es-el-cuadrado';
    const falsas = cuadrado ? [
      { texto: 'square root', error: 'raiz-por-cuadrado', porque: par(`Es al revés: «square root» es la raíz cuadrada, y la raíz cuadrada de ${n} es ${k}.`, `It is the other way round: the square root of ${n} is ${k}.`) },
      { texto: 'double', error: 'doble-por-cuadrado', porque: par(`«Double» es el doble, y el doble de ${k} es ${2 * k}.`, `Double ${k} is ${2 * k}, not ${n}.`) },
      { texto: 'cube', error: 'cubo-por-cuadrado', porque: par(`«Cube» es el cubo: ${veces(k, 3)}. Para llegar a ${n} basta con ${k} · ${k}.`, `The cube of ${k} is ${veces(k, 3)}. To get ${n} you only need ${k} · ${k}.`) },
    ] : [
      { texto: 'square', error: 'cuadrado-por-raiz', porque: par(`Es al revés: «square» es el cuadrado, y el cuadrado de ${k} es ${n}.`, `It is the other way round: the square of ${k} is ${n}.`) },
      { texto: 'half', error: 'mitad-por-raiz', porque: par(`«Half» es la mitad, y ${k} no es la mitad de ${n}: ${k} + ${k} = ${2 * k}.`, `${k} is not half of ${n}: ${k} + ${k} = ${2 * k}.`) },
      { texto: 'cube', error: 'cubo-por-raiz', porque: par(`«Cube» es el cubo, y el cubo de ${n} es ${veces(n, 3)}, un número mucho mayor que ${k}.`, `The cube of ${n} is ${veces(n, 3)}, a number much bigger than ${k}.`) },
    ];
    return pregunta(rng, {
      enunciado: par('Completa la frase en inglés.', 'Complete the sentence.'),
      cuenta: cuadrado ? `${n} is the … of ${k}.` : `${k} is the … of ${n}.`,
      buena: cuadrado ? 'square' : 'square root',
      falsas,
      solucion: cuadrado
        ? par(`${k} · ${k} = ${n}, así que ${n} es el cuadrado (square) de ${k}. Y al revés, ${k} es la raíz cuadrada (square root) de ${n}.`, `${k} · ${k} = ${n}, so ${n} is the square of ${k}. The other way round, ${k} is the square root of ${n}.`)
        : par(`${k} · ${k} = ${n}, así que ${k} es la raíz cuadrada (square root) de ${n}. Y al revés, ${n} es el cuadrado (square) de ${k}.`, `${k} · ${k} = ${n}, so ${k} is the square root of ${n}. The other way round, ${n} is the square of ${k}.`),
    });
  }
  const enunciado = par('Contesta a esta pregunta en inglés.', 'Answer the question.');
  if (caso === 'cuadrado-de') {
    // De un cuadrado perfecto se pueden hacer las dos cosas: por eso confundirlas da otro número entero.
    const r = rng.entero(2, 4);
    const m = r * r;
    return pregunta(rng, {
      enunciado, cuenta: `What is the square of ${m}?`, buena: String(m * m),
      falsas: [
        { texto: String(r), error: 'raiz-por-cuadrado', porque: par(`${r} es la raíz cuadrada (square root) de ${m}. Aquí te piden el cuadrado (square): ${m} · ${m}.`, `${r} is the square root of ${m}. The question asks for the square: ${m} · ${m}.`) },
        { texto: String(2 * m), error: 'doble-por-cuadrado', porque: par(`${2 * m} es el doble: ${m} · 2. El cuadrado es ${m} · ${m}.`, `${2 * m} is double ${m}: ${m} · 2. The square is ${m} · ${m}.`) },
      ],
      solucion: par(`«The square of ${m}» es el cuadrado de ${m}: ${pot(m, 2)} = ${m} · ${m} = ${m * m}.`, `The square of ${m} is ${pot(m, 2)} = ${m} · ${m} = ${m * m}.`),
    });
  }
  const r = rng.entero(3, 5);
  const m = r * r;
  return pregunta(rng, {
    enunciado, cuenta: `What is the square root of ${m}?`, buena: String(r),
    falsas: [
      { texto: String(m * m), error: 'cuadrado-por-raiz', porque: par(`${m * m} es el cuadrado (square) de ${m}. Aquí te piden la raíz cuadrada (square root).`, `${m * m} is the square of ${m}. The question asks for the square root.`) },
      m % 2 === 0
        ? { texto: String(m / 2), error: 'mitad-por-raiz', porque: par(`${m / 2} es la mitad de ${m}. La raíz cuadrada es el número que, multiplicado por sí mismo, da ${m}.`, `${m / 2} is half of ${m}. The square root is the number that gives ${m} when you multiply it by itself.`) }
        : { texto: String(2 * m), error: 'doble-por-raiz', porque: par(`${2 * m} es el doble de ${m}. La raíz cuadrada es el número que, multiplicado por sí mismo, da ${m}.`, `${2 * m} is double ${m}. The square root is the number that gives ${m} when you multiply it by itself.`) },
    ],
    solucion: par(`«The square root of ${m}» es la raíz cuadrada de ${m}: √${m} = ${r}, porque ${r} · ${r} = ${m}.`, `The square root of ${m} is √${m} = ${r}, because ${r} · ${r} = ${m}.`),
  });
}

// ─── El resto en un problema ──────────────────────────────────────────────────

/** `caben`: los tamaños creíbles de cada envase; `max`: cuántas cosas puede haber. */
export const CONTEXTOS_RESTO = {
  // Hacen falta: el cociente más uno.
  huevos: {
    pide: 'hacen-falta', caben: [6], max: 59, una: 'una caja', cosas: par('huevos', 'eggs'), envases: par('cajas', 'boxes'), envase: 'box',
    texto: (D, d) => par(`Tienes ${D} huevos y en cada caja caben ${d}. ¿Cuántas cajas necesitas para guardarlos todos?`, `You have ${D} eggs and each box holds ${d}. How many boxes do you need for all the eggs?`),
  },
  mesas: {
    pide: 'hacen-falta', caben: [4, 6, 8], max: 70, una: 'una mesa', cosas: par('personas', 'people'), envases: par('mesas', 'tables'), envase: 'table',
    texto: (D, d) => par(`A una comida van ${D} personas y en cada mesa caben ${d}. ¿Cuántas mesas hacen falta para que todas se sienten?`, `${D} people go to a lunch and each table has ${d} seats (asientos). How many tables do they need so that everyone sits down?`),
  },
  barcas: {
    pide: 'hacen-falta', caben: [4, 5, 6, 8], max: 50, una: 'una barca', cosas: par('personas', 'people'), envases: par('barcas', 'boats'), envase: 'boat',
    texto: (D, d) => par(`${D} personas quieren cruzar un lago a la vez. En cada barca caben ${d}. ¿Cuántas barcas necesitan?`, `${D} people want to cross a lake at the same time. Each boat holds ${d} people. How many boats do they need?`),
  },
  tiendas: {
    pide: 'hacen-falta', caben: [3, 4, 5], max: 45, una: 'una tienda', cosas: par('personas', 'people'), envases: par('tiendas', 'tents'), envase: 'tent',
    texto: (D, d) => par(`En un campamento hay ${D} personas y en cada tienda caben ${d}. ¿Cuántas tiendas hacen falta para que duerman todas?`, `There are ${D} people at a camp and ${d} people can sleep in each tent (tienda). How many tents do they need for everyone?`),
  },
  fotos: {
    pide: 'hacen-falta', caben: [4, 6, 8], max: 75, una: 'una página', cosas: par('fotos', 'photos'), envases: par('páginas', 'pages'), envase: 'page',
    texto: (D, d) => par(`Quieres pegar ${D} fotos en un álbum y en cada página caben ${d}. ¿Cuántas páginas necesitas para pegarlas todas?`, `You want to stick (pegar) ${D} photos in an album and each page holds ${d}. How many pages do you need for all the photos?`),
  },
  // Completas: el cociente.
  pegatinas: {
    pide: 'completas', caben: [5, 6, 7, 8, 9], max: 85, completos: 'las bolsas completas', cosas: par('pegatinas', 'stickers'), envases: par('bolsas', 'bags'), envase: 'bag',
    texto: (D, d) => par(`Tienes ${D} pegatinas y haces bolsas de ${d} pegatinas. ¿Cuántas bolsas completas puedes hacer?`, `You have ${D} stickers and you make bags of ${d} stickers. How many full bags can you make?`),
  },
  galletas: {
    pide: 'completas', caben: [4, 5, 6, 8], max: 75, completos: 'los paquetes completos', cosas: par('galletas', 'biscuits'), envases: par('paquetes', 'packs'), envase: 'pack',
    texto: (D, d) => par(`Has hecho ${D} galletas y las guardas en paquetes de ${d}. ¿Cuántos paquetes completos salen?`, `You have made ${D} biscuits (galletas) and you put them in packs of ${d}. How many full packs do you get?`),
  },
  // Sobran: el resto.
  cromos: {
    pide: 'sobran', caben: [4, 5, 6, 7, 8, 9], max: 85, cosas: par('cromos', 'cards'), envases: par('amigos', 'friends'), envase: 'friend',
    texto: (D, d) => par(`Repartes ${D} cromos entre ${d} amigos a partes iguales y das todos los que puedes. ¿Cuántos cromos sobran?`, `You share out (repartir) ${D} cards among ${d} friends. Each one gets the same number, as many as possible. How many cards are left over (sobran)?`),
  },
};

function restoEnProblema(rng) {
  const pide = rng.elegir(['hacen-falta', 'hacen-falta', 'completas', 'sobran']);
  const c = rng.elegir(Object.values(CONTEXTOS_RESTO).filter(x => x.pide === pide));
  const { d, q, r } = sortea(
    () => { const d = rng.elegir(c.caben); return { d, q: rng.entero(3, 9), r: rng.entero(2, d - 1) }; },
    x => x.q * x.d + x.r <= c.max && x.r !== x.q && x.r !== x.q + 1,
  );
  const D = q * d + r;
  const [cosas, envases] = [c.cosas, c.envases];
  const division = conDiv(s => `${D} ${s} ${d}`);
  const prueba = `${D} = ${d} · ${q} + ${r}`;
  const base = { enunciado: c.texto(D, d) };
  if (pide === 'hacen-falta') return pregunta(rng, {
    ...base, buena: String(q + 1),
    falsas: [
      { texto: String(q), error: 'olvida-el-envase-de-mas', porque: par(`En ${q} ${envases.es} caben ${q * d} ${cosas.es} y ${r} se quedan fuera: hace falta ${c.una} más.`, `${q} ${envases.en} are only enough for ${q * d} ${cosas.en}. There are ${r} more ${cosas.en}, so you need one more ${c.envase}.`) },
      { texto: String(r), error: 'contesta-con-el-resto', porque: par(`${r} es el resto: son ${cosas.es} que se quedan fuera, no ${envases.es}.`, `${r} is the remainder: it counts ${cosas.en}, not ${envases.en}.`) },
    ],
    solucion: par(`${division.es} da cociente ${q} y resto ${r}: ${prueba}. Se llenan ${q} ${envases.es} y quedan ${r} ${cosas.es}, que necesitan ${c.una} más: ${q} + 1 = ${q + 1}.`, `${division.en} gives quotient ${q} and remainder ${r}: ${prueba}. You fill ${q} ${envases.en} and ${r} ${cosas.en} are left, so you need one more ${c.envase}: ${q} + 1 = ${q + 1}.`),
  });
  if (pide === 'completas') return pregunta(rng, {
    ...base, buena: String(q),
    falsas: [
      { texto: String(q + 1), error: 'cuenta-el-incompleto', porque: par(`Para ${q + 1} ${envases.es} harían falta ${d * (q + 1)} ${cosas.es}, y solo hay ${D}.`, `For ${q + 1} full ${envases.en} you need ${d * (q + 1)} ${cosas.en}, and there are only ${D}.`) },
      { texto: String(r), error: 'contesta-con-el-resto', porque: par(`${r} es el resto: las ${cosas.es} que sobran, no ${c.completos}.`, `${r} is the remainder: the ${cosas.en} left over, not the full ${envases.en}.`) },
    ],
    solucion: par(`${division.es} da cociente ${q} y resto ${r}: ${prueba}. Salen ${q} ${envases.es} y sobran ${r} ${cosas.es}, que no llegan a ${d}.`, `${division.en} gives quotient ${q} and remainder ${r}: ${prueba}. You get ${q} full ${envases.en}, and the ${r} ${cosas.en} left over are not enough for another one.`),
  });
  return pregunta(rng, {
    ...base, buena: String(r),
    falsas: [
      { texto: String(q), error: 'contesta-con-el-cociente', porque: par(`${q} es el cociente: los ${cosas.es} que recibe cada uno, no los que sobran.`, `${q} is the quotient: the ${cosas.en} each friend gets, not the ones left over.`) },
      { texto: String(q + 1), error: 'cociente-mas-uno', porque: par(`Para dar ${q + 1} a cada uno harían falta ${d * (q + 1)} ${cosas.es}, y te preguntan los que sobran.`, `To give ${q + 1} to each friend you need ${d * (q + 1)} ${cosas.en}, and the question is how many are left over.`) },
    ],
    solucion: par(`${division.es} da cociente ${q} y resto ${r}: ${prueba}. Cada amigo recibe ${q} ${cosas.es} y sobran ${r}.`, `${division.en} gives quotient ${q} and remainder ${r}: ${prueba}. Each friend gets ${q} ${cosas.en} and ${r} are left over.`),
  });
}

// ─── Estimar una suma ─────────────────────────────────────────────────────────

function estimarSuma(rng) {
  const orden = rng.elegir([100, 100, 10]);
  const baja = n => Math.floor(n / orden) * orden;
  const cifra = n => Math.floor(n / (orden / 10)) % 10;
  const sube = n => cifra(n) >= 5;
  const { a, b } = sortea(
    () => (orden === 100 ? { a: rng.entero(111, 689), b: rng.entero(111, 489) } : { a: rng.entero(21, 69), b: rng.entero(21, 69) }),
    ({ a, b }) => a % 10 !== 0 && b % 10 !== 0 && (a + b) % orden !== 0 && (sube(a) || sube(b))
      && redondear(a, orden) + redondear(b, orden) <= (orden === 100 ? 900 : 130)
      && redondear(a, orden) + redondear(b, orden) !== a + b,
  );
  const [ra, rb] = [redondear(a, orden), redondear(b, orden)];
  const buena = ra + rb;
  const lugar = orden === 100 ? par('a la centena', 'to the nearest hundred') : par('a la decena', 'to the nearest ten');
  const decide = orden === 100 ? par('la cifra de las decenas', 'the tens digit') : par('la cifra de las unidades', 'the units digit');
  const falsas = [
    { texto: String(a + b), error: 'suma-exacta', porque: par(`${a + b} es la suma exacta. Para estimar, primero redondeas: ${a} → ${ra} y ${b} → ${rb}.`, `${a + b} is the exact sum. To estimate, round first: ${a} → ${ra} and ${b} → ${rb}.`) },
  ];
  if (sube(a) && sube(b)) {
    falsas.push(
      { texto: String(baja(a) + baja(b)), error: 'redondea-siempre-abajo', porque: par(`Has sumado ${baja(a)} + ${baja(b)}, pero los dos suben: ${a} → ${ra} y ${b} → ${rb}.`, `You added ${baja(a)} + ${baja(b)}, but both numbers go up: ${a} → ${ra} and ${b} → ${rb}.`) },
      { texto: String(baja(a) + rb), error: 'no-sube-uno', porque: par(`Uno de los dos no lo has subido, y suben los dos: ${a} → ${ra} y ${b} → ${rb}.`, `You did not round one of them up, and both go up: ${a} → ${ra} and ${b} → ${rb}.`) },
    );
  } else {
    const [s, n] = sube(a) ? [a, b] : [b, a];
    falsas.push(
      { texto: String(baja(a) + baja(b)), error: 'redondea-siempre-abajo', porque: par(`Has dejado ${s} en ${baja(s)}, pero ${decide.es} es ${cifra(s)} y sube: ${s} → ${redondear(s, orden)}.`, `You left ${s} at ${baja(s)}, but ${decide.en} is ${cifra(s)}, so it goes up: ${s} → ${redondear(s, orden)}.`) },
      { texto: String(baja(a) + baja(b) + 2 * orden), error: 'redondea-siempre-arriba', porque: par(`Has subido ${n} a ${baja(n) + orden}, pero ${decide.es} es ${cifra(n)}, menos de 5, y se queda en ${baja(n)}.`, `You rounded ${n} up to ${baja(n) + orden}, but ${decide.en} is ${cifra(n)}, less than 5, so it goes down to ${baja(n)}.`) },
    );
  }
  return pregunta(rng, {
    enunciado: par(`Estima la suma: redondea cada número ${lugar.es} y después suma.`, `Estimate the sum: round each number ${lugar.en} and then add.`),
    cuenta: `${a} + ${b}`, buena: String(buena), falsas,
    solucion: par(`${a} → ${ra} y ${b} → ${rb}, porque se mira ${decide.es}: 5 o más, sube; menos de 5, baja. La estimación es ${ra} + ${rb} = ${buena}.`, `${a} → ${ra} and ${b} → ${rb}, because you look at ${decide.en}: 5 or more goes up; less than 5 goes down. The estimate is ${ra} + ${rb} = ${buena}.`),
  });
}

// ─── Exponente 0 y 1, base 0 y 1 ──────────────────────────────────────────────

/** «¿Cuál de estas potencias vale 1 (0, o n)?», entre n⁰, n¹, 0ⁿ y 1ⁿ. */
function cualVale(rng, n) {
  const valor = {
    a0: [pot(n, 0), 1, 'exponente-cero', par(`${pot(n, 0)} vale 1: el exponente es 0.`, `${pot(n, 0)} is 1: the exponent is 0.`)],
    a1: [pot(n, 1), n, 'exponente-uno', par(`${pot(n, 1)} vale ${n}: con exponente 1 hay un solo ${n}.`, `${pot(n, 1)} is ${n}: when the exponent is 1, there is only one ${n}.`)],
    '0n': [pot(0, n), 0, 'base-cero', par(`${pot(0, n)} vale 0: si multiplicas ceros, sale 0.`, `${pot(0, n)} is 0: if you multiply zeros, you get 0.`)],
    '1n': [pot(1, n), 1, 'base-uno', par(`${pot(1, n)} vale 1: si multiplicas unos, sale 1.`, `${pot(1, n)} is 1: if you multiply ones, you get 1.`)],
  };
  const buena = rng.elegir(['a0', 'a0', '1n', 'a1', '0n']);
  const v = valor[buena][1];
  const falsas = Object.values(valor).filter(x => x[1] !== v);
  const lista = [...falsas, valor[buena]].map(([p, x]) => `${p} = ${x}`);
  return pregunta(rng, {
    enunciado: par(`¿Cuál de estas potencias vale ${v}?`, `Which of these powers is equal to ${v}?`),
    buena: valor[buena][0],
    falsas: falsas.map(([texto, , error, porque]) => ({ texto, error, porque })),
    solucion: par(`Mira la base y el exponente: ${lista.slice(0, -1).join(', ')} y ${lista.at(-1)}. La que vale ${v} es ${valor[buena][0]}.`, `Look at the base and the exponent: ${lista.slice(0, -1).join(', ')} and ${lista.at(-1)}. The one equal to ${v} is ${valor[buena][0]}.`),
  });
}

function potenciasEspeciales(rng) {
  const caso = rng.elegir(['a0', 'a0', 'a0+b', 'a0+b', 'b·a0', 'a1', '1n', '0n', 'cual', 'cual', 'cual']);
  const a = rng.entero(2, 12);
  const n = rng.entero(3, 9);
  const b = sortea(() => rng.entero(2, 9), x => x !== a);
  const cero = `${pot(a, 0)}`;
  if (caso === 'cual') return cualVale(rng, n);
  if (caso === 'a0') return pregunta(rng, {
    enunciado: CUANTO, cuenta: cero, buena: '1',
    falsas: [
      { texto: '0', error: 'exponente-cero-da-cero', porque: par(`0 es ${a} · 0, que es otra cosa. Con exponente 0, la potencia vale 1.`, `0 is ${a} · 0, which is something else. When the exponent is 0, the power is 1.`) },
      { texto: String(a), error: 'exponente-cero-da-la-base', porque: par(`${a} es ${pot(a, 1)}. Con exponente 0, la potencia vale 1.`, `${a} is ${pot(a, 1)}. When the exponent is 0, the power is 1.`) },
    ],
    solucion: par(`${cero} = 1. Cualquier número distinto de 0 elevado a 0 vale 1.`, `${cero} = 1. Any number other than 0 to the power of 0 is 1.`),
  });
  if (caso === 'a0+b') return pregunta(rng, {
    enunciado: CUANTO, cuenta: `${cero} + ${b}`, buena: String(b + 1),
    falsas: [
      { texto: String(b), error: 'exponente-cero-da-cero', porque: par(`Has contado ${cero} como 0, y vale 1: 1 + ${b} = ${b + 1}.`, `You took ${cero} as 0, but it is 1: 1 + ${b} = ${b + 1}.`) },
      { texto: String(a + b), error: 'exponente-cero-da-la-base', porque: par(`Has contado ${cero} como ${a}, y vale 1: 1 + ${b} = ${b + 1}.`, `You took ${cero} as ${a}, but it is 1: 1 + ${b} = ${b + 1}.`) },
    ],
    solucion: par(`${cero} = 1, porque cualquier número distinto de 0 elevado a 0 vale 1. Entonces, 1 + ${b} = ${b + 1}.`, `${cero} = 1, because any number other than 0 to the power of 0 is 1. So 1 + ${b} = ${b + 1}.`),
  });
  if (caso === 'b·a0') return pregunta(rng, {
    enunciado: CUANTO, cuenta: `${b} · ${cero}`, buena: String(b),
    falsas: [
      { texto: '0', error: 'exponente-cero-da-cero', porque: par(`Has contado ${cero} como 0, y vale 1: ${b} · 1 = ${b}.`, `You took ${cero} as 0, but it is 1: ${b} · 1 = ${b}.`) },
      { texto: String(a * b), error: 'exponente-cero-da-la-base', porque: par(`Has contado ${cero} como ${a}, y vale 1: ${b} · 1 = ${b}.`, `You took ${cero} as ${a}, but it is 1: ${b} · 1 = ${b}.`) },
    ],
    solucion: par(`${cero} = 1, porque cualquier número distinto de 0 elevado a 0 vale 1. Entonces, ${b} · 1 = ${b}.`, `${cero} = 1, because any number other than 0 to the power of 0 is 1. So ${b} · 1 = ${b}.`),
  });
  if (caso === 'a1') return pregunta(rng, {
    enunciado: CUANTO, cuenta: pot(a, 1), buena: String(a),
    falsas: [
      { texto: '1', error: 'exponente-uno-da-uno', porque: par(`Vale 1 cuando el exponente es 0: ${cero} = 1. Aquí el exponente es 1.`, `It is 1 when the exponent is 0: ${cero} = 1. Here the exponent is 1.`) },
      { texto: String(a * a), error: 'exponente-uno-como-dos', porque: par(`${a * a} es ${a} · ${a}, o sea, ${pot(a, 2)}. Con exponente 1 hay un solo ${a}.`, `${a * a} is ${a} · ${a}, that is, ${pot(a, 2)}. When the exponent is 1, there is only one ${a}.`) },
      { texto: String(a + 1), error: 'suma-base-y-exponente', porque: par(`Has sumado ${a} + 1. Con exponente 1 hay un solo ${a}, sin nada más.`, `You added ${a} + 1. When the exponent is 1, there is only one ${a} and nothing else.`) },
    ],
    solucion: par(`${pot(a, 1)} = ${a}. El exponente dice cuántas veces aparece el ${a}: una sola vez.`, `${pot(a, 1)} = ${a}. The exponent tells you how many times ${a} appears: only once.`),
  });
  if (caso === '1n') return pregunta(rng, {
    enunciado: CUANTO, cuenta: pot(1, n), buena: '1',
    falsas: [
      { texto: String(n), error: 'base-por-exponente', porque: par(`Has multiplicado 1 · ${n}. La potencia es multiplicar el 1 por sí mismo, y siempre da 1.`, `You multiplied 1 · ${n}. The power means multiplying 1 by itself, and that is always 1.`) },
      { texto: String(n + 1), error: 'suma-base-y-exponente', porque: par(`Has sumado 1 + ${n}. La potencia es multiplicar el 1 por sí mismo, y siempre da 1.`, `You added 1 + ${n}. The power means multiplying 1 by itself, and that is always 1.`) },
    ],
    solucion: par(`${pot(1, n)} = ${veces(1, n)} = 1. Por muchas veces que multipliques 1 por 1, sale 1.`, `${pot(1, n)} = ${veces(1, n)} = 1. However many times you multiply 1 by 1, you get 1.`),
  });
  return pregunta(rng, {
    enunciado: CUANTO, cuenta: pot(0, n), buena: '0',
    falsas: [
      { texto: '1', error: 'confunde-base-y-exponente-cero', porque: par(`Vale 1 cuando el 0 es el exponente: ${pot(n, 0)} = 1. Aquí el 0 es la base.`, `It is 1 when 0 is the exponent: ${pot(n, 0)} = 1. Here 0 is the base.`) },
      { texto: String(n), error: 'suma-base-y-exponente', porque: par(`${n} es solo el exponente: dice cuántos ceros multiplicas. Y 0 · 0 = 0.`, `${n} is just the exponent: it tells you how many zeros you multiply. And 0 · 0 = 0.`) },
    ],
    solucion: par(`${pot(0, n)} = ${veces(0, n)} = 0. Ojo: ${pot(n, 0)}, con el 0 en el exponente, vale 1.`, `${pot(0, n)} = ${veces(0, n)} = 0. Careful: ${pot(n, 0)}, with 0 as the exponent, is 1.`),
  });
}

// ─── La resta y la división no son conmutativas ni asociativas ────────────────

function igualdadFalsa(rng) {
  const caso = rng.elegir(['resta', 'division', 'resta-parentesis', 'division-parentesis']);
  const c = rng.entero(2, 3);
  const b = caso === 'division-parentesis' ? c * rng.entero(2, 3) : rng.entero(4, 9);
  const a = caso.startsWith('division')
    ? b * (caso === 'division' ? rng.entero(2, 6) : c * rng.entero(1, 2))
    : b + c + rng.entero(3, 9);
  const buena = {
    resta: `${a} − ${b} = ${b} − ${a}`,
    division: conDiv(s => `${a} ${s} ${b} = ${b} ${s} ${a}`),
    'resta-parentesis': `(${a} − ${b}) − ${c} = ${a} − (${b} − ${c})`,
    'division-parentesis': conDiv(s => `(${a} ${s} ${b}) ${s} ${c} = ${a} ${s} (${b} ${s} ${c})`),
  }[caso];
  const solucion = {
    resta: par(`${a} − ${b} = ${a - b}, pero ${b} − ${a} no da ${a - b}. En una resta no puedes cambiar el orden; en una suma o en una multiplicación, sí.`, `${a} − ${b} = ${a - b}, but ${b} − ${a} is not ${a - b}. You cannot change the order in a subtraction; in an addition or a multiplication you can.`),
    division: par(`${a} : ${b} = ${a / b}, pero ${b} : ${a} no da ${a / b}. En una división no puedes cambiar el orden; en una suma o en una multiplicación, sí.`, `${a} ÷ ${b} = ${a / b}, but ${b} ÷ ${a} is not ${a / b}. You cannot change the order in a division; in an addition or a multiplication you can.`),
    'resta-parentesis': par(`A la izquierda, ${a - b} − ${c} = ${a - b - c}; a la derecha, ${a} − ${b - c} = ${a - b + c}. En una resta no puedes mover los paréntesis.`, `On the left, ${a - b} − ${c} = ${a - b - c}; on the right, ${a} − ${b - c} = ${a - b + c}. You cannot move the brackets in a subtraction.`),
    'division-parentesis': par(`A la izquierda, ${a / b} : ${c} = ${a / b / c}; a la derecha, ${a} : ${b / c} = ${a / (b / c)}. En una división no puedes mover los paréntesis.`, `On the left, ${a / b} ÷ ${c} = ${a / b / c}; on the right, ${a} ÷ ${b / c} = ${a / (b / c)}. You cannot move the brackets in a division.`),
  }[caso];
  // Las otras, verdaderas, con números más pequeños.
  const [p, q, r] = rng.barajar([2, 3, 4, 5, 6, 7, 8]);
  const verdaderas = [
    { texto: `${p} + ${q} = ${q} + ${p}`, error: 'niega-conmutativa-suma', porque: par(`Esta es verdadera: los dos lados dan ${p + q}. En una suma puedes cambiar el orden.`, `This one is true: both sides are ${p + q}. In an addition you can change the order.`) },
    { texto: `${p} · ${q} = ${q} · ${p}`, error: 'niega-conmutativa-producto', porque: par(`Esta es verdadera: los dos lados dan ${p * q}. En una multiplicación puedes cambiar el orden.`, `This one is true: both sides are ${p * q}. In a multiplication you can change the order.`) },
    { texto: `(${p} + ${q}) + ${r} = ${p} + (${q} + ${r})`, error: 'niega-asociativa-suma', porque: par(`Esta es verdadera: los dos lados dan ${p + q + r}. En una suma puedes mover los paréntesis.`, `This one is true: both sides are ${p + q + r}. In an addition you can move the brackets.`) },
    rng.elegir([
      { texto: `${a} − 0 = ${a}`, error: 'niega-restar-cero', porque: par(`Esta es verdadera: si a ${a} le quitas 0, sigues teniendo ${a}.`, `This one is true: if you take 0 away from ${a}, you still have ${a}.`) },
      { texto: conDiv(s => `${a} ${s} 1 = ${a}`), error: 'niega-dividir-entre-uno', porque: par(`Esta es verdadera: si divides ${a} entre 1, sale ${a}.`, `This one is true: if you divide ${a} by 1, you get ${a}.`) },
    ]),
  ];
  return pregunta(rng, {
    enunciado: par('¿Cuál de estas igualdades es falsa?', 'Which of these equalities is false?'),
    buena, falsas: verdaderas, solucion,
  });
}

// ─── El exponente solo afecta a su base ───────────────────────────────────────

function exponenteSoloSuBase(rng) {
  const [b, e] = rng.elegir([[3, 2], [4, 2], [5, 2], [10, 2], [2, 3]]);
  const a = b === 10 ? rng.entero(2, 3) : b === 2 ? rng.entero(3, 4) : sortea(() => rng.entero(2, 5), x => x !== b);
  const cuenta = `${a} · ${pot(b, e)}`;
  const valor = a * b ** e;
  const conCuenta = rng.azar() < 0.5;
  const solo = par(`El exponente ${e} solo afecta al ${b}, que es su base`, `The exponent ${e} only affects its base, ${b}`);
  const solucion = par(`${solo.es}: ${cuenta} = ${a} · ${veces(b, e)} = ${a} · ${b ** e} = ${valor}.`, `${solo.en}: ${cuenta} = ${a} · ${veces(b, e)} = ${a} · ${b ** e} = ${valor}.`);
  const todo = par(`Has elevado también el ${a}. Eso sería (${a} · ${b})<sup>${e}</sup>, con paréntesis.`, `You raised ${a} to the power too. That would be (${a} · ${b})<sup>${e}</sup>, with brackets.`);
  const porExponente = par(`Has cambiado ${pot(b, e)} por ${b} · ${e} = ${b * e}, pero ${pot(b, e)} = ${veces(b, e)} = ${b ** e}.`, `You changed ${pot(b, e)} into ${b} · ${e} = ${b * e}, but ${pot(b, e)} = ${veces(b, e)} = ${b ** e}.`);
  const alOtro = par(`Has elevado el ${a}, pero el exponente lo lleva el ${b}: ${pot(b, e)} = ${b ** e}.`, `You raised ${a} to the power, but the exponent belongs to ${b}: ${pot(b, e)} = ${b ** e}.`);
  // 2 · 2 · 5 y 2 · 5 · 2 valen lo mismo: con a = e, sobra uno de los dos errores.
  const otro = a === e ? [] : [
    { texto: conCuenta ? String(a ** e * b) : `${veces(a, e)} · ${b}`, error: 'exponente-en-el-otro', porque: alOtro },
  ];
  if (conCuenta) return pregunta(rng, {
    enunciado: CUANTO, cuenta, buena: String(valor),
    falsas: [
      { texto: String((a * b) ** e), error: 'exponente-sobre-todo', porque: todo },
      { texto: String(a * b * e), error: 'base-por-exponente', porque: porExponente },
      ...otro,
    ],
    solucion,
  });
  return pregunta(rng, {
    enunciado: par('¿Qué multiplicación es igual a esta expresión?', 'Which multiplication is equal to this expression?'), cuenta,
    buena: `${a} · ${veces(b, e)}`,
    falsas: [
      { texto: veces(`${a} · ${b}`, e), error: 'exponente-sobre-todo', porque: todo },
      { texto: `${a} · ${b} · ${e}`, error: 'base-por-exponente', porque: porExponente },
      ...otro,
    ],
    solucion,
  });
}

// ─── (a + b)² no es a² + b² ───────────────────────────────────────────────────

function cuadradoDeSuma(rng) {
  // Con una resta, elevar cada número da MÁS que la buena: así la buena no es siempre la mayor.
  if (rng.azar() < 0.5) {
    const { a, b } = sortea(() => ({ a: rng.entero(5, 12), b: rng.entero(2, 5) }), x => x.a - x.b >= 3 && x.a - x.b <= 9);
    const s = a - b;
    const falsas = [
      { texto: String(a * a - b * b), error: 'eleva-cada-termino', porque: par(`Has hecho ${pot(a, 2)} − ${pot(b, 2)}. El paréntesis va primero: ${a} − ${b} = ${s}, y después ${pot(s, 2)}.`, `You worked out ${pot(a, 2)} − ${pot(b, 2)}. The brackets come first: ${a} − ${b} = ${s}, and then ${pot(s, 2)}.`) },
      { texto: String(2 * s), error: 'base-por-exponente', porque: par(`Has multiplicado ${s} · 2, pero ${pot(s, 2)} es ${s} · ${s}.`, `You multiplied ${s} · 2, but ${pot(s, 2)} is ${s} · ${s}.`) },
      { texto: String(s), error: 'olvida-el-cuadrado', porque: par(`${s} es lo que da el paréntesis: falta elevarlo al cuadrado.`, `${s} is the value of the brackets: you still have to square it.`) },
    ];
    return pregunta(rng, {
      enunciado: CUANTO, cuenta: `(${a} − ${b})<sup>2</sup>`, buena: String(s * s), falsas,
      solucion: par(`Primero el paréntesis: ${a} − ${b} = ${s}. Después, el cuadrado: ${pot(s, 2)} = ${s} · ${s} = ${s * s}.`, `Brackets first: ${a} − ${b} = ${s}. Then the square: ${pot(s, 2)} = ${s} · ${s} = ${s * s}.`),
    });
  }
  const { a, b } = sortea(() => ({ a: rng.entero(2, 8), b: rng.entero(2, 8) }), x => x.a + x.b <= 10 && distintos(x.a ** 2 + x.b ** 2, 2 * (x.a + x.b), x.a + x.b ** 2));
  const s = a + b;
  return pregunta(rng, {
    enunciado: CUANTO, cuenta: `(${a} + ${b})<sup>2</sup>`, buena: String(s * s),
    falsas: [
      { texto: String(a * a + b * b), error: 'eleva-cada-sumando', porque: par(`Has hecho ${pot(a, 2)} + ${pot(b, 2)}. El paréntesis va primero: ${a} + ${b} = ${s}, y después ${pot(s, 2)}.`, `You worked out ${pot(a, 2)} + ${pot(b, 2)}. The brackets come first: ${a} + ${b} = ${s}, and then ${pot(s, 2)}.`) },
      { texto: String(2 * s), error: 'base-por-exponente', porque: par(`Has multiplicado ${s} · 2, pero ${pot(s, 2)} es ${s} · ${s}.`, `You multiplied ${s} · 2, but ${pot(s, 2)} is ${s} · ${s}.`) },
      { texto: String(a + b * b), error: 'olvida-el-parentesis', porque: par(`Has elevado solo el ${b}: ${a} + ${pot(b, 2)}. El paréntesis hace que el 2 afecte a toda la suma.`, `You only squared ${b}: ${a} + ${pot(b, 2)}. Because of the brackets, the 2 affects the whole sum.`) },
    ],
    solucion: par(`Primero el paréntesis: ${a} + ${b} = ${s}. Después, el cuadrado: ${pot(s, 2)} = ${s} · ${s} = ${s * s}.`, `Brackets first: ${a} + ${b} = ${s}. Then the square: ${pot(s, 2)} = ${s} · ${s} = ${s * s}.`),
  });
}

// ─── Raíz cuadrada ────────────────────────────────────────────────────────────

function raizCuadrada(rng) {
  const k = rng.elegir([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20]);
  const n = k * k;
  const mitad = n % 2 === 0
    ? par(` No es la mitad: ${n / 2} + ${n / 2} = ${n}, pero ${n / 2} · ${n / 2} es mucho más.`, ` It is not half: ${n / 2} + ${n / 2} = ${n}, but ${n / 2} · ${n / 2} is much more.`)
    : par(` La raíz deshace el cuadrado: ${pot(k, 2)} = ${n}.`, ` The square root undoes (deshace) the square: ${pot(k, 2)} = ${n}.`);
  return preguntaNumero({
    enunciado: CUANTO, cuenta: `√${n}`, respuesta: k,
    solucion: par(`√${n} = ${k}, porque ${k} · ${k} = ${n}.${mitad.es}`, `√${n} = ${k}, because ${k} · ${k} = ${n}.${mitad.en}`),
  });
}

function raizEntreDos(rng) {
  const k = rng.entero(3, 9);
  const n = rng.entero(k * k + 1, (k + 1) ** 2 - 1);
  const kk = raizEntera(n);
  const [bajo, alto] = [kk * kk, (kk + 1) ** 2];
  const entre = (x, y) => par(`Entre ${x} y ${y}`, `Between ${x} and ${y}`);
  const m = Math.floor(n / 2);
  const falsas = [
    { texto: entre(kk + 1, kk + 2), error: 'raiz-por-exceso', porque: par(`Te has pasado: ${kk + 1} · ${kk + 1} = ${alto}, que ya es más que ${n}.`, `That is too much: ${kk + 1} · ${kk + 1} = ${alto}, which is already more than ${n}.`) },
    { texto: entre(kk - 1, kk), error: 'raiz-por-defecto', porque: par(`Te has quedado corto: ${kk} · ${kk} = ${bajo}, que todavía es menos que ${n}.`, `That is not enough: ${kk} · ${kk} = ${bajo}, which is still less than ${n}.`) },
    { texto: entre(bajo, alto), error: 'da-los-cuadrados', porque: par(`Entre ${bajo} y ${alto} está el ${n}, pero te preguntan por su raíz: √${bajo} = ${kk} y √${alto} = ${kk + 1}.`, `${n} is between ${bajo} and ${alto}, but the question is about its square root: √${bajo} = ${kk} and √${alto} = ${kk + 1}.`) },
  ];
  if (n % 2 === 1) falsas.push({ texto: entre(m, m + 1), error: 'mitad-por-raiz', porque: par(`Ahí está la mitad de ${n}, no su raíz: ${m} · ${m} = ${m * m}, y se pasa mucho de ${n}.`, `That is where half of ${n} is, not its square root: ${m} · ${m} = ${m * m}, much more than ${n}.`) });
  return pregunta(rng, {
    enunciado: par(`¿Entre qué dos números está √${n}?`, `Which two numbers is √${n} between?`),
    buena: entre(kk, kk + 1), falsas,
    solucion: par(`${pot(kk, 2)} = ${bajo} y ${pot(kk + 1, 2)} = ${alto}. Como ${n} está entre ${bajo} y ${alto}, √${n} está entre ${kk} y ${kk + 1}.`, `${pot(kk, 2)} = ${bajo} and ${pot(kk + 1, 2)} = ${alto}. ${n} is between ${bajo} and ${alto}, so √${n} is between ${kk} and ${kk + 1}.`),
  });
}

// ─── Jerarquía ────────────────────────────────────────────────────────────────

function jerarquia(rng) {
  const b = rng.entero(2, 6);
  const c = sortea(() => rng.entero(2, 5), x => x !== b);
  const caso = rng.elegir(['suma-producto', 'resta-producto', 'suma-division', 'resta-division', 'parentesis', 'division-producto', 'resta-suma']);
  const item = (cuenta, respuesta, solucion) => preguntaNumero({ enunciado: CUANTO, cuenta, respuesta, solucion });
  if (caso === 'suma-producto' || caso === 'resta-producto') {
    const suma = caso === 'suma-producto';
    const a = suma ? rng.entero(2, 10) : b * c + rng.entero(1, 9);
    const [s, v, mal] = suma ? ['+', a + b * c, (a + b) * c] : ['−', a - b * c, (a - b) * c];
    return item(`${a} ${s} ${b} · ${c}`, v, par(
      `Primero la multiplicación: ${b} · ${c} = ${b * c}. Después, ${a} ${s} ${b * c} = ${v}. Si empiezas por ${a} ${s} ${b}, te sale ${mal}, y está mal.`,
      `Multiply first: ${b} · ${c} = ${b * c}. Then ${a} ${s} ${b * c} = ${v}. If you start with ${a} ${s} ${b}, you get ${mal}, which is wrong.`));
  }
  if (caso === 'suma-division' || caso === 'resta-division') {
    const suma = caso === 'suma-division';
    const D = b * c;
    const a = suma ? c * rng.entero(1, 4) : D + c * rng.entero(1, 3);
    const [s, v, mal] = suma ? ['+', a + b, (a + D) / c] : ['−', a - b, (a - D) / c];
    return item(conDiv(x => `${a} ${s} ${D} ${x} ${c}`), v, par(
      `Primero la división: ${D} : ${c} = ${b}. Después, ${a} ${s} ${b} = ${v}. Si empiezas por ${a} ${s} ${D}, te sale ${mal}, y está mal.`,
      `Divide first: ${D} ÷ ${c} = ${b}. Then ${a} ${s} ${b} = ${v}. If you start with ${a} ${s} ${D}, you get ${mal}, which is wrong.`));
  }
  if (caso === 'parentesis') {
    const a = b * c + rng.entero(1, 4);
    const [d, v] = [a - b, (a - b) * c];
    return d <= 12
      ? item(`(${a} − ${b}) · ${c}`, v, par(
        `Primero el paréntesis: ${a} − ${b} = ${d}. Después, ${d} · ${c} = ${v}. Sin el paréntesis empezarías por ${b} · ${c}.`,
        `Brackets first: ${a} − ${b} = ${d}. Then ${d} · ${c} = ${v}. Without the brackets you would start with ${b} · ${c}.`))
      : item(`(${b} + ${c}) · 3`, (b + c) * 3, par(
        `Primero el paréntesis: ${b} + ${c} = ${b + c}. Después, ${b + c} · 3 = ${(b + c) * 3}. Sin el paréntesis empezarías por ${c} · 3.`,
        `Brackets first: ${b} + ${c} = ${b + c}. Then ${b + c} · 3 = ${(b + c) * 3}. Without the brackets you would start with ${c} · 3.`));
  }
  if (caso === 'division-producto') {
    const q = rng.entero(1, 2);
    const a = b * c * q;
    return item(conDiv(x => `${a} ${x} ${b} · ${c}`), a / b * c, par(
      `La división y la multiplicación van de izquierda a derecha: ${a} : ${b} = ${a / b}, y después ${a / b} · ${c} = ${a / b * c}. Si empiezas por ${b} · ${c}, te sale ${q}, y está mal.`,
      `Divide and multiply from left to right: ${a} ÷ ${b} = ${a / b}, and then ${a / b} · ${c} = ${a / b * c}. If you start with ${b} · ${c}, you get ${q}, which is wrong.`));
  }
  const a = b + c + rng.entero(1, 9);
  return item(`${a} − ${b} + ${c}`, a - b + c, par(
    `La resta y la suma van de izquierda a derecha: ${a} − ${b} = ${a - b}, y después ${a - b} + ${c} = ${a - b + c}. Si empiezas por ${b} + ${c}, te sale ${a - b - c}, y está mal.`,
    `Subtract and add from left to right: ${a} − ${b} = ${a - b}, and then ${a - b} + ${c} = ${a - b + c}. If you start with ${b} + ${c}, you get ${a - b - c}, which is wrong.`));
}

// ─── La raya agrupa ───────────────────────────────────────────────────────────

function rayaAgrupa(rng) {
  const raya = par('La raya agrupa como un paréntesis', 'The bar (la raya) works like brackets');
  // Con suma, la buena es siempre la menor de las opciones; con resta (la mayoría), no.
  const resta = rng.azar() < 0.65;
  const signo = resta ? '−' : '+';
  const op = (x, y) => (resta ? x - y : x + y);
  if (rng.azar() < 0.5) {
    const d = rng.elegir([2, 2, 3, 5]);
    const { m, n } = sortea(
      () => ({ m: rng.entero(1, 12), n: rng.entero(1, 6) }),
      x => x.m !== x.n && x.m * d <= 30 && x.n * d <= 20 && (resta ? x.m > x.n * d : x.m + x.n <= 10)
        && distintos(op(x.m, x.n), op(x.m * d, x.n), op(x.m, x.n * d), op(x.m, x.n) * d),
    );
    const [a, b] = [d * m, d * n];
    const [arriba, buena] = [op(a, b), op(m, n)];
    const toda = resta ? par('toda la resta', 'the whole subtraction') : par('toda la suma', 'the whole sum');
    return pregunta(rng, {
      enunciado: CUANTO, cuenta: frac(`${a} ${signo} ${b}`, d), buena: String(buena),
      falsas: [
        { texto: String(op(a, n)), error: 'divide-solo-el-segundo', porque: par(`Has dividido solo el ${b}. La raya está debajo de ${toda.es}: ${a} ${signo} ${b} = ${arriba}.`, `You only divided ${b}. The bar is under ${toda.en}: ${a} ${signo} ${b} = ${arriba}.`) },
        { texto: String(op(m, b)), error: 'divide-solo-el-primero', porque: par(`Has dividido solo el ${a}. La raya está debajo de ${toda.es}: ${a} ${signo} ${b} = ${arriba}.`, `You only divided ${a}. The bar is under ${toda.en}: ${a} ${signo} ${b} = ${arriba}.`) },
        { texto: String(arriba), error: 'olvida-dividir', porque: par(`${arriba} es lo de arriba: falta dividirlo entre ${d}.`, `${arriba} is the top part: you still have to divide it by ${d}.`) },
      ],
      solucion: par(`${raya.es}: primero lo de arriba, ${a} ${signo} ${b} = ${arriba}, y después ${arriba} : ${d} = ${buena}.`, `${raya.en}: first the top, ${a} ${signo} ${b} = ${arriba}, and then ${arriba} ÷ ${d} = ${buena}.`),
    });
  }
  const d = rng.elegir([2, 3]);
  const { m, b, c } = sortea(
    () => ({ m: rng.entero(1, 15), b: d * rng.entero(1, 2), c: rng.entero(2, 4) }),
    x => x.c !== d && x.b * x.c <= 24 && x.m * d <= 30 && x.m * d !== x.b && (resta ? x.m > x.b * x.c : x.m <= 4)
      && distintos(op(x.m * d, x.b) * x.c / d, op(x.m * d, x.b * x.c), resta ? x.m - x.b * x.c : x.m * d + x.b * x.c / d),
  );
  const a = d * m;
  const prod = b * c;
  const [arriba, buena] = [op(a, prod), op(m, prod / d)];
  return pregunta(rng, {
    enunciado: CUANTO, cuenta: frac(`${a} ${signo} ${b} · ${c}`, d), buena: String(buena),
    falsas: [
      { texto: String(op(a, b) * c / d), error: 'no-multiplica-primero', porque: par(`Arriba has empezado por ${a} ${signo} ${b}, y primero va la multiplicación: ${b} · ${c} = ${prod}.`, `On the top you started with ${a} ${signo} ${b}, but the multiplication comes first: ${b} · ${c} = ${prod}.`) },
      resta
        ? { texto: String(m - prod), error: 'divide-solo-el-primero', porque: par(`Has dividido solo el ${a}. La raya está debajo de todo: ${a} − ${prod} = ${arriba}.`, `You only divided ${a}. The bar is under everything: ${a} − ${prod} = ${arriba}.`) }
        : { texto: String(a + prod / d), error: 'divide-solo-el-segundo', porque: par(`Has dividido solo ${b} · ${c}. La raya está debajo de todo: ${a} + ${prod} = ${arriba}.`, `You only divided ${b} · ${c}. The bar is under everything: ${a} + ${prod} = ${arriba}.`) },
      { texto: String(arriba), error: 'olvida-dividir', porque: par(`${arriba} es lo de arriba: falta dividirlo entre ${d}.`, `${arriba} is the top part: you still have to divide it by ${d}.`) },
    ],
    solucion: par(`${raya.es}: primero lo de arriba, ${a} ${signo} ${b} · ${c} = ${a} ${signo} ${prod} = ${arriba}, y después ${arriba} : ${d} = ${buena}.`, `${raya.en}: first the top, ${a} ${signo} ${b} · ${c} = ${a} ${signo} ${prod} = ${arriba}, and then ${arriba} ÷ ${d} = ${buena}.`),
  });
}

// ─── El resto, menor que el divisor ───────────────────────────────────────────

function restoMenorQueDivisor(rng) {
  const { d, q, r } = sortea(() => { const d = rng.entero(4, 9); return { d, q: rng.entero(3, 9), r: rng.entero(1, d - 1) }; }, x => x.q !== x.r);
  const D = d * q + r;
  const op = (x, y) => par(`Cociente ${x} y resto ${y}`, `Quotient ${x} and remainder ${y}`);
  return pregunta(rng, {
    enunciado: par('¿Cuáles son el cociente y el resto de esta división?', 'What are the quotient and the remainder of this division?'),
    cuenta: conDiv(s => `${D} ${s} ${d}`), buena: op(q, r),
    falsas: [
      { texto: op(q - 1, r + d), error: 'resto-mayor-que-divisor', porque: par(`Si sobran ${r + d}, todavía cabe otro ${d}. El resto tiene que ser menor que el divisor.`, `If ${r + d} are left over, another ${d} still fits. The remainder must be less than the divisor.`) },
      { texto: op(q + 1, d - r), error: 'cociente-se-pasa', porque: par(`Te has pasado: ${d} · ${q + 1} = ${d * (q + 1)}, que es más que ${D}.`, `That is too much: ${d} · ${q + 1} = ${d * (q + 1)}, which is more than ${D}.`) },
      { texto: op(r, q), error: 'cambia-cociente-y-resto', porque: par(`Los has cambiado de sitio: ${d} · ${r} + ${q} = ${d * r + q}, y no ${D}.`, `You swapped them (los has cambiado): ${d} · ${r} + ${q} = ${d * r + q}, not ${D}.`) },
    ],
    solucion: par(`${d} · ${q} = ${d * q}, y de ${d * q} a ${D} ${r === 1 ? 'va' : 'van'} ${r}. Cociente ${q} y resto ${r}, que es menor que ${d}: ${D} = ${d} · ${q} + ${r}.`, `${d} · ${q} = ${d * q}, and ${D} − ${d * q} = ${r}. Quotient ${q} and remainder ${r}, which is less than ${d}: ${D} = ${d} · ${q} + ${r}.`),
  });
}

// ─── Qué cuenta resuelve el problema ──────────────────────────────────────────

/** Precios creíbles en euros, en números naturales: `p` y `q` son [mínimo, máximo]. */
export const COMPRAS = [
  { cosas: par('cuadernos', 'notebooks'), cada: par('cada uno', 'each'), p: [2, 4] },
  { cosas: par('bocadillos', 'sandwiches'), cada: par('cada uno', 'each'), p: [3, 5] },
  { cosas: par('entradas de cine', 'cinema tickets'), cada: par('cada una', 'each'), p: [6, 8] },
];
export const GRUPOS = [
  { p: [6, 8], q: [3, 5], texto: (n, p, q) => par(`${n} amigos van al cine. Cada uno paga ${p} € por la entrada y ${q} € por las palomitas. ¿Qué cuenta da lo que pagan entre todos?`, `${n} friends go to the cinema. Each one pays €${p} for the ticket and €${q} for the popcorn. Which calculation gives the total they pay?`) },
  { p: [5, 9], q: [3, 6], texto: (n, p, q) => par(`${n} amigos van de excursión. Cada uno paga ${p} € por el autobús y ${q} € por el museo. ¿Qué cuenta da lo que pagan entre todos?`, `${n} friends go on a trip. Each one pays €${p} for the bus and €${q} for the museum. Which calculation gives the total they pay?`) },
];

function cuentaDelProblema(rng) {
  const caso = rng.elegir(['vuelta', 'grupo', 'dos-compras']);
  if (caso === 'vuelta') {
    const c = rng.elegir(COMPRAS);
    const { E, n, p } = sortea(
      () => ({ E: rng.elegir([20, 50]), n: rng.entero(3, 6), p: rng.entero(...c.p) }),
      x => x.n * x.p < x.E && x.E !== 2 * x.n * x.p,
    );
    return pregunta(rng, {
      enunciado: par(`Tienes ${E} € y compras ${n} ${c.cosas.es} a ${p} € ${c.cada.es}. ¿Qué cuenta da el dinero que te queda?`, `You have €${E} and you buy ${n} ${c.cosas.en} at €${p} ${c.cada.en}. Which calculation gives the money you have left (te queda)?`),
      buena: `${E} − ${n} · ${p}`,
      falsas: [
        { texto: `(${E} − ${n}) · ${p}`, error: 'parentesis-que-no-toca', porque: par(`Ahí restas ${n} ${c.cosas.es} a ${E} €. Lo que se resta es el dinero que gastas: ${n} · ${p}.`, `Here you subtract ${n} ${c.cosas.en} from €${E}. You have to subtract the money you spend: ${n} · ${p}.`) },
        { texto: `${E} − (${n} + ${p})`, error: 'suma-en-vez-de-multiplicar', porque: par(`${n} ${c.cosas.es} a ${p} € no cuestan ${n} + ${p}, sino ${n} · ${p}.`, `${n} ${c.cosas.en} at €${p} each do not cost ${n} + ${p}. They cost ${n} · ${p}.`) },
        { texto: `${n} · ${p}`, error: 'se-queda-a-medias', porque: par(`${n} · ${p} es lo que gastas. Falta restarlo de los ${E} € que tenías.`, `${n} · ${p} is the money you spend. You still have to subtract it from €${E}.`) },
      ],
      solucion: par(`Gastas ${n} · ${p} = ${n * p} €, y eso se lo restas a los ${E} €: ${E} − ${n} · ${p}. No hace falta paréntesis: la multiplicación va primero.`, `You spend ${n} · ${p} = €${n * p}, and you subtract it from €${E}: ${E} − ${n} · ${p}. You do not need brackets: the multiplication comes first.`),
    });
  }
  if (caso === 'grupo') {
    const c = rng.elegir(GRUPOS);
    const [n, p, q] = [rng.entero(3, 6), rng.entero(...c.p), rng.entero(...c.q)];
    return pregunta(rng, {
      enunciado: c.texto(n, p, q), buena: `${n} · (${p} + ${q})`,
      falsas: [
        { texto: `${n} · ${p} + ${q}`, error: 'olvida-el-parentesis', porque: par(`Sin paréntesis, los ${q} € solo se cuentan una vez, y los pagan los ${n} amigos.`, `Without brackets, the €${q} is counted only once, but all ${n} friends pay it.`) },
        { texto: `${n} + ${p} + ${q}`, error: 'suma-en-vez-de-multiplicar', porque: par(`Has sumado amigos con euros. Cada uno paga ${p} + ${q}, y son ${n} amigos: hay que multiplicar.`, `You added friends and euros. Each one pays ${p} + ${q}, and there are ${n} friends: you have to multiply.`) },
        { texto: `${p} + ${q}`, error: 'se-queda-a-medias', porque: par(`${p} + ${q} es lo que paga un solo amigo, y son ${n}.`, `${p} + ${q} is what only one friend pays, and there are ${n} friends.`) },
      ],
      solucion: par(`Cada uno paga ${p} + ${q} euros y son ${n} amigos: ${n} · (${p} + ${q}) = ${n} · ${p + q} = ${n * (p + q)} €. El paréntesis hace falta para sumar antes de multiplicar.`, `Each one pays ${p} + ${q} euros and there are ${n} friends: ${n} · (${p} + ${q}) = ${n} · ${p + q} = €${n * (p + q)}. You need the brackets to add before you multiply.`),
    });
  }
  const { n, m, p, q } = sortea(() => ({ n: rng.entero(2, 5), m: rng.entero(2, 6), p: rng.entero(3, 5), q: 2 }), x => x.n !== x.m);
  return pregunta(rng, {
    enunciado: par(`Compras ${n} cuadernos a ${p} € cada uno y ${m} bolígrafos a ${q} € cada uno. ¿Qué cuenta da lo que pagas?`, `You buy ${n} notebooks at €${p} each and ${m} pens at €${q} each. Which calculation gives the total you pay?`),
    buena: `${n} · ${p} + ${m} · ${q}`,
    falsas: [
      { texto: `(${n} + ${m}) · (${p} + ${q})`, error: 'suma-todo-y-multiplica', porque: par(`Así pagarías ${p} + ${q} euros por cada cosa. Cada cuaderno cuesta ${p} € y cada bolígrafo, ${q} €.`, `This way every item costs ${p} + ${q} euros. Each notebook costs €${p} and each pen costs €${q}.`) },
      { texto: `${n} + ${p} + ${m} + ${q}`, error: 'suma-en-vez-de-multiplicar', porque: par(`${n} cuadernos a ${p} € no cuestan ${n} + ${p}, sino ${n} · ${p}.`, `${n} notebooks at €${p} each do not cost ${n} + ${p}. They cost ${n} · ${p}.`) },
      { texto: `${n} · ${p} + ${m}`, error: 'olvida-un-precio', porque: par(`Has sumado ${m} bolígrafos, no lo que cuestan: ${m} · ${q}.`, `You added ${m} pens, not what they cost: ${m} · ${q}.`) },
    ],
    solucion: par(`Los cuadernos cuestan ${n} · ${p} = ${n * p} € y los bolígrafos, ${m} · ${q} = ${m * q} €. En total, ${n} · ${p} + ${m} · ${q} = ${n * p + m * q} €.`, `The notebooks cost ${n} · ${p} = €${n * p} and the pens cost ${m} · ${q} = €${m * q}. The total is ${n} · ${p} + ${m} · ${q} = €${n * p + m * q}.`),
  });
}

// ─── Potencias de la misma base ───────────────────────────────────────────────

function mismaBase(rng) {
  const a = rng.elegir([2, 3, 4, 5, 6, 7, 10]);
  const enunciado = par('¿Qué potencia es igual a esta expresión?', 'Which power is equal to this expression?');
  if (rng.azar() < 0.6) {
    const { m, n } = sortea(() => ({ m: rng.entero(2, 5), n: rng.entero(2, 5) }), x => x.m * x.n !== x.m + x.n);
    return pregunta(rng, {
      enunciado, cuenta: `${pot(a, m)} · ${pot(a, n)}`, buena: pot(a, m + n),
      falsas: [
        { texto: pot(a, m * n), error: 'multiplica-los-exponentes', porque: par(`Has multiplicado los exponentes. El ${a} aparece ${m} veces y luego otras ${n}: ${m} + ${n} = ${m + n}.`, `You multiplied the exponents. ${a} appears ${m} times and then ${n} more times: ${m} + ${n} = ${m + n}.`) },
        { texto: pot(a * a, m + n), error: 'multiplica-las-bases', porque: par(`Has multiplicado también las bases. El número que se repite es ${a}, no ${a * a}.`, `You multiplied the bases too. The number that repeats is ${a}, not ${a * a}.`) },
        { texto: pot(a * a, m * n), error: 'multiplica-todo', porque: par(`Has multiplicado las bases y los exponentes. La base se queda en ${a} y los exponentes se suman.`, `You multiplied the bases and the exponents. The base stays ${a} and you add the exponents.`) },
      ],
      solucion: par(`La base es la misma, ${a}, y los exponentes se suman: ${m} + ${n} = ${m + n}. Queda ${pot(a, m + n)}, porque el ${a} aparece ${m + n} veces en total.`, `The base is the same, ${a}, and you add the exponents: ${m} + ${n} = ${m + n}. You get ${pot(a, m + n)}, because ${a} appears ${m + n} times in total.`),
    });
  }
  const { m, n } = sortea(() => ({ m: rng.elegir([6, 8, 9, 10]), n: rng.entero(2, 4) }), x => x.m % x.n === 0 && x.m - x.n !== x.m / x.n);
  return pregunta(rng, {
    enunciado, cuenta: conDiv(s => `${pot(a, m)} ${s} ${pot(a, n)}`), buena: pot(a, m - n),
    falsas: [
      { texto: pot(a, m / n), error: 'divide-los-exponentes', porque: par(`Has dividido los exponentes. El ${a} aparece ${m} veces y se quitan ${n}: ${m} − ${n} = ${m - n}.`, `You divided the exponents. ${a} appears ${m} times and you take away ${n}: ${m} − ${n} = ${m - n}.`) },
      { texto: pot(1, m - n), error: 'divide-las-bases', porque: par(`Has dividido también las bases. La base se queda en ${a}.`, `You divided the bases too. The base stays ${a}.`) },
      { texto: pot(a, m + n), error: 'suma-en-la-division', porque: par(`Los exponentes se suman al multiplicar. Al dividir, se restan: ${m} − ${n} = ${m - n}.`, `You add the exponents when you multiply. When you divide, you subtract them: ${m} − ${n} = ${m - n}.`) },
    ],
    solucion: par(`La base es la misma, ${a}, y al dividir los exponentes se restan: ${m} − ${n} = ${m - n}. Queda ${pot(a, m - n)}.`, `The base is the same, ${a}, and when you divide you subtract the exponents: ${m} − ${n} = ${m - n}. You get ${pot(a, m - n)}.`),
  });
}

export const PREGUNTAS = [
  { id: 'u1-square-o-square-root', destreza: 'U1-3B-12', peso: 3, generar: cuadradoORaiz },
  { id: 'u1-resto-en-un-problema', destreza: 'U1-4C-12', peso: 3, generar: restoEnProblema },
  { id: 'u1-estimar-suma', destreza: 'U1-1C-14', peso: 3, generar: estimarSuma },
  { id: 'u1-exponente-cero-y-uno', destreza: 'U1-3C-06', peso: 3, generar: potenciasEspeciales },
  { id: 'u1-igualdad-falsa', destreza: 'U1-2C-13', peso: 3, generar: igualdadFalsa },
  { id: 'u1-raiz-entre-dos', destreza: 'U1-3C-23', peso: 2, generar: raizEntreDos },
  { id: 'u1-raya-agrupa', destreza: 'U1-3A-07', peso: 2, generar: rayaAgrupa },
  { id: 'u1-resto-menor-que-divisor', destreza: 'U1-2C-03', peso: 2, generar: restoMenorQueDivisor },
  { id: 'u1-exponente-solo-su-base', destreza: 'U1-3A-06', peso: 2, generar: exponenteSoloSuBase },
  { id: 'u1-cuadrado-de-suma', destreza: 'U1-1A-12', peso: 2, generar: cuadradoDeSuma },
  { id: 'u1-jerarquia', destreza: 'U1-1A-01', peso: 2, generar: jerarquia },
  { id: 'u1-cuenta-del-problema', destreza: 'U1-4C-01', peso: 2, generar: cuentaDelProblema },
  { id: 'u1-raiz-cuadrada', destreza: 'U1-3C-11', peso: 2, generar: raizCuadrada },
  { id: 'u1-misma-base', destreza: 'U1-3C-15', peso: 1, generar: mismaBase },
];
