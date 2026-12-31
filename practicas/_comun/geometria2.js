// Geometría plana de 2.º para las prácticas del tema GEO (reparto P2E, tarea 10): lo que no está en `geometria.js`
// de 1.º (que se importa y no se toca), con las comprobaciones exactas, el paso a paso de cada cuenta, las figuras en
// SVG generadas desde los datos del ítem, los errores típicos (de donde salen los distractores), la huella de un caso
// y el banco de contextos con la cota de cada uno. La usan `2e-pitagoras` (39), `2e-areas` (40), `2e-semejanza` (41),
// `2e-angulos-y-triangulos` (62), `2e-medir-y-localizar` (63) y `2e-movimientos` (64, solo `ejesDeSimetria`, que es
// el de 1.º, y el mapa). Probado en `tests/practicas-geometria2.test.js`.
//
// Puro, como `geometria.js`: sin DOM ni red (las figuras se devuelven como cadena SVG). Dos capas que no se mezclan:
// LOS DATOS (enteros o `Fraccion`), con los que se calcula y se compara todo, y EL DIBUJO (coma flotante), que solo
// sirve para pintar. Nada de `Math.sqrt` para decidir: las raíces se redondean con enteros (BigInt). π ≈ 3,14 (`PI`
// de geometria.js), como en 1.º y en las infografías de 2.º. Toda cuenta devuelve { resultado, pasos, … }, con
// `pasos` una lista de líneas { es, en } (una operación por línea) para el feedback y el «No lo sé», como en
// `proporcion.js`.
//
// ─── Reexportado de geometria.js (1.º) ─────────────────────────────────────────
//
//   exacto, PI, raizExacta, ErrorGeometria, existeTriangulo, esRectangulo, esTerna, TERNAS, medidaTexto,
//   rotuloAngulo, nombrePoligono, ejesDeSimetria, poligonoRegular (la figura con lado y apotema), areaPoligono,
//   NOMBRES (inventados). Las unidades de longitud y superficie (también hectáreas) y sus errores están en
//   `proporcion.js` (`cambiarUnidad`) y en `geometria.js` (ERRORES_TIPICOS de unidades): no se repiten aquí.
//
// ─── Raíces no exactas y Pitágoras (GEO-07 a GEO-10) ───────────────────────────
//
//   raizAproximada(q, cifras = 1) → { radicando, cifras, valor (redondeado a `cifras` decimales, la mitad hacia
//     arriba), truncada, entre: [n, n + 1] (enteros consecutivos), raiz (la exacta o null), exacta, aproximada }.
//     El redondeo se decide con enteros: (2k − 1)² ≤ 4·s²·q < (2k + 1)², s = 10^cifras.
//   decimales(x) → cuántas cifras decimales tiene (null si no es decimal exacto o tiene más de 12).
//   valorarAproximacion(respuesta, q, cifras) → 'exacta' (respuesta² = q) | 'redondeo' | 'mas-cifras' (bien
//     redondeada, con más decimales de los pedidos) | 'truncada' | 'menos-cifras' | 'sin-raiz' (dio q) | 'mal'.
//     ACEPTABLES = ['exacta', 'redondeo', 'mas-cifras']: lo que una práctica no puede dar por malo (regla de oro).
//   leerRaiz('√52') → Fraccion 52 (también '√(52)', 'raíz de 52', 'sqrt 52', 'root 52'; null si no es eso): quien
//     escribe √52 ha dado la respuesta exacta, más precisa que 7,2.
//   pitagoras({ a, b, c, incognita, cifras = 1, unidad }) (a y b catetos, c hipotenusa; la incógnita, la que falta)
//     → { resultado: Cantidad (exacto si sale exacto con ≤ `cifras` decimales; si no, redondeado), cuadrado (x²),
//     exacta, aproximada, raiz, pasos }. Lanza 'hipotenusa-menor' si la hipotenusa no es el mayor.
//   pitagorasEnFigura(tipo, datos, { cifras, unidad }) → lo mismo y { tipo, triangulo: { catetos, hipotenusa },
//     pasosPrevios, redondeoIntermedio, ambiguo }. Tipos: 'diagonal-rectangulo' { base, altura }, 'altura-rectangulo'
//     { diagonal, base }, 'diagonal-cuadrado' { lado }, 'altura-isosceles' { base, lado }, 'lado-isosceles' { base,
//     altura }, 'altura-equilatero' { lado }, 'lado-rombo' { D, d }, 'diagonal-rombo' { lado, D } (da la d entera),
//     'apotema-hexagono' { lado }, 'apotema-regular' { radio, lado }, 'altura-trapecio' { B, b, lado } (isósceles).
//     OJO (regla de oro): `ambiguo` es true cuando redondear la mitad y después doblar da otra cosa que redondear al
//     final (diagonal del rombo): esos casos no se preguntan, o se aceptan los dos.
//   TIPOS_FIGURA_PITAGORAS: la lista de tipos.
//
// ─── Polígonos: ángulos, regulares y desigualdad triangular (GEO-03, GEO-05, GEO-12) ──
//
//   sumaAngulos(n) = 180 · (n − 2); anguloInterior(n), anguloCentral(n) (= el exterior) → Fraccion (entero para
//   n = 3, 4, 5, 6, 8, 9, 10, 12); ladosDesdeInterior(g), ladosDesdeSuma(s) → n o null. Cada uno con { resultado,
//   pasos } en `angulosPoligono(n)`. N_ANGULO_ENTERO.
//   apotemaRegular(n, lado, cifras = 2) → { resultado: Fraccion, exacta, metodo: 'mitad' (cuadrado) | 'pitagoras'
//     (triángulo y hexágono, exacto con enteros) | 'trigonometria' (los demás: coma flotante, y lanza si cae a
//     menos de 10⁻⁶ de la mitad: un dato, no una comprobación) }. apotemaCoherente(n, lado, apotema) (±1,5 %).
//   areaRegular({ n, lado, apotema, unidad }) → { resultado, perimetro, pasos } (P · a : 2).
//   trio(a, b, c) → { tipo: 'triangulo' | 'degenerado' | 'imposible', mayor, sumaOtros, pasos }. Degenerado
//   (a + b = c) NO es triángulo.
//
// ─── Congruencia: qué datos determinan un triángulo (GEO-06) ───────────────────
//
//   determinaTriangulo({ a, b, c, A, B, C }) (lados y ángulos en grados; el ángulo A está enfrente del lado a;
//   los que falten, sin poner) → { determina, criterio: 'LLL' | 'LAL' | 'ALA' | 'AAL' | 'LLA' | 'AAA' | null,
//   existe, motivo, dudoso }. AAL determina (el tercer ángulo sale de 180°: es ALA); AAA no (semejantes, no
//   iguales); LLA determina solo si el lado opuesto al ángulo es el mayor de los dos (o el ángulo es recto u obtuso
//   y existe): OJO (regla de oro), un LLA que determina no puede ser la opción falsa de «¿determina?».
//   CRITERIOS[c] = { es, en } (LLL = SSS, LAL = SAS, ALA = ASA). sonIguales(lados1, lados2) (exacto, en cualquier
//   orden).
//
// ─── Círculo, arco, sector y corona (GEO-13) ───────────────────────────────────
//
//   areaCirculo(r, unidad), longitudCirc(r, unidad), longitudArco(r, grados, unidad), areaSector(r, grados, unidad),
//   perimetroSector(r, grados, unidad) (el arco y los dos radios), areaCorona(R, r, unidad),
//   areaSemicirculo(r, unidad) → { resultado: Cantidad exacta con π = 3,14, pasos }. Los grados, enteros de 1 a 359.
//   Para pedir el resultado sin redondear, que tenga pocas cifras: esExacta(resultado, 2) de proporcion.js.
//
// ─── Figuras compuestas (GEO-14) ───────────────────────────────────────────────
//
//   PLANTILLAS[id] = { id, nombre: { es, en }, params, modos, perimetro (false si la pregunta es ambigua) }:
//     'L' { W, H, w, h }        rectángulo W × H sin la esquina de arriba a la derecha (w × h)
//     'U' { W, H, a, b }        rectángulo W × H con una muesca centrada arriba (a de ancho, b de hondo)
//     'casa' { W, H, t, s }     rectángulo W × H con un tejado isósceles de altura t y lado s (s exacto: terna)
//     'ventana' { W, H }        rectángulo W × H con un semicírculo de diámetro W encima
//     'pista' { L, D }          rectángulo L × D con un semicírculo de diámetro D a cada lado
//     'marco' { W, H, w, h }    rectángulo W × H con un hueco centrado w × h (sin perímetro: ¿con el borde de dentro?)
//     'agujero' { W, H, r }     rectángulo W × H con un círculo de radio r quitado en medio (sin perímetro)
//     'bocado' { W, H, r }      rectángulo W × H sin un cuarto de círculo de radio r en la esquina de arriba a la derecha
//     'flecha' { L, h, B, t, s }  rectángulo L × h con un triángulo isósceles de base B y altura t (lado s exacto)
//   compuesta(plantilla, params, { unidad }) → { plantilla, params, area, perimetro (null si no se pregunta),
//     piezas: { sumar, restar } (las que tiene; cada pieza { forma, datos, signo, area }), cortes: { sumar, restar }
//     (las líneas de la descomposición, con su longitud), pasos: { sumar, restar, perimetro }, contorno, huecos }.
//   El área sale de las piezas; el perímetro, de recorrer el contorno (otro camino: los tests los cruzan).
//
// ─── Semejanza y Tales (GEO-19 a GEO-23) ───────────────────────────────────────
//
//   razonSemejanza(original, copia) → k (Fraccion, copia : original) o null si las listas de lados (en orden de
//   lados homólogos) no son proporcionales. sonSemejantes(l1, l2, { enOrden }) (los triángulos, en cualquier orden).
//   ladoQueFalta(original, copia) (un null en una de las dos) → { resultado, k, pasos }.
//   tales(a1, a2, b1, b2) (uno null: a1/a2 = b1/b2) → { resultado, pasos }.
//   talesTriangulo({ ladoPeq, ladoGrande, otroPeq, otroGrande, tramo }) (posición de Tales: B' en AB y C' en AC con
//   B'C' paralelo a BC; uno null; `tramo` = B'B en lugar de ladoGrande, que entonces es ladoPeq + tramo) →
//   { resultado, k, pasos }.
//   perimetroSemejante(P, k), areaSemejante(A, k) → { resultado, pasos } (k para perímetros, k² para áreas).
//   escalaPlano(medida, escala, { sentido: 'a-real' | 'a-plano', unidad }) → { resultado, pasos }.
//
// ─── Mapa con cuadrícula (GEO-29) ──────────────────────────────────────────────
//
//   nombreCasilla(col, fila) → 'B4' (col 0 = A, fila 1 arriba, como en los planos de calles); leerCasilla('b4') →
//   { col, fila } o null; recorrido(desde, hasta) → [{ dir: 'norte' | 'sur' | 'este' | 'oeste', casillas }] (primero
//   de este a oeste, después de norte a sur; el norte, arriba); recorridoATexto(r, idioma); aplicarRecorrido(desde, r).
//   MAX_MAPA = [6, 7] (con 6 columnas como mucho, cada casilla mide 44 px o más a 375 px).
//
// ─── Figuras (SVG) ─────────────────────────────────────────────────────────────
//
//   Como en geometria.js: cada función valida sus datos (lanza ErrorGeometria si la figura no existe o si lo
//   rotulado no coincide con lo dibujado) y devuelve { svg, alt, alts: { es, en }, datos, puntos, rotulos, viewBox,
//   escala }. Rótulos de LETRA (15) unidades del viewBox; el dibujo cabe en 260 × 200 más los rótulos, así que a
//   375 px se leen a 12 px o más (`letraPx(r)` lo mide). `alt` describe lo que se ve y nunca la respuesta: con
//   `oculto: ['…']` lanza si el texto alternativo dice alguna de esas cadenas; con `alt: { es, en }` se pone otro.
//   Un rótulo vale true (la medida con su unidad), un texto ('x', '?') o null (nada). Opciones comunes: idioma,
//   unidad, anchoMax (px), giro (grados).
//     trianguloPitagoras({ a, b, c, incognita, rotulos, cifras })    catetos a (horizontal) y b; rotula ≈ si no es exacto
//     figuraPitagoras({ tipo, …datos, incognita, rotulos })         la figura con el triángulo rectángulo sombreado
//     circular({ tipo: 'sector' | 'arco' | 'corona' | 'semicirculo', radio, grados, R, r, rotulos })
//     figuraCompuesta({ plantilla, …params, rotulos, descomposicion: null | 'sumar' | 'restar' })
//     semejantes({ forma: 'triangulo' | 'rectangulo' | 'poligono', lados | base, altura | vertices, k, giro, reflejo,
//                  rotulos: { original, copia }, letras })
//     talesRectas({ a1, a2, b1, b2, rotulos })                     dos rectas cortadas por tres paralelas
//     talesTriangulos({ ladoPeq, ladoGrande, otroPeq, otroGrande, basePeq, baseGrande, rotulos })
//     sombras({ h1, s1, h2, s2, objetos: [ref, objeto], rotulos })    dos objetos y sus sombras al sol
//     trianguloDatos({ a, b, c, A, B, C, marcar })                  el triángulo con los datos que se dan marcados
//     mapa({ columnas, filas, lugares: [{ nombre, col, fila, letra }], camino, idioma })  → también `casillas`
//                                                                   (la caja de cada casilla, para tocarla)
//
// ─── Errores típicos, distractores, huella y contextos ─────────────────────────
//
//   ERRORES_TIPICOS[id] = { fn, devuelve, ejemplo, nombre: { es, en } } (el id vale como `error` de api.responder).
//   `fn`, con los datos del ítem, da la respuesta equivocada o null si da lo mismo que la buena o no se aplica.
//   distractores([[id, …args], …], correcta) → [{ valor, error }] sin null, sin lo que valga lo mismo que la
//   correcta (por valor y dimensión: mismoValor de proporcion.js) y sin dos iguales. NO_ES_ERROR.
//   huella(s), normalizarCaso(tipo, datos), huellaCaso(tipo, datos) (Pitágoras, como en geometria.js: qué se sabe;
//   las compuestas, por plantilla y medidas; un rectángulo W × H y H × W, el mismo caso donde da igual).
//   CONTEXTOS (cada uno con `familia`: 'pitagoras' | 'semejanza' | 'compuesta', y su cota escrita), contexto(id),
//   contextosDe(familia), generarCaso(ctx, rng, { pregunta }) → { contexto, pregunta, datos, incognita, resultado,
//   … }, dentroDeCota(ctx, caso) (por otro camino que el generador), enunciado(ctx, caso, idioma).

import { Fraccion } from './fracciones.js';
import { Cantidad, mismoValor, numeroATexto, huella as huellaFnv, NBSP } from './proporcion.js';
import {
  exacto, PI, raizExacta, ErrorGeometria, existeTriangulo, esRectangulo, esTerna, TERNAS, medidaTexto, rotuloAngulo,
  nombrePoligono, ejesDeSimetria, poligonoRegular, areaPoligono, NOMBRES, normalizarCaso as normalizarCaso1,
} from './geometria.js';

export {
  exacto, PI, raizExacta, ErrorGeometria, existeTriangulo, esRectangulo, esTerna, TERNAS, medidaTexto, rotuloAngulo,
  nombrePoligono, ejesDeSimetria, poligonoRegular, areaPoligono, NOMBRES,
};

const exige = (cond, codigo, mensaje) => { if (!cond) throw new ErrorGeometria(codigo, mensaje); };

// ─── Números exactos ───────────────────────────────────────────────────────────

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const CERO = F(0);
const fx = x => exacto(x);
const cmp = (a, b) => { const x = fx(a), y = fx(b); return Math.sign(x.num * y.den - y.num * x.den); };
const igual = (a, b) => cmp(a, b) === 0;
const mul = (...xs) => xs.map(fx).reduce((s, x) => s.multiplicar(x).simplificar());
const add = (...xs) => xs.map(fx).reduce((s, x) => s.sumar(x).simplificar());
const sub = (a, b) => fx(a).restar(fx(b)).simplificar();
const div = (a, b) => fx(a).dividir(fx(b)).simplificar();
const sq = x => mul(x, x);
const flo = x => { const f = fx(x); return f.num / f.den; };
const pos = x => fx(x).num > 0;
const Q = (v, u = null) => new Cantidad(fx(v), u ?? null);
const cuad = u => (u ? (u.endsWith('²') ? u : `${u}²`) : null);
const txt = (es, en) => ({ es, en });
const MENOS = '−';
const n2t = (x, i) => numeroATexto(fx(x), i);
const m2t = (x, u, i) => medidaTexto(fx(x), u, i);
const linea = (f) => txt(f('es'), f('en'));

/** Raíz entera por defecto de un BigInt no negativo (Newton desde una semilla de coma flotante, corregida con enteros). */
function isqrt(n) {
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) break; x = y; }
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
}

/** Cuántas cifras decimales tiene x (0 si es entero), o null si no es decimal exacto (o pasa de 12). */
export function decimales(x) {
  const f = fx(x);
  for (let c = 0; c <= 12; c++) if (f.multiplicar(10 ** c).simplificar().esEntera()) return c;
  return null;
}

/** La raíz cuadrada de q redondeada a `cifras` decimales (la mitad hacia arriba), decidida con enteros. */
export function raizAproximada(q, cifras = 1) {
  const f = fx(q);
  exige(f.num >= 0, 'negativo', 'raíz de un número negativo');
  exige(Number.isInteger(cifras) && cifras >= 0 && cifras <= 4, 'cifras', 'de 0 a 4 cifras decimales');
  const s = 10n ** BigInt(cifras), n = BigInt(f.num), d = BigInt(f.den);
  const t = isqrt((4n * s * s * n) / d);   // ⌊2·s·√q⌋
  const k = (t + 1n) / 2n;                  // ⌊s·√q + 1/2⌋
  const tr = isqrt((s * s * n) / d);        // ⌊s·√q⌋
  const e = Number(isqrt(n / d));           // ⌊√q⌋
  const raiz = raizExacta(f);
  const valor = F(Number(k), Number(s));
  const corta = raiz !== null && decimales(raiz) !== null && decimales(raiz) <= cifras;
  return { radicando: f, cifras, valor, truncada: F(Number(tr), Number(s)), entre: [e, e + 1], raiz, exacta: raiz !== null, aproximada: !corta };
}

export const ACEPTABLES = Object.freeze(['exacta', 'redondeo', 'mas-cifras']);

/** Cómo es la respuesta `respuesta` a «√q con `cifras` decimales» (ver la cabecera). */
export function valorarAproximacion(respuesta, q, cifras = 1) {
  const r = fx(respuesta), info = raizAproximada(q, cifras);
  if (r.num >= 0 && sq(r).equals(info.radicando)) return 'exacta';
  if (r.equals(info.valor)) return 'redondeo';
  const dr = decimales(r);
  for (let c = cifras + 1; c <= cifras + 3; c++) if (dr === c && r.equals(raizAproximada(q, c).valor)) return 'mas-cifras';
  if (r.equals(info.truncada)) return 'truncada';
  if (cifras > 0 && r.equals(raizAproximada(q, cifras - 1).valor)) return 'menos-cifras';
  if (r.equals(info.radicando)) return 'sin-raiz';
  return 'mal';
}

