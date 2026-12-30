// Gráficas para las prácticas de 2.º (reparto P2E, tarea 09): el plano cartesiano en SVG generado desde los datos
// del ítem, las funciones con sus lecturas exactas (valor, cortes, dominio y recorrido, crecimiento, máximos y
// mínimos, continuidad), las rectas y las parábolas, los movimientos con coordenadas, la interacción (tocar un
// cruce de la cuadrícula, un tramo del eje o arrastrar un punto, también con el teclado), los errores típicos (de
// donde salen los distractores), la huella de un caso y el banco de contextos de gráficas con la cota de cada uno.
// La usan `2e-sistema-grafico`, `2e-coordenadas`, `2e-lee-la-grafica`, `2e-crecimiento`, `2e-funcion-lineal`,
// `2e-rectas-y-modelos`, `2e-parabolas` y `2e-movimientos`. Probado en `tests/practicas-graficas.test.js`.
//
// Puro, como `geometria.js`: sin DOM ni red (las figuras se devuelven como cadena SVG). La única excepción es
// `activarPlano`, al final, que recibe el <svg> ya pintado y le pone el toque y el teclado; no se llama al importar
// y todo lo que decide (qué cruce, qué tramo, adónde va el cursor) está en funciones puras probadas aparte.
// Dos capas que no se mezclan, como en `geometria.js`: LOS DATOS (enteros o `Fraccion`), con los que se calcula y se
// compara todo, y EL DIBUJO (coma flotante), que solo sirve para pintar.
//
// ─── Números, pares e intervalos ───────────────────────────────────────────────
//
//   exacto(x) (el de geometria.js: entero, Fraccion, '2,5', '3/4', 2.5). numeroTexto(x, idioma) → '−2,5' / '−2.5'.
//   parATexto([x, y], idioma) → '(2, −3)'; en español, si una coordenada lleva coma decimal, con punto y coma:
//   '(2,5; −3)'. leerPar('(2, −3)') → [2, −3] exactos, o null (acepta sin paréntesis, con ; y con −, - o –).
//   intervalo(de, a, { cerradoDe, cerradoA }) → { de, a, cerradoDe, cerradoA }; intervaloATexto(i, idioma) →
//   '[0, 3)' ('[1,5; 3)' con coma decimal); unirIntervalos(lista) (une los que se tocan por un extremo cerrado);
//   mismosIntervalos(a, b); claveIntervalos(lista).
//
// ─── Funciones (exactas) ───────────────────────────────────────────────────────
//
//   Una función es un objeto: { tipo: 'recta', m, n } (y = mx + n), { tipo: 'parabola', a, b, c } (y = ax² + bx + c),
//   { tipo: 'inversa', k } (y = k/x) o una gráfica a trozos (abajo). Para «¿es función?», también relaciones que no
//   lo son: { tipo: 'vertical', x }, { tipo: 'circunferencia', centro, radio }, { tipo: 'curva', puntos }.
//   recta(m, n), rectaPorDosPuntos(p, q) (vertical si x1 = x2), rectaDeEcuacion(a, b, c) (ax + by = c),
//   pendiente(p, q) (null si es vertical), parabola(a, b, c), inversa(k).
//   valor(f, x) → Fraccion o null (fuera del dominio); tablaDeValores(f, xs) → [[x, y]…].
//   tipoDeFuncion(f) → 'constante' | 'directa' | 'afin' | 'cuadratica' | 'inversa' | 'trozos'; NOMBRES_TIPO[t] = { es, en }.
//     OJO (regla de oro): en español, «lineal» es y = mx en unos libros y también y = mx + n en otros; en inglés,
//     «linear» es y = mx + c. Por eso las claves son 'directa' y 'afin', y nunca deben ir «lineal» y «afín» como
//     opciones distintas de una misma pregunta.
//   corteDeRectas(r1, r2) → { tipo: 'secantes', punto } | { tipo: 'paralelas' } | { tipo: 'coincidentes' }
//   (también con verticales). vertice(p), ejeDeSimetria(p) (la x del eje), abertura(p) → 'arriba' | 'abajo'
//   (mínimo o máximo). cortesConEjes(f) → { x: [..] | null (no se leen: irracionales), y: Fraccion | null }.
//   esFuncion(rel) (una curva lo es si sus x van siempre hacia delante); esFuncionTabla([[x, y]…]).
//   rectaATexto(r, idioma) → 'y = 2x − 3', 'y = −x', 'y = 4', 'y = x/2 + 1', 'y = −5x/2 + 3' (los coeficientes no
//   enteros, en fracción y como los escribe `polinomios.js`: 0,5x también vale, pero la app escribe una sola
//   forma), 'x = 3'; parabolaATexto(p).
//
// ─── Gráficas a trozos (lo que se lee en contexto) ─────────────────────────────
//
//   trozos([{ de: [x0, y0], a: [x1, y1], abiertoDe, abiertoA }…]) valida (tramos ordenados, sin tramos verticales,
//   que sea función: en una x, un solo valor) y devuelve { tipo: 'trozos', tramos } con los números exactos.
//   poligonal([[x, y]…]) (continua, extremos cerrados). Lecturas, todas exactas:
//   valorEn(g, x) (null fuera del dominio o en un extremo abierto) · dondeVale(g, y) → { puntos, intervalos }
//   (las x en las que vale y; un tramo horizontal da un intervalo) · dominio(g), recorrido(g) → listas de intervalos
//   · cortes(g) → { x: { puntos, intervalos }, y } · monotonia(g) → { crece, decrece, constante } (intervalos
//   abiertos, como en clase; dos tramos seguidos que crecen y se tocan, uno solo) · extremos(g) → { maximos,
//   minimos } relativos (cambio de crecer a decrecer en un punto de la gráfica; un tramo constante en medio no
//   cuenta: el generador los evita) y { maximoAbsoluto, minimoAbsoluto } → { valor, en: [x…], intervalos } o null si
//   no se alcanza · esContinua(g) (sin levantar el lápiz) · pendientes(g) (la de cada tramo: la velocidad en contexto).
//   esLegible(g) → true si todo lo que se pregunta se lee sin dudar: sin mesetas en un máximo o un mínimo.
//
// ─── Movimientos con coordenadas (GEO-24 a 26; giros con centro en el origen) ──
//
//   trasladarPunto(p, [a, b]), simetrico(p, 'x' | 'y' | 'origen') (respecto del eje X, del eje Y o del origen),
//   girarEnOrigen(p, 90 | 180 | 270, 'horario' | 'antihorario'); con una lista de puntos, cada uno.
//   movimientosQueLlevan(original, imagen) → TODAS las descripciones que valen, con los vértices homólogos en el
//   mismo orden: [{ tipo: 'traslacion', vector }, { tipo: 'simetria', eje: 'x' | 'y' }, { tipo: 'simetria',
//   centro: 'origen' }, { tipo: 'giro', angulo, sentido }]. OJO (regla de oro): la simetría respecto del origen ES el
//   giro de 180°, y un giro de 270° en un sentido es el de 90° en el otro: salen las dos y las dos valen.
//   ordenDeGiro(fig) (1, 2 o 4 en la cuadrícula; n en { regular: n }); ejesDeSimetria, el de geometria.js.
//
// ─── El plano (SVG) ────────────────────────────────────────────────────────────
//
//   plano({ x: { min, max, paso, cada, nombre, unidad }, y: { … }, elementos: [...], cuadricula, idioma, alt,
//           oculto, anchoMax, descripcion })
//   → { svg, alt, alts, datos, puntos, rotulos, viewBox, marco }
//   Ejes con su escala (un número cada `cada` pasos; si no se dice, el menor que no se monta), su nombre y su unidad
//   («Tiempo (min)»; sin nombre, «x» e «y»), cuadrícula de un cuadro por paso, flechas en el lado positivo, el 0 una
//   vez en el origen. Como mucho MAX_CELDAS (16 × 12) cuadros. Rótulos de LETRA (14) unidades del viewBox, que con el
//   viewBox de 400 de ancho como mucho son 12 px o más a 375 px (el test lo mide con `letraPx`). `alt`: describe los
//   ejes y lo que hay (cuántos puntos, rectas, tramos) y nunca la respuesta; con `oculto: ['…']` lanza si el texto
//   alternativo dice alguna de esas cadenas; con `alt: { es, en }` se pone otro.
//   Elementos (todos exactos; lo que se sale del plano lanza, salvo rectas y curvas, que se recortan):
//     { tipo: 'punto', x, y, letra, rotulo: true ('(x, y)') | texto, abierto, estilo, libre }  (en un cruce salvo libre)
//     { tipo: 'segmento', de, a, estilo }        { tipo: 'vector', de, a }
//     { tipo: 'recta', m, n | funcion, rotulo: true (la ecuación) | 'r', estilo, color }   también { tipo: 'vertical', x }
//     { tipo: 'parabola', a, b, c, rotulo } · { tipo: 'inversa', k } · { tipo: 'circunferencia', centro, radio }
//     { tipo: 'curva', puntos } (una relación cualquiera, en cruces) · { tipo: 'trozos', grafica | tramos, estilo }
//       (puntos llenos en los extremos cerrados y huecos en los abiertos; sus vértices, en cruces salvo libre)
//     { tipo: 'poligono', vertices, letras, estilo: 'figura' | 'imagen', relleno }
//     { tipo: 'intervalo', eje: 'x' | 'y', de, a, cerradoDe, cerradoA }  (resaltado sobre el eje)
//   Estilos de línea: 'figura' (negro), 'segunda' (azul, a trazos: la segunda recta de un sistema, que se distingue
//   también sin color), 'imagen' (a trazos), 'resaltado', 'aux'.
//   `puntos`: en coordenadas del viewBox, los de los puntos con letra (por su letra), los vértices de los trozos
//   (`t<k>-0`, `t<k>-1`) y de los polígonos (`p<k>-<i>`). `marco`: lo que necesita la interacción.
//
// ─── Interacción (puro) ────────────────────────────────────────────────────────
//
//   aSvg(marco, [x, y]) → [px, py]; deSvg(marco, [px, py], { restringir: 'x' | 'y', fijo }) → el cruce exacto más
//   cercano (dentro del plano). moverCursor(marco, p, tecla) (flechas: un paso; Home: el origen o la esquina).
//   ZONA_MIN = 44 (px). pxPorUnidad(marco, anchoPx), celdaPx(marco, anchoPx = ANCHO_375): un cuadro en píxeles.
//   Con cuadros de menos de 44 px un dedo puede caer en el cruce de al lado: por eso tocar pone el CURSOR en el
//   cruce más cercano (se ve dónde ha caído y se corrige arrastrando o con las flechas) y la respuesta se da con el
//   botón o con Enter; `confirmarAlTocar(marco)` dice si se puede dar por respondido al tocar (cuadros de 44 px).
//   tramosDelEje(marco, cortes, eje) → [{ de, a, zona: { x, y, w, h } }] (franja de 44 px de alto a 375 px pegada al
//   eje); tramoEn(marco, tramos, [px, py]) → índice o −1. alternar(seleccion, i); ponerPunto(lista, p, max) (tocar
//   un punto puesto lo quita; con `max` puestos, el nuevo sustituye al último).
//   activarPlano(svg, marco, { modo: 'punto' | 'puntos' | 'tramos', max, tramos, alCambiar, alElegir, idioma })
//   → { obtener, poner, bloquear, marcar, destruir } (DOM; tocar, arrastrar, flechas, Enter y espacio).
//
// ─── Errores típicos, distractores, huella y contextos ─────────────────────────
//
//   ERRORES_TIPICOS[id] = { fn, ejemplo, nombre: { es, en } } (el id vale como `error` de api.responder). `fn` da
//   la respuesta equivocada (un número, un par, una recta, una lista de intervalos) o null si da lo mismo que la
//   buena o no se aplica. distractores([[id, …args], …], correcta) → [{ valor, error }] sin null, sin lo que valga
//   lo mismo que la correcta (por valor: 1/2 = 0,5; los pares por coordenadas; las rectas por m y n) y sin dos iguales.
//   mismoValor(a, b), claveValor(v). huella(s) (FNV-1a), huellaCaso(tipo, datos) (normalizada por valor).
//   CONTEXTOS (cada uno con su cota escrita y comprobada por el test), contexto(id), generarGrafica(ctx, rng) →
//   { contexto, grafica, funcion?, ejes }, generarCarrera(ctx, rng) (dos gráficas en los mismos ejes: «¿quién fue más
//   rápido?»), dentroDeCota(ctx, caso) (por otro camino que el generador), puntosLegibles(caso) (los puntos de la
//   gráfica que caen en un cruce: solo esos se preguntan), enunciadoGrafica(ctx, caso, idioma), ejesDe(ctx, caso,
//   idioma) (lo que se pasa a `plano`), NOMBRES (inventados).

import { Fraccion, comparar } from './fracciones.js';
import { exacto, raizExacta, ejesDeSimetria, NOMBRES } from './geometria.js';
import { numeroATexto, huella as huellaFnv, NBSP } from './proporcion.js';

export { exacto, ejesDeSimetria, NOMBRES };

export class ErrorGraficas extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.name = 'ErrorGraficas';
    this.codigo = codigo;
  }
}
const exige = (cond, codigo, mensaje) => { if (!cond) throw new ErrorGraficas(codigo, mensaje); };

// ─── Números exactos ───────────────────────────────────────────────────────────

const F = (n, d = 1) => new Fraccion(n, d).simplificar();
const CERO = F(0), UNO = F(1);
const Q = x => (x instanceof Fraccion ? x.simplificar() : exacto(x));
const S = x => x.simplificar();
const cmp = (a, b) => comparar(Q(a), Q(b));
const igual = (a, b) => cmp(a, b) === 0;
const signo = x => cmp(x, CERO);
const minQ = (...l) => l.reduce((a, b) => (cmp(a, b) <= 0 ? a : b));
const maxQ = (...l) => l.reduce((a, b) => (cmp(a, b) >= 0 ? a : b));
const P = p => [Q(p[0]), Q(p[1])];
const mismoPunto = (p, q) => igual(p[0], q[0]) && igual(p[1], q[1]);
const esMultiplo = (x, paso) => S(Q(x).dividir(Q(paso))).esEntera();

/** Un número exacto como texto: coma en español, punto en inglés, menos U+2212; si no es decimal exacto, fracción. */
export const numeroTexto = (x, idioma = 'es') => numeroATexto(Q(x), idioma);
const llevaComa = (xs, idioma) => idioma === 'es' && xs.some(x => numeroTexto(x, 'es').includes(','));

/** '(2, −3)'; en español con coma decimal, '(2,5; −3)'. */
export function parATexto(p, idioma = 'es') {
  const sep = llevaComa(p, idioma) ? '; ' : ', ';
  return `(${numeroTexto(p[0], idioma)}${sep}${numeroTexto(p[1], idioma)})`;
}

const numeroLeido = t => {
  const s = t.trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  if (!/^-?\d+([.,]\d+)?(\/\d+)?$/.test(s)) return null;
  try {
    const neg = s.startsWith('-');
    const v = exacto(neg ? s.slice(1) : s);
    return neg ? S(v.opuesta()) : v;
  } catch { return null; }
};

/** Lo que teclea el alumno como par de coordenadas: '(2, −3)', '2,-3', '(2,5; 3)'. null si no se entiende. */
export function leerPar(texto) {
  if (typeof texto !== 'string') return null;
  let s = texto.trim();
  const m = /^\((.*)\)$/.exec(s);
  if (m) s = m[1];
  let partes;
  if (s.includes(';')) partes = s.split(';');
  else if ((s.match(/,\s+/g) ?? []).length === 1) partes = s.split(/,\s+/);   // '2,5, 3': la coma con espacio separa
  else {
    const comas = (s.match(/,/g) ?? []).length;
    if (comas === 1) partes = s.split(',');
    else if (comas === 0) partes = s.trim().split(/\s+/);
    else return null;   // '2,5,3' es ambiguo
  }
  if (partes.length !== 2) return null;
  const x = numeroLeido(partes[0]), y = numeroLeido(partes[1]);
  return x && y ? [x, y] : null;
}

