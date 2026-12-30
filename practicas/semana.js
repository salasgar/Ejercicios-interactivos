// Tarea de la semana (`practicas/semana.html?t=<id>`): los ejercicios de esa
// semana (los ★, los de elegir y, si los hay, los retos, de `_comun/tareas.js`),
// con su estado, un marcador y un único código de resultado de la tarea (el
// reto no viaja en él: sus puntos extra se ven por la nube).
//
// La página no guarda nada suyo: el progreso lo lee de donde lo guarda la
// base, en este navegador. Así no puede contradecir a las prácticas, y un
// ejercicio terminado antes de que existiera la tarea cuenta igual. Al entrar
// con el código, antes de pintar, pone de acuerdo el navegador y la nube en
// todas las prácticas de la tarea (`sincronizarGuardado`, en paralelo): así se
// ve lo hecho en otro aparato.
//
// El enlace que se pega en Classroom es `semana.html?t=<id>`: cada alumno
// escribe su código la primera vez (o ya lo tiene recordado de otra práctica).
// El panel da también el enlace de cada alumno, con `&c=<código>`.

import { cursoDePractica, practicaPorSlug } from './_comun/catalogo.js';
import { codigoTarea, formatoDeCodigo } from './_comun/codigos.js';
import { leer, escribir, borrar, cerrarSesion, claveIdiomaFijo, modoIdioma, sincronizarGuardado, declaracionDe, URL_PORTADA } from './_comun/base.js';
import { T, esc } from './_comun/textos.js';
import { TAREAS, tareaPorId, tareasPublicadas, estadoTarea, enlaceEjercicio, fechaISO, configDeJSON, puntosExtra, tareaPara } from './_comun/tareas.js';
import { leerConfig } from './_comun/nube.js';
import { PROFESOR_UID } from '../src/config.js';
import { diaDe, OBJETIVO } from './_comun/contador.js';
import { ambitoDeTarea, progresoDeTarea, asignacionGuardada, cargarAsignacion, asignadaAMi, vistaPlazo, ejercicioFueraDePlazo, esRepasoDeOtraUnidad, esDeOtroCurso, identificar, alumnoGuardado, tocaLeerAsignacion } from './vista-tareas.js';

const app = document.querySelector('#app');
const params = new URLSearchParams(location.search);
const idTarea = Number(params.get('t'));
// Con código (4 u 8, registrado), las tareas son las de su profesor (`entrar` las pone); sin código,
// las de Juan Luis (`PROFESOR_UID`, decisión suya del 2026-10-27: por defecto el profesor es él), leídas
// de su espacio al arrancar; sin red, las de `tareas.js` (la plantilla).
let tareasSinCodigo = TAREAS;
let tareas = tareasSinCodigo;
let tarea = tareaPorId(idTarea, tareas);
let profesor = null;             // uid del espacio del alumno, o null si aún no se sabe
let sinConfig = false;           // el espacio no pudo dar las tareas del profesor (sin red y sin copia)

let codigo = null, indice = null;
let idioma = 'es';
let asignacion = null;           // ids de las tareas asignadas a este alumno (copia del navegador o de la nube)
let alumno = null;               // su marca (tarea 281): { breve, plazos } del mismo documento, o null
const nombres = new Map();       // 'slug/n' → { es, en }: el nombre de cada ejercicio, de su práctica
const objetivos = new Map();     // 'slug/n' → el objetivo de ese ejercicio (para lo que puede dar un reto)

/** Las prácticas de la tarea: las de los ★, las de elegir y las del reto. */
const slugsDe = t => [...new Set([...t.estrella, ...t.elegir, ...(t.reto ?? [])].map(([slug]) => slug))];

/** Como en la base: `?idioma=es|en` lo fija para el alumno, `?idioma=alterno` lo quita. */
function aplicarIdioma() {
  const param = params.get('idioma');
  // 'alterno' se guarda (no se borra) para que la nube no vuelva a fijarlo (base.js, adoptarIdioma).
  if (codigo && (param === 'es' || param === 'en' || param === 'alterno')) escribir(claveIdiomaFijo(codigo), param);
  idioma = modoIdioma(location.search, codigo ? leer(claveIdiomaFijo(codigo)) : null) ?? 'es';
}

let ultimaLectura = 0;