/** El radicando de lo que teclea el alumno si es una raíz: '√52', '√(52)', 'raíz de 52', 'sqrt(52)'; si no, null. */
export function leerRaiz(texto) {
  const s = String(texto ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const m = /^(?:√|raiz de |raíz de |raiz |raíz |sqrt|root|square root of )\s*\(?\s*([0-9]+(?:[.,][0-9]+)?)\s*\)?$/.exec(s);
  if (!m) return null;
  try { return fx(m[1]); } catch { return null; }
}

/** El teorema de Pitágoras con los números del ítem (ver la cabecera). */
export function pitagoras({ a = null, b = null, c = null, incognita = null, cifras = 1, unidad = null } = {}) {
  const dat = { a, b, c };
  const inc = incognita ?? (c === null ? 'c' : a === null ? 'a' : b === null ? 'b' : null);
  exige(['a', 'b', 'c'].includes(inc), 'incognita', 'la incógnita: a, b o c');
  for (const k of ['a', 'b', 'c']) if (k !== inc) exige(dat[k] !== null && dat[k] !== undefined && pos(dat[k]), 'dato', `falta el lado ${k} o no es positivo`);
  let cuadrado, x, y, pasos;
  const u = unidad;
  if (inc === 'c') {
    [x, y] = [fx(a), fx(b)];
    cuadrado = add(sq(x), sq(y));
    pasos = [linea(i => `x² = ${n2t(x, i)}² + ${n2t(y, i)}²`), linea(i => `x² = ${n2t(sq(x), i)} + ${n2t(sq(y), i)} = ${n2t(cuadrado, i)}`)];
  } else {
    const otro = inc === 'a' ? 'b' : 'a';
    [x, y] = [fx(c), fx(dat[otro])];
    exige(cmp(x, y) > 0, 'hipotenusa-menor', 'la hipotenusa tiene que ser el lado mayor');
    cuadrado = sub(sq(x), sq(y));
    pasos = [linea(i => `x² = ${n2t(x, i)}² ${MENOS} ${n2t(y, i)}²`), linea(i => `x² = ${n2t(sq(x), i)} ${MENOS} ${n2t(sq(y), i)} = ${n2t(cuadrado, i)}`)];
  }
  const r = raizAproximada(cuadrado, cifras);
  const valor = r.aproximada ? r.valor : r.raiz;
  pasos.push(linea(i => `x = √${n2t(cuadrado, i)} ${r.aproximada ? '≈' : '='} ${m2t(valor, u, i)}`));
  return { incognita: inc, cuadrado, resultado: Q(valor, u), exacta: !r.aproximada, aproximada: r.aproximada, raiz: r, pasos };
}

const TIPOS_PF = {
  'diagonal-rectangulo': { datos: ['base', 'altura'], f: d => ({ a: d.base, b: d.altura, inc: 'c' }) },
  'altura-rectangulo': { datos: ['diagonal', 'base'], f: d => ({ c: d.diagonal, b: d.base, inc: 'a' }) },
  'diagonal-cuadrado': { datos: ['lado'], f: d => ({ a: d.lado, b: d.lado, inc: 'c' }) },
  'altura-isosceles': { datos: ['base', 'lado'], f: d => ({ c: d.lado, b: div(d.base, 2), inc: 'a', mitad: ['base', d.base] }) },
  'lado-isosceles': { datos: ['base', 'altura'], f: d => ({ a: div(d.base, 2), b: d.altura, inc: 'c', mitad: ['base', d.base] }) },
  'altura-equilatero': { datos: ['lado'], f: d => ({ c: d.lado, b: div(d.lado, 2), inc: 'a', mitad: ['lado', d.lado] }) },
  'lado-rombo': { datos: ['D', 'd'], f: d => ({ a: div(d.D, 2), b: div(d.d, 2), inc: 'c', mitad: ['D', d.D], mitad2: ['d', d.d] }) },
  'diagonal-rombo': { datos: ['lado', 'D'], f: d => ({ c: d.lado, b: div(d.D, 2), inc: 'a', mitad: ['D', d.D], doble: true }) },
  'apotema-hexagono': { datos: ['lado'], f: d => ({ c: d.lado, b: div(d.lado, 2), inc: 'a', mitad: ['lado', d.lado], radio: true }) },
  'apotema-regular': { datos: ['radio', 'lado'], f: d => ({ c: d.radio, b: div(d.lado, 2), inc: 'a', mitad: ['lado', d.lado] }) },
  'altura-trapecio': { datos: ['B', 'b', 'lado'], f: d => ({ c: d.lado, b: div(sub(d.B, d.b), 2), inc: 'a', resta: [d.B, d.b] }) },
};
export const TIPOS_FIGURA_PITAGORAS = Object.freeze(Object.keys(TIPOS_PF));

const NOMBRE_DATO = {
  base: txt('la base', 'the base'), lado: txt('el lado', 'the side'), D: txt('la diagonal mayor', 'the long diagonal'), d: txt('la diagonal menor', 'the short diagonal'),
};

/** Pitágoras dentro de una figura (ver la cabecera). */
export function pitagorasEnFigura(tipo, datos, { cifras = 1, unidad = null } = {}) {
  const t = TIPOS_PF[tipo];
  exige(t, 'tipo', `figura de Pitágoras «${tipo}»`);
  for (const k of t.datos) exige(datos[k] !== undefined && datos[k] !== null && pos(datos[k]), 'dato', `falta ${k}`);
  const p = t.f(datos);
  const u = unidad;
  const pasosPrevios = [];
  for (const m of [p.mitad, p.mitad2].filter(Boolean)) pasosPrevios.push(linea(i => `${n2t(m[1], i)} : 2 = ${m2t(div(m[1], 2), u, i)} (${i === 'es' ? 'la mitad de' : 'half of'} ${NOMBRE_DATO[m[0]][i]})`));
  if (p.radio) pasosPrevios.push(linea(i => (i === 'es' ? `En el hexágono regular, el radio mide lo mismo que el lado: ${m2t(datos.lado, u, i)}` : `In a regular hexagon the radius is as long as the side: ${m2t(datos.lado, u, i)}`)));
  if (p.resta) pasosPrevios.push(linea(i => `(${n2t(p.resta[0], i)} ${MENOS} ${n2t(p.resta[1], i)}) : 2 = ${m2t(p.b, u, i)}`));
  const base = pitagoras({ a: p.a ?? null, b: p.b ?? null, c: p.c ?? null, incognita: p.inc, cifras, unidad: u });
  let out = { ...base, tipo, pasosPrevios, redondeoIntermedio: null, ambiguo: false };
  out.triangulo = p.inc === 'c' ? { catetos: [fx(p.a), fx(p.b)], hipotenusa: null } : { catetos: [null, fx(p.b)], hipotenusa: fx(p.c) };
  if (p.doble) {
    // La diagonal entera: √(4·x²), redondeada al final. Si el alumno redondea la mitad y la dobla, puede dar otra cosa.
    const q4 = mul(base.cuadrado, 4);
    const r = raizAproximada(q4, cifras);
    const valor = r.aproximada ? r.valor : r.raiz;
    const intermedio = mul(base.raiz.aproximada ? base.raiz.valor : base.raiz.raiz, 2);
    out = { ...out, cuadrado: q4, resultado: Q(valor, u), exacta: !r.aproximada, aproximada: r.aproximada, raiz: r,
      redondeoIntermedio: Q(intermedio, u), ambiguo: !intermedio.equals(valor),
      pasos: [...base.pasos.slice(0, 2), linea(i => `${i === 'es' ? 'media diagonal' : 'half the diagonal'} = √${n2t(base.cuadrado, i)}`),
        linea(i => `d = 2 · √${n2t(base.cuadrado, i)} = √${n2t(q4, i)} ${r.aproximada ? '≈' : '='} ${m2t(valor, u, i)}`)] };
  }
  return out;
}

// ─── Polígonos: ángulos ────────────────────────────────────────────────────────

const exigeN = n => exige(Number.isInteger(n) && n >= 3 && n <= 20, 'n', 'de 3 a 20 lados');
export const sumaAngulos = n => { exigeN(n); return 180 * (n - 2); };
export const anguloInterior = n => { exigeN(n); return F(180 * (n - 2), n); };
export const anguloCentral = n => { exigeN(n); return F(360, n); };
/** Los n de 3 a 12 con el ángulo interior (y el central) en grados enteros. */
export const N_ANGULO_ENTERO = Object.freeze([3, 4, 5, 6, 8, 9, 10, 12]);
/** El número de lados del polígono regular con ese ángulo interior, o null. */
export function ladosDesdeInterior(g) {
  const e = sub(180, g);
  if (e.num <= 0) return null;
  const n = div(360, e);
  return n.esEntera() && n.num >= 3 ? n.num : null;
}
/** El número de lados del polígono cuyos ángulos suman s, o null. */
export function ladosDesdeSuma(s) {
  const n = add(div(s, 180), 2);
  return n.esEntera() && n.num >= 3 ? n.num : null;
}
/** Suma, interior y central de un polígono de n lados, con sus pasos. */
export function angulosPoligono(n) {
  const S = sumaAngulos(n), I = anguloInterior(n), C = anguloCentral(n);
  return {
    suma: { resultado: S, pasos: [linea(i => `180° · (${n} ${MENOS} 2) = 180° · ${n - 2} = ${S}°`)] },
    interior: { resultado: I, pasos: [linea(i => `180° · (${n} ${MENOS} 2) = ${S}°`), linea(i => `${S}° : ${n} = ${n2t(I, i)}°`)] },
    central: { resultado: C, pasos: [linea(i => `360° : ${n} = ${n2t(C, i)}°`)] },
  };
}

// ─── Polígonos regulares: apotema y área ───────────────────────────────────────

/** La apotema de un polígono regular de lado `lado` (ver la cabecera). */
export function apotemaRegular(n, lado, cifras = 2) {
  exige(Number.isInteger(n) && n >= 3 && n <= 12, 'n', 'de 3 a 12 lados');
  const l = fx(lado);
  if (n === 4) return { resultado: div(l, 2), exacta: true, metodo: 'mitad' };
  if (n === 3 || n === 6) {
    // Triángulo: a² = l²/12. Hexágono: a² = l² − (l/2)² = 3·l²/4.
    const r = raizAproximada(n === 3 ? div(sq(l), 12) : mul(sq(l), F(3, 4)), cifras);
    return { resultado: r.aproximada ? r.valor : r.raiz, exacta: !r.aproximada, metodo: 'pitagoras' };
  }
  const a = flo(l) / (2 * Math.tan(Math.PI / n)), s = 10 ** cifras;
  const resto = a * s - Math.floor(a * s);
  exige(Math.abs(resto - 0.5) > 1e-6, 'redondeo', 'la apotema cae justo en la mitad: elige otro lado');
  return { resultado: F(Math.round(a * s), s), exacta: false, metodo: 'trigonometria' };
}
/** ¿Es `apotema` la de un n-ágono regular de lado `lado` (±1,5 %, la tolerancia de poligonoRegular de 1.º)? */
export function apotemaCoherente(n, lado, apotema) {
  const ideal = flo(lado) / (2 * Math.tan(Math.PI / n));
  return Math.abs(flo(apotema) - ideal) <= 0.015 * ideal;
}
/** Área de un polígono regular: perímetro por apotema entre dos. */
export function areaRegular({ n, lado, apotema, unidad = null }) {
  exige(Number.isInteger(n) && n >= 3 && n <= 12, 'n', 'de 3 a 12 lados');
  exige(apotemaCoherente(n, lado, apotema), 'apotema', `la apotema ${apotema} no es la de un polígono regular de ${n} lados de ${lado}`);
  const P = mul(n, lado), A = div(mul(P, apotema), 2), u = unidad;
  return {
    resultado: Q(A, cuad(u)), perimetro: Q(P, u),
    pasos: [linea(i => `P = ${n} · ${n2t(lado, i)} = ${m2t(P, u, i)}`), linea(i => `A = P · a : 2 = ${n2t(P, i)} · ${n2t(apotema, i)} : 2 = ${m2t(A, cuad(u), i)}`)],
  };
}

/** ¿Se puede construir el triángulo de lados a, b, c? El mayor contra la suma de los otros dos (exacto). */
export function trio(a, b, c) {
  const l = [a, b, c].map(fx);
  exige(l.every(x => x.num > 0), 'lado', 'lados positivos');
  const orden = [...l].sort(cmp);
  const mayor = orden[2], otros = add(orden[0], orden[1]), s = cmp(otros, mayor);
  const tipo = s > 0 ? 'triangulo' : s === 0 ? 'degenerado' : 'imposible';
  const rel = { triangulo: '>', degenerado: '=', imposible: '<' }[tipo];
  return {
    tipo, mayor, sumaOtros: otros,
    pasos: [linea(i => `${n2t(orden[0], i)} + ${n2t(orden[1], i)} = ${n2t(otros, i)} ${rel} ${n2t(mayor, i)}`),
      linea(i => (i === 'es'
        ? { triangulo: 'Los dos lados menores suman más que el mayor: se puede construir.', degenerado: 'Los dos menores suman justo el mayor: quedan tumbados sobre él y no hay triángulo.', imposible: 'Los dos menores suman menos que el mayor: no llegan a juntarse.' }[tipo]
        : { triangulo: 'The two shorter sides add up to more than the longest: it can be drawn.', degenerado: 'The two shorter sides add up to exactly the longest: they lie flat on it, so there is no triangle.', imposible: 'The two shorter sides add up to less than the longest: they cannot meet.' }[tipo]))],
  };
}

// ─── Congruencia ───────────────────────────────────────────────────────────────

export const CRITERIOS = Object.freeze({
  LLL: txt('tres lados (LLL)', 'three sides (SSS)'), LAL: txt('dos lados y el ángulo que forman (LAL)', 'two sides and the angle between them (SAS)'),
  ALA: txt('un lado y sus dos ángulos (ALA)', 'one side and the two angles on it (ASA)'), AAL: txt('un lado y dos ángulos (AAL)', 'one side and two angles (AAS)'),
  LLA: txt('dos lados y un ángulo que no forman', 'two sides and an angle not between them'), AAA: txt('tres ángulos', 'three angles'),
});
const OPUESTO = { a: 'A', b: 'B', c: 'C', A: 'a', B: 'b', C: 'c' };

/** ¿Determinan estos datos un triángulo? (ver la cabecera). */
export function determinaTriangulo(datos = {}) {
  const lados = ['a', 'b', 'c'].filter(k => datos[k] !== undefined && datos[k] !== null);
  const angs = ['A', 'B', 'C'].filter(k => datos[k] !== undefined && datos[k] !== null);
  lados.forEach(k => exige(pos(datos[k]), 'lado', 'lados positivos'));
  angs.forEach(k => exige(pos(datos[k]) && cmp(datos[k], 180) < 0, 'angulo', 'ángulos de más de 0° y menos de 180°'));
  const sumaA = angs.length ? add(...angs.map(k => datos[k])) : CERO;
  const res = (determina, criterio, existe, motivo, dudoso = false) => ({ determina, criterio, existe, motivo, dudoso });
  if (angs.length === 3 && !igual(sumaA, 180)) return res(false, null, false, 'angulos-no-suman-180');
  if (angs.length === 2 && cmp(sumaA, 180) >= 0) return res(false, null, false, 'angulos-suman-180-o-mas');
  if (lados.length === 3) {
    const t = trio(datos.a, datos.b, datos.c);
    return t.tipo === 'triangulo' ? res(true, 'LLL', true, 'tres-lados') : res(false, 'LLL', false, t.tipo);
  }
  if (angs.length >= 2 && lados.length >= 1) {
    // Con dos ángulos, el tercero sale de 180°: el lado tiene siempre sus dos ángulos.
    const l = lados[0], entre = ['A', 'B', 'C'].filter(k => k !== OPUESTO[l]).every(k => angs.includes(k));
    return res(true, entre ? 'ALA' : 'AAL', true, 'un-lado-y-dos-angulos');
  }
  if (angs.length === 3) return res(false, 'AAA', true, 'semejantes-no-iguales');
  if (lados.length === 2 && angs.length === 1) {
    const ang = angs[0];
    if (!lados.includes(OPUESTO[ang])) return res(true, 'LAL', true, 'angulo-entre-los-lados');
    // LLA: x enfrente del ángulo α, y el otro lado.
    const x = flo(datos[OPUESTO[ang]]), y = flo(datos[lados.find(k => k !== OPUESTO[ang])]), alfa = flo(datos[ang]);
    if (alfa >= 90) return x > y ? res(true, 'LLA', true, 'lla-un-solo-triangulo') : res(false, 'LLA', false, 'lla-ninguno');
    if (cmp(datos[OPUESTO[ang]], datos[lados.find(k => k !== OPUESTO[ang])]) >= 0) return res(true, 'LLA', true, 'lla-un-solo-triangulo');
    const h = y * Math.sin((alfa * Math.PI) / 180), dudoso = Math.abs(x - h) < 1e-6 * Math.max(1, h);
    if (x < h) return res(false, 'LLA', false, 'lla-ninguno', dudoso);
    if (dudoso) return res(true, 'LLA', true, 'lla-rectangulo', true);
    return res(false, 'LLA', true, 'lla-dos-triangulos');
  }
  return res(false, null, true, 'faltan-datos');
}
/** ¿Son iguales (congruentes) dos triángulos dados por sus tres lados, en cualquier orden? */
export function sonIguales(l1, l2) {
  const a = l1.map(fx).sort(cmp), b = l2.map(fx).sort(cmp);
  return a.length === 3 && b.length === 3 && a.every((x, i) => x.equals(b[i]));
}

// ─── Círculo, arco, sector y corona ────────────────────────────────────────────

const exigeGrados = g => exige(Number.isInteger(g) && g >= 1 && g <= 359, 'grados', 'grados enteros de 1 a 359');
const piT = i => (i === 'es' ? '3,14' : '3.14');
/** Área del círculo: π · r². */
export function areaCirculo(r, unidad = null) {
  const A = mul(PI, sq(r)), u = cuad(unidad);
  return { resultado: Q(A, u), pasos: [linea(i => `A = π · r² = ${piT(i)} · ${n2t(r, i)}² = ${m2t(A, u, i)}`)] };
}
/** Área del semicírculo: π · r² : 2. */
export function areaSemicirculo(r, unidad = null) {
  const A = div(mul(PI, sq(r)), 2), u = cuad(unidad);
  return { resultado: Q(A, u), pasos: [linea(i => `A = π · r² : 2 = ${piT(i)} · ${n2t(r, i)}² : 2 = ${m2t(A, u, i)}`)] };
}
/** Longitud de la circunferencia: 2 · π · r. */
export function longitudCirc(r, unidad = null) {
  const L = mul(2, PI, r);
  return { resultado: Q(L, unidad), pasos: [linea(i => `L = 2 · π · r = 2 · ${piT(i)} · ${n2t(r, i)} = ${m2t(L, unidad, i)}`)] };
}
/** Longitud de un arco de `grados` grados: 2 · π · r · g : 360. */
export function longitudArco(r, grados, unidad = null) {
  exigeGrados(grados);
  const L = div(mul(2, PI, r, grados), 360);
  return { resultado: Q(L, unidad), pasos: [linea(i => `L = 2 · π · r · ${grados} : 360 = 2 · ${piT(i)} · ${n2t(r, i)} · ${grados} : 360 = ${m2t(L, unidad, i)}`)] };
}
/** Área de un sector de `grados` grados: π · r² · g : 360. */
export function areaSector(r, grados, unidad = null) {
  exigeGrados(grados);
  const A = div(mul(PI, sq(r), grados), 360), u = cuad(unidad);
  return { resultado: Q(A, u), pasos: [linea(i => `A = π · r² · ${grados} : 360 = ${piT(i)} · ${n2t(r, i)}² · ${grados} : 360 = ${m2t(A, u, i)}`)] };
}
/** Perímetro de un sector: el arco y los dos radios. */
export function perimetroSector(r, grados, unidad = null) {
  const arco = longitudArco(r, grados, unidad), P = add(arco.resultado.valor, mul(2, r));
  return { resultado: Q(P, unidad), pasos: [...arco.pasos, linea(i => `P = ${n2t(arco.resultado.valor, i)} + 2 · ${n2t(r, i)} = ${m2t(P, unidad, i)}`)] };
}
/** Área de la corona circular: π · (R² − r²). */
export function areaCorona(R, r, unidad = null) {
  exige(cmp(R, r) > 0 && pos(r), 'corona', 'el radio de fuera, mayor que el de dentro');
  const A = mul(PI, sub(sq(R), sq(r))), u = cuad(unidad);
  return { resultado: Q(A, u), pasos: [linea(i => `A = π · (R² ${MENOS} r²) = ${piT(i)} · (${n2t(R, i)}² ${MENOS} ${n2t(r, i)}²) = ${piT(i)} · ${n2t(sub(sq(R), sq(r)), i)} = ${m2t(A, u, i)}`)] };
}

// ─── Figuras compuestas ────────────────────────────────────────────────────────

const P_ = (x, y) => [fx(x), fx(y)];
const seg = (de, a) => ({ t: 'seg', de, a });
const arco = (c, r, a1, a2) => ({ t: 'arco', c, r: fx(r), a1, a2 });
const poligonal = pts => pts.map((p, i) => seg(p, pts[(i + 1) % pts.length]));
const AREA_PIEZA = {
  rectangulo: d => mul(d.base, d.altura), triangulo: d => div(mul(d.base, d.altura), 2), semicirculo: d => div(mul(PI, sq(d.radio)), 2),
  circulo: d => mul(PI, sq(d.radio)), cuarto: d => div(mul(PI, sq(d.radio)), 4),
};
const NOMBRE_PIEZA = {
  rectangulo: txt('Rectángulo', 'Rectangle'), triangulo: txt('Triángulo', 'Triangle'), semicirculo: txt('Semicírculo', 'Semicircle'),
  circulo: txt('Círculo', 'Circle'), cuarto: txt('Cuarto de círculo', 'Quarter circle'),
};
const CUENTA_PIEZA = {
  rectangulo: (d, i) => `${n2t(d.base, i)} · ${n2t(d.altura, i)}`, triangulo: (d, i) => `${n2t(d.base, i)} · ${n2t(d.altura, i)} : 2`,
  semicirculo: (d, i) => `${piT(i)} · ${n2t(d.radio, i)}² : 2`, circulo: (d, i) => `${piT(i)} · ${n2t(d.radio, i)}²`, cuarto: (d, i) => `${piT(i)} · ${n2t(d.radio, i)}² : 4`,
};
const pieza = (forma, datos, signo = 1) => ({ forma, datos: Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, fx(v)])), signo, area: AREA_PIEZA[forma](datos) });

/**
 * Las plantillas. `contorno(p)` y `huecos(p)`: las aristas exactas (segmentos y arcos, en grados, de a1 a a2) que
 * recorren el borde; `sumar(p)` y `restar(p)`: las piezas; `cortes`: las líneas de la descomposición; `cotas`: dónde
 * va cada medida ([clave, de, a], el rótulo por fuera de la figura).
 */
