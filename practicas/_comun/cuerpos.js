// Cuerpos geométricos para las prácticas de 2.º (reparto P2E, tarea 11): los cuerpos en perspectiva en SVG
// generados desde los datos del ítem (aristas ocultas a trazos, medidas rotuladas), sus desarrollos (y si cierran),
// sus vistas (planta, alzado y perfil), los cuerpos de revolución desde su figura plana, los recuentos exactos
// (caras, aristas, vértices, Euler), las áreas y los volúmenes con su paso a paso, las unidades de volumen y de
// capacidad, Pitágoras en el espacio, los errores típicos (de donde salen los distractores), la huella de un caso y
// los bancos de contextos con la cota de cada uno. La usan `2e-poliedros`, `2e-areas-cuerpos`, `2e-volumenes`,
// `2e-capacidad`, `2e-desarrollos-y-vistas` y las de «Léelo» y «Caza el error» del tema. Probado en
// `tests/practicas-cuerpos.test.js`.
//
// Puro, como `geometria.js`: sin DOM ni red (las figuras se devuelven como cadena SVG). Dos capas que no se mezclan:
// LOS DATOS (enteros o `Fraccion`; π como en `geometria.js` y en las infografías de 2.º, 3,14), con los que se
// calcula y se compara todo, y EL DIBUJO (coma flotante), que solo sirve para pintar.
//
// ─── Números con π ─────────────────────────────────────────────────────────────
//
//   conPi(q, p) = q + p·π exacto (q y p, Fraccion): ConPi { q, p, sumar, restar, por, entre, aproximar(pi = PI),
//   real() (con Math.PI, solo para comparar redondeos), tienePi(), equals, texto(idioma) → '36π', '24 + 6π',
//   '32π/3' }. enPi(p) = p·π. PI = 314/100 (el de geometria.js). esDecimalExacto(x): ¿se escribe sin periodo?
//
// ─── Medidas (longitud, superficie, volumen, capacidad…) ───────────────────────
//
//   `proporcion.js` (de 1.º) no tiene unidades cúbicas y no se toca: aquí están UNIDADES_VOLUMEN (km³ … mm³, de
//   1000 en 1000) y la clase Medida { valor, unidad, magnitud(), valorBase(), enUnidad(u) }, que acepta además
//   todas las unidades de UNIDADES_MEDIDA. medida(valor, unidad). El volumen y la capacidad son la misma familia
//   (1 dm³ = 1 L, 1 cm³ = 1 mL, 1 m³ = 1000 L): valorBase() de las dos, en litros.
//   mismaMedida(a, b): la comparación de la regla 1 (valor Y dimensión): 12 cm ≠ 12 cm² ≠ 12 cm³; 3 m² = 300 dm²;
//   2,5 m³ = 2500 L = 2 500 000 cm³; un número suelto toma la unidad del otro.
//   medidaATexto(m, idioma) → '72 cm³' / '2,5 L' (coma o punto, espacio de no separación, millares con espacio fino).
//   leerMedida(texto, { unidad, magnitud, idioma }) → { ok: true, valor: Medida (en la unidad escrita; con π, ya
//   con 3,14), exacto: ConPi (en la unidad escrita), simbolico (escribió π), unidadEscrita, decimales, escrito } o
//   { ok: false, motivo, mensaje: { es, en }, valorEscrito? }. Acepta 72 cm³, 72 cm3, 72 cm^3, 72 centímetros
//   cúbicos, 72 cubic centimetres, 72 cc, 36π, 36 π cm³, 36·π, 32π/3, 113,04, 113.04 y todo lo de leerCantidad (L,
//   mL, cm², 2 500…). Con `unidad`, el número solo vale en esa unidad y otra de la misma familia también vale (litros
//   donde se piden dm³). Motivos: los de leerCantidad y 'unidad-que-no-toca' con `valorEscrito` (la medida que
//   escribió, para reconocer «cm² por cm³»).
//   comprobarMedida(texto, correcta, { idioma, piReal = true }) → { ok, motivo, error, leido }. `correcta`: un
//   Resultado (abajo), una Medida o un ConPi con `unidad`. Vale la forma con π (36π cm³), el valor con π ≈ 3,14
//   (exacto) y, con piReal, el valor con la tecla π de la calculadora redondeado a las cifras decimales que escriba
//   (una o más). El número bueno con la dimensión mala → { ok: false, motivo: 'dimension', error: id }.
//   cambiarUnidadVolumen(m, unidad) → { resultado, pasos, saltos }: de 1000 en 1000 entre cúbicas, de 10 en 10
//   entre capacidades y el puente 1 dm³ = 1 L (pasos como la infografía «unidades de medida»).
//
// ─── Resultados con su paso a paso ─────────────────────────────────────────────
//
//   Resultado { exacto: ConPi, unidad, valor: Medida (con 3,14), pasos: [{ es, en }], texto(idioma) }.
//   resultado(exacto, unidad, pasos). Los pasos son líneas de texto plano, una operación por línea, con 3,14 como
//   en las infografías: «Ab = 3,14 · 3² = 28,26 cm²».
//
// ─── Cuerpos ───────────────────────────────────────────────────────────────────
//
//   cuerpo({ tipo, …medidas, unidad }) valida y devuelve el cuerpo con sus medidas exactas (lanza ErrorCuerpos si
//   no existe o si las medidas no cuadran: un cono con r = 3, h = 4 y g = 6). Tipos y medidas:
//     'cubo' { arista } · 'ortoedro' { largo, ancho, alto } · 'prisma' { n (3-8), lado, altura, apotemaBase
//     (n ≥ 5), alturaBase (n = 3), oblicuo } · 'prisma-triangular' { base, alturaTriangulo, lados: [b, l1, l2],
//     largo } (tumbado: una tienda de campaña, una cuña) · 'piramide' { n (3-8), lado, altura, apotema (la de las
//     caras), apotemaBase, oblicua } (con dos de altura, apotema y apotema de la base sale la tercera si es exacta)
//     · 'cilindro' { radio | diametro, altura } · 'cono' { radio | diametro, altura, generatriz } · 'esfera' {
//     radio | diametro } · 'semiesfera' { radio } · 'tronco-cono' { radio, radioMenor, altura } · 'doble-cono' {
//     radio, altura1, altura2 } · 'cilindro-hueco' { radio, radioInterior, altura } · 'tetraedro', 'octaedro',
//     'dodecaedro', 'icosaedro' { arista } (y 'poliedro-regular' { caras: 4 | 6 | 8 | 12 | 20, arista }) ·
//     'compuesto' { partes: [cuerpo…] } (apilados de abajo arriba sobre la misma base: cilindro + cono, cilindro +
//     semiesfera, prisma + pirámide, cono invertido + semiesfera…) · 'hueco' { exterior, interior } (el interior,
//     centrado y abierto por arriba: un tubo, una caja con un agujero, un vaso).
//   esPoliedro(c), esDeRevolucion(c). POLIEDROS_REGULARES[clave] = { caras, aristas, vertices, poligono,
//   porVertice }.
//
// ─── Recuentos y clasificación ─────────────────────────────────────────────────
//
//   recuento(c) → { caras, aristas, vertices } contados en el modelo 3D (null si no es poliedro).
//   recuentoFormula(c) (prisma n: n + 2, 3n, 2n; pirámide: n + 1, 2n, n + 1; los regulares de la tabla): el
//   segundo camino de los tests. euler(r) = C + V − A. datoQueFalta({ caras, vertices, aristas }) (uno null).
//   clasesCuerpo(c) → { clave, nombreMasPreciso, validos: [...] } INCLUSIVA: un cubo es cubo, ortoedro,
//   paralelepípedo, prisma cuadrangular, prisma, hexaedro regular, poliedro regular y poliedro; un tetraedro
//   regular es también pirámide triangular. NOMBRES_CUERPO[clave] = { es, en } (con el artículo aparte: nunca
//   hace falta). nombresQueValen(c, casillas).
//
// ─── Áreas, volúmenes y Pitágoras en el espacio (exactos, con pasos) ───────────
//
//   areaBase(c), perimetroBase(c) → Resultado. areas(c) → { base, perimetroBase, lateral, total } (Resultados;
//   lateral null en la esfera). volumen(c) → Resultado (también compuesto y hueco).
//   pitagorasEspacio({ tipo, … }) → { valor: Fraccion | null, cuadrado, pasos, intermedio }, con tipo
//   'diagonal-ortoedro' { largo, ancho, alto } (intermedio: la diagonal de la base d), 'diagonal-cubo' { arista },
//   'altura-piramide' { lado, apotema } (o apotemaBase), 'apotema-piramide' { lado, altura }, 'altura-cono' {
//   radio, generatriz }, 'generatriz-cono' { radio, altura }, 'radio-cono' { altura, generatriz }.
//   ORTOEDROS_EXACTOS (con d y D enteros), ternasCuerpo(tipo, { max }) (pirámides y conos con todo entero).
//   tiempoDeLlenado(volumen, caudal) y caudalNecesario(volumen, tiempo), con pasos.
//
// ─── Figuras (SVG) ─────────────────────────────────────────────────────────────
//
//   Todas validan sus datos y devuelven { svg, alt, alts: { es, en }, datos, puntos, rotulos, viewBox, escala }
//   como las de `geometria.js` (rótulos de LETRA = 15 unidades del viewBox; el viewBox, de 460 de ancho como mucho,
//   así que a 375 px se leen a 12 px o más; `alt` describe lo que se ve y nunca la respuesta; con `oculto: ['…']`
//   lanza si el texto alternativo dice alguna de esas cadenas; con `alt: { es, en }` se pone otro).
//   perspectiva(c, { rotulos, ocultas = true, giro, elevacion, resaltar, idioma, anchoMax, oculto, alt }):
//     el cuerpo en perspectiva axonométrica (giro −25°, elevación 20° por defecto; las circunferencias
//     horizontales, elipses), aristas y contornos ocultos a trazos (con ocultas: false, sin ellos). `rotulos`: {
//     altura, lado, largo, ancho, alto, arista, radio, diametro, generatriz, apotema, apotemaBase, alturaBase,
//     diagonal, diagonalBase } con true (la medida y su unidad), un texto ('h', 'x', '?') o null. Las medidas
//     auxiliares (altura de la pirámide o del cono, apotemas, radio, diagonales) se dibujan con su segmento.
//     `resaltar`: 'bases' (rellenas de azul, como la infografía), 'lateral' o una lista de caras.
//   policubo(alturas, { idioma, … }) y perspectivaPolicubo(alturas): una construcción de cubos (alturas[fila][col],
//     fila 0 delante) en isométrica, con las caras sombreadas.
//   vista(c | { alturas }, 'planta' | 'alzado' | 'perfil', opciones) y vistas(c) → { planta, alzado, perfil }, cada
//     una { primitivas, clave }: proyección ortogonal (perfil = desde la izquierda, sistema europeo: lo de delante,
//     a la derecha). mismaVista(a, b) por su clave (una vista y su reflejo son distintas salvo simetría).
//     vistasPolicubo(alturas) → { planta, alzado, perfil } en celdas; claveCeldas.
//   desarrollo(d, opciones): el desarrollo plano en SVG; `d` como lo dan desarrolloDe(c) (el que cierra) y
//     desarrollosQueNoCierran(c) (con su defecto: 'falta-cara', 'cara-de-mas', 'bases-mismo-lado', 'falta-base',
//     'base-equivocada', 'triangulos-bajos', 'rectangulo-corto', 'rectangulo-largo', 'sector-grande',
//     'sector-pequeno', 'circulo-grande', 'caras-solapadas'). cierra(d) → { cierra, motivo }. Los del cubo, en
//     celdas: HEXOMINOS (los 35), DESARROLLOS_CUBO (los 11), cierraCubo(celdas) (plegándolo), claveRed(celdas)
//     (la misma red girada o reflejada da la misma clave). claveDesarrollo(d) hace lo mismo con todos.
//   revolucion({ figura, …medidas, eje }) → { cuerpo, clave } y figuraRevolucion(mismo, opciones) (la figura
//     plana, el eje a trazo y punto y la flecha de giro). Figuras: 'rectangulo' { base, altura } con eje
//     'lado-vertical' | 'lado-horizontal' | 'mediana'; 'triangulo-rectangulo' { base, altura } con eje
//     'cateto-vertical' | 'cateto-horizontal' | 'hipotenusa'; 'semicirculo' { radio } (eje 'diametro');
//     'cuarto-circulo' { radio }; 'triangulo-isosceles' { base, altura } (eje 'altura'); 'trapecio-rectangulo' {
//     baseMayor, baseMenor, altura } (eje 'lado-perpendicular'); 'rectangulo-separado' { base, altura, separacion }.
//
// ─── Errores típicos, distractores, huella y contextos ─────────────────────────
//
//   ERRORES_TIPICOS[id] = { fn, ejemplo, nombre: { es, en } } (el id vale como `error` de api.responder). `fn`, con
//   los datos del ítem, da la respuesta equivocada (una Medida, un número o una clave) o null cuando da lo mismo que
//   la buena o no se aplica. distractores([[id, …args], …], correcta) → [{ valor, error }] sin null, sin lo que valga
//   lo mismo que la correcta (por mismaMedida) y sin dos iguales. NO_ES_ERROR.
//   huella(s) (FNV-1a), huellaCaso(tipo, datos): normalizada por valor (el diámetro es el doble del radio; un
//   ortoedro de 2 × 3 × 4 es el de 4 × 3 × 2 en volumen; una red girada o reflejada, la misma).
//   CONTEXTOS (cada uno con su cota), contexto(id), generarDatos(ctx, rng), dentroDeCota(ctx, datos) (calculado
//   por otro camino: con Math.PI y el volumen del modelo), enunciado(ctx, datos, idioma, pregunta).
//   LLENADOS (grifos de 6 a 12 L/min, mangueras…), generarLlenado(id, rng), llenadoDentroDeCota.
//   ESTIMACIONES (objetos cotidianos con su capacidad o su volumen creíble) y opcionesEstimacion(id, rng): una
//   creíble y tres de otros órdenes de magnitud, todas fuera del rango creíble.
//   MAGNITUDES, SITUACIONES_MEDIDA (qué se mide, con las magnitudes que valen: «el agua que cabe» es capacidad y
//   también volumen) y UNIDADES_DE_MAGNITUD. NOMBRES (inventados).

import { Fraccion } from './fracciones.js';
import { PI, exacto, raizExacta, TERNAS } from './geometria.js';
import { Cantidad, UNIDADES_MEDIDA, leerCantidad, numeroATexto, aTexto as cantidadATexto, mismoValor as mismoValorCantidad,
  MENSAJES as MENSAJES_CANTIDAD, huella as huellaFnv, NBSP } from './proporcion.js';

export { PI };

export class ErrorCuerpos extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.name = 'ErrorCuerpos';
    this.codigo = codigo;
  }
}

const exige = (cond, codigo, mensaje) => { if (!cond) throw new ErrorCuerpos(codigo, mensaje); };

// ─── Números exactos ───────────────────────────────────────────────────────────

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const CERO = F(0);
const UNO = F(1);
const fx = x => (x instanceof Fraccion ? x.simplificar() : exacto(x));
const add = (a, b) => fx(a).sumar(fx(b)).simplificar();
const sub = (a, b) => fx(a).restar(fx(b)).simplificar();
const mul = (a, b) => fx(a).multiplicar(fx(b)).simplificar();
const div = (a, b) => fx(a).dividir(fx(b)).simplificar();
const sq = a => mul(a, a);
const cmp = (a, b) => { const x = fx(a), y = fx(b); return Math.sign(x.num * y.den - y.num * x.den); };
const igual = (a, b) => cmp(a, b) === 0;
const flo = q => { const f = fx(q); return f.num / f.den; };
const positivo = x => fx(x).num > 0;

/** ¿Se escribe x como decimal sin periodo? (el denominador solo tiene doses y cincos) */
export function esDecimalExacto(x) {
  let d = Math.abs(fx(x).den);
  for (const p of [2, 5]) while (d % p === 0) d /= p;
  return d === 1;
}

/** Cuántas cifras decimales tiene un decimal exacto (0 si es entero). */
function cifrasDecimales(x) {
  const f = fx(x);
  for (let k = 0; k <= 12; k++) if ((f.num * 10 ** k) % f.den === 0) return k;
  return null;
}

/** q + p·π, exacto. */
export class ConPi {
  constructor(q = 0, p = 0) {
    this.q = fx(q);
    this.p = fx(p);
    Object.freeze(this);
  }
  sumar(o) { const b = aConPi(o); return new ConPi(add(this.q, b.q), add(this.p, b.p)); }
  restar(o) { const b = aConPi(o); return new ConPi(sub(this.q, b.q), sub(this.p, b.p)); }
  por(k) { return new ConPi(mul(this.q, k), mul(this.p, k)); }
  entre(k) { return new ConPi(div(this.q, k), div(this.p, k)); }
  /** El valor con π ≈ pi (3,14 por defecto), exacto. */
  aproximar(pi = PI) { return add(this.q, mul(this.p, pi)); }
  /** Con el π de verdad (coma flotante): solo para comparar redondeos. */
  real() { return flo(this.q) + flo(this.p) * Math.PI; }
  tienePi() { return this.p.num !== 0; }
  esCero() { return this.q.num === 0 && this.p.num === 0; }
  equals(o) { const b = aConPi(o); return igual(this.q, b.q) && igual(this.p, b.p); }
  /** '36π', '24 + 6π', '32π/3', '−2π' (coma o punto según el idioma). */
  texto(idioma = 'es') {
    const n = x => numeroATexto(x, idioma);
    let tp = '';
    if (this.tienePi()) {
      const p = this.p, neg = p.num < 0, a = neg ? p.opuesta() : p;
      const cuerpo = esDecimalExacto(a) ? `${igual(a, 1) ? '' : n(a)}π` : `${a.num === 1 ? '' : a.num}π/${a.den}`;
      tp = `${neg ? '−' : ''}${cuerpo}`;
    }
    if (this.q.num === 0) return tp || '0';
    const tq = esDecimalExacto(this.q) ? n(this.q) : `${this.q.num}/${this.q.den}`;
    if (!tp) return tq;
    return tp.startsWith('−') ? `${tq} − ${tp.slice(1)}` : `${tq} + ${tp}`;
  }
  toString() { return this.texto('es'); }
}

export const conPi = (q = 0, p = 0) => new ConPi(q, p);
export const enPi = p => new ConPi(0, p);
const aConPi = x => (x instanceof ConPi ? x : new ConPi(fx(x), 0));

// ─── Medidas ───────────────────────────────────────────────────────────────────

const UV = (simbolo, factorLitros, es, en) => Object.freeze({ simbolo, magnitud: 'volumen', factor: fx(factorLitros), nombre: { es, en } });

/** Las unidades cúbicas, con su factor exacto a litros (1 dm³ = 1 L). */
export const UNIDADES_VOLUMEN = Object.freeze({
  'km³': UV('km³', 1000000000000, ['kilómetro cúbico', 'kilómetros cúbicos'], ['cubic kilometre', 'cubic kilometres']),
  'hm³': UV('hm³', 1000000000, ['hectómetro cúbico', 'hectómetros cúbicos'], ['cubic hectometre', 'cubic hectometres']),
  'dam³': UV('dam³', 1000000, ['decámetro cúbico', 'decámetros cúbicos'], ['cubic decametre', 'cubic decametres']),
  'm³': UV('m³', 1000, ['metro cúbico', 'metros cúbicos'], ['cubic metre', 'cubic metres']),
  'dm³': UV('dm³', 1, ['decímetro cúbico', 'decímetros cúbicos'], ['cubic decimetre', 'cubic decimetres']),
  'cm³': UV('cm³', F(1, 1000), ['centímetro cúbico', 'centímetros cúbicos'], ['cubic centimetre', 'cubic centimetres']),
  'mm³': UV('mm³', F(1, 1000000), ['milímetro cúbico', 'milímetros cúbicos'], ['cubic millimetre', 'cubic millimetres']),
});

/** La escalera de las cúbicas, de mayor a menor (cada salto, por 1000). */
export const ESCALERA_VOLUMEN = Object.freeze(['km³', 'hm³', 'dam³', 'm³', 'dm³', 'cm³', 'mm³']);
const ESCALERA_CAPACIDAD = ['kL', 'hL', 'daL', 'L', 'dL', 'cL', 'mL'];

const infoU = u => {
  if (u === null) return null;
  const i = UNIDADES_VOLUMEN[u] ?? UNIDADES_MEDIDA[u];
  exige(i, 'unidad', `«${u}» no es una unidad`);
  return i;
};
const familia = m => (m === 'volumen' || m === 'capacidad' ? 'vc' : m);

/** Una medida exacta con su unidad (cualquiera de UNIDADES_MEDIDA o de UNIDADES_VOLUMEN; null = número suelto). */
export class Medida {
  constructor(valor, unidad = null) {
    infoU(unidad);
    this.valor = valor instanceof Cantidad ? valor.valor : fx(valor);
    this.unidad = unidad;
    Object.freeze(this);
  }
  magnitud() { return this.unidad === null ? 'numero' : infoU(this.unidad).magnitud; }
  /** En la unidad base de su familia: el volumen y la capacidad, en litros; lo demás, como proporcion.js. */
  valorBase() { return this.unidad === null ? this.valor : mul(this.valor, infoU(this.unidad).factor); }
  enUnidad(unidad) {
    exige(familia(infoU(unidad)?.magnitud ?? 'numero') === familia(this.magnitud()), 'magnitud', `${this.unidad} y ${unidad} no son de la misma magnitud`);
    return new Medida(unidad === null ? this.valor : div(this.valorBase(), infoU(unidad).factor), unidad);
  }
  equals(o) { return mismaMedida(this, o); }
  texto(idioma = 'es') { return medidaATexto(this, idioma); }
  toString() { return medidaATexto(this, 'es'); }
}

export const medida = (valor, unidad = null) => new Medida(valor, unidad);

/** Una Medida desde una Medida, una Cantidad, un Resultado, un número, una Fraccion o un texto. Lanza si no se puede. */
export function aMedida(x, unidad = null) {
  if (x instanceof Medida) return x;
  if (x instanceof Cantidad) return new Medida(x.valor, x.unidad);
  if (x && typeof x === 'object' && x.exacto instanceof ConPi && 'unidad' in x) return new Medida(x.exacto.aproximar(), x.unidad);
  if (x instanceof ConPi) return new Medida(x.aproximar(), unidad);
  if (typeof x === 'string') {
    const r = leerMedida(x);
    exige(r.ok, 'no-es-medida', `«${x}» no es una medida`);
    return r.valor;
  }
  return new Medida(fx(x), unidad);
}

const medidaSegura = x => { try { return aMedida(x); } catch { return null; } };

/** ¿Valen lo mismo, con la misma dimensión? Ver la cabecera. Con listas, elemento a elemento; números y claves, ===. */
export function mismaMedida(a, b) {
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => mismaMedida(x, b[i]));
  if (typeof a === 'string' && typeof b === 'string' && !/\d/.test(a + b)) return a === b;
  if (typeof a === 'boolean' || typeof b === 'boolean') return a === b;
  const x = medidaSegura(a), y = medidaSegura(b);
  if (!x || !y) return a === b;
  const fa = familia(x.magnitud()), fb = familia(y.magnitud());
  if (fa === fb) return igual(x.valorBase(), y.valorBase());
  if (x.unidad === null) return igual(new Medida(x.valor, y.unidad).valorBase(), y.valorBase());
  if (y.unidad === null) return igual(new Medida(y.valor, x.unidad).valorBase(), x.valorBase());
  return false;
}

/** ¿Hay en la lista dos que valgan lo mismo? (no puede haberlas entre las opciones) */
export function hayEquivalentes(lista) {
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (mismaMedida(lista[i], lista[j])) return true;
  return false;
}

/** '72 cm³', '2,5 L', '1 500 000 cm³' (coma o punto según el idioma; el periódico, como fracción). */
export function medidaATexto(m, idioma = 'es', { cifras = null } = {}) {
  const x = aMedida(m);
  if (x.unidad === null || UNIDADES_MEDIDA[x.unidad]) return cantidadATexto(new Cantidad(x.valor, x.unidad), idioma, { cifras });
  return `${numeroATexto(x.valor, idioma, { cifras })}${NBSP}${x.unidad}`;
}

// ─── Lo que teclea el alumno ───────────────────────────────────────────────────

export const MENSAJES = Object.freeze({
  ...MENSAJES_CANTIDAD,
  dimension: { es: 'Revisa la unidad: ¿es una longitud, una superficie o un volumen?', en: 'Check the unit: is it a length, an area or a volume?' },
  pi: { es: 'No entiendo lo que has escrito con π. Escribe, por ejemplo, 36π o 113,04.', en: 'I can’t read what you wrote with π. Write, for example, 36π or 113.04.' },
});
const fallo = (motivo, extra = {}) => ({ ok: false, motivo, mensaje: MENSAJES[motivo] ?? MENSAJES.basura, ...extra });

const LONG = ['km', 'hm', 'dam', 'dm', 'cm', 'mm', 'm'];
const PALABRAS_LONG = {
  km: ['kilómetros', 'kilometros', 'kilómetro', 'kilometro', 'kilometres', 'kilometre', 'kilometers', 'kilometer'],
  hm: ['hectómetros', 'hectometros', 'hectómetro', 'hectometro', 'hectometres', 'hectometre'],
  dam: ['decámetros', 'decametros', 'decámetro', 'decametro', 'decametres', 'decametre'],
  m: ['metros', 'metro', 'metres', 'metre', 'meters', 'meter'],
  dm: ['decímetros', 'decimetros', 'decímetro', 'decimetro', 'decimetres', 'decimetre', 'decimeters', 'decimeter'],
  cm: ['centímetros', 'centimetros', 'centímetro', 'centimetro', 'centimetres', 'centimetre', 'centimeters', 'centimeter'],
  mm: ['milímetros', 'milimetros', 'milímetro', 'milimetro', 'millimetres', 'millimetre', 'millimeters', 'millimeter'],
};

/** Separa una unidad cúbica del final: '72 cm³' → ['72', 'cm³']; si no hay, null. */
function separarCubica(s) {
  const t = s.trim();
  const sim = new RegExp(String.raw`^(.*?)\s*(${LONG.join('|')})\s*(?:³|\^\s*3|3)\s*\.?$`, 'i').exec(t);
  if (sim && /[\dπi]\s*$/i.test(sim[1]) && sim[1].trim() !== '') {
    const u = LONG.find(x => x.toLowerCase() === sim[2].toLowerCase()) ?? sim[2];
    // «2 m3» es 2 m³, pero «23» solo es un número: hace falta la letra de la unidad, y ya está en el patrón.
    return [sim[1].trim(), `${u === 'M' ? 'm' : u}³`];
  }
  const cc = /^(.*?\d)\s*cc\.?$/i.exec(t);
  if (cc) return [cc[1].trim(), 'cm³'];
  for (const [u, palabras] of Object.entries(PALABRAS_LONG)) {
    for (const p of [...palabras, u]) {
      const es = new RegExp(String.raw`^(.*?(?:\d|π|pi))\s*${p}\s+c[úu]bicos?\s*$`, 'i').exec(t);
      if (es) return [es[1].trim(), `${u}³`];
      const en = new RegExp(String.raw`^(.*?(?:\d|π|pi))\s*cubic\s+${p}\s*$`, 'i').exec(t);
      if (en) return [en[1].trim(), `${u}³`];
    }
  }
  return null;
}