// ─── Intervalos ────────────────────────────────────────────────────────────────

export const intervalo = (de, a, { cerradoDe = true, cerradoA = true } = {}) => {
  const i = { de: Q(de), a: Q(a), cerradoDe, cerradoA };
  exige(cmp(i.de, i.a) < 0 || (igual(i.de, i.a) && cerradoDe && cerradoA), 'intervalo', `intervalo vacío de ${i.de} a ${i.a}`);
  return i;
};

export function intervaloATexto(i, idioma = 'es') {
  const sep = llevaComa([i.de, i.a], idioma) ? '; ' : ', ';
  if (igual(i.de, i.a)) return `{${numeroTexto(i.de, idioma)}}`;
  return `${i.cerradoDe ? '[' : '('}${numeroTexto(i.de, idioma)}${sep}${numeroTexto(i.a, idioma)}${i.cerradoA ? ']' : ')'}`;
}
export const intervalosATexto = (lista, idioma = 'es') => (lista.length ? lista.map(i => intervaloATexto(i, idioma)).join(' ∪ ') : '∅');

/** Ordena y une los intervalos que se solapan o se tocan por un extremo que pertenece a alguno de los dos. */
export function unirIntervalos(lista) {
  const l = lista.map(i => ({ ...i })).sort((p, q) => cmp(p.de, q.de) || (p.cerradoDe === q.cerradoDe ? 0 : p.cerradoDe ? -1 : 1));
  const salida = [];
  for (const i of l) {
    const u = salida[salida.length - 1];
    const c = u ? cmp(i.de, u.a) : 1;
    if (u && (c < 0 || (c === 0 && (u.cerradoA || i.cerradoDe)))) {
      const d = cmp(i.a, u.a);
      if (d > 0) { u.a = i.a; u.cerradoA = i.cerradoA; } else if (d === 0) u.cerradoA = u.cerradoA || i.cerradoA;
      if (igual(i.de, u.de)) u.cerradoDe = u.cerradoDe || i.cerradoDe;
    } else salida.push(i);
  }
  return salida;
}
export const claveIntervalos = lista => unirIntervalos(lista).map(i => `${i.cerradoDe ? '[' : '('}${i.de.clave()},${i.a.clave()}${i.cerradoA ? ']' : ')'}`).join('∪');
export const mismosIntervalos = (a, b) => claveIntervalos(a) === claveIntervalos(b);

// ─── Funciones ─────────────────────────────────────────────────────────────────

export const recta = (m, n) => Object.freeze({ tipo: 'recta', m: Q(m), n: Q(n) });
export const parabola = (a, b, c) => { exige(signo(a) !== 0, 'parabola', 'una parábola necesita a ≠ 0'); return Object.freeze({ tipo: 'parabola', a: Q(a), b: Q(b), c: Q(c) }); };
export const inversa = k => { exige(signo(k) !== 0, 'inversa', 'y = k/x necesita k ≠ 0'); return Object.freeze({ tipo: 'inversa', k: Q(k) }); };

/** La pendiente de la recta que pasa por p y q (null si es vertical). */
export function pendiente(p, q) {
  const [a, b] = [P(p), P(q)];
  exige(!mismoPunto(a, b), 'mismo-punto', 'dos puntos iguales no fijan una recta');
  if (igual(a[0], b[0])) return null;
  return S(b[1].restar(a[1]).dividir(b[0].restar(a[0])));
}
export function rectaPorDosPuntos(p, q) {
  const m = pendiente(p, q);
  const a = P(p);
  if (m === null) return Object.freeze({ tipo: 'vertical', x: a[0] });
  return recta(m, S(a[1].restar(m.multiplicar(a[0]))));
}
/** ax + by = c como recta (vertical si b = 0). */
export function rectaDeEcuacion(a, b, c) {
  const [A, B, C] = [Q(a), Q(b), Q(c)];
  exige(signo(A) !== 0 || signo(B) !== 0, 'ecuacion', '0x + 0y = c no es una recta');
  if (signo(B) === 0) return Object.freeze({ tipo: 'vertical', x: S(C.dividir(A)) });
  return recta(S(A.opuesta().dividir(B)), S(C.dividir(B)));
}

export function valor(f, x) {
  const X = Q(x);
  switch (f.tipo) {
    case 'recta': return S(f.m.multiplicar(X).sumar(f.n));
    case 'parabola': return S(f.a.multiplicar(X).multiplicar(X).sumar(f.b.multiplicar(X)).sumar(f.c));
    case 'inversa': return signo(X) === 0 ? null : S(f.k.dividir(X));
    case 'trozos': return valorEn(f, X);
    default: throw new ErrorGraficas('no-es-funcion', `«${f.tipo}» no es una función`);
  }
}
export const tablaDeValores = (f, xs) => xs.map(x => [Q(x), valor(f, x)]);

export const NOMBRES_TIPO = Object.freeze({
  constante: { es: 'constante', en: 'constant' },
  directa: { es: 'de proporcionalidad directa', en: 'direct proportion' },
  afin: { es: 'afín', en: 'linear (y = mx + c)' },
  cuadratica: { es: 'cuadrática', en: 'quadratic' },
  inversa: { es: 'de proporcionalidad inversa', en: 'inverse proportion' },
  trozos: { es: 'a trozos', en: 'piecewise' },
});
export function tipoDeFuncion(f) {
  if (f.tipo === 'recta') return signo(f.m) === 0 ? 'constante' : signo(f.n) === 0 ? 'directa' : 'afin';
  if (f.tipo === 'parabola') return 'cuadratica';
  if (f.tipo === 'inversa') return 'inversa';
  if (f.tipo === 'trozos') return 'trozos';
  return null;
}

const comoRecta = r => (r.tipo === 'vertical' || r.tipo === 'recta' ? r : exige(false, 'no-es-recta', 'no es una recta'));
/** El punto de corte de dos rectas, o si son paralelas o coincidentes. */
export function corteDeRectas(r1, r2) {
  const [a, b] = [comoRecta(r1), comoRecta(r2)];
  if (a.tipo === 'vertical' && b.tipo === 'vertical') return igual(a.x, b.x) ? { tipo: 'coincidentes' } : { tipo: 'paralelas' };
  if (a.tipo === 'vertical' || b.tipo === 'vertical') {
    const [v, r] = a.tipo === 'vertical' ? [a, b] : [b, a];
    return { tipo: 'secantes', punto: [v.x, valor(r, v.x)] };
  }
  if (igual(a.m, b.m)) return igual(a.n, b.n) ? { tipo: 'coincidentes' } : { tipo: 'paralelas' };
  const x = S(b.n.restar(a.n).dividir(a.m.restar(b.m)));
  return { tipo: 'secantes', punto: [x, valor(a, x)] };
}

export const ejeDeSimetria = p => S(p.b.opuesta().dividir(p.a.multiplicar(2)));
export const vertice = p => { const h = ejeDeSimetria(p); return [h, valor(p, h)]; };
export const abertura = p => (signo(p.a) > 0 ? 'arriba' : 'abajo');

/** Cortes con los ejes: { x: lista exacta (null si son irracionales), y: el valor en 0 o null }. */
export function cortesConEjes(f) {
  if (f.tipo === 'trozos') { const c = cortes(f); return { x: c.x.intervalos.length ? null : c.x.puntos, y: c.y }; }
  const y = valor(f, 0);
  if (f.tipo === 'recta') return { x: signo(f.m) === 0 ? (signo(f.n) === 0 ? null : []) : [S(f.n.opuesta().dividir(f.m))], y };
  if (f.tipo === 'inversa') return { x: [], y: null };
  if (f.tipo === 'parabola') {
    const D = S(f.b.multiplicar(f.b).restar(f.a.multiplicar(f.c).multiplicar(4)));
    if (signo(D) < 0) return { x: [], y };
    const r = raizExacta(D);
    if (r === null) return { x: null, y };
    const dosA = f.a.multiplicar(2);
    const xs = [S(f.b.opuesta().restar(r).dividir(dosA)), S(f.b.opuesta().sumar(r).dividir(dosA))].sort(cmp);
    return { x: signo(D) === 0 ? [xs[0]] : xs, y };
  }
  throw new ErrorGraficas('no-es-funcion', `«${f.tipo}» no es una función`);
}

/** ¿Es una función? (a cada x, un solo y). Las relaciones de dibujo: vertical, circunferencia y curva. */
export function esFuncion(rel) {
  if (['recta', 'parabola', 'inversa', 'trozos'].includes(rel.tipo)) return true;
  if (rel.tipo === 'vertical' || rel.tipo === 'circunferencia') return false;
  if (rel.tipo === 'curva') {
    const ps = rel.puntos.map(P);
    const s = signo(ps[1][0].restar(ps[0][0]));
    if (s === 0) return false;
    for (let i = 1; i < ps.length; i++) if (signo(ps[i][0].restar(ps[i - 1][0])) !== s) return false;
    return true;
  }
  throw new ErrorGraficas('relacion', `relación «${rel.tipo}» desconocida`);
}
/** Una tabla es de una función si ninguna x sale dos veces con distinto y. */
export function esFuncionTabla(pares) {
  const visto = new Map();
  for (const [x, y] of pares.map(P)) {
    const k = x.clave();
    if (visto.has(k) && !igual(visto.get(k), y)) return false;
    visto.set(k, y);
  }
  return true;
}

// ─── Escritura de expresiones ──────────────────────────────────────────────────

const MENOS = '−';
const coefTexto = (c, idioma, letra) => {
  const a = Q(c).simplificar();
  const abs = signo(a) < 0 ? a.opuesta() : a;
  if (igual(abs, UNO)) return letra;
  // Como `polinomios.js` (tarea 08): 1/2 · x → «x/2», 5/2 · x → «5x/2».
  return abs.esEntera() ? `${numeroTexto(abs, idioma)}${letra}` : `${abs.num === 1 ? '' : abs.num}${letra}/${abs.den}`;
};
/** Un polinomio [c0, c1, c2…] como texto: 'x² − 4x + 3', sin «1x» ni «+ −». */
export function polinomioATexto(coefs, idioma = 'es', letra = 'x') {
  const sup = ['', '', '²', '³'];
  const trozos = [];
  for (let g = coefs.length - 1; g >= 0; g--) {
    const c = Q(coefs[g]);
    if (signo(c) === 0) continue;
    const abs = signo(c) < 0 ? c.opuesta() : c;
    const cuerpo = g === 0 ? (abs.esEntera() ? numeroTexto(abs, idioma) : numeroATexto(abs, idioma, { forma: 'fraccion' })) : coefTexto(abs, idioma, `${letra}${sup[g]}`);
    trozos.push({ neg: signo(c) < 0, cuerpo });
  }
  if (!trozos.length) return '0';
  return trozos.map((t, i) => (i === 0 ? `${t.neg ? MENOS : ''}${t.cuerpo}` : ` ${t.neg ? MENOS : '+'} ${t.cuerpo}`)).join('');
}
export function rectaATexto(r, idioma = 'es') {
  if (r.tipo === 'vertical') return `x = ${numeroTexto(r.x, idioma)}`;
  return `y = ${polinomioATexto([r.n, r.m], idioma)}`;
}
export const parabolaATexto = (p, idioma = 'es') => `y = ${polinomioATexto([p.c, p.b, p.a], idioma)}`;
export function funcionATexto(f, idioma = 'es') {
  if (f.tipo === 'recta' || f.tipo === 'vertical') return rectaATexto(f, idioma);
  if (f.tipo === 'parabola') return parabolaATexto(f, idioma);
  if (f.tipo === 'inversa') return `y = ${numeroTexto(f.k, idioma)}/x`;
  throw new ErrorGraficas('texto', `sin escritura para «${f.tipo}»`);
}

// ─── Gráficas a trozos ─────────────────────────────────────────────────────────

/** Valida y normaliza una gráfica a trozos: ver la cabecera. */
export function trozos(lista) {
  const fuente = Array.isArray(lista) ? lista : lista.tramos;
  exige(Array.isArray(fuente) && fuente.length > 0, 'vacia', 'una gráfica a trozos necesita algún tramo');
  const tramos = fuente.map(t => Object.freeze({ de: P(t.de), a: P(t.a), abiertoDe: !!t.abiertoDe, abiertoA: !!t.abiertoA }));
  tramos.forEach((t, i) => exige(cmp(t.de[0], t.a[0]) < 0, 'vertical', `el tramo ${i + 1} no va hacia la derecha (un tramo vertical no es de una función)`));
  for (let i = 1; i < tramos.length; i++) {
    const t = tramos[i - 1], u = tramos[i];
    const c = cmp(t.a[0], u.de[0]);
    exige(c <= 0, 'orden', `los tramos ${i} y ${i + 1} se montan o no están en orden`);
    if (c === 0 && !t.abiertoA && !u.abiertoDe) exige(igual(t.a[1], u.de[1]), 'no-es-funcion', `en x = ${t.a[0]} hay dos valores (los dos extremos cerrados)`);
  }
  return Object.freeze({ tipo: 'trozos', tramos: Object.freeze(tramos) });
}
/** Una poligonal continua por esos vértices (todos cerrados). */
export const poligonal = vertices => trozos(vertices.slice(1).map((v, i) => ({ de: vertices[i], a: v })));
const comoTrozos = g => (g.tipo === 'trozos' && Object.isFrozen(g) ? g : trozos(g));
const enTramo = (t, x) => {
  const a = cmp(x, t.de[0]), b = cmp(x, t.a[0]);
  if (a < 0 || b > 0) return null;
  if (a === 0) return t.abiertoDe ? null : t.de[1];
  if (b === 0) return t.abiertoA ? null : t.a[1];
  return S(t.de[1].sumar(t.a[1].restar(t.de[1]).multiplicar(x.restar(t.de[0])).dividir(t.a[0].restar(t.de[0]))));
};
export const pendienteTramo = t => S(t.a[1].restar(t.de[1]).dividir(t.a[0].restar(t.de[0])));
export const pendientes = g => comoTrozos(g).tramos.map(pendienteTramo);

export function valorEn(g, x) {
  const X = Q(x);
  for (const t of comoTrozos(g).tramos) { const y = enTramo(t, X); if (y !== null) return y; }
  return null;
}

/** Las x en las que la gráfica vale y: puntos sueltos e intervalos (los tramos horizontales a esa altura). */
export function dondeVale(g, y) {
  const Y = Q(y);
  const puntos = [], intervalos = [];
  for (const t of comoTrozos(g).tramos) {
    const [y0, y1] = [t.de[1], t.a[1]];
    if (igual(y0, y1)) {
      if (igual(y0, Y)) intervalos.push({ de: t.de[0], a: t.a[0], cerradoDe: !t.abiertoDe, cerradoA: !t.abiertoA });
      continue;
    }
    if (cmp(Y, minQ(y0, y1)) < 0 || cmp(Y, maxQ(y0, y1)) > 0) continue;
    const x = S(t.de[0].sumar(Y.restar(y0).multiplicar(t.a[0].restar(t.de[0])).dividir(y1.restar(y0))));
    if (enTramo(t, x) !== null) puntos.push(x);
  }
  const ints = unirIntervalos(intervalos);
  const sueltos = [];
  for (const x of puntos.sort(cmp)) {
    if (sueltos.some(s => igual(s, x))) continue;
    if (ints.some(i => (cmp(x, i.de) > 0 && cmp(x, i.a) < 0) || (igual(x, i.de) && i.cerradoDe) || (igual(x, i.a) && i.cerradoA))) continue;
    sueltos.push(x);
  }
  // Un punto suelto que cierra un intervalo abierto se une a él.
  for (const i of ints) {
    for (let k = sueltos.length - 1; k >= 0; k--) {
      if (igual(sueltos[k], i.de)) { i.cerradoDe = true; sueltos.splice(k, 1); } else if (igual(sueltos[k], i.a)) { i.cerradoA = true; sueltos.splice(k, 1); }
    }
  }
  return { puntos: sueltos, intervalos: ints };
}

