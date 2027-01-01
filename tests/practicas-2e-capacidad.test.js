// Práctica de 2.º «Volumen y capacidad» (ficha 45 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (tabla de equivalencias en litros).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as C from '../practicas/_comun/cuerpos.js';
import * as L from '../practicas/2e-capacidad/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-capacidad/reserva.js';
import { TX, figura, pistaDe, ERRORES_CON_PISTA, enunciadoDe, etiqueta3, etiqueta4 } from '../practicas/2e-capacidad/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4];
const numero = v => (typeof v === 'object' ? Number(v.num) / Number(v.den) : Number(v));
const redondea = x => Math.round(x * 1e6) / 1e6;
const fmt = x => String(redondea(x)).replace('.', ',');
const decimales = x => (String(redondea(x)).split('.')[1] ?? '').length;

// Segundo camino: cuántos litros vale cada unidad.
const LITROS = { 'm³': 1000, 'dm³': 1, 'cm³': 0.001, L: 1, mL: 0.001 };

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: la conversión sale por la tabla de litros, y ningún distractor vale', () => {
  for (const it of generarN(L.generar1, 11)) {
    const esp = it.valor * LITROS[it.de] / LITROS[it.a];
    const sol = L.solucion(it);
    assert.ok(Math.abs(numero(sol.valor.valor) - esp) < 1e-6, `${JSON.stringify(it)}: ${numero(sol.valor.valor)} vs ${esp}`);
    assert.equal(sol.unidad, it.a);
    assert.ok(decimales(esp) <= L.COTAS1.decimalesMax && esp >= L.COTAS1.min && esp <= L.COTAS1.max && esp !== it.valor, JSON.stringify(it));
    for (const txt of [fmt(esp), `${fmt(esp)} ${it.a}`]) assert.deepEqual(L.evaluar(it, txt), { acierto: true, error: null }, txt);
    assert.equal(L.evaluar(it, fmt(esp).replace(',', '.'), 'en').acierto, true);
    assert.equal(L.evaluar(it, '987654.321').error, 'otro-error');
    const vistos = [sol.valor];
    for (const c of L.cands(it)) {
      assert.ok(errorValido(c.error) && L.ERRORES_USADOS.includes(c.error), c.error);
      for (const v of vistos) assert.ok(!C.mismaMedida(v, c.valor), `distractor repetido o igual a la correcta (${c.error}) ${JSON.stringify(it)}`);
      vistos.push(c.valor);
      assert.equal(C.comprobarMedida(String(numero(c.valor.valor)).replace('.', ','), sol.valor).ok, false, `un distractor vale: ${c.error}`);
    }
  }
});

test('ej. 1: salen todos los pares de unidades', () => {
  const vistos = new Set(generarN(L.generar1, 1).map(it => `${it.de}>${it.a}`));
  const con_cambio = L.PARES1.filter(([de, a]) => LITROS[de] !== LITROS[a]);
  assert.equal(vistos.size, con_cambio.length);
  for (const [de, a] of con_cambio) assert.ok(vistos.has(`${de}>${a}`), `${de}>${a}`);
});

test('ej. 2: el tiempo sale de litros : caudal, con cotas creíbles y un decimal como mucho', () => {
  for (const it of generarN(L.generar2, 12)) {
    const c = L.CONTEXTOS2.find(x => x.id === it.contexto);
    const litros = it.largo * it.ancho * it.alto * (it.unidad === 'm' ? 1000 : 1);
    const t = litros / it.caudal;
    const sol = L.solucion(it);
    assert.ok(Math.abs(numero(sol.valor.valor) - t) < 1e-6, JSON.stringify(it));
    assert.equal(sol.unidad, 'min');
    assert.ok(decimales(t) <= 1 && t >= 1 && t <= 999, `${t} min`);
    assert.equal(it.unidad, c.unidad);
    assert.ok(C.llenadoDentroDeCota(it.contexto, { volumen: sol.volumen.valor, caudal: it.caudal }), JSON.stringify(it));
    for (const k of ['largo', 'ancho', 'alto']) assert.ok(c[k].includes(it[k]), `${k} ${it[k]}`);
    for (const txt of [fmt(t), `${fmt(t)} min`]) assert.deepEqual(L.evaluar(it, txt), { acierto: true, error: null }, txt);
    const vistos = [sol.valor];
    for (const x of L.cands(it)) {
      assert.ok(errorValido(x.error) && L.ERRORES_USADOS.includes(x.error), x.error);
      for (const v of vistos) assert.ok(!C.mismaMedida(v, x.valor), `distractor repetido o igual a la correcta (${x.error}) ${JSON.stringify(it)}`);
      vistos.push(x.valor);
    }
  }
});

test('ej. 2: el error de no pasar a litros (y el de multiplicar) se reconocen', () => {
  const hin = generarN(L.generar2, 7, 600).filter(it => it.unidad === 'm');
  assert.ok(hin.length > 50);
  for (const it of hin) {
    const mal = it.largo * it.ancho * it.alto / it.caudal;
    assert.equal(L.evaluar(it, fmt(mal)).error, 'sin-pasar-a-litros');
  }
  for (const it of generarN(L.generar2, 8, 300)) {
    const litros = it.largo * it.ancho * it.alto * (it.unidad === 'm' ? 1000 : 1);
    assert.equal(L.evaluar(it, fmt(litros * it.caudal)).error, 'multiplicar-por-caudal');
  }
});

