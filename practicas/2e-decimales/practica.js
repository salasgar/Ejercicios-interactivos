// Práctica de 2.º «Operaciones con decimales» (ficha 18 del reparto P2E): la interfaz (los `montar`) y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-decimales.test.js`.
//
// Ejercicios 1 y 4: se escribe el resultado (un campo decimal). Ejercicio 3: dos botones, «mayor que N» o «menor que N».
// Ejercicio 2: paso a paso (se toca la operación que va ahora y se elige cuánto vale); un toque o un valor equivocados fallan
// el ítem, lo dicen y la app hace el paso bueno para seguir.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { deTexto, aTexto } from '../_comun/decimales.js';
import { aplicarPaso, pasoCanonico, valorLiteral, nodoEn, aTextoExpresion } from '../_comun/fracciones.js';
import {
  generarEj1, clave1, errorEj1, generarEj2, clave2, generarEj3, clave3, respuestaEj3, errorEj3,
  generarEj4, clave4, errorEj4, arbolDe, clasificarToque, opcionesDePasoDec, opcionesOrdenadas, operacionDe,
  htmlDecimal, txt,
} from './logica.js';
import {
  TX, num, expresion1, expresion3, expresion4, explica1, explicaPasos, explica3, explica4, feedback, pistaDe,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const cuenta = t => `<span class="cuenta">${t}</span>`;

// ─── Ejercicios 1 y 4: escribir el resultado ───────────────────────────────────────

const enunciado1 = (it, { tt, idioma }) => `<p class="instruccion">${tt(TX.ej1.pregunta)}</p><div class="operacion">${expresion1(it, idioma)}</div>`;
const enunciado4 = (it, { tt, idioma }) => `<p class="instruccion">${tt(it.tipo === 'suma' ? TX.ej4.pregunta_suma : TX.ej4.pregunta)}</p><div class="operacion">${expresion4(it, idioma)}</div>`;

function montarEscrito({ enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, api)}
      <input type="text" class="campo-numero campo-numero--decimal" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.resultado))}">
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const boton = contenedor.querySelector('.comprobar');
    const leer = () => deTexto(campo.value);
    const actualizar = () => {
      const malo = campo.value.trim() !== '' && leer() === null;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      boton.disabled = leer() === null || api.respondido();
    };
    const comprobar = () => {
      const v = leer();
      if (api.respondido() || v === null) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, v);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(aTexto(v, idioma), explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: aTexto(v, 'en') }),
      });
    };
    campo.addEventListener('input', actualizar);
    campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campo.focus({ preventScroll: true });
  };
}

const montar1 = montarEscrito({ enunciado: enunciado1, explica: explica1, errorDe: errorEj1 });
const montar4 = montarEscrito({ enunciado: enunciado4, explica: explica4, errorDe: errorEj4 });

// ─── Ejercicio 3: ¿más o menos? ───────────────────────────────────────────────────

const enunciado3 = (it, { tt, idioma }) => `<p class="instruccion">${tt(TX.ej3.pregunta)}</p><div class="operacion">${expresion3(it, idioma)}</div>`;

function montar3(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = enunciado3(it, api);
  const n = num(it.n, idioma);
  const bien = respuestaEj3(it);
  const botones = elecciones(contenedor, {
    opciones: ['mayor', 'menor'].map(v => ({ valor: v, html: tt(TX.ej3[v](n)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([bien], elegida);
      const error = errorEj3(it, elegida);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica3(it, textos) : feedback(textos.tt(TX.ej3[elegida](n)), explica3(it, textos), textos, error, { eleccion: true })),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: elegida }),
      });
    },
  });
}

// ─── Ejercicio 2: paso a paso ─────────────────────────────────────────────────────

const enunciadoPasos = (item, { tt, idioma }) => `<p class="instruccion">${tt(TX.toca)}</p>
  <div class="operacion">${htmlDecimal(arbolDe(item.texto), idioma)}</div>`;

function textoToque(dato, { tt, idioma }) {
  const op = operacionDe(dato.canonico, idioma);
  return dato.error === 'derecha-a-izquierda' ? tt(TX.mal_izquierda)(op) : tt(TX.mal_jerarquia)(op);
}

