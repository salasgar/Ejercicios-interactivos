// Práctica «Caza el error» de la unidad 4 (PU2, tarea 107): la interfaz. La lógica pura está en
// logica.js, los textos en textos.js y los nombres de los errores en `ERRORES_TIPICOS` (fracciones.js).

import { arrancar } from '../_comun/base.js';
import { elecciones, campoNumero } from '../_comun/piezas.js';
import { ERRORES_TIPICOS, fraccion, aTexto } from '../_comun/fracciones.js';
import { TX, explicaBienMal, explicaLinea, explicaArregla, regla, explicacionColumnas, enunciadoColumnas, columnasDe, explicacionElige, explicaElige } from './textos.js';
import { columnasPulsables, columnasFijas, LO_CORRECTO, reglaEnNegrita } from '../_comun/procedimiento.js';

const NO_SE_HACERLO = { es: 'No sé hacerlo', en: 'I don’t know how' };
import { campoFraccion } from './campo.js';
import {
  ex, generarBienMal, generarColumnas, LETRAS, generarArregla, corregirArregla, claveItem, generarElige,
  PLANTILLA_POR_ID, COMPARACION_POR_ID, porqueComparacion, relacionBuena,
} from './logica.js';

const REL = { '<': '&lt;', '>': '&gt;', '=': '=' };
const nombreError = (id, tt) => tt(ERRORES_TIPICOS[id].nombre);
/** El nombre del error como frase («Ha dividido solo el numerador.»), sin «Se llama:» delante (JL, 22-11). */
const frase = (id, tt) => `${nombreError(id, tt)}.`;
/** La regla de la operación, en negrita. */
const reglaRota = (item, tt) => reglaEnNegrita(tt(regla(item.plantilla)));
/** La igualdad (o la comparación) en línea: `izq rel der`; `malo` ('rel' o 'der') va en rojo (JL, 16-12-2026). */
const rojo = (html, si) => (si ? `<span class="trozo-mal">${html}</span>` : html);
const cuenta = (izq, rel, der, malo = null) => `<span class="cuenta-frac">${ex(izq)} ${rojo(REL[rel], malo === 'rel')} ${rojo(ex(der), malo === 'der')}</span>`;
const esComparacion = item => Boolean(COMPARACION_POR_ID[item.plantilla]);
/** Lo que está mal de una igualdad falsa: el resultado; en una comparación falsa, el signo. */
const malo = item => (item.verdadera ? null : esComparacion(item) ? 'rel' : 'der');

/** Por qué está mal, con los números del ítem (la explicación de la plantilla o la de la comparación). */
const porque = item => (esComparacion(item) ? porqueComparacion(item.plantilla, item.params) : PLANTILLA_POR_ID[item.plantilla].porque(item.params));

/** Lo que se ve tras responder en el ejercicio 1. */
function explicacionBienMal(item, { tt }) {
  if (item.verdadera) return `${tt(TX.es_verdadera)} ${cuenta(item.izq, item.rel, item.der)}`;
  const bien = esComparacion(item)
    ? `${tt(TX.verdadera_cmp)} ${cuenta(item.izq, relacionBuena(item.params), item.der)}`
    : `${tt(LO_CORRECTO)} ${cuenta(item.izq, '=', aTexto(PLANTILLA_POR_ID[item.plantilla].bien(item.params)))}`;
  return `${tt(TX.es_falsa)} ${cuenta(item.izq, item.rel, item.der, malo(item))}<br>${frase(item.error, tt)}${reglaRota(item, tt)}${tt(porque(item))}<br>${bien}`;
}

const enunciadoBienMal = (item, { tt }) =>
  `<p class="instruccion">${tt(esComparacion(item) ? TX.instruccion.bienmal_cmp : TX.instruccion.bienmal)}</p><p class="igualdad">${cuenta(item.izq, item.rel, item.der)}</p>`;

