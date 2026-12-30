// Lo que comparten la página de la tarea (`semana.js`) y la portada (`portada.js`)
// para enseñar una tarea v2: de dónde se lee su progreso, la asignación del
// alumno, las frases de plazo y retraso y el agrupado por unidades. Son
// funciones sin DOM (se prueban en `tests/practicas-semana.test.js`).
//
// Reglas (DISENO.md, B y D):
//  - la tarea 1 (`progresoPorPractica`) lee el progreso de la práctica, como
//    siempre; las demás, el de su propia tarea;
//  - quien no está asignado a una tarea `asignada` la ve como un repaso más, sin
//    ninguna marca de que otros la tienen obligatoria.

import { CATALOGO, ID_PLANTILLA, SECCIONES, UNIDADES, cursoDePractica, cursoDeUnidad, unidadActual, unidadesCon } from './_comun/catalogo.js';
import { leer, escribir, progresoGuardado } from './_comun/base.js';
import { leerAsignacion, coleccionEspacio } from './_comun/nube.js';
import { configDeJSON, diaDeFecha, estadoPlazo, tareasPublicadas } from './_comun/tareas.js';
import { leerCodigoSecreto, MAX_ALUMNOS } from './_comun/codigos.js';
import { claveEspacio, marcaGuardable, resolverCodigo } from './_comun/espacio.js';
import { marcaDelAlumno, seccionesDelCurso } from './_comun/cursos.js';

/** Qué `tareaId` se pasa a la base para leer el progreso: null en la tarea 1 (práctica), el id en las v2. */
export const ambitoDeTarea = tarea => (tarea.progresoPorPractica ? null : tarea.id);

/** `progresoDe(slug, n)` para `estadoTarea`, leído de donde guarda esta tarea. */
export function progresoDeTarea(tarea, codigo, leerProgreso = progresoGuardado) {
  const cache = new Map();
  return (slug, n) => {
    if (!cache.has(slug)) cache.set(slug, leerProgreso(slug, codigo, ambitoDeTarea(tarea)));
    return cache.get(slug)[n - 1] ?? null;
  };
}

// --- Asignación -----------------------------------------------------------------------

export const claveAsignacion = codigo => `practicas.asignacion.${codigo}`;

/** La copia de la asignación guardada en el navegador: lista de ids de tarea, o null si no hay. */
export function asignacionGuardada(codigo, leerClave = leer) {
  try {
    const valor = JSON.parse(leerClave(claveAsignacion(codigo)));
    return Array.isArray(valor) && valor.every(Number.isInteger) ? valor : null;
  } catch { return null; }
}

/**
 * Lee la asignación de la nube (como mucho 4 s), la copia en el navegador y
 * devuelve la lista de ids. Sin red, sin documento o sin permiso se sigue con
 * la copia (o null si tampoco hay copia: todas las asignadas salen como repaso).
 */
export async function cargarAsignacion(codigo, { profesor = null, leerRemota, leerClave = leer, escribirClave = escribir, ahora = Date.now() } = {}) {
  // La asignación está en el espacio del profesor; sin profesor conocido, solo vale la copia.
  const leerDeNube = leerRemota ?? (profesor ? c => leerAsignacion(c, { coleccion: coleccionEspacio(profesor, 'asignaciones') }) : async () => null);
  const remota = await leerDeNube(codigo);
  if (remota && Array.isArray(remota.tareas)) {
    escribirClave(claveAsignacion(codigo), JSON.stringify(remota.tareas));
    // La marca del alumno (tarea 281) viaja en el mismo documento: se copia aparte.
    escribirClave(claveAlumno(codigo), JSON.stringify({
      ...(remota.breve === true && { breve: true }), ...(remota.plazos && { plazos: remota.plazos }), leida: ahora,
    }));
    return remota.tareas;
  }
  // Sin documento, sin red o sin permiso: la copia se queda como estaba; se apunta solo cuándo se ha mirado.
  if (profesor || leerRemota) escribirClave(claveAlumno(codigo), JSON.stringify({ ...(alumnoGuardado(codigo, leerClave) ?? {}), leida: ahora }));
  return asignacionGuardada(codigo, leerClave);
}

/** ¿Está el alumno marcado en esta tarea? (Solo tiene sentido en las `asignada`.) */
export const asignadaAMi = (tarea, asignacion) => Boolean(tarea.asignada && asignacion?.includes(tarea.id));

// --- La marca del alumno: versión breve y plazos propios (tarea 281) -------------------
//
// Viaja en su documento de asignaciones, que el alumno ya leía en las tareas `asignada`.
// Para enterarse de la marca, ahora se lee también en las demás, pero como mucho una vez
// cada `CADA_CUANTO_ASIGNACION` (cuota de Firestore: ni una lectura más por cada página
// que abre); entre una y otra vale la copia del navegador.

export const claveAlumno = codigo => `practicas.alumno.${codigo}`;
export const CADA_CUANTO_ASIGNACION = 30 * 60 * 1000;

