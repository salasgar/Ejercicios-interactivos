// La vista del panel: «1.º ESO», «2.º ESO» y «Pendientes de 1.º» (reparto P2E, tarea 06;
// docs/diseno-curso-2eso.md, §9). Lo que se decide aquí es puro (sin DOM ni red) y se prueba en
// tests/practicas-panel-vistas.test.js; `profesor.js`, `profesor-tareas.js` y `profesor-hoy.js`
// solo lo aplican.
//
// La regla de oro: **sin vistas no se filtra nada**. Las vistas salen con 2.º encendido (`CURSOS`)
// o con `profesor.html?previa=2`; sin ellas, la vista es `null` y todas estas funciones devuelven lo
// que reciben: el panel es el de siempre, y un código con `curso: 2` escrito antes de tiempo sigue
// en su sitio. Qué alumno, tarea o práctica entra en cada vista lo dice `_comun/cursos.js`.

import { CURSOS, cursoActivo, cursoDePractica } from './_comun/catalogo.js';
import { VISTAS, vistaPorId, alumnoEnVista, tareaEnVista, practicasDeVista, marcaDelCodigo, pendienteDePrimero } from './_comun/cursos.js';

/** ¿Es la vista previa de 2.º? (`profesor.html?previa=2`) */
export const esPrevia = (search = '') => new URLSearchParams(search).get('previa') === '2';

/** ¿Enseña el panel las vistas? Con 2.º encendido o en la vista previa. */
export const hayVistas = ({ search = '', cursos = CURSOS } = {}) => cursoActivo(2, cursos) || esPrevia(search);

/** La vista con la que se filtra: `null` sin vistas (no se filtra nada); con ellas, la elegida (la 1, si no vale). */
export const vistaElegida = (id, conVistas) => (conVistas ? vistaPorId(id) : null);

/** Las vistas del selector. */
export const opcionesDeVista = () => VISTAS.map(v => ({ id: v.id, nombre: v.nombre.es }));

/**
 * Quién entra en la vista, por la posición en la lista (`indice` = número de lista − 1), con los
 * documentos de los códigos del profesor (`listarMisCodigos`). Un alumno sin código es de 1.º (no
 * tiene marca). Un `indice` que no es de nadie (un dato de un código ajeno) cuenta como sin código.
 * Sin vista, todos.
 */
export function filtroDeAlumnos(codigos, vista) {
  if (!vista) return () => true;
  const porN = new Map();
  // El primero de cada número, como `indicesDeCodigos` (resultados.js).
  for (const c of codigos ?? []) if (Number.isInteger(c?.n) && c.n >= 1 && !porN.has(c.n)) porN.set(c.n, c);
  return indice => alumnoEnVista(Number.isInteger(indice) ? porN.get(indice + 1) ?? null : null, vista);
}

/** La lista de nombres con los de fuera de la vista en blanco (así las tablas no les sacan fila). */
export const nombresDeVista = (nombres, enVista) => nombres.map((nombre, i) => (enVista(i) ? nombre : ''));

/** Los datos ya leídos (`{ indice, … }`: nube, códigos pegados, asignaciones) de los alumnos de la vista. */
export const datosDeVista = (datos, enVista) => datos.filter(d => enVista(d.indice));

/** Las filas de «Mis alumnos» (`{ n, nombre, codigo }`, de `filasMisAlumnos`) de la vista. */
export const alumnosDeVista = (filas, enVista) => filas.filter(f => enVista(f.n - 1));

/** Las tareas de la vista (sin vista, todas). */
export const tareasDeVista = (tareas, vista) => (vista ? tareas.filter(t => tareaEnVista(t, vista)) : tareas);

/** Las prácticas de la vista (columnas de resultados, «Qué falla más»); sin vista, todas. */
export const practicasEnVista = (practicas, vista, tareas = []) => (vista ? practicasDeVista(practicas, vista, tareas) : practicas);

/**
 * ¿Ofrece el panel una práctica publicada y sin datos? Sin vistas no salen las de un curso apagado
 * (P2E, tarea 84: las de 2.º están publicadas y el resumen habría ganado una columna vacía por cada
 * una). Con vistas decide `practicasEnVista`.
 */
export const ofrecidaEnPanel = (practica, vista, cursos = CURSOS) =>
  Boolean(practica.disponible) && (Boolean(vista) || cursoActivo(cursoDePractica(practica) ?? 1, cursos));

/** Lo que dicen las columnas Curso y Pendiente de 1.º de «Mis alumnos» para un documento de código. */
export function columnasCurso(documento) {
  const marca = marcaDelCodigo(documento);
  return { curso: marca.curso, pendiente: pendienteDePrimero(marca) };
}

/** «(pendiente de 1.º)» junto al nombre, en la vista de 2.º. */
export const notaPendiente = (documento, vista) => (vista?.curso === 2 && !vista.pendientes && columnasCurso(documento).pendiente ? ' (pendiente de 1.º)' : '');

/**
 * La marca que se guarda al cambiar una de las dos columnas: `{ curso, pendientes }`. Un alumno de 1.º
 * no puede tener 1.º pendiente: al pasarlo a 1.º se le quita.
 */
export function marcaNueva(documento, { curso, pendiente } = {}) {
  const ahora = columnasCurso(documento);
  const c = curso ?? ahora.curso;
  const p = (pendiente ?? ahora.pendiente) && c > 1;
  return { curso: c, pendientes: p ? [1] : [] };
}

/** ¿Cambia algo? (sin cambios, no se escribe en la nube). */
export const mismaMarca = (documento, marca) => {
  const ahora = marcaDelCodigo(documento);
  return ahora.curso === marca.curso && ahora.pendientes.join() === marca.pendientes.join();
};

/**
 * «Poner en 2.º a los alumnos del n.º A al B»: los códigos de ese tramo (números de lista, ambos
 * incluidos) cuyo curso cambia. Devuelve `{ cambios: [{ codigo, n, marca }], error }`.
 */
export function cambioEnBloque(codigos, { curso, desde, hasta }) {
  if (!Number.isInteger(desde) || !Number.isInteger(hasta) || desde < 1 || hasta < desde) {
    return { cambios: [], error: 'Escribe dos números de lista, el primero menor o igual que el segundo.' };
  }
  const cambios = (codigos ?? [])
    .filter(c => Number.isInteger(c?.n) && c.n >= desde && c.n <= hasta)
    .map(c => ({ codigo: c.id, n: c.n, marca: marcaNueva(c, { curso }) }))
    .filter(x => !mismaMarca(codigos.find(c => c.id === x.codigo), x.marca));
  return { cambios, error: null };
}

/**
 * La frase de un error al guardar el curso (diseño, §8): hasta que Juan Luis publique las reglas,
 * la nube responde «permiso denegado» a cualquier escritura de `curso` o `pendientes`.
 */
export function errorDeCurso(e) {
  return /permission|permiso|insufficient/i.test(String(e?.code ?? e?.message ?? e))
    ? 'La nube no deja guardar el curso todavía: faltan por publicar las reglas de Firestore que lo permiten (firestore.rules del repositorio, bloque «practicas-alumnos»). Cuando estén publicadas, vuelve a probar.'
    : null;
}
