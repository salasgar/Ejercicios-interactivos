// Gramática: la concordancia (practicas/gramatica-concordancia, tarea 248). Lo que se puede
// comprobar sin el navegador: la forma de los cuatro bancos, los niveles, el equilibrio de los
// botones, que el generador nunca sube de nivel, las dos listas negras (la de la ortografía y la
// de la gramática), los idError, que la explicación lleva la buena en <b>, que en el ejercicio 4
// cada mala cambia una sola palabra y las cuentas cuadran, y que ninguna frase repite las de otros
// bloques. El significado se revisa a mano: lo que la norma admite de dos maneras, fuera
// (docs/practicas-ortografia.md, §6, «Gramática: lo que nunca es distractor»).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { crearRng } from '../practicas/_comun/rng.js';
import { nivelDe } from '../practicas/_comun/nivel.js';
import { LISTA_NEGRA } from '../practicas/ortografia-palabras/logica.js';
import {
  LISTA_NEGRA_GRAMATICA, motivoListaNegra, rellenar, fraseCitada, opcionesHueco,
  SUJETO, generarSujeto, explicacionSujeto, idErrorSujeto, ayudaSujeto,
  ADJETIVOS, generarAdjetivos, explicacionAdjetivo, idErrorAdjetivo, ayudaAdjetivo,
  ESCONDIDO, generarEscondido, explicacionEscondido, idErrorEscondido, ayudaEscondido,
  RESPUESTAS, generarRespuesta, textosRespuesta, opcionesRespuesta, explicacionRespuesta, idErrorRespuesta, ayudaRespuesta,
} from '../practicas/gramatica-concordancia/logica.js';

const PATRON_ERROR = /^[a-z0-9-]{1,40}$/;
const esPareja = (a, b) => LISTA_NEGRA.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const palabras = frase => frase.replace('_', 'X').split(/\s+/).length;
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// Los idError que la ficha da para cada ejercicio (más `el-ante-a-atona`, el contrario de `la-ante-a-tonica`).
const IDS = {
  sujeto: ['verbo-singular-sujeto-plural', 'verbo-plural-sujeto-singular', 'verbo-plural-con-colectivo', 'persona-equivocada', 'concuerda-con-el-complemento'],
  adjetivos: ['genero-del-adjetivo', 'numero-del-adjetivo', 'genero-de-problema-mapa', 'adjetivo-masculino-con-agua', 'la-ante-a-tonica', 'este-ante-a-tonica', 'el-ante-a-atona'],
  escondido: ['verbo-singular-sujeto-pospuesto', 'verbo-plural-sujeto-pospuesto', 'haber-en-plural', 'hacer-en-plural', 'son-la-una'],
  respuesta: ['respuesta-verbo', 'respuesta-unidad', 'respuesta-genero'],
};

// Los tres ejercicios de hueco, con lo que se mide en el equilibrio: lo que tiene la buena
// (singular o plural; femenino o masculino; el o la), para que no acierte siempre el mismo botón.
const HUECOS = [
  { nombre: 'el sujeto y el verbo', banco: SUJETO, generar: generarSujeto, explicacion: explicacionSujeto, idError: idErrorSujeto, ayuda: ayudaSujeto, ids: IDS.sujeto, boton: it => (it.num === 'sg' ? 'singular' : 'plural') },
  { nombre: 'el, la y los adjetivos', banco: ADJETIVOS, generar: generarAdjetivos, explicacion: explicacionAdjetivo, idError: idErrorAdjetivo, ayuda: ayudaAdjetivo, ids: IDS.adjetivos, boton: it => it.forma },
  { nombre: 'cuando el sujeto se esconde', banco: ESCONDIDO, generar: generarEscondido, explicacion: explicacionEscondido, idError: idErrorEscondido, ayuda: ayudaEscondido, ids: IDS.escondido, boton: it => (it.num === 'pl' ? 'plural' : 'singular') },
];

