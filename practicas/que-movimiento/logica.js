// Práctica «¿Qué movimiento es?» (PU2, tarea 267, unidad 8, paquete 5, sesión 18): generadores y comprobaciones
// PUROS. Las figuras son las de FIGURAS_ASIMETRICAS de ../_comun/geometria.js (sin ejes ni giro propio) en una de
// sus ocho orientaciones; la imagen la calcula `movimiento` de geometria.js, con enteros. La interfaz está en
// practica.js y los textos en textos.js. Pruebas: tests/practicas-que-movimiento.test.js.
//
// Ítems (todos los vértices son enteros; `original` e `imagen` son listas [x, y] con el eje y hacia arriba):
//   «¿Qué movimiento es?»  { tipo, figura, orient, original, imagen, ancho, alto, clave, dx, dy | centro, angulo, sentido | eje, hueco }
//   «Elige la imagen»      { pedido, figura, original, ancho, alto, candidatos: [{ vertices, rol }], buena, clave }
//   «Descríbelo» (a)       { sub: 'a', …ítem de traslación }  (b) { sub: 'b', …ítem de giro, opciones }

import {
  FIGURAS_ASIMETRICAS, movimiento, figuraNoCongruente, huellaCaso, claveGiro, ErrorGeometria,
} from '../_comun/geometria.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from './reserva.js';

export const ANCHO = 12;
export const ALTO = 8;
export const LADO_MINI = 6;
export const TIPOS = Object.freeze(['traslacion', 'giro', 'simetria']);
export const OPCIONES_GIRO = Object.freeze(['90-horario', '90-antihorario', '180']);

const num = f => f.num / f.den;
export const aNumeros = v => v.map(([x, y]) => [num(x), num(y)]);
const normalizar = v => {
  const mx = Math.min(...v.map(p => p[0])), my = Math.min(...v.map(p => p[1]));
  return v.map(([x, y]) => [x - mx, y - my]);
};
export const caja = v => [Math.max(...v.map(p => p[0])), Math.max(...v.map(p => p[1]))];
export const mover = (v, dx, dy) => v.map(([x, y]) => [x + dx, y + dy]);
const mismos = (a, b) => a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1]);
const cuartos = (v, k) => { for (let i = 0; i < k; i++) v = v.map(([x, y]) => [-y, x]); return v; };

/** La figura en una de sus ocho orientaciones (k cuartos de vuelta tras el espejo), con la esquina en el origen. */
export function variante(base, k, espejo) {
  const v = base.map(p => [...p]);
  return normalizar(cuartos(espejo ? v.map(([x, y]) => [-x, y]) : v, k));
}
/** Espejo (a derecha o izquierda: 'v'; arriba o abajo: 'h') o k cuartos de vuelta, con la esquina en el origen. */
export const espejar = (v, eje) => normalizar(v.map(([x, y]) => (eje === 'v' ? [-x, y] : [x, -y])));
export const girado = (v, k) => normalizar(cuartos(v, k));

const reintentar = (fn, veces = 600) => {
  for (let i = 0; i < veces; i++) {
    try { const r = fn(); if (r) return r; } catch (e) { if (!(e instanceof ErrorGeometria)) throw e; }
  }
  throw new Error('que-movimiento: no se ha podido montar un ítem');
};

const figuraAzar = rng => {
  const base = rng.elegir(FIGURAS_ASIMETRICAS);
  const k = rng.entero(0, 3), espejo = rng.azar() < 0.5;
  return { id: base.id, orient: `${k}${espejo ? 'e' : ''}`, v: variante(base.vertices, k, espejo) };
};

// ─── «¿Qué movimiento es?» y «Descríbelo»: una figura, su movimiento y su imagen ──────────────────

/**
 * Un movimiento calculado por geometria.js. `tipo`: 'traslacion' | 'giro' | 'simetria'. Opciones:
 * traslación { cero: 'x' | 'y' | null }, giro { angulo, sentido }.
 */
