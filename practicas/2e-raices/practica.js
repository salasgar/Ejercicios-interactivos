// Práctica de 2.º «Raíces cuadradas» (ficha 15 del reparto P2E): la interfaz (los `montar`) y la llamada a
// `arrancar`. La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-raices.test.js`.

import { arrancar } from '../_comun/base.js';
import { campoNumero, elecciones } from '../_comun/piezas.js';
import { fmt, campoEntero } from '../_comun/enteros.js';
import { leerDecimal, aTexto } from '../_comun/decimales.js';
import {
  generarEj1, clave1, esAciertoEj1, errorEj1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, esAciertoEj3Entre, errorEj3Entre, esAciertoEj3Decimas, errorEj3Decimas,
  generarEj4, clave4, esAciertoEj4, errorEj4,
  generarEj5, clave5, esAciertoEj5, errorEj5, contextoEj5, areaEj5,
} from './logica.js';
import {
  TX, expresion1, expresion2, opcion2, expresion3, expresion4,
  explica1, explica2, explica3, explica4, explica5, feedback, pistaError,
} from './textos.js';

const EJERCICIO = new Map([[explica1, 1], [explica2, 2], [explica3, 3], [explica4, 4], [explica5, 5]]);
const suma = (it, explica, suyo, { acierto, error }, api) => api.responder({
  acierto,
  html: textos => (acierto ? explica(it, textos) : feedback(suyo, explica(it, textos), textos, error ? pistaError(EJERCICIO.get(explica), it, error) : null)),
  espera: 2500,
  ...(acierto ? {} : { error, respuesta: suyo }),
});

// ─── Ejercicio 1: raíz exacta y x² = a ─────────────────────────────────────────────────

const enunciado1 = (it, { tt }) => `
  <p class="instruccion">${tt(it.tipo === 'raiz' ? TX.ej1.pregunta_raiz : TX.ej1.pregunta_ecuacion)}</p>
  <div class="operacion">${expresion1(it)}</div>`;

function montar1(contenedor, it, api) {
  if (it.tipo === 'raiz') {
    contenedor.innerHTML = `${enunciado1(it, api)}
      <div class="campo"></div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const comprobar = valor => {
      if (api.respondido() || valor === null) return;
      campo.bloquear();
      boton.hidden = true;
      const acierto = esAciertoEj1(it, valor);
      suma(it, explica1, fmt(valor), { acierto, error: errorEj1(it, valor) }, api);
    };
    const campo = campoEntero(contenedor.querySelector('.campo'), { nombre: api.tt(TX.ej1.campo), cifras: 3, boton, alEnviar: comprobar });
    boton.addEventListener('click', () => comprobar(campo.valor()));
    return;
  }
  contenedor.innerHTML = `${enunciado1(it, api)}
    <div class="ecuacion-casillas" role="group"><span>x =</span><span class="c1"></span><span>${api.tt(TX.ej1.o)}</span><span>x =</span><span class="c2"></span></div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => { boton.disabled = c1.valor() === null || c2.valor() === null; };
  const comprobar = () => {
    const a = c1.valor();
    const b = c2.valor();
    if (api.respondido() || a === null || b === null) return;
    c1.bloquear();
    c2.bloquear();
    boton.hidden = true;
    suma(it, explica1, `x = ${fmt(a)} ${api.tt(TX.ej1.o)} x = ${fmt(b)}`, { acierto: esAciertoEj1(it, a, b), error: errorEj1(it, a, b) }, api);
  };
  const c1 = campoEntero(contenedor.querySelector('.c1'), { nombre: api.tt(TX.ej1.x1), cifras: 3, alEnviar: comprobar });
  const c2 = campoEntero(contenedor.querySelector('.c2'), { nombre: api.tt(TX.ej1.x2), cifras: 3, alEnviar: comprobar });
  c1.elemento.addEventListener('input', actualizar);
  c2.elemento.addEventListener('input', actualizar);
  boton.addEventListener('click', comprobar);
}

// ─── Ejercicio 2: operaciones inversas (elegir entre cuatro) ─────────────────────────────

const enunciado2 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej2.pregunta)}</p>
  <div class="operacion">${expresion2(it)}</div>`;

function montar2(contenedor, it, api) {
  contenedor.innerHTML = enunciado2(it, api);
  const botones = elecciones(contenedor, {
    opciones: it.opciones.map(v => ({ valor: v === null ? 'no' : String(v), html: opcion2(v, api) })),
    alElegir(texto) {
      if (api.respondido()) return;
      const valor = texto === 'no' ? null : Number(texto);
      botones.marcar([it.correcta === null ? 'no' : String(it.correcta)], texto);
      suma(it, explica2, opcion2(valor, api), { acierto: esAciertoEj2(it, valor), error: errorEj2(it, valor) }, api);
    },
  });
}

// ─── Ejercicio 3: entre dos enteros / a las décimas ──────────────────────────────────────

const enunciado3 = (it, { tt }) => `
  <p class="instruccion">${tt(it.tipo === 'entre' ? TX.ej3.pregunta_entre : TX.ej3.pregunta_decimas)}</p>
  <div class="operacion">${expresion3(it)}</div>`;

function montar3(contenedor, it, api) {
  if (it.tipo === 'entre') {
    contenedor.innerHTML = enunciado3(it, api);
    const botones = elecciones(contenedor, {
      opciones: it.opciones.map(k => ({ valor: String(k), html: api.tt(TX.ej3.par)(k, k + 1) })),
      alElegir(texto) {
        if (api.respondido()) return;
        const k = Number(texto);
        botones.marcar([String(it.correcta)], texto);
        suma(it, explica3, api.tt(TX.ej3.par)(k, k + 1), { acierto: esAciertoEj3Entre(it, k), error: errorEj3Entre(it, k) }, api);
      },
    });
    return;
  }
  contenedor.innerHTML = `${enunciado3(it, api)}
    <div class="campo"></div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.inputMode = 'decimal';
  campo.className = 'campo-numero';
  campo.autocomplete = 'off';
  campo.spellcheck = false;
  campo.style.setProperty('--cifras', 5);
  campo.setAttribute('aria-label', api.tt(TX.ej3.campo));
  contenedor.querySelector('.campo').append(campo);
  const leido = () => leerDecimal(campo.value);
  campo.addEventListener('input', () => { boton.disabled = leido() === null; });
  const comprobar = () => {
    const d = leido();
    if (api.respondido() || d === null) return;
    campo.disabled = true;
    boton.hidden = true;
    suma(it, explica3, aTexto(d, api.idioma), { acierto: esAciertoEj3Decimas(it, d), error: errorEj3Decimas(it, d) }, api);
  };
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); } });
  boton.addEventListener('click', comprobar);
}