/** El número de delante, quizá con π: '36π', '36 π', '36·π', 'π', '32π/3', '113,04' → { exacto: ConPi, simbolico, decimales }. */
function leerNumeroConPi(s, idioma) {
  const t = s.replace(/\s+/g, ' ').trim();
  const pi = /^(.*?)\s*[·*]?\s*(?:π|pi)\s*(?:\/\s*(\d+))?$/i.exec(t);
  if (pi) {
    let coef = UNO;
    if (pi[1].trim() !== '') {
      const r = leerCantidad(pi[1].trim(), { magnitud: 'numero', idioma });
      if (!r.ok || r.valor.unidad !== null) return fallo('pi');
      coef = r.valor.valor;
    }
    if (pi[2]) { exige(Number(pi[2]) !== 0, 'division-entre-0', 'entre 0'); coef = div(coef, Number(pi[2])); }
    return { ok: true, exacto: enPi(coef), simbolico: true, decimales: null };
  }
  if (/π|pi/i.test(t)) return fallo('pi');
  const r = leerCantidad(t, { magnitud: 'numero', idioma });
  if (!r.ok) return r;
  if (r.valor.unidad !== null) return fallo('basura');
  const m = /[.,](\d+)\s*$/.exec(t);
  return { ok: true, exacto: conPi(r.valor.valor, 0), simbolico: false, decimales: m ? m[1].length : 0 };
}

/** Lo que teclea el alumno: ver la cabecera. */
export function leerMedida(texto, { unidad, magnitud = null, idioma = 'es' } = {}) {
  const escrito = String(texto ?? '').trim();
  const s = escrito.normalize('NFC').replace(/[      ]/g, ' ').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim();
  if (s === '') return fallo('vacio');
  let numero = s, uni = null;
  const cub = separarCubica(s);
  if (cub) [numero, uni] = cub;
  else {
    // Sin unidad cúbica: o con π (lo de detrás de π es la unidad) o lo que lee proporcion.js.
    const conPiYUnidad = /^(.*(?:π|pi)(?:\s*\/\s*\d+)?)\s*([^\d\s/].*)?$/i.exec(s);
    if (conPiYUnidad && /π|pi/i.test(s)) {
      numero = conPiYUnidad[1];
      const resto = (conPiYUnidad[2] ?? '').trim();
      if (resto) {
        const r = leerCantidad(`1 ${resto}`, { idioma });
        if (!r.ok || r.valor.unidad === null) return fallo('basura');
        uni = r.valor.unidad;
      }
    } else {
      const r = leerCantidad(s, { idioma });
      if (!r.ok) return r;
      const m = /[.,](\d+)\s*(?:[^\d\s].*)?$/.exec(s);
      const leido = { exacto: conPi(r.valor.valor, 0), simbolico: false, decimales: m ? m[1].length : 0 };
      return conUnidad(leido, r.valor.unidad, { unidad, magnitud, escrito });
    }
  }
  const n = leerNumeroConPi(numero, idioma);
  if (!n.ok) return n;
  return conUnidad(n, uni, { unidad, magnitud, escrito });
}

function conUnidad(n, escrita, { unidad, magnitud, escrito }) {
  const valorEn = u => new Medida(n.exacto.aproximar(), u);
  const ok = u => ({ ok: true, valor: valorEn(u), exacto: n.exacto, simbolico: n.simbolico, unidadEscrita: escrita, decimales: n.decimales, escrito });
  if (unidad !== undefined && unidad !== null) {
    const esperada = familia(infoU(unidad).magnitud);
    if (escrita === null) return ok(unidad);
    if (familia(infoU(escrita).magnitud) !== esperada) return fallo('unidad-que-no-toca', { valorEscrito: valorEn(escrita), exactoEscrito: n.exacto });
    return ok(escrita);
  }
  if (magnitud) {
    if (escrita === null) return magnitud === 'numero' ? ok(null) : fallo('sin-unidad');
    if (familia(infoU(escrita).magnitud) !== familia(magnitud)) return fallo('unidad-que-no-toca', { valorEscrito: valorEn(escrita), exactoEscrito: n.exacto });
  }
  return ok(escrita);
}

const redondeoF = (x, d) => Math.round(x * 10 ** d) / 10 ** d;

/** ¿Es buena la respuesta? Ver la cabecera. */
export function comprobarMedida(texto, correcta, { idioma = 'es', piReal = true } = {}) {
  const ok = correcta?.exacto instanceof ConPi ? correcta : correcta instanceof ConPi ? { exacto: correcta, unidad: null } : (() => { const m = aMedida(correcta); return { exacto: conPi(m.valor, 0), unidad: m.unidad }; })();
  const u = ok.unidad ?? null;
  const leido = leerMedida(texto, { unidad: u ?? undefined, idioma });
  if (!leido.ok) {
    if (leido.motivo === 'unidad-que-no-toca' && leido.valorEscrito && u) {
      const escrita = leido.valorEscrito.unidad;
      const mismoNumero = leido.exactoEscrito.equals(ok.exacto) || igual(leido.valorEscrito.valor, ok.exacto.aproximar());
      if (mismoNumero) return { ok: false, motivo: 'dimension', mensaje: MENSAJES.dimension, error: errorDeDimension(u, escrita), leido };
    }
    return { ...leido, leido };
  }
  // A la unidad de la correcta (otra de la misma familia vale).
  const factor = u === null || leido.valor.unidad === null ? UNO : div(infoU(leido.valor.unidad).factor, infoU(u).factor);
  const enLaBuena = leido.exacto.por(factor);
  if (leido.simbolico) return { ok: enLaBuena.equals(ok.exacto), leido };
  const v = enLaBuena.q;
  if (igual(v, ok.exacto.aproximar())) return { ok: true, leido };
  if (piReal && ok.exacto.tienePi() && leido.decimales >= 1) {
    const real = ok.exacto.real() / flo(factor);
    const escrito = flo(leido.exacto.q);
    if (Math.abs(escrito - redondeoF(real, leido.decimales)) < 1e-9 * Math.max(1, Math.abs(real))) return { ok: true, leido, conPiReal: true };
  }
  return { ok: false, leido };
}

/** El error de dimensión: se pedía `buena` y ha escrito `escrita` (cm² por cm³, cm por cm²…). */
function errorDeDimension(buena, escrita) {
  const dim = u => (u === null ? 0 : UNIDADES_VOLUMEN[u] ? 3 : /²$/.test(u) ? 2 : infoU(u).magnitud === 'longitud' ? 1 : infoU(u).magnitud === 'capacidad' ? 3 : -1);
  const b = dim(buena), e = dim(escrita);
  if (b === 3 && e === 2) return 'unidad-cuadrada-en-volumen';
  if (b === 2 && e === 3) return 'unidad-cubica-en-area';
  if (e === 1 && b > 1) return 'unidad-lineal';
  return 'unidad-que-no-toca';
}

// ─── Cambios de unidad ─────────────────────────────────────────────────────────

const L = (es, en) => Object.freeze({ es, en });
const nt = (x, idioma) => numeroATexto(fx(x), idioma);
const ambos = f => L(f('es'), f('en'));

/**
 * El cambio de unidad de volumen o de capacidad, con sus pasos (los de la infografía: «m³ → dm³: 1 abajo»,
 * «2,5 · 1000 = 2500», «dm³ = L»). `saltos`: los escalones, con signo (+ hacia abajo).
 */
export function cambiarUnidadVolumen(m, unidad) {
  const x = aMedida(m);
  const de = x.unidad;
  exige(familia(x.magnitud()) === 'vc' && familia(infoU(unidad).magnitud) === 'vc', 'magnitud', 'solo volumen y capacidad');
  const resultado = x.enUnidad(unidad);
  const pos = u => (UNIDADES_VOLUMEN[u] ? { esc: 'v', i: ESCALERA_VOLUMEN.indexOf(u) } : { esc: 'c', i: ESCALERA_CAPACIDAD.indexOf(u) });
  const a = pos(de), b = pos(unidad);
  const pasos = [];
  const salto = (n, por, u1, u2, valor) => {
    if (n === 0) return valor;
    const k = Math.abs(n), f = por ** k;
    const nuevo = n > 0 ? mul(valor, f) : div(valor, f);
    pasos.push(ambos(id => `${u1} → ${u2}: ${k} ${n > 0 ? (id === 'es' ? 'abajo' : 'down') : (id === 'es' ? 'arriba' : 'up')}`));
    pasos.push(ambos(id => `${nt(valor, id)} ${n > 0 ? '·' : (id === 'es' ? ':' : '÷')} ${numeroATexto(F(f), id)} = ${nt(nuevo, id)}`));
    return nuevo;
  };
  let v = x.valor;
  let saltos = 0;
  if (a.esc === b.esc) {
    saltos = b.i - a.i;
    salto(saltos, a.esc === 'v' ? 1000 : 10, de, unidad, v);
  } else if (a.esc === 'v') {
    // cúbica → dm³ → L → capacidad
    const s1 = ESCALERA_VOLUMEN.indexOf('dm³') - a.i;
    v = salto(s1, 1000, de, 'dm³', v);
    pasos.push(L('dm³ = L', 'dm³ = L'));
    const s2 = b.i - ESCALERA_CAPACIDAD.indexOf('L');
    salto(s2, 10, 'L', unidad, v);
    saltos = s1 + s2;
  } else {
    const s1 = ESCALERA_CAPACIDAD.indexOf('L') - a.i;
    v = salto(s1, 10, de, 'L', v);
    pasos.push(L('L = dm³', 'L = dm³'));
    const s2 = b.i - ESCALERA_VOLUMEN.indexOf('dm³');
    salto(s2, 1000, 'dm³', unidad, v);
    saltos = s1 + s2;
  }
  pasos.push(ambos(id => `${medidaATexto(x, id)} = ${medidaATexto(resultado, id)}`));
  return { resultado, pasos, saltos };
}

// ─── Resultados ────────────────────────────────────────────────────────────────

/** Un resultado exacto (con π si hace falta), su unidad y sus pasos. */
export function resultado(exactoPi, unidad = null, pasos = []) {
  const e = aConPi(exactoPi);
  pasos = pasos.filter((p, i) => pasos.findIndex(q => q.es === p.es) === i);   // una línea repetida, una vez
  return Object.freeze({
    exacto: e,
    unidad,
    valor: new Medida(e.aproximar(), unidad),
    pasos: Object.freeze(pasos),
    texto: (idioma = 'es') => medidaATexto(new Medida(e.aproximar(), unidad), idioma),
  });
}

// ─── Cuerpos ───────────────────────────────────────────────────────────────────

const POLIGONO = { 3: ['triangular', 'triangular'], 4: ['cuadrangular', 'square'], 5: ['pentagonal', 'pentagonal'], 6: ['hexagonal', 'hexagonal'], 7: ['heptagonal', 'heptagonal'], 8: ['octogonal', 'octagonal'] };
const NOMBRE_N = { 3: 'triangular', 4: 'cuadrangular', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octogonal' };

/** Los cinco poliedros regulares. */
export const POLIEDROS_REGULARES = Object.freeze({
  tetraedro: Object.freeze({ caras: 4, aristas: 6, vertices: 4, poligono: 'triangulo', porVertice: 3 }),
  cubo: Object.freeze({ caras: 6, aristas: 12, vertices: 8, poligono: 'cuadrado', porVertice: 3 }),
  octaedro: Object.freeze({ caras: 8, aristas: 12, vertices: 6, poligono: 'triangulo', porVertice: 4 }),
  dodecaedro: Object.freeze({ caras: 12, aristas: 30, vertices: 20, poligono: 'pentagono', porVertice: 3 }),
  icosaedro: Object.freeze({ caras: 20, aristas: 30, vertices: 12, poligono: 'triangulo', porVertice: 5 }),
});
const REGULAR_POR_CARAS = { 4: 'tetraedro', 6: 'cubo', 8: 'octaedro', 12: 'dodecaedro', 20: 'icosaedro' };
export const NOMBRES_POLIGONO_CARA = Object.freeze({ triangulo: L('triángulo equilátero', 'equilateral triangle'), cuadrado: L('cuadrado', 'square'), pentagono: L('pentágono regular', 'regular pentagon') });

const REVOLUCION = ['cilindro', 'cono', 'esfera', 'semiesfera', 'tronco-cono', 'doble-cono', 'cilindro-hueco'];
const POLIEDROS = ['cubo', 'ortoedro', 'prisma', 'prisma-triangular', 'piramide', 'tetraedro', 'octaedro', 'dodecaedro', 'icosaedro'];

/** La apotema de un polígono regular de n lados y lado l (coma flotante: solo para dibujar y comprobar lo rotulado). */
const apotemaReal = (n, l) => l / (2 * Math.tan(Math.PI / n));
const cerca = (a, b, tol = 0.03) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-9);
const opc = x => (x === undefined || x === null ? null : fx(x));

/** El cuerpo con sus medidas exactas, validado. Ver la cabecera. */
export function cuerpo(d) {
  exige(d && typeof d === 'object', 'datos', 'faltan los datos del cuerpo');
  if (d.tipo === 'poliedro-regular') {
    const t = REGULAR_POR_CARAS[d.caras];
    exige(t, 'caras', `no hay poliedro regular de ${d.caras} caras`);
    return cuerpo({ ...d, tipo: t });
  }
  const unidad = d.unidad ?? null;
  const pos = (k, v) => { exige(v !== null && positivo(v), 'medida', `«${k}» tiene que ser positiva`); return fx(v); };
  const radioDe = () => {
    if (d.radio !== undefined && d.diametro !== undefined) exige(igual(mul(d.radio, 2), d.diametro), 'radio', 'el radio y el diámetro no cuadran');
    const r = d.radio !== undefined ? fx(d.radio) : d.diametro !== undefined ? div(d.diametro, 2) : null;
    return pos('radio', r);
  };
  const base = { tipo: d.tipo, unidad };
  switch (d.tipo) {
    case 'cubo': case 'tetraedro': case 'octaedro': case 'dodecaedro': case 'icosaedro':
      return Object.freeze({ ...base, arista: pos('arista', d.arista ?? d.lado) });
    case 'ortoedro':
      return Object.freeze({ ...base, largo: pos('largo', d.largo), ancho: pos('ancho', d.ancho), alto: pos('alto', d.alto ?? d.altura) });
    case 'prisma': case 'piramide': {
      const n = d.n;
      exige(Number.isInteger(n) && n >= 3 && n <= 8, 'n', 'la base tiene de 3 a 8 lados');
      const lado = pos('lado', d.lado);
      let apotemaBase = opc(d.apotemaBase), alturaBase = opc(d.alturaBase);
      if (n === 4) {
        if (apotemaBase !== null) exige(igual(apotemaBase, div(lado, 2)), 'apotema-base', 'la apotema de un cuadrado es la mitad del lado');
        apotemaBase = div(lado, 2);
      }
      if (apotemaBase !== null && n !== 4) exige(cerca(flo(apotemaBase), apotemaReal(n, flo(lado))), 'apotema-base', `una apotema de ${flo(apotemaBase)} no cabe en un ${NOMBRE_N[n]} de lado ${flo(lado)}`);
      if (alturaBase !== null) {
        exige(n === 3, 'altura-base', 'la altura de la base solo en el triángulo');
        exige(cerca(flo(alturaBase), flo(lado) * Math.sqrt(3) / 2), 'altura-base', 'la altura no es la del triángulo equilátero');
      }
      if (d.tipo === 'prisma') {
        return Object.freeze({ ...base, n, lado, altura: pos('altura', d.altura), apotemaBase, alturaBase, oblicuo: !!d.oblicuo });
      }
      // Pirámide: g² = h² + ab² (ab, la apotema de la base; en la triangular, un tercio de su altura).
      const ab = apotemaBase ?? (alturaBase !== null ? div(alturaBase, 3) : null);
      let altura = opc(d.altura), apotema = opc(d.apotema);
      exige(altura !== null || apotema !== null, 'falta-dato', 'la pirámide necesita su altura o su apotema');
      if (altura !== null) pos('altura', altura);
      if (apotema !== null) pos('apotema', apotema);
      if (altura !== null && apotema !== null) {
        if (ab !== null && n === 4) exige(igual(sq(apotema), add(sq(altura), sq(ab))), 'no-cuadra', 'la apotema, la altura y la mitad del lado no cumplen Pitágoras');
        else exige(cerca(flo(apotema) ** 2, flo(altura) ** 2 + apotemaReal(n, flo(lado)) ** 2, 0.02), 'no-cuadra', 'la apotema y la altura no cuadran con la base');
      } else if (ab !== null && n === 4) {
        if (altura === null) { exige(cmp(apotema, ab) > 0, 'no-cuadra', 'la apotema tiene que ser mayor que la mitad del lado'); altura = raizExacta(sub(sq(apotema), sq(ab))); }
        else apotema = raizExacta(add(sq(altura), sq(ab)));
      } else if (altura === null) exige(flo(apotema) > apotemaReal(n, flo(lado)), 'no-cuadra', 'la apotema es demasiado corta para esa base');
      return Object.freeze({ ...base, n, lado, altura, apotema, apotemaBase, alturaBase, oblicua: !!d.oblicua });
    }
    case 'prisma-triangular': {
      const b = pos('base', d.base), ht = pos('alturaTriangulo', d.alturaTriangulo), largo = pos('largo', d.largo);
      const lados = d.lados ? d.lados.map(fx) : null;
      if (lados) {
        exige(lados.length === 3 && igual(lados[0], b), 'lados', 'lados: [base, izquierdo, derecho]');
        // El vértice de arriba: a p de la izquierda, con p² + ht² = l1² y (b − p)² + ht² = l2² (en coma flotante).
        const p = Math.sqrt(Math.max(0, flo(lados[1]) ** 2 - flo(ht) ** 2));
        exige(cerca(Math.hypot(flo(b) - p, flo(ht)), flo(lados[2]), 0.02) || cerca(Math.hypot(flo(b) + p, flo(ht)), flo(lados[2]), 0.02), 'no-cuadra', 'los lados no cuadran con la base y la altura');
      }
      return Object.freeze({ ...base, base: b, alturaTriangulo: ht, lados, largo });
    }
    case 'cilindro': return Object.freeze({ ...base, radio: radioDe(), altura: pos('altura', d.altura) });
    case 'esfera': case 'semiesfera': return Object.freeze({ ...base, radio: radioDe() });
    case 'cono': {
      const radio = radioDe();
      let altura = opc(d.altura), generatriz = opc(d.generatriz);
      exige(altura !== null || generatriz !== null, 'falta-dato', 'el cono necesita su altura o su generatriz');
      if (altura !== null) pos('altura', altura);
      if (generatriz !== null) pos('generatriz', generatriz);
      if (altura !== null && generatriz !== null) exige(igual(sq(generatriz), add(sq(altura), sq(radio))), 'no-cuadra', 'el radio, la altura y la generatriz no cumplen Pitágoras');
      else if (altura === null) { exige(cmp(generatriz, radio) > 0, 'no-cuadra', 'la generatriz tiene que ser mayor que el radio'); altura = raizExacta(sub(sq(generatriz), sq(radio))); }
      else generatriz = raizExacta(add(sq(altura), sq(radio)));
      return Object.freeze({ ...base, radio, altura, generatriz, invertido: !!d.invertido });
    }
    case 'tronco-cono': {
      const radio = radioDe(), radioMenor = pos('radioMenor', d.radioMenor);
      exige(cmp(radioMenor, radio) < 0, 'no-cuadra', 'el radio menor tiene que ser menor');
      return Object.freeze({ ...base, radio, radioMenor, altura: pos('altura', d.altura) });
    }
    case 'doble-cono': return Object.freeze({ ...base, radio: radioDe(), altura1: pos('altura1', d.altura1), altura2: pos('altura2', d.altura2) });
    case 'cilindro-hueco': {
      const radio = radioDe(), radioInterior = pos('radioInterior', d.radioInterior);
      exige(cmp(radioInterior, radio) < 0, 'no-cuadra', 'el hueco tiene que caber');
      return Object.freeze({ ...base, radio, radioInterior, altura: pos('altura', d.altura) });
    }
    case 'compuesto': {
      exige(Array.isArray(d.partes) && d.partes.length >= 2, 'partes', 'un compuesto tiene dos partes o más');
      const partes = d.partes.map(p => cuerpo({ unidad, ...p }));
      const prismatico = q => ['cubo', 'ortoedro', 'prisma', 'cilindro'].includes(q.tipo);
      for (let i = 1; i < partes.length; i++) {
        exige(encajan(partes[i - 1], partes[i]), 'no-encajan', `la parte ${i + 1} no asienta sobre la ${i}`);
        exige(!(prismatico(partes[i - 1]) && prismatico(partes[i])), 'no-encajan', 'dos prismas (o dos cilindros) iguales apilados son uno solo');
      }
      return Object.freeze({ ...base, partes: Object.freeze(partes) });
    }
    case 'hueco': {
      const exterior = cuerpo({ unidad, ...d.exterior }), interior = cuerpo({ unidad, ...d.interior });
      exige(['cilindro', 'cubo', 'ortoedro', 'prisma'].includes(exterior.tipo) && ['cilindro', 'cubo', 'ortoedro', 'prisma'].includes(interior.tipo), 'hueco', 'hueco: un prisma o un cilindro dentro de otro');
      exige(!(exterior.tipo === 'cilindro' && interior.tipo !== 'cilindro'), 'hueco', 'en un cilindro, solo un hueco cilíndrico');
      exige(!exterior.oblicuo && !interior.oblicuo, 'hueco', 'sin oblicuos');
      const [ae, ai] = [alturaDe(exterior), alturaDe(interior)];
      exige(cmp(ai, ae) <= 0, 'no-cabe', 'el hueco es más alto que el cuerpo');
      exige(cabeDentro(interior, exterior), 'no-cabe', 'el hueco no cabe dentro');
      return Object.freeze({ ...base, exterior, interior });
    }
    default: throw new ErrorCuerpos('tipo', `tipo de cuerpo desconocido: «${d.tipo}»`);
  }
}

const alturaDe = c => ({ cubo: c.arista, ortoedro: c.alto }[c.tipo] ?? c.altura);
/** El contorno de arriba y de abajo de una parte, para apilar: { forma: 'circulo' | 'poligono' | 'punto', r | n, lado }. */
function tapa(c, cual) {
  const ar = cual === 'arriba';
  switch (c.tipo) {
    case 'cilindro': return { forma: 'circulo', r: c.radio };
    case 'cono': return (c.invertido ? ar : !ar) ? { forma: 'circulo', r: c.radio } : { forma: 'punto' };
    case 'semiesfera': return ar ? { forma: 'punto' } : { forma: 'circulo', r: c.radio };
    case 'tronco-cono': return { forma: 'circulo', r: ar ? c.radioMenor : c.radio };
    case 'cubo': return { forma: 'poligono', n: 4, lado: c.arista, ancho: c.arista };
    case 'ortoedro': return { forma: 'rect', largo: c.largo, ancho: c.ancho };
    case 'prisma': return { forma: 'poligono', n: c.n, lado: c.lado };
    case 'piramide': return ar ? { forma: 'punto' } : { forma: 'poligono', n: c.n, lado: c.lado };
    default: return { forma: 'otra' };
  }
}
function encajan(abajo, arriba) {
  const a = tapa(abajo, 'arriba'), b = tapa(arriba, 'abajo');
  if (a.forma === 'circulo' && b.forma === 'circulo') return igual(a.r, b.r);
  const cuad = t => (t.forma === 'poligono' && t.n === 4 ? { forma: 'rect', largo: t.lado, ancho: t.lado } : t);
  const x = cuad(a), y = cuad(b);
  if (x.forma === 'rect' && y.forma === 'rect') return igual(x.largo, y.largo) && igual(x.ancho, y.ancho);
  if (x.forma === 'poligono' && y.forma === 'poligono') return x.n === y.n && igual(x.lado, y.lado);
  return false;
}
function cabeDentro(i, e) {
  // Lo que ocupa el hueco en la planta (radio de su circunferencia circunscrita) dentro de lo que deja el exterior (inscrita).
  const fuera = e.tipo === 'cilindro' ? flo(e.radio) : e.tipo === 'cubo' ? flo(e.arista) / 2 : e.tipo === 'ortoedro' ? Math.min(flo(e.largo), flo(e.ancho)) / 2 : apotemaReal(e.n, flo(e.lado));
  const dentro = i.tipo === 'cilindro' ? flo(i.radio) : i.tipo === 'cubo' ? flo(i.arista) / Math.SQRT2 : i.tipo === 'ortoedro' ? Math.hypot(flo(i.largo), flo(i.ancho)) / 2 : flo(i.lado) / (2 * Math.sin(Math.PI / i.n));
  return dentro < fuera * 0.97;
}

export const esPoliedro = c => (c.tipo === 'compuesto' ? c.partes.every(esPoliedro) : POLIEDROS.includes(c.tipo));
export const esDeRevolucion = c => (c.tipo === 'compuesto' ? c.partes.every(esDeRevolucion) : REVOLUCION.includes(c.tipo));

// ─── El modelo 3D (coma flotante: para dibujar y para contar) ──────────────────
//
// x a la derecha, y hacia el fondo, z hacia arriba. La base regular, con un lado delante y paralelo al eje x.

function verticesBase(n, lado, z = 0, [dx, dy] = [0, 0]) {
  const R = lado / (2 * Math.sin(Math.PI / n));
  return Array.from({ length: n }, (_, k) => {
    const a = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * k) / n;
    return [R * Math.cos(a) + dx, R * Math.sin(a) + dy, z];
  });
}

/** Los puntos con nombre de un poliedro (sin los apilados: cada parte, con su z0). */
function puntosPoliedro(c, z0 = 0) {
  switch (c.tipo) {
    case 'cubo': case 'ortoedro': {
      const [a, b, h] = c.tipo === 'cubo' ? [c.arista, c.arista, c.arista].map(flo) : [c.largo, c.ancho, c.alto].map(flo);
      const B = [[-a / 2, -b / 2, z0], [a / 2, -b / 2, z0], [a / 2, b / 2, z0], [-a / 2, b / 2, z0]];
      return { B, T: B.map(([x, y, z]) => [x, y, z + h]), ejeArriba: z0 + h };
    }
    case 'prisma': {
      const l = flo(c.lado), h = flo(c.altura);
      const B = verticesBase(c.n, l, z0);
      const s = c.oblicuo ? h * 0.45 : 0;
      return { B, T: B.map(([x, y, z]) => [x + s, y, z + h]), ejeArriba: z0 + h, desplazamiento: s };
    }
    case 'piramide': {
      const l = flo(c.lado);
      const ab = apotemaReal(c.n, l);
      const h = c.altura !== null ? flo(c.altura) : Math.sqrt(flo(c.apotema) ** 2 - ab ** 2);
      const s = c.oblicua ? Math.max(h * 0.4, l * 0.7) : 0;
      return { B: verticesBase(c.n, l, z0), A: [s, 0, z0 + h], ejeArriba: z0 + h };
    }
    case 'prisma-triangular': {
      const b = flo(c.base), ht = flo(c.alturaTriangulo), lg = flo(c.largo);
      const p = c.lados ? Math.sqrt(Math.max(0, flo(c.lados[1]) ** 2 - ht ** 2)) * (Math.hypot(b - Math.sqrt(Math.max(0, flo(c.lados[1]) ** 2 - ht ** 2)), ht) > flo(c.lados[2]) * 1.02 ? -1 : 1) : b / 2;
      const tri = y => [[-b / 2, y, z0], [b / 2, y, z0], [-b / 2 + p, y, z0 + ht]];
      return { F: tri(-lg / 2), P: tri(lg / 2), ejeArriba: z0 + ht };
    }
    case 'tetraedro': case 'octaedro': case 'dodecaedro': case 'icosaedro': return { R: regular(c.tipo, flo(c.arista), z0) };
    default: return null;
  }
}

/** Los vértices de un poliedro regular de arista a, apoyado en el suelo (z = z0). */
function regular(tipo, a, z0) {
  const phi = (1 + Math.sqrt(5)) / 2;
  let v;
  if (tipo === 'tetraedro') {
    const B = verticesBase(3, a);
    v = [...B, [0, 0, a * Math.sqrt(2 / 3)]];
  } else if (tipo === 'octaedro') {
    // Con un vértice arriba y otro abajo (como se dibuja en clase).
    const r = a / Math.SQRT2;
    v = [[r, 0, 0], [0, r, 0], [-r, 0, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]].map(([x, y, z]) => rotZ([x, y, z], Math.PI / 4 + 0.18));
  } else if (tipo === 'icosaedro') {
    v = [];
    for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) v.push([0, s1, s2 * phi], [s1, s2 * phi, 0], [s2 * phi, 0, s1]);
    v = v.map(p => p.map(x => (x * a) / 2)).map(p => rotZ(rotX(p, 0.36), 0.2));
  } else {
    v = [];
    for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) for (const s3 of [-1, 1]) v.push([s1, s2, s3]);
    for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) v.push([0, s1 / phi, s2 * phi], [s1 / phi, s2 * phi, 0], [s2 * phi, 0, s1 / phi]);
    const k = a / (2 / phi);
    v = v.map(p => p.map(x => x * k)).map(p => rotZ(rotX(p, 0.3), 0.25));
  }
  const zmin = Math.min(...v.map(p => p[2]));
  return v.map(([x, y, z]) => [x, y, z - zmin + z0]);
}
const rotZ = ([x, y, z], t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z];
const rotX = ([x, y, z], t) => [x, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)];

