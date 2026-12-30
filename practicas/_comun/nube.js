// Progreso en la nube compartido entre aparatos (tarea 38 del reparto PU2).
//
// Cada alumno tiene, por práctica, un documento de Firestore
// `{slug}--{código}` con su progreso, en el espacio de su profesor
// (`practicas-espacios/{uid}/progreso-libre`; hasta la tarea 71, también en la
// colección `practicas` del modo antiguo). El alumno
// puede LEER su documento (regla `allow get`, nunca `list`) y la app fusiona
// lo de la nube con lo del navegador antes de subir nada: así se puede seguir
// desde cualquier aparato entrando con el mismo código, y un aparato no
// machaca en la nube lo que subió otro.
//
// Todo por REST (sin el SDK de Firebase: los alumnos no tienen cuenta). Sin
// red, o sin documento (alumno nuevo, 404), se sigue con lo del navegador sin
// bloquear al alumno. Lo que no se resuelve: dos aparatos abiertos a la vez y
// respondiendo a la vez pueden pisarse (no hay transacciones por REST sin
// autenticación); cada subida vuelve a leer y fusionar, y lo que un aparato
// tenga en su navegador vuelve a subir en cuanto se entra con él.

import { firebaseConfig } from '../../src/config.js';
import { adaptarProgreso } from './catalogo.js';

/** Lo que espera como mucho la lectura antes de seguir con lo del navegador. */
export const ESPERA_LECTURA = 4000;

/**
 * Campos que se acumulan: en la fusión, el máximo de los dos. `seg` (tarea 279) es el
 * tiempo activo; si un lado no lo tiene (no medido, o de antes de medir), se queda el del otro.
 */
const ACUMULADOS = ['fallos', 'reinicios', 'repeticiones', 'rapidos', 'en_aciertos', 'en_fallos', 'ayudas', 'seg'];

const esObjeto = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const numero = x => (Number.isFinite(x) ? x : 0);

/** JSON con las claves ordenadas: dos objetos iguales dan el mismo texto. */
export function canonico(x) {
  if (Array.isArray(x)) return `[${x.map(canonico).join(',')}]`;
  if (esObjeto(x)) return `{${Object.keys(x).sort().map(k => `${JSON.stringify(k)}:${canonico(x[k])}`).join(',')}}`;
  return JSON.stringify(x ?? null);
}

/** Un ejercicio sin terminar nunca pasa de objetivo − 1 puntos (lo que dice el contador). */
function conTope(e) {
  if (!e.terminado && Number.isFinite(e.puntos) && Number.isFinite(e.objetivo) && e.puntos > e.objetivo - 1) {
    return { ...e, puntos: Math.max(0, e.objetivo - 1) };
  }
  return e;
}

/** Día de terminar para comparar: el más temprano gana; el 0 es «no se sabe» y pierde. */
const diaParaComparar = e => (e.dia > 0 ? e.dia : Infinity);

/**
 * Compara dos ejercicios: positivo si `a` va más avanzado que `b`. Orden total
 * (el último criterio es el texto canónico), para que la fusión sea conmutativa.
 *   - terminado gana a sin terminar;
 *   - entre dos terminados, el que se terminó antes (es el día de verdad);
 *   - entre dos sin terminar, más puntos; luego más aciertos y más vidas.
 */
function comparar(a, b) {
  if (Boolean(a.terminado) !== Boolean(b.terminado)) return a.terminado ? 1 : -1;
  if (a.terminado) {
    const da = diaParaComparar(a), db = diaParaComparar(b);
    if (da !== db) return da < db ? 1 : -1;
  } else {
    for (const campo of ['puntos', 'aciertos', 'vidas']) {
      const d = numero(a[campo]) - numero(b[campo]);
      if (d) return d;
    }
  }
  // Sin los acumulados: así el resultado de una fusión se compara con el otro
  // lado igual que el ganador (y fusionar otra vez no cambia nada).
  const ca = canonico(sinAcumulados(a)), cb = canonico(sinAcumulados(b));
  return ca === cb ? 0 : ca > cb ? 1 : -1;
}

function sinAcumulados(e) {
  const copia = { ...e };
  for (const campo of ACUMULADOS) delete copia[campo];
  return copia;
}

