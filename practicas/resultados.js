// Junta en una sola tabla lo que se sabe de cada alumno: la lista de nombres,
// los códigos de resultado y los datos de la nube. Puro, para poder probarlo.

import { practicaPorSlug, adaptarProgreso } from './_comun/catalogo.js';
import { leerCodigoTarea } from './_comun/codigos.js';
import { estadoTarea, estadoPlazo, diaDeFecha, tareaPara } from './_comun/tareas.js';
import { diaDe } from './_comun/contador.js';

const hechosDe = ejercicios => ejercicios.filter(e => e.terminado).length;
const numeroPositivo = x => (Number.isFinite(x) && x > 0 ? x : 0);

/**
 * Resultados de UNA práctica.
 *
 * @param nombres     lista de nombres; la posición es el número de alumno
 * @param deCodigos   [{ indice, ejercicios: [{ terminado, fallos }], dia }]
 * @param deNube      [{ indice, ej: [{ puntos, objetivo, vidas, reinicios, aciertos, fallos, terminado, dia }] }]
 * @param nEjercicios cuántos ejercicios tiene la práctica
 * @returns una fila por alumno de la lista (haya hecho algo o no) y por cada
 *          código que no esté en ella, ordenadas por número de alumno.
 */
export function juntarResultados(nombres, deCodigos, deNube, nEjercicios) {
  const numeros = Array.from({ length: nEjercicios }, (_, i) => i);
  const filas = new Map();
  nombres.forEach((nombre, indice) => {
    if (nombre) filas.set(indice, { indice, nombre, ejercicios: numeros.map(() => ({ terminado: false })), hechos: 0, dia: 0, fuente: '' });
  });
  const poner = (indice, ejercicios, dia, fuente) => {
    const previa = filas.get(indice);
    const hechos = hechosDe(ejercicios);
    // Entre dos fuentes del mismo alumno gana la que tiene más ejercicios
    // terminados; a igualdad, la nube, que trae más detalle.
    if (previa?.fuente && (previa.hechos > hechos || (previa.hechos === hechos && fuente === 'código'))) return;
    filas.set(indice, { indice, nombre: previa?.nombre ?? nombres[indice] ?? '', ejercicios, hechos, dia, fuente });
  };
  for (const c of deCodigos) {
    poner(c.indice, numeros.map(i => ({ terminado: false, fallos: 0, ...c.ejercicios[i], tope: (c.ejercicios[i]?.fallos ?? 0) >= 15 })), c.dia, 'código');
  }
  for (const n of deNube) {
    if (!Array.isArray(n.ej)) continue;
    const ejercicios = numeros.map(i => ({ terminado: false, fallos: 0, aciertos: 0, ...n.ej[i] }));
    poner(n.indice, ejercicios, Math.max(0, ...ejercicios.filter(e => e.terminado).map(e => e.dia ?? 0)), 'nube');
  }
  return [...filas.values()].sort((a, b) => a.indice - b.indice);
}

/**
 * Resumen de TODAS las prácticas: una fila por alumno con lo que lleva hecho
 * en cada una.
 *
 * @param nombres   lista de nombres
 * @param deCodigos [{ practica, indice, ejercicios, dia }]   (`practica` es el id del catálogo)
 * @param deNube    [{ practica, indice, ej }]
 * @param practicas [{ id, nEjercicios }]: las columnas, en orden
 * @returns [{ indice, nombre, practicas: [{ id, hechos, n, empezada }], completas }]
 */
export function juntarResumen(nombres, deCodigos, deNube, practicas) {
  const filas = new Map();
  practicas.forEach((p, columna) => {
    const suyas = juntarResultados(nombres, deCodigos.filter(c => c.practica === p.id), deNube.filter(n => n.practica === p.id), p.nEjercicios);
    for (const f of suyas) {
      if (!filas.has(f.indice)) filas.set(f.indice, { indice: f.indice, nombre: f.nombre, practicas: practicas.map(q => ({ id: q.id, hechos: 0, n: q.nEjercicios, empezada: false })), completas: 0 });
      const empezada = f.hechos > 0 || f.ejercicios.some(e => (e.aciertos ?? 0) + (e.fallos ?? 0) > 0);
      filas.get(f.indice).practicas[columna] = { id: p.id, hechos: f.hechos, n: p.nEjercicios, empezada };
    }
  });
  const lista = [...filas.values()].sort((a, b) => a.indice - b.indice);
  for (const f of lista) f.completas = f.practicas.filter(p => p.hechos === p.n).length;
  return lista;
}