const v3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  por: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
};

/**
 * La envolvente convexa de unos puntos: { vertices, caras: [[i…] en sentido antihorario visto desde fuera],
 * normales, aristas: [[i, j, [caras]]] }. Las caras coplanarias se juntan en una. Para pocos puntos (≤ 40).
 */
function envolvente(pts) {
  const n = pts.length;
  const esc = Math.max(...pts.flatMap(p => p.map(Math.abs)), 1);
  const eps = 1e-7 * esc;
  const centro = v3.por(pts.reduce((s, p) => v3.add(s, p), [0, 0, 0]), 1 / n);
  const planos = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let nor = v3.cruz(v3.sub(pts[j], pts[i]), v3.sub(pts[k], pts[i]));
    const l = v3.len(nor);
    if (l < eps * esc) continue;
    nor = v3.por(nor, 1 / l);
    if (v3.dot(nor, v3.sub(pts[i], centro)) < 0) nor = v3.por(nor, -1);
    const d = v3.dot(nor, pts[i]);
    if (pts.some(p => v3.dot(nor, p) - d > eps)) continue;
    if (planos.some(q => v3.dot(q.nor, nor) > 1 - 1e-9 && Math.abs(q.d - d) < eps)) continue;
    planos.push({ nor, d });
  }
  const usados = new Set();
  const caras = planos.map(({ nor, d }) => {
    const en = pts.map((p, i) => i).filter(i => Math.abs(v3.dot(nor, pts[i]) - d) < eps * 10);
    const c = v3.por(en.reduce((s, i) => v3.add(s, pts[i]), [0, 0, 0]), 1 / en.length);
    const u = v3.sub(pts[en[0]], c), w = v3.cruz(nor, u);
    en.sort((a, b) => Math.atan2(v3.dot(v3.sub(pts[a], c), w), v3.dot(v3.sub(pts[a], c), u)) - Math.atan2(v3.dot(v3.sub(pts[b], c), w), v3.dot(v3.sub(pts[b], c), u)));
    // Fuera los puntos que caen en medio de un lado (no son vértices de la cara).
    const limpia = en.filter((i, t) => {
      const a = pts[en[(t - 1 + en.length) % en.length]], b = pts[en[(t + 1) % en.length]];
      return v3.len(v3.cruz(v3.sub(pts[i], a), v3.sub(b, a))) > eps * esc;
    });
    limpia.forEach(i => usados.add(i));
    return limpia;
  });
  const mapa = new Map();
  caras.forEach((cara, f) => cara.forEach((i, t) => {
    const j = cara[(t + 1) % cara.length];
    const k = i < j ? `${i}-${j}` : `${j}-${i}`;
    if (!mapa.has(k)) mapa.set(k, [Math.min(i, j), Math.max(i, j), []]);
    mapa.get(k)[2].push(f);
  }));
  return { puntos: pts, vertices: [...usados].sort((a, b) => a - b), caras, normales: planos.map(p => p.nor), aristas: [...mapa.values()] };
}

/** El modelo de un poliedro (también los apilados): sus puntos con nombre y su envolvente. */
function modeloPoliedro(c) {
  const partes = c.tipo === 'compuesto' ? c.partes : [c];
  let z = 0;
  const nombrados = [];
  const todos = [];
  for (const p of partes) {
    const P = puntosPoliedro(p, z);
    exige(P, 'no-poliedro', 'no es un poliedro');
    nombrados.push({ cuerpo: p, ...P, z0: z });
    for (const k of ['B', 'T', 'F', 'P', 'R']) if (P[k]) todos.push(...P[k]);
    if (P.A) todos.push(P.A);
    z = P.ejeArriba ?? Math.max(...(P.R ?? []).map(q => q[2]));
  }
  // Los puntos repetidos (la tapa de abajo de una parte es la de arriba de la anterior), una sola vez.
  const unicos = [];
  for (const p of todos) if (!unicos.some(q => v3.len(v3.sub(p, q)) < 1e-9 * (1 + v3.len(p)))) unicos.push(p);
  return { partes: nombrados, ...envolvente(unicos) };
}

// ─── Recuentos ─────────────────────────────────────────────────────────────────

/** Caras, aristas y vértices contados en el modelo (null si no es un poliedro). */
export function recuento(c) {
  if (!esPoliedro(c)) return null;
  const m = modeloPoliedro(c);
  return { caras: m.caras.length, aristas: m.aristas.length, vertices: m.vertices.length };
}

/** Lo mismo, con las fórmulas de clase (el segundo camino de los tests). */
export function recuentoFormula(c) {
  const una = p => {
    switch (p.tipo) {
      case 'cubo': case 'ortoedro': return { caras: 6, aristas: 12, vertices: 8 };
      case 'prisma': return { caras: p.n + 2, aristas: 3 * p.n, vertices: 2 * p.n };
      case 'prisma-triangular': return { caras: 5, aristas: 9, vertices: 6 };
      case 'piramide': return { caras: p.n + 1, aristas: 2 * p.n, vertices: p.n + 1 };
      default: { const r = POLIEDROS_REGULARES[p.tipo]; return r ? { caras: r.caras, aristas: r.aristas, vertices: r.vertices } : null; }
    }
  };
  if (c.tipo !== 'compuesto') return una(c);
  if (!esPoliedro(c)) return null;
  // Al apilar se pierden las dos tapas que se tocan (2 caras) y se cuentan una vez sus aristas y sus vértices.
  let r = una(c.partes[0]);
  for (let i = 1; i < c.partes.length; i++) {
    const s = una(c.partes[i]);
    const t = tapa(c.partes[i], 'abajo');
    const k = t.forma === 'rect' ? 4 : t.n;
    r = { caras: r.caras + s.caras - 2, aristas: r.aristas + s.aristas - k, vertices: r.vertices + s.vertices - k };
  }
  return r;
}

/** C + V − A (2 en todo poliedro convexo). */
export const euler = r => r.caras + r.vertices - r.aristas;

/** El dato que falta en C + V = A + 2 (uno de los tres a null), con sus pasos. */
export function datoQueFalta({ caras = null, vertices = null, aristas = null }) {
  const nulos = [caras, vertices, aristas].filter(x => x === null).length;
  exige(nulos === 1, 'datos', 'falta exactamente un dato');
  let valor, pasos;
  if (aristas === null) {
    valor = caras + vertices - 2;
    pasos = [L(`C + V = A + 2 → ${caras} + ${vertices} = A + 2`, `F + V = E + 2 → ${caras} + ${vertices} = E + 2`), L(`A = ${caras + vertices} − 2 = ${valor}`, `E = ${caras + vertices} − 2 = ${valor}`)];
  } else if (caras === null) {
    valor = aristas + 2 - vertices;
    pasos = [L(`C + ${vertices} = ${aristas} + 2`, `F + ${vertices} = ${aristas} + 2`), L(`C = ${aristas + 2} − ${vertices} = ${valor}`, `F = ${aristas + 2} − ${vertices} = ${valor}`)];
  } else {
    valor = aristas + 2 - caras;
    pasos = [L(`${caras} + V = ${aristas} + 2`, `${caras} + V = ${aristas} + 2`), L(`V = ${aristas + 2} − ${caras} = ${valor}`, `V = ${aristas + 2} − ${caras} = ${valor}`)];
  }
  exige(valor > 0, 'datos', 'con esos datos no hay poliedro');
  return { valor, pasos };
}

// ─── Clasificación (inclusiva) ─────────────────────────────────────────────────

export const NOMBRES_CUERPO = Object.freeze({
  poliedro: L('poliedro', 'polyhedron'),
  'cuerpo-revolucion': L('cuerpo de revolución', 'solid of revolution'),
  prisma: L('prisma', 'prism'), piramide: L('pirámide', 'pyramid'),
  ...Object.fromEntries([3, 4, 5, 6, 7, 8].flatMap(n => [
    [`prisma-${NOMBRE_N[n]}`, L(`prisma ${POLIGONO[n][0]}`, n === 4 ? 'quadrangular prism' : `${POLIGONO[n][1]} prism`)],
    [`piramide-${NOMBRE_N[n]}`, L(`pirámide ${POLIGONO[n][0]}`, n === 4 ? 'square pyramid' : `${POLIGONO[n][1]} pyramid`)],
  ])),
  'prisma-recto': L('prisma recto', 'right prism'), 'prisma-oblicuo': L('prisma oblicuo', 'oblique prism'),
  'piramide-recta': L('pirámide recta', 'right pyramid'), 'piramide-oblicua': L('pirámide oblicua', 'oblique pyramid'),
  'prisma-regular': L('prisma regular', 'regular prism'), 'piramide-regular': L('pirámide regular', 'regular pyramid'),
  ortoedro: L('ortoedro', 'cuboid'), paralelepipedo: L('paralelepípedo', 'parallelepiped'), cubo: L('cubo', 'cube'),
  'poliedro-regular': L('poliedro regular', 'regular polyhedron'), 'hexaedro-regular': L('hexaedro regular', 'regular hexahedron'),
  tetraedro: L('tetraedro', 'tetrahedron'), octaedro: L('octaedro', 'octahedron'), dodecaedro: L('dodecaedro', 'dodecahedron'), icosaedro: L('icosaedro', 'icosahedron'),
  cilindro: L('cilindro', 'cylinder'), cono: L('cono', 'cone'), esfera: L('esfera', 'sphere'), semiesfera: L('semiesfera', 'hemisphere'),
  'tronco-cono': L('tronco de cono', 'frustum of a cone'), 'doble-cono': L('dos conos unidos por la base', 'two cones joined at their bases'),
  'cilindro-hueco': L('cilindro hueco', 'hollow cylinder'),
});

/** { clave, nombreMasPreciso, validos }: todos los nombres que le valen (inclusiva). */
export function clasesCuerpo(c) {
  const v = [];
  const pon = (...k) => k.forEach(x => { if (!v.includes(x)) v.push(x); });
  switch (c.tipo) {
    case 'cubo': pon('cubo', 'hexaedro-regular', 'poliedro-regular', 'ortoedro', 'paralelepipedo', 'prisma-cuadrangular', 'prisma-regular', 'prisma-recto', 'prisma', 'poliedro'); break;
    case 'ortoedro': {
      const [a, b, h] = [c.largo, c.ancho, c.alto];
      if (igual(a, b) && igual(b, h)) return clasesCuerpo({ tipo: 'cubo', arista: a });
      pon('ortoedro', 'paralelepipedo', 'prisma-cuadrangular');
      if (igual(a, b) || igual(a, h) || igual(b, h)) pon('prisma-regular');
      pon('prisma-recto', 'prisma', 'poliedro');
      break;
    }
    case 'prisma': {
      if (c.n === 4 && !c.oblicuo) return clasesCuerpo({ tipo: 'ortoedro', largo: c.lado, ancho: c.lado, alto: c.altura });
      pon(`prisma-${NOMBRE_N[c.n]}`);
      if (c.oblicuo) { pon('prisma-oblicuo'); if (c.n === 4) pon('paralelepipedo'); } else pon('prisma-regular', 'prisma-recto');
      pon('prisma', 'poliedro');
      break;
    }
    case 'prisma-triangular': {
      pon('prisma-triangular');
      const eq = c.lados ? igual(c.lados[1], c.base) && igual(c.lados[2], c.base) : false;
      if (eq) pon('prisma-regular');
      pon('prisma-recto', 'prisma', 'poliedro');
      break;
    }
    case 'piramide': {
      const tetra = c.n === 3 && !c.oblicua && c.apotema !== null && cerca(flo(c.apotema), flo(c.lado) * Math.sqrt(3) / 2, 0.005);
      if (tetra) return clasesCuerpo({ tipo: 'tetraedro', arista: c.lado });
      pon(`piramide-${NOMBRE_N[c.n]}`);
      if (c.oblicua) pon('piramide-oblicua'); else pon('piramide-regular', 'piramide-recta');
      pon('piramide', 'poliedro');
      break;
    }
    case 'tetraedro': pon('tetraedro', 'poliedro-regular', 'piramide-triangular', 'piramide-regular', 'piramide-recta', 'piramide', 'poliedro'); break;
    case 'octaedro': case 'dodecaedro': case 'icosaedro': pon(c.tipo, 'poliedro-regular', 'poliedro'); break;
    case 'compuesto': pon(esPoliedro(c) ? 'poliedro' : esDeRevolucion(c) ? 'cuerpo-revolucion' : 'compuesto'); break;
    case 'hueco': pon(c.exterior.tipo === 'cilindro' && c.interior.tipo === 'cilindro' ? 'cilindro-hueco' : 'hueco'); if (v[0] === 'cilindro-hueco') pon('cuerpo-revolucion'); break;
    default: pon(c.tipo, 'cuerpo-revolucion');
  }
  return { clave: v[0], nombreMasPreciso: v[0], validos: v };
}

/** De las casillas, las que valen para el cuerpo (por inclusión). */
export const nombresQueValen = (c, casillas) => { const { validos } = clasesCuerpo(c); return casillas.filter(k => validos.includes(k)); };

// ─── Áreas y volúmenes (exactos, con pasos) ────────────────────────────────────

const U2 = c => (c.unidad ? `${c.unidad}²` : null);
const U3 = c => (c.unidad ? `${c.unidad}³` : null);
const pt = (x, idioma) => (x instanceof ConPi ? (x.tienePi() ? nt(x.aproximar(), idioma) : nt(x.q, idioma)) : nt(x, idioma));
const conU = (x, u, idioma) => `${pt(x, idioma)}${u ? `${NBSP}${u}` : ''}`;
const PI_T = { es: '3,14', en: '3.14' };
const linea = f => ambos(f);
const cuadradoT = (x, idioma) => `${pt(x, idioma)}²`;

/** El área de la base, con sus pasos (Resultado). */
export function areaBase(c) {
  const u = U2(c);
  switch (c.tipo) {
    case 'cubo': { const a = c.arista, v = sq(a); return resultado(v, u, [linea(i => `Ab = ${cuadradoT(a, i)} = ${conU(v, u, i)}`)]); }
    case 'ortoedro': { const v = mul(c.largo, c.ancho); return resultado(v, u, [linea(i => `Ab = ${pt(c.largo, i)} · ${pt(c.ancho, i)} = ${conU(v, u, i)}`)]); }
    case 'prisma': case 'piramide': {
      const { n, lado } = c;
      if (n === 4) { const v = sq(lado); return resultado(v, u, [linea(i => `Ab = ${cuadradoT(lado, i)} = ${conU(v, u, i)}`)]); }
      if (n === 3 && c.alturaBase !== null) {
        const v = div(mul(lado, c.alturaBase), 2);
        return resultado(v, u, [linea(i => `Ab = ${pt(lado, i)} · ${pt(c.alturaBase, i)} ${i === 'es' ? ':' : '÷'} 2 = ${conU(v, u, i)}`)]);
      }
      exige(c.apotemaBase !== null, 'falta-dato', 'para el área de la base hace falta su apotema (o su altura, en el triángulo)');
      const P = mul(n, lado), v = div(mul(P, c.apotemaBase), 2);
      return resultado(v, u, [linea(i => `Pb = ${n} · ${pt(lado, i)} = ${pt(P, i)}`), linea(i => `Ab = ${pt(P, i)} · ${pt(c.apotemaBase, i)} ${i === 'es' ? ':' : '÷'} 2 = ${conU(v, u, i)}`)]);
    }
    case 'prisma-triangular': { const v = div(mul(c.base, c.alturaTriangulo), 2); return resultado(v, u, [linea(i => `Ab = ${pt(c.base, i)} · ${pt(c.alturaTriangulo, i)} ${i === 'es' ? ':' : '÷'} 2 = ${conU(v, u, i)}`)]); }
    case 'cilindro': case 'cono': case 'semiesfera': {
      const r = c.radio, v = enPi(sq(r));
      return resultado(v, u, [linea(i => `Ab = π · r² = ${PI_T[i]} · ${cuadradoT(r, i)} = ${conU(v, u, i)}`)]);
    }
    default: throw new ErrorCuerpos('sin-base', `«${c.tipo}» no tiene una base`);
  }
}

/** El perímetro de la base (Resultado). */
export function perimetroBase(c) {
  const u = c.unidad;
  switch (c.tipo) {
    case 'cubo': { const v = mul(c.arista, 4); return resultado(v, u, [linea(i => `Pb = 4 · ${pt(c.arista, i)} = ${conU(v, u, i)}`)]); }
    case 'ortoedro': { const v = mul(add(c.largo, c.ancho), 2); return resultado(v, u, [linea(i => `Pb = ${pt(c.largo, i)} + ${pt(c.ancho, i)} + ${pt(c.largo, i)} + ${pt(c.ancho, i)} = ${conU(v, u, i)}`)]); }
    case 'prisma': case 'piramide': { const v = mul(c.n, c.lado); return resultado(v, u, [linea(i => `Pb = ${c.n} · ${pt(c.lado, i)} = ${conU(v, u, i)}`)]); }
    case 'prisma-triangular': {
      exige(c.lados, 'falta-dato', 'para el perímetro del triángulo hacen falta sus tres lados');
      const v = c.lados.reduce((s, x) => add(s, x), CERO);
      return resultado(v, u, [linea(i => `Pb = ${c.lados.map(x => pt(x, i)).join(' + ')} = ${conU(v, u, i)}`)]);
    }
    case 'cilindro': case 'cono': { const v = enPi(mul(c.radio, 2)); return resultado(v, u, [linea(i => `Pb = 2 · π · r = 2 · ${PI_T[i]} · ${pt(c.radio, i)} = ${conU(v, u, i)}`)]); }
    default: throw new ErrorCuerpos('sin-base', `«${c.tipo}» no tiene una base`);
  }
}

/** { base, perimetroBase, lateral, total }: Resultados con sus pasos (la esfera solo tiene total). */
export function areas(c) {
  const u = U2(c);
  const suma = (partes, nombre) => partes.reduce((s, x) => s.sumar(x), conPi());
  switch (c.tipo) {
    case 'cubo': {
      const Ab = areaBase(c), v = mul(sq(c.arista), 6), lat = mul(sq(c.arista), 4);
      return {
        base: Ab, perimetroBase: perimetroBase(c),
        lateral: resultado(lat, u, [...Ab.pasos, linea(i => `Al = 4 · ${pt(Ab.exacto, i)} = ${conU(lat, u, i)}`)]),
        total: resultado(v, u, [...Ab.pasos, linea(i => `AT = 6 · ${pt(Ab.exacto, i)} = ${conU(v, u, i)}`)]),
      };
    }
    case 'ortoedro': case 'prisma': case 'prisma-triangular': {
      exige(!c.oblicuo, 'oblicuo', 'el área de un prisma oblicuo no se calcula en 2.º');
      const Ab = areaBase(c), Pb = perimetroBase(c), h = c.tipo === 'ortoedro' ? c.alto : c.tipo === 'prisma-triangular' ? c.largo : c.altura;
      const lat = Pb.exacto.por(h), tot = Ab.exacto.por(2).sumar(lat);
      const pasosL = [...Pb.pasos, linea(i => `Al = Pb · h = ${pt(Pb.exacto, i)} · ${pt(h, i)} = ${conU(lat, u, i)}`)];
      return {
        base: Ab, perimetroBase: Pb,
        lateral: resultado(lat, u, pasosL),
        total: resultado(tot, u, [...Ab.pasos, ...pasosL, linea(i => `AT = 2 · Ab + Al = 2 · ${pt(Ab.exacto, i)} + ${pt(lat, i)} = ${conU(tot, u, i)}`)]),
      };
    }
    case 'piramide': {
      exige(!c.oblicua, 'oblicuo', 'el área de una pirámide oblicua no se calcula en 2.º');
      exige(c.apotema !== null, 'falta-dato', 'para el área lateral hace falta la apotema de las caras');
      const Ab = areaBase(c), Pb = perimetroBase(c), g = c.apotema;
      const cara = div(mul(c.lado, g), 2), lat = mul(cara, c.n), tot = Ab.exacto.sumar(lat);
      const pasosL = [linea(i => `${i === 'es' ? 'Una cara' : 'One face'}: ${pt(c.lado, i)} · ${pt(g, i)} ${i === 'es' ? ':' : '÷'} 2 = ${pt(cara, i)}`), linea(i => `Al = ${c.n} · ${pt(cara, i)} = ${conU(lat, u, i)}`)];
      return {
        base: Ab, perimetroBase: Pb,
        lateral: resultado(lat, u, pasosL),
        total: resultado(tot, u, [...Ab.pasos, ...pasosL, linea(i => `AT = Ab + Al = ${pt(Ab.exacto, i)} + ${pt(lat, i)} = ${conU(tot, u, i)}`)]),
      };
    }
    case 'cilindro': {
      const Ab = areaBase(c), Pb = perimetroBase(c), lat = Pb.exacto.por(c.altura), tot = Ab.exacto.por(2).sumar(lat);
      const pasosL = [...Pb.pasos, linea(i => `Al = Pb · h = ${pt(Pb.exacto, i)} · ${pt(c.altura, i)} = ${conU(lat, u, i)}`)];
      return {
        base: Ab, perimetroBase: Pb,
        lateral: resultado(lat, u, pasosL),
        total: resultado(tot, u, [...Ab.pasos, ...pasosL, linea(i => `AT = 2 · Ab + Al = 2 · ${pt(Ab.exacto, i)} + ${pt(lat, i)} = ${conU(tot, u, i)}`)]),
      };
    }
    case 'cono': {
      exige(c.generatriz !== null, 'falta-dato', 'para el área lateral del cono hace falta la generatriz');
      const Ab = areaBase(c), lat = enPi(mul(c.radio, c.generatriz)), tot = Ab.exacto.sumar(lat);
      const pasosL = [linea(i => `Al = π · r · g = ${PI_T[i]} · ${pt(c.radio, i)} · ${pt(c.generatriz, i)} = ${conU(lat, u, i)}`)];
      return {
        base: Ab, perimetroBase: perimetroBase(c),
        lateral: resultado(lat, u, pasosL),
        total: resultado(tot, u, [...Ab.pasos, ...pasosL, linea(i => `AT = Ab + Al = ${pt(Ab.exacto, i)} + ${pt(lat, i)} = ${conU(tot, u, i)}`)]),
      };
    }
    case 'esfera': {
      const v = enPi(mul(sq(c.radio), 4));
      return { base: null, perimetroBase: null, lateral: null, total: resultado(v, u, [linea(i => `A = 4 · π · r² = 4 · ${PI_T[i]} · ${cuadradoT(c.radio, i)} = ${conU(v, u, i)}`)]) };
    }
    case 'semiesfera': {
      const Ab = areaBase(c), curva = enPi(mul(sq(c.radio), 2)), tot = Ab.exacto.sumar(curva);
      const pasosL = [linea(i => `${i === 'es' ? 'Media esfera' : 'Half a sphere'}: 4 · π · r² ${i === 'es' ? ':' : '÷'} 2 = 2 · ${PI_T[i]} · ${cuadradoT(c.radio, i)} = ${conU(curva, u, i)}`)];
      return { base: Ab, perimetroBase: null, lateral: resultado(curva, u, pasosL), total: resultado(tot, u, [...Ab.pasos, ...pasosL, linea(i => `AT = ${pt(Ab.exacto, i)} + ${pt(curva, i)} = ${conU(tot, u, i)}`)]) };
    }
    default: throw new ErrorCuerpos('sin-area', `el área de «${c.tipo}» no se calcula aquí`);
  }
}

const tercioT = i => (i === 'es' ? ': 3' : '÷ 3');

/** El volumen, con sus pasos (Resultado). También el de un compuesto (suma) y el de un hueco (resta). */
export function volumen(c) {
  const u = U3(c);
  switch (c.tipo) {
    case 'cubo': { const v = mul(sq(c.arista), c.arista); return resultado(v, u, [linea(i => `V = ${pt(c.arista, i)}³ = ${conU(v, u, i)}`)]); }
    case 'ortoedro': { const v = mul(mul(c.largo, c.ancho), c.alto); return resultado(v, u, [linea(i => `V = ${pt(c.largo, i)} · ${pt(c.ancho, i)} · ${pt(c.alto, i)} = ${conU(v, u, i)}`)]); }
    case 'prisma': case 'prisma-triangular': case 'cilindro': {
      const Ab = areaBase(c), h = c.tipo === 'prisma-triangular' ? c.largo : c.altura, v = Ab.exacto.por(h);
      return resultado(v, u, [...Ab.pasos, linea(i => `V = Ab · h = ${pt(Ab.exacto, i)} · ${pt(h, i)} = ${conU(v, u, i)}`)]);
    }
    case 'piramide': case 'cono': {
      exige(c.altura !== null, 'falta-dato', 'para el volumen hace falta la altura');
      const Ab = areaBase(c), v = Ab.exacto.por(c.altura).entre(3);
      return resultado(v, u, [...Ab.pasos, linea(i => `V = Ab · h ${tercioT(i)} = ${pt(Ab.exacto, i)} · ${pt(c.altura, i)} ${tercioT(i)} = ${conU(v, u, i)}`)]);
    }
    case 'esfera': { const v = enPi(div(mul(mul(sq(c.radio), c.radio), 4), 3)); return resultado(v, u, [linea(i => `V = 4 · π · r³ ${tercioT(i)} = 4 · ${PI_T[i]} · ${pt(c.radio, i)}³ ${tercioT(i)} = ${conU(v, u, i)}`)]); }
    case 'semiesfera': { const v = enPi(div(mul(mul(sq(c.radio), c.radio), 2), 3)); return resultado(v, u, [linea(i => `V = 4 · π · r³ ${tercioT(i)} ${i === 'es' ? ': 2' : '÷ 2'} = 2 · ${PI_T[i]} · ${pt(c.radio, i)}³ ${tercioT(i)} = ${conU(v, u, i)}`)]); }
    case 'tronco-cono': {
      const R = c.radio, r = c.radioMenor, v = enPi(div(mul(c.altura, add(add(sq(R), mul(R, r)), sq(r))), 3));
      return resultado(v, u, [linea(i => `V = π · h · (R² + R · r + r²) ${tercioT(i)} = ${conU(v, u, i)}`)]);
    }
    case 'doble-cono': { const v = enPi(div(mul(sq(c.radio), add(c.altura1, c.altura2)), 3)); return resultado(v, u, [linea(i => `V = π · r² · (h1 + h2) ${tercioT(i)} = ${conU(v, u, i)}`)]); }
    case 'cilindro-hueco': {
      const v = enPi(mul(sub(sq(c.radio), sq(c.radioInterior)), c.altura));
      return resultado(v, u, [linea(i => `V = π · (R² − r²) · h = ${PI_T[i]} · (${cuadradoT(c.radio, i)} − ${cuadradoT(c.radioInterior, i)}) · ${pt(c.altura, i)} = ${conU(v, u, i)}`)]);
    }
    case 'compuesto': {
      const vs = c.partes.map(volumen), v = vs.reduce((s, x) => s.sumar(x.exacto), conPi());
      return resultado(v, u, [...vs.flatMap(x => x.pasos), linea(i => `V = ${vs.map(x => pt(x.exacto, i)).join(' + ')} = ${conU(v, u, i)}`)]);
    }
    case 'hueco': {
      const e = volumen(c.exterior), h = volumen(c.interior), v = e.exacto.restar(h.exacto);
      return resultado(v, u, [...e.pasos, ...h.pasos, linea(i => `V = ${pt(e.exacto, i)} − ${pt(h.exacto, i)} = ${conU(v, u, i)}`)]);
    }
    default: {
      const r = POLIEDROS_REGULARES[c.tipo];
      throw new ErrorCuerpos('sin-volumen', r ? `el volumen del ${c.tipo} no sale exacto en 2.º` : `«${c.tipo}» sin volumen`);
    }
  }
}

