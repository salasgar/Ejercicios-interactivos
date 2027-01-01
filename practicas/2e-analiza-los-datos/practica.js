// Práctica de 2.º «Analiza los datos» (ficha 50 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-analiza-los-datos.test.js`.
// El dato que falta (ej. 1) es un número en un campo de texto; todo lo demás es de elegir.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, generar2, clave2, generar3, clave3, generar4, clave4,
  esNumerico, leerRespuesta, evaluar, correctaDe, errorDe, etiqueta, opcionesDe,
} from './logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica, feedback } from './textos.js';

const montarNumero = (enunciado, contenedor, it, api) => {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.tu_respuesta))}"></div>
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

const montarElegir = (enunciado, contenedor, it, api) => {
  const { idioma } = api;
  contenedor.innerHTML = enunciado(it, idioma);
  const buena = correctaDe(it);
  const n = opcionesDe(it).length;
  const botones = elecciones(contenedor, {
    clase: n === 3 ? 'elecciones elecciones--3' : 'elecciones',
    opciones: opcionesDe(it).map((_, i) => ({ valor: i, html: api.esc(etiqueta(it, i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      const suya = etiqueta(it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica(it, textos, elegida), textos, error, true),
        espera: 'boton',
      });
    },
  });
};

const montar = enunciado => (contenedor, it, api) => (esNumerico(it)
  ? montarNumero(enunciado, contenedor, it, api) : montarElegir(enunciado, contenedor, it, api));

const defs = [
  [generar1, clave1, 'ej1', enunciado1], [generar2, clave2, 'ej2', enunciado2],
  [generar3, clave3, 'ej3', enunciado3], [generar4, clave4, 'ej4', enunciado4],
];

arrancar({
  slug: '2e-analiza-los-datos',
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
