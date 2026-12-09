// Contador de un ejercicio: puntos, vidas y racha. Y el tiempo y las fechas.
//
// Modelo (decisión de Juan Luis del 2026-10-08, antes de que ningún alumno
// usara las prácticas; sustituye al «10 aciertos, +2 por fallo, tope 20»):
//
//   - El alumno tiene que llegar a OBJETIVO puntos. Cada acierto da 1 punto.
//   - RACHA aciertos seguidos dan EXTRA punto(s) más (y una felicitación).
//   - Cada fallo quita PENALIZACION puntos (nunca por debajo de 0) y una vida.
//     Sin vidas, el ejercicio vuelve a empezar: puntos a 0 y vidas nuevas.
//     Los fallos acumulados se conservan: son lo que ve el profesor.
//   - «No lo sé» (decisión del 2026-11-12): el alumno puede pedir la explicación
//     de un ítem en vez de contestarlo. No es un fallo: no quita vida ni se suma
//     a `fallos`. Corta la racha, y cada AYUDAS_POR_PUNTO ayudas quitan 1 punto
//     (nunca por debajo de 0). Las ayudas se cuentan aparte, en `ayudas`, que
//     solo existe cuando se ha pedido alguna.
//   - Retos (tarea 205, 2026-11-16): un ejercicio puede dar varios puntos de
//     golpe (`sumar`: al completar una tabla, 1 punto por pieza) y puede ser
//     «sin vidas» (`sinVidas`): un intento fallido cuenta en `fallos` y corta la
//     racha, pero no quita puntos ni vidas ni reinicia.
//
// Los valores están aquí, en un solo sitio, para ajustarlos cuando se vea
// cómo reaccionan los alumnos. Un ejercicio puede declarar su propio
// `objetivo`, `penalizacion`, `vidas` y `sinVidas` (ver ../plantilla/practica.js).
export const OBJETIVO = 10;
export const PENALIZACION = 1;
export const VIDAS = 5;
export const RACHA = 5;
export const EXTRA = 1;
export const AYUDAS_POR_PUNTO = 3;

/**
 * `aciertos` son los del intento en curso (vuelven a 0 al perder las vidas:
 * los ejercicios por pasos, como la criba, lo usan como número de paso).
 * `fallos` acumula todos, también los de intentos anteriores. `rapidos` no lo
 * usa la base (siempre 0): está para que los documentos de Firestore de
 * `divisores` y de `practicas` tengan la misma forma.
 */
export function ejercicioNuevo(objetivo = OBJETIVO, vidas = VIDAS) {
  return { puntos: 0, objetivo, vidas, racha: 0, aciertos: 0, fallos: 0, rapidos: 0, reinicios: 0, terminado: false, dia: 0, repeticiones: 0 };
}

/**
 * Anota una respuesta y devuelve el ejercicio nuevo (el de entrada no se toca).
 * Las `pistas` (ayudas usadas en el ítem) se suman a los fallos sin tocar los
 * puntos ni las vidas. `vidas` son las que se reponen al perderlas todas. Con
 * `sinVidas`, un fallo solo se cuenta (y corta la racha): ni puntos ni vidas.
 */
export function anotar(ej, acierto, dia = 0, { penalizacion = PENALIZACION, vidas = VIDAS, racha = RACHA, extra = EXTRA, pistas = 0, sinVidas = false } = {}) {
  if (ej.terminado) return ej;
  const sig = { ...ej };
  sig.fallos += pistas;
  if (acierto) {
    sig.aciertos++;
    sig.racha++;
    sig.puntos++;
    if (racha > 0 && sig.racha % racha === 0) sig.puntos += extra;
    if (sig.puntos >= sig.objetivo) { sig.puntos = sig.objetivo; sig.terminado = true; sig.dia = dia; }
  } else if (sinVidas) {
    sig.fallos++;
    sig.racha = 0;
  } else {
    sig.fallos++;
    sig.racha = 0;
    sig.puntos = Math.max(0, sig.puntos - penalizacion);
    sig.vidas--;
    if (sig.vidas <= 0) { sig.puntos = 0; sig.aciertos = 0; sig.vidas = vidas; sig.reinicios++; }
  }
  return sig;
}