/**
 * Fusiona dos estados de UN ejercicio (tal como los guarda la base:
 * { puntos, objetivo, vidas, racha, aciertos, fallos, reinicios, terminado, dia… }).
 * Gana entero el más avanzado (puntos, vidas, racha, aciertos y día van juntos:
 * los ejercicios por pasos usan `aciertos` como número de paso); de los
 * acumulados (fallos, reinicios, repeticiones, seg…) se queda el máximo.
 * Conmutativa, asociativa e idempotente; nunca deja sin terminar algo terminado.
 * Un lado nulo (no lo ha empezado en ese aparato) no cuenta.
 */
export function fusionarEjercicio(a, b) {
  if (!esObjeto(a)) return esObjeto(b) ? conTope(b) : null;
  if (!esObjeto(b)) return conTope(a);
  const [x, y] = [conTope(a), conTope(b)];
  const gana = comparar(x, y) >= 0 ? x : y;
  const otro = gana === x ? y : x;
  const fusion = { ...gana };
  for (const campo of ACUMULADOS) {
    if (gana[campo] !== undefined || otro[campo] !== undefined) fusion[campo] = Math.max(numero(gana[campo]), numero(otro[campo]));
  }
  return fusion;
}

/** Fusiona dos listas de ejercicios (una práctica), posición a posición. */
export function fusionarProgreso(a, b) {
  const la = Array.isArray(a) ? a : [], lb = Array.isArray(b) ? b : [];
  return Array.from({ length: Math.max(la.length, lb.length) }, (_, n) => fusionarEjercicio(la[n], lb[n]));
}

// --- Firestore por REST ------------------------------------------------------------

/** Id del documento de una práctica libre: `{slug}--{código}`. */
export const idDocumentoPractica = (slug, codigo) => `${slug}--${codigo}`;

/** Id del documento de una práctica dentro de una tarea v2: `t{id}--{slug}--{código}`. */
export const idDocumentoTarea = (tareaId, slug, codigo) => `t${tareaId}--${slug}--${codigo}`;

/** Clave del navegador del progreso de una práctica dentro de una tarea: `practicas.v1.{slug}.{código}.t{id}`. */
export const claveProgresoTarea = (slug, codigo, tareaId) => `practicas.v1.${slug}.${codigo}.t${tareaId}`;

/**
 * URL REST del documento `id` (por defecto `{slug}--{código}`) de la colección
 * `coleccion` (la de un espacio: `coleccionEspacio`), o null si no hay Firebase
 * configurado o no se dice la colección (desde la tarea 71 no hay una por defecto).
 */
export function urlDocumento(slug, codigo, config = firebaseConfig, { coleccion = null, id = idDocumentoPractica(slug, codigo) } = {}) {
  if (!config?.apiKey || !config?.projectId || !coleccion) return null;
  return `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${coleccion}/${id}?key=${config.apiKey}`;
}

/** URL REST de la asignación de un alumno, `{coleccion}/{código}`, o null sin Firebase o sin colección. */
export function urlAsignacion(codigo, config = firebaseConfig, coleccion = null) {
  return urlDocumento(null, codigo, config, { coleccion, id: codigo });
}

// --- Espacio de un profesor (varios profesores, tarea 62) --------------------------
//
// Los datos de cada profesor viven en subcolecciones de `practicas-espacios/{uid}`.
// Los lectores de arriba reciben la colección como parámetro: se les pasa
// `coleccionEspacio(uid, 'progreso-libre')`, que lleva barras y va tal cual en la URL.

/** Qué subcolecciones tiene un espacio (DISENO.md, C.1). */
export const SUBCOLECCIONES_ESPACIO = ['progreso-libre', 'progreso-tareas', 'asignaciones', 'fallos'];
export const COLECCION_ESPACIOS = 'practicas-espacios';
export const COLECCION_BUSQUEDA = 'practicas-alumnos';

/** Ruta de una subcolección del espacio de `uid`: `practicas-espacios/{uid}/{que}`. */
export function coleccionEspacio(uid, que) {
  if (typeof uid !== 'string' || !/^[A-Za-z0-9]{1,128}$/.test(uid)) throw new Error('uid de profesor no válido');
  if (!SUBCOLECCIONES_ESPACIO.includes(que)) throw new Error(`subcolección desconocida: ${que}`);
  return `${COLECCION_ESPACIOS}/${uid}/${que}`;
}

/** URL REST de la fila de búsqueda de un código secreto (`practicas-alumnos/{código}`), o null sin Firebase. */
export function urlBusqueda(codigo, config = firebaseConfig) {
  return urlDocumento(null, codigo, config, { coleccion: COLECCION_BUSQUEDA, id: codigo });
}

