// Gramática: así se dice (practicas/gramatica-usos, tarea 249). Lo que se puede comprobar sin el
// navegador: la forma de los cuatro bancos, los niveles, el equilibrio de los botones, que el
// generador nunca sube de nivel, las dos listas negras (la de la ortografía y la de la gramática),
// -ra frente a -se, los idError y la tabla USOS, que la explicación lleva la buena en <b>, lo propio
// del ejercicio 4 («deber» solo de obligación, ninguna contracción delante de mayúscula) y que
// ninguna frase repite las de otros bloques ni ninguna pareja de la ampliación. El significado se
// revisa a mano: lo que la norma admite de dos maneras, fuera (ficha de la 249, «Gramática: lo que
// nunca es distractor»).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { crearRng } from '../practicas/_comun/rng.js';
import { nivelDe } from '../practicas/_comun/nivel.js';
import { LISTA_NEGRA } from '../practicas/ortografia-palabras/logica.js';
import { ERRORES } from '../practicas/ortografia-ampliacion/logica.js';
import {
  LISTA_NEGRA_GRAMATICA, motivoListaNegra, USOS, rellenar, fraseCitada, opcionesHueco,
  COMO, generarComo, explicacionComo, idErrorComo, ayudaComo,
  SI, generarSi, explicacionSi, idErrorSi, ayudaSi,
  DEQUE, QUE, DE_QUE, generarDeque, explicacionDeque, idErrorDeque, ayudaDeque,
  PREP, generarPrep, explicacionPrep, idErrorPrep, ayudaPrep,
} from '../practicas/gramatica-usos/logica.js';

const PATRON_ERROR = /^[a-z0-9-]{1,40}$/;
const esPareja = (a, b) => LISTA_NEGRA.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const palabras = frase => frase.replace('_', 'X').split(/\s+/).length;
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// Los idError de cada ejercicio (los de la ficha, salvo `subjuntivo-en-la-consecuencia`,
// `delante-mio` y `mayor-a`, descartados; desde la reabierta del 1-12, `deber-de-obligacion`,
// que el DPD admite, y `que-por-de-con-cantidad`, dudoso; y desde la segunda, `condicional-tras-como-si`,
// sin ⊗ en el DPD: ver la ENTREGA).
const IDS = {
  como: ['me-se', 'mas-mejor', 's-de-mas-en-preterito', 'habemos', 'contra-mas', 'ves-por-ve', 'laismo', 'subjuntivo-mal-formado'],
  si: ['condicional-tras-si', 'habria-tras-si', 'futuro-tras-si', 'condicional-tras-ojala'],
  deque: ['dequeismo', 'queismo'],
  prep: ['sin-contraccion', 'sobra-preposicion', 'falta-preposicion', 'preposicion-equivocada'],
};

// Los cuatro ejercicios, con lo que se mide en el equilibrio. En el 1 cada ítem tiene su pareja de
// botones y solo cuenta el orden (que se baraja); en el 2, el modo de la buena; en el 3, el botón;
// en el 4, si la buena está contraída, lleva la preposición o va sin ella.
const EJERCICIOS = [
  { nombre: '¿cómo se dice?', banco: COMO, generar: generarComo, explicacion: explicacionComo, idError: idErrorComo, ayuda: ayudaComo, ids: IDS.como, boton: null },
  { nombre: 'si tuviera…', banco: SI, generar: generarSi, explicacion: explicacionSi, idError: idErrorSi, ayuda: ayudaSi, ids: IDS.si, boton: it => it.modo },
  { nombre: '¿que o de que?', banco: DEQUE, generar: generarDeque, explicacion: explicacionDeque, idError: idErrorDeque, ayuda: ayudaDeque, ids: IDS.deque, boton: it => it.buena },
  { nombre: '¿con preposición o sin ella?', banco: PREP, generar: generarPrep, explicacion: explicacionPrep, idError: idErrorPrep, ayuda: ayudaPrep, ids: IDS.prep, boton: it => it.tipo },
];
const TODOS = EJERCICIOS.flatMap(ej => ej.banco);

