// Teorema de Pitágoras (unidad 8): la hipotenusa y un cateto, en figura y en contexto (cable, cometa,
// diagonal de una parcela, escalera), y con lados decimales que salen de una terna (por 0,1 y 0,5).
// Solo las ternas del acta (contextos_geometria.js): ninguna raíz sale inexacta ni fuera de cota.
// Todo es entero: lados enteros en unidades y lados decimales en décimas; las claves son valor + unidad.

import { construirOpciones, conReintentos, erroresDe } from './index.js';
import { PITAGORAS, PITAGORAS_DEC, TERNAS_DECIMALES, ternasEn, dec, conUnidad, entTexto, decEs, decEn } from './contextos_geometria.js';

const e = (id, es, en) => [id, { concepto: 'teorema_pitagoras', es, en }];
export const errores = Object.fromEntries([
  e('no_eleva_al_cuadrado', 'El teorema de Pitágoras trabaja con los cuadrados de los lados, no con los lados directamente.', "Pythagoras' theorem works with the squares of the sides, not with the sides directly."),
  e('olvida_raiz_cuadrada', 'Te falta el último paso: la raíz cuadrada.', 'You are missing the last step: the square root.'),
  e('multiplica_por_dos_en_vez_de_elevar', 'Elevar un número al cuadrado es multiplicarlo por sí mismo, no por 2.', 'Squaring a number means multiplying it by itself, not by 2.'),
  e('resta_los_lados', 'Para hallar un cateto hay que restar los cuadrados, no los lados: primero elevas al cuadrado y después restas.', 'To find a leg you subtract the squares, not the sides: first you square and then you subtract.'),
  e('suma_al_buscar_cateto', 'Un cateto es más corto que la hipotenusa: no se halla sumando. Es la hipotenusa al cuadrado menos el otro cateto al cuadrado.', 'A leg is shorter than the hypotenuse, so it is not found by adding. It is the hypotenuse squared minus the other leg squared.'),
]);
const E = erroresDe(errores);

export const preguntas = {
  ...Object.fromEntries(PITAGORAS.flatMap(c => [
    [`${c.id}_hip`, { es: c.hip_es, en: c.hip_en }],
    [`${c.id}_cat`, { es: c.cat_es, en: c.cat_en }],
  ])),
  ...Object.fromEntries(PITAGORAS_DEC.flatMap(c => [
    [`dec_${c.id}_hip`, { es: c.hip_es, en: c.hip_en }],
    [`dec_${c.id}_cat`, { es: c.cat_es, en: c.cat_en }],
  ])),
};

export const notas = {
  suma_cuadrados: { es: 'La hipotenusa al cuadrado es la suma de los cuadrados de los catetos.', en: 'The hypotenuse squared is the sum of the squares of the legs.' },
  resta_cuadrados: { es: 'Un cateto al cuadrado es la hipotenusa al cuadrado menos el otro cateto al cuadrado.', en: 'One leg squared is the hypotenuse squared minus the other leg squared.' },
  raiz_cuadrada: { es: 'Y hacemos la raíz cuadrada.', en: 'And we take the square root.' },
};

const paso = (tex, nota = null, calculo = null) => ({ tex, nota, calculo });
const mal = (tex, calculo = null) => ({ tex, mal: true, calculo });

