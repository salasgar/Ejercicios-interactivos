// 1.º y 2.º en la misma app (reparto P2E, tarea 03; diseño en docs/diseno-curso-2eso.md).
//
// Lo que se decide aquí, sin DOM ni red (se prueba en tests/practicas-cursos.test.js):
//  - la marca de un alumno: su curso y sus pendientes, de lo que dice su código
//    (`practicas-alumnos/{código}`, campos opcionales `curso` y `pendientes`) y del
//    interruptor `CURSOS` del catálogo. Sin campos, o con el curso apagado, 1.º sin pendientes;
//  - el bloque de 1.º que ve, plegado, un alumno de 2.º en su portada;
//  - las vistas del panel (1.º, 2.º y pendientes de 1.º): qué alumnos, tareas y prácticas entran.

import { CATALOGO, CURSOS, ID_PLANTILLA, SECCIONES, UNIDADES, UNIDAD_PENDIENTES_1, cursoActivo, cursoDePractica, cursoDeUnidad, unidadesDe } from './catalogo.js';
import { tareasPublicadas } from './tareas.js';

const enteroEntre = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;

/**
 * Lo que dice el documento de un código, sin mirar el interruptor: { curso, pendientes }.
 * `curso` es 1 sin el campo (o con uno que no vale); `pendientes`, los cursos de la lista que son
 * menores que el suyo, sin repetir y en orden. Es lo que enseña el panel en «Mis alumnos».
 */
export function marcaDelCodigo(documento) {
  const curso = enteroEntre(documento?.curso, 1, 4) ? documento.curso : 1;
  const lista = Array.isArray(documento?.pendientes) ? documento.pendientes : [];
  const pendientes = [...new Set(lista.filter(c => enteroEntre(c, 1, curso - 1)))].sort((a, b) => a - b);
  return { curso, pendientes };
}

/**
 * La marca con la que se pinta la portada de un alumno: la de su código, pero 1.º sin pendientes si su
 * curso está apagado (`CURSOS`). Sin código (`documento` null), 1.º: la portada de siempre.
 */
export function marcaDelAlumno(documento, { cursos = CURSOS } = {}) {
  const marca = marcaDelCodigo(documento);
  return cursoActivo(marca.curso, cursos) ? marca : { curso: 1, pendientes: [] };
}

/** ¿Tiene el alumno las Matemáticas de 1.º pendientes? */
export const pendienteDePrimero = marca => Boolean(marca?.pendientes?.includes(1));

/** Las prácticas publicadas (`disponible`, sin la plantilla) de un catálogo. */
const publicadas = catalogo => catalogo.filter(p => p.disponible && p.id !== ID_PLANTILLA && p.unidad);

/** Las secciones propias de la portada (`SECCIONES`) que ve un alumno del curso `curso`. */
export const seccionesDelCurso = (curso, secciones = SECCIONES) => secciones.filter(s => (s.cursos ?? [1]).includes(curso));

/**
 * El bloque de 1.º de la portada de un alumno de 2.º (o de un curso posterior), o null si es de 1.º:
 *   pendiente  si tiene 1.º pendiente (cambia el título y lleva tareas);
 *   titulo     { es, en }: «Matemáticas de 1.º pendientes» o «Repaso de 1.º»;
 *   tareas     las tareas publicadas de la unidad 20 (solo si es pendiente);
 *   unidades   [{ unidad, practicas }]: las prácticas publicadas de cada unidad de 1.º, sin mirar
 *              fechas (1.º está entero), sin las de una sección propia; sin unidades vacías;
 *   repaso     las prácticas de las secciones propias que no ve suelto un alumno de su curso
 *              («Repaso de todo»).
 */
export function bloquePrimero(marca, { hoy, tareas = [], catalogo = CATALOGO, secciones = SECCIONES } = {}) {
  if (!marca || marca.curso <= 1) return null;
  const pendiente = pendienteDePrimero(marca);
  const todas = publicadas(catalogo);
  const suyas = new Set(seccionesDelCurso(marca.curso, secciones).map(s => s.id));
  return {
    pendiente,
    titulo: pendiente ? UNIDAD_PENDIENTES_1.titulo : { es: 'Repaso de 1.º', en: 'Review of 1.º ESO' },
    tareas: pendiente ? tareasPublicadas(hoy, tareas, UNIDAD_PENDIENTES_1.n) : [],
    unidades: UNIDADES
      .map(unidad => ({ unidad, practicas: todas.filter(p => p.unidad === unidad.n && !p.seccion) }))
      .filter(u => u.practicas.length),
    repaso: todas.filter(p => p.seccion && !suyas.has(p.seccion) && seccionesDelCurso(1, secciones).some(s => s.id === p.seccion)),
  };
}

// --- Vistas del panel --------------------------------------------------------------------------
//
// «1.º ESO», «2.º ESO» y «Pendientes de 1.º». Las dos últimas solo salen con 2.º encendido o con
// `profesor.html?previa=2`; sin ellas, el panel no filtra nada (es el de siempre).

export const VISTAS = [
  { id: '1', curso: 1, nombre: { es: '1.º ESO', en: '1.º ESO' } },
  { id: '2', curso: 2, nombre: { es: '2.º ESO', en: '2.º ESO' } },
  { id: 'p1', curso: 1, pendientes: 1, nombre: { es: 'Pendientes de 1.º', en: 'Pending 1.º ESO' } },
];

export const vistaPorId = id => VISTAS.find(v => v.id === id) ?? VISTAS[0];

/** ¿Entra en la vista un alumno con este documento de código? Un pendiente sale en la de 2.º y en la suya, nunca en la de 1.º. */
export function alumnoEnVista(documento, vista) {
  const marca = marcaDelCodigo(documento);
  if (vista.pendientes) return marca.pendientes.includes(vista.pendientes);
  return marca.curso === vista.curso;
}

/** Las unidades de la vista: las del editor y las de los resultados. */
export const unidadesDeVista = vista => (vista.pendientes ? [UNIDAD_PENDIENTES_1] : unidadesDe(vista.curso));

/** ¿Es de la vista una tarea? Por su unidad: la 20 solo en la de pendientes. */
export function tareaEnVista(tarea, vista) {
  if (vista.pendientes) return tarea.unidad === UNIDAD_PENDIENTES_1.n;
  return tarea.unidad !== UNIDAD_PENDIENTES_1.n && cursoDeUnidad(tarea.unidad) === vista.curso;
}

/**
 * Las prácticas (columnas de resultados, «Qué falla más») de la vista: las del curso de la vista y,
 * en la de 2.º, también las de 1.º que salgan en alguna de sus tareas. En la de pendientes, las de 1.º.
 */
export function practicasDeVista(practicas, vista, tareas = []) {
  const deSusTareas = new Set(tareas.filter(t => tareaEnVista(t, vista))
    .flatMap(t => [...(t.estrella ?? []), ...(t.elegir ?? []), ...(t.reto ?? [])]).map(([slug]) => slug));
  return practicas.filter(p => cursoDePractica(p) === vista.curso || deSusTareas.has(p.slug));
}