test('gramatica-usos: cada ítem tiene nivel 1-3, una frase corta con un hueco no inicial, y una buena y una mala distintas', () => {
  for (const ej of EJERCICIOS) {
    for (const it of ej.banco) {
      assert.ok([1, 2, 3].includes(it.nivel), `${ej.nombre}: ${it.frase}`);
      assert.equal(it.frase.split('_').length, 2, `${ej.nombre}: un solo hueco en «${it.frase}»`);
      assert.ok(!/^[¿¡]?_/.test(it.frase), `${ej.nombre}: el hueco no va al principio en «${it.frase}»`);
      assert.ok(palabras(it.frase) <= 14, `frase de más de 14 palabras: «${it.frase}»`);
      assert.match(it.frase, /[.?!]$/, `sin punto final: «${it.frase}»`);
      assert.ok(it.buena && it.mala && it.buena !== it.mala, it.frase);
      for (const orden of [0, 1]) {
        const ops = opcionesHueco(it, orden);
        assert.equal(ops.length, 2);
        assert.equal(ops.filter(o => o === it.buena).length, 1, `la buena, una vez, en «${it.frase}»`);
      }
    }
  }
  for (const it of DEQUE) assert.deepEqual([it.buena, it.mala].sort(), [DE_QUE, QUE].sort(), it.frase);
});

test('gramatica-usos: al menos 16 ítems por nivel y ejercicio, y ninguna frase repetida', () => {
  for (const ej of EJERCICIOS) {
    for (const n of [1, 2, 3]) {
      const del = ej.banco.filter(it => it.nivel === n).length;
      assert.ok(del >= 16, `${ej.nombre}, nivel ${n}: ${del} ítems`);
    }
  }
  const frases = TODOS.map(it => it.frase);
  assert.equal(new Set(frases).size, frases.length, `frase repetida: ${frases.filter((f, i) => frases.indexOf(f) !== i)}`);
});

test('gramatica-usos: equilibrio, ningún botón acierta más del 60 % dentro de su nivel (en el 3, entre el 40 y el 60 % en los niveles 2 y 3)', () => {
  for (const ej of EJERCICIOS) {
    for (const n of [1, 2, 3]) {
      const del = ej.banco.filter(it => it.nivel === n);
      if (ej.boton && !(ej.banco === DEQUE && n === 1)) {
        const cuenta = {};
        for (const it of del) cuenta[ej.boton(it)] = (cuenta[ej.boton(it)] ?? 0) + 1;
        assert.ok(Object.keys(cuenta).length >= 2, `${ej.nombre}, nivel ${n}: un solo tipo de respuesta`);
        for (const [b, c] of Object.entries(cuenta)) assert.ok(c / del.length <= 0.6, `${ej.nombre}, nivel ${n}: «${b}» acierta ${c} de ${del.length}`);
        if (ej.banco === DEQUE) assert.ok(cuenta[QUE] / del.length >= 0.4, `¿que o de que?, nivel ${n}: «que» acierta ${cuenta[QUE]} de ${del.length}`);
      }
      // En cualquier ejercicio, ningún error se lleva más del 60 % de su nivel salvo que sea el único que el nivel enseña.
      const errores = new Set(del.map(it => it.error));
      if (errores.size > 1 && ej.banco !== DEQUE) {
        for (const e of errores) {
          const c = del.filter(it => it.error === e).length;
          assert.ok(c / del.length <= 0.6, `${ej.nombre}, nivel ${n}: «${e}» es ${c} de ${del.length}`);
        }
      }
    }
    // La buena sale primera más o menos la mitad de las veces.
    const rng = crearRng(249);
    let primera = 0;
    for (let k = 0; k < 3000; k++) if (ej.generar(rng, { puntos: 9, vidas: 5 }).orden === 0) primera++;
    assert.ok(primera / 3000 > 0.4 && primera / 3000 < 0.6, `${ej.nombre}: la buena primera ${primera} de 3000`);
  }
  // En el nivel 1 del 3, donde casi siempre va «que», al menos tres con «de que».
  assert.ok(DEQUE.filter(it => it.nivel === 1 && it.buena === DE_QUE).length >= 3);
});

