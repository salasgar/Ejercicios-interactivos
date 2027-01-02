// Panel único del profesor para todas las prácticas.
// Reparte un código a cada alumno de la lista y lee los resultados, de dos
// fuentes: los códigos de resultado que envían los alumnos y Firestore.
//
// Cada profesor entra con Google y trabaja en su ESPACIO (tarea 66 del reparto
// PU2; DISENO.md de la 57, A.2 y F.1): genera códigos secretos para sus alumnos
// (de 8 o, si lo elige, de 4; tarea 72) y lee solo lo de su espacio; los nombres
// suben a la nube cifrados con su contraseña (`_comun/cifrado.js`). Hasta la
// tarea 71 había además un «sistema actual» (el modo antiguo: códigos de 4
// sacados del número de lista y las colecciones `practicas`, `practicas-tareas`,
// `practicas-asignaciones` y `fallos`); Juan Luis pasó a su espacio con sus
// códigos de siempre el 18-10-2026 (tarea 70) y se quitó.

import { CATALOGO, ID_PLANTILLA, practicaPorId, practicaPorSlug } from './_comun/catalogo.js';
import { extraerCodigosResultado, MAX_ALUMNOS, codigoSecreto, mostrarCodigoSecreto } from './_comun/codigos.js';
import { fechaDeDia, diaDe } from './_comun/contador.js';
import { esc } from './_comun/textos.js';
import { tareaPorId, fechaISO, configDeJSON, configAJSON, longitudDeCodigos } from './_comun/tareas.js';
import {
  juntarResultados, juntarResumen, juntarTareas, juntarFallos, agruparFallos, filtrarFallos, leerDocumentos, leerAsignaciones,
  calcularRetrasos, asignacionesParaGuardar, tareaPublicada, cumplidasDe, plazosATexto, leerPlazosTexto, asignacionAGuardar, mismaAsignacion,
  indicesDeCodigos, filasMisAlumnos, faltanCodigos, repartirCodigos, fusionarLeidos, desdeParaLeer, leerCodigoTareaEspacio,
} from './resultados.js';
import { DESTREZAS } from './_comun/registro.js';
import { declaracionDe } from './_comun/base.js';
import { cifrar, descifrar, errorContrasena, ContrasenaIncorrecta } from './_comun/cifrado.js';
import * as editorTareas from './profesor-tareas.js';
import * as panelHoy from './profesor-hoy.js';
import * as lectores from './profesor-lectores.js';
import {
  hayVistas, esPrevia, vistaElegida, opcionesDeVista, filtroDeAlumnos, nombresDeVista, datosDeVista, tareasDeVista, practicasEnVista,
  columnasCurso, notaPendiente, marcaNueva, mismaMarca, cambioEnBloque, errorDeCurso, ofrecidaEnPanel,
} from './profesor-vista.js';

const $ = id => document.getElementById(id);
const URL_PORTADA = new URL('./', location.href).href;
const RESUMEN = 'resumen';
const TAREAS_SEMANA = 'tareas';
const RETRASOS = 'retrasos';
const FALLOS = 'fallos';            // «Qué falla más», todas las prácticas
const FALLOS_TAREA = 'fallos-t';    // «Qué falla más» de una tarea: 'fallos-t<id>'

function leerLocal(clave) {
  try { return localStorage.getItem(clave); } catch { return null; }
}
function escribirLocal(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch { /* sin almacén */ }
}

// --- El espacio del profesor ---------------------------------------------------

const datosVacios = () => ({
  nube: [],                    // datos de práctica libre ya leídos: [{ practica, indice, ej, actualizado }]
  nubeTareas: [],              // los de las tareas v2: [{ tarea, practica, indice, ej, actualizado }]
  asignaciones: [],            // [{ indice, tareas: [ids], breve?, plazos? }] (breve y plazos: la marca del alumno, tarea 281)
  asignacionesCargadas: false, // hasta cargar la nube no se pueden guardar (se machacaría lo que hubiera)
  registro: [],                // fallos leídos de la nube, uno a uno
});

/** El espacio del profesor que ha entrado: de él leen todas las vistas. */
const espacio = {
  ...datosVacios(),
  uid: null,
  esAdmin: false,
  codigos: [],                 // sus filas de `practicas-alumnos`: [{ id: código, n, alta }]
  codigosLeidos: false,
  indices: indicesDeCodigos([]),
  config: { unidades: [], tareas: [] },
  cifrada: null,               // la lista de nombres cifrada de la nube, o null
  documentos: { 'progreso-libre': [], 'progreso-tareas': [], 'asignaciones': [] },
  nombres: () => $('lista-espacio').value.split('\n').map(l => l.trim()).slice(0, MAX_ALUMNOS),
  codigoDe: indice => espacio.indices.codigoDe(indice),
  indiceDe: codigo => espacio.indices.indiceDe(codigo),
  tareas: () => espacio.config.tareas,
  // Solo códigos de tarea (20), con las tareas de este profesor; los de 12 son de `divisores/`.
  leerCodigo: texto => leerCodigoTareaEspacio(texto, espacio.config.tareas),
};

// --- La vista: 1.º, 2.º o pendientes de 1.º (reparto P2E, tarea 06; `profesor-vista.js`) ---
//
// Sin vistas (2.º apagado y sin `?previa=2`) la vista es null y nada se filtra: el panel de siempre.
// Con ellas, lo que se pinta (resultados, retrasos, «Qué falla más», «Asignar tareas», «Hoy», los
// fallos, las tareas y sus CSV) es de los alumnos y las tareas de la vista. «Mis alumnos» es una
// sola lista, con todos. Las búsquedas internas (`tareaDe`, `leerCodigo`) siguen con todo.

const CON_VISTAS = hayVistas({ search: location.search });
const PREVIA = esPrevia(location.search);
let idVista = '1';
const claveVista = uid => `practicas.profesor.${uid}.vista`;
const vistaActual = () => vistaElegida(idVista, CON_VISTAS);
/** ¿Es de la vista el alumno n.º `indice + 1`? */
const enVista = () => filtroDeAlumnos(espacio.codigos, vistaActual());
/** El documento del código del alumno n.º `indice + 1` (o null). */
const documentoDe = indice => espacio.codigos.find(c => c.id === espacio.codigoDe(indice)) ?? null;

/** La lista de nombres de la vista: los de fuera, en blanco (sin vista, la de siempre). */
const nombres = () => nombresDeVista(espacio.nombres(), enVista());
/** Todas las tareas del profesor (para buscar una por su id y leer códigos). */
const tareasDe = () => espacio.tareas();
/** Las tareas que se enseñan: las de la vista. */
const tareasVista = () => tareasDeVista(espacio.tareas(), vistaActual());
const tareaDe = id => tareaPorId(id, tareasDe());
/** Lo leído de la nube, de los alumnos de la vista. */
const nube = () => datosDeVista(espacio.nube, enVista());
const nubeTareas = () => datosDeVista(espacio.nubeTareas, enVista());
/** Cómo se enseña un código: los de 8, en dos grupos (`K7QM-P3XA`), como los teclea el alumno; los de 4, tal cual. */
const verCodigo = codigo => (codigo ? mostrarCodigoSecreto(codigo) : codigo);
/** El código del alumno n.º `indice + 1` tal como se enseña ('' si aún no tiene). */
const codigoVisible = indice => verCodigo(espacio.codigoDe(indice)) ?? '';

/** Lo que `juntarTareas` necesita además de los códigos: documentos de las tareas v2, asignaciones y hoy. */
const opcionesTareas = () => ({ deNubeTareas: nubeTareas(), asignaciones: datosDeVista(espacio.asignaciones, enVista()), hoyDia: diaDe(new Date()) });

/** Escribe un aviso de estado de las vistas. */
function ponerEstado(id, texto) {
  $(id).textContent = texto;
}

function descargar(nombre, filas) {
  const csv = filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(a.href);
}

// --- Enlaces --------------------------------------------------------------------

/** El `&idioma=` que se añade a los enlaces, según el selector («alterno» no añade nada). */
function sufijoIdioma(idIdioma) {
  const idioma = $(idIdioma)?.value;
  return idioma && idioma !== 'alterno' ? `&idioma=${idioma}` : '';
}

/** Enlace de un alumno: a la portada o, si se elige en «Enlaces a», a una tarea de la semana. */
function enlaceDe(codigo, idDestino = 'destino-espacio', idIdioma = 'idioma-espacio') {
  const destino = $(idDestino)?.value;
  return destino && destino !== 'portada'
    ? `${URL_PORTADA}semana.html?t=${destino}&c=${codigo}${sufijoIdioma(idIdioma)}`
    : `${URL_PORTADA}?c=${codigo}${sufijoIdioma(idIdioma)}`;
}

/** Enlace común de una tarea (cada alumno escribe su código la primera vez): el que se pega en Classroom. */
const enlaceComun = tarea => `${URL_PORTADA}semana.html?t=${tarea.id}`;

/** El desplegable «Enlaces a» y la tabla de las tareas con su enlace común. */
function pintarTablaTareas(lista, idDestino, idTabla, vacio = '') {
  const elegido = $(idDestino).value;
  $(idDestino).innerHTML = '<option value="portada">La portada (todas las prácticas)</option>'
    + lista.map(t => `<option value="${t.id}">Tarea ${t.id} · ${esc(t.titulo.es)}</option>`).join('');
  if ([...$(idDestino).options].some(o => o.value === elegido)) $(idDestino).value = elegido;
  $(idTabla).innerHTML = !lista.length ? vacio : `
    <table>
      <thead><tr><th class="num">Tarea</th><th>Título</th><th>Pide</th><th>Enlace común (para Classroom)</th><th></th></tr></thead>
      <tbody>${lista.map(t => `
        <tr>
          <td class="num">${t.id}</td><td>${esc(t.titulo.es)}</td>
          <td>${t.estrella.length} ★ + ${t.nElegir} de ${t.elegir.length}${t.reto?.length ? ` · reto ${t.reto.length}` : ''}${t.desde ? ` · en la portada desde el ${t.desde.split('-').reverse().join('/')}` : ''}${t.hasta ? ` · plazo ${t.hasta.split('-').reverse().join('/')}` : ''}${t.asignada ? ' · asignada' : ''}${t.progresoPorPractica ? '' : ' · progreso propio'}</td>
          <td class="celda-enlace"><code class="enlace">${enlaceComun(t)}</code></td>
          <td><button type="button" class="secundario" data-copiar-tarea="${t.id}">Copiar</button></td>
        </tr>`).join('')}</tbody>
    </table>`;
}

/** El botón «Copiar» de una fila de esa tabla; `lista` da las tareas de ahora. */
const copiarEnlaceTarea = lista => async ev => {
  const id = ev.target.dataset?.copiarTarea;
  const tarea = id && tareaPorId(Number(id), lista());
  if (!tarea) return;
  await navigator.clipboard.writeText(enlaceComun(tarea));
  ev.target.textContent = '¡Copiado!';
};

// --- 2. Resultados -------------------------------------------------------------

/**
 * Los códigos pegados: los de tarea de la semana (20), con las tareas del
 * profesor, en `deTareas`, y los que no son válidos (los de 12 de `divisores/`
 * y los de 16 de práctica, que ya no valen, también: salen en el aviso).
 * `validos` (códigos de práctica) se queda vacío: las vistas lo siguen
 * recibiendo porque juntan las dos fuentes.
 */
function pegados() {
  const leidos = extraerCodigosResultado($('pegados').value).map(texto => ({ texto, dato: espacio.leerCodigo(texto) }));
  const deVista = enVista();
  return {
    validos: leidos.filter(l => l.dato?.tipo === 'practica' && deVista(l.dato.indice)).map(l => l.dato),
    deTareas: leidos.filter(l => l.dato?.tipo === 'tarea' && deVista(l.dato.indice)).map(l => l.dato),
    invalidos: leidos.filter(l => !l.dato).map(l => l.texto),
  };
}

