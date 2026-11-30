// «Problemas de toda la unidad» (PU2, tarea 224), unidad 7: la lógica de los cinco ejercicios.
//   1. ¿Qué tipo de problema es?   directa, inversa, porcentaje, reparto o escala               (U7-5A-01)
//   2. Velocidad                    distancia, tiempo o velocidad a velocidad constante          (U7-5A-02)
//   3. Cambio de moneda             euros a otra moneda y al revés, con el tipo dicho            (U7-5A-03)
//   4. La mejor oferta              dos envases, se elige por el precio por unidad               (U7-5A-04)
//   5. ¿Tiene sentido?              una respuesta dada: bien, la unidad, el redondeo o absurda   (U7-5A-06, 1C-11)
// Los ítems son JSON plano (el contador los guarda con cada fallo): las cantidades, como «num/den».
// Las cuentas y los contextos vienen de `_comun/proporcion.js`; aquí solo se arman los ítems.

import {
  CONTEXTOS, generarDatos, cantidad, esExacta, normalizarCaso, huella, mismoValor,
} from '../_comun/proporcion.js';
import { fraccion, comparar } from '../_comun/fracciones.js';
import { HUELLAS_HOJA, HUELLAS_EXAMEN as HUELLAS_EXAMEN_LISTA } from './reserva.js';

// ─── Lo que ya salió en las hojas y en los exámenes (huellas FNV-1a del caso normalizado; ver reserva.js) ───

export const CASOS_HOJA = new Set(HUELLAS_HOJA);
export const HUELLAS_EXAMEN = new Set(HUELLAS_EXAMEN_LISTA);
export const esReservado = (tipo, datos) => {
  const h = huella(normalizarCaso(tipo, datos));
  return CASOS_HOJA.has(h) || HUELLAS_EXAMEN.has(h);
};

/** El caso de un contexto, normalizado como en las hojas y los exámenes: [tipo, datos] para `esReservado`. */
export function casoDe(ctx, d) {
  switch (ctx.tipo) {
    case 'directa': return ['directa', { a: d.a, b: d.b, c: d.c }];
    case 'inversa': return ['inversa', { a: d.a, b: d.b, c: d.c }];
    case 'porcentaje': return ['porcentaje', { p: d.p, c: d.total }];
    case 'descuento': case 'aumento': return ['descuento', { p: d.p, c: d.precio }];
    case 'escala': return ['escala', { plano: d.plano.enUnidad('cm'), n: d.escala }];
    case 'reparto': return ['reparto', { total: d.total, r: Object.keys(ctx.datos).filter(k => /^r\d$/.test(k)).sort().map(k => d[k]) }];
    case 'velocidad': return ['velocidad', { v: d.v, t: d.t, d: d.d }];
    case 'moneda': return ['moneda', { k: d.k, euros: d.euros }];
    default: throw new Error(`casoDe: tipo ${ctx.tipo}`);
  }
}
const reservadoCtx = (ctx, d) => esReservado(...casoDe(ctx, d));

const val = s => { const [n, d] = s.split('/').map(Number); return fraccion(n, d); };
const guarda = f => `${f.num}/${f.den}`;
const dentro = (f, [min, max]) => comparar(f, cantidad(min).valor) >= 0 && comparar(f, cantidad(max).valor) <= 0;
/** Fuera de la cota por un factor de 10 o más (por arriba o por abajo). */
export const muyFuera = (f, [min, max]) => comparar(f, cantidad(max).valor.multiplicar(fraccion(10))) >= 0 || comparar(f.multiplicar(fraccion(10)), cantidad(min).valor) <= 0;

// ─── Ejercicio 1: ¿qué tipo de problema es? ────────────────────────────────────

export const TIPOS = Object.freeze(['directa', 'inversa', 'porcentaje', 'reparto', 'escala']);
const TIPO_DE_CTX = { directa: 'directa', inversa: 'inversa', porcentaje: 'porcentaje', descuento: 'porcentaje', aumento: 'porcentaje', reparto: 'reparto', escala: 'escala' };
const SIN_CASILLA = new Set(['refresco', 'premio-tres']);
const IDS_TIPO = Object.fromEntries(TIPOS.map(t => [t, CONTEXTOS.filter(c => TIPO_DE_CTX[c.tipo] === t && !SIN_CASILLA.has(c.id)).map(c => c.id)]));

