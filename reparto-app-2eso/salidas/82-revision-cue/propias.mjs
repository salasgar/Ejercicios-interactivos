// Tarea 82 (P2E): comprobaciones propias de las siete prácticas de CUE, por un segundo camino. Las fórmulas, los recuentos,
// la clasificación, los cambios de unidad y las vistas se calculan aquí, en coma flotante y con reglas escritas a mano (no con
// `_comun/cuerpos.js`), y se cotejan con lo que da cada práctica. Lo que no es un fallo pero conviene contar va a OBSERVA.
import { falla } from './comun.mjs';
import * as C from '../../../practicas/_comun/cuerpos.js';

export const OBSERVA = new Map();
const observa = k => OBSERVA.set(k, (OBSERVA.get(k) ?? 0) + 1);
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const num = f => (typeof f === 'number' ? f : f && typeof f === 'object' && 'num' in f ? Number(f.num) / Number(f.den) : Number(f));
const valorDe = m => num(m.valor);
const P14 = 3.14;
const r2 = x => Math.round(x * 100) / 100;
const txt = (x, idioma) => { const s = String(r2(x)); return idioma === 'en' ? s : s.replace('.', ','); };

// ───────────────────────────── 2e-poliedros ─────────────────────────────
function recuentoPropio(s) {
  if (s.tipo === 'cubo' || s.tipo === 'ortoedro') return { caras: 6, aristas: 12, vertices: 8 };
  if (s.tipo === 'prisma') return { caras: s.n + 2, aristas: 3 * s.n, vertices: 2 * s.n };
  if (s.tipo === 'piramide') return { caras: s.n + 1, aristas: 2 * s.n, vertices: s.n + 1 };
  throw new Error(s.tipo);
}
const LADOS = { triangular: 3, cuadrangular: 4, pentagonal: 5, hexagonal: 6, heptagonal: 7, octogonal: 8 };
/** ¿Vale el nombre para el cuerpo? Reglas de clase, escritas aquí (inclusivas: un cubo es un prisma). */
function vale(s, nombre) {
  const poli = ['cubo', 'ortoedro', 'prisma', 'piramide'].includes(s.tipo);
  const esPrisma = ['cubo', 'ortoedro', 'prisma'].includes(s.tipo);
  const esPir = s.tipo === 'piramide';
  const n = s.tipo === 'cubo' || s.tipo === 'ortoedro' ? 4 : s.n;
  const oblicuo = !!(s.oblicuo || s.oblicua);
  const cubo = s.tipo === 'cubo';
  const ortoedro = cubo || s.tipo === 'ortoedro' || (s.tipo === 'prisma' && s.n === 4 && !oblicuo);
  const m = /^(prisma|piramide)-(\w+)$/.exec(nombre);
  if (m && LADOS[m[2]]) return (m[1] === 'prisma' ? esPrisma : esPir) && n === LADOS[m[2]];
  switch (nombre) {
    case 'poliedro': return poli;
    case 'cuerpo-revolucion': return ['cilindro', 'cono', 'esfera'].includes(s.tipo);
    case 'prisma': return esPrisma;
    case 'piramide': return esPir;
    case 'cilindro': case 'cono': case 'esfera': return s.tipo === nombre;
    case 'cubo': return cubo;
    case 'ortoedro': return ortoedro;
    case 'tetraedro': return false; // las pirámides triangulares de la práctica no son regulares (y la práctica lo excluye)
    case 'paralelepipedo': return esPrisma && n === 4;
    case 'prisma-recto': return esPrisma && !oblicuo;
    case 'prisma-oblicuo': return esPrisma && oblicuo;
    case 'piramide-recta': return esPir && !oblicuo;
    case 'piramide-oblicua': return esPir && oblicuo;
    default: throw new Error(`nombre ${nombre}`);
  }
}
const REGULARES = { tetraedro: [4, 'triangulo'], cubo: [6, 'cuadrado'], octaedro: [8, 'triangulo'], dodecaedro: [12, 'pentagono'], icosaedro: [20, 'triangulo'] };

