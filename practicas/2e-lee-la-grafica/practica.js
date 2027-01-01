// Práctica de 2.º «Lee la gráfica» (ficha 35 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-lee-la-grafica.test.js`.
// Ej. 1: un número. Ej. 2: dos casillas (de … a). Ej. 3: dos botones. Ej. 4: tocar los puntos de corte en la gráfica.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano } from '../_comun/graficas.js';
import {
  generar1, clave1, error1, leerValor, generar2, clave2, error2, generar3, clave3, error3,
  generar4, clave4, error4, par, ejes, OPCIONES3, solucion4,
} from './logica.js';
import {
  TX, figura, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback, etiquetaOpcion3,
} from './textos.js';

const NBSP = ' ';

function campo(id, rotulo) {
  return `<label for="${id}">${rotulo}</label><input type="text" class="campo-casilla campo-valor" id="${id}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">`;
}

function montarValor(contenedor, it, api) {
  const { tt, idioma } = api;
  const pedido = ejes(it.ctx, it.caso, idioma)[it.modo === 'y-de-x' ? 'y' : 'x'];
  contenedor.innerHTML = `${enunciado1(it, idioma)}<div class="figura-plano">${figura(it, idioma).svg}</div>
    <div class="respuesta-casillas">${campo('campo', `${pedido.nombre} =`)}${pedido.unidad ? `<span class="unidad">${api.esc(pedido.unidad)}</span>` : ''}</div>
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
    const error = error1(it, r.valor);
    const suya = `${c.value.trim()}${pedido.unidad ? `${NBSP}${pedido.unidad}` : ''}`;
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

function montarIntervalo(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado2(it, idioma)}<div class="figura-plano">${figura(it, idioma).svg}</div>
    <div class="respuesta-casillas">${campo('campo-de', tt(TX.comunes.de))}${campo('campo-a', tt(TX.comunes.a))}</div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const cd = contenedor.querySelector('#campo-de'), ca = contenedor.querySelector('#campo-a');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const leer = () => [leerValor(cd.value), leerValor(ca.value)];
  const actualizar = () => {
    const [rd, ra] = leer();
    const maloD = cd.value.trim() !== '' && !rd.ok, maloA = ca.value.trim() !== '' && !ra.ok;
    cd.classList.toggle('campo-numero--malo', maloD);
    ca.classList.toggle('campo-numero--malo', maloA);
    aviso.textContent = maloD || maloA ? tt(TX.comunes.aviso) : '';
    boton.disabled = !(rd.ok && ra.ok) || api.respondido();
  };
  const comprobar = () => {
    const [rd, ra] = leer();
    if (api.respondido() || !rd.ok || !ra.ok) return;
    cd.disabled = true; ca.disabled = true; boton.hidden = true;
    const error = error2(it, rd.valor, ra.valor);
    const suya = `${tt(TX.comunes.de)} ${cd.value.trim()} ${tt(TX.comunes.a)} ${ca.value.trim()}`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica2(it, textos) : feedback(api.esc(suya), explica2(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  for (const x of [cd, ca]) { x.addEventListener('input', actualizar); x.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); }); }
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) cd.focus({ preventScroll: true });
}

function montarContinua(contenedor, it, api) {
  const { idioma } = api;
  contenedor.innerHTML = `${enunciado3(it, idioma)}<div class="figura-plano">${figura(it, idioma).svg}</div>`;
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: OPCIONES3.map((_, i) => ({ valor: i, html: api.esc(etiquetaOpcion3(i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica3(it, textos), espera: 'boton' });
      const error = error3(it, elegida);
      const suya = etiquetaOpcion3(elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica3(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarCortes(contenedor, it, api) {
  const { idioma } = api;
  const fig = figura(it, idioma);
  const max = it.cortes.length;
  contenedor.innerHTML = `${enunciado4(it, idioma)}<div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${api.tt(TX.comunes.aviso_puntos)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const activo = activarPlano(svg, fig.marco, {
    modo: 'puntos', max, idioma,
    alCambiar: () => { boton.disabled = api.respondido() || activo.obtener().length < max; },
    alElegir: () => {},
  });
  const comprobar = () => {
    const ps = activo.obtener();
    if (api.respondido() || ps.length < max) return;
    boton.hidden = true;
    activo.bloquear();
    const error = error4(it, ps);
    const buenos = solucion4(it);
    const esBueno = p => buenos.some(q => par(q) === par(p));
    ps.forEach(p => activo.marcar(p, esBueno(p) ? 'bien' : 'mal'));
    const suya = ps.map(p => par(p, idioma)).join('  ');
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica4(it, textos) : feedback(suya, explica4(it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  boton.addEventListener('click', comprobar);
  svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' && activo.obtener().length >= max) comprobar(); });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-lee-la-grafica',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarValor },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarIntervalo },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarContinua },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarCortes },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
