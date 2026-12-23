// Práctica «De fracción a decimal y vuelta»: textos propios, siempre { es, en }. Los comunes (Comprobar,
// Siguiente, Sí, No…) llegan a `montar` en `api.t`.
//
// Reglas de contenido (reparto-practicas-u2/proyecto.md, unidad 5): la coma en español y el punto en
// inglés (todo número sale de `aTexto(d, idioma)`); la fracción con raya (`htmlFraccion`); la división
// con «:» también en inglés; periódicos con puntos suspensivos, sin arco; sin porcentajes, letras,
// mixtos ni «×»; el feedback dice qué pasa con LOS NÚMEROS DE ESE ÍTEM.

import { htmlFraccion } from '../_comun/fracciones.js';
import { aTexto, dividir, redondear, mismoValor } from '../_comun/decimales.js';
import { mcd } from '../_comun/aritmetica.js';
import { D, Fr, decimalDe, primerasCifras } from './logica.js';

const h = f => htmlFraccion({ num: f.num, den: f.den }, { compacta: true });
const n = (d, idioma) => aTexto(D(d), idioma);
/** Una cuenta corta que no se parte. */
const c = t => `<span class="cuenta">${t}</span>`;
/** Una cuenta con fracciones dentro. */
const cf = t => `<span class="cuenta-frac">${t}</span>`;
const SIGNO = { '<': '&lt;', '=': '=', '>': '&gt;' };
const bi = f => ({ es: (...a) => f('es', ...a), en: (...a) => f('en', ...a) });

/** La división de una fracción, con su resultado: «3 : 4 = 0,75» o «5 : 6 = 0,833…». */
export const divisionDe = (f, idioma) => {
  const exacto = decimalDe(f);
  const resultado = exacto ? n(exacto, idioma) : `${n(primerasCifras(f), idioma)}…`;
  return c(`${f.num} : ${f.den} = ${resultado}`);
};
/** El punto que cierra la frase de `divisionDe`: ninguno si acaba en «…» (sin «0,555….»; regla de la tarea 190). */
const punto = f => (decimalDe(f) ? '.' : '');
/** El decimal de la fracción tal como se enseña (exacto, o con «…» si es periódico). */
const valorDe = (f, idioma) => (decimalDe(f) ? n(decimalDe(f), idioma) : `${n(primerasCifras(f), idioma)}…`);
/** 0,75 = 75/100 = 3/4 (o 0,3 = 3/10 si ya es irreducible). */
const cadenaDecimal = (item, idioma) => {
  const x = D(item.d), grande = { num: x.m, den: 10 ** x.k }, b = item.respuesta;
  const mismo = grande.num === b.num && grande.den === b.den;
  return cf(`${n(item.d, idioma)} = ${h(grande)}${mismo ? '' : ` = ${h(b)}`}`);
};
const unidades = k => 10 ** k;