/**
 * Tareas de la semana: una fila por alumno con lo que lleva en cada tarea.
 *
 * Un ejercicio de una tarea cuenta como terminado si lo dice un código de la
 * tarea O lo que se sabe de su práctica (códigos de práctica y nube): así se
 * ve el avance de quien no ha mandado el código de la tarea, y un ejercicio
 * terminado antes de que existiera la tarea cuenta.
 *
 * @param nombres         lista de nombres
 * @param deCodigosTarea  [{ tarea, indice, estrella: [bool], elegir: [bool], fallos, tope, dia }]
 * @param deCodigos       [{ practica, indice, ejercicios: [{ terminado, fallos }], dia }]
 * @param deNube          [{ practica, indice, ej }]
 * Los puntos de cada tarea (sobre `maximo`, 100) salen de
 * `estadoTarea`, la misma función del marcador del alumno: cada ejercicio que
 * cuenta pesa lo mismo y, a medias, la parte proporcional (eso solo lo sabe la nube).
 * Con reto (tarea 205), `puntos` = `base` + `extra` y puede pasar de 100; el
 * extra solo lo sabe la nube.
 *
 * @param tareas          las columnas, en orden (de `_comun/tareas.js`)
 * @param opciones        { deNubeTareas: [{ tarea, practica, indice, ej }] (colección `progreso-tareas`, modelo v2),
 *                          asignaciones: [{ indice, tareas: [ids], breve?, plazos? }] (`asignaciones` del espacio),
 *                          hoyDia: número de día de hoy (contador.js) }
 *
 * Modelo v2 (DISENO.md, C): una tarea SIN `progresoPorPractica` solo cuenta lo
 * que hay en sus propios documentos (`deNubeTareas`) y en su código de tarea;
 * lo hecho en la práctica libre no le cuenta. La tarea 1 sigue como siempre
 * (códigos y nube de práctica).
 *
 * Versión breve y plazo propio (tarea 281): cada columna se calcula con la tarea
 * de ESE alumno (`tareaPara` con su asignación): con «versión breve», solo sus
 * ejercicios cuentan (y la nota sigue siendo sobre 100); con plazo propio, el
 * retraso se mide contra él. Los códigos de la tarea siguen siendo de la tarea
 * entera: de ellos se mira cada ejercicio por su sitio en la tarea entera.
 * @returns [{ indice, nombre, tareas: [{ id, estrellaHechos, nEstrella, elegirHechos, nElegir,
 *            cumplida, empezada, puntos, base, extra, nReto, maximo, fallos, tope, dia, fuente,
 *            tipo, noAsignado, conPlazo, plazo, diaEntrega, diasRetraso, entrega, breve, plazoPropio }] }]
 *          `noAsignado`: la tarea es `asignada` y este alumno no está marcado (no cuenta).
 *          `entrega`: '' (sin plazo para él), 'a tiempo', 'con retraso', 'sin entregar'
 *          (plazo pasado) o 'pendiente' (plazo sin llegar).
 */