export const PLANTILLAS = Object.freeze({
  L: {
    id: 'L', nombre: txt('figura en forma de L', 'L-shape'), params: ['W', 'H', 'w', 'h'], perimetro: true,
    valida: p => cmp(p.w, p.W) < 0 && cmp(p.h, p.H) < 0,
    contorno: ({ W, H, w, h }) => poligonal([P_(0, 0), P_(W, 0), P_(W, sub(H, h)), P_(sub(W, w), sub(H, h)), P_(sub(W, w), H), P_(0, H)]),
    sumar: ({ W, H, w, h }) => [pieza('rectangulo', { base: sub(W, w), altura: H }), pieza('rectangulo', { base: w, altura: sub(H, h) })],
    restar: ({ W, H, w, h }) => [pieza('rectangulo', { base: W, altura: H }), pieza('rectangulo', { base: w, altura: h }, -1)],
    cortes: { sumar: ({ W, H, w, h }) => [[P_(sub(W, w), 0), P_(sub(W, w), sub(H, h))]], restar: ({ W, H, w, h }) => [[P_(sub(W, w), H), P_(W, H)], [P_(W, H), P_(W, sub(H, h))]] },
    cotas: ({ W, H, w, h }) => [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)], ['w', P_(sub(W, w), sub(H, h)), P_(W, sub(H, h)), { dentro: P_(sub(W, div(w, 2)), 0) }], ['h', P_(sub(W, w), H), P_(sub(W, w), sub(H, h)), { dentro: P_(0, sub(H, div(h, 2))) }]],
  },
  U: {
    id: 'U', nombre: txt('figura en forma de U', 'U-shape'), params: ['W', 'H', 'a', 'b'], perimetro: true,
    valida: p => cmp(p.a, p.W) < 0 && cmp(p.b, p.H) < 0,
    contorno: ({ W, H, a, b }) => { const x1 = div(sub(W, a), 2), x2 = add(x1, a); return poligonal([P_(0, 0), P_(W, 0), P_(W, H), P_(x2, H), P_(x2, sub(H, b)), P_(x1, sub(H, b)), P_(x1, H), P_(0, H)]); },
    sumar: ({ W, H, a, b }) => { const x1 = div(sub(W, a), 2); return [pieza('rectangulo', { base: x1, altura: H }), pieza('rectangulo', { base: x1, altura: H }), pieza('rectangulo', { base: a, altura: sub(H, b) })]; },
    restar: ({ W, H, a, b }) => [pieza('rectangulo', { base: W, altura: H }), pieza('rectangulo', { base: a, altura: b }, -1)],
    cortes: {
      sumar: ({ W, H, a, b }) => { const x1 = div(sub(W, a), 2), x2 = add(x1, a); return [[P_(x1, 0), P_(x1, sub(H, b))], [P_(x2, 0), P_(x2, sub(H, b))]]; },
      restar: ({ W, H, a }) => { const x1 = div(sub(W, a), 2), x2 = add(x1, a); return [[P_(x1, H), P_(x2, H)]]; },
    },
    cotas: ({ W, H, a, b }) => { const x1 = div(sub(W, a), 2), x2 = add(x1, a); return [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)], ['a', P_(x1, sub(H, b)), P_(x2, sub(H, b)), { dentro: P_(div(W, 2), 0) }], ['b', P_(x2, H), P_(x2, sub(H, b)), { dentro: P_(W, sub(H, div(b, 2))) }]]; },
  },
  casa: {
    id: 'casa', nombre: txt('fachada con tejado', 'house front with a roof'), params: ['W', 'H', 't', 's'], perimetro: true,
    valida: p => sq(div(p.W, 2)).sumar(sq(p.t)).simplificar().equals(sq(p.s)),
    contorno: ({ W, H, t }) => poligonal([P_(0, 0), P_(W, 0), P_(W, H), P_(div(W, 2), add(H, t)), P_(0, H)]),
    sumar: ({ W, H, t }) => [pieza('rectangulo', { base: W, altura: H }), pieza('triangulo', { base: W, altura: t })],
    restar: null,
    cortes: { sumar: ({ W, H }) => [[P_(0, H), P_(W, H)]] },
    cotas: ({ W, H, t }) => [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)], ['s', P_(W, H), P_(div(W, 2), add(H, t))], ['t', P_(div(W, 2), H), P_(div(W, 2), add(H, t)), 'dentro']],
  },
  ventana: {
    id: 'ventana', nombre: txt('ventana de medio punto', 'arched window'), params: ['W', 'H'], perimetro: true,
    valida: () => true,
    contorno: ({ W, H }) => [seg(P_(0, H), P_(0, 0)), seg(P_(0, 0), P_(W, 0)), seg(P_(W, 0), P_(W, H)), arco(P_(div(W, 2), H), div(W, 2), 0, 180)],
    sumar: ({ W, H }) => [pieza('rectangulo', { base: W, altura: H }), pieza('semicirculo', { radio: div(W, 2) })],
    restar: null,
    cortes: { sumar: ({ W, H }) => [[P_(0, H), P_(W, H)]] },
    cotas: ({ W, H }) => [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)]],
  },
  pista: {
    id: 'pista', nombre: txt('pista con dos semicírculos', 'track with two semicircles'), params: ['L', 'D'], perimetro: true,
    valida: () => true,
    contorno: ({ L, D }) => [seg(P_(0, 0), P_(L, 0)), arco(P_(L, div(D, 2)), div(D, 2), -90, 90), seg(P_(L, D), P_(0, D)), arco(P_(0, div(D, 2)), div(D, 2), 90, 270)],
    sumar: ({ L, D }) => [pieza('rectangulo', { base: L, altura: D }), pieza('semicirculo', { radio: div(D, 2) }), pieza('semicirculo', { radio: div(D, 2) })],
    restar: null,
    cortes: { sumar: ({ L, D }) => [[P_(0, 0), P_(0, D)], [P_(L, 0), P_(L, D)]] },
    cotas: ({ L, D }) => [['L', P_(0, D), P_(L, D)], ['D', P_(L, 0), P_(L, D), 'cota']],
  },
  marco: {
    id: 'marco', nombre: txt('marco (rectángulo con un hueco)', 'frame (rectangle with a hole)'), params: ['W', 'H', 'w', 'h'], perimetro: false,
    valida: p => cmp(p.w, p.W) < 0 && cmp(p.h, p.H) < 0,
    contorno: ({ W, H }) => poligonal([P_(0, 0), P_(W, 0), P_(W, H), P_(0, H)]),
    huecos: ({ W, H, w, h }) => { const x = div(sub(W, w), 2), y = div(sub(H, h), 2); return poligonal([P_(x, y), P_(add(x, w), y), P_(add(x, w), add(y, h)), P_(x, add(y, h))]); },
    sumar: null,
    restar: ({ W, H, w, h }) => [pieza('rectangulo', { base: W, altura: H }), pieza('rectangulo', { base: w, altura: h }, -1)],
    cortes: { restar: () => [] },
    cotas: ({ W, H, w, h }) => { const x = div(sub(W, w), 2), y = div(sub(H, h), 2); return [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)], ['w', P_(x, add(y, h)), P_(add(x, w), add(y, h)), { dentro: P_(add(x, div(w, 2)), H) }], ['h', P_(add(x, w), add(y, h)), P_(add(x, w), y), { dentro: P_(W, add(y, div(h, 2))) }]]; },
  },
  agujero: {
    id: 'agujero', nombre: txt('rectángulo con un círculo quitado', 'rectangle with a circle cut out'), params: ['W', 'H', 'r'], perimetro: false,
    valida: p => cmp(mul(p.r, 2), p.W) < 0 && cmp(mul(p.r, 2), p.H) < 0,
    contorno: ({ W, H }) => poligonal([P_(0, 0), P_(W, 0), P_(W, H), P_(0, H)]),
    huecos: ({ W, H, r }) => [arco(P_(div(W, 2), div(H, 2)), r, 0, 360)],
    sumar: null,
    restar: ({ W, H, r }) => [pieza('rectangulo', { base: W, altura: H }), pieza('circulo', { radio: r }, -1)],
    cortes: { restar: () => [] },
    cotas: ({ W, H, r }) => [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)], ['r', P_(div(W, 2), div(H, 2)), P_(add(div(W, 2), r), div(H, 2)), 'radio']],
  },
  bocado: {
    id: 'bocado', nombre: txt('rectángulo sin un cuarto de círculo', 'rectangle without a quarter circle'), params: ['W', 'H', 'r'], perimetro: true,
    valida: p => cmp(p.r, p.W) < 0 && cmp(p.r, p.H) < 0,
    contorno: ({ W, H, r }) => [seg(P_(0, 0), P_(W, 0)), seg(P_(W, 0), P_(W, sub(H, r))), arco(P_(W, H), r, 270, 180), seg(P_(sub(W, r), H), P_(0, H)), seg(P_(0, H), P_(0, 0))],
    sumar: null,
    restar: ({ W, H, r }) => [pieza('rectangulo', { base: W, altura: H }), pieza('cuarto', { radio: r }, -1)],
    cortes: { restar: ({ W, H, r }) => [[P_(sub(W, r), H), P_(W, H)], [P_(W, H), P_(W, sub(H, r))]] },
    cotas: ({ W, H, r }) => [['W', P_(0, 0), P_(W, 0)], ['H', P_(0, H), P_(0, 0)], ['r', P_(W, sub(H, r)), P_(W, H)]],
  },
  flecha: {
    id: 'flecha', nombre: txt('flecha', 'arrow'), params: ['L', 'h', 'B', 't', 's'], perimetro: true,
    valida: p => cmp(p.h, p.B) < 0 && sq(div(p.B, 2)).sumar(sq(p.t)).simplificar().equals(sq(p.s)),
    contorno: ({ L, h, B, t }) => { const y1 = div(sub(B, h), 2), y2 = add(y1, h); return poligonal([P_(0, y1), P_(L, y1), P_(L, 0), P_(add(L, t), div(B, 2)), P_(L, B), P_(L, y2), P_(0, y2)]); },
    sumar: ({ L, h, B, t }) => [pieza('rectangulo', { base: L, altura: h }), pieza('triangulo', { base: B, altura: t })],
    restar: null,
    cortes: { sumar: ({ L, h, B }) => { const y1 = div(sub(B, h), 2); return [[P_(L, y1), P_(L, add(y1, h))]]; } },
    cotas: ({ L, h, B, t }) => { const y1 = div(sub(B, h), 2), y2 = add(y1, h); return [['L', P_(0, y1), P_(L, y1)], ['h', P_(0, y2), P_(0, y1)], ['B', P_(L, B), P_(L, 0), 'cota'], ['s', P_(add(L, t), div(B, 2)), P_(L, B)], ['t', P_(L, 0), P_(add(L, t), 0), 'cota']]; },
  },
});

/** Longitud exacta de una arista: un segmento (lanza si no es racional) o un arco. */
function longitudArista(e) {
  if (e.t === 'seg') {
    const l = raizExacta(add(sq(sub(e.a[0], e.de[0])), sq(sub(e.a[1], e.de[1]))));
    exige(l !== null, 'no-exacto', 'un lado de la figura no tiene medida exacta');
    return l;
  }
  return div(mul(2, PI, e.r, Math.abs(e.a2 - e.a1)), 360);
}

/** Una figura compuesta con su área (por piezas), su perímetro (por el contorno) y sus pasos. */
export function compuesta(plantilla, params, { unidad = null } = {}) {
  const T = PLANTILLAS[plantilla];
  exige(T, 'plantilla', `plantilla «${plantilla}»`);
  const p = {};
  for (const k of T.params) { exige(params[k] !== undefined && params[k] !== null && pos(params[k]), 'dato', `falta ${k} o no es positivo`); p[k] = fx(params[k]); }
  exige(T.valida(p), 'no-cabe', `las medidas no forman la figura «${plantilla}»`);
  const u = unidad, u2 = cuad(u);
  const piezas = { sumar: T.sumar ? T.sumar(p) : null, restar: T.restar ? T.restar(p) : null };
  const total = ps => ps.reduce((s, x) => (x.signo > 0 ? s.sumar(x.area) : s.restar(x.area)).simplificar(), CERO);
  const areas = Object.values(piezas).filter(Boolean).map(total);
  exige(areas.every(a => a.equals(areas[0])), 'piezas', 'las dos descomposiciones no dan la misma área');
  const area = areas[0];
  exige(area.num > 0, 'sin-area', 'la figura no tiene área');
  const contorno = T.contorno(p), huecos = T.huecos ? T.huecos(p) : [];
  const perimetro = T.perimetro ? contorno.reduce((s, e) => s.sumar(longitudArista(e)).simplificar(), CERO) : null;
  const cortes = {};
  for (const m of ['sumar', 'restar']) if (piezas[m]) cortes[m] = (T.cortes?.[m]?.(p) ?? []).map(([de, a]) => ({ de, a, longitud: longitudArista(seg(de, a)) }));
  const pasosArea = ps => {
    if (!ps) return null;
    const l = ps.map(x => linea(i => `${NOMBRE_PIEZA[x.forma][i]}: ${CUENTA_PIEZA[x.forma](x.datos, i)} = ${m2t(x.area, u2, i)}`));
    l.push(linea(i => `${i === 'es' ? 'Total' : 'Total'}: ${ps.map((x, j) => `${j === 0 ? '' : x.signo > 0 ? ' + ' : ` ${MENOS} `}${n2t(x.area, i)}`).join('')} = ${m2t(area, u2, i)}`));
    return l;
  };
  const pasosPerimetro = perimetro === null ? null : [linea(i => `P = ${contorno.map(e => n2t(longitudArista(e), i)).join(' + ')} = ${m2t(perimetro, u, i)}`)];
  return {
    plantilla, params: p, area: Q(area, u2), perimetro: perimetro === null ? null : Q(perimetro, u), piezas, cortes,
    pasos: { sumar: pasosArea(piezas.sumar), restar: pasosArea(piezas.restar), perimetro: pasosPerimetro }, contorno, huecos,
  };
}

// ─── Semejanza y Tales ─────────────────────────────────────────────────────────

/** La razón de semejanza copia : original, o null si los lados (homólogos, en orden) no son proporcionales. */
export function razonSemejanza(original, copia) {
  if (original.length !== copia.length || !original.length) return null;
  const k = div(copia[0], original[0]);
  return original.every((x, i) => mul(x, k).equals(fx(copia[i]))) ? k : null;
}
/** ¿Semejantes? Con `enOrden: false` (los triángulos), los lados se ordenan antes. */
export function sonSemejantes(l1, l2, { enOrden = true } = {}) {
  const a = enOrden ? l1.map(fx) : l1.map(fx).sort(cmp), b = enOrden ? l2.map(fx) : l2.map(fx).sort(cmp);
  return razonSemejanza(a, b) !== null;
}
/** El lado que falta (un null en `original` o en `copia`), con k = copia : original. */
export function ladoQueFalta(original, copia, { unidad = null } = {}) {
  exige(original.length === copia.length, 'lados', 'las dos figuras, con los mismos lados');
  const nulos = [...original, ...copia].filter(x => x === null || x === undefined).length;
  exige(nulos === 1, 'incognita', 'un solo lado desconocido');
  const i = original.findIndex((x, j) => x !== null && x !== undefined && copia[j] !== null && copia[j] !== undefined);
  exige(i >= 0, 'pareja', 'hace falta una pareja de lados homólogos conocidos');
  const k = div(copia[i], original[i]);
  const j = original.findIndex(x => x === null || x === undefined);
  const enCopia = j < 0;
  const jj = enCopia ? copia.findIndex(x => x === null || x === undefined) : j;
  const v = enCopia ? mul(original[jj], k) : div(copia[jj], k);
  // El resto de lados conocidos tiene que ser proporcional.
  original.forEach((x, m) => { if (m !== jj) exige(mul(x, k).equals(fx(copia[m])), 'no-semejantes', 'los lados conocidos no son proporcionales'); });
  return {
    resultado: Q(v, unidad), k,
    pasos: [linea(i2 => `k = ${n2t(copia[i], i2)} : ${n2t(original[i], i2)} = ${n2t(k, i2)}`),
      linea(i2 => (enCopia ? `x = ${n2t(original[jj], i2)} · ${n2t(k, i2)} = ${m2t(v, unidad, i2)}` : `x = ${n2t(copia[jj], i2)} : ${n2t(k, i2)} = ${m2t(v, unidad, i2)}`))],
  };
}
/** Tales con dos rectas cortadas por paralelas: a1 / a2 = b1 / b2, con uno null. */
export function tales(a1, a2, b1, b2, { unidad = null } = {}) {
  const v = [a1, a2, b1, b2], j = v.findIndex(x => x === null || x === undefined);
  exige(j >= 0 && v.filter(x => x === null || x === undefined).length === 1, 'incognita', 'un solo dato desconocido');
  const [p, q, r, s] = v;
  // a1·b2 = a2·b1
  const x = [() => div(mul(a2, b1), b2), () => div(mul(a1, b2), b1), () => div(mul(a1, b2), a2), () => div(mul(a2, b1), a1)][j]();
  const t = (y, i) => (y === null || y === undefined ? 'x' : n2t(y, i));
  return {
    resultado: Q(x, unidad),
    pasos: [linea(i => `${t(p, i)} / ${t(q, i)} = ${t(r, i)} / ${t(s, i)}`), linea(i => `x = ${[() => `${n2t(a2, i)} · ${n2t(b1, i)} : ${n2t(b2, i)}`, () => `${n2t(a1, i)} · ${n2t(b2, i)} : ${n2t(b1, i)}`, () => `${n2t(a1, i)} · ${n2t(b2, i)} : ${n2t(a2, i)}`, () => `${n2t(a2, i)} · ${n2t(b1, i)} : ${n2t(a1, i)}`][j]()} = ${m2t(x, unidad, i)}`)],
  };
}
/**
 * Triángulos en posición de Tales: ladoPeq/ladoGrande = otroPeq/otroGrande (AB'/AB = AC'/AC = B'C'/BC), con uno null.
 * Con `tramo` (B'B) en lugar de ladoGrande, el lado grande es ladoPeq + tramo (el paso que se olvida).
 */
export function talesTriangulo({ ladoPeq = null, ladoGrande = null, otroPeq = null, otroGrande = null, tramo = null, unidad = null } = {}) {
  const pasos = [];
  let LG = ladoGrande;
  if (tramo !== null && tramo !== undefined) {
    exige(ladoGrande === null || ladoGrande === undefined, 'tramo', 'el tramo o el lado grande, no los dos');
    exige(ladoPeq !== null && ladoPeq !== undefined, 'tramo', 'con el tramo hace falta el lado pequeño');
    LG = add(ladoPeq, tramo);
    pasos.push(linea(i => `${i === 'es' ? 'lado grande' : 'big side'} = ${n2t(ladoPeq, i)} + ${n2t(tramo, i)} = ${m2t(LG, unidad, i)}`));
  }
  const r = ladoQueFalta([LG, otroGrande], [ladoPeq, otroPeq], { unidad });
  return { resultado: r.resultado, k: r.k, pasos: [...pasos, ...r.pasos] };
}
/** Perímetro de la figura semejante de razón k: P · k. */
export function perimetroSemejante(P, k, unidad = null) {
  const v = mul(P, k);
  return { resultado: Q(v, unidad), pasos: [linea(i => `P' = P · k = ${n2t(P, i)} · ${n2t(k, i)} = ${m2t(v, unidad, i)}`)] };
}
/** Área de la figura semejante de razón k: A · k². */
export function areaSemejante(A, k, unidad = null) {
  const v = mul(A, sq(k)), u = cuad(unidad);
  return { resultado: Q(v, u), pasos: [linea(i => `k² = ${n2t(k, i)}² = ${n2t(sq(k), i)}`), linea(i => `A' = A · k² = ${n2t(A, i)} · ${n2t(sq(k), i)} = ${m2t(v, u, i)}`)] };
}
const FACTOR_CM = { mm: F(1, 10), cm: F(1), dm: F(10), m: F(100), dam: F(1000), hm: F(10000), km: F(100000) };
/**
 * Escala 1 : n. sentido 'a-real': de una medida del plano en `de` (cm por defecto) a la realidad en `unidad`;
 * 'a-plano': al revés. Con los pasos: multiplicar (o dividir) por n y cambiar de unidad.
 */
export function escalaPlano(medida, escala, { sentido = 'a-real', de = 'cm', unidad = 'm' } = {}) {
  exige(FACTOR_CM[de] && FACTOR_CM[unidad], 'unidad', 'unidades de longitud');
  const n = fx(escala);
  if (sentido === 'a-real') {
    const enDe = mul(medida, n), v = div(mul(enDe, FACTOR_CM[de]), FACTOR_CM[unidad]);
    return { resultado: Q(v, unidad), pasos: [linea(i => `${n2t(medida, i)} · ${n2t(n, i)} = ${m2t(enDe, de, i)}`), linea(i => `${m2t(enDe, de, i)} = ${m2t(v, unidad, i)}`)] };
  }
  const enDe = div(mul(medida, FACTOR_CM[de]), FACTOR_CM[unidad]), v = div(enDe, n);
  return { resultado: Q(v, unidad), pasos: [linea(i => `${m2t(medida, de, i)} = ${m2t(enDe, unidad, i)}`), linea(i => `${n2t(enDe, i)} : ${n2t(n, i)} = ${m2t(v, unidad, i)}`)] };
}

// ─── Mapa con cuadrícula ───────────────────────────────────────────────────────

export const MAX_MAPA = Object.freeze([6, 7]);
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** 'B4': la columna con letra (0 = A) y la fila con número (1 arriba). */
export function nombreCasilla(col, fila) {
  exige(Number.isInteger(col) && col >= 0 && col < 26 && Number.isInteger(fila) && fila >= 1, 'casilla', 'casilla fuera del mapa');
  return `${LETRAS[col]}${fila}`;
}
/** Lo que teclea el alumno: 'B4', 'b 4', '4B' no (la letra primero); null si no es una casilla. */
export function leerCasilla(texto) {
  const m = /^\s*([a-z])\s*-?\s*(\d{1,2})\s*$/i.exec(String(texto ?? ''));
  return m ? { col: LETRAS.indexOf(m[1].toUpperCase()), fila: Number(m[2]) } : null;
}
/** De una casilla a otra: primero este u oeste, después norte o sur (el norte, arriba: la fila baja). */
export function recorrido(desde, hasta) {
  const out = [], dc = hasta.col - desde.col, df = hasta.fila - desde.fila;
  if (dc) out.push({ dir: dc > 0 ? 'este' : 'oeste', casillas: Math.abs(dc) });
  if (df) out.push({ dir: df > 0 ? 'sur' : 'norte', casillas: Math.abs(df) });
  return out;
}
const PUNTOS = { norte: txt('al norte', 'north'), sur: txt('al sur', 'south'), este: txt('al este', 'east'), oeste: txt('al oeste', 'west') };
/** «3 casillas al este y 2 al norte» / «3 squares east and 2 north». */
export function recorridoATexto(r, idioma = 'es') {
  if (!r.length) return idioma === 'es' ? 'quedarse donde está' : 'stay where you are';
  const p = r.map((x, j) => (idioma === 'es' ? `${x.casillas}${j === 0 ? ` casilla${x.casillas === 1 ? '' : 's'}` : ''} ${PUNTOS[x.dir].es}` : `${x.casillas}${j === 0 ? ` square${x.casillas === 1 ? '' : 's'}` : ''} ${PUNTOS[x.dir].en}`));
  return p.join(idioma === 'es' ? ' y ' : ' and ');
}
/** La casilla a la que se llega. */
export function aplicarRecorrido(desde, r) {
  let { col, fila } = desde;
  for (const x of r) { if (x.dir === 'este') col += x.casillas; if (x.dir === 'oeste') col -= x.casillas; if (x.dir === 'sur') fila += x.casillas; if (x.dir === 'norte') fila -= x.casillas; }
  return { col, fila };
}

// ─── El lienzo: el dibujo en coma flotante (solo para pintar) ──────────────────
// Como el de geometria.js (que no se exporta): el modelo con la y hacia arriba, escalado para caber en MAX_W × MAX_H,
// y los rótulos colocados después, por fuera de la figura y sin pisarse.

