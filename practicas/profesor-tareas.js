// «Tareas» del panel: el editor de tareas del profesor (DISENO.md, D.5;
// tarea 67 del reparto PU2). Cada profesor hace aquí sus tareas y sus fechas de
// comienzo de unidad y las guarda en su espacio (`config/tareas`) con `guardarConfig`.
//
// Casi todo es lógica pura, exportada y comprobada en tests/practicas-editor.test.js;
// `montar` solo pinta y recoge lo que el profesor toca. `profesor.js` lo llama una vez,
// al abrir el espacio, con el contenedor `#editor-tareas` de `profesor.html`.
//
// `contexto` (lo monta `profesor.js`; ver `contexto` allí):
//   uid, esAdmin, datos (`leerConfig`, `guardarConfig(json)`, …), config() la
//   configuración de ahora { unidades: [{ n, desde }], tareas: [...] },
//   cambiarConfig(config) avisa al panel de una configuración nueva ya guardada,
//   alumnos(), resultados(), alCargar(fn), recargar(),
//   vista() la vista del panel (reparto P2E, tarea 06; `profesor-vista.js`), o null sin vistas:
//   entonces el editor es el de siempre, con las unidades de 1.º.

import { CATALOGO, ID_PLANTILLA, UNIDADES, unidadesCon, ejerciciosVisibles, cursoDeUnidad, cursoDePractica, UNIDAD_PENDIENTES_1 } from './_comun/catalogo.js';
import { unidadesDeVista } from './_comun/cursos.js';
import { configAJSON, configPlantilla, erroresConfig, fechaISO, MAX_ESTRELLA, MAX_ELEGIR, MAX_RETO, MAX_ID_TAREA, breveDeTarea, topeBreve, minimoBreve } from './_comun/tareas.js';

// --- Lógica pura ------------------------------------------------------------------------

const clonar = x => JSON.parse(JSON.stringify(x));

/** Id de una tarea nueva: el mayor que haya + 1 (los ids no se reutilizan: el editor no borra tareas). */
export function siguienteId(tareas) {
  return tareas.reduce((m, t) => Math.max(m, t.id), 0) + 1;
}

/** Una tarea en blanco de la unidad `unidad`, con el id que toca. Sin fechas: voluntaria y visible. */
export function tareaNueva(config, unidad) {
  return { id: siguienteId(config.tareas), unidad, titulo: { es: '', en: '' }, estrella: [], elegir: [], nElegir: 0 };
}

/** Copia de la tarea `id` con el id siguiente, sin fechas ni «asignada» y con «(copia)» en el título. */
export function duplicarTarea(config, id) {
  const origen = config.tareas.find(t => t.id === id);
  if (!origen) return null;
  const copia = clonar(origen);
  copia.id = siguienteId(config.tareas);
  delete copia.desde;
  delete copia.hasta;
  delete copia.asignada;
  copia.titulo = { es: `${origen.titulo.es} (copia)`, en: `${origen.titulo.en} (copy)` };
  return copia;
}

/** Una tarea no cambia de ejercicios desde su `desde`: el código de resultado dice «el 3.º ★ terminado». */
export function estaBloqueada(tarea, hoy) {
  return Boolean(tarea?.desde) && tarea.desde <= hoy;
}

/**
 * La tarea que resulta de guardar `editada` donde estaba `original`. Si `original` está
 * bloqueada, los ejercicios (y cuántos hay que elegir) se quedan como estaban. El reto
 * (tarea 205) sí se puede poner o quitar: no viaja en el código de resultado. Un reto que
 * repita un ★ o uno de elegir de la original no se guarda (lo avisa `avisosDeTarea`).
 */