export function juntarTareas(nombres, deCodigosTarea, deCodigos, deNube, tareas, opciones = {}) {
  const { deNubeTareas = [], asignaciones = [], hoyDia = diaDe(new Date()) } = opciones;
  const asignadasA = new Map(asignaciones.map(a => [a.indice, new Set(a.tareas)]));
  const marcaDe = new Map(asignaciones.map(a => [a.indice, a]));
  // Lo que se sabe de cada ejercicio por su práctica: «practica|indice» →
  // [{ terminado, empezado, fallos, dia, puntos, objetivo }] (puntos y objetivo:
  // los del intento a medias que va mejor, para los puntos de la tarea). Las
  // tareas v2 tienen su propio mapa: «tarea|practica|indice».
  const porPractica = new Map();
  const porTarea = new Map();
  const anotarEj = (practica, indice, n, e, dia) => anotar(porPractica, `${practica}|${indice}`, n, e, dia);
  const anotar = (mapa, clave, n, e, dia) => {
    if (!mapa.has(clave)) mapa.set(clave, []);
    const lista = mapa.get(clave);
    const previo = lista[n] ?? { terminado: false, empezado: false, fallos: 0, dia: 0, puntos: 0, objetivo: 0, crudos: 0 };
    const fraccion = x => (x.objetivo > 0 ? x.puntos / x.objetivo : 0);
    const medias = !e?.terminado && e?.puntos > 0 && e?.objetivo > 0 && fraccion(e) > fraccion(previo) ? e : previo;
    lista[n] = {
      terminado: previo.terminado || Boolean(e?.terminado),
      empezado: previo.empezado || Boolean(e?.terminado) || (e?.aciertos ?? 0) + (e?.fallos ?? 0) > 0,
      fallos: Math.max(previo.fallos, e?.fallos ?? 0),
      dia: Math.max(previo.dia, e?.terminado ? (e.dia ?? dia ?? 0) : 0),
      puntos: medias.puntos,
      objetivo: medias.objetivo,
      // Los puntos del contador tal cual (los del objetivo, si está terminado): los de un reto (tarea 205).
      crudos: Math.max(previo.crudos, numeroPositivo(e?.terminado ? (e.objetivo ?? e.puntos) : e?.puntos)),
    };
  };
  for (const c of deCodigos) c.ejercicios.forEach((e, n) => anotarEj(c.practica, c.indice, n, e, c.dia));
  for (const d of deNube) if (Array.isArray(d.ej)) d.ej.forEach((e, n) => anotarEj(d.practica, d.indice, n, e, 0));
  for (const d of deNubeTareas) if (Array.isArray(d.ej)) d.ej.forEach((e, n) => anotar(porTarea, `${d.tarea}|${d.practica}|${d.indice}`, n, e, 0));

  const indices = new Set(nombres.map((nombre, i) => (nombre ? i : null)).filter(i => i !== null));
  for (const c of deCodigosTarea) indices.add(c.indice);
  const enAlgunaTarea = new Set(tareas.flatMap(t => [...t.estrella, ...t.elegir, ...(t.reto ?? [])]).map(([slug]) => practicaPorSlug(slug)?.id));
  for (const d of [...deCodigos, ...deNube]) if (enAlgunaTarea.has(d.practica)) indices.add(d.indice);
  for (const d of deNubeTareas) indices.add(d.indice);

  const columna = (general, indice) => {
    // La tarea de este alumno (versión breve, plazo propio); sin marca, la misma.
    const tarea = tareaPara(general, marcaDe.get(indice) ?? null);
    const suyos = deCodigosTarea.filter(c => c.tarea === tarea.id && c.indice === indice);
    // El código de la tarea dice «el i-ésimo ★ / de elegir» de la tarea ENTERA.
    const sitio = new Map([...general.estrella.map((p, i) => [`${p[0]}/${p[1]}`, ['estrella', i]]), ...general.elegir.map((p, i) => [`${p[0]}/${p[1]}`, ['elegir', i]])]);
    const enCodigo = (c, [slug, n]) => { const s = sitio.get(`${slug}/${n}`); return Boolean(s && c[s[0]]?.[s[1]]); };
    const v2 = !tarea.progresoPorPractica;
    const dePractica = ([slug, n]) => {
      const id = practicaPorSlug(slug)?.id;
      return (v2 ? porTarea.get(`${tarea.id}|${id}|${indice}`) : porPractica.get(`${id}|${indice}`))?.[n - 1] ?? null;
    };
    const hecho = par => suyos.some(c => enCodigo(c, par)) || Boolean(dePractica(par)?.terminado);
    const estrella = tarea.estrella.map(hecho);
    const elegir = tarea.elegir.map(hecho);
    const practicas = [...tarea.estrella, ...tarea.elegir].map(dePractica);
    const estrellaHechos = estrella.filter(Boolean).length;
    const elegirHechos = elegir.filter(Boolean).length;
    const conPracticas = practicas.some(p => p?.empezado);
    // Los puntos, con la función del marcador: lo que esa función espera de cada ejercicio.
    const hechoDe = new Map([...tarea.estrella.map(([s, n], i) => [`${s}/${n}`, estrella[i]]), ...tarea.elegir.map(([s, n], i) => [`${s}/${n}`, elegir[i]])]);
    // Los retos solo los sabe la nube (no van en el código de la tarea): sus puntos del contador, tal cual.
    const deReto = new Set((tarea.reto ?? []).map(([s, n]) => `${s}/${n}`));
    const marcador = estadoTarea(tarea, (slug, n) => {
      const p = dePractica([slug, n]);
      if (deReto.has(`${slug}/${n}`)) {
        const terminado = Boolean(p?.terminado);
        return { terminado, puntos: p?.crudos ?? 0, objetivo: terminado ? p.crudos : (p?.objetivo ?? 0), aciertos: p?.empezado ? 1 : 0, fallos: p?.fallos ?? 0, dia: p?.dia ?? 0 };
      }
      return { terminado: hechoDe.get(`${slug}/${n}`), puntos: p?.puntos ?? 0, objetivo: p?.objetivo ?? 0, fallos: p?.fallos ?? 0, dia: p?.dia ?? 0 };
    });
    const cumplida = estrellaHechos === tarea.estrella.length && elegirHechos >= tarea.nElegir;
    // Día de entrega: el de las prácticas (o de la tarea v2) y, si el código de la tarea
    // ya la daba por cumplida, el de ese código (su `dia` es el de entrega); el más temprano que se sepa.
    const codigoCumplida = suyos.filter(c => tarea.estrella.every(p => enCodigo(c, p)) && tarea.elegir.filter(p => enCodigo(c, p)).length >= tarea.nElegir && c.dia > 0);
    const candidatos = [marcador.diaEntrega, ...codigoCumplida.map(c => c.dia)].filter(d => d > 0);
    const diaEntrega = cumplida && candidatos.length ? Math.min(...candidatos) : 0;
    const asignadoAMi = Boolean(asignadasA.get(indice)?.has(general.id));
    const plazo = estadoPlazo(tarea, { cumplida, diaEntrega }, hoyDia, asignadoAMi);
    const conPlazo = plazo.tipo !== 'repaso' && Boolean(tarea.hasta);
    return {
      id: tarea.id,
      estrellaHechos,
      nEstrella: tarea.estrella.length,
      elegirHechos,
      nElegir: tarea.nElegir,
      cumplida,
      empezada: suyos.length > 0 || conPracticas || marcador.reto.some(e => e.empezado),
      // `puntos` es la nota (base + extra del reto; puede pasar de `maximo`); sin reto, extra = 0.
      puntos: marcador.puntos,
      base: marcador.base,
      extra: marcador.extra,
      nReto: marcador.reto.length,
      maximo: marcador.maximo,
      fallos: Math.max(0, ...suyos.map(c => c.fallos), practicas.reduce((s, p) => s + (p?.fallos ?? 0), 0)),
      tope: suyos.some(c => c.tope),
      dia: Math.max(0, ...suyos.map(c => c.dia), ...practicas.map(p => p?.dia ?? 0)),
      fuente: [suyos.length ? 'código de la tarea' : '', conPracticas ? (v2 ? 'tarea' : 'prácticas') : ''].filter(Boolean).join(' + '),
      tipo: plazo.tipo,
      noAsignado: Boolean(tarea.asignada) && !asignadoAMi,
      conPlazo,
      plazo: conPlazo ? tarea.hasta : '',
      diaEntrega,
      diasRetraso: conPlazo ? plazo.diasRetraso : 0,
      entrega: !conPlazo ? '' : cumplida ? (plazo.diasRetraso > 0 ? 'con retraso' : 'a tiempo') : (plazo.diasRetraso > 0 ? 'sin entregar' : 'pendiente'),
      breve: Boolean(tarea.versionBreve),
      plazoPropio: Boolean(tarea.plazoPropio),
    };
  };
  return [...indices].sort((a, b) => a - b).map(indice => ({
    indice,
    nombre: nombres[indice] ?? '',
    tareas: tareas.map(t => columna(t, indice)),
  }));
}

