// Piezas de los ejercicios de ortografía (tarea 134, 2026-11-03), generalizadas de los
// `montar` de ../ortografia/practica.js (que no se toca) para que los cinco bloques
// (ortografia-tildes, -letras, -puntuacion, -palabras y -ampliacion) no las repitan.
// El contrato completo está en docs/practicas-ortografia.md, §3.
//
//   montarHueco     la frase con un hueco y los botones de las palabras que pueden ir en él
//   montarElegir    «¿Cuál está bien escrita?» o «¿Qué frase dice esto?»: frases como botones
//   montarTocar     piezas (sílabas, palabras, letras) que se tocan: una, o varias y «Comprobar»
//   montarDosPasos  primero tocar y, si se acierta, elegir (si falla el primero, se acaba ahí)
//
// Y desde la segunda ampliación (tarea 245, 2026-12-01):
//
//   montarEscribir  teclear la palabra: la buena en vez de una marcada, o la de un hueco
//   montarPuntuar   tocar dónde van las comas o los puntos de un texto
//   montarHuecos    varios huecos a la vez, cada uno con sus botones debajo, y «Comprobar»
//
// Todas: se llaman desde el `montar(contenedor, item, api)` del ejercicio con el `api` de la
// base, pintan la corrección (la buena en verde; lo elegido mal, en rojo) y llaman UNA vez a
// `api.responder` con `error` y `respuesta` al fallar. `explicacion` e `idError` pueden ser un
// texto o una función de lo que contestó el alumno. `etiqueta` (opcional) es un HTML que va
// arriba del todo: la de `etiquetaNivel` (./nivel.js).
//
// Lo puro (TXO, slug, barajarOpciones, conjuntoIgual y lo que corrige las piezas nuevas:
// compararEscrito, compararSignos, validarSignos, compararHuecos…) no necesita el navegador y
// lo prueba tests/practicas-ortografia-comun.test.js; los `montar`, con clics.

import { elecciones, claseCorreccion } from './piezas.js';

/** Textos comunes de la ortografía (solo español). */
export const TXO = {
  hueco: '¿Qué palabra va en el hueco?',
  escrita: '¿Cuál está bien escrita?',
  significado: '¿Qué frase dice esto?',
  tocar: 'Toca la respuesta.',
  tocar_varias: 'Toca todas las que correspondan y pulsa «Comprobar».',
  comprobar: 'Comprobar',
  ninguna: 'Ninguna',
  bien: 'Está bien',
  mal: 'Está mal',
  // montarEscribir, montarPuntuar y montarHuecos (tarea 245).
  escribir: 'Escribe bien la palabra marcada.',
  escribir_hueco: 'Escribe la palabra que falta.',
  puntuar_coma: 'Toca donde falta una coma.',
  puntuar_punto: 'Toca donde falta un punto.',
  // Puede faltar más de uno («donde falta una coma» solo, a un alumno de 1.º le suena a una).
  puntuar_coma_nota: 'Puede faltar más de una. Si no falta ninguna, pulsa «Comprobar».',
  puntuar_punto_nota: 'Puede faltar más de uno. Si no falta ninguno, pulsa «Comprobar».',
  coma_tras: palabra => `Coma después de «${palabra}»`,
  punto_tras: palabra => `Punto después de «${palabra}»`,
  huecos: 'Rellena todos los huecos y pulsa «Comprobar».',
  hueco_n: n => `Hueco ${n}`,
};

/** Un texto como identificador: sin tildes, en minúsculas y con guiones («Haber» → «haber», «por qué» → «por-que»). */
export const slug = texto => String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Las opciones como datos para el ítem: [{ k, texto }] barajadas, con `k` su posición en `textos` (la buena suele ser la 0). */
export function barajarOpciones(rng, textos) {
  return rng.barajar(textos.map((texto, k) => ({ k, texto })));
}

/** ¿Tienen las dos listas los mismos elementos (sin importar el orden ni las repeticiones)? */
export function conjuntoIgual(a, b) {
  const x = new Set(a.map(String)), y = new Set(b.map(String));
  return x.size === y.size && [...x].every(v => y.has(v));
}

