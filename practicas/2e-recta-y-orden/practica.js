// Práctica de 2.º «Ordenar y situar en la recta» (ficha 19 del reparto P2E): la interfaz (los `montar`) y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-recta-y-orden.test.js`.
//
// Ejercicio 1: se toca `<`, `=` o `>`. Ejercicio 2: una recta en SVG (se toca la marca, con ratón, dedo o teclado) o se elige el
// número que marca un punto. Ejercicio 3: se escribe un decimal. Ejercicio 4: se tocan las cuatro cantidades en orden.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { htmlFraccion, fraccion, MENOS } from '../_comun/fracciones.js';
import { aTexto as decTexto } from '../_comun/decimales.js';
import {
  SIMBOLOS, respuestaEj1, esAciertoEj1, errorEj1, generarEj1, clave1,
  generarEj2, clave2, marcasEj2, textoEj2, valorEj2, esAciertoEj2, errorEj2,
  generarEj3, clave3, leerEj3, esAciertoEj3, errorEj3,
  generarEj4, clave4, esAciertoEj4, errorEj4,
} from './logica.js';
import {
  TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, textoCarta, decEn,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const cuenta = t => `<span class="cuenta">${t}</span>`;
const ENTIDAD = { '<': '&lt;', '=': '=', '>': '&gt;' };

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────────

function montar1(contenedor, it, api) {
  contenedor.innerHTML = enunciado1(it, api);
  const botones = elecciones(contenedor, {
    opciones: SIMBOLOS.map(s => ({ valor: s, html: ENTIDAD[s] })),
    clase: 'elecciones elecciones--3 simbolos',
    alElegir(s) {
      if (api.respondido()) return;
      const acierto = esAciertoEj1(it, s);
      const error = errorEj1(it, s);
      botones.marcar([respuestaEj1(it)], s);
      api.responder({
        acierto,
        html: textos => (acierto ? explica1(it, textos)
          : feedback(`${api.tt({ es: 'el signo', en: 'the sign' })} ${ENTIDAD[s]}`, explica1(it, textos), textos, error)),
        espera: 2800,
        ...(acierto ? {} : { error, respuesta: s }),
      });
    },
  });
}

// ─── Ejercicio 2: la recta ──────────────────────────────────────────────────────────

const SVG = 'http://www.w3.org/2000/svg';
const ANCHO = 360, MARGEN = 14, Y = 52;

function el(nombre, atributos, padre) {
  const e = document.createElementNS(SVG, nombre);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  if (padre) padre.append(e);
  return e;
}

/** La recta del ítem: marcas, números en los enteros y, si se da `alTocar`, una zona de toque de cada marca. */
function dibujarRecta(contenedor, it, { idioma, nombre, alTocar = null, punto = false }) {
  const marcas = marcasEj2(it);
  const paso = (ANCHO - 2 * MARGEN) / (marcas.length - 1);
  const x = i => MARGEN + i * paso;
  const svg = el('svg', { class: 'recta-2o', viewBox: `0 0 ${ANCHO} 100`, role: alTocar ? 'group' : 'img', 'aria-label': nombre }, null);
  const toques = el('g', {}, svg);
  const fondo = el('g', { class: 'r2-capa' }, svg);
  el('line', { class: 'r2-linea', x1: 4, x2: ANCHO - 4, y1: Y, y2: Y }, fondo);
  const zonas = new Map();
  for (const m of marcas) {
    el('line', { class: m.entera ? 'r2-marca r2-marca--grande' : 'r2-marca', x1: x(m.i), x2: x(m.i), y1: Y - (m.entera ? 10 : 6), y2: Y + (m.entera ? 10 : 6) }, fondo);
    if (m.entera) {
      const t = el('text', { class: 'r2-num', x: x(m.i), y: Y + 30 }, fondo);
      t.textContent = `${m.k < 0 ? MENOS : ''}${Math.abs(m.k / it.d)}`;
    }
    if (alTocar) {
      const z = el('rect', {
        class: 'r2-toque', x: x(m.i) - paso / 2, y: Y - 30, width: paso, height: 64, rx: 4, tabindex: 0, role: 'button',
        'aria-label': textoEj2(it, m.k, idioma),
      }, toques);
      const tocar = () => alTocar(m.k);
      z.addEventListener('click', tocar);
      z.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tocar(); } });
      zonas.set(m.k, z);
    }
  }
  if (punto) {
    const cx = x(it.k - it.desde * it.d);
    el('circle', { class: 'r2-punto', cx, cy: Y, r: 7 }, fondo);
    const t = el('text', { class: 'r2-etiqueta', x: cx, y: Y - 16 }, fondo);
    t.textContent = 'A';
  }
  contenedor.append(svg);
  return {
    marcar(k, clase) { zonas.get(k)?.classList.add(clase); },
    bloquear() { svg.classList.add('recta-2o--bloqueada'); for (const z of zonas.values()) z.setAttribute('tabindex', '-1'); },
  };
}

const extremo = (n, idioma) => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;

