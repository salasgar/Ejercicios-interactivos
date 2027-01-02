// Práctica de 2.º «Aumentos y disminuciones» (ficha 24 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-variaciones.test.js`.
// Los cuatro ejercicios: se escribe un número (con su unidad).

import { arrancar } from '../_comun/base.js';
import { aTexto } from '../_comun/decimales.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4, leerRespuesta,
} from './logica.js';
import {
  TX, enunciado1, explica1, unidadEj1, enunciado2, explica2, unidadEj2, enunciado3, explica3, unidadEj3,
  enunciado4, explica4, unidadEj4, feedback,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarEscrito({ enunciado, explica, errorDe, unidad }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    const u = unidad(it);
    const uTxt = typeof u === 'string' ? u : tt(u);
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-unidad">
        <label class="unidad" for="campo">${api.esc(tt(TX.comunes.resultado))} =</label>
        <input type="text" class="campo-numero campo-numero--decimal" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false">
        <span class="unidad">${api.esc(uTxt)}</span>
      </div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const boton = contenedor.querySelector('.comprobar');
    const leer = () => leerRespuesta(campo.value, it, errorDe);
    const actualizar = () => {
      const malo = campo.value.trim() !== '' && leer() === null;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      boton.disabled = leer() === null || api.respondido();
    };
    const comprobar = () => {
      const v = leer();
      if (api.respondido() || v === null) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, v);
      api.responder({
        acierto: error === null,
        html: textos => (error === null
          ? explica(it, textos)
          : feedback(`${aTexto(v, textos.idioma)} ${typeof u === 'string' ? u : textos.tt(u)}`.trim(), explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: aTexto(v, 'en') }),
      });
    };
    campo.addEventListener('input', actualizar);
    campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campo.focus({ preventScroll: true });
  };
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-variaciones',
  ejercicios: [
    [generar1, clave1, error1, enunciado1, explica1, unidadEj1, 'ej1'],
    [generar2, clave2, error2, enunciado2, explica2, unidadEj2, 'ej2'],
    [generar3, clave3, error3, enunciado3, explica3, unidadEj3, 'ej3'],
    [generar4, clave4, error4, enunciado4, explica4, unidadEj4, 'ej4'],
  ].map(([generar, clave, errorDe, enunciado, explica, unidad, ej], i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    generar,
    clave,
    montar: montarEscrito({ enunciado, explica, errorDe, unidad }),
    enunciado: enunciadoDe(enunciado),
    explicacion: explica,
    noLoSe: NO_SE_HACERLO,
  })),
});
