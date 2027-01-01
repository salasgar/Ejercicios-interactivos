// Combinadas con enteros (2.º ESO). Interfaz de los cuatro ejercicios; toda la aritmética está en logica.js.

import { arrancar } from '../_comun/base.js';
import { campoEntero, html as htmlExpr, analizar, evaluar, fmt, nodoEn, MENOS } from '../_comun/enteros.js';
import {
  TX, textoProblema, explicaCorchetes, explicaRadicales, explicaProblema, explicaMental,
} from './textos.js';
import {
  generar, claveDe, internos, pendientes, valorEn, calculado, errorDe, cadenaHtml,
  erroresPaso, erroresFinal, erroresSlot, erroresResto, textoSlot, textoCon, valorFinal,
  erroresProblema, valorProblema, erroresMental, CONTEXTOS,
} from './logica.js';

const operacion = s => `<div class="operacion">${s}</div>`;
const malo = (tt, clave, valor, error) => `<p>${tt(TX.paso.tu_respuesta)(fmt(valor))}. ${error && error !== 'otro' ? tt(TX.error[error]) : ''}</p>`;

// ─── 1. Corchetes, de dentro afuera ────────────────────────────────────────────────

const enunciadoCorchetes = (item, { tt }) => `<p class="instruccion">${tt(TX.paso.toca)}</p>${operacion(htmlExpr(analizar(item.expr)))}`;

function montarCorchetes(contenedor, item, api) {
  const { tt } = api;
  let arbol = analizar(item.expr);
  const historial = [];
  let elegido = null, pistas = 0;
  contenedor.innerHTML = `<p class="instruccion" id="instr" aria-live="polite"></p>
    <div class="resolucion" id="hist"></div>
    <div class="operacion" id="expr"></div>
    <p class="mensaje mensaje--aviso" id="mensaje" aria-live="polite"></p>
    <div id="zona"></div>`;
  const instr = contenedor.querySelector('#instr');
  const hist = contenedor.querySelector('#hist');
  const exprEl = contenedor.querySelector('#expr');
  const mensaje = contenedor.querySelector('#mensaje');
  const zona = contenedor.querySelector('#zona');
  let campo = null;

  function pintar() {
    const pend = pendientes(arbol);
    const dentro = new Set(internos(arbol));
    const envolver = {};
    pend.forEach(r => {
      envolver[r] = `par-tocable${dentro.has(r) ? '' : ' par-tocable--fuera'}${r === elegido ? ' par-tocable--elegido' : ''} r-${r.replace(/\./g, '-')}`;
    });
    hist.innerHTML = historial.map(h => `<div class="paso">${h}</div>`).join('');
    exprEl.innerHTML = htmlExpr(arbol, { envolver });
    zona.innerHTML = '';
    campo = null;
    const final = pend.length === 0;
    instr.textContent = final ? tt(TX.paso.final) : elegido === null ? tt(TX.paso.toca) : tt(TX.paso.cuanto);
    if (!final && elegido === null) return;
    if (!final) zona.insertAdjacentHTML('beforeend', `<div class="operacion">${htmlExpr(nodoEn(arbol, elegido))} = ?</div>`);
    zona.insertAdjacentHTML('beforeend', '<div id="campo"></div><button type="button" class="comprobar" id="comprobar"></button>');
    const boton = zona.querySelector('#comprobar');
    boton.textContent = api.t.comprobar;
    campo = campoEntero(zona.querySelector('#campo'), { nombre: tt(TX.paso.valor_de), boton, alEnviar: enviar });
    boton.addEventListener('click', () => enviar(campo.valor()));
    campo.elemento.focus();
  }

  exprEl.addEventListener('click', ev => {
    if (api.respondido() || campo?.elemento.disabled) return;
    const el = ev.target.closest('.par-tocable');
    if (!el) return;
    const ruta = [...el.classList].find(c => c.startsWith('r-')).slice(2).replace(/-/g, '.');
    mensaje.textContent = '';
    if (!internos(arbol).includes(ruta)) {
      pistas++;
      mensaje.textContent = tt(TX.paso.primero_dentro);
      return;
    }
    elegido = ruta;
    pintar();
  });

  function terminar(acierto, valor, error) {
    campo.bloquear();
    zona.querySelector('#comprobar').hidden = true;
    api.responder({
      acierto,
      error,
      pistas,
      respuesta: fmt(valor),
      espera: 2600,
      html: ({ tt }) => `${acierto ? '' : malo(tt, 'c', valor, error)}<div class="resolucion resolucion--fija"><div class="paso">${cadenaHtml(item.expr)}</div></div>`,
    });
  }

  function enviar(valor) {
    if (api.respondido() || valor === null) return;
    const final = pendientes(arbol).length === 0;
    const bien = final ? evaluar(arbol) : valorEn(arbol, elegido);
    if (valor !== bien) {
      const error = errorDe(final ? erroresFinal(arbol) : erroresPaso(arbol, elegido), valor);
      mensaje.textContent = '';
      exprEl.querySelectorAll('.par-tocable').forEach(e => e.classList.add('par-tocable--bloqueado'));
      terminar(false, valor, error);
      return;
    }
    if (final) { terminar(true, valor); return; }
    historial.push(htmlExpr(arbol));
    arbol = calculado(arbol, elegido, valor);
    elegido = null;
    pintar();
  }

  pintar();
}