/** URL REST de la configuración de tareas de un profesor (`practicas-espacios/{uid}/config/tareas`), o null sin Firebase. */
export function urlConfig(uid, config = firebaseConfig) {
  coleccionEspacio(uid, 'progreso-libre');   // solo para validar el uid
  return urlDocumento(null, null, config, { coleccion: `${COLECCION_ESPACIOS}/${uid}/config`, id: 'tareas' });
}

/**
 * Lo que dice una fila de búsqueda leída por REST: { profesor, n } o null si no se entiende.
 * Con la marca de curso (P2E, tarea 03), además `curso` (entero de 1 a 4) y `pendientes` (lista de
 * cursos, enteros de 1 a 3), solo si están y valen: un campo que no vale se lee como si no estuviera.
 */
export function leerBusquedaRest(json) {
  const campos = json?.fields;
  const profesor = campos?.profesor?.stringValue;
  const n = Number(campos?.n?.integerValue);
  if (!(typeof profesor === 'string' && profesor && Number.isInteger(n) && n >= 1)) return null;
  const entero = v => (v?.integerValue === undefined ? NaN : Number(v.integerValue));
  const curso = entero(campos.curso);
  const lista = campos.pendientes?.arrayValue;
  const pendientes = lista ? (lista.values ?? []).map(entero) : null;   // lista vacía: Firestore omite «values»
  return {
    profesor, n,
    ...(Number.isInteger(curso) && curso >= 1 && curso <= 4 && { curso }),
    ...(pendientes && pendientes.length <= 3 && pendientes.every(c => Number.isInteger(c) && c >= 1 && c <= 3) && { pendientes }),
  };
}

/** El texto JSON de la configuración leída por REST, o null si no se entiende. */
export function leerConfigRest(json) {
  const texto = json?.fields?.json?.stringValue;
  return typeof texto === 'string' ? texto : null;
}

/**
 * Por qué ha fallado una respuesta HTTP que no es ok, cuando importa distinguirlo
 * de «sin red» (tarea 210): 'cuota' (429, la cuota diaria de lecturas de Firestore
 * agotada: el servidor contesta, pero no lee) o 'servidor' (5xx). null en lo demás.
 * Va en el campo `motivo`, junto a `estado: 'error'`, que sigue siendo el mismo
 * para quien no lo mire: sin red no hay `motivo`.
 */
export function motivoDeFallo(status) {
  if (status === 429) return 'cuota';
  if (status >= 500 && status <= 599) return 'servidor';
  return null;
}

/** `{ motivo }` si el fallo es de cuota o del servidor; si no, nada (para esparcirlo en el resultado). */
const conMotivo = status => { const motivo = motivoDeFallo(status); return motivo ? { motivo } : {}; };

/** GET con tiempo máximo: { estado: 'ok', json } | 'vacio' (404) | 'prohibido' (403) | 'error' (con `motivo` si es 429 o 5xx). Nunca lanza. */
async function pedirJson(url, { fetch: pedir = globalThis.fetch, espera = ESPERA_LECTURA } = {}) {
  if (!url || typeof pedir !== 'function') return { estado: 'error', json: null };
  const control = typeof AbortController === 'function' ? new AbortController() : null;
  let reloj;
  try {
    const tiempo = new Promise((_, rechazar) => { reloj = setTimeout(() => { control?.abort(); rechazar(new Error('tiempo')); }, espera); });
    const respuesta = await Promise.race([pedir(url, { method: 'GET', signal: control?.signal, cache: 'no-store' }), tiempo]);
    if (respuesta.status === 404) return { estado: 'vacio', json: null };
    if (respuesta.status === 403) return { estado: 'prohibido', json: null };
    if (!respuesta.ok) return { estado: 'error', json: null, ...conMotivo(respuesta.status) };
    return { estado: 'ok', json: await Promise.race([respuesta.json(), tiempo]) };
  } catch {
    return { estado: 'error', json: null };
  } finally {
    clearTimeout(reloj);
  }
}

/** Lee a qué profesor pertenece un código secreto: { estado, profesor, n } (estados de `pedirJson`; 'error' si es ilegible). */
export async function leerBusqueda(codigo, { config = firebaseConfig, ...opciones } = {}) {
  const r = await pedirJson(urlBusqueda(codigo, config), opciones);
  if (r.estado !== 'ok') return { estado: r.estado, profesor: null, n: null };
  const leido = leerBusquedaRest(r.json);
  return leido ? { estado: 'ok', ...leido } : { estado: 'error', profesor: null, n: null };
}