/**
 * Navegador y nube de acuerdo en todas las prácticas de la tarea (cada una, como mucho 4 s;
 * en las tareas v2, sus documentos de la tarea), y la asignación del alumno.
 */
async function sincronizar() {
  const slugs = slugsDe(tarea);
  const suyo = codigo;
  // La asignación, siempre en una tarea `asignada`; en las demás, por la marca del alumno, solo si hace mucho que no se mira.
  const mirar = tocaLeerAsignacion(suyo, { asignada: Boolean(tarea.asignada) });
  const [, asignada] = await Promise.all([
    Promise.all(slugs.map(slug => sincronizarGuardado(slug, suyo, { tareaId: ambitoDeTarea(tarea), profesor }))),
    mirar ? cargarAsignacion(suyo, { profesor }) : null,
  ]);
  if (suyo === codigo && mirar) { asignacion = asignada; alumno = alumnoGuardado(suyo); }
  ultimaLectura = Date.now();
  return suyo === codigo;
}

/**
 * Entra con un código de 4 o de 8 (tecleado o del enlace). Primero se resuelve (de qué
 * profesor es y cuáles son sus tareas); la tarea de la dirección se busca entre las de ese profesor. Si el código no
 * vale, no existe o no se puede comprobar, vuelve a la entrada.
 */
async function entrar(texto) {
  cabecera(T[idioma].semana_titulo);
  app.innerHTML = `<p class="vacio">${T[idioma].cargando_progreso}</p>`;
  const c = await identificar(texto);
  if (c.error) {
    // Lo que había recordado no sirve: se olvida para que no vuelva a entrar al recargar.
    if (c.error === 'no-existe') borrar('practicas.codigo');
    return pintarEntrada(c.error === 'no-valido' ? 'formato' : c.error);
  }
  codigo = c.codigo;
  indice = c.indice;
  profesor = c.profesor;
  tareas = c.tareas;
  sinConfig = c.sinConfig;
  tarea = tareaPorId(idTarea, tareas);
  escribir('practicas.codigo', codigo);
  asignacion = asignacionGuardada(codigo);
  alumno = alumnoGuardado(codigo);
  aplicarIdioma();
  if (!tarea) return pintar();
  cabecera(tarea.titulo[idioma]);
  app.innerHTML = `<p class="vacio">${T[idioma].cargando_progreso}</p>`;
  cargarNombres();
  if (!(await sincronizar())) return;
  aplicarIdioma();   // la nube puede haber traído el idioma fijado en otro aparato
  pintar();
}

function cabecera(titulo) {
  document.documentElement.lang = idioma;
  document.title = titulo;
  document.querySelector('#cabecera-titulo').textContent = titulo;
}

// --- Sin tarea o sin código -----------------------------------------------------------

function pintarSinTarea() {
  const t = T[idioma];
  cabecera(t.semana_titulo);
  const lista = tareasPublicadas(fechaISO(new Date()), tareas);
  app.innerHTML = `
    <section>
      <div class="aviso">${sinConfig ? t.espacio_sin_red : t.semana_no_existe}</div>
      ${lista.length ? `<p>${t.semana_elige_tarea}</p>
      <ul class="lista">${lista.map(x => `
        <li class="lista__item"><div><h3>${esc(x.titulo[idioma])}</h3></div>
          <a class="boton" href="semana.html?t=${x.id}${codigo ? `&c=${codigo}` : ''}">${t.portada_abrir}</a></li>`).join('')}</ul>` : ''}
      <p><a class="enlace-portada" href="${URL_PORTADA}${codigo ? `?c=${codigo}` : ''}">${t.todas}</a></p>
    </section>`;
}

