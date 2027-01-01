// Práctica de 2.º «Teorema de Pitágoras» (ficha 39 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-pitagoras.test.js`.
// Ej. 1: elegir el triángulo rectángulo. Ej. 2 a 4: un número con su unidad (la raíz sin hacer también vale).

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4, leerRespuesta,
} from './logica.js';
import {
  TX, figura, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback, etiquetaLados,
} from './textos.js';

const NBSP = ' ';

function montarElegir(contenedor, it, api) {
  const { idioma } = api;
  contenedor.innerHTML = enunciado1(it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: api.esc(etiquetaLados(o, it.unidad, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica1(it, textos), espera: 'boton' });
      const error = error1(it, elegida);
      const suya = etiquetaLados(it.opciones[elegida], it.unidad, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica1(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

/** Un ejercicio de escribir la medida que falta: `conFigura` pinta la figura del ítem encima del campo. */
const montarMedida = (enunciado, explica, errorDe, conFigura) => (contenedor, it, api) => {
  const { tt, idioma } = api;
  const fig = conFigura ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : '';
  contenedor.innerHTML = `${enunciado(it, idioma)}${fig}
    <div class="respuesta-casillas"><label for="campo">x =</label><input type="text" class="campo-casilla campo-medida" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="unidad">${api.esc(it.unidad)}</span></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const r = leerRespuesta(c.value, it.unidad);
    c.classList.toggle('campo-numero--malo', !vacio && !r.ok);
    aviso.textContent = !vacio && !r.ok ? tt(TX.comunes.aviso) : '';
    boton.disabled = !r.ok || api.respondido();
  };
  const comprobar = () => {
    const r = leerRespuesta(c.value, it.unidad);
    if (api.respondido() || !r.ok) return;
    c.disabled = true; boton.hidden = true;
    const error = errorDe(it, r);
    const escrito = c.value.trim();
    const suya = new RegExp(`${it.unidad}$`, 'i').test(escrito) ? escrito : `${escrito}${NBSP}${it.unidad}`;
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

arrancar({
  slug: '2e-pitagoras',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarElegir },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarMedida(enunciado2, explica2, error2, true) },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarMedida(enunciado3, explica3, error3, true) },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarMedida(enunciado4, explica4, error4, false) },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