// ─── Pitágoras en el espacio ───────────────────────────────────────────────────

const raizT = (q, i) => `√${pt(q, i)}`;

/** Ver la cabecera. `valor` es null si la raíz no es exacta (entonces `cuadrado` es lo que hay debajo). */
export function pitagorasEspacio(caso) {
  const t = caso.tipo;
  const u = caso.unidad ?? null;
  const fin = (letra, cuadrado, pasos) => {
    const r = raizExacta(cuadrado);
    pasos.push(linea(i => `${letra} = ${raizT(cuadrado, i)}${r !== null ? ` = ${conU(r, u, i)}` : ''}`));
    return r;
  };
  switch (t) {
    case 'diagonal-ortoedro': case 'diagonal-cubo': {
      const [a, b, h] = t === 'diagonal-cubo' ? [caso.arista, caso.arista, caso.arista].map(fx) : [caso.largo, caso.ancho, caso.alto].map(fx);
      const d2 = add(sq(a), sq(b)), D2 = add(d2, sq(h));
      const pasos = [linea(i => `d² = ${cuadradoT(a, i)} + ${cuadradoT(b, i)} = ${pt(sq(a), i)} + ${pt(sq(b), i)} = ${pt(d2, i)}`)];
      const d = raizExacta(d2);
      pasos.push(linea(i => (d !== null ? `d = ${raizT(d2, i)} = ${conU(d, u, i)}` : `d² = ${pt(d2, i)}`)));
      pasos.push(linea(i => `D² = d² + ${cuadradoT(h, i)} = ${pt(d2, i)} + ${pt(sq(h), i)} = ${pt(D2, i)}`));
      const D = fin('D', D2, pasos);
      return { valor: D, cuadrado: D2, intermedio: { valor: d, cuadrado: d2 }, pasos, unidad: u };
    }
    case 'altura-piramide': case 'apotema-piramide': {
      const ab = caso.apotemaBase !== undefined ? fx(caso.apotemaBase) : div(caso.lado, 2);
      const etiqueta = caso.apotemaBase !== undefined ? { es: 'apotema de la base', en: 'apothem of the base' } : { es: 'mitad del lado', en: 'half the side' };
      const pasos = [linea(i => `${etiqueta[i]}: ${pt(ab, i)}`)];
      if (t === 'altura-piramide') {
        const g = fx(caso.apotema);
        exige(cmp(g, ab) > 0, 'no-cuadra', 'la apotema tiene que ser mayor');
        const h2 = sub(sq(g), sq(ab));
        pasos.push(linea(i => `h² = ${cuadradoT(g, i)} − ${cuadradoT(ab, i)} = ${pt(sq(g), i)} − ${pt(sq(ab), i)} = ${pt(h2, i)}`));
        return { valor: fin('h', h2, pasos), cuadrado: h2, pasos, unidad: u };
      }
      const h = fx(caso.altura), g2 = add(sq(h), sq(ab));
      pasos.push(linea(i => `g² = ${cuadradoT(h, i)} + ${cuadradoT(ab, i)} = ${pt(sq(h), i)} + ${pt(sq(ab), i)} = ${pt(g2, i)}`));
      return { valor: fin('g', g2, pasos), cuadrado: g2, pasos, unidad: u };
    }
    case 'altura-cono': case 'generatriz-cono': case 'radio-cono': {
      const pasos = [];
      if (t === 'generatriz-cono') {
        const [r, h] = [fx(caso.radio), fx(caso.altura)], g2 = add(sq(h), sq(r));
        pasos.push(linea(i => `g² = ${cuadradoT(h, i)} + ${cuadradoT(r, i)} = ${pt(sq(h), i)} + ${pt(sq(r), i)} = ${pt(g2, i)}`));
        return { valor: fin('g', g2, pasos), cuadrado: g2, pasos, unidad: u };
      }
      const g = fx(caso.generatriz), o = fx(t === 'altura-cono' ? caso.radio : caso.altura);
      exige(cmp(g, o) > 0, 'no-cuadra', 'la generatriz es la hipotenusa: tiene que ser la mayor');
      const x2 = sub(sq(g), sq(o)), letra = t === 'altura-cono' ? 'h' : 'r';
      pasos.push(linea(i => `${letra}² = ${cuadradoT(g, i)} − ${cuadradoT(o, i)} = ${pt(sq(g), i)} − ${pt(sq(o), i)} = ${pt(x2, i)}`));
      return { valor: fin(letra, x2, pasos), cuadrado: x2, pasos, unidad: u };
    }
    default: throw new ErrorCuerpos('tipo', `Pitágoras: tipo desconocido «${t}»`);
  }
}

/** Ortoedros de lados enteros (hasta 100) con la diagonal de la base d y la del ortoedro D enteras: [a, b, c, d, D]. */
export const ORTOEDROS_EXACTOS = Object.freeze((() => {
  const out = [];
  const esCuad = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };
  for (let a = 1; a <= 100; a++) for (let b = a; b <= 100; b++) {
    const d = esCuad(a * a + b * b);
    if (d === null) continue;
    for (let c = 1; c <= 100; c++) { const D = esCuad(d * d + c * c); if (D !== null) out.push(Object.freeze([a, b, c, d, D])); }
  }
  return out;
})());

/**
 * Pirámides cuadradas y conos con todo entero (o con una cifra decimal, como las ternas del acta de 1.º):
 * 'piramide' → [{ lado, altura, apotema }] (mitad del lado, altura, apotema: una terna); 'cono' → [{ radio, altura,
 * generatriz }] (las dos formas de cada terna). `max`: la medida mayor.
 */
export function ternasCuerpo(tipo, { max = 30 } = {}) {
  const out = [];
  for (const t of TERNAS) {
    const [a, b, c] = t.map(fx);
    if (cmp(c, max) > 0) continue;
    if (tipo === 'piramide') {
      out.push({ lado: mul(a, 2), altura: b, apotema: c });
      if (!igual(a, b)) out.push({ lado: mul(b, 2), altura: a, apotema: c });
    } else {
      out.push({ radio: a, altura: b, generatriz: c });
      if (!igual(a, b)) out.push({ radio: b, altura: a, generatriz: c });
    }
  }
  return out.filter(x => tipo !== 'piramide' || cmp(x.lado, max) <= 0);
}

// ─── Llenados ──────────────────────────────────────────────────────────────────

/** El tiempo que tarda en llenarse `volumen` (Medida de volumen o capacidad) a `caudal` (L/min), con sus pasos. */
export function tiempoDeLlenado(vol, caudal) {
  const V = aMedida(vol).enUnidad('L'), q = fx(caudal);
  exige(positivo(q), 'caudal', 'el caudal tiene que ser positivo');
  const t = div(V.valor, q);
  const pasos = [];
  if (aMedida(vol).unidad !== 'L') pasos.push(linea(i => `${medidaATexto(aMedida(vol), i)} = ${medidaATexto(V, i)}`));
  pasos.push(linea(i => `t = ${pt(V.valor, i)} ${i === 'es' ? ':' : '÷'} ${pt(q, i)} = ${pt(t, i)} min`));
  return { valor: new Medida(t, 'min'), minutos: t, pasos };
}

/** El caudal (L/min) para llenar `volumen` en `minutos`. */
export function caudalNecesario(vol, minutos) {
  const V = aMedida(vol).enUnidad('L'), t = fx(minutos), q = div(V.valor, t);
  return { valor: q, pasos: [linea(i => `${pt(V.valor, i)} ${i === 'es' ? ':' : '÷'} ${pt(t, i)} = ${pt(q, i)} L/min`)] };
}

// ─── El dibujo ─────────────────────────────────────────────────────────────────
//
// La proyección: se gira el cuerpo `giro` grados alrededor del eje vertical y se mira desde delante y desde arriba,
// con `elevacion` grados. X = x'', Y = y''·sen φ + z''·cos φ (Y hacia arriba); lo de delante tiene mayor
// profundidad (−y''·cos φ + z''·sen φ). Las circunferencias horizontales salen elipses con el eje mayor horizontal.

const LETRA = 15;
const MAX_W = 280, MAX_H = 240;
const TINTA = '#111827', AUX = '#374151', RELLENO = '#e5e7eb', AZUL = '#bfdbfe', AZUL_TINTA = '#1d4ed8';
const r2 = x => Math.round(x * 100) / 100;
const escHtml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rad = g => (g * Math.PI) / 180;
const p2 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], por: (a, k) => [a[0] * k, a[1] * k],
  len: a => Math.hypot(a[0], a[1]), unit: a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; },
  mid: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
};

/** Ancho aproximado de un texto a LETRA (como en geometria.js). */
function anchoTexto(t) {
  let w = 0;
  for (const ch of String(t).normalize('NFD')) {
    if (/[̀-ͯ]/.test(ch)) continue;
    w += ch === ' ' || ch === NBSP ? 0.3 : /[°.,:'′]/.test(ch) ? 0.32 : /[mwMW]/.test(ch) ? 0.85 : /[A-Z]/.test(ch) ? 0.68 : /[²³]/.test(ch) ? 0.4 : 0.56;
  }
  return w * LETRA;
}

export function crearProyeccion({ giro = -25, elevacion = 20 } = {}) {
  const t = rad(giro), f = rad(elevacion);
  const ct = Math.cos(t), st = Math.sin(t), k = Math.sin(f), c = Math.cos(f);
  const rot = ([x, y, z]) => [x * ct - y * st, x * st + y * ct, z];
  const P = p => { const [x, y, z] = rot(p); return [x, y * k + z * c]; };
  const profundidad = p => { const [, y, z] = rot(p); return -y * c + z * k; };
  // Hacia el que mira (en el mundo): una cara se ve si su normal apunta hacia aquí. profundidad(p) = p · w.
  const w = [-st * c, -ct * c, k];
  return { P, profundidad, w, k, c, giro, elevacion };
}

class Lienzo3 {
  constructor() { this.capas = { relleno: [], linea: [], encima: [] }; this.rotulosPend = []; this.nombres = {}; this.segs = []; }
  linea(pts, estilo = 'figura', { cerrada = false, relleno = null, capa = null } = {}) {
    (capa ? this.capas[capa] : relleno ? this.capas.relleno : this.capas.linea).push({ pts, estilo, cerrada, relleno });
    if (!relleno || estilo) for (let i = 0; i + 1 < pts.length + (cerrada ? 1 : 0); i++) this.segs.push({ a: pts[i], b: pts[(i + 1) % pts.length], estilo });
  }
  punto(P) { this.capas.encima.push({ punto: P }); }
  rotulo(P, texto, u, { minimo = 0 } = {}) { if (texto) this.rotulosPend.push({ P, texto, u, minimo }); }
  nombrar(n, P) { this.nombres[n] = P; }

  dibujar({ alts, idioma = 'es', oculto = [], ancho = null, datos = {} }) {
    const todos = [...this.capas.relleno, ...this.capas.linea].flatMap(c => c.pts).concat(this.capas.encima.map(c => c.punto));
    exige(todos.length > 0, 'vacia', 'figura vacía');
    const xs = todos.map(p => p[0]), ys = todos.map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1;
    const s = Math.min(MAX_W / w, MAX_H / h);
    const S = p => [p[0] * s, -p[1] * s];
    const caja = [], partes = [], rotulos = [];
    const trazo = e => ({
      figura: `stroke="${TINTA}" stroke-width="2"`, oculta: `stroke="${TINTA}" stroke-width="1.4" stroke-dasharray="6 4"`,
      aux: `stroke="${AZUL_TINTA}" stroke-width="1.6" stroke-dasharray="5 4"`, cota: `stroke="${AZUL_TINTA}" stroke-width="1.8"`,
      eje: `stroke="${AUX}" stroke-width="1.5" stroke-dasharray="10 4 2 4"`, fino: `stroke="${TINTA}" stroke-width="1.2"`,
      ninguno: 'stroke="none"',
    }[e] ?? `stroke="${TINTA}" stroke-width="2"`);
    const path = ({ pts, estilo, cerrada, relleno }) => {
      const q = pts.map(S);
      q.forEach(p => caja.push(p));
      const d = q.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join(' ') + (cerrada ? ' Z' : '');
      partes.push(`<path d="${d}" fill="${relleno ?? 'none'}" ${trazo(estilo ?? 'ninguno')} stroke-linejoin="round" stroke-linecap="round"/>`);
    };
    this.capas.relleno.forEach(path);
    this.capas.linea.forEach(path);
    for (const c of this.capas.encima) { const P = S(c.punto); caja.push(P); partes.push(`<circle cx="${r2(P[0])}" cy="${r2(P[1])}" r="2.6" fill="${TINTA}"/>`); }
    // Los rótulos, al final: cada uno se aparta en su dirección hasta que no pisa a otro.
    for (const r of this.rotulosPend) {
      const P = S(r.P), u = r.u ? p2.unit([r.u[0], -r.u[1]]) : [0, 0];
      const tw = anchoTexto(r.texto), th = LETRA * 1.05;
      const quieto = !u[0] && !u[1];
      const ext = Math.abs(u[0]) * tw / 2 + Math.abs(u[1]) * th / 2;
      let d = quieto ? 0 : Math.max(r.minimo * s, 5 + ext);
      const dir = quieto ? [0, 1] : u;
      const choca = (x, y) => rotulos.some(o => Math.abs(o.x - x) < (o.w + tw) / 2 + 2 && Math.abs(o.y - y) < (o.h + th) / 2 + 2);
      let x = P[0] + dir[0] * d, y = P[1] + dir[1] * d;
      for (let i = 0; i < 80 && choca(x, y); i++) { d += 3; x = P[0] + dir[0] * d; y = P[1] + dir[1] * d; }
      rotulos.push({ texto: r.texto, x, y, w: tw, h: th });
      partes.push(`<text x="${r2(x)}" y="${r2(y)}" font-size="${LETRA}" text-anchor="middle" dominant-baseline="central" fill="${TINTA}" stroke="#fff" stroke-width="4" paint-order="stroke">${escHtml(r.texto)}</text>`);
    }
    for (const r of rotulos) caja.push([r.x - r.w / 2, r.y - r.h / 2], [r.x + r.w / 2, r.y + r.h / 2]);
    const M = 8;
    const x0 = Math.min(...caja.map(p => p[0])) - M, y0 = Math.min(...caja.map(p => p[1])) - M;
    const W = Math.max(...caja.map(p => p[0])) + M - x0, H = Math.max(...caja.map(p => p[1])) + M - y0;
    // «10 cm» y «10 cm» (con espacio de no separación) son lo mismo para esta comprobación.
    const sinEspacios = t => String(t).replace(/[\u00a0\u202f\u2009]/g, ' ');
    for (const o of oculto) for (const k of ['es', 'en']) exige(!sinEspacios(alts[k]).includes(sinEspacios(o)), 'alt-da-la-respuesta', `el texto alternativo dice «${o}»: ${alts[k]}`);
    const a = alts[idioma] ?? alts.es;
    const maxPx = Math.round(Math.min(ancho ?? 480, W * 1.35));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="geo-figura cue-figura" viewBox="${r2(x0)} ${r2(y0)} ${r2(W)} ${r2(H)}" role="img" aria-label="${escHtml(a)}" style="width:100%;max-width:${maxPx}px;height:auto;display:block;margin:0 auto"><title>${escHtml(a)}</title>${partes.join('')}</svg>`;
    const puntos = Object.fromEntries(Object.entries(this.nombres).map(([k, p]) => [k, S(p)]));
    return { svg, alt: a, alts, datos, puntos, rotulos, viewBox: [x0, y0, W, H], escala: s, segmentos: this.segs.map(g => ({ de: S(g.a), a: S(g.b), estilo: g.estilo })) };
  }
}

/** ¿Se pisan dos segmentos (en el plano) a lo largo de un trozo? */
function sePisan(a, b, c, d, tol) {
  const u = p2.sub(b, a), lu = p2.len(u);
  if (lu < tol) return false;
  const n = [-u[1] / lu, u[0] / lu];
  const dist = p => Math.abs((p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1]);
  if (dist(c) > tol || dist(d) > tol) return false;
  const t = p => ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / lu;
  const [t1, t2] = [t(c), t(d)].sort((x, y) => x - y);
  return Math.min(lu, t2) - Math.max(0, t1) > tol;
}

// El texto de un rótulo: true → la medida con su unidad; un texto → tal cual; null → nada.
const textoRotulo = (spec, valor, unidad, idioma) => (spec === true ? (valor === null || valor === undefined ? null : `${numeroATexto(fx(valor), idioma)}${unidad ? `${NBSP}${unidad}` : ''}`) : spec || null);

const NOMBRE_ROTULO = {
  altura: L('la altura', 'the height'), lado: L('el lado de la base', 'the side of the base'), largo: L('el largo', 'the length'), ancho: L('el ancho', 'the width'),
  alto: L('el alto', 'the height'), arista: L('la arista', 'the edge'), radio: L('el radio', 'the radius'), diametro: L('el diámetro', 'the diameter'),
  generatriz: L('la generatriz', 'the slant height'), apotema: L('la apotema de las caras', 'the slant height of the faces'),
  apotemaBase: L('la apotema de la base', 'the apothem of the base'), alturaBase: L('la altura de la base', 'the height of the base'),
  diagonal: L('la diagonal del cuerpo', 'the diagonal of the solid'), diagonalBase: L('la diagonal de la base', 'the diagonal of the base'),
  base: L('la base del triángulo', 'the base of the triangle'), alturaTriangulo: L('la altura del triángulo', 'the height of the triangle'),
  radioInterior: L('el radio del hueco', 'the radius of the hole'), radioMenor: L('el radio pequeño', 'the small radius'),
};

/** La descripción para el texto alternativo: lo que se ve y qué medidas llevan rótulo (con su texto), nunca la respuesta. */
function describir(c, rotulos, puestos, { nombrar = false } = {}) {
  const tipoGenerico = esPoliedro(c) ? L('Un poliedro dibujado en perspectiva', 'A polyhedron drawn in perspective') : c.tipo === 'hueco' ? L('Un cuerpo con un hueco, dibujado en perspectiva', 'A solid with a hole, drawn in perspective') : L('Un cuerpo redondo dibujado en perspectiva', 'A round solid drawn in perspective');
  const nom = nombrar ? NOMBRES_CUERPO[clasesCuerpo(c).nombreMasPreciso] : null;
  const cab = nom ? L(`${mayus(articulo(nom.es))} dibujado en perspectiva`, `A ${nom.en} drawn in perspective`) : tipoGenerico;
  const marcadas = Object.entries(puestos).map(([k, t]) => ({ es: `${NOMBRE_ROTULO[k]?.es ?? k}, ${t}`, en: `${NOMBRE_ROTULO[k]?.en ?? k}, ${t}` }));
  const lista = (xs, y) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join('; ')} ${y} ${xs[xs.length - 1]}`);
  return L(
    `${cab.es}, con las aristas y los contornos ocultos a trazos.${marcadas.length ? ` Rotulado: ${lista(marcadas.map(m => m.es), 'y')}.` : ''}`,
    `${cab.en}, with hidden edges dashed.${marcadas.length ? ` Labelled: ${lista(marcadas.map(m => m.en), 'and')}.` : ''}`,
  );
}
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const articulo = n => `${/^(pirámide|esfera|semiesfera)/.test(n) ? 'una' : 'un'} ${n}`;

// ─── Perspectiva: poliedros ────────────────────────────────────────────────────

function dibujarPoliedro(lz, c, pr, { ocultas, resaltar }) {
  const m = modeloPoliedro(c);
  const P = i => pr.P(m.puntos[i]);
  const visible = m.normales.map(n => v3.dot(n, pr.w) > 1e-9);
  // Rellenos (las bases en azul, o lo que se pida), solo en las caras que se ven.
  const esBase = f => Math.abs(m.normales[f][2]) > 1 - 1e-9;
  m.caras.forEach((cara, f) => {
    if (!visible[f]) return;
    const pinta = resaltar === 'bases' ? esBase(f) : resaltar === 'lateral' ? !esBase(f) : Array.isArray(resaltar) && resaltar.includes(f);
    if (pinta) lz.linea(cara.map(i => pr.P(m.puntos[i])), null, { cerrada: true, relleno: AZUL });
  });
  const vis = [], ocu = [];
  for (const [i, j, caras] of m.aristas) (caras.some(f => visible[f]) ? vis : ocu).push([P(i), P(j)]);
  const esc = Math.max(...m.puntos.map(p => v3.len(p)), 1);
  for (const s of vis) lz.linea(s, 'figura');
  if (ocultas) for (const s of ocu) if (!vis.some(v => sePisan(v[0], v[1], s[0], s[1], esc * 1e-3))) lz.linea(s, 'oculta');
  return m;
}

/** El punto de la pantalla y su vecino «hacia fuera» de la figura (para empujar un rótulo). */
const haciaFuera = (P, centro) => p2.unit(p2.sub(P, centro));

function rotularPoliedro(lz, c, m, pr, rotulos, idioma, puestos, parte = m.partes[0], sufijo = '') {
  const centro = (() => { const q = m.vertices.map(i => pr.P(m.puntos[i])); return [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]; })();
  const pon = (clave, valor, A, B, { estilo = null, u = null, en = 0.5 } = {}) => {
    const t = textoRotulo(rotulos[clave], valor, c.unidad, idioma);
    if (!t) return;
    const a = pr.P(A), b = pr.P(B);
    if (estilo) lz.linea([a, b], estilo);
    const M = [a[0] + (b[0] - a[0]) * en, a[1] + (b[1] - a[1]) * en];
    let dir = u;
    if (!dir) { const tg = p2.unit(p2.sub(b, a)); let n = [-tg[1], tg[0]]; if (n[0] * (M[0] - centro[0]) + n[1] * (M[1] - centro[1]) < 0) n = p2.por(n, -1); dir = n; }
    lz.rotulo(M, t, dir);
    puestos[clave + sufijo] = t;
  };
  const vertVis = (B, T) => {
    // La arista vertical que se ve más a la derecha.
    let mejor = null;
    B.forEach((b, k) => {
      const t = T[k];
      const arista = m.aristas.find(([i, j]) => [i, j].every(x => [b, t].some(p => v3.len(v3.sub(m.puntos[x], p)) < 1e-9)));
      if (!arista) return;
      const vista = arista[2].some(f => v3.dot(m.normales[f], pr.w) > 1e-9);
      const X = Math.max(pr.P(b)[0], pr.P(t)[0]);
      if (vista && (!mejor || X > mejor.X)) mejor = { b, t, X };
    });
    return mejor;
  };
  const centroDe = pts => v3.por(pts.reduce((s, p) => v3.add(s, p), [0, 0, 0]), 1 / pts.length);
  switch (c.tipo) {
    case 'cubo': case 'ortoedro': case 'prisma': {
      const { B, T } = parte;
      const v = vertVis(B, T);
      const h = c.tipo === 'cubo' ? c.arista : c.tipo === 'ortoedro' ? c.alto : c.altura;
      if (v) pon(c.tipo === 'cubo' ? 'arista' : c.tipo === 'ortoedro' ? 'alto' : 'altura', h, v.b, v.t, { u: [1, 0] });
      if (c.tipo === 'ortoedro') { pon('largo', c.largo, B[0], B[1], { u: [0, -1] }); pon('ancho', c.ancho, B[1], B[2]); }
      if (c.tipo === 'prisma') pon('lado', c.lado, B[0], B[1], { u: [0, -1] });
      if (c.tipo === 'prisma' && c.apotemaBase !== null && rotulos.apotemaBase) {
        const Tc = centroDe(T);
        pon('apotemaBase', c.apotemaBase, Tc, v3.por(v3.add(T[0], T[1]), 0.5), { estilo: 'cota', u: [-1, 0.6] });
      }
      if (c.tipo === 'prisma' && c.alturaBase !== null && rotulos.alturaBase) pon('alturaBase', c.alturaBase, T[2], v3.por(v3.add(T[0], T[1]), 0.5), { estilo: 'cota', u: [-1, 0.6] });
      if (c.tipo === 'ortoedro' || c.tipo === 'cubo') {
        if (rotulos.diagonalBase) pon('diagonalBase', null, B[0], B[2], { estilo: 'aux', u: [0, -1] });
        if (rotulos.diagonal) pon('diagonal', null, B[0], T[2], { estilo: 'aux', u: [-1, 0.4], en: 0.6 });
      }
      break;
    }
    case 'piramide': {
      const { B, A } = parte;
      const Bc = [0, 0, parte.B[0][2]];
      pon('lado', c.lado, B[0], B[1], { u: [0, -1] });
      // La altura y la apotema, cada una hacia su lado (si no, sus rótulos se pisan junto a la cúspide).
      const Mf = v3.por(v3.add(B[0], B[1]), 0.5);
      const lado = Math.sign(pr.P(Mf)[0] - pr.P(Bc)[0]) || 1;
      if (rotulos.altura) pon('altura', c.altura, A, Bc, { estilo: 'aux', u: [-lado, 0], en: 0.55 });
      if (rotulos.apotema) pon('apotema', c.apotema, A, Mf, { estilo: 'cota', u: [lado, 0.1], en: 0.55 });
      if (rotulos.apotemaBase) pon('apotemaBase', c.apotemaBase ?? null, Bc, v3.por(v3.add(B[0], B[1]), 0.5), { estilo: 'aux', u: [-1, -0.3] });
      break;
    }
    case 'prisma-triangular': {
      const { F, P } = parte;
      pon('base', c.base, F[0], F[1], { u: [0, -1] });
      pon('largo', c.largo, F[1], P[1], { u: [1, -0.4] });
      if (rotulos.alturaTriangulo) pon('alturaTriangulo', c.alturaTriangulo, F[2], [F[2][0], F[2][1], F[0][2]], { estilo: 'aux', u: [-1, 0] });
      break;
    }
    default: {
      // Poliedros regulares: la arista que se ve más abajo.
      if (!rotulos.arista) break;
      const vis = m.aristas.filter(([, , f]) => f.some(x => v3.dot(m.normales[x], pr.w) > 1e-9));
      const baja = vis.reduce((a, e) => (Math.min(pr.P(m.puntos[e[0]])[1], pr.P(m.puntos[e[1]])[1]) < Math.min(pr.P(m.puntos[a[0]])[1], pr.P(m.puntos[a[1]])[1]) ? e : a));
      pon('arista', c.arista, m.puntos[baja[0]], m.puntos[baja[1]]);
    }
  }
}

// ─── Perspectiva: cuerpos de revolución ────────────────────────────────────────
//
// El cuerpo es su perfil (r, z) de abajo arriba, del eje al eje: tramos rectos { a: [r, z], b: [r, z] } y arcos de
// circunferencia { zc, R, a1, a2 } (latitudes en grados). Una circunferencia horizontal de radio r a la altura z
// se ve como la elipse (r·cos t, z·cos φ + r·sen φ·sen t): delante, abajo.

const tr = (a, b) => ({ a, b });
const arco = (zc, R, a1, a2) => ({ zc, R, a1, a2, arco: true });

function alturaFlo(c) {
  switch (c.tipo) {
    case 'cono': return c.altura !== null ? flo(c.altura) : Math.sqrt(flo(c.generatriz) ** 2 - flo(c.radio) ** 2);
    case 'semiesfera': return flo(c.radio);
    case 'esfera': return 2 * flo(c.radio);
    case 'doble-cono': return flo(c.altura1) + flo(c.altura2);
    default: return flo(alturaDe(c));
  }
}

function perfilDe(c, z0 = 0) {
  const sube = t => (t.arco ? { ...t, zc: t.zc + z0 } : tr([t.a[0], t.a[1] + z0], [t.b[0], t.b[1] + z0]));
  let r, h;
  let tramos;
  switch (c.tipo) {
    case 'cilindro': case 'cilindro-hueco': r = flo(c.radio); h = flo(c.altura); tramos = [tr([0, 0], [r, 0]), tr([r, 0], [r, h]), tr([r, h], [0, h])]; break;
    case 'cono': r = flo(c.radio); h = alturaFlo(c); tramos = c.invertido ? [tr([0, 0], [r, h]), tr([r, h], [0, h])] : [tr([0, 0], [r, 0]), tr([r, 0], [0, h])]; break;
    case 'esfera': r = flo(c.radio); tramos = [arco(r, r, -90, 90)]; break;
    case 'semiesfera': r = flo(c.radio); tramos = [tr([0, 0], [r, 0]), arco(0, r, 0, 90)]; break;
    case 'tronco-cono': { const R = flo(c.radio); r = flo(c.radioMenor); h = flo(c.altura); tramos = [tr([0, 0], [R, 0]), tr([R, 0], [r, h]), tr([r, h], [0, h])]; break; }
    case 'doble-cono': { r = flo(c.radio); const h1 = flo(c.altura1); tramos = [tr([0, 0], [r, h1]), tr([r, h1], [0, h1 + flo(c.altura2)])]; break; }
    case 'compuesto': {
      let z = 0, todo = [];
      for (const p of c.partes) {
        let t = perfilDe(p, z);
        // La tapa de arriba de la anterior y la de abajo de esta se tocan: fuera las dos.
        const plana = x => !x.arco && x.a[1] === x.b[1];
        if (todo.length && plana(todo[todo.length - 1]) && plana(t[0])) { todo.pop(); t = t.slice(1); }
        todo = todo.concat(t);
        z += alturaFlo(p);
      }
      return todo;
    }
    default: throw new ErrorCuerpos('tipo', `«${c.tipo}» no es de revolución`);
  }
  return tramos.map(sube);
}

/** Las tangentes comunes (el contorno) del tramo recto de (r1, z1) a (r2, z2): [[derecha], [izquierda]] y s (el seno del punto de contacto). */
function contornoTramo(t, pr) {
  const [r1, z1] = t.a, [r2, z2] = t.b, { k, c } = pr;
  if (Math.abs(r1 - r2) < 1e-12) return { s: 0, lados: [1, -1].map(sg => [[sg * r1, z1 * c], [sg * r2, z2 * c]]) };
  const D = ((z2 - z1) * c) / k;
  let s = (r1 - r2) / D;
  if (!(Math.abs(s) < 0.999)) s = 0;   // muy aplastado: del extremo al extremo
  const co = Math.sqrt(1 - s * s);
  return { s, lados: [1, -1].map(sg => [[sg * r1 * co, z1 * c + r1 * s * k], [sg * r2 * co, z2 * c + r2 * s * k]]) };
}

const elipse = (z, r, pr, t1, t2, pasos = 48) => Array.from({ length: pasos + 1 }, (_, i) => { const t = t1 + ((t2 - t1) * i) / pasos; return [r * Math.cos(t), z * pr.c + r * pr.k * Math.sin(t)]; });

/** Una circunferencia horizontal: entera, o con la parte de delante (entre los contactos de seno s) a línea y la de atrás a trazos. */
function borde(lz, z, r, pr, { entera = false, s = 0, ocultas = true, relleno = null } = {}) {
  if (r <= 0) return;
  if (entera) { lz.linea(elipse(z, r, pr, 0, 2 * Math.PI, 72), 'figura', { cerrada: true, relleno }); return; }
  const t0 = Math.asin(Math.max(-0.99, Math.min(0.99, s)));
  lz.linea(elipse(z, r, pr, Math.PI - t0, 2 * Math.PI + t0), 'figura');
  if (ocultas) lz.linea(elipse(z, r, pr, t0, Math.PI - t0), 'oculta');
}

function dibujarRevolucion(lz, tramos, pr, { ocultas, resaltar }) {
  const sDe = t => (!t || t.arco ? 0 : t.a[1] === t.b[1] ? 0 : contornoTramo(t, pr).s);
  tramos.forEach((t, i) => {
    const sig = tramos[i + 1];
    if (t.arco) {
      // El contorno de la esfera es una circunferencia (radio R); de ella, lo que cae entre las dos latitudes.
      const cl = x => Math.max(-1, Math.min(1, x));
      const u1 = Math.asin(cl(Math.sin(rad(t.a1)) / pr.c)), u2 = Math.asin(cl(Math.sin(rad(t.a2)) / pr.c));
      const cen = t.zc * pr.c;
      for (const sg of [1, -1]) lz.linea(Array.from({ length: 41 }, (_, j) => { const u = u1 + ((u2 - u1) * j) / 40; return [sg * t.R * Math.cos(u), cen + t.R * Math.sin(u)]; }), 'figura');
      if (t.a1 < 0 && t.a2 > 0) borde(lz, t.zc, t.R, pr, { ocultas });                // el ecuador de la esfera
      if (sig && !sig.arco && t.a2 < 90) borde(lz, t.zc + t.R * Math.sin(rad(t.a2)), t.R * Math.cos(rad(t.a2)), pr, { s: sDe(sig), ocultas });
      return;
    }
    const [r1, z1] = t.a, [r2, z2] = t.b;
    if (z1 === z2) {
      const r = Math.max(r1, r2);
      const arriba = r1 > r2;
      borde(lz, z1, r, pr, arriba ? { entera: true, relleno: resaltar === 'bases' ? AZUL : null } : { s: sDe(sig), ocultas });
      return;
    }
    for (const lado of contornoTramo(t, pr).lados) lz.linea(lado, 'figura');
    // Donde se juntan dos superficies (sin cara plana), el borde: delante a línea y detrás a trazos.
    if (sig && r2 > 0 && (sig.arco || sig.a[1] !== sig.b[1])) borde(lz, z2, r2, pr, { s: sDe(sig), ocultas });
  });
}

/** Los rótulos de una parte de revolución que empieza a la altura z0 (puntos de la pantalla). */
function rotularRevolucion(lz, c, z0, pr, rotulos, idioma, puestos, sufijo = '', lado = 1) {
  // lado = −1: el radio, hacia la izquierda (el del hueco, para que no pise el de fuera).
  const Y = z => z * pr.c;
  const pon = (clave, valor, a, b, { estilo = null, u = [0, 1], en = 0.5 } = {}) => {
    const t = textoRotulo(rotulos[clave], valor, c.unidad, idioma);
    if (!t) return;
    if (estilo) lz.linea([a, b], estilo);
    lz.rotulo([a[0] + (b[0] - a[0]) * en, a[1] + (b[1] - a[1]) * en], t, u);
    puestos[clave + sufijo] = t;
  };
  const r = flo(c.radio), h = alturaFlo(c), arriba = z0 + h;
  switch (c.tipo) {
    case 'cilindro': case 'cilindro-hueco': {
      if (rotulos.radio) pon('radio', c.radio, [0, Y(arriba)], [lado * r, Y(arriba)], { estilo: 'cota', u: [0.3 * lado, 1] });
      if (rotulos.diametro) pon('diametro', mul(c.radio, 2), [-r, Y(arriba)], [r, Y(arriba)], { estilo: 'cota', u: [0, 1] });
      if (c.tipo === 'cilindro-hueco' && rotulos.radioInterior) pon('radioInterior', c.radioInterior, [0, Y(arriba)], [-flo(c.radioInterior), Y(arriba)], { estilo: 'cota', u: [-0.3, 1] });
      pon('altura', c.altura, [r, Y(z0)], [r, Y(arriba)], { u: [1, 0] });
      break;
    }
    case 'cono': {
      const [base, cima] = c.invertido ? [arriba, z0] : [z0, arriba];
      if (rotulos.altura) pon('altura', c.altura, [0, Y(cima)], [0, Y(base)], { estilo: 'aux', u: [-1, 0] });
      if (rotulos.radio) pon('radio', c.radio, [0, Y(base)], [r, Y(base)], { estilo: c.invertido ? 'cota' : 'aux', u: c.invertido ? [0, 1] : [0, -1] });
      if (rotulos.diametro) pon('diametro', mul(c.radio, 2), [-r, Y(base)], [r, Y(base)], { estilo: 'aux', u: [0, -1] });
      if (rotulos.generatriz) {
        const t = contornoTramo(c.invertido ? tr([0, z0], [r, arriba]) : tr([r, z0], [0, arriba]), pr).lados[0];
        const tg = p2.unit(p2.sub(t[1], t[0])), n = [tg[1], -tg[0]];
        pon('generatriz', c.generatriz, t[0], t[1], { u: n[0] > 0 ? n : p2.por(n, -1) });
      }
      break;
    }
    case 'esfera': {
      const cen = Y(z0 + r);
      if (rotulos.radio) pon('radio', c.radio, [0, cen], [r, cen], { estilo: 'cota', u: [0, 1] });
      if (rotulos.diametro) pon('diametro', mul(c.radio, 2), [-r, cen], [r, cen], { estilo: 'cota', u: [0, 1] });
      break;
    }
    case 'semiesfera': if (rotulos.radio) pon('radio', c.radio, [0, Y(z0)], [r, Y(z0)], { estilo: 'aux', u: [0, -1] }); break;
    case 'tronco-cono': {
      if (rotulos.radio) pon('radio', c.radio, [0, Y(z0)], [r, Y(z0)], { estilo: 'aux', u: [0, -1] });
      if (rotulos.radioMenor) pon('radioMenor', c.radioMenor, [0, Y(arriba)], [flo(c.radioMenor), Y(arriba)], { estilo: 'cota', u: [0, 1] });
      if (rotulos.altura) pon('altura', c.altura, [0, Y(arriba)], [0, Y(z0)], { estilo: 'aux', u: [-1, 0] });
      break;
    }
    default: break;
  }
}

// ─── Perspectiva: huecos ───────────────────────────────────────────────────────

function dibujarHueco(lz, c, pr, { ocultas, rotulos, idioma, puestos }) {
  const e = c.exterior, i = c.interior;
  const H = flo(alturaDe(e)), hi = flo(alturaDe(i)), fondo = H - hi;
  if (e.tipo === 'cilindro') {
    dibujarRevolucion(lz, perfilDe(e), pr, { ocultas });
    rotularRevolucion(lz, e, 0, pr, rotulos.exterior ?? {}, idioma, puestos);
  } else {
    const m = dibujarPoliedro(lz, e, pr, { ocultas });
    rotularPoliedro(lz, e, m, pr, rotulos.exterior ?? {}, idioma, puestos);
  }
  if (i.tipo === 'cilindro') {
    const r = flo(i.radio);
    borde(lz, H, r, pr, { entera: true });
    if (ocultas) {
      for (const sg of [1, -1]) lz.linea([[sg * r, fondo * pr.c], [sg * r, H * pr.c]], 'oculta');
      lz.linea(elipse(fondo, r, pr, 0, 2 * Math.PI, 72), 'oculta', { cerrada: true });
    }
    rotularRevolucion(lz, { ...i, tipo: 'cilindro', altura: alturaDe(e) }, 0, pr, { radio: rotulos.interior?.radio ?? null, diametro: rotulos.interior?.diametro ?? null }, idioma, puestos, '·hueco', -1);
  } else {
    const P = puntosPoliedro(i, fondo);
    lz.linea(P.T.map(pr.P), 'figura', { cerrada: true });
    if (ocultas) {
      lz.linea(P.B.map(pr.P), 'oculta', { cerrada: true });
      P.B.forEach((b, k) => lz.linea([pr.P(b), pr.P(P.T[k])], 'oculta'));
    }
  }
}

// ─── Perspectiva ───────────────────────────────────────────────────────────────

/**
 * El giro con el que las aristas verticales (y los vértices de la base) quedan más separados en la pantalla: con
 * −25° el vértice de atrás del prisma triangular cae casi detrás del de delante. Se prueba una lista fija (la misma
 * figura sale siempre igual) y gana el que más separa; a igualdad, el primero.
 */
export const GIROS = Object.freeze([-25, -18, -32, -12, -38, -8, -45]);
function giroPorDefecto(c, elevacion) {
  const partes = c.tipo === 'compuesto' ? c.partes : c.tipo === 'hueco' ? [c.exterior] : [c];
  if (!partes.some(p => ['prisma', 'piramide', 'cubo', 'ortoedro', 'tetraedro', 'octaedro'].includes(p.tipo))) return -25;
  let mejor = -25, nota = -Infinity;
  for (const g of GIROS) {
    const pr = crearProyeccion({ giro: g, elevacion });
    let peor = Infinity, ancho = 1;
    for (const p of partes) {
      const P = puntosPoliedro(p, 0);
      const base = P?.B ?? P?.R;
      if (!base) continue;
      const xs = base.map(b => pr.P(b)[0]).concat(P.A ? [pr.P(P.A)[0]] : []);
      ancho = Math.max(ancho, Math.max(...xs) - Math.min(...xs));
      for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) peor = Math.min(peor, Math.abs(xs[i] - xs[j]));
    }
    const n = peor / ancho;
    if (n > nota + 1e-6) { nota = n; mejor = g; }
  }
  return mejor;
}