/** ¿Ha llegado ya la tarea a su `desde` el día `hoyDia` (contador.js)? Sin `desde`, sí. */
export const tareaPublicada = (tarea, hoyDia) => !tarea.desde || diaDeFecha(tarea.desde) <= hoyDia;

/**
 * Lo que resume la última columna de «Tareas de la semana» para un alumno (decisión
 * de Juan Luis del 17-10-2026): de las tareas ya publicadas que eran obligatorias
 * para él (las obligatorias con plazo y las asignadas si está marcado), cuántas ha
 * entregado; y cuántas de repaso ha completado (sin total: son voluntarias). Las
 * que aún no se han publicado no cuentan en nada.
 *
 * @param fila    una fila de `juntarTareas`
 * @param tareas  las columnas de `juntarTareas`
 * @returns { entregadas, debidas, repaso }
 */
export function cumplidasDe(fila, tareas, hoyDia) {
  const vigentes = new Set(tareas.filter(t => tareaPublicada(t, hoyDia)).map(t => t.id));
  const suyas = fila.tareas.filter(c => vigentes.has(c.id));
  const debidas = suyas.filter(c => c.tipo !== 'repaso');
  return {
    entregadas: debidas.filter(c => c.cumplida).length,
    debidas: debidas.length,
    repaso: suyas.filter(c => c.tipo === 'repaso' && c.cumplida).length,
  };
}

/**
 * Vista «Retrasos» (DISENO.md, B.2): por alumno y por tarea, cuántas entregas a
 * tiempo, con retraso y sin entregar. Solo cuentan las tareas con plazo que
 * ya están publicadas (`desde` llegado) y, para cada alumno, las que son
 * obligatorias para él (las `asignada` solo si está marcado). Las que tienen el
 * plazo sin vencer y sin entregar salen como `pendientes` y no cuentan como retraso.
 *
 * @param filas   la salida de `juntarTareas` (con la misma lista de `tareas`)
 * @param tareas  las columnas de `juntarTareas`
 * @param hoyDia  día de hoy (contador.js)
 * @returns { alumnos: [{ indice, nombre, conPlazo, aTiempo, conRetraso, sinEntregar, pendientes,
 *                        dias, media, maximo }],
 *            tareas:  [{ id, conPlazo, aTiempo, conRetraso, sinEntregar, pendientes, dias, media, maximo }] }
 *          `dias`: días de retraso en total (también los de lo que sigue sin entregar, hasta hoy);
 *          `media` y `maximo`: de las tareas con retraso (entregadas tarde o sin entregar con plazo vencido).
 */
export function calcularRetrasos(filas, tareas, hoyDia) {
  const publicada = t => tareaPublicada(t, hoyDia);
  const resumir = lista => {
    const retrasos = lista.filter(c => c.entrega === 'con retraso' || c.entrega === 'sin entregar').map(c => c.diasRetraso);
    const dias = retrasos.reduce((s, d) => s + d, 0);
    return {
      conPlazo: lista.length,
      aTiempo: lista.filter(c => c.entrega === 'a tiempo').length,
      conRetraso: lista.filter(c => c.entrega === 'con retraso').length,
      sinEntregar: lista.filter(c => c.entrega === 'sin entregar').length,
      pendientes: lista.filter(c => c.entrega === 'pendiente').length,
      dias,
      media: retrasos.length ? dias / retrasos.length : 0,
      maximo: Math.max(0, ...retrasos),
    };
  };
  const vigentes = new Set(tareas.filter(publicada).map(t => t.id));
  const obligadas = f => f.tareas.filter(c => vigentes.has(c.id) && c.conPlazo);
  return {
    alumnos: filas.map(f => ({ indice: f.indice, nombre: f.nombre, ...resumir(obligadas(f)) })),
    tareas: tareas.filter(publicada).filter(t => t.hasta).map(t => ({ id: t.id, ...resumir(filas.flatMap(f => f.tareas.filter(c => c.id === t.id && c.conPlazo))) })),
  };
}

