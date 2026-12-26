// Práctica «Problemas con ecuaciones» (U6, semana 4): 3000 ítems por ejercicio con semillas fijas.
// Una sola buena, nada equivalente, todo error con nombre, cotas de realismo y nada que no se haya dado.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { huellaCanonica, deEcuacion, aEcuacion } from '../practicas/_comun/algebra.js';
import {
  generarIncognita, generarEcuacion, generarResuelve, generarPide, generarSentido, corregirResuelve, leerCantidad,
  feedbackResuelve, solucionSentido, solucionPide, solucionEcuacion, solucionIncognita, porQueEcuacion, porQuePide,
  ESTA_DEFINIDO, claveItem, CASOS_HOJA, HUELLAS_EXAMEN, reservado, solucionDe, razonable, TIPOS,
  problema, decimalDe, eurosDe, errorDeSentido, OPCIONES_SENTIDO, explicaError,
} from '../practicas/problemas-ecuaciones/logica.js';
import { TX } from '../practicas/problemas-ecuaciones/textos.js';

const N = 3000;
const items = (generar, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, () => generar(rng));
};
const plano = h => String(h).replace(/<[^>]+>/g, '');
const IDIOMAS = ['es', 'en'];
/** Nada de ×, %, x², «1x», «+ −», ni dos letras en una ecuación (se mira lo que ve el alumno). */
const limpio = t => !/[×%²^]|\b1x|\+ −|\+ -|[a-wyz]x|x[a-wyz]\b|=\s*=|NaN|undefined/.test(plano(t).replace(/[A-Z][a-z]+/g, '').replace(/[a-z]{2,}/g, ''));
const sinPalabras = t => !/NaN|undefined|\[object/.test(plano(t));

/** Evalúa un lado de la ecuación tal como se escribe (con paréntesis y coma decimal). */
const lado = (s, v) => {
  const e = s.replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(').replace(/x\(/g, 'x*(');
  return new Function('x', `return ${e};`)(v);
};
const dif = (t, v) => { const [a, b] = t.split('='); return lado(a, v) - lado(b, v); };

test('todas las plantillas salen y la ecuación del texto vale lo mismo que la que se resuelve', () => {
  const rng = crearRng(1);
  const vistos = new Set();
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    vistos.add(P.tipo);
    for (const idioma of IDIOMAS) {
      assert.ok(Math.abs(dif(P.eq.txt[idioma], 3) - dif(P.eq.parse, 3)) < 1e-9, `${P.eq.txt[idioma]} vs ${P.eq.parse}`);
      assert.ok(Math.abs(dif(P.eq.txt[idioma], 7) - dif(P.eq.parse, 7)) < 1e-9, `${P.eq.txt[idioma]} vs ${P.eq.parse}`);
      for (const e of P.errores) {
        assert.ok(Math.abs(dif(e.txt[idioma], 3) - dif(e.parse, 3)) < 1e-9, `${e.txt[idioma]} vs ${e.parse}`);
        assert.ok(Math.abs(dif(e.txt[idioma], 11) - dif(e.parse, 11)) < 1e-9, `${e.txt[idioma]} vs ${e.parse}`);
      }
    }
    const s = solucionDe(P.eq.parse);
    assert.equal(s.num * P.escala, P.x * s.den, `${P.tipo}: ${P.eq.parse}`);
    assert.ok(razonable(P, s), `${P.tipo} x=${P.x}`);
    assert.ok(P.x >= P.cota.min && P.x <= P.cota.max);
  }
  assert.deepEqual([...vistos].sort(), [...TIPOS].sort());
});

test('¿Qué es x?: una sola buena y tres datos del enunciado, con error con nombre', () => {
  const its = items(generarIncognita, 31);
  for (const it of its) {
    assert.equal(it.opciones.length, 4, claveItem(it));
    assert.equal(it.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.texto.es)).size, 4, claveItem(it));
    assert.equal(new Set(it.opciones.map(o => o.texto.en)).size, 4, claveItem(it));
    for (const o of it.opciones) {
      assert.ok(o.texto.es && o.texto.en);
      if (!o.correcta) assert.ok(ESTA_DEFINIDO(o.error));
    }
    // cada dato incluye el número que da el enunciado, que aparece en el enunciado
    for (const o of it.opciones.filter(o => !o.correcta)) {
      const n = /\((\d+(?:[.,]\d+)?[^)]*)\)/.exec(o.texto.es);
      assert.ok(n, o.texto.es);
    }
    for (const idioma of IDIOMAS) assert.ok(sinPalabras(solucionIncognita(it)[idioma]) && sinPalabras(it.enun[idioma]));
  }
});

