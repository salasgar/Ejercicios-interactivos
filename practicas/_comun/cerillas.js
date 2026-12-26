// Cerillas en fila (tarea 291, D6.4 de comun/IDEAS-DE-LA-WEB.md): polígonos de k lados en fila, cada uno
// comparte un lado con el de al lado. La figura n tiene (k − 1)n + 1 cerillas: triángulos 2n + 1, cuadrados
// 3n + 1, casitas (pentágonos) 4n + 1 y hexágonos 5n + 1. Lo usan dos prácticas de la unidad 6:
//   · valor-numerico, ejercicio 4 (hacia delante, U6-1C-10 y 1C-11): ¿cuántas cerillas tiene la figura n?
//   · problemas-ecuaciones, ejercicio 6 (hacia atrás, U6-2A-04 y 4A-08): ¿qué figura tiene N cerillas?
//     La mitad de las veces no hay ninguna (la ecuación no da un número natural).
// Lógica pura (generadores, errores con nombre, el dibujo como texto SVG) y sus textos { es, en }. Sin DOM.

// ─── Cotas (IDEAS-DE-LA-WEB, «Notas de entrada para la app») ────────────────────────────────────
export const LADOS = [3, 4, 5, 6];
export const N_MIN = 5;          // hacia delante: la figura n, de 5 a 60 (la 1, la 2 y la 3 están dibujadas)
export const N_MAX = 60;
export const CERILLAS_MIN = 20;  // hacia atrás: N cerillas, de 20 a 300
export const CERILLAS_MAX = 300;

// La hoja 1 de la U6 (ejercicio 3b) pregunta por 20 hexágonos (101 cerillas): ni hacia delante ni hacia atrás.
// Y los ejemplos de las introducciones: la figura 10 de cuadrados (31 cerillas) en valor-numerico 4, y la
// figura 20 de cuadrados (61) y las 62 cerillas que no son ninguna en problemas-ecuaciones 6.
export const RESERVADOS = [{ k: 6, n: 20 }, { k: 4, n: 10 }, { k: 4, n: 20 }, { k: 4, N: 62 }];
const reservadoDelante = (k, n) => RESERVADOS.some(r => r.k === k && r.n === n);
const reservadoAtras = (k, N) => RESERVADOS.some(r => r.k === k && (r.N ?? cerillas(r.k, r.n)) === N);

export const cerillas = (k, n) => (k - 1) * n + 1;
/** La figura que tiene N cerillas, o null si no hay ninguna. */
export const figuraDe = (k, N) => ((N - 1) % (k - 1) === 0 && N > 1 ? (N - 1) / (k - 1) : null);
/** «3n + 1». */
export const formula = k => `${k - 1}n + 1`;
export const formulaHtml = k => `${k - 1}<i>n</i> + 1`;

// ─── El dibujo ──────────────────────────────────────────────────────────────────────────────────

const S = 30;                       // lado, en unidades del SVG
const R3 = Math.sqrt(3);
const redondo = v => Math.round(v * 100) / 100;

/** Los polígonos de la figura n (listas de vértices). */
function poligonos(k, n) {
  const lista = [];
  for (let i = 0; i < n; i++) {
    if (k === 3) {
      // Tira de triángulos, uno hacia arriba y otro hacia abajo.
      const j = Math.floor(i / 2), h = S * R3 / 2;
      lista.push(i % 2 === 0
        ? [[j * S, h], [(j + 1) * S, h], [j * S + S / 2, 0]]
        : [[j * S + S / 2, 0], [(j + 1) * S + S / 2, 0], [(j + 1) * S, h]]);
    } else if (k === 4) {
      lista.push([[i * S, 0], [(i + 1) * S, 0], [(i + 1) * S, S], [i * S, S]]);
    } else if (k === 5) {
      // Casita: el suelo, dos paredes y dos lados del tejado (el cuadrado sin el techo).
      const t = S * 0.6;
      lista.push([[i * S, t + S], [(i + 1) * S, t + S], [(i + 1) * S, t], [i * S + S / 2, 0], [i * S, t]]);
    } else {
      // Hexágonos con un vértice arriba: comparten el lado vertical.
      const w = S * R3, cx = i * w + w / 2, cy = S;
      lista.push([0, 1, 2, 3, 4, 5].map(m => {
        const a = Math.PI / 6 + m * Math.PI / 3;
        return [cx + S * Math.cos(a), cy + S * Math.sin(a)];
      }));
    }
  }
  return lista;
}