export const LETRA = 15;
const MAX_W = 260, MAX_H = 200;
export const ANCHO_375 = 343;   // el ancho útil de la pantalla de 375 px (los márgenes de la práctica)
const TINTA = '#111827', AUX = '#374151', RELLENO = '#e5e7eb', SOMBRA = '#bfdbfe', RESALTE = '#1d4ed8', REJILLA = '#d1d5db';
const rad = g => (g * Math.PI) / 180;
const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const por = (a, k) => [a[0] * k, a[1] * k];
const largo = a => Math.hypot(a[0], a[1]);
const unit = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l]; };
const fl = p => [flo(p[0]), flo(p[1])];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = x => Math.round(x * 100) / 100;
/** Los espacios de no separación y finos, como espacios: para buscar «3 cm» en un texto que lleva «3\u00a0cm». */
const blanco = s => String(s).replace(/[\u00a0\u202f\u2009]/g, ' ');
const lista = (cosas, i) => (cosas.length <= 1 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} ${i === 'en' ? 'and' : 'y'} ${cosas[cosas.length - 1]}`);

/** Ancho aproximado de un texto a LETRA (los diacríticos combinados no ocupan). */
export function anchoTexto(t) {
  let w = 0;
  for (const ch of String(t).normalize('NFD')) {
    if (/[̀-ͯ]/.test(ch)) continue;
    w += ch === ' ' || ch === NBSP || ch === ' ' ? 0.3 : /[°.,:'′]/.test(ch) ? 0.32 : /[mwMW]/.test(ch) ? 0.85 : /[A-Z]/.test(ch) ? 0.68 : 0.56;
  }
  return w * LETRA;
}
/** El tamaño en px de la letra de los rótulos con la figura a lo ancho de una pantalla de 375 px. */
export function letraPx(r, anchoPx = ANCHO_375) {
  const m = /max-width:(\d+)px/.exec(r.svg);
  const px = Math.min(anchoPx, m ? Number(m[1]) : anchoPx);
  return (LETRA * px) / r.viewBox[2];
}

/** Puntos de un arco (modelo), de a1 a a2 grados (en el sentido que vaya). */
const puntosArco = (c, r, a1, a2) => { const n = Math.max(6, Math.ceil(Math.abs(a2 - a1) / 4)); return Array.from({ length: n + 1 }, (_, i) => { const a = rad(a1 + ((a2 - a1) * i) / n); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }); };

class Lienzo {
  constructor() { this.cosas = []; this.nombres = {}; }
  linea(pts, estilo = 'figura', { cerrada = false, relleno = null } = {}) { this.cosas.push({ t: 'linea', pts, estilo, cerrada, relleno }); }
  region(anillos, relleno = RELLENO) { this.cosas.push({ t: 'region', anillos, relleno }); }
  recto(V, P1, P2) { this.cosas.push({ t: 'recto', V, P1, P2 }); }
  /** El arco de un ángulo en V de VP1 a VP2; con `grados`, se barren esos grados en sentido antihorario (también más de 180°). */
  angulo(V, P1, P2, texto, grados = null) { this.cosas.push({ t: 'angulo', V, P1, P2, texto, grados }); }
  punto(P) { this.cosas.push({ t: 'punto', P }); }
  rejilla(x0, y0, x1, y1, paso = 1) { this.cosas.push({ t: 'rejilla', x0, y0, x1, y1, paso }); }
  /** Rótulo de un lado, por el lado contrario a `dentro` (un punto de dentro de la figura). */
  rotuloLado(P, Q, texto, dentro) { if (texto) this.cosas.push({ t: 'rl', P, Q, texto, dentro }); }
  rotuloPunto(P, texto, d) { if (texto) this.cosas.push({ t: 'rp', P, texto, d }); }
  rotuloEn(P, texto, { tamano = LETRA } = {}) { if (texto) this.cosas.push({ t: 're', P, texto, tamano }); }
  /** Línea de cota de P a Q por fuera de la figura (al lado contrario de `dentro`), con sus topes y el rótulo. */
  cota(P, Q, texto, dentro) { this.cosas.push({ t: 'cota', P, Q, texto, dentro }); }
  nombrar(k, P) { this.nombres[k] = P; }

  dibujar({ alt, idioma = 'es', datos = {}, oculto = [], anchoMax = null, escala = null, giro = 0 }) {
    const g = rad(giro);
    const T = p => [p[0] * Math.cos(g) - p[1] * Math.sin(g), p[0] * Math.sin(g) + p[1] * Math.cos(g)];
    const geo = [];
    for (const c of this.cosas) {
      if (c.t === 'linea') geo.push(...c.pts.map(T));
      if (c.t === 'region') c.anillos.forEach(a => geo.push(...a.map(T)));
      if (c.t === 'punto') geo.push(T(c.P));
      if (c.t === 'rejilla') geo.push(T([c.x0, c.y0]), T([c.x1, c.y1]));
    }
    exige(geo.length > 0, 'vacia', 'figura vacía');
    const xs = geo.map(p => p[0]), ys = geo.map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
    const s = escala ?? Math.min(MAX_W / w, MAX_H / h);
    const S = p => { const q = T(p); return [q[0] * s, -q[1] * s]; };
    const partes = [], caja = [], rotulos = [], pendientes = [];
    const trazo = e => ({
      figura: `stroke="${TINTA}" stroke-width="2"`, aux: `stroke="${AUX}" stroke-width="1.4" stroke-dasharray="5 4"`,
      corte: `stroke="${RESALTE}" stroke-width="2" stroke-dasharray="6 4"`, fino: `stroke="${TINTA}" stroke-width="1.4"`,
      resaltado: `stroke="${RESALTE}" stroke-width="3.5"`, rejilla: `stroke="${REJILLA}" stroke-width="1"`, rayo: `stroke="#b45309" stroke-width="1.4" stroke-dasharray="3 3"`,
    }[e] ?? `stroke="${TINTA}" stroke-width="2"`);
    const camino = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join(' ');
    const poly = (pts, estilo, cerrada, relleno) => { pts.forEach(p => caja.push(p)); partes.push(`<path d="${camino(pts)}${cerrada ? ' Z' : ''}" fill="${relleno ?? 'none'}" ${trazo(estilo)} stroke-linejoin="round"/>`); };
    const centroTodo = (() => { const ps = geo.map(p => [p[0] * s, -p[1] * s]); return [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length]; })();
    const ponRotulo = (texto, centro, u, { minimo = 0, tamano = LETRA } = {}) => {
      const k = tamano / LETRA, tw = anchoTexto(texto) * k, th = tamano * 1.05;
      const quieto = !u[0] && !u[1];
      if (quieto) u = [0, 1];
      let d = quieto ? 0 : Math.max(minimo, 5 + Math.abs(u[0]) * tw / 2 + Math.abs(u[1]) * th / 2);
      const choca = (x, y) => rotulos.some(r => Math.abs(r.x - x) < (r.w + tw) / 2 + 2 && Math.abs(r.y - y) < (r.h + th) / 2 + 2);
      let x = centro[0] + u[0] * d, y = centro[1] + u[1] * d;
      for (let i = 0; i < 80 && choca(x, y); i++) { d += 3; x = centro[0] + u[0] * d; y = centro[1] + u[1] * d; }
      rotulos.push({ texto, x, y, w: tw, h: th });
      partes.push(`<text x="${r2(x)}" y="${r2(y)}" font-size="${r2(tamano)}" text-anchor="middle" dominant-baseline="central" fill="${TINTA}">${esc(texto)}</text>`);
    };
    for (const c of this.cosas) {
      switch (c.t) {
        case 'rejilla': {
          for (let x = c.x0; x <= c.x1 + 1e-9; x += c.paso) poly([S([x, c.y0]), S([x, c.y1])], 'rejilla');
          for (let y = c.y0; y <= c.y1 + 1e-9; y += c.paso) poly([S([c.x0, y]), S([c.x1, y])], 'rejilla');
          break;
        }
        case 'region': {
          const d = c.anillos.map(a => `${camino(a.map(S))} Z`).join(' ');
          c.anillos.forEach(a => a.forEach(p => caja.push(S(p))));
          partes.push(`<path d="${d}" fill="${c.relleno}" fill-rule="evenodd" stroke="none"/>`);
          break;
        }
        case 'linea': poly(c.pts.map(S), c.estilo, c.cerrada, c.relleno); break;
        case 'recto': {
          const V = S(c.V), u1 = unit(resta(S(c.P1), V)), u2 = unit(resta(S(c.P2), V)), L = 11;
          poly([suma(V, por(u1, L)), suma(suma(V, por(u1, L)), por(u2, L)), suma(V, por(u2, L))], 'fino');
          break;
        }
        case 'angulo': {
          const V = S(c.V), u1 = unit(resta(S(c.P1), V)), u2 = unit(resta(S(c.P2), V));
          let a1 = Math.atan2(u1[1], u1[0]), a2 = Math.atan2(u2[1], u2[0]);
          let dA = a2 - a1; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
          if (c.grados !== null) dA = -rad(c.grados);   // antihorario en el modelo = horario en la pantalla (la y, al revés)
          const pasos = Math.max(12, Math.ceil(Math.abs(dA) / 0.2)), pts = Array.from({ length: pasos + 1 }, (_, i) => suma(V, por([Math.cos(a1 + (dA * i) / pasos), Math.sin(a1 + (dA * i) / pasos)], 20)));
          poly(pts, 'fino');
          if (c.texto) { const m = a1 + dA / 2, u = [Math.cos(m), Math.sin(m)], tw = anchoTexto(c.texto); pendientes.push(() => ponRotulo(c.texto, V, u, { minimo: 24 + Math.abs(u[0]) * tw / 2 + Math.abs(u[1]) * LETRA / 2 + Math.max(0, (14 / Math.max(0.2, Math.sin(Math.abs(dA) / 2))) - 20) })); }
          break;
        }
        case 'punto': { const P = S(c.P); caja.push(P); partes.push(`<circle cx="${r2(P[0])}" cy="${r2(P[1])}" r="3" fill="${TINTA}"/>`); break; }
        case 'rl': {
          const P = S(c.P), Q = S(c.Q), M = por(suma(P, Q), 0.5), t = unit(resta(Q, P));
          let n = [-t[1], t[0]];
          const D = c.dentro ? S(c.dentro) : centroTodo;
          if ((M[0] - D[0]) * n[0] + (M[1] - D[1]) * n[1] < 0) n = por(n, -1);
          pendientes.push(() => ponRotulo(c.texto, M, n));
          break;
        }
        case 'rp': { const P = S(c.P); const u = c.d ? unit([c.d[0], -c.d[1]]) : unit(resta(P, centroTodo)); pendientes.push(() => ponRotulo(c.texto, P, largo(u) ? u : [0, -1])); break; }
        case 're': { const P = S(c.P); pendientes.push(() => ponRotulo(c.texto, P, [0, 0], { tamano: c.tamano })); break; }
        case 'cota': {
          const P = S(c.P), Q = S(c.Q), M = por(suma(P, Q), 0.5), t = unit(resta(Q, P)), D = S(c.dentro);
          let n = [-t[1], t[0]];
          if ((M[0] - D[0]) * n[0] + (M[1] - D[1]) * n[1] < 0) n = por(n, -1);
          // A 16 px del contorno más alejado en esa dirección (el de la figura entera, no solo el del segmento).
          const lejos = geo.map(p => [p[0] * s, -p[1] * s]).reduce((m, p) => Math.max(m, (p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1]), 0);
          const o = por(n, lejos + 16), A = suma(P, o), B = suma(Q, o);
          poly([A, B], 'fino');
          poly([suma(A, por(n, -6)), suma(A, por(n, 6))], 'fino'); poly([suma(B, por(n, -6)), suma(B, por(n, 6))], 'fino');
          if (c.texto) pendientes.push(() => ponRotulo(c.texto, por(suma(A, B), 0.5), n));
          break;
        }
        default: break;
      }
    }
    pendientes.forEach(f => f());
    for (const r of rotulos) caja.push([r.x - r.w / 2, r.y - r.h / 2], [r.x + r.w / 2, r.y + r.h / 2]);
    const M = 8;
    const x0 = Math.min(...caja.map(p => p[0])) - M, y0 = Math.min(...caja.map(p => p[1])) - M;
    const W = Math.max(...caja.map(p => p[0])) + M - x0, H = Math.max(...caja.map(p => p[1])) + M - y0;
    const alts = alt ?? txt('Figura.', 'Shape.');
    for (const o of oculto) for (const k of ['es', 'en']) exige(!blanco(alts[k]).includes(blanco(o)), 'alt-da-la-respuesta', `el texto alternativo dice «${o}»: ${alts[k]}`);
    const a = alts[idioma] ?? alts.es;
    const maxPx = Math.round(Math.min(anchoMax ?? 480, W * 1.35));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="geo-figura" viewBox="${r2(x0)} ${r2(y0)} ${r2(W)} ${r2(H)}" role="img" aria-label="${esc(a)}" style="width:100%;max-width:${maxPx}px;height:auto;display:block;margin:0 auto"><title>${esc(a)}</title>${partes.join('')}</svg>`;
    const puntos = Object.fromEntries(Object.entries(this.nombres).map(([k, p]) => [k, S(p)]));
    return { svg, alt: a, alts, datos, puntos, rotulos, viewBox: [x0, y0, W, H], escala: s };
  }
}

const opciones = o => ({ idioma: o.idioma ?? 'es', oculto: o.oculto ?? [], anchoMax: o.anchoMax ?? null, giro: o.giro ?? 0 });
const conAlt = (o, alts) => o.alt ?? alts;
/** El texto de un rótulo: true → la medida; un texto → ese texto; null, false o undefined → nada. */
function rot(spec, valor, { unidad = null, idioma = 'es', aprox = false } = {}) {
  if (spec === null || spec === undefined || spec === false) return null;
  if (spec === true) return `${aprox ? '≈ ' : ''}${medidaTexto(fx(valor), unidad, idioma)}`;
  return String(spec);
}
const exigeProporcion = (a, b, max = 6) => exige(Math.max(a, b) / Math.min(a, b) <= max, 'proporcion', `medidas en proporción peor que 1 : ${max}: no se lee`);
const rotulados = (rr, i) => Object.values(rr).filter(Boolean);

// ─── Figuras: Pitágoras ────────────────────────────────────────────────────────

/**
 * Triángulo rectángulo de catetos a (horizontal) y b (vertical) e hipotenusa c, con la marca del ángulo recto. La
 * incógnita se rotula 'x' (o lo que diga `rotulos`). Sin incógnita, a² + b² = c² exacto; con ella, los dos datos
 * tienen que formar el triángulo (hipotenusa mayor). No hace falta terna: el lado que falta puede ser no exacto.
 */
export function trianguloPitagoras(o = {}) {
  const inc = o.incognita ?? null;
  const dat = { a: o.a ?? null, b: o.b ?? null, c: o.c ?? null };
  let va, vb;
  if (!inc) {
    exige(['a', 'b', 'c'].every(k => dat[k] !== null), 'datos', 'sin incógnita, los tres lados');
    exige(add(sq(dat.a), sq(dat.b)).equals(sq(dat.c)), 'pitagoras', `${dat.a}² + ${dat.b}² no es ${dat.c}²: no es un triángulo rectángulo`);
    [va, vb] = [flo(dat.a), flo(dat.b)];
  } else {
    const p = pitagoras({ ...dat, [inc]: null, incognita: inc, cifras: 3 });
    const vx = flo(p.resultado.valor);
    va = inc === 'a' ? vx : flo(dat.a); vb = inc === 'b' ? vx : flo(dat.b);
  }
  exigeProporcion(va, vb);
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', rotulos = o.rotulos ?? {};
  const L = new Lienzo();
  const C = [0, 0], B = [va, 0], A = [0, vb], cen = [va / 3, vb / 3];
  L.region([[C, B, A]], o.sombreado ? SOMBRA : RELLENO);
  L.linea([C, B, A], 'figura', { cerrada: true });
  L.recto(C, B, A);
  const rr = {};
  for (const [k, P, Q] of [['a', C, B], ['b', C, A], ['c', B, A]]) {
    rr[k] = k === inc ? (rotulos[k] === undefined ? 'x' : rot(rotulos[k], 0, { unidad: u, idioma: i0 })) : rot(rotulos[k] ?? true, dat[k], { unidad: u, idioma: i0 });
    L.rotuloLado(P, Q, rr[k], cen);
  }
  L.nombrar('C', C); L.nombrar('B', B); L.nombrar('A', A);
  const cat = [rr.a, rr.b].filter(Boolean);
  return L.dibujar({ ...opciones(o), datos: { incognita: inc },
    alt: conAlt(o, txt(`Triángulo rectángulo con la marca del ángulo recto${cat.length ? `; los lados del ángulo recto llevan ${lista(cat, 'es')}` : ''}${rr.c ? `; el lado opuesto al ángulo recto, ${rr.c}` : ''}.`,
      `Right-angled triangle with the right-angle mark${cat.length ? `; the sides that make the right angle are labelled ${lista(cat, 'en')}` : ''}${rr.c ? `; the side opposite the right angle, ${rr.c}` : ''}.`)) });
}

/**
 * La figura de `pitagorasEnFigura` con el triángulo rectángulo que se usa sombreado y la línea que se busca a trazos.
 * `incognita`: el rótulo de lo que se busca ('x' por defecto); `rotulos`: { dato: true | texto | null }.
 */
export function figuraPitagoras(o = {}) {
  const tipo = o.tipo;
  exige(TIPOS_PF[tipo], 'tipo', `figura de Pitágoras «${tipo}»`);
  const r = pitagorasEnFigura(tipo, o, { cifras: 3 });
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const X = o.incognita ?? 'x';
  const rt = (k, v) => rot(R[k] ?? true, v, { unidad: u, idioma: i0 });
  const x = flo(r.resultado.valor);
  const L = new Lienzo();
  let alt;
  const tri = (pts) => { L.region([pts], SOMBRA); };
  switch (tipo) {
    case 'diagonal-rectangulo': case 'altura-rectangulo': case 'diagonal-cuadrado': {
      const bw = flo(o.base ?? o.lado), hh = tipo === 'altura-rectangulo' ? x : flo(o.altura ?? o.lado);
      exigeProporcion(bw, hh);
      const P = [[0, 0], [bw, 0], [bw, hh], [0, hh]];
      tri([P[0], P[1], P[2]]);
      L.linea(P, 'figura', { cerrada: true });
      L.linea([P[0], P[2]], tipo === 'altura-rectangulo' ? 'figura' : 'aux');
      L.recto(P[1], P[0], P[2]);
      const cen = [bw / 2, hh / 2];
      L.rotuloLado(P[0], P[1], rt(tipo === 'diagonal-cuadrado' ? 'lado' : 'base', o.base ?? o.lado), cen);
      if (tipo === 'diagonal-rectangulo') L.rotuloLado(P[1], P[2], rt('altura', o.altura), cen);
      if (tipo === 'altura-rectangulo') { L.rotuloLado(P[1], P[2], X, cen); L.rotuloLado(P[2], P[0], rt('diagonal', o.diagonal), P[1]); }
      else L.rotuloLado(P[2], P[0], X, P[1]);
      alt = txt(`${tipo === 'diagonal-cuadrado' ? 'Cuadrado' : 'Rectángulo'} con una diagonal; el triángulo rectángulo de debajo de la diagonal está sombreado.`, `${tipo === 'diagonal-cuadrado' ? 'Square' : 'Rectangle'} with one diagonal; the right-angled triangle under the diagonal is shaded.`);
      break;
    }
    case 'altura-isosceles': case 'lado-isosceles': case 'altura-equilatero': {
      const bw = flo(o.base ?? o.lado), hh = tipo === 'lado-isosceles' ? flo(o.altura) : x;
      exigeProporcion(bw / 2, hh);
      const P = [[0, 0], [bw, 0], [bw / 2, hh]], M = [bw / 2, 0];
      tri([P[0], M, P[2]]);
      L.linea(P, 'figura', { cerrada: true });
      L.linea([M, P[2]], tipo === 'lado-isosceles' ? 'figura' : 'aux');
      L.recto(M, P[1], P[2]);
      const cen = [bw / 2, hh / 3];
      L.rotuloLado(P[0], P[1], rt(tipo === 'altura-equilatero' ? 'lado' : 'base', o.base ?? o.lado), cen);
      if (tipo === 'lado-isosceles') { L.rotuloLado(P[1], P[2], X, cen); L.rotuloLado(M, P[2], rt('altura', o.altura), P[1]); }
      else { L.rotuloLado(P[1], P[2], rt('lado', o.lado), cen); L.rotuloLado(M, P[2], X, P[1]); }
      alt = txt(`Triángulo ${tipo === 'altura-equilatero' ? 'equilátero' : 'isósceles'} con su altura, que lo parte en dos triángulos rectángulos; uno está sombreado.`, `${tipo === 'altura-equilatero' ? 'Equilateral' : 'Isosceles'} triangle with its height, which splits it into two right-angled triangles; one is shaded.`);
      break;
    }
    case 'lado-rombo': case 'diagonal-rombo': {
      const D = flo(o.D), d = tipo === 'lado-rombo' ? flo(o.d) : x;
      exigeProporcion(D, d);
      const P = [[D / 2, 0], [0, d / 2], [-D / 2, 0], [0, -d / 2]], O = [0, 0];
      tri([O, P[0], P[1]]);
      L.linea(P, 'figura', { cerrada: true });
      L.linea([P[0], P[2]], 'aux'); L.linea([P[1], P[3]], tipo === 'diagonal-rombo' ? 'corte' : 'aux');
      L.recto(O, P[0], P[1]);
      // Las diagonales enteras, con su cota por fuera: rotular media diagonal haría creer que la mitad mide eso.
      L.cota(P[2], P[0], rt('D', o.D), [0, 1]);
      L.cota(P[3], P[1], tipo === 'lado-rombo' ? rt('d', o.d) : X, [-1, 0]);
      L.rotuloLado(P[0], P[1], tipo === 'lado-rombo' ? X : rt('lado', o.lado), O);
      alt = txt('Rombo con sus dos diagonales, cada una con su medida entera por fuera; uno de los cuatro triángulos rectángulos que forman está sombreado.', 'Rhombus with both diagonals, each with its whole length marked outside; one of the four right-angled triangles they make is shaded.');
      break;
    }
    case 'apotema-hexagono': case 'apotema-regular': {
      const n = tipo === 'apotema-hexagono' ? 6 : (o.n ?? 6);
      exige(Number.isInteger(n) && n >= 3 && n <= 12, 'n', 'de 3 a 12 lados');
      const l = flo(o.lado), rr = l / (2 * Math.sin(Math.PI / n));
      if (tipo === 'apotema-regular') exige(Math.abs(flo(o.radio) - rr) <= 0.015 * rr, 'radio', `el radio de un polígono regular de ${n} lados de ${o.lado} es unos ${rr.toFixed(2)}`);
      const V = Array.from({ length: n }, (_, k) => por([Math.cos(rad(-90 - 180 / n + (360 * k) / n)), Math.sin(rad(-90 - 180 / n + (360 * k) / n))], rr));
      const O = [0, 0], M = por(suma(V[0], V[1]), 0.5);
      tri([O, M, V[1]]);
      L.linea(V, 'figura', { cerrada: true });
      L.linea([O, M], 'aux'); L.linea([O, V[1]], 'fino'); L.punto(O);
      L.recto(M, V[1], O);
      L.rotuloLado(V[0], V[1], rt('lado', o.lado), O);
      L.rotuloLado(O, V[1], tipo === 'apotema-regular' ? rt('radio', o.radio) : rot(R.radio ?? null, o.lado, { unidad: u, idioma: i0 }), M);
      L.rotuloLado(O, M, X, V[1]);
      alt = txt(`${tipo === 'apotema-hexagono' ? 'Hexágono regular' : 'Polígono regular'} con un radio y la apotema dibujados; el triángulo rectángulo que forman con medio lado está sombreado.`, `${tipo === 'apotema-hexagono' ? 'Regular hexagon' : 'Regular polygon'} with a radius and the apothem drawn; the right-angled triangle they make with half a side is shaded.`);
      break;
    }
    case 'altura-trapecio': {
      const B = flo(o.B), b = flo(o.b), hh = x, m = (B - b) / 2;
      exigeProporcion(B, hh);
      const P = [[0, 0], [B, 0], [B - m, hh], [m, hh]], H0 = [m, 0];
      tri([P[0], H0, P[3]]);
      L.linea(P, 'figura', { cerrada: true });
      L.linea([H0, P[3]], 'aux');
      L.recto(H0, P[1], P[3]);
      const cen = [B / 2, hh / 2];
      L.rotuloLado(P[0], P[1], rt('B', o.B), cen); L.rotuloLado(P[2], P[3], rt('b', o.b), cen); L.rotuloLado(P[1], P[2], rt('lado', o.lado), cen);
      L.rotuloLado(H0, P[3], X, P[1]);
      alt = txt('Trapecio isósceles con una altura dibujada desde un vértice de arriba; el triángulo rectángulo que queda a un lado está sombreado.', 'Isosceles trapezium with a height drawn from a top corner; the right-angled triangle at one end is shaded.');
      break;
    }
    default: break;
  }
  return L.dibujar({ ...opciones(o), datos: { tipo }, alt: conAlt(o, alt) });
}

// ─── Figuras: círculo ──────────────────────────────────────────────────────────

/** Sector, arco, corona o semicírculo, con sus medidas rotuladas (radio, ángulo, radios). */
export function circular(o = {}) {
  const tipo = o.tipo ?? 'sector';
  exige(['sector', 'arco', 'corona', 'semicirculo'].includes(tipo), 'tipo', `figura circular «${tipo}»`);
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const L = new Lienzo();
  let alt;
  if (tipo === 'corona') {
    exige(cmp(o.R, o.r) > 0 && pos(o.r), 'corona', 'el radio de fuera, mayor que el de dentro');
    exige(flo(o.r) / flo(o.R) >= 0.25 && flo(o.r) / flo(o.R) <= 0.85, 'proporcion', 'el radio de dentro, de 0,25 a 0,85 veces el de fuera');
    const Rf = flo(o.R), rf = flo(o.r), fuera = puntosArco([0, 0], Rf, 0, 360), dentro = puntosArco([0, 0], rf, 360, 0);
    L.region([fuera, dentro]);
    L.linea(fuera, 'figura'); L.linea(dentro, 'figura'); L.punto([0, 0]);
    const p1 = [Rf, 0], p2 = por([Math.cos(rad(130)), Math.sin(rad(130))], rf);
    L.linea([[0, 0], p1], 'fino'); L.linea([[0, 0], p2], 'fino');
    // El radio de fuera, rotulado al final del radio, por fuera: en medio pisaría la circunferencia de dentro.
    L.rotuloPunto(p1, rot(R.R ?? true, o.R, { unidad: u, idioma: i0 }), [1, 0]);
    L.rotuloLado([0, 0], p2, rot(R.r ?? true, o.r, { unidad: u, idioma: i0 }), [1, 0]);
    alt = txt('Corona circular: dos circunferencias con el mismo centro y la zona de entre las dos sombreada; un radio de cada una, rotulado.', 'Ring (annulus): two circles with the same centre and the region between them shaded; one radius of each, labelled.');
  } else {
    const g = tipo === 'semicirculo' ? 180 : o.grados;
    exigeGrados(g);
    exige(pos(o.radio), 'radio', 'radio positivo');
    const rf = flo(o.radio), arcPts = puntosArco([0, 0], rf, 0, g), O = [0, 0];
    if (tipo !== 'arco') L.region([[O, ...arcPts]]);
    L.linea(puntosArco([0, 0], rf, g, 360), 'aux');
    L.linea(arcPts, tipo === 'arco' ? 'resaltado' : 'figura');
    L.linea([arcPts[arcPts.length - 1], O, arcPts[0]], tipo === 'arco' ? 'fino' : 'figura');
    L.punto(O);
    const mid = por([Math.cos(rad(g / 2)), Math.sin(rad(g / 2))], rf);
    L.rotuloLado(O, arcPts[0], rot(R.radio ?? true, o.radio, { unidad: u, idioma: i0 }), mid);
    if (tipo !== 'semicirculo') L.angulo(O, arcPts[0], arcPts[arcPts.length - 1], R.grados === null ? null : (R.grados ?? `${g}°`), g);
    alt = tipo === 'arco'
      ? txt('Circunferencia con un arco resaltado y los dos radios que van a sus extremos; el resto de la circunferencia, a trazos.', 'Circle with one arc highlighted and the two radii to its ends; the rest of the circle, dashed.')
      : txt(`${tipo === 'semicirculo' ? 'Semicírculo' : 'Sector circular'} sombreado con su radio rotulado${tipo === 'sector' ? ' y el ángulo que abre' : ''}; el resto del círculo, a trazos.`, `Shaded ${tipo === 'semicirculo' ? 'semicircle' : 'sector'} with its radius labelled${tipo === 'sector' ? ' and its angle' : ''}; the rest of the circle, dashed.`);
  }
  return L.dibujar({ ...opciones(o), datos: { tipo }, alt: conAlt(o, alt) });
}