export const ctxPorId = id => CONTEXTOS.find(c => c.id === id);

/** Los datos del ítem (cadenas «num/den») a Cantidades con la unidad de su contexto, listos para `enunciado`. */
export function datosDe(item) {
  const ctx = ctxPorId(item.ctx);
  const d = {};
  for (const [clave, s] of Object.entries(item.v)) d[clave] = cantidad(val(s), ctx.datos[clave]?.unidad ?? null);
  if (item.nombres) d.nombres = item.nombres;
  return d;
}

const empaquetar = (ctx, d) => Object.fromEntries(Object.keys(ctx.datos).map(k => [k, guarda(d[k].valor)]));

/** «How much do 1 kg cost?» no se dice: ningún dato de cantidad de una directa o una inversa vale 1. */
const unoEnIngles = (ctx, d) => (ctx.tipo === 'directa' || ctx.tipo === 'inversa') && ['a', 'c'].some(k => d[k].valor.equals(fraccion(1)));

export function generarTipo(rng) {
  for (let i = 0; i < 500; i++) {
    const tipo = rng.elegir(TIPOS);
    const ctx = ctxPorId(rng.elegir(IDS_TIPO[tipo]));
    const d = generarDatos(ctx, rng);
    if (unoEnIngles(ctx, d) || reservadoCtx(ctx, d)) continue;
    return { n: 1, tipo, ctx: ctx.id, v: empaquetar(ctx, d), nombres: d.nombres ?? null };
  }
  throw new Error('generarTipo: sin ítem libre');
}

// ─── Ejercicio 2: velocidad ────────────────────────────────────────────────────

const IDS_VELOCIDAD = CONTEXTOS.filter(c => c.tipo === 'velocidad').map(c => c.id);
/** Qué se pide: la distancia, el tiempo (en horas y minutos) o la velocidad. */
export const PREGUNTAS_VELOCIDAD = Object.freeze(['d', 't', 'v']);
const UNIDAD_VELOCIDAD = { d: 'km', t: 'min', v: 'km/h' };

export function generarVelocidad(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = ctxPorId(rng.elegir(IDS_VELOCIDAD));
    const d = generarDatos(ctx, rng);
    if (reservadoCtx(ctx, d)) continue;
    return { n: 2, ctx: ctx.id, v: empaquetar(ctx, d), nombres: d.nombres ?? null, pregunta: rng.elegir(PREGUNTAS_VELOCIDAD) };
  }
  throw new Error('generarVelocidad: sin ítem libre');
}

/** La respuesta buena como Cantidad (km, minutos o km/h). */
export const bienVelocidad = item => cantidad(val(item.v[item.pregunta]), UNIDAD_VELOCIDAD[item.pregunta]);
export const unidadVelocidad = pregunta => UNIDAD_VELOCIDAD[pregunta];

/** Los números del ítem como enteros/fracciones: v, minutos, km, y las horas «1,30» que sale de 1 h 30 min. */
function datosVelocidad(item) {
  const v = val(item.v.v), t = val(item.v.t), d = val(item.v.d);
  const total = t.num / t.den, horas = Math.floor(total / 60), minutos = total - 60 * horas;
  return { v, t, d, horasDecimal: fraccion(horas * 100 + minutos, 100).simplificar(), tMin: t };
}

/**
 * Corrige lo contestado (una Cantidad: km, minutos o km/h). Devuelve null si está bien o el nombre del error:
 * 'hora-decimal' (1 h 30 min como 1,30 h), 'minutos-sin-pasar' (los minutos como si fueran horas) o 'otra-respuesta'.
 */
