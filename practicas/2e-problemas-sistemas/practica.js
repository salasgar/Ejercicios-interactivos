// Práctica de 2.º «Problemas con sistemas» (ficha 33 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-problemas-sistemas.test.js`.
// Ej. 1 y 3: se elige una opción entre cuatro. Ej. 2: se teclean x e y.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { generar1, clave1, error1, generar2, clave2, error2, leerValor, generar3, clave3, error3, htmlSistema } from './logica.js';
import { TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback, textoOpcion3 } from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarSistemas(contenedor, it, api) {
  contenedor.innerHTML = enunciado1(it, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--sistemas',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: htmlSistema(o.eqs, api.idioma) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica1(it, textos), espera: 'boton' });
      const error = error1(it, elegida);
      const suya = it.opciones[elegida].eqs.map(e => e.join(',')).join(' | ');
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(htmlSistema(it.opciones[elegida].eqs, api.idioma), explica1(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarResolver(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado2(it, idioma)}
    <div class="respuesta-casillas">
      <label for="campo-x">x =</label><input type="text" class="campo-casilla campo-valor" id="campo-x" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">
      <label for="campo-y">y =</label><input type="text" class="campo-casilla campo-valor" id="campo-y" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">
    </div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const cx = contenedor.querySelector('#campo-x'), cy = contenedor.querySelector('#campo-y');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const leer = () => [leerValor(cx.value), leerValor(cy.value)];
  const actualizar = () => {
    const [rx, ry] = leer();
    const malo = (cx.value.trim() !== '' && !rx.ok) || (cy.value.trim() !== '' && !ry.ok);
    cx.classList.toggle('campo-numero--malo', cx.value.trim() !== '' && !rx.ok);
    cy.classList.toggle('campo-numero--malo', cy.value.trim() !== '' && !ry.ok);
    aviso.textContent = malo ? tt(TX.comunes.aviso) : '';
    boton.disabled = !(rx.ok && ry.ok) || api.respondido();
  };
  const comprobar = () => {
    const [rx, ry] = leer();
    if (api.respondido() || !rx.ok || !ry.ok) return;
    cx.disabled = true; cy.disabled = true; boton.hidden = true;
    const error = error2(it, rx.valor, ry.valor);
    const suya = `x = ${cx.value.trim()}, y = ${cy.value.trim()}`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica2(it, textos) : feedback(suya, explica2(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  for (const c of [cx, cy]) { c.addEventListener('input', actualizar); c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); }); }
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) cx.focus({ preventScroll: true });
}

function montarInterpretar(contenedor, it, api) {
  contenedor.innerHTML = enunciado3(it, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--textos',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: api.esc(textoOpcion3(it, o, api.idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica3(it, textos), espera: 'boton' });
      const error = error3(it, elegida);
      const suya = textoOpcion3(it, it.opciones[elegida], api.idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica3(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-problemas-sistemas',
  ejercicios: [
    { generar: generar1, clave: clave1, enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1', montar: montarSistemas },
    { generar: generar2, clave: clave2, enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2', montar: montarResolver },
    { generar: generar3, clave: clave3, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3', montar: montarInterpretar },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