// ─── Ejercicios 4 y 5: un campo con un número natural ────────────────────────────────────

function montarNatural(contenedor, enunciado, api, { unidad = '', nombre, alResponder }) {
  contenedor.innerHTML = `${enunciado}
    <div class="campo-con-unidad"><span class="c"></span>${unidad ? `<span class="unidad">${unidad}</span>` : ''}</div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const comprobar = valor => {
    if (api.respondido() || valor === null) return;
    campo.bloquear();
    boton.hidden = true;
    alResponder(valor);
  };
  const campo = campoNumero(contenedor.querySelector('.c'), { nombre, cifras: 4, idioma: api.idioma, boton, alEnviar: comprobar });
  boton.addEventListener('click', () => comprobar(campo.valor()));
}

const enunciado4 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej4.pregunta)}</p>
  <div class="operacion">${expresion4(it)}</div>`;
const montar4 = (contenedor, it, api) => montarNatural(contenedor, enunciado4(it, api), api, {
  nombre: api.tt(TX.ej4.campo),
  alResponder: v => suma(it, explica4, String(v), { acierto: esAciertoEj4(it, v), error: errorEj4(it, v) }, api),
});

const enunciado5 = (it, { tt }) => `<p class="instruccion">${tt(TX.ej5[it.ctx])(areaEj5(it))}</p>`;
const montar5 = (contenedor, it, api) => montarNatural(contenedor, enunciado5(it, api), api, {
  unidad: contextoEj5(it).unidad,
  nombre: api.tt(TX.ej5.campo),
  alResponder: v => suma(it, explica5, `${v} ${contextoEj5(it).unidad}`, { acierto: esAciertoEj5(it, v), error: errorEj5(it, v) }, api),
});

// ─── La práctica ─────────────────────────────────────────────────────────────────────────

const ejercicio = (i, generar, clave, montar, enunciado, explicacion) => ({
  nombre: TX.ejercicios[i].nombre,
  detalle: TX.ejercicios[i].detalle,
  introduccion: TX[`ej${i + 1}`].introduccion,
  generar,
  clave,
  montar,
  enunciado,
  explicacion,
  noLoSe: TX.comunes.no_se_hacerlo,
});

arrancar({
  slug: '2e-raices',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
    ejercicio(4, generarEj5, clave5, montar5, enunciado5, explica5),
  ],
});