export function conservarSiBloqueada(original, editada, hoy) {
  if (!original || !estaBloqueada(original, hoy)) return editada;
  const t = { ...editada, estrella: clonar(original.estrella), elegir: clonar(original.elegir), nElegir: original.nElegir };
  // La versión breve (tarea 281) sí se puede cambiar (no va en el código de la tarea), pero solo con ejercicios que sigan en ella.
  if (t.breve) {
    const estan = new Set([...t.estrella, ...t.elegir].map(([s, n]) => `${s}/${n}`));
    t.breve = t.breve.filter(([s, n]) => estan.has(`${s}/${n}`));
    if (!t.breve.length) delete t.breve;
  }
  return t;
}

/** Sustituye la tarea de ese id (o la añade al final si es nueva). Devuelve una configuración nueva. */
export function guardarTarea(config, tarea) {
  const tareas = config.tareas.some(t => t.id === tarea.id)
    ? config.tareas.map(t => (t.id === tarea.id ? tarea : t))
    : [...config.tareas, tarea];
  return { ...config, tareas };
}

/** Pone la fecha de comienzo de una unidad (o la quita, con `desde` vacío, para que valga la del curso). */
export function ponerFechaUnidad(config, n, desde) {
  const resto = config.unidades.filter(u => u.n !== n);
  return { ...config, unidades: desde ? [...resto, { n, desde }].sort((a, b) => a.n - b.n) : resto };
}

/**
 * «Cargar la plantilla del curso»: sin tareas, la configuración es la plantilla (con sus
 * fechas de unidad); con tareas, se conservan y se añaden las de la plantilla con ids nuevos.
 * `sustituye` dice cuál de los dos casos es (para el aviso).
 */
export function cargarPlantilla(config) {
  const plantilla = configPlantilla();
  if (!config.tareas.length) return { config: { ...config, unidades: config.unidades.length ? config.unidades : plantilla.unidades, tareas: plantilla.tareas }, sustituye: true };
  let id = siguienteId(config.tareas);
  const nuevas = plantilla.tareas.map(t => ({ ...t, id: id++ }));
  return { config: { ...config, tareas: [...config.tareas, ...nuevas] }, sustituye: false };
}

/**
 * Las tareas agrupadas por unidad; las unidades sin tareas salen vacías. Sin vista, las de `UNIDADES`
 * en su orden, como siempre; con vista (P2E, tarea 06), las de la vista: en la de 2.º, las nueve de
 * 2.º por `numero`; en la de pendientes, la 20.
 */
export function tareasPorUnidad(config, vista = null) {
  return (vista ? unidadesDeVista(vista) : UNIDADES).map(u => ({ unidad: u, tareas: config.tareas.filter(t => t.unidad === u.n) }));
}

/** ¿Puede ir una práctica en una tarea de esa unidad? Las de su curso o de uno anterior (`erroresTareas`); la plantilla, no. */
const cabeEnUnidad = (p, unidad) => cursoDePractica(p) !== null && cursoDePractica(p) <= cursoDeUnidad(unidad);

/**
 * Las prácticas disponibles que se pueden poner en una tarea de esa unidad: las suyas y, detrás, las
 * transversales de otras unidades (la ortografía, un ★ en cada tarea semanal), en el orden del catálogo.
 * La unidad de pendientes (la 20) no tiene prácticas propias: sus ejercicios, de cualquier unidad de 1.º,
 * se añaden uno a uno (`retosDeOtraUnidad`).
 */
export function practicasDeUnidad(unidad) {
  if (unidad === null || unidad === UNIDAD_PENDIENTES_1.n) return [];
  const disponibles = CATALOGO.filter(p => p.disponible);
  return [...disponibles.filter(p => p.unidad === unidad), ...disponibles.filter(p => p.transversal && p.unidad !== unidad && cabeEnUnidad(p, unidad))];
}

/** Los ejercicios de `practicasDeUnidad`: [{ slug, n, practica }] (sin la plantilla ni las no disponibles, ni los `ocultos`). */
export function ejerciciosDeUnidad(unidad) {
  return practicasDeUnidad(unidad)
    .flatMap(p => ejerciciosVisibles(p).map(n => ({ slug: p.slug, n, practica: p })));
}