test('gramatica-usos: el generador nunca da un ítem de nivel superior al del alumno (3000 por nivel y ejercicio)', () => {
  const sesiones = [{ puntos: 0, vidas: 5 }, { puntos: 4, vidas: 5 }, { puntos: 8, vidas: 5 }, { puntos: 8, vidas: 3 }, { puntos: 8, vidas: 1 }];
  for (const ej of EJERCICIOS) {
    for (const sesion of sesiones) {
      const rng = crearRng(2490 + sesion.puntos * 10 + sesion.vidas);
      const tope = nivelDe(sesion);
      const vistos = new Set();
      for (let k = 0; k < 3000; k++) {
        const item = ej.generar(rng, sesion);
        assert.equal(item.nivel, tope, `${ej.nombre}: la etiqueta dice el nivel del alumno`);
        const it = ej.banco[item.i];
        assert.ok(it, `${ej.nombre}: índice ${item.i}`);
        assert.ok(it.nivel <= tope, `${ej.nombre}: ítem de nivel ${it.nivel} con el alumno en el ${tope}`);
        assert.doesNotThrow(() => JSON.stringify(item));
        vistos.add(it.nivel);
      }
      assert.ok(vistos.has(tope), `${ej.nombre}: en el nivel ${tope} salen ítems de ese nivel`);
    }
    const rng = crearRng(7);
    for (let k = 0; k < 500; k++) assert.equal(ej.banco[ej.generar(rng, { puntos: 9, vidas: 5 }, { forzado: 1 }).i].nivel, 1);
  }
});

test('gramatica-usos: listas negras, ninguna frase ni opción con algo que la norma admita de dos maneras', () => {
  // La lista negra se prueba a sí misma: cada patrón caza su ejemplo y deja pasar lo que sí vale.
  const cazar = ['La mayoría de los alumnos aprobaron.', 'Bebí 1,5 litros.', 'Tú y Ana vais al cine.', 'Hay un aula vacía.',
    'Si tuviese tiempo.', 'Por lo tanto, sí.', 'Sentaros ya.', 'Te aviso de que llueve.', 'Le informé que venía.', 'Dudo de que venga.',
    'Antes de que llegues.', 'Con tal que vengas.', 'Me olvidé de que había examen.', 'Tengo miedo de que se caiga.',
    '12 es divisible por 3.', 'Divide entre 4.', 'Es igual a 5.', 'Es distinto a ese.', 'Se sentó en la mesa.', 'Entró al aula.',
    'Juega al fútbol.', 'En base a eso.', 'A nivel de calle.', 'Desde mi punto de vista.', 'Se puso delante mío.', 'Es mayor a 3.',
    'Es superior que el otro.', 'Me lo dieron de gratis.', 'Debe de ser tarde.', 'Deben ser las ocho.', 'Debía de tener frío.',
    // Reabierta del 1-12: lo que el DPD admite (deber de, recordarse de, dar miedo de que) y lo dudoso.
    'Debes de estudiar más.', 'Los alumnos deben de traer el carné.', 'Debéis de recogerlo.', 'No me recuerdo de su nombre.',
    '¿Te recuerdas de aquel viaje?', 'Me da miedo que se caiga.', 'Me da pena de que te vayas.', 'Hay más que veinte alumnos.',
    'Duró menos de dos horas.', 'Me acuerdo que vino.', 'Me acordé de que era tarde.', 'Estoy de acuerdo en que sí.'];
  for (const t of cazar) assert.ok(motivoListaNegra(t), `la lista negra no caza «${t}»`);
  for (const t of ['Debes estudiar más.', 'Me fijé en que llovía.', 'Pienso que sí.', 'Me alegro de que vengas.', 'Ten cuidado, que te caes.',
    'Voy al parque.', 'Se me ha caído.', 'Si tuviera tiempo, iría.', 'Recuerdo aquel viaje.', 'Antes de salir, recoge.', 'Volvemos al aula.',
    'El juego consiste en adivinar el número.', 'Dale la pelota al que esté más cerca.'])
    assert.equal(motivoListaNegra(t), null, `la lista negra caza «${t}», que sí vale`);
  assert.ok(LISTA_NEGRA_GRAMATICA.length >= 25);

  for (const it of TODOS) {
    for (const t of [rellenar(it.frase, it.buena), rellenar(it.frase, it.mala)]) {
      const motivo = motivoListaNegra(t);
      assert.equal(motivo, null, `«${t}»: ${motivo}`);
    }
    // La de la ortografía: ningún hueco enfrenta a dos formas que la RAE admite («este» / «éste»).
    assert.ok(!esPareja(it.buena.toLowerCase(), it.mala.toLowerCase()), `«${it.buena}» / «${it.mala}» es una pareja de la lista negra («${it.frase}»)`);
  }
});