/** `error`: false | 'formato' | 'no-existe' | 'sin-red' (el código no vale, la nube no lo conoce, no se pudo preguntar). */
function pintarEntrada(error = false) {
  const t = T[idioma];
  // La tarea solo se sabe después de resolver el código: antes, el título es genérico.
  const titulo = tarea ? tarea.titulo[idioma] : t.semana_titulo;
  const frase = { formato: t.entrada_error, 'no-existe': t.entrada_no_existe, 'sin-red': t.espacio_sin_red }[error];
  cabecera(titulo);
  app.innerHTML = `
    <section class="entrada">
      <h2>${esc(titulo)}</h2>
      <form class="tarjeta" id="form-codigo">
        <h2>${t.entrada_titulo}</h2>
        <p class="pequeno">${t.entrada_ayuda} ${t.entrada_aparatos}</p>
        <input id="codigo" type="text" class="codigo-entrada" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${t.entrada_titulo}" required>
        ${frase ? `<div class="aviso aviso--error">${frase}</div>` : ''}
        <button type="submit" class="ancho">${t.entrada_boton}</button>
      </form>
    </section>`;
  app.querySelector('#form-codigo').addEventListener('submit', ev => {
    ev.preventDefault();
    const texto = app.querySelector('#codigo').value;
    if (formatoDeCodigo(texto) === null) return pintarEntrada('formato');
    entrar(texto);
  });
}

// --- La tarea -------------------------------------------------------------------------

/**
 * La tarea tal como es para este alumno (tarea 281): con la marca «versión breve», solo sus
 * ejercicios, todos obligatorios y sobre 100; con plazo propio, ese plazo. Sin marca, la misma.
 * Lo que se pinta sale de aquí; el código de resultado, de la tarea entera (`cajaCodigo`).
 */
const tareaVista = () => tareaPara(tarea, alumno);

/** Cuántos ejercicios cuentan para los 100 (★ + los que hay que elegir): de ahí sale el peso de un punto del reto. */
const ejerciciosQueCuentan = () => tareaVista().estrella.length + tareaVista().nElegir;

/** «No hace falta… hasta N puntos más»: N, con el objetivo de cada reto (el de su práctica, o el que guarda su progreso). */
function textoRetoAyuda(est) {
  const total = est.reto.reduce((s, e) => s + (objetivos.get(`${e.slug}/${e.n}`) ?? e.ej?.objetivo ?? OBJETIVO), 0);
  return T[idioma].semana_reto_ayuda(puntosExtra(total, ejerciciosQueCuentan()));
}

/** `reto`: la fila es de un reto (`e.puntosReto`): lleva también lo que suma a la nota. */
function filaEjercicio(e, estrella, num, tipo, reto = false) {
  const t = T[idioma];
  const ficha = practicaPorSlug(e.slug);
  const nombre = nombres.get(`${e.slug}/${e.n}`);
  const tarde = ejercicioFueraDePlazo(tareaVista(), e.ej, tipo) ? ` <span class="etiqueta etiqueta--tarde">${t.tarea_ejercicio_fuera_de_plazo}</span>` : '';
  const extra = reto ? puntosExtra(e.puntosReto, ejerciciosQueCuentan()) : 0;
  const deReto = extra ? ` <span class="etiqueta etiqueta--ok">${t.semana_reto_extra(extra)}</span>` : '';
  const etiqueta = e.terminado ? `<span class="etiqueta etiqueta--ok">${t.semana_terminado(e.ej.fallos ?? 0)}</span>${deReto}${tarde}`
    : e.empezado ? `<span class="etiqueta">${t.puntos(e.ej.puntos ?? 0, e.ej.objetivo ?? 10)}</span>${deReto}`
      : `<span class="pequeno">${t.semana_sin_empezar}</span>`;
  const boton = e.terminado ? t.repetir : e.empezado ? t.seguir : t.empezar;
  return `
    <li class="lista__item tarea-item ${e.terminado ? 'tarea-item--hecho' : ''}">
      <div>
        <div class="tarea-item__practica">${esc(ficha.nombre[idioma])}${esDeOtroCurso(ficha, tarea) ? ` ${t.repaso_de_curso(cursoDePractica(ficha))}` : esRepasoDeOtraUnidad(ficha, tarea) ? ` ${t.repaso_de_unidad(ficha.unidad)}` : ''}</div>
        <h3>${estrella ? '★ ' : ''}${t.ejercicio(num)} · <span data-nombre="${e.slug}/${e.n}">${nombre ? esc(nombre[idioma]) : t.semana_cargando_nombre}</span></h3>
        ${etiqueta}
      </div>
      <a class="boton ${e.terminado ? 'secundario' : ''}" href="${enlaceEjercicio(e.slug, e.n, tarea.id, codigo, num)}">${boton}</a>
    </li>`;
}