/**
 * Suma `k` puntos de golpe (un reto: 1 punto por pieza de una tabla completa) y
 * devuelve el ejercicio nuevo (el de entrada no se toca). Cuenta como UN acierto
 * (un ítem resuelto: así el ejercicio sale como empezado), no como `k`, y no
 * mueve la racha. Al llegar al objetivo, el ejercicio queda terminado.
 */
export function sumar(ej, k, dia = 0) {
  if (ej.terminado) return ej;
  const n = Math.max(0, Math.floor(k) || 0);
  const sig = { ...ej, aciertos: ej.aciertos + 1, puntos: ej.puntos + n };
  if (sig.puntos >= sig.objetivo) { sig.puntos = sig.objetivo; sig.terminado = true; sig.dia = dia; }
  return sig;
}

/**
 * Anota un «No lo sé» y devuelve el ejercicio nuevo (el de entrada no se toca):
 * una ayuda más, la racha a 0 y, cada `cada` ayudas, 1 punto menos. Ni vidas
 * ni fallos. `ayudas` es acumulado, como `fallos`: no vuelve a 0 al perder las vidas.
 */
export function ayudar(ej, { cada = AYUDAS_POR_PUNTO } = {}) {
  if (ej.terminado) return ej;
  const sig = { ...ej, ayudas: (ej.ayudas ?? 0) + 1, racha: 0 };
  if (cada > 0 && sig.ayudas % cada === 0) sig.puntos = Math.max(0, sig.puntos - 1);
  return sig;
}

/** Cuántas ayudas lleva gastadas del grupo en curso: 0, 1… `cada` − 1 (a la siguiente de `cada` − 1 se paga). */
export const ayudasDelGrupo = (ej, cada = AYUDAS_POR_PUNTO) => (cada > 0 ? (ej.ayudas ?? 0) % cada : 0);

/**
 * Qué ha pasado entre dos estados seguidos del contador, para el feedback:
 * puntos ganados o perdidos, si ha habido punto extra por la racha y si se
 * han perdido todas las vidas (el ejercicio vuelve a empezar).
 */
export function queHaPasado(antes, despues) {
  const reinicio = despues.reinicios > antes.reinicios;
  return {
    ganados: Math.max(0, despues.puntos - antes.puntos),
    perdidos: reinicio ? antes.puntos : Math.max(0, antes.puntos - despues.puntos),
    // Solo un acierto suelto mueve la racha: los puntos de golpe de `sumar` no son «extra».
    extra: despues.aciertos > antes.aciertos && despues.racha > antes.racha && despues.puntos - antes.puntos > 1,
    reinicio,
    vidas: despues.vidas,
  };
}

/**
 * Encaja un progreso guardado con otra versión del contador: uno guardado
 * con el modelo antiguo (con `pendientes`, sin `puntos`) y uno cuyo objetivo
 * o vidas han cambiado después. Un ejercicio terminado sigue terminado,
 * fueran cuales fueran las normas con las que se terminó.
 */
export function migrarProgreso(ej, { objetivo = OBJETIVO, vidas = VIDAS } = {}) {
  if (ej.terminado) return ej.puntos === undefined ? { ...ejercicioNuevo(objetivo, vidas), ...ej, puntos: objetivo, objetivo } : ej;
  if (ej.puntos === undefined) return { ...ejercicioNuevo(objetivo, vidas), fallos: ej.fallos ?? 0 };
  if (ej.objetivo === objetivo && ej.vidas <= vidas) return ej;
  return { ...ej, objetivo, puntos: Math.min(ej.puntos, objetivo - 1), vidas: Math.min(ej.vidas, vidas) };
}