async function poliedros() {
  const L = await import('../../../practicas/2e-poliedros/logica.js');
  return {
    1(it) {
      const d = 'poliedros ej. 1';
      const r = recuentoPropio(it.cuerpo)[it.pedido];
      if (L.resultado1(it) !== r) falla(d, 'recuento distinto del propio', JSON.stringify(it));
      for (const c of L.cands1(it)) if (c.valor === r) falla(d, 'un candidato da la buena', JSON.stringify(it));
      for (const t of [`${r}`, ` ${r} `, `${r} ${it.pedido === 'vertices' ? 'vértices' : it.pedido}`]) if (L.error1(it, L.leerRespuesta(t).valor) !== null) falla(d, 'la buena no se acepta', t);
      if (it.cuerpo.tipo === 'ortoedro' && new Set([it.cuerpo.largo, it.cuerpo.ancho, it.cuerpo.alto]).size < 3) observa('poliedros ej. 1: ortoedro con dos medidas iguales');
    },
    2(it) {
      const d = 'poliedros ej. 2';
      const validas = it.opciones.filter(o => vale(it.cuerpo, o));
      if (validas.length !== 1) falla(d, `${validas.length} opciones valen (${it.modo})`, `${JSON.stringify(it.cuerpo)} ${it.opciones.join(', ')}`);
      if (!vale(it.cuerpo, it.correcta)) falla(d, 'la marcada no vale', JSON.stringify(it));
      if (new Set(it.opciones).size !== it.opciones.length) falla(d, 'opciones repetidas', it.opciones.join(', '));
      // Sin medidas a la vista: ¿se ofrece «cubo» ante un cuerpo que no lo es pero se le parece?
      if (it.opciones.includes('cubo') && it.correcta !== 'cubo') {
        const s = it.cuerpo;
        const dims = s.tipo === 'ortoedro' ? [s.largo, s.ancho, s.alto] : s.tipo === 'prisma' && s.n === 4 ? [s.lado, s.lado, s.altura] : null;
        if (dims) { const q = Math.max(...dims) / Math.min(...dims); observa(`poliedros ej. 2: «cubo» de distractor ante un ${s.tipo === 'ortoedro' ? 'ortoedro' : 'prisma cuadrangular'} (proporción ${q < 1.25 ? '< 1,25' : q < 1.5 ? '1,25-1,5' : '≥ 1,5'})`); }
      }
      if (it.opciones.includes('ortoedro') && it.correcta !== 'ortoedro' && it.cuerpo.tipo === 'prisma' && it.cuerpo.n === 4 && it.cuerpo.oblicuo) observa('poliedros ej. 2: «ortoedro» de distractor ante un prisma cuadrangular oblicuo');
    },
    3(it) {
      const d = 'poliedros ej. 3', x = it.datos;
      if (x.caras + x.vertices !== x.aristas + 2) falla(d, 'la terna no cumple Euler', JSON.stringify(x));
      const r = x[it.pedido];
      if (L.resultado3(it) !== r) falla(d, 'el dato que falta no es el propio', JSON.stringify(it));
      for (const c of L.cands3(it)) if (c.valor === r || c.valor <= 0) falla(d, 'candidato bueno o no positivo', JSON.stringify(c));
      const reales = [];
      for (let n = 3; n <= 8; n++) reales.push([n + 2, 3 * n, 2 * n], [n + 1, 2 * n, n + 1]);
      reales.push([4, 6, 4], [6, 12, 8], [8, 12, 6], [12, 30, 20], [20, 30, 12]);
      if (!reales.some(([c, a, v]) => c === x.caras && a === x.aristas && v === x.vertices)) falla(d, 'la terna no es de un poliedro de la lista', JSON.stringify(x));
    },
    4(it) {
      const d = 'poliedros ej. 4', [caras, pol] = REGULARES[it.solido];
      const ok = o => (it.pregunta === 'nombre' ? o === it.solido : it.pregunta === 'caras' ? Number(o) === caras : o === pol);
      const buenas = it.opciones.filter(ok);
      if (buenas.length !== 1 || !ok(it.correcta)) falla(d, `${buenas.length} buenas`, JSON.stringify(it));
      if (new Set(it.opciones).size !== 4) falla(d, 'opciones repetidas', JSON.stringify(it.opciones));
    },
  };
}

