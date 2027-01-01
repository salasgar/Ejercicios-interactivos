// Práctica de 2.º «Ecuaciones con dos incógnitas» (ficha 30 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-dos-incognitas.test.js`.
// Ej. 1 y 3: se teclea la respuesta. Ej. 2: se elige un par entre cuatro.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, leerValor, generar2, clave2, error2, correcta2, textoPar, generar3, clave3, error3, leerDespeje,
} from './logica.js';
import { TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback } from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const AVISO_MAL = { es: 'No entiendo lo que has escrito.', en: 'I do not understand what you typed.' };

/** Un campo de texto con su etiqueta («y =»): `leer(texto)` → { ok, valor, mensaje }, `errorDe(valor)` → id o null, `suya(texto)`. */
function montarEscrito({ enunciado, explica, etiqueta, leer, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-algebra">
        <label class="unidad" for="campo">${etiqueta(it)} =</label>
        <input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const texto = campo.value.trim();
      const r = texto === '' ? null : leer(texto, it);
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje ?? AVISO_MAL) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leer(campo.value, it);
      if (api.respondido() || !r.ok) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, r.valor);
      const suya = `${etiqueta(it)} = ${campo.value.trim().replace(/^[xy]\s*=\s*/i, '')}`;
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

function montarPares(contenedor, it, api) {
  contenedor.innerHTML = enunciado2(it, api.idioma);
  const buena = correcta2(it);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--pares',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: api.esc(textoPar(o)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica2(it, textos), espera: 'boton' });
      const error = error2(it, elegida);
      api.responder({
        acierto: false,
        error,
        respuesta: textoPar(it.opciones[elegida]),
        html: textos => feedback(textoPar(it.opciones[elegida]), explica2(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-dos-incognitas',
  ejercicios: [
    {
      generar: generar1, clave: clave1, enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1',
      montar: montarEscrito({ enunciado: enunciado1, explica: explica1, etiqueta: it => it.otra, leer: leerValor, errorDe: error1 }),
    },
    { generar: generar2, clave: clave2, enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2', montar: montarPares },
    {
      generar: generar3, clave: clave3, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3',
      montar: montarEscrito({ enunciado: enunciado3, explica: explica3, etiqueta: it => it.letra, leer: leerDespeje, errorDe: error3 }),
    },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