/** Las prácticas que salen en el panel: las publicadas y cualquiera de la que haya datos; con vista, las suyas. */
function practicasVisibles(validos) {
  const conDatos = new Set([...validos, ...nube()].map(d => d.practica));
  return practicasEnVista(CATALOGO.filter(p => conDatos.has(p.id) || (p.id !== ID_PLANTILLA && ofrecidaEnPanel(p, vistaActual()))), vistaActual(), tareasDe());
}

function pintarSelector(practicas) {
  const elegida = $('vista').value || RESUMEN;
  $('vista').innerHTML = `<option value="${RESUMEN}">Resumen de todas las prácticas</option>`
    + `<option value="${TAREAS_SEMANA}">Tareas de la semana</option>`
    + `<option value="${RETRASOS}">Retrasos en las tareas</option>`
    + `<option value="${FALLOS}">Qué falla más · todas las prácticas</option>`
    + tareasVista().map(t => `<option value="${FALLOS_TAREA}${t.id}">Qué falla más · tarea ${t.id}</option>`).join('')
    + practicas.map(p => `<option value="${p.id}">${esc(p.nombre.es)}</option>`).join('');
  $('vista').value = [...$('vista').options].some(o => o.value === elegida) ? elegida : RESUMEN;
}

/** Cuánto de un ejercicio se hizo en inglés (solo lo sabe la nube, no el código de resultado). */
const enInglés = e => (e.en_aciertos || e.en_fallos ? ` <span class="pequeno">EN: ${e.en_aciertos ?? 0}/${e.en_fallos ?? 0}</span>` : '');

/** Veces que pulsó «No lo sé» (solo lo sabe la nube; el campo solo existe si es > 0). */
const conAyudas = e => (e.ayudas > 0 ? ` <span title="${e.ayudas} ${e.ayudas === 1 ? 'vez' : 'veces'} «No lo sé»">· ?${e.ayudas}</span>` : '');

function celda(e) {
  if (e.terminado) return `<td class="num celda--ok">✓ ${e.fallos}${e.tope ? '+' : ''}${conAyudas(e)}${enInglés(e)}</td>`;
  if (e.puntos !== undefined && e.aciertos + e.fallos > 0) return `<td class="num">${e.puntos}/${e.objetivo ?? '?'} pt${e.reinicios ? ` · ↺${e.reinicios}` : ''}${conAyudas(e)}${enInglés(e)}</td>`;
  if (e.ayudas > 0) return `<td class="num">—${conAyudas(e)}</td>`;
  return '<td class="num celda--no">—</td>';
}

function htmlPractica(practica, validos) {
  const filas = juntarResultados(nombres(), validos.filter(d => d.practica === practica.id), nube().filter(d => d.practica === practica.id), practica.nEjercicios);
  if (!filas.length) return '<p class="vacio">Todavía no hay nada: escribe la lista de alumnos, pega códigos o carga la nube.</p>';
  const numeros = Array.from({ length: practica.nEjercicios }, (_, i) => i + 1);
  return `
    <table>
      <thead><tr><th class="num">N.º</th><th>Alumno</th><th>Código</th>${numeros.map(n => `<th class="num">Ej. ${n}</th>`).join('')}<th class="num">Hechos</th><th>Terminó el</th><th>Fuente</th></tr></thead>
      <tbody>${filas.map(f => `
        <tr>
          <td class="num">${f.indice + 1}</td><td>${esc(f.nombre || '(no está en la lista)')}</td><td><code>${codigoVisible(f.indice)}</code></td>
          ${f.ejercicios.map(celda).join('')}
          <td class="num ${f.hechos === practica.nEjercicios ? 'celda--ok' : ''}">${f.hechos}/${practica.nEjercicios}</td>
          <td>${f.dia ? fechaDeDia(f.dia) : ''}</td><td>${f.fuente}</td>
        </tr>`).join('')}</tbody>
    </table>
    <p class="pequeno">En cada ejercicio: ✓ y el número de fallos. Con los códigos de resultado los fallos se cuentan hasta 15 («15+»). Sin terminar: puntos sobre el objetivo y, si las ha perdido todas, cuántas veces ha vuelto a empezar (↺).</p>`;
}

function csvPractica(practica, validos) {
  const filas = juntarResultados(nombres(), validos.filter(d => d.practica === practica.id), nube().filter(d => d.practica === practica.id), practica.nEjercicios);
  const numeros = Array.from({ length: practica.nEjercicios }, (_, i) => i + 1);
  const cab = ['N.º', 'Alumno', 'Código', ...numeros.flatMap(n => [`Ej${n} hecho`, `Ej${n} fallos`]), 'Hechos', 'Terminó el', 'Fuente'];
  return [cab, ...filas.map(f => [
    f.indice + 1, f.nombre, codigoVisible(f.indice),
    ...f.ejercicios.flatMap(e => [e.terminado ? 'sí' : 'no', e.fallos ?? '']),
    f.hechos, f.dia ? fechaDeDia(f.dia) : '', f.fuente,
  ])];
}

function celdaResumen(p) {
  if (p.hechos === p.n) return `<td class="num celda--ok">✓ ${p.hechos}/${p.n}</td>`;
  if (p.hechos > 0 || p.empezada) return `<td class="num celda--medio">${p.hechos}/${p.n}</td>`;
  return '<td class="num celda--no">—</td>';
}

function htmlResumen(practicas, validos) {
  const filas = juntarResumen(nombres(), validos, nube(), practicas);
  if (!filas.length) return '<p class="vacio">Todavía no hay nada: escribe la lista de alumnos, pega códigos o carga la nube.</p>';
  return `
    <table>
      <thead><tr><th class="num">N.º</th><th>Alumno</th><th>Código</th>${practicas.map(p => `<th class="practica">${esc(p.nombre.es)}</th>`).join('')}<th class="num">Completas</th></tr></thead>
      <tbody>${filas.map(f => `
        <tr>
          <td class="num">${f.indice + 1}</td><td>${esc(f.nombre || '(no está en la lista)')}</td><td><code>${codigoVisible(f.indice)}</code></td>
          ${f.practicas.map(celdaResumen).join('')}
          <td class="num ${f.completas === practicas.length ? 'celda--ok' : ''}">${f.completas}/${practicas.length}</td>
        </tr>`).join('')}</tbody>
    </table>
    <p class="pequeno">En cada práctica: ejercicios terminados de los que tiene. Elige una práctica arriba para ver los fallos de cada ejercicio.</p>`;
}

function csvResumen(practicas, validos) {
  const filas = juntarResumen(nombres(), validos, nube(), practicas);
  const cab = ['N.º', 'Alumno', 'Código', ...practicas.map(p => `${p.nombre.es} (de ${p.nEjercicios})`), 'Prácticas completas'];
  return [cab, ...filas.map(f => [f.indice + 1, f.nombre, codigoVisible(f.indice), ...f.practicas.map(p => p.hechos), f.completas])];
}

// --- Tareas de la semana -------------------------------------------------------

/** «, 2 d tarde» / «, 3 d de retraso» si la tarea tiene plazo y hay retraso. */
function textoRetraso(c) {
  if (!c.conPlazo || !c.diasRetraso) return '';
  return c.cumplida ? ` · ${c.diasRetraso} d tarde` : ` · <span class="celda--no">${c.diasRetraso} d de retraso</span>`;
}

/** «112» o, con reto y extra, «112» y debajo «100 + 12 del reto»: la nota puede pasar de 100 (tarea 205). */
const notaTarea = c => `<strong>${c.puntos}</strong> pt${c.extra ? ` <span class="pequeno">(${c.base} + ${c.extra} del reto)</span>` : ''}${marcaAlumno(c)}`;
/** Tarea 281: «(b)» si la nota es la de su versión breve; «(plazo propio)» si su plazo no es el de la tarea. */
const marcaAlumno = c => `${c.breve ? ' <span class="pequeno" title="versión breve">(b)</span>' : ''}${c.plazoPropio ? ` <span class="pequeno" title="plazo propio de este alumno">(plazo ${fechaCorta(c.plazo)})</span>` : ''}`;

function celdaTarea(c) {
  // Tarea asignada a otros: «—» (o su avance voluntario en gris) y no cuenta.
  if (c.noAsignado) return `<td class="num celda--no">—${c.empezada ? ` <span class="pequeno">(voluntaria: ${c.cumplida ? 'cumplida' : `★ ${c.estrellaHechos} de ${c.nEstrella}`} · ${c.puntos} pt)</span>` : ''}</td>`;
  if (c.cumplida) return `<td class="num celda--ok">✓ cumplida · ${notaTarea(c)}${textoRetraso(c)}</td>`;
  if (c.empezada) return `<td class="num celda--medio">★ ${c.estrellaHechos} de ${c.nEstrella} · ${c.elegirHechos} de ${c.nElegir} · ${notaTarea(c)}${textoRetraso(c)}</td>`;
  return `<td class="num celda--no">sin empezar${marcaAlumno(c)}${textoRetraso(c)}</td>`;
}

const estadoTareaCsv = c => `${c.cumplida ? 'cumplida' : c.empezada ? 'a medias' : 'sin empezar'}${c.breve ? ' (versión breve)' : ''}`;
/** Fecha de un día contado desde el 1-9-2026, o '' si no hay. */
const fechaCsv = dia => (dia ? fechaDeDia(dia) : '');
const plazoCsv = c => (c.plazo ? c.plazo.split('-').reverse().join('/') : '');
const fechaCorta = iso => iso.split('-').reverse().slice(0, 2).join('/');

/** Encabezado de la columna de una tarea; las que aún no se han publicado, en gris y con su «desde». */
function cabeceraTarea(t, hoyDia) {
  const publicada = tareaPublicada(t, hoyDia);
  return `<th class="practica${publicada ? '' : ' celda--no'}">${esc(t.titulo.es)}${t.hasta ? `<br><span class="pequeno">plazo ${t.hasta.split('-').reverse().join('/')}</span>` : ''}${t.asignada ? '<br><span class="pequeno">asignada</span>' : ''}${publicada ? '' : `<br><span class="pequeno">desde ${fechaCorta(t.desde)}</span>`}</th>`;
}

