// Práctica de 2.º «Métodos de resolución» (ficha 31 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-metodos-sistemas.test.js`.
// Ej. 1, 2, 3 y 5: se teclean x e y en dos casillas. Ej. 4: tres botones (el método más cómodo).

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, generar5, clave5, error5,
  correcta4, error4, OPCIONES4, leerValor,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, enunciado5, explica5, feedback, OPCIONES,
} from './textos.js';

function montarEscrito({ enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-casillas">
        <label class="unidad" for="campo-x">x =</label>
        <input type="text" class="campo-casilla" id="campo-x" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
        <label class="unidad" for="campo-y">y =</label>
        <input type="text" class="campo-casilla" id="campo-y" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const cx = contenedor.querySelector('#campo-x');
    const cy = contenedor.querySelector('#campo-y');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const lectura = () => [leerValor(cx.value, 'x'), leerValor(cy.value, 'y')];
    const actualizar = () => {
      const [rx, ry] = lectura();
      const malo = [[cx, rx], [cy, ry]].filter(([c, r]) => c.value.trim() !== '' && !r.ok);
      for (const [c, r] of [[cx, rx], [cy, ry]]) {
        const m = c.value.trim() !== '' && !r.ok;
        c.classList.toggle('campo-numero--malo', m);
        c.setAttribute('aria-invalid', String(m));
      }
      aviso.textContent = malo.length ? tt(malo[0][1].mensaje) : '';
      boton.disabled = !(rx.ok && ry.ok) || api.respondido();
    };
    const comprobar = () => {
      const [rx, ry] = lectura();
      if (api.respondido() || !rx.ok || !ry.ok) return;
      cx.disabled = true;
      cy.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, { x: rx.valor, y: ry.valor });
      const suya = `x = ${cx.value.trim().replace(/^x\s*=\s*/i, '')}, y = ${cy.value.trim().replace(/^y\s*=\s*/i, '')}`;
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    };
    for (const c of [cx, cy]) {
      c.addEventListener('input', actualizar);
      c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    }
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) cx.focus({ preventScroll: true });
  };
}

function montarMetodo(contenedor, it, api) {
  contenedor.innerHTML = enunciado4(it, api.idioma);
  const buena = correcta4(it);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3 elecciones--frases',
    opciones: OPCIONES4.map(valor => ({ valor, html: api.esc(api.tt(OPCIONES[valor])) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica4(it, textos), espera: 'boton' });
      const error = error4(it, elegida);
      api.responder({
        acierto: false,
        error,
        respuesta: elegida,
        html: textos => feedback(textos.tt(OPCIONES[elegida]), explica4(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-metodos-sistemas',
  ejercicios: [
    { generar: generar1, clave: clave1, montar: montarEscrito({ enunciado: enunciado1, explica: explica1, errorDe: error1 }), enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1' },
    { generar: generar2, clave: clave2, montar: montarEscrito({ enunciado: enunciado2, explica: explica2, errorDe: error2 }), enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2' },
    { generar: generar3, clave: clave3, montar: montarEscrito({ enunciado: enunciado3, explica: explica3, errorDe: error3 }), enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3' },
    { generar: generar4, clave: clave4, montar: montarMetodo, enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4' },
    { generar: generar5, clave: clave5, montar: montarEscrito({ enunciado: enunciado5, explica: explica5, errorDe: error5 }), enunciado: enunciadoDe(enunciado5), explicacion: explica5, ej: 'ej5' },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