/**
 * Las filas del formulario de una tarea: los ejercicios de su unidad (`ejerciciosDeUnidad`) y, detrás, los
 * de otra unidad que la tarea ya lleve (un repaso, o un reto de otra unidad, tarea 205), marcados con
 * `otraUnidad`: así salen en la tabla y no se pierden al guardar.
 */
export function ejerciciosDelFormulario(tarea) {
  const propios = ejerciciosDeUnidad(tarea.unidad);
  const esta = new Set(propios.map(e => `${e.slug}/${e.n}`));
  const otros = [...tarea.estrella, ...tarea.elegir, ...(tarea.reto ?? [])]
    .filter(([slug, n]) => !esta.has(`${slug}/${n}`) && CATALOGO.some(p => p.slug === slug))
    .map(([slug, n]) => {
      const practica = CATALOGO.find(p => p.slug === slug);
      // Un ejercicio `oculto` de su propia unidad que la tarea ya llevaba (la 4 lleva el 3 de «errores»): sale, marcado.
      return practica.ocultos?.includes(n) && practica.unidad === tarea.unidad
        ? { slug, n, practica, oculto: true }
        : { slug, n, practica, otraUnidad: true };
    });
  return [...propios, ...otros];
}

/**
 * Lo que se puede añadir como reto de OTRA unidad (tarea 205: este curso, el reto de la U2 «Tabla de
 * propiedades» va en una tarea de la U3): los ejercicios de las prácticas publicadas que no salen ya en
 * el formulario, en el orden del catálogo. Solo de su curso o de uno anterior (P2E, tarea 06): una tarea
 * de 2.º puede llevar un repaso de 1.º; una de 1.º o de pendientes, nada de 2.º.
 */
export function retosDeOtraUnidad(tarea) {
  const ya = new Set(ejerciciosDelFormulario(tarea).map(e => `${e.slug}/${e.n}`));
  return CATALOGO.filter(p => p.disponible && p.id !== ID_PLANTILLA && cabeEnUnidad(p, tarea.unidad))
    .flatMap(p => ejerciciosVisibles(p).map(n => ({ slug: p.slug, n, practica: p })))
    .filter(e => !ya.has(`${e.slug}/${e.n}`));
}

/** ¿Se ofrece «Cargar la plantilla del curso»? Solo hay la de 1.º (`TAREAS`): sin vista o en la de 1.º. */
export const hayPlantilla = vista => !vista || (vista.curso === 1 && !vista.pendientes);

/**
 * Cómo se nombra una unidad en el editor. Las de 1.º, como siempre («Unidad 3 · …»); las de 2.º, con
 * su `numero` y el curso, para no confundirlas con las de 1.º; la de pendientes, por su título.
 */
export function nombreUnidad(u) {
  if (u.pendientes) return u.titulo.es;
  return u.curso === 2 ? `2.º · Unidad ${u.numero} · ${u.titulo.es}` : `Unidad ${u.n} · ${u.titulo.es}`;
}

/** «la unidad 3», «la unidad 1 de 2.º», «Matemáticas de 1.º pendientes» (botón y título del formulario). */
export function laUnidad(n) {
  if (n === UNIDAD_PENDIENTES_1.n) return `«${UNIDAD_PENDIENTES_1.titulo.es}»`;
  const u = unidadesCon([], cursoDeUnidad(n)).find(x => x.n === n);
  return cursoDeUnidad(n) === 1 || !u ? `la unidad ${n}` : `la unidad ${u.numero} de 2.º`;
}

/** «(unidad 4)» o, si la práctica es de otro curso que la tarea, «(1.º, unidad 4)»; «U4» / «1.º U4» en el desplegable. */
const deOtroCurso = (practica, tarea) => cursoDePractica(practica) !== cursoDeUnidad(tarea.unidad) ? `${cursoDePractica(practica)}.º, ` : '';

/** El enlace «probar» de un ejercicio: abre ese ejercicio en modo de prueba (sin código, sin guardar nada). Relativo a `practicas/`. */
export function enlaceProbar(practica, n) {
  return `${practica.ruta}?probar=1&ejercicio=${n}`;
}