export function errorVelocidad(item, leida) {
  if (mismoValor(bienVelocidad(item), leida)) return null;
  const { v, d, horasDecimal, tMin } = datosVelocidad(item);
  const x = leida.enUnidad(UNIDAD_VELOCIDAD[item.pregunta]).valor;
  const iguales = f => f !== null && x.equals(f.simplificar());
  if (item.pregunta === 'd') {
    if (iguales(v.multiplicar(horasDecimal))) return 'hora-decimal';
    if (iguales(v.multiplicar(tMin))) return 'minutos-sin-pasar';
  } else if (item.pregunta === 'v') {
    if (iguales(d.dividir(horasDecimal))) return 'hora-decimal';
    if (iguales(d.dividir(tMin))) return 'minutos-sin-pasar';
  } else {
    const horas = d.dividir(v).simplificar(), enteras = Math.floor(horas.num / horas.den);
    const m = horas.restar(fraccion(enteras)).simplificar();
    if (m.multiplicar(fraccion(100)).simplificar().esEntera() && x.equals(fraccion(enteras * 60).sumar(m.multiplicar(fraccion(100))).simplificar())) return 'decimal-como-minutos';
  }
  return 'otra-respuesta';
}

// ─── Ejercicio 3: cambio de moneda ─────────────────────────────────────────────

const IDS_MONEDA = CONTEXTOS.filter(c => c.tipo === 'moneda').map(c => c.id);
export const PREGUNTAS_MONEDA = Object.freeze(['otra', 'euros']);

export function generarMoneda(rng) {
  for (let i = 0; i < 500; i++) {
    const ctx = ctxPorId(rng.elegir(IDS_MONEDA));
    const d = generarDatos(ctx, rng);
    if (reservadoCtx(ctx, d)) continue;
    return { n: 3, ctx: ctx.id, v: empaquetar(ctx, d), pregunta: rng.elegir(PREGUNTAS_MONEDA) };
  }
  throw new Error('generarMoneda: sin ítem libre');
}

/** La unidad de lo que se pide: euros, o la otra moneda (sin unidad: lleva su nombre en la etiqueta). */
export const unidadMoneda = pregunta => (pregunta === 'euros' ? '€' : null);
export const bienMoneda = item => cantidad(val(item.v[item.pregunta]), unidadMoneda(item.pregunta));

/** null si está bien; 'divide-en-vez-de-multiplicar' / 'multiplica-en-vez-de-dividir' si usa la cuenta contraria. */
export function errorMoneda(item, leida) {
  if (mismoValor(bienMoneda(item), leida)) return null;
  const k = val(item.v.k), x = (unidadMoneda(item.pregunta) === null ? leida.valor : leida.enUnidad('€').valor);
  if (item.pregunta === 'otra') return x.equals(val(item.v.euros).dividir(k).simplificar()) ? 'divide-en-vez-de-multiplicar' : 'otra-respuesta';
  return x.equals(val(item.v.otra).multiplicar(k).simplificar()) ? 'multiplica-en-vez-de-dividir' : 'otra-respuesta';
}

// ─── Ejercicio 4: la mejor oferta ──────────────────────────────────────────────

/**
 * Por producto: el precio por unidad (céntimos, de 5 en 5) dentro de su cota y los tamaños de envase que se venden.
 * Se elige primero el precio por unidad y se multiplica: así los dos cocientes son exactos al céntimo.
 */
export const PRODUCTOS = Object.freeze({
  zumo: { pu: [90, 300], envases: [1, 2, 3, 5, 6], por: 'L' },
  leche: { pu: [70, 160], envases: [1, 2, 3, 5, 6], por: 'L' },
  arroz: { pu: [80, 300], envases: [1, 2, 3, 5], por: 'kg' },
  manzanas: { pu: [100, 600], envases: [1, 2, 3, 5], por: 'kg' },
  yogures: { pu: [20, 90], envases: [4, 6, 8, 12], por: 'yogur' },
  cuadernos: { pu: [80, 300], envases: [2, 3, 5], por: 'cuaderno' },
});
export const IDS_PRODUCTO = Object.freeze(Object.keys(PRODUCTOS));
const PRECIO_MAX = 3000;
/** El precio por unidad del envase caro, como mucho un 30 % por encima del barato (en el súper no hay diferencias mayores). */
const DIFERENCIA_MAX = 130;

/** Quién gana por el precio por unidad, con enteros (producto cruzado): 0, 1 o 2 (empate). */
export function mejorOferta(e) {
  const [[q1, p1], [q2, p2]] = e;
  const x = p1 * q2, y = p2 * q1; // precio de 1 unidad de la primera < de la segunda ⇔ p1/q1 < p2/q2 ⇔ p1·q2 < p2·q1
  return x < y ? 0 : x > y ? 1 : 2;
}