/** Lee la configuración de tareas de un profesor: { estado, json } con el texto JSON sin interpretar. */
export async function leerConfig(uid, { config = firebaseConfig, ...opciones } = {}) {
  const r = await pedirJson(urlConfig(uid, config), opciones);
  if (r.estado !== 'ok') return { estado: r.estado, json: null, ...(r.motivo && { motivo: r.motivo }) };
  const texto = leerConfigRest(r.json);
  return texto === null ? { estado: 'error', json: null } : { estado: 'ok', json: texto };
}

/**
 * Lo que dice una asignación leída por REST: { tareas: [ids] } o null si no se entiende.
 * Con la marca del alumno (tarea 281), además `breve: true` y `plazos: { id: 'AAAA-MM-DD' }`
 * (solo si están: un documento antiguo da lo de siempre). Un plazo que no es texto se ignora.
 */
export function leerAsignacionRest(json) {
  const campos = json?.fields;
  const valores = campos?.tareas?.arrayValue?.values;
  let tareas;
  if (valores === undefined && campos?.tareas?.arrayValue) tareas = [];   // lista vacía: Firestore omite «values»
  else if (!Array.isArray(valores)) return null;
  else tareas = valores.map(v => Number(v?.integerValue));
  if (!tareas.every(Number.isInteger)) return null;
  const r = { tareas };
  if (campos.breve?.booleanValue === true) r.breve = true;
  const plazos = Object.entries(campos.plazos?.mapValue?.fields ?? {})
    .filter(([, v]) => typeof v?.stringValue === 'string').map(([id, v]) => [id, v.stringValue]);
  if (plazos.length) r.plazos = Object.fromEntries(plazos);
  return r;
}

/**
 * Lee la asignación de tareas de un alumno, con el mismo tiempo máximo que el
 * progreso. Devuelve { tareas: [ids] } o null (sin documento, sin permiso,
 * sin red o ilegible: se sigue con la copia del navegador). Nunca lanza.
 */