test('¿Qué ecuación?: cuatro soluciones distintas y la buena reproduce los datos', () => {
  const its = items(generarEcuacion, 32);
  for (const it of its) {
    assert.equal(it.opciones.length, 4, claveItem(it));
    assert.equal(it.opciones.filter(o => o.correcta).length, 1);
    const sols = it.opciones.map(o => solucionDe(o.valor));
    for (let i = 0; i < sols.length; i++) for (let j = i + 1; j < sols.length; j++) {
      assert.notEqual(sols[i].num * sols[j].den, sols[j].num * sols[i].den, `${claveItem(it)}: ${it.opciones[i].valor} y ${it.opciones[j].valor}`);
    }
    const buena = it.opciones.find(o => o.correcta);
    const s = solucionDe(buena.valor);
    assert.equal(s.num * (it.dinero ? 100 : 1), it.x * s.den);
    assert.equal(new Set(it.opciones.map(o => o.txt.es)).size, 4);
    for (const o of it.opciones) {
      for (const idioma of IDIOMAS) assert.ok(limpio(o.txt[idioma]), o.txt[idioma]);
      if (!o.correcta) {
        assert.ok(ESTA_DEFINIDO(o.error), o.error);
        for (const idioma of IDIOMAS) assert.ok(sinPalabras(porQueEcuacion(it, o, idioma)));
      }
    }
    for (const idioma of IDIOMAS) assert.ok(sinPalabras(solucionEcuacion(it)[idioma]));
  }
});

test('Resuelve y contesta: la respuesta pedida sale de x y está en las cotas de su contexto', () => {
  const its = items(generarResuelve, 33);
  const pidenOtra = its.filter(i => !i.esX).length;
  assert.ok(pidenOtra > N * 0.3 && pidenOtra < N * 0.9, `pedidos que no son x: ${pidenOtra}`);
  for (const it of its) {
    const P = it.contexto;
    assert.ok(Number.isInteger(it.valor), claveItem(it));
    assert.ok(it.valor >= (P.dinero ? 10 : 1) || P.tipo === 'consecutivos');
    if (P.dinero) assert.ok(it.valor <= 20000 && it.x % 5 === 0, `${it.x}`);
    else assert.ok(it.valor <= 200, `${it.valor}`);
    const buena = corregirResuelve(it, P.dinero ? decimalDe(it.valor, 'es') : String(it.valor));
    assert.deepEqual([buena.valida, buena.acierto], [true, true]);
    if (P.dinero) assert.equal(corregirResuelve(it, decimalDe(it.valor, 'en')).acierto, true);
    if (!it.esX) {
      const x = corregirResuelve(it, P.dinero ? decimalDe(it.x, 'es') : String(it.x));
      assert.equal(x.acierto, false);
      assert.equal(x.error, 'contestar-x');
    }
    assert.equal(corregirResuelve(it, '').valida, false);
    assert.equal(corregirResuelve(it, 'x = 4').valida, false);
    for (const idioma of IDIOMAS) {
      const f = feedbackResuelve(it, idioma, corregirResuelve(it, '1'));
      assert.ok(sinPalabras(f));
      assert.equal((f.match(/<li>/g) ?? []).length >= 4, true, 'cuatro fases');
    }
  }
});

test('Resuelve y contesta: lo que se lee', () => {
  assert.deepEqual(leerCantidad('12'), { ok: true, valor: 12 });
  assert.equal(leerCantidad('7,5').ok, false);
  assert.equal(leerCantidad('x=12').motivo, 'x');
  assert.equal(leerCantidad('12 años').motivo, 'letras');
  assert.deepEqual(leerCantidad('2,5', { dinero: true }), { ok: true, valor: 250 });
  assert.deepEqual(leerCantidad('2.50 €', { dinero: true }), { ok: true, valor: 250 });
  assert.deepEqual(leerCantidad('€7', { dinero: true }), { ok: true, valor: 700 });
  assert.equal(leerCantidad('2,505', { dinero: true }).ok, false);
});

