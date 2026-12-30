#!/usr/bin/env node
// Informe de actividad de los alumnos en las prácticas (pedido por Juan Luis el
// 2026-10-16, para detectar pronto a quien no sabe entrar y los ejercicios que
// fallan demasiado). Lo ejecuta una rutina diaria en la nube, que le manda el
// resultado por correo; también vale a mano.
//
// Lee el ESPACIO de un profesor (varios profesores, tareas 68 y 70) con una cuenta
// de solo lectura que el profesor ha añadido como lectora desde su panel
// (LECTOR_EMAIL y LECTOR_CLAVE en el entorno): la configuración de sus tareas y,
// por REST, las subcolecciones de `practicas-espacios/<uid>/`:
//   - `progreso-libre/<slug>--<código>` en las tareas con `progresoPorPractica` (la 1);
//   - `progreso-tareas/t<id>--<slug>--<código>` en las demás;
//   - `asignaciones/<código>` en las tareas `asignada`: solo cuentan los alumnos
//     asignados (los demás no entran en ninguna cifra ni alerta).
// No lee los fallos. Con plazo (`hasta`) el informe mide la entrega: a tiempo,
// N días tarde o sin entregar. Las colecciones del modo antiguo (`practicas/`,
// `practicas-tareas/`…) ya no existen (tarea 71).
//
// Uso:
//   node herramientas/informe-actividad.mjs --espacio <uid> [--alumnos 51 | --codigos <CSV>]
//        [--grupos "1.º A:1-29,E1CB:30-46,E1DB:47-51"] [--tarea N] [--horas 24] [--tiempos] [--json]
//
//   --espacio  uid del profesor (obligatorio)
//   --alumnos  (Juan Luis, desde su paso al sistema nuevo) sus códigos de siempre 1..N
//   --codigos  el CSV de «Mis alumnos» (número y código; códigos de 4 u 8)
//              Sin ninguno de los dos, el informe no sabe quién no ha entrado.
//   --tarea    id de una tarea del profesor. Sin él, la tarea obligatoria vigente
//              por fecha (ver `tareaVigente`).
//   --tareas   1,2,3: varias tareas con UNA sola lectura de los documentos (tarea 210);
//              los informes salen uno tras otro, separados por «---», y con --json la
//              última línea es { "tareas": [{ id, titulo, resumen }, …] }. Con --tarea N
//              (o sin ninguno), el JSON es el resumen de siempre.
//   --horas    ventana de «actividad reciente» (desde hace tantas horas)
//   --grupos   nombre:desde-hasta por grupo, con los números de lista
//   --tiempos  (tarea 279) añade a cada informe el tiempo de trabajo activo (`seg`): por ejercicio,
//              cuántos lo han terminado con tiempo medido, la mediana y el percentil 75; la mediana
//              de la tarea entera; los ejercicios que tardan más del doble o menos de la mitad que la
//              mediana de los ejercicios de la tarea (⬆/⬇), y los alumnos (por número) con más del
//              doble de la mediana de la tarea. Solo hay datos desde el 9-12-2026 (TIEMPOS_DESDE).
//              Con --json, en `resumen.tiempos` (segundos). No lee nada más de Firestore.
//   --json     además del informe, el resumen completo en JSON (última línea)
//   --vista    1, 2 o p1 (reparto P2E, tarea 06; docs/diseno-curso-2eso.md, §9): 1.º ESO, 2.º ESO o
//              los pendientes de 1.º. Por defecto 1, que hoy es todo: la tarea vigente se elige entre las
//              tareas de la vista (con dos cursos hay dos vigentes). Con --codigos y un CSV de «Mis alumnos»
//              que traiga la columna «Curso» (el panel la pone con 2.º activo o en ?previa=2), solo cuentan
//              los alumnos de la vista; sin esa columna, todos los del CSV. `--tarea N` no se filtra.
//   --cache    lee a través de la caché local (herramientas/cache-lecturas.mjs, fuera del
//              repo, en ~/.claude/cache/firestore-practicas/): la primera vez todo; después
//              solo lo cambiado (menos 2 días de margen); nada si la última lectura es de
//              hace menos de 10 min; todo otra vez cada 7 días. Sin --cache, todo cada vez
//              (así va la rutina diaria de la nube, que no tiene disco propio).
//   --leer-todo  como --cache, pero lee todo ahora y rehace la caché.
//
// CUOTA (tarea 210): cada lectura completa son ~1 300 lecturas de las ~50 000 diarias del plan
// gratuito. Para varias tareas, --tareas, nunca un bucle. Ante un 429 (cuota agotada hasta las
// 9:00 de Madrid) o un 5xx, para con una línea clara y código de salida 3 (cuota) o 4 (servidor),
// sin informe a medias ni caché a medias: no se reintenta.
//
// Las funciones de cálculo (resumirEjercicio, agregar, formatear) son puras y
// están probadas en tests/herramientas-informe.test.js.

import { codigoAlumno } from '../practicas/_comun/codigos.js';
import { TAREAS, tareaPorId, PUNTOS_POR_EJERCICIO, estadoTarea, estadoPlazo, diaDeFecha, configDeJSON, tareaPara } from '../practicas/_comun/tareas.js';
import { idDocumentoPractica, idDocumentoTarea, leerConfig, leerAsignacionRest, coleccionEspacio, motivoDeFallo } from '../practicas/_comun/nube.js';
import { firebaseConfig } from '../src/config.js';
import { diaDe, fechaDeDia, TOPE_SEG } from '../practicas/_comun/contador.js';
import { VISTAS, alumnoEnVista, tareaEnVista } from '../practicas/_comun/cursos.js';

// --- Umbrales de las alertas (se pueden ajustar) --------------------------------

export const UMBRALES = {
  minimoIntentos: 5,        // alumnos que han probado un ejercicio para opinar sobre él
  ratioFallosAlto: 0.5,     // fallos / (aciertos + fallos) a partir del cual se avisa
  ratioReiniciosAlto: 0.3,  // alumnos que han perdido las 5 vidas / alumnos que lo prueban
  fallosSinPuntos: 10,      // un alumno con tantos fallos y 0 puntos no se aclara
  parteActivaBaja: 0.3,     // menos de este porcentaje de alumnos activos: aviso
};

// --- Cálculo puro -----------------------------------------------------------------

/** Un ejercicio tal como lo guarda la app, en los dos formatos (nuevo con puntos; antiguo con pendientes). */
export function resumirEjercicio(e, objetivo = PUNTOS_POR_EJERCICIO) {
  if (!e || typeof e !== 'object') return { puntos: 0, aciertos: 0, fallos: 0, reinicios: 0, terminado: false, dia: 0, intentado: false };
  const obj = Number.isFinite(e.objetivo) ? e.objetivo : objetivo;
  let puntos = Number.isFinite(e.puntos) ? e.puntos : (Number.isFinite(e.pendientes) ? obj - e.pendientes : 0);
  if (e.terminado) puntos = obj;
  puntos = Math.max(0, Math.min(obj, puntos));
  const aciertos = Number.isFinite(e.aciertos) ? e.aciertos : 0;
  const fallos = Number.isFinite(e.fallos) ? e.fallos : 0;
  return {
    puntos, aciertos, fallos,
    reinicios: Number.isFinite(e.reinicios) ? e.reinicios : 0,
    terminado: Boolean(e.terminado),
    dia: Number.isFinite(e.dia) ? e.dia : 0,
    intentado: aciertos + fallos > 0,
  };
}

