// Tarea 81 (P2E): node reparto-app-2eso/salidas/81-revision-geo/hoja.mjs — las claves de los casos de la hoja del tema que salen en los generadores.
// Busca en los generadores (brutos, sin la reserva) los ítems que coinciden con la hoja «Antes de empezar» de Plane geometry.
import * as P from '../../../practicas/2e-pitagoras/logica.js';
import * as A from '../../../practicas/2e-areas/logica.js';
import * as S from '../../../practicas/2e-semejanza/logica.js';
import { crearRng } from '../../../practicas/_comun/rng.js';
const v = x => (x === null || x === undefined ? null : typeof x === 'number' ? x : Number(x.num) / Number(x.den));
const dv = (it, k) => v(it.caso.datos[k]?.valor);
const casos = [
  ['pit', 2, P.generar2Bruto, P.clave2, it => it.inc === 'c' && it.unidad === 'cm' && [v(it.a), v(it.b)].sort().join() === '2.4,3.2'],
  ['pit', 3, P.generar3Bruto, P.clave3, it => it.tipo === 'lado-rombo' && it.unidad === 'cm' && [v(it.datos.D), v(it.datos.d)].sort().join() === '7.2,9.6'],
  ['pit', 4, P.generar4Bruto, P.clave4, it => it.ctx === 'escalera' && it.caso.pregunta === 'pie' && dv(it, 'largo') === 5 && dv(it, 'altura') === 4.8],
  ['are', 1, A.generar1Bruto, A.clave1, it => it.forma === 'romboide' && it.unidad === 'cm' && it.d.b === 12 && it.d.s === 5 && it.d.h === 4],
  ['are', 1, A.generar1Bruto, A.clave1, it => it.forma === 'rectangulo' && it.unidad === 'm' && [it.d.b, it.d.h].sort((a, b) => a - b).join() === '12,18'],
  ['are', 1, A.generar1Bruto, A.clave1, it => it.forma === 'trapecio' && it.unidad === 'cm' && it.pregunta === 'area' && it.d.B === 18 && it.d.b === 6 && it.d.h === 8],
  ['are', 4, A.generar4Bruto, A.clave4, it => it.ctx === 'pista' && it.caso.pregunta === 'perimetro' && dv(it, 'L') === 80 && dv(it, 'D') === 60],
  ['sem', 4, S.generar4Bruto, S.clave4, it => it.ctx === 'plano' && it.caso.escala === 50 && ((it.caso.pregunta === 'plano' && dv(it, 'real') === 3.4) || (it.caso.pregunta === 'real' && [7, 8].includes(dv(it, 'plano'))))],
  ['sem', 5, S.generar5Bruto, S.clave5, it => it.tipo === 'superficie' && it.caso.escala === 50 && [dv(it, 'l1'), dv(it, 'l2')].sort().join() === '7,8'],
];
for (const [p, ej, gen, clave, pred] of casos) {
  const rng = crearRng(81 + ej); const vistos = new Set();
  for (let i = 0; i < 400000; i++) { const it = gen(rng); if (pred(it)) vistos.add(clave(it)); }
  console.log(p, ej, vistos.size ? [...vistos].map(c => JSON.stringify(c)).join(' ') : '— no sale');
}