/** `est`: el de la tarea del alumno (decide si está cumplida); el código se calcula siempre sobre la tarea entera. */
function cajaCodigo(est) {
  const t = T[idioma];
  // Sin número de lista que quepa en el código de resultado (código de 8 fuera de rango), no hay código.
  if (!est.cumplida || indice === null) return '';
  // Versión breve (tarea 281): el código de respaldo no cambia; dice lo hecho de la tarea entera.
  if (tareaVista() !== tarea) est = estadoTarea(tarea, progresoDeTarea(tarea, codigo));
  const texto = codigoTarea(tarea.id, indice, {
    estrella: est.estrella.map(e => e.terminado),
    elegir: est.elegir.map(e => e.terminado),
    fallos: est.fallos,
    // La tarea 1 conserva el día de siempre (el del último ejercicio terminado); las v2, el de entrega.
    dia: tarea.progresoPorPractica ? est.dia : est.diaEntrega,
  });
  return `
    <div class="tarjeta resultado resultado--completo">
      <h3>${t.semana_cumplida}</h3>
      <p class="pequeno">${t.semana_cumplida_texto}</p>
      <details class="pequeno">
        <summary>${t.resultado_desplegable}</summary>
        ${tarea.reto?.length ? `<p class="pequeno">${t.semana_codigo_sin_reto}</p>` : ''}
        <div class="resultado__fila">
          <output class="resultado__codigo" id="codigo-resultado">${texto}</output>
          <button type="button" class="secundario" id="copiar">${t.copiar}</button>
        </div>
      </details>
    </div>`;
}

function pintarTarea() {
  const t = T[idioma];
  cabecera(tarea.titulo[idioma]);
  const suya = tareaVista();   // la del alumno (versión breve, plazo propio): todo lo que se pinta sale de aquí
  const est = estadoTarea(suya, progresoDeTarea(suya, codigo));
  const plazo = vistaPlazo(suya, est, diaDe(new Date()), asignadaAMi(suya, asignacion), t);
  const elegidos = Math.min(est.elegirHechos, suya.nElegir);
  const marcador = [
    est.estrella.length ? `<span class="${est.estrellaHechos === est.estrella.length ? 'listo' : ''}">${t.semana_marcador_estrella(est.estrellaHechos, est.estrella.length)}</span>` : '',
    suya.nElegir ? `<span class="${elegidos === suya.nElegir ? 'listo' : ''}">${t.semana_marcador_elegir(elegidos, suya.nElegir)}</span>` : '',
    // Con reto, la nota se enseña como «base + extra = total»; la barra es solo la base (sobre 100).
    `<strong>${suya.reto?.length ? t.semana_marcador_puntos_reto(est.base, est.maximo, est.extra) : t.semana_marcador_puntos(est.puntos, est.maximo)}</strong>`,
  ].join('');
  app.innerHTML = `
    <section>
      <h2>${esc(tarea.titulo[idioma])}</h2>
      <p class="semana__tipo"><span class="etiqueta etiqueta--${plazo.tipo}">${plazo.etiqueta}</span>${plazo.frase ? ` <span class="semana__plazo semana__plazo--${plazo.estado}">${plazo.frase}</span>` : ''}</p>
      <p class="semana__objetivo">${t.semana_objetivo(est.estrella.length, suya.nElegir, est.maximo)}</p>
      <div class="tarjeta">
        <div class="semana__marcador" aria-live="polite">${marcador}</div>
        <div class="barra"><div style="width: ${Math.round(100 * est.base / Math.max(1, est.maximo))}%"></div></div>
      </div>
      ${cajaCodigo(est)}
      ${est.estrella.length ? `
        <h3 class="semana__bloque">${t.semana_estrella}</h3>
        <ul class="lista">${est.estrella.map((e, i) => filaEjercicio(e, true, i + 1, plazo.tipo)).join('')}</ul>` : ''}
      ${est.elegir.length ? `
        <h3 class="semana__bloque">${t.semana_elegir(suya.nElegir)}</h3>
        <p class="pequeno semana__ayuda">${t.semana_elegir_ayuda(suya.nElegir)}</p>
        <ul class="lista">${est.elegir.map((e, i) => filaEjercicio(e, false, est.estrella.length + i + 1, plazo.tipo)).join('')}</ul>` : ''}
      ${est.reto.length ? `
        <h3 class="semana__bloque">${t.semana_reto}</h3>
        <p class="pequeno semana__ayuda" data-reto-ayuda>${textoRetoAyuda(est)}</p>
        <ul class="lista">${est.reto.map((e, i) => filaEjercicio(e, false, est.estrella.length + est.elegir.length + i + 1, plazo.tipo, true)).join('')}</ul>` : ''}
      <div class="pie-menu">
        <a class="enlace-portada" href="${URL_PORTADA}?c=${codigo}">${t.todas}</a>
        <button type="button" class="discreto" id="cambiar">${t.cambiar_codigo} (${codigo})</button>
      </div>
    </section>`;
  app.querySelector('#copiar')?.addEventListener('click', async ev => {
    const salida = app.querySelector('#codigo-resultado');
    try {
      await navigator.clipboard.writeText(salida.textContent);
      ev.target.textContent = t.copiado;
    } catch {
      getSelection().selectAllChildren(salida);
    }
  });
  app.querySelector('#cambiar').addEventListener('click', () => {
    cerrarSesion();
    codigo = null;
    indice = null;
    profesor = null;
    alumno = null;
    tareas = tareasSinCodigo;
    sinConfig = false;
    tarea = tareaPorId(idTarea, tareas);
    pintar();
  });
}