function htmlTareas(validos, deTareas) {
  const { hoyDia } = opcionesTareas();
  const tareas = tareasVista();
  if (!tareas.length) return '<p class="vacio">Aún no tienes tareas (se crean en «Tareas», arriba).</p>';
  const filas = juntarTareas(nombres(), deTareas, validos, nube(), tareas, opcionesTareas());
  if (!filas.length) return '<p class="vacio">Todavía no hay nada: escribe la lista de alumnos, pega códigos o carga la nube.</p>';
  return `
    <table>
      <thead><tr><th class="num">N.º</th><th>Alumno</th><th>Código</th>${tareas.map(t => cabeceraTarea(t, hoyDia)).join('')}<th class="num">Obligatorias</th><th class="num">Repaso</th></tr></thead>
      <tbody>${filas.map(f => {
        const c = cumplidasDe(f, tareas, hoyDia);
        return `
        <tr>
          <td class="num">${f.indice + 1}</td><td>${esc(f.nombre || '(no está en la lista)')}${esc(notaPendiente(documentoDe(f.indice), vistaActual()))}</td><td><code>${codigoVisible(f.indice)}</code></td>
          ${f.tareas.map(celdaTarea).join('')}
          <td class="num ${c.debidas && c.entregadas === c.debidas ? 'celda--ok' : ''}">${c.entregadas} de ${c.debidas}</td>
          <td class="num">${c.repaso}</td>
        </tr>`;
      }).join('')}</tbody>
    </table>
    <p class="pequeno">«Obligatorias»: de las tareas ya publicadas que este alumno tenía que hacer (las que tienen plazo y, de las asignadas, aquellas en las que está marcado), cuántas ha entregado. «Repaso»: cuántas tareas voluntarias ha completado. Las tareas en gris aún no se han publicado (salen en la portada desde el día que dice) y no cuentan en nada.</p>
    <p class="pequeno">«★ x de 6 · y de 4 · N pt · D d tarde»: obligatorios terminados, de los de elegir cuántos ha terminado, los puntos de la tarea (sobre 100), los mismos que ve el alumno en su marcador: 10 por ejercicio terminado y, a medias, la parte proporcional (eso solo lo sabe la nube; de los de elegir cuentan los mejores), y los días de retraso sobre el plazo (en rojo, si todavía no la ha entregado). En una tarea con <strong>reto</strong>, los puntos son la nota con lo que suma el reto encima (puede pasar de 100: «112 pt (100 + 12 del reto)»); el reto no hace falta para cumplirla, no va en el código de la tarea y solo se sabe por la nube. Una tarea <strong>asignada</strong> es obligatoria solo para los alumnos marcados en «Asignar tareas»: para los demás sale «—» (su avance voluntario, en gris) y no cuenta. «(b)»: el alumno tiene la <strong>versión breve</strong> (marcada en «Asignar tareas»): cuentan solo los ejercicios de su versión, y con todos hechos tiene 100. «(plazo …)»: su plazo propio en esa tarea, y el retraso se mide contra él. ${tareas.some(t => t.progresoPorPractica) ? 'Las tareas con progreso propio (todas menos la 1) cuentan solo lo hecho dentro de la tarea; la 1 cuenta también lo de la práctica libre.' : 'Cada tarea cuenta solo lo hecho dentro de la tarea.'} Un ejercicio cuenta si lo dice el código de la tarea <strong>o</strong> los datos de la nube. El CSV trae también los fallos, el día, el plazo, la fecha de entrega, los días de retraso y si fue a tiempo.</p>`;
}

function csvTareas(validos, deTareas) {
  const tareas = tareasVista();
  const filas = juntarTareas(nombres(), deTareas, validos, nube(), tareas, opcionesTareas());
  // Una tarea con reto lleva dos columnas más detrás de sus puntos (que ya son la nota con el extra): las de las demás no cambian.
  const conReto = t => Boolean(t.reto?.length);
  const cab = ['N.º', 'Alumno', 'Código', ...tareas.flatMap(t => [`T${t.id} estado`, `T${t.id} puntos (de ${10 * (t.estrella.length + t.nElegir)})`, ...(conReto(t) ? [`T${t.id} base (de 100)`, `T${t.id} extra del reto`] : []), `T${t.id} ★ (de ${t.estrella.length})`, `T${t.id} a elegir (de ${t.nElegir})`, `T${t.id} fallos`, `T${t.id} día`, `T${t.id} fuente`, `T${t.id} plazo`, `T${t.id} fecha de entrega`, `T${t.id} días de retraso`, `T${t.id} entrega`])];
  return [cab, ...filas.map(f => [
    f.indice + 1, f.nombre, codigoVisible(f.indice),
    ...f.tareas.flatMap((c, k) => (c.noAsignado
      ? ['no asignada', '', ...(conReto(tareas[k]) ? ['', ''] : []), '', '', '', '', '', '', '', '', '']
      : [estadoTareaCsv(c), c.puntos, ...(conReto(tareas[k]) ? [c.base, c.extra] : []), c.estrellaHechos, c.elegirHechos, `${c.fallos}${c.tope ? '+' : ''}`, fechaCsv(c.dia), c.fuente, plazoCsv(c), fechaCsv(c.diaEntrega), c.conPlazo ? c.diasRetraso : '', c.entrega])),
  ])];
}

// --- Retrasos ------------------------------------------------------------------

/** Los retrasos de los alumnos de la lista (o de todos, si la lista está vacía). */
function datosRetrasos(validos, deTareas) {
  const hoyDia = opcionesTareas().hoyDia;
  let filas = juntarTareas(nombres(), deTareas, validos, nube(), tareasVista(), opcionesTareas());
  if (nombres().some(Boolean)) filas = filas.filter(f => f.nombre);
  return calcularRetrasos(filas, tareasVista(), hoyDia);
}

const mediaTexto = x => (x ? decimal(x) : '—');

function htmlRetrasos(validos, deTareas) {
  const r = datosRetrasos(validos, deTareas);
  if (!r.alumnos.length) return '<p class="vacio">Todavía no hay nada: escribe la lista de alumnos, pega códigos o carga la nube.</p>';
  const tituloTarea = id => `T${id} · ${esc(tareaDe(id)?.titulo.es ?? '')}`;
  return `
    <h3>Por alumno</h3>
    <table>
      <thead><tr><th class="num">N.º</th><th>Alumno</th><th class="num">Con plazo</th><th class="num">A tiempo</th><th class="num">Con retraso</th><th class="num">Sin entregar</th><th class="num">Pendientes</th><th class="num">Días de retraso (total)</th><th class="num">Media</th><th class="num">Máximo</th></tr></thead>
      <tbody>${r.alumnos.map(a => `
        <tr>
          <td class="num">${a.indice + 1}</td><td>${esc(a.nombre || '(no está en la lista)')}</td>
          <td class="num">${a.conPlazo}</td><td class="num ${a.aTiempo === a.conPlazo - a.pendientes && a.conPlazo > a.pendientes ? 'celda--ok' : ''}">${a.aTiempo}</td>
          <td class="num ${a.conRetraso ? 'celda--medio' : ''}">${a.conRetraso}</td><td class="num ${a.sinEntregar ? 'celda--no' : ''}">${a.sinEntregar}</td><td class="num">${a.pendientes}</td>
          <td class="num"><strong>${a.dias}</strong></td><td class="num">${mediaTexto(a.media)}</td><td class="num">${a.maximo || '—'}</td>
        </tr>`).join('')}</tbody>
    </table>
    <h3>Por tarea</h3>
    <table>
      <thead><tr><th>Tarea</th><th class="num">Con plazo (alumnos)</th><th class="num">A tiempo</th><th class="num">Con retraso</th><th class="num">Sin entregar</th><th class="num">Pendientes</th><th class="num">Días de retraso (total)</th><th class="num">Media</th><th class="num">Máximo</th></tr></thead>
      <tbody>${r.tareas.map(t => `
        <tr>
          <td>${tituloTarea(t.id)}</td><td class="num">${t.conPlazo}</td><td class="num">${t.aTiempo}</td><td class="num">${t.conRetraso}</td><td class="num">${t.sinEntregar}</td><td class="num">${t.pendientes}</td>
          <td class="num"><strong>${t.dias}</strong></td><td class="num">${mediaTexto(t.media)}</td><td class="num">${t.maximo || '—'}</td>
        </tr>`).join('')}</tbody>
    </table>
    <p class="pequeno">Solo cuentan las tareas con plazo que ya están publicadas y, para cada alumno, las que son obligatorias para él (una tarea asignada, solo si está marcado). Los días son naturales, contados desde el plazo hasta el día en que se cumplió la tarea o, si todavía no la ha entregado, hasta hoy. «Pendientes»: el plazo no ha llegado y no la ha entregado todavía. «Media» y «Máximo» son de las tareas con retraso (entregadas tarde o sin entregar y con el plazo vencido). Si hay nombres en la lista, solo cuentan los alumnos de la lista. El CSV trae también las fechas de plazo y de entrega de cada tarea.</p>`;
}

function csvRetrasos(validos, deTareas) {
  const hoyDia = opcionesTareas().hoyDia;
  const r = datosRetrasos(validos, deTareas);
  const cab = ['N.º', 'Alumno', 'Código', 'Tareas con plazo', 'A tiempo', 'Con retraso', 'Sin entregar', 'Pendientes', 'Días de retraso (total)', 'Media de días (tareas con retraso)', 'Máximo de días'];
  const alumnos = r.alumnos.map(a => [a.indice + 1, a.nombre, codigoVisible(a.indice), a.conPlazo, a.aTiempo, a.conRetraso, a.sinEntregar, a.pendientes, a.dias, a.media ? decimal(a.media) : '', a.maximo || '']);
  // Una fila por alumno y tarea, con las fechas, para decidir el criterio con calma (días lectivos, por ejemplo).
  const filas = juntarTareas(nombres(), deTareas, validos, nube(), tareasVista(), opcionesTareas()).filter(f => !nombres().some(Boolean) || f.nombre);
  const publicadas = new Set(tareasVista().filter(t => tareaPublicada(t, hoyDia)).map(t => t.id));
  const detalle = filas.flatMap(f => f.tareas.filter(c => c.conPlazo && publicadas.has(c.id)).map(c => [f.indice + 1, f.nombre, codigoVisible(f.indice), `T${c.id}`, plazoCsv(c), fechaCsv(c.diaEntrega), c.diasRetraso, c.entrega]));
  return [
    cab, ...alumnos,
    [],
    ['Tarea', 'Alumnos con plazo', 'A tiempo', 'Con retraso', 'Sin entregar', 'Pendientes', 'Días de retraso (total)', 'Media de días', 'Máximo de días'],
    ...r.tareas.map(t => [`T${t.id}`, t.conPlazo, t.aTiempo, t.conRetraso, t.sinEntregar, t.pendientes, t.dias, t.media ? decimal(t.media) : '', t.maximo || '']),
    [],
    ['N.º', 'Alumno', 'Código', 'Tarea', 'Plazo', 'Fecha de entrega', 'Días de retraso', 'Entrega'],
    ...detalle,
  ].map(f => (f.length ? f : ['']));
}

// --- Qué falla más -------------------------------------------------------------

// Los nombres de los ejercicios están en el practica.js de cada práctica: se
// cargan aparte la primera vez (declaracionDe) y se repinta al llegar.
const nombresEjercicio = new Map();   // 'slug/n' → nombre en español
const nombresPedidos = new Set();

function pedirNombres(practicas) {
  const faltan = practicas.filter(p => !nombresPedidos.has(p.slug));
  if (!faltan.length) return;
  faltan.forEach(p => nombresPedidos.add(p.slug));
  Promise.all(faltan.map(async p => {
    const declaracion = await declaracionDe(p);
    declaracion?.ejercicios?.forEach((e, i) => nombresEjercicio.set(`${p.slug}/${i + 1}`, e.nombre.es));
  })).then(() => {
    if ($('vista').value.startsWith(FALLOS)) pintarResultados();
    if (espacio.registro.length) pintarRegistro();
  });
}

/** Las filas de la vista: de todas las prácticas que salen en el panel, o de una tarea (con ★ o «elegir»). */
function ejerciciosDeVista(vista, practicas) {
  if (vista === FALLOS) return practicas.flatMap(p => Array.from({ length: p.nEjercicios }, (_, i) => ({ practica: p, n: i + 1, marca: '' })));
  const tarea = tareaDe(Number(vista.slice(FALLOS_TAREA.length)));
  if (!tarea) return [];
  return [...tarea.estrella.map(par => [par, '★']), ...tarea.elegir.map(par => [par, 'elegir']), ...(tarea.reto ?? []).map(par => [par, 'reto'])]
    .map(([[slug, n], marca]) => ({ practica: practicaPorSlug(slug), n, marca }))
    .filter(e => e.practica);
}

