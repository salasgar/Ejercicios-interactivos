// PRÁCTICA «Unidades de superficie» (unidad 8, sesión 5; PU2, tarea 260): ¿por cuánto se multiplica?, cambia de unidad,
// la hectárea y ¿cuál es mayor? Ficheros: logica.js (puro), textos.js, practica.js (interfaz), estilos.css.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { aTexto, cantidad, UNIDADES_MEDIDA } from '../_comun/proporcion.js';
import {
  generarRazon, claveRazon, errorRazon, OPCIONES_RAZON, generarCambioUnidad, claveCambio, errorCambio, generarHectarea, claveHectarea, errorHectarea,
  generarComparar, claveComparar, errorComparar, SIGNOS, leerMedida, esOtraUnidad,
} from './logica.js';
import {
  TX, NO_SE_HACERLO, NOMBRE_ERROR, quePaso, enunciadoRazon, enunciadoCambio, enunciadoHectarea, enunciadoComparar, textoComparar, recuerdoHa,
  explicaRazon, explicaCambio, explicaHectarea, explicaComparar, signoHtml,
} from './textos.js';

const instr = s => `<p class="instruccion">${s}</p>`;
const AVISO = {
  es: u => `Es la misma cantidad; escríbela en ${UNIDADES_MEDIDA[u].nombre.es[1]}.`,
  en: u => `That is the same amount; write it in ${UNIDADES_MEDIDA[u].nombre.en[1]}.`,
};

function feedbackError(error, item, { idioma }, explicacion) {
  const nombre = NOMBRE_ERROR[error] ?? NOMBRE_ERROR['otra-respuesta'];
  const que = error === 'otra-respuesta' ? '' : `<p>${quePaso(error, item, idioma)}</p>`;
  return `<p><strong>${nombre[idioma]}.</strong></p>${que}${explicacion(item, { idioma })}`;
}

function montarCampo(contenedor, item, api, { enun, extra = '', explicacion, corregir }) {
  contenedor.innerHTML = `${enun}${extra}
    <p class="respuesta-linea"><input type="text" class="campo-numero campo-reparto" id="c0" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(item.a)}"> <label class="etiqueta-campo" for="c0">${item.a}</label></p>
    <p class="aviso-unidad" id="aviso-unidad" role="status" hidden></p>
    <button type="button" class="comprobar" id="comprobar" disabled>${api.t.comprobar}</button>`;
  const caja = contenedor.querySelector('#c0'), boton = contenedor.querySelector('#comprobar'), aviso = contenedor.querySelector('#aviso-unidad');
  const valida = () => leerMedida(caja.value, item.a, api.idioma) !== null;
  const actualizar = () => {
    const malo = caja.value.trim() !== '' && !valida();
    caja.classList.toggle('campo-numero--malo', malo);
    caja.setAttribute('aria-invalid', String(malo));
    boton.disabled = !valida() || api.respondido();
    aviso.hidden = true;
  };
  const comprobar = () => {
    if (api.respondido() || !valida()) return;
    if (esOtraUnidad(leerMedida(caja.value, item.a, api.idioma), item.res, item.a)) {
      aviso.textContent = AVISO[api.idioma](item.a);
      aviso.hidden = false;
      return;
    }
    caja.disabled = true;
    boton.hidden = true;
    const error = corregir(caja.value);
    caja.classList.add(error === null ? 'campo-reparto--bien' : 'campo-reparto--mal');
    api.responder({
      acierto: error === null, error: error ?? undefined, respuesta: caja.value.trim(), espera: error === null ? 2500 : 'boton',
      html: textos => (error === null ? explicacion(item, textos) : feedbackError(error, item, textos, explicacion)),
    });
  };
  caja.addEventListener('input', actualizar);
  caja.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); } });
  boton.addEventListener('click', comprobar);
  actualizar();
}

const enun = f => (item, { idioma }) => f(item, idioma);
const parrafo = f => (item, { idioma }) => instr(f(item, idioma));

const enunciado1 = enun(enunciadoRazon);
function montar1(contenedor, item, api) {
  contenedor.innerHTML = `${enunciado1(item, api)}<div id="respuesta"></div>`;
  const botones = elecciones(contenedor.querySelector('#respuesta'), {
    opciones: OPCIONES_RAZON.map(v => ({ valor: v, html: `<span class="cuenta">${aTexto(cantidad(v, null), api.idioma)}</span>` })),
    alElegir(valor) {
      if (api.respondido()) return;
      const error = errorRazon(item, valor);
      botones.marcar([item.buena], valor);
      api.responder({
        acierto: error === null, error: error ?? undefined, respuesta: String(valor), espera: error === null ? 2500 : 'boton',
        html: textos => (error === null ? explicaRazon(item, textos) : feedbackError(error, item, textos, explicaRazon)),
      });
    },
  });
}

const enunciado2 = parrafo(enunciadoCambio);
const montar2 = (contenedor, item, api) => montarCampo(contenedor, item, api, {
  enun: enunciado2(item, api), extra: instr(api.tt(TX.ej2.instruccion)), explicacion: explicaCambio, corregir: texto => errorCambio(item, texto, api.idioma),
});

const enunciado3 = (item, { idioma }) => `${instr(enunciadoHectarea(item, idioma))}${instr(recuerdoHa(idioma))}`;
const montar3 = (contenedor, item, api) => montarCampo(contenedor, item, api, {
  enun: enunciado3(item, api), extra: instr(api.tt(TX.ej3.instruccion)), explicacion: explicaHectarea, corregir: texto => errorHectarea(item, texto, api.idioma),
});

const enunciado4 = parrafo(enunciadoComparar);
function montar4(contenedor, item, api) {
  contenedor.innerHTML = `${enunciado4(item, api)}<p class="comparar-linea"><span class="cuenta">${textoComparar(item, api.idioma).replace('…', '▢')}</span></p><div id="respuesta"></div>`;
  const botones = elecciones(contenedor.querySelector('#respuesta'), {
    opciones: SIGNOS.map(s => ({ valor: s, html: `<span class="cuenta">${signoHtml(s)}</span>` })),
    clase: 'elecciones elecciones--3',
    alElegir(valor) {
      if (api.respondido()) return;
      const error = errorComparar(item, valor);
      botones.marcar([item.relacion], valor);
      api.responder({
        acierto: error === null, error: error ?? undefined, respuesta: valor, espera: 'boton',
        html: textos => (error === null ? explicaComparar(item, textos) : feedbackError(error, item, textos, explicaComparar)),
      });
    },
  });
}

const ejercicio = (tx, generar, clave, montar, enunciado, explicacion, noLoSe) => ({
  nombre: tx.nombre, detalle: tx.detalle, introduccion: tx.introduccion, generar: rng => generar(rng), clave, montar, enunciado,
  explicacion, ...(noLoSe ? { noLoSe: NO_SE_HACERLO } : {}),
});

arrancar({
  slug: 'unidades-superficie',
  ejercicios: [
    ejercicio(TX.ej1, generarRazon, claveRazon, montar1, enunciado1, explicaRazon, false),
    ejercicio(TX.ej2, generarCambioUnidad, claveCambio, montar2, enunciado2, explicaCambio, true),
    ejercicio(TX.ej3, generarHectarea, claveHectarea, montar3, enunciado3, explicaHectarea, true),
    ejercicio(TX.ej4, generarComparar, claveComparar, montar4, enunciado4, explicaComparar, false),
  ],
});
