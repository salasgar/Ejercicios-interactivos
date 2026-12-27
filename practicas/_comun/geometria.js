// Geometría para las prácticas de la unidad 8 (PU2, tarea 257): las figuras en SVG generadas desde los
// números del ítem, las comprobaciones exactas, las ternas del acta, la clasificación (inclusiva en los
// cuadriláteros, exclusiva en los triángulos por sus lados), los movimientos en cuadrícula, los ejes de
// simetría, los errores típicos (de donde salen los distractores), la huella de un caso y el banco de
// contextos con la cota de cada uno. Puro: sin DOM ni red (las figuras se devuelven como cadena SVG).
// Probado en `tests/practicas-geometria.test.js`.
//
// El contrato de las figuras es `8. Geometry/figuras/LISTA-DE-FIGURAS.md` (tarea 04 del reparto de la U8):
// las mismas figuras, los mismos parámetros (en camelCase) y las mismas comprobaciones que `figuras_u8.py`
// en el papel. Dos capas que no se mezclan: LOS DATOS (enteros o `Fraccion`: lados, ángulos en grados
// enteros, vértices en una cuadrícula), con los que se comprueba y se compara todo, y EL DIBUJO (coma
// flotante), que solo sirve para pintar. Nada de `Math.sqrt` ni `Math.sin` para decidir algo.
//
// ─── Números ───────────────────────────────────────────────────────────────────
//
//   exacto(x): Fraccion irreducible desde un entero, una Fraccion, una Cantidad, un texto ('2,5', '2.5',
//   '3/4') o un número con dos decimales como mucho (2.5). Lanza ErrorGeometria('no-exacto') si no.
//   PI = 314/100 (π ≈ 3,14, acta punto m). rotuloAngulo('A') → 'Â'; rotuloAngulo('ABC') → 'AB̂C' (el gorro
//   sobre el vértice; ∠ nunca). medidaTexto(valor, unidad, idioma, { cuadrado }) → '3,5 cm', '12 cm²'.
//
// ─── Comprobaciones exactas ────────────────────────────────────────────────────
//
//   existeTriangulo(a, b, c)    cada lado menor que la suma de los otros dos (estricto)
//   sumanAngulos(lista, total)  ¿suman exactamente `total`?
//   anguloValido(g, { extremos })  grados enteros de 5° a 175°, a 5° o más de 90° salvo justo 90°
//                               (con extremos, también 180° y 360°): la regla de realismo del acta
//   esRectangulo(a, b, c)       Pitágoras exacto con el mayor como hipotenusa
//   raizExacta(q)               la raíz de un cuadrado perfecto (entero o fracción), o null
//   TERNAS, esTerna(a, b, c)    las del acta: 3-4-5, 5-12-13, 8-15-17 y 7-24-25 por un número de una cifra
//                               decimal (entero, ×0,1, ×0,5…) con hipotenusa reconocible: c, 10·c o 2·c en
//                               {1…20, 25, 30, 40, 50, 100}. Fuera 20-21-29, 9-40-41, 10-24-26, 16-30-34.
//   claseAngulo(g)              'agudo', 'recto', 'obtuso', 'llano', 'completo' o null; NOMBRES_ANGULO
//   claseTrianguloPorLados(a, b, c)    'equilatero' | 'isosceles' | 'escaleno' (exclusiva)
//   claseTrianguloPorAngulos(a, b, c)  'acutangulo' | 'rectangulo' | 'obtusangulo' (por los lados, exacto)
//   clasificarCuadrilatero(v)   el nombre más preciso, como `clasificar_cuadrilatero` del papel
//   clasesCuadrilatero(v | { tipo, … })  { clase, nombreMasPreciso, validos: [...] } INCLUSIVA: un cuadrado
//                               es cuadrado, rectángulo, rombo, paralelogramo y cuadrilátero
//   NOMBRES_CUADRILATERO[clase] = { es, en }; verticesDe(tipo, medidas) (los del papel)
//   nombrePoligono(n, idioma), NOMBRES_VALIDOS[n] = { es: [...], en: [...] } (octógono y octágono…)
//   elementoCirculo({ centro, radio, p, q })  'radio' | 'diametro' | 'cuerda' | 'senuelo' (exacto)
//   perimetro(fig), area(fig)   fig = { tipo: 'rectangulo' | 'cuadrado' | 'triangulo' | 'rombo' |
//                               'paralelogramo' | 'trapecio' | 'circulo' | 'poligono', …, unidad } → Cantidad
//                               (el área, en unidad²); longitudCircunferencia(r, unidad)
//   areaPoligono(v), ladoExacto(p, q), esSimple(v), esConvexo(v)
//
// ─── Movimientos en cuadrícula (enteros; el eje y hacia ARRIBA, como en el papel) ──
//
//   La figura es una lista de vértices [x, y]. El dibujo invierte el eje y, así que «horario» es el sentido
//   de las agujas del reloj tal como lo ve el alumno en la pantalla: girar([[1, 0]], [0, 0], 90, 'horario')
//   → [[0, −1]] (hacia abajo en la pantalla).
//   trasladar(f, dx, dy), girar(f, centro, 90 | 180 | 270, 'horario' | 'antihorario'),
//   reflejar(f, ['vertical', x] | ['horizontal', y]), tipoDeMovimiento(original, imagen) →
//   { tipo: 'traslacion', dx, dy } | { tipo: 'giro', centro, angulo, sentido } | { tipo: 'simetria', eje } | null
//   (por la orientación y los vértices homólogos: el segundo camino de las prácticas).
//   relacion(v1, v2) → 'congruentes' | 'semejantes' | 'ninguna' (giradas o dadas la vuelta).
//
// ─── Simetría ──────────────────────────────────────────────────────────────────
//
//   ejesDeSimetria(fig) → { numero, ejes: [{ punto, direccion, orientacion }], centro }. fig: una lista de
//   vértices exactos (se calcula reflejando), { regular: n } (n ejes), { circulo: true } (numero: Infinity)
//   o { letra: 'A' } (las mayúsculas de palo de LETRAS_PALO). `orientacion`: 'vertical', 'horizontal' u
//   'oblicuo'. tieneSimetriaDeGiro(v) (90°, 180° o 270° alrededor del centro). FIGURAS_ASIMETRICAS: el banco
//   de figuras de cuadros sin ningún eje ni simetría de giro (L, bandera, F, P…), comprobado por el test.
//   figuraNoCongruente(v, rng): la misma figura con un cuadro de más o de menos (nunca congruente).
//
// ─── Figuras (SVG) ─────────────────────────────────────────────────────────────
//
//   Cada función valida sus datos (lanza ErrorGeometria con el motivo si la figura no existe o si lo
//   rotulado no coincide con lo dibujado) y devuelve
//     { svg, alt, alts: { es, en }, datos, puntos, lados, rotulos, viewBox, escala }
//   `svg`: <svg viewBox=… role="img" aria-label=alt> que se adapta al ancho del contenedor (rótulos de 15
//   unidades del viewBox ≈ 15 px a 375 px). `alt`: el texto alternativo en `idioma`, que describe lo que se
//   ve y nunca la respuesta (con `oculto: ['…']`, lanza si el alt contiene alguna de esas cadenas; con
//   `alt: { es, en }` se pone otro). `datos`: lo calculado, exacto (área, perímetro, clase…). `puntos`: los
//   vértices con nombre en coordenadas del viewBox; `lados`: cada lado con su clave y sus dos extremos
//   (para poner encima zonas de toque); `rotulos`: las cajas de texto (los tests miden que no se pisan).
//   Opciones comunes: giro (grados, antihorario), reflejo, idioma ('es' | 'en'), unidad, anchoMax (px máx.;
//   `ancho` es el número de cuadros de la cuadrícula).
//   Un rótulo vale true (la medida con su unidad), un texto ('x', '?', 'a', 'Â') o null (nada).
//
//   angulo({ amplitud | grados, rotulo | valor, letras, nombre, brazos: [l1, l2], paraDibujar })
//   angulosQueSeCortan({ angulo, rotulos: { a, b, c, d } })           alias rectasQueSeCortan
//   angulosSobreRecta({ angulos: [2 o 3], rotulos: [...] })            alias llanoPartido
//   paralelasYSecante({ angulo, rotulos: { S_ar_der, …, I_ab_izq }, nombres })
//   trianguloAngulos({ A, B, C, rotulos, letras, exterior, recto })     triangulo({ angulos: [A, B, C] })
//   trianguloLados({ a, b, c, rotulos, letras, letrasLados, marcasIguales })   triangulo({ lados: [a, b, c] })
//   trianguloBaseAltura({ base, altura, pie, rotulos, lados })
//   trianguloRectangulo({ a, b, c, incognita, rotulos, letrasLados, terna: 'acta' | 'exacta' })
//   rectangulo({ base, altura, diagonal, rotulos, cuadrado, marcas })
//   rombo({ D, d, lado, rotulos })
//   cuadrilatero({ vertices, esperado, marcas, letras, diagonales, rotulosLados })
//   paralelogramo({ tipo: 'cuadrado' | 'rectangulo' | 'rombo' | 'romboide' | 'trapecio_…', …medidas })
//   cuadrilateroAngulos({ angulos: [A, B, C, D], rotulos })            suman 360°
//   poligono({ vertices, convexo, letras, marcas, diagonales, numerarLados })
//   poligono({ n, tipo: 'regular' | 'irregular' | 'concavo', semilla }) (generado; lo exacto es n)
//   poligonoRegular({ n, lado, apotema, marcas, ejes })
//   circulo({ radio, elementos, resaltado, relleno, letras, rotulos })   elementos ⊂ centro, radio,
//                               diametro, cuerda, arco, senuelo-interior, senuelo-centro
//   cuadricula({ ancho, alto, figuras: [{ vertices, letras, estilo, relleno, rotulo }], eje, vector, centro })
//   movimiento({ vertices, tipo, dx, dy, centro, angulo, sentido, eje, ancho, alto, letras, mostrarAyuda })
//   figuraEjes({ vertices | regular, ejes, esperado, marcas })          conEje(figura, recta)
//   letra({ le, ejes })                                                alias letraDePalo
//   cuadradoPartido({ n, rotulos })    el cuadrado unidad partido en n × n (1 m² = 100 dm²)
//
// ─── Errores típicos, distractores, huella y contextos ─────────────────────────
//
//   ERRORES_TIPICOS[id] = { fn, devuelve, ejemplo, nombre: { es, en } } (el id vale como `error` de
//   api.responder). `fn`, con los datos del ítem, da la respuesta equivocada (un número de grados, una
//   Cantidad, un nombre o un texto) o null cuando da lo mismo que la buena, no se aplica o no es exacta.
//   distractores([[id, …args], …], correcta, { validas }) → [{ valor, error }] sin null, sin lo que valga lo
//   mismo que la correcta (por mismoValor: valor Y dimensión, 12 cm ≠ 12 cm²; 2 m² = 20 000 cm²) ni que
//   esté en `validas` (los nombres verdaderos por inclusión), y sin dos iguales. NO_ES_ERROR.
//   huella(s) (FNV-1a), huellaCaso(tipo, datos): normalizada por valor y por figura (la misma figura girada
//   o reflejada, el mismo caso; 6 por 4 = 4 por 6; la escalera de 5 con el pie a 3 = el triángulo de
//   hipotenusa 5 y cateto 3; 3-4-5 y 6-8-10, dos casos).
//   CONTEXTOS (cada uno con su cota del acta), contexto(id), generarDatos(ctx, rng), dentroDeCota(ctx, d),
//   ternasDe(ctx), enunciado(ctx, datos, idioma, pregunta), NOMBRES (inventados).

import { Fraccion } from './fracciones.js';
import { Cantidad, cantidad, aCantidad, mismoValor, numeroATexto, cambiarUnidad, superficiePorDiez, subirPorBajar, huella as huellaFnv, NBSP } from './proporcion.js';

export class ErrorGeometria extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.name = 'ErrorGeometria';
    this.codigo = codigo;
  }
}

const exige = (cond, codigo, mensaje) => { if (!cond) throw new ErrorGeometria(codigo, mensaje); };

// ─── Números exactos ───────────────────────────────────────────────────────────

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const CERO = F(0);

/** Fraccion irreducible desde un entero, una Fraccion, una Cantidad, un texto o un número con ≤ 2 decimales. */
export function exacto(x) {
  if (x instanceof Fraccion) return x.simplificar();
  if (x instanceof Cantidad) return x.valor;
  if (Number.isSafeInteger(x)) return F(x);
  let s = null;
  if (typeof x === 'number' && Number.isFinite(x) && /^-?\d+\.\d{1,2}$/.test(String(x))) s = String(x);
  if (typeof x === 'string') s = x.trim();
  if (s !== null) {
    const m = /^(-?)(\d+)(?:[.,](\d+))?$/.exec(s);
    if (m) {
      const dec = m[3] ?? '';
      const v = F(Number(m[2] + dec), 10 ** dec.length);
      return m[1] ? v.opuesta() : v;
    }
    const q = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
    if (q && Number(q[2]) !== 0) return F(Number(q[1]), Number(q[2]));
  }
  throw new ErrorGeometria('no-exacto', `«${String(x)}» no es un número exacto`);
}

const fx = exacto;
const cmp = (a, b) => { const x = fx(a), y = fx(b); return Math.sign(x.num * y.den - y.num * x.den); };
const igual = (a, b) => cmp(a, b) === 0;
const flo = q => { const f = fx(q); return f.num / f.den; };
const sq = q => fx(q).multiplicar(fx(q)).simplificar();
const sum = lista => lista.reduce((s, x) => s.sumar(fx(x)).simplificar(), CERO);
const maxF = lista => lista.map(fx).reduce((m, x) => (cmp(x, m) > 0 ? x : m));
const minF = lista => lista.map(fx).reduce((m, x) => (cmp(x, m) < 0 ? x : m));
const esEntero = x => Number.isSafeInteger(x) && typeof x === 'number';

/** π ≈ 3,14 (acta, punto m). */
export const PI = F(314, 100);

/** La raíz exacta de una fracción no negativa (cuadrado perfecto arriba y abajo), o null. Sin Math.sqrt. */
export function raizExacta(q) {
  const f = fx(q);
  if (f.num < 0) return null;
  const r = n => {
    let lo = 0, hi = Math.max(1, n);
    while (lo <= hi) { const m = Math.floor((lo + hi) / 2); const c = m * m; if (c === n) return m; if (c < n) lo = m + 1; else hi = m - 1; }
    return null;
  };
  const a = r(f.num), b = r(f.den);
  return a === null || b === null ? null : F(a, b);
}

/** Cada lado menor que la suma de los otros dos (desigualdad estricta). */
export function existeTriangulo(a, b, c) {
  const l = [a, b, c].map(fx);
  if (l.some(x => x.num <= 0)) return false;
  const mayor = maxF(l);
  return cmp(mayor, sum(l).restar(mayor)) < 0;
}

/** ¿Suman exactamente `total`? */
export const sumanAngulos = (lista, total) => igual(sum(lista), total);

/** Grados enteros de 5° a 175°, a 5° o más de 90° salvo justo 90° (con extremos, también 180° y 360°). */
export function anguloValido(g, { extremos = false } = {}) {
  if (!esEntero(g)) return false;
  if (extremos && (g === 180 || g === 360)) return true;
  return g >= 5 && g <= 175 && (g === 90 || Math.abs(g - 90) >= 5);
}
const exigeAngulo = (g, opciones) => exige(anguloValido(g, opciones), 'angulo', `ángulo de ${g}°: grados enteros de 5° a 175° y a 5° o más de 90°${opciones?.extremos ? ' (o 180° o 360°)' : ''}`);

/** Pitágoras exacto con el mayor de los tres como hipotenusa. */
export function esRectangulo(a, b, c) {
  const l = [a, b, c].map(fx).sort(cmp);
  return igual(sq(l[0]).sumar(sq(l[1])), sq(l[2]));
}

/** Clasificación de un ángulo por su amplitud (grados enteros). */
export function claseAngulo(g) {
  if (!esEntero(g) || g <= 0 || g > 360) return null;
  if (g < 90) return 'agudo';
  if (g === 90) return 'recto';
  if (g < 180) return 'obtuso';
  if (g === 180) return 'llano';
  if (g === 360) return 'completo';
  return null;
}
export const NOMBRES_ANGULO = Object.freeze({
  agudo: { es: 'agudo', en: 'acute' }, recto: { es: 'recto', en: 'right' }, obtuso: { es: 'obtuso', en: 'obtuse' },
  llano: { es: 'llano', en: 'straight' }, completo: { es: 'completo', en: 'full turn' },
});

// ─── Ternas del acta ───────────────────────────────────────────────────────────

export const PRIMITIVAS_ACTA = Object.freeze([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
const HIPOTENUSAS_ACTA = new Set([...Array.from({ length: 20 }, (_, i) => i + 1), 25, 30, 40, 50, 100]);
const hipotenusaAdmitida = c => [1, 10, 2].some(m => { const v = fx(c).multiplicar(m).simplificar(); return v.esEntera() && HIPOTENUSAS_ACTA.has(v.num); });

/** ¿Son a, b (catetos, en cualquier orden) y c (hipotenusa) una terna del acta? Como `terna_admitida` del papel. */
export function esTerna(a, b, c) {
  const [x, y] = [fx(a), fx(b)].sort(cmp);
  const z = fx(c);
  const multiplo = PRIMITIVAS_ACTA.some(([p, q, r]) => {
    const k = z.dividir(r).simplificar();
    return igual(x, k.multiplicar(p)) && igual(y, k.multiplicar(q)) && k.multiplicar(10).simplificar().esEntera();
  });
  return multiplo && hipotenusaAdmitida(z);
}

/** Todas las ternas del acta [a, b, c] (a < b catetos, c hipotenusa; Fraccion), de menor a mayor hipotenusa. */
export const TERNAS = Object.freeze((() => {
  const out = [];
  for (const [p, q, r] of PRIMITIVAS_ACTA) {
    for (let j = 1; r * j <= 1000; j++) {
      const k = F(j, 10);
      const t = [k.multiplicar(p).simplificar(), k.multiplicar(q).simplificar(), k.multiplicar(r).simplificar()];
      if (esTerna(...t)) out.push(Object.freeze(t));
    }
  }
  return out.sort((s, t) => cmp(s[2], t[2]) || cmp(s[0], t[0]));
})());

// ─── Polígonos exactos ─────────────────────────────────────────────────────────

const pt = p => [fx(p[0]), fx(p[1])];
const vsub = (a, b) => [a[0].restar(b[0]).simplificar(), a[1].restar(b[1]).simplificar()];
const cruz = (o, a, b) => { const u = vsub(a, o), v = vsub(b, o); return u[0].multiplicar(v[1]).restar(u[1].multiplicar(v[0])).simplificar(); };
const punto = (o, a, b) => { const u = vsub(a, o), v = vsub(b, o); return u[0].multiplicar(v[0]).sumar(u[1].multiplicar(v[1])).simplificar(); };
const d2 = (p, q) => { const u = vsub(pt(p), pt(q)); return sq(u[0]).sumar(sq(u[1])).simplificar(); };
const signo = f => Math.sign(f.num);

/** Longitud exacta del segmento pq, o null si no es racional. */
export const ladoExacto = (p, q) => raizExacta(d2(p, q));

/** Área exacta (fórmula del lazo). */
export function areaPoligono(v) {
  const w = v.map(pt);
  let s = CERO;
  for (let i = 0; i < w.length; i++) {
    const a = w[i], b = w[(i + 1) % w.length];
    s = s.sumar(a[0].multiplicar(b[1]).restar(b[0].multiplicar(a[1])));
  }
  s = s.dividir(2).simplificar();
  return s.num < 0 ? s.opuesta() : s;
}

function seCortan(p1, p2, p3, p4) {
  const d1 = signo(cruz(p3, p4, p1)), d2_ = signo(cruz(p3, p4, p2)), d3 = signo(cruz(p1, p2, p3)), d4 = signo(cruz(p1, p2, p4));
  if (d1 * d2_ < 0 && d3 * d4 < 0) return true;
  const sobre = (a, b, c) => signo(cruz(a, b, c)) === 0 && cmp(minF([a[0], b[0]]), c[0]) <= 0 && cmp(c[0], maxF([a[0], b[0]])) <= 0 && cmp(minF([a[1], b[1]]), c[1]) <= 0 && cmp(c[1], maxF([a[1], b[1]])) <= 0;
  return (d1 === 0 && sobre(p3, p4, p1)) || (d2_ === 0 && sobre(p3, p4, p2)) || (d3 === 0 && sobre(p1, p2, p3)) || (d4 === 0 && sobre(p1, p2, p4));
}

/** ¿Los lados del polígono no se cruzan? (exacto). */
export function esSimple(v) {
  const w = v.map(pt), n = w.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (j === i + 1 || (i === 0 && j === n - 1)) continue;
    if (seCortan(w[i], w[(i + 1) % n], w[j], w[(j + 1) % n])) return false;
  }
  return true;
}

/** ¿Convexo? (lanza si tres vértices seguidos están alineados). */
export function esConvexo(v) {
  const w = v.map(pt), n = w.length;
  const s = w.map((_, i) => signo(cruz(w[i], w[(i + 1) % n], w[(i + 2) % n])));
  exige(s.every(x => x !== 0), 'alineados', 'tres vértices seguidos alineados: sobra un vértice');
  return s.every(x => x > 0) || s.every(x => x < 0);
}

const ccw = v => { const w = v.map(pt); let s = CERO; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length]; s = s.sumar(a[0].multiplicar(b[1]).restar(b[0].multiplicar(a[1]))); } exige(s.num !== 0, 'sin-area', 'polígono sin área'); return s.num > 0 ? w : [...w].reverse(); };
const paralelos = (a, b, c, d) => signo(cruz([CERO, CERO], vsub(b, a), vsub(d, c))) === 0;

/** El nombre más preciso de un cuadrilátero convexo de vértices exactos (como en el papel). */
export function clasificarCuadrilatero(v) {
  exige(v.length === 4 && esSimple(v), 'no-cuadrilatero', 'no es un cuadrilátero simple');
  const w = ccw(v);
  const L = w.map((_, i) => d2(w[i], w[(i + 1) % 4]));
  const par = [paralelos(w[0], w[1], w[3], w[2]), paralelos(w[1], w[2], w[0], w[3])];
  const rectos = w.map((_, i) => punto(w[i], w[(i + 3) % 4], w[(i + 1) % 4]).num === 0);
  if (par[0] && par[1]) {
    const iguales = L[0].equals(L[1]);
    if (rectos.every(Boolean)) return iguales ? 'cuadrado' : 'rectangulo';
    return iguales ? 'rombo' : 'romboide';
  }
  if (par[0] || par[1]) {
    if (rectos.some(Boolean)) return 'trapecio_rectangulo';
    const i = par[0] ? 0 : 1;
    return L[i + 1].equals(L[(i + 3) % 4]) ? 'trapecio_isosceles' : 'trapecio_escaleno';
  }
  if ((L[0].equals(L[1]) && L[2].equals(L[3])) || (L[1].equals(L[2]) && L[3].equals(L[0]))) return 'cometa';
  return 'trapezoide';
}

export const NOMBRES_CUADRILATERO = Object.freeze({
  cuadrado: { es: 'cuadrado', en: 'square' }, rectangulo: { es: 'rectángulo', en: 'rectangle' },
  rombo: { es: 'rombo', en: 'rhombus' }, romboide: { es: 'romboide', en: 'rhomboid' },
  paralelogramo: { es: 'paralelogramo', en: 'parallelogram' }, trapecio: { es: 'trapecio', en: 'trapezium' },
  trapecio_rectangulo: { es: 'trapecio rectángulo', en: 'right trapezium' },
  trapecio_isosceles: { es: 'trapecio isósceles', en: 'isosceles trapezium' },
  trapecio_escaleno: { es: 'trapecio escaleno', en: 'scalene trapezium' },
  cometa: { es: 'cometa', en: 'kite' },
  trapezoide: { es: 'trapezoide', en: 'irregular quadrilateral with no parallel sides' },
  cuadrilatero: { es: 'cuadrilátero', en: 'quadrilateral' },
});

const CONTIENE = {
  cuadrado: ['cuadrado', 'rectangulo', 'rombo', 'paralelogramo'], rectangulo: ['rectangulo', 'paralelogramo'],
  rombo: ['rombo', 'paralelogramo'], romboide: ['romboide', 'paralelogramo'],
  trapecio_rectangulo: ['trapecio_rectangulo', 'trapecio'], trapecio_isosceles: ['trapecio_isosceles', 'trapecio'],
  trapecio_escaleno: ['trapecio_escaleno', 'trapecio'], cometa: ['cometa', 'trapezoide'], trapezoide: ['trapezoide'],
};

/**
 * La clasificación INCLUSIVA (acta, punto l): { clase, nombreMasPreciso, validos } con todos los nombres que
 * valen (un cuadrado es cuadrado, rectángulo, rombo, paralelogramo y cuadrilátero). Admite los vértices o
 * { tipo, …medidas } de verticesDe. Ningún nombre de `validos` puede ser un distractor.
 */
