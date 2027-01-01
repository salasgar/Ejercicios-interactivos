// Práctica de 2.º «Áreas y perímetros» (ficha 40 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-areas.test.js`.
// Los cuatro ejercicios piden un número con su unidad (lineal o cuadrada según lo que se pregunte).

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, error1, unidadRespuesta1, generar2, clave2, error2, generar3, clave3, error3, unidadRespuesta3,
  generar4, clave4, error4, unidadRespuesta4, leerRespuesta, cuad,
} from './logica.js';
import { TX, figura, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback } from './textos.js';

const NBSP = ' ';

const montarMedida = (enunciado, explica, errorDe, unidadDe, conFigura) => (contenedor, it, api) => {
  const { tt, idioma } = api;
  const unidad = unidadDe(it), base = it.unidad, cuadrada = unidad !== base;
  const fig = conFigura ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : '';
  contenedor.innerHTML = `${enunciado(it, idioma)}${fig}
    <div class="respuesta-casillas"><label for="campo">${tt({ es: 'Resultado', en: 'Result' })} =</label><input type="text" class="campo-casilla campo-medida" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="unidad">${api.esc(unidad)}</span></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const r = leerRespuesta(c.value, base, cuadrada);
    c.classList.toggle('campo-numero--malo', !vacio && !r.ok);
    aviso.textContent = !vacio && !r.ok ? tt(TX.comunes.aviso) : '';
    boton.disabled = !r.ok || api.respondido();
  };
  const comprobar = () => {
    const r = leerRespuesta(c.value, base, cuadrada);
    if (api.respondido() || !r.ok) return;
    c.disabled = true; boton.hidden = true;
    const error = errorDe(it, r);
    const suya = `${c.value.trim().replace(new RegExp(`\\s*${base}\\s*(?:²|\\^2|2)?\\s*$`, 'i'), '')}${NBSP}${unidad}`;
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
  slug: '2e-areas',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarMedida(enunciado1, explica1, error1, unidadRespuesta1, true) },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarMedida(enunciado2, explica2, error2, it => cuad(it.unidad), true) },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarMedida(enunciado3, explica3, error3, unidadRespuesta3, true) },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarMedida(enunciado4, explica4, error4, unidadRespuesta4, true) },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
