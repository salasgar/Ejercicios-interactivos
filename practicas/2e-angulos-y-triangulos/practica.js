// Práctica de 2.º «Ángulos de polígonos y triángulos» (ficha 62 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-angulos-y-triangulos.test.js`.
// Ej. 1: un número de grados. Ej. 2 y 3: elegir entre cuatro opciones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { generar1, clave1, error1, leerGrados, generar2, clave2, error2, generar3, clave3, error3 } from './logica.js';
import { TX, figura, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback, etiquetaOpcion } from './textos.js';

function montarGrados(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado1(it, idioma)}<div class="figura-plano">${figura(it, idioma).svg}</div>
    <div class="respuesta-casillas"><label for="campo">x =</label><input type="text" class="campo-casilla campo-medida" id="campo" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="unidad">°</span></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const v = leerGrados(c.value);
    c.classList.toggle('campo-numero--malo', !vacio && v === null);
    aviso.textContent = !vacio && v === null ? tt(TX.comunes.aviso) : '';
    boton.disabled = v === null || api.respondido();
  };
  const comprobar = () => {
    const v = leerGrados(c.value);
    if (api.respondido() || v === null) return;
    c.disabled = true; boton.hidden = true;
    const error = error1(it, v);
    const suya = `${c.value.trim().replace(/\s*[°º]\s*$/, '')}°`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica1(it, textos) : feedback(api.esc(suya), explica1(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  c.addEventListener('input', actualizar);
  c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) c.focus({ preventScroll: true });
}

const montarElegir = (enunciado, explica, errorDe) => (contenedor, it, api) => {
  const { idioma } = api;
  contenedor.innerHTML = enunciado(it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: it.opciones.map((_, i) => ({ valor: i, html: api.esc(etiquetaOpcion(it, i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      const suya = etiquetaOpcion(it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
};

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-angulos-y-triangulos',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarGrados },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarElegir(enunciado2, explica2, error2) },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarElegir(enunciado3, explica3, error3) },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