export const dominio = g => unirIntervalos(comoTrozos(g).tramos.map(t => ({ de: t.de[0], a: t.a[0], cerradoDe: !t.abiertoDe, cerradoA: !t.abiertoA })));

export function recorrido(g) {
  return unirIntervalos(comoTrozos(g).tramos.map(t => {
    const [y0, y1] = [t.de[1], t.a[1]];
    if (igual(y0, y1)) return { de: y0, a: y0, cerradoDe: true, cerradoA: true };
    return cmp(y0, y1) < 0 ? { de: y0, a: y1, cerradoDe: !t.abiertoDe, cerradoA: !t.abiertoA } : { de: y1, a: y0, cerradoDe: !t.abiertoA, cerradoA: !t.abiertoDe };
  }));
}

export function cortes(g) {
  return { x: dondeVale(g, 0), y: valorEn(g, 0) };
}

/** ¿Se toca el tramo t con el siguiente u en un punto de la gráfica (sin salto ni hueco)? */
const seUnen = (t, u) => igual(t.a[0], u.de[0]) && igual(t.a[1], u.de[1]) && !(t.abiertoA && u.abiertoDe);

export function esContinua(g) {
  const ts = comoTrozos(g).tramos;
  for (let i = 1; i < ts.length; i++) if (!seUnen(ts[i - 1], ts[i])) return false;
  return true;
}

export function monotonia(g) {
  const res = { crece: [], decrece: [], constante: [] };
  const clave = s => (s > 0 ? 'crece' : s < 0 ? 'decrece' : 'constante');
  let actual = null, ant = null;
  for (const t of comoTrozos(g).tramos) {
    const k = clave(signo(pendienteTramo(t)));
    if (actual && actual.k === k && seUnen(ant, t)) actual.a = t.a[0];
    else { actual = { k, de: t.de[0], a: t.a[0] }; res[k].push(actual); }
    ant = t;
  }
  for (const k of Object.keys(res)) res[k] = res[k].map(i => ({ de: i.de, a: i.a, cerradoDe: false, cerradoA: false }));
  return res;
}

export function extremos(g) {
  const ts = comoTrozos(g).tramos;
  const maximos = [], minimos = [];
  for (let i = 1; i < ts.length; i++) {
    const t = ts[i - 1], u = ts[i];
    if (!seUnen(t, u)) continue;
    const [s1, s2] = [signo(pendienteTramo(t)), signo(pendienteTramo(u))];
    if (s1 > 0 && s2 < 0) maximos.push([t.a[0], t.a[1]]);
    if (s1 < 0 && s2 > 0) minimos.push([t.a[0], t.a[1]]);
  }
  const absoluto = mayor => {
    // El valor extremo de cada tramo (un extremo abierto no se alcanza: cuenta como «se acerca»).
    let mejor = null;
    for (const t of ts) for (const [p, abierto] of [[t.de, t.abiertoDe], [t.a, t.abiertoA]]) {
      const c = mejor === null ? 1 : cmp(p[1], mejor.valor) * (mayor ? 1 : -1);
      if (c > 0) mejor = { valor: p[1], alcanzado: !abierto };
      else if (c === 0 && !abierto) mejor.alcanzado = true;
    }
    if (!mejor.alcanzado) return null;
    const d = dondeVale(g, mejor.valor);
    return { valor: mejor.valor, en: d.puntos, intervalos: d.intervalos };
  };
  return { maximos, minimos, maximoAbsoluto: absoluto(true), minimoAbsoluto: absoluto(false) };
}

/** Todo lo que se pregunta se lee sin dudar: ninguna meseta pegada a un máximo o un mínimo, ni en el absoluto. */
export function esLegible(g) {
  const ts = comoTrozos(g).tramos;
  for (let i = 1; i < ts.length - 1; i++) {
    if (signo(pendienteTramo(ts[i])) !== 0) continue;
    if (!seUnen(ts[i - 1], ts[i]) || !seUnen(ts[i], ts[i + 1])) continue;
    const [s1, s2] = [signo(pendienteTramo(ts[i - 1])), signo(pendienteTramo(ts[i + 1]))];
    if (s1 * s2 < 0) return false;   // sube, se para y baja: ¿máximo relativo o no?
  }
  const e = extremos(g);
  return !((e.maximoAbsoluto && e.maximoAbsoluto.intervalos.length) || (e.minimoAbsoluto && e.minimoAbsoluto.intervalos.length));
}

// ─── Movimientos con coordenadas ───────────────────────────────────────────────

const cadaPunto = (f, fn) => (Array.isArray(f[0]) ? f.map(p => fn(P(p))) : fn(P(f)));
export const trasladarPunto = (f, v) => cadaPunto(f, ([x, y]) => [S(x.sumar(Q(v[0]))), S(y.sumar(Q(v[1])))]);
export function simetrico(f, eje) {
  exige(['x', 'y', 'origen'].includes(eje), 'eje', `simetría respecto de «${eje}»: 'x', 'y' u 'origen'`);
  return cadaPunto(f, ([x, y]) => (eje === 'x' ? [x, S(y.opuesta())] : eje === 'y' ? [S(x.opuesta()), y] : [S(x.opuesta()), S(y.opuesta())]));
}
export function girarEnOrigen(f, angulo, sentido = 'antihorario') {
  exige([90, 180, 270].includes(angulo), 'giro', 'giros de 90°, 180° o 270°');
  exige(angulo === 180 || ['horario', 'antihorario'].includes(sentido), 'sentido', 'el sentido se dice siempre');
  const cuartos = ((angulo / 90) * (sentido === 'horario' ? -1 : 1) + 8) % 4;
  return cadaPunto(f, ([x, y]) => [[x, y], [S(y.opuesta()), x], [S(x.opuesta()), S(y.opuesta())], [y, S(x.opuesta())]][cuartos]);
}

/** Todas las descripciones que llevan `original` a `imagen` (vértices homólogos en el mismo orden). */
export function movimientosQueLlevan(original, imagen) {
  const o = original.map(P), i = imagen.map(P);
  if (o.length !== i.length || !o.length) return [];
  const iguales = l => l.every((p, k) => mismoPunto(p, i[k]));
  const res = [];
  const v = [S(i[0][0].restar(o[0][0])), S(i[0][1].restar(o[0][1]))];
  if ((signo(v[0]) || signo(v[1])) && iguales(trasladarPunto(o, v))) res.push({ tipo: 'traslacion', vector: v });
  for (const eje of ['x', 'y']) if (iguales(simetrico(o, eje))) res.push({ tipo: 'simetria', eje });
  if (iguales(simetrico(o, 'origen'))) res.push({ tipo: 'simetria', centro: 'origen' });
  for (const [angulo, sentido] of [[90, 'antihorario'], [90, 'horario'], [180, null], [270, 'antihorario'], [270, 'horario']]) {
    if (iguales(girarEnOrigen(o, angulo, sentido ?? 'antihorario'))) res.push({ tipo: 'giro', angulo, sentido });
  }
  return res;
}

/** El orden de la simetría de giro: cuántas posiciones de la vuelta dejan la figura igual (1 si no tiene). */
export function ordenDeGiro(fig) {
  if (fig && fig.regular) return fig.regular;
  const v = fig.map(P);
  const n = v.length;
  const c = [S(v.reduce((s, p) => s.sumar(p[0]), CERO).dividir(n)), S(v.reduce((s, p) => s.sumar(p[1]), CERO).dividir(n))];
  const rel = v.map(p => [S(p[0].restar(c[0])), S(p[1].restar(c[1]))]);
  const clave = l => l.map(p => `${p[0].clave()},${p[1].clave()}`).sort().join(';');
  const base = clave(rel);
  let orden = 1;
  if (clave(girarEnOrigen(rel, 180)) === base) orden = 2;
  if (clave(girarEnOrigen(rel, 90, 'antihorario')) === base) orden = 4;
  return orden;
}

// ─── El plano: dibujo (coma flotante, solo para pintar) ────────────────────────

export const LETRA = 14;                 // tamaño de los rótulos (unidades del viewBox)
export const ANCHO_375 = 343;            // el ancho útil de la tarjeta en un móvil de 375 px
export const ZONA_MIN = 44;              // px
export const MAX_CELDAS = Object.freeze([16, 12]);
const ANCHO_REJILLA = 300, ALTO_REJILLA = 250, CELDA_MAX = 40;
const TINTA = '#111827', AUX = '#374151', REJILLA = '#d1d5db', EJE = '#111827', RESALTE = '#1d4ed8', SEGUNDA = '#b45309', RELLENO = '#dbeafe';
const r2 = x => Math.round(x * 100) / 100;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const txt = (es, en) => ({ es, en });