/** La marca guardada en el navegador: { breve?, plazos?, leida } (leida: cuándo se miró la nube, ms), o null. */
export function alumnoGuardado(codigo, leerClave = leer) {
  try {
    const v = JSON.parse(leerClave(claveAlumno(codigo)));
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    return {
      ...(v.breve === true && { breve: true }),
      ...(v.plazos && typeof v.plazos === 'object' && !Array.isArray(v.plazos) && { plazos: v.plazos }),
      leida: Number.isFinite(v.leida) ? v.leida : 0,
    };
  } catch { return null; }
}

/** ¿Hay que mirar la asignación en la nube? Siempre en una tarea `asignada` (como antes); en las demás, si hace mucho. */
export function tocaLeerAsignacion(codigo, { asignada = false, ahora = Date.now(), leerClave = leer } = {}) {
  if (asignada) return true;
  const guardado = alumnoGuardado(codigo, leerClave);
  // (Con el reloj atrasado desde la última vez, también: valor absoluto.)
  return !guardado || Math.abs(ahora - guardado.leida) >= CADA_CUANTO_ASIGNACION;
}

// --- Quién es el alumno y cuáles son sus tareas ----------------------------------------

/**
 * Lo que enseñan la portada y la página de la tarea de un alumno (tarea 65):
 *   codigo    el código normalizado (4 o 8 caracteres, mayúsculas, sin guion);
 *   indice    número de lista (el del código de resultado), o null si no cabe en él;
 *   profesor  uid de su espacio;
 *   tareas    las tareas de su profesor;
 *   unidades  las unidades con las fechas de su profesor;
 *   sinConfig el espacio no ha podido dar las tareas (se sigue sin ellas);
 *   marca     { curso, pendientes } con que se pinta (P2E, tarea 03: `marcaDelAlumno`; con 2.º
 *             apagado, siempre 1.º sin pendientes), y `unidades` son las de ese curso;
 * o { error: 'no-valido' | 'no-existe' | 'sin-red' }.
 */
function contextoDeResuelto(codigo, r) {
  const marca = marcaDelAlumno(r);
  return {
    codigo, indice: Number.isInteger(r.n) && r.n >= 0 && r.n < MAX_ALUMNOS ? r.n : null,
    profesor: r.profesor, tareas: r.config.tareas, unidades: unidadesCon(r.config.unidades, marca.curso),
    sinConfig: Boolean(r.sinConfig), desdeCache: Boolean(r.desdeCache), marca,
  };
}

/** Lo que se sabe de un código registrado (4 u 8) sin red ni espera: la copia del navegador, o null. Para pintar sin esperar. */
export function contextoGuardado(texto, leerClave = leer) {
  const codigo = leerCodigoSecreto(texto);
  if (codigo === null) return null;
  try {
    const dato = JSON.parse(leerClave(claveEspacio(codigo)));
    const config = configDeJSON(dato?.json);
    return typeof dato?.profesor === 'string' && Number.isInteger(dato?.n) && config ? contextoDeResuelto(codigo, { profesor: dato.profesor, n: dato.n, ...marcaGuardable(dato), config, desdeCache: true }) : null;
  } catch { return null; }
}

/**
 * Resuelve un código tecleado o de enlace (4 o 8 caracteres): pregunta a la nube
 * (`resolverCodigo`) de qué profesor es. Nunca lanza.
 */
export async function identificar(texto, { resolver = resolverCodigo } = {}) {
  const codigo = leerCodigoSecreto(texto);
  if (codigo === null) return { error: 'no-valido' };
  const r = await resolver(codigo);
  if (r?.error) return { error: r.error };
  return typeof r?.profesor === 'string' && r.config ? contextoDeResuelto(codigo, r) : { error: 'sin-red' };
}

// --- Plazo y retraso ------------------------------------------------------------------

/**
 * Lo que se pinta del plazo de una tarea para el alumno. `t` es `T[idioma]`.
 *   tipo      'repaso' | 'obligatoria' | 'obligatoria_para_ti'
 *   etiqueta  Repaso / Obligatoria / Obligatoria para ti
 *   frase     «Plazo: jueves 22-10», «Fuera de plazo · 3 días de retraso»,
 *             «Entregada con 3 días de retraso» o «✓ Entregada»; '' si no hay plazo
 *   estado    'plazo' | 'fuera' | 'tarde' | 'entregada' | '' (clase de color)
 */
export function vistaPlazo(tarea, estado, hoyDia, asignado, t) {
  const p = estadoPlazo(tarea, estado, hoyDia, asignado);
  const etiqueta = t[`tarea_${p.tipo}`] ?? t.tarea_repaso;
  const conPlazo = p.tipo !== 'repaso' && Boolean(tarea.hasta);
  let frase = '', clase = '';
  if (conPlazo) {
    if (p.entregada) [frase, clase] = p.fueraDePlazo ? [t.tarea_entregada_tarde(p.diasRetraso), 'tarde'] : [t.tarea_entregada, 'entregada'];
    else [frase, clase] = p.fueraDePlazo ? [t.tarea_fuera_de_plazo(p.diasRetraso), 'fuera'] : [t.tarea_plazo(tarea.hasta), 'plazo'];
  }
  return { tipo: p.tipo, etiqueta, frase, estado: clase, ...p };
}

