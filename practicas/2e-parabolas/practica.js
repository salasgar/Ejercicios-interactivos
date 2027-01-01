// Práctica de 2.º «Parábolas» (ficha 61 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-parabolas.test.js`.
// Ej. 1: escribir y, elegir una gráfica o tocar tres puntos. Ej. 2: escribir el vértice o el eje, o elegir máximo/mínimo.
// Ej. 3 y 4: botones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano } from '../_comun/graficas.js';
import {
  generar1, clave1, error1Valor, error1Opcion, error1Dibujar, generar2, clave2, error2, generar3, clave3, error3,
  generar4, clave4, error4, leerValor, leerVertice, par, TIPOS3,
} from './logica.js';
import {
  TX, figura, figuraOpcion, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4,
  ETIQUETAS3, ETIQUETAS4, feedback,
} from './textos.js';

const conFigura = it => (it.ej === 2 && (it.modo === 'vertice-grafica' || it.modo === 'extremo-grafica')) || (it.ej === 3 && it.modo === 'grafica');

function montarCampo(contenedor, it, api, { enunciado, explica, leer, aviso, etiqueta, errorDe }) {
  const { idioma, tt } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}${conFigura(it) ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}
    <div class="respuesta-casillas"><span>${etiqueta}</span><input type="text" class="campo-casilla campo-valor" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(etiqueta)}"></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const avisoEl = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const r = leer(c.value);
    c.classList.toggle('campo-numero--malo', !vacio && !r.ok);
    avisoEl.textContent = !vacio && !r.ok ? tt(aviso) : '';
    boton.disabled = !r.ok || api.respondido();
  };
  const comprobar = () => {
    const r = leer(c.value);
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
}

function montarBotones(contenedor, it, api, { enunciado, explica, opciones, correcta, errorDe, etiqueta }) {
  const { idioma } = api;
  contenedor.innerHTML = `${enunciado(it, idioma)}${conFigura(it) ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}`;
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: opciones.map(v => ({ valor: v, html: api.esc(api.tt(etiqueta(v))) })),
    alElegir(elegido) {
      if (api.respondido()) return;
      botones.marcar([correcta], elegido);
      if (elegido === correcta) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const error = errorDe(it, elegido);
      api.responder({
        acierto: false, error, respuesta: elegido,
        html: textos => feedback(api.esc(textos.tt(etiqueta(elegido))), explica(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarGraficas(contenedor, it, api) {
  const { idioma } = api;
  contenedor.innerHTML = enunciado1(it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--graficas',
    opciones: it.opciones.map((_o, i) => ({ valor: i, html: `<span class="letra-opcion">${'ABCD'[i]}</span><span class="figura-opcion">${figuraOpcion(it, i, idioma).svg}</span>` })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica1(it, textos), espera: 'boton' });
      const error = error1Opcion(it, elegida);
      api.responder({
        acierto: false, error, respuesta: `Gráfica ${'ABCD'[elegida]}`,
        html: textos => feedback(api.esc(`${textos.tt({ es: 'gráfica', en: 'graph' })} ${'ABCD'[elegida]}`), explica1(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarDibujar(contenedor, it, api) {
  const { idioma, tt } = api;
  const fig = figura(it, idioma);
  contenedor.innerHTML = `${enunciado1(it, idioma)}<div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${tt(TX.comunes.aviso_puntos)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const activo = activarPlano(svg, fig.marco, {
    modo: 'puntos', max: 3, idioma,
    alCambiar: lista => { boton.disabled = api.respondido() || lista.length !== 3; },
  });
  boton.addEventListener('click', () => {
    const puestos = activo.obtener();
    if (api.respondido() || puestos.length !== 3) return;
    boton.hidden = true;
    activo.bloquear();
    const error = error1Dibujar(it, puestos);
    puestos.forEach(p => activo.marcar(p, error === null ? 'bien' : 'mal'));
    const suya = puestos.map(p => par(p, idioma)).join(' ; ');
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica1(it, textos) : feedback(suya, explica1(it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  });
}

const montar1 = (contenedor, it, api) => {
  if (it.modo === 'grafica') return montarGraficas(contenedor, it, api);
  if (it.modo === 'dibujar') return montarDibujar(contenedor, it, api);
  return montarCampo(contenedor, it, api, { enunciado: enunciado1, explica: explica1, leer: leerValor, aviso: TX.comunes.aviso, etiqueta: 'y =', errorDe: error1Valor });
};
const montar2 = (contenedor, it, api) => {
  if (it.modo.startsWith('extremo')) {
    return montarBotones(contenedor, it, api, { enunciado: enunciado2, explica: explica2, opciones: ['maximo', 'minimo'], correcta: it.resp, errorDe: error2, etiqueta: v => TX.comunes[v] });
  }
  const vertice = it.modo.startsWith('vertice');
  return montarCampo(contenedor, it, api, {
    enunciado: enunciado2, explica: explica2, leer: vertice ? leerVertice : leerValor, aviso: vertice ? TX.comunes.aviso_par : TX.comunes.aviso,
    etiqueta: vertice ? '(x, y) =' : 'x =', errorDe: error2,
  });
};
const montar3 = (contenedor, it, api) => montarBotones(contenedor, it, api, { enunciado: enunciado3, explica: explica3, opciones: TIPOS3, correcta: it.tipo, errorDe: error3, etiqueta: t => ETIQUETAS3[t] });
const montar4 = (contenedor, it, api) => montarBotones(contenedor, it, api, { enunciado: enunciado4, explica: explica4, opciones: ['lineal', 'cuadratica'], correcta: it.tipo, errorDe: error4, etiqueta: t => ETIQUETAS4[t] });

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-parabolas',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montar1 },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montar2 },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montar3 },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montar4 },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