export function construir(rng, tipo, op = {}) {
  const angulo = op.angulo ?? (rng.azar() < 1 / 3 ? 180 : 90);
  const sentido = angulo === 180 ? null : (op.sentido ?? rng.elegir(['horario', 'antihorario']));
  return reintentar(() => {
    const { id, orient, v: f } = figuraAzar(rng);
    const [w, h] = caja(f);
    const it = { tipo, figura: id, orient, ancho: ANCHO, alto: ALTO };
    let original, r;
    if (tipo === 'simetria') {
      const vertical = rng.azar() < 0.6;
      const hueco = rng.elegir([0, 0, 1, 1, 2, 3]);
      const [a, A] = vertical ? [w, ANCHO] : [h, ALTO];
      const libre = A - (2 * a + 2 * hueco);
      if (libre < 0) return null;
      const p = rng.entero(0, libre), k = p + a + hueco;
      const figuraALaIzquierda = rng.azar() < 0.5;
      const pos = figuraALaIzquierda ? p : p + a + 2 * hueco;
      const o2 = vertical ? rng.entero(0, ALTO - h) : rng.entero(0, ANCHO - w);
      original = vertical ? mover(f, pos, o2) : mover(f, o2, pos);
      const eje = [vertical ? 'vertical' : 'horizontal', k];
      r = movimiento({ tipo, vertices: original, eje, mostrarAyuda: false, ancho: ANCHO, alto: ALTO });
      Object.assign(it, { eje, hueco, lado: figuraALaIzquierda ? 'a' : 'b', clave: `simetria|${id}|${orient}|${eje[0]}|${hueco}|${figuraALaIzquierda ? 'a' : 'b'}` });
    } else {
      const ox = rng.entero(0, ANCHO - w), oy = rng.entero(0, ALTO - h);
      original = mover(f, ox, oy);
      if (tipo === 'traslacion') {
        let dx = rng.entero(-7, 7), dy = rng.entero(-5, 5);
        if (op.cero === 'x') dx = 0;
        else if (op.cero === 'y') dy = 0;
        else if (op.cero === null) { if (dx === 0 || dy === 0) return null; }
        if (dx === 0 && dy === 0) return null;
        r = movimiento({ tipo, vertices: original, dx, dy, mostrarAyuda: false, ancho: ANCHO, alto: ALTO });
        Object.assign(it, { dx, dy, clave: `traslacion|${id}|${orient}|${dx},${dy}` });
      } else {
        const centro = rng.azar() < 0.5
          ? original[rng.entero(0, original.length - 1)]
          : [ox + rng.entero(-1, w + 1), oy + rng.entero(-1, h + 1)];
        if (centro[0] < 0 || centro[0] > ANCHO || centro[1] < 0 || centro[1] > ALTO) return null;
        r = movimiento({ tipo, vertices: original, centro, angulo, sentido, mostrarAyuda: false, ancho: ANCHO, alto: ALTO });
        Object.assign(it, { centro, angulo, sentido, clave: `giro|${id}|${orient}|${claveGiro(angulo, sentido)}|${centro[0] - ox},${centro[1] - oy}` });
      }
    }
    const imagen = aNumeros(r.datos.imagen);
    if (!imagen.every(p => p.every(Number.isInteger))) return null;
    return { ...it, original, imagen };
  });
}

// ─── Casos reservados ──────────────────────────────────────────────────────────────────────────

/** La huella de un ítem (la clave contiene la figura, su orientación y los datos del movimiento). */
export const huellaDe = it => huellaCaso('movimiento', { clave: it.clave });
export const esReservado = it => HUELLAS_EXAMEN.has(huellaDe(it)) || CASOS_HOJA.some(c => c.clave === it.clave);
export const sinReservados = generar => rng => {
  for (let i = 0; i < 200; i++) { const it = generar(rng); if (!esReservado(it)) return it; }
  throw new Error('que-movimiento: todo reservado');
};

export const claveItem = it => it.clave;

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────────────────────

export const generarQue = sinReservados(rng => construir(rng, TIPOS[rng.entero(0, 2)]));

/** Qué se ha confundido al contestar `resp` cuando era `it.tipo` (id del error). */
export function errorQue(it, resp) {
  if (resp === it.tipo) return null;
  if (it.tipo === 'giro' && resp === 'simetria') return it.angulo === 180 ? 'simetria-por-giro-180' : 'simetria-por-giro-90';
  if (it.tipo === 'simetria' && resp === 'traslacion') return 'traslacion-por-simetria';
  return `${resp}-por-${it.tipo}`;
}
export const erroresQue = it => TIPOS.map(t => errorQue(it, t));

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────────────────────