/** Ancho aproximado de un texto a LETRA. */
export function anchoTexto(t, letra = LETRA) {
  let w = 0;
  for (const ch of String(t).normalize('NFD')) {
    if (/[̀-ͯ]/.test(ch)) continue;
    w += ch === ' ' || ch === NBSP ? 0.3 : /[.,:;'′()[\]|]/.test(ch) ? 0.34 : /[mwMW]/.test(ch) ? 0.85 : /[A-Z]/.test(ch) ? 0.68 : 0.56;
  }
  return w * letra;
}
/** El tamaño en px de los rótulos de una figura mostrada a `anchoPx` (por defecto, en un móvil de 375 px). */
export function letraPx(r, anchoPx = ANCHO_375) {
  const m = /max-width:(\d+)px/.exec(r.svg);
  const mostrado = Math.min(anchoPx, m ? Number(m[1]) : anchoPx);
  return (LETRA * mostrado) / r.viewBox[2];
}

/** Liang–Barsky: el trozo del segmento a–b dentro de la caja, o null. */
function recortar(a, b, [x0, y0, x1, y1]) {
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
}
/** Una curva muestreada, recortada a la caja: lista de trazos (cada uno, una lista de puntos). */
function curvaRecortada(fn, xmin, xmax, caja, n = 240, romperEnCero = false) {
  const trazos = [];
  let actual = null, prev = null;
  for (let i = 0; i <= n; i++) {
    const x = xmin + ((xmax - xmin) * i) / n;
    const y = fn(x);
    const p = Number.isFinite(y) ? [x, y] : null;
    if (prev && p && !(romperEnCero && prev[0] < 0 && p[0] > 0)) {
      const r = recortar(prev, p, caja);
      if (r) {
        if (!actual) { actual = [r[0]]; trazos.push(actual); }
        actual.push(r[1]);
        const dentro = Math.abs(r[1][0] - p[0]) < 1e-9 && Math.abs(r[1][1] - p[1]) < 1e-9;
        if (!dentro) actual = null;
      } else actual = null;
    } else actual = null;
    prev = p;
  }
  return trazos.filter(t => t.length > 1);
}

const ejeDatos = (e, nombre) => {
  exige(e && e.min !== undefined && e.max !== undefined, 'eje', `al eje ${nombre} le falta min o max`);
  const min = Q(e.min), max = Q(e.max), paso = Q(e.paso ?? 1);
  exige(signo(paso) > 0, 'paso', `paso del eje ${nombre} no positivo`);
  exige(cmp(min, max) < 0, 'eje', `eje ${nombre}: min ≥ max`);
  exige(esMultiplo(min, paso) && esMultiplo(max, paso), 'paso', `eje ${nombre}: min y max tienen que ser múltiplos del paso`);
  const celdas = S(max.restar(min).dividir(paso)).aEntero();
  return { min, max, paso, celdas, cada: e.cada ?? null, nombre: e.nombre ?? null, unidad: e.unidad ?? null };
};
const enIdioma = (v, idioma) => (v === null || v === undefined || typeof v === 'string' ? v : v[idioma] ?? v.es);
const tituloEje = (e, letra, idioma) => {
  const n = e.nombre ? enIdioma(e.nombre, idioma) : letra;
  return e.unidad ? `${n} (${enIdioma(e.unidad, idioma)})` : n;
};

/** El marco: lo que relaciona los datos con el dibujo (y con los toques). */
function crearMarco(ex, ey) {
  const s = Math.min(ANCHO_REJILLA / ex.celdas, ALTO_REJILLA / ey.celdas, CELDA_MAX);
  return { x: { min: ex.min, max: ex.max, paso: ex.paso, celdas: ex.celdas }, y: { min: ey.min, max: ey.max, paso: ey.paso, celdas: ey.celdas }, s, viewBox: null };
}
const fx = (marco, x) => ((typeof x === 'number' ? x : x.valor()) - marco.x.min.valor()) / marco.x.paso.valor() * marco.s;
const fy = (marco, y) => -((typeof y === 'number' ? y : y.valor()) - marco.y.min.valor()) / marco.y.paso.valor() * marco.s;

export const aSvg = (marco, p) => [fx(marco, p[0]), fy(marco, p[1])];

/** El cruce exacto más cercano a un punto del viewBox (dentro del plano). `restringir`: solo se mueve en x o en y. */
export function deSvg(marco, [px, py], { restringir = null, fijo = null } = {}) {
  const i = Math.max(0, Math.min(marco.x.celdas, Math.round(px / marco.s)));
  const j = Math.max(0, Math.min(marco.y.celdas, Math.round(-py / marco.s)));
  let x = S(marco.x.min.sumar(marco.x.paso.multiplicar(i))), y = S(marco.y.min.sumar(marco.y.paso.multiplicar(j)));
  if (restringir === 'x' && fijo) y = Q(fijo[1]);
  if (restringir === 'y' && fijo) x = Q(fijo[0]);
  return [x, y];
}

const ORIGEN_O_ESQUINA = marco => [
  cmp(marco.x.min, 0) <= 0 && cmp(marco.x.max, 0) >= 0 ? CERO : marco.x.min,
  cmp(marco.y.min, 0) <= 0 && cmp(marco.y.max, 0) >= 0 ? CERO : marco.y.min,
];
/** El cursor tras una tecla: las flechas mueven un paso (sin salirse); Home lo lleva al origen (o a la esquina). */
export function moverCursor(marco, p, tecla) {
  if (!p || tecla === 'Home') return ORIGEN_O_ESQUINA(marco);
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[tecla];
  if (!d) return p;
  const x = S(Q(p[0]).sumar(marco.x.paso.multiplicar(d[0]))), y = S(Q(p[1]).sumar(marco.y.paso.multiplicar(d[1])));
  return [cmp(x, marco.x.min) < 0 || cmp(x, marco.x.max) > 0 ? Q(p[0]) : x, cmp(y, marco.y.min) < 0 || cmp(y, marco.y.max) > 0 ? Q(p[1]) : y];
}

export const pxPorUnidad = (marco, anchoPx = ANCHO_375) => Math.min(anchoPx, marco.maxPx ?? anchoPx) / marco.viewBox[2];
export const celdaPx = (marco, anchoPx = ANCHO_375) => marco.s * pxPorUnidad(marco, anchoPx);
export const confirmarAlTocar = (marco, anchoPx = ANCHO_375) => celdaPx(marco, anchoPx) >= ZONA_MIN;

/**
 * Los tramos en que `cortes` (valores exactos ordenados, dentro del eje) parten el eje: cada uno con su zona de
 * toque, una franja pegada al eje de ZONA_MIN px de alto a 375 px (en unidades del viewBox).
 */
export function tramosDelEje(marco, cortes, eje = 'x') {
  const cs = cortes.map(Q);
  for (let i = 1; i < cs.length; i++) exige(cmp(cs[i - 1], cs[i]) < 0, 'cortes', 'los cortes, ordenados y distintos');
  const alto = ZONA_MIN / pxPorUnidad(marco);
  const salida = [];
  for (let i = 1; i < cs.length; i++) {
    if (eje === 'x') {
      const x0 = fx(marco, cs[i - 1]), x1 = fx(marco, cs[i]);
      const yEje = fy(marco, ORIGEN_O_ESQUINA(marco)[1]);
      salida.push({ de: cs[i - 1], a: cs[i], zona: { x: x0, y: yEje - alto / 2, w: x1 - x0, h: alto } });
    } else {
      const y0 = fy(marco, cs[i]), y1 = fy(marco, cs[i - 1]);
      const xEje = fx(marco, ORIGEN_O_ESQUINA(marco)[0]);
      salida.push({ de: cs[i - 1], a: cs[i], zona: { x: xEje - alto / 2, y: y0, w: alto, h: y1 - y0 } });
    }
  }
  return salida;
}
export const tramoEn = (marco, tramos, [px, py]) => tramos.findIndex(t => px >= t.zona.x && px <= t.zona.x + t.zona.w && py >= t.zona.y && py <= t.zona.y + t.zona.h);
export const alternar = (seleccion, i) => (seleccion.includes(i) ? seleccion.filter(k => k !== i) : [...seleccion, i].sort((a, b) => a - b));
/** Tocar un punto ya puesto lo quita; si no, se añade, y con `max` puestos sustituye al último. */
export function ponerPunto(lista, p, max = 1) {
  const q = P(p);
  if (lista.some(r => mismoPunto(r, q))) return lista.filter(r => !mismoPunto(r, q));
  return lista.length < max ? [...lista, q] : [...lista.slice(0, max - 1), q];
}

/** El plano cartesiano con sus elementos: ver la cabecera. */
export function plano(o = {}) {
  const idioma = o.idioma ?? 'es';
  const ex = ejeDatos(o.x, 'x'), ey = ejeDatos(o.y, 'y');
  exige(ex.celdas <= MAX_CELDAS[0] && ey.celdas <= MAX_CELDAS[1], 'tamano', `plano de ${ex.celdas} × ${ey.celdas} cuadros: como mucho ${MAX_CELDAS.join(' × ')}`);
  const marco = crearMarco(ex, ey);
  const W = ex.celdas * marco.s, H = ey.celdas * marco.s;
  const X = x => fx(marco, x), Y = y => fy(marco, y);
  const dentroX = x => cmp(x, ex.min) >= 0 && cmp(x, ex.max) <= 0, dentroY = y => cmp(y, ey.min) >= 0 && cmp(y, ey.max) <= 0;
  const enCruce = (p, que) => {
    exige(dentroX(p[0]) && dentroY(p[1]), 'fuera', `${que} (${p[0]}, ${p[1]}) fuera del plano`);
    exige(esMultiplo(S(p[0].restar(ex.min)), ex.paso) && esMultiplo(S(p[1].restar(ey.min)), ey.paso), 'cruce', `${que} (${p[0]}, ${p[1]}) no cae en un cruce de la cuadrícula: no se leería sin dudar`);
  };
  const partes = [], caja = [[0, 0], [W, -H]], rotulos = [], puntos = {};
  const linea = (pts, estilo, { cerrada = false, relleno = null, opacidad = null } = {}) => {
    const trazo = {
      figura: `stroke="${TINTA}" stroke-width="2.5"`, segunda: `stroke="${SEGUNDA}" stroke-width="2.5" stroke-dasharray="9 5"`,
      imagen: `stroke="${TINTA}" stroke-width="2.5" stroke-dasharray="8 5"`, resaltado: `stroke="${RESALTE}" stroke-width="5" stroke-linecap="round"`,
      aux: `stroke="${AUX}" stroke-width="1.3" stroke-dasharray="5 4"`, rejilla: `stroke="${REJILLA}" stroke-width="1"`, eje: `stroke="${EJE}" stroke-width="1.6"`,
      fino: `stroke="${TINTA}" stroke-width="1.5"`,
    }[estilo] ?? `stroke="${TINTA}" stroke-width="2.5"`;
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${r2(p[0])} ${r2(p[1])}`).join(' ') + (cerrada ? ' Z' : '');
    partes.push(`<path d="${d}" fill="${relleno ?? 'none'}"${opacidad === null ? '' : ` fill-opacity="${opacidad}"`} ${trazo} stroke-linejoin="round"/>`);
  };
  // Lo que no puede pisar el rótulo de un elemento: los otros rótulos y las líneas de los elementos (no la cuadrícula
  // ni los ejes, que van debajo de todo y se ven a través del halo blanco del texto).
  const ocupado = [];
  const ocupar = pts => { for (let i = 1; i < pts.length; i++) ocupado.push([pts[i - 1], pts[i]]); };
  const pisaLinea = (x, y, w, h) => ocupado.some(([a, b]) => recortar(a, b, [x - w / 2 - 2, y - h / 2 - 2, x + w / 2 + 2, y + h / 2 + 2]) !== null);
  const choca = (x, y, w, h, margen = 1) => rotulos.some(r => Math.abs(r.x - x) < (r.w + w) / 2 + margen && Math.abs(r.y - y) < (r.h + h) / 2 + margen);
  /** El sitio libre dentro del plano más cercano a `cerca` para un texto (o null si el plano está lleno). */
  const sitioLibre = (texto, cerca) => {
    const w = anchoTexto(texto), h = LETRA * 1.05;
    // Primero dentro de la cuadrícula sin pisar líneas; luego también encima y debajo de ella (el dibujo crece en
    // alto, no en ancho, y la letra no encoge); por último, sin pisar otro rótulo aunque toque una línea.
    for (const [ya, yb, lineas] of [[-H + h / 2 + 1, -h / 2 - 1, true], [-H - sobra - 3 * LETRA, 3 * LETRA, true], [-H - sobra - 3 * LETRA, 3 * LETRA, false]]) {
      let mejor = null;
      const [xa, xb] = w + 2 <= W ? [w / 2 + 1, W - w / 2 - 1] : [W / 2, W / 2];   // más ancho que el plano: centrado
      for (let cy = ya; cy <= yb; cy += 6) for (let cx = xa; cx <= xb; cx += 6) {
        if (choca(cx, cy, w, h) || (lineas && pisaLinea(cx, cy, w, h))) continue;
        const d = Math.hypot(cx - cerca[0], cy - cerca[1]);
        if (!mejor || d < mejor[2]) mejor = [cx, cy, d];
      }
      if (mejor) return mejor;
    }
    return null;
  };
  const rotulo = (texto, x, y, { ancla = 'middle', huir = null, color = TINTA, forzar = false, lineas = false, margen = 1, fondo = false } = {}) => {
    const w = anchoTexto(texto), h = LETRA * 1.05;
    let cx = ancla === 'start' ? x + w / 2 : ancla === 'end' ? x - w / 2 : x, cy = y;
    const mal = (a, b) => choca(a, b, w, h, margen) || (lineas && pisaLinea(a, b, w, h));
    if (huir) for (let i = 0; i < 40 && mal(cx, cy); i++) { cx += huir[0] * 3; cy += huir[1] * 3; }
    if (!forzar && mal(cx, cy)) return false;
    rotulos.push({ texto, x: cx, y: cy, w, h });
    if (fondo) partes.push(`<rect x="${r2(cx - w / 2 - 2)}" y="${r2(cy - h / 2)}" width="${r2(w + 4)}" height="${r2(h)}" fill="#fff"/>`);
    partes.push(`<text x="${r2(cx)}" y="${r2(cy)}" font-size="${LETRA}" text-anchor="middle" dominant-baseline="central" fill="${color}" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(texto)}</text>`);
    return true;
  };

  // Cuadrícula y ejes.
  if (o.cuadricula !== false) {
    for (let i = 0; i <= ex.celdas; i++) linea([[i * marco.s, 0], [i * marco.s, -H]], 'rejilla');
    for (let j = 0; j <= ey.celdas; j++) linea([[0, -j * marco.s], [W, -j * marco.s]], 'rejilla');
  }
  const [ox, oy] = ORIGEN_O_ESQUINA(marco);
  const OX = X(ox), OY = Y(oy);
  const flecha = (a, b) => {
    linea([a, b], 'eje');
    const t = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], n = [-t[1], t[0]];
    linea([[b[0] - t[0] * 8 + n[0] * 4.5, b[1] - t[1] * 8 + n[1] * 4.5], b, [b[0] - t[0] * 8 - n[0] * 4.5, b[1] - t[1] * 8 - n[1] * 4.5]], 'eje');
  };
  const sobra = Math.min(14, marco.s * 0.6);
  flecha([0, OY], [W + sobra, OY]);
  flecha([OX, 0], [OX, -H - sobra]);
  caja.push([W + sobra, OY], [OX, -H - sobra]);

  // Números de los ejes.
  const marcas = e => Array.from({ length: e.celdas + 1 }, (_, i) => S(e.min.sumar(e.paso.multiplicar(i))));
  const mx = marcas(ex), my = marcas(ey);
  const cadaX = ex.cada ?? (() => { const w = Math.max(...mx.map(v => anchoTexto(numeroTexto(v, idioma)))); return [1, 2, 5, 10].find(k => k * marco.s >= w + 5) ?? 10; })();
  const cadaY = ey.cada ?? ([1, 2, 5, 10].find(k => k * marco.s >= LETRA * 1.05 + 3) ?? 10);
  const ceroEnLosDos = igual(ox, 0) && igual(oy, 0);
  mx.forEach(v => {
    if (!esMultiplo(v, ex.paso.multiplicar(cadaX))) return;
    if (igual(v, ox) && ceroEnLosDos) return;
    partes.push(`<path d="M${r2(X(v))} ${r2(OY - 3)} L${r2(X(v))} ${r2(OY + 3)}" stroke="${EJE}" stroke-width="1.4"/>`);
    rotulo(numeroTexto(v, idioma), X(v), OY + LETRA * 0.5 + 5);
  });
  my.forEach(v => {
    if (!esMultiplo(v, ey.paso.multiplicar(cadaY))) return;
    if (igual(v, oy) && ceroEnLosDos) return;
    partes.push(`<path d="M${r2(OX - 3)} ${r2(Y(v))} L${r2(OX + 3)} ${r2(Y(v))}" stroke="${EJE}" stroke-width="1.4"/>`);
    rotulo(numeroTexto(v, idioma), OX - 6, Y(v), { ancla: 'end' });
  });
  // El 0 del origen, abajo a la izquierda si queda separado del −1 (si no, «−1 0» se lee «−10»); si no, justo debajo,
  // con fondo blanco para que el eje y no lo atraviese (se leería «Ø»).
  if (ceroEnLosDos && !rotulo('0', OX - 6 - anchoTexto('0') / 2, OY + LETRA * 0.5 + 5, { margen: 7 })) rotulo('0', OX, OY + LETRA * 0.5 + 5, { forzar: true, fondo: true });
  // Títulos de los ejes: el de x, bajo la fila de números, al final del eje; el de y, a la derecha de la punta.
  const tx = tituloEje(ex, 'x', idioma), ty = tituloEje(ey, 'y', idioma);
  const bajoLaRejilla = Math.max(OY + LETRA * 1.6 + 8, LETRA * 0.6 + 6);
  const enSitio = (t, sitios) => sitios.some(([x, y, ancla]) => rotulo(t, x, y, { ancla })) || rotulo(t, ...sitios[sitios.length - 1].slice(0, 2), { ancla: sitios[sitios.length - 1][2], huir: [0, 1], forzar: true });
  enSitio(tx, [[W + sobra, OY + LETRA * 1.6 + 8, 'end'], [W + sobra, OY - LETRA * 0.6 - 6, 'end'], [W, bajoLaRejilla + (OY < 0 ? 0 : LETRA * 1.1), 'end']]);
  // El de y, a la derecha de la punta si cabe sin ensanchar el dibujo; si no, a la izquierda o centrado encima.
  const wy = anchoTexto(ty), izquierda = Math.min(0, ...rotulos.map(r => r.x - r.w / 2));
  const sitiosY = [[OX + 8, -H - sobra + 2, 'start'], [OX - 8, -H - sobra + 2, 'end'], [W / 2, -H - sobra - LETRA * 0.6, 'middle']]
    .filter(([x, , ancla]) => (ancla === 'start' ? x + wy <= W + sobra + 2 : ancla === 'end' ? x - wy >= izquierda - 2 : true));
  enSitio(ty, sitiosY);

  // Elementos.
  const cajaDatos = [ex.min.valor(), ey.min.valor(), ex.max.valor(), ey.max.valor()];
  const enPantalla = p => [X(p[0]), Y(p[1])];
  const pendientesDeRotular = [];
  const punto = (p, { abierto = false, color = TINTA, r = 4 } = {}) => {
    const [px, py] = enPantalla(p);
    caja.push([px, py]);
    partes.push(`<circle cx="${r2(px)}" cy="${r2(py)}" r="${r}" fill="${abierto ? '#fff' : color}" stroke="${color}" stroke-width="2"/>`);
  };
  const datos = { elementos: [] };
  const resumen = { puntos: 0, rectas: 0, curvas: 0, tramos: 0, graficasTrozos: 0, poligonos: 0, segmentos: 0, vectores: 0, letras: [] };
  const colorDe = e => (e.estilo === 'segunda' ? SEGUNDA : e.estilo === 'resaltado' ? RESALTE : TINTA);
  (o.elementos ?? []).forEach((e, k) => {
    switch (e.tipo) {
      case 'punto': {
        const p = P([e.x, e.y]);
        if (e.libre) exige(dentroX(p[0]) && dentroY(p[1]), 'fuera', `punto (${p[0]}, ${p[1]}) fuera del plano`); else enCruce(p, 'punto');
        punto(p, { abierto: e.abierto, color: colorDe(e), r: e.estilo === 'resaltado' ? 5 : 4 });
        const texto = e.rotulo === true ? parATexto(p, idioma) : e.rotulo ? String(e.rotulo) : null;
        const etiqueta = [e.letra, texto].filter(Boolean).join(texto && e.letra ? ' ' : '');
        if (etiqueta) pendientesDeRotular.push(() => {
          const [px, py] = enPantalla(p);
          const w = anchoTexto(etiqueta);
          // Sin ensanchar el dibujo: ni más a la derecha de la flecha del eje ni más a la izquierda de sus números.
          const izq = Math.min(0, ...rotulos.map(r => r.x - r.w / 2)), der = W + sobra;
          for (const [dx, dy] of [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1.6], [0, 1.6]]) {
            const cx = px + dx * (w / 2 + 7);
            if (cx - w / 2 < izq || cx + w / 2 > der) continue;
            if (rotulo(etiqueta, cx, py + dy * (LETRA * 0.55 + 4), { lineas: true })) return;
          }
          const [cx, cy] = sitioLibre(etiqueta, [px, py]) ?? [px + w / 2 + 7, py - LETRA];
          rotulo(etiqueta, cx, cy, { huir: [0, -1], forzar: true });
        });
        if (e.letra) { puntos[e.letra] = enPantalla(p); resumen.letras.push(e.letra); }
        resumen.puntos++;
        datos.elementos.push({ tipo: 'punto', p });
        break;
      }
      case 'segmento': case 'vector': {
        const a = P(e.de), b = P(e.a);
        if (e.libre) [a, b].forEach(p => exige(dentroX(p[0]) && dentroY(p[1]), 'fuera', 'segmento fuera del plano')); else [a, b].forEach(p => enCruce(p, 'extremo'));
        const A = enPantalla(a), B = enPantalla(b);
        linea([A, B], e.tipo === 'vector' ? 'resaltado' : e.estilo ?? 'figura');
        ocupar([A, B]);
        if (e.tipo === 'vector') {
          const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-t[1], t[0]];
          partes.push(`<path d="M${r2(B[0] - t[0] * 12 + n[0] * 6)} ${r2(B[1] - t[1] * 12 + n[1] * 6)} L${r2(B[0])} ${r2(B[1])} L${r2(B[0] - t[0] * 12 - n[0] * 6)} ${r2(B[1] - t[1] * 12 - n[1] * 6)} Z" fill="${RESALTE}"/>`);
        }
        resumen[e.tipo === 'vector' ? 'vectores' : 'segmentos']++;
        break;
      }
      case 'recta': case 'vertical': case 'parabola': case 'inversa': {
        const f = e.funcion ?? (e.tipo === 'recta' ? recta(e.m, e.n) : e.tipo === 'vertical' ? { tipo: 'vertical', x: Q(e.x) } : e.tipo === 'parabola' ? parabola(e.a, e.b, e.c) : inversa(e.k));
        let trazos;
        if (f.tipo === 'vertical') {
          exige(dentroX(f.x), 'fuera', `x = ${f.x} fuera del plano`);
          trazos = [[[f.x.valor(), cajaDatos[1]], [f.x.valor(), cajaDatos[3]]]];
        } else if (f.tipo === 'recta') {
          const m = f.m.valor(), n = f.n.valor();
          const r = recortar([cajaDatos[0], m * cajaDatos[0] + n], [cajaDatos[2], m * cajaDatos[2] + n], cajaDatos);
          trazos = r ? [r] : [];
        } else {
          const fn = f.tipo === 'parabola' ? x => f.a.valor() * x * x + f.b.valor() * x + f.c.valor() : x => (Math.abs(x) < 1e-9 ? NaN : f.k.valor() / x);
          trazos = curvaRecortada(fn, cajaDatos[0], cajaDatos[2], cajaDatos, 360, f.tipo === 'inversa');
        }
        exige(trazos.length > 0, 'fuera', `${funcionATexto(f, 'es')} no pasa por el plano`);
        trazos.forEach(t => { linea(t.map(enPantalla), e.estilo ?? 'figura'); ocupar(t.map(enPantalla)); });
        const texto = e.rotulo === true ? funcionATexto(f, idioma) : e.rotulo ? String(e.rotulo) : null;
        if (texto) pendientesDeRotular.push(() => {
          // Junto a la curva, por dentro del plano: se prueba de la derecha hacia la izquierda, a los dos lados, el
          // primer sitio que no pisa nada (si no hay ninguno, el primero, apartándose).
          const w = anchoTexto(texto), h = LETRA * 1.05;
          const pts = trazos.flatMap(t => t.map(enPantalla));
          const sitios = [];
          for (const fr of [0.92, 0.8, 0.65, 0.5, 0.35, 0.2, 0.08]) {
            const i = Math.min(pts.length - 2, Math.floor(fr * (pts.length - 1)));
            const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            const n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
            for (const lado of [1, -1]) {
              const d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + 5;
              const cx = a[0] + lado * n[0] * d, cy = a[1] + lado * n[1] * d;
              if (cx - w / 2 >= 0 && cx + w / 2 <= W && cy - h / 2 >= -H && cy + h / 2 <= 0) sitios.push([cx, cy]);
            }
          }
          if (!sitios.some(([cx, cy]) => rotulo(texto, cx, cy, { color: colorDe(e), lineas: true }))) {
            const [cx, cy] = sitioLibre(texto, sitios[0] ?? pts[pts.length - 1]) ?? sitios[0] ?? [W - w / 2 - 2, -H + LETRA];
            rotulo(texto, cx, cy, { huir: [0, 1], color: colorDe(e), forzar: true });
          }
        });
        resumen[f.tipo === 'recta' || f.tipo === 'vertical' ? 'rectas' : 'curvas']++;
        datos.elementos.push({ tipo: f.tipo, funcion: f });
        break;
      }
      case 'circunferencia': {
        const c = P(e.centro), r = Q(e.radio);
        exige(dentroX(S(c[0].sumar(r))) && dentroX(S(c[0].restar(r))) && dentroY(S(c[1].sumar(r))) && dentroY(S(c[1].restar(r))), 'fuera', 'la circunferencia se sale del plano');
        const [cx, cy] = enPantalla(c);
        partes.push(`<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(r.valor() / ex.paso.valor() * marco.s)}" ry="${r2(r.valor() / ey.paso.valor() * marco.s)}" fill="none" stroke="${colorDe(e)}" stroke-width="2.5"/>`);
        resumen.curvas++;
        break;
      }
      case 'curva': {
        const ps = e.puntos.map(P);
        ps.forEach(p => (e.libre ? exige(dentroX(p[0]) && dentroY(p[1]), 'fuera', 'curva fuera del plano') : enCruce(p, 'vértice de la curva')));
        linea(ps.map(enPantalla), e.estilo ?? 'figura');
        ocupar(ps.map(enPantalla));
        resumen.curvas++;
        break;
      }
      case 'trozos': {
        const g = comoTrozos(e.grafica ?? { tramos: e.tramos });
        const ts = g.tramos;
        ts.forEach((t, i) => {
          [t.de, t.a].forEach(p => (e.libre ? exige(dentroX(p[0]) && dentroY(p[1]), 'fuera', 'tramo fuera del plano') : enCruce(p, 'vértice del tramo')));
          linea([enPantalla(t.de), enPantalla(t.a)], e.estilo ?? 'figura');
          ocupar([enPantalla(t.de), enPantalla(t.a)]);
          puntos[`t${i}-0`] = enPantalla(t.de); puntos[`t${i}-1`] = enPantalla(t.a);
        });
        ts.forEach((t, i) => {
          if (i === 0 || !seUnen(ts[i - 1], t)) punto(t.de, { abierto: t.abiertoDe, color: colorDe(e) });
          if (i === ts.length - 1 || !seUnen(t, ts[i + 1])) punto(t.a, { abierto: t.abiertoA, color: colorDe(e) });
        });
        resumen.tramos += ts.length; resumen.curvas++; resumen.graficasTrozos++;
        datos.elementos.push({ tipo: 'trozos', grafica: g });
        break;
      }
      case 'poligono': {
        const vs = e.vertices.map(P);
        vs.forEach(p => enCruce(p, 'vértice'));
        ocupar([...vs, vs[0]].map(enPantalla));
        linea(vs.map(enPantalla), e.estilo ?? 'figura', { cerrada: true, relleno: e.relleno === false || e.estilo === 'imagen' ? 'none' : (e.relleno ?? RELLENO), opacidad: 0.7 });
        vs.forEach((p, i) => { puntos[`p${k}-${i}`] = enPantalla(p); });
        if (e.letras) pendientesDeRotular.push(() => {
          const c = vs.map(enPantalla).reduce((s, p) => [s[0] + p[0] / vs.length, s[1] + p[1] / vs.length], [0, 0]);
          e.letras.forEach((l, i) => {
            if (!l) return;
            const p = enPantalla(vs[i]), d = [p[0] - c[0], p[1] - c[1]], L = Math.hypot(...d) || 1;
            rotulo(l, p[0] + (d[0] / L) * 12, p[1] + (d[1] / L) * 12, { huir: [d[0] / L, d[1] / L], forzar: true });
          });
        });
        resumen.poligonos++;
        break;
      }
      case 'intervalo': {
        const eje = e.eje ?? 'x';
        const de = Q(e.de), a = Q(e.a);
        exige(eje === 'x' ? dentroX(de) && dentroX(a) : dentroY(de) && dentroY(a), 'fuera', 'intervalo fuera del eje');
        const A = eje === 'x' ? [X(de), OY] : [OX, Y(de)], B = eje === 'x' ? [X(a), OY] : [OX, Y(a)];
        linea([A, B], 'resaltado');
        for (const [p, cerrado] of [[A, e.cerradoDe !== false], [B, e.cerradoA !== false]]) partes.push(`<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="4.5" fill="${cerrado ? RESALTE : '#fff'}" stroke="${RESALTE}" stroke-width="2"/>`);
        break;
      }
      default: throw new ErrorGraficas('elemento', `elemento «${e.tipo}» desconocido`);
    }
  });
  pendientesDeRotular.forEach(f => f());

  // El viewBox: todo lo dibujado y los rótulos, con margen.
  for (const r of rotulos) caja.push([r.x - r.w / 2, r.y - r.h / 2], [r.x + r.w / 2, r.y + r.h / 2]);
  const M = 6;
  const x0 = Math.min(...caja.map(p => p[0])) - M, y0 = Math.min(...caja.map(p => p[1])) - M;
  const VW = Math.max(...caja.map(p => p[0])) + M - x0, VH = Math.max(...caja.map(p => p[1])) + M - y0;
  marco.viewBox = [x0, y0, VW, VH];
  marco.maxPx = Math.round(Math.min(o.anchoMax ?? 520, VW * 1.5));

  // Texto alternativo: los ejes y lo que hay, nunca la respuesta.
  const rango = (e, idioma_) => (idioma_ === 'es' ? `de ${numeroTexto(e.min, 'es')} a ${numeroTexto(e.max, 'es')}` : `from ${numeroTexto(e.min, 'en')} to ${numeroTexto(e.max, 'en')}`);
  const cosas = idioma_ => {
    const l = [];
    const n = (k, uno, varios) => (k ? (k === 1 ? uno : `${k} ${varios}`) : null);
    const es = idioma_ === 'es';
    l.push(n(resumen.puntos, es ? 'un punto' : 'one point', es ? 'puntos' : 'points'));
    if (resumen.letras.length) l[l.length - 1] += ` (${resumen.letras.join(', ')})`;
    l.push(n(resumen.rectas, es ? 'una recta' : 'one line', es ? 'rectas' : 'lines'));
    l.push(n(resumen.curvas - resumen.graficasTrozos, es ? 'una curva' : 'one curve', es ? 'curvas' : 'curves'));
    if (resumen.tramos) l.push(es ? `${resumen.graficasTrozos === 1 ? 'una gráfica' : `${resumen.graficasTrozos} gráficas`} de ${resumen.tramos} tramo${resumen.tramos === 1 ? '' : 's'}${resumen.graficasTrozos === 1 ? '' : ' en total'}` : `${resumen.graficasTrozos === 1 ? 'one graph' : `${resumen.graficasTrozos} graphs`} made of ${resumen.tramos} straight piece${resumen.tramos === 1 ? '' : 's'}${resumen.graficasTrozos === 1 ? '' : ' in all'}`);
    l.push(n(resumen.poligonos, es ? 'una figura' : 'one shape', es ? 'figuras' : 'shapes'));
    l.push(n(resumen.segmentos, es ? 'un segmento' : 'one segment', es ? 'segmentos' : 'segments'));
    l.push(n(resumen.vectores, es ? 'una flecha' : 'one arrow', es ? 'flechas' : 'arrows'));
    return l.filter(Boolean);
  };
  const lista = (l, y) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} ${y} ${l[l.length - 1]}`);
  const alts = o.alt ?? txt(
    `Ejes de coordenadas con cuadrícula: ${tituloEje(ex, 'x', 'es')} ${rango(ex, 'es')} en el eje horizontal y ${tituloEje(ey, 'y', 'es')} ${rango(ey, 'es')} en el vertical.${cosas('es').length ? ` Hay ${lista(cosas('es'), 'y')}.` : ''}${o.descripcion?.es ? ` ${o.descripcion.es}` : ''}`,
    `Coordinate axes with a grid: ${tituloEje(ex, 'x', 'en')} ${rango(ex, 'en')} on the horizontal axis and ${tituloEje(ey, 'y', 'en')} ${rango(ey, 'en')} on the vertical axis.${cosas('en').length ? ` There ${cosas('en').length === 1 && /^one /.test(cosas('en')[0]) ? 'is' : 'are'} ${lista(cosas('en'), 'and')}.` : ''}${o.descripcion?.en ? ` ${o.descripcion.en}` : ''}`);
  for (const oc of o.oculto ?? []) for (const k of ['es', 'en']) exige(!alts[k].includes(oc), 'alt-da-la-respuesta', `el texto alternativo dice «${oc}»: ${alts[k]}`);
  const alt = alts[idioma] ?? alts.es;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="graf-plano" viewBox="${r2(x0)} ${r2(y0)} ${r2(VW)} ${r2(VH)}" role="img" aria-label="${esc(alt)}" style="width:100%;max-width:${marco.maxPx}px;height:auto;display:block;margin:0 auto;touch-action:none"><title>${esc(alt)}</title>${partes.join('')}</svg>`;
  return { svg, alt, alts, datos, puntos, rotulos, viewBox: marco.viewBox, marco };
}