test('gramatica-concordancia: cada ítem de hueco tiene nivel 1-3, una frase corta con un hueco no inicial, y una buena y una mala distintas', () => {
  for (const ej of HUECOS) {
    for (const it of ej.banco) {
      assert.ok([1, 2, 3].includes(it.nivel), `${ej.nombre}: ${it.frase}`);
      assert.equal(it.frase.split('_').length, 2, `${ej.nombre}: un solo hueco en «${it.frase}»`);
      assert.ok(!/^[¿¡]?_/.test(it.frase), `${ej.nombre}: el hueco no va al principio en «${it.frase}»`);
      assert.ok(palabras(it.frase) <= 14, `frase de más de 14 palabras: «${it.frase}»`);
      assert.ok(it.buena && it.mala && it.buena !== it.mala, it.frase);
      for (const orden of [0, 1]) {
        const ops = opcionesHueco(it, orden);
        assert.equal(ops.length, 2);
        assert.equal(ops.filter(o => o === it.buena).length, 1, `la buena, una vez, en «${it.frase}»`);
      }
    }
  }
});

test('gramatica-concordancia: al menos 16 ítems por nivel en los ejercicios 1-3 y 12 en el 4, y ninguna frase repetida', () => {
  for (const ej of HUECOS) {
    for (const n of [1, 2, 3]) {
      const del = ej.banco.filter(it => it.nivel === n).length;
      assert.ok(del >= 16, `${ej.nombre}, nivel ${n}: ${del} ítems`);
    }
  }
  for (const n of [1, 2, 3]) {
    const del = RESPUESTAS.filter(it => it.nivel === n).length;
    assert.ok(del >= 12, `la frase de respuesta, nivel ${n}: ${del} ítems`);
  }
  const frases = [...SUJETO, ...ADJETIVOS, ...ESCONDIDO].map(it => it.frase);
  assert.equal(new Set(frases).size, frases.length, 'frase repetida');
  const problemas = RESPUESTAS.map(it => it.problema);
  assert.equal(new Set(problemas).size, problemas.length, 'problema repetido');
});

test('gramatica-concordancia: equilibrio, ningún botón acierta más del 60 % dentro de su nivel', () => {
  for (const ej of HUECOS) {
    for (const n of [1, 2, 3]) {
      const del = ej.banco.filter(it => it.nivel === n);
      const cuenta = {};
      for (const it of del) cuenta[ej.boton(it)] = (cuenta[ej.boton(it)] ?? 0) + 1;
      for (const [b, c] of Object.entries(cuenta)) assert.ok(c / del.length <= 0.6, `${ej.nombre}, nivel ${n}: «${b}» acierta ${c} de ${del.length}`);
    }
    // La buena sale primera más o menos la mitad de las veces.
    const rng = crearRng(248);
    let primera = 0;
    for (let k = 0; k < 3000; k++) if (ej.generar(rng, { puntos: 9, vidas: 5 }).orden === 0) primera++;
    assert.ok(primera / 3000 > 0.4 && primera / 3000 < 0.6, `${ej.nombre}: la buena primera ${primera} de 3000`);
  }
  // Ejercicio 4: la buena, en cada uno de los tres sitios, alrededor de un tercio de las veces.
  const rng = crearRng(2480);
  const sitio = [0, 0, 0];
  for (let k = 0; k < 3000; k++) sitio[generarRespuesta(rng, { puntos: 9, vidas: 5 }).orden.indexOf(0)]++;
  for (const s of sitio) assert.ok(s / 3000 > 0.25 && s / 3000 < 0.42, `la frase de respuesta: la buena por sitios ${sitio}`);
});