/** Los segmentos (cerillas) de la figura n, sin repetir los lados compartidos. */
export function segmentos(k, n) {
  const vistos = new Map();
  for (const p of poligonos(k, n)) {
    p.forEach((a, m) => {
      const b = p[(m + 1) % p.length];
      const [u, v] = [a, b].map(q => q.map(redondo)).sort((q1, q2) => q1[0] - q2[0] || q1[1] - q2[1]);
      const clave = `${u}|${v}`;
      if (!vistos.has(clave)) vistos.set(clave, [u, v]);
    });
  }
  return [...vistos.values()];
}

/** La figura n como SVG: cada lado es una cerilla (palo y cabeza), con un hueco en los vértices. */
export function svgFigura(k, n, { alto = 54, titulo = '' } = {}) {
  const segs = segmentos(k, n);
  const xs = segs.flat().map(q => q[0]), ys = segs.flat().map(q => q[1]);
  const m = 5;
  const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m;
  const ancho = Math.max(...xs) - x0 + m, largo = Math.max(...ys) - y0 + m;
  const palos = segs.map(([a, b]) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const p = [a[0] + dx * 0.08, a[1] + dy * 0.08], q = [b[0] - dx * 0.08, b[1] - dy * 0.08];
    const f = v => redondo(v);
    return `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="#d29a4e" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.7" fill="#b3261e"/>`;
  }).join('');
  const w = redondo(alto * ancho / largo);
  return `<svg class="cerillas-svg" viewBox="${redondo(x0)} ${redondo(y0)} ${redondo(ancho)} ${redondo(largo)}" width="${w}" height="${alto}" role="img"${titulo ? ` aria-label="${titulo}"` : ''}>${palos}</svg>`;
}

// ─── Textos ─────────────────────────────────────────────────────────────────────────────────────

export const NOMBRES = {
  3: { es: 'triángulos', en: 'triangles', uno: { es: 'triángulo', en: 'triangle' }, nuevo: 'nuevo' },
  4: { es: 'cuadrados', en: 'squares', uno: { es: 'cuadrado', en: 'square' }, nuevo: 'nuevo' },
  5: { es: 'casitas (pentágonos)', en: 'houses (pentagons)', uno: { es: 'casita', en: 'house' }, nuevo: 'nueva' },
  6: { es: 'hexágonos', en: 'hexagons', uno: { es: 'hexágono', en: 'hexagon' }, nuevo: 'nuevo' },
};

export const TXC = {
  fila: {
    es: k => `Con cerillas se hace una fila de ${NOMBRES[k].es}: ${k === 5 ? 'cada una comparte un lado con la de al lado' : 'cada uno comparte un lado con el de al lado'}.`,
    en: k => `A row of ${NOMBRES[k].en} is made with matchsticks (cerillas): each one shares a side with the next one.`,
  },
  figura: { es: (n, c) => `Figura ${n}: ${c} cerillas`, en: (n, c) => `Figure ${n}: ${c} matchsticks` },
  formula: {
    es: k => `La figura <i>n</i> tiene ${formulaHtml(k)} cerillas.`,
    en: k => `Figure <i>n</i> has ${formulaHtml(k)} matchsticks.`,
  },
  porque: {
    // Por qué es (k − 1)n + 1, con los números del ítem.
    es: k => `Cada ${NOMBRES[k].uno.es} ${NOMBRES[k].nuevo} añade ${k - 1} cerillas (el lado que comparte ya estaba), y hay 1 más: el primer lado de la izquierda.`,
    en: k => `Each new ${NOMBRES[k].uno.en} adds ${k - 1} matchsticks (the side it shares was already there), plus 1 more: the first side on the left.`,
  },
};