// ─── Errores típicos y distractores ────────────────────────────────────────────

/** La clave por valor: números exactos, pares, rectas (por m y n), listas de intervalos, textos. */
export function claveValor(v) {
  if (v === null || v === undefined) return 'nada';
  if (typeof v === 'string' || typeof v === 'boolean') return `t:${v}`;
  if (typeof v === 'number' || v instanceof Fraccion) return Q(v).clave();
  if (Array.isArray(v)) {
    if (v.length && v.every(i => i && i.de !== undefined && i.cerradoDe !== undefined)) return `I:${claveIntervalos(v)}`;
    return `[${v.map(claveValor).join(',')}]`;
  }
  if (v.tipo === 'recta') return `r:${v.m.clave()},${v.n.clave()}`;
  if (v.tipo === 'vertical') return `v:${v.x.clave()}`;
  if (v.tipo === 'parabola') return `p:${v.a.clave()},${v.b.clave()},${v.c.clave()}`;
  if (v.tipo === 'inversa') return `i:${v.k.clave()}`;
  if (v.de !== undefined && v.cerradoDe !== undefined) return `I:${claveIntervalos([v])}`;
  return `o:${Object.keys(v).sort().map(k => `${k}=${claveValor(v[k])}`).join('|')}`;
}
export const mismoValor = (a, b) => claveValor(a) === claveValor(b);

const nulo = (mal, bien) => (mal === null || mal === undefined || mismoValor(mal, bien) ? null : mal);
const E = (fn, ejemplo, es, en) => Object.freeze({ fn, ejemplo, nombre: { es, en } });