test('gramatica-concordancia: el generador nunca da un ítem de nivel superior al del alumno (3000 por nivel y ejercicio)', () => {
  const sesiones = [{ puntos: 0, vidas: 5 }, { puntos: 4, vidas: 5 }, { puntos: 8, vidas: 5 }, { puntos: 8, vidas: 3 }, { puntos: 8, vidas: 1 }];
  const todos = [...HUECOS, { nombre: 'la frase de respuesta', banco: RESPUESTAS, generar: generarRespuesta }];
  for (const ej of todos) {
    for (const sesion of sesiones) {
      const rng = crearRng(2000 + sesion.puntos * 10 + sesion.vidas);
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

// Todo el texto que ve el alumno en un ítem, con cada opción puesta.
function textosDelItem(it) {
  if (it.problema) return [it.problema, ...textosRespuesta(it)];
  return [rellenar(it.frase, it.buena), rellenar(it.frase, it.mala)];
}

test('gramatica-concordancia: listas negras, ninguna frase ni opción con algo que la norma admita de dos maneras', () => {
  // La lista negra de la gramática se prueba a sí misma: cada patrón caza su ejemplo y deja pasar lo que sí vale.
  const cazar = ['La mayoría de los alumnos aprobaron.', 'Un grupo de amigos vinieron.', 'El 20 % de la clase', 'Bebí 1,5 litros.',
    'Ni Ana ni Luis vino.', 'Ana, junto con Luis, llegó.', 'Soy de los que madrugan.', 'Tú y Ana vais al cine.', 'Ana y tú vais.',
    'Vosotros vais.', 'Hay un aula vacía.', 'La mar está en calma.', 'Camisetas naranja.', 'Se venden pisos.', 'Si tuviese tiempo.',
    'Por lo tanto, sí.', 'Sentaros ya.', 'Estaba medio dormida.', 'Son bastante caras.'];
  for (const t of cazar) assert.ok(motivoListaNegra(t), `la lista negra no caza «${t}»`);
  for (const t of ['Tú y yo estamos aquí.', 'Mi hermano y yo vamos.', 'La puerta de los baños está rota.', 'Cada una de las mesas tiene cuatro sillas.'])
    assert.equal(motivoListaNegra(t), null, `la lista negra caza «${t}», que sí vale`);
  assert.ok(LISTA_NEGRA_GRAMATICA.length >= 15);

  for (const it of [...SUJETO, ...ADJETIVOS, ...ESCONDIDO, ...RESPUESTAS]) {
    for (const t of textosDelItem(it)) {
      const motivo = motivoListaNegra(t);
      assert.equal(motivo, null, `«${t}»: ${motivo}`);
    }
  }
  // La de la ortografía: ningún hueco enfrenta a dos formas que la RAE admite («este» / «éste»).
  for (const it of [...SUJETO, ...ADJETIVOS, ...ESCONDIDO]) {
    assert.ok(!esPareja(it.buena.toLowerCase(), it.mala.toLowerCase()), `«${it.buena}» / «${it.mala}» es una pareja de la lista negra («${it.frase}»)`);
  }
});

// «Cada uno de los grupos prepara / preparan»: el DPD («cada») prefiere el singular, pero no da el plural
// por incorrecto (reabierta de la 248, 1-12). El verbo que va detrás de «cada uno / cada una de» + nombre
// tiene que ser el mismo en la buena y en la mala: la mala puede fallar en otra cosa («cada uno de las»), nunca ahí.
const DETRAS_DE_CADA_UNO = /\bcada un[oa] de (?:(?:los|las|mis|tus|sus|nuestros|nuestras|estos|estas|esos|esas)\s+)?\S+\s+(\S+)/i;
const verboTrasCadaUno = texto => texto.match(DETRAS_DE_CADA_UNO)?.[1] ?? null;

test('gramatica-concordancia: ninguna mala pone el verbo en plural detrás de «cada uno / cada una de…»', () => {
  assert.equal(verboTrasCadaUno('Cada uno de los grupos preparan un cartel.'), 'preparan');
  assert.equal(verboTrasCadaUno('Cada una de las cajas lleva 12 huevo.'), 'lleva');
  assert.equal(verboTrasCadaUno('Cada alumno trae su libro.'), null);
  const parejas = [
    ...[...SUJETO, ...ADJETIVOS, ...ESCONDIDO].map(it => [rellenar(it.frase, it.buena), [rellenar(it.frase, it.mala)]]),
    ...RESPUESTAS.map(it => [it.buena, it.malas.map(([frase]) => frase)]),
  ];
  for (const [buena, malas] of parejas) {
    for (const mala of malas) {
      const verbo = verboTrasCadaUno(mala);
      if (verbo) assert.equal(verbo, verboTrasCadaUno(buena), `«${mala}»: el plural tras «cada uno de» no es incorrecto (DPD, «cada»)`);
    }
  }
});

test('gramatica-concordancia: los idError, con el patrón y de su ejercicio; la explicación y la ayuda, con la buena en <b>', () => {
  for (const ej of HUECOS) {
    for (const it of ej.banco) {
      const id = ej.idError(it);
      assert.match(id, PATRON_ERROR, it.frase);
      assert.ok(ej.ids.includes(id), `${ej.nombre}: idError «${id}» fuera de la lista («${it.frase}»)`);
      const ex = ej.explicacion(it);
      assert.ok(ex.includes(`<b>${it.buena}</b>`), `${ej.nombre}: la explicación no lleva <b>${it.buena}</b>: ${ex}`);
      assert.doesNotMatch(ex, /undefined|null|NaN|\[object/, ex);
      // La base la pone detrás de «No es correcto.»: no puede empezar por minúscula (ni «el», ni «área»).
      assert.match(plano(ex), /^[«¿¡]?[A-ZÁÉÍÓÚÑ]/, `la explicación empieza en minúscula: ${ex}`);
      assert.doesNotMatch(plano(ex), /\. [«¿¡]?[a-záéíóúñ]/, `frase en minúscula detrás de punto: ${ex}`);
      const ayuda = plano(ej.ayuda(it));
      assert.ok(ayuda.endsWith(`La respuesta es ${it.buena}.`), ayuda);
      assert.ok(ayuda.includes(`«${fraseCitada(rellenar(it.frase, it.buena))}»`), ayuda);
      assert.doesNotMatch(ayuda, /\.»\./, `punto dentro y fuera de las comillas: ${ayuda}`);
    }
  }
  for (const it of RESPUESTAS) {
    assert.equal(idErrorRespuesta(it, 0), null);
    for (const k of [0, 1, 2]) {
      const ex = explicacionRespuesta(it, k);
      assert.ok(ex.includes(`<b>${fraseCitada(it.buena)}</b>`), ex);
      assert.doesNotMatch(ex, /undefined|null|NaN|\[object/, ex);
    }
    for (const k of [1, 2]) {
      const id = idErrorRespuesta(it, k);
      assert.match(id, PATRON_ERROR);
      assert.ok(IDS.respuesta.includes(id), `idError «${id}» fuera de la lista`);
      assert.match(it.malas[k - 1][2], /<b>[^<]+<\/b>/, `el motivo de «${it.malas[k - 1][0]}» lleva la palabra buena en <b>`);
    }
    const ayuda = plano(ayudaRespuesta(it));
    assert.ok(ayuda.endsWith(`La respuesta es ${fraseCitada(it.buena)}.`), ayuda);
  }
});

// --- Ejercicio 4: una sola palabra cambiada, los mismos números y las cuentas bien hechas ---------

const mcd = (a, b) => (b === 0 ? a : mcd(b, a % b));
const CUENTA = {
  div: c => c.b * c.cociente + c.resto === c.a && c.resto >= 0 && c.resto < c.b,
  mul: c => c.a * c.b === c.r,
  suma: c => c.a + c.b === c.r,
  resta: c => c.a - c.b === c.r,
  mcd: c => mcd(c.a, c.b) === c.r,
  mcm: c => (c.a * c.b) / mcd(c.a, c.b) === c.r,
};
const numeros = texto => (texto.match(/\d+/g) ?? []).map(Number);
// Los números en letra del principio de frase («Cuatro amigos…»).
const EN_LETRA = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const datosDe = texto => [...numeros(texto.replace('−', '-')), ...(texto.toLowerCase().match(/\p{L}+/gu) ?? []).map(p => EN_LETRA[p]).filter(Boolean)];
const resultados = c => (c.op === 'div' ? [c.cociente, ...(c.resto ? [c.resto] : [])] : [c.r]);

test('gramatica-concordancia: en la frase de respuesta, cada mala cambia una sola palabra, los números son los mismos y las cuentas cuadran', () => {
  for (const it of RESPUESTAS) {
    assert.ok([1, 2, 3].includes(it.nivel), it.problema);
    assert.equal(it.malas.length, 2, it.problema);
    const textos = textosRespuesta(it);
    assert.equal(new Set(textos).size, 3, `frases repetidas en «${it.problema}»`);
    assert.deepEqual(opcionesRespuesta(it, [2, 0, 1]).map(o => o.k), [2, 0, 1]);
    const buenas = it.buena.split(' ');
    for (const [mala] of it.malas) {
      const malas = mala.split(' ');
      assert.equal(malas.length, buenas.length, `«${mala}» no tiene las mismas palabras que «${it.buena}»`);
      const distintas = buenas.filter((p, i) => p !== malas[i]).length;
      assert.equal(distintas, 1, `«${mala}» cambia ${distintas} palabras de «${it.buena}»`);
      assert.deepEqual(numeros(mala), numeros(it.buena), `«${mala}»: los números no son los de la buena`);
    }
    // Las cuentas: bien hechas, y sus resultados en la respuesta.
    assert.ok(it.cuentas.length >= 1, it.problema);
    for (const c of it.cuentas) {
      assert.ok(CUENTA[c.op], `operación desconocida ${c.op}`);
      assert.ok(CUENTA[c.op](c), `${it.problema}: la cuenta ${JSON.stringify(c)} no cuadra`);
    }
    const final = it.cuentas.at(-1);
    for (const n of resultados(final)) assert.ok(numeros(it.buena).includes(n), `«${it.buena}» no dice ${n}, el resultado de ${JSON.stringify(final)}`);
    // Los datos de la cuenta salen en el problema (salvo los resultados de una cuenta anterior).
    // 60: los minutos de una hora, que el problema no dice.
    const previos = [60, ...it.cuentas.slice(0, -1).flatMap(resultados)];
    for (const c of it.cuentas) for (const d of [c.a, c.b]) assert.ok(datosDe(it.problema).includes(Math.abs(d)) || previos.includes(d), `${it.problema}: no sale el dato ${d}`);
    // Realismo de las unidades: con 1, singular; nada de decimales.
    assert.doesNotMatch(it.buena, /\b1 \p{L}+s\b/u, `«${it.buena}»: con 1, la unidad va en singular`);
    assert.doesNotMatch(it.buena + it.problema, /\d,\d/, 'sin decimales');
    // Sin verbo copulativo entre el número y la unidad («el perímetro es / son 12 cm» se admite de las dos maneras).
    assert.doesNotMatch(it.buena, /\b(es|son|era|eran|fue|fueron)\s+\d/, `«${it.buena}»: verbo copulativo con un número`);
  }
});

// --- Ninguna frase repite las de los otros bloques de la sección -------------------------------------

/** Todas las cadenas de un módulo (exportaciones, recursivamente). */
function cadenas(valor, salida = new Set(), vistos = new Set()) {
  if (typeof valor === 'string') { salida.add(valor); return salida; }
  if (!valor || typeof valor !== 'object' || vistos.has(valor)) return salida;
  vistos.add(valor);
  for (const v of Object.values(valor)) cadenas(v, salida, vistos);
  return salida;
}

test('gramatica-concordancia: ninguna frase está ya en otro bloque de ortografía o de gramática', async () => {
  const raiz = path.resolve(import.meta.dirname, '..', 'practicas');
  const otros = fs.readdirSync(raiz).filter(d => /^(ortografia|gramatica)/.test(d) && d !== 'gramatica-concordancia');
  const ajenas = new Set();
  for (const d of otros) {
    const fichero = path.join(raiz, d, 'logica.js');
    if (!fs.existsSync(fichero)) continue;
    // Un bloque que otra sesión está escribiendo puede no cargar todavía: se compara con los que cargan.
    const modulo = await import(fichero).catch(() => null);
    if (modulo) for (const c of cadenas(modulo)) ajenas.add(c.trim());
  }
  assert.ok(ajenas.size > 100, `se esperaban las frases de los otros bloques y salieron ${ajenas.size}`);
  for (const it of [...SUJETO, ...ADJETIVOS, ...ESCONDIDO]) {
    for (const t of [it.frase, rellenar(it.frase, it.buena), rellenar(it.frase, it.mala)]) assert.ok(!ajenas.has(t), `«${t}» ya está en otro bloque`);
  }
  for (const it of RESPUESTAS) for (const t of textosRespuesta(it)) assert.ok(!ajenas.has(t), `«${t}» ya está en otro bloque`);
});