/**
 * Lo que hay que escribir en `practicas-asignaciones/<código>` al guardar la tabla
 * «Asignar tareas»: las tareas que ya tenía el alumno y no se pueden marcar aquí
 * (no son `asignada`) se conservan, y se añaden las marcadas.
 *
 * @param previas   ids que tiene hoy en la nube (o [])
 * @param asignables ids de las tareas `asignada` (las columnas de la tabla)
 * @param marcadas  ids marcados en la tabla
 */
export function asignacionesParaGuardar(previas, asignables, marcadas) {
  const mias = new Set(asignables);
  return [...new Set([...previas.filter(id => !mias.has(id)), ...marcadas.filter(id => mias.has(id))])].sort((a, b) => a - b);
}

/**
 * «Qué falla más»: una fila por ejercicio con lo que ha hecho la clase.
 *
 * De cada alumno se toma lo mismo que enseña la tabla de su práctica
 * (`juntarResultados`: entre código y nube, la fuente con más terminados). Si
 * la lista de nombres tiene alguno, solo cuentan los alumnos de la lista (así
 * el código de prueba del profesor no ensucia la cuenta); si está vacía, todos.
 *
 * @param nombres    lista de nombres
 * @param deCodigos  [{ practica, indice, ejercicios, dia }]
 * @param deNube     [{ practica, indice, ej }]
 * @param ejercicios [{ practica: { id, nEjercicios }, n }]: las filas (n empieza en 1)
 * @returns [{ practica (id), n, empezados, terminados, fallos, fallosPorAlumno, reinicios, ayudas, tope }],
 *          ordenadas de más a menos fallos por alumno que lo empezó (y luego por fallos).
 *          `tope`: algún código de resultado contaba 15 fallos o más (el código no cuenta más).
 */
export function juntarFallos(nombres, deCodigos, deNube, ejercicios) {
  const conLista = nombres.some(Boolean);
  const porPractica = new Map();
  const filasDe = practica => {
    if (!porPractica.has(practica.id)) {
      const filas = juntarResultados(nombres, deCodigos.filter(c => c.practica === practica.id), deNube.filter(d => d.practica === practica.id), practica.nEjercicios);
      porPractica.set(practica.id, conLista ? filas.filter(f => f.nombre) : filas);
    }
    return porPractica.get(practica.id);
  };
  return ejercicios.map(({ practica, n }) => {
    const suyos = filasDe(practica).map(f => f.ejercicios[n - 1]).filter(Boolean);
    const empezados = suyos.filter(e => e.terminado || (e.aciertos ?? 0) + (e.fallos ?? 0) > 0);
    const fallos = empezados.reduce((s, e) => s + (e.fallos ?? 0), 0);
    return {
      practica: practica.id,
      n,
      empezados: empezados.length,
      terminados: empezados.filter(e => e.terminado).length,
      fallos,
      fallosPorAlumno: empezados.length ? fallos / empezados.length : 0,
      reinicios: empezados.reduce((s, e) => s + (e.reinicios ?? 0), 0),
      // «No lo sé» (docs/no-lo-se.md): solo llega por la nube; quien solo pulsó la ayuda cuenta aunque no figure como empezado.
      ayudas: suyos.reduce((s, e) => s + (e.ayudas ?? 0), 0),
      tope: empezados.some(e => e.tope),
    };
  }).sort((a, b) => b.fallosPorAlumno - a.fallosPorAlumno || b.fallos - a.fallos || a.practica - b.practica || a.n - b.n);
}

/**
 * Los fallos que pasan los filtros de `agruparFallos` (el CSV del panel usa la misma función).
 *
 * `tarea`: un id (los fallos con ese campo `tarea`) o 'ninguna' (los que no lo traen). Para
 * la tarea 1 (que cuenta lo de la práctica libre) se pasa además `ejercicios`: los fallos
 * sin campo `tarea` que sean de esos ejercicios también cuentan, como antes de que
 * los fallos llevaran la tarea. Sin `tarea`, `ejercicios` filtra por sí solo.
 */
export function filtrarFallos(fallos, filtros = {}) {
  const enTarea = filtros.ejercicios ? new Set(filtros.ejercicios.map(([s, n]) => `${s}/${n}`)) : null;
  const deEsosEjercicios = f => Boolean(enTarea?.has(`${f.practica}/${f.ejercicio}`));
  const valeTarea = f => {
    if (filtros.tarea === undefined) return !enTarea || deEsosEjercicios(f);
    if (filtros.tarea === 'ninguna') return f.tarea === undefined || f.tarea === null;
    return f.tarea === filtros.tarea || ((f.tarea === undefined || f.tarea === null) && deEsosEjercicios(f));
  };
  return fallos.filter(f => valeTarea(f)
    && (!filtros.practica || f.practica === filtros.practica)
    && (!filtros.ejercicio || f.ejercicio === filtros.ejercicio)
    && (!filtros.alumno || f.alumno === filtros.alumno)
    && (!filtros.alumnos || filtros.alumnos.has(f.alumno)));
}

