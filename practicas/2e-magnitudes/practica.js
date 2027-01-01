// Práctica de 2.º «¿Directa, inversa o ninguna?» (ficha 21 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-magnitudes.test.js`.
// Ej. 1 y 3: se escribe un número; ej. 2: tres botones (directa, inversa, ninguna).

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { deTexto, aTexto } from '../_comun/decimales.js';
import { CLASE } from '../directa-o-inversa/textos.js';
import {
  CLASES, generarEj1, clave1, errorEj1, generarEj2, clave2, errorEj2, generarEj3, clave3, errorEj3,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado3, explica3, unidadEj3, feedback, enunciadoSituacion, explicaSituacion, feedbackSituacion,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarEscrito({ enunciado, explica, errorDe, unidad }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    const u = unidad(it);
    const uTxt = typeof u === 'string' ? u : tt(u);
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-unidad">
        <label class="unidad" for="campo">${api.esc(tt(TX.comunes.resultado))}${it.falta !== undefined ? ': x =' : ' ='}</label>
        <input type="text" class="campo-numero campo-numero--decimal" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false">
        <span class="unidad">${api.esc(uTxt)}</span>
      </div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const boton = contenedor.querySelector('.comprobar');
    const leer = () => deTexto(campo.value);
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

function montarClasificar(contenedor, item, api) {
  contenedor.innerHTML = enunciadoSituacion(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3 elecciones--fila',
    opciones: CLASES.map(c => ({ valor: c, html: api.tt(CLASE[c]) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([item.clase], elegida);
      if (elegida === item.clase) return api.responder({ acierto: true, html: ({ idioma }) => explicaSituacion(item, idioma), espera: 'boton' });
      api.responder({
        acierto: false,
        error: errorEj2(item, elegida),
        respuesta: elegida,
        html: ({ idioma }) => feedbackSituacion(item, elegida, idioma),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { tt, idioma }) => `<p class="instruccion">${tt(TX.ej1.pregunta)}</p>${f(it, idioma)}`;
const enunciadoTabla = (it, { tt, idioma }) => `${enunciado3(it, idioma)}<p class="instruccion">${tt(TX.ej3.pregunta)}</p>`;

arrancar({
  slug: '2e-magnitudes',
  ejercicios: [
    {
      nombre: TX.ejercicios[0].nombre,
      detalle: TX.ejercicios[0].detalle,
      introduccion: TX.ej1.introduccion,
      generar: generarEj1,
      clave: clave1,
      montar: montarEscrito({
        enunciado: (it, idioma) => `<p class="instruccion">${TX.ej1.pregunta[idioma]}</p>${enunciado1(it, idioma)}`,
        explica: explica1, errorDe: errorEj1, unidad: () => '',
      }),
      enunciado: enunciadoDe(enunciado1),
      explicacion: explica1,
      noLoSe: NO_SE_HACERLO,
    },
    {
      nombre: TX.ejercicios[1].nombre,
      detalle: TX.ejercicios[1].detalle,
      introduccion: TX.ej2.introduccion,
      generar: generarEj2,
      clave: clave2,
      montar: montarClasificar,
      enunciado: (it, { idioma }) => enunciadoSituacion(it, idioma),
      explicacion: (it, { idioma }) => explicaSituacion(it, idioma),
    },
    {
      nombre: TX.ejercicios[2].nombre,
      detalle: TX.ejercicios[2].detalle,
      introduccion: TX.ej3.introduccion,
      generar: generarEj3,
      clave: clave3,
      montar: montarEscrito({ enunciado: (it, idioma) => enunciado3(it, idioma), explica: explica3, errorDe: errorEj3, unidad: unidadEj3 }),
      enunciado: enunciadoTabla,
      explicacion: explica3,
      noLoSe: NO_SE_HACERLO,
    },
  ],
});
