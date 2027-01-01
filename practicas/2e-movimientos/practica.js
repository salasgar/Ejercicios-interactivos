// Práctica de 2.º «Movimientos en el plano» (ficha 64 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-movimientos.test.js`.
// Ej. 1-3: tocar la imagen de un punto o teclear la imagen de un vértice. Ej. 4: elegir el movimiento. Ej. 5: un número.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano, parATexto } from '../_comun/graficas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, leerPunto, solucion,
  generar4, clave4, error4, generar5, clave5, error5, leerEntero,
} from './logica.js';
import {
  TX, figuraPunto, figura4, figura5, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5,
  explica1, explica2, explica3, explica4, explica5, feedback, etiquetaOpcion,
} from './textos.js';

const ENUNCIADOS = [null, enunciado1, enunciado2, enunciado3];
const EXPLICAS = [null, explica1, explica2, explica3];
const ERRORES = [null, error1, error2, error3];

function montarTocar(contenedor, it, api) {
  const { idioma } = api;
  const fig = figuraPunto(it, idioma);
  contenedor.innerHTML = `${ENUNCIADOS[it.ej](it, idioma)}
    <div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${api.tt(TX.comunes.aviso_punto)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const avisoEl = contenedor.querySelector('.aviso-lectura');
  const entero = v => (typeof v === 'number' ? v : v.num / v.den);
  const punto = () => { const p = activo.obtener(); return p ? p.map(entero) : null; };
  const activo = activarPlano(svg, fig.marco, {
    modo: 'punto', max: 1, idioma,
    alCambiar: () => { boton.disabled = api.respondido() || !punto(); avisoEl.textContent = ''; },
    alElegir: () => {},
  });
  const comprobar = () => {
    const p = punto();
    if (api.respondido() || !p) return;
    boton.hidden = true;
    activo.bloquear();
    const error = ERRORES[it.ej](it, p);
    activo.marcar(error === null ? p : solucion(it), 'bien');
    if (error !== null) activo.marcar(p, 'mal');
    const suya = parATexto(p, idioma);
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? EXPLICAS[it.ej](it, textos) : feedback(suya, EXPLICAS[it.ej](it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  boton.addEventListener('click', comprobar);
  svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' && punto()) comprobar(); });
}

/** Un campo de texto con «Comprobar»: `leer(texto)` → null o { valor, texto }; `evaluar(valor)` → id del error o null. */
function campo({ html, leer, aviso, evaluar, etiqueta }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${html(it, idioma)}
      <div class="respuesta-algebra">${etiqueta ? `<label for="campo">${etiqueta(it, idioma)}</label>` : ''}<input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso"></div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const c = contenedor.querySelector('#campo');
    const av = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const vacio = c.value.trim() === '';
      const r = vacio ? null : leer(c.value, idioma);
      const malo = !vacio && r === null;
      c.classList.toggle('campo-numero--malo', malo);
      c.setAttribute('aria-invalid', String(malo));
      av.textContent = malo ? tt(aviso) : '';
      boton.disabled = !r || api.respondido();
    };
    const comprobar = () => {
      const r = leer(c.value, idioma);
      if (api.respondido() || !r) return;
      c.disabled = true; boton.hidden = true;
      const error = evaluar(it, r.valor);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? r.explica(it, textos) : feedback(api.esc(r.texto), r.explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: r.texto }),
      });
    };
    c.addEventListener('input', actualizar);
    c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) c.focus({ preventScroll: true });
  };
}

const montarTeclear = (contenedor, it, api) => campo({
  html: (i, idioma) => `${ENUNCIADOS[i.ej](i, idioma)}<div class="figura-plano">${figuraPunto(i, idioma).svg}</div>`,
  aviso: TX.comunes.aviso_par,
  etiqueta: () => 'A′ =',
  leer: (texto, idioma) => {
    const r = leerPunto(texto);
    return r.ok ? { valor: r.punto, texto: parATexto(r.punto, idioma), explica: EXPLICAS[it.ej] } : null;
  },
  evaluar: (i, v) => ERRORES[i.ej](i, v),
})(contenedor, it, api);

const montarMov = (contenedor, it, api) => (it.variante === 'tocar' ? montarTocar : montarTeclear)(contenedor, it, api);

function montarElegir(contenedor, it, api) {
  const { idioma } = api;
  contenedor.innerHTML = `${enunciado4(it, idioma)}<div class="figura-plano">${figura4(it, idioma).svg}</div>`;
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: it.opciones.map((_, i) => ({ valor: i, html: api.esc(etiquetaOpcion(it, i, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica4(it, textos), espera: 'boton' });
      const error = error4(it, elegida);
      const suya = etiquetaOpcion(it, elegida, idioma);
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(api.esc(suya), explica4(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const montarNumero = (contenedor, it, api) => campo({
  html: (i, idioma) => `${enunciado5(i, idioma)}<div class="figura-plano">${figura5(i, idioma).svg}</div>`,
  aviso: TX.comunes.aviso_entero,
  leer: texto => { const n = leerEntero(texto); return n === null ? null : { valor: n, texto: String(n), explica: explica5 }; },
  evaluar: (i, v) => error5(i, v),
})(contenedor, it, api);

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-movimientos',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarMov },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarMov },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarMov },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarElegir },
    { generar: generar5, clave: clave5, ej: 'ej5', explicacion: explica5, enunciado: enunciadoDe(enunciado5), montar: montarNumero },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