function filasFallos(vista, practicas, validos) {
  const ejercicios = ejerciciosDeVista(vista, practicas);
  pedirNombres([...new Set(ejercicios.map(e => e.practica))]);
  const marcas = new Map(ejercicios.map(e => [`${e.practica.id}/${e.n}`, e.marca]));
  // Una tarea con progreso propio (modelo v2) cuenta solo lo hecho dentro de la tarea.
  const tarea = vista === FALLOS ? null : tareaDe(Number(vista.slice(FALLOS_TAREA.length)));
  const propia = tarea && !tarea.progresoPorPractica;
  const deCodigos = propia ? [] : validos;
  const deNube = propia ? nubeTareas().filter(d => d.tarea === tarea.id) : nube();
  return juntarFallos(nombres(), deCodigos, deNube, ejercicios).map(f => {
    const practica = practicaPorId(f.practica);
    return { ...f, practica, nombre: nombresEjercicio.get(`${practica.slug}/${f.n}`) ?? '', marca: marcas.get(`${f.practica}/${f.n}`) };
  });
}

const decimal = x => x.toLocaleString('es', { maximumFractionDigits: 1 });

function htmlFallos(vista, practicas, validos) {
  const filas = filasFallos(vista, practicas, validos);
  const conDatos = filas.filter(f => f.empezados);
  if (!conDatos.length) return '<p class="vacio">Todavía no hay nada: pega códigos o carga la nube.</p>';
  const deTarea = vista !== FALLOS;
  return `
    <table>
      <thead><tr><th>Práctica</th><th class="num">Ej.</th><th>Ejercicio</th>${deTarea ? '<th></th>' : ''}<th class="num">Lo han empezado</th><th class="num">Lo han terminado</th><th class="num">Fallos</th><th class="num">Fallos por alumno</th><th class="num">Veces sin vidas (↺)</th><th class="num">«No lo sé»</th></tr></thead>
      <tbody>${filas.map(f => `
        <tr>
          <td>${esc(f.practica.nombre.es)}</td><td class="num">${f.n}</td><td>${esc(f.nombre)}</td>${deTarea ? `<td>${f.marca}</td>` : ''}
          <td class="num">${f.empezados || '—'}</td><td class="num">${f.empezados ? f.terminados : '—'}</td>
          <td class="num">${f.empezados ? `${f.fallos}${f.tope ? '+' : ''}` : '—'}</td>
          <td class="num"><strong>${f.empezados ? decimal(f.fallosPorAlumno) : '—'}</strong></td>
          <td class="num">${f.empezados ? f.reinicios : '—'}</td>
          <td class="num">${f.ayudas || '—'}</td>
        </tr>`).join('')}</tbody>
    </table>
    <p class="pequeno">Una fila por ejercicio, de más a menos <strong>fallos por alumno que lo ha empezado</strong>. De cada alumno se toma lo mismo que en la tabla de su práctica (sus códigos o la nube, lo que tenga más terminado). Si hay nombres en la lista, solo cuentan los alumnos de la lista (así no cuenta un código de prueba). Con los códigos de resultado los fallos se cuentan hasta 15 («+») y no se saben las veces sin vidas: carga la nube para verlo todo.</p>`;
}

function csvFallos(vista, practicas, validos) {
  const cab = ['Práctica', 'Ej.', 'Ejercicio', 'En la tarea', 'Lo han empezado', 'Lo han terminado', 'Fallos', 'Fallos por alumno', 'Veces sin vidas'];
  return [cab, ...filasFallos(vista, practicas, validos).map(f => [
    f.practica.nombre.es, f.n, f.nombre, f.marca, f.empezados, f.terminados, `${f.fallos}${f.tope ? '+' : ''}`, decimal(f.fallosPorAlumno), f.reinicios,
  ])];
}

function pintarResultados() {
  const { validos, deTareas, invalidos } = pegados();
  $('avisos').innerHTML = invalidos.length
    ? `<div class="aviso aviso--error">Códigos que <strong>no son válidos</strong> (mal copiados o inventados, o de una tarea que no es tuya): ${invalidos.map(esc).join(', ')}</div>` : '';
  const practicas = practicasVisibles(validos);
  pintarSelector(practicas);
  const vista = $('vista').value;
  $('tabla-resultados').innerHTML = vista === RESUMEN ? htmlResumen(practicas, validos)
    : vista === TAREAS_SEMANA ? htmlTareas(validos, deTareas)
      : vista === RETRASOS ? htmlRetrasos(validos, deTareas)
        : vista.startsWith(FALLOS) ? htmlFallos(vista, practicas, validos)
          : htmlPractica(practicaPorId(Number(vista)), validos);
}

function descargarResultados() {
  const { validos, deTareas } = pegados();
  const vista = $('vista').value;
  if (vista === RESUMEN) return descargar('resultados-practicas-resumen.csv', csvResumen(practicasVisibles(validos), validos));
  if (vista === TAREAS_SEMANA) return descargar('resultados-tareas-de-la-semana.csv', csvTareas(validos, deTareas));
  if (vista === RETRASOS) return descargar('retrasos-en-las-tareas.csv', csvRetrasos(validos, deTareas));
  if (vista.startsWith(FALLOS)) return descargar(`que-falla-mas${vista === FALLOS ? '' : `-tarea-${vista.slice(FALLOS_TAREA.length)}`}.csv`, csvFallos(vista, practicasVisibles(validos), validos));
  const practica = practicaPorId(Number(vista));
  descargar(`resultados-${practica.slug}.csv`, csvPractica(practica, validos));
}

// --- Nube ----------------------------------------------------------------------

let firebase = null;

/** Firebase, cargado una vez por página (el SDK viene del CDN), con la sesión ya conocida. */
async function obtenerFirebase() {
  if (!firebase) {
    const { iniciarFirebase } = await import('../src/firebase.js');
    const listo = await iniciarFirebase();
    await new Promise(hecho => listo.observarSesion(hecho));
    firebase = listo;
  }
  return firebase;
}

async function mensajeDeError(e) {
  const { mensajeDeError: mensaje } = await import('../src/firebase.js');
  return mensaje(e);
}

// --- 3. Fallos, uno a uno (registro de la tarea 39) ------------------------------

/** «N.º 12 · Ana García (ABCD)», o el código solo si no está en la lista. */
function nombreAlumno(codigo) {
  const indice = espacio.indiceDe(codigo);
  const nombre = indice === null ? '' : nombres()[indice];
  return indice === null ? verCodigo(codigo) : `${indice + 1}${nombre ? ` · ${nombre}` : ''} (${verCodigo(codigo)})`;
}