const comoCuerpo = c => (c && c.tipo && Object.isFrozen(c) && 'unidad' in c ? c : cuerpo(c));

/** El cuerpo en perspectiva: ver la cabecera. */
export function perspectiva(entrada, o = {}) {
  const c = comoCuerpo(entrada);
  const idioma = o.idioma ?? 'es';
  const pr = crearProyeccion({ giro: o.giro ?? giroPorDefecto(c, o.elevacion ?? 20), elevacion: o.elevacion ?? 20 });
  const lz = new Lienzo3();
  const rotulos = o.rotulos ?? {};
  const puestos = {};
  const ocultas = o.ocultas !== false;
  if (esPoliedro(c)) {
    const m = dibujarPoliedro(lz, c, pr, { ocultas, resaltar: o.resaltar });
    if (c.tipo === 'compuesto') c.partes.forEach((p, k) => rotularPoliedro(lz, p, m, pr, (rotulos[k] ?? {}), idioma, puestos, m.partes[k], `·${k}`));
    else rotularPoliedro(lz, c, m, pr, rotulos, idioma, puestos);
  } else if (c.tipo === 'hueco') {
    dibujarHueco(lz, c, pr, { ocultas, rotulos, idioma, puestos });
  } else if (c.tipo === 'compuesto') {
    exige(esDeRevolucion(c), 'compuesto', 'un compuesto mezcla poliedros y cuerpos redondos: no se dibuja');
    dibujarRevolucion(lz, perfilDe(c), pr, { ocultas, resaltar: o.resaltar });
    let z = 0;
    c.partes.forEach((p, k) => { rotularRevolucion(lz, p, z, pr, rotulos[k] ?? {}, idioma, puestos, `·${k}`); z += alturaFlo(p); });
  } else {
    if (c.tipo === 'cilindro-hueco') dibujarHueco(lz, { exterior: { ...c, tipo: 'cilindro' }, interior: { tipo: 'cilindro', radio: c.radioInterior, altura: c.altura, unidad: c.unidad } }, pr, { ocultas, rotulos: { exterior: rotulos, interior: { radio: rotulos.radioInterior } }, idioma, puestos });
    else {
      dibujarRevolucion(lz, perfilDe(c), pr, { ocultas, resaltar: o.resaltar });
      rotularRevolucion(lz, c, 0, pr, rotulos, idioma, puestos);
    }
  }
  const alts = o.alt ?? describir(c, rotulos, Object.fromEntries(Object.entries(puestos).map(([k, v]) => [k.replace(/^radio·hueco$/, 'radioInterior').replace(/^diametro·hueco$/, 'diametro').replace(/·.*$/, ''), v])), { nombrar: o.nombrar });
  return lz.dibujar({ alts, idioma, oculto: o.oculto ?? [], ancho: o.anchoMax ?? null, datos: { cuerpo: c, rotulados: puestos } });
}

// ─── Policubos (construcciones de cubos) ───────────────────────────────────────
//
// alturas[fila][col]: cuántos cubos hay apilados en cada casilla; la fila 0, delante; la columna 0, a la izquierda.

function validarAlturas(alturas) {
  exige(Array.isArray(alturas) && alturas.length >= 1 && alturas.every(f => Array.isArray(f) && f.length === alturas[0].length), 'alturas', 'alturas: una tabla rectangular');
  exige(alturas.flat().every(h => Number.isInteger(h) && h >= 0 && h <= 5), 'alturas', 'de 0 a 5 cubos por casilla');
  exige(alturas.flat().some(h => h > 0), 'alturas', 'sin cubos');
  exige(alturas.length <= 5 && alturas[0].length <= 5, 'alturas', 'como mucho 5 × 5 casillas');
  return alturas.map(f => [...f]);
}

/** Las tres vistas de un policubo, en celdas: planta [col, fila], alzado [col, piso] y perfil (desde la izquierda) [columna de la vista, piso]. */
export function vistasPolicubo(alturas) {
  const A = validarAlturas(alturas), filas = A.length, cols = A[0].length;
  const planta = [], alzado = [], perfil = [];
  for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) if (A[y][x] > 0) planta.push([x, y]);
  for (let x = 0; x < cols; x++) { const h = Math.max(...A.map(f => f[x])); for (let z = 0; z < h; z++) alzado.push([x, z]); }
  // Desde la izquierda, lo de delante (fila 0) queda a la derecha de la vista.
  for (let y = 0; y < filas; y++) { const h = Math.max(...A[y]); for (let z = 0; z < h; z++) perfil.push([filas - 1 - y, z]); }
  return { planta: normalizarCeldas(planta), alzado: normalizarCeldas(alzado), perfil: normalizarCeldas(perfil) };
}

const normalizarCeldas = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
/** La clave de un conjunto de celdas (trasladado al origen; ni girado ni reflejado: una vista y su reflejo son distintas). */
export const claveCeldas = cs => normalizarCeldas(cs).map(c => c.join(',')).join(';');

/** Un policubo en isométrica, con las caras sombreadas (arriba, delante y a la derecha). */
export function policubo(alturas, o = {}) {
  const A = validarAlturas(alturas);
  const pr = crearProyeccion({ giro: -45, elevacion: (Math.atan(1 / Math.SQRT2) * 180) / Math.PI });
  const lz = new Lienzo3();
  const hay = (x, y, z) => y >= 0 && y < A.length && x >= 0 && x < A[0].length && z >= 0 && z < A[y][x];
  const cubos = [];
  A.forEach((f, y) => f.forEach((h, x) => { for (let z = 0; z < h; z++) cubos.push([x, y, z]); }));
  cubos.sort((a, b) => (a[0] - a[1] + a[2]) - (b[0] - b[1] + b[2]));
  const n = cubos.length;
  for (const [x, y, z] of cubos) {
    const q = (dx, dy, dz) => pr.P([x + dx, y + dy, z + dz]);
    if (!hay(x, y, z + 1)) lz.linea([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], 'figura', { cerrada: true, relleno: '#f3f4f6', capa: 'linea' });
    if (!hay(x, y - 1, z)) lz.linea([q(0, 0, 0), q(1, 0, 0), q(1, 0, 1), q(0, 0, 1)], 'figura', { cerrada: true, relleno: '#ffffff', capa: 'linea' });
    if (!hay(x + 1, y, z)) lz.linea([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], 'figura', { cerrada: true, relleno: '#cbd5e1', capa: 'linea' });
  }
  const alts = o.alt ?? L(`Una construcción de ${n} cubos iguales, dibujada en perspectiva.`, `A model made of ${n} identical cubes, drawn in perspective.`);
  return lz.dibujar({ alts, idioma: o.idioma ?? 'es', oculto: o.oculto ?? [], ancho: o.anchoMax ?? null, datos: { alturas: A, cubos: n } });
}
export const perspectivaPolicubo = policubo;

/** Una vista de policubo dibujada: las celdas como cuadrados. */
function dibujarCeldas(celdas, o = {}, alts) {
  const lz = new Lienzo3();
  for (const [x, y] of celdas) lz.linea([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], 'figura', { cerrada: true, relleno: '#f3f4f6', capa: 'linea' });
  return lz.dibujar({ alts, idioma: o.idioma ?? 'es', oculto: o.oculto ?? [], ancho: o.anchoMax ?? 200, datos: { celdas, clave: claveCeldas(celdas) } });
}

// ─── Vistas de un cuerpo ───────────────────────────────────────────────────────
//
// Proyección ortogonal en los ejes del mundo (no en los de la perspectiva). Planta: desde arriba (lo de delante,
// abajo). Alzado: desde delante. Perfil: desde la izquierda (sistema europeo: lo de delante, a la derecha).
// Una vista es { primitivas: [{ tipo: 'seg', de, a, oculto } | { tipo: 'circ', c, r, oculto } | { tipo: 'punto', p }], clave }.

const VISTAS = {
  planta: { w: [0, 0, 1], P: ([x, y]) => [x, y] },
  alzado: { w: [0, -1, 0], P: ([x, , z]) => [x, z] },
  perfil: { w: [-1, 0, 0], P: ([, y, z]) => [-y, z] },
};

const redondeo = x => { const r = Math.round(x * 1e4) / 1e4; return Object.is(r, -0) ? 0 : r; };

/** Junta los segmentos alineados que se tocan o se pisan (los ocultos aparte; lo oculto que pisa lo visible, fuera). */
function unirSegmentos(prims) {
  const segs = prims.filter(p => p.tipo === 'seg'), resto = prims.filter(p => p.tipo !== 'seg');
  const grupos = new Map();
  for (const sgm of segs) {
    let d = p2.unit(p2.sub(sgm.a, sgm.de));
    if (d[0] < -1e-9 || (Math.abs(d[0]) < 1e-9 && d[1] < 0)) d = p2.por(d, -1);
    const off = redondeo(-d[1] * sgm.de[0] + d[0] * sgm.de[1]);
    const k = `${redondeo(d[0])},${redondeo(d[1])},${off}`;
    if (!grupos.has(k)) grupos.set(k, { d, base: sgm.de, vis: [], ocu: [] });
    const g = grupos.get(k);
    const t = q => (q[0] - g.base[0]) * d[0] + (q[1] - g.base[1]) * d[1];
    (sgm.oculto ? g.ocu : g.vis).push([t(sgm.de), t(sgm.a)].sort((x, y) => x - y));
  }
  const unir = iv => { const o = []; for (const [a, b] of [...iv].sort((x, y) => x[0] - y[0])) { if (o.length && a <= o[o.length - 1][1] + 1e-6) o[o.length - 1][1] = Math.max(o[o.length - 1][1], b); else o.push([a, b]); } return o; };
  const restar = (iv, quita) => iv.flatMap(([a, b]) => { let tr = [[a, b]]; for (const [c, d] of quita) tr = tr.flatMap(([x, y]) => (d <= x + 1e-6 || c >= y - 1e-6 ? [[x, y]] : [[x, c], [d, y]].filter(([u, v]) => v - u > 1e-6))); return tr; });
  const out = [];
  for (const g of grupos.values()) {
    const P = t => [g.base[0] + g.d[0] * t, g.base[1] + g.d[1] * t];
    const vis = unir(g.vis);
    for (const [a, b] of vis) out.push({ tipo: 'seg', de: P(a), a: P(b), oculto: false });
    for (const [a, b] of restar(unir(g.ocu), vis)) out.push({ tipo: 'seg', de: P(a), a: P(b), oculto: true });
  }
  return [...out, ...resto];
}
const circuloASegmentos = p => arcoASegmentos({ c: p.c, r: p.r, a1: -90, a2: 90 }).map(q => ({ ...q, oculto: !!p.oculto }));

function claveVista(prims) {
  const pts = prims.flatMap(p => (p.tipo === 'seg' ? [p.de, p.a] : p.tipo === 'circ' ? [[p.c[0] - p.r, p.c[1] - p.r]] : [p.p]));
  const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1]));
  const t = p => [redondeo(p[0] - mx), redondeo(p[1] - my)];
  return prims.map(p => {
    if (p.tipo === 'seg') { const [a, b] = [t(p.de), t(p.a)].sort((u, v) => u[0] - v[0] || u[1] - v[1]); return `s${p.oculto ? 'o' : ''}:${a}|${b}`; }
    if (p.tipo === 'circ') return `c${p.oculto ? 'o' : ''}:${t(p.c)}|${redondeo(p.r)}`;
    return `p:${t(p.p)}`;
  }).sort().filter((x, i, a) => a.indexOf(x) === i).join(';');
}

function vistaPoliedro(c, cual) {
  const m = modeloPoliedro(c);
  const V = VISTAS[cual];
  const visible = m.normales.map(n => v3.dot(n, V.w) > 1e-9);
  const P = i => V.P(m.puntos[i]);
  const vis = [], ocu = [];
  for (const [i, j, caras] of m.aristas) {
    const s = [P(i), P(j)];
    if (p2.len(p2.sub(s[0], s[1])) < 1e-9) continue;   // una arista vista de punta
    (caras.some(f => visible[f]) ? vis : ocu).push(s);
  }
  // Varias aristas pueden caer en el mismo segmento: una vez.
  const unicos = lista => lista.filter((s, k) => !lista.slice(0, k).some(t => sePisan(t[0], t[1], s[0], s[1], 1e-6) && sePisan(s[0], s[1], t[0], t[1], 1e-6)));
  const v = unicos(vis), o = unicos(ocu).filter(s => !v.some(t => sePisan(t[0], t[1], s[0], s[1], 1e-6)));
  return [...v.map(s => ({ tipo: 'seg', de: s[0], a: s[1], oculto: false })), ...o.map(s => ({ tipo: 'seg', de: s[0], a: s[1], oculto: true }))];
}

function vistaRevolucion(tramos, cual, interior = null) {
  const prims = [];
  if (cual === 'planta') {
    // Las circunferencias de cada radio del perfil (las tapadas por algo más ancho de arriba, a trazos) y la cúspide.
    const radios = [];
    tramos.forEach((t, i) => {
      const ps = t.arco ? [[t.R * Math.cos(rad(t.a1)), t.zc + t.R * Math.sin(rad(t.a1))], [t.R * Math.cos(rad(t.a2)), t.zc + t.R * Math.sin(rad(t.a2))]] : [t.a, t.b];
      if (t.arco && t.a1 < 0 && t.a2 > 0) ps.push([t.R, t.zc]);
      for (const [r, z] of ps) if (r > 1e-9) radios.push([r, z]);
      if (!t.arco && i === tramos.length - 1 && t.b[0] === 0 && t.a[1] !== t.b[1]) prims.push({ tipo: 'punto', p: [0, 0] });
    });
    const max = Math.max(...radios.map(r => r[0]));
    for (const [r, z] of radios) {
      if (prims.some(p => p.tipo === 'circ' && Math.abs(p.r - r) < 1e-9)) continue;
      const tapada = r < max - 1e-9 && radios.some(([r2, z2]) => z2 > z + 1e-9 && r2 > r + 1e-9);
      prims.push({ tipo: 'circ', c: [0, 0], r, oculto: tapada });
    }
    if (interior) prims.push({ tipo: 'circ', c: [0, 0], r: interior.r, oculto: false });
    return prims;
  }
  // Alzado y perfil: el perfil y su reflejo, y una línea horizontal en cada cambio de tramo.
  for (const t of tramos) {
    if (t.arco) { prims.push({ tipo: 'arco', c: [0, t.zc], r: t.R, a1: t.a1, a2: t.a2 }); continue; }
    if (t.a[1] === t.b[1]) { prims.push({ tipo: 'seg', de: [-Math.max(t.a[0], t.b[0]), t.a[1]], a: [Math.max(t.a[0], t.b[0]), t.a[1]], oculto: false }); continue; }
    for (const sg of [1, -1]) prims.push({ tipo: 'seg', de: [sg * t.a[0], t.a[1]], a: [sg * t.b[0], t.b[1]], oculto: false });
  }
  tramos.forEach((t, i) => {
    const sig = tramos[i + 1];
    if (!sig || t.arco || sig.arco || t.a[1] === t.b[1] || sig.a[1] === sig.b[1] || t.b[0] < 1e-9) return;
    prims.push({ tipo: 'seg', de: [-t.b[0], t.b[1]], a: [t.b[0], t.b[1]], oculto: false });
  });
  tramos.forEach((t, i) => {
    const sig = tramos[i + 1];
    if (t.arco && sig && !sig.arco) { const z = t.zc + t.R * Math.sin(rad(t.a2)), r = t.R * Math.cos(rad(t.a2)); if (r > 1e-9) prims.push({ tipo: 'seg', de: [-r, z], a: [r, z], oculto: false }); }
    if (!t.arco && sig?.arco && t.a[1] !== t.b[1] && t.b[0] > 1e-9) prims.push({ tipo: 'seg', de: [-t.b[0], t.b[1]], a: [t.b[0], t.b[1]], oculto: false });
  });
  if (interior) for (const sg of [1, -1]) prims.push({ tipo: 'seg', de: [sg * interior.r, interior.fondo], a: [sg * interior.r, interior.H], oculto: true });
  if (interior && interior.fondo > 1e-9) prims.push({ tipo: 'seg', de: [-interior.r, interior.fondo], a: [interior.r, interior.fondo], oculto: true });
  return prims.map(p => (p.tipo === 'arco' ? arcoASegmentos(p) : [p])).flat();
}
const arcoASegmentos = p => Array.from({ length: 24 }, (_, i) => {
  const a = rad(p.a1 + ((p.a2 - p.a1) * i) / 24), b = rad(p.a1 + ((p.a2 - p.a1) * (i + 1)) / 24);
  return [1, -1].map(sg => ({ tipo: 'seg', de: [sg * p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a)], a: [sg * p.r * Math.cos(b), p.c[1] + p.r * Math.sin(b)], oculto: false }));
}).flat();