// ───────────────────────────── 2e-areas-cuerpos ─────────────────────────────
/** [parte sin π, coeficiente de π] de lateral y total, con las fórmulas de clase. */
function areasPropias(s) {
  switch (s.tipo) {
    case 'cubo': return { lateral: [4 * s.arista ** 2, 0], total: [6 * s.arista ** 2, 0] };
    case 'ortoedro': { const l = 2 * (s.largo + s.ancho) * s.alto; return { lateral: [l, 0], total: [l + 2 * s.largo * s.ancho, 0] }; }
    case 'prisma': {
      const lat = s.n * s.lado * s.altura;
      const base = s.n === 4 ? s.lado ** 2 : s.n === 3 ? s.lado * s.alturaBase / 2 : s.n * s.lado * s.apotemaBase / 2;
      return { lateral: [lat, 0], total: [lat + 2 * base, 0] };
    }
    case 'cilindro': return { lateral: [0, 2 * s.radio * s.altura], total: [0, 2 * s.radio * s.altura + 2 * s.radio ** 2] };
    case 'piramide': { const lat = 4 * s.lado * s.apotema / 2; return { lateral: [lat, 0], total: [lat + s.lado ** 2, 0] }; }
    case 'cono': return { lateral: [0, s.radio * s.generatriz], total: [0, s.radio * s.generatriz + s.radio ** 2] };
    case 'esfera': return { total: [0, 4 * s.radio ** 2] };
    default: throw new Error(s.tipo);
  }
}
/** Lo que teclea el alumno: todas las formas buenas, y lo que no debe valer. */
function formasBuenas([q, p], unidad, idioma) {
  const v = q + p * P14;
  const out = [txt(v, idioma), `${txt(v, idioma)} ${unidad}`, `${txt(v, idioma)}${unidad.replace('²', '2').replace('³', '3')}`];
  if (p && q) observa('forma «a ± bπ» (el lector común solo lee «kπ»; no se comprueba)');
  if (p && !q) {
    const a = Math.abs(p), pi = a === 1 ? 'π' : `${txt(a, idioma)}π`, signo = p < 0 ? '−' : '+';
    out.push(q ? `${txt(q, idioma)} ${signo} ${pi}` : pi, q ? `${txt(q, idioma)} ${signo} ${pi} ${unidad}` : `${pi} ${unidad}`);
    out.push(txt(q + p * Math.PI, idioma));   // con la tecla π, redondeado a dos cifras
  }
  return out;
}
function cotejarMedida(d, ev, it, exacto, unidad, otraDim) {
  for (const idioma of ['es', 'en']) {
    for (const t of formasBuenas(exacto, unidad, idioma)) {
      const r = ev(it, t, idioma);
      if (!r.acierto) falla(d, `no acepta una forma buena (${idioma})`, `${t} · ${JSON.stringify(it.spec)} ${it.pedido ?? ''}`);
    }
    const v = exacto[0] + exacto[1] * P14;
    const r = ev(it, `${txt(v, idioma)} ${otraDim}`, idioma);
    if (r.acierto) falla(d, 'acepta la otra dimensión', `${txt(v, idioma)} ${otraDim}`);
    const real = exacto[0] + exacto[1] * Math.PI;
    if (Math.abs(v + 1 - real) > 0.06 && ev(it, txt(v + 1, idioma), idioma).acierto) falla(d, 'acepta la buena + 1', txt(v + 1, idioma));
  }
}

async function areas() {
  const L = await import('../../../practicas/2e-areas-cuerpos/logica.js');
  const comun = (ej) => (it) => {
    const d = `áreas ej. ${ej}`;
    const s = it.spec;
    const ex = areasPropias(s)[it.pedido];
    const v = ex[0] + ex[1] * P14;
    if (!cerca(valorDe(L.solucion(it).valor), v, 1e-9)) falla(d, 'área distinta de la propia', `${JSON.stringify(s)} ${it.pedido}: ${valorDe(L.solucion(it).valor)} ≠ ${v}`);
    if (L.solucion(it).unidad !== 'cm²') falla(d, 'unidad de la solución', L.solucion(it).unidad);
    cotejarMedida(d, L.evaluar, it, ex, 'cm²', 'cm³');
    for (const c of L.cands(it)) {
      if (cerca(valorDe(c.valor), v, 1e-9) && (c.valor.unidad ?? 'cm²') === 'cm²') falla(d, 'un candidato vale lo mismo que la buena', c.error);
      const t = C.medidaATexto(c.valor, 'es');
      const r = L.evaluar(it, t, 'es');
      if (r.acierto) falla(d, 'un candidato se acepta', `${c.error} ${t}`);
      else if (r.error !== c.error) observa(`áreas ej. ${ej}: el candidato «${c.error}» se nombra «${r.error}»`);
    }
    if (!cerca(r2(v), v, 1e-12)) falla(d, 'más de dos decimales', v);
    // Rótulos: lo que hace falta está en la figura; lo que sobra, no delata.
    const rot = L.rotulosDe(it);
    if (ej === 3 && it.dato === 'altura' && rot.apotema) falla(d, 'rotula la apotema cuando hay que hallarla', '');
    if (ej === 3 && it.dato === 'apotema' && !rot.apotema) falla(d, 'no rotula la apotema', '');
    if (ej === 2 && !rot[it.dato]) falla(d, 'no rotula el dato', it.dato);
    // Realismo (figuras abstractas en cm): medidas en su cota.
    const medidas = Object.entries(s).filter(([k, x]) => typeof x === 'number' && k !== 'n');
    for (const [k, x] of medidas) if (x <= 0 || x > 30) falla(d, `medida fuera de cota (${k})`, JSON.stringify(s));
    if (s.tipo === 'cono' && s.altura < s.radio / 2) falla(d, 'cono aplastado', JSON.stringify(s));
    if (s.tipo === 'piramide' && (s.altura < s.lado / 3 || !cerca(s.apotema ** 2, s.altura ** 2 + (s.lado / 2) ** 2))) falla(d, 'pirámide aplastada o imposible', JSON.stringify(s));
    if (s.tipo === 'cono' && !cerca(s.generatriz ** 2, s.altura ** 2 + s.radio ** 2)) falla(d, 'cono imposible', JSON.stringify(s));
  };
  return {
    1: comun(1), 2: comun(2), 3: comun(3), 4: comun(4),
    5(it) {
      const d = 'áreas ej. 5', s = it.spec;
      const v = it.familia === 'ortoedro' ? Math.hypot(s.largo, s.ancho, s.alto) : it.familia === 'piramide' ? Math.sqrt(s.apotema ** 2 - (s.lado / 2) ** 2) : Math.sqrt(s.generatriz ** 2 - s.radio ** 2);
      if (!Number.isInteger(Math.round(v * 1e9) / 1e9)) falla(d, 'resultado no entero', v);
      if (!cerca(valorDe(L.solucion(it).valor), v, 1e-9)) falla(d, 'distinto del propio', `${JSON.stringify(s)} ${v}`);
      cotejarMedida(d, L.evaluar, it, [v, 0], 'cm', 'cm²');
      for (const c of L.cands(it)) if (L.evaluar(it, C.medidaATexto(c.valor, 'es'), 'es').acierto) falla(d, 'un candidato se acepta', c.error);
      const rot = L.rotulosDe(it);
      if (it.familia === 'piramide' && (rot.altura !== 'h' || !rot.apotema)) falla(d, 'rótulos de la pirámide', JSON.stringify(rot));
      if (it.familia === 'cono' && (rot.altura !== 'h' || !rot.generatriz)) falla(d, 'rótulos del cono', JSON.stringify(rot));
    },
  };
}