export function generarOferta(rng) {
  const empate = rng.azar() < 0.15, grandeGana = rng.azar() < 0.5;
  for (let i = 0; i < 1000; i++) {
    const prod = rng.elegir(IDS_PRODUCTO);
    const P = PRODUCTOS[prod];
    const [q1, q2] = rng.barajar(P.envases).slice(0, 2);
    const paso = (P.pu[1] - P.pu[0]) / 5;
    const nuevo = () => P.pu[0] + 5 * rng.entero(0, paso);
    const pu1 = nuevo();
    let pu2 = pu1;
    if (!empate) {
      const grande = q1 > q2 ? 1 : 2;
      do { pu2 = nuevo(); } while (pu2 === pu1);
      const gana1 = (pu1 < pu2);
      if (((grande === 1) === gana1) !== grandeGana) continue;
      if (Math.max(pu1, pu2) * 100 > Math.min(pu1, pu2) * DIFERENCIA_MAX) continue;
    }
    const e = [[q1, pu1 * q1], [q2, pu2 * q2]];
    if (e.some(([, p]) => p > PRECIO_MAX || p < 20)) continue;
    if (esReservado('oferta', { e: [...e].sort((x, y) => x[0] - y[0]) })) continue;
    return { n: 4, prod, e, buena: mejorOferta(e) };
  }
  throw new Error('generarOferta: sin ítem libre');
}

/** Lo que ve el alumno si elige mal: el error y el motivo (el más barato en total, el grande, o el empate). */
export function errorOferta(item, elegida) {
  if (elegida === item.buena) return null;
  if (elegida === 2) return 'cree-que-cuestan-lo-mismo';
  const [[q1, p1], [q2, p2]] = item.e;
  const barato = p1 < p2 ? 0 : 1;
  if (elegida === barato) return 'mas-barato-en-total';
  const grande = q1 > q2 ? 0 : 1;
  return elegida === grande ? 'el-grande-siempre' : 'otro';
}

// ─── Ejercicio 5: ¿tiene sentido la respuesta? ─────────────────────────────────

export const MOTIVOS = Object.freeze(['ok', 'unidad', 'redondeo', 'absurdo']);

/** Contextos de «hacen falta N»: el cociente tiene decimales exactos y hay que redondear hacia arriba. */
export const REDONDEO = Object.freeze({
  autobuses: { total: [100, 400, 10], cap: [40, 50], por: { es: 'plazas', en: 'seats' }, cosa: { es: ['autobús', 'autobuses'], en: ['bus', 'buses'] } },
  coches: { total: [10, 40, 1], cap: [4, 5], por: { es: 'plazas', en: 'seats' }, cosa: { es: ['coche', 'coches'], en: ['car', 'cars'] } },
  cajas: { total: [25, 195, 5], cap: [10, 20], por: { es: 'unidades', en: 'pens' }, cosa: { es: ['caja', 'cajas'], en: ['box', 'boxes'] } },
});
export const IDS_REDONDEO = Object.freeze(Object.keys(REDONDEO));

const CTX_SENTIDO = Object.freeze({
  directa: CONTEXTOS.filter(c => c.tipo === 'directa' && c.datos.b.unidad === '€' && !c.porCada).map(c => c.id),
  descuento: CONTEXTOS.filter(c => c.tipo === 'descuento').map(c => c.id),
  porcentaje: ['clase', 'encuesta', 'club', 'tiros', 'test'],
  escala: CONTEXTOS.filter(c => c.tipo === 'escala').map(c => c.id),
});
const CLAVE_RESPUESTA = { directa: 'd', descuento: 'final', porcentaje: 'parte', escala: 'real' };
const UNIDADES_ESCALA = ['cm', 'm', 'km'];

const ceil = f => fraccion(Math.ceil(f.num / f.den));
const cotaDe = (ctx, clave) => ctx.datos[clave].cota;
const exactoEn = (ctx, clave, f) => esExacta(cantidad(f, ctx.datos[clave].unidad ?? null), ctx.datos[clave].cifras ?? (ctx.datos[clave].unidad === '€' ? 2 : 0));