const N_ = '<i>n</i>';
const segunda = { es: t => t.replace(/^Ha /, 'Has '), en: t => `You ${t.charAt(0).toLowerCase()}${t.slice(1)}` };
/** El nombre de un error en segunda persona («Has olvidado…», «You forgot…»). */
export const errorEnSegunda = (errores, id, idioma) => segunda[idioma](errores[id][idioma]);

Object.assign(TXC, {
  pregunta: { es: n => `¿Cuántas cerillas tiene la figura ${n}?`, en: n => `How many matchsticks does figure ${n} have?` },
  fijate: { es: 'Fíjate en cuántas cerillas añade cada figura.', en: 'Look at how many matchsticks each figure adds.' },
  campoDelante: { es: 'Número de cerillas', en: 'Number of matchsticks' },
  bienDelante: {
    es: it => `Bien: la figura ${it.n} tiene <span class="cuenta">${cuentaDelante(it)}</span> cerillas.`,
    en: it => `Right: figure ${it.n} has <span class="cuenta">${cuentaDelante(it)}</span> matchsticks.`,
  },
  solucionDelante: {
    es: it => `La figura ${it.n} tiene <span class="cuenta">${cuentaDelante(it)}</span> cerillas.`,
    en: it => `Figure ${it.n} has <span class="cuenta">${cuentaDelante(it)}</span> matchsticks.`,
  },
  // Lo que ha pasado, con los números del ítem (después va la solución).
  porQueDelante: {
    'olvida-el-uno': {
      es: ({ k, n }) => `${k - 1} · ${n} = ${(k - 1) * n} son las que añade cada ${NOMBRES[k].uno.es}; falta la primera: ${(k - 1) * n} + 1.`,
      en: ({ k, n }) => `${k - 1} · ${n} = ${(k - 1) * n} are the ones each ${NOMBRES[k].uno.en} adds; the first one is missing: ${(k - 1) * n} + 1.`,
    },
    'cada-figura-entera': {
      es: ({ k, n }) => `${k} · ${n} = ${k * n} cuenta dos veces los ${n - 1} lados que se comparten.`,
      en: ({ k, n }) => `${k} · ${n} = ${k * n} counts twice the ${n - 1} sides that are shared.`,
    },
    'suma-antes-de-multiplicar': {
      es: ({ k, n }) => `Primero se multiplica y después se suma: ${k - 1} · ${n} + 1 = ${(k - 1) * n} + 1, no ${k - 1} · ${n + 1}.`,
      en: ({ k, n }) => `First multiply, then add: ${k - 1} · ${n} + 1 = ${(k - 1) * n} + 1, not ${k - 1} · ${n + 1}.`,
    },
    'pega-el-numero': {
      es: ({ k, n }) => `${k - 1}${N_} con ${N_} = ${n} es ${k - 1} · ${n} = ${(k - 1) * n}, no ${k - 1}${n}.`,
      en: ({ k, n }) => `${k - 1}${N_} with ${N_} = ${n} is ${k - 1} · ${n} = ${(k - 1) * n}, not ${k - 1}${n}.`,
    },
    'una-vez-de-mas': {
      es: ({ k, n }) => `La figura 1 ya tiene ${k}; hasta la figura ${n} hay ${n - 1} figuras más, no ${n}: ${k} + ${k - 1} · ${n - 1} = ${cerillas(k, n)}.`,
      en: ({ k, n }) => `Figure 1 already has ${k}; up to figure ${n} there are ${n - 1} more figures, not ${n}: ${k} + ${k - 1} · ${n - 1} = ${cerillas(k, n)}.`,
    },
    'una-vez-de-menos': {
      es: ({ k, n }) => `La figura 1 ya tiene ${k}; hasta la figura ${n} hay ${n - 1} figuras más, no ${n - 2}: ${k} + ${k - 1} · ${n - 1} = ${cerillas(k, n)}.`,
      en: ({ k, n }) => `Figure 1 already has ${k}; up to figure ${n} there are ${n - 1} more figures, not ${n - 2}: ${k} + ${k - 1} · ${n - 1} = ${cerillas(k, n)}.`,
    },
    'otra-respuesta': { es: () => '', en: () => '' },
  },
});