/** Los ejercicios de una tarea: [{ slug, n, estrella, reto }], n desde 1. Los del reto (tarea 205) van al final y no puntúan en la tarea. */
export function ejerciciosDe(tarea) {
  return [
    ...tarea.estrella.map(([slug, n]) => ({ slug, n, estrella: true, reto: false })),
    ...tarea.elegir.map(([slug, n]) => ({ slug, n, estrella: false, reto: false })),
    ...(tarea.reto ?? []).map(([slug, n]) => ({ slug, n, estrella: false, reto: true })),
  ];
}

/** Clave del Map de documentos de una práctica en una tarea: `slug--código` (progreso-libre, tarea 1) o `t<id>--slug--código` (progreso-tareas). */
export function claveDocumento(tarea, slug, codigo) {
  return tarea.progresoPorPractica ? idDocumentoPractica(slug, codigo) : idDocumentoTarea(tarea.id, slug, codigo);
}

/** 'AAAA-MM-DD' de un instante, en la hora peninsular (la de los alumnos y la de Juan Luis). */
export function fechaMadrid(ms) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
}

/**
 * La tarea obligatoria vigente el día `hoy` ('AAAA-MM-DD'), para cuando no se
 * pasa `--tarea`: entre las publicadas con plazo (`hasta`) y no `asignada`
 * (obligatorias para todos), la de plazo abierto más próximo; si ninguna está
 * abierta, la última cuyo plazo venció. Devuelve { tarea, motivo }.
 */
export function tareaVigente(hoy, tareas = TAREAS) {
  const conPlazo = tareas.filter(t => t.hasta && !t.asignada).sort((a, b) => (a.hasta < b.hasta ? -1 : a.hasta > b.hasta ? 1 : a.id - b.id));
  const publicadas = conPlazo.filter(t => !t.desde || t.desde <= hoy);
  const abierta = publicadas.find(t => t.hasta >= hoy);
  if (abierta) return { tarea: abierta, motivo: `la obligatoria con el plazo abierto más próximo (hasta el ${abierta.hasta})` };
  if (publicadas.length) {
    const ultima = publicadas[publicadas.length - 1];
    return { tarea: ultima, motivo: `ninguna tiene el plazo abierto; la última que venció (el ${ultima.hasta})` };
  }
  const primera = conPlazo[0] ?? tareas[0];
  return { tarea: primera, motivo: 'ninguna tarea obligatoria publicada todavía; la primera con plazo' };
}

function grupoDe(numero, grupos) {
  const g = grupos.find(x => numero >= x.desde && numero <= x.hasta);
  return g ? g.nombre : '?';
}

/** «1.º A:1-29,E1CB:30-46» → [{ nombre, desde, hasta }]. */
export function leerGrupos(texto) {
  if (!texto) return [];
  return texto.split(',').map(parte => {
    const [nombre, rango] = parte.split(':');
    const [desde, hasta] = rango.split('-').map(Number);
    return { nombre: nombre.trim(), desde, hasta };
  });
}

/**
 * Los números de lista de 1000 en adelante son de prueba (el alumno ficticio AJJN de Juan Luis es el
 * 1000; la tarea 72 subió el tope de `n` a 1023 para eso) y no cuentan en el informe ni en «Hoy».
 * Un profesor no llega a 1000 alumnos (el tope del diseño es 200). Tarea 78.
 */
export const PRIMER_NUMERO_DE_PRUEBA = 1000;

/** La lista sin los alumnos de prueba. Un `numero` null (lista deducida de los documentos) se conserva. */
export const sinAlumnosDePrueba = lista => lista.filter(a => !(a.numero >= PRIMER_NUMERO_DE_PRUEBA));

/**
 * Agrega los documentos leídos.
 *   docs     Map `claveDocumento(tarea, slug, codigo)` → { ej, actualizado } | null (null = no existe)
 *   tarea    la tarea (tareas.js)
 *   lista    [{ numero, codigo }]: los alumnos del espacio (`numero` puede ser null si no se conoce)
 *   alumnos  sin `lista`, cuántos: los códigos de siempre 1..alumnos (`listaDeSiempre`)
 *   desde    ms: desde cuándo cuenta como actividad reciente
 *   grupos   [{ nombre, desde, hasta }]
 *   asignaciones  Map código → { tareas: [ids], breve?, plazos? } | null: si la tarea es `asignada`, quién
 *                 la tiene; y la marca de cada alumno (tarea 281): su nota, su plazo y si está completa
 *                 salen de su tarea (`tareaPara`: versión breve, plazo propio). Las cifras por ejercicio,
 *                 de todos los que lo han hecho.
 *   ahora    ms: «hoy», para el plazo y el retraso (por defecto, ahora mismo)
 */
