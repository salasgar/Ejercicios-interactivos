// Del código del alumno a su profesor y a sus tareas (varios profesores, tareas 62
// y 72 del reparto PU2; DISENO.md, B.2 y F.2).
//
// Un código (4 u 8 caracteres) no dice nada por sí mismo, así que se pregunta a
// la nube de quién es (`practicas-alumnos/{código}`) y cuáles son las tareas de
// ese profesor (`config/tareas`). Las dos cosas se guardan en el navegador para
// seguir sin red y para no preguntar de más. Los códigos de 4 de siempre de los
// alumnos de Juan Luis están registrados así desde su paso al sistema nuevo (tarea
// 70); desde la tarea 71 ya no hay modo antiguo: un código que la nube no conoce
// no existe, aunque sea uno de los de 4 calculables.
//
// Todo por REST y sin cuenta (los alumnos no tienen). `fetch` y `almacen` se
// inyectan en los tests.

import { leerCodigoSecreto } from './codigos.js';
import { leerBusqueda, leerConfig } from './nube.js';
import { configDeJSON } from './tareas.js';

/** Clave del navegador de lo que se sabe de un código secreto. */
export const claveEspacio = codigo => `practicas.v1.espacio.${codigo}`;

/** La configuración de un profesor que aún no ha guardado ninguna. */
const configVacia = () => ({ unidades: [], tareas: [] });

/** `localStorage` si se puede usar (puede faltar o lanzar en navegación privada); si no, `null`. */
export function almacenDelNavegador() {
  try {
    const a = globalThis.localStorage;
    return a && typeof a.getItem === 'function' ? a : null;
  } catch {
    return null;
  }
}

/**
 * La marca de curso de un código (P2E, tarea 03): { curso?, pendientes? }, solo con lo que esté y
 * tenga la forma de siempre. Un código de 1.º no lleva ninguno de los dos, y su copia tampoco.
 */
export function marcaGuardable(dato) {
  return {
    ...(Number.isInteger(dato?.curso) && { curso: dato.curso }),
    ...(Array.isArray(dato?.pendientes) && dato.pendientes.every(Number.isInteger) && { pendientes: dato.pendientes }),
  };
}

function leerCache(almacen, codigo) {
  try {
    const dato = JSON.parse(almacen?.getItem(claveEspacio(codigo)));
    const config = configDeJSON(dato?.json);
    return typeof dato?.profesor === 'string' && Number.isInteger(dato?.n) && config ? { profesor: dato.profesor, n: dato.n, ...marcaGuardable(dato), config } : null;
  } catch {
    return null;
  }
}

function guardarCache(almacen, codigo, profesor, n, json, marca = {}) {
  try { almacen?.setItem(claveEspacio(codigo), JSON.stringify({ profesor, n, ...marcaGuardable(marca), json })); } catch { /* sin almacén: se pregunta cada vez */ }
}

function olvidarCache(almacen, codigo) {
  try { almacen?.removeItem(claveEspacio(codigo)); } catch { /* nada que olvidar */ }
}

/**
 * Resuelve un código tecleado o llegado por enlace:
 *   { modo: 'nuevo', profesor, n, config, desdeCache }  código registrado (4 u 8); `n`, su número
 *                                                       de lista (desde 1); `config`, { unidades,
 *                                                       tareas, longitudCodigo } del profesor; y
 *                                                       `curso` y `pendientes` si el código los lleva
 *                                                       (P2E, tarea 03; sin ellos, es de 1.º);
 *   { error: 'no-valido' }   no tiene el formato de un código;
 *   { error: 'no-existe' }   la nube no conoce ese código (404);
 *   { error: 'sin-red' }     no se ha podido preguntar y no hay copia en el navegador.
 * Sin red, o si la nube falla, se sigue con la copia del navegador si la hay. Nunca lanza.
 * (`modo` siempre vale 'nuevo': se queda para quien ya lo mira.)
 */
export async function resolverCodigo(codigo, { fetch, almacen = almacenDelNavegador(), espera, config } = {}) {
  const secreto = leerCodigoSecreto(codigo);
  if (secreto === null) return { error: 'no-valido' };
  const copia = leerCache(almacen, secreto);

  const modo = 'nuevo';
  const opciones = { ...(fetch && { fetch }), ...(espera && { espera }), ...(config && { config }) };
  const busqueda = await leerBusqueda(secreto, opciones);

  if (busqueda.estado === 'vacio') {
    olvidarCache(almacen, secreto);
    return { error: 'no-existe' };
  }
  if (busqueda.estado !== 'ok') {
    // Sin red, sin permiso o respuesta ilegible: lo último que se supo, si se sabe algo.
    if (copia) return { modo, ...copia, desdeCache: true };
    return { error: 'sin-red' };
  }

  // La marca de curso (P2E, tarea 03) viene en la misma búsqueda: la de ahora manda sobre la copia.
  const marca = marcaGuardable(busqueda);
  const lectura = await leerConfig(busqueda.profesor, opciones);
  if (lectura.estado === 'ok') {
    const leida = configDeJSON(lectura.json);
    if (leida) {
      guardarCache(almacen, secreto, busqueda.profesor, busqueda.n, lectura.json, marca);
      return { modo, profesor: busqueda.profesor, n: busqueda.n, ...marca, config: leida, desdeCache: false };
    }
  }
  if (lectura.estado === 'vacio') {
    // El profesor aún no ha guardado tareas: no es un fallo, y la copia anterior ya no vale.
    guardarCache(almacen, secreto, busqueda.profesor, busqueda.n, JSON.stringify(configVacia()), marca);
    return { modo, profesor: busqueda.profesor, n: busqueda.n, ...marca, config: configVacia(), desdeCache: false };
  }
  // La búsqueda ha ido bien pero la configuración no: la copia solo vale si es del mismo profesor.
  if (copia && copia.profesor === busqueda.profesor) {
    const { curso, pendientes, ...resto } = copia;   // la marca de la copia se cambia por la de ahora
    return { modo, ...resto, n: busqueda.n, ...marca, desdeCache: true };
  }
  return { modo, profesor: busqueda.profesor, n: busqueda.n, ...marca, config: configVacia(), desdeCache: false, sinConfig: true };
}