// ───────────────────────────── 2e-volumenes ─────────────────────────────
function volumenPropio(s) {
  switch (s.tipo) {
    case 'cubo': return [s.arista ** 3, 0];
    case 'ortoedro': return [s.largo * s.ancho * s.alto, 0];
    case 'prisma': {
      const base = s.n === 4 ? s.lado ** 2 : s.n === 3 ? s.lado * s.alturaBase / 2 : s.n * s.lado * s.apotemaBase / 2;
      return [base * s.altura, 0];
    }
    case 'cilindro': return [0, s.radio ** 2 * s.altura];
    case 'piramide': return [s.lado ** 2 * s.altura / 3, 0];
    case 'cono': return [0, s.radio ** 2 * s.altura / 3];
    case 'esfera': return [0, 4 / 3 * s.radio ** 3];
    case 'semiesfera': return [0, 2 / 3 * s.radio ** 3];
    case 'compuesto': return s.partes.map(volumenPropio).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
    case 'hueco': { const a = volumenPropio(s.exterior), b = volumenPropio(s.interior); return [a[0] - b[0], a[1] - b[1]]; }
    default: throw new Error(s.tipo);
  }
}
async function volumenes() {
  const L = await import('../../../practicas/2e-volumenes/logica.js');
  const f = ej => it => {
    const d = `volúmenes ej. ${ej}`, s = it.spec;
    const ex = volumenPropio(s), v = ex[0] + ex[1] * P14;
    if (!cerca(valorDe(L.solucion(it).valor), v, 1e-9)) falla(d, 'volumen distinto del propio', `${JSON.stringify(s)}: ${valorDe(L.solucion(it).valor)} ≠ ${v}`);
    if (r2(v) !== Math.round(v * 1e9) / 1e9) falla(d, 'más de dos decimales', `${v} ${JSON.stringify(s)}`);
    if (v <= 0 || v > 9999) falla(d, 'volumen fuera de cota', v);
    // En la esfera y los compuestos con π, la forma «kπ» solo si el coeficiente es decimal exacto (32π/3 no se le pide a nadie).
    const exCmp = ex[1] && r2(ex[1]) !== Math.round(ex[1] * 1e9) / 1e9 ? null : ex;
    if (exCmp) cotejarMedida(d, L.evaluar, it, exCmp, 'cm³', 'cm²');
    else for (const idioma of ['es', 'en']) for (const t of [txt(v, idioma), `${txt(v, idioma)} cm³`, txt(ex[0] + ex[1] * Math.PI, idioma)]) if (!L.evaluar(it, t, idioma).acierto) falla(d, `no acepta una forma buena (${idioma})`, t);
    for (const c of L.cands(it)) {
      const t = C.medidaATexto(c.valor, 'es');
      const r = L.evaluar(it, t, 'es');
      if (r.acierto) falla(d, 'un candidato se acepta', `${c.error} ${t}`);
      else if (r.error !== c.error) observa(`volúmenes ej. ${ej}: el candidato «${c.error}» se nombra «${r.error}»`);
    }
    const rot = L.rotulosDe(it);
    if (ej === 2 && !rot[it.dato]) falla(d, 'no rotula el dato', it.dato);
    if (ej === 4 && !rot[it.dato]) falla(d, 'no rotula el dato', it.dato);
    if (ej === 5) {
      if (s.tipo === 'hueco' && s.interior.tipo === 'cilindro' && s.exterior.tipo === 'ortoedro' && (2 * s.interior.radio >= Math.min(s.exterior.largo, s.exterior.ancho) || s.interior.altura > s.exterior.alto)) falla(d, 'el agujero no cabe en el bloque', JSON.stringify(s));
      if (s.tipo === 'hueco' && s.exterior.tipo === 'cilindro' && (s.interior.radio >= s.exterior.radio || s.interior.altura !== s.exterior.altura)) falla(d, 'tubo imposible', JSON.stringify(s));
      if (L.altDe(it, 'es') === null) falla(d, 'sin texto alternativo con las medidas', '');
    }
  };
  return { 1: f(1), 2: f(2), 3: f(3), 4: f(4), 5: f(5) };
}