const nombreEjercicio = (slug, n) => nombresEjercicio.get(`${slug}/${n}`) ?? '';
const nombrePractica = slug => practicaPorSlug(slug)?.nombre.es ?? slug;
const destrezasDe = slug => (DESTREZAS[slug] ?? []).join(' ');
const fechaHora = t => new Date(t).toLocaleString('es', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

/**
 * El filtro de tarea del registro. Los fallos llevan el campo `tarea` (tarea 51): «Tarea N»
 * enseña los de esa tarea; «Sin tarea», los que no lo traen (práctica libre o anteriores).
 * Para la tarea 1, que cuenta también la práctica libre, los fallos sin campo de sus
 * ejercicios siguen contando (así no se pierden los anteriores al campo).
 */
function filtroTareaRegistro() {
  const valor = $('fallos-tarea').value;
  if (valor === 'ninguna') return { tarea: 'ninguna' };
  const tarea = tareaDe(Number(valor));
  if (!tarea) return {};
  return { tarea: tarea.id, ejercicios: tarea.progresoPorPractica ? [...tarea.estrella, ...tarea.elegir, ...(tarea.reto ?? [])] : undefined };
}

/** Los fallos leídos de los alumnos de la vista (sin vista, todos). */
function registroVista() {
  if (!vistaActual()) return espacio.registro;
  const deVista = enVista();
  return espacio.registro.filter(f => deVista(espacio.indiceDe(f.alumno)));
}

function filtrosRegistro() {
  const lista = nombres();
  const deLista = new Set(lista.map((n, i) => (n ? espacio.codigoDe(i) : null)).filter(Boolean));
  const alumno = $('fallos-alumno').value || undefined;
  return {
    ...filtroTareaRegistro(),
    practica: $('fallos-practica').value || undefined,
    alumno,
    // Con nombres en la lista, solo cuentan los de la lista (fuera queda el código de
    // prueba), salvo que se elija a mano un alumno concreto.
    alumnos: deLista.size && !alumno ? deLista : undefined,
  };
}

function pintarSelectoresRegistro() {
  const conservar = (id, html) => { const v = $(id).value; $(id).innerHTML = html; if ([...$(id).options].some(o => o.value === v)) $(id).value = v; };
  const registro = registroVista();
  conservar('fallos-tarea', '<option value="">Todas</option><option value="ninguna">Sin tarea (práctica libre)</option>' + tareasVista().map(t => `<option value="${t.id}">Tarea ${t.id}</option>`).join(''));
  const slugs = [...new Set(registro.map(f => f.practica))].sort((a, b) => nombrePractica(a).localeCompare(nombrePractica(b)));
  conservar('fallos-practica', '<option value="">Todas</option>' + slugs.map(s => `<option value="${esc(s)}">${esc(nombrePractica(s))}</option>`).join(''));
  const codigos = [...new Set(registro.map(f => f.alumno))].sort((a, b) => (espacio.indiceDe(a) ?? 9999) - (espacio.indiceDe(b) ?? 9999));
  conservar('fallos-alumno', '<option value="">Todos</option>' + codigos.map(c => `<option value="${esc(c)}">${esc(nombreAlumno(c))}</option>`).join(''));
}

function pintarRegistro() {
  const registro = registroVista();
  if (!registro.length) { $('tabla-fallos').innerHTML = ''; return; }
  pedirNombres([...new Set(registro.map(f => f.practica))].map(practicaPorSlug).filter(Boolean));
  const r = agruparFallos(registro, filtrosRegistro());
  if (!r.total) {
    const soloLista = filtrosRegistro().alumnos ? ' Solo cuentan los alumnos de la lista: para ver otro código, elígelo en «Alumno».' : '';
    $('tabla-fallos').innerHTML = `<p class="vacio">Ningún fallo con estos filtros.${soloLista}</p>`;
    return;
  }
  const ejemplo = e => `<div class="pequeno" style="min-width: 18rem; margin-bottom: .4rem"><code style="white-space: normal; word-break: break-all">${esc(e.item)}</code><br>${esc(e.feedback)}${e.respuesta ? ` <em>(contestó: ${esc(e.respuesta)})</em>` : ''} · ${esc(verCodigo(e.alumno))}, ${fechaHora(e.t)}</div>`;
  $('tabla-fallos').innerHTML = `
    <h3>Los fallos más repetidos (${r.total} fallos)</h3>
    <table>
      <thead><tr><th class="num">Veces</th><th class="num">Alumnos</th><th>Práctica</th><th class="num">Ej.</th><th>Ejercicio</th><th>Error</th><th>Destrezas de la práctica</th><th>Ejemplos (los más recientes)</th></tr></thead>
      <tbody>${r.grupos.map(g => `
        <tr>
          <td class="num"><strong>${g.veces}</strong></td><td class="num">${g.alumnos}</td>
          <td>${esc(nombrePractica(g.practica))}</td><td class="num">${g.ejercicio}</td><td>${esc(nombreEjercicio(g.practica, g.ejercicio))}</td>
          <td>${g.error ? `<code>${esc(g.error)}</code>` : '—'}</td><td class="pequeno">${esc(destrezasDe(g.practica))}</td>
          <td>${g.ejemplos.map(ejemplo).join('')}</td>
        </tr>`).join('')}</tbody>
    </table>
    <h3>Qué le cuesta a cada alumno</h3>
    <table>
      <thead><tr><th>Alumno</th><th class="num">Fallos</th><th>Ejercicios (de más a menos fallos)</th></tr></thead>
      <tbody>${r.porAlumno.map(a => `
        <tr>
          <td>${esc(nombreAlumno(a.alumno))}</td><td class="num"><strong>${a.total}</strong></td>
          <td>${a.ejercicios.map(e => `${esc(nombrePractica(e.practica))} ${e.ejercicio}${nombreEjercicio(e.practica, e.ejercicio) ? ` (${esc(nombreEjercicio(e.practica, e.ejercicio))})` : ''}: <strong>${e.veces}</strong>`).join(' · ')}</td>
        </tr>`).join('')}</tbody>
    </table>
    <p class="pequeno">Se agrupa por tipo de error en las prácticas que lo dan y, si no, por ejercicio. Las destrezas son las de la práctica entera (docs/practicas-unidad2.md, §7). ${filtrosRegistro().alumnos ? 'Solo cuentan los alumnos de la lista.' : ''}</p>`;
}

function csvRegistro() {
  const filas = filtrarFallos(registroVista(), filtrosRegistro());
  const cab = ['Fecha', 'N.º', 'Alumno', 'Código', 'Práctica', 'Ej.', 'Ejercicio', 'Destrezas de la práctica', 'Error', 'Respuesta', 'Ítem', 'Explicación que vio', 'Idioma', 'Repitiendo un ejercicio ya terminado', 'Tarea'];
  return [cab, ...filas.map(x => {
    const i = espacio.indiceDe(x.alumno);
    return [fechaHora(x.t), i === null ? '' : i + 1, i === null ? '' : nombres()[i] ?? '', verCodigo(x.alumno), nombrePractica(x.practica), x.ejercicio, nombreEjercicio(x.practica, x.ejercicio),
      destrezasDe(x.practica), x.error ?? '', x.respuesta ?? '', x.item, x.feedback, x.idioma, x.repeticion ? 'sí' : 'no', x.tarea ?? ''];
  })];
}

async function cargarRegistro() {
  $('fallos-estado').textContent = 'Conectando…';
  try {
    const [a, m, d] = ($('fallos-desde').value || '2026-09-01').split('-').map(Number);
    const desde = new Date(a, m - 1, d).getTime();
    const nuevos = await cargarRegistroEspacio(desde);
    ponerEstado('fallos-estado', `Cargados ${espacio.registro.length} fallos de ${new Set(espacio.registro.map(x => x.alumno)).size} alumnos desde el ${d}/${m}/${a} (${nuevos} pedidos a la nube; los demás estaban en este navegador) (${new Date().toLocaleTimeString('es')}).`);
    pintarSelectoresRegistro();
    pintarRegistro();
  } catch (e) {
    ponerEstado('fallos-estado', `No se han podido cargar los fallos: ${await mensajeDeError(e)}`);
  }
}

// --- 4. Asignar tareas (DISENO.md, B.3) y la marca de cada alumno (tarea 281) ----------

const marcasAsignar = new Map();   // 'indice|tarea' → bool: lo marcado a mano y aún sin guardar
const marcasBreve = new Map();     // indice → bool: «Versión breve» cambiada a mano y aún sin guardar
const textosPlazos = new Map();    // indice → texto de «Plazos propios» cambiado a mano y aún sin guardar

const asignablesAhora = () => tareasVista().filter(t => t.asignada);
const guardadaDe = indice => espacio.asignaciones.find(a => a.indice === indice) ?? null;
const guardadas = indice => guardadaDe(indice)?.tareas ?? [];
const marcada = (indice, id) => (marcasAsignar.has(`${indice}|${id}`) ? marcasAsignar.get(`${indice}|${id}`) : guardadas(indice).includes(id));
const breveDe = indice => (marcasBreve.has(indice) ? marcasBreve.get(indice) : guardadaDe(indice)?.breve === true);
const textoPlazosDe = indice => (textosPlazos.has(indice) ? textosPlazos.get(indice) : plazosATexto(guardadaDe(indice)?.plazos));
/** Los alumnos de la lista que se pueden marcar: con nombre y con código (hay que generarlo antes). */
const alumnosAsignables = () => nombres().map((nombre, indice) => ({ indice, nombre })).filter(a => a.nombre && espacio.codigoDe(a.indice));

function pintarAsignar() {
  const tareas = asignablesAhora();
  const alumnos = alumnosAsignables();
  $('asignar-guardar').disabled = !espacio.asignacionesCargadas || !alumnos.length;
  if (!alumnos.length) {
    $('tabla-asignar').innerHTML = '<p class="vacio">Escribe antes la lista de alumnos y genera sus códigos (arriba, en «Mis alumnos»).</p>';
    return;
  }
  $('tabla-asignar').innerHTML = `
    <table>
      <thead><tr><th class="num">N.º</th><th>Alumno</th><th>Código</th><th class="practica" title="Menos ejercicios en todas sus tareas; con los suyos hechos tiene 100">Versión breve</th><th class="practica" title="Su propio plazo en algunas tareas: «número de tarea: día/mes/año», separados por comas">Plazos propios</th>${tareas.map(t => `<th class="practica">T${t.id} · ${esc(t.titulo.es)}${t.hasta ? `<br><span class="pequeno">plazo ${t.hasta.split('-').reverse().join('/')}</span>` : ''}</th>`).join('')}</tr></thead>
      <tbody>${alumnos.map(a => `
        <tr>
          <td class="num">${a.indice + 1}</td><td>${esc(a.nombre)}</td><td><code>${codigoVisible(a.indice)}</code></td>
          <td class="num"><input type="checkbox" data-breve="${a.indice}" aria-label="Versión breve para ${esc(a.nombre)}"${breveDe(a.indice) ? ' checked' : ''}></td>
          <td><input type="text" data-plazos="${a.indice}" size="18" placeholder="p. ej. 5: 15/01/2027" aria-label="Plazos propios de ${esc(a.nombre)}" value="${esc(textoPlazosDe(a.indice))}"></td>
          ${tareas.map(t => `<td class="num"><input type="checkbox" data-asignar="${a.indice}|${t.id}" aria-label="Tarea ${t.id} para ${esc(a.nombre)}"${marcada(a.indice, t.id) ? ' checked' : ''}></td>`).join('')}
        </tr>`).join('')}</tbody>
    </table>
    ${tareas.length ? '' : '<p class="pequeno">Ninguna de tus tareas es «solo para algunos alumnos» (se marca en «Tareas»): aquí solo hay la versión breve y los plazos propios.</p>'}`;
}

/** Tarea 281: frase clara si la nube rechaza la marca porque las reglas publicadas aún no la conocen. */
const errorDeMarca = (e, marca) => (marca && /permission|permiso|insufficient/i.test(String(e?.code ?? e?.message ?? e))
  ? ' Si acabas de marcar la versión breve o un plazo propio, puede que falten por publicar las reglas de Firestore que los permiten (firestore.rules del repositorio): publícalas en la consola de Firebase y vuelve a guardar.'
  : '');

async function guardarAsignaciones() {
  const estado = $('asignar-estado');
  if (!espacio.asignacionesCargadas) { estado.textContent = 'Carga primero la nube (arriba, «Cargar de la nube»): hace falta saber qué hay ya guardado.'; return; }
  // Los plazos escritos se comprueban todos antes de guardar nada.
  const idsTareas = tareasDe().map(t => t.id);
  const errores = [];
  const deseadas = alumnosAsignables().map(a => {
    const { plazos, errores: mal } = leerPlazosTexto(textoPlazosDe(a.indice), idsTareas);
    for (const m of mal) errores.push(`n.º ${a.indice + 1} (${a.nombre}): ${m}`);
    return { a, plazos };
  });
  if (errores.length) { estado.textContent = `No se ha guardado nada: revisa los plazos propios. ${errores.join('; ')}.`; return; }
  estado.textContent = 'Conectando…';
  let conMarca = false;
  try {
    const ids = asignablesAhora().map(t => t.id);
    let guardados = 0;
    for (const { a, plazos } of deseadas) {
      const previa = guardadaDe(a.indice);
      const tareas = asignacionesParaGuardar(previa?.tareas ?? [], ids, ids.filter(id => marcada(a.indice, id)));
      const nueva = asignacionAGuardar({ tareas, breve: breveDe(a.indice), plazos });
      // Sin cambios no se escribe; y a un alumno sin documento y sin nada marcado tampoco se le crea uno.
      if (mismaAsignacion(previa ?? {}, nueva)) continue;
      conMarca = conMarca || Boolean(nueva.breve || nueva.plazos);
      await panelDatos().guardarAsignacion(espacio.codigoDe(a.indice), nueva.tareas, { breve: nueva.breve === true, plazos: nueva.plazos ?? null });
      const resto = espacio.asignaciones.filter(x => x.indice !== a.indice);
      espacio.asignaciones = [...resto, { indice: a.indice, ...nueva }];
      guardados++;
    }
    marcasAsignar.clear();
    marcasBreve.clear();
    textosPlazos.clear();
    ponerEstado('asignar-estado', guardados ? `Guardadas las asignaciones de ${guardados} alumno${guardados === 1 ? '' : 's'} (${new Date().toLocaleTimeString('es')}).` : 'No había cambios que guardar.');
    pintarAsignar();
    pintarResultados();
  } catch (e) {
    ponerEstado('asignar-estado', `No se han podido guardar: ${await mensajeDeError(e)}${errorDeMarca(e, conMarca)}`);
  }
}

// --- Qué se ve ---------------------------------------------------------------------

function repintarVistas() {
  pintarResultados();
  pintarSelectoresRegistro();
  pintarRegistro();
  pintarAsignar();
}

/** Qué se ve: la pantalla de entrar, o el espacio con las vistas de los resultados. */
function mostrar({ acceso = false, enEspacio = false } = {}) {
  $('acceso').hidden = !acceso;
  $('espacio').hidden = !enEspacio;
  $('vistas').hidden = !enEspacio;
}

// --- Entrar (DISENO.md, A.2) ---------------------------------------------------------

const panelDatos = () => firebase.datos.panel;

/** La pantalla de entrar: 'entrar', 'sin-alta', 'baja' o 'error' (con `texto`). */
function pintarAcceso(caso, texto = '') {
  mostrar({ acceso: true });
  $('barra-cuenta').hidden = true;
  const conCuenta = Boolean(firebase?.usuario());
  const correo = firebase?.usuario()?.email ?? '';
  $('acceso-texto').innerHTML = {
    'entrar': 'Entra con tu cuenta de Google del centro para ver tus alumnos y sus resultados.',
    'sin-alta': '<strong>Aún no tienes acceso. Juan Luis tiene que darte de alta.</strong>',
    'baja': '<strong>Tu acceso está desactivado.</strong> Habla con Juan Luis si crees que es un error.',
    'error': 'No se ha podido entrar.',
  }[caso];
  $('acceso-estado').textContent = caso === 'sin-alta'
    ? `Le ha llegado tu solicitud con tu correo (${correo}). Cuando te dé de alta, vuelve a esta página o pulsa «Volver a comprobar».${texto ? ` ${texto}` : ''}`
    : texto;
  $('acceso-entrar').textContent = conCuenta && caso !== 'entrar' ? 'Volver a comprobar' : 'Entrar con Google';
  $('acceso-salir').hidden = !conCuenta;
}

/** Al abrir la página: si ya hay sesión, entra; si no, la pantalla de entrar. */
async function abrirPanel() {
  pintarAcceso('entrar', 'Conectando…');
  $('acceso-entrar').disabled = true;
  try {
    await obtenerFirebase();
  } catch (e) {
    pintarAcceso('error', `No se ha podido conectar con la nube: ${await mensajeDeError(e)}`);
    return;
  } finally {
    $('acceso-entrar').disabled = false;
  }
  if (!firebase.usuario()) { pintarAcceso('entrar'); return; }
  await comprobarAcceso();
}

async function entrarPanel() {
  try {
    await obtenerFirebase();
    if (!firebase.usuario()) await firebase.entrarConGoogle();
  } catch (e) {
    pintarAcceso('error', await mensajeDeError(e));
    return;
  }
  await comprobarAcceso();
}

async function salirPanel() {
  try { await firebase?.salir(); } catch { /* ya estaba fuera */ }
  $('cuenta').textContent = '';
  $('salir').hidden = true;
  pintarAcceso('entrar');
}

/** Con la sesión abierta: según `estadoProfesor()`, la solicitud de alta, el aviso de baja o el espacio. */
async function comprobarAcceso() {
  const usuario = firebase.usuario();
  pintarAcceso('entrar', 'Comprobando tu acceso…');
  let estado;
  try {
    estado = await panelDatos().estadoProfesor();
  } catch (e) {
    pintarAcceso('error', await mensajeDeError(e));
    return;
  }
  if (estado === 'sin-alta') {
    let aviso = '';
    try { await panelDatos().pedirAlta(); } catch (e) { aviso = `(No se ha podido dejar la solicitud: ${await mensajeDeError(e)}.)`; }
    pintarAcceso('sin-alta', aviso);
    return;
  }
  if (estado === 'baja') { pintarAcceso('baja'); return; }
  $('cuenta').textContent = usuario.email ?? '';
  $('salir').hidden = false;
  $('barra-cuenta').hidden = false;
  await montarEspacio(usuario, estado === 'admin');
}

// --- El espacio ----------------------------------------------------------------------

const claveListaEspacio = uid => `practicas.profesor.${uid}.lista`;
/** Lo último que se subió o se bajó cifrado: `{ texto, actualizado }`; sirve para saber si hay cambios sin subir o una lista más nueva en la nube. */
const claveListaSubida = uid => `practicas.profesor.${uid}.lista-subida`;
const claveFallosDesde = uid => `practicas.profesor.${uid}.fallos-desde`;

let contrasenaSesion = null;   // la de la lista, solo mientras la página esté abierta (nunca se guarda)
let modulosMontados = false;
const alCargar = [];           // avisos de `contexto.alCargar`

/** Vacía lo de otro profesor (otra cuenta en el mismo navegador). */
function reiniciarEspacio(uid, esAdmin) {
  Object.assign(espacio, datosVacios(), {
    uid, esAdmin, codigos: [], codigosLeidos: false, indices: indicesDeCodigos([]),
    config: { unidades: [], tareas: [] }, configLeida: false, cifrada: null,
    documentos: { 'progreso-libre': [], 'progreso-tareas': [], 'asignaciones': [] },
  });
  contrasenaSesion = null;
  cache = null;
}

/**
 * Lo que reciben `montar` de `profesor-tareas.js` (tarea 67) y de `profesor-hoy.js`
 * (tarea 68). Está documentado allí.
 */
const contexto = {
  get uid() { return espacio.uid; },
  get esAdmin() { return espacio.esAdmin; },
  get datos() { return panelDatos(); },
  config: () => espacio.config,
  cambiarConfig: config => { espacio.config = config; pintarTareasEspacio(); repintarVistas(); },
  alumnos: () => filasMisAlumnos(espacio.nombres(), espacio.codigos),
  resultados: () => ({ nube: espacio.nube, nubeTareas: espacio.nubeTareas, asignaciones: espacio.asignaciones, registro: espacio.registro, documentos: espacio.documentos }),
  alCargar: fn => { alCargar.push(fn); },
  recargar: () => cargarEspacio(),
  // P2E, tarea 06: la vista del panel (null sin vistas) y los documentos de los códigos (curso y pendientes).
  vista: () => vistaActual(),
  codigos: () => espacio.codigos,
};

/** Repinta lo del editor y de «Hoy» (se apuntan con `alCargar`), sin que un fallo suyo rompa el panel. */
function avisarModulos() {
  for (const fn of alCargar) { try { fn(); } catch { /* lo de la 67 o la 68 no rompe el panel */ } }
}

// --- El selector de vista (P2E, tarea 06) ---

/** Enseña el selector (solo con vistas), con el aviso de la vista previa. */
function pintarSelectorVista() {
  $('seccion-vista').hidden = !CON_VISTAS;
  if (!CON_VISTAS) return;
  $('aviso-previa').hidden = !PREVIA;
  const sel = $('vista-curso');
  if (!sel.options.length) sel.innerHTML = opcionesDeVista().map(v => `<option value="${v.id}">${esc(v.nombre)}</option>`).join('');
  sel.value = vistaActual().id;
}

function cambiarVista() {
  idVista = $('vista-curso').value;
  if (espacio.uid) escribirLocal(claveVista(espacio.uid), idVista);
  pintarSelectorVista();
  pintarTareasEspacio();
  repintarVistas();
  avisarModulos();
}

async function montarEspacio(usuario, esAdmin) {
  const uid = usuario.uid;
  if (espacio.uid !== uid) reiniciarEspacio(uid, esAdmin);
  mostrar({ enEspacio: true });
  $('seccion-profesores').hidden = !esAdmin;
  $('lista-espacio').value = leerLocal(claveListaEspacio(uid)) ?? '';
  idVista = leerLocal(claveVista(uid)) ?? '1';
  pintarSelectorVista();
  marcasAsignar.clear();
  marcasBreve.clear();
  textosPlazos.clear();
  repintarVistas();
  pintarMisAlumnos();
  pintarTareasEspacio();
  $('estado-codigos').textContent = 'Abriendo tu espacio…';
  try {
    // El administrador es también un profesor más, con su espacio (A.4): las reglas le piden estar de alta.
    if (esAdmin) {
      const profesores = await panelDatos().listarProfesores();
      if (!profesores.some(p => p.id === uid && p.activo)) await panelDatos().darDeAlta(uid);
    }
    await panelDatos().crearEspacio();
    const [codigos, config, cifrada] = await Promise.all([panelDatos().listarMisCodigos(), panelDatos().leerConfig(), panelDatos().leerNombresCifrados()]);
    ponerCodigos(codigos);
    ponerConfig(config);
    revisarListaCifrada(cifrada);
    $('estado-codigos').textContent = '';
  } catch (e) {
    $('estado-codigos').textContent = `No se ha podido abrir tu espacio: ${await mensajeDeError(e)}`;
    return;
  }
  pintarMisAlumnos();
  if (!modulosMontados) {
    modulosMontados = true;
    editorTareas.montar($('editor-tareas'), contexto);
    panelHoy.montar($('panel-hoy'), contexto);
  }
  if (esAdmin) pintarProfesores();
  // La cuenta lectora del informe diario (tarea 70): solo el administrador, en su espacio.
  $('seccion-lectores').hidden = !esAdmin;
  if (esAdmin && !lectoresMontado) {
    lectoresMontado = true;
    lectores.montar($('lectores'), contexto);
  }
  await cargarEspacio();
}

let lectoresMontado = false;

/** Los códigos del profesor (`listarMisCodigos`): con ellos se sabe de quién es cada documento. */
function ponerCodigos(codigos) {
  espacio.codigos = codigos;
  espacio.codigosLeidos = true;
  espacio.indices = indicesDeCodigos(codigos);
  aplicarDocumentos();
  pintarMisAlumnos();
  repintarVistas();
}

function ponerConfig(leida) {
  const config = leida ? configDeJSON(leida.json) : null;
  espacio.config = config ?? { unidades: [], tareas: [] };
  espacio.configIlegible = Boolean(leida) && !config;
  espacio.configLeida = true;
  pintarTareasEspacio();
}

/**
 * «Longitud de los códigos nuevos» (tarea 72): se guarda en la configuración del
 * espacio (`longitudCodigo`) y solo afecta a los que se generen después. Solo con
 * la configuración leída y entendida, para no pisar las tareas guardadas.
 */
async function cambiarLongitud() {
  const elegida = Number($('longitud-codigos').value) === 4 ? 4 : 8;
  if (!espacio.configLeida || espacio.configIlegible || elegida === longitudDeCodigos(espacio.config)) return pintarMisAlumnos();
  $('longitud-codigos').disabled = true;
  const nueva = { ...espacio.config, longitudCodigo: elegida };
  try {
    await panelDatos().guardarConfig(configAJSON(nueva));
    contexto.cambiarConfig(nueva);
    $('estado-codigos').textContent = `Los códigos que generes a partir de ahora tendrán ${elegida} caracteres. Los ya repartidos no cambian.`;
  } catch (e) {
    $('estado-codigos').textContent = `No se ha podido guardar la longitud: ${await mensajeDeError(e)}`;
  }
  pintarMisAlumnos();
}

function pintarTareasEspacio() {
  pintarTablaTareas(tareasVista(), 'destino-espacio', 'tabla-tareas-espacio',
    `<p class="vacio">${espacio.configIlegible ? 'Tus tareas guardadas en la nube no se entienden (¿JSON dañado?).' : 'Aún no tienes tareas.'}</p>`);
  pintarMisAlumnos();
}

// --- «Mis alumnos»: códigos, CSV y tarjetas (F.1) ---

function pintarMisAlumnos() {
  const lista = espacio.nombres();
  const filas = filasMisAlumnos(lista, espacio.codigos);
  const faltan = faltanCodigos(lista, espacio.codigos);
  $('generar-codigos').disabled = !espacio.codigosLeidos || !faltan.length;
  $('generar-codigos').textContent = faltan.length ? `Generar códigos (${faltan.length} sin código)` : 'Generar códigos';
  $('longitud-codigos').value = String(longitudDeCodigos(espacio.config));
  $('longitud-codigos').disabled = !espacio.configLeida || espacio.configIlegible;
  const enlace = codigo => enlaceDe(codigo, 'destino-espacio', 'idioma-espacio');
  // Con vistas (P2E, tarea 06): el curso de los nuevos, el cambio en bloque y las columnas Curso y Pendiente de 1.º.
  $('caja-curso').hidden = !CON_VISTAS;
  const documento = codigo => espacio.codigos.find(c => c.id === codigo) ?? null;
  const columnas = f => {
    if (!CON_VISTAS) return '';
    if (!f.codigo) return '<td></td><td></td>';
    const { curso, pendiente } = columnasCurso(documento(f.codigo));
    return `<td><select data-curso="${f.codigo}" aria-label="Curso del n.º ${f.n}">${[1, 2].map(c => `<option value="${c}"${c === curso ? ' selected' : ''}>${c}.º</option>`).join('')}</select></td>`
      + `<td class="num">${curso > 1 ? `<input type="checkbox" data-pendiente="${f.codigo}" aria-label="Pendiente de 1.º, n.º ${f.n}"${pendiente ? ' checked' : ''}>` : ''}</td>`;
  };
  $('tabla-espacio').innerHTML = filas.length ? `
    <table>
      <thead><tr><th class="num">N.º</th><th>Alumno</th><th>Código</th>${CON_VISTAS ? '<th>Curso</th><th>Pendiente de 1.º</th>' : ''}<th>Enlace directo</th></tr></thead>
      <tbody>${filas.map(f => `<tr><td class="num">${f.n}</td><td>${esc(f.nombre || '(no está en la lista)')}</td><td>${f.codigo ? `<code>${mostrarCodigoSecreto(f.codigo)}</code>` : '<span class="celda--no">sin código</span>'}</td>${columnas(f)}<td>${f.codigo ? enlace(f.codigo) : ''}</td></tr>`).join('')}</tbody>
    </table>` : '';
}

/** Guarda en la nube la marca de curso de unos códigos (`[{ codigo, marca }]`) y la pone en `espacio.codigos`. */
async function guardarMarcas(cambios) {
  const estado = $('estado-curso');
  estado.textContent = 'Guardando…';
  let hechos = 0;
  try {
    for (const { codigo, marca } of cambios) {
      await panelDatos().cambiarMarcaCurso(codigo, marca);
      espacio.codigos = espacio.codigos.map(c => {
        if (c.id !== codigo) return c;
        const { curso: _c, pendientes: _p, ...resto } = c;
        return { ...resto, ...(marca.curso > 1 && { curso: marca.curso }), ...(marca.pendientes.length && { pendientes: marca.pendientes }) };
      });
      hechos++;
    }
    estado.textContent = hechos ? `Guardado el curso de ${hechos === 1 ? 'un alumno' : `${hechos} alumnos`} (${new Date().toLocaleTimeString('es')}).` : 'No había nada que cambiar.';
  } catch (e) {
    estado.textContent = `${hechos ? `Guardados ${hechos}; los demás no. ` : ''}${errorDeCurso(e) ?? `No se ha podido guardar el curso: ${await mensajeDeError(e)}`}`;
  }
  pintarMisAlumnos();
  repintarVistas();
  avisarModulos();
}

/** Un cambio en las columnas Curso o Pendiente de 1.º de «Mis alumnos»: se guarda al momento. */
function cambiarCursoDeFila(ev) {
  const { curso, pendiente } = ev.target.dataset ?? {};
  const codigo = curso ?? pendiente;
  if (!codigo) return;
  const documento = espacio.codigos.find(c => c.id === codigo) ?? null;
  const marca = curso ? marcaNueva(documento, { curso: Number(ev.target.value) }) : marcaNueva(documento, { pendiente: ev.target.checked });
  if (mismaMarca(documento, marca)) return;
  guardarMarcas([{ codigo, marca }]);
}

/** «Poner en 2.º a los alumnos del n.º A al B». */
function cambiarCursoEnBloque() {
  const { cambios, error } = cambioEnBloque(espacio.codigos, {
    curso: Number($('curso-bloque').value), desde: Number($('curso-desde').value), hasta: Number($('curso-hasta').value),
  });
  if (error) { $('estado-curso').textContent = error; return; }
  guardarMarcas(cambios);
}

/** «Generar códigos»: uno al azar para cada línea sin código; si alguno ya existe en la nube (de otro profesor), otro. */
async function generarCodigos() {
  const estado = $('estado-codigos');
  $('generar-codigos').disabled = true;
  estado.textContent = 'Generando y guardando los códigos…';
  try {
    let creados = 0;
    for (let vuelta = 0; vuelta < 5; vuelta++) {
      const faltan = faltanCodigos(espacio.nombres(), espacio.codigos);
      if (!faltan.length) break;
      const longitud = longitudDeCodigos(espacio.config);
      const lista = repartirCodigos(faltan, espacio.codigos.map(c => c.id), () => codigoSecreto(longitud));
      // El curso de los nuevos (P2E, tarea 06): solo con vistas; sin ellas, 1.º, el documento de siempre.
      const curso = CON_VISTAS ? Number($('curso-nuevos').value) || 1 : 1;
      const { creados: hechos } = await panelDatos().crearCodigos(lista, { curso });
      const si = new Set(hechos);
      const ahora = Date.now();
      ponerCodigos([...espacio.codigos, ...lista.filter(x => si.has(x.codigo)).map(x => ({ id: x.codigo, profesor: espacio.uid, n: x.n, alta: ahora, ...(curso > 1 && { curso }) }))]);
      creados += hechos.length;
    }
    const quedan = faltanCodigos(espacio.nombres(), espacio.codigos).length;
    estado.textContent = `${creados === 1 ? 'Un código nuevo' : `${creados} códigos nuevos`}, guardados en la nube.`
      + (quedan ? ` Quedan ${quedan} sin código: vuelve a pulsar.` : '')
      + (listaSinSubir() ? ' Guarda también la lista cifrada (abajo), para tener los nombres en otro ordenador.' : '');
  } catch (e) {
    const curso = CON_VISTAS && Number($('curso-nuevos').value) > 1;
    estado.textContent = `No se han podido generar: ${(curso && errorDeCurso(e)) || await mensajeDeError(e)}`;
  }
  pintarMisAlumnos();
}

const filasConCodigo = () => filasMisAlumnos(espacio.nombres(), espacio.codigos).filter(f => f.codigo);

function csvEspacio() {
  // Con vistas, dos columnas más al final (el informe diario lee solo el número y el código: no le estorban).
  const curso = f => {
    const { curso: c, pendiente } = columnasCurso(espacio.codigos.find(x => x.id === f.codigo) ?? null);
    return [`${c}.º`, pendiente ? 'sí' : ''];
  };
  return [['N.º', 'Alumno', 'Código', 'Enlace', ...(CON_VISTAS ? ['Curso', 'Pendiente de 1.º'] : [])],
    ...filasConCodigo().map(f => [f.n, f.nombre, mostrarCodigoSecreto(f.codigo), enlaceDe(f.codigo, 'destino-espacio', 'idioma-espacio'), ...(CON_VISTAS ? curso(f) : [])])];
}

/** Tarjetas para recortar (nombre, código y enlace corto): CSS de impresión, sin bibliotecas ni QR. */
function imprimirTarjetas() {
  const filas = filasConCodigo().filter(f => f.nombre);
  if (!filas.length) { $('estado-codigos').textContent = 'No hay alumnos con nombre y código que imprimir.'; return; }
  $('tarjetas').innerHTML = filas.map(f => `
    <div class="tarjeta-alumno"><strong>${esc(f.nombre)}</strong>Tu código: <code>${mostrarCodigoSecreto(f.codigo)}</code><br>${esc(`${URL_PORTADA}?c=${f.codigo}`)}</div>`).join('');
  window.print();
}

// --- La lista de nombres, cifrada (F.1) ---

function leerSubida(uid) {
  try { return JSON.parse(leerLocal(claveListaSubida(uid))) ?? null; } catch { return null; }
}
const listaSinSubir = () => espacio.nombres().some(Boolean) && leerSubida(espacio.uid)?.texto !== $('lista-espacio').value;

/** Al abrir: si en la nube hay una lista más nueva que la de este ordenador, pide la contraseña para descifrarla. */
function revisarListaCifrada(cifrada) {
  espacio.cifrada = cifrada;
  const subida = leerSubida(espacio.uid);
  const aqui = $('lista-espacio').value.trim();
  // También con la lista de aquí vacía: es otro ordenador, o se ha borrado sin querer.
  const masNueva = Boolean(cifrada) && (!aqui || !subida || (cifrada.actualizado ?? 0) > (subida.actualizado ?? 0));
  $('caja-descifrar').hidden = !masNueva;
  if (masNueva) {
    $('texto-descifrar').innerHTML = `Tu lista de nombres está guardada <strong>cifrada</strong> en la nube (${fechaHora(cifrada.actualizado)})${aqui ? ' y es más reciente que la de este ordenador: al descifrarla, sustituye a la de aquí' : ''}. Escribe tu contraseña para verla aquí.`;
  }
  pintarEstadoNombres();
}

function pintarEstadoNombres() {
  const subida = leerSubida(espacio.uid);
  const hayLista = espacio.nombres().some(Boolean);
  $('estado-nombres').textContent = !espacio.cifrada
    ? (hayLista ? 'La lista aún no está guardada en la nube: ponle una contraseña para poder abrirla en otro ordenador.' : '')
    : subida?.texto === $('lista-espacio').value
      ? `Guardada en la nube, cifrada (${fechaHora(subida.actualizado)}).`
      : hayLista ? 'Hay cambios en la lista que no están en la nube: guárdala otra vez.' : '';
  $('contrasena').placeholder = contrasenaSesion ? 'Déjala en blanco para usar la de antes' : 'Contraseña (10 caracteres o más)';
}

async function descifrarLista() {
  const estado = $('estado-descifrar');
  const contrasena = $('contrasena-descifrar').value;
  estado.textContent = 'Descifrando…';
  try {
    const texto = await descifrar(espacio.cifrada, contrasena);
    $('lista-espacio').value = texto;
    escribirLocal(claveListaEspacio(espacio.uid), texto);
    escribirLocal(claveListaSubida(espacio.uid), JSON.stringify({ texto, actualizado: espacio.cifrada.actualizado ?? Date.now() }));
    contrasenaSesion = contrasena;
    $('contrasena-descifrar').value = '';
    $('caja-descifrar').hidden = true;
    estado.textContent = '';
    alCambiarLista();
  } catch (e) {
    estado.textContent = e instanceof ContrasenaIncorrecta
      ? 'Esa no es la contraseña de la lista. Si la has olvidado, vuelve a pegar la lista abajo y guárdala con otra contraseña (los códigos no se pierden).'
      : `No se ha podido descifrar: ${e.message}`;
  }
}

let avisoSustituir = false;   // en la nube hay una lista más nueva sin descifrar: el primer clic avisa

async function guardarNombres() {
  const estado = $('estado-nombres');
  let contrasena = $('contrasena').value;
  if (!contrasena && contrasenaSesion) contrasena = contrasenaSesion;
  else {
    const error = errorContrasena(contrasena);
    if (error) { estado.textContent = error; return; }
    if (contrasena !== $('contrasena2').value) { estado.textContent = 'Las dos contraseñas no coinciden.'; return; }
  }
  if (!$('caja-descifrar').hidden && !avisoSustituir) {
    avisoSustituir = true;
    estado.textContent = 'En la nube hay una lista más reciente que no has descifrado. Si guardas, la sustituye la de aquí: pulsa otra vez para guardar igualmente.';
    return;
  }
  avisoSustituir = false;
  estado.textContent = 'Cifrando y guardando…';
  try {
    const texto = $('lista-espacio').value;
    const dato = await cifrar(texto, contrasena);
    await panelDatos().guardarNombresCifrados(dato);
    const actualizado = Date.now();
    espacio.cifrada = { ...dato, actualizado };
    escribirLocal(claveListaSubida(espacio.uid), JSON.stringify({ texto, actualizado }));
    contrasenaSesion = contrasena;
    $('contrasena').value = '';
    $('contrasena2').value = '';
    $('caja-descifrar').hidden = true;
    pintarEstadoNombres();
  } catch (e) {
    estado.textContent = `No se ha podido guardar: ${await mensajeDeError(e)}`;
  }
}

/** La lista ha cambiado (tecleada o descifrada): todo lo que enseña nombres. */
function alCambiarLista() {
  pintarMisAlumnos();
  pintarEstadoNombres();
  repintarVistas();
}

// --- «Profesores»: altas y bajas (A.2; solo el administrador) ---

async function pintarProfesores() {
  const estado = $('estado-profesores');
  estado.textContent = 'Leyendo…';
  try {
    const [solicitudes, profesores] = await Promise.all([panelDatos().listarSolicitudes(), panelDatos().listarProfesores()]);
    // Las solicitudes no se borran al dar de alta: son lo único que dice el correo y el nombre de cada uno.
    const deAlta = new Set(profesores.map(p => p.id));
    const quien = new Map(solicitudes.map(s => [s.id, s]));
    const pendientes = solicitudes.filter(s => !deAlta.has(s.id));
    const fecha = t => (t ? new Date(t).toLocaleDateString('es') : '');
    $('tabla-solicitudes').innerHTML = pendientes.length ? `
      <table>
        <thead><tr><th>Nombre</th><th>Correo</th><th>Pedido el</th><th></th></tr></thead>
        <tbody>${pendientes.map(s => `
          <tr><td>${esc(s.nombre ?? '')}</td><td>${esc(s.email ?? '')}</td><td>${fecha(s.pedido)}</td>
          <td><button type="button" data-alta="${esc(s.id)}">Dar de alta</button> <button type="button" class="secundario" data-rechazar="${esc(s.id)}">Rechazar</button></td></tr>`).join('')}</tbody>
      </table>` : '<p class="vacio">No hay solicitudes pendientes.</p>';
    $('tabla-profesores').innerHTML = profesores.length ? `
      <table>
        <thead><tr><th>Nombre</th><th>Correo</th><th>De alta desde</th><th>Estado</th><th></th></tr></thead>
        <tbody>${profesores.map(p => {
          const yo = p.id === espacio.uid;
          const s = quien.get(p.id);
          return `
          <tr><td>${esc(yo ? 'Tú' : s?.nombre ?? '')}</td><td>${esc(yo ? firebase.usuario()?.email ?? '' : s?.email ?? p.id)}</td><td>${fecha(p.alta)}</td>
          <td class="${p.activo ? 'celda--ok' : 'celda--no'}">${p.activo ? 'activo' : 'de baja'}</td>
          <td>${yo ? '' : p.activo ? `<button type="button" class="secundario" data-baja="${esc(p.id)}">Dar de baja</button>` : `<button type="button" data-alta="${esc(p.id)}">Volver a dar de alta</button>`}</td></tr>`;
        }).join('')}</tbody>
      </table>` : '<p class="vacio">Nadie dado de alta todavía.</p>';
    estado.textContent = '';
  } catch (e) {
    estado.textContent = `No se ha podido leer: ${await mensajeDeError(e)}`;
  }
}

async function accionProfesor(ev) {
  const { alta, baja, rechazar } = ev.target.dataset ?? {};
  if (!alta && !baja && !rechazar) return;
  ev.target.disabled = true;
  try {
    if (alta) await panelDatos().darDeAlta(alta);
    else if (baja) await panelDatos().darDeBaja(baja);
    else await panelDatos().borrarSolicitud(rechazar);
  } catch (e) {
    $('estado-profesores').textContent = `No se ha podido: ${await mensajeDeError(e)}`;
    ev.target.disabled = false;
    return;
  }
  await pintarProfesores();
}

// --- Caché en el navegador y lectura de solo lo nuevo (F.1) ---
//
// IndexedDB (con 100 alumnos no cabe en localStorage): una base por espacio
// (`practicas-panel-<uid>`) con un almacén por colección. La caché es un extra:
// si el navegador no la deja, se lee todo de la nube cada vez.

const ALMACENES = ['progreso-libre', 'progreso-tareas', 'asignaciones', 'fallos'];
let cache = null;   // promesa de la base abierta (o null si no se puede)

function abrirCache(uid) {
  return new Promise(resolver => {
    try {
      const pedido = indexedDB.open(`practicas-panel-${uid}`, 1);
      pedido.onupgradeneeded = () => {
        for (const almacen of ALMACENES) if (!pedido.result.objectStoreNames.contains(almacen)) pedido.result.createObjectStore(almacen, { keyPath: 'id' });
      };
      pedido.onsuccess = () => { const db = pedido.result; db.onversionchange = () => db.close(); resolver(db); };
      pedido.onerror = () => resolver(null);
      pedido.onblocked = () => resolver(null);
    } catch {
      resolver(null);
    }
  });
}

const cacheDe = uid => (cache ??= abrirCache(uid));

/** Una operación sobre un almacén; nunca falla (sin caché, `[]`). */
function enCache(db, almacen, modo, hacer) {
  return new Promise(resolver => {
    if (!db) { resolver([]); return; }
    try {
      const tx = db.transaction(almacen, modo);
      const pedido = hacer(tx.objectStore(almacen));
      tx.oncomplete = () => resolver(pedido?.result ?? []);
      tx.onerror = tx.onabort = () => resolver([]);
    } catch {
      resolver([]);
    }
  });
}
const leerCache = (db, almacen) => enCache(db, almacen, 'readonly', s => s.getAll());
const guardarCache = (db, almacen, docs) => (docs.length ? enCache(db, almacen, 'readwrite', s => { docs.forEach(d => s.put(d)); }) : Promise.resolve());
const vaciarCache = (db, almacen) => enCache(db, almacen, 'readwrite', s => s.clear());

/** Los documentos crudos → los datos de las vistas, con el número de lista de cada código. */
function aplicarDocumentos() {
  const indiceDe = espacio.indiceDe;
  espacio.nube = leerDocumentos(espacio.documentos['progreso-libre'], 'progreso-libre', indiceDe);
  espacio.nubeTareas = leerDocumentos(espacio.documentos['progreso-tareas'], 'progreso-tareas', indiceDe);
  espacio.asignaciones = leerAsignaciones(espacio.documentos.asignaciones, indiceDe);
}

let cargando = null;

/**
 * «Cargar de la nube»: lo que hay en la caché, al momento, y
 * después solo lo nuevo de la nube (`leerDesde`). Con `todo`, empieza de cero.
 */
async function cargarEspacio({ todo = false } = {}) {
  // Una lectura cada vez; «Volver a leer todo» pedido a mitad de otra espera a que acabe.
  if (cargando) {
    await cargando;
    if (!todo) return;
  }
  cargando = (async () => {
    const uid = espacio.uid;
    const subcolecciones = ['progreso-libre', 'progreso-tareas', 'asignaciones'];
    ponerEstado('estado-nube', todo ? 'Leyendo todo de la nube…' : 'Leyendo lo nuevo de la nube…');
    const db = await cacheDe(uid);
    if (todo) {
      for (const almacen of ALMACENES) await vaciarCache(db, almacen);
      escribirLocal(claveFallosDesde(uid), '');
      espacio.registro = [];
      ponerEstado('fallos-estado', '');
    }
    for (const sub of subcolecciones) espacio.documentos[sub] = todo ? [] : await leerCache(db, sub);
    aplicarDocumentos();
    repintarVistas();
    try { ponerCodigos(await panelDatos().listarMisCodigos()); } catch { /* se queda con los que ya tenía */ }
    const leidas = await Promise.allSettled(subcolecciones.map(sub => panelDatos().leerDesde(sub, desdeParaLeer(espacio.documentos[sub]))));
    let nuevos = 0;
    const fallidas = [];
    for (const [i, sub] of subcolecciones.entries()) {
      if (leidas[i].status === 'fulfilled') {
        nuevos += leidas[i].value.length;
        espacio.documentos[sub] = fusionarLeidos(espacio.documentos[sub], leidas[i].value);
        await guardarCache(db, sub, leidas[i].value);
      } else fallidas.push([sub, leidas[i].reason]);
    }
    // Sin leer las asignaciones no se puede guardar nada: se machacaría lo que hubiera.
    espacio.asignacionesCargadas = !fallidas.some(([sub]) => sub === 'asignaciones');
    aplicarDocumentos();
    const textos = await Promise.all(fallidas.map(async ([sub, e]) => ` No se ha podido leer «${sub}»: ${await mensajeDeError(e)}`));
    ponerEstado('estado-nube', `Cargados ${espacio.nube.length} registros de práctica y ${espacio.nubeTareas.length} de tareas, de ${new Set([...espacio.nube, ...espacio.nubeTareas].map(d => d.indice)).size} alumnos, y las asignaciones de ${espacio.asignaciones.length}. De la nube se han pedido ${nuevos} documentos (lo cambiado desde la última lectura y, por si el reloj de algún alumno va atrasado, lo de los dos días anteriores); lo demás estaba en este navegador (${new Date().toLocaleTimeString('es')}).` + textos.join(''));
    repintarVistas();
    avisarModulos();
  })().catch(async e => {
    ponerEstado('estado-nube', `No se ha podido cargar: ${await mensajeDeError(e)}`);
  }).finally(() => { cargando = null; });
  return cargando;
}

/**
 * Los fallos desde `desde` (ms): los de la caché y, de la nube, solo los que no
 * están (desde lo último guardado, o desde `desde` si es anterior a lo que se tiene).
 * Devuelve cuántos han llegado de la nube.
 */
async function cargarRegistroEspacio(desde) {
  const uid = espacio.uid;
  const db = await cacheDe(uid);
  const previos = await leerCache(db, 'fallos');
  const cubierto = previos.length ? Number(leerLocal(claveFallosDesde(uid))) || null : null;
  const pedirDesde = cubierto === null || desde < cubierto ? desde - 1 : desdeParaLeer(previos, 't');
  const nuevos = await panelDatos().leerDesde('fallos', pedirDesde);
  await guardarCache(db, 'fallos', nuevos);
  escribirLocal(claveFallosDesde(uid), String(cubierto === null ? desde : Math.min(desde, cubierto)));
  espacio.registro = fusionarLeidos(previos, nuevos).filter(f => (f.t ?? 0) >= desde);
  return nuevos.length;
}

// --- Arranque ------------------------------------------------------------------

$('tabla-asignar').addEventListener('change', ev => {
  const { asignar, breve } = ev.target.dataset ?? {};
  if (asignar) marcasAsignar.set(asignar, ev.target.checked);
  if (breve !== undefined) marcasBreve.set(Number(breve), ev.target.checked);
});
// Los plazos propios se recuerdan al teclear (un repintado no los pierde).
$('tabla-asignar').addEventListener('input', ev => {
  const plazos = ev.target.dataset?.plazos;
  if (plazos !== undefined) textosPlazos.set(Number(plazos), ev.target.value);
});
$('asignar-guardar').addEventListener('click', guardarAsignaciones);
$('pegados').addEventListener('input', pintarResultados);
$('vista').addEventListener('change', pintarResultados);
$('csv-resultados').addEventListener('click', descargarResultados);
$('nube').addEventListener('click', () => cargarEspacio());
$('fallos-desde').value = fechaISO(new Date(Date.now() - 7 * 86400000));
$('fallos-cargar').addEventListener('click', cargarRegistro);
for (const id of ['fallos-tarea', 'fallos-practica', 'fallos-alumno']) $(id).addEventListener('change', pintarRegistro);
$('fallos-csv').addEventListener('click', () => descargar('fallos.csv', csvRegistro()));

$('acceso-entrar').addEventListener('click', entrarPanel);
$('acceso-salir').addEventListener('click', salirPanel);
$('salir').addEventListener('click', salirPanel);
$('lista-espacio').addEventListener('input', () => {
  if (espacio.uid) escribirLocal(claveListaEspacio(espacio.uid), $('lista-espacio').value);
  alCambiarLista();
});
$('generar-codigos').addEventListener('click', generarCodigos);
$('longitud-codigos').addEventListener('change', cambiarLongitud);
$('guardar-nombres').addEventListener('click', guardarNombres);
$('descifrar').addEventListener('click', descifrarLista);
$('contrasena-descifrar').addEventListener('keydown', ev => { if (ev.key === 'Enter') descifrarLista(); });
$('destino-espacio').addEventListener('change', pintarMisAlumnos);
$('idioma-espacio').addEventListener('change', pintarMisAlumnos);
$('csv-espacio').addEventListener('click', () => descargar('codigos-alumnos.csv', csvEspacio()));
$('tarjetas-espacio').addEventListener('click', imprimirTarjetas);
$('tabla-tareas-espacio').addEventListener('click', copiarEnlaceTarea(() => espacio.config.tareas));
$('tabla-espacio').addEventListener('change', cambiarCursoDeFila);
$('curso-bloque-poner').addEventListener('click', cambiarCursoEnBloque);
$('vista-curso').addEventListener('change', cambiarVista);
$('releer-todo').addEventListener('click', () => cargarEspacio({ todo: true }));
$('profesores-recargar').addEventListener('click', pintarProfesores);
for (const id of ['tabla-solicitudes', 'tabla-profesores']) $(id).addEventListener('click', accionProfesor);

abrirPanel();