export const ERRORES_TIPICOS = Object.freeze({
  // Coordenadas (FUN-01, GEO-24 a 26)
  'coordenadas-al-reves': E(p => { const q = P(p); return nulo([q[1], q[0]], q); }, '(2, −3) → (−3, 2)', 'cambiar el orden de las coordenadas', 'swapping the coordinates'),
  'signo-de-x': E(p => { const q = P(p); return nulo([S(q[0].opuesta()), q[1]], q); }, '(2, −3) → (−2, −3)', 'el signo de la x', 'the sign of x'),
  'signo-de-y': E(p => { const q = P(p); return nulo([q[0], S(q[1].opuesta())], q); }, '(2, −3) → (2, 3)', 'el signo de la y', 'the sign of y'),
  'cuadros-sin-escala': E((v, paso) => { const x = Q(v), k = Q(paso); return nulo(S(x.dividir(k)), x); }, 'con el eje de 2 en 2, el 6 leído como 3', 'contar cuadros sin mirar la escala', 'counting squares without using the scale'),
  // Lecturas (FUN-04, 05, 07, 08, 09)
  'lee-en-el-otro-eje': E((g, x) => { const bien = valorEn(g, x); const d = dondeVale(g, x); return d.puntos.length ? nulo(d.puntos[0], bien) : null; }, 'piden f(2) y da la x en la que la gráfica vale 2', 'leer en el otro eje', 'reading off the wrong axis'),
  'intervalos-con-la-y': E((g, que = 'crece') => {
    const bien = monotonia(g)[que];
    const mal = bien.map(i => { const a = valorEn(g, i.de) ?? null, b = valorEn(g, i.a) ?? null; return a === null || b === null || igual(a, b) ? null : { de: minQ(a, b), a: maxQ(a, b), cerradoDe: false, cerradoA: false }; });
    return mal.some(i => i === null) || !mal.length ? null : nulo(mal, bien);
  }, 'crece de y = 1 a y = 4 en vez de (0, 3)', 'dar los intervalos con los valores de y', 'giving the intervals with y-values'),
  'extremos-cerrados': E(lista => { const mal = lista.map(i => ({ ...i, cerradoDe: true, cerradoA: true })); return nulo(mal, lista); }, '(0, 3] → [0, 3]', 'cerrar un extremo abierto', 'closing an open end'),
  'extremos-abiertos': E(lista => { const mal = lista.map(i => ({ ...i, cerradoDe: false, cerradoA: false })); return mal.some(i => igual(i.de, i.a)) ? null : nulo(mal, lista); }, '[0, 3] → (0, 3)', 'abrir un extremo cerrado', 'opening a closed end'),
  'maximo-por-su-x': E((g, que = 'maximo') => { const e = extremos(g)[que === 'maximo' ? 'maximoAbsoluto' : 'minimoAbsoluto']; return e && e.en.length === 1 ? nulo(e.en[0], e.valor) : null; }, 'el máximo es 5 (en x = 3) y contesta 3', 'dar la x del máximo en vez de su valor', 'giving the x of the maximum instead of its value'),
  'dominio-por-recorrido': E(g => nulo(recorrido(g), dominio(g)), 'el dominio leído en el eje vertical', 'confundir el dominio con el recorrido', 'mixing up domain and range'),
  'corte-x-por-corte-y': E(f => { const c = f.tipo === 'trozos' ? cortes(f) : cortesConEjes(f); const xs = f.tipo === 'trozos' ? c.x.puntos : c.x; return xs && xs.length === 1 && c.y !== null ? nulo(c.y, xs[0]) : null; }, 'corta al eje X en 2 y contesta el corte con el eje Y', 'confundir los dos cortes', 'mixing up the two intercepts'),
  // Rectas (FUN-13 a 18, SIS-09 a 11)
  'pendiente-al-reves': E((p, q) => { const m = pendiente(p, q); if (m === null || signo(m) === 0) return null; return nulo(S(UNO.dividir(m)), m); }, 'de (0, 1) a (2, 7): 2/6 en vez de 3', 'dividir lo de x entre lo de y', 'run over rise instead of rise over run'),
  'pendiente-signo': E((p, q) => { const m = pendiente(p, q); return m === null ? null : nulo(S(m.opuesta()), m); }, 'restar en orden distinto arriba y abajo: −3 en vez de 3', 'el signo de la pendiente', 'the sign of the gradient'),
  'pendiente-en-cuadros': E((m, pasoX, pasoY) => { const M = Q(m); return nulo(S(M.multiplicar(Q(pasoX)).dividir(Q(pasoY))), M); }, 'eje x de 1 en 1, eje y de 2 en 2: cuenta cuadros y da 1 en vez de 2', 'contar cuadros sin mirar la escala de los ejes', 'counting squares without the scale of the axes'),
  'ordenada-por-corte-x': E(r => (r.tipo !== 'recta' || signo(r.m) === 0 ? null : nulo(S(r.n.opuesta().dividir(r.m)), r.n)), 'y = 2x + 4: da −2 (donde corta al eje X) en vez de 4', 'dar el corte con el eje X como ordenada en el origen', 'giving the x-intercept as the y-intercept'),
  'm-por-n': E(r => (r.tipo !== 'recta' ? null : nulo(recta(r.n, r.m), r)), 'y = 2x + 3 escrita y = 3x + 2', 'cambiar la pendiente por la ordenada', 'swapping gradient and intercept'),
  'n-con-signo-cambiado': E(r => (r.tipo !== 'recta' ? null : nulo(recta(r.m, S(r.n.opuesta())), r)), 'y = 2x − 3 en vez de y = 2x + 3', 'el signo de la ordenada en el origen', 'the sign of the y-intercept'),
  'paralelas-por-coincidentes': E(clase => ({ paralelas: 'coincidentes', coincidentes: 'paralelas' }[clase] ?? null), 'y = 2x + 1 y 2y = 4x + 2: dice «no tiene solución»', 'confundir rectas paralelas y coincidentes', 'mixing up parallel and coincident lines'),
  'directa-por-afin': E(f => { const t = tipoDeFuncion(f); return { directa: 'afin', afin: 'directa' }[t] ?? null; }, 'y = 2x + 1 dicha de proporcionalidad directa', 'confundir proporcionalidad directa y afín', 'mixing up direct proportion and y = mx + c'),
  // Parábolas (FUN-19 a 21)
  'vertice-signo': E(p => { if (signo(p.b) === 0) return null; const h = S(p.b.dividir(p.a.multiplicar(2))); return nulo([h, valor(p, h)], vertice(p)); }, 'y = x² − 4x: vértice en x = −2 en vez de 2', 'olvidar el menos de −b/2a', 'forgetting the minus in −b/2a'),
  'vertice-sin-el-2': E(p => { if (signo(p.b) === 0) return null; const h = S(p.b.opuesta().dividir(p.a)); return nulo([h, valor(p, h)], vertice(p)); }, 'y = x² − 4x: vértice en x = 4 en vez de 2', 'dividir entre a y no entre 2a', 'dividing by a instead of 2a'),
  'maximo-por-minimo': E(p => (abertura(p) === 'arriba' ? 'maximo' : 'minimo'), 'y = −x² + 4: dice que el vértice es un mínimo', 'confundir máximo y mínimo', 'mixing up maximum and minimum'),
  'cuadrado-del-negativo': E((p, x) => { const X = Q(x); if (signo(X) >= 0) return null; const mal = S(p.a.multiplicar(X.multiplicar(X)).opuesta().sumar(p.b.multiplicar(X)).sumar(p.c)); return nulo(mal, valor(p, X)); }, 'y = x² en x = −3: −9 en vez de 9', 'el cuadrado de un número negativo', 'squaring a negative number'),
  // Movimientos (GEO-24 a 26)
  'traslacion-restando': E((p, v) => nulo(trasladarPunto(p, [S(Q(v[0]).opuesta()), S(Q(v[1]).opuesta())]), trasladarPunto(p, v)), '(1, 2) por el vector (3, −1): (−2, 3)', 'restar el vector en vez de sumarlo', 'subtracting the vector instead of adding it'),
  'vector-cambiado': E((p, v) => nulo(trasladarPunto(p, [v[1], v[0]]), trasladarPunto(p, v)), '(1, 2) por el vector (3, −1): (0, 5)', 'cambiar el orden de las coordenadas del vector', 'swapping the components of the vector'),
  'eje-cambiado': E((p, eje) => (eje === 'origen' ? null : nulo(simetrico(p, eje === 'x' ? 'y' : 'x'), simetrico(p, eje))), 'el simétrico de (2, 3) respecto del eje X: (−2, 3)', 'reflejar en el otro eje', 'reflecting in the other axis'),
  'simetria-de-los-dos': E((p, eje) => (eje === 'origen' ? null : nulo(simetrico(p, 'origen'), simetrico(p, eje))), 'el simétrico de (2, 3) respecto del eje X: (−2, −3)', 'cambiar el signo de las dos coordenadas', 'changing the sign of both coordinates'),
  'giro-sentido': E((p, angulo, sentido) => (angulo === 180 ? null : nulo(girarEnOrigen(p, angulo, sentido === 'horario' ? 'antihorario' : 'horario'), girarEnOrigen(p, angulo, sentido))), '(2, 1) girado 90° antihorario: (1, −2) en vez de (−1, 2)', 'girar en el otro sentido', 'turning the other way'),
  'giro-cambiar-coordenadas': E((p, angulo, sentido) => (angulo === 180 ? null : nulo(cadaPunto(p, ([x, y]) => [y, x]), girarEnOrigen(p, angulo, sentido))), '(2, 1) girado 90°: (1, 2), sin cambiar ningún signo', 'girar 90° cambiando solo el orden', 'rotating 90° by just swapping the coordinates'),
  'giro-180-un-signo': E(p => nulo(cadaPunto(p, ([x, y]) => [S(x.opuesta()), y]), girarEnOrigen(p, 180)), '(2, 1) girado 180°: (−2, 1)', 'girar 180° cambiando un solo signo', 'rotating 180° by changing only one sign'),
});

/** Lo que NO es un error: otra forma de decir lo mismo. */
export const NO_ES_ERROR = Object.freeze({
  'giro-180-sin-sentido': 'Un giro de 180° no tiene sentido: horario y antihorario dan lo mismo.',
  'simetria-central-es-giro-180': 'La simetría respecto del origen y el giro de 180° con centro en el origen son el mismo movimiento.',
  'giro-270-es-90-al-reves': 'Girar 270° en un sentido es girar 90° en el otro.',
  'pendiente-con-cualquier-par': 'La pendiente sale igual con cualquier par de puntos de la recta y restando en cualquier orden (si es el mismo arriba y abajo).',
  'par-con-punto-y-coma': 'En español, (2,5; 3) y (2,5, 3) son el mismo par: leerPar acepta las dos (la coma seguida de espacio separa); (2,5,3) no se entiende y es null.',
});

/** [[id, …args], …] → [{ valor, error }] sin null, sin lo que valga lo mismo que la correcta y sin dos iguales. */
export function distractores(candidatos, correcta) {
  const vistos = new Set([claveValor(correcta)]);
  const salida = [];
  for (const [id, ...args] of candidatos) {
    const e = ERRORES_TIPICOS[id];
    exige(e, 'error', `error típico «${id}» desconocido`);
    const v = e.fn(...args);
    if (v === null || v === undefined) continue;
    const k = claveValor(v);
    if (vistos.has(k)) continue;
    vistos.add(k);
    salida.push({ valor: v, error: id });
  }
  return salida;
}

// ─── Huella ────────────────────────────────────────────────────────────────────

export const huella = huellaFnv;
const normal = v => {
  if (v === null || v === undefined) return 'x';
  if (typeof v === 'number' || v instanceof Fraccion || typeof v === 'string' || typeof v === 'boolean') return typeof v === 'string' || typeof v === 'boolean' ? String(v) : Q(v).clave();
  if (Array.isArray(v)) return `[${v.map(normal).join(',')}]`;
  if (v.tipo === 'trozos') return `T[${v.tramos.map(t => `${t.abiertoDe ? '(' : '['}${normal(t.de)}${normal(t.a)}${t.abiertoA ? ')' : ']'}`).join('')}]`;
  if (v.tipo === 'vertical' && v.x !== undefined) return `v:${normal(v.x)}`;
  if (v.tipo === 'recta') return `r:${normal(v.m)},${normal(v.n)}`;
  return `{${Object.keys(v).sort().map(k => `${k}=${normal(v[k])}`).join('|')}}`;
};
/** El caso normalizado por valor: una recta por dos puntos es su m y su n; 0,5 = 1/2. */
export function normalizarCaso(tipo, datos) {
  const d = { ...datos };
  if (d.recta && d.recta.tipo === undefined && d.recta.p) d.recta = rectaPorDosPuntos(d.recta.p, d.recta.q);
  return `${tipo}|${normal(d)}`;
}
export const huellaCaso = (tipo, datos) => huella(normalizarCaso(tipo, datos));

// ─── Contextos de gráficas ─────────────────────────────────────────────────────
//
// Cada contexto: los ejes (nombre, letra, unidad y paso), la forma de la gráfica y su cota, escrita en `cota` y
// comprobada por `dentroDeCota` (por otro camino que el generador: con las pendientes de la gráfica ya hecha).
// `mesetaArriba` (paseo, bañera y aparcamiento): el máximo se alcanza en un tramo entero (descansa en el parque, se baña); su valor
// se lee sin dudar, pero «¿dónde está el máximo?» o «¿hay un máximo relativo?» no se preguntan con esos contextos.
// Las cotas, con su porqué:
//   paseo       andando, de 3 a 6 km/h; de 2 a 6 km de casa; parada de 10 a 30 min; vuelve a casa; 2 h 30 min como mucho.
//   bici        de 12 a 24 km/h (paseo en bici, no carrera); paradas de 10 a 20 min; hasta 24 km y 2 h.
//   temperatura un día entero (0 a 24 h): mínima de −4 a 18 °C entre las 4 y las 8; máxima entre las 14 y las 16;
//               oscilación del día de 6 a 14 °C; nunca más de 3 °C por hora; a las 24 h, a 4 °C o menos de las 0 h.
//   banera      se llena de 10 a 20 L/min (un grifo de bañera), hasta 100-180 L; baño de 6 a 10 min; se vacía de
//               20 a 45 L/min.
//   deposito    un depósito de 200 a 1200 L que se vacía a caudal constante de 20 a 50 L/min (función afín).
//   taxi        bajada de bandera de 2 a 4 € y de 1 a 1,50 € por km (tarifas de taxi de una ciudad); de 6 a 16 km.
//   aparcamiento por horas o fracción: la primera, de 1 a 3 €; cada una más, de 1 a 2 €; de 4 a 8 h; 12 € como mucho.
//               Discontinua: el tramo de la hora k es (k − 1, k] (abierto a la izquierda, cerrado a la derecha).
//   planta      una planta de semillero: empieza con 2 o 4 cm y crece de 1 a 3 cm por semana (alguna semana, 0);
//               hasta 24 cm en 8 a 12 semanas.
//   pelota      lanzada hacia arriba a mano: h = 10t − 5t² (10 m/s, llega a 5 m en 1 s; a 20 m/s llegaría a 20 m,
//               que a mano no es creíble).
//   cohete      cohete de agua: h = vt − 5t² con v = 20 o 30 m/s (llega a 20 o 45 m; los de verdad pasan de 30 m).

const T_ = (es, en) => Object.freeze({ es, en });
const EJES = {
  tiempoMin: { nombre: T_('Tiempo', 'Time'), letra: 't', unidad: 'min' },
  tiempoH: { nombre: T_('Hora', 'Time'), letra: 't', unidad: 'h' },
  tiempoHoras: { nombre: T_('Tiempo', 'Time'), letra: 't', unidad: 'h' },
  tiempoS: { nombre: T_('Tiempo', 'Time'), letra: 't', unidad: 's' },
  semanas: { nombre: T_('Tiempo', 'Time'), letra: 't', unidad: T_('semanas', 'weeks') },
  distanciaCasa: { nombre: T_('Distancia a casa', 'Distance from home'), letra: 'd', unidad: 'km' },
  distancia: { nombre: T_('Distancia', 'Distance'), letra: 'd', unidad: 'km' },
  temperatura: { nombre: T_('Temperatura', 'Temperature'), letra: 'T', unidad: '°C' },
  litros: { nombre: T_('Agua', 'Water'), letra: 'V', unidad: 'L' },
  km: { nombre: T_('Recorrido', 'Distance'), letra: 'x', unidad: 'km' },
  euros: { nombre: T_('Precio', 'Price'), letra: 'P', unidad: '€' },
  altura: { nombre: T_('Altura', 'Height'), letra: 'h', unidad: 'cm' },
  alturaM: { nombre: T_('Altura', 'Height'), letra: 'h', unidad: 'm' },
};
const C_ = (id, forma, x, y, cota, es, en, extra = {}) => Object.freeze({ id, forma, x: Object.freeze(x), y: Object.freeze(y), cota: Object.freeze(cota), es, en, continua: true, ...extra });