// ───────────────────────────── 2e-capacidad ─────────────────────────────
const A_LITROS = { 'm³': 1000, 'dm³': 1, L: 1, 'cm³': 0.001, mL: 0.001 };
const MAGNITUD_PROPIA = { botella: 'capacidad', carton: 'capacidad', caja: 'volumen', pasillo: 'longitud', puerta: 'longitud', pueblos: 'longitud', valla: 'longitud', pared: 'superficie', regalo: 'superficie', cesped: 'superficie', sandia: 'masa', carta: 'masa' };
/** Lo que un adulto daría por creíble, a lo ancho (en litros). Si un distractor cae aquí, la pregunta es discutible. */
const CREIBLE_ANCHO = {
  cucharada: [0.002, 0.02], vaso: [0.1, 0.6], lata: [0.15, 0.75], botella: [0.5, 8], 'cubo-fregar': [4, 25], banera: [80, 450], 'deposito-coche': [25, 120],
  piscina: [150, 5000].map(x => x * 1000), nevera: [60, 900], aula: [50, 500].map(x => x * 1000), dado: [0.001, 0.012], 'caja-zapatos': [2, 25],
  cubito: [0.002, 0.08], gota: [0.00002, 0.0002], cisterna: [5000, 60000],
};
async function capacidad() {
  const L = await import('../../../practicas/2e-capacidad/logica.js');
  return {
    1(it) {
      const d = 'capacidad ej. 1';
      const v = it.valor * A_LITROS[it.de] / A_LITROS[it.a];
      if (!cerca(valorDe(L.solucion(it).valor), v, 1e-9)) falla(d, 'cambio distinto del propio', `${it.valor} ${it.de} → ${it.a}: ${valorDe(L.solucion(it).valor)} ≠ ${v}`);
      if (A_LITROS[it.de] === A_LITROS[it.a]) falla(d, 'par de factor 1', `${it.de}→${it.a}`);
      if (Math.round(v * 100) !== Math.round(v * 1e6) / 1e4) falla(d, 'más de dos decimales', v);
      for (const idioma of ['es', 'en']) for (const t of [txt(v, idioma), `${txt(v, idioma)} ${it.a}`]) if (!L.evaluar(it, t, idioma).acierto) falla(d, `no acepta una forma buena (${idioma})`, t);
      // La misma cantidad en otra unidad equivalente también es buena (p. ej. 2,5 dm³ cuando piden L).
      for (const c of L.cands(it)) { const t = C.medidaATexto(c.valor, 'es'); if (L.evaluar(it, t, 'es').acierto) falla(d, 'un candidato se acepta', `${c.error} ${t}`); }
      if (v >= 10000 && !/\d[   ]\d{3}/.test(C.medidaATexto(L.solucion(it).valor, 'es'))) falla(d, 'millares sin espacio en la solución', C.medidaATexto(L.solucion(it).valor, 'es'));
    },
    2(it) {
      const d = 'capacidad ej. 2';
      const litros = it.largo * it.ancho * it.alto * (it.unidad === 'm' ? 1000 : 1);
      const min = litros / it.caudal;
      if (!cerca(valorDe(L.solucion(it).valor), min, 1e-9)) falla(d, 'tiempo distinto del propio', `${JSON.stringify(it)} ${min}`);
      if (Math.round(min * 10) !== Math.round(min * 1e6) / 1e5) falla(d, 'más de un decimal', min);
      const cotas = { acuario: [[40, 150], [6, 12]], hinchable: [[1000, 5000], [15, 25]], deposito: [[500, 2000], [15, 25]] }[it.contexto];
      if (litros < cotas[0][0] || litros > cotas[0][1] || it.caudal < cotas[1][0] || it.caudal > cotas[1][1]) falla(d, 'fuera de su cota', JSON.stringify(it));
      if (it.contexto === 'hinchable' && it.alto > 1) falla(d, 'piscina hinchable de más de 1 m de hondo', JSON.stringify(it));
      for (const idioma of ['es', 'en']) for (const t of [txt(min, idioma), `${txt(min, idioma)} min`]) if (!L.evaluar(it, t, idioma).acierto) falla(d, `no acepta una forma buena (${idioma})`, t);
      for (const c of L.cands(it)) { const t = C.medidaATexto(c.valor, 'es'); if (L.evaluar(it, t, 'es').acierto) falla(d, 'un candidato se acepta', `${c.error} ${t}`); }
      if (min > 240) observa('capacidad ej. 2: más de 4 horas de llenado');
    },
    3(it) {
      const d = 'capacidad ej. 3';
      const buenaMag = MAGNITUD_PROPIA[it.situacion];
      if (!buenaMag) { falla(d, 'situación sin magnitud propia', it.situacion); return; }
      const mags = it.opciones.map(o => L.separaPar(o).magnitud);
      const validas = mags.filter(m => m === buenaMag || (['volumen', 'capacidad'].includes(buenaMag) && ['volumen', 'capacidad'].includes(m)));
      if (validas.length !== 1) falla(d, `${validas.length} opciones valen`, `${it.situacion}: ${it.opciones.join(', ')}`);
      if (L.separaPar(it.correcta).magnitud !== buenaMag) falla(d, 'la marcada no es la propia', `${it.situacion}: ${it.correcta}`);
      if (new Set(mags).size !== 4) falla(d, 'magnitudes repetidas', it.opciones.join(', '));
    },
    4(it) {
      const d = 'capacidad ej. 4';
      const enL = o => o.v * (A_LITROS[o.u] ?? NaN);
      const c = enL(it.correcta);
      const [a, b] = CREIBLE_ANCHO[it.objeto];
      if (!(c >= a && c <= b)) falla(d, 'la buena no es creíble', `${it.objeto}: ${c} L`);
      for (const o of it.opciones) {
        if (o === it.opciones[L.correcta4(it)]) continue;
        const x = enL(o);
        if (cerca(x, c)) falla(d, 'un distractor vale lo mismo', JSON.stringify(o));
        if (x >= a && x <= b) { falla(d, `distractor creíble (${it.objeto})`, `${o.v} ${o.u} junto a ${it.correcta.v} ${it.correcta.u}`); }
        const veces = Math.max(x / c, c / x);
        if (veces < 20) observa(`capacidad ej. 4: distractor a ×10 de la buena (${it.objeto})`);
      }
    },
  };
}