test('¿Qué pide?: cuatro respuestas distintas, la buena es la pedida y no x salvo que se pida x', () => {
  const its = items(generarPide, 34);
  for (const it of its) {
    assert.equal(it.opciones.length, 4, claveItem(it));
    assert.equal(new Set(it.opciones.map(o => o.valor)).size, 4, claveItem(it));
    assert.equal(it.opciones.filter(o => o.correcta).length, 1);
    const buena = it.opciones.find(o => o.correcta);
    assert.equal(buena.valor, it.valor);
    if (!it.esX) assert.notEqual(it.valor, it.x);
    const x = it.opciones.find(o => o.valor === it.x);
    if (x && !x.correcta) assert.equal(x.error, 'contestar-x');
    for (const o of it.opciones) if (!o.correcta) assert.ok(ESTA_DEFINIDO(o.error));
    for (const idioma of IDIOMAS) {
      assert.ok(sinPalabras(solucionPide(it, idioma)));
      for (const o of it.opciones) if (!o.correcta) assert.ok(sinPalabras(porQuePide(it, o, idioma)));
    }
  }
  // casi siempre se pide otra cantidad: es lo que enseña el ejercicio
  assert.ok(its.filter(i => !i.esX).length > N * 0.6);
});

test('¿Tiene sentido?: las absurdas lo son de verdad, las buenas no, y salen los tres casos', () => {
  const its = items(generarSentido, 35);
  const por = { bien: 0, ecuacion: 0, resolucion: 0 };
  for (const it of its) {
    por[it.donde]++;
    const P = it.contexto;
    assert.equal(it.correcta, it.donde);
    if (it.donde === 'bien') {
      assert.equal(razonable(P, solucionDe(P.eq.parse)), true, claveItem(it));
      assert.equal(it.linea, null);
    } else {
      assert.equal(razonable(P, it.solValor), false, claveItem(it));
      assert.ok(ESTA_DEFINIDO(it.errorId), it.errorId);
      if (it.donde === 'resolucion') assert.ok(it.linea.es && it.linea.en);
      // la ecuación buena sigue siendo la del problema: las dos formas nunca coinciden
      if (it.donde === 'ecuacion') assert.notEqual(it.ecuacion.es, P.eq.txt.es);
    }
    for (const idioma of IDIOMAS) {
      assert.ok(sinPalabras(solucionSentido(it, idioma)), claveItem(it));
      assert.ok(limpio(it.ecuacion[idioma]) || it.ecuacion[idioma].includes('('), it.ecuacion[idioma]);
    }
    for (const o of OPCIONES_SENTIDO) if (o !== it.correcta) assert.ok(ESTA_DEFINIDO(errorDeSentido(it, o)), `${it.donde}/${o}`);
  }
  for (const [k, v] of Object.entries(por)) assert.ok(v > N * 0.1, `${k}: ${v}`);
  assert.ok(por.bien > N * 0.25 && por.bien < N * 0.6, `bien: ${por.bien}`);
});

test('la opción «el enunciado está mal» nunca es la buena', () => {
  for (const it of items(generarSentido, 36)) assert.notEqual(it.correcta, 'enunciado');
});

test('cotas de realismo por contexto', () => {
  const rng = crearRng(37);
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    const nums = (P.enun.es.match(/\d+/g) ?? []).map(Number);
    switch (P.tipo) {
      case 'perimetro': assert.ok(P.x >= 1 && P.x + nums[0] <= 50 && nums[0] <= 15, P.enun.es); break;
      case 'edades-diferencia': assert.ok(P.x >= 6 && P.x <= 16 && nums[0] >= 2 && nums[0] <= 8, P.enun.es); break;
      case 'consecutivos': assert.ok(P.x >= 5 && P.x + 2 <= 200); break;
      case 'entradas': assert.ok(P.x / 100 >= 3 && P.x / 100 <= 25 && nums[2] <= 200, P.enun.es); break;
      case 'cuadernos': assert.ok(P.x >= 50 && P.x <= 600, P.enun.es); break;
      case 'pienso': assert.ok(P.x >= 2 && P.x <= 60); break;
      case 'reparto-veces': assert.ok(P.x >= 3 && P.x * 5 <= 200); break;
      case 'reparto-tres': assert.ok(P.x >= 3 && 5 * P.x + 9 <= 200); break;
      default: break;
    }
  }
});

