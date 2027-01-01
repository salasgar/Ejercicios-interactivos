// Práctica de 2.º «Combinadas y potencias de fracciones» (ficha 17 del reparto P2E): la interfaz (los `montar`) y la llamada a
// `arrancar`. La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-combinadas-fracciones.test.js`.
//
// Ejercicio 1: se escribe la fracción resultado (dos casillas y «+/−»). Ejercicio 2: se escribe el exponente (un entero) o la
// fracción que falta. Ejercicios 3 y 4: paso a paso (se toca la operación que va ahora, también una potencia, y se elige cuánto
// vale); un toque o un valor equivocados fallan el ítem, lo dicen y la app hace el paso bueno para seguir.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { campoEntero, fmt } from '../_comun/enteros.js';
import {
  html as htmlExp, htmlFraccion, aTexto, aplicarPaso, pasoCanonico, valorLiteral, nodoEn, aTextoExpresion,
} from '../_comun/fracciones.js';
import { TX as TX1 } from '../combinadas-fracciones/textos.js';
import { campoFraccion } from './campo.js';
import {
  generarEj1, clave1, esAciertoEj1, errorEj1, generarEj2, clave2, esAciertoEj2, errorEj2, pideBaseEj2,
  generarEj3, clave3, generarEj4, clave4, arbolDe, clasificarToque, opcionesDePasoX, opcionesOrdenadas,
} from './logica.js';
import { TX, expresion1, expresion2, explica1, explica2, explicaPasos, feedback, pistaDe } from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const cuenta = t => `<span class="cuenta">${t}</span>`;

// ─── Ejercicios 1 y 2: escribir la respuesta ───────────────────────────────────────

const enunciado1 = (it, { tt }) => `<p class="instruccion">${tt(TX.ej1.pregunta)}</p><div class="operacion">${expresion1(it)}</div>`;
const enunciado2 = (it, { tt }) => `<p class="instruccion">${tt(pideBaseEj2(it) ? TX.ej2.pide_base : TX.ej2.pide_exponente)}</p>
  <div class="operacion">${expresion2(it)}</div>`;