function montar2(contenedor, it, api) {
  const { tt, idioma } = api;
  const alt = (it.modo === 'situar' ? TX.ej2.alt_situar : TX.ej2.alt_leer);
  const nombre = tt(alt)(it.d, extremo(it.desde, idioma), extremo(it.hasta, idioma));
  contenedor.innerHTML = enunciado2(it, api);
  const texto = k => textoEj2(it, k, idioma);
  const responder = (k, suya) => {
    const acierto = esAciertoEj2(it, k);
    const error = errorEj2(it, k);
    api.responder({
      acierto,
      html: textos => (acierto ? explica2(it, textos) : feedback(suya, explica2(it, textos), textos, error)),
      espera: 2800,
      ...(acierto ? {} : { error, respuesta: texto(k) }),
    });
  };
  if (it.modo === 'situar') {
    const recta = dibujarRecta(contenedor, it, {
      idioma, nombre,
      alTocar(k) {
        if (api.respondido()) return;
        recta.marcar(it.k, 'r2-toque--bien');
        if (k !== it.k) recta.marcar(k, 'r2-toque--mal');
        recta.bloquear();
        responder(k, cuenta(texto(k)));
      },
    });
    return;
  }
  dibujarRecta(contenedor, it, { idioma, nombre, punto: true });
  const html = k => (it.forma === 'dec' ? texto(k) : htmlFraccion(valorEj2(it, k)));
  const botones = elecciones(contenedor, {
    opciones: it.opciones.map(k => ({ valor: k, html: html(k) })),
    alElegir(k) {
      if (api.respondido()) return;
      botones.marcar([it.k], k);
      responder(Number(k), cuenta(html(Number(k))));
    },
  });
}

// ─── Ejercicio 3: escribir un decimal ──────────────────────────────────────────────────

function montar3(contenedor, it, api) {
  const { tt } = api;
  contenedor.innerHTML = `${enunciado3(it, api)}
    <div class="fila-campo"><input type="text" class="campo-numero campo-decimal" inputmode="decimal" autocomplete="off" spellcheck="false"
      enterkeyhint="done" aria-label="${tt(TX.ej3.campo)}"></div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const campo = contenedor.querySelector('input');
  const boton = contenedor.querySelector('.comprobar');
  const valor = () => leerEj3(campo.value);
  const actualizar = () => {
    const malo = valor() === null && campo.value.trim() !== '';
    campo.classList.toggle('campo-numero--malo', malo);
    campo.setAttribute('aria-invalid', String(malo));
    boton.disabled = valor() === null;
  };
  const comprobar = () => {
    const t = valor();
    if (api.respondido() || t === null) return;
    campo.disabled = true;
    boton.hidden = true;
    const acierto = esAciertoEj3(it, t);
    const error = errorEj3(it, t);
    const suya = decTexto(t, api.idioma);
    api.responder({
      acierto,
      html: textos => (acierto ? explica3(it, textos) : feedback(suya, explica3(it, textos), textos, error, true)),
      espera: 2800,
      ...(acierto ? {} : { error, respuesta: suya }),
    });
  };
  campo.addEventListener('input', actualizar);
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
}

// ─── Ejercicio 4: ordenar cuatro cantidades ────────────────────────────────────────────

const htmlCarta = (c, idioma) => (c.t === 'frac' ? htmlFraccion(fraccion(c.n, c.d), { conUno: true })
  : c.t === 'dec' ? decEn(c.v, idioma) : (idioma === 'en' ? `${c.v}%` : `${c.v} %`));

function montar4(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado4(it, api)}
    <div class="cartas" role="group"></div>
    <div class="cartas-acciones">
      <button type="button" class="secundario" id="quitar" disabled>${tt(TX.ej4.deshacer)}</button>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>
    </div>`;
  const caja = contenedor.querySelector('.cartas');
  const quitar = contenedor.querySelector('#quitar');
  const boton = contenedor.querySelector('.comprobar');
  const orden = [];
  const cartas = it.cartas.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'eleccion carta';
    b.innerHTML = `<span class="carta__num" aria-hidden="true"></span><span class="carta__valor">${htmlCarta(c, idioma)}</span>`;
    b.setAttribute('aria-label', textoCarta(c, idioma));
    b.addEventListener('click', () => { if (!api.respondido() && !orden.includes(i)) { orden.push(i); pintar(); } });
    caja.append(b);
    return b;
  });
  function pintar() {
    cartas.forEach((b, i) => {
      const n = orden.indexOf(i);
      b.classList.toggle('eleccion--marcada', n >= 0);
      b.querySelector('.carta__num').textContent = n >= 0 ? String(n + 1) : '';
      b.disabled = n >= 0;
    });
    quitar.disabled = orden.length === 0;
    boton.disabled = orden.length !== 4;
  }
  quitar.addEventListener('click', () => { if (!api.respondido()) { orden.pop(); pintar(); } });
  boton.addEventListener('click', () => {
    if (api.respondido() || orden.length !== 4) return;
    const acierto = esAciertoEj4(it, orden);
    const error = errorEj4(it, orden);
    const suya = orden.map(i => textoCarta(it.cartas[i], idioma)).join(it.creciente ? ' < ' : ' > ').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    cartas.forEach(b => { b.disabled = true; });
    quitar.hidden = true;
    boton.hidden = true;
    api.responder({
      acierto,
      html: textos => (acierto ? explica4(it, textos) : feedback(suya, explica4(it, textos), textos, error, true)),
      espera: 3200,
      ...(acierto ? {} : { error, respuesta: orden.map(i => textoCarta(it.cartas[i], idioma)).join(' ; ') }),
    });
  });
}

// ─── La práctica ──────────────────────────────────────────────────────────────────

const ejercicio = (i, generar, clave, montar, enunciado, explicacion) => ({
  nombre: TX.ejercicios[i].nombre,
  detalle: TX.ejercicios[i].detalle,
  introduccion: TX[`ej${i + 1}`].introduccion,
  generar, clave, montar, enunciado, explicacion, noLoSe: NO_SE_HACERLO,
});

arrancar({
  slug: '2e-recta-y-orden',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
  ],
});
