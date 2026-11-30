// «Problemas de toda la unidad» (PU2, tarea 224), unidad 7. Cinco ejercicios: 1. ¿Qué tipo de problema es?  2. Velocidad
// 3. Cambio de moneda  4. La mejor oferta  5. ¿Tiene sentido la respuesta?
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, leerNumero } from '../_comun/piezas.js';
import { deTexto, cantidad } from '../_comun/proporcion.js';
import {
  TIPOS, generarTipo, generarOferta, errorOferta, generarSentido, MOTIVOS, generarVelocidad, errorVelocidad, unidadVelocidad,
  generarMoneda, errorMoneda, unidadMoneda,
} from './logica.js';
import {
  TX, TIPO, MOTIVO, enunciadoVelocidad, explicaVelocidad, feedbackVelocidad, PIDE_VELOCIDAD, enunciadoMoneda, explicaMoneda,
  feedbackMoneda, unidadMonedaTexto, enunciadoTipo, explicaTipo, feedbackTipo, enunciadoOferta, opcionesOferta, explicaOferta,
  feedbackOferta, enunciadoSentido, explicaSentido,
} from './textos.js';

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

const enunciadoT = (item, { idioma, tt }) => `
  <p class="instruccion instruccion--enunciado">${enunciadoTipo(item, idioma)}</p>
  <p class="instruccion"><strong>${tt(TX.tipo.pregunta)}</strong></p>`;

function montarTipo(contenedor, item, api) {
  const { tt } = api;
  contenedor.innerHTML = enunciadoT(item, api);
  const botones = elecciones(contenedor, {
    opciones: TIPOS.map(t => ({ valor: t, html: tt(TIPO[t]) })),
    clase: 'elecciones',
    alElegir(t) {
      if (api.respondido()) return;
      botones.marcar([item.tipo], t);
      if (t === item.tipo) return api.responder({ acierto: true, html: ({ idioma }) => explicaTipo(item, idioma) });
      api.responder({
        acierto: false,
        error: `confunde-con-${t}`,
        respuesta: t,
        html: ({ idioma }) => feedbackTipo(item, t, idioma),
        espera: 3200,
      });
    },
  });
}

// ─── Ejercicios 2 y 3: se escribe un número ───────────────────────────────────────

const campoHtml = (id, nombre) =>
  `<input type="text" class="campo-numero" id="${id}" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${nombre}">`;

/** Cajas de texto + «Comprobar»: `leer(valores)` da lo contestado (o null si no es válido) y `corregir(leido)` el error (null = bien). */
function montarEntrada(contenedor, item, api, { enun, campos, leer, corregir, explica, feedback }) {
  contenedor.innerHTML = `${enun}<p class="respuesta-linea">${campos.map((c, k) =>
    `<label class="etiqueta-campo" for="c${k}">${c.etiqueta}</label> ${campoHtml(`c${k}`, api.esc(c.nombre))} ${c.sufijo ?? ''}`).join(' ')}</p>
    <button type="button" class="comprobar" id="comprobar" disabled>${api.t.comprobar}</button>`;
  const cajas = campos.map((_, k) => contenedor.querySelector(`#c${k}`)), boton = contenedor.querySelector('#comprobar');
  const valores = () => cajas.map(c => c.value);
  const actualizar = () => {
    cajas.forEach(c => {
      const malo = c.value.trim() !== '' && leer(cajas.map(x => (x === c ? x.value : (x.value.trim() === '' ? '0' : x.value)))) === null;
      c.classList.toggle('campo-numero--malo', malo);
      c.setAttribute('aria-invalid', String(malo));
    });
    boton.disabled = leer(valores()) === null || api.respondido();
  };
  const comprobar = () => {
    const leido = leer(valores());
    if (api.respondido() || leido === null) return;
    cajas.forEach(c => { c.disabled = true; });
    boton.hidden = true;
    const error = corregir(leido);
    api.responder({
      acierto: error === null, error: error ?? undefined, respuesta: valores().map(v => v.trim()).join(' '),
      espera: error === null ? 2500 : 'boton',
      html: ({ idioma }) => (error === null ? explica(item, idioma) : feedback(item, error, idioma)),
    });
  };
  cajas.forEach(c => {
    c.addEventListener('input', actualizar);
    c.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); } });
  });
  boton.addEventListener('click', comprobar);
  actualizar();
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