// --- Tiempo (tarea 279, 2026-12-09) -----------------------------------------
//
// `seg`: segundos de trabajo activo en un ejercicio hasta terminarlo. Cada
// respuesta (también un intento fallido, una suma de golpe y un «No lo sé»)
// suma el tiempo con la página a la vista desde la respuesta anterior (o desde
// que se abrió el ejercicio), con un tope de TOPE_SEG por respuesta: quien deja
// la pestaña abierta y se va no suma media hora. Leer la introducción, el
// feedback y la explicación de la ayuda entra en la respuesta siguiente.
// No se mide lo que se hace después de terminar (repeticiones) ni un ejercicio
// que se empezó sin medir (antes de la tarea 279): sin `seg` es «no medido»,
// que no es lo mismo que 0. Por eso `ejercicioNuevo` no lo lleva: se crea en la
// primera respuesta de un ejercicio sin empezar (`medible`, `sumarSeg`).

/** Tope de segundos por respuesta (ver ENTREGA de la tarea 279: por qué 180 y no 120). */
export const TOPE_SEG = 180;

const n0 = x => (Number.isFinite(x) ? x : 0);

/** ¿Hay algo hecho en el ejercicio? (terminado, una respuesta, un reinicio o una ayuda). */
export const empezado = ej => Boolean(ej?.terminado) || n0(ej?.aciertos) + n0(ej?.fallos) + n0(ej?.reinicios) + n0(ej?.ayudas) > 0;

/**
 * ¿Se mide el tiempo de este ejercicio? Sí si ya se está midiendo (`seg` es un
 * número) o si está sin empezar; no si está terminado o si se empezó antes de
 * medir (contaría solo una parte, como si fuera el total).
 */
export const medible = ej => !ej?.terminado && (Number.isFinite(ej?.seg) || !empezado(ej));

/** El ejercicio con `s` segundos más en `seg` (el de entrada no se toca). */
export const sumarSeg = (ej, s) => ({ ...ej, seg: n0(ej.seg) + Math.max(0, Math.round(n0(s))) });

/**
 * Cronómetro de trabajo activo. `marcar()` devuelve los segundos (redondeados,
 * con el tope) desde la marca anterior, sin contar el tiempo con la página
 * oculta, y vuelve a empezar. Parado (`parar`, o recién creado) no cuenta nada;
 * `arrancar(oculta)` empieza de cero. `ahora` es inyectable para los tests.
 */
export function crearCronometro({ ahora = () => Date.now(), tope = TOPE_SEG } = {}) {
  let enMarcha = false;
  let oculta = false;
  let acumulado = 0;   // ms a la vista ya contados desde la última marca
  let desde = 0;       // desde cuándo corre el tramo a la vista en curso
  const tramo = () => (enMarcha && !oculta ? Math.max(0, ahora() - desde) : 0);
  return {
    arrancar(estaOculta = false) { enMarcha = true; oculta = Boolean(estaOculta); acumulado = 0; desde = ahora(); },
    parar() { enMarcha = false; acumulado = 0; },
    /** La página se oculta (`true`) o vuelve a verse (`false`). */
    visibilidad(estaOculta) {
      const o = Boolean(estaOculta);
      if (o === oculta) return;
      acumulado += tramo();
      oculta = o;
      desde = ahora();
    },
    marcar() {
      if (!enMarcha) return 0;
      const ms = acumulado + tramo();
      acumulado = 0;
      desde = ahora();
      return Math.min(tope, Math.round(ms / 1000));
    },
  };
}

// --- Fechas -----------------------------------------------------------------

const ORIGEN = Date.UTC(2026, 8, 1); // 1 de septiembre de 2026 = día 0

/** Días desde el 1-9-2026 (en la fecha local del alumno), entre 0 y 1023. */
export function diaDe(fecha) {
  const utc = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  return Math.max(0, Math.min(1023, Math.round((utc - ORIGEN) / 86400000)));
}

/** «7/10/2026» a partir del número de día. */
export function fechaDeDia(dia) {
  const f = new Date(ORIGEN + dia * 86400000);
  return `${f.getUTCDate()}/${f.getUTCMonth() + 1}/${f.getUTCFullYear()}`;
}