// Los estilos de estas piezas, en un solo sitio: se ponen en la página la primera vez que se
// monta una (así los bloques no repiten nada en su estilos.css). Son los de ../ortografia/estilos.css
// y los de las piezas nuevas.
export const ESTILOS = `
.oracion { font-size: 1.3rem; line-height: 2.1; margin: .2rem 0 1.2rem; text-align: center; }
.oracion .hueco { min-height: 1.7em; vertical-align: baseline; }
.contexto { font-style: italic; margin-bottom: .6rem; }
.sentido { font-size: 1.1rem; font-weight: 600; background: var(--primario-claro); color: var(--primario-oscuro); border-radius: 10px; padding: .6rem .9rem; margin-bottom: 1rem; }
.frases .eleccion { text-align: left; font-size: 1.1rem; }
.esquina-nivel { text-align: right; margin: -.3rem 0 .4rem; }
.piezas-tocar button { font-size: 1.25rem; font-variant-numeric: normal; }
.piezas-tocar--unidas { gap: 0; }
.piezas-tocar--unidas button { border-radius: 0; margin-left: -2px; }
.piezas-tocar--unidas button:first-child { border-radius: 8px 0 0 8px; margin-left: 0; }
.piezas-tocar--unidas button:last-child { border-radius: 0 8px 8px 0; }
.paso-hecho { color: var(--correcto); margin: -.4rem 0 1rem; text-align: center; }
.palabra-mala { text-decoration: underline wavy var(--error); text-decoration-thickness: 2px; text-underline-offset: .22em; text-decoration-skip-ink: none; }
.palabra-buena { color: var(--correcto); background: var(--correcto-claro); border-radius: 6px; padding: 0 .25em; font-weight: 700; }
.oracion .pista { color: var(--texto-suave); white-space: nowrap; }
input.campo-palabra { display: block; max-width: 22rem; margin: 0 auto .9rem; text-align: center; font-size: 1.3rem; font-weight: 600; }
input.campo-palabra:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
input.campo-palabra--bien { color: var(--correcto); border: 2px solid var(--correcto); background: var(--correcto-claro); }
input.campo-palabra--mal { color: var(--error); border: 2px solid var(--error); background: var(--error-claro); text-decoration: line-through; }
.nota-puntuar { color: var(--texto-suave); margin: -.4rem 0 .8rem; }
.puntuar { display: flex; flex-wrap: wrap; align-items: center; font-size: 1.25rem; margin: .2rem 0 1.2rem; }
.puntuar__grupo { display: inline-flex; align-items: center; max-width: 100%; }
.puntuar__palabra { min-width: 0; overflow-wrap: anywhere; }
.puntuar .puntuar__sitio {
  flex: none; position: relative; width: 30px; min-width: 30px; height: 44px; min-height: 44px; padding: 0;
  background: transparent; color: var(--primario); border: 0; border-radius: 6px; box-shadow: none;
  font-size: 1.7rem; font-weight: 800; line-height: 1; -webkit-tap-highlight-color: transparent;
}
.puntuar__sitio[aria-pressed="false"]::before { content: ""; position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: var(--texto-suave); opacity: .45; }
.puntuar__sitio[aria-pressed="true"] { background: var(--primario-claro); }
.puntuar .puntuar__sitio:disabled { opacity: 1; width: 22px; min-width: 22px; }
.puntuar__sitio:disabled::before { content: none !important; }
.puntuar__sitio:disabled:is(.bien, .falta, .mal) { margin-right: .35em; }
.puntuar .puntuar__sitio.bien { color: var(--correcto); background: var(--correcto-claro); }
.puntuar .puntuar__sitio.falta { color: var(--correcto); background: #fff; border: 2px dashed var(--correcto); }
.puntuar .puntuar__sitio.mal { color: var(--error); background: var(--error-claro); }
.puntuar__sitio.mal::after { content: ""; position: absolute; left: 2px; right: 2px; top: 50%; border-top: 3px solid var(--error); transform: rotate(-35deg); }
.huecos { font-size: 1.6rem; line-height: 1.5; text-align: center; margin: .2rem 0 1rem; }
.huecos__palabra { white-space: nowrap; }
.huecos__hueco { display: inline-grid; justify-items: stretch; gap: 6px; margin: 0 3px .6rem; vertical-align: baseline; }
.huecos__letra { min-width: 44px; min-height: 1.5em; line-height: 1.5; padding: 0 .15em; border-bottom: 3px solid var(--texto-suave); font-weight: 700; }
.huecos__letra--llena { color: var(--primario-oscuro); border-color: var(--primario); }
.huecos__opciones { display: grid; gap: 6px; }
.huecos .huecos__opciones button {
  min-width: 44px; min-height: 44px; padding: 0 .5rem; background: #fff; color: var(--texto);
  border: 2px solid var(--borde); font-size: 1.25rem; -webkit-tap-highlight-color: transparent;
}
.huecos .huecos__opciones button[aria-pressed="true"] { background: var(--primario); border-color: var(--primario); color: #fff; }
.huecos--corregido .huecos__opciones { display: none; }
.huecos--corregido .huecos__hueco { margin: 0; }
.huecos--corregido .huecos__letra { min-width: 0; padding: 0; border-bottom: 0; }
.huecos__letra .bien { color: var(--correcto); background: var(--correcto-claro); border-radius: 4px; padding: 0 1px; }
.huecos__letra .mal { color: var(--error); background: var(--error-claro); border-radius: 4px; padding: 0 1px; text-decoration: line-through; text-decoration-thickness: 2px; }
`;