/** Los nombres de los ejercicios están en cada práctica: se cargan aparte y se ponen al llegar. */
async function cargarNombres() {
  const slugs = slugsDe(tarea);
  await Promise.all(slugs.map(async slug => {
    const declaracion = await declaracionDe(practicaPorSlug(slug));
    declaracion?.ejercicios?.forEach((e, i) => {
      nombres.set(`${slug}/${i + 1}`, e.nombre);
      objetivos.set(`${slug}/${i + 1}`, e.objetivo ?? OBJETIVO);
    });
    for (const span of app.querySelectorAll(`[data-nombre^="${slug}/"]`)) {
      const nombre = nombres.get(span.dataset.nombre);
      if (nombre) span.textContent = nombre[idioma];
    }
  }));
  // Lo que puede dar el reto depende del objetivo de sus ejercicios, que dice su práctica.
  const ayuda = app.querySelector('[data-reto-ayuda]');
  if (ayuda && tareaVista().reto?.length) ayuda.textContent = textoRetoAyuda(estadoTarea(tareaVista(), progresoDeTarea(tarea, codigo)));
}

function pintar() {
  // Sin código, una tarea de la dirección (`?t=`) puede no estar en la plantilla y sí en el espacio del
  // profesor (las que crea en el panel): se pide el código antes de decir que no existe (2026-10-27, tarea 15).
  if (codigo === null && (tarea || idTarea)) return pintarEntrada();
  if (!tarea) return pintarSinTarea();
  pintarTarea();
}

// --- Arranque -------------------------------------------------------------------------

/** Sin código: las tareas del profesor por defecto (las de su espacio), o la plantilla si no se pueden leer. */
async function cargarTareasSinCodigo() {
  try {
    const lectura = await leerConfig(PROFESOR_UID);
    const config = lectura.estado === 'ok' ? configDeJSON(lectura.json) : null;
    if (config?.tareas?.length) tareasSinCodigo = config.tareas;
  } catch { /* sin red: la plantilla */ }
}

const inicial = params.get('c') ?? leer('practicas.codigo') ?? '';
if (formatoDeCodigo(inicial) === null) {
  aplicarIdioma();
  cabecera(T[idioma].semana_titulo);   // y el «Cargando…» de semana.html mientras llegan las tareas
  cargarTareasSinCodigo().then(() => {
    if (codigo !== null) return;   // mientras tanto ha entrado con su código: mandan las de su profesor
    tareas = tareasSinCodigo;
    tarea = tareaPorId(idTarea, tareas);
    pintar();
    if (tarea) cargarNombres();
  });
} else {
  entrar(inicial);
}
// Al volver atrás desde una práctica (si el navegador guarda la página), se actualiza el progreso.
addEventListener('pageshow', ev => { if (ev.persisted && codigo) pintar(); });
// Y al volver a la pestaña después de practicar en otra (sin borrar lo que se esté tecleando en la entrada);
// si hace más de 30 s de la última lectura, también se mira la nube (quizá se ha practicado en otro aparato).
addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !codigo) return;
  pintar();
  if (tarea && Date.now() - ultimaLectura > 30000 && await sincronizar()) pintar();
});