export const CONTEXTOS = Object.freeze([
  C_('paseo', 'ida-y-vuelta', { ...EJES.tiempoMin, paso: 10 }, { ...EJES.distanciaCasa, paso: '0,5' },
    { velocidad: [3, 6], porHora: 60, minY: 2, maxY: 6, maxX: 150, parada: [10, 30] },
    '{n1} sale de casa a dar un paseo andando y vuelve. La gráfica muestra a qué distancia de casa está en cada momento.',
    '{n1} leaves home for a walk and comes back. The graph shows how far from home they are at each moment.', { personajes: 1, mesetaArriba: true }),
  C_('bici', 'ida', { ...EJES.tiempoMin, paso: 10 }, { ...EJES.distancia, paso: 2 },
    { velocidad: [12, 24], porHora: 60, maxY: 24, maxX: 120, parada: [10, 20] },
    '{n1} hace una ruta en bici. La gráfica muestra la distancia recorrida desde la salida.',
    '{n1} goes on a bike ride. The graph shows the distance travelled from the start.', { personajes: 1 }),
  C_('temperatura', 'dia', { ...EJES.tiempoH, paso: 2 }, { ...EJES.temperatura, paso: 2 },
    { minima: [-4, 18], horaMinima: [4, 8], horaMaxima: [14, 16], oscilacion: [6, 14], ritmo: 3, cierre: 4 },
    'La gráfica muestra la temperatura en un pueblo a lo largo de un día, de las 0 h a las 24 h.',
    'The graph shows the temperature in a village during one day, from 0:00 to 24:00.'),
  C_('banera', 'llenar-y-vaciar', { ...EJES.tiempoMin, paso: 2 }, { ...EJES.litros, paso: 20 },
    { llenado: [10, 20], desague: [20, 45], volumen: [100, 180], bano: [6, 10] },
    '{n1} llena la bañera, se baña y la vacía. La gráfica muestra los litros de agua que hay en la bañera.',
    '{n1} fills the bath, has a bath and empties it. The graph shows how many litres of water are in the bath.', { personajes: 1, mesetaArriba: true }),
  C_('deposito', 'afin-baja', { ...EJES.tiempoMin, paso: 2 }, { ...EJES.litros, paso: 100 },
    { caudal: [20, 50], volumen: [200, 1200] },
    'Un depósito de agua se vacía por un grifo que deja salir siempre el mismo caudal. La gráfica muestra el agua que queda.',
    'A water tank empties through a tap that always lets out the same amount per minute. The graph shows the water left.'),
  C_('taxi', 'afin-sube', { ...EJES.km, paso: 1 }, { ...EJES.euros, paso: 1, pasos: [1, 2] },
    { fijo: [2, 4], porKm: ['1', '1,5'], maxX: 16 },
    'Un taxi cobra una cantidad fija al subir (la bajada de bandera) y otra por cada kilómetro. La gráfica muestra el precio del viaje.',
    'A taxi charges a fixed amount when you get in and another amount for each kilometre. The graph shows the price of the journey.'),
  C_('aparcamiento', 'escalones', { ...EJES.tiempoHoras, paso: 1 }, { ...EJES.euros, paso: 1 },
    { primera: [1, 3], otra: [1, 2], horas: [4, 8], maxY: 12 },
    'Un aparcamiento cobra por horas: cada hora empezada se paga entera. La gráfica muestra lo que se paga según el tiempo que está el coche.',
    'A car park charges by the hour: every hour you start, you pay in full. The graph shows how much you pay for the time the car is parked.', { continua: false, mesetaArriba: true }),
  C_('planta', 'crece', { ...EJES.semanas, paso: 1 }, { ...EJES.altura, paso: 2 },
    { inicio: [2, 4], ritmo: [0, 3], maxY: 24, semanas: [8, 12] },
    '{n1} siembra una planta en un semillero y la mide cada semana. La gráfica muestra su altura.',
    '{n1} grows a plant in a seed tray and measures it every week. The graph shows its height.', { personajes: 1 }),
  C_('pelota', 'parabola', { ...EJES.tiempoS, paso: '0,5' }, { ...EJES.alturaM, paso: 1, pasos: [1, 2] },
    { v: [10, 10], g: 5 },
    '{n1} lanza una pelota hacia arriba. La gráfica muestra la altura de la pelota en cada momento.',
    '{n1} throws a ball straight up. The graph shows the height of the ball at each moment.', { personajes: 1 }),
  C_('cohete', 'parabola', { ...EJES.tiempoS, paso: '0,5' }, { ...EJES.alturaM, paso: 2, pasos: [2, 5] },
    { v: [20, 30], g: 5 },
    'En el patio lanzan un cohete de agua hacia arriba. La gráfica muestra la altura del cohete en cada momento.',
    'A water rocket is launched straight up in the playground. The graph shows the height of the rocket at each moment.'),
]);

export function contexto(id) {
  const c = CONTEXTOS.find(k => k.id === id);
  exige(c, 'contexto', `contexto «${id}» desconocido`);
  return c;
}

const elegir = (rng, l) => l[rng.entero(0, l.length - 1)];
/** Parte n en k sumandos ≥ 1 al azar. */
const partir = (rng, n, k) => {
  const cortes = new Set();
  while (cortes.size < k - 1) cortes.add(rng.entero(1, n - 1));
  const c = [0, ...[...cortes].sort((a, b) => a - b), n];
  return c.slice(1).map((v, i) => v - c[i]);
};
const techo = (v, paso) => { const k = Math.ceil(Q(v).dividir(Q(paso)).valor() - 1e-9); return S(Q(paso).multiplicar(k)); };
/**
 * Los ejes del caso. El paso del eje y es el primero de `ctx.y.pasos` (o `ctx.y.paso`) con el que caben los
 * cuadros (MAX_CELDAS) y todos los `vertices` caen en un cruce; ymax se sube al múltiplo siguiente del paso.
 */
function ventana(ctx, xmax, ymin, ymax, vertices = []) {
  for (const paso of (ctx.y.pasos ?? [ctx.y.paso]).map(Q)) {
    const tope = techo(ymax, paso);
    if (!esMultiplo(ymin, paso) || S(tope.restar(Q(ymin)).dividir(paso)).valor() > MAX_CELDAS[1]) continue;
    if (vertices.some(v => !esMultiplo(Q(v[1]), paso))) continue;
    return { x: { min: 0, max: Q(xmax), paso: Q(ctx.x.paso) }, y: { min: Q(ymin), max: tope, paso } };
  }
  return null;
}
/** Quita los vértices en los que no cambia la pendiente (dos tramos seguidos iguales se ven como uno). */
const sinColineales = v => v.filter((p, i) => i === 0 || i === v.length - 1 || (p[1] - v[i - 1][1]) * (v[i + 1][0] - p[0]) !== (v[i + 1][1] - p[1]) * (p[0] - v[i - 1][0]));

const GENERADORES = {
  // Celdas de 10 min y 0,5 km: un tramo de k celdas en x y j en y va a 3j/k km/h (de 3 a 6: k ≤ j ≤ 2k).
  'ida-y-vuelta'(ctx, rng) {
    for (;;) {
      const v = [[0, 0]];
      let t = 0, d = 0;
      const ida = rng.entero(1, 2);
      for (let i = 0; i < ida; i++) { const k = rng.entero(1, 3), j = rng.entero(k, 2 * k); t += k; d += j; v.push([t, d]); }
      t += rng.entero(1, 3); v.push([t, d]);
      const vuelta = d >= 2 ? rng.entero(1, 2) : 1;
      for (const j of partir(rng, d, vuelta)) { const k = rng.entero(Math.ceil(j / 2), j); t += k; d -= j; v.push([t, d]); }
      const maxJ = Math.max(...v.map(p => p[1]));
      if (t > 15 || maxJ > 12 || maxJ < 4) continue;   // de 2 a 6 km: con menos, la gráfica queda aplastada
      const w = sinColineales(v).map(([a, b]) => [a * 10, F(b, 2)]);
      const ejes = ventana(ctx, t * 10, 0, techo(F(maxJ, 2), 1), w);
      if (ejes) return { grafica: poligonal(w), ejes };
    }
  },
  // Celdas de 10 min y 2 km: k celdas en x y j en y van a 12j/k km/h (de 12 a 24: k ≤ j ≤ 2k).
  ida(ctx, rng) {
    for (;;) {
      const v = [[0, 0]];
      let t = 0, d = 0;
      const n = rng.entero(2, 4);
      const parada = n >= 3 && rng.azar() < 0.7 ? rng.entero(1, n - 2) : -1;
      for (let i = 0; i < n; i++) {
        if (i === parada) { t += rng.entero(1, 2); v.push([t, d]); continue; }
        const k = rng.entero(1, 3), j = rng.entero(k, 2 * k); t += k; d += j; v.push([t, d]);
      }
      if (t > 12 || d > 12) continue;
      const w = sinColineales(v).map(([a, b]) => [a * 10, b * 2]);
      const ejes = ventana(ctx, t * 10, 0, d * 2, w);
      if (ejes) return { grafica: poligonal(w), ejes };
    }
  },
  dia(ctx, rng) {
    for (;;) {
      const hMin = elegir(rng, [4, 6, 8]), hMax = elegir(rng, [14, 16]);
      const tMin = 2 * rng.entero(-2, 9), osc = 2 * rng.entero(3, 7), tMax = tMin + osc;
      const t0 = tMin + 2 * rng.entero(1, Math.min(4, osc / 2 - 1)), t24 = t0 + 2 * rng.entero(-2, 2);
      if (!(t24 > tMin && t24 < tMax)) continue;
      const v = [[0, t0], [hMin, tMin]];
      if (rng.azar() < 0.5) { const hM = hMin + 2 * rng.entero(1, (hMax - hMin) / 2 - 1); const tM = tMin + 2 * rng.entero(1, osc / 2 - 1); v.push([hM, tM]); }
      v.push([hMax, tMax], [24, t24]);
      if (v.slice(1).some((p, i) => Math.abs(p[1] - v[i][1]) > 3 * (p[0] - v[i][0]))) continue;
      const ejes = ventana(ctx, 24, Math.min(0, tMin), tMax + 1, v);
      if (ejes) return { grafica: poligonal(sinColineales(v)), ejes };
    }
  },
  // Celdas de 2 min y 20 L.
  'llenar-y-vaciar'(ctx, rng) {
    for (;;) {
      const k1 = rng.entero(3, 5), j = rng.entero(k1, Math.min(2 * k1, 9));   // llenar: 10j/k1 L/min
      if (j < 5) continue;
      const kb = rng.entero(3, 5);
      const [lo, hi] = [Math.ceil((2 * j) / 9), Math.floor(j / 2)];   // vaciar: 10j/k3 L/min, de 20 a 45
      if (lo > hi) continue;
      const k3 = rng.entero(lo, hi);
      const t = k1 + kb + k3;
      if (t > 16) continue;
      const v = [[0, 0], [k1, j], [k1 + kb, j], [t, 0]].map(([a, b]) => [2 * a, 20 * b]);
      const ejes = ventana(ctx, 2 * t, 0, 20 * j, v);
      if (ejes) return { grafica: poligonal(v), ejes };
    }
  },
  'afin-baja'(ctx, rng) {
    for (;;) {
      const caudal = elegir(rng, [20, 25, 30, 40, 50]), T = 2 * rng.entero(5, 12), V0 = caudal * T;
      if (V0 < 200 || V0 > 1200 || V0 % 100) continue;
      const v = [[0, V0], [T, 0]];
      const ejes = ventana(ctx, T, 0, V0, v);
      if (ejes && puntosLegibles({ grafica: poligonal(v), ejes }).length >= 3) return { grafica: poligonal(v), funcion: recta(-caudal, V0), ejes };
    }
  },
  'afin-sube'(ctx, rng) {
    for (;;) {
      const fijo = elegir(rng, [2, 3, 4]), porKm = Q(elegir(rng, ['1', '1,5'])), X = elegir(rng, [6, 8, 10, 12, 14, 16]);
      const v = [[F(0), F(fijo)], [F(X), S(porKm.multiplicar(X).sumar(fijo))]];
      const ejes = ventana(ctx, X, 0, v[1][1], v);
      if (ejes && puntosLegibles({ grafica: poligonal(v), ejes }).length >= 3) return { grafica: poligonal(v), funcion: recta(porKm, fijo), ejes };
    }
  },
  escalones(ctx, rng) {
    for (;;) {
      const p1 = rng.entero(1, 3), p2 = rng.entero(1, 2), H = rng.entero(4, 8);
      const top = p1 + p2 * (H - 1);
      if (top > 12) continue;
      const tramos = Array.from({ length: H }, (_, k) => ({ de: [k, p1 + p2 * k], a: [k + 1, p1 + p2 * k], abiertoDe: true }));
      return { grafica: trozos(tramos), ejes: ventana(ctx, H, 0, Math.min(12, top + 1)) };
    }
  },
  // Celdas de 1 semana y 2 cm: k semanas y j celdas van a 2j/k cm/semana (de 1 a 3, o 0 en una parada).
  crece(ctx, rng) {
    for (;;) {
      const W = elegir(rng, [8, 10, 12]), h0 = elegir(rng, [2, 4]);
      const v = [[0, h0 / 2]];
      let t = 0, h = h0 / 2, parado = false;
      while (t < W) {
        const k = Math.min(W - t, rng.entero(1, 3));
        let j;
        if (!parado && t > 0 && t + k < W && rng.azar() < 0.25) { j = 0; parado = true; } else { const lo = Math.ceil(k / 2), hi = Math.floor((3 * k) / 2); if (lo > hi) continue; j = rng.entero(lo, hi); }
        t += k; h += j; v.push([t, h]);
      }
      if (h > 12) continue;
      const w = sinColineales(v).map(([a, b]) => [a, 2 * b]);
      const ejes = ventana(ctx, W, 0, 2 * h, w);
      if (ejes) return { grafica: poligonal(w), ejes };
    }
  },
  parabola(ctx, rng) {
    const v = elegir(rng, ctx.cota.v), T = (2 * v) / 10;
    const f = parabola(-ctx.cota.g, v, 0);
    return { funcion: f, dominio: [F(0), F(T)], ejes: ventana(ctx, T, 0, valor(f, F(v, 10)), [vertice(f)]) };
  },
};

/** Una gráfica al azar del contexto: { contexto, grafica, funcion?, ejes }. */
export function generarGrafica(ctx, rng) {
  const c = typeof ctx === 'string' ? contexto(ctx) : ctx;
  const r = GENERADORES[c.forma](c, rng);
  return { contexto: c.id, ...r };
}

/** Dos gráficas en los mismos ejes para comparar (paseo o bici): salen juntos del mismo sitio y llegan al mismo. */
export function generarCarrera(ctx, rng) {
  const c = typeof ctx === 'string' ? contexto(ctx) : ctx;
  exige(c.forma === 'ida', 'carrera', 'las carreras son de la bici');
  for (;;) {
    const D = rng.entero(4, 10);   // celdas de 2 km
    const una = () => {
      const v = [[0, 0]];
      let t = 0, d = 0;
      const partes = partir(rng, D, rng.entero(1, Math.min(3, D)));
      const parada = partes.length > 1 && rng.azar() < 0.5 ? rng.entero(1, partes.length - 1) : -1;
      partes.forEach((j, i) => {
        if (i === parada) { t += rng.entero(1, 2); v.push([t, d]); }
        const k = rng.entero(Math.ceil(j / 2), j); t += k; d += j; v.push([t, d]);
      });
      return { v, t };
    };
    const a = una(), b = una();
    if (a.t === b.t || Math.max(a.t, b.t) > 12) continue;
    const g = x => poligonal(x.v.map(([p, q]) => [p * 10, q * 2]));
    return { contexto: c.id, graficas: [g(a), g(b)], ejes: ventana(c, Math.max(a.t, b.t) * 10, 0, D * 2) };
  }
}