function ponerEstilos() {
  if (typeof document === 'undefined' || document.querySelector('style[data-ortografia]')) return;
  const estilo = document.createElement('style');
  estilo.dataset.ortografia = '';
  estilo.textContent = ESTILOS;
  document.head.append(estilo);
}

const aplicar = (f, valor) => (typeof f === 'function' ? f(valor) : f);
/** Lo que se le pasa a `api.responder`: `error` y `respuesta` solo al fallar. */
const respuestaDe = (acierto, html, espera, error, respuesta) => ({ acierto, html, espera, ...(acierto ? {} : { error, respuesta: String(respuesta).slice(0, 60) }) });
const cabecera = ({ etiqueta = '', contexto = '', instruccion = '', pregunta = '' }) => `
    ${etiqueta ? `<div class="esquina-nivel">${etiqueta}</div>` : ''}
    ${contexto ? `<p class="contexto">${contexto}</p>` : ''}
    ${instruccion ? `<p class="instruccion">${instruccion}</p>` : ''}
    ${pregunta}`;

// --- Hueco --------------------------------------------------------------------------

/**
 * La frase `antes` + hueco + `despues` y un botón por opción (clase `si-no` si son dos,
 * `elecciones` si son más). Al responder, la buena se escribe en verde en el hueco.
 *
 *   montarHueco(contenedor, api, { antes: 'Mi hermano ', despues: ' llegado.', opciones: ['a', 'ha'],
 *     buena: 'ha', explicacion: '…', idError: 'a-por-ha' });
 *
 * `respuestaDe(valor)`: lo que se guarda como respuesta del alumno (por defecto, la palabra).
 * `antes`, `despues` y las opciones son texto (se escapan); `explicacion`, HTML.
 */
export function montarHueco(contenedor, api, opciones) {
  ponerEstilos();
  construirHueco(contenedor, api, opciones, r => api.responder(r));
}

function construirHueco(contenedor, api, { antes = '', despues = '', opciones, buena, explicacion, idError, respuestaDe: respuesta = v => v, espera = 2600, instruccion = TXO.hueco, contexto, etiqueta }, fin) {
  const { esc } = api;
  contenedor.innerHTML = `${cabecera({ etiqueta, contexto, instruccion })}
    <p class="oracion">${esc(antes)}<span class="hueco hueco--corto">&nbsp;</span>${esc(despues)}</p>`;
  const hueco = contenedor.querySelector('.hueco');
  const botones = elecciones(contenedor, {
    clase: opciones.length === 2 ? 'si-no' : '',
    opciones: opciones.map(valor => ({ valor, html: esc(valor) })),
    alElegir(valor) {
      if (api.respondido()) return;
      botones.marcar([buena], valor);
      // En el hueco, siempre la buena y en verde (en rojo parecería que es la mala).
      hueco.textContent = buena;
      hueco.classList.add('hueco--bien');
      const acierto = valor === buena;
      fin(respuestaDe(acierto, aplicar(explicacion, valor), espera, aplicar(idError, valor), respuesta(valor)));
    },
  });
}

// --- Elegir -------------------------------------------------------------------------

/**
 * Frases (u otras opciones) como botones, una debajo de otra. `opciones`: [{ k, texto }] ya
 * barajadas por el generador (`barajarOpciones`), o [{ k, html }] si llevan marcas; `buena`, la
 * `k` de la correcta. `contexto` (cursiva, arriba) y `pregunta` (HTML debajo de la instrucción:
 * la frase de «¿qué frase dice esto?», por ejemplo) son opcionales.
 *
 *   montarElegir(contenedor, api, { instruccion: TXO.escrita, opciones: item.opciones, buena: 0,
 *     explicacion: k => '…', idError: k => '…' });
 */
export function montarElegir(contenedor, api, opciones) {
  ponerEstilos();
  construirElegir(contenedor, api, opciones, r => api.responder(r));
}

function construirElegir(contenedor, api, { instruccion = TXO.escrita, contexto, pregunta, opciones, buena, explicacion, idError, espera = 3500, etiqueta }, fin) {
  contenedor.innerHTML = cabecera({ etiqueta, contexto, instruccion, pregunta });
  const textoDe = o => o.texto ?? o.html.replace(/<[^>]*>/g, '');
  const botones = elecciones(contenedor, {
    clase: 'elecciones frases',
    opciones: opciones.map(o => ({ valor: o.k, html: o.html ?? api.esc(o.texto) })),
    alElegir(k) {
      if (api.respondido()) return;
      botones.marcar([buena], k);
      const acierto = String(k) === String(buena);
      fin(respuestaDe(acierto, aplicar(explicacion, k), espera, aplicar(idError, k), textoDe(opciones.find(o => String(o.k) === String(k)))));
    },
  });
}

// --- Tocar --------------------------------------------------------------------------

