// Práctica de 2.º «Medir y localizar» (ficha 63 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-medir-y-localizar.test.js`.
// Ej. 1: un número en un campo. Ej. 2, 3 y 4: elegir. Ej. 5: tocar una casilla del plano o elegir un recorrido.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, leerValor, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4,
  generar5, clave5, error5, error5Tocar, casillaCorrecta,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, enunciado5, explica5,
  feedback, etiquetaOpcion, mapaDe,
} from './textos.js';

function montarValor(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado1(it, idioma)}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla campo-medida" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.aviso))}"><span class="unidad">${api.esc(it.a)}</span></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const v = leerValor(c.value);
    c.classList.toggle('campo-numero--malo', !vacio && v === null);
    aviso.textContent = !vacio && v === null ? tt(TX.comunes.aviso) : '';
    boton.disabled = v === null || api.respondido();
  };
  const comprobar = () => {
    const v = leerValor(c.value);
    if (api.respondido() || v === null) return;
    c.disabled = true; boton.hidden = true;
    const error = error1(it, v);
    const suya = c.value.trim();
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

const montarElegir = (ej, enunciado, explica, errorDe, { figura = null } = {}) => (contenedor, it, api) => {
  const { idioma } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}${figura ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}`;
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: it.opciones.map((_, i) => ({ valor: i, html: api.esc(etiquetaOpcion(ej, it, i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegida);
      const suya = etiquetaOpcion(ej, it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
};

function montarTocar(contenedor, it, api) {
  const { idioma } = api;
  const r = mapaDe(it, idioma);
  const [x0, y0, W, H] = r.viewBox;
  const ancho = /max-width:(\d+)px/.exec(r.svg)[1];
  const botones = Object.entries(r.casillas).map(([nombre, b]) =>
    `<button type="button" class="casilla-tocable" data-casilla="${nombre}" aria-label="${api.esc(nombre)}" style="left:${((b.x - x0) / W * 100).toFixed(3)}%;top:${((b.y - y0) / H * 100).toFixed(3)}%;width:${(b.w / W * 100).toFixed(3)}%;height:${(b.h / H * 100).toFixed(3)}%"></button>`).join('');
  contenedor.innerHTML = `${enunciado5(it, idioma)}<div class="mapa-tocable" style="max-width:${ancho}px">${r.svg}${botones}</div>`;
  const correcta = casillaCorrecta(it);
  contenedor.querySelectorAll('.casilla-tocable').forEach(b => b.addEventListener('click', () => {
    if (api.respondido()) return;
    const tocada = b.dataset.casilla;
    contenedor.querySelectorAll('.casilla-tocable').forEach(x => { x.disabled = true; });
    contenedor.querySelector(`[data-casilla="${correcta}"]`).classList.add('casilla--buena');
    if (tocada === correcta) return api.responder({ acierto: true, html: textos => explica5(it, textos), espera: 'boton' });
    b.classList.add('casilla--mala');
    const error = error5Tocar(it, tocada);
    api.responder({
      acierto: false, error, respuesta: tocada,
      html: textos => feedback(api.esc(tocada), explica5(it, textos), textos, error, { casilla: true }),
      espera: 'boton',
    });
  }));
}

const montarRutas = montarElegir(5, enunciado5, explica5, error5, { figura: (it, idioma) => mapaDe(it, idioma, { conCamino: it.modo === 'leer-camino' }) });
const montar5 = (contenedor, it, api) => (it.modo === 'tocar-coord' || it.modo === 'tocar-lugar' ? montarTocar(contenedor, it, api) : montarRutas(contenedor, it, api));

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-medir-y-localizar',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarValor },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarElegir(2, enunciado2, explica2, error2) },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarElegir(3, enunciado3, explica3, error3) },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarElegir(4, enunciado4, explica4, error4) },
    { generar: generar5, clave: clave5, ej: 'ej5', explicacion: explica5, enunciado: enunciadoDe(enunciado5), montar: montar5 },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
