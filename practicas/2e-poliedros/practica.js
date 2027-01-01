// Práctica de 2.º «Poliedros y cuerpos» (ficha 42 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-poliedros.test.js`.
// Ej. 1 y 3: un número. Ej. 2 y 4: elegir entre cuatro (o dos) opciones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, leerRespuesta, generar2, clave2, error2, correcta2, generar3, clave3, error3,
  generar4, clave4, error4, correcta4,
} from './logica.js';
import {
  TX, figuraHtml, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback,
  etiquetaOpcion2, etiquetaOpcion4,
} from './textos.js';

function montarNumero(enunciado, explica, errorDe) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}${figuraHtml(it, idioma)}
      <div class="respuesta-casillas"><input type="text" class="campo-casilla" id="campo" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.tu_respuesta))}"></div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const c = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const vacio = c.value.trim() === '';
      const r = leerRespuesta(c.value);
      c.classList.toggle('campo-numero--malo', !vacio && !r.ok);
      aviso.textContent = !vacio && !r.ok ? tt(TX.comunes.aviso) : '';
      boton.disabled = !r.ok || api.respondido();
    };
    const comprobar = () => {
      const r = leerRespuesta(c.value);
      if (api.respondido() || !r.ok) return;
      c.disabled = true; boton.hidden = true;
      const error = errorDe(it, r.valor);
      const suya = c.value.trim();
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
}

function montarElegir(enunciado, explica, correctaDe, errorDe, etiqueta) {
  return (contenedor, it, api) => {
    const { idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}${figuraHtml(it, idioma)}`;
    const botones = elecciones(contenedor, {
      clase: 'elecciones',
      opciones: it.opciones.map((v, i) => ({ valor: i, html: api.esc(etiqueta(it, v, idioma)) })),
      alElegir(elegida) {
        if (api.respondido()) return;
        botones.marcar([correctaDe(it)], elegida);
        if (elegida === correctaDe(it)) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
        const error = errorDe(it, elegida);
        const suya = etiqueta(it, it.opciones[elegida], idioma);
        api.responder({
          acierto: false, error, respuesta: suya,
          html: textos => feedback(api.esc(suya), explica(it, textos), textos, error, { eleccion: true }),
          espera: 'boton',
        });
      },
    });
  };
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-poliedros',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarNumero(enunciado1, explica1, error1) },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarElegir(enunciado2, explica2, correcta2, error2, (_it, v, idioma) => etiquetaOpcion2(v, idioma)) },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarNumero(enunciado3, explica3, error3) },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarElegir(enunciado4, explica4, correcta4, error4, etiquetaOpcion4) },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