export function agregar({ docs, tarea, alumnos, lista = null, listaCompleta = true, nombres = null, desde, grupos = [], asignaciones = null, ahora = Date.now(), umbrales = UMBRALES }) {
  // `nombres` (Map número → nombre) solo lo usa la pestaña «Hoy» del panel, que los tiene descifrados.
  const alumnosDe = sinAlumnosDePrueba(lista ?? listaDeSiempre(alumnos));
  const ejercicios = ejerciciosDe(tarea);
  const slugs = [...new Set(ejercicios.map(e => e.slug))];
  const porEjercicio = ejercicios.map(e => ({ ...e, intentan: 0, terminan: 0, aciertos: 0, fallos: 0, reinicios: 0, reinician: 0 }));
  const diaDesde = diaDe(new Date(desde));
  const hoyDia = diaDeFecha(fechaMadrid(ahora));
  const plazoVencido = Boolean(tarea.hasta) && hoyDia > diaDeFecha(tarea.hasta);
  const filas = [];
  let noAsignados = 0;
  for (const { numero, codigo } of alumnosDe) {
    // La tarea de este alumno (tarea 281); con plazo propio es obligatoria para él aunque sea `asignada`.
    const suya = tareaPara(tarea, asignaciones?.get(codigo) ?? null);
    if (suya.asignada && !asignaciones?.get(codigo)?.tareas?.includes(tarea.id)) { noAsignados++; continue; }
    const deSuya = lista => new Set((lista ?? []).map(([slug, n]) => `${slug}/${n}`));
    const suyaEstrella = deSuya(suya.estrella), suyaElegir = deSuya(suya.elegir), suyaReto = deSuya(suya.reto);
    let existe = false, ultima = 0;
    const porSlug = new Map();
    for (const slug of slugs) {
      const d = docs.get(claveDocumento(tarea, slug, codigo));
      if (!d) continue;
      existe = true;
      ultima = Math.max(ultima, Number(d.actualizado) || 0);
      porSlug.set(slug, Array.isArray(d.ej) ? d.ej : []);
    }
    let puntosEstrella = 0, terminadosEstrella = 0, fallos = 0, reinicios = 0, terminadosHoy = 0;
    let retoProbado = false, retoTerminado = false;
    const nReto = suyaReto.size;
    let retoHechos = 0;
    const puntosElegir = [];
    let terminadosElegir = 0;
    ejercicios.forEach((e, k) => {
      const r = resumirEjercicio(porSlug.get(e.slug)?.[e.n - 1]);
      // El reto no puntúa en la tarea ni cuenta en sus fallos, reinicios ni terminados (solo en `existe`, `activo` y `ultima`).
      if (!e.reto) {
        fallos += r.fallos; reinicios += r.reinicios;
        if (r.terminado && r.dia >= diaDesde) terminadosHoy++;
      }
      const clave = `${e.slug}/${e.n}`;
      if (suyaReto.has(clave)) { if (r.intentado) retoProbado = true; if (r.terminado) retoHechos++; }
      else if (suyaEstrella.has(clave)) { puntosEstrella += r.puntos; if (r.terminado) terminadosEstrella++; }
      else if (suyaElegir.has(clave)) { puntosElegir.push(r.puntos); if (r.terminado) terminadosElegir++; }
      const pe = porEjercicio[k];
      if (r.intentado) { pe.intentan++; pe.aciertos += r.aciertos; pe.fallos += r.fallos; pe.reinicios += r.reinicios; if (r.reinicios > 0) pe.reinician++; }
      if (r.terminado) pe.terminan++;
    });
    retoTerminado = nReto > 0 && retoHechos === nReto;
    puntosElegir.sort((a, b) => b - a);
    const puntos = puntosEstrella + puntosElegir.slice(0, suya.nElegir).reduce((a, b) => a + b, 0);
    const estado = estadoTarea(suya, (slug, n) => porSlug.get(slug)?.[n - 1] ?? null);
    const entrega = estadoPlazo(suya, estado, hoyDia, true);
    filas.push({
      numero, codigo, ...(nombres?.get(numero) && { nombre: nombres.get(numero) }), grupo: numero ? grupoDe(numero, grupos) : '?', existe, activo: existe && ultima >= desde, ultima, entrega,
      puntos, puntosReto: estado.puntosReto, nota: estado.puntos, retoProbado, retoTerminado, terminadosEstrella, terminadosElegir: Math.min(terminadosElegir, suya.nElegir), terminadosHoy, fallos, reinicios,
      completa: terminadosEstrella === suya.estrella.length && terminadosElegir >= suya.nElegir,
      nEstrella: suya.estrella.length, ...(suya.versionBreve && { breve: true }), ...(suya.plazoPropio && { plazo: suya.hasta }),
    });
  }
  for (const pe of porEjercicio) {
    pe.ratioFallos = pe.aciertos + pe.fallos > 0 ? pe.fallos / (pe.aciertos + pe.fallos) : 0;
    pe.ratioReinicios = pe.intentan > 0 ? pe.reinician / pe.intentan : 0;
  }

  const alertas = [];
  const total = filas.length;
  const activos = filas.filter(f => f.activo).length;
  const hanEntrado = filas.filter(f => f.existe).length;
  // Pasado el plazo es normal que casi nadie esté activo: no se avisa.
  if (listaCompleta && !plazoVencido && total > 0 && activos < umbrales.parteActivaBaja * total) {
    alertas.push(`Poca actividad: solo ${activos} de ${total} alumnos han hecho algo en la ventana (${hanEntrado} han entrado alguna vez).`);
  }
  for (const f of filas) {
    if (f.existe && f.puntos === 0 && f.fallos >= umbrales.fallosSinPuntos) {
      alertas.push(`${f.nombre ? `${f.nombre} (n.º ${f.numero}, código ${f.codigo})` : `El alumno ${f.numero ? `n.º ${f.numero}` : 'con código'} (${f.grupo}, código ${f.codigo})`} lleva ${f.fallos} fallos y 0 puntos: puede que no se aclare.`);
    }
  }
  for (const pe of porEjercicio) {
    if (pe.reto) continue; // el reto es difícil a propósito, se comprueba sin penalizar y no tiene vidas
    if (pe.intentan < umbrales.minimoIntentos) continue;
    const nombre = `${pe.slug} ej. ${pe.n}${pe.estrella ? ' ★' : ''}`;
    if (pe.ratioFallos >= umbrales.ratioFallosAlto) {
      alertas.push(`Ejercicio difícil o confuso: ${nombre}: ${Math.round(pe.ratioFallos * 100)} % de fallos entre ${pe.intentan} alumnos (${pe.aciertos} aciertos, ${pe.fallos} fallos).`);
    } else if (pe.ratioReinicios >= umbrales.ratioReiniciosAlto) {
      alertas.push(`Muchos reinicios: ${nombre}: ${pe.reinician} de ${pe.intentan} alumnos han perdido las 5 vidas alguna vez.`);
    }
  }
  // Entregas (solo en tareas obligatorias con plazo): a tiempo, con retraso, sin entregar.
  const conPlazo = Boolean(tarea.hasta) && filas.some(f => f.entrega.tipo !== 'repaso');
  const plazo = conPlazo ? {
    hasta: tarea.hasta,
    vencido: plazoVencido,
    aTiempo: filas.filter(f => f.entrega.entregada && !f.entrega.fueraDePlazo).length,
    conRetraso: filas.filter(f => f.entrega.entregada && f.entrega.fueraDePlazo).length,
    sinEntregar: filas.filter(f => !f.entrega.entregada).length,
  } : null;
  return { alumnos: filas, ejercicios: porEjercicio, alertas, activos, hanEntrado, total, noAsignados, plazo, desde, diaDesde, ...(listaCompleta ? {} : { listaCompleta }) };
}

/** «a tiempo», «3 días tarde» o «sin entregar» (vacío si la tarea no tiene plazo para el alumno). */
export function textoEntrega(e) {
  if (!e || e.tipo === 'repaso') return '';
  const dias = n => `${n} ${n === 1 ? 'día' : 'días'}`;
  if (e.entregada) return e.fueraDePlazo ? `entregada ${dias(e.diasRetraso)} tarde` : 'entregada a tiempo';
  return e.fueraDePlazo ? `sin entregar, ${dias(e.diasRetraso)} de retraso` : 'sin entregar';
}

const pct = (a, b) => (b ? `${Math.round((100 * a) / b)} %` : '—');

