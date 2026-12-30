// Recuento por fuerza bruta de los diez tipos de septiembre: node recuento.mjs  (desde la raíz del repo)
import { TIPOS, crearRng } from '../../../src/ejercicios/index.js';

const IDS = ['potencias', 'operaciones_racionales', 'proporcionalidad', 'porcentajes', 'ecuaciones_primer_grado',
  'polinomios', 'ecuaciones_segundo_grado', 'sistemas_ecuaciones', 'estadistica', 'teorema_pitagoras'];
const N = 3000;

const norm = s => String(s).replace(/\\,|\;|\s+/g, '');
function valor(t) {
  if (t == null) return null;
  let s = String(t).replace(/\{,\}/g, '.').replace(/\\%|%/g, '');
  const f = s.match(/^(-?)\\frac\{(-?\d+)\}\{(\d+)\}$/);
  if (f) return (f[1] ? -1 : 1) * Number(f[2]) / Number(f[3]);
  if (/^-?\d+(\.\d+)?$/.test(s.trim())) return Number(s);
  const p = s.match(/^(\d+)\^\{(-?\d+)\}$/);
  if (p) return Number(p[1]) ** Number(p[2]);
  return null;
}
// Soluciones como conjunto (ecuaciones de 2.º grado: «3, -2» = «-2, 3»); los sistemas son pares ordenados.
const conjunto = (t, id) => {
  if (id !== 'ecuaciones_segundo_grado') return null;
  const s = String(t).replace(/\{,\}/g, '.');
  const nums = (s.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const base = /\\pm/.test(s) ? [nums[0], -nums[0]] : nums;
  return base.sort((a, b) => a - b).join('|');
};

const informe = {};
for (const id of IDS) {
  const tipo = TIPOS[id];
  const r = { curso: tipo.curso, subtipos: tipo.subtipos?.length ?? 0, items: tipo.items ?? null, n: 0, enunciados: new Set(),
    errores: new Map(), erroresTabla: Object.keys(tipo.errores), claves: new Map(), mismoValor: new Set(), mismoConjunto: new Set(),
    repetidos: new Set(), sinFeedbackTipo: 0, genericos: 0, conGenerico: 0, genPorClave: new Map(), tiempo: 0, numeros: { min: Infinity, max: -Infinity }, fallos: [] };
  const t0 = Date.now();
  for (let s = 1; s <= N; s++) {
    let q;
    try { q = tipo.generar(crearRng(s)); } catch (e) { r.fallos.push(`${s}: ${e.message}`); continue; }
    r.n++;
    const clave = q.texto?.clave ?? '?';
    r.claves.set(clave, (r.claves.get(clave) ?? 0) + 1);
    r.enunciados.add(JSON.stringify([clave, q.texto?.params, q.enunciado]));
    const ops = q.opciones;
    const vis = ops.map(o => norm(JSON.stringify(o.tex ?? o.texto)));
    if (new Set(vis).size !== vis.length) r.repetidos.add(clave);
    const vals = ops.map(o => valor(o.tex));
    if (vals.every(v => v != null) && new Set(vals.map(v => Math.round(v * 1e9))).size !== vals.length) r.mismoValor.add(`${clave}: ${ops.map(o => o.tex).join(' | ')}`);
    const conj = ops.map(o => conjunto(o.tex, id));
    if (conj.every(c => c != null) && new Set(conj).size !== conj.length) r.mismoConjunto.add(`${clave}: ${ops.map(o => o.tex).join(' | ')}`);
    if (ops.some(o => o.error?.id === 'generico')) { r.conGenerico++; r.genPorClave.set(clave, (r.genPorClave.get(clave) ?? 0) + 1); }
    for (const o of ops) {
      if (o.error) {
        r.errores.set(o.error.id, (r.errores.get(o.error.id) ?? 0) + 1);
        if (o.error.id === 'generico') r.genericos++;
      }
      for (const m of String(o.tex ?? '').matchAll(/-?\d+(?:\{,\}\d+)?/g)) {
        const v = Number(m[0].replace('{,}', '.')); r.numeros.min = Math.min(r.numeros.min, v); r.numeros.max = Math.max(r.numeros.max, v);
      }
    }
    if (ops.filter(o => o.correcta).length !== 1 && !(ops.length === 2)) r.fallos.push(`${s}: ${ops.filter(o => o.correcta).length} correctas`);
  }
  r.ms = Date.now() - t0;
  informe[id] = r;
}

for (const [id, r] of Object.entries(informe)) {
  console.log(`\n=== ${id} (curso ${r.curso}; subtipos ${r.subtipos}; items ${r.items ? r.items.length : 'sin items'}) — ${r.ms} ms`);
  console.log(`  ejercicios ${r.n}/${N}; enunciados distintos ${r.enunciados.size}; claves de pregunta ${r.claves.size}`);
  const nunca = r.erroresTabla.filter(e => !r.errores.has(e));
  console.log(`  errores en tabla ${r.erroresTabla.length}; nunca mostrados: ${nunca.length ? nunca.join(', ') : '—'}`);
  const raros = [...r.errores].filter(([e, n]) => n < 15 && e !== 'generico').map(([e, n]) => `${e}=${n}`);
  console.log(`  poco frecuentes (<15 en ${N}): ${raros.join(', ') || '—'}`);
  console.log(`  opciones con feedback genérico: ${r.genericos}; ejercicios con alguna: ${r.conGenerico} (${(100 * r.conGenerico / r.n).toFixed(0)} %); por forma: ${[...r.genPorClave].map(([k, v]) => `${k}=${v}/${r.claves.get(k)}`).join(', ') || '—'}`);
  console.log(`  textos de opción repetidos en una pregunta: ${[...r.repetidos].join(', ') || '—'}`);
  console.log(`  opciones con el MISMO VALOR (fracciones/decimales/enteros): ${r.mismoValor.size}`); [...r.mismoValor].slice(0, 5).forEach(x => console.log('     ' + x));
  console.log(`  opciones con el MISMO CONJUNTO de soluciones: ${r.mismoConjunto.size}`); [...r.mismoConjunto].slice(0, 8).forEach(x => console.log('     ' + x));
  console.log(`  rango de números que aparecen en las opciones: ${r.numeros.min} … ${r.numeros.max}`);
  if (r.fallos.length) console.log(`  FALLOS: ${r.fallos.slice(0, 5).join(' / ')}`);
}
