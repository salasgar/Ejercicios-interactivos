// Práctica de 2.º «Función lineal y afín» (ficha 37 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-funcion-lineal.test.js`.
// Ej. 1: elegir una gráfica o una tabla. Ej. 2: escribir la pendiente. Ej. 3: tocar dos puntos o escribir n. Ej. 4: tres botones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano } from '../_comun/graficas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4,
  leerValor, par, TIPOS4,
} from './logica.js';
import {
  TX, figura, figuraOpcion, tablaHtml, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4,
  ETIQUETAS4, feedback,
} from './textos.js';

function montarOpciones(contenedor, it, api) {
  const { idioma } = api;
  const grafica = it.modo === 'grafica';
  contenedor.innerHTML = enunciado1(it, idioma);
  const botones = elecciones(contenedor, {
    clase: grafica ? 'elecciones elecciones--graficas' : 'elecciones elecciones--tablas',
    opciones: it.opciones.map((o, i) => ({
      valor: i,
      html: `<span class="letra-opcion">${'ABCD'[i]}</span>${grafica ? `<span class="figura-opcion">${figuraOpcion(it, i, idioma).svg}</span>` : `<span class="tabla-opcion">${tablaHtml(o, idioma)}</span>`}`,
    })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica1(it, textos), espera: 'boton' });
      const error = error1(it, elegida);
      const suya = `${grafica ? 'Gráfica' : 'Tabla'} ${'ABCD'[elegida]}`;
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(`${textos.tt({ es: grafica ? 'gráfica' : 'tabla', en: grafica ? 'graph' : 'table' })} ${'ABCD'[elegida]}`), explica1(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarNumero(contenedor, it, api) {
  const { idioma, tt } = api;
  const ej2 = it.ej === 2;
  const enunciado = ej2 ? enunciado2 : enunciado3, explica = ej2 ? explica2 : explica3, errorDe = ej2 ? error2 : error3;
  const conFigura = it.modo === 'grafica' || it.modo === 'leer-grafica';
  contenedor.innerHTML = `${enunciado(it, idioma)}${conFigura ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}
    <div class="respuesta-casillas"><span>${ej2 ? 'm' : 'n'} =</span><input type="text" class="campo-casilla campo-valor" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${ej2 ? 'm' : 'n'}"></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const vacio = c.value.trim() === '';
    const r = leerValor(c.value);
    c.classList.toggle('campo-numero--malo', !vacio && !r.ok);
    aviso.textContent = !vacio && !r.ok ? tt(TX.comunes.aviso) : '';
    boton.disabled = !r.ok || api.respondido();
  };
  const comprobar = () => {
    const r = leerValor(c.value);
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

function montarDibujar(contenedor, it, api) {
  const { idioma, tt } = api;
  const fig = figura(it, idioma);
  contenedor.innerHTML = `${enunciado3(it, idioma)}<div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${tt(TX.comunes.aviso_puntos)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const activo = activarPlano(svg, fig.marco, {
    modo: 'puntos', max: 2, idioma,
    alCambiar: lista => { boton.disabled = api.respondido() || lista.length !== 2; },
  });
  const comprobar = () => {
    const puestos = activo.obtener();
    if (api.respondido() || puestos.length !== 2) return;
    boton.hidden = true;
    activo.bloquear();
    const error = error3(it, puestos);
    puestos.forEach(p => activo.marcar(p, error === null ? 'bien' : 'mal'));
    const suya = puestos.map(p => par(p, idioma)).join(' ; ');
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica3(it, textos) : feedback(suya, explica3(it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  boton.addEventListener('click', comprobar);
}

function montarTipo(contenedor, it, api) {
  const { idioma, tt } = api;
  contenedor.innerHTML = `${enunciado4(it, idioma)}${it.modo === 'grafica' ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}`;
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: TIPOS4.map(t => ({ valor: t, html: api.esc(tt(ETIQUETAS4[t])) })),
    alElegir(elegido) {
      if (api.respondido()) return;
      botones.marcar([it.tipo], elegido);
      if (elegido === it.tipo) return api.responder({ acierto: true, html: textos => explica4(it, textos), espera: 'boton' });
      const error = error4(it, elegido);
      api.responder({
        acierto: false, error, respuesta: elegido,
        html: textos => feedback(api.esc(textos.tt(ETIQUETAS4[elegido])), explica4(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);
const montar3 = (contenedor, it, api) => (it.modo === 'dibujar' ? montarDibujar : montarNumero)(contenedor, it, api);

arrancar({
  slug: '2e-funcion-lineal',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarOpciones },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarNumero },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montar3 },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarTipo },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