// ─── 2. Con potencias y raíces ─────────────────────────────────────────────────────

const htmlSlot = s => (s.tipo === 'raiz'
  ? `<span class="raiz">√<span class="raiz__dentro">${s.radicando}</span></span>`
  : htmlExpr(analizar(s.texto)));

/** La cuenta con los slots ya calculados en su valor y los demás como botones a tocar. */
function cuentaRadicales(item, resueltos, elegido) {
  return item.plantilla.replace(/\{(\d)\}/g, (_, i, pos) => {
    const k = Number(i);
    const s = item.slots[k];
    if (resueltos[k] !== null) {
      const v = resueltos[k];
      return `<span class="hecho">${pos === 0 || v >= 0 ? fmt(v) : `(${fmt(v)})`}</span>`;
    }
    return `<button type="button" class="par-tocable slot${k === elegido ? ' par-tocable--elegido' : ''}" data-slot="${k}" aria-label="${textoSlot(s)}">${htmlSlot(s)}</button>`;
  });
}

const enunciadoRadicales = (item, { tt }) => `<p class="instruccion">${tt(TX.paso.toca_radical)}</p>${operacion(cuentaRadicales(item, item.slots.map(() => null), null).replace(/<button[^>]*>/g, '<span>').replace(/<\/button>/g, '</span>'))}`;

function montarRadicales(contenedor, item, api) {
  const { tt } = api;
  const resueltos = item.slots.map(() => null);
  let elegido = null, pistas = 0;
  contenedor.innerHTML = `<p class="instruccion" id="instr" aria-live="polite"></p>
    <div class="resolucion" id="hist"></div>
    <div class="operacion" id="expr"></div>
    <div id="zona"></div>`;
  const instr = contenedor.querySelector('#instr');
  const hist = contenedor.querySelector('#hist');
  const exprEl = contenedor.querySelector('#expr');
  const zona = contenedor.querySelector('#zona');
  const historial = [];
  let campo = null;

  function pintar() {
    const final = resueltos.every(v => v !== null);
    hist.innerHTML = historial.map(h => `<div class="paso">${h}</div>`).join('');
    exprEl.innerHTML = final ? htmlExpr(analizar(textoCon(item.plantilla, resueltos))) : cuentaRadicales(item, resueltos, elegido);
    zona.innerHTML = '';
    campo = null;
    instr.textContent = final ? tt(TX.paso.final_radical) : elegido === null ? tt(TX.paso.toca_radical) : tt(TX.paso.cuanto);
    if (!final && elegido === null) return;
    if (!final) zona.insertAdjacentHTML('beforeend', `<div class="operacion">${htmlSlot(item.slots[elegido])} = ?</div>`);
    zona.insertAdjacentHTML('beforeend', '<div id="campo"></div><button type="button" class="comprobar" id="comprobar"></button>');
    const boton = zona.querySelector('#comprobar');
    boton.textContent = api.t.comprobar;
    campo = campoEntero(zona.querySelector('#campo'), { nombre: tt(final ? TX.paso.resultado : TX.paso.valor_de), boton, alEnviar: enviar });
    boton.addEventListener('click', () => enviar(campo.valor()));
    campo.elemento.focus();
  }

  exprEl.addEventListener('click', ev => {
    if (api.respondido() || campo?.elemento.disabled) return;
    const b = ev.target.closest('[data-slot]');
    if (!b) return;
    elegido = Number(b.dataset.slot);
    pintar();
  });

  function terminar(acierto, valor, error) {
    campo.bloquear();
    zona.querySelector('#comprobar').hidden = true;
    exprEl.querySelectorAll('[data-slot]').forEach(b => { b.disabled = true; });
    api.responder({
      acierto,
      error,
      pistas,
      respuesta: fmt(valor),
      espera: 3000,
      html: opciones => `${acierto ? '' : malo(opciones.tt, 'r', valor, error)}<div class="resolucion resolucion--fija">${explicaRadicales(item, opciones)}</div>`,
    });
  }

  function enviar(valor) {
    if (api.respondido() || valor === null) return;
    const final = resueltos.every(v => v !== null);
    if (final) {
      const bien = valorFinal(item);
      if (valor === bien) terminar(true, valor);
      else terminar(false, valor, errorDe(erroresResto(item), valor));
      return;
    }
    const s = item.slots[elegido];
    if (valor !== s.valor) { terminar(false, valor, errorDe(erroresSlot(s), valor)); return; }
    resueltos[elegido] = valor;
    historial.push(`${htmlSlot(s)} = ${fmt(valor)}`);
    elegido = null;
    pintar();
  }

  pintar();
}

