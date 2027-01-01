// Práctica de 2.º «Gráficos estadísticos» (ficha 48 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-graficos.test.js`.
// Los ejercicios 1-3 son un número en un campo de texto; el 4 y el 5 son de elegir.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, generar2, clave2, generar3, clave3, generar4, clave4, generar5, clave5,
  leerRespuesta, evaluar, correcta, errorDe, etiqueta,
} from './logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5, explica, feedback } from './textos.js';

const montarNumero = enunciado => (contenedor, it, api) => {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.tu_respuesta))}">${it.ej === 2 && it.tipo === 'angulo' ? '<span class="unidad">°</span>' : ''}</div>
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

const montarElegir = enunciado => (contenedor, it, api) => {
  const { idioma } = api;
  contenedor.innerHTML = enunciado(it, idioma);
  const buena = correcta(it);
  const botones = elecciones(contenedor, {
    clase: it.opciones.length === 3 ? 'elecciones elecciones--3' : 'elecciones',
    opciones: it.opciones.map((_, i) => ({ valor: i, html: api.esc(etiqueta(it, i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      const suya = etiqueta(it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica(it, textos), textos, error, true),
        espera: 'boton',
      });
    },
  });
};

const defs = [
  [generar1, clave1, 'ej1', enunciado1, montarNumero], [generar2, clave2, 'ej2', enunciado2, montarNumero],
  [generar3, clave3, 'ej3', enunciado3, montarNumero], [generar4, clave4, 'ej4', enunciado4, montarElegir],
  [generar5, clave5, 'ej5', enunciado5, montarElegir],
];

arrancar({
  slug: '2e-graficos',
  ejercicios: defs.map(([generar, clave, ej, enunciado, montar], i) => ({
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