/**
 * La tarea que resulta de las marcas del formulario. `marcas` es una lista de
 * `{ slug, n, tipo, breve }` con `tipo` 'estrella' | 'elegir' | 'reto' | '' (sin marcar), en el orden del catálogo.
 * Sin ningún reto marcado, la tarea no lleva el campo `reto`. `breve` (tarea 281): el ejercicio va en la
 * versión breve; solo cuenta en los ★ y los de elegir, y sin ninguno la tarea no lleva el campo (vale el
 * reparto por defecto, `breveDeTarea`).
 */
export function tareaDeFormulario(base, { tituloEs, tituloEn, unidad, desde, hasta, asignada, nElegir, marcas }) {
  const t = { id: base.id, unidad, titulo: { es: tituloEs.trim(), en: tituloEn.trim() } };
  if (desde) t.desde = desde;
  if (hasta) t.hasta = hasta;
  if (asignada) t.asignada = true;
  // La tarea 1 que viene del sistema actual (tarea 70) sigue leyendo el progreso de la práctica libre.
  if (base.progresoPorPractica === true) t.progresoPorPractica = true;
  t.estrella = marcas.filter(m => m.tipo === 'estrella').map(m => [m.slug, m.n]);
  t.elegir = marcas.filter(m => m.tipo === 'elegir').map(m => [m.slug, m.n]);
  t.nElegir = Math.max(0, Math.min(Number.isFinite(nElegir) ? nElegir : 0, t.elegir.length));
  const reto = marcas.filter(m => m.tipo === 'reto').map(m => [m.slug, m.n]);
  if (reto.length) t.reto = reto;
  const breve = [...marcas.filter(m => m.breve && m.tipo === 'estrella'), ...marcas.filter(m => m.breve && m.tipo === 'elegir')].map(m => [m.slug, m.n]);
  if (breve.length) t.breve = breve;
  return t;
}

/**
 * Los avisos de guardar `tarea` (en frases): los de `erroresConfig` sobre la configuración
 * resultante que corresponden a esa tarea o a las fechas de unidad, más que el título no
 * esté vacío. Vacía si se puede guardar.
 */
export function avisosDeTarea(config, tarea) {
  const avisos = [];
  if (!tarea.titulo.es) avisos.push('Falta el título en español.');
  if (!tarea.titulo.en) avisos.push('Falta el título en inglés.');
  const nombre = `tarea ${tarea.id}: `;
  for (const e of erroresConfig(guardarTarea(config, tarea))) {
    if (e.startsWith(nombre)) avisos.push(e.slice(nombre.length));
    else if (e.startsWith('unidad ') || e.startsWith('la configuración')) avisos.push(e);
  }
  if (tarea.id > MAX_ID_TAREA) avisos.push(`Ya no caben más tareas (el número llega a ${MAX_ID_TAREA}).`);
  return avisos;
}

/**
 * La frase de debajo de la tabla del formulario (tarea 281): qué ejercicios lleva la versión breve, los
 * marcados o, si no hay ninguno, los del reparto por defecto. `nombreDe(slug, n)` da el nombre del ejercicio.
 */
export function textoBreve(tarea, nombreDe = (slug, n) => `${slug} ${n}`) {
  const cuentan = tarea.estrella.length + tarea.nElegir;
  if (!cuentan) return '';
  const lista = breveDeTarea(tarea).map(([s, n]) => nombreDe(s, n)).join(' · ');
  const tope = `como mucho ${topeBreve(tarea)}, al menos ${minimoBreve(tarea)}`;
  return tarea.breve?.length
    ? `Versión breve (la de los alumnos marcados en «Asignar tareas»; ${tope}): ${lista}. Con estos hechos, el alumno tiene 100.`
    : `Versión breve (la de los alumnos marcados en «Asignar tareas»): no has marcado ninguno, así que llevará los primeros ${breveDeTarea(tarea).length} obligatorios: ${lista}. Márcalos en la última columna para elegirlos tú (${tope}).`;
}

