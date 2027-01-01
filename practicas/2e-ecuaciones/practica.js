// Práctica de 2.º «Ecuaciones de primer grado» (ficha 27 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-ecuaciones.test.js`.
// Ej. 1, 2 y 4: se teclea la solución. Ej. 3: tres botones (una, ninguna o infinitas).

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, correcta3, OPCIONES3 as CLAVES3,
  generar4, clave4, error4, leerSolucion,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback, OPCIONES3,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarEscrito({ enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-algebra">
        <label class="unidad" for="campo">x =</label>
        <input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const texto = campo.value.trim();
      const r = texto === '' ? null : leerSolucion(texto);
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje ?? { es: 'No entiendo lo que has escrito.', en: 'I do not understand what you typed.' }) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leerSolucion(campo.value);
      if (api.respondido() || !r.ok) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, r.valor);
      const suya = `x = ${campo.value.trim().replace(/^x\s*=\s*/i, '')}`;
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

function montarClase(contenedor, it, api) {
  contenedor.innerHTML = enunciado3(it, api.idioma);
  const buena = correcta3(it);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3 elecciones--frases',
    opciones: CLAVES3.map(valor => ({ valor, html: api.esc(api.tt(OPCIONES3[valor])) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica3(it, textos), espera: 'boton' });
      const error = error3(it, elegida);
      api.responder({
        acierto: false,
        error,
        respuesta: elegida,
        html: textos => feedback(textos.tt(OPCIONES3[elegida]), explica3(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-ecuaciones',
  ejercicios: [
    { generar: generar1, clave: clave1, montar: montarEscrito({ enunciado: enunciado1, explica: explica1, errorDe: error1 }), enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1' },
    { generar: generar2, clave: clave2, montar: montarEscrito({ enunciado: enunciado2, explica: explica2, errorDe: error2 }), enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2' },
    { generar: generar3, clave: clave3, montar: montarClase, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3' },
    { generar: generar4, clave: clave4, montar: montarEscrito({ enunciado: enunciado4, explica: explica4, errorDe: error4 }), enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4' },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