/**
 * Vista «Fallos» (registro de cada fallo, tarea 39): los fallos más repetidos y
 * qué le cuesta a cada alumno.
 *
 * @param fallos  [{ alumno (código), practica (slug), ejercicio (desde 1), t, item, feedback, respuesta?, error?, repeticion }]
 * @param filtros { ejercicios: [[slug, n]] (los de una tarea), practica: slug, ejercicio: n, alumno: código,
 *                  alumnos: Set de códigos (solo esos; p. ej. los de la lista) }; todos opcionales
 * @param ejemplos cuántos ejemplos por grupo (los más recientes)
 * @returns { total, grupos: [{ practica, ejercicio, error, veces, alumnos, ejemplos }],
 *            porAlumno: [{ alumno, total, ejercicios: [{ practica, ejercicio, veces }] }] }
 *          Grupos: por `error` cuando la práctica lo da y, si no, por ejercicio; de más a
 *          menos veces. Por alumno: de más a menos fallos, y sus ejercicios igual.
 */
export function agruparFallos(fallos, filtros = {}, ejemplos = 3) {
  const elegidos = filtrarFallos(fallos, filtros).sort((a, b) => (b.t ?? 0) - (a.t ?? 0));

  const grupos = new Map();
  const alumnos = new Map();
  for (const f of elegidos) {
    const clave = `${f.practica}|${f.ejercicio}|${f.error ?? ''}`;
    if (!grupos.has(clave)) grupos.set(clave, { practica: f.practica, ejercicio: f.ejercicio, error: f.error ?? '', veces: 0, deQuien: new Set(), ejemplos: [] });
    const g = grupos.get(clave);
    g.veces++;
    g.deQuien.add(f.alumno);
    if (g.ejemplos.length < ejemplos) g.ejemplos.push({ alumno: f.alumno, t: f.t, item: f.item, feedback: f.feedback, respuesta: f.respuesta ?? '' });

    if (!alumnos.has(f.alumno)) alumnos.set(f.alumno, { alumno: f.alumno, total: 0, porEjercicio: new Map() });
    const a = alumnos.get(f.alumno);
    a.total++;
    const e = `${f.practica}|${f.ejercicio}`;
    a.porEjercicio.set(e, (a.porEjercicio.get(e) ?? 0) + 1);
  }
  const porPracticaEj = (x, y) => x.practica.localeCompare(y.practica) || x.ejercicio - y.ejercicio;
  return {
    total: elegidos.length,
    grupos: [...grupos.values()]
      .map(({ deQuien, ...g }) => ({ ...g, alumnos: deQuien.size }))
      .sort((x, y) => y.veces - x.veces || y.alumnos - x.alumnos || porPracticaEj(x, y) || x.error.localeCompare(y.error)),
    porAlumno: [...alumnos.values()]
      .map(a => ({
        alumno: a.alumno,
        total: a.total,
        ejercicios: [...a.porEjercicio].map(([e, veces]) => { const [practica, n] = e.split('|'); return { practica, ejercicio: Number(n), veces }; })
          .sort((x, y) => y.veces - x.veces || porPracticaEj(x, y)),
      }))
      .sort((x, y) => y.total - x.total || x.alumno.localeCompare(y.alumno)),
  };
}

/**
 * Parte el id de un documento de `progreso-tareas`, `t<tarea>--<slug>--<código>`,
 * en { tarea, slug, codigo }; null si no tiene esa forma (justo tres trozos).
 */
export function partirIdTarea(id) {
  const trozos = String(id).split('--');
  const [t, slug, codigo] = trozos;
  if (trozos.length !== 3 || !/^t[0-9]{1,4}$/.test(t)) return null;
  return { tarea: Number(t.slice(1)), slug, codigo };
}

/**
 * Documentos de Firestore (del espacio de un profesor, tarea 66) → datos planos
 * para las funciones de arriba. En `progreso-libre` el id es `<slug>--<código>`;
 * en `progreso-tareas` (modelo v2), `t<tarea>--<slug>--<código>` y el dato lleva
 * además `tarea`. `indiceDe` dice qué número de alumno es cada código (el de
 * `indicesDeCodigos`, con los códigos del profesor). Lo ilegible se descarta.
 * (Hasta la tarea 71 leía también las colecciones del modo antiguo: `practicas`,
 * `practicas-tareas` y `divisores`.)
 */