function montarPasos(contenedor, item, api) {
  const { tt, idioma } = api;
  let arbol = arbolDe(item.texto);
  const historial = [];
  let primerFallo = null;
  let etapa = api.respondido() ? 'fin' : 'toca';
  const linea0 = (x, marcar = false) => htmlDecimal(x, idioma, { marcar });

  contenedor.innerHTML = `
    <p class="instruccion" id="orden">${tt(TX.toca)}</p>
    <div class="cf-historial"></div>
    <div class="operacion cf-linea" role="group"></div>
    <div class="cf-pregunta" hidden></div>
    <p class="cf-aviso" role="status"></p>`;
  const orden = contenedor.querySelector('#orden');
  const caja = contenedor.querySelector('.cf-historial');
  const linea = contenedor.querySelector('.cf-linea');
  const pregunta = contenedor.querySelector('.cf-pregunta');
  const aviso = contenedor.querySelector('.cf-aviso');

  const pintar = () => {
    caja.innerHTML = historial.map((h, i) => `<div class="cf-hist">${i ? '= ' : ''}${h}</div>`).join('');
    const acabado = valorLiteral(arbol) !== null;
    linea.innerHTML = `${historial.length ? '= ' : ''}${linea0(arbol, etapa === 'toca' && !acabado)}`;
    linea.classList.toggle('cf-linea--fin', acabado);
  };

  const aplicar = paso => {
    historial.push(linea0(arbol));
    arbol = aplicarPaso(arbol, paso);
    pregunta.hidden = true;
    pregunta.innerHTML = '';
    if (valorLiteral(arbol) !== null) { etapa = 'fin'; pintar(); orden.hidden = true; terminar(); return; }
    etapa = 'toca';
    pintar();
  };

  function terminar() {
    const cadena = [...historial, linea0(arbol)].join(' = ');
    api.responder({
      acierto: !primerFallo,
      html: textos => `${primerFallo ? textoFallo(primerFallo, textos) : ''}<span class="cf-cadena">${cadena}</span>`,
      espera: 2400,
      ...(primerFallo ? { error: primerFallo.error, respuesta: primerFallo.respuesta } : {}),
    });
  }

  function textoFallo(primero, textos) {
    if (primero.tipo === 'toque') return `${textoToque(primero, textos)} `;
    const pista = pistaDe(primero.error);
    return `${textos.tt(TX.mal_resultado)(primero.operacion, primero.bueno)} ${pista ? `${textos.tt(pista)} ` : ''}`;
  }

  function preguntarValor(paso) {
    etapa = 'valor';
    orden.hidden = true;
    pintar();
    const opciones = opcionesOrdenadas(opcionesDePasoDec(arbol, paso, item.texto));
    const operacion = operacionDe(paso, idioma);
    pregunta.hidden = false;
    pregunta.innerHTML = `<p class="instruccion">${tt(TX.cuanto)(operacion)}</p>`;
    const botones = elecciones(pregunta, {
      opciones: opciones.map(o => ({ valor: txt(o.valor), html: aTexto(o.valor, idioma) })),
      alElegir(valor) {
        if (etapa !== 'valor') return;
        etapa = 'espera';
        const elegida = opciones.find(o => txt(o.valor) === valor);
        const bueno = opciones.find(o => o.error === null).valor;
        botones.marcar([txt(bueno)], valor);
        if (elegida.error) {
          const textoBueno = aTexto(bueno, idioma);
          primerFallo ??= { tipo: 'valor', error: elegida.error, operacion, bueno: textoBueno, respuesta: valor };
          aviso.innerHTML = tt(TX.mal_resultado)(operacion, textoBueno);
          setTimeout(() => { aviso.textContent = ''; aplicar(paso); }, 1500);
        } else aplicar(paso);
      },
    });
  }

  linea.addEventListener('click', ev => {
    const marca = ev.target.closest('.frac-op');
    if (!marca || etapa !== 'toca' || api.respondido()) return;
    const r = clasificarToque(arbol, marca.dataset.ruta);
    if (r.valido) { preguntarValor(r.paso); return; }
    etapa = 'espera';
    marca.classList.add('frac-op--mal');
    primerFallo ??= { tipo: 'toque', error: r.error, canonico: r.canonico, respuesta: aTextoExpresion(nodoEn(arbol, marca.dataset.ruta) ?? arbol) };
    aviso.innerHTML = textoToque(primerFallo, api);
    setTimeout(() => { aviso.textContent = ''; aplicar(r.canonico); }, 1800);
  });

  if (etapa === 'fin') {
    let x = arbol;
    for (let i = 0; i < 20 && valorLiteral(x) === null; i++) { historial.push(linea0(x)); x = aplicarPaso(x, pasoCanonico(x)); }
    arbol = x;
    orden.hidden = true;
  }
  pintar();
}

// ─── La práctica ──────────────────────────────────────────────────────────────────

const ejercicio = (i, generar, clave, montar, enunciado, explicacion) => ({
  nombre: TX.ejercicios[i].nombre,
  detalle: TX.ejercicios[i].detalle,
  introduccion: TX[`ej${i + 1}`].introduccion,
  generar, clave, montar, enunciado, explicacion, noLoSe: NO_SE_HACERLO,
});

arrancar({
  slug: '2e-decimales',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montarPasos, enunciadoPasos, explicaPasos),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
  ],
});