/** El informe en Markdown (en español, para Juan Luis). */
export function formatear(r, { tarea, ahora = Date.now(), horas = 24, motivo = null, fuente: fuenteTexto = null } = {}) {
  const fecha = f => new Date(f).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const L = [];
  L.push(`# Actividad en las prácticas · ${fecha(ahora)} (hora peninsular)`);
  L.push('');
  L.push(`Tarea: ${tarea.titulo.es}. Ventana: últimas ${horas} h (desde ${fecha(r.desde)}).`);
  if (motivo) L.push(`Tarea elegida automáticamente: ${motivo}.`);
  if (tarea.asignada) L.push(`Tarea asignada: cuentan solo los ${r.total} alumnos asignados (${r.noAsignados} no asignados, fuera de todas las cifras).`);
  L.push('');
  L.push(r.alertas.length ? '## ⚠ Alertas' : '## Sin alertas');
  for (const a of r.alertas) L.push(`- ${a}`);
  L.push('');
  L.push('## Resumen');
  L.push(`- Han entrado alguna vez: **${r.hanEntrado} de ${r.total}** (${pct(r.hanEntrado, r.total)}).`);
  L.push(`- Activos en la ventana: **${r.activos}** (${pct(r.activos, r.total)}).`);
  const completas = r.alumnos.filter(f => f.completa).length;
  const terminadosHoy = r.alumnos.reduce((s, f) => s + f.terminadosHoy, 0);
  const maximo = PUNTOS_POR_EJERCICIO * (tarea.estrella.length + tarea.nElegir);
  L.push(`- Tarea completa (${maximo} puntos): **${completas}**. Ejercicios terminados en la ventana: ${terminadosHoy}.`);
  if (r.plazo) {
    const p = r.plazo;
    L.push(p.vencido
      ? `- Plazo vencido (hasta el ${p.hasta}): **${p.aTiempo} a tiempo, ${p.conRetraso} con retraso, ${p.sinEntregar} sin entregar**.`
      : `- Plazo: hasta el ${p.hasta}. Entregadas: ${p.aTiempo}; sin entregar: ${p.sinEntregar}.`);
  }
  const porGrupo = new Map();
  for (const f of r.alumnos) {
    const g = porGrupo.get(f.grupo) ?? { total: 0, entrado: 0, activos: 0, completas: 0, puntos: 0 };
    g.total++; if (f.existe) g.entrado++; if (f.activo) g.activos++; if (f.completa) g.completas++; g.puntos += f.puntos;
    porGrupo.set(f.grupo, g);
  }
  if (porGrupo.size > 1) {
    L.push('');
    L.push('| Grupo | Alumnos | Han entrado | Activos | Completas | Puntos medios |');
    L.push('|---|---|---|---|---|---|');
    for (const [g, v] of porGrupo) L.push(`| ${g} | ${v.total} | ${v.entrado} | ${v.activos} | ${v.completas} | ${(v.puntos / v.total).toFixed(1)} |`);
  }
  if (r.ejercicios.some(e => e.reto)) {
    L.push(`- Reto: lo han probado ${r.alumnos.filter(f => f.retoProbado).length} alumnos; lo han terminado (todos sus ejercicios) ${r.alumnos.filter(f => f.retoTerminado).length}.`);
  }
  L.push('');
  L.push('## Ejercicios de la tarea');
  L.push('| Ejercicio | Prueban | Terminan | Fallos | Reinician |');
  L.push('|---|---|---|---|---|');
  for (const e of r.ejercicios) {
    L.push(`| ${e.slug} ej. ${e.n}${e.estrella ? ' ★' : e.reto ? ' (reto)' : ''} | ${e.intentan} | ${e.terminan} | ${pct(e.fallos, e.aciertos + e.fallos)} (${e.fallos}) | ${e.reinician} |`);
  }
  L.push('');
  L.push('## Alumnos (número de lista · grupo · pt = puntos de la tarea, sin el reto' + (r.ejercicios.some(e => e.reto) ? ' · nota = la que ve el alumno, con el extra del reto · reto +X pt = contador del reto' : '') + ' · ★ terminadas · fallos · última actividad)');
  const orden = [...r.alumnos].filter(f => f.existe).sort((a, b) => b.puntos - a.puntos || a.numero - b.numero);
  for (const f of orden) {
    L.push(`- ${f.numero ?? f.codigo} · ${f.grupo} · ${f.puntos} pt${r.ejercicios.some(e => e.reto) ? ` · nota ${f.nota}${f.puntosReto > 0 ? ` · reto +${f.puntosReto} pt` : ''}` : ''} · ${f.terminadosEstrella}/${f.nEstrella ?? r.ejercicios.filter(e => e.estrella).length} ★${f.breve ? ' (versión breve)' : ''} + ${f.terminadosElegir} · ${f.fallos} fallos · ${fecha(f.ultima)}${f.activo ? ' ✓ (activo en la ventana)' : ''}${textoEntrega(f.entrega) ? ` · ${textoEntrega(f.entrega)}${f.plazo ? ` (plazo propio: ${f.plazo})` : ''}` : ''}`);
  }
  if (!orden.length) L.push('- (nadie ha entrado todavía)');
  const nunca = r.alumnos.filter(f => !f.existe).map(f => f.numero);
  L.push('');
  if (r.listaCompleta === false) L.push('No se sabe quién no ha entrado: el informe no tiene la lista de códigos del espacio (pásala con --codigos <CSV de «Mis alumnos»>).');
  else L.push(nunca.length ? `Nunca han entrado (números de lista): ${nunca.join(', ')}.` : 'Todos han entrado alguna vez.');
  L.push('');
  const fuente = fuenteTexto ?? (tarea.progresoPorPractica ? 'progreso-libre/<slug>--<código>' : 'progreso-tareas/t<id>--<slug>--<código>');
  L.push(`_Fuente: documentos ${fuente} de Firestore (día ${r.diaDesde} = ${fechaDeDia(r.diaDesde)} en adelante para «terminados en la ventana»)._`);
  return L.join('\n');
}

// --- Tiempo por ejercicio (tarea 279, `--tiempos`) -------------------------------------
//
// Desde la tarea 279 la app guarda en cada ejercicio `seg`: los segundos de trabajo activo
// hasta terminarlo (tope de TOPE_SEG por respuesta, sin la pestaña oculta, sin las
// repeticiones; ver contador.js). Un ejercicio sin `seg`, o terminado con `seg` 0, es «no
// medido» (hecho antes de publicar la medida) y no entra en ninguna cuenta.

/** Desde qué día hay datos de `seg` (el de la publicación de la tarea 279). */
export const TIEMPOS_DESDE = '2026-12-09';

/** Percentil `p` (0-1) de una lista de números, con interpolación lineal (el de las hojas de cálculo); null si está vacía. */
export function percentil(valores, p) {
  const v = valores.filter(Number.isFinite).sort((a, b) => a - b);
  if (!v.length) return null;
  const pos = (v.length - 1) * p;
  const i = Math.floor(pos);
  return i + 1 < v.length ? v[i] + (v[i + 1] - v[i]) * (pos - i) : v[i];
}
export const mediana = valores => percentil(valores, 0.5);

/** Los segundos medidos de un ejercicio terminado, o null (sin terminar, sin `seg` o con `seg` 0: no medido). */
export const segMedido = e => (e && typeof e === 'object' && e.terminado && Number.isFinite(e.seg) && e.seg > 0 ? e.seg : null);

/**
 * El tiempo de una tarea, con los mismos documentos y la misma lista que `agregar`.
 *   ejercicios  por ejercicio: cuántos lo han terminado con tiempo medido (`medidos`), la mediana y
 *               el percentil 75 en segundos (null sin datos), y `fuera`: 'mas' | 'menos' | null.
 *   referencia  la mediana de las medianas de los ejercicios (sin el reto) con datos suficientes:
 *               un ejercicio está `fuera` si su mediana pasa del doble o no llega a la mitad de ella.
 *   tarea       la mediana del tiempo de la tarea de quien la ha completado con todo medido. El tiempo
 *               de un alumno es la suma de sus ★ más nElegir veces la media de los de elegir que ha
 *               terminado (quien hace más de los que pide la tarea no sale más lento por eso).
 *   lentos      los alumnos con más del doble de esa mediana: [{ numero, codigo, grupo, seg }].
 * Hacen falta `umbrales.minimoIntentos` medidos para opinar (señalar un ejercicio o un alumno).
 */