export const TX = {
  campos: {
    decimal: { es: 'Decimal', en: 'Decimal' },
    numerador: { es: 'Numerador', en: 'Numerator' },
    denominador: { es: 'Denominador', en: 'Denominator' },
  },

  // ─── Ejercicio 1 ─────────────────────────────────────────────────────────────────────────
  ej1: {
    nombre: { es: 'De fracción a decimal', en: 'Fraction to decimal' },
    detalle: { es: 'Divide el numerador entre el denominador', en: 'Divide the numerator by the denominator' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Una fracción es una división: se divide el <strong>numerador</strong> (el de arriba) entre el <strong>denominador</strong> (el de abajo).</p>
        <p>Ejemplo: ${h({ num: 3, den: 8 })} = ${c('3 : 8 = 0,375')}.</p>
        <p>A veces la división <strong>no termina nunca</strong>: ${h({ num: 1, den: 3 })} = ${c('1 : 3 = 0,333…')} (el 3 se repite siempre). Es un decimal <strong>periódico</strong>.</p>
        <p>Resuelve cada ejercicio y pulsa <strong>Comprobar</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>A fraction is a division: divide the <strong>numerator</strong> (the top number) by the <strong>denominator</strong> (the bottom number).</p>
        <p>Example: ${h({ num: 3, den: 8 })} = ${c('3 : 8 = 0.375')}.</p>
        <p>Sometimes the division <strong>never ends</strong>: ${h({ num: 1, den: 3 })} = ${c('1 : 3 = 0.333…')} (the 3 repeats for ever). It is a <strong>recurring</strong> decimal.</p>
        <p>Solve each exercise and press <strong>Check</strong>.</p>`,
    },
    instruccion: {
      escribir: { es: 'Escribe esta fracción como decimal.', en: 'Write this fraction as a decimal.' },
      elegir: { es: '¿Cuál es el decimal de esta fracción?', en: 'Which decimal is this fraction?' },
      tipo: { es: 'Divide el numerador entre el denominador. ¿El decimal termina o es periódico?', en: 'Divide the numerator by the denominator. Is the decimal terminating (it ends) or recurring (it never ends)?' },
    },
    exacto: { es: 'Exacto (termina)', en: 'Terminating (it ends)' },
    periodico: { es: 'Periódico (no termina)', en: 'Recurring (never ends)' },
    correcto: bi((i, item) => {
      const cuenta = divisionDe(item.f, i);
      if (item.tipo === 'tipo') {
        return item.periodica
          ? (i === 'es' ? `${cuenta} La división no termina nunca.` : `${cuenta} The division never ends.`)
          : (i === 'es' ? `${cuenta}. La división termina.` : `${cuenta}. The division ends.`);
      }
      return item.tipo === 'periodico'
        ? (i === 'es' ? `${cuenta} La división no termina nunca.` : `${cuenta} The division never ends.`)
        : (i === 'es' ? `${cuenta}.` : `${cuenta}.`);
    }),
    solucion: bi((i, item) => (i === 'es'
      ? `Se divide el numerador entre el denominador: ${divisionDe(item.f, i)}${punto(item.f)}`
      : `Divide the numerator by the denominator: ${divisionDe(item.f, i)}${punto(item.f)}`)),
    por_que: {
      'fraccion-al-reves': bi((i, item, v) => (i === 'es'
        ? `${n(v, i)} sale de dividir al revés (${c(`${item.f.den} : ${item.f.num}`)}). `
        : `${n(v, i)} comes from dividing the wrong way round (${c(`${item.f.den} : ${item.f.num}`)}). `)),
      'numerador-como-decimas': bi((i, item, v) => (i === 'es'
        ? `${n(v, i)} no es: has puesto el numerador y el denominador detrás de la coma. Una fracción es una división. `
        : `${n(v, i)} is not right: you put the numerator and the denominator after the decimal point. A fraction is a division. `)),
      'denominador-como-decimas': bi((i, item, v) => (i === 'es'
        ? `${n(v, i)} no es: has puesto el denominador (${item.f.den}) detrás de la coma. Una fracción es una división. `
        : `${n(v, i)} is not right: you put the denominator (${item.f.den}) after the decimal point. A fraction is a division. `)),
      'coma-corrida': bi((i, item, v) => (i === 'es'
        ? `En ${n(v, i)} las cifras están bien, pero la coma no está en su sitio. `
        : `In ${n(v, i)} the digits are right, but the decimal point is in the wrong place. `)),
      'periodico-por-redondeo': bi((i, item, v) => (i === 'es'
        ? `${n(v, i)} no es ${h(item.f)}: es solo su redondeo, porque la división no termina nunca. `
        : `${n(v, i)} is not ${h(item.f)}: it is only the rounded number, because the division never ends. `)),
      'corta-el-periodico': bi((i, item, v) => (i === 'es'
        ? `${n(v, i)} no es ${h(item.f)}: has parado en la primera cifra y la división no termina nunca. `
        : `${n(v, i)} is not ${h(item.f)}: you stopped at the first digit, and the division never ends. `)),
      'periodico-por-exacto': bi((i, item) => (i === 'es'
        ? `Esa división no termina nunca: ${divisionDe(item.f, i)}${punto(item.f)} `
        : `That division never ends: ${divisionDe(item.f, i)}${punto(item.f)} `)),
      'exacto-por-periodico': bi((i, item) => (i === 'es'
        ? `Esa división termina: ${divisionDe(item.f, i)}${punto(item.f)} `
        : `That division ends: ${divisionDe(item.f, i)}${punto(item.f)} `)),
      'otra-respuesta': bi((i, item, v) => (i === 'es' ? `${n(v, i)} no es la respuesta. ` : `${n(v, i)} is not the answer. `)),
    },
  },

  // ─── Ejercicio 2 ─────────────────────────────────────────────────────────────────────────
  ej2: {
    nombre: { es: 'De decimal a fracción', en: 'Decimal to fraction' },
    detalle: { es: 'Escríbelo como fracción irreducible', en: 'Write it as a fraction in its simplest form' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Un decimal se escribe como fracción con denominador 10, 100 o 1000 (tantos ceros como cifras decimales) y después se <strong>simplifica</strong> hasta que sea irreducible.</p>
        <p>Ejemplo: ${cf(`0,6 = ${h({ num: 6, den: 10 })} = ${h({ num: 3, den: 5 })}`)}.</p>
        <p>Si el decimal es mayor que 1, la fracción es <strong>impropia</strong> (el numerador es mayor que el denominador) y se queda así: ${cf(`1,5 = ${h({ num: 15, den: 10 })} = ${h({ num: 3, den: 2 })}`)}.</p>
        <p>Resuelve cada ejercicio y pulsa <strong>Comprobar</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Write the decimal as a fraction with denominator 10, 100 or 1000 (as many zeros as decimal places) and then <strong>simplify</strong> it until it cannot be simplified any more.</p>
        <p>Example: ${cf(`0.6 = ${h({ num: 6, den: 10 })} = ${h({ num: 3, den: 5 })}`)}.</p>
        <p>If the decimal is greater than 1, the fraction is <strong>improper</strong> (the numerator is greater than the denominator) and it stays that way: ${cf(`1.5 = ${h({ num: 15, den: 10 })} = ${h({ num: 3, den: 2 })}`)}.</p>
        <p>Solve each exercise and press <strong>Check</strong>.</p>`,
    },
    instruccion: {
      elegir: { es: '¿Cuál es este decimal escrito como fracción irreducible?', en: 'Which is this decimal as a fraction in its simplest form?' },
      escribir: { es: 'Escribe este decimal como fracción irreducible (la más sencilla posible).', en: 'Write this decimal as a fraction in its simplest form.' },
    },
    correcto: bi((i, item) => (i === 'es' ? `${cadenaDecimal(item, i)}.` : `${cadenaDecimal(item, i)}.`)),
    solucion: bi((i, item) => {
      const x = D(item.d), g = mcd(x.m, unidades(x.k));
      const cuando = g > 1;
      return i === 'es'
        ? `${cadenaDecimal(item, i)}: ${x.k === 1 ? 'una cifra decimal, denominador 10' : `${x.k} cifras decimales, denominador ${unidades(x.k)}`}${cuando ? ` y arriba y abajo entre ${g}` : ''}.`
        : `${cadenaDecimal(item, i)}: ${x.k === 1 ? 'one decimal place, denominator 10' : `${x.k} decimal places, denominator ${unidades(x.k)}`}${cuando ? ` and top and bottom divided by ${g}` : ''}.`;
    }),
    por_que: {
      'sin-simplificar': bi((i, item, f) => {
        const g = f ? mcd(f.num, f.den) : 1;
        return i === 'es'
          ? `${f ? h(f) : 'Esa fracción'} vale lo mismo, pero se puede simplificar: arriba y abajo entre ${g}. Se pide la irreducible. `
          : `${f ? h(f) : 'That fraction'} has the same value, but it can be simplified: top and bottom divided by ${g}. You need the simplest form. `;
      }),
      'denominador-equivocado': bi((i, item) => (i === 'es'
        ? `El denominador lleva tantos ceros como cifras decimales: ${n(item.d, i)} tiene ${D(item.d).k}, así que va entre ${unidades(D(item.d).k)}. `
        : `The denominator has as many zeros as decimal places: ${n(item.d, i)} has ${D(item.d).k}, so it goes over ${unidades(D(item.d).k)}. `)),
      'un-cero-de-mas': bi((i, item) => (i === 'es'
        ? `Cuidado con los ceros: ${n(item.d, i)} tiene ${D(item.d).k} cifra${D(item.d).k === 1 ? '' : 's'} decimal${D(item.d).k === 1 ? '' : 'es'}, así que va entre ${unidades(D(item.d).k)}, no entre ${unidades(D(item.d).k + 1)}. `
        : `Careful with the zeros: ${n(item.d, i)} has ${D(item.d).k} decimal place${D(item.d).k === 1 ? '' : 's'}, so it goes over ${unidades(D(item.d).k)}, not over ${unidades(D(item.d).k + 1)}. `)),
      'fraccion-inversa': bi((i, item, f) => {
        const menor = D(item.d).m < unidades(D(item.d).k);
        return i === 'es'
          ? `${f ? h(f) : 'Esa fracción'} está al revés: ${n(item.d, i)} es ${menor ? 'menor' : 'mayor'} que 1, así que el numerador es ${menor ? 'menor' : 'mayor'} que el denominador. `
          : `${f ? h(f) : 'That fraction'} is upside down: ${n(item.d, i)} is ${menor ? 'less' : 'greater'} than 1, so the numerator is ${menor ? 'less' : 'greater'} than the denominator. `;
      }),
      'olvida-parte-entera': bi((i, item) => (i === 'es'
        ? `${n(item.d, i)} no es solo su parte decimal: tiene también parte entera. `
        : `${n(item.d, i)} is not just its decimal part: it has a whole part too. `)),
      'otra-respuesta': bi((i, item, f) => (i === 'es'
        ? `${f ? h(f) : 'Eso'} no es ${n(item.d, i)}. `
        : `${f ? h(f) : 'That'} is not ${n(item.d, i)}. `)),
    },
  },

  // ─── Ejercicio 3 ─────────────────────────────────────────────────────────────────────────
  ej3: {
    nombre: { es: 'Los que hay que saberse', en: 'Learn these by heart' },
    detalle: { es: 'Une cada fracción con su decimal', en: 'Match each fraction with its decimal' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Hay fracciones que conviene saberse de memoria, porque salen muchísimo:</p>
        <p>${cf(`${h({ num: 1, den: 2 })} = 0,5 &nbsp; ${h({ num: 1, den: 4 })} = 0,25 &nbsp; ${h({ num: 3, den: 4 })} = 0,75`)}<br>
        ${cf(`${h({ num: 1, den: 5 })} = 0,2 &nbsp; ${h({ num: 1, den: 10 })} = 0,1 &nbsp; ${h({ num: 1, den: 100 })} = 0,01`)}</p>
        <p>Toca una fracción y después su decimal para unirlos. Si te equivocas, toca la fracción otra vez para soltarla. Cuando estén las seis parejas, pulsa <strong>Comprobar</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>Some fractions are worth knowing by heart, because they come up all the time:</p>
        <p>${cf(`${h({ num: 1, den: 2 })} = 0.5 &nbsp; ${h({ num: 1, den: 4 })} = 0.25 &nbsp; ${h({ num: 3, den: 4 })} = 0.75`)}<br>
        ${cf(`${h({ num: 1, den: 5 })} = 0.2 &nbsp; ${h({ num: 1, den: 10 })} = 0.1 &nbsp; ${h({ num: 1, den: 100 })} = 0.01`)}</p>
        <p>Tap a fraction and then its decimal to join them. If you make a mistake, tap the fraction again to let it go. When all six pairs are made, press <strong>Check</strong>.</p>`,
    },
    instruccion: { es: 'Une cada fracción con su decimal.', en: 'Match each fraction with its decimal.' },
    columnas: { fracciones: { es: 'Fracción', en: 'Fraction' }, decimales: { es: 'Decimal', en: 'Decimal' } },
    correcto: { es: 'Las seis parejas están bien.', en: 'All six pairs are right.' },
    pareja: bi((i, f, buena, elegida) => (i === 'es'
      ? `${cf(`${h(f)} = ${n(buena, i)}`)} (no ${n(elegida, i)})`
      : `${cf(`${h(f)} = ${n(buena, i)}`)} (not ${n(elegida, i)})`)),
    mal: { es: 'Mal hechas: ', en: 'Wrong pairs: ' },
    por_que: {
      'denominador-como-decimas': bi((i, f, buena) => (i === 'es'
        ? `El denominador no son las cifras de detrás de la coma. Una fracción es una división: ${c(`${f.num} : ${f.den} = ${n(buena, i)}`)}. `
        : `The denominator is not the digits after the decimal point. A fraction is a division: ${c(`${f.num} : ${f.den} = ${n(buena, i)}`)}. `)),
      'decimas-por-centesimas': bi((i, f, buena) => (i === 'es'
        ? `Fíjate en los ceros: ${c(`${f.num} : ${f.den} = ${n(buena, i)}`)}. `
        : `Look at the zeros: ${c(`${f.num} : ${f.den} = ${n(buena, i)}`)}. `)),
      'otra-pareja': bi((i, f, buena) => (i === 'es'
        ? `Divide el numerador entre el denominador: ${c(`${f.num} : ${f.den} = ${n(buena, i)}`)}. `
        : `Divide the numerator by the denominator: ${c(`${f.num} : ${f.den} = ${n(buena, i)}`)}. `)),
    },
  },

  // ─── Ejercicio 4 ─────────────────────────────────────────────────────────────────────────
  ej4: {
    nombre: { es: '¿Fracción o decimal?', en: 'Fraction or decimal?' },
    detalle: { es: 'Compara una fracción con un decimal', en: 'Compare a fraction with a decimal' },
    introduccion: {
      es: `<h2>Cómo se hace</h2>
        <p>Para comparar una fracción con un decimal, <strong>pasa la fracción a decimal</strong> (numerador entre denominador) y compara los dos decimales.</p>
        <p>Ejemplo: ${h({ num: 3, den: 5 })} y 0,65. Como ${c('3 : 5 = 0,6')} y 0,6 &lt; 0,65, entonces ${cf(`${h({ num: 3, den: 5 })} &lt; 0,65`)}.</p>
        <p>No compares el 3 con el 65: el 3 es un numerador, no una cifra decimal.</p>
        <p>A veces son <strong>el mismo número</strong>: ${cf(`${h({ num: 1, den: 4 })} = 0,25`)}. Entonces se pone =.</p>
        <p>Elige &lt;, = o &gt; y pulsa <strong>Comprobar</strong>.</p>`,
      en: `<h2>How it works</h2>
        <p>To compare a fraction with a decimal, <strong>change the fraction into a decimal</strong> (numerator divided by denominator) and compare the two decimals.</p>
        <p>Example: ${h({ num: 3, den: 5 })} and 0.65. Since ${c('3 : 5 = 0.6')} and 0.6 &lt; 0.65, then ${cf(`${h({ num: 3, den: 5 })} &lt; 0.65`)}.</p>
        <p>Do not compare the 3 with the 65: the 3 is a numerator, not a decimal digit.</p>
        <p>Sometimes they are <strong>the same number</strong>: ${cf(`${h({ num: 1, den: 4 })} = 0.25`)}. Then you put =.</p>
        <p>Choose &lt;, = or &gt; and press <strong>Check</strong>.</p>`,
    },
    instruccion: { es: 'Elige el signo que va entre los dos números.', en: 'Choose the sign that goes between the two numbers.' },
    correcto: bi((i, item) => {
      const f = h(item.f), d = n(item.d, i);
      const [izq, der] = item.orden === 'fd' ? [f, d] : [d, f];
      const cuenta = `${divisionDe(item.f, i)}`;
      return i === 'es'
        ? `${cuenta}, así que ${cf(`${izq} ${SIGNO[item.respuesta]} ${der}`)}.`
        : `${cuenta}, so ${cf(`${izq} ${SIGNO[item.respuesta]} ${der}`)}.`;
    }),
    solucion: bi((i, item) => {
      const f = h(item.f), d = n(item.d, i);
      const [izq, der] = item.orden === 'fd' ? [f, d] : [d, f];
      return i === 'es'
        ? `Se pasa la fracción a decimal: ${divisionDe(item.f, i)}${punto(item.f)} Así que ${cf(`${izq} ${SIGNO[item.respuesta]} ${der}`)}. `
        : `Change the fraction into a decimal: ${divisionDe(item.f, i)}${punto(item.f)} So ${cf(`${izq} ${SIGNO[item.respuesta]} ${der}`)}. `;
    }),
    por_que: {
      'numerador-contra-decimas': bi((i, item) => (i === 'es'
        ? `No se compara el numerador (${item.f.num}) con las cifras de detrás de la coma (${D(item.d).m}). `
        : `You cannot compare the numerator (${item.f.num}) with the digits after the decimal point (${D(item.d).m}). `)),
      'fraccion-al-reves': bi((i, item) => (i === 'es'
        ? `Has dividido al revés: se divide el numerador (${item.f.num}) entre el denominador (${item.f.den}). `
        : `You divided the wrong way round: divide the numerator (${item.f.num}) by the denominator (${item.f.den}). `)),
      // 16/9 = 1,777… frente a 1,7: no es el redondeo (que sería 1,8), sino el decimal cortado.
      'periodico-por-redondeo': bi((i, item) => {
        const redondeo = mismoValor(redondear(dividir(item.f.num, item.f.den, 6).cociente, D(item.d).k), D(item.d));
        return i === 'es'
          ? `${h(item.f)} no es igual a ${n(item.d, i)}: su división no termina nunca y ${n(item.d, i)} es solo ${redondeo ? 'un redondeo' : 'el principio, cortado'}. `
          : `${h(item.f)} is not equal to ${n(item.d, i)}: its division never ends and ${n(item.d, i)} is only ${redondeo ? 'a rounded number' : 'the beginning of it, cut off'}. `;
      }),
      'no-ve-que-son-iguales': bi((i, item) => (i === 'es'
        ? `Son el mismo número: ${h(item.f)} y ${n(item.d, i)} valen lo mismo. `
        : `They are the same number: ${h(item.f)} and ${n(item.d, i)} have the same value. `)),
      'otra-respuesta': bi(() => ''),
    },
  },
};

// ─── «No lo sé»: la explicación de cada ejercicio (la regla y la cuenta del ítem) ──────────────
// Reutilizan `divisionDe`, `cadenaDecimal` y las `solucion` de arriba, y acaban con la respuesta tal
// como la da por buena el ejercicio: «La respuesta es <strong>…</strong>.».

// Revisión de la tarea 190: tras «…» no va punto («La respuesta es 0,555…», sin «….»); las opciones,
// entre comillas y como salen en el botón; la regla delante y el paso del ítem detrás, sin repetirla.
const fin = (idioma, txt) => ` ${idioma === 'es' ? 'La respuesta es' : 'The answer is'} <strong>${txt}</strong>${/…$/.test(txt) ? '' : '.'}`;
const dos = (es, en, idioma) => (idioma === 'es' ? es : en);
/** Una opción del ejercicio entre comillas, como sale en el botón. */
const opcion = (txt, idioma) => (idioma === 'es' ? `«${txt}»` : `“${txt}”`);
/** Tras una cuenta: punto, salvo si acaba en «…» (entonces la frase ya está cerrada). */
const cierra = html => (/…<\/span>$/.test(html) ? html : `${html}.`);
const cifrasDec = (k, idioma) => (idioma === 'es' ? `${k} ${k === 1 ? 'cifra decimal' : 'cifras decimales'}` : `${k} decimal ${k === 1 ? 'place' : 'places'}`);

/** La cifra que se repite en un periódico de periodo 1 (los denominadores 3, 6 y 9 de la práctica), o null. */
function cifraQueSeRepite(f) {
  const x = D(dividir(f.num, f.den, 6).cociente);
  const ultimas = String(x.m).slice(-4);
  return /^(\d)\1{3}$/.test(ultimas) ? Number(ultimas[0]) : null;
}

/** Ejercicio 1: de fracción a decimal (escribir, elegir, ¿periódico?, ¿exacto o periódico?). */
export function explicaFraccionADecimal(item, { idioma }) {
  const regla = dos('Una fracción es una división: se divide el numerador (arriba) entre el denominador (abajo).',
    'A fraction is a division: divide the numerator (top) by the denominator (bottom).', idioma);
  const periodico = item.tipo === 'periodico' || (item.tipo === 'tipo' && item.periodica);
  const cuenta = cierra(divisionDe(item.f, idioma));
  let detalle = '';
  if (periodico) {
    const cifra = cifraQueSeRepite(item.f);
    detalle = cifra === null
      ? dos(' La división no termina nunca: las cifras se repiten siempre.', ' The division never ends: the digits repeat for ever.', idioma)
      : dos(` La división no termina nunca: el ${cifra} se repite siempre.`, ` The division never ends: the ${cifra} repeats for ever.`, idioma);
  } else if (item.tipo === 'tipo') {
    detalle = dos(' La división termina: el resto llega a 0.', ' The division ends: the remainder gets to 0.', idioma);
  }
  const consejo = item.tipo === 'tipo'
    ? dos(' Si al dividir vuelve a salir un resto que ya había salido, las cifras se repiten: es periódico.',
      ' If a remainder you already had comes up again, the digits repeat: it is recurring.', idioma)
    : '';
  const resp = item.tipo === 'tipo' ? opcion((item.periodica ? TX.ej1.periodico : TX.ej1.exacto)[idioma], idioma) : valorDe(item.f, idioma);
  return `${regla} ${cuenta}${detalle}${consejo}${fin(idioma, resp)}`;
}

/** Ejercicio 2: de decimal a fracción irreducible. */
export function explicaDecimalAFraccion(item, { idioma }) {
  const regla = dos('Se escribe como fracción con denominador 10, 100 o 1000 (un 0 por cada cifra decimal) y después se simplifica.',
    'Write it as a fraction with denominator 10, 100 or 1000 (one 0 for each decimal place), then simplify it.', idioma);
  const x = D(item.d), grande = { num: x.m, den: unidades(x.k) }, g = mcd(x.m, unidades(x.k));
  const paso1 = dos(`${n(item.d, idioma)} tiene ${cifrasDec(x.k, idioma)}: ${cf(`${n(item.d, idioma)} = ${h(grande)}`)}.`,
    `${n(item.d, idioma)} has ${cifrasDec(x.k, idioma)}: ${cf(`${n(item.d, idioma)} = ${h(grande)}`)}.`, idioma);
  const paso2 = g > 1
    ? dos(`Se divide arriba y abajo entre ${g}: ${cf(`${h(grande)} = ${h(item.respuesta)}`)}.`,
      `Divide top and bottom by ${g}: ${cf(`${h(grande)} = ${h(item.respuesta)}`)}.`, idioma)
    : dos('No se puede simplificar: ya es irreducible.', 'It cannot be simplified: it is already in its simplest form.', idioma);
  return `${regla} ${paso1} ${paso2}${fin(idioma, cf(h(item.respuesta)))}`;
}

/** Ejercicio 3: parejas fracción-decimal (las seis, cada una con su división). */
export function explicaParejas(item, { idioma }) {
  const regla = dos('Cada fracción es una división: numerador entre denominador.',
    'Each fraction is a division: numerator divided by denominator.', idioma);
  const pares = item.fracciones.map((f, i) => `${h(f)} = ${f.num} : ${f.den} = ${n(item.decimales[item.solucion[i]], idioma)}`);
  return `${regla}${fin(idioma, cf(pares.join('; ')))}`;
}

const LUGARES = {
  es: ['la parte entera', 'las décimas', 'las centésimas', 'las milésimas'],
  en: ['the whole part', 'the tenths', 'the hundredths', 'the thousandths'],
};
/** Dónde se distinguen dos decimales distintos, cifra a cifra desde la izquierda: { lugar, a, b } (cifras o partes enteras). */
export function primeraDiferencia(x, y) {
  const k = Math.max(x.k, y.k), a = D(x).conCifras(k), b = D(y).conCifras(k);
  const ea = Math.floor(a.m / unidades(k)), eb = Math.floor(b.m / unidades(k));
  if (ea !== eb) return { lugar: 0, a: ea, b: eb };
  const da = String(a.m % unidades(k)).padStart(k, '0'), db = String(b.m % unidades(k)).padStart(k, '0');
  for (let i = 0; i < k; i++) if (da[i] !== db[i]) return { lugar: i + 1, a: Number(da[i]), b: Number(db[i]) };
  return null;
}

/** Ejercicio 4: ¿fracción o decimal? (<, = o >): se pasa a decimal y se comparan cifra a cifra. */
export function explicaFraccionODecimal(item, { idioma }) {
  const regla = dos('Se pasa la fracción a decimal (numerador entre denominador) y se comparan los dos decimales.',
    'Change the fraction into a decimal (numerator divided by denominator) and compare the two decimals.', idioma);
  const f = h(item.f), d = n(item.d, idioma);
  const [izq, der] = item.orden === 'fd' ? [f, d] : [d, f];
  const delFraccion = decimalDe(item.f) ?? primerasCifras(item.f);   // el periódico, con sus tres primeras cifras
  const [x, y] = item.orden === 'fd' ? [delFraccion, item.d] : [item.d, delFraccion];
  const dif = item.respuesta === '=' ? null : primeraDiferencia(x, y);
  // Con ceros a la derecha hasta la cifra que decide (0,7 → 0,70), para que se vea qué se compara.
  const conCeros = v => aTexto(D(v).conCifras(Math.max(D(v).k, dif ? dif.lugar : 0)), idioma);
  const deF = decimalDe(item.f) ? conCeros(decimalDe(item.f)) : valorDe(item.f, idioma);
  const [tx, ty] = item.orden === 'fd' ? [deF, conCeros(item.d)] : [conCeros(item.d), deF];
  const compara = dif === null
    ? dos('Son el mismo número.', 'They are the same number.', idioma)
    : dos(`Desde la izquierda, ${tx} y ${ty} se distinguen en ${LUGARES.es[dif.lugar]}: ${c(`${dif.a} ${SIGNO[item.respuesta]} ${dif.b}`)}.`,
      `From the left, ${tx} and ${ty} first differ in ${LUGARES.en[dif.lugar]}: ${c(`${dif.a} ${SIGNO[item.respuesta]} ${dif.b}`)}.`, idioma);
  return `${regla} ${cierra(divisionDe(item.f, idioma))} ${compara}${fin(idioma, cf(`${izq} ${SIGNO[item.respuesta]} ${der}`))}`;
}