// ───────────────────────────── 2e-desarrollos-y-vistas ─────────────────────────────
const REVOLUCION_PROPIA = {
  'rectangulo|lado-vertical': 'cilindro', 'rectangulo|lado-horizontal': 'cilindro', 'rectangulo|mediana': 'cilindro',
  'triangulo-rectangulo|cateto-vertical': 'cono', 'triangulo-rectangulo|cateto-horizontal': 'cono', 'triangulo-rectangulo|hipotenusa': 'doble-cono',
  'semicirculo|diametro': 'esfera', 'cuarto-circulo|radio': 'semiesfera', 'triangulo-isosceles|altura': 'cono',
  'trapecio-rectangulo|lado-perpendicular': 'tronco-cono', 'rectangulo-separado|lado-vertical': 'cilindro-hueco',
};
/** ¿Cierra el hexominó como cubo? Se «rueda» un dado por las casillas y se mira que las seis caras salgan una vez. */
function cierraCuboPropio(celdas) {
  if (celdas.length !== 6) return false;
  const k = ([x, y]) => `${x},${y}`;
  const hay = new Set(celdas.map(k));
  // Orientación: la cara de abajo y sus vecinas en el espacio, como vectores (abajo = −z).
  const vistos = new Map();
  const pila = [[celdas[0], { abajo: [0, 0, -1], e: [1, 0, 0], n: [0, 1, 0] }]];
  const neg = v => v.map(x => -x);
  const kv = v => v.join(',');
  vistos.set(k(celdas[0]), kv([0, 0, -1]));
  while (pila.length) {
    const [[x, y], o] = pila.pop();
    const pasos = [
      [[x + 1, y], { abajo: o.e, e: neg(o.abajo), n: o.n }],
      [[x - 1, y], { abajo: neg(o.e), e: o.abajo, n: o.n }],
      [[x, y + 1], { abajo: o.n, e: o.e, n: neg(o.abajo) }],
      [[x, y - 1], { abajo: neg(o.n), e: o.e, n: o.abajo }],
    ];
    for (const [c, oo] of pasos) if (hay.has(k(c)) && !vistos.has(k(c))) { vistos.set(k(c), kv(oo.abajo)); pila.push([c, oo]); }
  }
  return vistos.size === 6 && new Set(vistos.values()).size === 6;
}
const clavesCeldas = cs => cs.map(c => c.join(',')).sort().join(';');
function vistasPropias(A) {
  const filas = A.length, cols = A[0].length, pl = [], al = [], pe = [];
  for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) if (A[y][x] > 0) pl.push([x, y]);
  for (let x = 0; x < cols; x++) { const h = Math.max(...A.map(f => f[x])); for (let z = 0; z < h; z++) al.push([x, z]); }
  // Desde la izquierda, la fila de delante (y = 0) queda a la derecha.
  for (let y = 0; y < filas; y++) { const h = Math.max(...A[y]); for (let z = 0; z < h; z++) pe.push([filas - 1 - y, z]); }
  // Lo que saldría mirando desde el otro lado (derecha, detrás): para medir la confusión de lado.
  const derecha = pe.map(([u, z]) => [filas - 1 - u, z]), detras = al.map(([u, z]) => [cols - 1 - u, z]);
  return { planta: clavesCeldas(pl), alzado: clavesCeldas(al), perfil: clavesCeldas(pe), derecha: clavesCeldas(derecha), detras: clavesCeldas(detras) };
}
async function desarrollos() {
  const L = await import('../../../practicas/2e-desarrollos-y-vistas/logica.js');
  return {
    1(it) {
      const d = 'desarrollos ej. 1';
      const buena = REVOLUCION_PROPIA[`${it.spec.figura}|${it.spec.eje}`];
      if (it.opciones[it.correcta] !== buena) falla(d, 'la marcada no es la propia', `${it.spec.figura}|${it.spec.eje}: ${it.opciones[it.correcta]} ≠ ${buena}`);
      if (it.opciones.filter(o => o === buena).length !== 1 || new Set(it.opciones).size !== 4) falla(d, 'opciones repetidas o dos buenas', it.opciones.join(', '));
      if (it.spec.figura === 'trapecio-rectangulo' && it.spec.baseMenor >= it.spec.baseMayor) falla(d, 'trapecio imposible', JSON.stringify(it.spec));
    },
    2(it) {
      const d = 'desarrollos ej. 2';
      const cierran = it.opciones.map(o => o.cierra);
      const quiere = it.modo === 'cierra';
      if (cierran.filter(x => x === quiere).length !== 1) falla(d, `${cierran.filter(x => x === quiere).length} opciones cumplen (${it.modo})`, it.cuerpo.tipo);
      if (cierran[it.correcta] !== quiere) falla(d, 'la marcada no cumple', it.cuerpo.tipo);
      if (new Set(it.opciones.map(o => o.clave)).size !== 4) falla(d, 'dos desarrollos iguales', it.cuerpo.tipo);
      if (it.cuerpo.tipo === 'cubo') {
        for (const o of it.opciones) {
          const celdas = o.d.celdas;
          if (!celdas) { observa('desarrollos ej. 2: desarrollo del cubo sin celdas'); continue; }
          if (cierraCuboPropio(celdas) !== o.cierra) falla(d, 'cubo: el plegado propio no coincide', `${JSON.stringify(celdas)} ${o.cierra} ${o.defecto}`);
        }
      } else observa(`desarrollos ej. 2: ${it.cuerpo.tipo} (sin plegado propio)`);
      if (!quiere) return;
      const defectos = it.opciones.filter(o => !o.cierra).map(o => o.defecto);
      if (defectos.some(x => !x)) falla(d, 'un distractor sin defecto', JSON.stringify(defectos));
    },
    3(it) {
      const d = 'desarrollos ej. 3';
      const claves = it.opciones.map(o => o.clave);
      if (new Set(claves).size !== 4) falla(d, 'dos opciones iguales', claves.join(' / '));
      if (it.opciones[it.correcta].error !== null) falla(d, 'la marcada tiene error', '');
      if (it.ent.alturas) {
        const propio = vistasPropias(it.ent.alturas);
        const vista = o => o.ent.alturas ? vistasPropias(o.ent.alturas)[o.cual] : null;
        if (vista(it.opciones[it.correcta]) !== propio[it.cual]) falla(d, 'la buena no es la vista propia', `${it.cual} ${JSON.stringify(it.ent.alturas)}`);
        for (const [i, o] of it.opciones.entries()) if (i !== it.correcta && o.ent.alturas && vista(o) === propio[it.cual]) falla(d, 'un distractor dibuja la buena', `${o.error}`);
        // Confusión de lado: si el alumno mira la cara gris como frente (o la derecha como perfil), ¿cae en un distractor?
        const alt = it.cual === 'perfil' ? propio.derecha : it.cual === 'alzado' ? propio.detras : null;
        if (alt && alt !== propio[it.cual] && it.opciones.some((o, i) => i !== it.correcta && o.ent.alturas && vista(o) === alt)) observa(`desarrollos ej. 3: el ${it.cual} mirado desde el lado contrario está entre las opciones (vista-reflejada)`);
        if (it.cual === 'alzado') {
          // Si se toma la cara de la derecha (la gris) por el frente, el «alzado» sería la vista desde la derecha.
          const desdeDerecha = propio.derecha;
          const i = it.opciones.findIndex((o, k) => k !== it.correcta && o.ent.alturas && vista(o) === desdeDerecha);
          if (i >= 0 && desdeDerecha !== propio.alzado) observa('desarrollos ej. 3: pedido el alzado, la vista desde la derecha es una opción mala');
        }
        if (it.cual === 'planta') {
          const filas = it.ent.alturas.length, cols = it.ent.alturas[0].length;
          const pl = propio.planta.split(';').map(c => c.split(',').map(Number));
          for (const [nom, T] of [['volteada (delante arriba)', ([x, y]) => [x, filas - 1 - y]], ['girada (la cara gris delante)', ([x, y]) => [y, cols - 1 - x]]]) {
            const alt = clavesCeldas(pl.map(T).map(([a, b]) => [a - Math.min(...pl.map(T).map(q => q[0])), b - Math.min(...pl.map(T).map(q => q[1]))]));
            if (alt !== propio.planta && it.opciones.some((o, i) => i !== it.correcta && o.ent.alturas && vista(o) === alt)) observa(`desarrollos ej. 3: pedida la planta, la planta ${nom} es una opción mala`);
          }
        }
      } else observa(`desarrollos ej. 3: sólido ${it.ent.cuerpo.tipo}`);
    },
  };
}