test('gramatica-usos: nunca -ra frente a -se, ni «habría» frente a «hubiera», ni -ra donde vale el condicional', () => {
  for (const it of TODOS) {
    for (const [a, b] of [[it.buena, it.mala], [it.mala, it.buena]]) {
      assert.ok(!(/ra(s|mos|n)?$/.test(a) && a.replace(/ra(s|mos|n)?$/, 'se$1') === b), `«${a}» / «${b}»: -ra y -se valen las dos`);
      assert.doesNotMatch(b, /(ase|iese|iésemos|asen|iesen)$/, `«${b}»: ninguna opción en -se`);
    }
  }
  // En el ejercicio 2, la mala nunca es una forma en -ra (en la consecuencia, «hubiera venido» o «fuera contigo» se defienden).
  for (const it of SI) assert.doesNotMatch(it.mala, /(ra|ras|ramos|ran)$/, `si tuviera…: la mala «${it.mala}» es una forma en -ra («${it.frase}»)`);
  // El hueco del ejercicio 2 va siempre en la parte de «si» u «ojalá», nunca en la consecuencia.
  for (const it of SI) assert.match(it.frase.split('_')[0], /(^|\s)(Si|si|Ojalá)\s([^,]*\s)?$/, `si tuviera…: el hueco no va detrás de «si» u «ojalá» en «${it.frase}»`);
});