/** Las tres vistas de un cuerpo (o de un policubo: { alturas }). Ver la cabecera. */
export function vistas(entrada) {
  if (entrada?.alturas) {
    const v = vistasPolicubo(entrada.alturas);
    return Object.fromEntries(Object.entries(v).map(([k, celdas]) => [k, { celdas, clave: `celdas:${claveCeldas(celdas)}` }]));
  }
  const c = comoCuerpo(entrada);
  const salida = {};
  for (const cual of ['planta', 'alzado', 'perfil']) {
    let prims;
    if (esPoliedro(c)) prims = vistaPoliedro(c, cual);
    else if (c.tipo === 'hueco' || c.tipo === 'cilindro-hueco') {
      const e = c.tipo === 'hueco' ? c.exterior : { ...c, tipo: 'cilindro' }, i = c.tipo === 'hueco' ? c.interior : { tipo: 'cilindro', radio: c.radioInterior, altura: c.altura };
      exige(i.tipo === 'cilindro', 'vista', 'vistas de huecos: solo cilíndricos');
      const H = flo(alturaDe(e)), int = { r: flo(i.radio), H, fondo: H - flo(alturaDe(i)) };
      if (e.tipo === 'cilindro') prims = vistaRevolucion(perfilDe(e), cual, int);
      else {
        prims = vistaPoliedro(e, cual);
        if (cual === 'planta') prims.push({ tipo: 'circ', c: [0, 0], r: int.r, oculto: false });
        else { for (const sg of [1, -1]) prims.push({ tipo: 'seg', de: [sg * int.r, int.fondo], a: [sg * int.r, H], oculto: true }); }
      }
    } else prims = vistaRevolucion(perfilDe(c), cual);
    prims = unirSegmentos(prims.flatMap(p => (p.tipo === 'circ' ? circuloASegmentos(p) : [p])));
    salida[cual] = { primitivas: prims, clave: claveVista(prims) };
  }
  return salida;
}

/** ¿Son la misma vista? (por la clave: la misma figura en el mismo sitio, sin girar ni reflejar) */
export const mismaVista = (a, b) => a.clave === b.clave;

const NOMBRE_VISTA = { planta: L('la planta (vista desde arriba)', 'the plan (view from above)'), alzado: L('el alzado (vista de frente)', 'the front elevation'), perfil: L('el perfil (vista desde la izquierda)', 'the side elevation (view from the left)') };

/** Una vista dibujada en SVG: `vista(c, 'alzado', { idioma, alt, oculto })`. */
export function vista(entrada, cual, o = {}) {
  exige(VISTAS[cual], 'vista', `vista desconocida: «${cual}»`);
  const v = vistas(entrada)[cual];
  const alts = o.alt ?? L('Una vista de un cuerpo, dibujada en el plano.', 'A view of a solid, drawn flat.');
  if (v.celdas) return dibujarCeldas(v.celdas, o, alts);
  const lz = new Lienzo3();
  for (const p of v.primitivas) {
    if (p.tipo === 'seg') lz.linea([p.de, p.a], p.oculto ? 'oculta' : 'figura');
    else if (p.tipo === 'circ') lz.linea(Array.from({ length: 73 }, (_, i) => [p.c[0] + p.r * Math.cos((2 * Math.PI * i) / 72), p.c[1] + p.r * Math.sin((2 * Math.PI * i) / 72)]), p.oculto ? 'oculta' : 'figura');
    else lz.punto(p.p);
  }
  const r = lz.dibujar({ alts, idioma: o.idioma ?? 'es', oculto: o.oculto ?? [], ancho: o.anchoMax ?? 200, datos: { cual, clave: v.clave } });
  return r;
}
export { NOMBRE_VISTA };

// ─── Desarrollos ───────────────────────────────────────────────────────────────

const TRANSFORMACIONES = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x], ([x, y]) => [-x, y], ([x, y]) => [y, x], ([x, y]) => [x, -y], ([x, y]) => [-y, -x]];
/** La clave de una red de celdas: la misma girada o reflejada da la misma. */
export const claveRed = celdas => TRANSFORMACIONES.map(T => claveCeldas(celdas.map(T))).sort()[0];

/** Los poliominós libres de n celdas (n ≤ 7), cada uno en su forma canónica. */
function poliominos(n) {
  let nivel = new Map([[claveRed([[0, 0]]), [[0, 0]]]]);
  for (let k = 1; k < n; k++) {
    const sig = new Map();
    for (const cs of nivel.values()) for (const [x, y] of cs) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nueva = [x + dx, y + dy];
      if (cs.some(c => c[0] === nueva[0] && c[1] === nueva[1])) continue;
      const m = [...cs, nueva], kk = claveRed(m);
      if (!sig.has(kk)) sig.set(kk, kk.split(';').map(t => t.split(',').map(Number)));
    }
    nivel = sig;
  }
  return [...nivel.values()];
}

/** ¿Se pliega en un cubo? Se hace rodar un cubo por la red: cada celda tiene que tocar el suelo con una cara distinta. */
export function cierraCubo(celdas) {
  if (!Array.isArray(celdas) || celdas.length !== 6) return false;
  const clave = c => `${c[0]},${c[1]}`;
  const libres = new Map(celdas.map(c => [clave(c), c]));
  if (libres.size !== 6) return false;
  const rodar = (o, d) => {
    const { abajo, arriba, n, s, e, w } = o;
    if (d === 'e') return { abajo: e, arriba: w, e: arriba, w: abajo, n, s };
    if (d === 'w') return { abajo: w, arriba: e, w: arriba, e: abajo, n, s };
    if (d === 'n') return { abajo: n, arriba: s, n: arriba, s: abajo, e, w };
    return { abajo: s, arriba: n, s: arriba, n: abajo, e, w };
  };
  const inicio = celdas[0];
  const caraDe = new Map([[clave(inicio), 'A']]);
  const cola = [[inicio, { abajo: 'A', arriba: 'B', n: 'N', s: 'S', e: 'E', w: 'W' }]];
  while (cola.length) {
    const [[x, y], o] = cola.shift();
    for (const [dx, dy, d] of [[1, 0, 'e'], [-1, 0, 'w'], [0, 1, 'n'], [0, -1, 's']]) {
      const k = clave([x + dx, y + dy]);
      if (!libres.has(k) || caraDe.has(k)) continue;
      const o2 = rodar(o, d);
      caraDe.set(k, o2.abajo);
      cola.push([[x + dx, y + dy], o2]);
    }
  }
  return caraDe.size === 6 && new Set(caraDe.values()).size === 6;
}

export const HEXOMINOS = Object.freeze(poliominos(6).map(c => Object.freeze(c.map(p => Object.freeze(p)))));
export const DESARROLLOS_CUBO = Object.freeze(HEXOMINOS.filter(cierraCubo));
const CRUZ = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];

/** El desarrollo que cierra de un cuerpo (prismas rectos, pirámides regulares, cilindro, cono). */
export function desarrolloDe(entrada) {
  const c = comoCuerpo(entrada);
  const u = c.unidad;
  switch (c.tipo) {
    case 'cubo': return Object.freeze({ tipo: 'cubo', celdas: CRUZ, lado: c.arista, unidad: u });
    case 'ortoedro': return Object.freeze({ tipo: 'prisma', anchos: [c.largo, c.ancho, c.largo, c.ancho], altura: c.alto, base: { forma: 'rect', largo: c.largo, ancho: c.ancho }, bases: [{ en: 0, lado: 'arriba' }, { en: 0, lado: 'abajo' }], unidad: u });
    case 'prisma':
      exige(!c.oblicuo, 'oblicuo', 'el desarrollo de un prisma oblicuo no se pide en 2.º');
      return Object.freeze({ tipo: 'prisma', anchos: Array(c.n).fill(c.lado), altura: c.altura, base: { forma: 'regular', n: c.n, lado: c.lado }, bases: [{ en: 0, lado: 'arriba' }, { en: 0, lado: 'abajo' }], unidad: u });
    case 'piramide': {
      exige(!c.oblicua, 'oblicuo', 'el desarrollo de una pirámide oblicua no se pide en 2.º');
      const g = c.apotema ?? fx(Math.round(Math.sqrt(flo(c.altura) ** 2 + apotemaReal(c.n, flo(c.lado)) ** 2) * 100) / 100);
      return Object.freeze({ tipo: 'piramide', n: c.n, lado: c.lado, apotema: g, triangulos: Array.from({ length: c.n }, (_, i) => i), unidad: u });
    }
    case 'cilindro': return Object.freeze({ tipo: 'cilindro', radio: c.radio, altura: c.altura, largo: mul(mul(PI, 2), c.radio), circulos: [{ lado: 'arriba', radio: c.radio }, { lado: 'abajo', radio: c.radio }], unidad: u });
    case 'cono': {
      exige(c.generatriz !== null, 'falta-dato', 'para el desarrollo del cono hace falta la generatriz');
      return Object.freeze({ tipo: 'cono', radio: c.radio, generatriz: c.generatriz, angulo: div(mul(360, c.radio), c.generatriz), unidad: u });
    }
    default: throw new ErrorCuerpos('sin-desarrollo', `el desarrollo de «${c.tipo}» no se dibuja`);
  }
}

/** ¿Cierra el desarrollo? → { cierra, motivo } (motivo: el defecto, o null). */
export function cierra(d) {
  const no = motivo => ({ cierra: false, motivo });
  switch (d.tipo) {
    case 'cubo': return d.celdas.length < 6 ? no('falta-cara') : d.celdas.length > 6 ? no('cara-de-mas') : cierraCubo(d.celdas) ? { cierra: true, motivo: null } : no('caras-solapadas');
    case 'prisma': {
      const b = d.base, n = d.anchos.length;
      const lados = b.forma === 'rect' ? [b.largo, b.ancho, b.largo, b.ancho] : b.forma === 'triangulo' ? b.lados : Array(b.n).fill(b.lado);
      if (d.bases.length < 2) return no('falta-base');
      if (d.bases.length > 2) return no('cara-de-mas');
      if (lados.length !== n) return no(n < lados.length ? 'falta-cara' : n > lados.length ? 'cara-de-mas' : 'base-equivocada');
      // Las anchuras de la tira, en el orden de los lados de la base (girando la tira, en cualquier punto).
      const giraBien = Array.from({ length: n }, (_, s) => d.anchos.every((w, i) => igual(w, lados[(i + s) % n])));
      if (!giraBien.some(Boolean)) return no('base-equivocada');
      const [p, q] = d.bases;
      if (p.lado === q.lado) return no('bases-mismo-lado');
      return { cierra: true, motivo: null };
    }
    case 'piramide': {
      const m = d.nBase ?? d.n;
      if (d.triangulos.length < m) return no(m !== d.n ? 'base-equivocada' : 'falta-cara');
      if (d.triangulos.length > m) return no('cara-de-mas');
      if (!(flo(d.apotema) > apotemaReal(m, flo(d.lado)) + 1e-9)) return no('triangulos-bajos');
      return { cierra: true, motivo: null };
    }
    case 'cilindro': {
      if (d.circulos.length < 2) return no('falta-base');
      if (d.circulos[0].lado === d.circulos[1].lado) return no('bases-mismo-lado');
      if (d.circulos.some(x => !igual(x.radio, d.radio))) return no('circulo-grande');
      const L2 = mul(mul(PI, 2), d.radio);
      if (cmp(d.largo, L2) < 0) return no('rectangulo-corto');
      if (cmp(d.largo, L2) > 0) return no('rectangulo-largo');
      return { cierra: true, motivo: null };
    }
    case 'cono': {
      const bien = div(mul(360, d.radio), d.generatriz);
      if (d.radioCirculo !== undefined && !igual(d.radioCirculo, d.radio)) return no('circulo-grande');
      if (cmp(d.angulo, bien) > 0) return no('sector-grande');
      if (cmp(d.angulo, bien) < 0) return no('sector-pequeno');
      return { cierra: true, motivo: null };
    }
    default: throw new ErrorCuerpos('tipo', `desarrollo desconocido «${d.tipo}»`);
  }
}

/** Desarrollos que NO cierran del mismo cuerpo, cada uno con su `defecto` (comprobado con cierra). */
export function desarrollosQueNoCierran(entrada) {
  const bueno = desarrolloDe(entrada);
  const out = [];
  const pon = (defecto, d) => { const r = cierra(d); exige(!r.cierra, 'cierra', `el desarrollo «${defecto}» cierra`); out.push(Object.freeze({ ...d, defecto })); };
  switch (bueno.tipo) {
    case 'cubo': {
      for (const h of HEXOMINOS) if (!cierraCubo(h)) pon('caras-solapadas', { ...bueno, celdas: h });
      pon('falta-cara', { ...bueno, celdas: CRUZ.slice(0, 5) });
      pon('falta-cara', { ...bueno, celdas: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1]] });
      pon('cara-de-mas', { ...bueno, celdas: [...CRUZ, [1, 3]] });
      pon('cara-de-mas', { ...bueno, celdas: [...CRUZ, [2, 2]] });
      break;
    }
    case 'prisma': {
      const n = bueno.anchos.length;
      pon('falta-cara', { ...bueno, anchos: bueno.anchos.slice(0, n - 1) });
      pon('cara-de-mas', { ...bueno, anchos: [...bueno.anchos, bueno.anchos[0]] });
      pon('bases-mismo-lado', { ...bueno, bases: [{ en: 0, lado: 'arriba' }, { en: Math.max(1, Math.floor(n / 2)), lado: 'arriba' }] });
      pon('falta-base', { ...bueno, bases: [bueno.bases[0]] });
      if (bueno.base.forma === 'regular') pon('base-equivocada', { ...bueno, base: { ...bueno.base, n: bueno.base.n === 8 ? 7 : bueno.base.n + 1 } });
      else if (!igual(bueno.base.largo, bueno.base.ancho)) pon('base-equivocada', { ...bueno, anchos: [bueno.anchos[0], bueno.anchos[0], bueno.anchos[0], bueno.anchos[0]] });
      break;
    }
    case 'piramide': {
      const n = bueno.n;
      pon('falta-cara', { ...bueno, triangulos: bueno.triangulos.slice(0, n - 1) });
      if (n < 8) pon('base-equivocada', { ...bueno, nBase: n + 1 });
      pon('triangulos-bajos', { ...bueno, apotema: fx(Math.max(0.1, Math.round(apotemaReal(n, flo(bueno.lado)) * 0.8 * 10) / 10)) });
      break;
    }
    case 'cilindro': {
      pon('rectangulo-corto', { ...bueno, largo: mul(PI, bueno.radio) });
      pon('rectangulo-largo', { ...bueno, largo: mul(mul(PI, 3), bueno.radio) });
      pon('bases-mismo-lado', { ...bueno, circulos: [{ lado: 'arriba', radio: bueno.radio, en: 0.25 }, { lado: 'arriba', radio: bueno.radio, en: 0.75 }] });
      pon('circulo-grande', { ...bueno, circulos: [bueno.circulos[0], { lado: 'abajo', radio: mul(bueno.radio, F(3, 2)) }] });
      pon('falta-base', { ...bueno, circulos: [bueno.circulos[0]] });
      break;
    }
    case 'cono': {
      const a = bueno.angulo;
      pon('sector-grande', { ...bueno, angulo: cmp(mul(a, F(3, 2)), 330) < 0 ? mul(a, F(3, 2)) : add(a, div(sub(F(350), a), 2)) });
      pon('sector-pequeno', { ...bueno, angulo: mul(a, F(3, 5)) });
      pon('circulo-grande', { ...bueno, radioCirculo: mul(bueno.radio, F(3, 2)) });
      break;
    }
    default: break;
  }
  return out;
}

/** La clave de un desarrollo: el mismo girado o reflejado (o la tira empezada en otra cara) da la misma. */
export function claveDesarrollo(d) {
  if (d.tipo === 'cubo') return `cubo:${claveRed(d.celdas)}`;
  if (d.tipo === 'prisma') {
    const n = d.anchos.length, W = d.anchos.map(w => fx(w).toString());
    const formas = [];
    for (const rev of [false, true]) for (const vol of [false, true]) {
      const idx = i => (rev ? n - 1 - i : i);
      const anchos = W.map((_, i) => W[idx(i)]);
      const bases = d.bases.map(b => `${idx(b.en)}${(b.lado === 'arriba') !== vol ? 'a' : 'b'}`).sort();
      formas.push(`${anchos.join(',')}|${bases.join(',')}`);
    }
    const b = d.base;
    return `prisma:${b.forma}:${b.n ?? ''}:${[b.lado, b.largo, b.ancho].filter(Boolean).map(x => fx(x).toString()).join('x')}:${formas.sort()[0]}`;
  }
  if (d.tipo === 'piramide') return `piramide:${d.nBase ?? d.n}:${d.n}:${fx(d.lado)}:${fx(d.apotema)}:${d.triangulos.length}`;
  if (d.tipo === 'cilindro') return `cilindro:${fx(d.radio)}:${fx(d.altura)}:${fx(d.largo)}:${d.circulos.map(x => `${x.lado}${fx(x.radio)}`).sort().join(',')}`;
  return `cono:${fx(d.radio)}:${fx(d.generatriz)}:${fx(d.angulo)}:${fx(d.radioCirculo ?? d.radio)}`;
}

/** Un polígono regular de n lados apoyado en el segmento P→Q, hacia el lado izquierdo de P→Q. */
function poligonoSobre(P, Q, n) {
  const pts = [P, Q];
  let dir = p2.unit(p2.sub(Q, P));
  const l = p2.len(p2.sub(Q, P));
  for (let i = 2; i < n; i++) {
    const a = (2 * Math.PI) / n;
    dir = [dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dir[0] * Math.sin(a) + dir[1] * Math.cos(a)];
    pts.push(p2.add(pts[pts.length - 1], p2.por(dir, l)));
  }
  return pts;
}

/** El desarrollo dibujado: ver la cabecera. `rotulos`: { lado, altura, radio, generatriz, largo, apotema }. */
export function desarrollo(d, o = {}) {
  const idioma = o.idioma ?? 'es';
  const lz = new Lienzo3();
  const rot = o.rotulos ?? {};
  const puestos = {};
  const pinta = o.resaltar !== false ? AZUL : null;
  const cara = (pts, base = false) => lz.linea(pts, 'figura', { cerrada: true, relleno: base ? pinta : '#ffffff', capa: 'linea' });
  const etiqueta = (clave, valor, A, B, u) => { const t = textoRotulo(rot[clave], valor, d.unidad, idioma); if (t) { lz.rotulo(p2.mid(A, B), t, u); puestos[clave] = t; } };
  switch (d.tipo) {
    case 'cubo': {
      const l = flo(d.lado);
      for (const [x, y] of d.celdas) cara([[x * l, y * l], [(x + 1) * l, y * l], [(x + 1) * l, (y + 1) * l], [x * l, (y + 1) * l]]);
      const [x0, y0] = d.celdas[0];
      etiqueta('lado', d.lado, [x0 * l, y0 * l], [(x0 + 1) * l, y0 * l], [0, -1]);
      break;
    }
    case 'prisma': {
      const h = flo(d.altura);
      let x = 0;
      const xs = d.anchos.map(w => { const a = x; x += flo(w); return [a, x]; });
      xs.forEach(([a, b]) => cara([[a, 0], [b, 0], [b, h], [a, h]]));
      for (const bs of d.bases) {
        const [a, b] = xs[bs.en] ?? xs[0];
        const arriba = bs.lado === 'arriba';
        let pts;
        if (d.base.forma === 'regular') pts = arriba ? poligonoSobre([a, h], [b, h], d.base.n) : poligonoSobre([a, 0], [b, 0], d.base.n).map(([px, py]) => [px, -py]);
        else {
          // El rectángulo de la base: un lado es el ancho de la cara en la que está; el otro, la otra medida.
          const prof = igual(d.anchos[bs.en], d.base.largo) ? flo(d.base.ancho) : flo(d.base.largo);
          pts = arriba ? [[a, h], [b, h], [b, h + prof], [a, h + prof]] : [[a, 0], [b, 0], [b, -prof], [a, -prof]];
        }
        cara(pts, true);
      }
      etiqueta('altura', d.altura, [0, 0], [0, h], [-1, 0]);
      etiqueta('lado', d.anchos[d.anchos.length - 1], [xs[xs.length - 1][0], 0], [xs[xs.length - 1][1], 0], [0, -1]);
      break;
    }
    case 'piramide': {
      const m = d.nBase ?? d.n, l = flo(d.lado), g = flo(d.apotema);
      const base = verticesBase(m, l).map(([x, y]) => [x, y]);
      cara(base, true);
      for (const i of d.triangulos) {
        const P = base[i], Q = base[(i + 1) % m], M = p2.mid(P, Q);
        const fuera = p2.unit(M);
        cara([P, Q, p2.add(M, p2.por(fuera, g))]);
        if (i === d.triangulos[0]) etiqueta('apotema', d.apotema, M, p2.add(M, p2.por(fuera, g)), [fuera[1], -fuera[0]]);
      }
      etiqueta('lado', d.lado, base[0], base[1], [0, 1]);
      break;
    }
    case 'cilindro': {
      const L0 = flo(d.largo), h = flo(d.altura);
      cara([[0, 0], [L0, 0], [L0, h], [0, h]]);
      for (const ci of d.circulos) {
        const r = flo(ci.radio), cx = L0 * (ci.en ?? 0.5), cy = ci.lado === 'arriba' ? h + r : -r;
        lz.linea(Array.from({ length: 73 }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / 72), cy + r * Math.sin((2 * Math.PI * i) / 72)]), 'figura', { cerrada: true, relleno: pinta, capa: 'linea' });
        if (ci === d.circulos[0] && rot.radio) { lz.linea([[cx, cy], [cx + r, cy]], 'cota'); etiqueta('radio', ci.radio, [cx, cy], [cx + r, cy], [0, 1]); }
      }
      etiqueta('altura', d.altura, [0, 0], [0, h], [-1, 0]);
      etiqueta('largo', d.largo, [0, 0], [L0, 0], [0, -1]);
      break;
    }
    case 'cono': {
      const g = flo(d.generatriz), a = flo(d.angulo), rc = flo(d.radioCirculo ?? d.radio);
      const a1 = -90 - a / 2, a2 = -90 + a / 2;
      const arcoPts = Array.from({ length: 61 }, (_, i) => { const t = rad(a1 + ((a2 - a1) * i) / 60); return [g * Math.cos(t), g * Math.sin(t)]; });
      cara([[0, 0], ...arcoPts]);
      lz.linea(Array.from({ length: 73 }, (_, i) => [rc * Math.cos((2 * Math.PI * i) / 72), -g - rc + rc * Math.sin((2 * Math.PI * i) / 72)]), 'figura', { cerrada: true, relleno: pinta, capa: 'linea' });
      etiqueta('generatriz', d.generatriz, [0, 0], arcoPts[0], [-1, 0]);
      if (rot.radio) { lz.linea([[0, -g - rc], [rc, -g - rc]], 'cota'); etiqueta('radio', d.radio, [0, -g - rc], [rc, -g - rc], [0, -1]); }
      break;
    }
    default: throw new ErrorCuerpos('tipo', `desarrollo desconocido «${d.tipo}»`);
  }
  const alts = o.alt ?? L('El desarrollo plano de un cuerpo: sus caras desplegadas en el plano.', 'The net of a solid: its faces unfolded flat.');
  return lz.dibujar({ alts, idioma, oculto: o.oculto ?? [], ancho: o.anchoMax ?? null, datos: { desarrollo: d, clave: claveDesarrollo(d), ...cierra(d), rotulados: puestos } });
}

// ─── Cuerpos de revolución desde su figura plana ───────────────────────────────

/** ¿Qué cuerpo engendra la figura al girar? → { cuerpo, clave }. Ver la cabecera. */
export function revolucion(spec) {
  const u = spec.unidad ?? null;
  const k = (tipo, m) => { const c = cuerpo({ tipo, ...m, unidad: u }); return { cuerpo: c, clave: tipo }; };
  const { figura, eje } = spec;
  switch (figura) {
    case 'rectangulo':
      if (eje === 'lado-vertical') return k('cilindro', { radio: spec.base, altura: spec.altura });
      if (eje === 'lado-horizontal') return k('cilindro', { radio: spec.altura, altura: spec.base });
      if (eje === 'mediana') return k('cilindro', { radio: div(spec.base, 2), altura: spec.altura });
      break;
    case 'triangulo-rectangulo':
      if (eje === 'cateto-vertical') return k('cono', { radio: spec.base, altura: spec.altura });
      if (eje === 'cateto-horizontal') return k('cono', { radio: spec.altura, altura: spec.base });
      if (eje === 'hipotenusa') {
        const b = fx(spec.base), h = fx(spec.altura), c = raizExacta(add(sq(b), sq(h)));
        exige(c !== null, 'no-exacto', 'girando sobre la hipotenusa hace falta una terna exacta');
        return k('doble-cono', { radio: div(mul(b, h), c), altura1: div(sq(h), c), altura2: div(sq(b), c) });
      }
      break;
    case 'semicirculo': if (eje === 'diametro') return k('esfera', { radio: spec.radio }); break;
    case 'cuarto-circulo': if (eje === 'radio') return k('semiesfera', { radio: spec.radio }); break;
    case 'triangulo-isosceles': if (eje === 'altura') return k('cono', { radio: div(spec.base, 2), altura: spec.altura }); break;
    case 'trapecio-rectangulo': if (eje === 'lado-perpendicular') return k('tronco-cono', { radio: spec.baseMayor, radioMenor: spec.baseMenor, altura: spec.altura }); break;
    case 'rectangulo-separado': return k('cilindro-hueco', { radio: add(spec.separacion, spec.base), radioInterior: spec.separacion, altura: spec.altura });
    default: break;
  }
  throw new ErrorCuerpos('revolucion', `la figura «${figura}» con el eje «${eje}» no está`);
}