export function clasesCuadrilatero(datos) {
  const v = Array.isArray(datos) ? datos : datos.vertices ?? verticesDe(datos.tipo, datos);
  const clase = clasificarCuadrilatero(v);
  return { clase, nombreMasPreciso: clase, validos: [...CONTIENE[clase], 'cuadrilatero'] };
}

/** Vértices exactos de un cuadrilátero tipo (los de `vertices_de` del papel, con los mismos valores por defecto). */
export function verticesDe(tipo, m = {}) {
  const g = (k, d) => fx(m[k] ?? d);
  const P = (x, y) => [fx(x), fx(y)];
  switch (tipo) {
    case 'cuadrado': { const l = g('lado', 3); return [P(0, 0), P(l, 0), P(l, l), P(0, l)]; }
    case 'rectangulo': { const b = g('base', 4), h = g('altura', 2); return [P(0, 0), P(b, 0), P(b, h), P(0, h)]; }
    case 'rombo': { const D = g('D', 4).dividir(2), d = g('d', 2).dividir(2); return [P(D, 0), P(0, d), P(D.opuesta(), 0), P(0, d.opuesta())]; }
    case 'romboide': { const b = g('base', 4), h = g('altura', 2), s = g('desp', 1); return [P(0, 0), P(b, 0), P(b.sumar(s), h), P(s, h)]; }
    case 'trapecio_rectangulo': { const B = g('B', 4), b = g('b', 2), h = g('altura', 2); return [P(0, 0), P(B, 0), P(b, h), P(0, h)]; }
    case 'trapecio_isosceles': { const B = g('B', 4), b = g('b', 2), h = g('altura', 2); return [P(0, 0), P(B, 0), P(B.sumar(b).dividir(2), h), P(B.restar(b).dividir(2), h)]; }
    case 'trapecio_escaleno': { const B = g('B', 5), b = g('b', 2), h = g('altura', 2), s = g('desp', 1); return [P(0, 0), P(B, 0), P(s.sumar(b), h), P(s, h)]; }
    case 'cometa': { const w = g('ancho', 3).dividir(2), a = g('arriba', 1), d = g('abajo', 3); return [P(0, 0), P(w, d), P(0, d.sumar(a)), P(w.opuesta(), d)]; }
    case 'trapezoide': return [P(0, 0), P(g('x1', 6), g('y1', 1)), P(g('x2', 5), g('y2', 4)), P(g('x3', 1), g('y3', 2))];
    default: throw new ErrorGeometria('tipo', `tipo de cuadrilátero «${tipo}»`);
  }
}

/** Triángulos por sus lados, definición EXCLUSIVA (isósceles = exactamente dos iguales). */
export function claseTrianguloPorLados(a, b, c) {
  exige(existeTriangulo(a, b, c), 'no-existe', `el triángulo ${[a, b, c].join('-')} no existe`);
  const iguales = [igual(a, b), igual(b, c), igual(a, c)].filter(Boolean).length;
  return iguales === 3 ? 'equilatero' : iguales === 1 ? 'isosceles' : 'escaleno';
}

/** Triángulos por sus ángulos, desde los lados y sin ángulos (c² frente a a² + b², exacto). */
export function claseTrianguloPorAngulos(a, b, c) {
  exige(existeTriangulo(a, b, c), 'no-existe', `el triángulo ${[a, b, c].join('-')} no existe`);
  const l = [a, b, c].map(fx).sort(cmp);
  const s = cmp(sq(l[2]), sq(l[0]).sumar(sq(l[1])));
  return s === 0 ? 'rectangulo' : s < 0 ? 'acutangulo' : 'obtusangulo';
}
export const NOMBRES_TRIANGULO = Object.freeze({
  equilatero: { es: 'equilátero', en: 'equilateral' }, isosceles: { es: 'isósceles', en: 'isosceles' }, escaleno: { es: 'escaleno', en: 'scalene' },
  acutangulo: { es: 'acutángulo', en: 'acute-angled' }, rectangulo: { es: 'rectángulo', en: 'right-angled' }, obtusangulo: { es: 'obtusángulo', en: 'obtuse-angled' },
});

/** Nombres de los polígonos (3 a 12 lados). El primero es el que se escribe; los demás también valen. */
export const NOMBRES_VALIDOS = Object.freeze({
  3: { es: ['triángulo'], en: ['triangle'] }, 4: { es: ['cuadrilátero'], en: ['quadrilateral'] },
  5: { es: ['pentágono'], en: ['pentagon'] }, 6: { es: ['hexágono'], en: ['hexagon'] }, 7: { es: ['heptágono'], en: ['heptagon'] },
  8: { es: ['octógono', 'octágono'], en: ['octagon'] }, 9: { es: ['eneágono', 'nonágono'], en: ['nonagon', 'enneagon'] },
  10: { es: ['decágono'], en: ['decagon'] }, 11: { es: ['endecágono', 'undecágono'], en: ['hendecagon', 'undecagon'] },
  12: { es: ['dodecágono'], en: ['dodecagon'] },
});
export function nombrePoligono(n, idioma = 'es') {
  exige(NOMBRES_VALIDOS[n], 'n', `polígono de ${n} lados: de 3 a 12`);
  return NOMBRES_VALIDOS[n][idioma][0];
}

/** Qué es el segmento pq en la circunferencia de centro `centro` y radio `radio` (exacto, por distancias²). */
export function elementoCirculo({ centro, radio, p, q }) {
  const r2 = sq(radio), O = pt(centro);
  const en = x => d2(x, O).equals(r2);
  const esCentro = x => d2(x, O).num === 0;
  if ((esCentro(p) && en(q)) || (esCentro(q) && en(p))) return 'radio';
  if (en(p) && en(q)) return signo(cruz(pt(p), pt(q), O)) === 0 ? 'diametro' : 'cuerda';
  return 'senuelo';
}

const medida = (v, unidad) => new Cantidad(fx(v), unidad);
const cuadrada = u => (u ? `${u}²` : null);

/** Perímetro exacto (Cantidad) de una figura: { tipo, …medidas, unidad }. El círculo, con π = 3,14. */
export function perimetro(fig) {
  const u = fig.unidad ?? null;
  switch (fig.tipo) {
    case 'cuadrado': return medida(fx(fig.lado).multiplicar(4), u);
    case 'rectangulo': return medida(fx(fig.base).sumar(fx(fig.altura)).multiplicar(2), u);
    case 'rombo': return medida(fx(fig.lado).multiplicar(4), u);
    case 'triangulo': return medida(sum([fig.a, fig.b, fig.c]), u);
    case 'circulo': return longitudCircunferencia(fig.radio, u);
    case 'poligono': { const v = fig.vertices; const l = v.map((p, i) => ladoExacto(p, v[(i + 1) % v.length])); exige(l.every(Boolean), 'no-exacto', 'un lado no tiene medida exacta'); return medida(sum(l), u); }
    default: if (fig.lados) return medida(sum(fig.lados), u); throw new ErrorGeometria('tipo', `perímetro de «${fig.tipo}»`);
  }
}

/** Área exacta (Cantidad, en unidad²): rectángulo, cuadrado, triángulo, rombo, paralelogramo, trapecio, círculo, polígono. */
export function area(fig) {
  const u = cuadrada(fig.unidad ?? null);
  const m = (...xs) => xs.map(fx).reduce((s, x) => s.multiplicar(x).simplificar());
  switch (fig.tipo) {
    case 'cuadrado': return medida(sq(fig.lado), u);
    case 'rectangulo': case 'paralelogramo': return medida(m(fig.base, fig.altura), u);
    case 'triangulo': return medida(m(fig.base, fig.altura).dividir(2), u);
    case 'rombo': return medida(m(fig.D, fig.d).dividir(2), u);
    case 'trapecio': return medida(fx(fig.B).sumar(fx(fig.b)).multiplicar(fx(fig.altura)).dividir(2), u);
    case 'circulo': return medida(PI.multiplicar(sq(fig.radio)), u);
    case 'poligono': return medida(areaPoligono(fig.vertices), u);
    default: throw new ErrorGeometria('tipo', `área de «${fig.tipo}»`);
  }
}

/** L = 2 · π · r con π = 3,14 (Cantidad). */
export const longitudCircunferencia = (r, unidad = null) => medida(PI.multiplicar(2).multiplicar(fx(r)), unidad);

// ─── Movimientos en cuadrícula ─────────────────────────────────────────────────

const comoPuntos = f => f.map(pt);
/** Trasladar dx cuadros a la derecha y dy hacia arriba (negativos: izquierda y abajo). */
export const trasladar = (f, dx, dy) => comoPuntos(f).map(([x, y]) => [x.sumar(fx(dx)), y.sumar(fx(dy))]);

/** Girar 90°, 180° o 270° alrededor de `centro`; «horario» = el de las agujas del reloj en la pantalla. */
export function girar(f, centro, angulo, sentido) {
  exige([90, 180, 270].includes(angulo), 'giro', 'giros de 90°, 180° o 270°');
  exige(angulo === 180 || ['horario', 'antihorario'].includes(sentido), 'sentido', 'el sentido se dice siempre');
  const c = pt(centro);
  const vueltas = angulo === 180 ? 2 : (angulo / 90) * (sentido === 'antihorario' ? 1 : -1);
  const k = ((vueltas % 4) + 4) % 4;
  return comoPuntos(f).map(p => {
    let [x, y] = vsub(p, c);
    for (let i = 0; i < k; i++) [x, y] = [y.opuesta(), x];
    return [c[0].sumar(x).simplificar(), c[1].sumar(y).simplificar()];
  });
}

/** Reflejar respecto de un eje vertical (x = k) u horizontal (y = k): ['vertical', k] o ['horizontal', k]. */
export function reflejar(f, eje) {
  exige(Array.isArray(eje) && ['vertical', 'horizontal'].includes(eje[0]), 'eje', 'eje vertical u horizontal');
  const k = fx(eje[1]).multiplicar(2);
  return comoPuntos(f).map(([x, y]) => (eje[0] === 'vertical' ? [k.restar(x).simplificar(), y] : [x, k.restar(y).simplificar()]));
}

const mismaLista = (a, b) => a.length === b.length && a.every((p, i) => p[0].equals(b[i][0]) && p[1].equals(b[i][1]));
const areaConSigno = v => { const w = v.map(pt); let s = CERO; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length]; s = s.sumar(a[0].multiplicar(b[1]).restar(b[0].multiplicar(a[1]))); } return s.simplificar(); };

/**
 * Qué movimiento lleva `original` a `imagen` (vértices homólogos en el mismo orden): por la orientación (el
 * signo del área) y comprobando el movimiento entero. null si no es ninguno de los tres de la unidad.
 */
export function tipoDeMovimiento(original, imagen) {
  const o = comoPuntos(original), i = comoPuntos(imagen);
  if (o.length !== i.length || o.length === 0) return null;
  const mismaOrientacion = signo(areaConSigno(o)) === signo(areaConSigno(i));
  if (mismaOrientacion) {
    const [dx, dy] = vsub(i[0], o[0]);
    if (mismaLista(trasladar(o, dx, dy), i)) return (dx.num === 0 && dy.num === 0) ? null : { tipo: 'traslacion', dx, dy };
    const [A, B] = [o[0], i[0]];
    const candidatos = [
      { angulo: 180, sentido: null, c: [A[0].sumar(B[0]).dividir(2), A[1].sumar(B[1]).dividir(2)] },
      // 90° horario: B = R·A + (I − R)·c con R(x, y) = (y, −x): (cx − cy, cx + cy) = B − R·A.
      (() => { const w = [B[0].restar(A[1]), B[1].sumar(A[0])]; return { angulo: 90, sentido: 'horario', c: [w[0].sumar(w[1]).dividir(2), w[1].restar(w[0]).dividir(2)] }; })(),
      // 90° antihorario: R(x, y) = (−y, x): (cx + cy, cy − cx) = B − R·A.
      (() => { const w = [B[0].sumar(A[1]), B[1].restar(A[0])]; return { angulo: 90, sentido: 'antihorario', c: [w[0].restar(w[1]).dividir(2), w[0].sumar(w[1]).dividir(2)] }; })(),
    ];
    for (const k of candidatos) {
      const c = k.c.map(x => x.simplificar());
      if (mismaLista(girar(o, c, k.angulo, k.sentido ?? 'horario'), i)) return { tipo: 'giro', centro: c, angulo: k.angulo, sentido: k.sentido };
    }
    return null;
  }
  for (const orientacion of ['vertical', 'horizontal']) {
    const j = orientacion === 'vertical' ? 0 : 1;
    const k = o[0][j].sumar(i[0][j]).dividir(2).simplificar();
    if (mismaLista(reflejar(o, [orientacion, k]), i)) return { tipo: 'simetria', eje: [orientacion, k] };
  }
  return null;
}

// ─── Simetría ──────────────────────────────────────────────────────────────────

const reflejarRecta = (p, c, d) => {
  const [px, py] = vsub(p, c);
  const dd = sq(d[0]).sumar(sq(d[1]));
  const t = px.multiplicar(d[0]).sumar(py.multiplicar(d[1])).dividir(dd);
  return [c[0].sumar(t.multiplicar(d[0]).multiplicar(2)).restar(px).simplificar(), c[1].sumar(t.multiplicar(d[1]).multiplicar(2)).restar(py).simplificar()];
};
const claveP = p => `${p[0].num}/${p[0].den},${p[1].num}/${p[1].den}`;
const claveLados = v => v.map((p, i) => [claveP(p), claveP(v[(i + 1) % v.length])].sort().join('|')).sort().join(';');
const centroide = w => [sum(w.map(p => p[0])).dividir(w.length).simplificar(), sum(w.map(p => p[1])).dividir(w.length).simplificar()];
const orientacionDe = d => (d[0].num === 0 ? 'vertical' : d[1].num === 0 ? 'horizontal' : 'oblicuo');

/** Las mayúsculas de palo en una caja de 4 × 6 (trazos rectos), las del papel y las que pide la ficha 268. */
export const LETRAS_PALO = Object.freeze({
  A: [[[0, 0], [2, 6], [4, 0]], [[1, 3], [3, 3]]],
  B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]],
  C: [[[4, 6], [0, 6], [0, 0], [4, 0]]],
  D: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 1], [3, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 6], [0, 6], [0, 0], [4, 0], [4, 3], [2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[1, 0], [3, 0]], [[1, 6], [3, 6]]],
  J: [[[1, 6], [4, 6]], [[3, 6], [3, 0], [0, 0], [0, 2]]],
  K: [[[0, 0], [0, 6]], [[4, 6], [0, 3], [4, 0]]],
  L: [[[0, 6], [0, 0], [4, 0]]],
  M: [[[0, 0], [0, 6], [2, 3], [4, 6], [4, 0]]],
  N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  O: [[[0, 0], [4, 0], [4, 6], [0, 6], [0, 0]]],
  P: [[[0, 0], [0, 6], [4, 6], [4, 3], [0, 3]]],
  Q: [[[0, 0], [4, 0], [4, 6], [0, 6], [0, 0]], [[2, 2], [5, -1]]],
  R: [[[0, 0], [0, 6], [4, 6], [4, 3], [0, 3]], [[1, 3], [4, 0]]],
  S: [[[4, 6], [0, 6], [0, 3], [4, 3], [4, 0], [0, 0]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  U: [[[0, 6], [0, 0], [4, 0], [4, 6]]],
  V: [[[0, 6], [2, 0], [4, 6]]],
  W: [[[0, 6], [1, 0], [2, 4], [3, 0], [4, 6]]],
  X: [[[0, 0], [4, 6]], [[0, 6], [4, 0]]],
  Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]],
  Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]],
});

/** Los trazos de la letra partidos en 12 trozos cada uno (para comparar trazos que se solapan), como claves. */
function trozosLetra(trazos, transformar = p => p) {
  const out = new Set();
  for (const t of trazos) for (let i = 0; i + 1 < t.length; i++) {
    const p = pt(t[i]), q = pt(t[i + 1]);
    for (let k = 0; k < 12; k++) {
      const a = [p[0].sumar(q[0].restar(p[0]).multiplicar(F(k, 12))), p[1].sumar(q[1].restar(p[1]).multiplicar(F(k, 12)))].map(x => x.simplificar());
      const b = [p[0].sumar(q[0].restar(p[0]).multiplicar(F(k + 1, 12))), p[1].sumar(q[1].restar(p[1]).multiplicar(F(k + 1, 12)))].map(x => x.simplificar());
      out.add([claveP(transformar(a)), claveP(transformar(b))].sort().join('|'));
    }
  }
  return out;
}
const mismoConjunto = (a, b) => a.size === b.size && [...a].every(x => b.has(x));

/**
 * Los ejes de simetría, calculados (nunca copiados de una tabla): { numero, ejes, centro }. Ver la cabecera.
 * Para un polígono de vértices exactos, se prueban las rectas por el centroide y cada vértice o cada punto
 * medio de un lado (como en el papel); vale el eje si la figura reflejada tiene los mismos lados.
 */
export function ejesDeSimetria(fig) {
  if (fig && fig.circulo) return { numero: Infinity, ejes: [], centro: true };
  if (fig && fig.regular) {
    const n = fig.regular;
    exige(esEntero(n) && n >= 3 && n <= 12, 'n', 'polígono regular de 3 a 12 lados');
    return { numero: n, ejes: [], centro: n % 2 === 0 };
  }
  if (fig && fig.letra) {
    const tr = LETRAS_PALO[fig.letra];
    exige(tr, 'letra', `letra «${fig.letra}»: hay ${Object.keys(LETRAS_PALO).join('')}`);
    const c = [F(2), F(3)];
    const base = trozosLetra(tr);
    const ejes = [];
    for (const d of [[CERO, F(1)], [F(1), CERO]]) if (mismoConjunto(trozosLetra(tr, p => reflejarRecta(p, c, d)), base)) ejes.push({ punto: c, direccion: d, orientacion: orientacionDe(d) });
    const centro = mismoConjunto(trozosLetra(tr, p => [F(4).restar(p[0]), F(6).restar(p[1])]), base);
    return { numero: ejes.length, ejes, centro };
  }
  const v = (Array.isArray(fig) ? fig : fig.vertices).map(pt);
  const n = v.length, c = centroide(v);
  const candidatos = [];
  for (let i = 0; i < n; i++) {
    const d = vsub(v[i], c);
    if (d[0].num || d[1].num) candidatos.push(d);
    const m = [v[i][0].sumar(v[(i + 1) % n][0]).dividir(2), v[i][1].sumar(v[(i + 1) % n][1]).dividir(2)].map(x => x.simplificar());
    const dm = vsub(m, c);
    if (dm[0].num || dm[1].num) candidatos.push(dm);
  }
  const base = claveLados(v);
  const ejes = [];
  for (const d of candidatos) {
    if (claveLados(v.map(p => reflejarRecta(p, c, d))) !== base) continue;
    if (ejes.some(e => signo(cruz([CERO, CERO], e.direccion, d)) === 0)) continue;
    ejes.push({ punto: c, direccion: d, orientacion: orientacionDe(d) });
  }
  const centro = claveLados(v.map(p => vsub([c[0].multiplicar(2), c[1].multiplicar(2)], p))) === base;
  return { numero: ejes.length, ejes, centro };
}

/** ¿Hay un giro de 90°, 180° o 270° alrededor del centroide que deje la figura igual? */
export function tieneSimetriaDeGiro(v) {
  const w = v.map(pt), c = centroide(w), base = claveLados(w);
  return [90, 180, 270].some(a => claveLados(girar(w, c, a, 'horario')) === base);
}

/** Figuras de cuadros (vértices en los cruces) sin ningún eje ni simetría de giro: las de los movimientos. */
export const FIGURAS_ASIMETRICAS = Object.freeze([
  { id: 'L', vertices: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]] },
  { id: 'L-larga', vertices: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [0, 4]] },
  { id: 'bandera', vertices: [[0, 0], [1, 0], [1, 2], [3, 2], [3, 4], [0, 4]] },
  { id: 'F', vertices: [[0, 0], [1, 0], [1, 2], [2, 2], [2, 3], [1, 3], [1, 4], [3, 4], [3, 5], [0, 5]] },
  { id: 'P', vertices: [[0, 0], [1, 0], [1, 2], [3, 2], [3, 5], [0, 5]] },
  { id: 'gancho', vertices: [[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [1, 1], [1, 3], [0, 3]] },
  { id: 'banderin', vertices: [[0, 0], [1, 0], [1, 2], [3, 3], [1, 4], [0, 4]] },
  { id: 'trapecio-rectangulo', vertices: [[0, 0], [3, 0], [2, 2], [0, 2]] },
  { id: 'triangulo-escaleno', vertices: [[0, 0], [3, 0], [1, 2]] },
].map(f => Object.freeze({ ...f, vertices: f.vertices.map(p => Object.freeze(p)) })));

/** Firma por vértice (lado², coseno² con signo, giro) para comparar figuras exactamente, giradas o dadas la vuelta. */
function firma(v) {
  const w = ccw(v), n = w.length;
  return w.map((b, i) => {
    const a = w[(i + n - 1) % n], c = w[(i + 1) % n];
    const l1 = d2(a, b), l2 = d2(b, c), p = punto(b, a, c);
    const cos2 = p.multiplicar(p).dividir(l1.multiplicar(l2)).multiplicar(signo(p) >= 0 ? 1 : -1).simplificar();
    return [l2, cos2, signo(cruz(a, b, c)) > 0];
  });
}
const igualSinLado = (x, y) => x[1].equals(y[1]) && x[2] === y[2];

/** 'congruentes', 'semejantes' o 'ninguna', exacto; admite figuras giradas y dadas la vuelta (como en el papel). */
export function relacion(v1, v2) {
  const f1 = firma(v1);
  const n = f1.length;
  if (v2.length !== n) return 'ninguna';
  const razones = [];
  for (const f of [firma(v2), firma(v2.map(([x, y]) => [fx(x).opuesta(), fx(y)]))]) {
    for (let k = 0; k < n; k++) {
      const g = [...f.slice(k), ...f.slice(0, k)];
      if (!g.every((x, i) => igualSinLado(x, f1[i]))) continue;
      const r = g.map((x, i) => x[0].dividir(f1[i][0]).simplificar());
      if (r.every(x => x.equals(r[0]))) razones.push(r[0]);
    }
  }
  if (!razones.length) return 'ninguna';
  return razones.some(r => r.equals(F(1))) ? 'congruentes' : 'semejantes';
}

/** La misma figura de cuadros con un cuadro de más o de menos en un lado (nunca congruente con la original). */
export function figuraNoCongruente(v, rng) {
  const w = v.map(pt);
  for (let intento = 0; intento < 50; intento++) {
    const i = rng.entero(0, w.length - 1);
    const j = (i + 1) % w.length;
    const [dx, dy] = vsub(w[j], w[i]);
    if (dx.num !== 0 && dy.num !== 0) continue;
    const normal = dx.num !== 0 ? [CERO, F(rng.elegir([1, -1]))] : [F(rng.elegir([1, -1])), CERO];
    const nueva = w.map((p, k) => (k === i || k === j ? [p[0].sumar(normal[0]), p[1].sumar(normal[1])] : p));
    try {
      if (esSimple(nueva) && signo(areaConSigno(nueva)) !== 0 && relacion(w, nueva) !== 'congruentes') return nueva;
    } catch (e) { if (!(e instanceof ErrorGeometria)) throw e; }
  }
  throw new ErrorGeometria('no-congruente', 'no se ha podido deformar la figura');
}

// ─── Rótulos ───────────────────────────────────────────────────────────────────

const GORRO = '̂';
/** El nombre de un ángulo con gorro: 'A' → 'Â'; 'ABC' → 'AB̂C' (el gorro sobre el vértice, la letra de en medio). */
export function rotuloAngulo(letras) {
  const s = String(letras);
  exige(s.length === 1 || s.length === 3, 'rotulo', 'un ángulo se nombra con una letra o con tres');
  return (s.length === 1 ? s + GORRO : s[0] + s[1] + GORRO + s[2]).normalize('NFC');
}

/** Una medida como texto: '3,5 cm', '12 cm²', '20 000 m²' (coma o punto según el idioma; espacio fino desde 5 cifras). */
export function medidaTexto(valor, unidad = null, idioma = 'es', { cuadrado = false } = {}) {
  const n = numeroATexto(fx(valor), idioma);
  if (!unidad) return n;
  return `${n}${NBSP}${unidad}${cuadrado && !unidad.endsWith('²') ? '²' : ''}`;
}
const gradosTexto = g => `${g}°`;