/** El feedback de «hacia delante» con el valor que ha escrito el alumno. */
export function feedbackDelante(item, valor, { idioma, tt }) {
  const error = errorDelante(item, valor);
  const porque = tt(TXC.porque)(item.k);
  if (error === null) return `${tt(TXC.bienDelante)(item)} ${porque}`;
  const que = error === 'otra-respuesta' ? '' : `${errorEnSegunda(ERRORES_DELANTE, error, idioma)}: ${tt(TXC.porQueDelante[error])(item)} `;
  return `${que}${tt(TXC.solucionDelante)(item)} ${porque}`;
}

/** «No lo sé» de «hacia delante». */
export function explicaDelante(item, { tt, idioma }) {
  const { k, n } = item;
  const lista = item.modo === 'formula'
    ? [tt({ es: `Sustituye ${N_} por ${n} en ${formulaHtml(k)}: primero se multiplica y después se suma.`, en: `Replace ${N_} with ${n} in ${formulaHtml(k)}: first multiply, then add.` }),
      tt(TXC.solucionDelante)(item)]
    : [tt(TXC.porque)(k),
      tt({ es: `Así, la figura ${N_} tiene ${formulaHtml(k)} cerillas (con ${N_} = 1, ${k - 1} · 1 + 1 = ${k}).`, en: `So figure ${N_} has ${formulaHtml(k)} matchsticks (with ${N_} = 1, ${k - 1} · 1 + 1 = ${k}).` }),
      tt(TXC.solucionDelante)(item)];
  const fin = idioma === 'es' ? `La respuesta es <span class="cuenta">${cerillas(k, n)}</span>.` : `The answer is <span class="cuenta">${cerillas(k, n)}</span>.`;
  return `<ol class="pasos-ayuda">${lista.map(p => `<li>${p}</li>`).join('')}</ol>${fin}`;
}

/** Las figuras 1, 2 y 3 dibujadas, cada una con su número de cerillas debajo (HTML). */
export function htmlFiguras(k, { tt }) {
  return `<div class="cerillas-figuras">${[1, 2, 3].map(n => `<figure class="cerillas-figura">${svgFigura(k, n, { titulo: tt(TXC.figura)(n, cerillas(k, n)) })}`
    + `<figcaption>${tt(TXC.figura)(n, cerillas(k, n))}</figcaption></figure>`).join('')}</div>`;
}

// ─── Hacia delante (valor-numerico, ejercicio 4) ────────────────────────────────────────────────
// Dos modos: con la fórmula escrita (dos tercios; U6-1C-10, sustituir) o mirando el patrón (un tercio; U6-1C-11,
// el reto de la sesión 2: cada figura añade k − 1). Una sola pregunta: cuántas cerillas tiene la figura n.

export const ERRORES_DELANTE = {
  'olvida-el-uno': { es: 'Ha olvidado la cerilla del principio (el + 1)', en: 'Forgot the first matchstick (the + 1)' },
  'cada-figura-entera': { es: 'Ha contado cada polígono con todos sus lados, como si no compartieran ninguno', en: 'Counted every shape with all its sides, as if they shared none' },
  'suma-antes-de-multiplicar': { es: 'Ha sumado antes de multiplicar', en: 'Added before multiplying' },
  'pega-el-numero': { es: 'Ha pegado el número a la cifra de delante en vez de multiplicar', en: 'Wrote the number next to the other one instead of multiplying' },
  'una-vez-de-mas': { es: 'Ha sumado una vez de más lo que añade cada figura', en: 'Added the step one time too many' },
  'una-vez-de-menos': { es: 'Ha sumado una vez de menos lo que añade cada figura', en: 'Added the step one time too few' },
  'otra-respuesta': { es: 'Ha dado otro número', en: 'Gave a different number' },
};