test('ej. 3: cuatro opciones distintas, una sola válida; ningún distractor es otra lectura posible', () => {
  const pares = ['volumen', 'capacidad'];
  for (const it of generarN(L.generar3, 13)) {
    const s = C.SITUACIONES_MEDIDA.find(x => x.id === it.situacion);
    assert.ok(s && !['camion', 'hoyo', 'ducha'].includes(s.id));
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.ok(it.opciones.includes(it.correcta));
    const { magnitud, unidad } = L.separaPar(it.correcta);
    assert.ok(s.validas.includes(magnitud) && unidad === s.unidad);
    assert.ok(C.UNIDADES_DE_MAGNITUD[magnitud].includes(unidad));
    const mags = it.opciones.map(o => L.separaPar(o).magnitud);
    assert.equal(new Set(mags).size, 4, 'una magnitud repetida');
    it.opciones.forEach((o, i) => {
      if (i === L.correcta3(it)) return;
      const m = L.separaPar(o).magnitud;
      assert.ok(!s.validas.includes(m), `${m} también vale para ${s.id}`);
      if (pares.includes(magnitud)) assert.ok(!pares.includes(m), `mezcla volumen y capacidad en ${s.id}`);
      assert.ok(C.UNIDADES_DE_MAGNITUD[m].includes(L.separaPar(o).unidad));
      assert.equal(L.error3(it, i), `confunde-${m}`);
    });
    assert.ok(limpio(it.opciones.map(o => etiqueta3(o, 'es') + etiqueta3(o, 'en')).join()));
  }
});

test('ej. 4: cuatro cantidades distintas; solo la correcta cae en el intervalo creíble', () => {
  for (const it of generarN(L.generar4, 14)) {
    const e = C.ESTIMACIONES.find(x => x.id === it.objeto);
    assert.equal(it.opciones.length, 4);
    const base = it.opciones.map(o => L.medida4(o).valorBase());
    const num = b => Number(b.num) / Number(b.den);
    assert.equal(new Set(base.map(num)).size, 4, 'dos cantidades iguales');
    const dentro = it.opciones.filter(o => { const v = num(L.medida4(o).valorBase()); return v >= num(e.rango[0].valorBase()) && v <= num(e.rango[1].valorBase()); });
    assert.equal(dentro.length, 1, JSON.stringify(it));
    assert.equal(L.correcta4(it), it.opciones.indexOf(dentro[0]));
    assert.ok(C.mismaMedida(L.medida4(it.correcta), e.valor));
    for (const o of it.opciones) assert.ok(o.v >= 0.01 && o.v <= 99999 && decimales(o.v) <= 2, JSON.stringify(o));
    it.opciones.forEach((o, i) => {
      if (i === L.correcta4(it)) return;
      const grande = num(L.medida4(o).valorBase()) > num(L.medida4(it.correcta).valorBase());
      assert.equal(L.error4(it, i), grande ? 'demasiado-grande' : 'demasiado-pequeno');
      assert.ok([10, 100, 1000].includes(L.veces4(it, i)), `veces ${L.veces4(it, i)}`);
    });
    assert.ok(limpio(it.opciones.map(o => etiqueta4(o, 'es') + etiqueta4(o, 'en')).join()));
  }
});

test('variedad: ningún ítem en más del 10 % de 3000', () => {
  for (const [ej, min] of [[1, 100], [2, 50], [3, 10], [4, 10]]) {
    variedad(generarN(GEN[ej], 40 + ej), it => L.huellaDe(ej, it), min, 0.1, ej >= 3 ? 0.2 : 0.05);
  }
});

test('lectura: se acepta número con o sin unidad; basura no', () => {
  const it = generarN(L.generar2, 1, 1)[0];
  assert.equal(L.leerRespuesta(it, '').ok, false);
  assert.equal(L.leerRespuesta(it, 'hola').ok, false);
  assert.equal(L.leerRespuesta(it, '54').ok, true);
  assert.equal(L.leerRespuesta(it, '54 min').ok, true);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const e of ERRORES_CON_PISTA) {
    assert.ok(errorValido(e), e);
    assert.ok(L.nombreError(e), `sin nombre: ${e}`);
    assert.ok(pistaDe(e)?.es && pistaDe(e)?.en, `sin pista: ${e}`);
  }
});

test('los enunciados, la figura y las introducciones salen limpios en es y en; la alt no da la respuesta', () => {
  for (const ej of [1, 2, 3, 4]) {
    for (const it of generarN(GEN[ej], 60 + ej, 300)) for (const idioma of ['es', 'en']) {
      assert.ok(limpio(enunciadoDe(ej, it, idioma)), enunciadoDe(ej, it, idioma));
      if (ej === 2) {
        const f = figura(it, idioma);
        assert.ok(limpio(f.alt) && f.svg.startsWith('<svg'), f.alt);
        assert.ok(!f.alt.includes(L.solucion(it).texto(idioma)), `la alt da la respuesta: ${f.alt}`);
      }
    }
    assert.ok(TX[`ej${ej}`].introduccion.es && TX[`ej${ej}`].introduccion.en);
    assert.ok(limpio((TX[`ej${ej}`].introduccion.es + TX[`ej${ej}`].introduccion.en).replaceAll('×', ' ')));
    assert.ok(TX.ejercicios[ej - 1].nombre.en && TX.ejercicios[ej - 1].detalle.en);
  }
});

test('reserva: sin casos de hoja ni de examen', () => {
  assert.ok(HUELLAS_EXAMEN instanceof Set && Array.isArray(CASOS_HOJA));
  assert.equal(HUELLAS_EXAMEN.size + CASOS_HOJA.length, 0);
  for (const ej of [1, 2, 3, 4]) for (const it of generarN(GEN[ej], 70 + ej, 500)) assert.equal(L.esReservado(ej, it), false);
});