export function tiemposDeTarea({ docs, tarea, alumnos, lista = null, grupos = [], asignaciones = null, umbrales = UMBRALES, factor = 2 }) {
  const alumnosDe = sinAlumnosDePrueba(lista ?? listaDeSiempre(alumnos));
  const ejercicios = ejerciciosDe(tarea);
  const porEjercicio = ejercicios.map(() => []);
  const porAlumno = [];
  for (const { numero, codigo } of alumnosDe) {
    const suya = tareaPara(tarea, asignaciones?.get(codigo) ?? null);
    if (suya.asignada && !asignaciones?.get(codigo)?.tareas?.includes(tarea.id)) continue;
    const ej = ejercicios.map(e => docs.get(claveDocumento(tarea, e.slug, codigo))?.ej?.[e.n - 1]);
    ej.forEach((x, k) => { const s = segMedido(x); if (s !== null) porEjercicio[k].push(s); });
    // Con la versión breve (tarea 281) su tiempo de la tarea no se compara con el de los demás.
    if (suya.versionBreve) continue;
    const estrella = ej.filter((_, k) => ejercicios[k].estrella);
    const elegidos = ej.filter((x, k) => !ejercicios[k].estrella && !ejercicios[k].reto && x?.terminado);
    const completa = estrella.every(x => x?.terminado) && elegidos.length >= tarea.nElegir;
    const medida = completa && estrella.every(x => segMedido(x) !== null) && elegidos.every(x => segMedido(x) !== null);
    if (!medida) continue;
    const segElegir = elegidos.length ? elegidos.reduce((a, x) => a + x.seg, 0) / elegidos.length : 0;
    const seg = Math.round(estrella.reduce((a, x) => a + x.seg, 0) + tarea.nElegir * segElegir);
    porAlumno.push({ numero, codigo, grupo: numero ? grupoDe(numero, grupos) : '?', seg });
  }
  const filas = ejercicios.map((e, k) => ({
    slug: e.slug, n: e.n, estrella: e.estrella, reto: e.reto,
    medidos: porEjercicio[k].length, mediana: mediana(porEjercicio[k]), p75: percentil(porEjercicio[k], 0.75), fuera: null,
  }));
  const conDatos = filas.filter(f => f.medidos >= umbrales.minimoIntentos);
  const referencia = mediana(conDatos.filter(f => !f.reto).map(f => f.mediana));
  if (referencia !== null) {
    for (const f of conDatos) f.fuera = f.mediana > factor * referencia ? 'mas' : f.mediana < referencia / factor ? 'menos' : null;
  }
  const medianaTarea = mediana(porAlumno.map(a => a.seg));
  const lentos = medianaTarea !== null && porAlumno.length >= umbrales.minimoIntentos
    ? porAlumno.filter(a => a.seg > factor * medianaTarea).sort((a, b) => b.seg - a.seg) : [];
  return { ejercicios: filas, referencia, tarea: { completas: porAlumno.length, mediana: medianaTarea }, lentos, factor };
}

/** Segundos → «4,1 min» (o «—» sin dato). */
export const minutos = s => (Number.isFinite(s) ? `${(s / 60).toFixed(1).replace('.', ',')} min` : '—');

/** La sección «Tiempo» del informe, en Markdown. */
export function formatearTiempos(t, { desde = TIEMPOS_DESDE } = {}) {
  const L = [];
  const nombre = e => `${e.slug} ej. ${e.n}${e.estrella ? ' ★' : e.reto ? ' (reto)' : ''}`;
  L.push('## Tiempo (trabajo activo hasta terminar cada ejercicio)');
  L.push(`Solo cuenta lo hecho desde el ${desde}: lo de antes no se midió. Tope de ${TOPE_SEG} s por respuesta, sin la pestaña oculta ni las repeticiones.`);
  L.push('');
  L.push('| Ejercicio | Terminan con tiempo | Mediana | P75 |');
  L.push('|---|---|---|---|');
  for (const e of t.ejercicios) {
    const marca = e.fuera === 'mas' ? ' ⬆' : e.fuera === 'menos' ? ' ⬇' : '';
    L.push(`| ${nombre(e)}${marca} | ${e.medidos} | ${minutos(e.mediana)} | ${minutos(e.p75)} |`);
  }
  L.push('');
  L.push(t.tarea.mediana === null
    ? '- Tarea entera: nadie la ha completado todavía con todo medido.'
    : `- Tarea entera: mediana **${minutos(t.tarea.mediana)}** (${t.tarea.completas} alumnos con la tarea completa y medida).`);
  if (t.referencia !== null) {
    const mas = t.ejercicios.filter(e => e.fuera === 'mas').map(e => `${nombre(e)} (${minutos(e.mediana)})`);
    const menos = t.ejercicios.filter(e => e.fuera === 'menos').map(e => `${nombre(e)} (${minutos(e.mediana)})`);
    L.push(`- Mediana de los ejercicios: ${minutos(t.referencia)}. ` + (mas.length || menos.length
      ? `Fuera de rango (más del doble o menos de la mitad): ${[...mas.map(x => `⬆ ${x}`), ...menos.map(x => `⬇ ${x}`)].join('; ')}.`
      : 'Ninguno tarda más del doble ni menos de la mitad.'));
  } else {
    L.push('- Aún no hay ejercicios con datos suficientes para compararlos.');
  }
  if (t.lentos.length) {
    L.push(`- Alumnos con más del doble de la mediana de la tarea (pueden necesitar ayuda): ${t.lentos.map(a => `${a.numero ?? a.codigo} (${a.grupo}, ${minutos(a.seg)})`).join(', ')}.`);
  } else if (t.tarea.mediana !== null) {
    L.push('- Ningún alumno pasa del doble de la mediana de la tarea' + (t.tarea.completas < UMBRALES.minimoIntentos ? ' (aún son pocos para comparar).' : '.'));
  }
  return L.join('\n');
}

// --- Datos del espacio de un profesor (varios profesores, tarea 68) -----------------
//
// Los mismos cálculos de arriba sirven a la pestaña «Hoy» del panel (en el navegador)
// y a `--espacio` (en Node). Los documentos llegan crudos, como los devuelven el SDK
// del panel y la lista REST de abajo: `{ id, estado, actualizado }` (`estado` es el JSON
// de la app) y, en las asignaciones, `{ id, tareas }`.

/** Documentos crudos de `progreso-libre` y `progreso-tareas` → Map id → { ej, actualizado } (lo ilegible se descarta). */
export function documentosAMapa(...listas) {
  const docs = new Map();
  for (const doc of listas.flat()) {
    try {
      const estado = JSON.parse(doc.estado);
      if (Array.isArray(estado?.ej)) docs.set(String(doc.id), { ej: estado.ej, actualizado: Number(doc.actualizado) || 0 });
    } catch { /* un documento ilegible no cuenta */ }
  }
  return docs;
}