/** Resumen de la tarea para la lista: «6 ★ + 4 de 8 · desde 26-10 · plazo 29-10» (con «· reto 1» si lo lleva). */
export function resumenTarea(t) {
  const corta = f => f.split('-').slice(1).reverse().join('-');
  const fechas = [t.desde ? `desde ${corta(t.desde)}` : 'sin fecha de comienzo', t.hasta ? `plazo ${corta(t.hasta)}` : null].filter(Boolean).join(' · ');
  return `${t.estrella.length} ★ + ${t.nElegir} de ${t.elegir.length}${t.reto?.length ? ` · reto ${t.reto.length}` : ''}${t.breve?.length ? ` · breve ${t.breve.length}` : ''}${t.asignada ? ' · asignada' : ''} · ${fechas}`;
}

// --- Pantalla ---------------------------------------------------------------------------

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Monta el editor en `contenedor`. */
export function montar(contenedor, contexto) {
  const nombres = new Map();      // 'slug/n' → { es, en }, se llena al cargar la declaración de cada práctica
  let editando = null;            // { tarea, nueva, original } mientras el formulario está abierto (`original`: la guardada)
  let mensaje = '';
  let ocupado = false;

  const config = () => {
    const c = contexto.config() ?? {};
    // Con lo demás de la configuración (longitudCodigo, tarea 72), para no perderlo al guardar.
    return { ...c, unidades: c.unidades ?? [], tareas: c.tareas ?? [] };
  };
  const hoy = () => fechaISO(new Date());

  /** `otras`: prácticas de otras unidades que también salen en el formulario (repasos y retos). */
  async function cargarNombres(unidad, otras = []) {
    const { declaracionDe } = await import('./_comun/base.js');
    await Promise.all([...new Set([...practicasDeUnidad(unidad), ...otras])].map(async p => {
      const d = await declaracionDe(p);
      d?.ejercicios?.forEach((e, i) => nombres.set(`${p.slug}/${i + 1}`, e.nombre));
    }));
  }
  const nombreDe = (slug, n) => nombres.get(`${slug}/${n}`)?.es ?? `ejercicio ${n}`;

  async function guardar(nueva, texto) {
    ocupado = true; mensaje = 'Guardando…'; pintar();
    try {
      await contexto.datos.guardarConfig(configAJSON(nueva));
      contexto.cambiarConfig(nueva);
      mensaje = texto;
    } catch (e) {
      mensaje = `No se ha podido guardar: ${e?.message ?? e}`;
    }
    ocupado = false;
  }

  function pintarLista() {
    const c = config();
    const vista = contexto.vista?.() ?? null;
    const fechas = vista?.pendientes ? [] : unidadesCon(c.unidades, vista?.curso ?? 1);
    const grupos = tareasPorUnidad(c, vista).map(({ unidad, tareas }) => `
      <div class="editor-unidad">
        <h3>${esc(nombreUnidad(unidad))}</h3>
        ${unidad.pendientes ? '<p class="pequeno">Tareas para los alumnos de 2.º con las Matemáticas de 1.º pendientes, con ejercicios de cualquier unidad de 1.º. No tienen fecha de unidad: cada tarea lleva las suyas.</p>'
          : `<label class="pequeno">Empieza el <input type="date" data-unidad="${unidad.n}" value="${fechas.find(u => u.n === unidad.n).desde ?? ''}"></label>`}
        ${tareas.length ? `<ul class="editor-lista">${tareas.map(t => `
          <li><strong>Tarea ${t.id} · ${esc(t.titulo.es)}</strong>${estaBloqueada(t, hoy()) ? ' 🔒' : ''}<br><span class="pequeno">${esc(resumenTarea(t))}</span>
            <span class="botonera"><button type="button" class="secundario" data-editar="${t.id}">Editar</button> <button type="button" class="secundario" data-duplicar="${t.id}">Duplicar</button></span></li>`).join('')}</ul>`
          : '<p class="pequeno">Sin tareas.</p>'}
        <button type="button" class="secundario" data-nueva="${unidad.n}">Nueva tarea en ${esc(laUnidad(unidad.n))}</button>
      </div>`).join('');
    contenedor.innerHTML = `
      ${grupos}
      <p class="botonera"><button type="button" class="secundario" id="editor-plantilla"${hayPlantilla(vista) ? '' : ' disabled'}>Cargar la plantilla del curso</button></p>
      ${hayPlantilla(vista) ? '' : `<p class="pequeno">${vista.pendientes ? 'Las tareas de pendientes no tienen plantilla: créalas aquí.' : '2.º aún no tiene plantilla de tareas: llegará cuando esté decidida su temporización.'}</p>`}
      <p class="pequeno" id="editor-mensaje" role="status">${esc(mensaje)}</p>`;
    contenedor.querySelectorAll('[data-unidad]').forEach(el => el.addEventListener('change', async () => {
      const nueva = ponerFechaUnidad(config(), Number(el.dataset.unidad), el.value);
      const avisos = erroresConfig(nueva).filter(e => e.startsWith('unidad '));
      if (avisos.length) { mensaje = avisos.join(' '); pintar(); return; }
      await guardar(nueva, 'Fecha de la unidad guardada.'); pintar();
    }));
    contenedor.querySelectorAll('[data-nueva]').forEach(b => b.addEventListener('click', async () => {
      const u = Number(b.dataset.nueva);
      await cargarNombres(u);
      editando = { tarea: tareaNueva(config(), u), nueva: true }; mensaje = ''; pintar();
    }));
    contenedor.querySelectorAll('[data-editar]').forEach(b => b.addEventListener('click', async () => {
      const t = config().tareas.find(x => x.id === Number(b.dataset.editar));
      await cargarNombres(t.unidad, ejerciciosDelFormulario(t).filter(e => e.otraUnidad).map(e => e.practica));
      editando = { tarea: clonar(t), original: clonar(t), nueva: false }; mensaje = ''; pintar();
    }));
    contenedor.querySelectorAll('[data-duplicar]').forEach(b => b.addEventListener('click', async () => {
      const c2 = config();
      const copia = duplicarTarea(c2, Number(b.dataset.duplicar));
      if (!copia) return;
      await guardar(guardarTarea(c2, copia), `Tarea ${copia.id} creada como copia; edítala para cambiar sus ejercicios.`);
      pintar();
    }));
    contenedor.querySelector('#editor-plantilla').addEventListener('click', async () => {
      const c2 = config();
      const { config: nueva, sustituye } = cargarPlantilla(c2);
      const aviso = sustituye
        ? 'Se cargarán las tareas y fechas de la plantilla del curso. ¿Seguir?'
        : `Ya tienes ${c2.tareas.length} tareas: se añadirán las de la plantilla con números nuevos, sin tocar las tuyas. ¿Seguir?`;
      if (!globalThis.confirm?.(aviso)) return;
      await guardar(nueva, 'Plantilla cargada.'); pintar();
    });
  }

  function pintarFormulario() {
    const { tarea, nueva } = editando;
    // Si está bloqueada lo dice la tarea guardada, no lo tecleado (una fecha cambiada antes de «Añadir como reto»).
    const original = editando.original ?? tarea;
    const bloqueada = !nueva && estaBloqueada(original, hoy());
    const ejercicios = ejerciciosDelFormulario(tarea);
    // La unidad de pendientes no tiene ejercicios propios: lo que se añade entra como ★ (luego se cambia en su fila).
    const sinPropios = tarea.unidad === UNIDAD_PENDIENTES_1.n;
    const esta = lista => (slug, n) => (lista ?? []).some(([s, k]) => s === slug && k === n);
    const tipoDe = (slug, n) => esta(tarea.estrella)(slug, n) ? 'estrella' : esta(tarea.elegir)(slug, n) ? 'elegir' : esta(tarea.reto)(slug, n) ? 'reto' : '';
    // En una tarea que ya ha empezado, los ★ y los de elegir no se tocan; el reto sí (no viaja en el código).
    const opciones = tipo => (bloqueada && tipo !== 'estrella' && tipo !== 'elegir'
      ? [['', '—'], ['reto', 'reto (opcional)']]
      : [['', '—'], ['estrella', '★ obligatorio'], ['elegir', 'a elegir'], ['reto', 'reto (opcional)']]);
    const filas = ejercicios.map(e => {
      const tipo = tipoDe(e.slug, e.n);
      return `
      <tr><td>${esc(e.practica.nombre.es)}${e.otraUnidad ? ` <span class="pequeno">(${e.practica.unidad ? `${deOtroCurso(e.practica, tarea)}unidad ${e.practica.unidad}` : 'otra sección'})</span>` : ''}${e.oculto ? ' <span class="pequeno">(retirado: ya no se ofrece)</span>' : ''}</td><td>${e.n}. ${esc(nombreDe(e.slug, e.n))} <a class="pequeno" href="${esc(enlaceProbar(e.practica, e.n))}" target="_blank" rel="noopener">probar · <i>try it</i></a></td>
        <td><select data-ej="${e.slug}/${e.n}" ${bloqueada && (tipo === 'estrella' || tipo === 'elegir') ? 'disabled' : ''}>
          ${opciones(tipo).map(([v, r]) => `<option value="${v}" ${tipo === v ? 'selected' : ''}>${r}</option>`).join('')}
        </select></td>
        <td class="num"><input type="checkbox" data-breve="${e.slug}/${e.n}" aria-label="En la versión breve"${esta(tarea.breve)(e.slug, e.n) ? ' checked' : ''}></td></tr>`;
    }).join('');
    contenedor.innerHTML = `
      <h3>${nueva ? 'Tarea nueva' : `Tarea ${tarea.id}`} · ${cursoDeUnidad(tarea.unidad) === 1 && tarea.unidad !== UNIDAD_PENDIENTES_1.n ? `unidad ${tarea.unidad}` : esc(laUnidad(tarea.unidad))}</h3>
      ${bloqueada ? '<p class="aviso">🔒 Esta tarea ya ha empezado: puedes cambiar el título, las fechas y el reto, pero no los ★ ni los de elegir. Para cambiarlos, duplícala.</p>' : ''}
      <label>Título (español) <input type="text" id="f-es" value="${esc(tarea.titulo.es)}"></label>
      <label>Title (English) <input type="text" id="f-en" value="${esc(tarea.titulo.en)}"></label>
      <label>Visible desde <input type="date" id="f-desde" value="${tarea.desde ?? ''}"></label>
      <label>Plazo (hasta el final de ese día) <input type="date" id="f-hasta" value="${tarea.hasta ?? ''}"></label>
      <label><input type="checkbox" id="f-asignada" ${tarea.asignada ? 'checked' : ''}> Obligatoria solo para algunos alumnos (los marcas en «Asignar tareas»)</label>
      <div class="tabla"><table><thead><tr><th>Práctica</th><th>Ejercicio</th><th>En la tarea</th><th title="Los ejercicios que ven los alumnos marcados con «Versión breve» en «Asignar tareas»">Versión breve</th></tr></thead><tbody>${filas}</tbody></table></div>
      <p class="pequeno" id="f-breve"></p>
      <p class="pequeno">Hasta ${MAX_ESTRELLA} obligatorios, ${MAX_ELEGIR} a elegir y ${MAX_RETO} de reto. Salen en el orden del catálogo. El <strong>reto</strong> es opcional para el alumno: no hace falta para cumplir la tarea y lo que gane en él se suma encima de los 100 (cada punto del reto vale como un punto de un ejercicio de la tarea), así que la nota puede pasar de 100. No va en el código de resultado: se ve por la nube.</p>
      <label>Cuántos de los «a elegir» hay que terminar <input type="number" id="f-nelegir" min="0" max="${MAX_ELEGIR}" value="${tarea.nElegir}" ${bloqueada ? 'disabled' : ''}></label>
      ${retosDeOtraUnidad(tarea).length ? `<label>${sinPropios ? 'Añadir un ejercicio de 1.º' : 'Añadir como reto un ejercicio de otra unidad'} <select id="f-otro"><option value="">—</option>${retosDeOtraUnidad(tarea).map(e => `<option value="${e.slug}/${e.n}">${e.practica.unidad ? `${deOtroCurso(e.practica, tarea).replace(', ', ' ')}U${e.practica.unidad}` : '·'} · ${esc(e.practica.nombre.es)} · ejercicio ${e.n}</option>`).join('')}</select></label>
      <p class="botonera"><button type="button" class="secundario" id="f-otro-anadir">${sinPropios ? 'Añadir (★ obligatorio)' : 'Añadir como reto'}</button></p>` : ''}
      <ul class="pequeno" id="f-avisos"></ul>
      <p class="botonera"><button type="button" id="f-guardar">Guardar</button> <button type="button" class="secundario" id="f-cancelar">Cancelar</button></p>`;
    const leerFormulario = () => {
      const marcas = ejercicios.map(e => ({ slug: e.slug, n: e.n, tipo: contenedor.querySelector(`[data-ej="${e.slug}/${e.n}"]`).value, breve: contenedor.querySelector(`[data-breve="${e.slug}/${e.n}"]`).checked }));
      const t = tareaDeFormulario(tarea, {
        tituloEs: contenedor.querySelector('#f-es').value, tituloEn: contenedor.querySelector('#f-en').value, unidad: tarea.unidad,
        desde: contenedor.querySelector('#f-desde').value, hasta: contenedor.querySelector('#f-hasta').value,
        asignada: contenedor.querySelector('#f-asignada').checked, nElegir: Number(contenedor.querySelector('#f-nelegir').value), marcas,
      });
      return nueva ? t : conservarSiBloqueada(original, t, hoy());
    };
    const avisar = () => {
      const leida = leerFormulario();
      contenedor.querySelector('#f-breve').textContent = textoBreve(leida, nombreDe);
      const avisos = avisosDeTarea(config(), leida);
      contenedor.querySelector('#f-avisos').innerHTML = avisos.map(a => `<li>⚠ ${esc(a)}</li>`).join('');
      return avisos;
    };
    contenedor.querySelectorAll('input, select').forEach(el => el.addEventListener('input', avisar));
    contenedor.querySelectorAll('[data-breve]').forEach(el => el.addEventListener('change', avisar));
    contenedor.querySelector('#f-cancelar').addEventListener('click', () => { editando = null; pintar(); });
    contenedor.querySelector('#f-otro-anadir')?.addEventListener('click', async () => {
      const valor = contenedor.querySelector('#f-otro').value;
      if (!valor) return;
      const [slug, n] = [valor.split('/')[0], Number(valor.split('/')[1])];
      // Lo tecleado hasta ahora se conserva: se lee el formulario, se añade el reto y se vuelve a pintar.
      const t = leerFormulario();
      editando = { ...editando, tarea: sinPropios && !bloqueada ? { ...t, estrella: [...t.estrella, [slug, n]] } : { ...t, reto: [...(t.reto ?? []), [slug, n]] } };
      await cargarNombres(t.unidad, [CATALOGO.find(p => p.slug === slug)]);
      pintar();
    });
    contenedor.querySelector('#f-guardar').addEventListener('click', async () => {
      if (avisar().length) return;
      const t = leerFormulario();
      editando = null;
      await guardar(guardarTarea(config(), t), `Tarea ${t.id} guardada.`);
      pintar();
    });
    if (!nueva) avisar(); else contenedor.querySelector('#f-breve').textContent = textoBreve(leerFormulario(), nombreDe);
  }

  function pintar() {
    if (editando) pintarFormulario(); else pintarLista();
    if (ocupado) contenedor.querySelectorAll('button').forEach(b => { b.disabled = true; });
  }

  contexto.alCargar(() => { if (!editando) pintar(); });
  pintar();
}