/** ¿Respeta el caso la cota de su contexto? Calculado con la gráfica ya hecha, no con el generador. */
export function dentroDeCota(ctx, caso) {
  const c = typeof ctx === 'string' ? contexto(ctx) : ctx;
  const k = c.cota;
  const entre = (x, [a, b]) => cmp(x, a) >= 0 && cmp(x, b) <= 0;
  const lista = caso.graficas ?? (caso.grafica ? [caso.grafica] : []);
  const en = (x, e) => cmp(x, e.min) >= 0 && cmp(x, e.max) <= 0;
  const ej = { x: { min: Q(caso.ejes.x.min), max: Q(caso.ejes.x.max) }, y: { min: Q(caso.ejes.y.min), max: Q(caso.ejes.y.max) } };
  for (const g of lista) for (const t of g.tramos) for (const p of [t.de, t.a]) if (!en(p[0], ej.x) || !en(p[1], ej.y)) return false;
  switch (c.forma) {
    case 'ida-y-vuelta': case 'ida': {
      for (const g of lista) {
        const ts = g.tramos;
        if (!igual(ts[0].de[0], 0) || !igual(ts[0].de[1], 0)) return false;
        if (c.forma === 'ida-y-vuelta' && !igual(ts[ts.length - 1].a[1], 0)) return false;
        if (cmp(ts[ts.length - 1].a[0], k.maxX) > 0) return false;
        for (const t of ts) {
          const v = pendienteTramo(t).multiplicar(k.porHora);
          const dur = t.a[0].restar(t.de[0]);
          if (signo(v) === 0) { if (!entre(dur, k.parada)) return false; continue; }
          if (c.forma === 'ida' && signo(v) < 0) return false;
          if (!entre(signo(v) < 0 ? v.opuesta() : v, k.velocidad)) return false;
        }
        const lejos = maxQ(...ts.map(t => t.a[1]));
        if (cmp(lejos, k.maxY) > 0 || (k.minY !== undefined && cmp(lejos, k.minY) < 0)) return false;
      }
      return true;
    }
    case 'dia': {
      const g = lista[0];
      const e = extremos(g);
      const mn = e.minimoAbsoluto, mx = e.maximoAbsoluto;
      if (!mn || !mx || mn.en.length !== 1 || mx.en.length !== 1) return false;
      if (!entre(mn.valor, k.minima) || !entre(mn.en[0], k.horaMinima) || !entre(mx.en[0], k.horaMaxima)) return false;
      if (!entre(mx.valor.restar(mn.valor), k.oscilacion)) return false;
      if (pendientes(g).some(m => cmp(signo(m) < 0 ? m.opuesta() : m, k.ritmo) > 0)) return false;
      const ts = g.tramos;
      if (!igual(ts[0].de[0], 0) || !igual(ts[ts.length - 1].a[0], 24)) return false;
      const dif = ts[ts.length - 1].a[1].restar(ts[0].de[1]);
      return cmp(signo(dif) < 0 ? dif.opuesta() : dif, k.cierre) <= 0;
    }
    case 'llenar-y-vaciar': {
      const ts = lista[0].tramos;
      if (ts.length !== 3) return false;
      const [m1, m2, m3] = ts.map(pendienteTramo);
      return entre(m1, k.llenado) && signo(m2) === 0 && entre(m3.opuesta(), k.desague) && entre(ts[1].de[1], k.volumen) && entre(ts[1].a[0].restar(ts[1].de[0]), k.bano) && igual(ts[0].de[1], 0) && igual(ts[2].a[1], 0);
    }
    case 'afin-baja': {
      const f = caso.funcion;
      return signo(f.m) < 0 && entre(f.m.opuesta(), k.caudal) && entre(f.n, k.volumen) && mismoValor(recta(pendientes(lista[0])[0], lista[0].tramos[0].de[1]), f);
    }
    case 'afin-sube': {
      const f = caso.funcion;
      return entre(f.n, k.fijo) && entre(f.m, k.porKm) && cmp(lista[0].tramos[0].a[0], k.maxX) <= 0 && igual(lista[0].tramos[0].de[0], 0);
    }
    case 'escalones': {
      const ts = lista[0].tramos;
      if (!entre(F(ts.length), k.horas) || !entre(ts[0].de[1], k.primera)) return false;
      for (let i = 0; i < ts.length; i++) {
        const t = ts[i];
        if (!t.abiertoDe || t.abiertoA || !igual(t.de[0], i) || !igual(t.a[0], i + 1) || !igual(t.de[1], t.a[1])) return false;
        if (i && !entre(t.de[1].restar(ts[i - 1].de[1]), k.otra)) return false;
      }
      return cmp(ts[ts.length - 1].a[1], k.maxY) <= 0 && !esContinua(lista[0]);
    }
    case 'crece': {
      const g = lista[0];
      const ts = g.tramos;
      if (!entre(ts[0].de[1], k.inicio) || !entre(ts[ts.length - 1].a[0], k.semanas) || cmp(ts[ts.length - 1].a[1], k.maxY) > 0) return false;
      return pendientes(g).every(m => entre(m, k.ritmo));
    }
    case 'parabola': {
      const f = caso.funcion;
      if (!igual(f.a, -k.g) || !igual(f.c, 0) || !entre(f.b, k.v)) return false;
      const [h, alto] = vertice(f);
      return cmp(alto, caso.ejes.y.max) <= 0 && igual(caso.dominio[1], h.multiplicar(2));
    }
    default: return false;
  }
}

/** Los puntos de la gráfica del caso que caen en un cruce de la cuadrícula (lo único que se pregunta). */
export function puntosLegibles(caso) {
  if (caso.graficas) return caso.graficas.map(g => puntosLegibles({ ...caso, graficas: undefined, grafica: g }));
  const ex = { min: Q(caso.ejes.x.min), max: Q(caso.ejes.x.max), paso: Q(caso.ejes.x.paso) }, py = Q(caso.ejes.y.paso);
  const n = S(ex.max.restar(ex.min).dividir(ex.paso)).aEntero();
  const salida = [];
  for (let i = 0; i <= n; i++) {
    const x = S(ex.min.sumar(ex.paso.multiplicar(i)));
    if (caso.dominio && (cmp(x, caso.dominio[0]) < 0 || cmp(x, caso.dominio[1]) > 0)) continue;
    const y = caso.grafica ? valorEn(caso.grafica, x) : valor(caso.funcion, x);
    if (y !== null && esMultiplo(S(y.restar(Q(caso.ejes.y.min))), py) && cmp(y, Q(caso.ejes.y.min)) >= 0 && cmp(y, Q(caso.ejes.y.max)) <= 0) salida.push([x, y]);
  }
  return salida;
}

/** Los ejes del caso, listos para `plano` (con nombre y unidad en el idioma). */
export function ejesDe(ctx, caso, idioma = 'es') {
  const c = typeof ctx === 'string' ? contexto(ctx) : ctx;
  const u = e => (typeof e.unidad === 'string' ? e.unidad : e.unidad[idioma]);
  return {
    x: { ...caso.ejes.x, nombre: c.x.nombre[idioma], unidad: u(c.x) },
    y: { ...caso.ejes.y, nombre: c.y.nombre[idioma], unidad: u(c.y) },
  };
}

/** Los elementos del plano para dibujar el caso (la gráfica a trozos o la curva recortada a su dominio). */
export function elementosDe(caso, opciones = {}) {
  if (caso.graficas) return caso.graficas.map((g, i) => ({ tipo: 'trozos', grafica: g, estilo: i ? 'segunda' : 'figura', ...opciones }));
  if (caso.grafica) return [{ tipo: 'trozos', grafica: caso.grafica, ...opciones }];
  // La parábola de los contextos: su dominio es justo el ancho del plano y fuera de él queda bajo el eje (no se ve).
  return [{ tipo: 'parabola', funcion: caso.funcion, ...opciones }];
}

/** El enunciado del contexto (sin pregunta), con un nombre inventado si lleva personaje. */
export function enunciadoGrafica(ctx, caso, idioma = 'es', { nombre = null, rng = null } = {}) {
  const c = typeof ctx === 'string' ? contexto(ctx) : ctx;
  const n1 = nombre ?? (rng ? elegir(rng, NOMBRES) : NOMBRES[0]);
  return (idioma === 'en' ? c.en : c.es).replace(/\{n1\}/g, n1);
}

// ─── DOM: el toque y el teclado sobre un plano ya pintado ──────────────────────

const TEXTOS_TOQUE = {
  es: { cursor: p => `Cursor en ${p}`, puesto: p => `Punto puesto en ${p}`, quitado: p => `Punto quitado de ${p}`, tramo: (i, s) => `Tramo ${i}${s ? ', marcado' : ''}` },
  en: { cursor: p => `Cursor at ${p}`, puesto: p => `Point placed at ${p}`, quitado: p => `Point removed from ${p}`, tramo: (i, s) => `Section ${i}${s ? ', selected' : ''}` },
};

/**
 * Pone el toque y el teclado en el <svg> de un `plano` (solo en el navegador; lo que decide, en las funciones puras
 * de arriba). Modos:
 *   'punto'  un cruce: tocar o arrastrar mueve el cursor (alCambiar); Enter, espacio o, si los cuadros son de 44 px
 *            o más, soltar el dedo, lo eligen (alElegir). Flechas: un paso; Home: el origen.
 *   'puntos' hasta `max` cruces: tocar pone o quita; arrastrar uno puesto lo mueve; con el teclado, el cursor y Enter.
 *   'tramos' los `tramos` de tramosDelEje: tocar uno lo marca o lo desmarca; flechas izquierda y derecha y Enter.
 * Devuelve { obtener, poner, bloquear, marcar, destruir }.
 */
export function activarPlano(svg, marco, opciones = {}) {
  const { modo = 'punto', max = 1, tramos = [], alCambiar = () => {}, alElegir = () => {}, idioma = 'es' } = opciones;
  const doc = svg.ownerDocument;
  const NS = 'http://www.w3.org/2000/svg';
  const T = TEXTOS_TOQUE[idioma] ?? TEXTOS_TOQUE.es;
  const capa = doc.createElementNS(NS, 'g');
  capa.setAttribute('class', 'graf-capa');
  svg.appendChild(capa);
  svg.setAttribute('tabindex', '0');
  svg.setAttribute('role', 'application');
  const vivo = doc.createElement('span');
  vivo.setAttribute('aria-live', 'polite');
  vivo.setAttribute('style', 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)');
  svg.parentNode?.insertBefore(vivo, svg.nextSibling);
  let cursor = null, puestos = [], seleccion = [], foco = 0, bloqueado = false, arrastrando = null;
  let marcas = [];
  const circulo = (p, attrs) => {
    const c = doc.createElementNS(NS, 'circle');
    const [x, y] = aSvg(marco, p);
    c.setAttribute('cx', x); c.setAttribute('cy', y);
    for (const [k, v] of Object.entries(attrs)) c.setAttribute(k, v);
    capa.appendChild(c);
  };
  const pintar = () => {
    while (capa.firstChild) capa.removeChild(capa.firstChild);
    if (modo === 'tramos') tramos.forEach((t, i) => {
      const r = doc.createElementNS(NS, 'rect');
      for (const [k, v] of Object.entries({ x: t.zona.x, y: t.zona.y, width: t.zona.w, height: t.zona.h, rx: 4 })) r.setAttribute(k, v);
      r.setAttribute('fill', seleccion.includes(i) ? RESALTE : 'transparent');
      r.setAttribute('fill-opacity', seleccion.includes(i) ? '0.35' : '0');
      if (i === foco && doc.activeElement === svg) { r.setAttribute('stroke', RESALTE); r.setAttribute('stroke-width', '2'); r.setAttribute('stroke-dasharray', '4 3'); }
      capa.appendChild(r);
    });
    for (const p of puestos) circulo(p, { r: 6, fill: RESALTE, stroke: '#fff', 'stroke-width': 2 });
    for (const { p, clase } of marcas) circulo(p, { r: 8, fill: 'none', stroke: clase === 'bien' ? '#15803d' : '#b91c1c', 'stroke-width': 3 });
    if (cursor && modo !== 'tramos') circulo(cursor, { r: Math.max(9, marco.s * 0.35), fill: RESALTE, 'fill-opacity': 0.18, stroke: RESALTE, 'stroke-width': 2.5 });
  };
  const decir = t => { vivo.textContent = t; };
  const estado = () => (modo === 'tramos' ? seleccion.map(i => tramos[i]) : modo === 'puntos' ? puestos : cursor);
  const aViewBox = ev => {
    const r = svg.getBoundingClientRect();
    const [vx, vy, vw, vh] = marco.viewBox;
    const k = Math.min(r.width / vw, r.height / vh);
    return [vx + (ev.clientX - r.left - (r.width - vw * k) / 2) / k, vy + (ev.clientY - r.top - (r.height - vh * k) / 2) / k];
  };
  const moverA = p => { cursor = p; pintar(); decir(T.cursor(parATexto(p, idioma))); alCambiar(estado()); };
  const confirmar = () => {
    if (!cursor) return;
    if (modo === 'puntos') {
      const antes = puestos.length;
      puestos = ponerPunto(puestos, cursor, max);
      decir((puestos.length < antes ? T.quitado : T.puesto)(parATexto(cursor, idioma)));
      pintar(); alCambiar(estado());
      if (puestos.length === max) alElegir(estado());
    } else alElegir(cursor);
  };
  const alPulsar = ev => {
    if (bloqueado) return;
    const q = aViewBox(ev);
    if (modo === 'tramos') {
      const i = tramoEn(marco, tramos, q);
      if (i < 0) return;
      foco = i; seleccion = alternar(seleccion, i); pintar();
      decir(T.tramo(i + 1, seleccion.includes(i))); alCambiar(estado());
      return;
    }
    const p = deSvg(marco, q);
    svg.setPointerCapture?.(ev.pointerId);
    if (modo === 'puntos') {
      const k = puestos.findIndex(r => mismoPunto(r, p));
      arrastrando = { desde: p, indice: k, movido: false };
      cursor = p; pintar();
      return;
    }
    arrastrando = { desde: p, movido: false };
    moverA(p);
  };
  const alMover = ev => {
    if (!arrastrando || bloqueado) return;
    const p = deSvg(marco, aViewBox(ev));
    if (cursor && mismoPunto(p, cursor)) return;
    arrastrando.movido = true;
    if (modo === 'puntos' && arrastrando.indice >= 0) { puestos = puestos.map((r, i) => (i === arrastrando.indice ? p : r)); cursor = p; pintar(); alCambiar(estado()); return; }
    moverA(p);
  };
  const alSoltar = () => {
    if (!arrastrando || bloqueado) { arrastrando = null; return; }
    const a = arrastrando; arrastrando = null;
    if (modo === 'puntos') { if (!(a.indice >= 0 && a.movido)) confirmar(); return; }
    if (confirmarAlTocar(marco, svg.getBoundingClientRect().width)) alElegir(cursor);
  };
  const alTeclear = ev => {
    if (bloqueado) return;
    if (modo === 'tramos') {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { foco = Math.max(0, Math.min(tramos.length - 1, foco + (ev.key === 'ArrowRight' ? 1 : -1))); decir(T.tramo(foco + 1, seleccion.includes(foco))); pintar(); ev.preventDefault(); }
      if (ev.key === 'Enter' || ev.key === ' ') { seleccion = alternar(seleccion, foco); decir(T.tramo(foco + 1, seleccion.includes(foco))); pintar(); alCambiar(estado()); ev.preventDefault(); }
      return;
    }
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home'].includes(ev.key)) { moverA(moverCursor(marco, cursor, ev.key)); ev.preventDefault(); }
    if (ev.key === 'Enter' || ev.key === ' ') { if (!cursor) moverA(moverCursor(marco, null, 'Home')); else confirmar(); ev.preventDefault(); }
  };
  const alEnfocar = () => { if (modo !== 'tramos' && !cursor) moverA(moverCursor(marco, null, 'Home')); else pintar(); };
  svg.addEventListener('pointerdown', alPulsar);
  svg.addEventListener('pointermove', alMover);
  svg.addEventListener('pointerup', alSoltar);
  svg.addEventListener('pointercancel', alSoltar);
  svg.addEventListener('keydown', alTeclear);
  svg.addEventListener('focus', alEnfocar);
  svg.addEventListener('blur', pintar);
  pintar();
  return {
    obtener: estado,
    poner(valor) {
      if (modo === 'tramos') seleccion = [...valor]; else if (modo === 'puntos') puestos = valor.map(P); else cursor = valor ? P(valor) : null;
      pintar();
    },
    bloquear() { bloqueado = true; svg.setAttribute('tabindex', '-1'); svg.style.cursor = 'default'; },
    marcar(p, clase = 'bien') { const q = P(p); marcas = [...marcas.filter(m => !mismoPunto(m.p, q)), { p: q, clase }]; pintar(); },
    destruir() {
      for (const [ev, fn] of [['pointerdown', alPulsar], ['pointermove', alMover], ['pointerup', alSoltar], ['pointercancel', alSoltar], ['keydown', alTeclear], ['focus', alEnfocar], ['blur', pintar]]) svg.removeEventListener(ev, fn);
      capa.remove(); vivo.remove();
    },
  };
}