/** Asignaciones crudas ({ id: código, tareas: [ids], breve?, plazos? }) → Map código → { tareas, breve?, plazos? }. */
export function asignacionesAMapa(crudas) {
  const mapa = new Map();
  for (const a of crudas ?? []) {
    if (!Array.isArray(a?.tareas)) continue;
    const plazos = a.plazos && typeof a.plazos === 'object' && !Array.isArray(a.plazos) ? a.plazos : null;
    mapa.set(String(a.id), { tareas: a.tareas.map(Number).filter(Number.isInteger), ...(a.breve === true && { breve: true }), ...(plazos && { plazos }) });
  }
  return mapa;
}

/** Los códigos del profesor (`listarMisCodigos`: [{ id, n }]) → [{ numero, codigo }] por número de lista. */
export function listaDeCodigos(codigos) {
  return (codigos ?? []).filter(c => typeof c?.id === 'string' && Number.isInteger(c?.n) && c.n >= 1)
    .map(c => ({ numero: c.n, codigo: c.id })).sort((a, b) => a.numero - b.numero);
}

/**
 * La lista de códigos de un CSV de «Mis alumnos» (número, nombre, código, enlace): solo
 * se leen el número y el código, no los nombres. Acepta `,` o `;` y comillas.
 * Con `vista` (P2E, tarea 06) y un CSV con la columna «Curso» (y «Pendiente de 1.º»), solo los
 * alumnos de esa vista; sin la columna, todos.
 */
export function leerCsvCodigos(texto, { vista = null } = {}) {
  const lista = [];
  const deCodigo = c => c.replace(/-/g, '').toUpperCase();
  const es8 = c => /^[A-HJ-NP-Z2-9]{8}$/.test(c);
  const es4u8 = c => /^[A-HJ-NP-Z2-9]{4}(?:[A-HJ-NP-Z2-9]{4})?$/.test(c);
  let colCurso = -1;
  let colPendiente = -1;
  for (const linea of String(texto ?? '').split(/\r?\n/)) {
    const campos = camposCsv(linea);
    if (colCurso < 0 && campos.includes('Curso')) {
      colCurso = campos.indexOf('Curso');
      colPendiente = campos.indexOf('Pendiente de 1.º');
      continue;
    }
    if (vista && colCurso >= 0) {
      const curso = Number.parseInt(campos[colCurso], 10) || 1;
      const pendiente = colPendiente >= 0 && /^s[ií]$/i.test(campos[colPendiente] ?? '');
      if (!alumnoEnVista({ curso, ...(pendiente && { pendientes: [1] }) }, vista)) continue;
    }
    const numero = Number(campos[0]);
    // De 8 o de 4 (tarea 72: los de Juan Luis son los de siempre). Uno de 4 solo se
    // toma de la columna «Código» o del enlace (?c=…): un nombre como «Juan» también
    // son cuatro letras del alfabeto.
    const columna = deCodigo(campos[2] ?? '');
    const enlace = campos.map(c => c.match(/[?&]c=([A-Za-z0-9]{4,8})(?:[&#]|$)/)?.[1]).find(Boolean);
    const codigo = es4u8(columna) ? columna
      : campos.map(deCodigo).find(es8) ?? (enlace && es4u8(deCodigo(enlace)) ? deCodigo(enlace) : null);
    if (Number.isInteger(numero) && numero >= 1 && codigo) lista.push({ numero, codigo });
  }
  return lista.sort((a, b) => a.numero - b.numero);
}

/** Los campos de una línea CSV, con `,` o `;` y comillas (dentro de comillas, ni el separador ni `""` cortan). */
function camposCsv(linea) {
  const campos = [];
  let actual = '', comillas = false;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (comillas) {
      if (c === '"' && linea[i + 1] === '"') { actual += '"'; i++; }
      else if (c === '"') comillas = false;
      else actual += c;
    } else if (c === '"') comillas = true;
    else if (c === ',' || c === ';') { campos.push(actual.trim()); actual = ''; }
    else actual += c;
  }
  campos.push(actual.trim());
  return campos;
}

/**
 * Los códigos de siempre de los números 1..N (`codigoAlumno`): la lista de Juan Luis
 * en su espacio (tarea 70: sus alumnos conservan los códigos de 4 que salían del número de lista).
 */
export function listaDeSiempre(alumnos) {
  return Array.from({ length: alumnos }, (_, i) => ({ numero: i + 1, codigo: codigoAlumno(i) }));
}

/** Sin lista de códigos: los que aparecen en los documentos (el último trozo del id), sin número de lista. */
export function listaDeDocumentos(docs, asignaciones = null) {
  const codigos = new Set();
  for (const id of docs.keys()) codigos.add(id.split('--').at(-1));
  for (const c of asignaciones?.keys() ?? []) codigos.add(c);
  return [...codigos].sort().map(codigo => ({ numero: null, codigo }));
}

// --- Lectura del espacio ------------------------------------------------------------
//
// Con `--espacio <uid>`: una cuenta de solo lectura (correo y contraseña de Firebase, en las
// variables de entorno LECTOR_EMAIL y LECTOR_CLAVE) que el profesor ha añadido como lectora
// de su espacio. Inicio de sesión y lectura por REST, sin el SDK.

/** Inicia sesión con correo y contraseña; devuelve el token. Los errores no repiten la contraseña. */
async function iniciarSesion(email, clave) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseConfig.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: clave, returnSecureToken: true }),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok || !json.idToken) throw new Error(`No se ha podido iniciar sesión con la cuenta lectora (HTTP ${r.status}: ${json?.error?.message ?? 'sin detalle'})`);
  return json.idToken;
}

/**
 * Un fallo de Firestore que no se arregla reintentando (tarea 210): 429 (cuota diaria de lecturas
 * agotada; se renueva a las 9:00 de Madrid) o 5xx. `motivo`: 'cuota' | 'servidor' | null.
 * Quien lo recibe para: ningún resultado a medias (una página que falla no deja una lista corta).
 */
export class ErrorFirestore extends Error {
  constructor(status, que) {
    const motivo = motivoDeFallo(status);
    super(motivo === 'cuota'
      ? `Cuota de Firestore agotada hasta las 9:00 de Madrid (HTTP 429 al leer «${que}»): NO reintentes.`
      : motivo === 'servidor'
        ? `Error del servidor de Firestore (HTTP ${status} al leer «${que}»): no reintentes en bucle; prueba dentro de un rato.`
        : `HTTP ${status} al leer «${que}»`);
    this.name = 'ErrorFirestore';
    this.status = status;
    this.motivo = motivo;
  }
}

/** Código de salida de un programa que para por `e`: 3 cuota agotada, 4 error del servidor, 1 lo demás. */
export const codigoDeSalida = e => (e?.motivo === 'cuota' ? 3 : e?.motivo === 'servidor' ? 4 : 1);

