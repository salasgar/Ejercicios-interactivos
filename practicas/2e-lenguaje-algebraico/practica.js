// Práctica de 2.º «Lenguaje algebraico» (ficha 25 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-lenguaje-algebraico.test.js`.
// Ejercicios 1, 2 y 4: se escribe una expresión; el 3: se elige el papel de la letra.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { leerExpresion } from '../_comun/polinomios.js';
import {
  ROLES, generar1, clave1, error1, letras1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4,
} from './logica.js';
import {
  TX, ROL, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, rotulo4, feedback, feedbackEleccion,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarEscrito({ enunciado, explica, errorDe, letras, rotulo }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    const etiqueta = rotulo ? `${rotulo(it)} =` : tt(TX.comunes.escribe);
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-expr">
        <label class="unidad" for="campo">${api.esc(etiqueta)}</label>
        <input type="text" class="campo-numero campo-expr" id="campo" autocomplete="off" autocapitalize="off" spellcheck="false">
      </div>
      <p class="aviso-expr" role="status"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const boton = contenedor.querySelector('.comprobar');
    const aviso = contenedor.querySelector('.aviso-expr');
    const leer = () => leerExpresion(campo.value, { letras: letras(it) });
    const actualizar = () => {
      const vacio = campo.value.trim() === '';
      const r = vacio ? null : leer();
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? r.mensaje[idioma] : '';
      boton.disabled = vacio || malo || api.respondido();
    };
    const comprobar = () => {
      const r = campo.value.trim() === '' ? null : leer();
      if (api.respondido() || !r || !r.ok) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, r.valor);
      const suya = campo.value.trim();
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    };
    campo.addEventListener('input', actualizar);
    campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campo.focus({ preventScroll: true });
  };
}

function montarRol(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado3(it, idioma)}<div class="zona-roles"></div>`;
  const botones = elecciones(contenedor.querySelector('.zona-roles'), {
    clase: 'elecciones--frases',
    opciones: ROLES.map(r => ({ valor: r, html: api.esc(tt(ROL[r])) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      const error = error3(it, elegida);
      botones.marcar([it.rol], elegida);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica3(it, textos) : feedbackEleccion(elegida, explica3(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: elegida }),
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);
const EJ = [
  [generar1, clave1, montarEscrito({ enunciado: enunciado1, explica: explica1, errorDe: error1, letras: letras1 }), enunciado1, explica1, 'ej1'],
  [generar2, clave2, montarEscrito({ enunciado: enunciado2, explica: explica2, errorDe: error2, letras: it => [it.l] }), enunciado2, explica2, 'ej2'],
  [generar3, clave3, montarRol, enunciado3, explica3, 'ej3'],
  [generar4, clave4, montarEscrito({ enunciado: enunciado4, explica: explica4, errorDe: error4, letras: it => [it.l], rotulo: rotulo4 }), enunciado4, explica4, 'ej4'],
];

arrancar({
  slug: '2e-lenguaje-algebraico',
  ejercicios: EJ.map(([generar, clave, montar, enunciado, explica, ej], i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    generar,
    clave,
    montar,
    enunciado: enunciadoDe(enunciado),
    explicacion: explica,
    noLoSe: NO_SE_HACERLO,
  })),
});