// ───────────────────────────── 2e-leelo-cue ─────────────────────────────
async function leelo() {
  const L = await import('../../../practicas/2e-leelo-cue/logica.js');
  const una = (d, it) => {
    if (it.opciones.filter(o => o.correcta).length !== 1) falla(d, 'no hay exactamente una buena', JSON.stringify(it.opciones));
    if (new Set(it.opciones.map(o => o.texto)).size !== 4) falla(d, 'opciones repetidas', it.opciones.map(o => o.texto).join(' / '));
  };
  return {
    1(it) {
      una('léelo ej. 1', it);
      const t = it.opciones.map(o => L.terminoDe(o.id));
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (t[i].fam.some(f => t[j].fam.includes(f))) falla('léelo ej. 1', 'dos términos de la misma familia', `${t[i].id} / ${t[j].id}`);
    },
    2(it) {
      una('léelo ej. 2', it);
      if (it.tipo === 'medida') {
        const litros = { cm2: null, m2: null, cm3: 0.001, m3: 1000, dm3: 1, L: 1, mL: 0.001 };
        const val = o => { const q = o.dato.q; return (q.dec ? q.v / 10 : q.v) * (litros[o.dato.u] ?? NaN); };
        const buena = it.opciones.find(o => o.correcta);
        for (const o of it.opciones) if (!o.correcta && cerca(val(o), val(buena))) falla('léelo ej. 2', 'un distractor vale lo mismo que la buena', `${o.texto} / ${buena.texto}`);
      }
    },
    3(it) { una('léelo ej. 3', it); },
    4(it) {
      una('léelo ej. 4', it);
      const vocal = it.opciones.map(o => /^[aeiou]/i.test(o.texto));
      if (/\b(a|an) ___/i.test(it.textoFrase) && new Set(vocal).size > 1) falla('léelo ej. 4', 'artículo que delata', it.textoFrase);
    },
  };
}

