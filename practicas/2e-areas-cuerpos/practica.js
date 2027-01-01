// Práctica de 2.º «Áreas de cuerpos» (ficha 43 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-areas-cuerpos.test.js`.
// Todos los ejercicios: un número con su unidad (opcional) en un campo de texto.

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, generar2, clave2, generar3, clave3, generar4, clave4, generar5, clave5, leerRespuesta, evaluar,
} from './logica.js';
import {
  TX, figuraHtml, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5, explica, feedback,
} from './textos.js';

const montar = enunciado => (contenedor, it, api) => {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}${figuraHtml(it, idioma)}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.tu_respuesta))}"><span class="unidad">cm${it.ej === 5 ? '' : '²'}</span></div>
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
  [generar1, clave1, 'ej1', enunciado1], [generar2, clave2, 'ej2', enunciado2], [generar3, clave3, 'ej3', enunciado3],
  [generar4, clave4, 'ej4', enunciado4], [generar5, clave5, 'ej5', enunciado5],
];

arrancar({
  slug: '2e-areas-cuerpos',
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