/** El texto de un rótulo: true → la medida; un texto → ese texto; null, false o undefined → nada. */
function rot(spec, valor, { unidad = null, idioma = 'es', grados = false, cuadrado = false } = {}) {
  if (spec === null || spec === undefined || spec === false) return null;
  if (spec === true) return grados ? gradosTexto(valor) : medidaTexto(valor, unidad, idioma, { cuadrado });
  return String(spec);
}
const txt = (es, en) => ({ es, en });
const lista = (cosas, idioma) => (cosas.length <= 1 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} ${idioma === 'en' ? 'and' : 'y'} ${cosas[cosas.length - 1]}`);

// ─── El lienzo: el dibujo en coma flotante (solo para pintar) ──────────────────

const LETRA = 15;            // tamaño de los rótulos, en unidades del viewBox (≈ px a 375 px)
const MAX_W = 280, MAX_H = 210;
const RADIO_ARCO = 22, LADO_RECTO = 12;
const TINTA = '#111827', AUX = '#374151', REJILLA = '#d1d5db', RELLENO = '#e5e7eb', RESALTE = '#1d4ed8';
const rad = g => (g * Math.PI) / 180;
const dir = g => [Math.cos(rad(g)), Math.sin(rad(g))];
const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const por = (a, k) => [a[0] * k, a[1] * k];
const largo = a => Math.hypot(a[0], a[1]);
const unit = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l]; };
const fl = p => [flo(p[0]), flo(p[1])];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = x => Math.round(x * 100) / 100;

/** Ancho aproximado de un texto a LETRA (los diacríticos combinados no ocupan). */
function anchoTexto(t) {
  let w = 0;
  for (const ch of String(t).normalize('NFD')) {
    if (/[̀-ͯ]/.test(ch)) continue;
    w += ch === ' ' || ch === NBSP || ch === ' ' ? 0.3 : /[°.,:'′]/.test(ch) ? 0.32 : /[mwMW]/.test(ch) ? 0.85 : /[A-Z]/.test(ch) ? 0.68 : 0.56;
  }
  return w * LETRA;
}

class Lienzo {
  constructor() { this.cosas = []; this.nombres = {}; this.ladosTocables = []; this.fijo = null; }
  linea(pts, estilo = 'figura', { cerrada = false, relleno = false, clase = null } = {}) { this.cosas.push({ t: 'linea', pts, estilo, cerrada, relleno, clase }); }
  circunferencia(c, r, { estilo = 'figura', relleno = false } = {}) { this.cosas.push({ t: 'circ', c, r, estilo, relleno }); }
  arco(c, r, a1, a2, estilo = 'figura') { this.cosas.push({ t: 'arco', c, r, a1, a2, estilo }); }
  angulo(V, P1, P2, valor, texto, { arco = true } = {}) { this.cosas.push({ t: 'angulo', V, P1, P2, valor, texto, arco }); }
  iguales(P, Q, n) { if (n > 0) this.cosas.push({ t: 'iguales', P, Q, n }); }
  paralela(P, Q, n) { if (n > 0) this.cosas.push({ t: 'paralela', P, Q, n }); }
  punto(P) { this.cosas.push({ t: 'punto', P }); }
  flecha(P, Q, estilo = 'aux') { this.cosas.push({ t: 'flecha', P, Q, estilo }); }
  giroFlecha(C, sentido) { this.cosas.push({ t: 'giro', C, sentido }); }
  rejilla(ancho, alto) { this.cosas.push({ t: 'rejilla', ancho, alto }); }
  rotuloPunto(P, texto, d = null) { if (texto) this.cosas.push({ t: 'rp', P, texto, d }); }
  rotuloLado(P, Q, texto, centro) { if (texto) this.cosas.push({ t: 'rl', P, Q, texto, centro }); }
  rotuloEn(P, texto) { if (texto) this.cosas.push({ t: 're', P, texto }); }
  nombrar(nombre, P) { this.nombres[nombre] = P; }
  lado(clave, P, Q) { this.ladosTocables.push({ clave, P, Q }); }

  /** El SVG y lo que miden los tests. `giro` (grados, antihorario) y `reflejo` (espejo vertical) se aplican al modelo. */
  dibujar({ giro = 0, reflejo = false, alt, idioma = 'es', datos = {}, oculto = [], ancho = null, escala = null }) {
    const g = rad(giro);
    const T = p => { const x = reflejo ? -p[0] : p[0], y = p[1]; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
    const TD = d => T(d);   // las direcciones giran igual (sin traslación)
    // La escala: la mayor con la que la geometría cabe en MAX_W × MAX_H (o la fija de la cuadrícula).
    const geo = [];
    for (const c of this.cosas) {
      if (c.t === 'linea') geo.push(...c.pts.map(T));
      if (c.t === 'circ') { const C = T(c.c); geo.push([C[0] - c.r, C[1] - c.r], [C[0] + c.r, C[1] + c.r]); }
      if (c.t === 'punto' || c.t === 'angulo') geo.push(T(c.P ?? c.V));
      if (c.t === 'rejilla') geo.push(T([0, 0]), T([c.ancho, 0]), T([0, c.alto]), T([c.ancho, c.alto]));
    }
    exige(geo.length > 0, 'vacia', 'figura vacía');
    const xs = geo.map(p => p[0]), ys = geo.map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
    const s = escala ?? this.fijo ?? Math.min(MAX_W / w, MAX_H / h);
    const S = p => { const q = T(p); return [q[0] * s, -q[1] * s]; };
    const SD = d => { const q = TD(d); return unit([q[0], -q[1]]); };
    const partes = [];
    const caja = [];      // puntos que ocupa el dibujo (para el viewBox)
    const rotulos = [];   // cajas de texto { texto, x, y, w, h }
    const trazo = estilo => ({
      figura: `stroke="${TINTA}" stroke-width="2"`, gordo: `stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round"`,
      aux: `stroke="${AUX}" stroke-width="1.3" stroke-dasharray="5 4"`, imagen: `stroke="${TINTA}" stroke-width="2" stroke-dasharray="9 5"`,
      eje: `stroke="${AUX}" stroke-width="1.5" stroke-dasharray="10 4 2 4"`, resaltado: `stroke="${RESALTE}" stroke-width="5" stroke-linecap="round"`,
      recta: `stroke="${TINTA}" stroke-width="2"`, fino: `stroke="${TINTA}" stroke-width="1.5"`, rejilla: `stroke="${REJILLA}" stroke-width="1"`,
    }[estilo] ?? `stroke="${TINTA}" stroke-width="2"`);
    const poly = (pts, estilo, cerrada, relleno) => {
      pts.forEach(p => caja.push(p));
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join(' ') + (cerrada ? ' Z' : '');
      partes.push(`<path d="${d}" fill="${relleno ? (relleno === true ? RELLENO : relleno) : 'none'}" ${trazo(estilo)} stroke-linejoin="round"/>`);
    };
    const ponRotulo = (texto, centro, u, { minimo = 0 } = {}) => {
      const tw = anchoTexto(texto), th = LETRA * 1.05;
      const quieto = !u[0] && !u[1];   // un rótulo «en» un punto: se queda ahí salvo que pise otro
      if (quieto) u = [0, 1];
      const ext = Math.abs(u[0]) * tw / 2 + Math.abs(u[1]) * th / 2;
      let d = quieto ? 0 : Math.max(minimo, 5 + ext);
      const choca = (x, y) => rotulos.some(r => Math.abs(r.x - x) < (r.w + tw) / 2 + 2 && Math.abs(r.y - y) < (r.h + th) / 2 + 2);
      let x = centro[0] + u[0] * d, y = centro[1] + u[1] * d;
      for (let i = 0; i < 80 && choca(x, y); i++) { d += 3; x = centro[0] + u[0] * d; y = centro[1] + u[1] * d; }
      rotulos.push({ texto, x, y, w: tw, h: th });
      partes.push(`<text x="${r2(x)}" y="${r2(y)}" font-size="${LETRA}" text-anchor="middle" dominant-baseline="central" fill="${TINTA}">${esc(texto)}</text>`);
    };
    const centroDeTodo = (() => { const ps = geo.map(p => [p[0] * s, -p[1] * s]); return [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length]; })();
    const pendientes = [];
    for (const c of this.cosas) {
      switch (c.t) {
        case 'rejilla': {
          for (let i = 0; i <= c.ancho; i++) poly([S([i, 0]), S([i, c.alto])], 'rejilla');
          for (let j = 0; j <= c.alto; j++) poly([S([0, j]), S([c.ancho, j])], 'rejilla');
          break;
        }
        case 'linea': poly(c.pts.map(S), c.estilo, c.cerrada, c.relleno); break;
        case 'circ': {
          const C = S(c.c), R = c.r * s;
          caja.push([C[0] - R, C[1] - R], [C[0] + R, C[1] + R]);
          partes.push(`<circle cx="${r2(C[0])}" cy="${r2(C[1])}" r="${r2(R)}" fill="${c.relleno ? (c.relleno === true ? RELLENO : c.relleno) : 'none'}" ${trazo(c.estilo)}/>`);
          break;
        }
        case 'arco': {
          const pts = [];
          for (let i = 0; i <= 32; i++) pts.push(S(suma(c.c, por(dir(c.a1 + ((c.a2 - c.a1) * i) / 32), c.r))));
          poly(pts, c.estilo, false, false);
          break;
        }
        case 'angulo': {
          // El arco se calcula en el modelo girado (antes de invertir la y): se barre `valor` grados desde el
          // primer lado, en sentido antihorario (horario si hay reflejo), y se pinta a RADIO_ARCO unidades.
          const V = T(c.V), a1 = Math.atan2(...[T(c.P1)[1] - V[1], T(c.P1)[0] - V[0]]) * 180 / Math.PI;
          const sg = reflejo ? -1 : 1;
          const mid = a1 + (sg * c.valor) / 2;
          const Vs = [V[0] * s, -V[1] * s];
          const enPantalla = a => { const d = dir(a); return [d[0], -d[1]]; };
          let R = RADIO_ARCO;
          if (c.valor === 90) {
            const u1 = enPantalla(a1), u2 = enPantalla(a1 + sg * 90);
            const q = [suma(Vs, por(u1, LADO_RECTO)), suma(suma(Vs, por(u1, LADO_RECTO)), por(u2, LADO_RECTO)), suma(Vs, por(u2, LADO_RECTO))];
            poly(q, 'fino', false, false);
            R = LADO_RECTO * 1.45;
          } else if (c.arco) {
            const pts = [];
            const pasos = Math.max(8, Math.ceil(c.valor / 6));
            for (let i = 0; i <= pasos; i++) pts.push(suma(Vs, por(enPantalla(a1 + (sg * c.valor * i) / pasos), c.valor === 360 ? RADIO_ARCO * 0.8 : RADIO_ARCO)));
            poly(pts, 'fino', false, false);
          }
          if (c.texto) {
            const u = c.valor === 360 ? enPantalla(a1 + 180) : enPantalla(mid);
            const tw = anchoTexto(c.texto), th = LETRA;
            const semi = Math.hypot(tw, th) / 2 + 3;
            const lejos = c.valor < 180 ? Math.min(170, semi / Math.sin(rad(c.valor / 2)) + 4) : 0;
            pendientes.push(() => ponRotulo(c.texto, Vs, u, { minimo: Math.max(R + 4 + Math.abs(u[0]) * tw / 2 + Math.abs(u[1]) * th / 2, lejos) }));
          }
          break;
        }
        case 'iguales': {
          const P = S(c.P), Q = S(c.Q), M = por(suma(P, Q), 0.5), t = unit(resta(Q, P)), n = [-t[1], t[0]];
          for (let k = 0; k < c.n; k++) { const o = suma(M, por(t, (k - (c.n - 1) / 2) * 5)); poly([suma(o, por(n, -6)), suma(o, por(n, 6))], 'fino'); }
          break;
        }
        case 'paralela': {
          // Las flechas, a un tercio del lado: el centro es de las rayitas de lados iguales (no se mezclan).
          const P = S(c.P), Q = S(c.Q), M = suma(P, por(resta(Q, P), 0.3)), t = unit(resta(Q, P)), n = [-t[1], t[0]];
          for (let k = 0; k < c.n; k++) { const o = suma(M, por(t, (k - (c.n - 1) / 2) * 7 + 3)); poly([suma(suma(o, por(t, -7)), por(n, 5)), o, suma(suma(o, por(t, -7)), por(n, -5))], 'fino'); }
          break;
        }
        case 'punto': { const P = S(c.P); caja.push(P); partes.push(`<circle cx="${r2(P[0])}" cy="${r2(P[1])}" r="3" fill="${TINTA}"/>`); break; }
        case 'flecha': {
          const P = S(c.P), Q = S(c.Q), t = unit(resta(Q, P)), n = [-t[1], t[0]];
          poly([P, Q], 'fino');
          poly([suma(suma(Q, por(t, -9)), por(n, 5)), Q, suma(suma(Q, por(t, -9)), por(n, -5))], 'fino');
          break;
        }
        case 'giro': {
          const C = S(c.C), pts = [];
          const horario = c.sentido === 'horario';
          for (let i = 0; i <= 16; i++) { const a = rad(200 + (horario ? 1 : -1) * 0 + (horario ? -1 : 1) * i * 12); pts.push([C[0] + 20 * Math.cos(a), C[1] - 20 * Math.sin(a)]); }
          poly(pts, 'fino');
          const Q = pts[pts.length - 1], t = unit(resta(Q, pts[pts.length - 2])), n = [-t[1], t[0]];
          poly([suma(suma(Q, por(t, -8)), por(n, 5)), Q, suma(suma(Q, por(t, -8)), por(n, -5))], 'fino');
          break;
        }
        case 'rp': {
          const P = S(c.P);
          const u = c.d ? SD(c.d) : unit(resta(P, centroDeTodo));
          pendientes.push(() => ponRotulo(c.texto, P, largo(u) ? u : [0, -1], { minimo: 0 }));
          break;
        }
        case 'rl': {
          const P = S(c.P), Q = S(c.Q), M = por(suma(P, Q), 0.5), t = unit(resta(Q, P));
          let n = [-t[1], t[0]];
          const Cc = c.centro ? S(c.centro) : centroDeTodo;
          if ((M[0] - Cc[0]) * n[0] + (M[1] - Cc[1]) * n[1] < 0) n = por(n, -1);
          pendientes.push(() => ponRotulo(c.texto, M, n, { minimo: 0 }));
          break;
        }
        case 're': { const P = S(c.P); pendientes.push(() => ponRotulo(c.texto, P, [0, 0], { minimo: 0 })); break; }
        default: break;
      }
    }
    pendientes.forEach(f => f());
    for (const r of rotulos) caja.push([r.x - r.w / 2, r.y - r.h / 2], [r.x + r.w / 2, r.y + r.h / 2]);
    const M = 8;
    const x0 = Math.min(...caja.map(p => p[0])) - M, y0 = Math.min(...caja.map(p => p[1])) - M;
    const W = Math.max(...caja.map(p => p[0])) + M - x0, H = Math.max(...caja.map(p => p[1])) + M - y0;
    const alts = alt ?? txt('Figura.', 'Shape.');
    for (const o of oculto) for (const k of ['es', 'en']) exige(!alts[k].includes(o), 'alt-da-la-respuesta', `el texto alternativo dice «${o}»: ${alts[k]}`);
    const a = alts[idioma] ?? alts.es;
    const maxPx = Math.round(Math.min(ancho ?? 480, W * 1.35));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="geo-figura" viewBox="${r2(x0)} ${r2(y0)} ${r2(W)} ${r2(H)}" role="img" aria-label="${esc(a)}" style="width:100%;max-width:${maxPx}px;height:auto;display:block;margin:0 auto"><title>${esc(a)}</title>${partes.join('')}</svg>`;
    const puntos = Object.fromEntries(Object.entries(this.nombres).map(([k, p]) => [k, S(p)]));
    const lados = this.ladosTocables.map(l => ({ clave: l.clave, de: S(l.P), a: S(l.Q) }));
    return { svg, alt: a, alts, datos, puntos, lados, rotulos, viewBox: [x0, y0, W, H], escala: s };
  }
}

// `anchoMax` (px) y no `ancho`, que en la cuadrícula y los movimientos es el número de cuadros.
const opcionesDibujo = o => ({ giro: o.giro ?? 0, reflejo: !!o.reflejo, idioma: o.idioma ?? 'es', oculto: o.oculto ?? [], ancho: o.anchoMax ?? null });
const conAlt = (o, alts) => o.alt ?? alts;

// ─── Figuras: ángulos ──────────────────────────────────────────────────────────

/**
 * Un ángulo con su arco (el recto, con su cuadradito; el llano y el completo, con su arco). `rotulo` (o
 * `valor`): true (la medida), 'x', '?' o null. `nombre`: el rótulo con gorro (rotuloAngulo). `letras`:
 * [A, B, C] con el vértice en medio; `letra`: solo la del vértice. `brazos`: [l1, l2], de 1 a 3 veces uno el
 * otro. `marca: false` quita el arco. `paraDibujar`: solo el vértice y un lado (U8-1C-05).
 */
export function angulo(o = {}) {
  const amp = o.amplitud ?? o.grados;
  exigeAngulo(amp, { extremos: true });
  const [b1, b2] = (o.brazos ?? [3, 3]).map(Number);
  exige(b1 > 0 && b2 > 0 && Math.max(b1, b2) / Math.min(b1, b2) <= 3, 'brazos', 'los brazos, de 1 a 3 veces uno el otro');
  const L = new Lienzo();
  const V = [0, 0], P1 = [b1, 0], P2 = amp === 360 ? P1 : por(dir(amp), b2);
  const letras = o.letras ?? (o.letra ? [null, o.letra, null] : null);
  if (o.paraDibujar) {
    L.linea([V, [5, 0]]);
    L.punto(V);
    if (letras) { L.rotuloPunto(V, letras[1], [-1, -1]); if (letras[0]) { L.punto([5, 0]); L.rotuloPunto([5, 0], letras[0], [0, -1]); } }
    L.nombrar('V', V);
    return L.dibujar({ ...opcionesDibujo(o), datos: { amplitud: amp, paraDibujar: true },
      alt: conAlt(o, txt('Una semirrecta con su origen marcado, para dibujar el ángulo.', 'A ray with its end point marked, to draw the angle.')) });
  }
  L.linea(amp === 360 ? [P1, V] : [P1, V, P2]);
  const spec = 'rotulo' in o ? o.rotulo : 'valor' in o ? o.valor : true;   // null quita el rótulo (no vale ??)
  const texto = o.nombre ? rotuloAngulo(o.nombre) : rot(spec, amp, { grados: true });
  L.angulo(V, P1, P2, amp, texto, { arco: o.marca !== false });
  if (letras) {
    if (letras[0]) { L.punto(P1); L.rotuloPunto(P1, letras[0], [0, -1]); }
    L.punto(V);
    L.rotuloPunto(V, letras[1], amp < 180 ? por(dir(amp / 2), -1) : [0, -1]);
    if (letras[2] && amp !== 360) { L.punto(P2); L.rotuloPunto(P2, letras[2], amp < 170 ? dir(amp + 90) : [0, -1]); }
  }
  L.nombrar('V', V); L.nombrar('P1', P1); L.nombrar('P2', P2);
  const alt = i => {
    let s = i === 'es' ? 'Ángulo' : 'Angle';
    if (letras?.[0] && letras?.[2]) s += i === 'es' ? ` de vértice ${letras[1]}, con los puntos ${letras[0]} y ${letras[2]} en sus lados` : ` with vertex ${letras[1]} and points ${letras[0]} and ${letras[2]} on its arms`;
    else if (letras?.[1]) s += i === 'es' ? ` de vértice ${letras[1]}` : ` with vertex ${letras[1]}`;
    if (amp === 90) s += i === 'es' ? ', con la marca de ángulo recto' : ', with the right-angle mark';
    if (texto) s += i === 'es' ? `; lleva el rótulo ${texto}` : `; labelled ${texto}`;
    return s + '.';
  };
  return L.dibujar({ ...opcionesDibujo(o), datos: { amplitud: amp, clase: claseAngulo(amp) }, alt: conAlt(o, txt(alt('es'), alt('en'))) });
}

/** Dos rectas que se cortan: a (el dado, de 0° a `angulo`), b, c (su opuesto) y d. rotulos { a: true, c: 'x' }. */
export function angulosQueSeCortan(o = {}) {
  const ang = o.angulo;
  exigeAngulo(ang);
  exige(ang !== 90, 'angulo', 'con 90° los cuatro son rectos');
  const rotulos = o.rotulos ?? { a: true, c: 'x' };
  const val = { a: ang, b: 180 - ang, c: ang, d: 180 - ang };
  const L = new Lienzo();
  const d = dir(ang);
  const A = [2.4, 0], B = por(d, 2.4), C = [-2.4, 0], D = por(d, -2.4);
  L.linea([C, A], 'recta'); L.linea([D, B], 'recta');
  const rr = {};
  for (const [k, p, q] of [['a', A, B], ['b', B, C], ['c', C, D], ['d', D, A]]) {
    rr[k] = rot(rotulos[k], val[k], { grados: true });
    if (rr[k]) L.angulo([0, 0], p, q, val[k], rr[k]);
  }
  L.nombrar('O', [0, 0]); L.nombrar('A', A); L.nombrar('B', B);
  const cosas = i => Object.keys(rr).filter(k => rr[k]).map(k => `${k}: ${rr[k]}`);
  return L.dibujar({ ...opcionesDibujo(o), datos: { valores: val },
    alt: conAlt(o, txt(`Dos rectas que se cortan y forman cuatro ángulos; rotulados ${lista(cosas('es'), 'es')}.`, `Two lines that cross and make four angles; labelled ${lista(cosas('en'), 'en')}.`)) });
}
export const rectasQueSeCortan = angulosQueSeCortan;

/** Dos o tres ángulos seguidos sobre una recta (suman 180°): angulos [40, 75, 65], rotulos [true, true, 'x']. */
export function angulosSobreRecta(o = {}) {
  const angs = o.angulos ?? o.partes;
  exige(Array.isArray(angs) && (angs.length === 2 || angs.length === 3), 'angulos', 'dos o tres ángulos sobre la recta');
  angs.forEach(a => exigeAngulo(a));
  exige(sumanAngulos(angs, 180), 'suma', `los ángulos sobre una recta suman 180°, no ${angs.reduce((s, a) => s + a, 0)}°`);
  const rotulos = o.rotulos ?? [...angs.slice(1).map(() => true), 'x'];
  const L = new Lienzo();
  L.linea([[-3, 0], [3, 0]], 'recta');
  let acum = 0;
  const rr = [];
  angs.forEach((a, i) => {
    const p = por(dir(acum), 2.6), q = por(dir(acum + a), 2.6);
    if (acum + a < 180) L.linea([[0, 0], q]);
    rr.push(rot(rotulos[i], a, { grados: true }));
    L.angulo([0, 0], p, q, a, rr[i]);
    acum += a;
  });
  L.punto([0, 0]); L.nombrar('O', [0, 0]);
  return L.dibujar({ ...opcionesDibujo(o), datos: { angulos: [...angs] },
    alt: conAlt(o, txt(`${angs.length} ángulos seguidos sobre una recta, de derecha a izquierda: ${lista(rr.map(r => r ?? 'sin rótulo'), 'es')}.`,
      `${angs.length} adjacent angles on a straight line, from right to left: ${lista(rr.map(r => r ?? 'no label'), 'en')}.`)) });
}
export const llanoPartido = angulosSobreRecta;

const POS = ['ar_der', 'ar_izq', 'ab_izq', 'ab_der'];
/**
 * Dos paralelas (las dos con la misma inclinación exacta, con su marca) cortadas por una secante que forma
 * `angulo` con ellas. Ocho ángulos: S_ar_der, S_ar_izq, S_ab_izq, S_ab_der en el cruce de arriba e I_… en el
 * de abajo. Comprueba correspondientes iguales, alternos internos iguales y contiguos que suman 180°.
 */
export function paralelasYSecante(o = {}) {
  const ang = o.angulo;
  exigeAngulo(ang);
  exige(ang !== 90, 'angulo', 'con 90° todos son rectos');
  const rotulos = o.rotulos ?? { S_ar_der: true, I_ar_der: 'x' };
  const val = {};
  for (const c of 'SI') Object.assign(val, { [`${c}_ar_der`]: ang, [`${c}_ar_izq`]: 180 - ang, [`${c}_ab_izq`]: ang, [`${c}_ab_der`]: 180 - ang });
  for (const k of Object.keys(rotulos)) exige(k in val, 'rotulo', `ángulo «${k}»: los nombres son S_ o I_ con ${POS.join(', ')}`);
  const H = 2, dx = H / Math.tan(rad(ang));
  const I = [0, 0], Sp = [dx, H];
  const xmin = Math.min(0, dx) - 2.2, xmax = Math.max(0, dx) + 2.2;
  const L = new Lienzo();
  L.linea([[xmin, 0], [xmax, 0]], 'recta'); L.linea([[xmin, H], [xmax, H]], 'recta');
  L.paralela([xmax - 1.3, 0], [xmax - 0.3, 0], 1); L.paralela([xmax - 1.3, H], [xmax - 0.3, H], 1);
  const u = dir(ang);
  L.linea([resta(I, por(u, 1.4)), suma(Sp, por(u, 1.4))], 'recta');
  const rr = {};
  for (const [c, P] of [['S', Sp], ['I', I]]) {
    const dirs = { ar_der: [[1, 0], u], ar_izq: [u, [-1, 0]], ab_izq: [[-1, 0], por(u, -1)], ab_der: [por(u, -1), [1, 0]] };
    for (const p of POS) {
      const k = `${c}_${p}`;
      rr[k] = rot(rotulos[k], val[k], { grados: true });
      if (rr[k]) L.angulo(P, suma(P, dirs[p][0]), suma(P, dirs[p][1]), val[k], rr[k]);
    }
  }
  if (o.nombres) { L.rotuloPunto([xmax, H], o.nombres[0], [1, 0]); L.rotuloPunto([xmax, 0], o.nombres[1], [1, 0]); }
  L.nombrar('S', Sp); L.nombrar('I', I); L.nombrar('r1', [xmin, H]); L.nombrar('r2', [xmax, H]); L.nombrar('s1', [xmin, 0]); L.nombrar('s2', [xmax, 0]);
  const POSN = { ar_der: ['arriba a la derecha', 'above right'], ar_izq: ['arriba a la izquierda', 'above left'], ab_izq: ['abajo a la izquierda', 'below left'], ab_der: ['abajo a la derecha', 'below right'] };
  const cosas = j => Object.entries(rr).filter(([, r]) => r).map(([k, r]) => { const [c, p] = [k[0], k.slice(2)]; return j === 0 ? `en el cruce de ${c === 'S' ? 'arriba' : 'abajo'}, ${POSN[p][0]}, ${r}` : `at the ${c === 'S' ? 'top' : 'bottom'} crossing, ${POSN[p][1]}, ${r}`; });
  return L.dibujar({ ...opcionesDibujo(o), datos: { valores: val, pendientes: ['0', '0'] },
    alt: conAlt(o, txt(`Dos rectas paralelas, marcadas con una flecha, cortadas por una secante; ${cosas(0).join('; ')}.`, `Two parallel lines, marked with an arrow, cut by a transversal; ${cosas(1).join('; ')}.`)) });
}

// ─── Figuras: triángulos ───────────────────────────────────────────────────────

const centroF = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

/**
 * Triángulo por sus tres ángulos (suman 180°; cada uno de 20° o más). rotulos { A: true, B: true, C: 'x' };
 * un ángulo de 90° lleva siempre su cuadradito, aunque no lleve rótulo. `exterior`: 'A', 'B' o 'C' (un lado
 * prolongado y el ángulo exterior, rotulado con `rotuloExterior`, por defecto 'x').
 */
export function trianguloAngulos(o = {}) {
  const { A, B, C } = o;
  [A, B, C].forEach(a => exigeAngulo(a));
  exige(sumanAngulos([A, B, C], 180), 'suma', `los ángulos de un triángulo suman 180°, no ${A + B + C}°`);
  exige(Math.min(A, B, C) >= 20, 'plano', `un ángulo de ${Math.min(A, B, C)}° deja el triángulo tan plano que los rótulos no se leen`);
  const rotulos = o.rotulos ?? { A: true, B: true, C: 'x' };
  const letras = o.letras ?? null;
  const PA = [0, 0], PB = [4, 0], PC = por(dir(A), (4 * Math.sin(rad(B))) / Math.sin(rad(C)));
  const L = new Lienzo();
  L.linea([PA, PB, PC], 'figura', { cerrada: true });
  const rr = {};
  for (const [k, V, P1, P2, v] of [['A', PA, PB, PC, A], ['B', PB, PC, PA, B], ['C', PC, PA, PB, C]]) {
    rr[k] = rot(rotulos[k], v, { grados: true });
    if (rr[k] || v === 90) L.angulo(V, P1, P2, v, rr[k]);
  }
  let ext = null;
  if (o.exterior) {
    exige(['A', 'B', 'C'].includes(o.exterior), 'exterior', 'exterior: A, B o C');
    const e = o.exterior;
    ext = 180 - { A, B, C }[e];
    const re = rot(o.rotuloExterior ?? 'x', ext, { grados: true });
    if (e === 'A') { const X = [-1.6, 0]; L.linea([PA, X]); L.angulo(PA, PC, X, ext, re); }
    if (e === 'B') { const X = [5.6, 0]; L.linea([PB, X]); L.angulo(PB, X, PC, ext, re); }
    if (e === 'C') { const X = suma(PC, por(dir(A), 1.6)); L.linea([PC, X]); L.angulo(PC, PB, X, ext, re); }
  }
  if (letras) { const c = centroF([PA, PB, PC]); [[PA, letras[0]], [PB, letras[1]], [PC, letras[2]]].forEach(([P, l]) => L.rotuloPunto(P, l, resta(P, c))); }
  L.nombrar('A', PA); L.nombrar('B', PB); L.nombrar('C', PC);
  const cosas = Object.entries(rr).filter(([, r]) => r).map(([k, r]) => `${letras ? letras['ABC'.indexOf(k)] : k}: ${r}`);
  const recto = [A, B, C].includes(90);
  return L.dibujar({ ...opcionesDibujo(o), datos: { A, B, C, exterior: ext },
    alt: conAlt(o, txt(`Triángulo${recto ? ' con la marca de ángulo recto' : ''}; ángulos rotulados: ${lista(cosas, 'es')}${o.exterior ? '; con un lado prolongado y el ángulo exterior rotulado' : ''}.`,
      `Triangle${recto ? ' with the right-angle mark' : ''}; angles labelled: ${lista(cosas, 'en')}${o.exterior ? '; with one side extended and the exterior angle labelled' : ''}.`)) });
}

/**
 * Triángulo por sus tres lados: a = BC, b = CA, c = AB. rotulos { a: true | 'x' | …, b, c }; `letrasLados`
 * { a: 'm', b: 'n', c: 'p' } (o true: a, b, c) rotula letras en vez de medidas. Si cumple Pitágoras
 * exactamente, lleva la marca del ángulo recto (en el vértice opuesto al lado mayor). `marcasIguales`: rayitas
 * en los lados iguales. Ningún ángulo de menos de 12° (no se lee) ni a menos de 5° de 90° sin serlo (parece
 * recto): eso se mira en el dibujo, solo para que se lea; lo que se decide (existe, es rectángulo) es exacto.
 */
export function trianguloLados(o = {}) {
  const a = fx(o.a), b = fx(o.b), c = fx(o.c);
  exige(existeTriangulo(a, b, c), 'no-existe', `el triángulo ${[o.a, o.b, o.c].join('-')} no existe: el lado mayor no es menor que la suma de los otros dos`);
  const [fa, fb, fc] = [a, b, c].map(flo);
  const x = (fa * fa + fc * fc - fb * fb) / (2 * fa), y = Math.sqrt(Math.max(0, fc * fc - x * x));
  const PB = [0, 0], PC = [fa, 0], PA = [x, y];
  const angs = [[PA, PB, PC], [PB, PC, PA], [PC, PA, PB]].map(([V, P, Q]) => { const u = unit(resta(P, V)), v = unit(resta(Q, V)); return Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * 180 / Math.PI; });
  const recto = esRectangulo(a, b, c);
  exige(Math.min(...angs) >= 12, 'plano', 'triángulo casi plano: un ángulo de menos de 12° no se lee');
  exige(recto || angs.every(g => Math.abs(g - 90) >= 5), 'casi-recto', 'un ángulo a menos de 5° de 90° parece recto y no lo es');
  const L = new Lienzo();
  L.linea([PA, PB, PC], 'figura', { cerrada: true });
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  const ll = o.letrasLados === true ? { a: 'a', b: 'b', c: 'c' } : o.letrasLados ?? null;
  const rotulos = o.rotulos ?? (ll ? {} : { a: true, b: true, c: true });
  const cen = centroF([PA, PB, PC]);
  const lados = { a: [PB, PC, a], b: [PC, PA, b], c: [PA, PB, c] };
  const rr = {};
  for (const [k, [P, Q, v]] of Object.entries(lados)) {
    rr[k] = ll?.[k] ?? rot(rotulos[k], v, { unidad, idioma });
    L.rotuloLado(P, Q, rr[k], cen);
    L.lado(k, P, Q);
  }
  if (recto) {
    const mayor = [['a', a], ['b', b], ['c', c]].sort((p, q) => cmp(q[1], p[1]))[0][0];
    const [V, P, Q] = { a: [PA, PB, PC], b: [PB, PC, PA], c: [PC, PA, PB] }[mayor];
    L.angulo(V, P, Q, 90, null);
  }
  if (o.marcasIguales) {
    const grupos = [];
    for (const k of ['a', 'b', 'c']) { const g = grupos.find(gr => igual(lados[gr[0]][2], lados[k][2])); if (g) g.push(k); else grupos.push([k]); }
    grupos.filter(g => g.length > 1).forEach((g, i) => g.forEach(k => L.iguales(lados[k][0], lados[k][1], i + 1)));
  }
  if (o.letras) [[PA, o.letras[0]], [PB, o.letras[1]], [PC, o.letras[2]]].forEach(([P, l]) => L.rotuloPunto(P, l, resta(P, cen)));
  L.nombrar('A', PA); L.nombrar('B', PB); L.nombrar('C', PC);
  const cosas = Object.values(rr).filter(Boolean);
  return L.dibujar({ ...opcionesDibujo(o), datos: { perimetro: perimetro({ tipo: 'triangulo', a, b, c, unidad }), rectangulo: recto },
    alt: conAlt(o, txt(`Triángulo${cosas.length ? ` con lados rotulados ${lista(cosas, 'es')}` : ''}${recto ? ' y una marca de ángulo recto' : ''}${o.marcasIguales ? '; los lados iguales llevan rayitas' : ''}.`,
      `Triangle${cosas.length ? ` with sides labelled ${lista(cosas, 'en')}` : ''}${recto ? ' and a right-angle mark' : ''}${o.marcasIguales ? '; equal sides carry ticks' : ''}.`)) });
}

/** triangulo({ angulos: [A, B, C], … }) o triangulo({ lados: [a, b, c], … }): los nombres de la ficha. */
export function triangulo(o = {}) {
  if (o.angulos) { const [A, B, C] = o.angulos; return trianguloAngulos({ ...o, A, B, C }); }
  if (o.lados) { const [a, b, c] = o.lados; return trianguloLados({ ...o, a, b, c }); }
  throw new ErrorGeometria('triangulo', 'triangulo({ angulos }) o triangulo({ lados })');
}

/**
 * Triángulo por base, altura y `pie` (distancia del vértice izquierdo de la base al pie de la altura;
 * negativa o mayor que la base: la altura cae fuera). La altura, a trazos y con su cuadradito; la comprueba el
 * área por dos caminos. `lados` { izq, der }: si se dan, tienen que cuadrar exactamente.
 */
export function trianguloBaseAltura(o = {}) {
  const b = fx(o.base), h = fx(o.altura), p = o.pie === undefined ? fx(o.base).dividir(2).simplificar() : fx(o.pie);
  exige(b.num > 0 && h.num > 0, 'medidas', 'base y altura positivas');
  const A = [CERO, CERO], B = [b, CERO], C = [p, h];
  exige(areaPoligono([A, B, C]).equals(b.multiplicar(h).dividir(2)), 'altura', 'la altura rotulada no es la de esa base');
  const li2 = sq(p).sumar(sq(h)), ld2 = sq(b.restar(p)).sumar(sq(h));
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  if (o.lados) for (const [k, l2] of [['izq', li2], ['der', ld2]]) if (o.lados[k] !== undefined && o.lados[k] !== null) exige(sq(o.lados[k]).equals(l2), 'lado', `el lado ${k} rotulado ${o.lados[k]} no cuadra con la base, la altura y el pie`);
  const L = new Lienzo();
  const [fA, fB, fC] = [A, B, C].map(fl), pie = [flo(p), 0];
  L.linea([fA, fB, fC], 'figura', { cerrada: true });
  const fuera = cmp(p, 0) < 0 || cmp(p, b) > 0, enLado = p.num === 0 || p.equals(b);
  if (fuera) L.linea([cmp(p, 0) < 0 ? fA : fB, pie], 'aux');
  if (!enLado) { L.linea([fC, pie], 'aux'); L.angulo(pie, cmp(p, b) < 0 ? fB : fA, fC, 90, null); }
  else L.angulo(pie, p.num === 0 ? fB : fA, fC, 90, null);
  const rotulos = o.rotulos ?? { base: true, altura: true };
  const rb = rot(rotulos.base, b, { unidad, idioma }), rh = rot(rotulos.altura, h, { unidad, idioma });
  const cen = centroF([fA, fB, fC]);
  L.rotuloLado(fA, fB, rb, cen);
  if (rh) L.rotuloLado(pie, fC, rh, cmp(p, b) > 0 || (!fuera && flo(p) > flo(b) / 2) ? [flo(p) - 1, flo(h) / 2] : [flo(p) + 1, flo(h) / 2]);
  if (o.lados) {
    if (o.lados.izq !== undefined && o.lados.izq !== null) L.rotuloLado(fA, fC, rot(rotulos.izq ?? true, o.lados.izq, { unidad, idioma }), cen);
    if (o.lados.der !== undefined && o.lados.der !== null) L.rotuloLado(fB, fC, rot(rotulos.der ?? true, o.lados.der, { unidad, idioma }), cen);
  }
  L.nombrar('A', fA); L.nombrar('B', fB); L.nombrar('C', fC); L.nombrar('H', pie);
  return L.dibujar({ ...opcionesDibujo(o), datos: { area: area({ tipo: 'triangulo', base: b, altura: h, unidad }), ladoIzq2: li2, ladoDer2: ld2 },
    alt: conAlt(o, txt(`Triángulo con ${enLado ? 'un lado perpendicular a la base (es la altura), con la marca de ángulo recto' : `una altura a trazos, perpendicular a la base${fuera ? ' prolongada (cae fuera)' : ''}`}${rb ? `; base ${rb}` : ''}${rh ? `; altura ${rh}` : ''}.`,
      `Triangle with ${enLado ? 'one side perpendicular to the base (it is the height), with the right-angle mark' : `a dashed height, perpendicular to the base${fuera ? ' extended (it falls outside)' : ''}`}${rb ? `; base ${rb}` : ''}${rh ? `; height ${rh}` : ''}.`)) });
}

/**
 * Triángulo rectángulo de catetos a (horizontal en el modelo) y b e hipotenusa c, con el cuadradito.
 * Pitágoras exacto; con terna 'acta' (por defecto), solo las ternas del acta. `incognita`: 'a', 'b' o 'c'
 * (se rotula 'x'). `letrasLados`: true (a, b, c) o { a: 'm', … }. Catetos en proporción de 1 : 6 como mucho.
 */
export function trianguloRectangulo(o = {}) {
  const a = fx(o.a), b = fx(o.b), c = fx(o.c);
  exige(sq(a).sumar(sq(b)).equals(sq(c)), 'pitagoras', `${o.a}² + ${o.b}² no es ${o.c}²: no es un triángulo rectángulo`);
  const terna = o.terna ?? 'acta';
  exige(['acta', 'exacta'].includes(terna), 'terna', 'terna: acta o exacta');
  if (terna === 'acta') exige(esTerna(a, b, c), 'terna', `${o.a}-${o.b}-${o.c} no es una terna del acta`);
  exige(flo(maxF([a, b])) / flo(minF([a, b])) <= 6, 'proporcion', 'catetos en proporción peor que 1 : 6: no se lee');
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  const P0 = [0, 0], Pa = [flo(a), 0], Pb = [0, flo(b)];
  const L = new Lienzo();
  L.linea([P0, Pa, Pb], 'figura', { cerrada: true });
  L.angulo(P0, Pa, Pb, 90, null);
  const ll = o.letrasLados === true ? { a: 'a', b: 'b', c: 'c' } : o.letrasLados ?? null;
  const rotulos = o.rotulos ?? (ll ? {} : { a: true, b: true, c: true });
  if (o.incognita) { exige(['a', 'b', 'c'].includes(o.incognita), 'incognita', 'incógnita: a, b o c'); }
  const cen = centroF([P0, Pa, Pb]);
  const rr = {};
  for (const [k, P, Q, v] of [['a', P0, Pa, a], ['b', P0, Pb, b], ['c', Pa, Pb, c]]) {
    rr[k] = ll?.[k] ?? (o.incognita === k ? 'x' : rot(rotulos[k], v, { unidad, idioma }));
    L.rotuloLado(P, Q, rr[k], cen);
    L.lado(k, P, Q);
  }
  L.nombrar('C', P0); L.nombrar('B', Pa); L.nombrar('A', Pb);
  const catetos = [rr.a, rr.b].filter(Boolean);
  return L.dibujar({ ...opcionesDibujo(o), datos: { area: area({ tipo: 'triangulo', base: a, altura: b, unidad }), perimetro: perimetro({ tipo: 'triangulo', a, b, c, unidad }) },
    alt: conAlt(o, txt(`Triángulo rectángulo con la marca del ángulo recto${catetos.length ? `; los lados que forman el ángulo recto llevan ${lista(catetos, 'es')}` : ''}${rr.c ? `; el lado opuesto al ángulo recto, ${rr.c}` : ''}.`,
      `Right-angled triangle with the right-angle mark${catetos.length ? `; the sides that make the right angle are labelled ${lista(catetos, 'en')}` : ''}${rr.c ? `; the side opposite the right angle, ${rr.c}` : ''}.`)) });
}

// ─── Figuras: cuadriláteros y polígonos ────────────────────────────────────────

/** Las marcas que deciden la clase, calculadas de la geometría exacta: rayitas, flechas de paralelas, cuadraditos. */
function marcasExactas(L, v, { lados = true, paralelas = true, rectos = true } = {}) {
  const w = v.map(pt), n = w.length, f = w.map(fl);
  const cuenta = { iguales: 0, paralelos: 0, rectos: 0 };
  if (lados) {
    const grupos = [];
    for (let i = 0; i < n; i++) { const l = d2(w[i], w[(i + 1) % n]); const g = grupos.find(x => x.l.equals(l)); if (g) g.is.push(i); else grupos.push({ l, is: [i] }); }
    grupos.filter(g => g.is.length > 1).forEach((g, k) => { g.is.forEach(i => L.iguales(f[i], f[(i + 1) % n], k + 1)); cuenta.iguales = Math.max(cuenta.iguales, g.is.length); });
  }
  if (paralelas) {
    let k = 0;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (paralelos(w[i], w[(i + 1) % n], w[j], w[(j + 1) % n])) { k++; L.paralela(f[i], f[(i + 1) % n], k); const dirIgual = signo(punto([CERO, CERO], vsub(w[(i + 1) % n], w[i]), vsub(w[(j + 1) % n], w[j]))) > 0; L.paralela(dirIgual ? f[j] : f[(j + 1) % n], dirIgual ? f[(j + 1) % n] : f[j], k); }
    }
    cuenta.paralelos = k;
  }
  if (rectos) for (let i = 0; i < n; i++) if (punto(w[i], w[(i + n - 1) % n], w[(i + 1) % n]).num === 0) { L.angulo(f[i], f[(i + 1) % n], f[(i + n - 1) % n], 90, null); cuenta.rectos++; }
  return cuenta;
}
const textoMarcas = (c, i) => {
  const es = i === 'es';
  const cosas = [];
  if (c.iguales) cosas.push(es ? `rayitas de lados iguales (hasta ${c.iguales} lados iguales)` : `equal-side ticks (up to ${c.iguales} equal sides)`);
  else cosas.push(es ? 'ningún lado igual a otro' : 'no two sides equal');
  cosas.push(es ? ({ 0: 'ningún par de lados paralelos', 1: 'un par de lados paralelos' }[c.paralelos] ?? `${c.paralelos} pares de lados paralelos`) : ({ 0: 'no parallel sides', 1: 'one pair of parallel sides' }[c.paralelos] ?? `${c.paralelos} pairs of parallel sides`));
  cosas.push(es ? ({ 0: 'ningún ángulo recto', 1: 'un ángulo recto' }[c.rectos] ?? `${c.rectos} ángulos rectos`) : ({ 0: 'no right angles', 1: 'one right angle' }[c.rectos] ?? `${c.rectos} right angles`));
  return lista(cosas, i);
};

/**
 * Rectángulo (o cuadrado con cuadrado: true) de base por altura; proporción de 1 : 6 como mucho; base ≠ altura
 * salvo en el cuadrado. `diagonal`: true o su medida (a trazos; se comprueba diagonal² = base² + altura²).
 * rotulos { base, altura, diagonal }. `marcas`: cuadraditos y rayitas.
 */
export function rectangulo(o = {}) {
  const b = fx(o.base), h = fx(o.cuadrado ? o.base : o.altura);
  exige(b.num > 0 && h.num > 0, 'medidas', 'lados positivos');
  exige(flo(maxF([b, h])) / flo(minF([b, h])) <= 6, 'proporcion', 'proporción peor que 1 : 6: no se lee');
  if (o.cuadrado) exige(o.altura === undefined || igual(o.altura, o.base), 'cuadrado', 'un cuadrado tiene los lados iguales');
  else exige(!b.equals(h), 'cuadrado', 'base = altura es un cuadrado: pide cuadrado: true (la regla de clasificar)');
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  const d2r = sq(b).sumar(sq(h)), dExacta = raizExacta(d2r);
  if (o.diagonal !== undefined && o.diagonal !== null && o.diagonal !== true && o.diagonal !== false) exige(sq(o.diagonal).equals(d2r), 'diagonal', `la diagonal de ${o.base} por ${o.altura} no mide ${o.diagonal}`);
  const rotulos = o.rotulos ?? { base: true, altura: !o.cuadrado };
  if (rotulos.diagonal === true) exige(dExacta, 'diagonal', 'la diagonal no tiene medida exacta: no se rotula');
  const v = [[0, 0], [flo(b), 0], [flo(b), flo(h)], [0, flo(h)]];
  const L = new Lienzo();
  L.linea(v, 'figura', { cerrada: true });
  const cen = centroF(v);
  const rb = rot(rotulos.base, b, { unidad, idioma }), rh = rot(rotulos.altura, h, { unidad, idioma });
  L.rotuloLado(v[0], v[1], rb, cen); L.rotuloLado(v[1], v[2], rh, cen);
  L.lado('base', v[0], v[1]); L.lado('altura', v[1], v[2]);
  let rd = null;
  if (o.diagonal) {
    L.linea([v[0], v[2]], 'aux');
    rd = rot(rotulos.diagonal, dExacta, { unidad, idioma });
    if (rd) L.rotuloLado(v[0], v[2], rd, v[1]);
    L.lado('diagonal', v[0], v[2]);
  }
  if (o.marcas) marcasExactas(L, [[0, 0], [b, 0], [b, h], [0, h]], { paralelas: false });
  ['A', 'B', 'C', 'D'].forEach((k, i) => L.nombrar(k, v[i]));
  const nombre = o.cuadrado ? ['Cuadrado', 'Square'] : ['Rectángulo', 'Rectangle'];
  const cosas = i => [rb && `${i === 'es' ? 'base' : 'base'} ${rb}`, rh && `${i === 'es' ? 'altura' : 'height'} ${rh}`, o.diagonal && `${i === 'es' ? 'diagonal a trazos' : 'dashed diagonal'}${rd ? ` ${rd}` : ''}`].filter(Boolean);
  return L.dibujar({ ...opcionesDibujo(o), datos: { area: area({ tipo: 'rectangulo', base: b, altura: h, unidad }), perimetro: perimetro({ tipo: 'rectangulo', base: b, altura: h, unidad }), diagonal: dExacta },
    alt: conAlt(o, txt(`${nombre[0]}${cosas('es').length ? ` con ${lista(cosas('es'), 'es')}` : ''}.`, `${nombre[1]}${cosas('en').length ? ` with ${lista(cosas('en'), 'en')}` : ''}.`)) });
}

/**
 * Rombo con sus dos diagonales a trazos, perpendiculares y cortándose en su punto medio (cuadradito y rayitas en
 * las mitades). D/d de 1,25 a 4. `lado`: si se da, tiene que salir de las semidiagonales (Pitágoras exacto).
 * rotulos { D, d, lado, D2, d2 } (D2 y d2: las mitades).
 */
export function rombo(o = {}) {
  const D = fx(o.D), d = fx(o.d);
  exige(D.num > 0 && d.num > 0 && !D.equals(d), 'cuadrado', 'diagonales iguales: es un cuadrado');
  const r = D.dividir(d);
  exige(cmp(r, F(5, 4)) >= 0 && cmp(r, 4) <= 0, 'proporcion', 'D/d de 1,25 a 4: si no, el rombo parece un cuadrado o una raya');
  const l2 = sq(D.dividir(2)).sumar(sq(d.dividir(2))), l = raizExacta(l2);
  if (o.lado !== undefined && o.lado !== null) exige(sq(o.lado).equals(l2), 'lado', `el lado ${o.lado} no sale de las semidiagonales`);
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  const rotulos = o.rotulos ?? { D: true, d: true };
  if (rotulos.lado === true) exige(l, 'lado', 'el lado no tiene medida exacta: no se rotula');
  const [fD, fd] = [flo(D) / 2, flo(d) / 2];
  const v = [[fD, 0], [0, fd], [-fD, 0], [0, -fd]];
  const L = new Lienzo();
  L.linea(v, 'figura', { cerrada: true });
  L.linea([v[0], v[2]], 'aux'); L.linea([v[1], v[3]], 'aux');
  L.angulo([0, 0], v[0], v[1], 90, null);
  // Las rayitas de las mitades, solo si las mitades no llevan su medida (si no, el rótulo y la rayita se pisan).
  if (!rotulos.D2) { L.iguales([0, 0], v[0], 1); L.iguales([0, 0], v[2], 1); }
  if (!rotulos.d2) { L.iguales([0, 0], v[1], 2); L.iguales([0, 0], v[3], 2); }
  const rr = {
    D: rot(rotulos.D, D, { unidad, idioma }), d: rot(rotulos.d, d, { unidad, idioma }), lado: rot(rotulos.lado, l, { unidad, idioma }),
    D2: rot(rotulos.D2, D.dividir(2), { unidad, idioma }), d2: rot(rotulos.d2, d.dividir(2), { unidad, idioma }),
  };
  if (rr.D) L.rotuloLado(v[2], v[0], rr.D, [0, fd]);
  if (rr.d) L.rotuloLado(v[3], v[1], rr.d, [fD, 0]);
  if (rr.D2) L.rotuloLado([0, 0], v[0], rr.D2, [0, fd]);
  if (rr.d2) L.rotuloLado([0, 0], v[1], rr.d2, [-fD, 0]);
  if (rr.lado) L.rotuloLado(v[0], v[1], rr.lado, [0, 0]);
  ['A', 'B', 'C', 'D'].forEach((k, i) => L.nombrar(k, v[i]));
  const cosas = i => [rr.D && `${i === 'es' ? 'diagonal mayor' : 'long diagonal'} ${rr.D}`, rr.d && `${i === 'es' ? 'diagonal menor' : 'short diagonal'} ${rr.d}`, rr.D2 && `${i === 'es' ? 'media diagonal mayor' : 'half the long diagonal'} ${rr.D2}`, rr.d2 && `${i === 'es' ? 'media diagonal menor' : 'half the short diagonal'} ${rr.d2}`, rr.lado && `${i === 'es' ? 'lado' : 'side'} ${rr.lado}`].filter(Boolean);
  return L.dibujar({ ...opcionesDibujo(o), datos: { area: area({ tipo: 'rombo', D, d, unidad }), lado: l },
    alt: conAlt(o, txt(`Rombo con sus dos diagonales a trazos, que se cortan en ángulo recto en su punto medio${cosas('es').length ? `; ${lista(cosas('es'), 'es')}` : ''}.`,
      `Rhombus with its two diagonals dashed, crossing at right angles at their midpoint${cosas('en').length ? `; ${lista(cosas('en'), 'en')}` : ''}.`)) });
}

/**
 * Cuadrilátero convexo de vértices exactos con las marcas que deciden su clase, calculadas (rayitas,
 * flechas de paralelas, cuadraditos). `esperado`: la clase que tiene que salir (si no, lanza). El texto
 * alternativo describe las marcas, nunca la clase.
 */
export function cuadrilatero(o = {}) {
  const v = o.vertices.map(pt);
  exige(v.length === 4, 'vertices', 'cuatro vértices');
  const clase = clasificarCuadrilatero(v);
  if (o.esperado) exige(clase === o.esperado, 'clase', `se esperaba un ${o.esperado} y los vértices dan un ${clase}`);
  exige(esConvexo(v), 'concavo', 'cuadrilátero cóncavo: no es de esta familia');
  const f = v.map(fl);
  const L = new Lienzo();
  L.linea(f, 'figura', { cerrada: true });
  if (o.diagonales) { L.linea([f[0], f[2]], 'aux'); L.linea([f[1], f[3]], 'aux'); }
  const c = o.marcas === false ? { iguales: 0, paralelos: 0, rectos: 0 } : marcasExactas(L, v);
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  const cen = centroF(f);
  if (o.rotulosLados) o.rotulosLados.forEach((sp, i) => { const l = ladoExacto(v[i], v[(i + 1) % 4]); if (sp === true) exige(l, 'lado', `el lado ${i + 1} no tiene medida exacta`); L.rotuloLado(f[i], f[(i + 1) % 4], rot(sp, l, { unidad, idioma }), cen); });
  if (o.letras) o.letras.forEach((l, i) => L.rotuloPunto(f[i], l, resta(f[i], cen)));
  f.forEach((p, i) => { L.nombrar(String(i), p); L.lado(String(i), p, f[(i + 1) % 4]); });
  return L.dibujar({ ...opcionesDibujo(o), datos: { clase, claseTexto: NOMBRES_CUADRILATERO[clase], area: area({ tipo: 'poligono', vertices: v, unidad }), validos: clasesCuadrilatero(v).validos },
    alt: conAlt(o, txt(`Cuadrilátero${o.marcas === false ? '' : ` con marcas: ${textoMarcas(c, 'es')}`}${o.diagonales ? '; con sus dos diagonales a trazos' : ''}.`,
      `Quadrilateral${o.marcas === false ? '' : ` with marks: ${textoMarcas(c, 'en')}`}${o.diagonales ? '; with its two diagonals dashed' : ''}.`)) });
}

/** paralelogramo({ tipo, …medidas }): cuadrilatero con los vértices de verticesDe(tipo) y esa clase esperada. */
export function paralelogramo(o = {}) {
  const tipo = o.tipo ?? 'romboide';
  return cuadrilatero({ ...o, vertices: verticesDe(tipo, o), esperado: o.esperado ?? (tipo.startsWith('trapecio') || tipo === 'cometa' || tipo === 'trapezoide' ? undefined : tipo) });
}

/**
 * Cuadrilátero convexo dado por sus cuatro ángulos (suman 360°, cada uno válido), con los lados elegidos para que
 * se lea (de 1 a 4 veces uno el otro). rotulos { A, B, C, D }: true, 'x' o null. Para el ángulo que falta (U8-4C-14).
 */
export function cuadrilateroAngulos(o = {}) {
  const angs = o.angulos;
  exige(Array.isArray(angs) && angs.length === 4, 'angulos', 'cuatro ángulos');
  angs.forEach(a => exigeAngulo(a));
  exige(sumanAngulos(angs, 360), 'suma', `los ángulos de un cuadrilátero suman 360°, no ${angs.reduce((s, a) => s + a, 0)}°`);
  const [A, B, C] = angs;
  const u = [0, 180 - B, 360 - B - C, 540 - B - C - angs[3]].map(dir);
  let mejor = null;
  for (let L2 = 0.5; L2 <= 12; L2 += 0.25) {
    // 4·u0 + L2·u1 + L3·u2 + L4·u3 = 0 → resolver L3 y L4.
    const r = por(suma(por(u[0], 4), por(u[1], L2)), -1);
    const det = u[2][0] * u[3][1] - u[2][1] * u[3][0];
    if (Math.abs(det) < 1e-9) continue;
    const L3 = (r[0] * u[3][1] - r[1] * u[3][0]) / det, L4 = (u[2][0] * r[1] - u[2][1] * r[0]) / det;
    if (L3 <= 0 || L4 <= 0) continue;
    const ls = [4, L2, L3, L4], razon = Math.max(...ls) / Math.min(...ls);
    if (!mejor || razon < mejor.razon) mejor = { razon, ls };
  }
  exige(mejor && mejor.razon <= 4, 'no-se-lee', 'con esos ángulos el cuadrilátero sale demasiado estirado');
  const v = [[0, 0]];
  for (let i = 0; i < 3; i++) v.push(suma(v[i], por(u[i], mejor.ls[i])));
  const L = new Lienzo();
  L.linea(v, 'figura', { cerrada: true });
  const rotulos = o.rotulos ?? { A: true, B: true, C: true, D: 'x' };
  const rr = {};
  ['A', 'B', 'C', 'D'].forEach((k, i) => { rr[k] = rot(rotulos[k], angs[i], { grados: true }); if (rr[k] || angs[i] === 90) L.angulo(v[i], v[(i + 1) % 4], v[(i + 3) % 4], angs[i], rr[k]); L.nombrar(k, v[i]); });
  if (o.letras) { const cen = centroF(v); o.letras.forEach((l, i) => L.rotuloPunto(v[i], l, resta(v[i], cen))); }
  const cosas = Object.entries(rr).filter(([, r]) => r).map(([k, r]) => `${o.letras ? o.letras['ABCD'.indexOf(k)] : k}: ${r}`);
  return L.dibujar({ ...opcionesDibujo(o), datos: { angulos: [...angs] },
    alt: conAlt(o, txt(`Cuadrilátero con sus ángulos rotulados: ${lista(cosas, 'es')}.`, `Quadrilateral with its angles labelled: ${lista(cosas, 'en')}.`)) });
}

/** Vértices (coma flotante) de un polígono generado: regular, irregular (convexo) o cóncavo (un vértice hundido). */
function generarPoligono(n, tipo, rng) {
  exige(esEntero(n) && n >= 3 && n <= 12, 'n', 'de 3 a 12 lados');
  exige(['regular', 'irregular', 'concavo'].includes(tipo), 'tipo', 'tipo: regular, irregular o concavo');
  exige(!(tipo === 'concavo' && n < 4), 'concavo', 'un triángulo no puede ser cóncavo');
  const base = i => 90 + (360 * i) / n;
  for (let intento = 0; intento < 400; intento++) {
    let v;
    if (tipo === 'regular') v = Array.from({ length: n }, (_, i) => dir(base(i)));
    else {
      v = Array.from({ length: n }, (_, i) => por(dir(base(i) + (rng.azar() - 0.5) * (360 / n) * 0.5), 0.75 + rng.azar() * 0.4));
      // El hundido pasa al otro lado de la cuerda de sus vecinos (a cos(360°/n) del centro): de 0,25 a 0,45 más adentro.
      if (tipo === 'concavo') { const k = rng.entero(0, n - 1); v[k] = por(unit(v[k]), Math.cos(rad(360 / n)) - 0.25 - rng.azar() * 0.2); }
    }
    if (poligonoLegible(v) && (tipo === 'concavo') === !convexoF(v)) return v;
  }
  throw new ErrorGeometria('sin-poligono', `no sale un polígono ${tipo} de ${n} lados legible`);
}
const cruzF = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const convexoF = v => { const s = v.map((_, i) => Math.sign(cruzF(v[i], v[(i + 1) % v.length], v[(i + 2) % v.length]))); return s.every(x => x > 0) || s.every(x => x < 0); };
/** Para que se lea (dibujo, no matemáticas): sin vértices casi alineados, ningún lado de menos de 1/6 del mayor, simple. */
export function poligonoLegible(v) {
  const n = v.length, ls = v.map((p, i) => largo(resta(v[(i + 1) % n], p)));
  if (Math.min(...ls) < Math.max(...ls) / 6) return false;
  for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % n], c = v[(i + 2) % n]; if (Math.abs(cruzF(a, b, c)) / (largo(resta(b, a)) * largo(resta(c, b))) < Math.sin(rad(8))) return false; }
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const [p1, p2, p3, p4] = [v[i], v[(i + 1) % n], v[j], v[(j + 1) % n]];
    if (Math.sign(cruzF(p3, p4, p1)) * Math.sign(cruzF(p3, p4, p2)) < 0 && Math.sign(cruzF(p1, p2, p3)) * Math.sign(cruzF(p1, p2, p4)) < 0) return false;
  }
  return true;
}

/**
 * Polígono. Con `vertices` (exactos): simple (lanza si se cruza), `convexo` esperado, `diagonales` (todas, solo
 * en convexos), `marcas`, `rotulosLados` (solo lados de medida exacta). Con { n, tipo, semilla | rng }: generado
 * (regular, irregular convexo o cóncavo con un vértice hundido), girado; lo exacto es n. `numerarLados`: 1, 2, 3…
 */
export function poligono(o = {}) {
  let f, exactos = null, tipo = o.tipo ?? null, n;
  if (o.vertices) {
    exactos = o.vertices.map(pt);
    n = exactos.length;
    exige(n >= 3 && n <= 12, 'n', 'de 3 a 12 vértices');
    exige(esSimple(exactos), 'se-cruza', 'los lados del polígono se cruzan');
    const cv = esConvexo(exactos);
    if (o.convexo !== undefined) exige(cv === o.convexo, 'convexo', `se esperaba un polígono ${o.convexo ? 'convexo' : 'cóncavo'}`);
    tipo = tipo ?? (cv ? 'convexo' : 'concavo');
    f = exactos.map(fl);
  } else {
    n = o.n;
    const rng = o.rng ?? crearRngLocal(o.semilla ?? 1);
    f = generarPoligono(n, tipo ?? 'regular', rng);
  }
  const convexo = exactos ? esConvexo(exactos) : convexoF(f);
  const L = new Lienzo();
  L.linea(f, 'figura', { cerrada: true, relleno: o.relleno ?? false });
  if (o.diagonales) { exige(convexo, 'diagonales', 'las diagonales de un cóncavo salen fuera: solo en convexos'); for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) L.linea([f[i], f[j]], 'aux'); }
  if (o.marcas && exactos) marcasExactas(L, exactos);
  if (o.marcas && !exactos && tipo === 'regular') f.forEach((p, i) => L.iguales(p, f[(i + 1) % n], 1));
  const cen = centroF(f), unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es';
  if (o.numerarLados) f.forEach((p, i) => L.rotuloLado(p, f[(i + 1) % n], String(i + 1), cen));
  else if (o.rotulosLados && exactos) o.rotulosLados.forEach((sp, i) => { const l = ladoExacto(exactos[i], exactos[(i + 1) % n]); if (sp === true) exige(l, 'lado', `el lado ${i + 1} no tiene medida exacta`); L.rotuloLado(f[i], f[(i + 1) % n], rot(sp, l, { unidad, idioma }), cen); });
  if (o.letras) o.letras.forEach((l, i) => L.rotuloPunto(f[i], l, resta(f[i], cen)));
  f.forEach((p, i) => { L.nombrar(String(i), p); L.lado(String(i), p, f[(i + 1) % n]); });
  const datos = { n, tipo, convexo, diagonales: (n * (n - 3)) / 2 };
  if (exactos) Object.assign(datos, { area: area({ tipo: 'poligono', vertices: exactos, unidad }) });
  return L.dibujar({ ...opcionesDibujo(o), datos,
    alt: conAlt(o, txt(`Polígono${o.numerarLados ? ' con los lados numerados' : ''}${o.diagonales ? ' con todas sus diagonales a trazos' : ''}${o.marcas ? ' con las marcas de sus lados' : ''}.`,
      `Polygon${o.numerarLados ? ' with its sides numbered' : ''}${o.diagonales ? ' with all its diagonals dashed' : ''}${o.marcas ? ' with its side marks' : ''}.`)) });
}
/** Un mulberry32 para los dibujos con semilla (el mismo que `rng.js`, para no tener una dependencia más). */
function crearRngLocal(semilla) {
  let s = semilla >>> 0;
  const azar = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { azar, entero: (a, b) => a + Math.floor(azar() * (b - a + 1)), elegir: l => l[Math.floor(azar() * l.length)] };
}

/**
 * Polígono regular de n lados (3-12): lo exacto es n (sus vértices no son enteros). `lado` y `apotema`, si se
 * dan, coherentes (apotema = lado / (2 · tan(180°/n)) ± 1,5 %, como en el papel); `marcas` (rayitas iguales);
 * `ejes` (dibuja sus n ejes); rotulos { lado, apotema }.
 */
export function poligonoRegular(o = {}) {
  const n = o.n;
  exige(esEntero(n) && n >= 3 && n <= 12, 'n', 'de 3 a 12 lados');
  if (o.lado !== undefined && o.apotema !== undefined) {
    const ideal = flo(o.lado) / (2 * Math.tan(Math.PI / n));
    exige(Math.abs(flo(o.apotema) - ideal) <= 0.015 * ideal, 'apotema', `la apotema de un ${nombrePoligono(n)} de lado ${o.lado} es unos ${ideal.toFixed(2)}`);
  }
  const f = Array.from({ length: n }, (_, i) => dir(90 + (360 * i) / n));
  const L = new Lienzo();
  L.linea(f, 'figura', { cerrada: true });
  if (o.marcas) f.forEach((p, i) => L.iguales(p, f[(i + 1) % n], 1));
  if (o.ejes) for (let k = 0; k < n; k++) { const d = dir(90 + (180 * k) / n); L.linea([por(d, -1.2), por(d, 1.2)], 'eje'); }
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es', rotulos = o.rotulos ?? {};
  const rl = rot(rotulos.lado, o.lado, { unidad, idioma }), ra = rot(rotulos.apotema, o.apotema, { unidad, idioma });
  if (rl) L.rotuloLado(f[0], f[1], rl, [0, 0]);
  if (ra) { const m = por(suma(f[n - 1], f[0]), 0.5); L.linea([[0, 0], m], 'aux'); L.rotuloLado([0, 0], m, ra, f[0]); L.punto([0, 0]); }
  f.forEach((p, i) => L.nombrar(String(i), p));
  return L.dibujar({ ...opcionesDibujo(o), datos: { n, ejes: n, diagonales: (n * (n - 3)) / 2 },
    alt: conAlt(o, txt(`Polígono regular${o.marcas ? ' con todos los lados marcados iguales' : ''}${o.ejes ? ' con sus ejes de simetría dibujados' : ''}${rl ? `; lado ${rl}` : ''}${ra ? `; apotema ${ra}` : ''}.`,
      `Regular polygon${o.marcas ? ' with all sides marked equal' : ''}${o.ejes ? ' with its lines of symmetry drawn' : ''}${rl ? `; side ${rl}` : ''}${ra ? `; apothem ${ra}` : ''}.`)) });
}

// ─── Figuras: circunferencia y círculo ─────────────────────────────────────────

const ELEMENTOS_CIRCULO = ['centro', 'radio', 'diametro', 'cuerda', 'arco', 'senuelo-interior', 'senuelo-centro'];
/**
 * Circunferencia con los elementos pedidos, cada uno en su dirección (`angulos`: { radio, diametro, cuerda,
 * arco: [a1, a2], 'senuelo-interior', 'senuelo-centro' }, en grados). La cuerda, a `distanciaCuerda` radios del
 * centro (0,45 o más, para que no parezca un diámetro). El arco, sin su cuerda. `resaltado`: el elemento que va
 * grueso y en color ('circunferencia' resalta la línea; 'circulo', la superficie). `letras`: O, A, B… en los
 * extremos. Los señuelos: del centro a un punto de dentro; uno que pasa por el centro y no llega a los dos lados.
 */
export function circulo(o = {}) {
  const r = fx(o.radio ?? 1);
  exige(r.num > 0, 'radio', 'radio positivo');
  const elementos = o.elementos ?? ['centro', 'radio'];
  elementos.forEach(e => exige(ELEMENTOS_CIRCULO.includes(e), 'elemento', `elemento «${e}»`));
  // Por defecto, cada elemento en su zona (ningún extremo a menos de 25° de otro); quien los gire, que los separe igual.
  const A = { radio: 75, diametro: 140, cuerda: 235, arco: [345, 395], 'senuelo-interior': 280, 'senuelo-centro': 170, ...(o.angulos ?? {}) };
  const dc = o.distanciaCuerda ?? 0.6;
  exige(dc >= 0.45 && dc <= 0.85, 'cuerda', 'la cuerda, de 0,45 a 0,85 radios del centro');
  if (elementos.includes('arco')) { const amp = A.arco[1] - A.arco[0]; exige(amp >= 40 && amp <= 130, 'arco', 'el arco, de 40° a 130°'); }
  const R = 2, L = new Lienzo();
  const res = o.resaltado ?? null;
  exige(res === null || ELEMENTOS_CIRCULO.includes(res) || res === 'circunferencia' || res === 'circulo', 'resaltado', `resaltado «${res}»`);
  L.circunferencia([0, 0], R, { estilo: res === 'circunferencia' ? 'resaltado' : 'figura', relleno: o.relleno || res === 'circulo' ? (res === 'circulo' ? '#bfdbfe' : true) : false });
  const estilo = e => (res === e ? 'resaltado' : 'figura');
  const letras = o.letras ? ['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'] : null;
  let li = 1;
  const letra = (P, d) => { if (letras) L.rotuloPunto(P, letras[li++], d); };
  const ext = {};
  if (elementos.includes('centro') || letras) { L.punto([0, 0]); if (letras) L.rotuloPunto([0, 0], 'O', [-0.6, -1]); }
  if (res === 'centro') L.circunferencia([0, 0], 0.09, { estilo: 'resaltado', relleno: RESALTE });
  for (const e of elementos) {
    if (e === 'radio') { const P = por(dir(A.radio), R); L.linea([[0, 0], P], estilo(e)); L.punto(P); letra(P, dir(A.radio)); ext.radio = [[0, 0], P]; }
    if (e === 'diametro') { const P = por(dir(A.diametro), R), Q = por(P, -1); L.linea([P, Q], estilo(e)); L.punto(P); L.punto(Q); letra(P, dir(A.diametro)); letra(Q, por(dir(A.diametro), -1)); ext.diametro = [P, Q]; }
    if (e === 'cuerda') {
      const m = dir(A.cuerda), t = [-m[1], m[0]], semi = R * Math.sqrt(1 - dc * dc);
      const P = suma(por(m, R * dc), por(t, semi)), Q = suma(por(m, R * dc), por(t, -semi));
      L.linea([P, Q], estilo(e)); L.punto(P); L.punto(Q); letra(P, unit(P)); letra(Q, unit(Q)); ext.cuerda = [P, Q];
    }
    if (e === 'arco') { const [a1, a2] = A.arco; L.arco([0, 0], R, a1, a2, res === 'arco' ? 'resaltado' : 'gordo'); const P = por(dir(a1), R), Q = por(dir(a2), R); L.punto(P); L.punto(Q); letra(P, dir(a1)); letra(Q, dir(a2)); ext.arco = [P, Q]; }
    if (e === 'senuelo-interior') { const P = por(dir(A['senuelo-interior']), R * 0.6); L.linea([[0, 0], P], estilo(e)); L.punto(P); letra(P, dir(A['senuelo-interior'])); ext[e] = [[0, 0], P]; }
    if (e === 'senuelo-centro') { const d = dir(A['senuelo-centro']), P = por(d, R * 0.75), Q = por(d, -R * 0.45); L.linea([P, Q], estilo(e)); L.punto(P); L.punto(Q); letra(P, d); letra(Q, por(d, -1)); ext[e] = [P, Q]; }
  }
  const unidad = o.unidad === undefined ? 'cm' : o.unidad, idioma = o.idioma ?? 'es', rotulos = o.rotulos ?? {};
  const rr = rot(rotulos.radio, r, { unidad, idioma }), rd = rot(rotulos.diametro, r.multiplicar(2), { unidad, idioma });
  if (rr && ext.radio) L.rotuloLado(...ext.radio, rr, por(dir(A.radio + 90), -1));
  if (rd && ext.diametro) L.rotuloLado(...ext.diametro, rd, por(dir(A.diametro + 90), -1));
  for (const [k, [P, Q]] of Object.entries(ext)) { L.lado(k, P, Q); L.nombrar(`${k}-1`, P); L.nombrar(`${k}-2`, Q); }
  L.nombrar('O', [0, 0]);
  const vistos = i => elementos.filter(e => e !== 'centro').map(e => ({
    radio: ['un segmento del centro a la circunferencia', 'a segment from the centre to the circle'],
    diametro: ['un segmento que la cruza pasando por el centro', 'a segment across it through the centre'],
    cuerda: ['un segmento entre dos puntos de la circunferencia que no pasa por el centro', 'a segment joining two points of the circle, not through the centre'],
    arco: ['un trozo de la circunferencia más grueso', 'a thicker piece of the circle'],
    'senuelo-interior': ['un segmento del centro a un punto de dentro', 'a segment from the centre to a point inside'],
    'senuelo-centro': ['un segmento que pasa por el centro y no llega a los dos lados', 'a segment through the centre that does not reach both sides'],
  }[e][i === 'es' ? 0 : 1]));
  const hay = i => vistos(i).length ? (i === 'es' ? `; con ${lista(vistos('es'), 'es')}` : `; with ${lista(vistos('en'), 'en')}`) : '';
  const resalte = i => (res ? (i === 'es' ? '; una parte está resaltada en color y más gruesa' : '; one part is highlighted in colour and thicker') : '');
  return L.dibujar({ ...opcionesDibujo(o), datos: { longitud: longitudCircunferencia(r, unidad), area: area({ tipo: 'circulo', radio: r, unidad }), elementos: [...elementos], resaltado: res },
    alt: conAlt(o, txt(`Circunferencia con su centro marcado${hay('es')}${letras ? '; cada punto con su letra' : ''}${resalte('es')}${rr ? `; radio ${rr}` : ''}${rd ? `; diámetro ${rd}` : ''}.`,
      `Circle with its centre marked${hay('en')}${letras ? '; each point with its letter' : ''}${resalte('en')}${rr ? `; radius ${rr}` : ''}${rd ? `; diameter ${rd}` : ''}.`)) });
}

// ─── Figuras: cuadrícula, movimientos y simetría ───────────────────────────────

export const MAX_CUADRICULA = Object.freeze([12, 8]);
const CUADRO = 26;   // un cuadro, en unidades del viewBox
const enCruces = (v, ancho, alto) => v.map(pt).forEach(([x, y]) => {
  exige(x.esEntera() && y.esEntera(), 'cruce', `vértice (${x}, ${y}) fuera de un cruce de la cuadrícula`);
  exige(x.num >= 0 && x.num <= ancho && y.num >= 0 && y.num <= alto, 'fuera', `vértice (${x}, ${y}) fuera de la cuadrícula de ${ancho} × ${alto}`);
});

/**
 * Cuadrícula de ancho × alto cuadros (como mucho 12 × 8) con figuras de vértices en los cruces:
 * figuras: [{ vertices, letras, estilo: 'figura' | 'imagen' | 'resaltado', relleno, rotulo }]. `eje`:
 * ['vertical' | 'horizontal', k] (raya y punto). `vector`: [[x, y], [x2, y2]]. `centro` y `sentido`: el centro
 * de un giro (punto y flecha curva). El eje y va hacia arriba (fila 0 abajo).
 */
export function cuadricula(o = {}) {
  const { ancho, alto } = o;
  exige(esEntero(ancho) && esEntero(alto) && ancho >= 1 && alto >= 1 && ancho <= MAX_CUADRICULA[0] && alto <= MAX_CUADRICULA[1], 'tamano', `cuadrícula de ${ancho} × ${alto}: como mucho 12 × 8 (acta)`);
  const L = new Lienzo();
  L.fijo = CUADRO;
  L.rejilla(ancho, alto);
  (o.figuras ?? []).forEach((fig, k) => {
    enCruces(fig.vertices, ancho, alto);
    exige(fig.vertices.length === 2 || esSimple(fig.vertices), 'se-cruza', 'figura que se cruza');
    const f = fig.vertices.map(fl);
    L.linea(f, fig.estilo ?? 'figura', { cerrada: f.length > 2, relleno: fig.relleno ?? (fig.estilo === 'imagen' ? false : '#dbeafe') });
    const cen = centroF(f);
    if (fig.letras) fig.letras.forEach((l, i) => l && L.rotuloPunto(f[i], l, resta(f[i], cen)));
    if (fig.rotulo) L.rotuloEn(cen, fig.rotulo);
    f.forEach((p, i) => L.nombrar(`${k}-${i}`, p));
  });
  if (o.eje) {
    exige(['vertical', 'horizontal'].includes(o.eje[0]) && esEntero(o.eje[1]), 'eje', 'eje vertical u horizontal en un cruce');
    const k = o.eje[1];
    exige(k > 0 && k < (o.eje[0] === 'vertical' ? ancho : alto), 'eje', 'el eje, dentro de la cuadrícula');
    L.linea(o.eje[0] === 'vertical' ? [[k, -0.4], [k, alto + 0.4]] : [[-0.4, k], [ancho + 0.4, k]], 'eje');
  }
  if (o.vector) { enCruces(o.vector, ancho, alto); L.flecha(fl(o.vector[0]), fl(o.vector[1])); }
  if (o.centro) {
    enCruces([o.centro], ancho, alto);
    L.punto(fl(o.centro)); L.rotuloPunto(fl(o.centro), o.letraCentro ?? 'O', [-1, -1]);
    if (o.sentido) { exige(['horario', 'antihorario'].includes(o.sentido), 'sentido', 'sentido horario o antihorario'); L.giroFlecha(fl(o.centro), o.sentido); }
  }
  return L.dibujar({ ...opcionesDibujo(o), giro: 0, reflejo: false, datos: { ancho, alto },
    alt: conAlt(o, o.altTexto ?? txt(`Cuadrícula de ${ancho} por ${alto} cuadros con ${(o.figuras ?? []).length} figura${(o.figuras ?? []).length === 1 ? '' : 's'}.`, `Grid of ${ancho} by ${alto} squares with ${(o.figuras ?? []).length} shape${(o.figuras ?? []).length === 1 ? '' : 's'}.`)) });
}

const prima = letras => (letras ? letras.map(l => (l ? `${l}′` : l)) : null);
const seSolapan = (a, b) => {
  const xs = v => v.map(p => flo(p[0])), ys = v => v.map(p => flo(p[1]));
  return Math.min(...xs(a)) < Math.max(...xs(b)) && Math.min(...xs(b)) < Math.max(...xs(a)) && Math.min(...ys(a)) < Math.max(...ys(b)) && Math.min(...ys(b)) < Math.max(...ys(a));
};

/**
 * Una figura en cuadrícula y su imagen (a trazos) por un movimiento: 'traslacion' (dx, dy cuadros), 'giro'
 * (centro = un vértice o un cruce a dos cuadros como mucho, 90° o 180°, sentido dicho) o 'simetria' (eje
 * vertical u horizontal en un cruce, que la figura no cruza). La figura, sin simetría propia (por defecto),
 * para que un solo movimiento lleve una a otra; la imagen cabe en la cuadrícula y no se monta con la original
 * (salvo en el giro). `mostrarAyuda` (por defecto true) dibuja el vector, el centro con su flecha o el eje: en
 * «¿qué movimiento es?» va a false, y el texto alternativo no dice el movimiento. `rotulos`: ['F', 'F′'].
 */
export function movimiento(o = {}) {
  const { tipo } = o;
  exige(['traslacion', 'giro', 'simetria'].includes(tipo), 'tipo', `movimiento «${tipo}»`);
  const ancho = o.ancho ?? 12, alto = o.alto ?? 8;
  const v = o.vertices.map(pt);
  enCruces(v, ancho, alto);
  if (o.exigirSinSimetria !== false) exige(ejesDeSimetria(v).numero === 0 && !tieneSimetriaDeGiro(v), 'simetrica', 'la figura tiene simetría propia: dos movimientos distintos la llevan a la imagen');
  let img;
  if (tipo === 'traslacion') { exige(o.dx || o.dy, 'nula', 'traslación nula'); img = trasladar(v, o.dx ?? 0, o.dy ?? 0); }
  if (tipo === 'giro') {
    const angulo = o.angulo ?? 90;
    exige(angulo === 90 || angulo === 180, 'giro', 'giros de 90° o 180° (acta)');
    exige(angulo === 180 || ['horario', 'antihorario'].includes(o.sentido), 'sentido', 'el sentido se dice siempre');
    exige(o.centro, 'centro', 'falta el centro del giro');
    const c = pt(o.centro);
    exige(v.some(p => d2(p, c).num <= 8), 'centro', 'el centro, un vértice de la figura o un cruce a dos cuadros como mucho');
    img = girar(v, c, angulo, o.sentido ?? 'horario');
  }
  if (tipo === 'simetria') {
    exige(o.eje, 'eje', 'falta el eje');
    const j = o.eje[0] === 'vertical' ? 0 : 1, k = fx(o.eje[1]);
    const lados = new Set(v.map(p => cmp(p[j], k)));
    exige(!(lados.has(1) && lados.has(-1)), 'cruza-eje', 'la figura no puede cruzar el eje');
    img = reflejar(v, o.eje);
  }
  enCruces(img, ancho, alto);
  exige(tipo === 'giro' || o.paraDibujar || !seSolapan(v, img), 'solapan', 'la figura y su imagen se montan: no se distinguen');
  const [r1, r2_] = o.rotulos ?? [o.letras ? null : 'F', o.letras ? null : 'F′'];
  const ayuda = o.mostrarAyuda !== false;
  const figuras = [{ vertices: v, letras: o.letras, rotulo: r1 }];
  if (!o.paraDibujar) figuras.push({ vertices: img, letras: prima(o.letras), estilo: 'imagen', relleno: false, rotulo: r2_ });
  const extra = {};
  if (ayuda && tipo === 'traslacion') extra.vector = [v[0], img[0]];
  if (ayuda && tipo === 'giro') Object.assign(extra, { centro: o.centro, sentido: o.angulo === 180 ? null : o.sentido });
  if (ayuda && tipo === 'simetria') extra.eje = [o.eje[0], flo(o.eje[1])];
  const sinAyuda = txt(`Cuadrícula con una figura de ${v.length} lados${r1 ? ` (${r1})` : ''} y otra igual dibujada a trazos${r2_ ? ` (${r2_})` : ''}.`,
    `Grid with a shape with ${v.length} sides${r1 ? ` (${r1})` : ''} and an identical shape drawn with dashes${r2_ ? ` (${r2_})` : ''}.`);
  const r = cuadricula({ ...o, ancho, alto, figuras, eje: extra.eje, vector: extra.vector, centro: extra.centro, sentido: extra.sentido, altTexto: o.paraDibujar ? txt(`Cuadrícula con una figura de ${v.length} lados.`, `Grid with a shape with ${v.length} sides.`) : sinAyuda });
  r.datos = { ...r.datos, tipo, imagen: img, original: v };
  return r;
}

/**
 * Un polígono para contar sus ejes: `vertices` exactos o { regular: n }. `ejes: true` dibuja todos los ejes
 * (calculados); `esperado` lanza si no salen esos. `marcas`: las marcas exactas de lados, paralelas y rectos.
 * `recta` (una recta de raya y punto sobre la figura, para «¿es un eje?»): { punto, direccion } exactos, o
 * { angulo } por el centro en el regular. `datos.esEje` dice, exacto, si esa recta es un eje.
 */
export function figuraEjes(o = {}) {
  const L = new Lienzo();
  let e, f, esEje = null;
  if (o.regular) {
    const n = o.regular;
    e = ejesDeSimetria({ regular: n });
    f = Array.from({ length: n }, (_, i) => dir(90 + (360 * i) / n));
    L.linea(f, 'figura', { cerrada: true, relleno: true });
    if (o.marcas) f.forEach((p, i) => L.iguales(p, f[(i + 1) % n], 1));
    if (o.ejes) for (let k = 0; k < n; k++) { const d = dir(90 + (180 * k) / n); L.linea([por(d, -1.25), por(d, 1.25)], 'eje'); }
    if (o.recta) {
      exige(esEntero(o.recta.angulo), 'recta', 'en el regular, la recta por el centro con su ángulo en grados enteros');
      const k = ((o.recta.angulo - 90) * n) / 180;
      esEje = Number.isInteger(k);
      const d = dir(o.recta.angulo); L.linea([por(d, -1.3), por(d, 1.3)], 'eje');
    }
  } else {
    const v = o.vertices.map(pt);
    e = ejesDeSimetria(v);
    f = v.map(fl);
    L.linea(f, 'figura', { cerrada: true, relleno: true });
    if (o.marcas) marcasExactas(L, v);
    const c = centroF(f), R = Math.max(...f.map(p => largo(resta(p, c)))) * 1.25;
    if (o.ejes) e.ejes.forEach(x => { const u = unit(fl(x.direccion)), cc = fl(x.punto); L.linea([resta(cc, por(u, R)), suma(cc, por(u, R))], 'eje'); });
    if (o.recta) {
      const p = pt(o.recta.punto), d = pt(o.recta.direccion);
      esEje = claveLados(v.map(q => reflejarRecta(q, p, d))) === claveLados(v);
      const u = unit(fl(d)), pp = fl(p);
      const t = Math.max(...f.map(q => Math.abs((q[0] - pp[0]) * u[0] + (q[1] - pp[1]) * u[1]))) * 1.2;
      L.linea([resta(pp, por(u, t)), suma(pp, por(u, t))], 'eje');
    }
  }
  if (o.esperado !== undefined) exige(e.numero === o.esperado, 'ejes', `la figura tiene ${e.numero} ejes de simetría, no ${o.esperado}`);
  f.forEach((p, i) => L.nombrar(String(i), p));
  const dibujados = o.ejes ? txt(' con sus ejes de simetría dibujados', ' with its lines of symmetry drawn') : txt('', '');
  const recta = o.recta ? txt('; una recta de raya y punto la atraviesa', '; a dash-dot line crosses it') : txt('', '');
  const nombre = o.regular ? txt('Polígono regular', 'Regular polygon') : txt(`Polígono de ${f.length} lados`, `Polygon with ${f.length} sides`);
  return L.dibujar({ ...opcionesDibujo(o), datos: { ejes: e.numero, orientaciones: e.ejes.map(x => x.orientacion), centro: e.centro, esEje },
    alt: conAlt(o, txt(`${nombre.es}${o.marcas ? ' con sus marcas' : ''}${dibujados.es}${recta.es}.`, `${nombre.en}${o.marcas ? ' with its marks' : ''}${dibujados.en}${recta.en}.`)) });
}

/** La figura con una recta de raya y punto encima (para «¿es un eje de simetría?»): figuraEjes con `recta`. */
export const conEje = (figura, recta, opciones = {}) => figuraEjes({ ...opciones, ...figura, recta });

/** Una mayúscula de palo dibujada (nunca con una fuente), con sus ejes calculados; `ejes: true` los dibuja. */
export function letra(o = {}) {
  const le = typeof o === 'string' ? o : o.le ?? o.letra;
  const op = typeof o === 'string' ? {} : o;
  const tr = LETRAS_PALO[le];
  exige(tr, 'letra', `letra «${le}»: hay ${Object.keys(LETRAS_PALO).join('')}`);
  const L = new Lienzo();
  L.fijo = 22;
  for (const t of tr) L.linea(t, 'gordo');
  const e = ejesDeSimetria({ letra: le });
  if (op.ejes) e.ejes.forEach(x => L.linea(x.orientacion === 'vertical' ? [[2, -1], [2, 7]] : [[-1, 3], [5, 3]], 'eje'));
  return L.dibujar({ ...opcionesDibujo(op), giro: 0, reflejo: false, datos: { ejes: e.numero, orientaciones: e.ejes.map(x => x.orientacion), centro: e.centro },
    alt: conAlt(op, txt(`La letra ${le} mayúscula, de trazo recto${op.ejes ? ' con sus ejes de simetría dibujados' : ''}.`, `Capital letter ${le}, straight strokes${op.ejes ? ' with its lines of symmetry drawn' : ''}.`)) });
}
export const letraDePalo = letra;

/** El cuadrado unidad partido en n × n cuadraditos (1 m² = 100 dm²). rotulos { lado: '1 m', parte: '1 dm' }. */
export function cuadradoPartido(o = {}) {
  const n = o.n ?? 10;
  exige(esEntero(n) && n >= 2 && n <= 10, 'n', 'de 2 a 10 partes por lado');
  const L = new Lienzo();
  L.fijo = 22;
  for (let i = 1; i < n; i++) { L.linea([[i, 0], [i, n]], 'rejilla'); L.linea([[0, i], [n, i]], 'rejilla'); }
  L.linea([[0, 0], [n, 0], [n, n], [0, n]], 'figura', { cerrada: true });
  L.linea([[0, n - 1], [1, n - 1], [1, n], [0, n]], 'figura', { cerrada: true, relleno: '#bfdbfe' });
  const r = o.rotulos ?? {};
  if (r.lado) L.rotuloLado([0, 0], [n, 0], r.lado, [n / 2, n / 2]);
  if (r.parte) L.rotuloLado([0, n], [1, n], r.parte, [0.5, n - 0.5]);
  return L.dibujar({ ...opcionesDibujo(o), giro: 0, reflejo: false, datos: { n, partes: n * n },
    alt: conAlt(o, txt(`Un cuadrado partido en ${n} por ${n} cuadraditos iguales, con uno sombreado${r.lado ? `; el lado mide ${r.lado}` : ''}${r.parte ? `; cada cuadradito, ${r.parte} de lado` : ''}.`,
      `A square split into ${n} by ${n} equal small squares, one of them shaded${r.lado ? `; its side is ${r.lado}` : ''}${r.parte ? `; each small square has side ${r.parte}` : ''}.`)) });
}

// ─── Planteamientos y nombres que valen ────────────────────────────────────────

const n2t = (x, idioma) => numeroATexto(fx(x), idioma);
/**
 * El planteamiento de Pitágoras con los números del ítem: buscado 'hipotenusa' (x, y catetos) o 'cateto'
 * (x la hipotenusa, y el cateto conocido). { correcto, equivalentes }: todas las escrituras que valen
 * (x² = 15² − 9², x² + 9² = 15², 9² + x² = 15²…); ninguna es distractor de otra (NO_ES_ERROR).
 */
export function planteamientoPitagoras(x, y, buscado = 'hipotenusa', idioma = 'es') {
  const [p, q] = [n2t(x, idioma), n2t(y, idioma)];
  if (buscado === 'hipotenusa') return { correcto: `x² = ${p}² + ${q}²`, equivalentes: [`x² = ${p}² + ${q}²`, `x² = ${q}² + ${p}²`, `${p}² + ${q}² = x²`, `${q}² + ${p}² = x²`] };
  return { correcto: `x² = ${p}² − ${q}²`, equivalentes: [`x² = ${p}² − ${q}²`, `x² + ${q}² = ${p}²`, `${q}² + x² = ${p}²`, `${p}² = x² + ${q}²`, `${p}² = ${q}² + x²`] };
}

/** Los nombres de `casillas` que valen para la clase (inclusiva), ordenados como en `casillas`. */
export const nombresQueValen = (clase, casillas = ['paralelogramo', 'rectangulo', 'rombo', 'cuadrado']) => casillas.filter(c => (CONTIENE[clase] ?? [clase]).includes(c));

/** La descripción de un giro como clave: '90-horario', '90-antihorario' o '180'. */
export const claveGiro = (angulo, sentido) => (angulo === 180 ? '180' : `${angulo}-${sentido}`);

// ─── Errores típicos ───────────────────────────────────────────────────────────

/** El valor equivocado si sirve (no es null, no vale lo mismo que el bueno, es positivo si es una medida). */
function siSirve(mal, bien) {
  if (mal === null || mal === undefined) return null;
  if (mal instanceof Cantidad && mal.valor.num <= 0) return null;
  if (typeof mal === 'number' && !(mal > 0)) return null;
  if (bien !== undefined && mismoValor(mal, bien)) return null;
  return mal;
}
const g = n => (esEntero(n) ? n : flo(n));
const sumaG = xs => xs.reduce((s, x) => s + g(x), 0);
const Q = (v, u) => new Cantidad(fx(v), u ?? null);
const uLongitud = u => (u ? u.replace('²', '') : null);
const uSuperficie = u => (u ? (u.endsWith('²') ? u : `${u}²`) : null);
const dimensionContraria = c => { const C = aCantidad(c); if (!C.unidad || C.unidad === 'ha') return null; return new Cantidad(C.valor, C.unidad.endsWith('²') ? C.unidad.replace('²', '') : `${C.unidad}²`); };
const saltosSuperficie = (de, a) => { const e = ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²']; const i = e.indexOf(de), j = e.indexOf(a); return i < 0 || j < 0 ? null : j - i; };
function unSoloSalto(c, unidad) {
  const C = aCantidad(c), k = saltosSuperficie(C.unidad, unidad);
  if (k === null || Math.abs(k) < 2) return null;
  return siSirve(Q(k > 0 ? C.valor.multiplicar(100) : C.valor.dividir(100), unidad), C.enUnidad(unidad));
}
function hectareaComo(c, unidad, factor) {
  const C = aCantidad(c);
  if (C.unidad === 'ha' && unidad === 'm²') return siSirve(Q(C.valor.multiplicar(factor), 'm²'), C.enUnidad('m²'));
  if (C.unidad === 'm²' && unidad === 'ha') return siSirve(Q(C.valor.dividir(factor), 'ha'), C.enUnidad('ha'));
  return null;
}
const nombreSi = (cond, nombre) => (cond ? nombre : null);
const ladosDe = (lados, cual) => { const e = Object.entries(lados).map(([k, v]) => [k, fx(v)]); e.sort((p, q) => cmp(cual === 'mayor' ? q[1] : p[1], cual === 'mayor' ? p[1] : q[1])); return e[0][0]; };
const traslacion = (dx, dy) => [dx, dy];
const alejar = d => (d > 0 ? d + 1 : d < 0 ? d - 1 : 0);

const E = (fn, devuelve, ejemplo, es, en) => ({
  fn: (...args) => { try { return fn(...args); } catch (e) { if (e instanceof ErrorGeometria || e.codigo === 'no-entero' || e.codigo === 'no-es-numero') return null; throw e; } },
  devuelve, ejemplo, nombre: { es, en }, es, en,
});

/**
 * ERRORES_TIPICOS[id] = { fn, devuelve, ejemplo, nombre }. `devuelve`: 'grados' (un número de grados),
 * 'cantidad' (Cantidad con unidad), 'nombre' (una clave: 'obtuso', 'rombo', 'diametro', 'simetria'…), 'lista'
 * (una lista ordenada de claves o de números), 'texto' (un planteamiento) o 'numero' (lados, ejes). Lo que se
 * pide y lo que contesta el error, en `ejemplo`. Los ids «X-por-Y» se leen como dice su nombre, no por la forma.
 */
export const ERRORES_TIPICOS = Object.freeze({
  // Ángulos: clasificar (U8-1C-04)
  'llano-por-obtuso': E(gr => nombreSi(gr === 180, 'obtuso'), 'nombre', '180° → «obtuso» (es llano)', 'Ha llamado obtuso al ángulo llano: el llano mide justo 180°', 'Called a straight angle obtuse: a straight angle is exactly 180°'),
  'recto-por-agudo': E(gr => nombreSi(gr === 90, 'agudo'), 'nombre', '90° → «agudo» (es recto)', 'Ha llamado agudo al ángulo recto: el recto mide justo 90°', 'Called a right angle acute: a right angle is exactly 90°'),
  'recto-por-obtuso': E(gr => nombreSi(gr === 90, 'obtuso'), 'nombre', '90° → «obtuso» (es recto)', 'Ha llamado obtuso al ángulo recto: el recto mide justo 90°', 'Called a right angle obtuse: a right angle is exactly 90°'),
  'agudo-por-obtuso': E(gr => ({ agudo: 'obtuso', obtuso: 'agudo' }[claseAngulo(gr)] ?? null), 'nombre', '35° → «obtuso»; 125° → «agudo»', 'Ha confundido agudo (menos de 90°) y obtuso (entre 90° y 180°)', 'Mixed up acute (less than 90°) and obtuse (between 90° and 180°)'),
  'completo-por-llano': E(gr => nombreSi(gr === 360, 'llano'), 'nombre', '360° → «llano» (es completo)', 'Ha llamado llano al ángulo completo: el llano es media vuelta y el completo, una vuelta entera', 'Called a full turn a straight angle: a straight angle is half a turn'),
  'lados-largos-por-amplitud': E((angulos, pedido = 'mayor') => {
    const porGrados = [...angulos].sort((p, q) => (pedido === 'mayor' ? q.grados - p.grados : p.grados - q.grados))[0];
    const porBrazo = [...angulos].sort((p, q) => (pedido === 'mayor' ? q.brazo - p.brazo : p.brazo - q.brazo))[0];
    return porBrazo.id === porGrados.id ? null : porBrazo.id;
  }, 'nombre', 'elige el de lados más largos como el mayor', 'Ha mirado lo largos que son los lados: la amplitud es lo que se abren, no lo que miden', 'Looked at how long the arms are: the size of an angle is how far it opens'),
  // Ángulos: el que falta (U8-1C-07, U8-1C-08, U8-1C-13, U8-4C-14)
  'contiguo-por-opuesto': E(a => siSirve(180 - a, a), 'grados', 'se pide el opuesto de 70° → 110° (es 70°)', 'Ha dado el ángulo de al lado: el opuesto por el vértice mide lo mismo', 'Gave the angle next to it: vertically opposite angles are equal'),
  'opuesto-por-contiguo': E(a => siSirve(a, 180 - a), 'grados', 'se pide el de al lado de 70° → 70° (es 110°)', 'Ha dado el opuesto por el vértice: el de al lado forma un llano con él y suman 180°', 'Gave the vertically opposite angle: the one next to it makes a straight line with it, so they add up to 180°'),
  'contiguo-por-correspondiente': E(a => siSirve(180 - a, a), 'grados', 'paralelas: se pide el correspondiente de 65° → 115° (es 65°)', 'Ha dado el de al lado: los correspondientes entre paralelas miden lo mismo', 'Gave the angle next to it: corresponding angles between parallel lines are equal'),
  'correspondiente-por-contiguo': E(a => siSirve(a, 180 - a), 'grados', 'paralelas: se pide el de al lado de 65° → 65° (es 115°)', 'Ha copiado el ángulo: el de al lado forma un llano con él y suman 180°', 'Copied the angle: the one next to it makes a straight line with it, so they add up to 180°'),
  'restar-de-360': E((...xs) => siSirve(360 - sumaG(xs)), 'grados', 'triángulo con 50° y 75° → 360° − 125° = 235° (es 55°)', 'Ha restado de 360°: los ángulos de un triángulo suman 180°', 'Subtracted from 360°: the angles of a triangle add up to 180°'),
  'restar-de-90': E((...xs) => siSirve(90 - sumaG(xs)), 'grados', 'el que forma un llano con 40° → 50° (es 140°)', 'Ha restado de 90°: dos ángulos que forman un llano suman 180°', 'Subtracted from 90°: two angles on a straight line add up to 180°'),
  'restar-solo-uno': E((a, b) => siSirve(180 - g(a), 180 - g(a) - g(b)), 'grados', 'triángulo con 50° y 70° → 180° − 50° = 130° (es 60°)', 'Ha restado solo uno de los dos ángulos conocidos', 'Subtracted only one of the two known angles'),
  'sumar-sin-restar': E((...xs) => siSirve(sumaG(xs)), 'grados', 'triángulo con 50° y 75° → 125° (es 55°)', 'Ha sumado los ángulos conocidos y no ha restado de 180°', 'Added the known angles but did not take them away from 180°'),
  'copiar-el-dato': E(a => siSirve(g(a)), 'grados', 'el que falta junto a 40° → 40°', 'Ha copiado el ángulo que daban', 'Copied the angle that was given'),
  'cuadrilatero-180': E((...xs) => siSirve(180 - sumaG(xs)), 'grados', 'cuadrilátero con 80°, 100° y 95° → negativo o absurdo (es 85°)', 'Ha restado de 180°: los ángulos de un cuadrilátero suman 360°', 'Subtracted from 180°: the angles of a quadrilateral add up to 360°'),
  // Superficie (U8-2C-02, U8-2C-03)
  'superficie-por-diez': E(superficiePorDiez, 'cantidad', '3 m² → «30 dm²» (son 300 dm²)', 'Ha cambiado de unidad de 10 en 10: en superficie, cada salto es de 100', 'Converted in steps of 10: for area, each step is 100'),
  'un-solo-salto': E(unSoloSalto, 'cantidad', '4500 cm² → «45 m²» (son 0,45 m²)', 'Ha multiplicado o dividido por 100 una sola vez: hay un salto de 100 por cada escalón', 'Multiplied or divided by 100 only once: there is a step of 100 for each level'),
  'subir-por-bajar': E(subirPorBajar, 'cantidad', '3 m² → «0,03 dm²» (son 300 dm²)', 'Ha dividido cuando tocaba multiplicar (o al revés): a una unidad menor le toca un número mayor', 'Divided instead of multiplying (or the other way round): a smaller unit needs a bigger number'),
  'hecto-como-cien': E((c, u) => hectareaComo(c, u, 100), 'cantidad', '2,5 ha → «250 m²» (son 25 000 m²)', 'Ha tomado la hectárea por 100 m²: 1 ha = 1 hm² = 10 000 m²', 'Took a hectare as 100 m²: 1 ha = 1 hm² = 10,000 m²'),
  'hectarea-por-mil': E((c, u) => hectareaComo(c, u, 1000), 'cantidad', '2,5 ha → «2500 m²» (son 25 000 m²)', 'Ha tomado la hectárea por 1000 m²: 1 ha = 10 000 m²', 'Took a hectare as 1000 m²: 1 ha = 10,000 m²'),
  // Perímetro y área (U8-1C-10, U8-2C-05, U8-2C-07, U8-2A-03)
  'perimetro-por-area': E((b, h, u) => siSirve(Q(fx(b).multiplicar(fx(h)), uSuperficie(u))), 'cantidad', 'se pide el perímetro de 12 por 8 → «96 m²» (son 40 m)', 'Se pedía el perímetro (el borde) y ha calculado el área', 'The perimeter (the edge) was asked for and the area was worked out'),
  'area-por-perimetro': E((b, h, u) => siSirve(Q(fx(b).sumar(fx(h)).multiplicar(2), uLongitud(u))), 'cantidad', 'se pide el área de 12 por 8 → «40 m» (son 96 m²)', 'Se pedía el área (lo de dentro) y ha calculado el perímetro', 'The area (the inside) was asked for and the perimeter was worked out'),
  'unidad-cambiada': E(c => dimensionContraria(c), 'cantidad', '«96 m» por 96 m² (o «40 m²» por 40 m)', 'Ha puesto la unidad que no es: un perímetro es una longitud (m) y un área, una superficie (m²)', 'Used the wrong unit: a perimeter is a length (m) and an area is a surface (m²)'),
  'medio-perimetro': E((b, h, u) => siSirve(Q(fx(b).sumar(fx(h)), uLongitud(u)), Q(fx(b).sumar(fx(h)).multiplicar(2), uLongitud(u))), 'cantidad', 'rectángulo de 12 por 8 → «20 m» (son 40 m)', 'Ha sumado solo dos lados: el rectángulo tiene cuatro', 'Added only two sides: a rectangle has four'),
  'lado-por-cuatro': E((b, h, u) => (igual(b, h) ? null : siSirve(Q(fx(b).multiplicar(4), uLongitud(u)))), 'cantidad', 'rectángulo de 12 por 8 → «48 m» (son 40 m)', 'Ha multiplicado un lado por 4 como si fuera un cuadrado', 'Multiplied one side by 4 as if it were a square'),
  'olvidar-entre-dos': E((b, h, u) => siSirve(Q(fx(b).multiplicar(fx(h)), uSuperficie(u))), 'cantidad', 'triángulo de base 10 y altura 6 → «60 cm²» (son 30 cm²)', 'Ha olvidado dividir entre 2: el triángulo es la mitad del rectángulo', 'Forgot to divide by 2: the triangle is half of the rectangle'),
  // Pitágoras (U8-3C-02, U8-3C-06, U8-3C-07, U8-3A-03)
  'sumar-sin-cuadrados': E((x, y, u) => siSirve(Q(fx(x).sumar(fx(y)), uLongitud(u))), 'cantidad', 'catetos 6 y 8 → «14 cm» (son 10 cm)', 'Ha sumado los lados sin elevarlos al cuadrado', 'Added the sides without squaring them'),
  'olvidar-la-raiz': E((x, y, buscado = 'hipotenusa', u) => { const v = buscado === 'hipotenusa' ? sq(x).sumar(sq(y)) : sq(maxF([x, y])).restar(sq(minF([x, y]))); return siSirve(Q(v, uLongitud(u))); }, 'cantidad', 'catetos 6 y 8 → «100 cm» (son 10 cm)', 'Ha olvidado la raíz cuadrada: 100 es c², y c es la raíz', 'Forgot the square root: 100 is c², and c is its square root'),
  'doble-por-cuadrado': E((x, y, buscado = 'hipotenusa', u) => { const v = buscado === 'hipotenusa' ? fx(x).sumar(fx(y)).multiplicar(2) : maxF([x, y]).restar(minF([x, y])).multiplicar(2); return siSirve(Q(v, uLongitud(u))); }, 'cantidad', 'catetos 6 y 8 → 6 · 2 + 8 · 2 = «28 cm» (son 10 cm)', 'Ha multiplicado por 2 en vez de elevar al cuadrado: 6² = 6 · 6', 'Multiplied by 2 instead of squaring: 6² = 6 · 6'),
  'sumar-buscando-cateto': E((c, a, u) => siSirve(raizExacta(sq(c).sumar(sq(a))) && Q(raizExacta(sq(c).sumar(sq(a))), uLongitud(u))), 'cantidad', 'hipotenusa 13 y cateto 5 → 13² + 5² (sale √194, sin raíz exacta: casi nunca sirve)', 'Ha sumado los cuadrados buscando un cateto: un cateto es menor que la hipotenusa, así que se resta', 'Added the squares when looking for a leg: a leg is shorter than the hypotenuse, so you subtract'),
  'restar-buscando-hipotenusa': E((a, b, u) => { const r = raizExacta(sq(maxF([a, b])).restar(sq(minF([a, b])))); return siSirve(r && Q(r, uLongitud(u))); }, 'cantidad', 'catetos 12 y 9 → 12² − 9² = 63 (sin raíz exacta: casi nunca sirve)', 'Ha restado buscando la hipotenusa: la hipotenusa es el lado mayor, así que se suma', 'Subtracted when looking for the hypotenuse: it is the longest side, so you add'),
  'restar-los-lados': E((c, a, u) => siSirve(Q(maxF([c, a]).restar(minF([c, a])), uLongitud(u))), 'cantidad', 'hipotenusa 13 y cateto 5 → «8 cm» (son 12 cm)', 'Ha restado los lados sin elevarlos al cuadrado', 'Subtracted the sides without squaring them'),
  'sumar-los-lados': E((x, y, u) => siSirve(Q(fx(x).sumar(fx(y)), uLongitud(u))), 'cantidad', 'diagonal de 80 por 60 → «140 cm» (son 100 cm)', 'Ha sumado los lados del rectángulo: la diagonal sale con Pitágoras', 'Added the sides of the rectangle: the diagonal comes from Pythagoras'),
  'area-por-diagonal': E((lado, diagonal, u) => siSirve(Q(fx(lado).multiplicar(fx(diagonal)), uSuperficie(u))), 'cantidad', 'rectángulo de lado 40 y diagonal 50 → «2000 cm²» (son 1200 cm²)', 'Ha multiplicado por la diagonal: el área es base por altura', 'Multiplied by the diagonal: the area is base times height'),
  'sin-cuadrados': E((x, y, buscado = 'hipotenusa', idioma = 'es') => (buscado === 'hipotenusa' ? `x = ${n2t(x, idioma)} + ${n2t(y, idioma)}` : `x = ${n2t(x, idioma)} − ${n2t(y, idioma)}`), 'texto', 'x = 15 − 9 (es x² = 15² − 9²)', 'Ha planteado sin elevar al cuadrado', 'Set it up without squaring'),
  'sin-cuadrado-en-la-x': E((x, y, buscado = 'hipotenusa', idioma = 'es') => (buscado === 'hipotenusa' ? `x = ${n2t(x, idioma)}² + ${n2t(y, idioma)}²` : `x = ${n2t(x, idioma)}² − ${n2t(y, idioma)}²`), 'texto', 'x = 15² − 9² (es x² = 15² − 9²)', 'Ha olvidado el cuadrado de la x: lo que sale de la cuenta es x²', 'Forgot to square x: the calculation gives x²'),
  'el-lado-de-abajo': E((abajo, hipotenusa) => (abajo === hipotenusa ? null : abajo), 'nombre', 'triángulo con un cateto abajo → ese cateto', 'Ha tomado por hipotenusa el lado de abajo: la hipotenusa es la que está enfrente del ángulo recto', 'Took the bottom side as the hypotenuse: the hypotenuse is opposite the right angle'),
  'el-mas-largo-sin-angulo-recto': E(lados => (esRectangulo(...Object.values(lados)) ? null : ladosDe(lados, 'mayor')), 'nombre', 'triángulo sin ángulo recto → su lado más largo', 'Solo hay hipotenusa en un triángulo rectángulo, y este no lo es', 'Only a right-angled triangle has a hypotenuse, and this one is not right-angled'),
  // Clasificar (U8-4C-01, U8-4C-12, U8-4A-01)
  'rombo-por-cuadrado-girado': E(clase => nombreSi(clase === 'cuadrado', 'rombo'), 'nombre', 'cuadrado apoyado en un vértice → «rombo» (el más preciso es cuadrado)', 'Ha juzgado por la posición: un cuadrado girado sigue siendo un cuadrado (sus marcas lo dicen)', 'Judged by the position: a turned square is still a square (its marks say so)'),
  'cuadrado-por-rombo': E(clase => nombreSi(clase === 'rombo', 'cuadrado'), 'nombre', 'rombo → «cuadrado» (no tiene ángulos rectos)', 'Ha llamado cuadrado a un rombo: el cuadrado tiene además los cuatro ángulos rectos', 'Called a rhombus a square: a square also has four right angles'),
  'rectangulo-por-cuadrado': E(clase => nombreSi(clase === 'cuadrado', 'rectangulo'), 'nombre', 'cuadrado → «rectángulo» (verdad, pero no el más preciso)', 'Es verdad, pero no es el nombre más preciso: tiene además los cuatro lados iguales', 'True, but not the most precise name: it also has four equal sides'),
  'rectangulo-por-romboide': E(clase => nombreSi(clase === 'romboide', 'rectangulo'), 'nombre', 'romboide → «rectángulo» (no tiene ángulos rectos)', 'Ha llamado rectángulo a un romboide: el rectángulo tiene los cuatro ángulos rectos', 'Called a rhomboid a rectangle: a rectangle has four right angles'),
  exclusiva: E((clase, casillas) => { const bien = nombresQueValen(clase, casillas); const mal = bien.filter(c => c === clase); return mal.length === bien.length || mal.length === 0 ? null : mal; }, 'lista', 'cuadrado → solo «cuadrado» (valen las cuatro)', 'Ha marcado solo el nombre más preciso: un cuadrado también es rectángulo, rombo y paralelogramo', 'Ticked only the most precise name: a square is also a rectangle, a rhombus and a parallelogram'),
  'olvidar-paralelogramo': E((clase, casillas) => { const bien = nombresQueValen(clase, casillas); const mal = bien.filter(c => c !== 'paralelogramo'); return mal.length === bien.length || mal.length === 0 ? null : mal; }, 'lista', 'rectángulo → solo «rectángulo» (también es paralelogramo)', 'Ha olvidado que también es un paralelogramo: tiene dos pares de lados paralelos', 'Forgot that it is also a parallelogram: it has two pairs of parallel sides'),
  'hexagono-por-heptagono': E(n => nombreSi(n === 6, 7), 'numero', '6 lados → «heptágono»', 'Hexágono es 6 (hexa-, seis); heptágono es 7', 'A hexagon has 6 sides (hexa-, six); a heptagon has 7'),
  'heptagono-por-hexagono': E(n => nombreSi(n === 7, 6), 'numero', '7 lados → «hexágono»', 'Heptágono es 7 (hepta-, siete); hexágono es 6', 'A heptagon has 7 sides (hepta-, seven); a hexagon has 6'),
  'hexagono-por-octogono': E(n => nombreSi(n === 6, 8), 'numero', '6 lados → «octógono»', 'Hexágono es 6; octógono es 8 (octo-, ocho, como un pulpo)', 'A hexagon has 6 sides; an octagon has 8 (octo-, eight, like an octopus)'),
  'octogono-por-hexagono': E(n => nombreSi(n === 8, 6), 'numero', '8 lados → «hexágono»', 'Octógono es 8 (octo-, ocho); hexágono es 6', 'An octagon has 8 sides (octo-, eight); a hexagon has 6'),
  'eneagono-por-decagono': E(n => nombreSi(n === 9, 10), 'numero', '9 lados → «decágono»', 'Eneágono es 9; decágono es 10 (deca-, diez)', 'A nonagon has 9 sides; a decagon has 10 (deca-, ten)'),
  'decagono-por-eneagono': E(n => nombreSi(n === 10, 9), 'numero', '10 lados → «eneágono»', 'Decágono es 10 (deca-, diez); eneágono es 9', 'A decagon has 10 sides (deca-, ten); a nonagon has 9'),
  'pentagono-como-cuatro': E(n => nombreSi(n === 5, 4), 'numero', 'pentágono → «4 lados»', 'Pentágono es 5 (penta-, cinco)', 'A pentagon has 5 sides (penta-, five)'),
  // Circunferencia (U8-5C-01)
  'diametro-por-cuerda': E(e => nombreSi(e === 'cuerda', 'diametro'), 'nombre', 'una cuerda que no pasa por el centro → «diámetro»', 'Ha llamado diámetro a una cuerda: el diámetro es la cuerda que pasa por el centro', 'Called a chord a diameter: a diameter is a chord through the centre'),
  'cuerda-por-arco': E(e => nombreSi(e === 'arco', 'cuerda'), 'nombre', 'un arco → «cuerda»', 'Ha confundido arco y cuerda: el arco es un trozo de la circunferencia; la cuerda, el segmento recto', 'Mixed up arc and chord: an arc is a piece of the circle; a chord is a straight segment'),
  'arco-por-cuerda': E(e => nombreSi(e === 'cuerda', 'arco'), 'nombre', 'una cuerda → «arco»', 'Ha confundido cuerda y arco: la cuerda es el segmento recto; el arco, el trozo de la circunferencia', 'Mixed up chord and arc: a chord is a straight segment; an arc is a piece of the circle'),
  'radio-por-diametro': E(e => nombreSi(e === 'diametro', 'radio'), 'nombre', 'un diámetro → «radio»', 'Ha llamado radio a un diámetro: el radio va del centro a la circunferencia; el diámetro la cruza entera', 'Called a diameter a radius: a radius goes from the centre to the circle; a diameter goes right across'),
  'diametro-por-radio': E(e => nombreSi(e === 'radio', 'diametro'), 'nombre', 'un radio → «diámetro»', 'Ha llamado diámetro a un radio: el radio llega solo del centro a la circunferencia', 'Called a radius a diameter: a radius only goes from the centre to the circle'),
  'multiplicar-en-vez-de-dividir': E((d, u) => siSirve(Q(fx(d).multiplicar(2), uLongitud(u)), Q(fx(d).dividir(2), uLongitud(u))), 'cantidad', 'radio de un círculo de diámetro 12 → «24» (son 6)', 'Ha multiplicado por 2: el radio es la mitad del diámetro', 'Multiplied by 2: the radius is half the diameter'),
  'dividir-en-vez-de-multiplicar': E((r, u) => siSirve(Q(fx(r).dividir(2), uLongitud(u)), Q(fx(r).multiplicar(2), uLongitud(u))), 'cantidad', 'diámetro de un círculo de radio 3,5 → «1,75» (son 7)', 'Ha dividido entre 2: el diámetro es el doble del radio', 'Divided by 2: the diameter is twice the radius'),
  'diametro-como-radio': E((d, u) => siSirve(Q(PI.multiplicar(2).multiplicar(fx(d)), uLongitud(u)), Q(PI.multiplicar(fx(d)), uLongitud(u))), 'cantidad', 'longitud de una rueda de 60 cm de diámetro → 2 · 3,14 · 60 (son 3,14 · 60)', 'Ha usado el diámetro como si fuera el radio en L = 2 · π · r', 'Used the diameter as if it were the radius in C = 2 · π · r'),
  // Movimientos (U8-5C-11, U8-5C-12)
  'simetria-por-giro-180': E(m => nombreSi(m?.tipo === 'giro' && m.angulo === 180, 'simetria'), 'nombre', 'un giro de 180° → «simetría»', 'Un giro de 180° deja la figura del revés, pero no como en un espejo: en la simetría la figura se da la vuelta', 'A 180° turn turns the shape upside down, but not as in a mirror: a reflection flips the shape over'),
  'traslacion-por-simetria': E(m => nombreSi(m?.tipo === 'simetria', 'traslacion'), 'nombre', 'una simetría → «traslación»', 'En la traslación la figura no se da la vuelta: esta está como en un espejo', 'In a translation the shape is not flipped: this one is like a mirror image'),
  'sentido-contrario': E((angulo, sentido) => (angulo === 90 ? claveGiro(90, sentido === 'horario' ? 'antihorario' : 'horario') : null), 'nombre', '90° en sentido horario → «90° en sentido antihorario»', 'Ha girado en el sentido contrario: el horario es el de las agujas del reloj', 'Turned the other way: clockwise is the way the hands of a clock move'),
  '180-por-90': E(angulo => (angulo === 90 ? '180' : null), 'nombre', 'un giro de 90° → «180°»', 'Ha contado media vuelta: un cuarto de vuelta son 90°', 'Counted half a turn: a quarter turn is 90°'),
  'izquierda-por-derecha': E((dx, dy) => (dx ? traslacion(-dx, dy) : null), 'lista', '3 a la derecha → «3 a la izquierda»', 'Ha cambiado izquierda por derecha', 'Mixed up left and right'),
  'arriba-por-abajo': E((dx, dy) => (dy ? traslacion(dx, -dy) : null), 'lista', '2 hacia arriba → «2 hacia abajo»', 'Ha cambiado arriba por abajo', 'Mixed up up and down'),
  'contar-las-lineas': E((dx, dy) => traslacion(alejar(dx), alejar(dy)), 'lista', '3 cuadros → «4» (ha contado las líneas)', 'Ha contado las líneas en vez de los cuadros', 'Counted the lines instead of the squares'),
  // Ejes de simetría (U8-6C-03)
  'contar-diagonales-rectangulo': E(clase => (clase === 'rectangulo' ? 4 : null), 'numero', 'rectángulo → «4» (son 2: sus diagonales no son ejes)', 'Ha contado las diagonales del rectángulo: al doblar por una, las dos mitades no coinciden', 'Counted the diagonals of the rectangle: if you fold along one, the halves do not match'),
  'olvidar-diagonales-cuadrado': E(clase => (clase === 'cuadrado' ? 2 : null), 'numero', 'cuadrado → «2» (son 4: también sus diagonales)', 'Ha olvidado las diagonales del cuadrado: en el cuadrado, sí son ejes', 'Forgot the diagonals of the square: for a square, they are lines of symmetry'),
  'ejes-en-el-romboide': E(clase => (clase === 'romboide' ? 2 : null), 'numero', 'romboide → «2» (no tiene ninguno)', 'El romboide no tiene ejes: al doblarlo por cualquier recta, las mitades no coinciden', 'A rhomboid has no lines of symmetry: whichever way you fold it, the halves do not match'),
  'lados-por-ejes': E((lados, ejes) => (lados === ejes ? null : lados), 'numero', 'triángulo isósceles → «3» (tiene 1)', 'Ha contado los lados en vez de los ejes', 'Counted the sides instead of the lines of symmetry'),
  'la-mitad': E(n => (n % 2 === 0 ? n / 2 : null), 'numero', 'hexágono regular → «3» (son 6)', 'Ha contado solo los ejes que pasan por los vértices (o solo los de los lados): hay que contar los dos', 'Counted only the lines through the corners (or only those through the sides): count both'),
});

/** Lo que nunca es distractor ni fallo (reglas 3 y 7 de la unidad). */
export const NO_ES_ERROR = Object.freeze({
  'otra-unidad': txt('Dar la misma medida en otra unidad cuando no se pide la unidad (2 m² por 20 000 cm²; 1 ha por 10 000 m²)', 'Giving the same measurement in another unit when the unit is not asked for (2 m² for 20,000 cm²)'),
  'recto-y-90': txt('90° y «recto»', '90° and “right angle”'),
  octagono: txt('Octógono u octágono; eneágono o nonágono', 'Octagon; nonagon or enneagon'),
  center: txt('Center o centre', 'Center or centre'),
  counterclockwise: txt('Counterclockwise o anticlockwise', 'Counterclockwise or anticlockwise'),
  'right-triangle': txt('Right triangle o right-angled triangle', 'Right triangle or right-angled triangle'),
  'line-of-symmetry': txt('Line of symmetry, axis of symmetry o mirror line', 'Line of symmetry, axis of symmetry or mirror line'),
  'rotation-turn': txt('Rotation o turn; reflection o flip; translation o slide', 'Rotation or turn; reflection or flip; translation or slide'),
  'height-altitude': txt('Height o altitude', 'Height or altitude'),
  pitagoras: txt('Pythagoras’ theorem, Theorem of Pythagoras o Pythagorean theorem', 'Pythagoras’ theorem, Theorem of Pythagoras or Pythagorean theorem'),
  'nombre-verdadero': txt('Un nombre verdadero de la figura cuando no se pide el más preciso (rectángulo para un cuadrado)', 'A true name for the shape when the most precise one is not asked for'),
  'romboide-paralelogramo': txt('Romboide o paralelogramo cuando la figura es un romboide', 'Rhomboid or parallelogram when the shape is a rhomboid'),
  'circunferencia-perimetro': txt('Longitud de la circunferencia o perímetro del círculo; 2 · π · r o π · d', 'Circumference or perimeter of the circle; 2 · π · r or π · d'),
  planteamiento: txt('x² = 15² − 9² y x² + 9² = 15² (el mismo planteamiento)', 'x² = 15² − 9² and x² + 9² = 15² (the same set-up)'),
  'raiz-y-numero': txt('√25 y 5', '√25 and 5'),
  'coma-o-punto': txt('Teclear la coma o el punto decimal', 'Typing a decimal comma or a decimal point'),
});

/**
 * [{ valor, error }] de los candidatos [[id, …args], …] que sirven: sin null, sin lo que valga lo mismo que la
 * correcta o que alguna de `validas` (los nombres verdaderos por inclusión), y sin dos iguales (se queda el
 * primero), por mismoValor (valor y dimensión). El orden es el de los candidatos: barájalos antes si son más de
 * los que caben (trampa del motor).
 */
export function distractores(candidatos, correcta, { validas = [] } = {}) {
  const vistos = [correcta, ...validas];
  const salida = [];
  for (const [id, ...args] of candidatos) {
    const e = ERRORES_TIPICOS[id];
    if (!e) throw new Error(`Error típico desconocido: ${id}`);
    const valor = e.fn(...args);
    if (valor === null || valor === undefined) continue;
    if (vistos.some(v => mismoValor(v, valor))) continue;
    vistos.push(valor);
    salida.push({ valor, error: id });
  }
  return salida;
}

/** ¿Hay en la lista dos opciones que valgan lo mismo (por valor y dimensión)? */
export function hayEquivalentes(lista) {
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (mismoValor(lista[i], lista[j])) return true;
  return false;
}

// ─── Huella ────────────────────────────────────────────────────────────────────

/** FNV-1a de 32 bits en base 36, la de `proporcion.js` (y la de `algebra.js`). */
export const huella = huellaFnv;

const claveValor = v => {
  if (v === null || v === undefined) return 'x';
  if (typeof v === 'string' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return `[${v.map(claveValor).join(',')}]`;
  const c = v instanceof Cantidad ? v : new Cantidad(fx(v), null);
  const b = c.unidad ? c.valorBase() : c.valor;
  return `${b.num}/${b.den}`;
};
/** La firma de un polígono que no cambia al girarlo, reflejarlo, trasladarlo o empezar por otro vértice. */
function formaCanonica(v) {
  const f = firma(v).map(x => `${x[0].num}/${x[0].den}:${x[1].num}/${x[1].den}`);
  const n = f.length, opciones = [];
  for (const s of [f, [...f].reverse()]) for (let k = 0; k < n; k++) opciones.push([...s.slice(k), ...s.slice(0, k)].join(';'));
  return opciones.sort()[0];
}
const PITAGORAS = ['pitagoras', 'triangulo-rectangulo', 'escalera', 'rampa', 'cable', 'cometa', 'arbol', 'diagonal'];

/**
 * El caso normalizado por valor y por figura (regla 11): la misma figura girada o reflejada da lo mismo; un
 * rectángulo de 6 por 4 y uno de 4 por 6, también; en Pitágoras, lo que importa es qué se sabe (los catetos y
 * la hipotenusa conocidos, ordenados), sea escalera o triángulo. Los vértices, por su forma canónica.
 */
export function normalizarCaso(tipo, datos) {
  if (PITAGORAS.includes(tipo)) {
    const d = { ...datos };
    if ('largo' in d || 'pie' in d) Object.assign(d, { c: d.largo, a: d.pie, b: d.altura });
    if ('hipotenusa' in d) d.c = d.hipotenusa;
    const inc = d.incognita ?? null;
    const catetos = ['a', 'b'].filter(k => k !== inc && d[k] !== undefined && d[k] !== null).map(k => claveValor(d[k])).sort();
    const hip = inc === 'c' || d.c === undefined || d.c === null ? 'x' : claveValor(d.c);
    return `pitagoras|catetos=${catetos.join(',')}|c=${hip}`;
  }
  if (Array.isArray(datos?.vertices)) return `${tipo}|forma=${formaCanonica(datos.vertices)}`;
  if (tipo === 'rectangulo' || tipo === 'rombo') {
    const [k1, k2] = tipo === 'rombo' ? ['D', 'd'] : ['base', 'altura'];
    const lados = [claveValor(datos[k1]), claveValor(datos[k2] ?? datos[k1])].sort();
    const resto = Object.keys(datos).filter(k => k !== k1 && k !== k2).sort().map(k => `${k}=${claveValor(datos[k])}`);
    return `${tipo}|${lados.join('x')}${resto.length ? `|${resto.join('|')}` : ''}`;
  }
  if (Array.isArray(datos)) return `${tipo}|${datos.map(claveValor).sort().join('|')}`;
  return `${tipo}|${Object.keys(datos).sort().map(k => `${k}=${claveValor(datos[k])}`).join('|')}`;
}
export const huellaCaso = (tipo, datos) => huella(normalizarCaso(tipo, datos));

// ─── Contextos ─────────────────────────────────────────────────────────────────

/** Personajes inventados para los enunciados (ningún alumno real: lo vigila tests/sin-nombres-de-alumnos.test.js). */
export const NOMBRES = Object.freeze(['Nora', 'Iker', 'Bruno', 'Vera', 'Teo', 'Alma', 'Gael', 'Irene', 'Marco', 'Olga', 'Hugo', 'Elsa', 'Rita', 'Leo', 'Maya', 'Óscar']);

const R_ = (id, datos, es, en, extra = {}) => Object.freeze({ id, figura: 'rectangulo', datos, es, en, distintos: [['base', 'altura']], ...extra });
const C_ = (id, datos, es, en, extra = {}) => Object.freeze({ id, figura: 'circulo', datos, es, en, ...extra });
const S_ = (id, datos, es, en, extra = {}) => Object.freeze({ id, figura: 'superficie', datos, es, en, ...extra });
/**
 * Un contexto de Pitágoras: `roles` dice qué dato es la hipotenusa (c) y cuáles los catetos (`menor` y `mayor`,
 * o `catetos` si da igual el orden); `cota` (exacta): { c: [mín, máx], menor, mayor, catetos, razonMax } (razonMax:
 * el cateto menor entre el mayor, como mucho). Los datos salen de una terna del acta que cabe en la cota.
 */
const P_ = (id, unidad, cota, roles, es, en, extra = {}) => Object.freeze({ id, figura: 'pitagoras', unidad, cota, roles, es, en, ...extra });

/**
 * El banco (acta de la U8, «Cotas de realismo aprobadas»). Cada dato: `unidad` y `rango: [mín, máx, paso]` o
 * `lista`. Las preguntas, por clave (`perimetro`, `area`, `longitud`, la clave del dato que se busca…). Los
 * contextos que no entran, y por qué, están en la ENTREGA de la tarea 257 (pantallas y mesa por la diagonal:
 * menos de tres ternas del acta creíbles en su cota).
 */
export const CONTEXTOS = Object.freeze([
  // ── Rectángulos: perímetro o área (U8-1A-02, U8-2A-01, U8-2A-03) ──
  R_('habitacion', { base: { unidad: 'm', rango: [3, 8, 1] }, altura: { unidad: 'm', rango: [2, 7, 1] } }, {
    perimetro: '{n1} quiere poner una cenefa (una tira de papel pintado) alrededor de las paredes de su habitación, que es rectangular y mide {base} por {altura}. ¿Cuántos metros de cenefa necesita?',
    area: '{n1} quiere cambiar el suelo de su habitación, que es rectangular y mide {base} por {altura}. ¿Cuántos metros cuadrados de suelo necesita?',
  }, {
    perimetro: '{n1} wants to put a border (cenefa) all around the walls of their bedroom, which is a rectangle of {base} by {altura}. How many metres of border do they need?',
    area: '{n1} wants new flooring (suelo) for their bedroom, which is a rectangle of {base} by {altura}. How many square metres of flooring do they need?',
  }, { personajes: 1 }),
  R_('aula', { base: { unidad: 'm', rango: [7, 10, 1] }, altura: { unidad: 'm', rango: [6, 9, 1] } }, {
    perimetro: 'El aula de 1.º A es rectangular y mide {base} por {altura}. ¿Cuántos metros de guirnalda hacen falta para dar la vuelta a toda el aula?',
    area: 'El aula de 1.º A es rectangular y mide {base} por {altura}. ¿Cuántos metros cuadrados de suelo tiene?',
  }, {
    perimetro: 'Class 1A’s classroom is a rectangle of {base} by {altura}. How many metres of paper chain (guirnalda) are needed to go all the way round the room?',
    area: 'Class 1A’s classroom is a rectangle of {base} by {altura}. How many square metres of floor does it have?',
  }),
  R_('campo-futbol', { base: { unidad: 'm', rango: [90, 120, 5] }, altura: { unidad: 'm', rango: [45, 90, 5] } }, {
    perimetro: 'Un campo de fútbol mide {base} de largo y {altura} de ancho. {n1} da una vuelta corriendo por la línea de fuera. ¿Cuántos metros recorre?',
    area: 'Un campo de fútbol mide {base} de largo y {altura} de ancho. ¿Cuántos metros cuadrados de césped hay que cuidar?',
  }, {
    perimetro: 'A football pitch is {base} long and {altura} wide. {n1} runs once round the outside line. How many metres do they run?',
    area: 'A football pitch is {base} long and {altura} wide. How many square metres of grass (césped) need looking after?',
  }, { personajes: 1 }),
  R_('pista-baloncesto', { base: { unidad: 'm', lista: [28] }, altura: { unidad: 'm', lista: [15] } }, {
    perimetro: 'Una pista de baloncesto mide {base} por {altura}. ¿Cuántos metros mide la línea que la rodea?',
    area: 'Una pista de baloncesto mide {base} por {altura}. ¿Cuántos metros cuadrados hay que barnizar?',
  }, {
    perimetro: 'A basketball court is {base} by {altura}. How long is the line all around it?',
    area: 'A basketball court is {base} by {altura}. How many square metres need varnishing (barnizar)?',
  }),
  R_('jardin', { base: { unidad: 'm', rango: [10, 60, 2] }, altura: { unidad: 'm', rango: [10, 40, 2] } }, {
    perimetro: 'Un jardín rectangular mide {base} por {altura}. ¿Cuántos metros de valla hacen falta para cerrarlo entero?',
    area: 'Un jardín rectangular mide {base} por {altura}. ¿Cuántos metros cuadrados de césped hay que plantar para cubrirlo?',
  }, {
    perimetro: 'A rectangular garden is {base} by {altura}. How many metres of fence (valla) are needed to go all the way round it?',
    area: 'A rectangular garden is {base} by {altura}. How many square metres of lawn (césped) are needed to cover it?',
  }),
  R_('huerto', { base: { unidad: 'm', rango: [10, 200, 5] }, altura: { unidad: 'm', rango: [10, 120, 5] }, precio: { unidad: '€', rango: [3, 40, 1] } }, {
    perimetro: 'Un huerto rectangular mide {base} por {altura}. La valla cuesta {precio} el metro. ¿Cuántos metros de valla hacen falta para rodearlo?',
    area: 'Un huerto rectangular mide {base} por {altura}. ¿Cuántos metros cuadrados tiene para plantar?',
  }, {
    perimetro: 'A rectangular vegetable plot (huerto) is {base} by {altura}. Fencing costs {precio} a metre. How many metres of fence are needed to go round it?',
    area: 'A rectangular vegetable plot (huerto) is {base} by {altura}. How many square metres does it have for planting?',
  }),
  R_('baldosa', { base: { unidad: 'cm', rango: [20, 60, 5] }, altura: { unidad: 'cm', rango: [20, 60, 5] } }, {
    perimetro: 'Una baldosa cuadrada mide {base} de lado. ¿Cuántos centímetros de junta (la raya de cemento) la rodean?',
    area: 'Una baldosa cuadrada mide {base} de lado. ¿Cuántos centímetros cuadrados cubre?',
  }, {
    perimetro: 'A square tile (baldosa) has sides of {base}. How many centimetres of grout (junta) go round it?',
    area: 'A square tile (baldosa) has sides of {base}. How many square centimetres does it cover?',
  }, { cuadrado: true, distintos: [] }),
  R_('folio', { base: { unidad: 'cm', lista: ['29,7'] }, altura: { unidad: 'cm', lista: [21] } }, {
    perimetro: 'Un folio mide {altura} por {base}. ¿Cuánto mide su borde?',
    area: 'Un folio mide {altura} por {base}. ¿Cuántos centímetros cuadrados de papel tiene?',
  }, {
    perimetro: 'A sheet of A4 paper is {altura} by {base}. How long is its edge?',
    area: 'A sheet of A4 paper is {altura} by {base}. How many square centimetres of paper does it have?',
  }),
  R_('mesa', { base: { unidad: 'cm', rango: [80, 200, 10] }, altura: { unidad: 'cm', rango: [60, 120, 10] } }, {
    perimetro: 'El tablero de una mesa rectangular mide {base} por {altura}. ¿Cuántos centímetros de cinta hacen falta para rodear su borde?',
    area: 'El tablero de una mesa rectangular mide {base} por {altura}. ¿Cuántos centímetros cuadrados de mantel hacen falta para cubrirlo justo?',
  }, {
    perimetro: 'A rectangular table top is {base} by {altura}. How many centimetres of tape are needed to go round its edge?',
    area: 'A rectangular table top is {base} by {altura}. How many square centimetres of tablecloth exactly cover it?',
  }),
  // ── La hectárea (U8-2C-03, U8-2A-02): de 0,1 a 50 ha ──
  S_('finca-ha', { superficie: { unidad: 'ha', rango: ['0,1', '50', '0,1'] } }, {
    'a-m2': 'Una finca de olivos mide {superficie}. ¿Cuántos metros cuadrados son?',
  }, {
    'a-m2': 'An olive farm (finca de olivos) covers {superficie}. How many square metres is that?',
  }),
  S_('parque-m2', { superficie: { unidad: 'm²', rango: [1000, 500000, 500] } }, {
    'a-ha': 'Un parque mide {superficie}. ¿Cuántas hectáreas son?',
  }, {
    'a-ha': 'A park covers {superficie}. How many hectares is that?',
  }),
  // ── Pitágoras (U8-3A-02, U8-3A-03) ──
  // Tarea 287: lo alto, al menos 2,5 veces el pie (unos 68°; más tumbada, resbala). Con las ternas del acta solo
  // quedan tres (2,5, 5 y 7,5 m; con 6 m como mucho serían dos y el generador pide tres).
  P_('escalera', 'm', { c: [2, 8], menor: ['0,5', '2,5'], razonMax: ['2', '5'] }, { c: 'largo', menor: 'pie', mayor: 'altura' }, {
    altura: 'Una escalera de mano de {largo} está apoyada en una pared. El pie de la escalera está a {pie} de la pared. ¿A qué altura de la pared llega?',
    largo: 'Una escalera de mano apoyada en una pared llega a {altura} de altura, y su pie está a {pie} de la pared. ¿Cuánto mide la escalera?',
    pie: 'Una escalera de mano de {largo} está apoyada en una pared y llega a {altura} de altura. ¿A qué distancia de la pared está su pie?',
  }, {
    altura: 'A {largo} ladder (escalera) leans against a wall. The foot of the ladder is {pie} from the wall. How high up the wall does it reach?',
    largo: 'A ladder (escalera) leaning against a wall reaches {altura} up the wall, and its foot is {pie} from the wall. How long is the ladder?',
    pie: 'A {largo} ladder (escalera) leans against a wall and reaches {altura} up it. How far from the wall is its foot?',
  }),
  P_('cable-poste', 'm', { c: [2, 20], catetos: [1, 16] }, { c: 'cable', catetos: ['poste', 'distancia'] }, {
    cable: 'Un cable tenso va de lo alto de un poste de {poste} a un punto del suelo que está a {distancia} del pie del poste. ¿Cuánto mide el cable?',
    poste: 'Un cable tenso de {cable} va de lo alto de un poste a un punto del suelo que está a {distancia} del pie del poste. ¿Cuánto mide el poste?',
  }, {
    cable: 'A tight cable goes from the top of a {poste} pole (poste) to a point on the ground {distancia} from the foot of the pole. How long is the cable?',
    poste: 'A tight {cable} cable goes from the top of a pole (poste) to a point on the ground {distancia} from the foot of the pole. How tall is the pole?',
  }),
  P_('cometa', 'm', { c: [10, 50], catetos: [3, 48] }, { c: 'cuerda', catetos: ['altura', 'distancia'] }, {
    altura: '{n1} vuela una cometa con {cuerda} de cuerda bien tensa. La cometa está justo encima de un punto del suelo que queda a {distancia} de la mano de {n1}. ¿A qué altura de su mano está la cometa?',
    cuerda: 'Una cometa está a {altura} por encima de la mano de {n1}, justo encima de un punto que queda a {distancia} de su mano. ¿Cuánta cuerda tensa ha soltado {n1}?',
  }, {
    altura: '{n1} is flying a kite (cometa) on {cuerda} of tight string. The kite is right above a point {distancia} from {n1}’s hand. How high above their hand is the kite?',
    cuerda: 'A kite (cometa) is {altura} above {n1}’s hand, right above a point {distancia} from their hand. How much tight string (cuerda) has {n1} let out?',
  }, { personajes: 1 }),
  P_('rampa', 'm', { c: [2, 20], razonMax: ['7', '24'] }, { c: 'rampa', menor: 'altura', mayor: 'horizontal' }, {
    rampa: 'Una rampa de carga sube {altura} en {horizontal} de distancia horizontal. ¿Cuánto mide la rampa?',
    horizontal: 'Una rampa de carga de {rampa} sube {altura}. ¿Cuánto mide su distancia horizontal?',
  }, {
    rampa: 'A loading ramp (rampa) rises {altura} over a horizontal distance of {horizontal}. How long is the ramp?',
    horizontal: 'A {rampa} loading ramp (rampa) rises {altura}. What is its horizontal distance?',
  }),
  P_('arbol', 'm', { c: [3, 50], mayor: [2, 30], catetos: [2, 40] }, { c: 'distancia', catetos: ['arbol', 'sombra'] }, {
    distancia: 'Un árbol de {arbol} da una sombra de {sombra} en el suelo llano. ¿Qué distancia hay de lo más alto del árbol al final de la sombra?',
    sombra: 'Un árbol de {arbol} da sombra en el suelo llano. De lo más alto del árbol al final de la sombra hay {distancia}. ¿Cuánto mide la sombra?',
  }, {
    distancia: 'A {arbol} tree casts a shadow (sombra) of {sombra} on flat ground. How far is it from the top of the tree to the end of the shadow?',
    sombra: 'A {arbol} tree casts a shadow (sombra) on flat ground. From the top of the tree to the end of the shadow it is {distancia}. How long is the shadow?',
  }),
  P_('figura', 'cm', { c: [2, 30], catetos: [2, 30] }, { c: 'c', catetos: ['a', 'b'] }, {
    c: 'Los catetos de un triángulo rectángulo miden {a} y {b}. ¿Cuánto mide la hipotenusa?',
    a: 'La hipotenusa de un triángulo rectángulo mide {c} y un cateto, {b}. ¿Cuánto mide el otro cateto?',
  }, {
    c: 'The legs of a right-angled triangle are {a} and {b}. How long is the hypotenuse?',
    a: 'The hypotenuse of a right-angled triangle is {c} and one leg is {b}. How long is the other leg?',
  }),
  // ── La circunferencia y el círculo (U8-1C-11, U8-2C-11, U8-5A-01), con π ≈ 3,14 ──
  C_('rueda-bici', { diametro: { unidad: 'cm', rango: [50, 70, 2] } }, {
    longitud: 'La rueda de una bici mide {diametro} de diámetro. ¿Cuántos centímetros avanza la bici en una vuelta de la rueda? (Usa π ≈ 3,14).',
    radio: 'La rueda de una bici mide {diametro} de diámetro. ¿Cuánto mide su radio?',
  }, {
    longitud: 'A bike wheel has a diameter of {diametro}. How many centimetres does the bike move forward in one turn of the wheel? (Use π ≈ 3.14.)',
    radio: 'A bike wheel has a diameter of {diametro}. What is its radius?',
  }),
  C_('pizza', { diametro: { unidad: 'cm', rango: [20, 50, 2] } }, {
    area: 'Una pizza redonda mide {diametro} de diámetro. ¿Cuántos centímetros cuadrados de pizza hay? (Usa π ≈ 3,14).',
    longitud: 'Una pizza redonda mide {diametro} de diámetro. ¿Cuánto mide su borde? (Usa π ≈ 3,14).',
  }, {
    area: 'A round pizza has a diameter of {diametro}. How many square centimetres of pizza are there? (Use π ≈ 3.14.)',
    longitud: 'A round pizza has a diameter of {diametro}. How long is its crust (borde)? (Use π ≈ 3.14.)',
  }),
  C_('rotonda', { diametro: { unidad: 'm', rango: [20, 60, 2] } }, {
    longitud: 'Una rotonda mide {diametro} de diámetro. ¿Cuántos metros recorre un coche que le da una vuelta pegado al borde? (Usa π ≈ 3,14).',
    area: 'Una rotonda mide {diametro} de diámetro. ¿Cuántos metros cuadrados de césped caben dentro? (Usa π ≈ 3,14).',
  }, {
    longitud: 'A roundabout (rotonda) has a diameter of {diametro}. How many metres does a car travel going once round right next to its edge? (Use π ≈ 3.14.)',
    area: 'A roundabout (rotonda) has a diameter of {diametro}. How many square metres of grass fit inside it? (Use π ≈ 3.14.)',
  }),
]);

/** El contexto con ese id (lanza si no existe). */
export function contexto(id) {
  const c = CONTEXTOS.find(x => x.id === id);
  exige(c, 'contexto', `No hay contexto ${id}`);
  return c;
}

const dentro = (v, par) => !par || (cmp(v, par[0]) >= 0 && cmp(v, par[1]) <= 0);
/** Las ternas del acta que caben en la cota de un contexto de Pitágoras ([a, b, c], a < b). */
export function ternasDe(ctx) {
  exige(ctx.figura === 'pitagoras', 'contexto', `${ctx.id} no es de Pitágoras`);
  const k = ctx.cota;
  return TERNAS.filter(([a, b, c]) => dentro(c, k.c) && dentro(a, k.menor) && dentro(b, k.mayor) && dentro(a, k.catetos) && dentro(b, k.catetos)
    && (!k.razonMax || cmp(a.dividir(b), fx(k.razonMax[0]).dividir(fx(k.razonMax[1]))) <= 0));
}

const valorDe = (d, k) => (d[k] instanceof Cantidad ? d[k].valor : fx(d[k]));
/** ¿Están los datos dentro de su cota y son exactos (y la figura existe)? Es lo que afirman los tests. */
export function dentroDeCota(ctx, datos) {
  if (ctx.figura === 'pitagoras') {
    const r = ctx.roles;
    const [x, y] = r.catetos ?? [r.menor, r.mayor];
    const a = valorDe(datos, x), b = valorDe(datos, y), c = valorDe(datos, r.c);
    if (!esTerna(a, b, c) || !sq(a).sumar(sq(b)).equals(sq(c))) return false;
    if (r.menor && cmp(a, b) >= 0) return false;
    const [m, M] = [minF([a, b]), maxF([a, b])];
    return ternasDe(ctx).some(t => t[0].equals(m) && t[1].equals(M) && t[2].equals(c));
  }
  for (const [k, spec] of Object.entries(ctx.datos)) {
    if (!(datos[k] instanceof Cantidad) || datos[k].valor.num <= 0) return false;
    if (spec.lista && !spec.lista.some(v => igual(v, datos[k].valor))) return false;
    if (spec.rango && !dentro(datos[k].valor, spec.rango)) return false;
  }
  if (ctx.cuadrado && datos.altura && !datos.base.valor.equals(datos.altura.valor)) return false;
  // Un rectángulo de contexto, de 1 : 4 como mucho (más estirado no parece una habitación ni un huerto).
  if (ctx.figura === 'rectangulo' && cmp(maxF([datos.base.valor, datos.altura.valor]), minF([datos.base.valor, datos.altura.valor]).multiplicar(4)) > 0) return false;
  if ((ctx.distintos ?? []).some(([p, q]) => datos[p] && datos[q] && datos[p].valor.equals(datos[q].valor))) return false;
  return true;
}

function sortear(spec, rng) {
  if (spec.lista) return fx(rng.elegir(spec.lista));
  const [min, max, paso] = spec.rango.map(fx);
  const n = max.restar(min).dividir(paso).simplificar();
  return min.sumar(paso.multiplicar(rng.entero(0, Math.floor(n.num / n.den)))).simplificar();
}

/** Datos al azar de un contexto, dentro de su cota y exactos: { clave: Cantidad, …, nombres }. */
export function generarDatos(ctx, rng, { intentos = 2000 } = {}) {
  for (let i = 0; i < intentos; i++) {
    const d = {};
    if (ctx.figura === 'pitagoras') {
      const ts = ternasDe(ctx);
      exige(ts.length >= 3, 'sin-ternas', `el contexto ${ctx.id} tiene menos de tres ternas en su cota`);
      const [a, b, c] = rng.elegir(ts);
      const r = ctx.roles;
      const [x, y] = r.catetos ? rng.barajar(r.catetos) : [r.menor, r.mayor];
      Object.assign(d, { [x]: Q(a, ctx.unidad), [y]: Q(b, ctx.unidad), [r.c]: Q(c, ctx.unidad) });
    } else {
      for (const [k, spec] of Object.entries(ctx.datos)) d[k] = Q(sortear(spec, rng), spec.unidad);
      if (ctx.cuadrado) d.altura = d.base;
    }
    if (dentroDeCota(ctx, d)) {
      if (ctx.personajes) d.nombres = rng.barajar(NOMBRES).slice(0, ctx.personajes);
      return d;
    }
  }
  throw new ErrorGeometria('sin-datos', `El contexto ${ctx.id} no da datos dentro de su cota`);
}

/** El enunciado con sus datos, en el idioma pedido; `pregunta` elige la plantilla (la primera, si no se dice). */
export function enunciado(ctx, datos, idioma = 'es', pregunta = null) {
  const plantillas = ctx[idioma];
  const p = plantillas[pregunta ?? Object.keys(plantillas)[0]];
  exige(p, 'pregunta', `El contexto ${ctx.id} no tiene la pregunta ${pregunta}`);
  return p.replace(/\{(\w+)\}/g, (_, k) => {
    const n = /^n(\d)$/.exec(k);
    if (n) return datos.nombres[Number(n[1]) - 1];
    exige(datos[k], 'dato', `Falta el dato ${k} en ${ctx.id}`);
    const c = datos[k];
    return c.unidad === '€' ? (idioma === 'en' ? `€${numeroATexto(c.valor, 'en', { cifras: 2 })}` : `${numeroATexto(c.valor, 'es', { cifras: 2 })}${NBSP}€`) : medidaTexto(c.valor, c.unidad, idioma);
  });
}
