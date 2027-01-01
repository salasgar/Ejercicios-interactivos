// Práctica de 2.º «Rectas y modelos» (ficha 38 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-rectas-y-modelos.test.js`.
// Ej. 1: escribir m y n (dos casillas). Ej. 2: escribir un número con su unidad. Ej. 3: elegir entre cuatro gráficas o expresiones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, leerValor, rectaDe, txt,
} from './logica.js';
import {
  TX, figura, figuraOpcion, tablaHtml, unidad2, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback,
} from './textos.js';

function casilla(etiqueta, id) {
  return `<span>${etiqueta} =</span><input type="text" class="campo-casilla campo-valor" id="${id}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${etiqueta}">`;
}

function montarMyN(contenedor, it, api) {
  const { idioma, tt } = api;
  contenedor.innerHTML = `${enunciado1(it, idioma)}${it.modo === 'grafica' ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : ''}
    <div class="respuesta-casillas">${casilla('m', 'campo-m')}${casilla('n', 'campo-n')}</div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const cm = contenedor.querySelector('#campo-m'), cn = contenedor.querySelector('#campo-n');
  const aviso = contenedor.querySelector('#aviso'), boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const rm = leerValor(cm.value), rn = leerValor(cn.value);
    const malo = c => c.value.trim() !== '' && !leerValor(c.value).ok;
    cm.classList.toggle('campo-numero--malo', malo(cm));
    cn.classList.toggle('campo-numero--malo', malo(cn));
    aviso.textContent = malo(cm) || malo(cn) ? tt(TX.comunes.aviso) : '';
    boton.disabled = !(rm.ok && rn.ok) || api.respondido();
  };
  const comprobar = () => {
    const rm = leerValor(cm.value), rn = leerValor(cn.value);
    if (api.respondido() || !rm.ok || !rn.ok) return;
    cm.disabled = true; cn.disabled = true; boton.hidden = true;
    const error = error1(it, rm.valor, rn.valor);
    const suya = `m = ${cm.value.trim()}; n = ${cn.value.trim()}`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica1(it, textos) : feedback(api.esc(suya), explica1(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  for (const c of [cm, cn]) {
    c.addEventListener('input', actualizar);
    c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  }
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) cm.focus({ preventScroll: true });
}

function montarModelo(contenedor, it, api) {
  const { idioma, tt } = api;
  const u = unidad2(it);
  contenedor.innerHTML = `${enunciado2(it, idioma)}
    <div class="respuesta-unidad"><input type="text" class="campo-casilla campo-valor" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${u}"><span>${u}</span></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const c = contenedor.querySelector('#campo'), aviso = contenedor.querySelector('#aviso'), boton = contenedor.querySelector('.comprobar');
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
    const error = error2(it, r.valor);
    const suya = `${c.value.trim()} ${u}`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica2(it, textos) : feedback(api.esc(suya), explica2(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  c.addEventListener('input', actualizar);
  c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) c.focus({ preventScroll: true });
}

function montarEleccion(contenedor, it, api) {
  const { idioma } = api;
  const graficas = it.modo === 'expr-grafica';
  const dada = it.modo === 'grafica-expr' ? `<div class="figura-plano">${figura(it, idioma).svg}</div>` : it.modo === 'tabla-expr' ? `<div class="tabla-dada">${tablaHtml(it, idioma)}</div>` : '';
  contenedor.innerHTML = `${enunciado3(it, idioma)}${dada}`;
  const botones = elecciones(contenedor, {
    clase: graficas ? 'elecciones elecciones--graficas' : 'elecciones elecciones--exprs',
    opciones: it.opciones.map((o, i) => ({
      valor: i,
      html: `<span class="letra-opcion">${'ABCD'[i]}</span>${graficas ? `<span class="figura-opcion">${figuraOpcion(it, i, idioma).svg}</span>` : `<span class="expr-opcion">${api.esc(rectaDe(o, idioma))}</span>`}`,
    })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([it.correcta], elegida);
      if (elegida === it.correcta) return api.responder({ acierto: true, html: textos => explica3(it, textos), espera: 'boton' });
      const error = error3(it, elegida);
      const suya = `${graficas ? 'Gráfica' : 'Expresión'} ${'ABCD'[elegida]}`;
      api.responder({
        acierto: false, error, respuesta: suya,
        html: textos => feedback(
          api.esc(graficas ? `${textos.tt({ es: 'gráfica', en: 'graph' })} ${'ABCD'[elegida]}` : `${'ABCD'[elegida]}: ${rectaDe(it.opciones[elegida], idioma)}`),
          explica3(it, textos), textos, error, { eleccion: true },
        ),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-rectas-y-modelos',
  ejercicios: [
    { generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1), montar: montarMyN },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarModelo },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarEleccion },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