/** ¿Se terminó este ejercicio después del plazo? Solo cuenta en una tarea con plazo que es obligatoria para el alumno. */
export function ejercicioFueraDePlazo(tarea, ej, tipo) {
  return tipo !== 'repaso' && Boolean(tarea.hasta) && Boolean(ej?.terminado) && (ej.dia ?? 0) > diaDeFecha(tarea.hasta);
}

/**
 * ¿Es la práctica de otro curso que la tarea? (Una tarea de 2.º con un ejercicio de 1.º para repasar:
 * el nombre lleva «· de 1.º» en vez de «· repaso U4»; P2E, tarea 03.) La tarea de pendientes es de 1.º.
 */
// Una `transversal` (la ortografía) no es de ningún curso en concreto: nunca lleva la etiqueta.
export const esDeOtroCurso = (ficha, tarea) => !ficha?.transversal && cursoDePractica(ficha) !== null && cursoDePractica(ficha) !== cursoDeUnidad(tarea.unidad);

/** Cuando la práctica es de otra unidad que la tarea, el nombre lleva «· repaso U1». */
// Una práctica `transversal` (la de ortografía) no es de ninguna unidad en concreto: nunca es «repaso».
export const esRepasoDeOtraUnidad = (ficha, tarea) => Boolean(ficha?.unidad) && !ficha.transversal && ficha.unidad !== tarea.unidad;

// --- Portada por unidades -------------------------------------------------------------

/** El número que se enseña de una unidad y su orden en la portada: `numero` en las de 2.º, `n` en las de 1.º. */
export const numeroDeUnidad = u => u.numero ?? u.n;

/**
 * Las secciones de la portada el día `hoy`: la unidad actual primero y las
 * anteriores después (de la más reciente a la más antigua). No salen las
 * unidades que aún no han llegado ni las que no tienen nada publicado.
 * Una unidad sin fecha (`desde: null`, las de 2.º sin temporización) no sale, salvo
 * con `previa` (vista previa de 2.º sin código), que las da todas por llegadas.
 */
export function seccionesPorUnidad(hoy, { catalogo = CATALOGO, tareas, unidades = UNIDADES, previa = false } = {}) {
  const llegables = unidades.filter(u => u.desde || previa).map(u => (u.desde ? u : { ...u, desde: '' }))
    .sort((a, b) => numeroDeUnidad(a) - numeroDeUnidad(b));
  if (!llegables.length) return [];
  const actual = numeroDeUnidad(llegables.find(u => u.n === unidadActual(hoy, llegables)));
  // Las de una sección propia (la ortografía) no salen en la de su unidad: tienen la suya (`seccionesPropias`).
  const publicadas = catalogo.filter(p => p.disponible && p.id !== ID_PLANTILLA && p.unidad && !p.seccion);
  const secciones = llegables.filter(u => numeroDeUnidad(u) <= actual).map(u => ({
    unidad: u,
    actual: numeroDeUnidad(u) === actual,
    tareas: tareasPublicadas(hoy, tareas, u.n),
    practicas: publicadas.filter(p => p.unidad === u.n),
  })).filter(s => s.tareas.length || s.practicas.length);
  return [...secciones.filter(s => s.actual), ...secciones.filter(s => !s.actual).sort((a, b) => numeroDeUnidad(b.unidad) - numeroDeUnidad(a.unidad))];
}

/**
 * Las secciones de la portada que no son una unidad (`SECCIONES` del catálogo), con sus
 * prácticas publicadas en el orden del catálogo. No dependen del día: una sección sale en
 * cuanto tiene algo publicado, y si no tiene nada, no sale. Solo las del curso `curso`
 * (P2E, tarea 03: un alumno de 2.º tiene «Repaso de todo» dentro de su bloque de 1.º).
 */
export function seccionesPropias({ catalogo = CATALOGO, secciones = SECCIONES, curso = 1 } = {}) {
  return seccionesDelCurso(curso, secciones)
    .map(s => ({ seccion: s, practicas: catalogo.filter(p => p.disponible && p.id !== ID_PLANTILLA && p.seccion === s.id) }))
    .filter(s => s.practicas.length);
}

export const CLAVE_ABIERTAS = 'practicas.portada.abiertas';

/** Qué unidades plegables dejó abiertas el alumno: { '1': true }. Las secciones propias van por su id: { ortografia: true }. */
export function unidadesAbiertas(leerClave = leer) {
  try {
    const v = JSON.parse(leerClave(CLAVE_ABIERTAS));
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

export function recordarUnidad(n, abierta, { leerClave = leer, escribirClave = escribir } = {}) {
  escribirClave(CLAVE_ABIERTAS, JSON.stringify({ ...unidadesAbiertas(leerClave), [n]: Boolean(abierta) }));
}