/** f = 100 con lados enteros (centésimas de unidad por unidad), f = 10 con lados en décimas. */
function construir(rng, ctx, tipo, decimal) {
  const f = decimal ? 10 : 100;
  const ternas = decimal
    ? TERNAS_DECIMALES.filter(([a, b, c]) => c >= ctx.hip[0] && c <= ctx.hip[1] && a >= ctx.cat[0] && b <= ctx.cat[1]
      && (!ctx.pie || (a >= ctx.pie[0] && a <= ctx.pie[1] && a < b)))
    : ternasEn(ctx);
  if (!ternas.length) return null;
  const [a0, b0, C] = rng.elegir(ternas);
  const val = v => dec(v * f);
  const sq = v => dec((v * v * f * f) / 100);
  const sqC = (v) => (v * v * f * f) / 100;
  const op = (v, error, pasos) => ({ tex: conUnidad(v, ctx.u, 1), clave: `${v}|${ctx.u}`, error, pasos });
  const [A, B] = ctx.dadoMenor || rng.moneda() ? [a0, b0] : [b0, a0];
  const par = x => (decimal ? { [x.k]: decEs(x.v * f), [`${x.k}_en`]: decEn(x.v * f) } : { [x.k]: entTexto(x.v) });
  const prefijo = decimal ? 'dec_' : '';
  const nuevo = (v, error, calculo) => { const o = op(v, error); o.pasos = [mal(`${calculo} = ${o.tex}`)]; return o; };
  const cuadrado = v => `${val(v)}^{2}`;
  if (tipo === 'hip') {
    const S = sqC(A) + sqC(B);
    const correcta = op(C * f);
    return {
      texto: { clave: `${prefijo}${ctx.id}_hip`, params: ctx.dadoMenor
        ? { ...par({ k: 'a', v: B }), ...par({ k: 'b', v: A }) }
        : { ...par({ k: 'a', v: A }), ...par({ k: 'b', v: B }) } },
      enunciado: '',
      correcta,
      solucion: [
        paso(`${cuadrado(A)} + ${cuadrado(B)} = ${sq(A)} + ${sq(B)} = ${dec(S)}`, 'suma_cuadrados'),
        paso(`\\sqrt{${dec(S)}} = ${correcta.tex}`, 'raiz_cuadrada'),
      ],
      distractores: rng.barajar([
        nuevo((A + B) * f, E('no_eleva_al_cuadrado'), `${val(A)} + ${val(B)}`),
        nuevo(S, E('olvida_raiz_cuadrada'), `${cuadrado(A)} + ${cuadrado(B)}`),
        nuevo(2 * (A + B) * f, E('multiplica_por_dos_en_vez_de_elevar'), `${val(A)} \\cdot 2 + ${val(B)} \\cdot 2`),
      ]).filter(o => o.clave !== correcta.clave),
    };
  }
  const D = sqC(C) - sqC(A);
  const correcta = op(B * f);
  return {
    texto: { clave: `${prefijo}${ctx.id}_cat`, params: { ...par({ k: 'c', v: C }), ...par({ k: 'a', v: A }) } },
    enunciado: '',
    correcta,
    solucion: [
      paso(`${cuadrado(C)} - ${cuadrado(A)} = ${sq(C)} - ${sq(A)} = ${dec(D)}`, 'resta_cuadrados'),
      paso(`\\sqrt{${dec(D)}} = ${correcta.tex}`, 'raiz_cuadrada'),
    ],
    distractores: rng.barajar([
      nuevo((C - A) * f, E('resta_los_lados'), `${val(C)} - ${val(A)}`),
      nuevo(D, E('olvida_raiz_cuadrada'), `${cuadrado(C)} - ${cuadrado(A)}`),
      nuevo((C + A) * f, E('suma_al_buscar_cateto'), `${val(C)} + ${val(A)}`),
    ]).filter(o => o.clave !== correcta.clave),
  };
}

const subtipo = (id, items, contextos, tipo, decimal = false) => ({
  id, items,
  generar: conReintentos(rng => {
    const datos = construir(rng, rng.elegir(contextos), tipo, decimal);
    if (!datos) return null;
    const opciones = construirOpciones(rng, datos.correcta, datos.distractores);
    return opciones && { texto: datos.texto, enunciado: datos.enunciado, solucion: datos.solucion, opciones };
  }),
});

const de = ids => PITAGORAS.filter(c => ids.includes(c.id));
const deDec = ids => PITAGORAS_DEC.filter(c => ids.includes(c.id));

export const SUBTIPOS = [
  subtipo('hipotenusa', ['U8-3C-02'], de(['figura']), 'hip'),
  subtipo('cateto', ['U8-3C-06'], de(['figura']), 'cat'),
  subtipo('contexto_hipotenusa', ['U8-3A-02'], de(['cable', 'cometa']), 'hip'),
  subtipo('contexto_cateto', ['U8-3A-02'], de(['cable', 'cometa']), 'cat'),
  subtipo('diagonal_rectangulo', ['U8-3C-07'], de(['parcela']), 'hip'),
  subtipo('lado_desde_diagonal', ['U8-3C-07'], de(['parcela']), 'cat'),
  subtipo('decimales_hipotenusa', ['U8-3C-03'], deDec(['figura']), 'hip', true),
  subtipo('decimales_cateto', ['U8-3C-03'], deDec(['figura']), 'cat', true),
  subtipo('escalera', ['U8-3A-02'], deDec(['escalera']), 'hip', true),
  subtipo('escalera_altura', ['U8-3A-02'], deDec(['escalera']), 'cat', true),
];

export default {
  id: 'teorema_pitagoras',
  nombre: { es: 'Teorema de Pitágoras', en: "Pythagoras' theorem" },
  curso: 1,
  concepto: 'teorema_pitagoras',
  items: [...new Set(SUBTIPOS.flatMap(s => s.items))].sort(),
  subtipos: SUBTIPOS.map(({ id, items }) => ({ id, items })),
  preguntas,
  errores,
  notas,
  generar: rng => rng.elegir(SUBTIPOS).generar(rng),
};
