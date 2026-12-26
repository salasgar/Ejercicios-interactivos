// Página del problema de ingenio de la semana: el de esta semana (sin solución, con una pista
// plegada) y la solución del de la semana anterior. Es voluntario: no guarda ni envía nada.

import { leer, escribir } from '../_comun/base.js';
import { esc } from '../_comun/textos.js';
import { fechaISO } from '../_comun/tareas.js';
import { problemaDe } from './logica.js';

const TEXTOS = {
  es: {
    titulo: 'Problema de ingenio',
    esta: 'El problema de esta semana',
    voluntario: 'Es voluntario y no cuenta para la nota. La solución saldrá aquí cuando se publique el siguiente problema.',
    pista: 'Ver una pista',
    pasada: 'La solución del problema anterior',
    solucion: 'Solución',
    nada: 'Ahora mismo no hay ningún problema de ingenio publicado.',
    volver: '← Todas las prácticas',
    niveles: { '★': 'Para empezar', '★★': 'Hay que pensar', '★★★': 'Reto' },
    fuente: 'Idea original',
  },
  en: {
    titulo: 'Brain teaser',
    esta: 'This week’s brain teaser',
    voluntario: 'It is optional and does not count towards your mark. The solution will appear here when the next problem comes out.',
    pista: 'Show a hint',
    pasada: 'Solution to the previous problem',
    solucion: 'Solution',
    nada: 'There is no brain teaser at the moment.',
    volver: '← All the practices',
    niveles: { '★': 'Warm-up', '★★': 'Think about it', '★★★': 'Challenge' },
    fuente: 'Original idea',
  },
};

let idioma = leer('practicas.idioma') === 'en' ? 'en' : 'es';

const dibujo = d => (d ? `<img class="ingenio__dibujo" src="${esc(d.src)}" alt="${esc(d.alt[idioma])}">` : '');

const enunciado = (p, t) => `
  <h3>${esc(p.titulo[idioma])}</h3>
  <p class="ingenio__nivel">${p.nivel} · ${t.niveles[p.nivel]}</p>
  <p class="ingenio__texto">${esc(p.enunciado[idioma])}</p>
  ${dibujo(p.dibujo)}`;

function pintar() {
  const t = TEXTOS[idioma];
  document.documentElement.lang = idioma;
  document.title = t.titulo;
  document.querySelector('#cabecera-titulo').textContent = t.titulo;
  document.querySelector('#idiomas').innerHTML = ['es', 'en']
    .map(i => `<button type="button" data-idioma="${i}" aria-pressed="${i === idioma}">${i.toUpperCase()}</button>`).join('');
  const { actual, anterior } = problemaDe(fechaISO(new Date())) ?? {};
  document.querySelector('#app').innerHTML = `
    ${actual ? `<h2>${t.esta}</h2>
    <article class="tarjeta">
      ${enunciado(actual, t)}
      <details><summary>${t.pista}</summary><p class="ingenio__texto">${esc(actual.pista[idioma])}</p></details>
    </article>
    <p class="detalle">${t.voluntario}</p>` : ''}
    ${anterior ? `<h2>${t.pasada}</h2>
    <article class="tarjeta">
      ${enunciado(anterior, t)}
      <div class="ingenio__solucion">
        <h4>${t.solucion}</h4>
        <p class="ingenio__texto">${esc(anterior.solucion[idioma])}</p>
        ${dibujo(anterior.dibujoSolucion)}
      </div>
      ${anterior.fuente ? `<p class="ingenio__fuente">${t.fuente}: ${esc(anterior.fuente)}</p>` : ''}
    </article>` : ''}
    ${actual || anterior ? '' : `<p class="vacio">${t.nada}</p>`}
    <p><a class="enlace-portada" href="../">${t.volver}</a></p>`;
}

document.querySelector('#idiomas').addEventListener('click', ev => {
  const elegido = ev.target.closest('[data-idioma]')?.dataset.idioma;
  if (!elegido || elegido === idioma) return;
  idioma = elegido;
  escribir('practicas.idioma', idioma);
  pintar();
});
addEventListener('pageshow', pintar);
pintar();