/** La figura plana con su eje (a trazo y punto) y la flecha del giro. No dice qué cuerpo sale. */
export function figuraRevolucion(spec, o = {}) {
  revolucion(spec);   // valida
  const f = x => flo(x);
  let pts, eje;
  switch (spec.figura) {
    case 'rectangulo': { const b = f(spec.base), h = f(spec.altura); pts = [[0, 0], [b, 0], [b, h], [0, h]]; eje = spec.eje === 'lado-vertical' ? [[0, -0.2 * h], [0, 1.25 * h]] : spec.eje === 'lado-horizontal' ? [[-0.2 * b, 0], [1.25 * b, 0]] : [[b / 2, -0.2 * h], [b / 2, 1.25 * h]]; break; }
    case 'triangulo-rectangulo': {
      const b = f(spec.base), h = f(spec.altura); pts = [[0, 0], [b, 0], [0, h]];
      if (spec.eje === 'cateto-vertical') eje = [[0, -0.2 * h], [0, 1.25 * h]];
      else if (spec.eje === 'cateto-horizontal') eje = [[-0.2 * b, 0], [1.25 * b, 0]];
      else { const d = p2.unit([-b, h]); eje = [p2.add([b, 0], p2.por(d, -0.25 * Math.hypot(b, h))), p2.add([0, h], p2.por(d, 0.25 * Math.hypot(b, h)))]; }
      break;
    }
    case 'semicirculo': { const r = f(spec.radio); pts = Array.from({ length: 41 }, (_, i) => { const t = -Math.PI / 2 + (Math.PI * i) / 40; return [r * Math.cos(t), r * Math.sin(t)]; }); eje = [[0, -1.3 * r], [0, 1.3 * r]]; break; }
    case 'cuarto-circulo': { const r = f(spec.radio); pts = [[0, 0], ...Array.from({ length: 31 }, (_, i) => { const t = (Math.PI / 2 * i) / 30; return [r * Math.cos(t), r * Math.sin(t)]; })]; eje = [[0, -0.25 * r], [0, 1.3 * r]]; break; }
    case 'triangulo-isosceles': { const b = f(spec.base), h = f(spec.altura); pts = [[-b / 2, 0], [b / 2, 0], [0, h]]; eje = [[0, -0.2 * h], [0, 1.25 * h]]; break; }
    case 'trapecio-rectangulo': { const B = f(spec.baseMayor), b = f(spec.baseMenor), h = f(spec.altura); pts = [[0, 0], [B, 0], [b, h], [0, h]]; eje = [[0, -0.2 * h], [0, 1.25 * h]]; break; }
    case 'rectangulo-separado': { const d = f(spec.separacion), b = f(spec.base), h = f(spec.altura); pts = [[d, 0], [d + b, 0], [d + b, h], [d, h]]; eje = [[0, -0.2 * h], [0, 1.25 * h]]; break; }
    default: break;
  }
  const lz = new Lienzo3();
  lz.linea(pts, 'figura', { cerrada: true, relleno: AZUL });
  lz.linea(eje, 'eje');
  // La flecha de giro: media elipse alrededor del eje, cerca de su extremo, con su punta.
  const [A, B] = eje, d = p2.unit(p2.sub(B, A)), n = [-d[1], d[0]];
  const tam = p2.len(p2.sub(B, A)) * 0.09, C = p2.add(B, p2.por(d, -tam * 1.4));
  const arc = Array.from({ length: 25 }, (_, i) => { const t = Math.PI * 0.15 + (Math.PI * 1.55 * i) / 24; return p2.add(C, p2.add(p2.por(n, tam * 1.6 * Math.cos(t)), p2.por(d, tam * 0.55 * Math.sin(t)))); });
  lz.linea(arc, 'fino');
  const Q = arc[arc.length - 1], tg = p2.unit(p2.sub(Q, arc[arc.length - 2])), nn = [-tg[1], tg[0]];
  lz.linea([p2.add(p2.add(Q, p2.por(tg, -tam * 0.7)), p2.por(nn, tam * 0.45)), Q, p2.add(p2.add(Q, p2.por(tg, -tam * 0.7)), p2.por(nn, -tam * 0.45))], 'fino');
  const alts = o.alt ?? L('Una figura plana que gira alrededor de un eje.', 'A flat shape turning around an axis.');
  return lz.dibujar({ alts, idioma: o.idioma ?? 'es', oculto: o.oculto ?? [], ancho: o.anchoMax ?? 220, datos: { spec } });
}

// ─── Errores típicos ───────────────────────────────────────────────────────────

const V_ = (e, u) => new Medida(aConPi(e).aproximar(), u);
const nulo = (mal, bien) => (mal === null || mal === undefined || (bien !== undefined && mismaMedida(mal, bien)) ? null : mal);
const seguro = f => { try { return f(); } catch { return null; } };
const conRadio = (c, k) => cuerpo({ ...c, radio: mul(c.radio, k), diametro: undefined, generatriz: c.tipo === 'cono' && c.altura !== null ? undefined : c.generatriz, altura: c.altura });
const calcular = (c, cual) => (cual === 'volumen' ? volumen(c) : areas(c)[cual ?? 'total']);
const E = (fn, ejemplo, es, en) => Object.freeze({ fn, ejemplo, nombre: L(es, en) });
const otraDimension = (m, u) => (m.unidad ? new Medida(m.valor, u(m.unidad.replace(/[²³]$/, ''))) : null);

export const ERRORES_TIPICOS = Object.freeze({
  // Áreas (CUE-08 a 11)
  'lateral-por-total': E(c => nulo(areas(c).lateral?.valor ?? null, areas(c).total.valor), 'piden el área total y da solo la lateral', 'dar el área lateral en vez de la total', 'giving the lateral area instead of the total'),
  'total-por-lateral': E(c => nulo(areas(c).total.valor, areas(c).lateral?.valor), 'piden el área lateral y suma también las bases', 'dar el área total en vez de la lateral', 'giving the total area instead of the lateral'),
  'una-base': E(c => { if (!['cubo', 'ortoedro', 'prisma', 'prisma-triangular', 'cilindro'].includes(c.tipo)) return null; const a = areas(c); return nulo(V_(a.base.exacto.sumar(a.lateral.exacto), a.total.unidad), a.total.valor); }, 'AT = 24 + 60 = 84 en vez de 2 · 24 + 60', 'sumar una sola base', 'adding only one base'),
  'perimetro-por-area-base': E(c => {
    if (!['cilindro', 'cono'].includes(c.tipo)) return null;
    const a = areas(c), malBase = enPi(mul(c.radio, 2));
    const mal = c.tipo === 'cilindro' ? malBase.por(2).sumar(a.lateral.exacto) : malBase.sumar(a.lateral.exacto);
    return nulo(V_(mal, a.total.unidad), a.total.valor);
  }, 'Ab = 2 · 3,14 · 3 en vez de 3,14 · 3²', 'usar el perímetro del círculo como su área', 'using the circumference as the area of the circle'),
  'altura-por-apotema': E((c, cual = 'total') => {
    if (c.tipo !== 'piramide' || c.altura === null || c.apotema === null) return null;
    const lat = mul(div(mul(c.lado, c.altura), 2), c.n), a = areas(c);
    return nulo(V_(cual === 'lateral' ? lat : a.base.exacto.sumar(lat), a.total.unidad), a[cual].valor);
  }, 'las caras con la altura de la pirámide en vez de su apotema', 'usar la altura en vez de la apotema', 'using the height instead of the slant height'),
  'altura-por-generatriz': E((c, cual = 'total') => {
    if (c.tipo !== 'cono' || c.altura === null || c.generatriz === null) return null;
    const lat = enPi(mul(c.radio, c.altura)), a = areas(c);
    return nulo(V_(cual === 'lateral' ? lat : a.base.exacto.sumar(lat), a.total.unidad), a[cual].valor);
  }, 'Al = π · r · h en vez de π · r · g', 'usar la altura en vez de la generatriz', 'using the height instead of the slant height'),
  'esfera-sin-cuatro': E(c => (c.tipo === 'esfera' ? nulo(V_(enPi(sq(c.radio)), U2(c)), areas(c).total.valor) : null), 'A = π · r² en vez de 4 · π · r²', 'olvidar el 4 del área de la esfera', 'forgetting the 4 in the area of a sphere'),
  'diametro-como-radio': E((c, cual = 'total') => (c.radio ? seguro(() => nulo(calcular(conRadio(c, 2), cual).valor, calcular(c, cual).valor)) : null), 'el diámetro (6) usado como radio', 'usar el diámetro como si fuera el radio', 'using the diameter as the radius'),
  'mitad-del-radio': E((c, cual = 'total') => (c.radio ? seguro(() => nulo(calcular(conRadio(c, F(1, 2)), cual).valor, calcular(c, cual).valor)) : null), 'el radio (3) partido entre 2 como si fuera el diámetro', 'dividir el radio entre 2', 'halving the radius'),
  // Volúmenes (CUE-14 a 18)
  'olvidar-el-tercio': E(c => (['piramide', 'cono'].includes(c.tipo) ? nulo(V_(volumen(c).exacto.por(3), U3(c)), volumen(c).valor) : null), 'V = Ab · h sin dividir entre 3', 'olvidar dividir entre 3', 'forgetting to divide by 3'),
  'tercio-de-mas': E(c => (['prisma', 'cilindro', 'cubo', 'ortoedro', 'prisma-triangular'].includes(c.tipo) ? nulo(V_(volumen(c).exacto.entre(3), U3(c)), volumen(c).valor) : null), 'el prisma dividido entre 3 como una pirámide', 'dividir entre 3 un prisma o un cilindro', 'dividing a prism or a cylinder by 3'),
  'apotema-en-el-volumen': E(c => {
    if (c.tipo === 'piramide' && c.apotema !== null) return nulo(V_(areaBase(c).exacto.por(c.apotema).entre(3), U3(c)), volumen(c).valor);
    if (c.tipo === 'cono' && c.generatriz !== null) return nulo(V_(areaBase(c).exacto.por(c.generatriz).entre(3), U3(c)), volumen(c).valor);
    return null;
  }, 'V = Ab · g : 3 con la apotema (o la generatriz) en vez de la altura', 'usar la apotema o la generatriz como altura', 'using the slant height as the height'),
  'cuadrado-por-doble': E(c => {
    if (!['cilindro', 'cono'].includes(c.tipo)) return null;
    const mal = enPi(mul(mul(c.radio, 2), c.altura ?? 0)), v = volumen(c);
    return nulo(V_(c.tipo === 'cono' ? mal.entre(3) : mal, U3(c)), v.valor);
  }, 'r² = 3 · 2 = 6 en vez de 3 · 3 = 9', 'calcular r² como r · 2', 'working out r² as r × 2'),
  'esfera-cuadrado': E(c => (c.tipo === 'esfera' ? nulo(V_(enPi(div(mul(sq(c.radio), 4), 3)), U3(c)), volumen(c).valor) : null), 'V = 4 · π · r² : 3', 'elevar el radio al cuadrado en vez de al cubo', 'squaring the radius instead of cubing it'),
  'esfera-sin-cuatro-tercios': E(c => (c.tipo === 'esfera' ? nulo(V_(enPi(mul(sq(c.radio), c.radio)), U3(c)), volumen(c).valor) : null), 'V = π · r³ sin el 4/3', 'olvidar el 4 : 3 del volumen de la esfera', 'forgetting the 4/3 in the volume of a sphere'),
  'area-por-volumen': E(c => (c.tipo === 'esfera' ? nulo(V_(enPi(mul(sq(c.radio), 4)), U3(c)), volumen(c).valor) : null), 'V = 4 · π · r² (la fórmula del área)', 'usar la fórmula del área en vez de la del volumen', 'using the area formula instead of the volume'),
  'sumar-el-hueco': E(c => (c.tipo === 'hueco' ? nulo(V_(volumen(c.exterior).exacto.sumar(volumen(c.interior).exacto), U3(c)), volumen(c).valor) : null), 'sumar el hueco en vez de restarlo', 'sumar el hueco en vez de restarlo', 'adding the hole instead of subtracting it'),
  'olvidar-el-hueco': E(c => (c.tipo === 'hueco' ? nulo(V_(volumen(c.exterior).exacto, U3(c)), volumen(c).valor) : null), 'solo el volumen de fuera', 'no restar el hueco', 'not subtracting the hole'),
  'olvidar-una-parte': E((c, k = 0) => (c.tipo === 'compuesto' ? nulo(V_(volumen(c.partes[k]).exacto, U3(c)), volumen(c).valor) : null), 'solo el cilindro del silo, sin el tejado', 'olvidar una de las partes', 'leaving out one of the parts'),
  // Dimensión (todas)
  'unidad-cuadrada-en-volumen': E(m => { const x = aMedida(m); return x.unidad && UNIDADES_VOLUMEN[x.unidad] ? otraDimension(x, u => `${u}²`) : null; }, '72 cm² en vez de 72 cm³', 'poner unidades cuadradas a un volumen', 'giving a volume in square units'),
  'unidad-cubica-en-area': E(m => { const x = aMedida(m); return x.unidad && /²$/.test(x.unidad) ? otraDimension(x, u => `${u}³`) : null; }, '108 cm³ en vez de 108 cm²', 'poner unidades cúbicas a un área', 'giving an area in cubic units'),
  'unidad-lineal': E(m => { const x = aMedida(m); return x.unidad && /[²³]$/.test(x.unidad) ? otraDimension(x, u => u) : null; }, '72 cm en vez de 72 cm³', 'poner una unidad de longitud', 'giving a length unit'),
  // Pitágoras en el espacio (CUE-12)
  'quedarse-en-d': E(caso => { const p = pitagorasEspacio(caso); return p.intermedio?.valor ? nulo(new Medida(p.intermedio.valor, caso.unidad ?? null), new Medida(p.valor ?? CERO, caso.unidad ?? null)) : null; }, 'para en d = 5 y no calcula D = 13', 'quedarse en la diagonal de la base', 'stopping at the diagonal of the base'),
  'sin-raiz': E(caso => { const p = pitagorasEspacio(caso); return p.valor !== null ? nulo(new Medida(p.cuadrado, caso.unidad ?? null), new Medida(p.valor, caso.unidad ?? null)) : null; }, 'D = 169 (sin la raíz)', 'olvidar la raíz cuadrada', 'forgetting the square root'),
  'sumar-en-vez-de-restar': E(caso => {
    const p = pitagorasEspacio(caso);
    let mal = null;
    if (caso.tipo === 'altura-piramide') mal = raizExacta(add(sq(caso.apotema), sq(caso.apotemaBase ?? div(caso.lado, 2))));
    if (caso.tipo === 'altura-cono') mal = raizExacta(add(sq(caso.generatriz), sq(caso.radio)));
    if (caso.tipo === 'radio-cono') mal = raizExacta(add(sq(caso.generatriz), sq(caso.altura)));
    return mal === null || p.valor === null ? null : nulo(new Medida(mal, caso.unidad ?? null), new Medida(p.valor, caso.unidad ?? null));
  }, 'h² = 10² + 6² cuando la generatriz es la hipotenusa', 'sumar cuando se busca un cateto', 'adding when looking for a shorter side'),
  'lado-en-vez-de-mitad': E(caso => {
    if (!['altura-piramide', 'apotema-piramide'].includes(caso.tipo) || caso.apotemaBase !== undefined) return null;
    const p = pitagorasEspacio(caso), l = fx(caso.lado);
    const mal = caso.tipo === 'altura-piramide' ? (cmp(caso.apotema, l) > 0 ? raizExacta(sub(sq(caso.apotema), sq(l))) : null) : raizExacta(add(sq(caso.altura), sq(l)));
    return mal === null || p.valor === null ? null : nulo(new Medida(mal, caso.unidad ?? null), new Medida(p.valor, caso.unidad ?? null));
  }, 'h² = 13² − 10² con el lado entero en vez de su mitad', 'usar el lado entero en vez de su mitad', 'using the whole side instead of half of it'),
  'sumar-las-medidas': E(caso => {
    if (!['diagonal-ortoedro', 'diagonal-cubo'].includes(caso.tipo)) return null;
    const p = pitagorasEspacio(caso), m = caso.tipo === 'diagonal-cubo' ? mul(caso.arista, 3) : add(add(caso.largo, caso.ancho), caso.alto);
    return p.valor === null ? null : nulo(new Medida(m, caso.unidad ?? null), new Medida(p.valor, caso.unidad ?? null));
  }, 'D = 4 + 3 + 12 = 19', 'sumar las medidas sin elevarlas al cuadrado', 'adding the lengths without squaring them'),
  // Unidades (CUE-13)
  'saltos-de-10': E((m, u) => cambioMal(m, u, 10), '2,5 m³ = 25 dm³', 'cambiar de unidad cúbica de 10 en 10', 'changing cubic units in steps of 10'),
  'saltos-de-100': E((m, u) => cambioMal(m, u, 100), '2,5 m³ = 250 dm³', 'cambiar de unidad cúbica de 100 en 100', 'changing cubic units in steps of 100'),
  'subir-por-bajar': E((m, u) => { const x = aMedida(m), r = cambiarUnidadVolumen(x, u); if (r.saltos === 0) return null; const f = div(x.valor, r.resultado.valor); return nulo(new Medida(mul(x.valor, f), u), r.resultado); }, '1500 cm³ = 1 500 000 L', 'multiplicar en vez de dividir (o al revés)', 'multiplying instead of dividing (or the other way round)'),
  'litro-es-cm3': E((m, u) => { const x = aMedida(m); const bien = x.enUnidad(u); if (x.unidad === 'L' && u === 'cm³') return nulo(new Medida(x.valor, u), bien); if (x.unidad === 'cm³' && u === 'L') return nulo(new Medida(x.valor, u), bien); return null; }, '1500 cm³ = 1500 L', 'creer que 1 L = 1 cm³', 'thinking 1 L = 1 cm³'),
  'litro-es-m3': E((m, u) => { const x = aMedida(m); const bien = x.enUnidad(u); if ((x.unidad === 'm³' && u === 'L') || (x.unidad === 'L' && u === 'm³')) return nulo(new Medida(x.valor, u), bien); return null; }, '2,5 m³ = 2,5 L', 'creer que 1 m³ = 1 L', 'thinking 1 m³ = 1 L'),
  // Capacidad y llenados (CUE-19)
  'sin-pasar-a-litros': E(vol => { const x = aMedida(vol); return x.unidad && x.unidad !== 'L' && x.unidad !== 'dm³' ? nulo(new Medida(x.valor, 'L'), x) : null; }, '72 000 cm³ = 72 000 L', 'no pasar el volumen a litros', 'not changing the volume into litres'),
  'multiplicar-por-caudal': E((vol, q) => { const V = aMedida(vol).enUnidad('L'); return nulo(new Medida(mul(V.valor, q), 'min'), tiempoDeLlenado(vol, q).valor); }, 't = 200 · 10 en vez de 200 : 10', 'multiplicar por el caudal en vez de dividir', 'multiplying by the flow rate instead of dividing'),
  'caudal-entre-volumen': E((vol, q) => { const V = aMedida(vol).enUnidad('L'); return nulo(new Medida(div(q, V.valor), 'min'), tiempoDeLlenado(vol, q).valor); }, 't = 10 : 200', 'dividir al revés', 'dividing the wrong way round'),
  // Euler y recuentos (CUE-01, 03)
  'euler-sin-el-2': E(r => { const bien = datoQueFalta(r).valor; const mal = r.aristas === null ? r.caras + r.vertices : r.caras === null ? r.aristas - r.vertices : r.aristas - r.caras; return mal > 0 && mal !== bien ? mal : null; }, 'A = C + V (sin el 2)', 'olvidar el 2 de la fórmula de Euler', 'forgetting the 2 in Euler’s formula'),
  'euler-2-al-reves': E(r => { const bien = datoQueFalta(r).valor; const mal = r.aristas === null ? r.caras + r.vertices + 2 : r.caras === null ? r.aristas - 2 - r.vertices : r.aristas - 2 - r.caras; return mal > 0 && mal !== bien ? mal : null; }, 'A = C + V + 2', 'poner el 2 en el lado equivocado', 'putting the 2 on the wrong side'),
  'aristas-solo-de-las-bases': E(c => { const r = recuento(c); const m = c.tipo === 'prisma' ? 2 * c.n : c.tipo === 'piramide' ? c.n : ['cubo', 'ortoedro'].includes(c.tipo) ? 8 : null; return m && r && m !== r.aristas ? m : null; }, 'prisma hexagonal: 12 aristas (las de las bases) en vez de 18', 'contar solo las aristas de las bases', 'counting only the edges of the bases'),
  'caras-sin-bases': E(c => { const r = recuento(c); const m = ['prisma', 'piramide'].includes(c.tipo) ? c.n : null; return m && r && m !== r.caras ? m : null; }, 'prisma hexagonal: 6 caras (sin las bases)', 'no contar las bases como caras', 'not counting the bases as faces'),
  'vertices-de-una-base': E(c => { const r = recuento(c); const m = ['prisma', 'piramide'].includes(c.tipo) ? c.n : ['cubo', 'ortoedro'].includes(c.tipo) ? 4 : null; return m && r && m !== r.vertices ? m : null; }, 'prisma hexagonal: 6 vértices en vez de 12', 'contar los vértices de una sola base', 'counting the vertices of only one base'),
  'contar-lo-que-se-ve': E((c, que) => { const r = recuento(c); if (!r) return null; const m = modeloPoliedro(c), w = crearProyeccion({ giro: giroPorDefecto(c, 20) }).w; const vis = m.normales.filter(n => v3.dot(n, w) > 1e-9).length; const aris = m.aristas.filter(([, , f]) => f.some(x => v3.dot(m.normales[x], w) > 1e-9)).length; const mal = que === 'caras' ? vis : que === 'aristas' ? aris : null; return mal !== null && mal !== r[que] ? mal : null; }, 'cubo: 3 caras (las que se ven)', 'contar solo lo que se ve en el dibujo', 'counting only what can be seen in the drawing'),
  // Clasificación (CUE-02, 04, 05)
  'prisma-por-piramide': E(clave => (/^prisma/.test(clave) ? clave.replace(/^prisma/, 'piramide') : null), 'prisma hexagonal → pirámide hexagonal', 'confundir prisma y pirámide', 'mixing up prism and pyramid'),
  'piramide-por-prisma': E(clave => (/^piramide/.test(clave) ? clave.replace(/^piramide/, 'prisma') : null), 'pirámide cuadrangular → prisma cuadrangular', 'confundir pirámide y prisma', 'mixing up pyramid and prism'),
  'lados-de-mas': E(clave => { const m = /^(prisma|piramide)-(\w+)$/.exec(clave); const n = m && Number(Object.keys(NOMBRE_N).find(k => NOMBRE_N[k] === m[2])); return n && n < 8 ? `${m[1]}-${NOMBRE_N[n + 1]}` : null; }, 'base pentagonal → hexagonal', 'contar mal los lados de la base', 'miscounting the sides of the base'),
  'lados-de-menos': E(clave => { const m = /^(prisma|piramide)-(\w+)$/.exec(clave); const n = m && Number(Object.keys(NOMBRE_N).find(k => NOMBRE_N[k] === m[2])); return n && n > 3 ? `${m[1]}-${NOMBRE_N[n - 1]}` : null; }, 'base pentagonal → cuadrangular', 'contar mal los lados de la base', 'miscounting the sides of the base'),
  'cilindro-por-prisma': E(clave => ({ cilindro: 'prisma', cono: 'piramide', esfera: 'poliedro' }[clave] ?? null), 'cilindro → prisma', 'confundir un cuerpo redondo con un poliedro', 'mixing up a round solid and a polyhedron'),
  'dodecaedro-por-icosaedro': E(clave => ({ dodecaedro: 'icosaedro', icosaedro: 'dodecaedro' }[clave] ?? null), '12 pentágonos → icosaedro', 'confundir el dodecaedro y el icosaedro', 'mixing up the dodecahedron and the icosahedron'),
  'octaedro-por-tetraedro': E(clave => ({ octaedro: 'tetraedro', tetraedro: 'octaedro' }[clave] ?? null), '8 triángulos → tetraedro', 'confundir el tetraedro y el octaedro', 'mixing up the tetrahedron and the octahedron'),
  'cono-por-cilindro': E(clave => ({ cono: 'cilindro', cilindro: 'cono', 'tronco-cono': 'cono' }[clave] ?? null), 'el triángulo que gira da un cilindro', 'confundir el cuerpo que sale al girar', 'mixing up the solid made by turning'),
  'radio-por-altura': E(spec => { if (spec.figura !== 'rectangulo' && spec.figura !== 'triangulo-rectangulo') return null; const otro = { 'lado-vertical': 'lado-horizontal', 'lado-horizontal': 'lado-vertical', 'cateto-vertical': 'cateto-horizontal', 'cateto-horizontal': 'cateto-vertical' }[spec.eje]; return otro ? revolucion({ ...spec, eje: otro }) : null; }, 'girando sobre el otro lado: el radio y la altura cambiados', 'cambiar el radio por la altura', 'swapping the radius and the height'),
  // Vistas (CUE-07)
  'alzado-por-planta': E(entrada => ({ cual: 'alzado', clave: vistas(entrada).alzado.clave }), 'el alzado cuando piden la planta', 'dar otra vista', 'giving another view'),
  'planta-por-alzado': E(entrada => ({ cual: 'planta', clave: vistas(entrada).planta.clave }), 'la planta cuando piden el alzado', 'dar otra vista', 'giving another view'),
  'perfil-por-alzado': E(entrada => ({ cual: 'perfil', clave: vistas(entrada).perfil.clave }), 'el perfil cuando piden el alzado', 'dar otra vista', 'giving another view'),
  'perfil-reflejado': E(entrada => { if (!entrada?.alturas) return null; const A = entrada.alturas.map(f => [...f].reverse()); return { cual: 'perfil', clave: vistas({ alturas: A.map(f => f) }).perfil.clave, reflejo: true }; }, 'el perfil visto desde la derecha', 'mirar desde el otro lado', 'looking from the other side'),
});

function cambioMal(m, u, por) {
  const x = aMedida(m), r = cambiarUnidadVolumen(x, u);
  if (!UNIDADES_VOLUMEN[x.unidad] || !UNIDADES_VOLUMEN[u] || r.saltos === 0) return null;
  const f = F(por ** Math.abs(r.saltos));
  return nulo(new Medida(r.saltos > 0 ? mul(x.valor, f) : div(x.valor, f), u), r.resultado);
}

/** Lo que no es un error (y nunca distractor): otra forma de la misma respuesta. */
export const NO_ES_ERROR = Object.freeze({
  'litros-por-dm3': L('3 L y 3 dm³ son lo mismo', '3 L and 3 dm³ are the same'),
  'con-pi': L('36π cm³ y 113,04 cm³ (con π ≈ 3,14) son la misma respuesta', '36π cm³ and 113.04 cm³ (with π ≈ 3.14) are the same answer'),
  'pi-calculadora': L('con la tecla π de la calculadora sale 113,1 cm³: también vale', 'with the π key you get 113.1 cm³: that is right too'),
  'otra-unidad': L('dar el resultado en otra unidad de la misma magnitud', 'giving the answer in another unit of the same quantity'),
  'nombre-inclusivo': L('un cubo también es un prisma, un ortoedro y un poliedro regular', 'a cube is also a prism, a cuboid and a regular polyhedron'),
  'desarrollo-girado': L('un desarrollo girado o dado la vuelta es el mismo', 'a net turned round or flipped over is the same net'),
});

const claveDe = v => (v && typeof v === 'object' && 'clave' in v && !(v instanceof Medida) ? `v:${v.clave}` : v && typeof v === 'object' && 'cuerpo' in v && v.clave ? `r:${v.clave}:${JSON.stringify(v.cuerpo)}` : null);
const iguales = (a, b) => { const ka = claveDe(a), kb = claveDe(b); if (ka || kb) return ka === kb; return mismaMedida(a, b); };

/** [[id, …args], …] → [{ valor, error }] sin null, sin lo que valga lo mismo que la correcta y sin dos iguales. */
export function distractores(candidatos, correcta) {
  const salida = [];
  for (const [id, ...args] of candidatos) {
    const e = ERRORES_TIPICOS[id];
    exige(e, 'error', `error típico «${id}» desconocido`);
    const v = seguro(() => e.fn(...args));
    if (v === null || v === undefined) continue;
    if (iguales(v, correcta) || salida.some(s => iguales(s.valor, v))) continue;
    salida.push({ valor: v, error: id });
  }
  return salida;
}

// ─── Huella ────────────────────────────────────────────────────────────────────

