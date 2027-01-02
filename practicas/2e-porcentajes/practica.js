// Práctica de 2.º «Porcentajes» (ficha 23 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-porcentajes.test.js`.
// Ej. 1, 3 y 4: se escribe un número (con su unidad); ej. 2: cuatro frases y se elige la verdadera.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { aTexto } from '../_comun/decimales.js';
import {
  generar1, clave1, error1, generar2, clave2, correcta2, errorElegido2, generar3, clave3, error3, generar4, clave4, error4, leerRespuesta,
} from './logica.js';
import {
  TX, enunciado1, explica1, unidadEj1, enunciado2, explica2, textoOpcion2, feedback2, enunciado3, explica3, unidadEj3,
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

function montarInterpretar(contenedor, item, api) {
  contenedor.innerHTML = enunciado2(item, api.idioma);
  const buena = correcta2(item);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--1 elecciones--frases',
    opciones: item.opciones.map((o, i) => ({ valor: i, html: api.esc(textoOpcion2(item, o.r, api.idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica2(item, textos), espera: 'boton' });
      api.responder({
        acierto: false,
        error: errorElegido2(item, elegida),
        respuesta: String(elegida),
        html: textos => feedback2(item, elegida, textos),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-porcentajes',
  ejercicios: [
    {
      nombre: TX.ejercicios[0].nombre,
      detalle: TX.ejercicios[0].detalle,
      introduccion: TX.ej1.introduccion,
      generar: generar1,
      clave: clave1,
      montar: montarEscrito({ enunciado: enunciado1, explica: explica1, errorDe: error1, unidad: unidadEj1 }),
      enunciado: enunciadoDe(enunciado1),
      explicacion: explica1,
      noLoSe: NO_SE_HACERLO,
    },
    {
      nombre: TX.ejercicios[1].nombre,
      detalle: TX.ejercicios[1].detalle,
      introduccion: TX.ej2.introduccion,
      generar: generar2,
      clave: clave2,
      montar: montarInterpretar,
      enunciado: enunciadoDe(enunciado2),
      explicacion: explica2,
    },
    {
      nombre: TX.ejercicios[2].nombre,
      detalle: TX.ejercicios[2].detalle,
      introduccion: TX.ej3.introduccion,
      generar: generar3,
      clave: clave3,
      montar: montarEscrito({ enunciado: enunciado3, explica: explica3, errorDe: error3, unidad: unidadEj3 }),
      enunciado: enunciadoDe(enunciado3),
      explicacion: explica3,
      noLoSe: NO_SE_HACERLO,
    },
    {
      nombre: TX.ejercicios[3].nombre,
      detalle: TX.ejercicios[3].detalle,
      introduccion: TX.ej4.introduccion,
      generar: generar4,
      clave: clave4,
      montar: montarEscrito({ enunciado: enunciado4, explica: explica4, errorDe: error4, unidad: unidadEj4 }),
      enunciado: enunciadoDe(enunciado4),
      explicacion: explica4,
      noLoSe: NO_SE_HACERLO,
    },
  ],
});
