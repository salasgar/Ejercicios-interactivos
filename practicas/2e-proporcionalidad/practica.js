// Práctica de 2.º «Problemas de proporcionalidad» (ficha 22 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-proporcionalidad.test.js`.
// Ej. 1 a 3: se escribe un número con su unidad; ej. 4: cuatro botones con el tipo de problema.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { aTexto } from '../_comun/decimales.js';
import {
  generarDirecta, clave1, errorDirecta, generarInversa, clave2, errorInversa, generarCompuesta, clave3, errorCompuesta,
  generarMetodo, clave4, errorMetodoElegido, NOMBRE_METODO, leerRespuesta,
} from './logica.js';
import {
  TX, enunciado1, explica1, unidadEj1, enunciado2, explica2, unidadEj2, enunciado3, explica3, unidadEj3,
  enunciadoMetodo, explica4, feedback4, feedback,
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

function montarMetodo(contenedor, item, api) {
  contenedor.innerHTML = enunciadoMetodo(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--2',
    opciones: item.opciones.map(m => ({ valor: m, html: api.tt(NOMBRE_METODO[m]) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([item.metodo], elegida);
      if (elegida === item.metodo) return api.responder({ acierto: true, html: textos => explica4(item, textos), espera: 'boton' });
      api.responder({
        acierto: false,
        error: errorMetodoElegido(item, elegida),
        respuesta: elegida,
        html: textos => feedback4(item, elegida, textos),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-proporcionalidad',
  ejercicios: [
    {
      nombre: TX.ejercicios[0].nombre,
      detalle: TX.ejercicios[0].detalle,
      introduccion: TX.ej1.introduccion,
      generar: generarDirecta,
      clave: clave1,
      montar: montarEscrito({ enunciado: enunciado1, explica: explica1, errorDe: errorDirecta, unidad: unidadEj1 }),
      enunciado: enunciadoDe(enunciado1),
      explicacion: explica1,
      noLoSe: NO_SE_HACERLO,
    },
    {
      nombre: TX.ejercicios[1].nombre,
      detalle: TX.ejercicios[1].detalle,
      introduccion: TX.ej2.introduccion,
      generar: generarInversa,
      clave: clave2,
      montar: montarEscrito({ enunciado: enunciado2, explica: explica2, errorDe: errorInversa, unidad: unidadEj2 }),
      enunciado: enunciadoDe(enunciado2),
      explicacion: explica2,
      noLoSe: NO_SE_HACERLO,
    },
    {
      nombre: TX.ejercicios[2].nombre,
      detalle: TX.ejercicios[2].detalle,
      introduccion: TX.ej3.introduccion,
      generar: generarCompuesta,
      clave: clave3,
      montar: montarEscrito({ enunciado: enunciado3, explica: explica3, errorDe: errorCompuesta, unidad: unidadEj3 }),
      enunciado: enunciadoDe(enunciado3),
      explicacion: explica3,
      noLoSe: NO_SE_HACERLO,
    },
    {
      nombre: TX.ejercicios[3].nombre,
      detalle: TX.ejercicios[3].detalle,
      introduccion: TX.ej4.introduccion,
      generar: generarMetodo,
      clave: clave4,
      montar: montarMetodo,
      enunciado: enunciadoDe(enunciadoMetodo),
      explicacion: explica4,
    },
  ],
});