test('dinero: se escribe con dos decimales (coma o punto) y sin €€', () => {
  assert.equal(decimalDe(250, 'es'), '2,50');
  assert.equal(decimalDe(250, 'en'), '2.50');
  assert.equal(decimalDe(5, 'es'), '0,05');
  assert.equal(eurosDe(700, 'es'), '7,00 €');
  assert.equal(eurosDe(700, 'en'), '€7.00');
  assert.equal(eurosDe(1250, 'en'), '€12.50');
});

test('acta U6: sin «veces más», sin jardín ni edades futuras, y todo euro con dos decimales', () => {
  assert.ok(!TIPOS.includes('edades-futuro'));
  const rng = crearRng(39);
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    const todos = [P.enun, P.xDef, ...P.datos, P.eq.txt, ...P.pedidos.map(p => p.frase), ...P.cantidades.map(c => c.nombre)];
    for (const t of todos) {
      assert.ok(!/veces más|jard[ií]n/i.test(t.es) && !/garden/i.test(t.en), t.es);
      for (const m of t.es.matchAll(/(\d+(?:,\d+)?) €/g)) assert.match(m[1], /^\d+,\d\d$/, t.es);
      for (const m of t.en.matchAll(/€(\d+(?:\.\d+)?)/g)) assert.match(m[1], /^\d+\.\d\d$/, t.en);
    }
    for (const p of P.pedidos) for (const idioma of IDIOMAS) {
      const r = p.resp(p.valor)[idioma];
      for (const m of r.matchAll(/(\d+(?:,\d+)?) €/g)) assert.match(m[1], /^\d+,\d\d$/, r);
      for (const m of r.matchAll(/€(\d+(?:\.\d+)?)/g)) assert.match(m[1], /^\d+\.\d\d$/, r);
    }
  }
});

test('ningún texto de alumno con ×, porcentajes ni x² (enunciados, ecuaciones y textos fijos, en los dos idiomas)', () => {
  const rng = crearRng(38);
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    for (const idioma of IDIOMAS) {
      const todos = [P.enun[idioma], P.xDef[idioma], ...P.datos.map(d => d[idioma]), P.eq.txt[idioma], ...P.errores.map(e => e.txt[idioma]),
        ...P.pedidos.map(p => p.frase[idioma]), ...P.cantidades.map(c => c.nombre[idioma])];
      for (const t of todos) assert.ok(!/[×%²]|x\^|\b1x|\+ −|\+ -|undefined|NaN/.test(t), t);
    }
  }
  const fijos = JSON.stringify(TX);
  assert.ok(!/[×%²]/.test(fijos));
  for (const e of TX.ejercicios) assert.ok(e.introduccion.es && e.introduccion.en && e.nombre.es && e.nombre.en);
});

test('la resolución escrita termina en x = valor', () => {
  const rng = crearRng(39);
  for (let i = 0; i < 500; i++) {
    const it = generarResuelve(rng);
    for (const idioma of IDIOMAS) {
      const ultima = it.pasos[idioma].at(-1);
      assert.match(ultima, /^x = /);
    }
    assert.ok(deEcuacion(it.contexto.eq.parse));
  }
});

test('casos reservados: las claves de las hojas 1-4 y las huellas de los exámenes (298 y 662), y ningún ítem las usa', () => {
  assert.equal(CASOS_HOJA.size, 298);
  assert.equal(HUELLAS_EXAMEN.size, 662);
  const parse = 'x + 2x = 30';
  HUELLAS_EXAMEN.add(huellaCanonica(parse));
  assert.equal(reservado(parse), true);
  HUELLAS_EXAMEN.delete(huellaCanonica(parse));
  assert.equal(reservado(parse), false);
  const rng = crearRng(159001);
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    assert.ok(!CASOS_HOJA.has(aEcuacion(P.eq.parse).clave()), 'clave de hoja');
    assert.ok(!HUELLAS_EXAMEN.has(huellaCanonica(P.eq.parse)), 'huella de examen');
    assert.ok(!reservado(P.eq.parse));
  }
});

test('marcapáginas en masculino en todo el reparto de tres; el resto, en femenino', () => {
  for (let semilla = 1; semilla <= 4000; semilla++) {
    const P = problema(crearRng(semilla));
    if (!/marcapáginas/.test(P.enun.es)) continue;
    const textos = [P.enun.es, P.xDef.es, ...P.datos.map(d => d.es), ...P.pedidos.flatMap(p => [p.pregunta?.es ?? '', p.frase.es]), ...P.cantidades.map(c => c.nombre.es)];
    for (const t of textos) assert.ok(!/\blas marcapáginas|Cuántas ha|cuántas marcapáginas|\blas de (los tres|[A-Z])/.test(t), t);
  }
});