// ─── Figuras: compuestas ───────────────────────────────────────────────────────

const puntosArista = e => (e.t === 'seg' ? [fl(e.de), fl(e.a)] : puntosArco(fl(e.c), flo(e.r), e.a1, e.a2));
const anillo = aristas => { const out = []; for (const e of aristas) { const p = puntosArista(e); out.push(...(out.length ? p.slice(1) : p)); } return out; };

/**
 * Una figura compuesta (PLANTILLAS) con sus medidas por fuera. `descomposicion`: 'sumar' o 'restar' dibuja a trazos
 * las líneas que la parten (o lo que se quita): para el feedback. `rotulos`: { clave: true | texto | null }.
 */
export function figuraCompuesta(o = {}) {
  const T = PLANTILLAS[o.plantilla];
  exige(T, 'plantilla', `plantilla «${o.plantilla}»`);
  const c = compuesta(o.plantilla, o, { unidad: o.unidad ?? null });
  const p = c.params, u = o.unidad === undefined ? 'm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const fuera = anillo(c.contorno), huecos = c.huecos.length ? [anillo(c.huecos)] : [];
  const xs = fuera.map(q => q[0]), ys = fuera.map(q => q[1]);
  exigeProporcion(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 5);
  const L = new Lienzo();
  L.region([fuera, ...huecos]);
  L.linea(fuera, 'figura', { cerrada: true });
  huecos.forEach(h => L.linea(h, 'figura', { cerrada: true }));
  const modo = o.descomposicion ?? null;
  exige(modo === null || c.cortes[modo], 'descomposicion', `la plantilla «${o.plantilla}» no se descompone «${modo}»`);
  if (modo) for (const k of c.cortes[modo]) L.linea([fl(k.de), fl(k.a)], 'corte');
  const conCortes = !!modo && c.cortes[modo].length > 0;
  const centro = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
  const vistos = [];
  for (const [k, de, a, donde] of T.cotas(p)) {
    const texto = rot(k in R ? R[k] : true, p[k], { unidad: u, idioma: i0 });
    if (!texto) continue;
    vistos.push(texto);
    const P = fl(de), Qp = fl(a);
    // Cómo va cada medida: por fuera (lo normal), en una línea a trazos de dentro (alturas), con una línea de cota por
    // fuera de toda la figura, al final de un radio, o del lado contrario a un punto `dentro` (los huecos y entrantes).
    if (donde === 'dentro') { L.linea([P, Qp], 'aux'); L.rotuloLado(P, Qp, texto, suma(P, por([-(Qp[1] - P[1]), Qp[0] - P[0]], -1))); }
    else if (donde === 'cota') L.cota(P, Qp, texto, centro);
    else if (donde === 'radio') { L.linea([P, Qp], 'aux'); L.punto(P); L.rotuloPunto(Qp, texto, resta(Qp, P)); }
    else if (donde?.dentro) L.rotuloLado(P, Qp, texto, fl(donde.dentro));
    else L.rotuloLado(P, Qp, texto, centro);
  }
  return L.dibujar({ ...opciones(o), datos: { plantilla: o.plantilla },
    alt: conAlt(o, txt(`Figura compuesta: ${T.nombre.es}${huecos.length ? ', con la parte quitada en blanco' : ''}${vistos.length ? `; lleva las medidas ${lista(vistos, 'es')}` : ''}${conCortes ? '; las líneas a trazos la descomponen en figuras sencillas' : ''}.`,
      `Compound shape: ${T.nombre.en}${huecos.length ? ', with the part cut out left white' : ''}${vistos.length ? `; it is labelled ${lista(vistos, 'en')}` : ''}${conCortes ? '; the dashed lines split it into simple shapes' : ''}.`)) });
}

// ─── Figuras: semejanza y Tales ────────────────────────────────────────────────

/** Vértices (coma flotante) de un triángulo de lados a = BC, b = CA, c = AB, con A en el origen y AB horizontal. */
function verticesTriangulo(a, b, c) {
  exige(existeTriangulo(a, b, c), 'no-existe', `el triángulo ${[a, b, c].join('-')} no existe`);
  const [fa, fb, fc] = [a, b, c].map(flo);
  const x = (fb * fb + fc * fc - fa * fa) / (2 * fc), y = Math.sqrt(Math.max(0, fb * fb - x * x));
  return [[0, 0], [fc, 0], [x, y]];
}
const girarP = (p, g, c = [0, 0]) => { const d = resta(p, c), r = rad(g); return suma(c, [d[0] * Math.cos(r) - d[1] * Math.sin(r), d[0] * Math.sin(r) + d[1] * Math.cos(r)]); };

/**
 * Dos figuras semejantes, la original a la izquierda y la copia (razón k, quizá girada o dada la vuelta) a la
 * derecha, a la misma escala. forma 'triangulo' { lados: [a, b, c] } (BC, CA, AB), 'rectangulo' { base, altura } o
 * 'poligono' { vertices }. `rotulos`: { original: [r1, r2, …], copia: [...] } por lado (AB, BC, CA…; true, texto o
 * null). Valida que la razón k deje las dos figuras legibles (de 1/4 a 4).
 */
export function semejantes(o = {}) {
  const k = fx(o.k);
  exige(cmp(k, F(1, 4)) >= 0 && cmp(k, 4) <= 0 && !k.equals(1), 'razon', 'la razón, de 1/4 a 4 y distinta de 1');
  let V;
  if (o.forma === 'triangulo') { const [a, b, c] = o.lados; const t = verticesTriangulo(a, b, c); V = [t[0], t[1], t[2]]; }
  else if (o.forma === 'rectangulo') { const bw = flo(o.base), hh = flo(o.altura); exigeProporcion(bw, hh, 4); V = [[0, 0], [bw, 0], [bw, hh], [0, hh]]; }
  else { exige(Array.isArray(o.vertices) && o.vertices.length >= 3, 'vertices', 'los vértices'); V = o.vertices.map(fl); }
  const n = V.length;
  const ladosExactos = o.forma === 'triangulo' ? [o.lados[2], o.lados[0], o.lados[1]] : o.forma === 'rectangulo' ? [o.base, o.altura, o.base, o.altura] : null;
  const kf = flo(k);
  const minX = Math.min(...V.map(p => p[0])), maxX = Math.max(...V.map(p => p[0]));
  let W2 = V.map(p => por(resta(p, [minX, 0]), kf));
  if (o.reflejo) { const mx = Math.max(...W2.map(p => p[0])); W2 = W2.map(p => [mx - p[0], p[1]]); }
  if (o.giro) { const c0 = por(W2.reduce((s, p) => suma(s, p), [0, 0]), 1 / n); W2 = W2.map(p => girarP(p, o.giro, c0)); }
  // Entre las dos, la mitad de lo que miden juntas: con menos, las letras B y B′ se tocan.
  const sep = 0.5 * ((maxX - minX) + (Math.max(...W2.map(p => p[0])) - Math.min(...W2.map(p => p[0])))) - (maxX - minX) * 0.1;
  const minX2 = Math.min(...W2.map(p => p[0])), minY2 = Math.min(...W2.map(p => p[1])), minY = Math.min(...V.map(p => p[1]));
  W2 = W2.map(p => suma(p, [maxX - minX2 + sep + (maxX - minX) * 0.1, minY - minY2]));
  const L = new Lienzo();
  const letras = o.letras === false ? null : ['A', 'B', 'C', 'D', 'E', 'F'].slice(0, n);
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const vistos = [];
  for (const [pts, cual, prima] of [[V, 'original', ''], [W2, 'copia', '′']]) {
    L.region([pts]); L.linea(pts, 'figura', { cerrada: true });
    const cen = por(pts.reduce((s, p) => suma(s, p), [0, 0]), 1 / n);
    pts.forEach((p, j) => {
      if (letras) L.rotuloPunto(p, letras[j] + prima, resta(p, cen));
      const spec = R[cual]?.[j];
      const val = ladosExactos ? (cual === 'copia' ? mul(ladosExactos[j], k) : ladosExactos[j]) : null;
      const t = val === null && spec === true ? null : rot(spec, val ?? 0, { unidad: u, idioma: i0 });
      if (t) { vistos.push(t); L.rotuloLado(p, pts[(j + 1) % n], t, cen); }
      L.nombrar(`${cual}-${j}`, p);
    });
    if (o.forma === 'rectangulo') L.recto(pts[0], pts[1], pts[3]);
  }
  return L.dibujar({ ...opciones(o), giro: 0, datos: { k },
    alt: conAlt(o, txt(`Dos ${o.forma === 'triangulo' ? 'triángulos' : o.forma === 'rectangulo' ? 'rectángulos' : 'polígonos'} con la misma forma y distinto tamaño, el original a la izquierda y la copia a la derecha${o.giro ? ', girada' : ''}${o.reflejo ? ', dada la vuelta' : ''}${vistos.length ? `; llevan los rótulos ${lista(vistos, 'es')}` : ''}.`,
      `Two ${o.forma === 'triangulo' ? 'triangles' : o.forma === 'rectangulo' ? 'rectangles' : 'polygons'} with the same shape and different sizes, the original on the left and the copy on the right${o.giro ? ', turned' : ''}${o.reflejo ? ', flipped over' : ''}${vistos.length ? `; labelled ${lista(vistos, 'en')}` : ''}.`)) });
}

/**
 * Teorema de Tales: dos rectas que salen de un punto cortadas por tres paralelas. En la primera, los tramos a1 y a2;
 * en la segunda, b1 y b2 (a1 / a2 = b1 / b2: se comprueba, con el que falta calculado). `rotulos`: { a1, a2, b1, b2 }.
 */
export function talesRectas(o = {}) {
  const v = [o.a1, o.a2, o.b1, o.b2];
  const nulos = v.filter(x => x === null || x === undefined).length;
  exige(nulos <= 1, 'incognita', 'como mucho un tramo desconocido');
  const val = nulos ? (() => { const r = tales(...v); return v.map(x => (x === null || x === undefined ? r.resultado.valor : fx(x))); })() : v.map(fx);
  exige(mul(val[0], val[3]).equals(mul(val[1], val[2])), 'tales', 'los tramos no son proporcionales: las rectas no serían paralelas');
  const [a1, a2, b1, b2] = val.map(flo);
  exigeProporcion(a1, a2, 4);
  const L = new Lienzo();
  const O = [0, 0], da = [Math.cos(rad(8)), Math.sin(rad(8))], db = [Math.cos(rad(38)), Math.sin(rad(38))];
  const t0 = (a1 + a2) * 0.35, tb0 = t0 * b1 / a1;
  const A = [t0, t0 + a1, t0 + a1 + a2].map(t => por(da, t)), B = [tb0, tb0 + b1, tb0 + b1 + b2].map(t => por(db, t));
  L.linea([O, suma(A[2], por(da, a2 * 0.3))], 'figura'); L.linea([O, suma(B[2], por(db, b2 * 0.3))], 'figura');
  for (let j = 0; j < 3; j++) { const d = unit(resta(B[j], A[j])), m = largo(resta(B[j], A[j])) * 0.25; L.linea([suma(A[j], por(d, -m)), suma(B[j], por(d, m))], 'aux'); L.punto(A[j]); L.punto(B[j]); }
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const t = (k, j) => (v[j] === null || v[j] === undefined ? (R[k] ?? 'x') : rot(R[k] ?? true, v[j], { unidad: u, idioma: i0 }));
  const lbl = [t('a1', 0), t('a2', 1), t('b1', 2), t('b2', 3)];
  L.rotuloLado(A[0], A[1], lbl[0], B[1]); L.rotuloLado(A[1], A[2], lbl[1], B[1]);
  L.rotuloLado(B[0], B[1], lbl[2], A[1]); L.rotuloLado(B[1], B[2], lbl[3], A[1]);
  return L.dibujar({ ...opciones(o), datos: {},
    alt: conAlt(o, txt(`Dos rectas que salen de un mismo punto, cortadas por tres rectas paralelas a trazos; los tramos de la recta de abajo llevan ${lista(lbl.slice(0, 2).filter(Boolean), 'es')} y los de la de arriba, ${lista(lbl.slice(2).filter(Boolean), 'es')}.`,
      `Two lines from the same point, cut by three dashed parallel lines; the pieces on the lower line are labelled ${lista(lbl.slice(0, 2).filter(Boolean), 'en')} and those on the upper line, ${lista(lbl.slice(2).filter(Boolean), 'en')}.`)) });
}

/**
 * Triángulos en posición de Tales: el grande ABC y el pequeño AB'C' (B' en AB, C' en AC, B'C' paralelo a BC).
 * Medidas: ladoPeq (AB'), ladoGrande (AB) o tramo (B'B), otroPeq (AC'), otroGrande (AC), basePeq (B'C'), baseGrande
 * (BC). Se dibuja desde los lados grandes y k; `rotulos`: { ladoPeq, ladoGrande, tramo, otroPeq, otroGrande,
 * basePeq, baseGrande } (true, texto o null; la incógnita, 'x').
 */
export function talesTriangulos(o = {}) {
  const LG = o.ladoGrande ?? (o.tramo !== undefined && o.ladoPeq !== undefined ? add(o.ladoPeq, o.tramo) : null);
  exige(LG !== null && o.otroGrande !== undefined && o.baseGrande !== undefined, 'datos', 'el triángulo grande: AB (o AB\' y B\'B), AC y BC');
  exige(o.k !== undefined || o.ladoPeq !== undefined, 'datos', 'la razón k o AB\'');
  const k = o.k !== undefined ? fx(o.k) : div(o.ladoPeq, LG);
  exige(cmp(k, F(1, 5)) >= 0 && cmp(k, F(4, 5)) <= 0, 'razon', 'el triángulo pequeño, de 1/5 a 4/5 del grande');
  const [Av, Bv, Cv] = verticesTriangulo(o.baseGrande, o.otroGrande, LG);
  const kf = flo(k), B1 = por(Bv, kf), C1 = por(Cv, kf);
  const L = new Lienzo();
  L.region([[Av, B1, C1]], SOMBRA);
  L.linea([Av, Bv, Cv], 'figura', { cerrada: true });
  L.linea([B1, C1], 'figura');
  for (const [P, t, d] of [[Av, 'A', [-1, -0.3]], [Bv, 'B', [1, -0.5]], [Cv, 'C', [0, 1]], [B1, 'B′', [0, -1]], [C1, 'C′', [-1, 0.4]]]) { L.punto(P); L.rotuloPunto(P, t, d); }
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const val = { ladoPeq: o.ladoPeq ?? mul(LG, k), ladoGrande: LG, tramo: sub(LG, o.ladoPeq ?? mul(LG, k)), otroPeq: mul(o.otroGrande, k), otroGrande: o.otroGrande, basePeq: mul(o.baseGrande, k), baseGrande: o.baseGrande };
  const lbl = {};
  for (const key of Object.keys(val)) lbl[key] = rot(R[key], val[key], { unidad: u, idioma: i0 });
  const debajo = [0, -1e3];
  if (lbl.ladoPeq) L.rotuloLado(Av, B1, lbl.ladoPeq, [0, 1e3]);
  if (lbl.tramo) L.rotuloLado(B1, Bv, lbl.tramo, [B1[0], 1e3]);
  if (lbl.ladoGrande) L.rotuloLado(Av, Bv, lbl.ladoGrande, [Bv[0] / 2, 1e3]);
  const cen = por(suma(suma(Av, Bv), Cv), 1 / 3);
  if (lbl.otroPeq) L.rotuloLado(Av, C1, lbl.otroPeq, cen);
  if (lbl.otroGrande) L.rotuloLado(C1, Cv, lbl.otroGrande, cen);
  if (lbl.basePeq) L.rotuloLado(B1, C1, lbl.basePeq, Av);
  if (lbl.baseGrande) L.rotuloLado(Bv, Cv, lbl.baseGrande, Av);
  void debajo;
  const vistos = Object.values(lbl).filter(Boolean);
  return L.dibujar({ ...opciones(o), datos: { k },
    alt: conAlt(o, txt(`Triángulo ABC con un segmento B′C′ paralelo a BC que forma dentro un triángulo pequeño AB′C′, sombreado${vistos.length ? `; lleva los rótulos ${lista(vistos, 'es')}` : ''}.`,
      `Triangle ABC with a segment B′C′ parallel to BC that makes a small triangle AB′C′ inside it, shaded${vistos.length ? `; labelled ${lista(vistos, 'en')}` : ''}.`)) });
}

/**
 * Dos objetos verticales y sus sombras a la misma hora: alturas h1, h2 y sombras s1, s2 (h1/s1 = h2/s2; uno puede
 * faltar). `objetos`: [{ es, en }, { es, en }] (los nombres, para el texto alternativo). `rotulos`: { h1, s1, h2, s2 }.
 */
export function sombras(o = {}) {
  const v = [o.h1, o.s1, o.h2, o.s2];
  const nulos = v.filter(x => x === null || x === undefined).length;
  exige(nulos <= 1, 'incognita', 'como mucho un dato desconocido');
  const val = nulos ? (() => { const r = tales(...v); return v.map(x => (x === null || x === undefined ? r.resultado.valor : fx(x))); })() : v.map(fx);
  exige(mul(val[0], val[3]).equals(mul(val[1], val[2])), 'sombras', 'a la misma hora, altura y sombra son proporcionales');
  const [h1, s1, h2, s2] = val.map(flo);
  exige(h2 / h1 <= 40 && h1 / h2 <= 40, 'proporcion', 'los dos objetos, de 1 a 40 veces uno el otro');
  const L = new Lienzo();
  const sep = Math.max(s1, s2) * 0.25 + s1;
  const P1 = [0, 0], T1 = [0, h1], E1 = [s1, 0], P2 = [sep + 0.2 * s1, 0], T2 = [P2[0], h2], E2 = [P2[0] + s2, 0];
  L.linea([[-0.1 * s1, 0], [E2[0] + 0.1 * s2, 0]], 'fino');
  L.linea([P1, T1], 'resaltado'); L.linea([P2, T2], 'resaltado');
  L.linea([T1, E1], 'rayo'); L.linea([T2, E2], 'rayo');
  L.linea([P1, E1], 'figura'); L.linea([P2, E2], 'figura');
  L.recto(P1, E1, T1); L.recto(P2, E2, T2);
  const u = o.unidad === undefined ? 'm' : o.unidad, i0 = o.idioma ?? 'es', R = o.rotulos ?? {};
  const t = (k, j) => (v[j] === null || v[j] === undefined ? (R[k] ?? 'x') : rot(R[k] ?? true, v[j], { unidad: u, idioma: i0 }));
  const lbl = [t('h1', 0), t('s1', 1), t('h2', 2), t('s2', 3)];
  L.rotuloLado(P1, T1, lbl[0], E1); L.rotuloLado(P1, E1, lbl[1], T1); L.rotuloLado(P2, T2, lbl[2], E2); L.rotuloLado(P2, E2, lbl[3], T2);
  const ob = o.objetos ?? [txt('un poste', 'a post'), txt('un árbol', 'a tree')];
  return L.dibujar({ ...opciones(o), datos: {},
    alt: conAlt(o, txt(`${ob[0].es[0].toUpperCase() + ob[0].es.slice(1)} y ${ob[1].es}, de pie sobre el suelo, con sus sombras y los rayos de sol a trazos; las alturas llevan ${lista([lbl[0], lbl[2]].filter(Boolean), 'es')} y las sombras, ${lista([lbl[1], lbl[3]].filter(Boolean), 'es')}.`,
      `${ob[0].en[0].toUpperCase() + ob[0].en.slice(1)} and ${ob[1].en} standing on the ground, with their shadows and the dashed sun rays; the heights are labelled ${lista([lbl[0], lbl[2]].filter(Boolean), 'en')} and the shadows ${lista([lbl[1], lbl[3]].filter(Boolean), 'en')}.`)) });
}

/**
 * Un triángulo con los datos que se dan marcados (los lados con su medida, los ángulos con su arco y sus grados) y el
 * resto sin rotular, para «¿qué datos lo determinan?». Se dibuja con los datos de `forma` ({ a, b, c }: los tres
 * lados, que tienen que existir); `marcar`: los que se rotulan, de 'a', 'b', 'c', 'A', 'B', 'C'.
 */
export function trianguloDatos(o = {}) {
  const [a, b, c] = [o.a, o.b, o.c];
  const V = verticesTriangulo(a, b, c);   // A, B, C
  const [fa, fb, fc] = [a, b, c].map(flo);
  exige(Math.max(fa, fb, fc) / Math.min(fa, fb, fc) <= 4, 'proporcion', 'lados de 1 a 4 veces uno el otro');
  const ang = { A: Math.acos((fb * fb + fc * fc - fa * fa) / (2 * fb * fc)) * 180 / Math.PI, B: Math.acos((fa * fa + fc * fc - fb * fb) / (2 * fa * fc)) * 180 / Math.PI };
  ang.C = 180 - ang.A - ang.B;
  const L = new Lienzo();
  L.region([V]); L.linea(V, 'figura', { cerrada: true });
  const cen = por(suma(suma(V[0], V[1]), V[2]), 1 / 3);
  const u = o.unidad === undefined ? 'cm' : o.unidad, i0 = o.idioma ?? 'es', marcar = o.marcar ?? [];
  const lados = { c: [V[0], V[1]], a: [V[1], V[2]], b: [V[2], V[0]] };
  const vistos = [];
  for (const [k, [P, Qp]] of Object.entries(lados)) if (marcar.includes(k)) { const t = rot(true, o[k], { unidad: u, idioma: i0 }); vistos.push(t); L.rotuloLado(P, Qp, t, cen); }
  const verts = { A: [V[0], V[1], V[2]], B: [V[1], V[2], V[0]], C: [V[2], V[0], V[1]] };
  for (const k of ['A', 'B', 'C']) {
    const [P, P1, P2] = verts[k];
    L.rotuloPunto(P, k, resta(P, cen));
    if (marcar.includes(k)) {
      const g = o.grados?.[k] ?? Math.round(ang[k]);
      exige(Math.abs(g - ang[k]) < 0.6, 'angulo', `el ángulo ${k} de este triángulo mide unos ${ang[k].toFixed(1)}°, no ${g}°`);
      vistos.push(`${g}°`); L.angulo(P, P1, P2, `${g}°`);
    }
  }
  return L.dibujar({ ...opciones(o), datos: {},
    alt: conAlt(o, txt(`Triángulo ABC${vistos.length ? ` con estos datos marcados: ${lista(vistos, 'es')}` : ' sin datos'}; lo demás, sin medida.`, `Triangle ABC${vistos.length ? ` with these data marked: ${lista(vistos, 'en')}` : ' with no data'}; the rest is not measured.`)) });
}

// ─── Figura: mapa con cuadrícula ───────────────────────────────────────────────

const CELDA = 40;
/**
 * Un plano con cuadrícula: columnas con letra arriba (A, B, C…), filas con número a la izquierda (1 arriba), la
 * rosa de los vientos (N arriba) y los lugares, cada uno con su letra en un círculo. `camino`: lista de casillas
 * unidas por una línea (un recorrido). Devuelve además `casillas`: { 'B4': { x, y, w, h } } en coordenadas del
 * viewBox, para poner encima las zonas de toque (cada casilla, 44 px o más a 375 px con MAX_MAPA).
 */
