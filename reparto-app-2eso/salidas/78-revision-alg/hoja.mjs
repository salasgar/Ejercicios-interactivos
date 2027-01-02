// Tarea 78 (P2E): ¿qué ejercicios de la hoja de repaso de ALG («Algebra and equations/hojas-de-repaso/antes-de-empezar.tex»,
// reparto SEG) puede sacar tal cual alguna práctica del tema? Se generan N ítems por ejercicio y se busca cada caso de la hoja en
// el enunciado normalizado (sin espacios ni «·», «−» → «-»). Lo que aparece es lo que va a CASOS_HOJA, con la clave del ítem.
//   node reparto-app-2eso/salidas/78-revision-alg/hoja.mjs [N = 300000]
import { declaracion, crearRng, plano } from './comun.mjs';

const N = Number(process.argv[2] ?? 300000);
const norm = t => plano(t).replace(/−/g, '-').replace(/[\s·]/g, '').replace(/\((-?\d+)\)/g, '$1');
const esc = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** Un caso: todas sus piezas en el enunciado, sin un número o una letra pegados delante o detrás. */
const patron = piezas => piezas.map(p => new RegExp(`(^|[^\\w.,])${esc(p)}($|[^\\w.,²³^])`));

const EQ = ['x+12=4', '-5x=30', '4x+9=1', 'x/2-3=4', '8-x=3', '10-x=18', '6x=9', '8x+3=x+45', 'x+14=3x-2', '9-3x=x+1', '3x+7=x-5',
  '4x-1=10x+2', '4(x-3)=20', '3(2x-1)=x+7', 'x/2+5=13', 'x/3+x/6=6', 'x/2-x/5+1=10', '2x/3-1=x/2+1'];
const ecuaciones = EQ.flatMap(e => { const [a, b] = e.split('='); return [[`hoja 6-8: ${e}`, [e]], [`hoja 6-8: ${e} (al revés)`, [`${b}=${a}`]]]; });
const VALOR = [['4x+3', 'x=5'], ['x/3+4', 'x=12'], ['4+5x', 'x=2'], ['3x+7', 'x=-2'], ['10-4x', 'x=-3'], ['-2x+1', 'x=-5']].map(p => [`hoja 3: ${p.join(' con ')}`, p]);
const REDUCE = ['3x+4+2x+1', '6x-2-x+9', '2x+7-5x-3', '8x+2-3x-5x', '7x+3', '4x+3y'].map(e => [`hoja 4: ${e}`, [e]]);
const PARENTESIS = ['4(x+3)', '-3(x+4)', '-2(5-3x)', '9-(x+2)', '6-(3-2x)', '2(3x-4)-(x-6)'].map(e => [`hoja 5: ${e}`, [e]]);
const TEXTO = [...ecuaciones, ...VALOR, ...REDUCE, ...PARENTESIS].map(([n, p]) => [n, patron(p)]);

// Los que se reconocen mejor por los campos del ítem (el enunciado es una frase).
const CAMPOS = {
  '2e-lenguaje-algebraico': {
    1: [['hoja 1h: twice the sum of a number and five', it => it.tpl === 'mult-suma' && it.u === 'x' && it.k === 2 && it.a === 5],
      ['hoja 1f: twice a number, plus seven', it => it.tpl === 'mas-mult' && it.u === 'x' && it.k === 2 && it.a === 7]],
    2: [['hoja 2a: in 6 years’ time', it => it.ctx === 'edad-dentro' && it.l === 'x' && it.k === 6],
      ['hoja 2a: 3 years ago', it => it.ctx === 'edad-hace' && it.l === 'x' && it.k === 3]],
  },
  '2e-problemas-ecuaciones': { 1: [['hoja 10a: three consecutive numbers, 99', it => it.pl === 'consecutivos' && it.p.x === 32]] },
};

// Se compara el objeto matemático entero del ítem (no un trozo del enunciado: «4(x + 3)» dentro de una ecuación más larga no
// es el ejercicio de la hoja).
const n2 = t => String(t).replace(/−/g, '-').replace(/[\s·]/g, '');
const EQS = new Map(EQ.flatMap(e => { const [a, b] = e.split('='); return [[e, e], [`${b}=${a}`, e]]; }));
const VALORES = new Map([['4x+3', 'x=5'], ['x/3+4', 'x=12'], ['4+5x', 'x=2'], ['3x+7', 'x=-2'], ['10-4x', 'x=-3'], ['-2x+1', 'x=-5']]);
const EXPRS = new Set(['3x+4+2x+1', '6x-2-x+9', '2x+7-5x-3', '8x+2-3x-5x', '7x+3', '4x+3y', '4(x+3)', '-3(x+4)', '-2(5-3x)', '9-(x+2)', '6-(3-2x)', '2(3x-4)-(x-6)']);
const DEL_ENUNCIADO = [/^(?:Reduce|Simplifica|Calcula|Multiplica:|Desarrolla)(.+?)(?:\(junta|\.Escribe|\.Si|$)/, /(?:valornuméricode|Calculaelvalorde)(.+?)(?:para|cuando)x=(-?\d+)\./];
function caso(slug, ej, it, def) {
  if (it.eq) { const e = EQS.get(n2(it.eq)); return e ? [`ecuación ${e}`] : []; }
  const t = norm(def.enunciado(it, { idioma: 'es' }));
  const m = DEL_ENUNCIADO[0].exec(t);
  const salida = [];
  if (m && EXPRS.has(m[1])) salida.push(`expresión ${m[1]}`);
  const v = DEL_ENUNCIADO[1].exec(t);
  if (v && VALORES.get(v[1]) === `x=${v[2]}`) salida.push(`valor ${v[1]} con x=${v[2]}`);
  return [...salida, ...(CAMPOS[slug]?.[ej] ?? []).filter(([, f]) => f(it)).map(([nombre]) => nombre)];
}
const QUE = { '2e-lenguaje-algebraico': [1, 2], '2e-ecuaciones': [1, 2, 3, 4], '2e-problemas-ecuaciones': [1], '2e-monomios': [1, 3], '2e-polinomios': [1, 2, 3], '2e-errores-alg': [2, 3] };
for (const [slug, ejs] of Object.entries(QUE)) {
  const decl = await declaracion(slug);
  for (const ej of ejs) {
    const def = decl.ejercicios[ej - 1];
    const rng = crearRng(7800 + ej);
    const vistos = new Map();
    if (ej === ejs[0]) { const it = def.generar(rng, { aciertos: 3, fallos: 0, puntos: 3, vidas: 5, anterior: null, idioma: 'es' }); console.log(`(${slug}: p. ej. «${norm(def.enunciado(it, { idioma: 'es' })).slice(0, 90)}»)`); }
    for (let n = 0; n < N; n++) {
      const it = def.generar(rng, { aciertos: 3, fallos: 0, puntos: 3, vidas: 5, anterior: null, idioma: 'es' });
      for (const c of caso(slug, ej, it, def)) { const k = `${c} → ${def.clave(it)}`; vistos.set(k, (vistos.get(k) ?? 0) + 1); }
    }
    console.log(`${slug} ej. ${ej}: ${vistos.size} casos de la hoja en ${N} ítems`);
    for (const [k, n] of vistos) console.log(`   ${k} (${n})`);
  }
}