const enunciadoV = (item, { idioma, tt }) => `
  <p class="instruccion instruccion--enunciado">${enunciadoVelocidad(item, idioma)}</p>
  <p class="instruccion"><strong>${tt(PIDE_VELOCIDAD[item.pregunta])}${item.pregunta === 't' ? tt({ es: ' (en horas y minutos)', en: ' (in hours and minutes)' }) : ''}</strong></p>`;

function montarVelocidad(contenedor, item, api) {
  const { idioma, tt } = api;
  const entero = t => { const n = leerNumero(t, idioma); return n !== null && Number.isInteger(n) && n >= 0 ? n : null; };
  const comun = { enun: enunciadoV(item, api), explica: explicaVelocidad, feedback: feedbackVelocidad, corregir: leida => errorVelocidad(item, leida) };
  if (item.pregunta === 't') {
    montarEntrada(contenedor, item, api, {
      ...comun,
      campos: [{ etiqueta: '', nombre: tt(TX.velocidad.campoT), sufijo: tt({ es: 'h', en: 'h' }) }, { etiqueta: '', nombre: tt(TX.velocidad.campoMin), sufijo: 'min' }],
      leer: ([h, m]) => { const a = h.trim() === '' && m.trim() !== '' ? 0 : entero(h), b = entero(m); return a === null || b === null ? null : cantidad(a * 60 + b, 'min'); },
    });
    return;
  }
  const unidad = unidadVelocidad(item.pregunta);
  montarEntrada(contenedor, item, api, {
    ...comun,
    campos: [{ etiqueta: '', nombre: tt(PIDE_VELOCIDAD[item.pregunta]), sufijo: unidad }],
    leer: ([x]) => deTexto(x, { unidad, idioma }),
  });
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

const enunciadoM = (item, { idioma, tt }) => `
  <p class="instruccion instruccion--enunciado">${enunciadoMoneda(item, idioma)}</p>
  <p class="instruccion"><strong>${tt({ es: 'Escribe la respuesta en ', en: 'Write the answer in ' })}${unidadMonedaTexto(item, idioma)}.</strong></p>`;

function montarMoneda(contenedor, item, api) {
  const { idioma, tt } = api;
  const unidad = unidadMoneda(item.pregunta);
  montarEntrada(contenedor, item, api, {
    enun: enunciadoM(item, api), explica: explicaMoneda, feedback: feedbackMoneda,
    campos: [{ etiqueta: '', nombre: unidadMonedaTexto(item, idioma), sufijo: unidad ?? unidadMonedaTexto(item, idioma) }],
    leer: ([x]) => deTexto(x, { unidad: unidad ?? undefined, idioma }),
    corregir: leida => errorMoneda(item, leida),
  });
}

// ─── Ejercicio 4 ───────────────────────────────────────────────────────────────

const enunciadoO = (item, { idioma }) => {
  const e = enunciadoOferta(item, idioma);
  return `<p class="instruccion instruccion--enunciado">${e.texto}</p><p class="instruccion"><strong>${e.pregunta}</strong></p>`;
};

function montarOferta(contenedor, item, api) {
  contenedor.innerHTML = enunciadoO(item, api);
  const textos = opcionesOferta(item, api.idioma);
  const botones = elecciones(contenedor, {
    opciones: textos.map((html, i) => ({ valor: i, html })),
    clase: 'elecciones elecciones--3',
    alElegir(i) {
      if (api.respondido()) return;
      botones.marcar([item.buena], i);
      if (i === item.buena) return api.responder({ acierto: true, html: ({ idioma }) => explicaOferta(item, idioma) });
      const error = errorOferta(item, i);
      api.responder({
        acierto: false,
        error,
        respuesta: String(i),
        html: ({ idioma }) => feedbackOferta(item, error, idioma),
        espera: 3400,
      });
    },
  });
}

// ─── Ejercicio 5 ───────────────────────────────────────────────────────────────

const enunciadoS = (item, { idioma }) => {
  const e = enunciadoSentido(item, idioma);
  return `<p class="instruccion instruccion--enunciado">${e.texto}</p><p class="dado">${e.dado}</p><p class="instruccion"><strong>${e.pregunta}</strong></p>`;
};

function montarSentido(contenedor, item, api) {
  const { tt } = api;
  contenedor.innerHTML = enunciadoS(item, api);
  const botones = elecciones(contenedor, {
    opciones: MOTIVOS.map(m => ({ valor: m, html: tt(MOTIVO[m]) })),
    clase: 'elecciones',
    alElegir(m) {
      if (api.respondido()) return;
      botones.marcar([item.motivo], m);
      if (m === item.motivo) return api.responder({ acierto: true, html: ({ idioma }) => explicaSentido(item, idioma) });
      api.responder({
        acierto: false,
        error: m === 'ok' ? 'da-por-buena-una-mala' : `confunde-con-${m}`,
        respuesta: m,
        html: ({ idioma }) => explicaSentido(item, idioma),
        espera: 3600,
      });
    },
  });
}

arrancar({
  slug: 'problemas-proporcion',
  ejercicios: [
    {
      nombre: TX.tipo.nombre, detalle: TX.tipo.detalle, introduccion: TX.tipo.introduccion,
      generar: generarTipo,
      clave: item => `${item.tipo}:${item.ctx}:${Object.values(item.v).join(',')}`,
      montar: montarTipo, enunciado: enunciadoT,
      explicacion: (item, { idioma }) => explicaTipo(item, idioma),
    },
    {
      nombre: TX.velocidad.nombre, detalle: TX.velocidad.detalle, introduccion: TX.velocidad.introduccion, noLoSe: TX.no_se_hacerlo,
      generar: generarVelocidad,
      clave: item => `${item.ctx}:${item.pregunta}:${Object.values(item.v).join(',')}`,
      montar: montarVelocidad, enunciado: enunciadoV,
      explicacion: (item, { idioma }) => explicaVelocidad(item, idioma),
    },
    {
      nombre: TX.moneda.nombre, detalle: TX.moneda.detalle, introduccion: TX.moneda.introduccion, noLoSe: TX.no_se_hacerlo,
      generar: generarMoneda,
      clave: item => `${item.ctx}:${item.pregunta}:${Object.values(item.v).join(',')}`,
      montar: montarMoneda, enunciado: enunciadoM,
      explicacion: (item, { idioma }) => explicaMoneda(item, idioma),
    },
    {
      nombre: TX.oferta.nombre, detalle: TX.oferta.detalle, introduccion: TX.oferta.introduccion,
      generar: generarOferta,
      clave: item => `${item.prod}:${item.e.flat().join(',')}`,
      montar: montarOferta, enunciado: enunciadoO,
      explicacion: (item, { idioma }) => explicaOferta(item, idioma),
    },
    {
      nombre: TX.sentido.nombre, detalle: TX.sentido.detalle, introduccion: TX.sentido.introduccion,
      generar: generarSentido,
      clave: item => `${item.motivo}:${item.ctx}:${item.mostrado}:${item.total ?? Object.values(item.v).join(',')}`,
      montar: montarSentido, enunciado: enunciadoS,
      explicacion: (item, { idioma }) => explicaSentido(item, idioma),
    },
  ],
});