function montarEscrito({ enunciado, explica, esAcierto, errorDe, pideFraccion, conSigno, formato }) {
  return (contenedor, it, api) => {
    const { tt } = api;
    const fraccion = pideFraccion(it);
    contenedor.innerHTML = `${enunciado(it, api)}
      <div class="fila-campo"></div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const fila = contenedor.querySelector('.fila-campo');
    let campo;
    const comprobar = () => {
      const v = campo.valor();
      if (api.respondido() || v === null) return;
      campo.bloquear();
      boton.hidden = true;
      const acierto = esAcierto(it, v);
      const error = acierto ? null : errorDe(it, v);
      api.responder({
        acierto,
        html: textos => (acierto ? explica(it, textos) : feedback(formato(v), explica(it, textos), textos, error)),
        espera: 2800,
        ...(acierto ? {} : { error, respuesta: fraccion ? aTexto(v) : String(v) }),
      });
    };
    campo = fraccion
      ? campoFraccion(fila, {
        arriba: tt(TX.comunes.arriba), abajo: tt(TX.comunes.abajo), conSigno,
        alCambiar: v => { boton.disabled = v === null; }, alEnviar: comprobar,
      })
      : campoEntero(fila, { nombre: tt(TX.comunes.exponente), cifras: 2, boton, alEnviar: comprobar });
    boton.addEventListener('click', comprobar);
  };
}

const montar1 = montarEscrito({
  enunciado: enunciado1, explica: explica1, esAcierto: esAciertoEj1, errorDe: errorEj1,
  pideFraccion: () => true, conSigno: true, formato: v => htmlFraccion(v),
});
const montar2 = montarEscrito({
  enunciado: enunciado2, explica: explica2, esAcierto: esAciertoEj2, errorDe: errorEj2,
  pideFraccion: pideBaseEj2, conSigno: false, formato: v => (typeof v === 'number' ? fmt(v) : htmlFraccion(v)),
});

// ─── Ejercicios 3 y 4: paso a paso ─────────────────────────────────────────────────

const lineaHtml = (arbol, marcar = false) => htmlExp(arbol, { marcarOperadores: marcar });
const enunciadoPasos = (item, { tt }) => `<p class="instruccion">${tt(TX.toca)}</p>
  <div class="operacion">${lineaHtml(arbolDe(item.texto))}</div>`;

function textoToque(dato, { tt }) {
  return dato.error === 'derecha-a-izquierda' ? tt(TX1.mal_izquierda)(dato.canonico) : tt(TX.mal_jerarquia)(dato.canonico);
}
function textoFallo(primero, textos) {
  if (!primero) return '';
  if (primero.tipo === 'toque') return `${textoToque(primero, textos)} `;
  const pista = pistaDe(primero.error, primero.operacion);
  return `${textos.tt(TX1.mal_resultado)(primero.operacion, primero.bueno)} ${pista ? `${textos.tt(pista)} ` : ''}`;
}

function montarPasos(contenedor, item, api) {
  const { tt } = api;
  let arbol = arbolDe(item.texto);
  const historial = [];
  let primerFallo = null;
  let etapa = api.respondido() ? 'fin' : 'toca';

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
    linea.innerHTML = `${historial.length ? '= ' : ''}${lineaHtml(arbol, etapa === 'toca' && !acabado)}`;
    linea.classList.toggle('cf-linea--fin', acabado);
  };

  const aplicar = paso => {
    historial.push(lineaHtml(arbol));
    arbol = aplicarPaso(arbol, paso);
    pregunta.hidden = true;
    pregunta.innerHTML = '';
    if (valorLiteral(arbol) !== null) { etapa = 'fin'; pintar(); orden.hidden = true; terminar(); return; }
    etapa = 'toca';
    pintar();
  };

  function terminar() {
    const cadena = [...historial, lineaHtml(arbol)].join(' = ');
    api.responder({
      acierto: !primerFallo,
      html: textos => `${textoFallo(primerFallo, textos)}<span class="cf-cadena">${cadena}</span>`,
      espera: 2400,
      ...(primerFallo ? { error: primerFallo.error, respuesta: primerFallo.respuesta } : {}),
    });
  }

  function preguntarValor(paso) {
    etapa = 'valor';
    orden.hidden = true;
    pintar();
    const opciones = opcionesOrdenadas(opcionesDePasoX(arbol, paso));
    pregunta.hidden = false;
    pregunta.innerHTML = `<p class="instruccion">${tt(TX1.cuanto)(paso.operacion)}</p>`;
    const botones = elecciones(pregunta, {
      opciones: opciones.map(o => ({ valor: o.valor.clave(), html: htmlFraccion(o.valor) })),
      alElegir(valor) {
        if (etapa !== 'valor') return;
        etapa = 'espera';
        const elegida = opciones.find(o => o.valor.clave() === valor);
        botones.marcar([paso.valor.clave()], valor);
        if (elegida.error) {
          const bueno = htmlFraccion(paso.valor);
          primerFallo ??= { tipo: 'valor', error: elegida.error, operacion: paso.operacion, bueno, respuesta: elegida.valor.clave() };
          aviso.innerHTML = tt(TX1.mal_resultado)(paso.operacion, bueno);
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
    primerFallo ??= { tipo: 'toque', error: r.error, canonico: r.canonico.operacion, respuesta: aTextoExpresion(nodoEn(arbol, marca.dataset.ruta) ?? arbol) };
    aviso.innerHTML = textoToque(primerFallo, api);
    setTimeout(() => { aviso.textContent = ''; aplicar(r.canonico); }, 1800);
  });

  if (etapa === 'fin') {
    let x = arbol;
    for (let i = 0; i < 20 && valorLiteral(x) === null; i++) { historial.push(lineaHtml(x)); x = aplicarPaso(x, pasoCanonico(x)); }
    arbol = x;
    orden.hidden = true;
  }
  pintar();
}

// ─── La práctica ──────────────────────────────────────────────────────────────────

const ejercicio = (i, generar, clave, montar, enunciado, explicacion, noLoSe = NO_SE_HACERLO) => ({
  nombre: TX.ejercicios[i].nombre,
  detalle: TX.ejercicios[i].detalle,
  introduccion: TX[`ej${i + 1}`].introduccion,
  generar, clave, montar, enunciado, explicacion, noLoSe,
});

arrancar({
  slug: '2e-combinadas-fracciones',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montarPasos, enunciadoPasos, explicaPasos),
    ejercicio(3, generarEj4, clave4, montarPasos, enunciadoPasos, explicaPasos),
  ],
});