// ───────────────────────────── 2e-errores-cue ─────────────────────────────
async function errores() {
  const E = await import('../../../practicas/2e-errores-cue/logica.js');
  const f = ej => it => {
    const d = `errores ej. ${ej}`;
    // La buena, calculada aquí: área, volumen o cambio de unidad.
    let v, unidad;
    if (ej === 1) { const ex = areasPropias(it.spec)[it.pedido ?? 'total']; v = ex[0] + ex[1] * P14; unidad = 'cm²'; }
    else if (ej === 2 || ej === 3) { const ex = volumenPropio(it.spec); v = ex[0] + ex[1] * P14; unidad = 'cm³'; }
    else { v = it.valor * A_LITROS[it.de] / A_LITROS[it.a]; unidad = it.a; }
    const buenas = it.opciones.filter(o => cerca(valorDe(o.valor), v, 1e-9) && (o.valor.unidad === unidad || (A_LITROS[o.valor.unidad] && A_LITROS[unidad] && ej === 4)));
    if (buenas.length !== 1) falla(d, `${buenas.length} opciones valen`, it.opciones.map(o => C.medidaATexto(o.valor, 'es')).join(' / '));
    if (it.opciones[it.correcta].error !== null || !buenas.includes(it.opciones[it.correcta])) falla(d, 'la marcada no es la buena', '');
    // Por valor en litros en el ej. 4: «2500 mL» y «2,5 L» son la misma cantidad.
    if (ej === 4) {
      const lit = o => valorDe(o.valor) * A_LITROS[o.valor.unidad];
      for (const o of it.opciones) if (o.error && cerca(lit(o), v * A_LITROS[unidad])) falla(d, 'un distractor es la misma cantidad', C.medidaATexto(o.valor, 'es'));
    }
    const errores = it.opciones.filter(o => o.error).map(o => o.error);
    if (new Set(errores).size !== 3) falla(d, 'errores repetidos', errores.join(', '));
    for (const e of errores) if (!E.ERRORES[ej].includes(e)) falla(d, 'error sin nombre', e);
    const dim = errores.filter(e => /^unidad-/.test(e)).length;
    observa(`errores ej. ${ej}: ${dim} distractor(es) de dimensión`);
  };
  return { 1: f(1), 2: f(2), 3: f(3), 4: f(4) };
}

export const PROPIAS = {
  '2e-poliedros': poliedros, '2e-areas-cuerpos': areas, '2e-volumenes': volumenes, '2e-capacidad': capacidad,
  '2e-desarrollos-y-vistas': desarrollos, '2e-leelo-cue': leelo, '2e-errores-cue': errores,
};