test('gramatica-usos: los idError, con el patrón y de su ejercicio; USOS completo; la explicación y la ayuda, con la buena en <b>', () => {
  for (const [id, uso] of Object.entries(USOS)) {
    assert.match(id, PATRON_ERROR);
    for (const k of ['buena', 'mala', 'regla', 'fuente']) assert.ok(uso[k] && uso[k].trim(), `USOS[${id}].${k} vacío`);
    assert.match(uso.fuente, /DPD|Ortografía/, `USOS[${id}]: la fuente cita el DPD`);
  }
  for (const ej of EJERCICIOS) {
    for (const it of ej.banco) {
      const id = ej.idError(it);
      assert.match(id, PATRON_ERROR, it.frase);
      assert.ok(ej.ids.includes(id), `${ej.nombre}: idError «${id}» fuera de la lista («${it.frase}»)`);
      assert.ok(USOS[id], `idError «${id}» sin su fila en USOS`);
      const ex = ej.explicacion(it);
      assert.ok(ex.includes(`<b>${it.buena}</b>`), `${ej.nombre}: la explicación no lleva <b>${it.buena}</b>: ${ex}`);
      assert.doesNotMatch(ex, /undefined|null|NaN|\[object/, ex);
      // La base la pone detrás de «No es correcto.»: no puede empezar por minúscula.
      assert.match(plano(ex), /^[«¿¡]?[A-ZÁÉÍÓÚÑ]/, `la explicación empieza en minúscula: ${ex}`);
      assert.doesNotMatch(plano(ex), /\. [«¿¡]?[a-záéíóúñ]/, `frase en minúscula detrás de punto: ${ex}`);
      const ayuda = plano(ej.ayuda(it));
      assert.ok(ayuda.endsWith(`La respuesta es ${it.buena}.`), ayuda);
      assert.ok(ayuda.includes(`«${fraseCitada(rellenar(it.frase, it.buena))}»`), ayuda);
      assert.doesNotMatch(ayuda, /\.»\./, `punto dentro y fuera de las comillas: ${ayuda}`);
    }
  }
});

test('gramatica-usos: ejercicio 4, ni «deber» ni «recordar» (el DPD admite «deber de» y «recordarse de»); ninguna contracción delante de mayúscula', () => {
  // Reabierta del 1-12: ningún ítem, en ningún ejercicio, enfrenta «deber» a «deber de» ni «recordar» a «recordarse de».
  for (const it of TODOS) {
    for (const op of [it.buena, it.mala]) {
      assert.doesNotMatch(op, /(^|\s)deb[a-záéíóúñ]*(\s|$)/i, `«deber» como opción en «${it.frase}»`);
      assert.doesNotMatch(op, /(^|\s)(recuerd|record)[a-záéíóúñ]*(\s|$)/i, `«recordar» como opción en «${it.frase}»`);
    }
  }
  for (const it of PREP) {
    for (const t of [rellenar(it.frase, it.buena), rellenar(it.frase, it.mala)]) {
      assert.doesNotMatch(t, /\b(al|del|a el|de el)\s+[A-ZÁÉÍÓÚÑ]/, `contracción delante de un nombre propio: «${t}»`);
      assert.doesNotMatch(t, /\b(a|de) él\b/, `«él» pronombre: «${t}»`);
    }
  }
  // Cada mala lleva un solo error: «de el» o «de a» solo en los ítems de la contracción.
  for (const it of TODOS.filter(i => i.error !== 'sin-contraccion')) {
    assert.doesNotMatch(rellenar(it.frase, it.mala), /(^|\s)(de|a) (el|a)\s/, `dos errores en «${rellenar(it.frase, it.mala)}»`);
  }
});

test('gramatica-usos: sin «como si» (el DPD no marca «como si sería»), y ninguna explicación dice que tras «si» va siempre subjuntivo', () => {
  // Segunda reabierta del 1-12: tras «si» también va el presente de indicativo («Si tienes hambre…»).
  assert.ok(!USOS['condicional-tras-como-si'], 'USOS conserva «condicional-tras-como-si»');
  for (const it of SI) {
    assert.doesNotMatch(it.frase, /como si/i, `«como si» en «${it.frase}»`);
    const textos = [explicacionSi(it), ayudaSi(it)].map(plano);
    for (const t of textos) {
      assert.doesNotMatch(t, /como si/i, `«como si» en: ${t}`);
      assert.doesNotMatch(t, /igual que (detrás de )?«si»/, `«igual que detrás de «si»» en: ${t}`);
    }
  }
  // Al menos dos ítems con la condición al final: «… si _ …».
  assert.ok(SI.filter(it => it.nivel === 3 && /^[A-ZÁÉÍÓÚÑ].* si [^,]*_/.test(it.frase)).length >= 2);
});

// --- Ninguna frase repite las de los otros bloques, ninguna pareja repite la ampliación ---------------

/** Todas las cadenas de un módulo (exportaciones, recursivamente). */
function cadenas(valor, salida = new Set(), vistos = new Set()) {
  if (typeof valor === 'string') { salida.add(valor); return salida; }
  if (!valor || typeof valor !== 'object' || vistos.has(valor)) return salida;
  vistos.add(valor);
  for (const v of Object.values(valor)) cadenas(v, salida, vistos);
  return salida;
}

test('gramatica-usos: ninguna frase está ya en otro bloque de ortografía o de gramática, ni ninguna pareja en ERRORES de la ampliación', async () => {
  const raiz = path.resolve(import.meta.dirname, '..', 'practicas');
  const otros = fs.readdirSync(raiz).filter(d => /^(ortografia|gramatica)/.test(d) && d !== 'gramatica-usos');
  const ajenas = new Set();
  for (const d of otros) {
    const fichero = path.join(raiz, d, 'logica.js');
    if (!fs.existsSync(fichero)) continue;
    // Un bloque que otra sesión está escribiendo puede no cargar todavía: se compara con los que cargan.
    const modulo = await import(fichero).catch(() => null);
    if (modulo) for (const c of cadenas(modulo)) ajenas.add(c.trim());
  }
  assert.ok(ajenas.size > 100, `se esperaban las frases de los otros bloques y salieron ${ajenas.size}`);
  for (const it of TODOS) {
    for (const t of [it.frase, rellenar(it.frase, it.buena), rellenar(it.frase, it.mala)]) assert.ok(!ajenas.has(t), `«${t}» ya está en otro bloque`);
  }
  const parejas = new Set(Object.values(ERRORES).map(e => `${e.buena}|${e.mala}`.toLowerCase()));
  for (const it of TODOS) assert.ok(!parejas.has(`${it.buena}|${it.mala}`.toLowerCase()), `«${it.buena}» / «${it.mala}» ya está en la ampliación`);
});