export const huella = huellaFnv;
const norm = v => {
  if (v === null || v === undefined) return 'x';
  if (typeof v === 'number' || v instanceof Fraccion) return fx(v).toString();
  if (typeof v === 'string' && /^-?\d+(?:[.,]\d+)?$/.test(v.trim())) return fx(v).toString();   // '2,5' = 5/2
  if (typeof v === 'string' || typeof v === 'boolean') return String(v);
  if (v instanceof Medida) return `${v.valorBase()}:${familia(v.magnitud())}`;
  if (Array.isArray(v)) return `[${v.map(norm).join(',')}]`;
  return `{${Object.keys(v).sort().map(k => `${k}=${norm(v[k])}`).join('|')}}`;
};

/**
 * El caso normalizado por valor: el diámetro pasa a radio; en volumen, área total y diagonal, el ortoedro con sus
 * tres medidas ordenadas (el de 2 × 3 × 4 es el de 4 × 3 × 2); una red de celdas, por su clave (girada o reflejada,
 * la misma).
 */
export function normalizarCaso(tipo, datos) {
  const d = { ...datos };
  if (d.diametro !== undefined && d.radio === undefined) { d.radio = div(d.diametro, 2); delete d.diametro; }
  if (d.celdas) d.celdas = claveRed(d.celdas);
  if (d.tipo === 'ortoedro' || (d.largo !== undefined && d.ancho !== undefined && d.alto !== undefined)) {
    const m = [d.largo, d.ancho, d.alto].map(fx).sort((a, b) => cmp(a, b));
    if (/volumen|total|diagonal-ortoedro|capacidad/.test(tipo)) [d.largo, d.ancho, d.alto] = m;
    else [d.largo, d.ancho] = [d.largo, d.ancho].map(fx).sort((a, b) => cmp(a, b));
  }
  return `${tipo}|${norm(d)}`;
}
export const huellaCaso = (tipo, datos) => huella(normalizarCaso(tipo, datos));

// ─── Contextos ─────────────────────────────────────────────────────────────────
//
// Cada contexto: el cuerpo, la unidad, la lista de valores de cada medida (de ahí sale todo lo que puede sortear el
// generador) y la cota de lo que cabe, con su porqué. dentroDeCota la comprueba por otro camino que el generador:
// con Math.PI y el volumen en coma flotante. Además, generarDatos solo da casos con el volumen decimal exacto
// (con π ≈ 3,14) y con 2 cifras decimales como mucho (`maxCifras`): nunca un periódico, y nunca
// un «1.375» que en inglés no se sabe si son millares (proporcion.js lo rechaza).
//   lata            de 250 a 800 mL: un refresco tiene 330 mL; una lata de conserva grande, 750.
//   vaso            de 200 a 300 mL (ficha 45).
//   deposito        de agua de una casa o de riego: de 0,8 a 2 m de diámetro y de 1 a 2 m de alto; de 500 a 6500 L.
//   caja-zapatos    de 28 a 36 por 16 a 22 por 10 a 14 cm; de 4 a 11 L.
//   brick           el de leche: de 0,9 a 1,2 L (lleva 1 L y un poco de aire).
//   acuario         de casa: de 30 a 200 L.
//   piscina         municipal: de 25 o 50 m de largo, de 1,2 a 2 m de hondo; de 300 a 2500 m³ (ficha 45).
//   piscina-casa    particular: de 6 a 10 m de largo; de 20 a 80 m³.
//   cucurucho       de helado: de 60 a 160 mL.
//   balon           de los tamaños 3 a 5 (radio de 9 a 11 cm; el de fútbol, unos 11): de 3 a 6,5 L.
//   pelota-tenis    radio de 3 a 3,5 cm: de 100 a 200 cm³.
//   canica          radio de 0,6 a 1,5 cm (las gordas): de 0,5 a 15 cm³.
//   tienda          de campaña de 2 a 3 plazas: de 1,5 a 6 m³.
//   silo            cilindro con tejado cónico: de 2 a 4 m de radio, de 6 a 12 m de cilindro; de 70 a 650 m³.
//   cubito          de hielo, de 2 a 5 cm de arista (los grandes de cóctel, 5): de 8 a 125 cm³. Enteros: un
//                   decimal al cubo da tres cifras decimales.
//   caja-regalo     cúbica, de 10 a 30 cm de arista.
//   tubo            tubería de PVC de 5 a 6 cm de radio, de 0,4 a 1 cm de grueso y de 1 a 3 m de largo.
//   caja-mudanza    (diagonal) de 30 a 100 cm cada medida; la barra que se mete, de 60 a 150 cm.

const valores = (de, a, paso) => { const out = []; for (let x = fx(de); cmp(x, a) <= 0; x = add(x, paso)) out.push(x); return out; };
const CX = (id, tipo, unidad, medidas, cota, es, en, extra = {}) => Object.freeze({ id, tipo, unidad, medidas: Object.freeze(medidas), cota: Object.freeze(cota), es, en, ...extra });

export const CONTEXTOS = Object.freeze([
  CX('lata', 'cilindro', 'cm', { radio: valores(3, 4, '0,5'), altura: valores(10, 15, 1) }, { capacidad: [250, 800, 'mL'] },
    'Una lata de conserva tiene forma de cilindro de {radio} de radio y {altura} de alto.', 'A tin is a cylinder with a radius of {radio} and a height of {altura}.'),
  CX('vaso', 'cilindro', 'cm', { radio: valores(3, '3,5', '0,5'), altura: valores(7, 10, 1) }, { capacidad: [200, 300, 'mL'] },
    'Un vaso cilíndrico mide {radio} de radio y {altura} de alto por dentro.', 'A glass is a cylinder {radio} in radius and {altura} high on the inside.'),
  CX('deposito', 'cilindro', 'dm', { radio: valores(4, 10, 1), altura: valores(10, 20, 1) }, { capacidad: [500, 6500, 'L'] },
    'Un depósito de agua es un cilindro de {radio} de radio y {altura} de alto.', 'A water tank is a cylinder with a radius of {radio} and a height of {altura}.'),
  CX('caja-zapatos', 'ortoedro', 'cm', { largo: valores(28, 36, 2), ancho: valores(16, 22, 2), alto: valores(10, 14, 1) }, { capacidad: [4, 11, 'L'] },
    'Una caja de zapatos mide {largo} de largo, {ancho} de ancho y {alto} de alto.', 'A shoebox is {largo} long, {ancho} wide and {alto} high.'),
  CX('brick', 'ortoedro', 'cm', { largo: valores(6, 7, '0,5'), ancho: valores(9, 10, '0,5'), alto: valores(16, 20, '0,5') }, { capacidad: ['0,9', '1,2', 'L'] },
    'Un brick de leche mide {largo} por {ancho} de base y {alto} de alto.', 'A milk carton has a base of {largo} by {ancho} and is {alto} high.'),
  CX('acuario', 'ortoedro', 'cm', { largo: [40, 50, 60, 80, 100].map(x => F(x)), ancho: valores(25, 40, 5), alto: valores(30, 50, 5) }, { capacidad: [30, 200, 'L'] },
    'Un acuario mide {largo} de largo, {ancho} de ancho y {alto} de alto.', 'A fish tank is {largo} long, {ancho} wide and {alto} high.'),
  CX('piscina', 'ortoedro', 'm', { largo: [25, 50].map(x => F(x)), ancho: [10, '12,5', 15, 20, 25].map(fx), alto: ['1,2', '1,5', '1,8', 2].map(fx) }, { capacidad: [300, 2500, 'm³'] },
    'La piscina municipal mide {largo} de largo, {ancho} de ancho y {alto} de hondo.', 'The public pool is {largo} long, {ancho} wide and {alto} deep.'),
  CX('piscina-casa', 'ortoedro', 'm', { largo: valores(6, 10, 1), ancho: valores(3, 5, '0,5'), alto: ['1,2', '1,4', '1,5', '1,6'].map(fx) }, { capacidad: [20, 80, 'm³'] },
    'Una piscina de una casa mide {largo} de largo, {ancho} de ancho y {alto} de hondo.', 'A garden pool is {largo} long, {ancho} wide and {alto} deep.'),
  CX('cucurucho', 'cono', 'cm', { radio: valores('2,5', '3,5', '0,5'), altura: valores(9, 12, 1) }, { capacidad: [60, 160, 'mL'] },
    'Un cucurucho de helado es un cono de {radio} de radio y {altura} de altura.', 'An ice-cream cone has a radius of {radio} and a height of {altura}.'),
  CX('balon', 'esfera', 'cm', { radio: valores(9, 11, '0,5') }, { capacidad: [3, '6,5', 'L'] },
    'Un balón tiene {radio} de radio.', 'A ball has a radius of {radio}.'),
  CX('pelota-tenis', 'esfera', 'cm', { radio: ['3', '3,3', '3,5'].map(fx) }, { capacidad: [100, 200, 'cm³'] },
    'Una pelota de tenis tiene {radio} de radio.', 'A tennis ball has a radius of {radio}.'),
  CX('canica', 'esfera', 'cm', { radio: ['0,6', '0,75', '0,9', '1,2', '1,5'].map(fx) }, { capacidad: ['0,5', 15, 'cm³'] },
    'Una canica tiene {radio} de radio.', 'A marble has a radius of {radio}.'),
  CX('tienda', 'prisma-triangular', 'm', { base: ['1,5', 2, '2,5'].map(fx), alturaTriangulo: [1, '1,2', '1,5'].map(fx), largo: [2, '2,5', 3].map(fx) }, { capacidad: ['1,5', 6, 'm³'] },
    'Una tienda de campaña es un prisma triangular: el triángulo de delante mide {base} de base y {alturaTriangulo} de alto, y la tienda, {largo} de largo.', 'A tent is a triangular prism: the front triangle has a base of {base} and a height of {alturaTriangulo}, and the tent is {largo} long.'),
  CX('silo', 'compuesto', 'm', { radio: valores(2, 4, '0,5'), altura: valores(6, 12, 1), alturaTejado: [1, '1,5', 2, 3].map(fx) }, { capacidad: [70, 650, 'm³'] },
    'Un silo es un cilindro de {radio} de radio y {altura} de alto con un tejado en forma de cono de {alturaTejado} de altura.', 'A silo is a cylinder with a radius of {radio} and a height of {altura}, with a cone-shaped roof {alturaTejado} high.',
    { partes: d => [{ tipo: 'cilindro', radio: d.radio, altura: d.altura }, { tipo: 'cono', radio: d.radio, altura: d.alturaTejado }] }),
  CX('cubito', 'cubo', 'cm', { arista: valores(2, 5, 1) }, { capacidad: [8, 125, 'cm³'] }, 'Un cubito de hielo tiene {arista} de arista.', 'An ice cube has edges of {arista}.'),
  CX('caja-regalo', 'cubo', 'cm', { arista: valores(10, 30, 5) }, { capacidad: [1, 27, 'L'] }, 'Una caja de regalo es un cubo de {arista} de arista.', 'A gift box is a cube with edges of {arista}.'),
  CX('tubo', 'cilindro-hueco', 'cm', { radio: valores(5, 6, '0,5'), radioInterior: valores('4,5', '5,5', '0,5'), altura: [100, 150, 200, 300].map(x => F(x)) }, { grueso: ['0,4', 1, 'cm'] },
    'Un tubo de PVC mide {altura} de largo; su radio exterior es {radio} y el interior, {radioInterior}.', 'A plastic pipe is {altura} long; its outer radius is {radio} and its inner radius is {radioInterior}.'),
  CX('caja-mudanza', 'ortoedro', 'cm', { largo: valores(30, 100, 1), ancho: valores(30, 100, 1), alto: valores(30, 100, 1) }, { diagonal: [60, 150, 'cm'] },
    'Una caja de mudanza mide {largo} de largo, {ancho} de ancho y {alto} de alto.', 'A moving box is {largo} long, {ancho} wide and {alto} high.', { soloExactos: true }),
]);

export function contexto(id) {
  const c = CONTEXTOS.find(x => x.id === id);
  exige(c, 'contexto', `contexto desconocido «${id}»`);
  return c;
}

const datosACuerpo = (ctx, d) => cuerpo(ctx.partes ? { tipo: 'compuesto', unidad: ctx.unidad, partes: ctx.partes(d) } : { tipo: ctx.tipo, unidad: ctx.unidad, ...d });

/** El volumen en litros con Math.PI y el modelo (otro camino que volumen()). */
function litrosReal(ctx, d) {
  const f = k => flo(d[k]);
  const factor = flo(UNIDADES_VOLUMEN[`${ctx.unidad}³`].factor);
  let v;
  switch (ctx.tipo) {
    case 'cilindro': v = Math.PI * f('radio') ** 2 * f('altura'); break;
    case 'cono': v = (Math.PI * f('radio') ** 2 * f('altura')) / 3; break;
    case 'esfera': v = (4 / 3) * Math.PI * f('radio') ** 3; break;
    case 'ortoedro': v = f('largo') * f('ancho') * f('alto'); break;
    case 'cubo': v = f('arista') ** 3; break;
    case 'prisma-triangular': v = (f('base') * f('alturaTriangulo') / 2) * f('largo'); break;
    case 'compuesto': v = Math.PI * f('radio') ** 2 * (f('altura') + f('alturaTejado') / 3); break;
    case 'cilindro-hueco': v = Math.PI * (f('radio') ** 2 - f('radioInterior') ** 2) * f('altura'); break;
    default: v = NaN;
  }
  return v * factor;
}

/** ¿Respeta el caso la cota de su contexto? Calculado por otro camino (Math.PI, coma flotante). */
export function dentroDeCota(ctxOId, d) {
  const ctx = typeof ctxOId === 'string' ? contexto(ctxOId) : ctxOId;
  for (const [k, lista] of Object.entries(ctx.medidas)) {
    const x = flo(d[k]);
    if (!(x >= flo(lista[0]) - 1e-9 && x <= flo(lista[lista.length - 1]) + 1e-9)) return false;
  }
  const k = ctx.cota;
  if (k.capacidad) {
    const [a, b, u] = k.capacidad;
    const enU = litrosReal(ctx, d) / flo(infoU(u).factor);
    if (!(enU >= flo(a) && enU <= flo(b))) return false;
  }
  if (k.grueso) { const g = flo(d.radio) - flo(d.radioInterior); if (!(g >= flo(k.grueso[0]) - 1e-9 && g <= flo(k.grueso[1]) + 1e-9)) return false; }
  if (k.diagonal) {
    const D = Math.hypot(flo(d.largo), flo(d.ancho), flo(d.alto));
    if (!(D >= k.diagonal[0] && D <= k.diagonal[1])) return false;
  }
  return true;
}

/** Datos al azar dentro de la cota y con el volumen decimal exacto (y, en la caja de mudanza, con d y D enteras). */
export function generarDatos(ctxOId, rng, { intentos = 4000, maxCifras = 2 } = {}) {
  const ctx = typeof ctxOId === 'string' ? contexto(ctxOId) : ctxOId;
  if (ctx.soloExactos) {
    const lista = ORTOEDROS_EXACTOS.filter(([a, b, c]) => [a, b, c].every(x => x >= 30 && x <= 100) && dentroDeCota(ctx, { largo: a, ancho: b, alto: c }));
    exige(lista.length > 0, 'sin-datos', `«${ctx.id}»: no hay ortoedros exactos dentro de la cota`);
    const [a, b, c] = rng.elegir(lista);
    return { largo: F(a), ancho: F(b), alto: F(c) };
  }
  for (let i = 0; i < intentos; i++) {
    const d = Object.fromEntries(Object.entries(ctx.medidas).map(([k, lista]) => [k, rng.elegir(lista)]));
    if (!dentroDeCota(ctx, d)) continue;
    const c = seguro(() => datosACuerpo(ctx, d));
    if (!c) continue;
    const v = seguro(() => volumen(c));
    if (!v || !esDecimalExacto(v.exacto.aproximar()) || cifrasDecimales(v.exacto.aproximar()) > maxCifras) continue;
    return d;
  }
  throw new ErrorCuerpos('sin-datos', `«${ctx.id}»: no salen datos dentro de la cota`);
}

/** El cuerpo de unos datos de contexto. */
export const cuerpoDeContexto = (ctxOId, d) => datosACuerpo(typeof ctxOId === 'string' ? contexto(ctxOId) : ctxOId, d);

/** El enunciado con las medidas escritas (coma o punto según el idioma); `pregunta`, una frase { es, en } que se añade. */
export function enunciado(ctxOId, d, idioma = 'es', pregunta = null) {
  const ctx = typeof ctxOId === 'string' ? contexto(ctxOId) : ctxOId;
  const t = ctx[idioma].replace(/\{(\w+)\}/g, (_, k) => medidaATexto(new Medida(d[k], ctx.unidad), idioma));
  return pregunta ? `${t} ${pregunta[idioma] ?? pregunta}` : t;
}

// ─── Llenados (CUE-19) ─────────────────────────────────────────────────────────
//
//   banera     de 150 a 250 L con el grifo de la bañera, de 6 a 12 L/min (ficha 45): de 12 a 42 min.
//   cubo       de fregar, de 10 a 15 L, con un grifo de 6 a 12 L/min.
//   garrafa    de 5 a 8 L con un grifo de 6 a 12 L/min (menos de 2 min).
//   acuario    de 40 a 150 L con un grifo de 6 a 12 L/min.
//   hinchable  piscina hinchable de 1 a 5 m³ con una manguera de 15 a 25 L/min: de 40 min a 6 h.
//   deposito   de 500 a 2000 L con una manguera de 15 a 25 L/min.

const LL = (id, volumen, unidad, caudal, es, en) => Object.freeze({ id, volumen: Object.freeze(volumen), unidad, caudal: Object.freeze(caudal), es, en });
export const LLENADOS = Object.freeze([
  LL('banera', valores(150, 250, 10), 'L', [6, 12], 'Una bañera de {volumen} se llena con un grifo que echa {caudal}.', 'A bath holding {volumen} is filled from a tap that runs at {caudal}.'),
  LL('cubo', valores(10, 15, 1), 'L', [6, 12], 'Un cubo de {volumen} se llena con un grifo que echa {caudal}.', 'A {volumen} bucket is filled from a tap that runs at {caudal}.'),
  LL('garrafa', valores(5, 8, 1), 'L', [6, 12], 'Una garrafa de {volumen} se llena con un grifo que echa {caudal}.', 'A {volumen} water bottle is filled from a tap that runs at {caudal}.'),
  LL('acuario', valores(40, 150, 10), 'L', [6, 12], 'Un acuario de {volumen} se llena con un grifo que echa {caudal}.', 'A {volumen} fish tank is filled from a tap that runs at {caudal}.'),
  LL('hinchable', valores(1, 5, '0,5'), 'm³', [15, 25], 'Una piscina hinchable de {volumen} se llena con una manguera que echa {caudal}.', 'A paddling pool holding {volumen} is filled with a hose that runs at {caudal}.'),
  LL('deposito', valores(500, 2000, 100), 'L', [15, 25], 'Un depósito de {volumen} se llena con una manguera que echa {caudal}.', 'A {volumen} tank is filled with a hose that runs at {caudal}.'),
]);

/** ¿Es creíble? El volumen en su lista y el caudal en su intervalo (L/min). */
export function llenadoDentroDeCota(id, { volumen: vol, caudal }) {
  const ll = LLENADOS.find(x => x.id === id);
  exige(ll, 'llenado', `llenado desconocido «${id}»`);
  const V = aMedida(vol).enUnidad(ll.unidad).valor;
  return cmp(V, ll.volumen[0]) >= 0 && cmp(V, ll.volumen[ll.volumen.length - 1]) <= 0 && cmp(caudal, ll.caudal[0]) >= 0 && cmp(caudal, ll.caudal[1]) <= 0;
}

/** { volumen: Medida, caudal (L/min, entero), minutos (exacto, con una cifra decimal como mucho) }. */
export function generarLlenado(id, rng) {
  const ll = LLENADOS.find(x => x.id === id);
  exige(ll, 'llenado', `llenado desconocido «${id}»`);
  for (let i = 0; i < 2000; i++) {
    const vol = new Medida(rng.elegir(ll.volumen), ll.unidad), q = rng.entero(ll.caudal[0], ll.caudal[1]);
    const t = tiempoDeLlenado(vol, q).minutos;
    if (cifrasDecimales(t) !== null && cifrasDecimales(t) <= 1) return { volumen: vol, caudal: F(q), minutos: t };
  }
  throw new ErrorCuerpos('sin-datos', `llenado «${id}»: sin datos exactos`);
}

export function enunciadoLlenado(id, d, idioma = 'es', pregunta = null) {
  const ll = LLENADOS.find(x => x.id === id);
  const t = ll[idioma].replace('{volumen}', medidaATexto(d.volumen, idioma)).replace('{caudal}', `${numeroATexto(fx(d.caudal), idioma)}${NBSP}L/min`);
  return pregunta ? `${t} ${pregunta[idioma] ?? pregunta}` : t;
}

// ─── Estimaciones (CUE-21) ─────────────────────────────────────────────────────

const ES_ = (id, es, en, valor, unidad, rango, escala = 'capacidad') => Object.freeze({ id, objeto: L(es, en), valor: new Medida(fx(valor), unidad), rango: Object.freeze([new Medida(fx(rango[0]), unidad), new Medida(fx(rango[1]), unidad)]), escala });
export const ESTIMACIONES = Object.freeze([
  ES_('cucharada', 'una cucharada de jarabe', 'a spoonful of medicine', 5, 'mL', [3, 15]),
  ES_('vaso', 'un vaso de agua', 'a glass of water', 250, 'mL', [150, 400]),
  ES_('lata', 'una lata de refresco', 'a can of fizzy drink', 330, 'mL', [250, 500]),
  ES_('botella', 'una botella de agua grande', 'a large bottle of water', '1,5', 'L', ['0,75', 2]),
  ES_('cubo-fregar', 'un cubo de fregar', 'a mop bucket', 10, 'L', [6, 16]),
  ES_('banera', 'una bañera llena', 'a full bath', 200, 'L', [120, 300]),
  ES_('deposito-coche', 'el depósito de gasolina de un coche', 'a car’s fuel tank', 50, 'L', [35, 80]),
  ES_('piscina', 'una piscina municipal', 'a public swimming pool', 1000, 'm³', [300, 2500]),
  ES_('nevera', 'el interior de una nevera', 'the inside of a fridge', 300, 'L', [150, 500], 'volumen'),
  ES_('aula', 'el aire de un aula', 'the air in a classroom', 150, 'm³', [80, 300], 'volumen'),
  ES_('dado', 'un dado de parchís', 'a dice', 2, 'cm³', ['0,5', 8], 'volumen'),
  ES_('caja-zapatos', 'una caja de zapatos', 'a shoebox', 7, 'dm³', [3, 12], 'volumen'),
  ES_('cubito', 'un cubito de hielo', 'an ice cube', 10, 'cm³', [4, 30], 'volumen'),
  ES_('gota', 'una gota de agua', 'a drop of water', '0,05', 'mL', ['0,02', '0,1']),
  ES_('cisterna', 'un camión cisterna', 'a tanker lorry', 30, 'm³', [10, 45], 'volumen'),
]);

/** En la unidad que lo deja más legible: mL, L o m³ (capacidad) / cm³, dm³ o m³ (volumen). */
function unidadLegible(m, escala) {
  const litros = flo(m.valorBase());
  if (escala === 'capacidad') return litros < 1 ? 'mL' : litros < 10000 ? 'L' : 'm³';
  return litros < 1 ? 'cm³' : litros < 1000 ? 'dm³' : 'm³';
}

/**
 * Cuatro estimaciones de un objeto: la creíble (su valor típico) y tres de otros órdenes de magnitud (×10ᵏ con k
 * distintos, de −3 a 3), todas fuera del rango creíble y escritas en una unidad legible. → { correcta, opciones }.
 */
export function opcionesEstimacion(id, rng) {
  const e = ESTIMACIONES.find(x => x.id === id);
  exige(e, 'estimacion', `estimación desconocida «${id}»`);
  const fuera = m => cmp(m.valorBase(), e.rango[0].valorBase()) < 0 || cmp(m.valorBase(), e.rango[1].valorBase()) > 0;
  const ks = rng.barajar([-3, -2, -1, 1, 2, 3]).filter(k => fuera(new Medida(mul(e.valor.valor, F(10 ** Math.max(k, 0), 10 ** Math.max(-k, 0))), e.valor.unidad)));
  exige(ks.length >= 3, 'estimacion', 'no hay tres órdenes de magnitud fuera del rango');
  const legible = m => m.enUnidad(unidadLegible(m, e.escala));
  const mal = ks.slice(0, 3).map(k => legible(new Medida(mul(e.valor.valor, F(10 ** Math.max(k, 0), 10 ** Math.max(-k, 0))), e.valor.unidad)));
  const correcta = e.valor;
  return { correcta, opciones: rng.barajar([correcta, ...mal]), objeto: e.objeto };
}

// ─── ¿Qué se mide? (CUE-20) ────────────────────────────────────────────────────

export const MAGNITUDES = Object.freeze({ longitud: L('longitud', 'length'), superficie: L('superficie', 'area'), volumen: L('volumen', 'volume'), capacidad: L('capacidad', 'capacity'), masa: L('masa', 'mass') });
export const UNIDADES_DE_MAGNITUD = Object.freeze({ longitud: ['mm', 'cm', 'm', 'km'], superficie: ['cm²', 'm²', 'ha', 'km²'], volumen: ['cm³', 'dm³', 'm³'], capacidad: ['mL', 'cL', 'L', 'hL'], masa: ['g', 'kg', 't'] });

const SM = (id, es, en, validas, unidad) => Object.freeze({ id, texto: L(es, en), validas: Object.freeze(validas), unidad });
/** Situaciones con las magnitudes que valen (todas: «el agua que cabe» es capacidad y también volumen). */
export const SITUACIONES_MEDIDA = Object.freeze([
  SM('botella', 'el agua que cabe en una botella', 'the water a bottle holds', ['capacidad', 'volumen'], 'L'),
  SM('carton', 'la leche que cabe en un cartón', 'the milk a carton holds', ['capacidad', 'volumen'], 'L'),
  SM('ducha', 'el agua que se gasta en una ducha', 'the water used in a shower', ['capacidad', 'volumen'], 'L'),
  SM('hoyo', 'la tierra que se saca al cavar un hoyo', 'the soil dug out of a hole', ['volumen'], 'm³'),
  SM('caja', 'el espacio que ocupa una caja en el maletero', 'the space a box takes up in the boot', ['volumen'], 'dm³'),
  SM('pasillo', 'lo largo que es un pasillo', 'how long a corridor is', ['longitud'], 'm'),
  SM('puerta', 'la altura de una puerta', 'the height of a door', ['longitud'], 'm'),
  SM('pueblos', 'la distancia entre dos pueblos', 'the distance between two towns', ['longitud'], 'km'),
  SM('valla', 'la valla que rodea un huerto', 'the fence round a vegetable patch', ['longitud'], 'm'),
  SM('pared', 'el trozo de pared que hay que pintar', 'the part of a wall that needs painting', ['superficie'], 'm²'),
  SM('regalo', 'el papel para envolver un regalo', 'the paper to wrap a present', ['superficie'], 'cm²'),
  SM('cesped', 'el césped de un campo de fútbol', 'the grass on a football pitch', ['superficie'], 'm²'),
  SM('sandia', 'lo que pesa una sandía', 'how heavy a watermelon is', ['masa'], 'kg'),
  SM('camion', 'la carga que lleva un camión', 'the load a lorry carries', ['masa'], 't'),
  SM('carta', 'lo que pesa una carta', 'how heavy a letter is', ['masa'], 'g'),
]);

export const NOMBRES = Object.freeze(['Nora', 'Iker', 'Bruno', 'Vera', 'Teo', 'Alma', 'Gael', 'Irene', 'Marco', 'Olga', 'Hugo', 'Elsa', 'Rita', 'Leo', 'Maya', 'Óscar']);

/** El tamaño en píxeles de los rótulos de una figura dentro de un contenedor de `anchoPx` (375 por defecto). */
export function letraPx(fig, anchoPx = 375) {
  const max = Number(/max-width:(\d+)px/.exec(fig.svg)?.[1] ?? anchoPx);
  return (LETRA * Math.min(anchoPx, max)) / fig.viewBox[2];
}