function montarBienMal(contenedor, item, api) {
  const { tt } = api;
  contenedor.innerHTML = enunciadoBienMal(item, api);
  /** Al responder, lo que está mal de la igualdad de arriba, en rojo (JL, 16-12-2026). */
  const marcarMalo = () => {
    const igualdad = contenedor.querySelector('.igualdad');
    if (igualdad && malo(item)) igualdad.innerHTML = cuenta(item.izq, item.rel, item.der, malo(item));
  };
  const primera = elecciones(contenedor, {
    clase: 'si-no',
    opciones: [{ valor: 'verdadera', html: tt(TX.verdadera) }, { valor: 'falsa', html: tt(TX.falsa) }],
    alElegir(valor) {
      if (api.respondido()) return;
      if (item.verdadera || valor === 'verdadera') {
        // Verdadera y lo es (acierto), verdadera y no lo es, o falsa cuando era verdadera.
        const acierto = item.verdadera && valor === 'verdadera';
        primera.marcar([item.verdadera ? 'verdadera' : 'falsa'], valor);
        marcarMalo();
        api.responder({
          acierto, html: textos => explicacionBienMal(item, textos), espera: 3600,
          ...(acierto ? {} : { error: item.verdadera ? 've-un-error-donde-no-lo-hay' : item.error, respuesta: tt(TX[valor]) }),
        });
        return;
      }
      // Falsa y lo es: falta el nombre del error.
      primera.marcar(['falsa'], 'falsa');
      contenedor.insertAdjacentHTML('beforeend', `<p class="instruccion instruccion--siguiente">${tt(TX.instruccion.nombre)}</p>`);
      const nombres = elecciones(contenedor, {
        clase: 'elecciones nombres',
        opciones: item.opciones.map(id => ({ valor: id, html: nombreError(id, tt) })),
        alElegir(id) {
          if (api.respondido()) return;
          nombres.marcar([item.solucion], id);
          marcarMalo();
          api.responder({
            acierto: id === item.solucion, html: textos => explicacionBienMal(item, textos), espera: 3600,
            error: item.error, respuesta: id,
          });
        },
      });
    },
  });
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

/** Lo marcado en las columnas, para el registro del profesor: «A:2 B:- C:1». */
const marcasEnTexto = marcas => marcas.map((m, j) => `${LETRAS[j]}:${m ?? '-'}`).join(' ');

const enunciadoLinea = (item, { tt }) => `<p class="instruccion">${tt(TX.instruccion.linea)}</p>${columnasFijas(enunciadoColumnas(item), columnasDe(item))}`;

/** Una sola llamada a `api.responder`: el primer fallo termina el ítem con la explicación de todas las columnas. */
function montarLinea(contenedor, item, api) {
  const { tt } = api;
  contenedor.innerHTML = `<p class="instruccion">${tt(TX.instruccion.linea)}</p>`;
  const html = textos => explicacionColumnas(item, textos);
  const columnas = columnasPulsables(contenedor, {
    enunciadoHtml: enunciadoColumnas(item),
    columnas: columnasDe(item),
    textoComprobar: tt(TX.comprobar),
    alComprobar(marcas) {
      if (api.respondido()) return;
      columnas.corregir(item.solucion, { bien: tt(TX.col_bien), mal: tt(TX.col_mal) });
      const fallo = marcas.findIndex((m, j) => m !== item.solucion[j]);
      if (fallo >= 0) {
        const col = item.columnas[fallo];
        api.responder({ acierto: false, html, espera: 'boton', error: col.error ?? 've-un-error-donde-no-lo-hay', respuesta: marcasEnTexto(marcas) });
        return;
      }
      preguntar(0);
    },
  });

  function preguntar(k) {
    if (api.respondido()) return;
    if (k === item.preguntas.length) { api.responder({ acierto: true, html, espera: 'boton' }); return; }
    const q = item.preguntas[k];
    contenedor.insertAdjacentHTML('beforeend', `<p class="instruccion instruccion--siguiente">${tt(TX.pregunta_col)(LETRAS[q.col])}</p>`);
    const nombres = elecciones(contenedor, {
      clase: 'elecciones nombres',
      opciones: q.opciones.map(id => ({ valor: id, html: nombreError(id, tt) })),
      alElegir(id) {
        if (api.respondido()) return;
        nombres.marcar([q.solucion], id);
        if (id !== q.solucion) { api.responder({ acierto: false, html, espera: 'boton', error: q.solucion, respuesta: id }); return; }
        preguntar(k + 1);
      },
    });
    nombres.elemento.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

function explicacionArregla(item, resultado, escrito, { tt }) {
  const plantilla = PLANTILLA_POR_ID[item.plantilla];
  const bien = aTexto(fraccion(item.bien.num, item.bien.den));
  const tuyo = escrito ? `${tt(TX.tu_resultado)} ${ex(aTexto(escrito))}. ` : '';
  const cabecera = resultado.error === 'sin-simplificar'
    ? `${tuyo}${tt(TX.es_irreducible)} ${cuenta(item.izq, '=', bien)}`
    : `${tuyo}${resultado.error === 'repite-el-error' ? `${tt(TX.repite)} ` : ''}${tt(LO_CORRECTO)} ${cuenta(item.izq, '=', bien)}`;
  return `${cabecera}<br>${frase(item.error, tt)}${reglaRota(item, tt)}${tt(plantilla.porque(item.params))}`;
}

const enunciadoArregla = (item, { tt }) =>
  `<p class="instruccion">${tt(item.natural ? TX.instruccion.arregla_nat : TX.instruccion.arregla)}</p><p class="igualdad">${cuenta(item.izq, '=', item.der)}</p>`;

function montarArregla(contenedor, item, api) {
  const { tt } = api;
  contenedor.innerHTML = `
    <p class="instruccion">${tt(item.natural ? TX.instruccion.arregla_nat : TX.instruccion.arregla)}</p>
    <p class="igualdad">${cuenta(item.izq, '=', item.der)}</p>
    <p class="igualdad igualdad--campo"><span class="cuenta-frac">${ex(item.izq)} =</span> <span id="campo"></span></p>
    <button type="button" class="comprobar" id="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('#comprobar');
  const sitio = contenedor.querySelector('#campo');
  const actualizar = v => { boton.disabled = v === null; };
  const campo = item.natural
    ? (() => {
        const c = campoNumero(sitio, { nombre: tt(TX.nombre_resultado), cifras: 4, idioma: api.idioma, boton, alEnviar: () => comprobar() });
        return { valor: () => (c.valor() === null ? null : fraccion(c.valor(), 1)), bloquear: c.bloquear, elemento: c.elemento };
      })()
    : campoFraccion(sitio, { arriba: tt(TX.nombre_arriba), abajo: tt(TX.nombre_abajo), alCambiar: actualizar, alEnviar: () => comprobar() });
  if (!item.natural) actualizar(campo.valor());

  function comprobar() {
    const escrito = campo.valor();
    if (api.respondido() || escrito === null) return;
    const resultado = corregirArregla(item, escrito);
    campo.bloquear();
    boton.hidden = true;
    campo.elemento.classList.add(resultado.acierto ? 'respuesta--bien' : 'respuesta--mal');
    api.responder({
      acierto: resultado.acierto, html: textos => explicacionArregla(item, resultado, resultado.acierto ? null : escrito, textos), espera: 3200,
      ...(resultado.acierto ? {} : { error: resultado.error, respuesta: aTexto(escrito) }),
    });
  }
  boton.addEventListener('click', comprobar);
}

// ─── Ejercicio 4: elige el resultado (JL, 16-12-2026) ─────────────────────────────────────────────────────────

const enunciadoElige = (item, { tt }) =>
  `<p class="instruccion">${tt(item.familia === 'simplificar' ? TX.instruccion.elige_simplificar : TX.instruccion.elige)}</p><p class="igualdad"><span class="cuenta-frac">${ex(item.enunciado)} = ?</span></p>`;

function montarElige(contenedor, item, api) {
  contenedor.innerHTML = enunciadoElige(item, api);
  const botones = elecciones(contenedor, {
    clase: 'elecciones resultados',
    opciones: item.opciones.map(o => ({ valor: o.texto, html: `<span class="cuenta-frac">${ex(o.texto)}</span>` })),
    alElegir(valor) {
      if (api.respondido()) return;
      botones.marcar([item.solucion], valor);
      const acierto = valor === item.solucion;
      const error = item.opciones.find(o => o.texto === valor)?.error;
      api.responder({
        acierto, html: textos => explicacionElige(item, valor, textos), espera: 3600,
        ...(acierto ? {} : { error, respuesta: valor }),
      });
    },
  });
}

// Los ejercicios 1-3 están ocultos desde el 16-12-2026 (`ocultos` en el catálogo; JL: «es mejor preguntar directamente
// las operaciones» con un tipo test cuyos distractores sean los errores típicos). Siguen aquí por las tareas que los
// lleven; el 4 los sustituye.
arrancar({
  slug: 'errores4',
  ejercicios: [
    { nombre: TX.nombre.bienmal, detalle: TX.detalle.bienmal, introduccion: TX.introduccion.bienmal, generar: generarBienMal, clave: claveItem, montar: montarBienMal, enunciado: enunciadoBienMal, explicacion: explicaBienMal },
    { nombre: TX.nombre.linea, detalle: TX.detalle.linea, introduccion: TX.introduccion.linea, generar: generarColumnas, clave: claveItem, montar: montarLinea, enunciado: enunciadoLinea, explicacion: explicaLinea },
    { nombre: TX.nombre.arregla, detalle: TX.detalle.arregla, introduccion: TX.introduccion.arregla, generar: generarArregla, clave: claveItem, montar: montarArregla, enunciado: enunciadoArregla, explicacion: explicaArregla, noLoSe: NO_SE_HACERLO },
    { nombre: TX.nombre.elige, detalle: TX.detalle.elige, introduccion: TX.introduccion.elige, generar: generarElige, clave: claveItem, montar: montarElige, enunciado: enunciadoElige, explicacion: explicaElige },
  ],
});