export const generarElige = sinReservados(rng => reintentar(() => {
  const { id, orient, v: f } = figuraAzar(rng);
  const pedido = rng.elegir(TIPOS);
  const kGiro = rng.entero(1, 3);
  const eje = rng.elegir(['v', 'h']);
  let otra = normalizar(aNumeros(figuraNoCongruente(f, rng)));
  otra = normalizar(cuartos(rng.azar() < 0.5 ? otra.map(([x, y]) => [-x, y]) : otra, rng.entero(0, 3)));
  const formas = [
    { rol: 'traslacion', v: f },
    { rol: 'giro', v: girado(f, kGiro) },
    { rol: 'simetria', v: espejar(f, eje) },
    { rol: 'otra', v: otra },
  ];
  if (![f, ...formas.map(c => c.v)].every(v => caja(v).every(d => d <= LADO_MINI))) return null;
  const [w, h] = caja(f);
  const [ox, oy] = [rng.entero(0, LADO_MINI - w), rng.entero(0, LADO_MINI - h)];
  const original = mover(f, ox, oy);
  const puestas = rng.barajar(formas).map(c => {
    const [cw, ch] = caja(c.v);
    const [px, py] = c.rol === 'simetria' ? (eje === 'v' ? [rng.entero(0, LADO_MINI - cw), oy] : [ox, rng.entero(0, LADO_MINI - ch)]) : [rng.entero(0, LADO_MINI - cw), rng.entero(0, LADO_MINI - ch)];
    return { rol: c.rol, vertices: mover(c.v, px, py) };
  });
  if (puestas.some(c => c.rol === 'traslacion' && mismos(c.vertices, original))) return null;
  const orden = puestas.map(c => c.rol[0]).join('');
  return {
    pedido, figura: id, orient, original, ancho: LADO_MINI, alto: LADO_MINI, candidatos: puestas,
    buena: puestas.findIndex(c => c.rol === pedido), kGiro, eje,
    clave: `${pedido}|${id}|${orient}|${orden}|${kGiro}${eje}`,
  };
}));

export const errorElige = (it, i) => {
  const rol = it.candidatos[i].rol;
  if (i === it.buena) return null;
  return rol === 'otra' ? 'no-congruente' : `${rol}-por-${it.pedido}`;
};
export const erroresElige = it => it.candidatos.map((_, i) => errorElige(it, i));

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────────────────────

export const generarDescribe = sinReservados(rng => {
  if (rng.azar() < 0.5) {
    const c = rng.azar();
    const it = construir(rng, 'traslacion', { cero: c < 0.2 ? 'x' : c < 0.4 ? 'y' : null });
    return { ...it, sub: 'a', clave: `a|${it.clave}` };
  }
  const it = construir(rng, 'giro');
  return { ...it, sub: 'b', opciones: [...OPCIONES_GIRO], clave: `b|${it.clave}` };
});

/** Clasifica lo escrito (números con signo: 0 si el campo es 0): null si está bien, o el id del error. */
export function errorTraslacion(it, dxa, dya) {
  const { dx, dy } = it;
  if (dxa === dx && dya === dy) return null;
  const malX = dx !== 0 && dxa === -dx, malY = dy !== 0 && dya === -dy;
  if (malX && dya === dy) return 'izquierda-por-derecha';
  if (malY && dxa === dx) return 'arriba-por-abajo';
  if (malX && malY) return 'izquierda-por-derecha';
  const [w, h] = caja(it.original);
  const raro = (a, b, k) => [0, 1, -1, k, -k].includes(Math.abs(a) - Math.abs(b)) && Math.sign(a) * Math.sign(b) >= 0;
  if (raro(dxa, dx, w) && raro(dya, dy, h)) return 'contar-desde-otro-vertice';
  return 'otro-valor';
}
/** Respuestas equivocadas típicas del ítem, con el error que cada una debería marcar (para las pruebas). */
export function erroresTraslacion(it) {
  const { dx, dy } = it;
  const [, h] = caja(it.original);
  const lista = [];
  if (dx !== 0) lista.push({ id: 'izquierda-por-derecha', dxa: -dx, dya: dy });
  if (dy !== 0) lista.push({ id: 'arriba-por-abajo', dxa: dx, dya: -dy });
  if (dx !== 0) lista.push({ id: 'contar-desde-otro-vertice', dxa: dx + Math.sign(dx), dya: dy });
  else if (dy !== 0) lista.push({ id: 'contar-desde-otro-vertice', dxa: 0, dya: dy + Math.sign(dy) * h });
  return lista;
}

/** La clave de la opción correcta del giro. */
export const buenaGiro = it => claveGiro(it.angulo, it.sentido);
export function errorGiro(it, op) {
  const buena = buenaGiro(it);
  if (op === buena) return null;
  if (buena === '180') return `${op}-por-180`;
  return op === '180' ? '180-por-90' : 'sentido-contrario';
}
export const erroresGiro = it => it.opciones.map(op => errorGiro(it, op));
