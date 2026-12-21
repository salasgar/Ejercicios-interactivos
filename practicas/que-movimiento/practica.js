// «¿Qué movimiento es?» (PU2, tarea 267). Tres ejercicios de la unidad 8 (U8-5C-11 y la propuesta U8-5C-12):
//   1. ¿Qué movimiento es?   F y F′ sin ayudas: traslación, giro o simetría
//   2. Elige la imagen       cuatro figuras: la traslación, el giro, la simetría o la que no es igual
//   3. Descríbelo            los cuadros de una traslación (dos campos y su sentido) o el giro (90° horario, antihorario o 180°)
// La lógica está en `logica.js`; las frases, las figuras y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, campoNumero } from '../_comun/piezas.js';
import {
  TIPOS, OPCIONES_GIRO, generarQue, generarElige, generarDescribe, claveItem, errorQue, errorElige, errorTraslacion, errorGiro, buenaGiro,
} from './logica.js';
import {
  TX, INTRO, LETRAS, etiquetaMov, GIRO, figuraSuelta, enunciadoQue, explicaQue, feedbackQue, enunciadoElige, explicaElige,
  feedbackElige, enunciadoDescribe, explicaDescribe, feedbackTraslacion, feedbackGiro, escritoTraslacion,
} from './textos.js';

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

function montarQue(contenedor, item, api) {
  contenedor.innerHTML = enunciadoQue(item, api.idioma);
  const botones = elecciones(contenedor, {
    opciones: TIPOS.map(t => ({ valor: t, html: etiquetaMov(t, api.idioma) })),
    alElegir(t) {
      if (api.respondido()) return;
      botones.marcar([item.tipo], t);
      if (t === item.tipo) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaQue(item, idioma) });
      const error = errorQue(item, t);
      api.responder({ acierto: false, espera: 'boton', error, respuesta: etiquetaMov(t, 'es'), html: ({ idioma }) => feedbackQue(item, t, error, idioma) });
    },
  });
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

function montarElige(contenedor, item, api) {
  contenedor.innerHTML = enunciadoElige(item, api.idioma);
  const caja = document.createElement('div');
  caja.className = 'figuras-4';
  caja.setAttribute('role', 'group');
  caja.innerHTML = item.candidatos.map((c, i) => `
    <button type="button" class="eleccion figura-opcion" data-i="${i}" aria-label="${LETRAS[i]}">
      <span class="figura-opcion__letra" aria-hidden="true">${LETRAS[i]}</span>${figuraSuelta(c.vertices, api.idioma)}
    </button>`).join('');
  contenedor.append(caja);
  const botones = [...caja.querySelectorAll('.figura-opcion')];
  botones.forEach((b, i) => b.addEventListener('click', () => {
    if (api.respondido()) return;
    botones.forEach((x, j) => {
      x.disabled = true;
      if (j === item.buena) x.classList.add('eleccion--correcta');
      else if (j === i) x.classList.add('eleccion--mal');
    });
    if (i === item.buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaElige(item, idioma) });
    api.responder({ acierto: false, espera: 'boton', error: errorElige(item, i), respuesta: LETRAS[i], html: ({ idioma }) => feedbackElige(item, i, idioma) });
  }));
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

function filaEje(contenedor, api, nombre, rotulo, sentidos, alCambiar) {
  const fila = document.createElement('div');
  fila.className = 'fila-campo fila-eje';
  contenedor.append(fila);
  const rot = document.createElement('span');
  rot.className = 'fila-eje__rotulo';
  rot.textContent = api.tt(rotulo);
  fila.append(rot);
  const campo = campoNumero(fila, { nombre: api.tt(nombre), cifras: 2, idioma: api.idioma });
  const unidad = document.createElement('span');
  unidad.className = 'fila-eje__unidad';
  unidad.textContent = api.tt(TX.describe.cuadros);
  fila.append(unidad);
  let dir = null;
  const botones = sentidos.map(s => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'eleccion eleccion--dir';
    b.textContent = api.tt(TX.describe.dirs[s]);
    b.addEventListener('click', () => {
      dir = s;
      botones.forEach(x => x.classList.toggle('eleccion--marcada', x === b));
      alCambiar();
    });
    fila.append(b);
    return b;
  });
  campo.elemento.addEventListener('input', alCambiar);
  const numero = () => campo.valor();
  return {
    listo: () => numero() !== null && (numero() === 0 || dir !== null),
    firmado: () => (numero() === 0 ? 0 : dir === sentidos[0] ? numero() : -numero()),
    bloquear() { campo.bloquear(); botones.forEach(b => { b.disabled = true; }); },
  };
}