export async function leerAsignacion(codigo, { fetch: pedir = globalThis.fetch, espera = ESPERA_LECTURA, config = firebaseConfig, coleccion } = {}) {
  const url = urlAsignacion(codigo, config, coleccion);
  if (!url || typeof pedir !== 'function') return null;
  const control = typeof AbortController === 'function' ? new AbortController() : null;
  let reloj;
  try {
    const tiempo = new Promise((_, rechazar) => { reloj = setTimeout(() => { control?.abort(); rechazar(new Error('tiempo')); }, espera); });
    const respuesta = await Promise.race([pedir(url, { method: 'GET', signal: control?.signal, cache: 'no-store' }), tiempo]);
    if (!respuesta.ok) return null;
    return leerAsignacionRest(await Promise.race([respuesta.json(), tiempo]));
  } catch {
    return null;
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Lo que dice un documento leído por REST: { ej, idioma } o null si no se entiende.
 */
export function leerDocumentoRest(json) {
  try {
    const estado = JSON.parse(json?.fields?.estado?.stringValue);
    return Array.isArray(estado?.ej) ? { ej: estado.ej, idioma: estado.idioma ?? null } : null;
  } catch { return null; }
}

/**
 * Lee el documento de un alumno en una práctica, con un tiempo máximo.
 * Devuelve { estado, ej, idioma }:
 *   'ok'        el documento existe (ej e idioma, lo que dice);
 *   'vacio'     no existe (alumno que no ha subido nada de esa práctica);
 *   'prohibido' las reglas no dejan leerlo;
 *   'error'     sin red, tiempo agotado, documento ilegible u otro fallo; con
 *               `motivo: 'cuota'` (429) o `'servidor'` (5xx) si el servidor ha
 *               contestado que no (`motivoDeFallo`), sin `motivo` si no hay red.
 * Nunca lanza. El `ej` leído ya viene adaptado a los ejercicios de hoy
 * (`adaptarProgreso`: una lista guardada antes de quitar un ejercicio); si
 * se ha adaptado, además `adaptado: true` (el documento hay que reescribirlo).
 */
export async function leerNube(slug, codigo, { fetch: pedir = globalThis.fetch, espera = ESPERA_LECTURA, config = firebaseConfig, coleccion, id } = {}) {
  const url = urlDocumento(slug, codigo, config, { coleccion, id });
  if (!url || typeof pedir !== 'function') return { estado: 'error', ej: null, idioma: null };
  const control = typeof AbortController === 'function' ? new AbortController() : null;
  let reloj;
  try {
    const tiempo = new Promise((_, rechazar) => { reloj = setTimeout(() => { control?.abort(); rechazar(new Error('tiempo')); }, espera); });
    const respuesta = await Promise.race([pedir(url, { method: 'GET', signal: control?.signal, cache: 'no-store' }), tiempo]);
    if (respuesta.status === 404) return { estado: 'vacio', ej: null, idioma: null };
    if (respuesta.status === 403) return { estado: 'prohibido', ej: null, idioma: null };
    if (!respuesta.ok) return { estado: 'error', ej: null, idioma: null, ...conMotivo(respuesta.status) };
    const leido = leerDocumentoRest(await Promise.race([respuesta.json(), tiempo]));
    if (!leido) return { estado: 'error', ej: null, idioma: null };
    const ej = adaptarProgreso(slug, leido.ej);
    return { estado: 'ok', ...leido, ej, ...(ej !== leido.ej ? { adaptado: true } : {}) };
  } catch {
    return { estado: 'error', ej: null, idioma: null };
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Escribe el documento (PATCH, que lo crea si no existe). `keepalive` para que
 * llegue aunque el alumno cambie de página justo después. No espera respuesta
 * útil: si falla, el progreso sigue en el navegador y vuelve a subir la próxima vez.
 */
export function escribirNube(slug, codigo, ej, idioma, { fetch: pedir = globalThis.fetch, config = firebaseConfig, coleccion, id } = {}) {
  const url = urlDocumento(slug, codigo, config, { coleccion, id });
  if (!url || typeof pedir !== 'function') return Promise.resolve(false);
  const fields = {
    estado: { stringValue: JSON.stringify({ v: 1, idioma: idioma ?? 'alterno', ej }) },
    actualizado: { integerValue: String(Date.now()) },
  };
  try {
    return Promise.resolve(pedir(url, { method: 'PATCH', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }))
      .then(r => Boolean(r?.ok), () => false);
  } catch {
    return Promise.resolve(false);
  }
}

/**
 * Sube el progreso de una práctica sin machacar lo de otro aparato: vuelve a
 * leer el documento, fusiona con `ej` y escribe la fusión (solo si cambia algo
 * respecto de la nube). Si no se ha podido leer, escribe `ej` fusionado con lo
 * último que se supo de la nube (`ultimo`). Devuelve { ej: lo que queda en la
 * nube (o se intentó), lectura: el resultado de leerNube }.
 *
 * Excepción (tarea 210): si la lectura ha fallado porque el SERVIDOR ha dicho que
 * no (429, cuota de lecturas agotada, o 5xx) y no se sabe nada de la nube
 * (`ultimo` null), NO escribe y devuelve además `pendiente: true`, con `ej: ultimo`.
 * Con la cuota de lecturas agotada las escrituras siguen entrando (son otra cuota):
 * escribir lo de este aparato sin haber leído nunca la nube machacaría allí lo
 * hecho en otro aparato, y el profesor vería menos de lo que hay. Lo de este
 * aparato no se pierde: ya está guardado en el navegador (base.js guarda antes de
 * subir), la siguiente subida vuelve a intentarlo, y al volver a entrar
 * `leerYFusionar` lee, fusiona y sube lo que falte. El día de cada ejercicio va
 * dentro del progreso, así que subirlo tarde no lo vuelve «fuera de plazo».
 * Con `ultimo` conocido se escribe como siempre (la fusión con lo último leído
 * solo puede perder lo que otro aparato subiera justo entretanto, el mismo
 * riesgo de siempre), y sin red también: ahí la escritura tampoco llega.
 */
export async function subirFusionado(slug, codigo, ej, idioma, { ultimo = null, ...opciones } = {}) {
  const lectura = await leerNube(slug, codigo, opciones);
  if (lectura.estado === 'error' && lectura.motivo && ultimo === null) return { ej: ultimo, lectura, pendiente: true };
  const remoto = lectura.estado === 'ok' ? lectura.ej : ultimo;
  const fusion = fusionarProgreso(ej, remoto);
  if (lectura.estado !== 'ok' || lectura.adaptado || canonico(fusion) !== canonico(lectura.ej)) await escribirNube(slug, codigo, fusion, idioma, opciones);
  return { ej: fusion, lectura };
}