export function leerDocumentos(docs, coleccion, indiceDe) {
  if (coleccion !== 'progreso-libre' && coleccion !== 'progreso-tareas') throw new Error(`colección desconocida: ${coleccion}`);
  return docs.map(doc => {
    let tarea;
    let slug, codigo;
    if (coleccion === 'progreso-tareas') {
      const partes = partirIdTarea(doc.id);
      if (!partes) return null;
      ({ tarea, slug, codigo } = partes);
    } else {
      const trozos = String(doc.id).split('--');
      if (trozos.length !== 2) return null;
      [slug, codigo] = trozos;
    }
    const practica = practicaPorSlug(slug);
    const indice = indiceDe(codigo ?? '');
    if (!practica || indice === null || indice === undefined) return null;
    try {
      const estado = JSON.parse(doc.estado);
      // Una lista guardada antes de quitar un ejercicio, con los ejercicios de hoy (catalogo.js, `quitados`).
      const ej = adaptarProgreso(slug, estado?.ej);
      return { ...(tarea === undefined ? {} : { tarea }), practica: practica.id, indice, ...estado, ...(ej === undefined ? {} : { ej }), actualizado: doc.actualizado };
    } catch { return null; }
  }).filter(Boolean);
}

/**
 * Documentos de `asignaciones` (id = código, `tareas` = ids) → [{ indice, tareas }]. `indiceDe`, como en `leerDocumentos`.
 * Con la marca del alumno (tarea 281), además `breve: true` y `plazos` ({ id: 'AAAA-MM-DD' }), solo si están.
 */
export function leerAsignaciones(docs, indiceDe) {
  return docs.map(doc => {
    const indice = indiceDe(String(doc.id));
    if (indice === null || indice === undefined || !Array.isArray(doc.tareas)) return null;
    const plazos = limpiarPlazos(doc.plazos);
    return { indice, tareas: doc.tareas.map(Number).filter(Number.isInteger), ...(doc.breve === true && { breve: true }), ...(plazos && { plazos }) };
  }).filter(Boolean);
}

// --- La marca del alumno en «Asignar tareas» (tarea 281) -----------------------------

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const fechaReal = iso => {
  if (!FECHA_ISO.test(iso)) return false;
  const [a, m, d] = iso.split('-').map(Number);
  const f = new Date(Date.UTC(a, m - 1, d));
  return f.getUTCFullYear() === a && f.getUTCMonth() === m - 1 && f.getUTCDate() === d;
};

/** Los plazos propios de un documento: { '<id>': 'AAAA-MM-DD' } solo con lo que vale, o null si no queda nada. */
export function limpiarPlazos(plazos) {
  if (!plazos || typeof plazos !== 'object' || Array.isArray(plazos)) return null;
  const buenos = Object.entries(plazos).filter(([id, f]) => /^\d{1,4}$/.test(id) && typeof f === 'string' && fechaReal(f));
  return buenos.length ? Object.fromEntries(buenos.sort((a, b) => Number(a[0]) - Number(b[0]))) : null;
}

/** «5: 15/01/2027, 6: 22/01/2027»: los plazos propios como se escriben en la tabla. */
export function plazosATexto(plazos) {
  const limpios = limpiarPlazos(plazos);
  if (!limpios) return '';
  return Object.entries(limpios).map(([id, f]) => `${id}: ${f.split('-').reverse().join('/')}`).join(', ');
}

/**
 * Lo que se ha escrito en la casilla de plazos propios → { plazos, errores }.
 * Cada plazo es «número de tarea: día/mes/año» (o «número: AAAA-MM-DD»), separados
 * por comas o punto y coma. `ids`: los números de las tareas del profesor (otra cosa es error).
 * `plazos` es null si no hay ninguno.
 */