/** Un documento REST de una subcolección del espacio → crudo como lo da el SDK ({ id, estado, actualizado } o, en asignaciones, + tareas). */
function docDeRest(d, sub) {
  const f = d.fields ?? {};
  return {
    id: d.name.split('/').at(-1),
    estado: f.estado?.stringValue,
    actualizado: Number(f.actualizado?.integerValue) || 0,
    ...(sub === 'asignaciones' ? leerAsignacionRest(d) : {}),
  };
}

function comprobarRespuesta(r, sub) {
  if (r.status === 403) throw new Error(`Sin permiso para leer «${sub}» del espacio (403): la cuenta no es lectora de ese espacio`);
  if (!r.ok) throw new ErrorFirestore(r.status, sub);
}

/**
 * Todos los documentos de una subcolección del espacio, crudos como los da el SDK; 403 si la cuenta no es lectora.
 * Si una página falla (429, 5xx…), lanza: nunca devuelve una lista corta que parezca completa.
 */
export async function listarSubcoleccion(uid, sub, token, { pedir = globalThis.fetch, config = firebaseConfig } = {}) {
  const base = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${coleccionEspacio(uid, sub)}`;
  const docs = [];
  let pagina = '';
  do {
    const r = await pedir(`${base}?pageSize=300${pagina}`, { headers: { Authorization: `Bearer ${token}` } });
    comprobarRespuesta(r, sub);
    const json = await r.json();
    for (const d of json.documents ?? []) docs.push(docDeRest(d, sub));
    pagina = json.nextPageToken ? `&pageToken=${encodeURIComponent(json.nextPageToken)}` : '';
  } while (pagina);
  return docs;
}

/**
 * Los documentos de una subcolección del espacio con `actualizado` > `desde` (ms), por REST
 * (`runQuery`, como `leerDesde` del panel con el SDK). Cada documento devuelto cuenta una lectura
 * (y la consulta, al menos una aunque no devuelva nada). Lanza como `listarSubcoleccion`.
 */
export async function consultarDesde(uid, sub, token, desde, { pedir = globalThis.fetch, config = firebaseConfig } = {}) {
  const padre = coleccionEspacio(uid, sub).split('/').slice(0, -1).join('/');
  const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${padre}:runQuery`;
  const cuerpo = {
    structuredQuery: {
      from: [{ collectionId: sub }],
      where: { fieldFilter: { field: { fieldPath: 'actualizado' }, op: 'GREATER_THAN', value: { integerValue: String(Math.floor(desde)) } } },
    },
  };
  const r = await pedir(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  comprobarRespuesta(r, sub);
  const json = await r.json();
  const filas = Array.isArray(json) ? json : [json];
  const fallo = filas.find(x => x?.error);
  if (fallo) throw new ErrorFirestore(Number(fallo.error.code) === 8 ? 429 : 500, sub);   // 8 = RESOURCE_EXHAUSTED
  return filas.filter(x => x?.document).map(x => docDeRest(x.document, sub));
}

/**
 * Las subcolecciones `subs` del espacio. Sin `cache`, enteras (lo de siempre: así va la rutina de la
 * nube, que no tiene disco propio). Con `cache`, a través de `herramientas/cache-lecturas.mjs` (solo
 * lo nuevo, ver su cabecera); `leerTodo` fuerza la lectura completa. Devuelve { docs: { sub: [...] },
 * lectura (lo que ha hecho la caché, o null) }. Si algo falla, lanza (ErrorFirestore en 429/5xx).
 */
export async function leerEspacio(uid, subs, token, { cache = false, leerTodo = false, pedir = globalThis.fetch, config = firebaseConfig, dir, ahora } = {}) {
  const op = { pedir, config };
  if (!cache) {
    const listas = await Promise.all(subs.map(s => listarSubcoleccion(uid, s, token, op)));
    return { docs: Object.fromEntries(subs.map((s, i) => [s, listas[i]])), lectura: null };
  }
  const { leerConCache } = await import('./cache-lecturas.mjs');
  const lectura = await leerConCache({
    uid, subs, leerTodo, ...(dir && { dir }), ...(ahora && { ahora }),
    leerTodoDe: s => listarSubcoleccion(uid, s, token, op),
    leerDesdeDe: (s, desde) => consultarDesde(uid, s, token, desde, op),
  });
  return { docs: lectura.docs, lectura };
}

/**
 * Las notas de una tarea, como las saca `~/.claude/lanzador/notas_tarea_app.mjs` para calificar
 * (skill atender-correo): por alumno, la nota que ve en la app (`estadoTarea`, base + extra del reto).
 * `asignaciones` (Map código → { breve, plazos }, de `asignacionesAMapa`; tarea 281): la nota de un
 * alumno con versión breve es la de su versión (`breve: true` en su fila; `de` = sus ejercicios), y
 * con plazo propio su fila lleva `hasta` (su plazo). Sin `asignaciones`, la tarea entera para todos.
 */
export function notasDeTarea(tarea, docs, lista = listaDeSiempre(51), asignaciones = null) {
  const slugs = [...new Set(ejerciciosDe(tarea).map(e => e.slug))];
  const alumnos = [];
  for (const { numero, codigo } of lista) {
    const suya = tareaPara(tarea, asignaciones?.get(codigo) ?? null);
    const porSlug = new Map(); let existe = false;
    for (const slug of slugs) {
      const d = docs.get(claveDocumento(tarea, slug, codigo));
      if (d) { existe = true; porSlug.set(slug, Array.isArray(d.ej) ? d.ej : []); }
    }
    const e = estadoTarea(suya, (slug, n) => porSlug.get(slug)?.[n - 1] ?? null);
    alumnos.push({
      numero, existe, puntos: e.puntos, base: e.base, extra: e.extra, cumplida: e.cumplida, hechos: e.estrellaHechos, de: suya.estrella.length,
      ...(suya.versionBreve && { breve: true }), ...(suya.plazoPropio && { hasta: suya.hasta }),
    });
  }
  return { titulo: tarea.titulo.es, hasta: tarea.hasta, alumnos };
}

/** «1,2, 15» → [1, 2, 15] (enteros ≥ 1, sin repetir); null si hay algo que no lo es. */
export function leerIdsTareas(texto) {
  const partes = String(texto ?? '').split(/[\s,]+/).filter(Boolean);
  const ids = partes.map(Number);
  if (!ids.length || !ids.every(n => Number.isInteger(n) && n >= 1)) return null;
  return [...new Set(ids)];
}

/** La vista de `--vista` (P2E, tarea 06): '1' (por defecto), '2' o 'p1'; null si no es ninguna. */
export const vistaDeArgumento = (texto = '1') => VISTAS.find(v => v.id === String(texto)) ?? null;

/** Las tareas de la vista; sin vista, todas. */
export const tareasDeLaVista = (tareas, vista) => (vista ? tareas.filter(t => tareaEnVista(t, vista)) : tareas);

/**
 * Los informes de varias tareas con una sola lectura de los documentos (tarea 210):
 * [{ tarea, motivo, resumen, texto }], en el orden pedido. `ids` null: la vigente, entre las
 * tareas de `vista` (P2E, tarea 06; sin vista, entre todas). Los `ids` pedidos no se filtran.
 * Lanza si un id no es de una tarea del espacio.
 */
export function informesDeTareas({ tareas, ids = null, docs, asignaciones, listaFija = [], horas = 24, grupos = [], ahora = Date.now(), fuente = null, tiempos = false, vista = null }) {
  const deVista = tareasDeLaVista(tareas, vista);
  if (ids === null && !deVista.length) throw new Error(`Ese espacio no tiene ninguna tarea${vista ? ` de la vista «${vista.nombre.es}»` : ''}`);
  const elegidas = ids === null ? [tareaVigente(fechaMadrid(ahora), deVista)] : ids.map(id => ({ tarea: tareaPorId(id, tareas), motivo: null, id }));
  const falta = elegidas.find(e => !e.tarea);
  if (falta) throw new Error(falta.id === undefined ? 'Ese espacio no tiene ninguna tarea' : `Ese espacio no tiene la tarea ${falta.id}`);
  const listaCompleta = listaFija.length > 0;
  return elegidas.map(({ tarea, motivo }) => {
    const lista = listaCompleta ? listaFija : listaDeDocumentos(docs, tarea.asignada ? asignaciones : null);
    const resumen = agregar({ docs, tarea, lista, listaCompleta, desde: ahora - horas * 3600 * 1000, grupos, asignaciones, ahora });
    const texto = formatear(resumen, { tarea, ahora, horas, motivo, fuente });
    if (!tiempos) return { tarea, motivo, resumen, texto };
    // --tiempos (tarea 279): la sección de tiempo, antes de la línea de la fuente; y en el JSON, `resumen.tiempos`.
    resumen.tiempos = tiemposDeTarea({ docs, tarea, lista, grupos, asignaciones });
    const corte = texto.lastIndexOf('\n_Fuente:');
    return { tarea, motivo, resumen, texto: `${texto.slice(0, corte)}\n${formatearTiempos(resumen.tiempos)}\n${texto.slice(corte)}` };
  });
}

function argumento(nombre, porDefecto) {
  const i = process.argv.indexOf(`--${nombre}`);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : porDefecto;
}

/** El informe de un espacio (`--espacio`): tareas del profesor, documentos del espacio, lista de códigos del CSV si se da. */
async function mainEspacio(uid) {
  const email = process.env.LECTOR_EMAIL;
  const clave = process.env.LECTOR_CLAVE;
  if (!email || !clave) { console.error('Faltan LECTOR_EMAIL y LECTOR_CLAVE (variables de entorno) para --espacio'); process.exit(2); }
  const horas = Number(argumento('horas', 24));
  const grupos = leerGrupos(argumento('grupos', ''));
  const vista = vistaDeArgumento(argumento('vista', '1'));
  if (!vista) { console.error(`--vista: «${argumento('vista', '')}» no es 1, 2 ni p1`); process.exit(2); }
  const ahora = Date.now();
  const lectura = await leerConfig(uid);
  if (lectura.estado !== 'ok') {
    if (lectura.motivo) { const e = new ErrorFirestore(lectura.motivo === 'cuota' ? 429 : 500, 'config/tareas'); console.error(e.message); process.exit(codigoDeSalida(e)); }
    console.error(`No se ha podido leer la configuración de tareas del espacio (${lectura.estado})`); process.exit(1);
  }
  const tareas = configDeJSON(lectura.json)?.tareas ?? [];
  // --tareas 1,2,3 (varias con una sola lectura) o --tarea N (una); sin ninguno, la vigente.
  const textoIds = argumento('tareas', null) ?? argumento('tarea', null);
  const ids = textoIds === null ? null : leerIdsTareas(textoIds);
  if (textoIds !== null && !ids) { console.error(`--tareas: «${textoIds}» no es una lista de números de tarea`); process.exit(2); }
  const faltan = (ids ?? []).filter(id => !tareaPorId(id, tareas));
  if (faltan.length || !tareas.length) { console.error(`Ese espacio no tiene ${faltan.length ? `la tarea ${faltan.join(', ')}` : 'ninguna tarea'}`); process.exit(2); }
  const token = await iniciarSesion(email, clave);
  const conCache = process.argv.includes('--cache') || process.argv.includes('--leer-todo');
  const { docs: crudos, lectura: deCache } = await leerEspacio(uid, ['progreso-libre', 'progreso-tareas', 'asignaciones'], token,
    { cache: conCache, leerTodo: process.argv.includes('--leer-todo') });
  if (deCache) console.error((await import('./cache-lecturas.mjs')).textoLectura(deCache));
  const docs = documentosAMapa(crudos['progreso-libre'], crudos['progreso-tareas']);
  const asignaciones = asignacionesAMapa(crudos.asignaciones);
  const csv = argumento('codigos', null);
  // `node:fs` solo se pide aquí: este módulo también lo importa el navegador (pestaña «Hoy»).
  const listaCsv = csv ? leerCsvCodigos((await import('node:fs')).readFileSync(csv, 'utf8'), { vista }) : [];
  // `--alumnos N` (sin CSV): los códigos de siempre 1..N, los del espacio de Juan Luis (tarea 70).
  const alumnos = Number(argumento('alumnos', 0));
  const listaFija = listaCsv.length ? listaCsv : alumnos > 0 ? listaDeSiempre(alumnos) : [];
  const informes = informesDeTareas({ tareas, ids, docs, asignaciones, listaFija, horas, grupos, ahora, vista, tiempos: process.argv.includes('--tiempos'),
    fuente: `practicas-espacios/${uid}/progreso-tareas y progreso-libre (cuenta lectora)` });
  console.log(informes.map(i => i.texto).join('\n\n---\n\n'));
  if (process.argv.includes('--json')) {
    // Con una tarea (o la vigente), el resumen como siempre; con --tareas de varias, { tareas: [{ id, titulo, resumen }] }.
    console.log(JSON.stringify(informes.length === 1 && argumento('tareas', null) === null
      ? informes[0].resumen
      : { tareas: informes.map(i => ({ id: i.tarea.id, titulo: i.tarea.titulo.es, resumen: i.resumen })) }));
  }
}

const USO = 'Uso: node herramientas/informe-actividad.mjs --espacio <uid> [--alumnos 51 | --codigos <CSV>] [--grupos "1.º A:1-29,…"]\n'
  + '       [--tarea N | --tareas 1,2,3] [--vista 1|2|p1] [--horas 24] [--tiempos] [--json] [--cache | --leer-todo]\n'
  + '(con LECTOR_EMAIL y LECTOR_CLAVE de la cuenta lectora en el entorno). Desde la tarea 71 no hay modo sin --espacio.';

async function main() {
  const espacio = argumento('espacio', null);
  if (!espacio) { console.error(USO); process.exit(2); }
  return mainEspacio(espacio);
}

// En el navegador (pestaña «Hoy») `process` no existe: solo se ejecuta como programa en Node.
if (typeof process !== 'undefined' && process.argv?.[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  // Un 429 o un 5xx: una línea clara y un código de salida propio (3 cuota, 4 servidor), sin volcar la pila.
  main().catch(e => { console.error(e instanceof ErrorFirestore ? e.message : e); process.exit(codigoDeSalida(e)); });
}