/**
 * Un ítem: el enunciado de un contexto y la respuesta de un compañero, con un solo defecto o ninguno (un tercio, bien).
 *   ok        el valor bueno con su unidad
 *   unidad    el valor bueno con la unidad de otro lado (9,00 kg en vez de 9,00 €; 1,5 cm en vez de 1,5 km)
 *   redondeo  (solo «hacen falta N»): 7,5 autobuses; el bueno son 8
 *   absurdo   la unidad es la buena y el valor, no: fuera de la cota por un factor de 10 o más, un descuento que sube el precio
 *             o un porcentaje mayor que el total (nunca en la escala: allí «el número bueno con otra unidad» es «unidad»)
 */
export function generarSentido(rng) {
  const motivo = rng.elegir(['ok', 'ok', 'ok', 'unidad', 'unidad', 'redondeo', 'redondeo', 'absurdo', 'absurdo']);
  const redondea = motivo === 'redondeo' || (motivo === 'ok' && rng.azar() < 0.25);
  const kind = redondea ? 'redondeo' : rng.elegir(motivo === 'unidad' ? ['directa', 'escala'] : motivo === 'absurdo' ? ['directa', 'descuento', 'porcentaje'] : Object.keys(CTX_SENTIDO));
  for (let i = 0; i < 3000; i++) {
    if (redondea) {
      const id = rng.elegir(IDS_REDONDEO);
      const R = REDONDEO[id];
      const cap = rng.elegir(R.cap);
      const total = R.total[0] + R.total[2] * rng.entero(0, (R.total[1] - R.total[0]) / R.total[2]);
      if (total % cap === 0) continue;
      const cociente = fraccion(total, cap).simplificar();
      if (esReservado('redondeo', [total, cap])) continue;
      return { n: 5, motivo, kind, ctx: id, total, cap, mostrado: guarda(motivo === 'ok' ? ceil(cociente) : cociente) };
    }
    const ctx = ctxPorId(rng.elegir(CTX_SENTIDO[kind]));
    const d = generarDatos(ctx, rng);
    const clave = CLAVE_RESPUESTA[kind];
    const bien = d[clave].valor;
    let mostrado = bien, unidad = null;
    if (motivo === 'unidad') {
      if (kind === 'escala') {
        unidad = rng.elegir(UNIDADES_ESCALA.filter(u => u !== ctx.datos.real.unidad));
      } else {
        const a = ctx.datos.a;
        if (!dentro(bien, [a.rango[0], a.rango[1]]) || !esExacta(cantidad(bien, a.unidad ?? null), a.cifras ?? 0)) continue;
        unidad = 'A';
      }
    } else if (motivo === 'absurdo') {
      if (kind === 'descuento') mostrado = d.precio.valor.sumar(d.cambio.valor).simplificar();
      else if (kind === 'porcentaje') mostrado = d.total.valor.multiplicar(d.p.valor).simplificar();
      else {
        if (comparar(d.c.valor, d.a.valor) <= 0) continue;
        mostrado = [fraccion(10), fraccion(100)].map(f => bien.multiplicar(f).simplificar()).find(f => muyFuera(f, cotaDe(ctx, 'd')));
        if (!mostrado || !exactoEn(ctx, 'd', mostrado)) continue;
      }
      if (kind !== 'descuento' && !muyFuera(mostrado, cotaDe(ctx, clave))) continue;
    }
    if (unoEnIngles(ctx, d) || reservadoCtx(ctx, d)) continue;
    return { n: 5, motivo, kind, ctx: ctx.id, v: empaquetar(ctx, d), nombres: d.nombres ?? null, mostrado: guarda(mostrado), unidad };
  }
  throw new Error('generarSentido: sin ítem libre');
}

/** La respuesta buena de un ítem del ejercicio 5 (el valor, como Fraccion). */
export function valorBueno(item) {
  if (item.kind === 'redondeo') return ceil(fraccion(item.total, item.cap).simplificar());
  return val(item.v[CLAVE_RESPUESTA[item.kind]]);
}
export const claveRespuesta = kind => CLAVE_RESPUESTA[kind];