/** Los errores típicos de un ítem con su valor: [[id, valor], …], sin repetir ni coincidir con la buena. */
export function erroresDelante({ k, n, modo }) {
  const buena = cerillas(k, n);
  const c = [
    ['olvida-el-uno', (k - 1) * n],
    ['cada-figura-entera', k * n],
    ...(modo === 'formula'
      ? [['suma-antes-de-multiplicar', (k - 1) * (n + 1)], ['pega-el-numero', Number(`${k - 1}${n}`) + 1]]
      : [['una-vez-de-mas', k + (k - 1) * n], ['una-vez-de-menos', k + (k - 1) * (n - 2)]]),
  ];
  const vistos = new Set([buena]);
  return c.filter(([, v]) => !vistos.has(v) && vistos.add(v));
}

export const errorDelante = (item, valor) => {
  if (valor === cerillas(item.k, item.n)) return null;
  return erroresDelante(item).find(([, v]) => v === valor)?.[0] ?? 'otra-respuesta';
};

/** Ítem: { k, n, modo: 'formula' | 'patron' }. */
export function generarDelante(rng) {
  const modo = rng.azar() < 2 / 3 ? 'formula' : 'patron';
  for (;;) {
    const k = rng.elegir(LADOS), n = rng.entero(N_MIN, N_MAX);
    if (!reservadoDelante(k, n)) return { k, n, modo };
  }
}

/** La cuenta buena: «3 · 50 + 1 = 151». */
export const cuentaDelante = ({ k, n }) => `${k - 1} · ${n} + 1 = ${cerillas(k, n)}`;

// ─── Hacia atrás (problemas-ecuaciones, ejercicio 6) ─────────────────────────────────────────────
// Con la fórmula escrita: ¿qué figura tiene N cerillas? Se plantea (k − 1)n + 1 = N. La mitad de los ítems tienen
// figura (n natural) y la otra mitad no: entonces la respuesta es «ninguna» (U6-4A-08, la solución no vale).

export const ERRORES_ATRAS = {
  'sustituye-en-vez-de-resolver': { es: 'Ha sustituido el número de cerillas en la fórmula en vez de resolver la ecuación', en: 'Put the number of matchsticks into the formula instead of solving the equation' },
  'suma-en-vez-de-restar': { es: 'Ha pasado el 1 sumando, sin cambiarle el signo', en: 'Moved the 1 across by adding it, without changing its sign' },
  'divide-entre-los-lados': { es: 'Ha dividido entre los lados de cada polígono', en: 'Divided by the number of sides of each shape' },
  'figura-que-no-existe': { es: 'Ha redondeado a una figura que no tiene ese número de cerillas', en: 'Rounded to a figure that does not have that number of matchsticks' },
  'no-ve-la-figura': { es: 'Ha dicho que no hay ninguna figura, y sí la hay', en: 'Said there is no figure, but there is one' },
  'otra-respuesta': { es: 'Ha dado otro número', en: 'Gave a different number' },
};

/** Ítem: { k, N, n } (n = la figura, o null si no hay ninguna). */
export function generarAtras(rng) {
  const hay = rng.azar() < 0.5;
  for (;;) {
    const k = rng.elegir(LADOS);
    let N;
    if (hay) {
      const nMin = Math.ceil((CERILLAS_MIN - 1) / (k - 1)), nMax = Math.floor((CERILLAS_MAX - 1) / (k - 1));
      N = cerillas(k, rng.entero(nMin, nMax));
    } else {
      N = rng.entero(CERILLAS_MIN, CERILLAS_MAX);
      if (figuraDe(k, N) !== null) continue;
    }
    if (reservadoAtras(k, N)) continue;
    return { k, N, n: figuraDe(k, N) };
  }
}