export function leerPlazosTexto(texto, ids) {
  const validos = new Set(ids);
  const plazos = {};
  const errores = [];
  for (const trozo of String(texto ?? '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean)) {
    const m = trozo.match(/^T?(\d{1,4})\s*[:=]\s*(?:(\d{1,2})\/(\d{1,2})\/(\d{4})|(\d{4})-(\d{2})-(\d{2}))$/i);
    if (!m) { errores.push(`«${trozo}» no es «tarea: día/mes/año»`); continue; }
    const id = Number(m[1]);
    const fecha = m[2] ? `${m[4]}-${m[3].padStart(2, '0')}-${m[2].padStart(2, '0')}` : `${m[5]}-${m[6]}-${m[7]}`;
    if (!validos.has(id)) errores.push(`no tienes ninguna tarea ${id}`);
    else if (!fechaReal(fecha)) errores.push(`«${trozo}»: esa fecha no existe`);
    else if (plazos[id] && plazos[id] !== fecha) errores.push(`la tarea ${id} tiene dos plazos`);
    else plazos[id] = fecha;
  }
  return { plazos: limpiarPlazos(plazos), errores };
}

/**
 * El documento de asignaciones que se guarda para un alumno (sin `actualizado`, que pone la nube):
 * `tareas` siempre; `breve` y `plazos` solo si los tiene. Así un alumno sin marca queda como antes.
 */
export function asignacionAGuardar({ tareas = [], breve = false, plazos = null } = {}) {
  const limpios = limpiarPlazos(plazos);
  return { tareas: [...tareas], ...(breve === true && { breve: true }), ...(limpios && { plazos: limpios }) };
}

/** ¿Dicen lo mismo dos asignaciones (tareas, breve y plazos)? Para no escribir sin cambios. */
export const mismaAsignacion = (a, b) => JSON.stringify(asignacionAGuardar(a ?? {})) === JSON.stringify(asignacionAGuardar(b ?? {}));

// --- Espacio del profesor (varios profesores, tarea 66; DISENO.md, B.2 y F.1) ----------
//
// En el espacio, el código no dice nada: el número de lista lo dice la fila de
// `practicas-alumnos` del profesor (`n`, desde 1). El panel trabaja con
// `indice` = posición en la lista de nombres (desde 0): `indice = n − 1`. Así la
// línea 1 de la lista es el alumno n.º 1.

/**
 * Los códigos del profesor (lo que devuelve `listarMisCodigos`: [{ id: código, n }])
 * → `{ codigoDe(indice), indiceDe(código) }`. Un código ajeno da `null`. Si dos
 * códigos tienen el mismo número (no debería pasar), vale el primero que llegue.
 */
export function indicesDeCodigos(codigos) {
  const porIndice = new Map();
  const porCodigo = new Map();
  for (const c of codigos ?? []) {
    if (typeof c?.id !== 'string' || !Number.isInteger(c?.n) || c.n < 1) continue;
    if (!porIndice.has(c.n - 1)) porIndice.set(c.n - 1, c.id);
    porCodigo.set(c.id, c.n - 1);
  }
  return {
    codigoDe: indice => porIndice.get(indice) ?? null,
    indiceDe: codigo => porCodigo.get(String(codigo).toUpperCase().replace(/[^A-Z0-9]/g, '')) ?? null,
  };
}

/**
 * Filas de «Mis alumnos»: una por línea con nombre y por código sin línea (un
 * alumno que se borró de la lista sigue teniendo su código), por número.
 * @returns [{ n, nombre, codigo }] (`codigo` null si aún no tiene)
 */
export function filasMisAlumnos(nombres, codigos) {
  const { codigoDe } = indicesDeCodigos(codigos);
  const ns = new Set(nombres.map((nombre, i) => (nombre ? i + 1 : null)).filter(Boolean));
  for (const c of codigos ?? []) if (Number.isInteger(c?.n) && c.n >= 1) ns.add(c.n);
  return [...ns].sort((a, b) => a - b).map(n => ({ n, nombre: nombres[n - 1] ?? '', codigo: codigoDe(n - 1) }));
}

/**
 * Un código de resultado de tarea (20 caracteres) de un alumno con código de 8, leído
 * con las tareas del profesor: `{ tipo: 'tarea', …, indice }` o `null`. La página de la
 * tarea (tarea 65) escribe dentro el número de lista `n` (desde 1), no la posición:
 * aquí se pasa a `indice = n − 1`, como todo lo demás del espacio. Un 0 no es de nadie.
 */
export function leerCodigoTareaEspacio(texto, tareas) {
  const dato = leerCodigoTarea(texto, tareas);
  if (!dato || !(dato.indice >= 1)) return null;
  return { tipo: 'tarea', ...dato, indice: dato.indice - 1 };
}

/** Números de lista (desde 1) de las líneas con nombre que aún no tienen código, hasta `maximo`. */
export function faltanCodigos(nombres, codigos, maximo = 250) {
  const { codigoDe } = indicesDeCodigos(codigos);
  return nombres.map((nombre, i) => (nombre && codigoDe(i) === null && i < maximo ? i + 1 : null)).filter(Boolean);
}

/**
 * Un código nuevo para cada número de `ns`, que no repita ninguno de `usados`
 * (los propios ya creados) ni otro de esta tanda. `generar` es `codigoSecreto` de
 * `codigos.js`. Un código de otro profesor no se sabe aquí: lo detecta
 * `crearCodigos` (63), que lo devuelve en `chocan` y el panel vuelve a pedir.
 * @returns [{ codigo, n }]
 */
export function repartirCodigos(ns, usados, generar) {
  const vistos = new Set(usados);
  return ns.map(n => {
    let codigo;
    do { codigo = generar(); } while (vistos.has(codigo));
    vistos.add(codigo);
    return { codigo, n };
  });
}

/**
 * Junta lo que ya estaba en la caché del panel con lo recién leído de la nube:
 * por `id`; lo leído gana (es la última versión). Devuelve una lista nueva.
 */
export function fusionarLeidos(previos, nuevos) {
  const porId = new Map((previos ?? []).map(d => [d.id, d]));
  for (const d of nuevos ?? []) porId.set(d.id, d);
  return [...porId.values()];
}

/** Margen de «solo lo nuevo»: el `actualizado` lo pone el aparato del alumno, y su reloj puede ir atrasado. */
export const MARGEN_LECTURA = 2 * 86400000;

/**
 * Desde qué momento (ms) pedir a la nube lo nuevo de una colección ya en caché:
 * el tiempo más reciente que se tiene (`campo`: `actualizado`, o `t` en los fallos)
 * menos `MARGEN_LECTURA`. 0 (leerlo todo) si la caché está vacía.
 */
export function desdeParaLeer(docs, campo = 'actualizado', margen = MARGEN_LECTURA) {
  const ultimo = (docs ?? []).map(d => d?.[campo]).filter(Number.isFinite).reduce((a, b) => Math.max(a, b), -Infinity);
  return ultimo === -Infinity ? 0 : Math.max(0, ultimo - margen);
}
