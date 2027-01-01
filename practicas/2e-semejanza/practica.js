// Práctica de 2.º «Semejanza y Tales» (ficha 41 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-semejanza.test.js`.
// Cada ejercicio pide un solo número; el 1 y las razones del 5 no llevan unidad.

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4, unidadRespuesta4,
  generar5, clave5, error5, unidadRespuesta5, leerRespuesta,
} from './logica.js';
import { TX, figura, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, enunciado5, explica5, feedback } from './textos.js';

const NBSP = ' ';
const unidadU = it => it.unidad;

const montarMedida = (enunciado, explica, errorDe, unidadDe, conFigura) => (contenedor, it, api) => {
  const { tt, idioma } = api;
  const unidad = unidadDe(it), cuadrada = unidad.endsWith('²'), base = unidad.replace(/²$/, '') || null;
  const fig = conFigura ? figura(it, idioma) : null;
  const figHtml = fig ? `<div class="figura-plano">${fig.svg}</div>` : '';
  const sufijo = unidad ? `<span class="unidad">${api.esc(unidad)}</span>` : '';
  contenedor.innerHTML = `${enunciado(it, idioma)}${figHtml}
    <div class="respuesta-casillas"><label for="campo">${tt({ es: 'Resultado', en: 'Result' })} =</label><input type="text" class="campo-casilla campo-medida" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">${sufijo}</div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const leer = () => leerRespuesta(c.value, base, cuadrada);
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const r = leer();
    c.classList.toggle('campo-numero--malo', !vacio && !r.ok);
    aviso.textContent = !vacio && !r.ok ? tt(TX.comunes.aviso) : '';
    boton.disabled = !r.ok || api.respondido();
  };
  const comprobar = () => {
    const r = leer();
    if (api.respondido() || !r.ok) return;
    c.disabled = true; boton.hidden = true;
    const error = errorDe(it, r);
    const numero = base
      ? c.value.trim().replace(new RegExp(`\\s*${base}\\s*(?:²|\\^2|2)?\\s*$`, 'i'), '')
      : c.value.trim();
    const suya = unidad ? `${numero}${NBSP}${unidad}` : numero;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica(it, textos) : feedback(api.esc(suya), explica(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  c.addEventListener('input', actualizar);
  c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) c.focus({ preventScroll: true });
};

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);
const sinUnidad = () => '';
const conFig5 = it => it.tipo.startsWith('razon');

arrancar({
  slug: '2e-semejanza',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarMedida(enunciado1, explica1, error1, sinUnidad, true) },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarMedida(enunciado2, explica2, error2, unidadU, true) },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarMedida(enunciado3, explica3, error3, unidadU, true) },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: (c, it, api) => montarMedida(enunciado4, explica4, error4, unidadRespuesta4, true)(c, it, api) },
    { generar: generar5, clave: clave5, ej: 'ej5', explicacion: explica5, enunciado: enunciadoDe(enunciado5), montar: (c, it, api) => montarMedida(enunciado5, explica5, error5, unidadRespuesta5, conFig5(it))(c, it, api) },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