/**
 * El error de una respuesta: un número (la figura que dice el alumno) o null («no hay ninguna»). Dividir N entre
 * k − 1 sin restar el 1 no tiene nombre propio: o da la figura buena al redondear, o da la de al lado, que ya es
 * «figura-que-no-existe».
 */
export function errorAtras({ k, N, n }, valor) {
  if (valor === n) return null;
  if (valor === null) return 'no-ve-la-figura';
  const exacta = (a, b) => (a % b === 0 ? a / b : null);
  const cociente = (N - 1) / (k - 1);
  const candidatos = [
    ['sustituye-en-vez-de-resolver', [cerillas(k, N)]],
    ['figura-que-no-existe', n === null ? [Math.floor(cociente), Math.ceil(cociente)] : []],
    ['suma-en-vez-de-restar', [exacta(N + 1, k - 1), Math.floor((N + 1) / (k - 1))]],
    ['divide-entre-los-lados', [exacta(N, k), exacta(N - 1, k)]],
  ];
  return candidatos.find(([, vs]) => vs.includes(valor))?.[0] ?? 'otra-respuesta';
}

// ─── Textos de «hacia atrás» ────────────────────────────────────────────────────────────────────

Object.assign(TXC, {
  preguntaAtras: { es: N => `¿Qué figura tiene ${N} cerillas?`, en: N => `Which figure has ${N} matchsticks?` },
  campoAtras: { es: 'Número de la figura', en: 'Number of the figure' },
  figuraN: { es: 'Figura', en: 'Figure' },
  ninguna: { es: N => `Ninguna figura tiene ${N} cerillas`, en: N => `No figure has ${N} matchsticks` },
  // La resolución: «3n + 1 = 100 → 3n = 99 → n = 99 : 3 = 33» o «… → 199 : 3 no es exacta».
  resolucion: {
    es: ({ k, N, n }) => `<span class="cuenta">${formulaHtml(k)} = ${N}</span> → <span class="cuenta">${k - 1}${N_} = ${N} − 1 = ${N - 1}</span> → `
      + (n !== null
        ? `<span class="cuenta">${N_} = ${N - 1} : ${k - 1} = ${n}</span>. Es la figura ${n}: <span class="cuenta">${k - 1} · ${n} + 1 = ${N}</span>.`
        : `<span class="cuenta">${N - 1} : ${k - 1}</span> no es exacta (sale ${Math.floor((N - 1) / (k - 1))} y sobra ${(N - 1) % (k - 1)}): ${N_} no es un número natural. `
          + `La figura ${Math.floor((N - 1) / (k - 1))} tiene ${cerillas(k, Math.floor((N - 1) / (k - 1)))} cerillas y la ${Math.floor((N - 1) / (k - 1)) + 1}, ${cerillas(k, Math.floor((N - 1) / (k - 1)) + 1)}: <strong>ninguna tiene ${N}</strong>.`),
    en: ({ k, N, n }) => `<span class="cuenta">${formulaHtml(k)} = ${N}</span> → <span class="cuenta">${k - 1}${N_} = ${N} − 1 = ${N - 1}</span> → `
      + (n !== null
        ? `<span class="cuenta">${N_} = ${N - 1} : ${k - 1} = ${n}</span>. It is figure ${n}: <span class="cuenta">${k - 1} · ${n} + 1 = ${N}</span>.`
        : `<span class="cuenta">${N - 1} : ${k - 1}</span> is not exact (it gives ${Math.floor((N - 1) / (k - 1))} with remainder ${(N - 1) % (k - 1)}): ${N_} is not a whole number. `
          + `Figure ${Math.floor((N - 1) / (k - 1))} has ${cerillas(k, Math.floor((N - 1) / (k - 1)))} matchsticks and figure ${Math.floor((N - 1) / (k - 1)) + 1} has ${cerillas(k, Math.floor((N - 1) / (k - 1)) + 1)}: <strong>none has ${N}</strong>.`),
  },
  porQueAtras: {
    'sustituye-en-vez-de-resolver': {
      es: ({ k, N }) => `${k - 1} · ${N} + 1 = ${cerillas(k, N)} son las cerillas de la figura ${N}; aquí se sabe cuántas cerillas hay (${N}) y se busca la figura: hay que resolver la ecuación.`,
      en: ({ k, N }) => `${k - 1} · ${N} + 1 = ${cerillas(k, N)} is the number of matchsticks in figure ${N}; here you know the matchsticks (${N}) and look for the figure: you have to solve the equation.`,
    },
    'suma-en-vez-de-restar': {
      es: ({ k, N }) => `El + 1 pasa al otro miembro restando: ${k - 1}${N_} = ${N} − 1, no ${N} + 1.`,
      en: ({ k, N }) => `The + 1 moves to the other side as − 1: ${k - 1}${N_} = ${N} − 1, not ${N} + 1.`,
    },
    'divide-entre-los-lados': {
      es: ({ k }) => `Cada ${NOMBRES[k].uno.es} ${NOMBRES[k].nuevo} añade ${k - 1} cerillas, no ${k}: el número que multiplica a ${N_} es ${k - 1}.`,
      en: ({ k }) => `Each new ${NOMBRES[k].uno.en} adds ${k - 1} matchsticks, not ${k}: the number in front of ${N_} is ${k - 1}.`,
    },
    'figura-que-no-existe': {
      es: ({ k, N }, v) => `la figura ${v} tiene ${k - 1} · ${v} + 1 = ${cerillas(k, v)} cerillas, no ${N}.`,
      en: ({ k, N }, v) => `figure ${v} has ${k - 1} · ${v} + 1 = ${cerillas(k, v)} matchsticks, not ${N}.`,
    },
    'no-ve-la-figura': {
      es: ({ k, N, n }) => `sí la hay, la figura ${n} tiene ${k - 1} · ${n} + 1 = ${N} cerillas.`,
      en: ({ k, N, n }) => `there is one, figure ${n} has ${k - 1} · ${n} + 1 = ${N} matchsticks.`,
    },
    'otra-respuesta': { es: () => '', en: () => '' },
  },
});

