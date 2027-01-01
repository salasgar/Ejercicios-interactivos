// Práctica de 2.º «Volumen y capacidad» (ficha 45 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-capacidad.test.js`.
// Ej. 1 y 2: un número en un campo de texto (con su unidad a la vista). Ej. 3 y 4: elegir entre cuatro opciones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, generar2, clave2, generar3, clave3, generar4, clave4, leerRespuesta, evaluar, solucion,
  correcta3, error3, correcta4, error4,
} from './logica.js';
import {
  TX, figuraHtml, enunciado1, enunciado2, enunciado3, enunciado4, explica, feedback, etiqueta3, etiqueta4,
} from './textos.js';

const montarNumero = enunciado => (contenedor, it, api) => {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}${figuraHtml(it, idioma)}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.tu_respuesta))}"><span class="unidad">${api.esc(solucion(it).unidad)}</span></div>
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

const montarElegir = (enunciado, correctaDe, errorDe, etiqueta) => (contenedor, it, api) => {
  const { idioma } = api;
  contenedor.innerHTML = enunciado(it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones',
    opciones: it.opciones.map((v, i) => ({ valor: i, html: api.esc(etiqueta(v, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([correctaDe(it)], elegida);
      if (elegida === correctaDe(it)) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      const suya = etiqueta(it.opciones[elegida], idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
};

const defs = [
  { generar: generar1, clave: clave1, ej: 'ej1', enunciado: enunciado1, montar: montarNumero(enunciado1) },
  { generar: generar2, clave: clave2, ej: 'ej2', enunciado: enunciado2, montar: montarNumero(enunciado2) },
  { generar: generar3, clave: clave3, ej: 'ej3', enunciado: enunciado3, montar: montarElegir(enunciado3, correcta3, error3, etiqueta3) },
  { generar: generar4, clave: clave4, ej: 'ej4', enunciado: enunciado4, montar: montarElegir(enunciado4, correcta4, error4, etiqueta4) },
];

arrancar({
  slug: '2e-capacidad',
  ejercicios: defs.map(({ ej, enunciado, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    explicacion: explica,
    enunciado: (it, { idioma }) => enunciado(it, idioma),
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
