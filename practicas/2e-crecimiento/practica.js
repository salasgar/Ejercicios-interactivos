// Práctica de 2.º «Crecimiento, máximos y mínimos» (ficha 36 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-crecimiento.test.js`.
// Ej. 1: tocar tramos del eje. Ej. 2: tocar un punto. Ej. 3: elegir entre cuatro gráficas o cuatro frases. Ej. 4: un nombre o un número.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano, tramosDelEje } from '../_comun/graficas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4,
  leerValor, par, cortesDe, solucion2,
} from './logica.js';
import {
  TX, figura, figuraOpcion, situacion, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4,
  feedback,
} from './textos.js';

const NBSP = ' ';

function montarTramos(contenedor, it, api) {
  const { idioma, tt } = api;
  const fig = figura(it, idioma);
  const tramos = tramosDelEje(fig.marco, cortesDe(it.caso.grafica));
  contenedor.innerHTML = `${enunciado1(it, idioma)}<div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${tt(TX.comunes.aviso_tramos)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const activo = activarPlano(svg, fig.marco, {
    modo: 'tramos', tramos, idioma,
    alCambiar: sel => { boton.disabled = api.respondido() || sel.length === 0; },
  });
  const indices = () => activo.obtener().map(t => tramos.indexOf(t));
  const comprobar = () => {
    const sel = indices();
    if (api.respondido() || sel.length === 0) return;
    boton.hidden = true;
    activo.bloquear();
    const error = error1(it, sel);
    const suya = sel.map(i => i + 1).join(', ');
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica1(it, textos) : feedback(`${tt({ es: 'tramos', en: 'sections' })} ${suya}`, explica1(it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  boton.addEventListener('click', comprobar);
  svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.ctrlKey && !boton.disabled) comprobar(); });
}

function montarPunto(contenedor, it, api) {
  const { idioma, tt } = api;
  const fig = figura(it, idioma);
  contenedor.innerHTML = `${enunciado2(it, idioma)}<div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${tt(TX.comunes.aviso_punto)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const activo = activarPlano(svg, fig.marco, {
    modo: 'punto', idioma,
    alCambiar: p => { boton.disabled = api.respondido() || !p; },
    alElegir: () => comprobar(),
  });
  function comprobar() {
    const p = activo.obtener();
    if (api.respondido() || !p) return;
    boton.hidden = true;
    activo.bloquear();
    const error = error2(it, p);
    const bueno = solucion2(it);
    activo.marcar(p, error === null ? 'bien' : 'mal');
    if (error !== null) activo.marcar(bueno, 'bien');
    const suya = par(p, idioma);
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica2(it, textos) : feedback(suya, explica2(it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  }
  boton.addEventListener('click', comprobar);
}

function montarAsociar(contenedor, it, api) {
  const { idioma } = api;
  const aGrafica = it.modo === 'a-grafica';
  contenedor.innerHTML = `${enunciado3(it, idioma)}${aGrafica ? '' : `<div class="figura-plano">${figuraOpcion(it, it.correcta, idioma).svg}</div>`}`;
  const botones = elecciones(contenedor, {
    clase: aGrafica ? 'elecciones elecciones--graficas' : 'elecciones elecciones--frases',
    opciones: it.opciones.map((o, i) => ({
      valor: i,
      html: aGrafica
        ? `<span class="letra-opcion">${'ABCD'[i]}</span><span class="figura-opcion">${figuraOpcion(it, i, idioma).svg}</span>`
        : api.esc(situacion(it, o.perfil, idioma)),
    })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica3(it, textos), espera: 'boton' });
      const error = error3(it, elegida);
      const suya = aGrafica ? `${'ABCD'[elegida]}` : situacion(it, it.opciones[elegida].perfil, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica3(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarConclusion(contenedor, it, api) {
  const { idioma, tt } = api;
  const fig = figura(it, idioma);
  const cabeza = `${enunciado4(it, idioma)}<div class="figura-plano">${fig.svg}</div>`;
  if (it.modo === 'quien') {
    contenedor.innerHTML = cabeza;
    const botones = elecciones(contenedor, {
      clase: 'elecciones elecciones--tipos',
      opciones: it.nombres.map((n, i) => ({ valor: i, html: api.esc(n) })),
      alElegir(elegida) {
        if (api.respondido()) return;
        botones.marcar([it.resp], elegida);
        if (elegida === it.resp) return api.responder({ acierto: true, html: textos => explica4(it, textos), espera: 'boton' });
        const error = error4(it, elegida);
        api.responder({
          acierto: false, error, respuesta: it.nombres[elegida],
          html: textos => feedback(api.esc(it.nombres[elegida]), explica4(it, textos), textos, error, { eleccion: true }),
          espera: 'boton',
        });
      },
    });
    return;
  }
  contenedor.innerHTML = `${cabeza}
    <div class="respuesta-casillas"><input type="text" class="campo-casilla campo-valor" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.minutos))}"><span class="unidad">${tt(TX.comunes.minutos)}</span></div>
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
    const error = error4(it, r.valor);
    const suya = `${c.value.trim()}${NBSP}${tt(TX.comunes.minutos)}`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica4(it, textos) : feedback(api.esc(suya), explica4(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  c.addEventListener('input', actualizar);
  c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) c.focus({ preventScroll: true });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-crecimiento',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarTramos },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarPunto },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarAsociar },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarConclusion },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