/** El feedback de «hacia atrás»: `valor` es la figura que dice el alumno, o null («ninguna»). */
export function feedbackAtras(item, valor, { idioma, tt }) {
  const error = errorAtras(item, valor);
  const res = tt(TXC.resolucion)(item);
  if (error === null) return `${idioma === 'es' ? 'Bien' : 'Right'}: ${res}`;
  const otra = !Number.isInteger(valor) || valor < 1
    ? (idioma === 'es' ? `${valor} no es la respuesta. ` : `${valor} is not the answer. `)
    : (idioma === 'es' ? `La figura ${valor} tiene ${cerillas(item.k, valor)} cerillas, no ${item.N}. ` : `Figure ${valor} has ${cerillas(item.k, valor)} matchsticks, not ${item.N}. `);
  const que = error === 'otra-respuesta'
    ? otra
    : `${errorEnSegunda(ERRORES_ATRAS, error, idioma)}: ${tt(TXC.porQueAtras[error])(item, valor)} `;
  return `${que}${res}`;
}

/** «No lo sé» de «hacia atrás». */
export function explicaAtras(item, { idioma, tt }) {
  const { k, N, n } = item;
  const regla = idioma === 'es'
    ? `Las cerillas son ${N}: plantea la ecuación ${formulaHtml(k)} = ${N} y resuélvela. Si ${N_} no sale un número natural, no hay ninguna figura con ${N} cerillas.`
    : `There are ${N} matchsticks: write the equation ${formulaHtml(k)} = ${N} and solve it. If ${N_} is not a whole number, no figure has ${N} matchsticks.`;
  const r = n !== null ? (idioma === 'es' ? `la figura ${n}` : `figure ${n}`) : tt(TXC.ninguna)(N);
  const fin = idioma === 'es' ? `La respuesta es «${r}».` : `The answer is “${r}”.`;
  return `${regla} ${tt(TXC.resolucion)(item)} ${fin}`;
}
