// Práctica de 2.º «Tablas de frecuencias» (ficha 47 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-frecuencias.test.js`.
// Todos los ejercicios: un número (o fracción, o porcentaje) en un campo de texto, un campo por ítem.

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, generar2, clave2, generar3, clave3, generar4, clave4, leerRespuesta, evaluar,
} from './logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica, feedback,
} from './textos.js';
import * as E from '../_comun/estadistica.js';

const unidadDe = it => {
  if (it.ej === 1 && it.pide === 'porcentaje') return '%';
  if (it.ej === 3 && it.tipo === 'marca') return E.contexto(it.ctx).unidad;
  if (it.ej === 4 && it.col === 'pct') return '%';
  return '';
};

const montar = enunciado => (contenedor, it, api) => {
  const { tt, idioma } = api;
  const unidad = unidadDe(it);
  contenedor.innerHTML = `${enunciado(it, idioma)}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.tu_respuesta))}">${unidad ? `<span class="unidad">${api.esc(unidad)}</span>` : ''}</div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const r = leerRespuesta(it, c.value, idioma);
    aviso.textContent = !r.ok && !r.vacio ? (r.mensaje ? tt(r.mensaje) : tt(TX.comunes.aviso)) : '';
    boton.disabled = !r.ok || api.respondido();
  };
  const comprobar = () => {
    const r = leerRespuesta(it, c.value, idioma);
    if (api.respondido() || !r.ok) return;
    c.disabled = true; boton.hidden = true;
    const { acierto, error } = evaluar(it, c.value, idioma);
    const suya = c.value.trim();
    api.responder({
      acierto,
      html: textos => (acierto ? explica(it, textos) : feedback(api.esc(suya), explica(it, textos), textos, error)),
      espera: 2800,
      ...(acierto ? {} : { error, respuesta: suya }),
    });
  };
  c.addEventListener('input', actualizar);
  c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) c.focus({ preventScroll: true });
};

const defs = [
  [generar1, clave1, 'ej1', enunciado1], [generar2, clave2, 'ej2', enunciado2],
  [generar3, clave3, 'ej3', enunciado3], [generar4, clave4, 'ej4', enunciado4],
];

arrancar({
  slug: '2e-frecuencias',
  ejercicios: defs.map(([generar, clave, ej, enunciado], i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    generar, clave,
    explicacion: explica,
    enunciado: (it, { idioma }) => enunciado(it, idioma),
    montar: montar(enunciado),
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