export function mapa(o = {}) {
  const C = o.columnas ?? 6, Fi = o.filas ?? 5;
  exige(Number.isInteger(C) && C >= 2 && C <= MAX_MAPA[0] && Number.isInteger(Fi) && Fi >= 2 && Fi <= MAX_MAPA[1], 'tamano', `de 2 × 2 a ${MAX_MAPA.join(' × ')} casillas`);
  const lugares = o.lugares ?? [];
  const ocupadas = new Set();
  for (const l of lugares) {
    exige(l.col >= 0 && l.col < C && l.fila >= 1 && l.fila <= Fi, 'lugar', `${l.nombre?.es ?? l.letra} se sale del mapa`);
    const k = nombreCasilla(l.col, l.fila);
    exige(!ocupadas.has(k), 'lugar', `dos lugares en ${k}`);
    ocupadas.add(k);
  }
  const i0 = o.idioma ?? 'es';
  const partes = [], rotulos = [];
  const x0 = -30, y0 = -72, W = C * CELDA + 30 + 8, H = Fi * CELDA + 72 + 8;
  for (let i = 0; i <= C; i++) partes.push(`<path d="M${i * CELDA} 0 L${i * CELDA} ${Fi * CELDA}" stroke="${AUX}" stroke-width="1"/>`);
  for (let j = 0; j <= Fi; j++) partes.push(`<path d="M0 ${j * CELDA} L${C * CELDA} ${j * CELDA}" stroke="${AUX}" stroke-width="1"/>`);
  const texto = (t, x, y, extra = '') => { rotulos.push({ texto: t, x, y, w: anchoTexto(t), h: LETRA * 1.05 }); partes.push(`<text x="${r2(x)}" y="${r2(y)}" font-size="${LETRA}" text-anchor="middle" dominant-baseline="central" fill="${TINTA}"${extra}>${esc(t)}</text>`); };
  for (let i = 0; i < C; i++) texto(LETRAS[i], i * CELDA + CELDA / 2, -15);
  for (let j = 1; j <= Fi; j++) texto(String(j), -15, (j - 0.5) * CELDA);
  const centroDe = (col, fila) => [col * CELDA + CELDA / 2, (fila - 0.5) * CELDA];
  if (o.camino?.length > 1) partes.push(`<path d="${o.camino.map((cs, k) => { const p = centroDe(cs.col, cs.fila); return `${k ? 'L' : 'M'}${p[0]} ${p[1]}`; }).join(' ')}" fill="none" stroke="${RESALTE}" stroke-width="3" stroke-dasharray="7 4"/>`);
  for (const l of lugares) {
    const [x, y] = centroDe(l.col, l.fila);
    partes.push(`<circle cx="${x}" cy="${y}" r="13" fill="#fef3c7" stroke="${TINTA}" stroke-width="1.5"/>`);
    texto(l.letra, x, y, ' font-weight="bold"');
  }
  // La rosa de los vientos, arriba a la izquierda (encima de los números de fila): a la derecha encogería las casillas.
  partes.push(`<path d="M-15 -28 L-15 -48 M-20 -42 L-15 -48 L-10 -42" fill="none" stroke="${TINTA}" stroke-width="1.8"/>`);
  texto('N', -15, -60);
  const casillas = {};
  for (let i = 0; i < C; i++) for (let j = 1; j <= Fi; j++) casillas[nombreCasilla(i, j)] = { x: i * CELDA, y: (j - 1) * CELDA, w: CELDA, h: CELDA };
  const nombres = lugares.map(l => `${l.letra} (${(l.nombre ?? txt(l.letra, l.letra))[i0]})`);
  const alts = o.alt ?? txt(`Plano con una cuadrícula de ${C} columnas (de la A a la ${LETRAS[C - 1]}) y ${Fi} filas (de la 1 a la ${Fi}), con el norte hacia arriba${nombres.length ? `; están marcados ${lista(lugares.map(l => `${l.letra} (${(l.nombre ?? txt(l.letra, l.letra)).es})`), 'es')}` : ''}${o.camino?.length > 1 ? '; un camino a trazos une varias casillas' : ''}.`,
    `Plan with a grid of ${C} columns (A to ${LETRAS[C - 1]}) and ${Fi} rows (1 to ${Fi}), with north at the top${nombres.length ? `; it shows ${lista(lugares.map(l => `${l.letra} (${(l.nombre ?? txt(l.letra, l.letra)).en})`), 'en')}` : ''}${o.camino?.length > 1 ? '; a dashed path joins some squares' : ''}.`);
  for (const t of o.oculto ?? []) for (const k of ['es', 'en']) exige(!blanco(alts[k]).includes(blanco(t)), 'alt-da-la-respuesta', `el texto alternativo dice «${t}»: ${alts[k]}`);
  const a = alts[i0] ?? alts.es;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="geo-figura geo-mapa" viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="${esc(a)}" style="width:100%;max-width:${Math.round(Math.min(o.anchoMax ?? 480, W * 1.35))}px;height:auto;display:block;margin:0 auto"><title>${esc(a)}</title><rect x="0" y="0" width="${C * CELDA}" height="${Fi * CELDA}" fill="#f0fdf4"/>${partes.join('')}</svg>`;
  return { svg, alt: a, alts, datos: { columnas: C, filas: Fi }, puntos: {}, rotulos, viewBox: [x0, y0, W, H], escala: 1, casillas };
}
/** El lado de una casilla del mapa en px con la figura a lo ancho de una pantalla de 375 px. */
export const casillaPx = (r, anchoPx = ANCHO_375) => (CELDA * Math.min(anchoPx, Number(/max-width:(\d+)px/.exec(r.svg)[1]))) / r.viewBox[2];

// ─── Errores típicos ───────────────────────────────────────────────────────────

/** El valor equivocado si sirve (no es null, es positivo si es un número y no vale lo mismo que el bueno). */
function siSirve(mal, bien) {
  if (mal === null || mal === undefined) return null;
  if (mal instanceof Fraccion && mal.num <= 0) return null;
  if (mal instanceof Cantidad && mal.valor.num <= 0) return null;
  if (bien !== undefined && bien !== null && mismoValor(mal, bien)) return null;
  return mal;
}
const E = (fn, devuelve, ejemplo, es, en) => ({
  fn: (...args) => { try { return fn(...args); } catch (e) { if (e instanceof ErrorGeometria || e?.codigo) return null; throw e; } },
  devuelve, ejemplo, nombre: { es, en }, es, en,
});
const redondo = (q, cifras = 1) => { const r = raizAproximada(q, cifras); return r.aproximada ? r.valor : r.raiz; };
const hip = (a, b, cifras) => redondo(add(sq(a), sq(b)), cifras);
const cat = (c, b, cifras) => (cmp(c, b) > 0 ? redondo(sub(sq(c), sq(b)), cifras) : null);
const areaRect = (b, h) => mul(b, h);

/**
 * ERRORES_TIPICOS[id] = { fn, devuelve, ejemplo, nombre }. `devuelve`: 'numero' (una Fraccion: medidas sin unidad,
 * grados, razones) o 'nombre' ('si' | 'no' | 'determina' | 'no-determina'). Lo que se pide y lo que contesta el error,
 * en `ejemplo`. Con unidades, la práctica pone la suya (Cantidad) al valor que da el error.
 */
export const ERRORES_TIPICOS = Object.freeze({
  // Pitágoras
  'cateto-sumando': E((c, b, cifras = 1) => siSirve(hip(c, b, cifras), cat(c, b, cifras)), 'numero', 'cateto con hipotenusa 10 y cateto 6 → √136 ≈ 11,7 (es 8)', 'Ha sumado los cuadrados para hallar un cateto: el cateto que falta se halla restando a la hipotenusa²', 'Added the squares to find a leg: to find a missing leg, subtract from the hypotenuse²'),
  'hipotenusa-restando': E((a, b, cifras = 1) => siSirve(cmp(a, b) === 0 ? null : redondo(cmp(a, b) > 0 ? sub(sq(a), sq(b)) : sub(sq(b), sq(a)), cifras), hip(a, b, cifras)), 'numero', 'hipotenusa con catetos 6 y 8 → √28 ≈ 5,3 (es 10)', 'Ha restado los cuadrados para hallar la hipotenusa: la hipotenusa² es la suma de los cuadrados de los catetos', 'Subtracted the squares to find the hypotenuse: hypotenuse² is the sum of the squares of the legs'),
  'sin-raiz': E((a, b, buscado = 'hipotenusa') => siSirve(buscado === 'hipotenusa' ? add(sq(a), sq(b)) : sub(sq(a), sq(b)), buscado === 'hipotenusa' ? hip(a, b, 3) : cat(a, b, 3)), 'numero', 'catetos 6 y 8 → 100 (es 10)', 'Se ha quedado en x²: falta hacer la raíz cuadrada', 'Stopped at x²: the square root is still to do'),
  'sumar-lados': E((a, b, buscado = 'hipotenusa') => siSirve(buscado === 'hipotenusa' ? add(a, b) : sub(a, b), buscado === 'hipotenusa' ? hip(a, b, 3) : cat(a, b, 3)), 'numero', 'catetos 6 y 8 → 14 (es 10)', 'Ha sumado (o restado) los lados sin elevarlos al cuadrado', 'Added (or subtracted) the sides without squaring them'),
  'doble-en-vez-de-cuadrado': E((a, b, buscado = 'hipotenusa', cifras = 1) => siSirve(buscado === 'hipotenusa' ? redondo(add(mul(2, a), mul(2, b)), cifras) : (cmp(a, b) > 0 ? redondo(sub(mul(2, a), mul(2, b)), cifras) : null), buscado === 'hipotenusa' ? hip(a, b, cifras) : cat(a, b, cifras)), 'numero', 'catetos 6 y 8 → √28 ≈ 5,3 (es 10)', 'Ha multiplicado por 2 en lugar de elevar al cuadrado: 6² es 6 · 6, no 6 · 2', 'Multiplied by 2 instead of squaring: 6² is 6 · 6, not 6 · 2'),
  truncar: E((q, cifras = 1) => { const r = raizAproximada(q, cifras); return r.aproximada ? siSirve(r.truncada, r.valor) : null; }, 'numero', '√27 = 5,196… a las décimas → 5,1 (es 5,2)', 'Ha cortado los decimales en lugar de redondear: si la cifra siguiente es 5 o más, se sube', 'Cut off the decimals instead of rounding: if the next digit is 5 or more, round up'),
  'mitad-olvidada': E((c, entero, cifras = 1) => siSirve(cat(c, entero, cifras), cat(c, div(entero, 2), cifras)), 'numero', 'altura del isósceles de lado 13 y base 10 → √(13² − 10²) ≈ 8,3 (es 12)', 'Ha usado el lado entero: en el triángulo rectángulo está la mitad', 'Used the whole side: the right-angled triangle has only half of it'),
  'diagonales-enteras': E((D, d, cifras = 1) => siSirve(hip(D, d, cifras), hip(div(D, 2), div(d, 2), cifras)), 'numero', 'rombo de diagonales 12 y 16 → 20 (es 10)', 'Ha usado las diagonales enteras: el lado del rombo une las mitades', 'Used the whole diagonals: the side of a rhombus joins the halves'),
  // Áreas y perímetros
  'area-por-perimetro': E((perimetro, area) => siSirve(fx(perimetro), area), 'numero', 'rectángulo 6 × 4: se pide el área → 20 (es 24)', 'Ha calculado el perímetro: el área es lo que ocupa por dentro', 'Worked out the perimeter: the area is the space inside'),
  'perimetro-por-area': E((area, perimetro) => siSirve(fx(area), perimetro), 'numero', 'rectángulo 6 × 4: se pide el perímetro → 24 (es 20)', 'Ha calculado el área: el perímetro es lo que mide el borde', 'Worked out the area: the perimeter is the length of the edge'),
  'triangulo-sin-mitad': E((b, h) => siSirve(areaRect(b, h), div(areaRect(b, h), 2)), 'numero', 'base 8, altura 5 → 40 (es 20)', 'Le ha faltado dividir entre 2: el triángulo es la mitad del rectángulo', 'Forgot to divide by 2: a triangle is half the rectangle'),
  'trapecio-sin-mitad': E((B, b, h) => siSirve(mul(add(B, b), h), div(mul(add(B, b), h), 2)), 'numero', 'bases 10 y 6, altura 4 → 64 (es 32)', 'Le ha faltado dividir entre 2 en el trapecio', 'Forgot to divide by 2 in the trapezium'),
  'rombo-sin-mitad': E((D, d) => siSirve(mul(D, d), div(mul(D, d), 2)), 'numero', 'diagonales 10 y 6 → 60 (es 30)', 'Le ha faltado dividir entre 2: el rombo es la mitad del rectángulo de sus diagonales', 'Forgot to divide by 2: a rhombus is half the rectangle of its diagonals'),
  'lado-por-altura': E((base, ladoOblicuo, altura) => siSirve(mul(base, ladoOblicuo), mul(base, altura)), 'numero', 'romboide de base 8, lado 5 y altura 4 → 40 (es 32)', 'Ha multiplicado por el lado inclinado: la altura es la distancia en perpendicular', 'Multiplied by the slanting side: the height is the perpendicular distance'),
  'regular-sin-mitad': E((n, lado, apotema) => siSirve(mul(n, lado, apotema), div(mul(n, lado, apotema), 2)), 'numero', 'hexágono de lado 4 y apotema 3,5 → 84 (es 42)', 'Le ha faltado dividir entre 2: A = P · a : 2', 'Forgot to divide by 2: A = P · a ÷ 2'),
  'apotema-por-lado': E((n, lado, apotema) => siSirve(div(mul(n, lado, lado), 2), div(mul(n, lado, apotema), 2)), 'numero', 'hexágono de lado 4 y apotema 3,5 → 48 (es 42)', 'Ha usado el lado en lugar de la apotema', 'Used the side instead of the apothem'),
  'radio-por-diametro': E((d, que = 'area') => siSirve(que === 'area' ? mul(PI, sq(d)) : mul(2, PI, d), que === 'area' ? mul(PI, sq(div(d, 2))) : mul(PI, d)), 'numero', 'diámetro 10, área → 314 (es 78,5)', 'Ha usado el diámetro como radio: el radio es la mitad', 'Used the diameter as the radius: the radius is half of it'),
  'diametro-por-radio': E((r, que = 'area') => siSirve(que === 'area' ? mul(PI, sq(div(r, 2))) : mul(PI, r), que === 'area' ? mul(PI, sq(r)) : mul(2, PI, r)), 'numero', 'radio 10, longitud → 31,4 (es 62,8)', 'Ha usado el radio como diámetro', 'Used the radius as the diameter'),
  'longitud-por-area': E(r => siSirve(mul(2, PI, r), mul(PI, sq(r))), 'numero', 'radio 3, área → 18,84 (es 28,26)', 'Ha calculado la longitud de la circunferencia: el área es π · r²', 'Worked out the circumference: the area is π · r²'),
  'area-por-longitud': E(r => siSirve(mul(PI, sq(r)), mul(2, PI, r)), 'numero', 'radio 3, longitud → 28,26 (es 18,84)', 'Ha calculado el área: la longitud es 2 · π · r', 'Worked out the area: the circumference is 2 · π · r'),
  'sin-fraccion-de-giro': E((r, grados, que = 'area') => siSirve(que === 'area' ? mul(PI, sq(r)) : mul(2, PI, r), que === 'area' ? div(mul(PI, sq(r), grados), 360) : div(mul(2, PI, r, grados), 360)), 'numero', 'sector de 90° y radio 4 → 50,24 (es 12,56)', 'Ha calculado el círculo entero: el sector es la parte que abren sus grados (g : 360)', 'Worked out the whole circle: the sector is the fraction its angle opens (g ÷ 360)'),
  'grados-entre-cien': E((r, grados, que = 'area') => siSirve(que === 'area' ? div(mul(PI, sq(r), grados), 100) : div(mul(2, PI, r, grados), 100), que === 'area' ? div(mul(PI, sq(r), grados), 360) : div(mul(2, PI, r, grados), 360)), 'numero', 'sector de 90° y radio 4 → 45,216 (es 12,56)', 'Ha dividido los grados entre 100: una vuelta entera son 360°', 'Divided the degrees by 100: a full turn is 360°'),
  'sector-sin-radios': E((r, grados) => siSirve(div(mul(2, PI, r, grados), 360), add(div(mul(2, PI, r, grados), 360), mul(2, r))), 'numero', 'perímetro del sector de 90° y radio 4 → 6,28 (es 14,28)', 'Solo ha medido el arco: el borde del sector tiene también los dos radios', 'Only measured the arc: the edge of a sector also has the two radii'),
  'corona-restando-radios': E((R, r) => siSirve(mul(PI, sq(sub(R, r))), mul(PI, sub(sq(R), sq(r)))), 'numero', 'radios 5 y 3 → 12,56 (es 50,24)', 'Ha restado los radios antes de elevar: se restan las áreas de los dos círculos', 'Subtracted the radii before squaring: subtract the areas of the two circles'),
  'semicirculo-entero': E(r => siSirve(mul(PI, sq(r)), div(mul(PI, sq(r)), 2)), 'numero', 'semicírculo de radio 2 → 12,56 (es 6,28)', 'Ha contado el círculo entero: es medio', 'Counted the whole circle: it is half'),
  // Figuras compuestas (con el resultado de `compuesta`)
  'sumar-en-vez-de-restar': E(c => { const ps = c.piezas.restar; return ps ? siSirve(ps.reduce((s, x) => s.sumar(x.area).simplificar(), CERO), c.area) : null; }, 'numero', 'L de 10 × 8 sin 4 × 3 → 92 (es 68)', 'Ha sumado la parte que hay que quitar', 'Added the part that has to be taken away'),
  'restar-en-vez-de-sumar': E(c => { const ps = c.piezas.sumar; return ps && ps.length >= 2 ? siSirve(ps.slice(1).reduce((s, x) => s.restar(x.area).simplificar(), ps[0].area), c.area) : null; }, 'numero', 'casa: 40 + 12 → 28 (es 52)', 'Ha restado una pieza que había que sumar', 'Subtracted a piece that had to be added'),
  'olvida-pieza': E(c => { const ps = c.piezas.sumar ?? c.piezas.restar; return siSirve(ps[0].area, c.area); }, 'numero', 'ventana: solo el rectángulo → 6000 (es 7413)', 'Se ha dejado una pieza de la figura', 'Left out one piece of the shape'),
  'perimetro-con-cortes': E((c, modo = 'sumar') => (c.perimetro && c.cortes[modo]?.length ? siSirve(c.cortes[modo].reduce((s, k) => s.sumar(k.longitud).simplificar(), c.perimetro.valor), c.perimetro.valor) : null), 'numero', 'casa: con la línea entre el tejado y la pared → 36 (es 28)', 'Ha contado las líneas de dentro: el perímetro es solo el borde de fuera', 'Counted the lines inside: the perimeter is only the outside edge'),
  'perimetro-de-la-caja': E(c => { if (!c.perimetro) return null; const pts = c.contorno.flatMap(e => (e.t === 'seg' ? [e.de, e.a] : [[sub(e.c[0], e.r), sub(e.c[1], e.r)], [add(e.c[0], e.r), add(e.c[1], e.r)]])); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const mx = xs.reduce((m, x) => (cmp(x, m) > 0 ? x : m)), nx = xs.reduce((m, x) => (cmp(x, m) < 0 ? x : m)), my = ys.reduce((m, x) => (cmp(x, m) > 0 ? x : m)), ny = ys.reduce((m, x) => (cmp(x, m) < 0 ? x : m)); return siSirve(mul(2, add(sub(mx, nx), sub(my, ny))), c.perimetro.valor); }, 'numero', 'U de 10 × 8 con muesca de 3 de hondo → 36 (es 42)', 'Ha medido el rectángulo que la rodea: los entrantes también son borde', 'Measured the rectangle around it: the notches are part of the edge too'),
  // Ángulos de polígonos
  'suma-con-n': E(n => siSirve(F(180 * n), F(180 * (n - 2))), 'numero', 'pentágono → 900° (es 540°)', 'Ha multiplicado 180° por el número de lados: se multiplica por (n − 2), los triángulos en que se parte', 'Multiplied 180° by the number of sides: multiply by (n − 2), the triangles it splits into'),
  'suma-siempre-360': E(n => siSirve(F(360), F(180 * (n - 2))), 'numero', 'pentágono → 360° (es 540°)', 'Ha dado 360° como en el cuadrilátero: la suma crece con los lados', 'Gave 360° as for a quadrilateral: the sum grows with the number of sides'),
  'suma-por-interior': E(n => siSirve(F(180 * (n - 2)), F(180 * (n - 2), n)), 'numero', 'ángulo de un hexágono regular → 720° (es 120°)', 'Ha dado la suma de todos los ángulos: falta repartirla entre n', 'Gave the sum of all the angles: share it out among the n angles'),
  'central-por-interior': E(n => siSirve(F(360, n), F(180 * (n - 2), n)), 'numero', 'ángulo de un hexágono regular → 60° (es 120°)', 'Ha dado el ángulo central (360° : n): el interior es 180° menos ese', 'Gave the central angle (360° ÷ n): the interior one is 180° minus that'),
  // Desigualdad triangular y congruencia
  'degenerado-es-triangulo': E((a, b, c) => (trio(a, b, c).tipo === 'degenerado' ? 'si' : null), 'nombre', '3, 4 y 7 → «sí» (no: quedan tumbados)', 'Ha dado por bueno que la suma de dos lados sea justo el tercero: tiene que ser mayor', 'Accepted two sides adding up to exactly the third: they must add up to more'),
  'compara-uno-cualquiera': E((a, b, c) => { const ok = cmp(add(b, c), a) > 0 ? 'si' : 'no', bien = trio(a, b, c).tipo === 'triangulo' ? 'si' : 'no'; return ok === bien ? null : ok; }, 'nombre', '2, 3 y 9 comprobando solo 2 < 3 + 9 → «sí» (es «no»)', 'Ha comprobado un lado que no es el mayor: hay que comparar el mayor con la suma de los otros dos', 'Checked a side that is not the longest: compare the longest with the sum of the other two'),
  'tres-angulos-determinan': E(d => (determinaTriangulo(d).criterio === 'AAA' ? 'determina' : null), 'nombre', '50°, 60° y 70° → «lo determina» (no: hay muchos de distinto tamaño)', 'Con tres ángulos hay triángulos de muchos tamaños: son semejantes, no iguales', 'Three angles give triangles of many sizes: they are similar, not congruent'),
  'lla-como-lal': E(d => { const r = determinaTriangulo(d); return r.criterio === 'LLA' && !r.determina ? 'determina' : null; }, 'nombre', 'a = 5, b = 7 y el ángulo A de 40° → «lo determina» (salen dos)', 'El ángulo no es el que forman los dos lados: así puede haber dos triángulos distintos', 'The angle is not the one between the two sides: there can be two different triangles'),
  // Semejanza y Tales
  'razon-al-reves': E((original, copia) => siSirve(div(original, copia), div(copia, original)), 'numero', 'de 4 a 6 → 2/3 (es 3/2)', 'Ha dividido al revés: la razón es copia entre original', 'Divided the wrong way round: the scale factor is copy over original'),
  'proporcion-al-reves': E((a, b, c) => siSirve(div(mul(c, a), b), div(mul(c, b), a)), 'numero', 'x = c · b : a; poste de 2 m con 3 m de sombra y árbol con 18 m de sombra → 18 · 3 : 2 = 27 m (es 18 · 2 : 3 = 12 m)', 'Ha puesto la proporción al revés', 'Set up the proportion the wrong way round'),
  'sumar-la-diferencia': E((a, a2, b) => siSirve(add(b, sub(a2, a)), div(mul(b, a2), a)), 'numero', 'de 4 a 6, el lado 10 → 12 (es 15)', 'Ha sumado lo que crece un lado: en las figuras semejantes se multiplica por k', 'Added the increase of one side: in similar shapes you multiply by k'),
  'razon-k-en-areas': E((A, k) => siSirve(mul(A, k), mul(A, sq(k))), 'numero', 'área 10 y k = 3 → 30 (es 90)', 'Ha multiplicado el área por k: las áreas van por k²', 'Multiplied the area by k: areas go by k²'),
  'razon-k2-en-perimetros': E((P, k) => siSirve(mul(P, sq(k)), mul(P, k)), 'numero', 'perímetro 10 y k = 3 → 90 (es 30)', 'Ha multiplicado el perímetro por k²: los perímetros van por k', 'Multiplied the perimeter by k²: perimeters go by k'),
  'tramo-por-lado': E((peq, tramo, otroGrande) => siSirve(div(mul(otroGrande, peq), tramo), div(mul(otroGrande, peq), add(peq, tramo))), 'numero', 'AB′ = 4, B′B = 2, BC = 9 → 18 (es 6)', 'Ha usado el tramo B′B como si fuera el lado AB: AB = AB′ + B′B', 'Used the piece B′B as if it were side AB: AB = AB′ + B′B'),
  'tales-cruzado': E((a1, a2, b1) => siSirve(div(mul(a1, b1), a2), div(mul(a2, b1), a1)), 'numero', '2/3 = 4/x → 8/3 (es 6)', 'Ha emparejado los tramos que no se corresponden', 'Matched up pieces that do not correspond'),
  'escala-al-reves': E((medida, escala) => siSirve(div(medida, escala), mul(medida, escala)), 'numero', '3 cm con escala 1 : 100 → 0,03 (es 300 cm)', 'Ha dividido por la escala: para pasar del plano a la realidad se multiplica', 'Divided by the scale: from the plan to real life you multiply'),
  'escala-sin-cambiar-unidad': E((medida, escala, unidad = 'm') => siSirve(Q(mul(medida, escala), unidad), Q(div(mul(medida, escala), FACTOR_CM[unidad] ?? 1), unidad)), 'numero', '3 cm con escala 1 : 100 → 300 m (es 3 m)', 'Ha multiplicado bien pero no ha cambiado de unidad: el resultado está en la unidad del plano', 'Multiplied correctly but did not change the unit: the answer is in the unit of the plan'),
});

/** Lo que nunca es distractor ni fallo. */
export const NO_ES_ERROR = Object.freeze({
  'mas-cifras': txt('Dar la raíz bien redondeada con más decimales de los pedidos (7,21 por 7,2)', 'Giving the root correctly rounded with more decimals than asked (7.21 for 7.2)'),
  'raiz-exacta': txt('Dejar la raíz sin hacer (√52 por 7,2): es el valor exacto', 'Leaving the root as it is (√52 for 7.2): it is the exact value'),
  'razon-fraccion-o-decimal': txt('La razón como fracción o como decimal (3/2 o 1,5); simplificada o no (6/4)', 'The scale factor as a fraction or a decimal (3/2 or 1.5); simplified or not (6/4)'),
  'aal-es-ala': txt('Un lado y dos ángulos cualesquiera determinan el triángulo: el tercer ángulo sale de 180°', 'One side and any two angles fix the triangle: the third angle comes from 180°'),
  'lla-que-determina': txt('Dos lados y un ángulo que no forman, si el lado opuesto al ángulo es el mayor: también lo determinan', 'Two sides and an angle not between them, when the side opposite the angle is the longer one: they fix it too'),
  'sss-sas-asa': txt('LLL, LAL, ALA en español; SSS, SAS, ASA en inglés', 'LLL, LAL, ALA in Spanish; SSS, SAS, ASA in English'),
  'otra-descomposicion': txt('Descomponer la figura de otra manera (sumando o restando): el área es la misma', 'Splitting the shape another way (adding or subtracting): the area is the same'),
  'perimetro-con-hueco': txt('En una figura con un hueco, el perímetro es ambiguo (¿con el borde de dentro?): no se pregunta', 'In a shape with a hole the perimeter is ambiguous (with the inner edge?): it is not asked'),
  'otra-unidad': txt('Dar la medida en otra unidad cuando no se pide la unidad (3 m por 300 cm)', 'Giving the measurement in another unit when the unit is not asked (3 m for 300 cm)'),
  'norte-arriba': txt('Decir «arriba» por norte en un plano con el norte arriba', 'Saying “up” for north on a plan with north at the top'),
});

/** [{ valor, error }] de los candidatos que sirven (ver la cabecera). Baraja antes si son más de los que caben. */
export function distractores(candidatos, correcta) {
  const vistos = [correcta];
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

// ─── Huella ────────────────────────────────────────────────────────────────────

export const huella = huellaFnv;
const claveValor = v => {
  if (v === null || v === undefined) return 'x';
  if (typeof v === 'string') { try { v = fx(v); } catch { return v; } }
  if (typeof v === 'number' && !Number.isInteger(v)) return String(v);
  if (Array.isArray(v)) return `[${v.map(claveValor).join(',')}]`;
  const c = v instanceof Cantidad ? v : new Cantidad(fx(v), null);
  const b = c.unidad ? c.valorBase() : c.valor;
  return `${b.num}/${b.den}`;
};
const SIMETRICAS = { marco: [['W', 'H'], ['w', 'h']], agujero: [['W', 'H']], 'diagonal-rectangulo': [['base', 'altura']], 'lado-rombo': [['D', 'd']] };
/**
 * El caso normalizado por valor: Pitágoras como en geometria.js (qué se sabe: catetos y hipotenusa), y las cifras;
 * una figura con dos medidas que se pueden cambiar sin cambiar el caso (marco, rectángulo con agujero, diagonal del
 * rectángulo, rombo), con ellas ordenadas; lo demás, por sus claves ordenadas.
 */
export function normalizarCaso(tipo, datos) {
  if (tipo === 'pitagoras') return `${normalizarCaso1('pitagoras', datos)}|cifras=${datos.cifras ?? 1}`;
  const d = { ...datos };
  const parejas = SIMETRICAS[tipo] ?? SIMETRICAS[d.plantilla] ?? [];
  const partes = [];
  for (const par of parejas) if (par.every(k => k in d)) { partes.push(`{${par.map(k => claveValor(d[k])).sort().join(',')}}`); par.forEach(k => delete d[k]); }
  return `${tipo}|${partes.join('|')}${partes.length ? '|' : ''}${Object.keys(d).sort().map(k => `${k}=${claveValor(d[k])}`).join('|')}`;
}
export const huellaCaso = (tipo, datos) => huella(normalizarCaso(tipo, datos));

// ─── Contextos ─────────────────────────────────────────────────────────────────
// Cada contexto lleva su cota escrita aquí, con el porqué, y `dentroDeCota` la comprueba por otro camino que el
// generador (las raíces con sus cuadrados, la escala con la medida real…). Rango: [mín, máx, paso].

const enRango = (v, [a, b, p]) => cmp(v, a) >= 0 && cmp(v, b) <= 0 && div(sub(v, a), p).esEntera();
const sortear = ([a, b, p], rng) => add(a, mul(p, rng.entero(0, Math.floor(flo(div(sub(b, a), p)) + 1e-9))));
const sqEnRango = (s, [a, b]) => cmp(s, sq(a)) >= 0 && cmp(s, sq(b)) <= 0;

/**
 * Pitágoras en contexto (2.º: el resultado puede no ser exacto; se da a las décimas). `roles`: { c, catetos: [x, y] }.
 * `rangos` de los tres lados (el de la incógnita se comprueba sobre su cuadrado); `razones`: [[p, q, mín, máx]] con
 * mín ≤ p / q ≤ máx (comprobado con cuadrados, exacto).
 */
const CP = (id, unidad, roles, rangos, razones, preguntas, es, en, extra = {}) => Object.freeze({ id, familia: 'pitagoras', unidad, roles, rangos, razones, preguntas, es, en, ...extra });
const CS = (id, extra) => Object.freeze({ id, familia: 'semejanza', ...extra });
const CC = (id, plantilla, unidad, rangos, extra) => Object.freeze({ id, familia: 'compuesta', plantilla, unidad, rangos, ...extra });
const FACTORES_SOMBRA = ['0,5', '0,6', '0,75', '0,8', '1', '1,2', '1,25', '1,5', '2', '2,5', '3'];

export const CONTEXTOS = Object.freeze([
  // ── Pitágoras ──
  // Escalera de mano: lo alto, al menos 2,5 veces el pie (unos 68°; más tumbada, resbala: la cota de la tarea 287 de 1.º).
  CP('escalera', 'm', { c: 'largo', catetos: ['pie', 'altura'] }, { largo: [2, 8, '0,5'], pie: ['0,5', '2,5', '0,1'], altura: ['1,5', '7,9', '0,1'] }, [['altura', 'pie', '2,5', 16]], ['altura', 'pie'], {
    altura: 'Una escalera de mano de {largo} está apoyada en una pared, con el pie a {pie} de la pared. ¿A qué altura llega? Da el resultado a las décimas.',
    pie: 'Una escalera de mano de {largo} está apoyada en una pared y llega a {altura} de altura. ¿A qué distancia de la pared está su pie? Da el resultado a las décimas.',
  }, {
    altura: 'A ladder (escalera) {largo} long leans against a wall with its foot {pie} from the wall. How high up the wall does it reach? Give the answer to 1 decimal place.',
    pie: 'A ladder (escalera) {largo} long leans against a wall and reaches {altura} up it. How far from the wall is its foot? Give the answer to 1 decimal place.',
  }),
  // Rampa: sube del 4 % al 20 % (las de carga; las de silla de ruedas, del 6 % al 10 %).
  CP('rampa', 'm', { c: 'rampa', catetos: ['altura', 'horizontal'] }, { rampa: [1, 12, '0,5'], altura: ['0,1', '1,5', '0,05'], horizontal: [1, 12, '0,5'] }, [['altura', 'horizontal', '0,04', '0,2']], ['rampa', 'horizontal'], {
    rampa: 'Una rampa sube {altura} en {horizontal} de distancia horizontal. ¿Cuánto mide la rampa? Da el resultado a las décimas.',
    horizontal: 'Una rampa de {rampa} sube {altura}. ¿Cuánto mide su distancia horizontal? Da el resultado a las décimas.',
  }, {
    rampa: 'A ramp (rampa) rises {altura} over a horizontal distance of {horizontal}. How long is the ramp? Give the answer to 1 decimal place.',
    horizontal: 'A ramp (rampa) {rampa} long rises {altura}. What is its horizontal distance? Give the answer to 1 decimal place.',
  }),
  // Televisor 16 : 9 (alto entre ancho de 0,55 a 0,58), de 50 a 160 cm de ancho: de 23" a 73" de diagonal.
  CP('pantalla', 'cm', { c: 'diagonal', catetos: ['ancho', 'alto'] }, { diagonal: [57, 185, 1], ancho: [50, 160, 1], alto: [28, 92, 1] }, [['alto', 'ancho', '0,55', '0,58']], ['diagonal'], {
    diagonal: 'La pantalla de un televisor mide {ancho} de ancho y {alto} de alto. Las pantallas se miden por su diagonal: ¿cuánto mide? Da el resultado a las décimas.',
  }, {
    diagonal: 'A TV screen is {ancho} wide and {alto} tall. Screens are measured by their diagonal: how long is it? Give the answer to 1 decimal place.',
  }),
  // Teléfono móvil: de 6,5 a 7,8 cm de ancho y de 14 a 16,5 de alto (alto entre ancho de 1,9 a 2,3).
  CP('movil', 'cm', { c: 'diagonal', catetos: ['ancho', 'alto'] }, { diagonal: [15, 18, '0,1'], ancho: ['6,5', '7,8', '0,1'], alto: [14, '16,5', '0,1'] }, [['alto', 'ancho', '1,9', '2,3']], ['diagonal'], {
    diagonal: 'La pantalla del móvil de {n1} mide {ancho} de ancho y {alto} de alto. ¿Cuánto mide su diagonal? Da el resultado a las décimas.',
  }, {
    diagonal: '{n1}’s phone screen is {ancho} wide and {alto} tall. How long is its diagonal? Give the answer to 1 decimal place.',
  }, { personajes: 1 }),
  // Cometa: de 10 a 50 m de cuerda; la cometa, más alta que lejos (de 0,8 a 4 veces).
  CP('cometa', 'm', { c: 'cuerda', catetos: ['distancia', 'altura'] }, { cuerda: [10, 50, 1], distancia: [3, 30, 1], altura: [6, 45, 1] }, [['altura', 'distancia', '0,8', 4]], ['altura', 'cuerda'], {
    altura: '{n1} vuela una cometa con {cuerda} de cuerda bien tensa. La cometa está justo encima de un punto que queda a {distancia} de su mano. ¿A qué altura de su mano está? Da el resultado a las décimas.',
    cuerda: 'Una cometa está a {altura} por encima de la mano de {n1}, justo encima de un punto a {distancia} de su mano. ¿Cuánta cuerda tensa ha soltado? Da el resultado a las décimas.',
  }, {
    altura: '{n1} is flying a kite (cometa) on {cuerda} of tight string. The kite is right above a point {distancia} from their hand. How high above their hand is it? Give the answer to 1 decimal place.',
    cuerda: 'A kite (cometa) is {altura} above {n1}’s hand, right above a point {distancia} from their hand. How much tight string has {n1} let out? Give the answer to 1 decimal place.',
  }, { personajes: 1 }),
  // Campo de fútbol: de 90 a 120 m de largo y de 45 a 90 de ancho (el reglamento), ancho de 0,5 a 0,75 del largo.
  CP('campo', 'm', { c: 'diagonal', catetos: ['largo', 'ancho'] }, { diagonal: [100, 150, 1], largo: [90, 120, 1], ancho: [45, 90, 1] }, [['ancho', 'largo', '0,5', '0,75']], ['diagonal'], {
    diagonal: 'Un campo de fútbol mide {largo} de largo y {ancho} de ancho. {n1} lo cruza en línea recta de una esquina a la contraria. ¿Cuántos metros recorre? Da el resultado a las décimas.',
  }, {
    diagonal: 'A football pitch is {largo} long and {ancho} wide. {n1} crosses it in a straight line from one corner to the opposite one. How many metres do they run? Give the answer to 1 decimal place.',
  }, { personajes: 1 }),
  // Cable de un poste: poste de 3 a 12 m; el cable llega al suelo a entre 0,2 y 1 vez la altura del poste.
  CP('cable-poste', 'm', { c: 'cable', catetos: ['distancia', 'poste'] }, { cable: [3, 15, '0,5'], distancia: [1, 8, '0,5'], poste: [3, 12, '0,5'] }, [['distancia', 'poste', '0,2', 1]], ['cable', 'poste'], {
    cable: 'Un cable tenso va de lo alto de un poste de {poste} a un punto del suelo a {distancia} del pie del poste. ¿Cuánto mide el cable? Da el resultado a las décimas.',
    poste: 'Un cable tenso de {cable} va de lo alto de un poste a un punto del suelo a {distancia} de su pie. ¿Cuánto mide el poste? Da el resultado a las décimas.',
  }, {
    cable: 'A tight cable goes from the top of a pole (poste) {poste} tall to a point on the ground {distancia} from its foot. How long is the cable? Give the answer to 1 decimal place.',
    poste: 'A tight cable {cable} long goes from the top of a pole (poste) to a point on the ground {distancia} from its foot. How tall is the pole? Give the answer to 1 decimal place.',
  }),
  // Puerta: de 1,9 a 2,2 m de alto y de 0,6 a 1 m de ancho (un tablero que se mete en diagonal).
  CP('puerta', 'm', { c: 'diagonal', catetos: ['ancho', 'alto'] }, { diagonal: [2, '2,5', '0,01'], ancho: ['0,6', 1, '0,05'], alto: ['1,9', '2,2', '0,05'] }, [], ['diagonal'], {
    diagonal: 'Una puerta mide {alto} de alto y {ancho} de ancho. Para meter un tablero muy grande hay que pasarlo en diagonal. ¿Cuánto mide la diagonal de la puerta? Da el resultado a las centésimas.',
  }, {
    diagonal: 'A door is {alto} tall and {ancho} wide. A very big board has to go through it diagonally. How long is the diagonal of the door? Give the answer to 2 decimal places.',
  }, { cifras: 2 }),

  // ── Semejanza ──
  // Sombras: a la misma hora, sombra entre altura igual para los dos (de 0,5 a 3: sol alto o de media tarde).
  CS('sombra-arbol', { tipo: 'sombra', ref: txt('un poste', 'a post'), refAltura: [1, 3, '0,5'], objeto: txt('un árbol', 'a tree'), objAltura: [3, 30, '0,5'], unidad: 'm', preguntas: ['altura'] }),
  CS('sombra-edificio', { tipo: 'sombra', ref: txt('una persona', 'a person'), refAltura: ['1,5', '1,9', '0,05'], objeto: txt('un edificio', 'a building'), objAltura: [6, 60, 1], unidad: 'm', preguntas: ['altura'] }),
  CS('sombra-farola', { tipo: 'sombra', ref: txt('un palo', 'a stick'), refAltura: ['0,8', 2, '0,1'], objeto: txt('una farola', 'a street lamp'), objAltura: [3, 10, '0,5'], unidad: 'm', preguntas: ['altura', 'sombra'] }),
  // Plano de una casa a escala 1 : 50, 1 : 100 o 1 : 200: medidas reales de 2 a 15 m y en el plano de 1 a 25 cm.
  CS('plano', { tipo: 'escala', escalas: [50, 100, 200], real: [2, 15, '0,5'], unidadReal: 'm', plano: [1, 25], preguntas: ['real', 'plano'] }),
  // Mapa: escalas de 1 : 10 000 a 1 : 200 000; de 1 a 20 cm en el mapa; de 0,2 a 40 km de verdad.
  CS('mapa', { tipo: 'escala', escalas: [10000, 25000, 50000, 100000, 200000], planoRango: [1, 20, '0,5'], unidadReal: 'km', realRango: ['0,2', 40], preguntas: ['real'] }),
  // Maqueta de un coche (1 : 18, 1 : 24 o 1 : 43): el coche de verdad mide de 3,5 a 5 m.
  CS('maqueta-coche', { tipo: 'escala', escalas: [18, 24, 43], planoRango: [8, 27, '0,5'], unidadReal: 'm', realRango: ['3,5', 5], preguntas: ['real'] }),
  // Maqueta de un edificio (1 : 100, 1 : 200 o 1 : 500): de 8 a 120 m de alto.
  CS('maqueta-edificio', { tipo: 'escala', escalas: [100, 200, 500], planoRango: [5, 60, 1], unidadReal: 'm', realRango: [8, 120], preguntas: ['real'] }),
  // Foto ampliada: los tamaños de revelado y k de 1,5 a 3, con la copia de 60 cm como mucho.
  CS('foto', { tipo: 'foto', originales: [[9, 13], [10, 15], [13, 18], [15, 20]], razones: ['1,5', 2, '2,5', 3], unidad: 'cm', preguntas: ['alto'] }),
  // Superficie real desde el plano (k² en las áreas): una habitación de 2,5 a 8 m por lado, escala 1 : 50 o 1 : 100.
  CS('plano-superficie', { tipo: 'superficie', escalas: [50, 100], real: ['2,5', 8, '0,5'], preguntas: ['area'] }),

  // ── Figuras compuestas ──
  // Parcela en L: de 20 a 60 m de largo; el trozo que falta, de un 30 % a un 60 % de cada lado.
  CC('parcela-L', 'L', 'm', { W: [20, 60, 2], H: [15, 50, 1], w: [6, 36, 1], h: [5, 35, 1] }, { partes: [['w', 'W', '0,3', '0,6'], ['h', 'H', '0,3', '0,7']], preguntas: ['area', 'perimetro'] }),
  // Habitación en L: de 4 a 9 m por 3 a 7 m, a medios metros.
  CC('habitacion-L', 'L', 'm', { W: [4, 9, '0,5'], H: [3, 7, '0,5'], w: [1, '5,5', '0,5'], h: [1, '4,5', '0,5'] }, { partes: [['w', 'W', '0,25', '0,6'], ['h', 'H', '0,25', '0,6']], preguntas: ['area', 'perimetro'], personajes: 1 }),
  // Patio en U: de 10 a 24 m de ancho; la muesca, de un 30 % a un 60 % del ancho y de un 30 % a un 70 % del alto.
  CC('patio-U', 'U', 'm', { W: [10, 24, 2], H: [8, 20, 1], a: [3, 14, 1], b: [3, 14, 1] }, { partes: [['a', 'W', '0,3', '0,6'], ['b', 'H', '0,3', '0,7']], preguntas: ['area', 'perimetro'] }),
  // Fachada con tejado: de 6 a 16 m de ancho y 3 a 8 de alto; el tejado, de una terna, con pendiente de 0,4 a 1 (22° a 45°).
  CC('fachada', 'casa', 'm', { H: [3, 8, '0,5'] }, { terna: { mitad: 'W', alto: 't', lado: 's', mitadRango: [3, 8], pendiente: ['0,4', 1] }, preguntas: ['area', 'perimetro'] }),
  // Ventana de medio punto: de 60 a 160 cm de ancho (radio entero) y alto de 0,8 a 2,5 veces el ancho.
  CC('ventana', 'ventana', 'cm', { W: [60, 160, 10], H: [80, 200, 10] }, { partes: [['H', 'W', '0,8', '2,5']], preguntas: ['area', 'perimetro'] }),
  // Pista de atletismo: rectas de 80 a 100 m y diámetro de 60 a 74 m (una vuelta por dentro, unos 400 m).
  CC('pista', 'pista', 'm', { L: [80, 100, 2], D: [60, 74, 2] }, { preguntas: ['area', 'perimetro'] }),
  // Marco de un cuadro: de 20 a 80 cm de ancho, con un borde igual por los cuatro lados de 2 a 8 cm.
  CC('marco-cuadro', 'marco', 'cm', { W: [20, 80, 2], H: [16, 60, 2] }, { borde: [2, 8, 1], partes: [['H', 'W', '0,5', 2]], preguntas: ['area'] }),
  // Jardín con una fuente redonda: de 8 a 30 m por lado y una fuente de 1 a 4 m de radio, a 1 m del borde como poco.
  CC('jardin-fuente', 'agujero', 'm', { W: [8, 30, 1], H: [8, 30, 1], r: [1, 4, '0,5'] }, { partes: [['H', 'W', '0,5', 2]], margen: 1, preguntas: ['area'] }),
  // Chapa con un bocado redondo en una esquina: de 20 a 60 cm, radio de 5 a 15 cm y como mucho la mitad del lado menor.
  CC('chapa-bocado', 'bocado', 'cm', { W: [20, 60, 2], H: [20, 60, 2], r: [5, 15, 1] }, { partes: [['H', 'W', '0,5', 2], ['r', 'W', '0,1', '0,5'], ['r', 'H', '0,1', '0,5']], preguntas: ['area', 'perimetro'] }),
  // Señal en forma de flecha: cuerpo de 30 a 80 cm por 8 a 20 cm; la punta, de una terna, que sobresale 4 cm o más por cada lado.
  // Como todas las compuestas, de 1 : 4 como mucho entre el largo y el alto (más estirada no se lee a 375 px).
  CC('senal-flecha', 'flecha', 'cm', { L: [30, 80, 5], h: [8, 20, 2] }, { terna: { mitad: 'B', alto: 't', lado: 's', mitadRango: [8, 30], altoRango: [10, 40] }, preguntas: ['area', 'perimetro'] }),
]);

const TEXTOS_SEMEJANZA = {
  sombra: {
    altura: [(c, d) => `A la misma hora, ${c.ref.es} de {h1} da una sombra de {s1} y ${c.objeto.es} da una sombra de {s2}. ¿Cuánto mide ${c.objeto.es.replace(/^un[a]? /, m => (m === 'un ' ? 'el ' : 'la '))}?`, (c, d) => `At the same time of day, ${c.ref.en} {h1} tall casts a shadow of {s1} and ${c.objeto.en} casts a shadow of {s2}. How tall is the ${c.objeto.en.replace(/^an? /, '')}?`],
    sombra: [(c, d) => `A la misma hora, ${c.ref.es} de {h1} da una sombra de {s1}. ¿Qué sombra da ${c.objeto.es} de {h2}?`, (c, d) => `At the same time of day, ${c.ref.en} {h1} tall casts a shadow of {s1}. How long is the shadow of ${c.objeto.en} {h2} tall?`],
  },
  escala: {
    real: [(c, d) => ({ plano: 'En el plano de una casa, a escala {escala}, el salón mide {plano} de largo. ¿Cuánto mide de verdad?', mapa: 'En un mapa a escala {escala}, dos pueblos están a {plano}. ¿A cuántos kilómetros están de verdad?', 'maqueta-coche': 'La maqueta de un coche, a escala {escala}, mide {plano} de largo. ¿Cuánto mide el coche de verdad?', 'maqueta-edificio': 'La maqueta de un edificio, a escala {escala}, mide {plano} de alto. ¿Cuánto mide el edificio de verdad?' }[c.id]),
      (c, d) => ({ plano: 'On a plan of a house drawn to a scale of {escala}, the living room is {plano} long. How long is it in real life?', mapa: 'On a map with a scale of {escala}, two villages are {plano} apart. How many kilometres apart are they in real life?', 'maqueta-coche': 'A model car at a scale of {escala} is {plano} long. How long is the real car?', 'maqueta-edificio': 'A model of a building at a scale of {escala} is {plano} tall. How tall is the real building?' }[c.id])],
    plano: [() => 'Una habitación mide {real} de largo. ¿Cuánto medirá en un plano a escala {escala}?', () => 'A room is {real} long. How long will it be on a plan drawn to a scale of {escala}?'],
  },
  foto: { alto: [() => 'Una foto de {w} por {h} se amplía y el lado de {w} pasa a medir {w2}. ¿Cuánto mide ahora el otro lado?', () => 'A photo {w} by {h} is enlarged so that the side of {w} becomes {w2}. How long is the other side now?'] },
  superficie: { area: [() => 'En un plano a escala {escala}, una habitación rectangular mide {l1} por {l2}. ¿Cuántos metros cuadrados mide de verdad?', () => 'On a plan drawn to a scale of {escala}, a rectangular room is {l1} by {l2}. How many square metres is it in real life?'] },
};
const TEXTOS_COMPUESTA = {
  'parcela-L': ['Una parcela tiene la forma y las medidas del dibujo.', 'A plot of land has the shape and measurements in the picture.', { area: ['¿Cuántos metros cuadrados mide?', 'What is its area in square metres?'], perimetro: ['¿Cuántos metros de valla hacen falta para rodearla?', 'How many metres of fence are needed to go all round it?'] }],
  'habitacion-L': ['La habitación de {n1} tiene la forma y las medidas del dibujo.', '{n1}’s bedroom has the shape and measurements in the picture.', { area: ['¿Cuántos metros cuadrados de suelo tiene?', 'How many square metres of floor does it have?'], perimetro: ['¿Cuántos metros de rodapié (la tira de abajo de las paredes) hacen falta, sin descontar la puerta?', 'How many metres of skirting board (rodapié) are needed, not taking off the door?'] }],
  'patio-U': ['Un patio tiene la forma y las medidas del dibujo.', 'A playground has the shape and measurements in the picture.', { area: ['¿Cuántos metros cuadrados mide?', 'What is its area in square metres?'], perimetro: ['¿Cuántos metros mide su borde?', 'How long is its edge in metres?'] }],
  fachada: ['La fachada de una casa tiene la forma y las medidas del dibujo.', 'The front of a house has the shape and measurements in the picture.', { area: ['¿Cuántos metros cuadrados hay que pintar (sin descontar ventanas)?', 'How many square metres must be painted (not taking off windows)?'], perimetro: ['¿Cuántos metros mide su borde?', 'How long is its edge in metres?'] }],
  ventana: ['Una ventana de medio punto tiene las medidas del dibujo (arriba, medio círculo). Usa π ≈ 3,14.', 'An arched window has the measurements in the picture (a semicircle on top). Use π ≈ 3.14.', { area: ['¿Cuántos centímetros cuadrados de cristal lleva?', 'How many square centimetres of glass does it have?'], perimetro: ['¿Cuántos centímetros de marco tiene alrededor?', 'How many centimetres of frame go all round it?'] }],
  pista: ['Una pista de atletismo tiene dos rectas y dos semicírculos, con las medidas del dibujo. Usa π ≈ 3,14.', 'A running track has two straights and two semicircles, with the measurements in the picture. Use π ≈ 3.14.', { area: ['¿Cuántos metros cuadrados de césped hay dentro?', 'How many square metres of grass are inside?'], perimetro: ['¿Cuántos metros mide una vuelta por el borde de dentro?', 'How many metres is one lap along the inside edge?'] }],
  'marco-cuadro': ['Un marco de fotos tiene las medidas del dibujo.', 'A photo frame has the measurements in the picture.', { area: ['¿Cuántos centímetros cuadrados de madera tiene el marco (sin el hueco)?', 'How many square centimetres of wood does the frame have (without the hole)?'] }],
  'jardin-fuente': ['Un jardín rectangular tiene una fuente redonda en medio, con las medidas del dibujo. Usa π ≈ 3,14.', 'A rectangular garden has a round fountain in the middle, with the measurements in the picture. Use π ≈ 3.14.', { area: ['¿Cuántos metros cuadrados de césped hay?', 'How many square metres of grass are there?'] }],
  'chapa-bocado': ['A una chapa rectangular se le ha cortado un cuarto de círculo en una esquina, con las medidas del dibujo. Usa π ≈ 3,14.', 'A quarter circle has been cut from one corner of a rectangular metal sheet, with the measurements in the picture. Use π ≈ 3.14.', { area: ['¿Cuántos centímetros cuadrados de chapa quedan?', 'How many square centimetres of sheet are left?'], perimetro: ['¿Cuántos centímetros mide su borde?', 'How long is its edge in centimetres?'] }],
  'senal-flecha': ['Una señal tiene forma de flecha, con las medidas del dibujo.', 'A sign is shaped like an arrow, with the measurements in the picture.', { area: ['¿Cuántos centímetros cuadrados mide?', 'What is its area in square centimetres?'], perimetro: ['¿Cuántos centímetros de cinta reflectante hacen falta para el borde?', 'How many centimetres of reflective tape are needed for the edge?'] }],
};

/** El contexto con ese id (lanza si no existe). */
export function contexto(id) {
  const c = CONTEXTOS.find(x => x.id === id);
  exige(c, 'contexto', `No hay contexto ${id}`);
  return c;
}
export const contextosDe = familia => CONTEXTOS.filter(c => c.familia === familia);

const casoPitagoras = (ctx, datos, incognita) => {
  const r = ctx.roles, [x, y] = r.catetos, cifras = ctx.cifras ?? 1;
  const v = k => datos[k].valor;
  const p = incognita === r.c ? pitagoras({ a: v(x), b: v(y), incognita: 'c', cifras, unidad: ctx.unidad })
    : pitagoras({ c: v(r.c), b: v(incognita === x ? y : x), incognita: 'a', cifras, unidad: ctx.unidad });
  return p;
};

/** Un caso al azar del contexto, dentro de su cota: { contexto, familia, pregunta, datos, resultado, pasos, … }. */
export function generarCaso(ctx, rng, { pregunta = null, intentos = 3000 } = {}) {
  const q = pregunta ?? rng.elegir(ctx.preguntas);
  exige(ctx.preguntas.includes(q), 'pregunta', `El contexto ${ctx.id} no tiene la pregunta ${q}`);
  for (let i = 0; i < intentos; i++) {
    let caso = null;
    try { caso = intento(ctx, q, rng); } catch (e) { if (!(e instanceof ErrorGeometria)) throw e; }
    if (caso && dentroDeCota(ctx, caso)) {
      if (ctx.personajes) caso.nombres = rng.barajar(NOMBRES).slice(0, ctx.personajes);
      return caso;
    }
  }
  throw new ErrorGeometria('sin-datos', `El contexto ${ctx.id} no da casos dentro de su cota`);
}

function intento(ctx, q, rng) {
  const base = { contexto: ctx.id, familia: ctx.familia, pregunta: q };
  if (ctx.familia === 'pitagoras') {
    const conocidos = [ctx.roles.c, ...ctx.roles.catetos].filter(k => k !== q);
    const datos = Object.fromEntries(conocidos.map(k => [k, Q(sortear(ctx.rangos[k], rng), ctx.unidad)]));
    const p = casoPitagoras(ctx, datos, q);
    return { ...base, incognita: q, datos, resultado: p.resultado, exacta: p.exacta, cuadrado: p.cuadrado, cifras: ctx.cifras ?? 1, pasos: p.pasos };
  }
  if (ctx.familia === 'semejanza') {
    if (ctx.tipo === 'sombra') {
      const h1 = sortear(ctx.refAltura, rng), h2 = sortear(ctx.objAltura, rng), f = fx(rng.elegir(FACTORES_SOMBRA));
      const s1 = mul(h1, f), s2 = mul(h2, f), u = ctx.unidad;
      const datos = q === 'altura' ? { h1: Q(h1, u), s1: Q(s1, u), s2: Q(s2, u) } : { h1: Q(h1, u), s1: Q(s1, u), h2: Q(h2, u) };
      const r = q === 'altura' ? tales(h1, s1, null, s2, { unidad: u }) : tales(h1, s1, h2, null, { unidad: u });
      return { ...base, datos, resultado: r.resultado, pasos: r.pasos };
    }
    if (ctx.tipo === 'escala') {
      const escala = rng.elegir(ctx.escalas);
      if (ctx.id === 'plano') {
        const real = sortear(ctx.real, rng), plano = div(mul(real, 100), escala);
        if (q === 'real') { const r = escalaPlano(plano, escala, { unidad: 'm' }); return { ...base, escala, datos: { plano: Q(plano, 'cm') }, resultado: r.resultado, pasos: r.pasos }; }
        const r = escalaPlano(real, escala, { sentido: 'a-plano', de: 'm', unidad: 'cm' });
        return { ...base, escala, datos: { real: Q(real, 'm') }, resultado: r.resultado, pasos: r.pasos };
      }
      const plano = sortear(ctx.planoRango, rng), r = escalaPlano(plano, escala, { unidad: ctx.unidadReal });
      return { ...base, escala, datos: { plano: Q(plano, 'cm') }, resultado: r.resultado, pasos: r.pasos };
    }
    if (ctx.tipo === 'foto') {
      const [w, h] = rng.elegir(ctx.originales), k = fx(rng.elegir(ctx.razones));
      const r = ladoQueFalta([w, h], [mul(w, k), null], { unidad: 'cm' });
      return { ...base, datos: { w: Q(w, 'cm'), h: Q(h, 'cm'), w2: Q(mul(w, k), 'cm') }, k, resultado: r.resultado, pasos: r.pasos };
    }
    if (ctx.tipo === 'superficie') {
      const escala = rng.elegir(ctx.escalas), r1 = sortear(ctx.real, rng), r2_ = sortear(ctx.real, rng);
      const l1 = div(mul(r1, 100), escala), l2 = div(mul(r2_, 100), escala), A = mul(r1, r2_);
      return { ...base, escala, datos: { l1: Q(l1, 'cm'), l2: Q(l2, 'cm') }, resultado: Q(A, 'm²'),
        pasos: [linea(i => `${n2t(l1, i)} · ${escala} = ${m2t(mul(l1, escala), 'cm', i)} = ${m2t(r1, 'm', i)}`), linea(i => `${n2t(l2, i)} · ${escala} = ${m2t(mul(l2, escala), 'cm', i)} = ${m2t(r2_, 'm', i)}`), linea(i => `A = ${n2t(r1, i)} · ${n2t(r2_, i)} = ${m2t(A, 'm²', i)}`)] };
    }
  }
  // Compuestas
  const p = {};
  for (const [k, rg] of Object.entries(ctx.rangos)) p[k] = sortear(rg, rng);
  if (ctx.borde) { const b = sortear(ctx.borde, rng); p.w = sub(p.W, mul(2, b)); p.h = sub(p.H, mul(2, b)); }
  if (ctx.terna) {
    const T = ctx.terna, ts = TERNAS.filter(t => ternaSirve(ctx, t));
    const [a, b, c] = rng.elegir(ts);
    const [m, al] = T.pendiente ? [b, a] : rng.elegir([[a, b], [b, a]]);
    p[T.mitad] = mul(m, 2); p[T.alto] = al; p[T.lado] = c;
  }
  const c = compuesta(ctx.plantilla, p, { unidad: ctx.unidad });
  const resultado = q === 'area' ? c.area : c.perimetro;
  return { ...base, params: c.params, datos: Object.fromEntries(Object.entries(c.params).map(([k, v]) => [k, Q(v, ctx.unidad)])), resultado, figura: c, pasos: q === 'area' ? (c.pasos.sumar ?? c.pasos.restar) : c.pasos.perimetro };
}

/** ¿Sirve la terna [a, b, c] (a < b) para la punta o el tejado del contexto? */
function ternaSirve(ctx, [a, b]) {
  const T = ctx.terna;
  const opciones = T.pendiente ? [[b, a]] : [[a, b], [b, a]];
  return opciones.some(([m, al]) => (!T.mitadRango || (cmp(m, T.mitadRango[0]) >= 0 && cmp(m, T.mitadRango[1]) <= 0))
    && (!T.altoRango || (cmp(al, T.altoRango[0]) >= 0 && cmp(al, T.altoRango[1]) <= 0))
    && (!T.pendiente || (cmp(div(al, m), T.pendiente[0]) >= 0 && cmp(div(al, m), T.pendiente[1]) <= 0)));
}

/** ¿Está el caso dentro de la cota de su contexto? Recalcula por otro camino (cuadrados, escala, medidas). */
export function dentroDeCota(ctx, caso) {
  const v = k => caso.datos[k]?.valor;
  if (ctx.familia === 'pitagoras') {
    const r = ctx.roles, [x, y] = r.catetos, inc = caso.pregunta;
    const sqs = {};
    for (const k of [r.c, x, y]) if (k !== inc) { if (!caso.datos[k] || caso.datos[k].unidad !== ctx.unidad || !enRango(v(k), ctx.rangos[k])) return false; sqs[k] = sq(v(k)); }
    sqs[inc] = inc === r.c ? add(sqs[x], sqs[y]) : sub(sqs[r.c], sqs[inc === x ? y : x]);
    if (sqs[inc].num <= 0 || !sqEnRango(sqs[inc], ctx.rangos[inc])) return false;
    for (const [p, q2, mn, mx] of ctx.razones) if (cmp(sqs[p], mul(sq(mn), sqs[q2])) < 0 || cmp(sqs[p], mul(sq(mx), sqs[q2])) > 0) return false;
    // El resultado, redondeado como dice el enunciado (en coma flotante: otro camino que el de los enteros).
    const real = Math.sqrt(flo(sqs[inc])), s = 10 ** (ctx.cifras ?? 1);
    // Que la respuesta no sea, redondeada, uno de los datos (la rampa de 2,5 m que da 2,5 m no enseña nada).
    if (Object.entries(caso.datos).some(([k, d]) => k !== inc && Math.abs(flo(d.valor) - Math.round(real * s) / s) < 1e-9)) return false;
    return Math.abs(flo(caso.resultado.valor) - Math.round(real * s) / s) < 1e-9 && caso.resultado.unidad === ctx.unidad;
  }
  if (ctx.familia === 'semejanza') {
    if (ctx.tipo === 'sombra') {
      const h1 = v('h1'), s1 = v('s1'), h2 = caso.pregunta === 'altura' ? caso.resultado.valor : v('h2'), s2 = caso.pregunta === 'altura' ? v('s2') : caso.resultado.valor;
      const f = div(s1, h1);
      return enRango(h1, ctx.refAltura) && enRango(h2, ctx.objAltura) && div(s2, h2).equals(f) && cmp(f, F(1, 2)) >= 0 && cmp(f, 3) <= 0
        && cmp(h2, mul(h1, F(3, 2))) >= 0 && [s1, s2].every(z => decimales(z) !== null && decimales(z) <= 2);
    }
    if (ctx.tipo === 'escala') {
      const e = caso.escala;
      if (!ctx.escalas.includes(e)) return false;
      if (ctx.id === 'plano') {
        const planoCm = caso.pregunta === 'real' ? v('plano') : caso.resultado.valor, realM = caso.pregunta === 'real' ? caso.resultado.valor : v('real');
        return mul(planoCm, e).equals(mul(realM, 100)) && enRango(realM, ctx.real) && cmp(planoCm, ctx.plano[0]) >= 0 && cmp(planoCm, ctx.plano[1]) <= 0 && decimales(planoCm) <= 1;
      }
      const realCm = mul(caso.resultado.valor, FACTOR_CM[ctx.unidadReal]);
      return enRango(v('plano'), ctx.planoRango) && mul(v('plano'), e).equals(realCm) && cmp(caso.resultado.valor, ctx.realRango[0]) >= 0 && cmp(caso.resultado.valor, ctx.realRango[1]) <= 0 && decimales(caso.resultado.valor) <= 2;
    }
    if (ctx.tipo === 'foto') {
      const k = div(v('w2'), v('w'));
      return ctx.originales.some(([a, b]) => igual(a, v('w')) && igual(b, v('h'))) && ctx.razones.some(r => igual(r, k)) && mul(v('h'), k).equals(caso.resultado.valor) && cmp(caso.resultado.valor, 60) <= 0 && cmp(v('w2'), 60) <= 0;
    }
    if (ctx.tipo === 'superficie') {
      const e = caso.escala, r1 = div(mul(v('l1'), e), 100), r2_ = div(mul(v('l2'), e), 100);
      return ctx.escalas.includes(e) && enRango(r1, ctx.real) && enRango(r2_, ctx.real) && cmp(div(r1, r2_), 3) <= 0 && cmp(div(r2_, r1), 3) <= 0 && mul(r1, r2_).equals(caso.resultado.valor);
    }
    return false;
  }
  // Compuestas: los rangos, las partes, el borde, la terna y el resultado recalculado con las fórmulas de cada plantilla.
  const p = caso.params;
  for (const [k, rg] of Object.entries(ctx.rangos)) if (!enRango(p[k], rg)) return false;
  for (const [a, b, mn, mx] of ctx.partes ?? []) { const r = div(p[a], p[b]); if (cmp(r, mn) < 0 || cmp(r, mx) > 0) return false; }
  if (ctx.borde) { const b = div(sub(p.W, p.w), 2); if (!enRango(b, ctx.borde) || !div(sub(p.H, p.h), 2).equals(b)) return false; }
  if (ctx.margen !== undefined && (cmp(add(mul(p.r, 2), mul(2, ctx.margen)), p.W) > 0 || cmp(add(mul(p.r, 2), mul(2, ctx.margen)), p.H) > 0)) return false;
  if (ctx.terna) {
    const T = ctx.terna, m = div(p[T.mitad], 2), al = p[T.alto];
    if (!esTerna(...[m, al].sort(cmp), p[T.lado])) return false;
    if (T.mitadRango && (cmp(m, T.mitadRango[0]) < 0 || cmp(m, T.mitadRango[1]) > 0)) return false;
    if (T.altoRango && (cmp(al, T.altoRango[0]) < 0 || cmp(al, T.altoRango[1]) > 0)) return false;
    if (T.pendiente && (cmp(div(al, m), T.pendiente[0]) < 0 || cmp(div(al, m), T.pendiente[1]) > 0)) return false;
  }
  if (ctx.plantilla === 'flecha' && cmp(sub(p.B, p.h), 8) < 0) return false;
  // La caja de la figura, de 1 : 4 como mucho (en coma flotante: es para que se lea, no una cuenta).
  const pts = compuesta(ctx.plantilla, p).contorno.flatMap(e => (e.t === 'seg' ? [fl(e.de), fl(e.a)] : puntosArco(fl(e.c), flo(e.r), e.a1, e.a2)));
  const anch = Math.max(...pts.map(q => q[0])) - Math.min(...pts.map(q => q[0])), alt_ = Math.max(...pts.map(q => q[1])) - Math.min(...pts.map(q => q[1]));
  if (Math.max(anch, alt_) > 4 * Math.min(anch, alt_)) return false;
  const f = FORMULAS[ctx.plantilla](p);
  const bien = caso.pregunta === 'area' ? f.area : f.perimetro;
  // Como mucho dos decimales: con π = 3,14, un resultado de tres (1905,015 cm²) no es una medida creíble.
  return bien !== null && bien !== undefined && bien.equals(caso.resultado.valor) && decimales(bien) !== null && decimales(bien) <= 2;
}

/** Las fórmulas de cada plantilla, escritas aparte (el otro camino de `dentroDeCota` y de los tests). */
export const FORMULAS = Object.freeze({
  L: ({ W, H, w, h }) => ({ area: sub(mul(W, H), mul(w, h)), perimetro: mul(2, add(W, H)) }),
  U: ({ W, H, a, b }) => ({ area: sub(mul(W, H), mul(a, b)), perimetro: add(mul(2, add(W, H)), mul(2, b)) }),
  casa: ({ W, H, t, s }) => ({ area: add(mul(W, H), div(mul(W, t), 2)), perimetro: add(W, mul(2, H), mul(2, s)) }),
  ventana: ({ W, H }) => ({ area: add(mul(W, H), div(mul(PI, sq(div(W, 2))), 2)), perimetro: add(W, mul(2, H), div(mul(PI, W), 2)) }),
  pista: ({ L, D }) => ({ area: add(mul(L, D), mul(PI, sq(div(D, 2)))), perimetro: add(mul(2, L), mul(PI, D)) }),
  marco: ({ W, H, w, h }) => ({ area: sub(mul(W, H), mul(w, h)), perimetro: null }),
  agujero: ({ W, H, r }) => ({ area: sub(mul(W, H), mul(PI, sq(r))), perimetro: null }),
  bocado: ({ W, H, r }) => ({ area: sub(mul(W, H), div(mul(PI, sq(r)), 4)), perimetro: add(mul(2, W), mul(2, H), mul(-2, r), div(mul(PI, r), 2)) }),
  flecha: ({ L, h, B, t, s }) => ({ area: add(mul(L, h), div(mul(B, t), 2)), perimetro: add(mul(2, L), h, sub(B, h), mul(2, s)) }),
});

/** El enunciado del caso en el idioma pedido. */
export function enunciado(ctx, caso, idioma = 'es') {
  const j = idioma === 'en' ? 1 : 0;
  let plantilla;
  if (ctx.familia === 'pitagoras') plantilla = ctx[idioma][caso.pregunta];
  else if (ctx.familia === 'semejanza') { const t = TEXTOS_SEMEJANZA[ctx.tipo][caso.pregunta]; plantilla = t[j](ctx, caso); }
  else { const t = TEXTOS_COMPUESTA[ctx.id]; plantilla = `${t[j]} ${t[2][caso.pregunta][j]}`; }
  exige(plantilla, 'pregunta', `El contexto ${ctx.id} no tiene la pregunta ${caso.pregunta}`);
  return plantilla.replace(/\{(\w+)\}/g, (_, k) => {
    const n = /^n(\d)$/.exec(k);
    if (n) return caso.nombres[Number(n[1]) - 1];
    if (k === 'escala') return `1${NBSP}:${NBSP}${numeroATexto(fx(caso.escala), idioma)}`;
    exige(caso.datos[k], 'dato', `Falta el dato ${k} en ${ctx.id}`);
    return medidaTexto(caso.datos[k].valor, caso.datos[k].unidad, idioma);
  });
}