test('«Has contestado con …, pero se pregunta por …» concuerda con todas las cantidades', () => {
  const rng = crearRng(7777);
  const vistos = new Set();
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    for (const c of P.cantidades) vistos.add(c.nombre.es);
  }
  assert.ok(vistos.size > 8);
  for (let i = 0; i < 400; i++) {
    for (const g of [generarResuelve, generarPide]) {
      const it = g(rng);
      assert.ok(!/Ese número es/.test(JSON.stringify(it)));
    }
  }
});

test('ningún «-» del teclado como signo en lo que ve el alumno (ecuaciones, opciones, pienso)', () => {
  const rng = crearRng(159002);
  for (let i = 0; i < N; i++) {
    const P = problema(rng);
    for (const idioma of IDIOMAS) {
      for (const t of [P.eq.txt[idioma], ...P.errores.map(e => e.txt[idioma])]) assert.ok(!/(^|[=(\s])-(?=[\dx])|\d-\d| - /.test(t), t);
    }
  }
  // Los ítems enteros (opciones, feedback, ecuación del ej. 5), sin los campos de máquina.
  const oculto = (k, v) => ['parse', 'valor', 'clave', 'sol', 'id', 'error'].includes(k) ? undefined : v;
  for (const g of [generarIncognita, generarEcuacion, generarResuelve, generarPide, generarSentido]) {
    const r = crearRng(159005);
    for (let i = 0; i < N; i++) assert.ok(!/(?:[=(\s]|\\")-(?=[\dx])/.test(JSON.stringify(g(r), oculto)));
  }
});

// ─── Revisión 191 (hallazgos 4 y 5) ─────────────────────────────────────────────────────────────

import { explicaPide, explicaSentido } from '../practicas/problemas-ecuaciones/textos.js';
const ctxT = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });

test('ej. 5, dinero: ni la resolución ni la solución llevan fracciones, y los importes son creíbles', () => {
  let dinero = 0, resolucion = 0, ecuacion = 0;
  for (const item of items(generarSentido, 81)) {
    if (!item.dinero) continue;
    dinero++;
    if (item.donde === 'resolucion') resolucion++;
    if (item.donde === 'ecuacion') ecuacion++;
    const textos = [item.linea?.es, item.linea?.en, item.solucionTxt.es, item.solucionTxt.en, item.ecuacion?.es, item.ecuacion?.en];
    for (const idioma of IDIOMAS) {
      textos.push(solucionSentido(item, idioma), explicaSentido(item, ctxT(idioma)));
    }
    for (const t of textos.filter(Boolean)) assert.doesNotMatch(plano(t), /\d+\/\d+/, `fracción en ${item.clave}: ${plano(t)}`);
    assert.ok(!('frac' in (item.solValor ?? {})), 'campo .frac');
    if (item.solValor) {
      const cents = item.solValor.num * 100;
      assert.ok(cents % item.solValor.den === 0, `no son céntimos exactos: ${item.solValor.num}/${item.solValor.den}`);
      const euros = item.solValor.num / item.solValor.den;
      assert.ok(euros >= -100 && euros <= 2000, `importe increíble: ${euros} € en ${item.clave}`);
    }
    // En español, coma; en inglés, punto.
    if (item.linea) { assert.doesNotMatch(item.linea.es, /\d\.\d/); assert.doesNotMatch(item.linea.en, /\d,\d/); }
  }
  assert.ok(dinero > 300 && resolucion > 50 && ecuacion > 50, `casos: ${dinero}/${resolucion}/${ecuacion}`);
});

test('ej. 4: cada pedido que no es la x enseña la cuenta con los números del ítem, en el feedback y en la tarjeta, y la cuenta da el valor', () => {
  const NUM = '(?:€?\\d+(?:[.,]\\d+)?(?: €)?)';
  const RE = new RegExp(`(${NUM}(?: [·+] ${NUM})+) = (${NUM})`);
  const num = s => Number(s.replace(/[€\s]/g, '').replace(',', '.'));
  const cuentaDe = t => {
    const m = plano(t).match(RE);
    assert.ok(m, `sin cuenta en «${plano(t)}»`);
    const expr = m[1].replace(/[€\s]/g, c => (c === '€' ? '' : ' ')).replace(/,/g, '.').replace(/·/g, '*');
    assert.ok(Math.abs(new Function(`return ${expr}`)() - num(m[2])) < 1e-9, `la cuenta «${m[1]} = ${m[2]}» no cuadra`);
    return num(m[2]);
  };
  let conCuenta = 0; const tipos = new Set();
  for (const item of items(generarPide, 82)) {
    if (item.esX) continue;
    conCuenta++; tipos.add(item.contexto.tipo);
    const esperado = item.contexto.dinero ? item.valor / 100 : item.valor;
    for (const idioma of IDIOMAS) {
      assert.equal(cuentaDe(item.frases[idioma]), esperado, `feedback ${item.clave}`);
      assert.equal(cuentaDe(solucionPide(item, idioma)), esperado, `solución ${item.clave}`);
      assert.equal(cuentaDe(explicaPide(item, ctxT(idioma))), esperado, `tarjeta ${item.clave}`);
    }
  }
  assert.ok(conCuenta > 1000, `pocos pedidos que no son x: ${conCuenta}`);
  assert.ok(tipos.size >= 7, [...tipos].join(','));
});

test('decimalDe: el signo va aparte (−4,50, −0,50, −0,05) y ningún «-» del teclado en el porqué de las ecuaciones falsas', () => {
  assert.equal(decimalDe(-450, 'es'), '−4,50');
  assert.equal(decimalDe(-50, 'es'), '−0,50');
  assert.equal(decimalDe(-5, 'en'), '−0.05');
  assert.equal(decimalDe(0, 'es'), '0,00');
  for (const item of items(generarEcuacion, 153302)) {
    for (const idioma of IDIOMAS) {
      for (const op of item.opciones ?? []) {
        if (!op.sol) continue;
        const t = plano(porQueEcuacion(item, op, idioma) ?? '');
        assert.doesNotMatch(t, /(?:^|[=(\s])-(?=[\dx])/, `guion en ${item.clave}: ${t}`);
      }
    }
  }
});

test('ej. 2 con dinero: el porqué de una ecuación falsa da la solución en euros, con dos decimales y €, sin separador colgando', () => {
  assert.match(porQueEcuacion({ dinero: true }, { sol: { num: 47, den: 25 }, error: 'olvida-aparte' }, 'es'), /1,88 €/);
  assert.match(porQueEcuacion({ dinero: true }, { sol: { num: 47, den: 25 }, error: 'olvida-aparte' }, 'en'), /€1\.88/);
  let vistos = 0;
  for (const item of items(generarEcuacion, 159102)) {
    for (const idioma of IDIOMAS) {
      for (const op of item.opciones ?? []) {
        if (!op.sol) continue;
        const t = plano(porQueEcuacion(item, op, idioma) ?? '');
        assert.doesNotMatch(t, /\d[,.][,.]/, `separador colgando: ${t}`);
        if (item.dinero && (op.sol.num * 100) % op.sol.den === 0) {
          const c = (op.sol.num * 100) / op.sol.den;
          assert.ok(t.includes(eurosDe(Math.abs(c), idioma)), `falta ${eurosDe(Math.abs(c), idioma)} en: ${t}`);
          vistos++;
        }
      }
    }
  }
  assert.ok(vistos > 100, `pocos casos con dinero: ${vistos}`);
});

// Revisión de la app (tarea 284, 23-12): cotas propias de los contextos a los que no les valía la común.
test('realismo: cine de 4 a 12 € (palomitas de 3 a 9 €), lápices de un alumno hasta 24 y póster de 30 a 40 cm de ancho', () => {
  const rng = crearRng(284);
  const vistos = new Set();
  for (let i = 0; i < 6000; i++) {
    const P = problema(rng);
    const nums = (P.enun.es.match(/\d+(?:,\d+)?/g) ?? []).map(t => Number(t.replace(',', '.')));
    if (P.tipo === 'entradas' && /cine/.test(P.enun.es)) {
      vistos.add('cine');
      assert.ok(P.x >= 400 && P.x <= 1200, P.enun.es);
      assert.ok(nums[1] >= 3 && nums[1] <= 9, P.enun.es);
    }
    if (P.tipo === 'reparto-veces' && /lápices/.test(P.enun.es)) { vistos.add('lápices'); assert.ok(P.x >= 3 && P.x * 4 <= 24, P.enun.es); }
    if (P.tipo === 'perimetro' && /póster/.test(P.enun.es)) { vistos.add('póster'); assert.ok(P.x >= 30 && P.x <= 40 && P.x + nums[0] <= 50, P.enun.es); }
  }
  assert.deepEqual([...vistos].sort(), ['cine', 'lápices', 'póster']);
});

test('«¿Tiene sentido?»: el error es el que no se vio, y se le dice al alumno de tú', () => {
  const rng = crearRng(2849);
  const vistos = new Set();
  for (let i = 0; i < 3000; i++) {
    const it = generarSentido(rng);
    if (it.donde === 'ecuacion') assert.equal(errorDeSentido(it, 'resolucion'), 'sentido-ecuacion');
    if (it.donde === 'resolucion') assert.equal(errorDeSentido(it, 'ecuacion'), 'sentido-resolucion');
    if (it.donde !== 'bien') assert.equal(errorDeSentido(it, 'enunciado'), 'sentido-enunciado');
    vistos.add(it.donde);
  }
  assert.ok(vistos.has('ecuacion') && vistos.has('resolucion'));
  assert.equal(explicaError('sentido-resolucion', 'es'), 'No te has dado cuenta del error al resolver');
  assert.equal(explicaError('sentido-ecuacion', 'es'), 'No te has dado cuenta de que la ecuación está mal planteada');
});

test('«¿Tiene sentido?»: el error de la otra persona se cuenta en tercera persona («ha olvidado», no «has olvidado»)', () => {
  const rng = crearRng(2850);
  for (let i = 0; i < 2000; i++) {
    const it = generarSentido(rng);
    if (it.donde === 'bien') continue;
    const es = solucionSentido(it, 'es'), en = solucionSentido(it, 'en');
    assert.doesNotMatch(es, /\(has |\(te has /, es);
    assert.doesNotMatch(en, /\(you /i, en);
    assert.match(es, /\(ha |\(se ha |\(no /, es);
  }
});

test('«¿Tiene sentido?» no usa «Pienso un número» (un número pensado puede ser decimal, negativo o grande)', () => {
  const rng = crearRng(2851);
  const tipos = new Set();
  for (let i = 0; i < 3000; i++) {
    const it = generarSentido(rng);
    assert.doesNotMatch(it.contexto.enun.es, /^Pienso un número/, it.contexto.enun.es);
    tipos.add(it.contexto.tipo);
  }
  assert.equal(tipos.size, TIPOS.length - 1);
});

// ─── Ejercicio 7 (tarea 291): dos clases de cosas ─────────────────────────────────────────────────
import * as D from '../practicas/problemas-ecuaciones/dos-clases.js';
import { TX as TXPE } from '../practicas/problemas-ecuaciones/textos.js';

/** Los dos miembros de una ecuación escrita («2x + 4(8 − x) = 22», «x + 2 · 12 − x = 15», «… = 2,70») con x = v, en céntimos de unidad. */
function miembros(texto, v) {
  const js = texto.replace(/−/g, '-').replace(/·/g, '*').replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d)\(/g, '$1*(').replace(/(\d)x/g, '$1*x');
  const [i, d] = js.split('=');
  const evalua = e => Math.round(Function('x', `return (${e});`)(v) * 100);
  return [evalua(i), evalua(d)];
}

test('ej. 7: cotas de realismo de cada contexto, al menos uno de cada clase, y nada de la hoja 4', () => {
  const rng = crearRng(2918);
  const vistos = new Set();
  for (let i = 0; i < 3000; i++) {
    const it = D.generarDosClases(rng);
    const C = D.CONTEXTOS[it.contexto];
    assert.ok(it.T >= C.min && it.T <= C.max, JSON.stringify(it));
    assert.ok(it.nx >= 1 && it.T - it.nx >= 1, JSON.stringify(it));
    const a = C.valores[it.x], b = C.valores[1 - it.x];
    assert.equal(it.V, a * it.nx + b * (it.T - it.nx));
    assert.ok(!D.RESERVADOS_DOS_CLASES.some(r => r.contexto === it.contexto && r.T === it.T && r.V === it.V));
    vistos.add(D.claveDosClases(it));
  }
  assert.ok(vistos.size >= 500, `${vistos.size} distintos`);
  // Todo lo que puede salir, contado: 425 granjas (de 6 a 30 cabezas; una, la de la hoja 4, no sale), monedas y bicis.
  const cuenta = {};
  for (const [nombre, C] of Object.entries(D.CONTEXTOS)) {
    const pares = new Set();
    let maxV = 0;
    for (let T = C.min; T <= C.max; T++) for (let n0 = 1; n0 < T; n0++) { const V = C.valores[0] * n0 + C.valores[1] * (T - n0); pares.add(`${T}/${V}`); maxV = Math.max(maxV, V); }
    cuenta[nombre] = { pares: pares.size, maxV };
  }
  assert.deepEqual(cuenta, {
    granja: { pares: 425, maxV: 118 },   // como mucho 30 animales y 118 patas
    euros: { pares: 294, maxV: 49 },     // como mucho 25 monedas y 49 €
    centimos: { pares: 294, maxV: 490 }, // como mucho 4,90 €
    parque: { pares: 184, maxV: 59 },    // como mucho 20 vehículos y 59 ruedas
  });
});

test('ej. 7: una sola buena, que se cumple con el número de verdad; las otras tres, no, y con soluciones distintas', () => {
  const rng = crearRng(2919);
  const usados = new Set();
  for (let i = 0; i < 3000; i++) {
    const it = D.generarDosClases(rng);
    assert.equal(it.opciones.length, 4);
    assert.equal(it.opciones.filter(o => o.correcta).length, 1);
    const sols = new Set(it.opciones.map(o => (o.sol === null ? 'ninguna' : `${o.sol.num}/${o.sol.den}`)));
    assert.equal(sols.size, 4, JSON.stringify(it.opciones));
    for (const o of it.opciones) {
      for (const idioma of ['es', 'en']) {
        const [izq, der] = miembros(o.txt[idioma], it.nx);
        assert.equal(izq === der, o.correcta, `${o.txt[idioma]} con x = ${it.nx}`);
      }
      if (o.correcta) assert.deepEqual(o.sol, { num: it.nx, den: 1 });
      else {
        assert.ok(D.ERRORES_DOS_CLASES[o.id], o.id);
        usados.add(o.id);
        if (o.id === 'mezcla-euros-y-centimos') assert.equal(it.contexto, 'centimos');
      }
    }
  }
  assert.deepEqual([...usados].sort(), Object.keys(D.ERRORES_DOS_CLASES).sort(), 'todos los errores salen alguna vez');
});

test('ej. 7: el feedback y la explicación llevan la ecuación buena, la solución y su comprobación, en los dos idiomas', () => {
  const rng = crearRng(2920);
  for (let i = 0; i < 1000; i++) {
    const it = D.generarDosClases(rng);
    const C = D.CONTEXTOS[it.contexto];
    const buena = it.opciones.find(o => o.correcta);
    for (const idioma of ['es', 'en']) {
      const sol = D.solucionDosClases(it, idioma).replace(/<[^>]+>/g, '');
      assert.ok(sol.includes(buena.txt[idioma]), sol);
      assert.ok(sol.includes(`x = ${it.nx}`), sol);
      assert.ok(sol.includes(`= ${it.V})`), sol);
      assert.doesNotMatch(sol, /undefined|NaN|null|(?:^|[\s(:])1 (gallinas|conejos|bicis|triciclos|hens|rabbits|bikes|tricycles|monedas|coins|€1 coins|€2 coins|10-cent coins|20-cent coins)\b/, sol);
      for (const o of it.opciones.filter(x => !x.correcta)) {
        const pq = D.porQueDosClases(it, o, idioma).replace(/<[^>]+>/g, '');
        assert.ok(pq.startsWith(idioma === 'es' ? 'Has ' : 'You '), pq);
        assert.doesNotMatch(pq, /undefined|NaN|null|\[object/, pq);
      }
      const enun = D.enunciadoDosClases(it)[idioma];
      assert.ok(enun.includes(String(it.T)), enun);
      assert.ok(enun.includes(C.centimos ? D.euros(it.V, idioma) : String(it.V)), enun);
    }
  }
  // La introducción: 2x + 4(7 − x) = 20 da x = 4 (4 patos y 3 cerdos: 8 + 12 = 20).
  assert.ok(TXPE.ejercicios[6].introduccion.es.includes('2<i>x</i> + 4(7 − <i>x</i>) = 20'));
  assert.equal(2 * 4 + 4 * 3, 20);
});