function montarTraslacion(contenedor, item, api) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'comprobar';
  boton.disabled = true;
  boton.textContent = api.t.comprobar;
  const actualizar = () => { boton.disabled = !(horizontal.listo() && vertical.listo()); };
  const horizontal = filaEje(contenedor, api, TX.describe.campoX, TX.describe.rotuloX, ['derecha', 'izquierda'], actualizar);
  const vertical = filaEje(contenedor, api, TX.describe.campoY, TX.describe.rotuloY, ['arriba', 'abajo'], actualizar);
  contenedor.append(boton);
  boton.addEventListener('click', () => {
    if (api.respondido() || boton.disabled) return;
    const dxa = horizontal.firmado(), dya = vertical.firmado();
    horizontal.bloquear();
    vertical.bloquear();
    boton.hidden = true;
    const error = errorTraslacion(item, dxa, dya);
    if (error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaDescribe(item, idioma) });
    api.responder({
      acierto: false, espera: 'boton', error, respuesta: escritoTraslacion(dxa, dya, 'es').replace(/<[^>]+>/g, ''),
      html: ({ idioma }) => feedbackTraslacion(item, dxa, dya, error, idioma),
    });
  });
}

function montarGiro(contenedor, item, api) {
  const botones = elecciones(contenedor, {
    opciones: OPCIONES_GIRO.map(o => ({ valor: o, html: GIRO[o][api.idioma] })),
    alElegir(op) {
      if (api.respondido()) return;
      const buena = buenaGiro(item);
      botones.marcar([buena], op);
      if (op === buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaDescribe(item, idioma) });
      const error = errorGiro(item, op);
      api.responder({ acierto: false, espera: 'boton', error, respuesta: GIRO[op].es, html: ({ idioma }) => feedbackGiro(item, op, error, idioma) });
    },
  });
}

function montarDescribe(contenedor, item, api) {
  contenedor.innerHTML = enunciadoDescribe(item, api.idioma);
  (item.sub === 'a' ? montarTraslacion : montarGiro)(contenedor, item, api);
}

arrancar({
  slug: 'que-movimiento',
  ejercicios: [
    {
      nombre: TX.que.nombre, detalle: TX.que.detalle, introduccion: INTRO.que,
      generar: generarQue, clave: claveItem,
      montar: montarQue, enunciado: (item, { idioma }) => enunciadoQue(item, idioma),
      explicacion: (item, { idioma }) => explicaQue(item, idioma),
    },
    {
      nombre: TX.elige.nombre, detalle: TX.elige.detalle, introduccion: INTRO.elige,
      generar: generarElige, clave: claveItem,
      montar: montarElige, enunciado: (item, { idioma }) => enunciadoElige(item, idioma),
      explicacion: (item, { idioma }) => explicaElige(item, idioma),
    },
    {
      nombre: TX.describe.nombre, detalle: TX.describe.detalle, introduccion: INTRO.describe,
      generar: generarDescribe, clave: claveItem,
      montar: montarDescribe, enunciado: (item, { idioma }) => enunciadoDescribe(item, idioma),
      explicacion: (item, { idioma }) => explicaDescribe(item, idioma),
      noLoSe: TX.describe.noLoSe,
    },
  ],
});