/**
 * Las `piezas` (textos: sílabas, palabras, letras) como botones en fila. `buenas`: los índices
 * correctos ([] si la respuesta es «Ninguna»).
 *   multiple: false   una pulsación responde (y entonces `buenas` tiene uno, o ninguno);
 *   multiple: true    las piezas se marcan y desmarcan, y responde «Comprobar» (acierta si
 *                     lo marcado coincide exactamente con `buenas`);
 *   ninguna           true (o un texto) añade un botón «Ninguna», que responde con [].
 * `unidas: true` pinta las piezas pegadas, como una palabra partida en sílabas (la-piz).
 * Al responder: verde lo bien tocado, borde de puntos lo que faltaba y rojo tachado lo que no
 * iba (`claseCorreccion`). `explicacion` e `idError` reciben la lista de índices tocados.
 */
export function montarTocar(contenedor, api, opciones) {
  ponerEstilos();
  construirTocar(contenedor, api, opciones, r => api.responder(r));
}

function construirTocar(contenedor, api, { instruccion, contexto, pregunta, piezas, buenas, multiple = false, ninguna = null, unidas = false, explicacion, idError, espera = 3000, etiqueta }, fin) {
  const { esc } = api;
  const orden = instruccion ?? (multiple ? TXO.tocar_varias : TXO.tocar);
  const textoNinguna = typeof ninguna === 'string' ? ninguna : TXO.ninguna;
  contenedor.innerHTML = `${cabecera({ etiqueta, contexto, instruccion: orden, pregunta })}
    <div class="botones-numeros piezas-tocar${unidas ? ' piezas-tocar--unidas' : ''}" role="group">
      ${piezas.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="false">${esc(p)}</button>`).join('')}
    </div>
    ${ninguna ? `<div class="botones-numeros"><button type="button" data-ninguna="1">${esc(textoNinguna)}</button></div>` : ''}
    ${multiple ? `<button type="button" class="comprobar">${esc(TXO.comprobar)}</button>` : ''}`;
  const botones = [...contenedor.querySelectorAll('[data-i]')];
  const botonNinguna = contenedor.querySelector('[data-ninguna]');
  const comprobar = contenedor.querySelector('.comprobar');

  const responder = tocadas => {
    if (api.respondido()) return;
    botones.forEach((b, i) => {
      b.disabled = true;
      const clase = claseCorreccion(tocadas.includes(i), buenas.includes(i));
      if (clase) b.classList.add(clase);
    });
    if (botonNinguna) {
      botonNinguna.disabled = true;
      const clase = claseCorreccion(tocadas.length === 0, buenas.length === 0);
      if (clase) botonNinguna.classList.add(clase);
    }
    if (comprobar) comprobar.hidden = true;
    const acierto = conjuntoIgual(tocadas, buenas);
    const respuesta = tocadas.length ? tocadas.map(i => piezas[i]).join(' ') : textoNinguna;
    fin(respuestaDe(acierto, aplicar(explicacion, tocadas), espera, aplicar(idError, tocadas), respuesta));
  };

  botones.forEach((b, i) => b.addEventListener('click', () => {
    if (api.respondido()) return;
    if (!multiple) return responder([i]);
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  }));
  botonNinguna?.addEventListener('click', () => responder([]));
  comprobar?.addEventListener('click', () => responder(botones.flatMap((b, i) => (b.getAttribute('aria-pressed') === 'true' ? [i] : []))));
}

// --- Escribir -----------------------------------------------------------------------

/** Lo tecleado, listo para comparar: sin espacios de sobra y en NFC («é» escrita de dos maneras es la misma). */
export const normalizarEscrito = texto => String(texto ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');

// Solo la tilde (aguda o, por error de tecla, grave): la ñ y la diéresis son otra letra, no una tilde.
const sinTildes = texto => texto.normalize('NFD').replace(/[̀́]/g, '').normalize('NFC');
const cuantasTildes = texto => (texto.normalize('NFD').match(/[̀́]/g) ?? []).length;

/**
 * Corrige lo que ha tecleado el alumno. Acierta si es **exactamente** `buena` o una de `validas`
 * (cuentan las mayúsculas y las tildes; no, los espacios de sobra). Devuelve { acierto, error }:
 * `error` es null al acertar y cuando la falta no es ninguna de estas:
 *
 *   sin-cambiar       ha dejado la palabra `mala`
 *   solo-falta-tilde  es una buena sin su tilde (matematicas)
 *   tilde-de-mas      es una buena con una tilde que no lleva (exámen) o que va en otra letra (matématicas)
 *   solo-mayuscula    es una buena salvo por las mayúsculas
 */
export function compararEscrito(escrito, { buena, validas = [], mala = null }) {
  const puesto = normalizarEscrito(escrito);
  const buenas = [buena, ...validas].map(normalizarEscrito);
  if (buenas.includes(puesto)) return { acierto: true, error: null };
  if (mala !== null && puesto === normalizarEscrito(mala)) return { acierto: false, error: 'sin-cambiar' };
  const mismas = buenas.filter(b => sinTildes(b) === sinTildes(puesto));
  if (mismas.length) {
    const falta = mismas.some(b => cuantasTildes(puesto) < cuantasTildes(b));
    return { acierto: false, error: falta ? 'solo-falta-tilde' : 'tilde-de-mas' };
  }
  const minusculas = texto => texto.toLocaleLowerCase('es');
  if (buenas.some(b => minusculas(b) === minusculas(puesto))) return { acierto: false, error: 'solo-mayuscula' };
  return { acierto: false, error: null };
}

/**
 * El alumno teclea la palabra. Dos formas:
 *   con `mala`   la frase con esa palabra subrayada en rojo, para escribirla bien;
 *   sin `mala`   la frase con un hueco y, si hay `pista` (el infinitivo), entre paréntesis detrás.
 *
 *   montarEscribir(contenedor, api, { antes: 'Mañana ', mala: 'ba', despues: ' a llover.', buena: 'va',
 *     explicacion: '…', idError: 'b-por-v-en-ir' });
 *   montarEscribir(contenedor, api, { antes: 'Ayer ', despues: ' un montón.', pista: 'andar', buena: 'anduve',
 *     explicacion: escrito => '…', idError: escrito => (escrito === 'andé' ? 'forma-regularizada' : null) });
 *
 * `error`: si `idError` es una función, lo que devuelva para lo escrito (si no devuelve nada, el
 * de `compararEscrito`); si es un texto, manda el de `compararEscrito` y el texto queda para el
 * resto de faltas. Sin ninguno de los dos, «otra». A `idError` le llega lo escrito tal cual; a
 * `explicacion`, que es HTML, ya escapado. Vacío no se comprueba; Intro comprueba.
 * Al corregir, la buena se escribe en verde en la frase (si acertó con una de `validas`, la suya).
 */
export function montarEscribir(contenedor, api, { antes = '', mala = null, despues = '', pista = '', buena, validas = [], explicacion, idError, espera = 2800, instruccion, contexto, etiqueta }) {
  ponerEstilos();
  const { esc } = api;
  const orden = instruccion ?? (mala === null ? TXO.escribir_hueco : TXO.escribir);
  const sitio = mala === null
    ? '<span class="hueco hueco--corto" data-sitio>&nbsp;</span>'
    : `<span class="palabra-mala" data-sitio>${esc(mala)}</span>`;
  contenedor.innerHTML = `${cabecera({ etiqueta, contexto, instruccion: orden })}
    <p class="oracion">${esc(antes)}${sitio}${esc(despues)}${pista ? ` <span class="pista">(${esc(pista)})</span>` : ''}</p>
    <input type="text" class="campo-palabra" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(orden)}">
    <button type="button" class="comprobar" disabled>${esc(TXO.comprobar)}</button>`;
  const campo = contenedor.querySelector('.campo-palabra');
  const comprobar = contenedor.querySelector('.comprobar');

  const responder = () => {
    const escrito = normalizarEscrito(campo.value);
    if (api.respondido() || !escrito) return;
    const { acierto, error } = compararEscrito(escrito, { buena, validas, mala });
    campo.disabled = true;
    campo.classList.add(acierto ? 'campo-palabra--bien' : 'campo-palabra--mal');
    comprobar.hidden = true;
    const lugar = contenedor.querySelector('[data-sitio]');
    lugar.textContent = acierto ? escrito : buena;
    lugar.className = mala === null ? 'hueco hueco--corto hueco--bien' : 'palabra-buena';
    const tipo = typeof idError === 'function' ? (!acierto && idError(escrito)) || error : error ?? idError;
    api.responder(respuestaDe(acierto, aplicar(explicacion, esc(escrito)), espera, tipo || 'otra', escrito.slice(0, 40)));
  };

  campo.addEventListener('input', () => { comprobar.disabled = !normalizarEscrito(campo.value); });
  campo.addEventListener('keydown', ev => {
    // `isComposing`: el Intro que confirma una letra a medio componer (´ + a) no es el de enviar.
    if (ev.key !== 'Enter' || ev.isComposing) return;
    ev.preventDefault();
    responder();
  });
  comprobar.addEventListener('click', responder);
}

// --- Puntuar ------------------------------------------------------------------------

/** `palabra` con la primera letra en mayúscula, aunque vaya detrás de «, ¿ o ¡. Si empieza por una cifra, igual. */
export const conMayuscula = palabra => String(palabra).replace(/^([^\p{L}\p{N}]*)(\p{L})/u, (_, signos, letra) => signos + letra.toLocaleUpperCase('es'));

/**
 * Comprueba los datos de un ítem de `montarPuntuar` y devuelve su tipo, ',' o '.'. Lanza un error
 * si el alumno no podría acertarlo: dos tipos de signo en el mismo ítem, un signo que no es coma
 * ni punto, o un índice sin hueco (detrás de la última palabra no lo hay: su signo va pegado).
 * Úsalo en el test del bloque con todos los ítems.
 */
export function validarSignos({ palabras, signos = {}, tipo }) {
  const tipos = new Set(Object.values(signos));
  if (!tipos.size && tipo === undefined) throw new Error('montarPuntuar: sin signos que poner, el ítem tiene que decir su `tipo`');
  if (tipo !== undefined) tipos.add(tipo);
  if (tipos.size !== 1) throw new Error(`montarPuntuar: un ítem lleva un solo tipo de signo (${[...tipos].join(' ')})`);
  const [unico] = tipos;
  if (unico !== ',' && unico !== '.') throw new Error(`montarPuntuar: el signo tiene que ser una coma o un punto («${unico}»)`);
  for (const i of Object.keys(signos).map(Number)) {
    if (!Number.isInteger(i) || i < 0 || i >= palabras.length - 1) throw new Error(`montarPuntuar: no hay hueco detrás de la palabra ${i} (hay ${palabras.length})`);
  }
  return unico;
}

/**
 * Corrige los huecos `marcados` (índices) con los `signos` del ítem ({ índice: ',' | '.' }).
 * Acierta si coinciden exactamente. Devuelve { acierto, faltan, sobran, error }, con `error`
 * null al acertar o `falta-coma`, `sobra-coma`, `falta-y-sobra-coma` (o `-punto`). `tipo` solo
 * hace falta si `signos` está vacío.
 */
export function compararSignos(marcados, signos = {}, tipo = Object.values(signos)[0] ?? ',') {
  const puestos = [...new Set(marcados.map(Number))].sort((a, b) => a - b);
  const buenos = Object.keys(signos).map(Number).sort((a, b) => a - b);
  const faltan = buenos.filter(i => !puestos.includes(i));
  const sobran = puestos.filter(i => !buenos.includes(i));
  const acierto = conjuntoIgual(puestos, buenos);
  const que = [faltan.length ? 'falta' : '', sobran.length ? 'sobra' : ''].filter(Boolean).join('-y-');
  return { acierto, faltan, sobran, error: acierto ? null : `${que}-${tipo === '.' ? 'punto' : 'coma'}` };
}

/**
 * Un texto sin sus comas (o sin sus puntos): entre palabra y palabra hay un sitio que se toca
 * para poner o quitar el signo. `palabras`: el texto partido, sin los signos que hay que poner y
 * con los demás pegados a su palabra (también el punto final). `signos`: { índice: ',' } o
 * { índice: '.' }, detrás de qué palabras van; un ítem lleva un solo tipo. Si no falta ninguno,
 * `signos` es {} y hay que decir el `tipo`. Con puntos, la palabra siguiente sale en mayúscula
 * mientras el punto esté puesto (en `palabras` va en minúscula si no es un nombre propio).
 *
 *   montarPuntuar(contenedor, api, { palabras: ['Compra', 'pan', 'leche', 'y', 'huevos.'],
 *     signos: { 1: ',' }, explicacion: '…' });
 *   montarPuntuar(contenedor, api, { palabras: ['Llueve', 'mucho', 'no', 'salgas.'],
 *     signos: { 1: '.' }, explicacion: marcados => '…' });
 *
 * `error`: el de `idError` (texto, o función de los índices marcados); sin él, o si no devuelve
 * nada, el de `compararSignos`. `respuesta`: los índices marcados, con guiones («1-4»), o
 * «Ninguna». Al corregir: verde lo bien puesto, verde con borde de puntos lo que faltaba y rojo
 * tachado lo que sobraba.
 */
export function montarPuntuar(contenedor, api, { palabras, signos = {}, tipo: tipoDado, explicacion, idError, espera = 3500, instruccion, contexto, etiqueta }) {
  const tipo = validarSignos({ palabras, signos, tipo: tipoDado });
  ponerEstilos();
  const { esc } = api;
  const punto = tipo === '.';
  const nombreDelSitio = punto ? TXO.punto_tras : TXO.coma_tras;
  contenedor.innerHTML = `${cabecera({ etiqueta, contexto, instruccion: instruccion ?? (punto ? TXO.puntuar_punto : TXO.puntuar_coma) })}
    <p class="nota-puntuar">${esc(punto ? TXO.puntuar_punto_nota : TXO.puntuar_coma_nota)}</p>
    <div class="puntuar" role="group">${palabras.map((p, i) => `<span class="puntuar__grupo"><span class="puntuar__palabra">${esc(p)}</span>${
      i < palabras.length - 1 ? `<button type="button" class="puntuar__sitio" data-i="${i}" aria-pressed="false" aria-label="${esc(nombreDelSitio(p))}"></button>` : ''}</span>`).join('')}</div>
    <button type="button" class="comprobar">${esc(TXO.comprobar)}</button>`;
  const sitios = [...contenedor.querySelectorAll('.puntuar__sitio')];
  const textos = [...contenedor.querySelectorAll('.puntuar__palabra')];
  const comprobar = contenedor.querySelector('.comprobar');
  const marcado = boton => boton.getAttribute('aria-pressed') === 'true';
  /** Con puntos, la palabra de detrás del sitio `i` en mayúscula (o como venía). */
  const siguienteConMayuscula = (i, si) => { if (punto) textos[i + 1].textContent = si ? conMayuscula(palabras[i + 1]) : palabras[i + 1]; };

  sitios.forEach((boton, i) => boton.addEventListener('click', () => {
    if (api.respondido()) return;
    const puesto = !marcado(boton);
    boton.setAttribute('aria-pressed', String(puesto));
    boton.textContent = puesto ? tipo : '';
    siguienteConMayuscula(i, puesto);
  }));

  comprobar.addEventListener('click', () => {
    if (api.respondido()) return;
    const marcados = sitios.flatMap((b, i) => (marcado(b) ? [i] : []));
    const { acierto, error } = compararSignos(marcados, signos, tipo);
    sitios.forEach((b, i) => {
      const va = i in signos;
      b.disabled = true;
      b.textContent = va || marcado(b) ? tipo : '';
      const clase = claseCorreccion(marcado(b), va);
      if (clase) b.classList.add(clase);
      siguienteConMayuscula(i, va);
    });
    comprobar.hidden = true;
    api.responder(respuestaDe(acierto, aplicar(explicacion, marcados), espera,
      (!acierto && aplicar(idError, marcados)) || error, marcados.length ? marcados.join('-') : TXO.ninguna));
  });
}

// --- Varios huecos --------------------------------------------------------------------

/** La palabra (o frase) con lo que hay en cada hueco: palabraConHuecos(['', 'i', 'ir'], ['b', 'v']) → «bivir». */
export const palabraConHuecos = (partes, puestas) => partes.map((parte, i) => parte + (i < partes.length - 1 ? puestas[i] : '')).join('');

/**
 * Corrige varios huecos: `puestas[i]` es lo que hay en el hueco i. Acierta si todos coinciden con
 * su `buena`. Devuelve { acierto, fallos, error }: `fallos`, los índices mal puestos, y `error`,
 * null al acertar, `hueco-1`, `hueco-2`… si falla uno solo o `varios-huecos` si fallan más.
 */
export function compararHuecos(puestas, huecos) {
  const fallos = huecos.flatMap((h, i) => (puestas[i] === h.buena ? [] : [i]));
  const error = !fallos.length ? null : fallos.length === 1 ? `hueco-${fallos[0] + 1}` : 'varios-huecos';
  return { acierto: !fallos.length, fallos, error };
}

/**
 * Los trozos de texto y los huecos agrupados por palabras (se parte por los espacios), para que
 * un cambio de renglón no parta una palabra por un hueco: [[texto | { hueco }]].
 */
export function agruparHuecos(partes) {
  const palabras = [[]];
  partes.forEach((parte, i) => {
    if (i > 0) palabras.at(-1).push({ hueco: i - 1 });
    parte.split(' ').forEach((trozo, j) => {
      if (j > 0) palabras.push([]);
      if (trozo) palabras.at(-1).push(trozo);
    });
  });
  return palabras.filter(p => p.length);
}

/**
 * Una palabra o una frase con varios huecos a la vez, cada uno con sus botones debajo. Al tocar
 * uno, se escribe en su hueco (y se puede cambiar); «Comprobar» se activa con todos rellenos y
 * acierta solo si todos están bien. `partes`: los trozos de texto entre los huecos (uno más que
 * huecos; '' si la palabra empieza o acaba en hueco). `huecos`: [{ opciones, buena }].
 *
 *   montarHuecos(contenedor, api, { partes: ['', 'i', 'ir'],
 *     huecos: [{ opciones: ['b', 'v'], buena: 'v' }, { opciones: ['b', 'v'], buena: 'v' }], explicacion: '…' });
 *
 * Las `opciones` van en el orden dado (b / v, siempre igual). `explicacion` e `idError` reciben
 * la lista de lo puesto. `error`: el de `idError`; sin él, o si no devuelve nada, el de
 * `compararHuecos`. `respuesta`: la palabra tal como la dejó el alumno. Al corregir, los botones
 * se van y cada hueco queda en verde, o en rojo tachado con la buena al lado.
 */
export function montarHuecos(contenedor, api, { partes, huecos, explicacion, idError, espera = 3200, instruccion = TXO.huecos, contexto, etiqueta }) {
  if (partes.length !== huecos.length + 1) throw new Error(`montarHuecos: tiene que haber un trozo más que huecos (${partes.length} y ${huecos.length})`);
  ponerEstilos();
  const { esc } = api;
  const htmlHueco = i => `<span class="huecos__hueco" role="group" aria-label="${esc(TXO.hueco_n(i + 1))}"><span class="huecos__letra" data-letra="${i}">&nbsp;</span><span class="huecos__opciones">${
    huecos[i].opciones.map((o, k) => `<button type="button" data-hueco="${i}" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}</span></span>`;
  contenedor.innerHTML = `${cabecera({ etiqueta, contexto, instruccion })}
    <div class="huecos">${agruparHuecos(partes).map(palabra => `<span class="huecos__palabra">${
      palabra.map(x => (typeof x === 'string' ? esc(x) : htmlHueco(x.hueco))).join('')}</span>`).join(' ')}</div>
    <button type="button" class="comprobar" disabled>${esc(TXO.comprobar)}</button>`;
  const caja = contenedor.querySelector('.huecos');
  const comprobar = contenedor.querySelector('.comprobar');
  const botones = [...caja.querySelectorAll('button')];
  const letras = huecos.map((_, i) => caja.querySelector(`[data-letra="${i}"]`));
  const puestas = huecos.map(() => null);

  botones.forEach(boton => boton.addEventListener('click', () => {
    if (api.respondido()) return;
    const i = Number(boton.dataset.hueco);
    puestas[i] = huecos[i].opciones[Number(boton.dataset.k)];
    letras[i].textContent = puestas[i];
    letras[i].classList.add('huecos__letra--llena');
    for (const b of botones) if (b.dataset.hueco === boton.dataset.hueco) b.setAttribute('aria-pressed', String(b === boton));
    comprobar.disabled = puestas.includes(null);
  }));

  comprobar.addEventListener('click', () => {
    if (api.respondido() || puestas.includes(null)) return;
    const { acierto, fallos, error } = compararHuecos(puestas, huecos);
    botones.forEach(b => { b.disabled = true; });
    huecos.forEach((h, i) => {
      letras[i].classList.remove('huecos__letra--llena');
      letras[i].innerHTML = `${fallos.includes(i) ? `<span class="mal">${esc(puestas[i])}</span>` : ''}<span class="bien">${esc(h.buena)}</span>`;
    });
    caja.classList.add('huecos--corregido');
    comprobar.hidden = true;
    api.responder(respuestaDe(acierto, aplicar(explicacion, [...puestas]), espera,
      (!acierto && aplicar(idError, [...puestas])) || error, palabraConHuecos(partes, puestas)));
  });
}

// --- Esqueletos -------------------------------------------------------------------------

/**
 * Un ejercicio válido para la base que todavía no existe: lo usan los esqueletos de los bloques
 * (tareas 134 y 245) hasta que su tarea (135-139, 246-249) escriba el de verdad en su sitio. Los
 * de la 245 ponen encima su `nombre` y su `detalle`. El de verdad lleva `explicacion` («No lo
 * sé») en vez de este `sinAyuda`, que solo está porque tests/practicas-no-lo-se.test.js pide uno de los dos.
 */
export const enConstruccion = tarea => ({
  nombre: { es: 'En construcción', en: 'Under construction' },
  detalle: { es: `Lo escribe la tarea ${tarea} del reparto`, en: `Written by task ${tarea} of the plan` },
  sinAyuda: `Esqueleto en construcción: la explicación la escribe la tarea ${tarea}.`,
  generar: () => ({ n: 0 }),
  montar(contenedor) {
    contenedor.innerHTML = `<p class="instruccion">Este ejercicio todavía no está: lo escribe la tarea ${tarea} del reparto.</p>`;
  },
});

// --- Dos pasos ----------------------------------------------------------------------

/**
 * Primero `paso1` (las opciones de `montarTocar`) y, si se acierta, `paso2` (las de
 * `montarElegir`) debajo. Si el primero falla, el ítem termina ahí con su explicación; si
 * acierta, su `explicacion` (si la hay) queda escrita encima del segundo, y la del segundo es
 * la del ítem. El patrón de la unidad 3; lo usa «La sílaba tónica» (ortografia-tildes, 1).
 *
 *   montarDosPasos(contenedor, api, { etiqueta, paso1: { piezas, buenas, … }, paso2: { opciones, buena, … } });
 */
export function montarDosPasos(contenedor, api, { paso1, paso2, etiqueta }) {
  ponerEstilos();
  contenedor.innerHTML = '<div class="paso paso--1"></div><div class="paso paso--2"></div>';
  const [caja1, caja2] = contenedor.querySelectorAll('.paso');
  construirTocar(caja1, api, { etiqueta, ...paso1 }, r => {
    if (!r.acierto) return api.responder(r);
    if (r.html) caja1.insertAdjacentHTML('beforeend', `<p class="paso-hecho">${r.html}</p>`);
    construirElegir(caja2, api, paso2, r2 => api.responder(r2));
  });
}