// ─── 3 y 4. Un campo con la respuesta ──────────────────────────────────────────────

function montarUnCampo({ enunciado, errores, bien, nombre, cifras, explica }) {
  return (contenedor, item, api) => {
    const { tt } = api;
    contenedor.innerHTML = `${enunciado(item, api)}<div id="campo"></div><button type="button" class="comprobar" id="comprobar">${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('#comprobar');
    const campo = campoEntero(contenedor.querySelector('#campo'), { nombre: nombre(item, tt), cifras, boton, alEnviar: comprobar });
    boton.addEventListener('click', () => comprobar(campo.valor()));

    function comprobar(valor) {
      if (api.respondido() || valor === null) return;
      campo.bloquear();
      boton.hidden = true;
      const acierto = valor === bien(item);
      const error = acierto ? undefined : errorDe(errores(item), valor);
      api.responder({
        acierto,
        error,
        respuesta: fmt(valor),
        espera: 2800,
        html: opciones => `${acierto ? '' : malo(opciones.tt, 'p', valor, error)}<div class="resolucion resolucion--fija">${explica(item, opciones)}</div>`,
      });
    }
  };
}

const enunciadoProblema = (item, { idioma, tt }) => `<p class="instruccion">${tt(TX.problema.instruccion)}</p><p class="problema">${textoProblema(item, idioma)}</p>`;
const enunciadoMental = (item, { tt }) => `<p class="instruccion">${tt(TX.mental.instruccion)}</p>${operacion(htmlExpr(analizar(item.expr)))}`;

const montarProblema = montarUnCampo({
  enunciado: enunciadoProblema,
  errores: erroresProblema,
  bien: valorProblema,
  cifras: 5,
  nombre: (item, tt) => `${tt(TX.problema.resultado)}${CONTEXTOS[item.ctx].unidad ? ` (${CONTEXTOS[item.ctx].unidad})` : ''}`,
  explica: explicaProblema,
});
const montarMental = montarUnCampo({
  enunciado: enunciadoMental,
  errores: erroresMental,
  bien: item => item.valor,
  cifras: 6,
  nombre: (_, tt) => tt(TX.mental.resultado),
  explica: explicaMental,
});

// ─── La práctica ───────────────────────────────────────────────────────────────────

const MONTAR = [montarCorchetes, montarRadicales, montarProblema, montarMental];
const ENUNCIADO = [enunciadoCorchetes, enunciadoRadicales, enunciadoProblema, enunciadoMental];
const EXPLICACION = [explicaCorchetes, explicaRadicales, explicaProblema, explicaMental];
const OBJETIVO = [6, 6, undefined, undefined];
const NO_SE_HACERLO = { es: 'No sé hacerlo', en: 'I don’t know how' };

arrancar({
  slug: '2e-combinadas-enteros',
  ejercicios: TX.ejercicios.map((x, i) => ({
    nombre: x.nombre,
    detalle: x.detalle,
    introduccion: x.introduccion,
    ...(OBJETIVO[i] ? { objetivo: OBJETIVO[i] } : {}),
    clave: item => claveDe(i + 1, item),
    generar: rng => generar(i + 1, rng),
    montar: MONTAR[i],
    enunciado: ENUNCIADO[i],
    explicacion: EXPLICACION[i],
    noLoSe: NO_SE_HACERLO,
  })),
});
