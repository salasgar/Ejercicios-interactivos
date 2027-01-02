// Práctica de 2.º «Problemas con fracciones y decimales» (ficha 20 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-problemas-fracciones.test.js`.
// Los tres ejercicios se contestan escribiendo un número, con su unidad al lado; el fallo enseña la barra del reparto.

import { arrancar } from '../_comun/base.js';
import { aTexto } from '../_comun/decimales.js';
import {
  generarEj1, clave1, errorEj1, generarEj2, clave2, errorEj2, generarEj3, clave3, errorEj3, leerRespuesta,
} from './logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, explica1, explica2, explica3, feedback, barraSVG, unidadEj,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarEscrito({ ejercicio, enunciado, explica, errorDe, pregunta, figura }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    const unidad = tt(unidadEj(ejercicio, it));
    contenedor.innerHTML = `<p class="instruccion">${tt(pregunta)}</p>
      <p class="problema">${enunciado(it, idioma)}</p>
      <div class="respuesta-unidad">
        <input type="text" class="campo-numero campo-numero--decimal" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.resultado))}">
        <span class="unidad">${api.esc(unidad)}</span>
      </div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const boton = contenedor.querySelector('.comprobar');
    const leer = () => leerRespuesta(campo.value, ejercicio);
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
          : feedback(`${aTexto(v, textos.idioma)} ${textos.tt(unidadEj(ejercicio, it))}`, explica(it, textos), textos, error, figura ? figura(it, textos.idioma) : '')),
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

const ejercicio = (i, generar, clave, montar, enunciado, explicacion) => ({
  nombre: TX.ejercicios[i].nombre,
  detalle: TX.ejercicios[i].detalle,
  introduccion: TX[`ej${i + 1}`].introduccion,
  generar, clave, montar, enunciado, explicacion, noLoSe: NO_SE_HACERLO,
});

const enunciadoDe = (i, f) => (it, { tt, idioma }) => `<p class="instruccion">${tt(TX[`ej${i}`].pregunta)}</p><p class="problema">${f(it, idioma)}</p>`;

arrancar({
  slug: '2e-problemas-fracciones',
  ejercicios: [
    ejercicio(0, generarEj1, clave1,
      montarEscrito({ ejercicio: 1, enunciado: enunciado1, explica: explica1, errorDe: errorEj1, pregunta: TX.ej1.pregunta, figura: (it, idioma) => barraSVG(1, it, idioma) }),
      enunciadoDe(1, enunciado1), explica1),
    ejercicio(1, generarEj2, clave2,
      montarEscrito({ ejercicio: 2, enunciado: enunciado2, explica: explica2, errorDe: errorEj2, pregunta: TX.ej2.pregunta, figura: (it, idioma) => barraSVG(2, it, idioma) }),
      enunciadoDe(2, enunciado2), explica2),
    ejercicio(2, generarEj3, clave3,
      montarEscrito({ ejercicio: 3, enunciado: enunciado3, explica: explica3, errorDe: errorEj3, pregunta: TX.ej3.pregunta }),
      enunciadoDe(3, enunciado3), explica3),
  ],
});
