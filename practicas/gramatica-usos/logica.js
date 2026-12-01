// Gramática: así se dice (tarea 249, 2026-12-01). Lógica: los cuatro bancos, cada ítem con
// `nivel: 1 | 2 | 3`, los generadores (con `elegirDeNivel` de ../_comun/nivel.js), las
// explicaciones ligadas al ítem, los `idError` y la ayuda del «No lo sé». Todo puro (sin DOM):
// lo prueba tests/practicas-gramatica-usos.test.js.
//
//   1. ¿Cómo se dice?                 banco COMO (frase con hueco; la forma buena y la que no vale)
//   2. Si tuviera…                    banco SI (hueco; el verbo detrás de «si» y de «ojalá»)
//   3. ¿Que o de que?                 banco DEQUE (hueco; botones «que» y «de que»)
//   4. ¿Con preposición o sin ella?   banco PREP (hueco; cada ítem con su pareja: al / a el, fijé en que / fijé que…)
//
// Condición de la gramática (alta del 1-12): solo lo que la norma da por incorrecto sin matices.
// Lo que admite de dos maneras está en LISTA_NEGRA_GRAMATICA (docs/practicas-ortografia.md, §6, y
// la ficha de la 249) y no sale en ningún ítem. La tabla USOS dice, de cada error, la regla y la
// entrada del DPD que la sostiene. Cuidado al añadir frases:
//   - Léela con las dos opciones puestas: solo una puede valer, también leída de otra manera.
//   - Nada de «deber» / «deber de»: el DPD («deber», 2b) admite «deber de» también para la
//     obligación (reabierta del 1-12, cotejada por la 251). Ni «recordarse de» (regional), ni
//     «más que» + cantidad, ni «acordarse (de) que», ni «dar miedo (de) que»: en la lista negra.
//   - Nunca -ra frente a -se (tuviera / tuviese), nunca «habría» frente a «hubiera» en la
//     consecuencia («hubiera venido» también vale), nunca -ra en la consecuencia («fuera contigo»
//     es arcaico o regional, no incorrecto).
//   - Ni «delante mío», ni «mayor a», ni «de gratis», ni «me se» en plural: ver la ENTREGA de la 249.
//   - El hueco nunca va al principio. Nombres de persona inventados y solo el nombre de pila.

import { elegirDeNivel } from '../_comun/nivel.js';

/**
 * Lo que nunca es distractor en gramática: patrones que, si aparecen en una frase o en una
 * opción, la dejan fuera. Los de la concordancia (tarea 248) y los de este bloque: verbos con
 * «que» o «de que» indistintamente, preposiciones con doble uso admitido, «deber» de suposición.
 */
export const LISTA_NEGRA_GRAMATICA = [
  // --- De la concordancia (copia de practicas/gramatica-concordancia/logica.js).
  [/\b(la mayor[ií]a|el resto|la mitad|un grupo|el grupo|un mont[oó]n|la mayor parte|un tercio|un cuarto|una parte|un n[uú]mero|el n[uú]mero|una serie|un par|una docena|un conjunto|una cantidad|la totalidad) de\b/i, 'colectivo o cuantificador con «de» + plural: concordancia doble admitida'],
  [/%/, 'porcentaje: concordancia doble admitida'],
  [/\d+,\d/, 'decimal con unidad: «1,5 litros / litro»'],
  [/\bcero\b/i, 'cero con unidad'],
  [/(^|[\s¿¡])tú\s+y\s+(?!yo(\s|$))|\sy\s+tú(\s|[.,?!]|$)/i, '«tú y Ana vais / van»: variante regional'],
  [/(^|[\s¿¡])(vosotros|vosotras|ustedes)(\s|[.,?!]|$)/i, 'segunda persona del plural: variante regional'],
  [/\b(un|una|algún|alguna|ningún|ninguna) (aula|área|agua|águila|hacha|hambre|ala|alma|arma|ancla|hada|haba)\b/i, '«un aula / una aula»: las dos valen'],
  [/\b(el|la|un|una|los|las) (mar|azúcar|sartén|radio|maratón|calor|interrogante|reuma|pijama|margen|arte|orden|cometa|capital|médico|juez)\b/i, 'género vacilante o doble'],
  [/(^|\s)se\s+(vende|venden|necesita|necesitan|alquila|alquilan|busca|buscan)\b/i, 'pasiva refleja: se vende / se venden pisos'],
  [/\b(tuviese|hubiese|fuese|estuviese|pudiese|hiciese|supiese|dijese|trajese|viniese)\b/i, '-ra / -se: las dos valen'],
  // `\b` no ve la tilde como letra: «viajaría por» no es «a por».
  [/\b(por lo tanto|distinto a|diferente a|de acuerdo a|quizás|adentro|más mayor)\b|(^|[\s¿¡])a por\b/i, 'variantes admitidas'],
  [/\b(sentaros|iros|idos|callaros|levantaros)\b/i, 'imperativos con -ros'],
  // --- Del ejercicio 3: verbos y locuciones que admiten «que» y «de que».
  [/\b(advert|avis|inform|dud|cuid)[a-záéíóúñ]*\s+(de\s+)?que\b/i, '«advertir / avisar / informar / dudar / cuidar (de) que»: las dos valen'],
  [/\b(antes|después|con tal|a condición)\s+(de\s+)?que\b/i, '«antes (de) que», «con tal (de) que»…: las dos valen'],
  [/\bolvid/i, '«olvidar que» / «olvidarse de que» / «se me olvidó que»: régimen dudoso'],
  [/\b(tengo|tienes|tiene|tenemos|tienen|tenía|tuve) miedo\b/i, '«tener miedo (de) que»: dudoso'],
  // --- Del ejercicio 4: preposiciones con doble uso admitido, o que el DPD solo desaconseja.
  [/\b(divid[a-záéíóúñ]*|divisible)\s+(entre|por)\b/i, 'dividir entre / por, divisible por / entre: las dos valen'],
  [/\bigual\s+(a|que)\b/i, 'igual a / igual que: las dos valen'],
  [/\b(distint|diferente)[a-záéíóúñ]*\s+(de|a)\b/i, 'distinto de / a: las dos valen'],
  [/\bsent[a-záéíóúñ]+\s+(a|en)\s+la\s+mesa\b/i, 'sentarse a / en la mesa'],
  [/\bentr(ar|o|as|a|amos|an|é|ó|aron)\s+(a|al|en)\b/i, 'entrar a / en'],
  [/\bjue?g[a-záéíóúñ]+\s+(al|a la|fútbol|baloncesto)\b/i, 'jugar al fútbol / jugar fútbol'],
  [/\ben base a\b|\ben relación a\b|\ba nivel de\b|\bpunto de vista\b|\bpor contra\b/i, 'locuciones que el DPD desaconseja sin darlas por incorrectas'],
  [/\b(delante|detrás|encima|debajo|cerca|enfrente|alrededor)\s+(mío|mía|tuyo|tuya|suyo|suya|nuestro|nuestra)\b/i, '«delante mío»: pendiente del DPD (ver la ENTREGA)'],
  [/\b(mayor|menor|superior|inferior)\s+(a|que)\b/i, '«mayor a» / «superior que»: pendiente del DPD (ver la ENTREGA)'],
  [/\bde gratis\b/i, '«de gratis»: coloquial, pendiente del DPD (ver la ENTREGA)'],
  [/\bdeb[a-záéíóúñ]*\s+(de\s+)?(ser|estar|haber|tener)\b/i, '«deber (de)» + ser / estar / haber / tener: suposición, las dos valen'],
  // --- De la reabierta del 1-12 (la 251 leyó el DPD): lo que el DPD admite, y lo dudoso.
  [/(^|[\s¿¡])deb[a-záéíóúñ]*\s+de\s+[a-záéíóúñ]+(ar|er|ir)(me|te|se|lo|la|le|nos|los|las|les)?\b/i, '«deber de» + infinitivo: el DPD lo admite también para la obligación («deber», 2b)'],
  [/(^|[\s¿¡])(me|te|se|nos|os)\s+(recuerd|record)[a-záéíóúñ]*\s+de\b/i, '«recordarse de»: variante regional (DPD «recordar»)'],
  [/\b(miedo|pena|vergüenza|rabia|asco|lástima|envidia|gusto|corte)\s+(de\s+)?que\b/i, '«dar miedo / pena / vergüenza (de) que»: las dos valen (DPD «dar(se)», 5)'],
  [/(^|[\s¿¡])(más|menos)\s+(de|que)\s+(\d|una?\b|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte|treinta|cuarenta|cincuenta|cien|mil|la mitad|el doble)/i, '«más / menos que» + cantidad: el DPD no lo condena (dudoso)'],
  [/\b(acuerd|acord)[a-záéíóúñ]*\s+(de\s+)?que\b/i, '«acordarse (de) que»: el DPD solo recomienda «de» en lo escrito (dudoso)'],
  [/\bde acuerdo\s+(en\s+)?que\b/i, '«estar de acuerdo (en) que»: sin cotejar (dudoso)'],
];

/** El motivo del primer patrón de la lista negra que encaja con `texto`, o null. */
export const motivoListaNegra = texto => LISTA_NEGRA_GRAMATICA.find(([re]) => re.test(texto))?.[1] ?? null;

/**
 * Cada error, con la regla que se enseña y la entrada del Diccionario panhispánico de dudas que
 * la sostiene (rae.es/dpd/<voz>). `buena` y `mala` son un ejemplo. La 249 no pudo leer el DPD; la
 * 251 lo cotejó el 1-12 (ver la ENTREGA de la 249, «Reabierta del 1-12»): lo que sigue marcado
 * con ⚑ en `fuente` está sin cotejar y lo mira la publicación.
 */
export const USOS = {
  'me-se': { buena: 'se me ha caído', mala: 'me se ha caído', regla: '«se» va siempre delante de los demás pronombres átonos', fuente: 'DPD «se», 1 (y «pronombres personales átonos», 4) ⚑' },
  'mas-mejor': { buena: 'mejor', mala: 'más mejor', regla: '«mejor» y «peor» ya son comparativos: no llevan «más»', fuente: 'DPD «mejor» y «peor» ⚑' },
  's-de-mas-en-preterito': { buena: 'llegaste', mala: 'llegastes', regla: 'el pretérito con «tú» acaba en -ste, sin s', fuente: 'DPD «voseo», 2.1 (la ampliación, tarea 139, lo cotejó)' },
  habemos: { buena: 'hemos', mala: 'habemos', regla: 'con «nosotros», el auxiliar es «hemos»', fuente: 'DPD «haber» («habemos» como auxiliar, vulgarismo)' },
  'contra-mas': { buena: 'cuanto más', mala: 'contra más', regla: 'las comparaciones que crecen a la vez van con «cuanto»', fuente: 'DPD «contra» (⊗contra más)' },
  'ves-por-ve': { buena: 've', mala: 'ves', regla: 'el imperativo de «ir» con «tú» es «ve»', fuente: 'DPD «ir» (⊗ves, forma vulgar)' },
  laismo: { buena: 'le dije', mala: 'la dije', regla: 'a quien recibe algo se le nombra con «le», sea hombre o mujer', fuente: 'DPD «laísmo» y «encantar»' },
  'subjuntivo-mal-formado': { buena: 'dijera', mala: 'dijiera', regla: 'el subjuntivo sale del pretérito: dijeron → dijera', fuente: 'DPD «prever» (cotejado: ⊗preveyó); «decir», «traer», «conducir», «saber», «poner», «deshacer» ⚑' },
  'condicional-tras-si': { buena: 'si tuviera', mala: 'si tendría', regla: 'cuando «si» pone una condición, detrás no va el condicional', fuente: 'DPD «si», 1 (⊗Si tendría dinero)' },
  'habria-tras-si': { buena: 'si lo hubiera sabido', mala: 'si lo habría sabido', regla: 'cuando «si» pone una condición, detrás no va «habría»', fuente: 'DPD «si», 1' },
  'futuro-tras-si': { buena: 'si llueve', mala: 'si lloverá', regla: 'cuando «si» pone una condición, detrás no va el futuro', fuente: 'DPD «si», 1' },
  'condicional-tras-ojala': { buena: 'ojalá viniera', mala: 'ojalá vendría', regla: '«ojalá» va con subjuntivo', fuente: 'DPD «ojalá»' },
  dequeismo: { buena: 'pienso que', mala: 'pienso de que', regla: 'si se puede decir «pienso eso», va «que» sin «de»', fuente: 'DPD «dequeísmo» ⚑' },
  queismo: { buena: 'me alegro de que', mala: 'me alegro que', regla: 'si se dice «me alegro de eso», va «de que»', fuente: 'DPD «queísmo», 1 (⊗Me alegro que, ⊗Tengo ganas que, ⊗Estamos seguros que, ⊗a pesar que)' },
  'sin-contraccion': { buena: 'al parque', mala: 'a el parque', regla: '«a» y «de» se juntan con «el»: al, del', fuente: 'DPD «el», 3 y Ortografía (2010), 4.6 ⚑' },
  'sobra-preposicion': { buena: 'grosso modo', mala: 'a grosso modo', regla: '«grosso modo» va sin «a»', fuente: 'DPD «grosso modo» (⊗a grosso modo)' },
  'falta-preposicion': { buena: 'me fijé en que', mala: 'me fijé que', regla: 'el verbo que va con «en» la conserva delante de «que»', fuente: 'DPD «queísmo», 1 (⊗Insistió que, ⊗Se fijaron que; confiar en), «quedar», 1c, «insistir» y «fijar»' },
  'preposicion-equivocada': { buena: 'consiste en', mala: 'consiste de', regla: '«consistir» va con «en»', fuente: 'DPD «consistir» (⊗consistir de)' },
};

/** La frase partida por el hueco. */
export function partes(frase) {
  const [antes, despues] = frase.split('_');
  return { antes, despues };
}

/** La frase con el hueco relleno. */
export const rellenar = (frase, palabra) => frase.replace('_', palabra);

/** La frase entre comillas, sin su punto final (el punto va detrás de las comillas de cierre). */
export const fraseCitada = frase => frase.replace(/\.$/, '');

/** Las dos opciones del hueco en el orden del ítem (`orden`: 0 = la buena primero). */
export const opcionesHueco = (it, orden) => (orden === 0 ? [it.buena, it.mala] : [it.mala, it.buena]);

/** Un ítem de hueco: { i, nivel, orden }. */
function generarHueco(banco) {
  return (rng, sesion, { forzado = null } = {}) => {
    const { item, actual } = elegirDeNivel(rng, banco, sesion, { forzado });
    return { i: banco.indexOf(item), nivel: actual, orden: rng.azar() < 0.5 ? 0 : 1 };
  };
}

/** La ayuda del «No lo sé»: la regla general, la de esta frase y la frase con la buena puesta. */
const ayudaHueco = (item, regla, explicacion) => `<p>${regla}</p>
  <p>${explicacion}</p><p>Con la palabra puesta: «${fraseCitada(rellenar(item.frase, `<b>${item.buena}</b>`))}». La respuesta es <b>${item.buena}</b>.</p>`;

/** Ítems de un mismo error: [frase, buena, mala, nota]. */
const filas = (nivel, error, lista, extra = {}) => lista.map(([frase, buena, mala, nota = '']) => ({ nivel, error, frase, buena, mala, nota, ...extra }));

// --- Ejercicio 1: ¿cómo se dice? -------------------------------------------------------------------

const MEJOR = 'ya quiere decir «más bien» o «más bueno»';
const PEOR = 'ya quiere decir «más mal» o «más malo»';

export const COMO = [
  // --- Nivel 1: el orden de los pronombres, mejor y peor, el pretérito con «tú» y «hemos».
  ...filas(1, 'me-se', [
    ['¡Ay! _ ha caído el estuche al suelo.', 'Se me', 'Me se'],
    ['Ten cuidado, que _ va a caer el bocadillo.', 'se te', 'te se'],
    ['Ayer _ quedó la mochila en el autobús.', 'se me', 'me se'],
    ['Cuando corro mucho, _ cansan las piernas.', 'se me', 'me se'],
    ['Oye, ¿_ ha roto la pantalla del móvil?', 'se te', 'te se'],
    ['Esta mañana _ ha escapado el autobús por un minuto.', 'se nos', 'nos se'],
  ]),
  ...filas(1, 'mas-mejor', [
    ['Tu dibujo es _ que el mío.', 'mejor', 'más mejor', MEJOR],
    ['Hoy me encuentro _ que ayer.', 'mejor', 'más mejor', MEJOR],
    ['Mi equipo juega _ que el tuyo.', 'mejor', 'más mejor', MEJOR],
    ['Esta nota es _ que la del examen anterior.', 'peor', 'más peor', PEOR],
    ['El tiempo está _ que esta mañana: llueve muchísimo.', 'peor', 'más peor', PEOR],
  ]),
  ...filas(1, 's-de-mas-en-preterito', [
    ['¿A qué hora _ ayer a casa?', 'llegaste', 'llegastes'],
    ['Pablo, ¿_ el partido del domingo?', 'viste', 'vistes'],
    ['¿Con quién _ el sábado por la tarde?', 'saliste', 'salistes'],
    ['Tú _ muy bien en el último partido.', 'jugaste', 'jugastes'],
    ['¿Cuántos goles _ en el recreo?', 'metiste', 'metistes'],
    ['¿Dónde _ el estuche nuevo?', 'compraste', 'comprastes'],
  ]),
  ...filas(1, 'habemos', [
    ['Nosotros ya _ terminado los deberes.', 'hemos', 'habemos'],
    ['Mi hermano y yo _ ido al cine esta tarde.', 'hemos', 'habemos'],
    ['Este curso _ empezado el instituto.', 'hemos', 'habemos'],
  ]),

  // --- Nivel 2: cuanto más, el imperativo de «ir», el laísmo y más pretéritos con «tú».
  ...filas(2, 'contra-mas', [
    ['Ya verás: _ más practiques, más fácil te parecerá.', 'cuanto', 'contra'],
    ['Mi abuela dice que _ más duermes, más sueño tienes.', 'cuanto', 'contra'],
    ['En los problemas, _ más despacio leas, menos fallos tendrás.', 'cuanto', 'contra'],
    ['Con el ejercicio pasa lo mismo: _ más corres, más aguantas.', 'cuanto', 'contra'],
    ['Ya lo sabes: _ antes empieces, antes terminarás.', 'cuanto', 'contra'],
  ]),
  ...filas(2, 'ves-por-ve', [
    ['Por favor, _ a la tienda y compra leche.', 've', 'ves'],
    ['Si tienes sed, _ a la fuente del patio.', 've', 'ves'],
    ['Hijo, _ a comprar el pan, que no queda.', 've', 'ves'],
    ['Pablo, _ a la pizarra y corrige el ejercicio.', 've', 'ves'],
    ['Ya es tarde: _ a la cama ahora mismo.', 've', 'ves'],
  ]),
  ...filas(2, 'laismo', [
    ['A mi madre _ regalé un libro por su cumpleaños.', 'le', 'la', 'Regalé un libro a mi madre: el libro es lo regalado; mi madre, quien lo recibe.'],
    ['A Lucía _ duele la cabeza desde esta mañana.', 'le', 'la', 'Lo que duele es la cabeza; a Lucía le pasa: es quien lo nota.'],
    ['A la profesora _ pregunté la duda al final de la clase.', 'le', 'la', 'Lo preguntado es la duda; la profesora es a quien se pregunta.'],
    ['A mi abuela _ encanta hacer crucigramas.', 'le', 'la', 'Lo que encanta es hacer crucigramas; a mi abuela le pasa.'],
    ['A Marta _ dije que viniera pronto.', 'le', 'la', 'Lo dicho es «que viniera pronto»; Marta es a quien se lo digo.'],
    ['A mi hermana _ han quitado el móvil por suspender.', 'le', 'la', 'Lo quitado es el móvil; mi hermana es a quien se lo quitan.'],
    ['A Sara _ di los apuntes de Lengua.', 'le', 'la', 'Lo que di son los apuntes; Sara es quien los recibe.'],
  ]),
  ...filas(2, 's-de-mas-en-preterito', [
    ['¿En qué parada _ las llaves?', 'perdiste', 'perdistes'],
    ['¿Tú _ toda la leche esta mañana?', 'bebiste', 'bebistes'],
  ]),

  // --- Nivel 3: el subjuntivo de los verbos irregulares (sale del pretérito: dijeron → dijera).
  ...filas(3, 'subjuntivo-mal-formado', [
    ['Si me lo _, no me lo creería.', 'dijeras', 'dijieras', 'decir|dijeron'],
    ['Me pidieron que _ la verdad.', 'dijera', 'dijiera', 'decir|dijeron'],
    ['Mi madre me pidió que _ el pan.', 'trajera', 'trajiera', 'traer|trajeron'],
    ['Mi abuela quería que le _ una foto del viaje.', 'trajéramos', 'trajiéramos', 'traer|trajeron'],
    ['Si mi padre _ más despacio, llegaríamos tarde.', 'condujera', 'conduciera', 'conducir|condujeron'],
    ['Aunque mi hermano _ con cuidado, yo me mareaba.', 'condujera', 'conduciera', 'conducir|condujeron'],
    ['Le pedí a Ana que me _ la carta al inglés.', 'tradujera', 'tradujiera', 'traducir|tradujeron'],
    ['La profesora nos pidió que _ el texto al francés.', 'tradujéramos', 'traduciéramos', 'traducir|tradujeron'],
    ['Ojalá la fábrica _ menos humo.', 'produjera', 'produciera', 'producir|produjeron'],
    ['El profesor nos pidió que _ las fracciones a común denominador.', 'redujéramos', 'reduciéramos', 'reducir|redujeron'],
    ['Si _ la respuesta, levantaría la mano.', 'supiera', 'sabiera', 'saber|supieron'],
    ['Si yo _ cocinar, haría la cena.', 'supiera', 'sabiera', 'saber|supieron'],
    ['Me dijo que _ la mochila en la silla.', 'pusiera', 'poniera', 'poner|pusieron'],
    ['Si _ la tele más baja, no molestarías.', 'pusieras', 'ponieras', 'poner|pusieron'],
    ['Me extrañó que nadie _ el atasco.', 'previera', 'preveyera', 'prever|previeron'],
    ['No me gustó que _ el puzle que había hecho.', 'deshicieras', 'deshacieras', 'deshacer|deshicieron'],
    ['Si mi primo _ antes, podríamos jugar más.', 'viniera', 'veniera', 'venir|vinieron'],
  ]),
];

/** Cómo se explica cada error del ejercicio 1, con lo propio de la frase. */
const EXPLICA_COMO = {
  'me-se': it => `«Se» va siempre delante de los otros pronombres: <b>${it.buena}</b>, nunca «${it.mala}».`,
  'mas-mejor': it => `«${cap(it.buena)}» ${it.nota}: se dice <b>${it.buena}</b>, y «${it.mala}» dice dos veces lo mismo.`,
  's-de-mas-en-preterito': it => `Con «tú», el pretérito acaba en -ste, sin s: <b>${it.buena}</b>, como dijiste o viniste. «${cap(it.mala)}» es un error muy frecuente.`,
  habemos: it => `«Haber» con «nosotros» es <b>${it.buena}</b>: hemos terminado, hemos ido. «Habemos» no se usa.`,
  'contra-mas': it => `Para decir que dos cosas crecen a la vez se usa <b>${it.buena}</b>: «cuanto más…, más…». «Contra más» es vulgar.`,
  'ves-por-ve': it => `El imperativo de «ir» con «tú» es <b>${it.buena}</b>: ve a la tienda, ve a tu cuarto. «Ves» es del verbo «ver»: tú ves la tele.`,
  laismo: it => `${it.nota} A quien recibe algo se le nombra con <b>${it.buena}</b>, sea hombre o mujer; «la» es para lo que se ve o se coge: la vi, la cogí.`,
  'subjuntivo-mal-formado': it => {
    const [inf, pret] = it.nota.split('|');
    return `El subjuntivo sale del pretérito: ${inf} → ${pret} → <b>${it.buena}</b>. «${cap(it.mala)}» no existe.`;
  },
};

/** Con la primera letra en mayúscula. */
const cap = texto => texto.charAt(0).toUpperCase() + texto.slice(1);

export const explicacionComo = it => EXPLICA_COMO[it.error](it);

export const idErrorComo = it => it.error;

export const generarComo = generarHueco(COMO);

export const ayudaComo = it => ayudaHueco(it,
  'Lee la frase en voz alta con cada opción y piensa cuál dirías al escribir un examen o un trabajo. Las dos se oyen, pero solo una es correcta.',
  explicacionComo(it));

// --- Ejercicio 2: si tuviera… ----------------------------------------------------------------------

/** `modo`: el de la buena (subjuntivo o indicativo), para el equilibrio de los botones. */
const SUBJ = { modo: 'subjuntivo' };
const IND = { modo: 'indicativo' };

export const SI = [
  // --- Nivel 1: el condicional nunca va detrás de «si», ni en lo imaginado ni en lo que puede pasar.
  ...filas(1, 'condicional-tras-si', [
    ['Si _ dinero, me compraría una bici.', 'tuviera', 'tendría'],
    ['Si _ más tiempo, leería más libros.', 'tuviera', 'tendría'],
    ['Si _ cerca del instituto, iría andando.', 'viviera', 'viviría'],
    ['Si _ la respuesta, te la diría.', 'supiera', 'sabría'],
    ['Si _ un perro, lo sacaría todos los días.', 'tuviera', 'tendría'],
    ['Si _ más alto, jugaría en el equipo de baloncesto.', 'fuera', 'sería'],
    ['Si _ buen tiempo, iríamos a la playa.', 'hiciera', 'haría'],
    ['Si _ menos deberes, saldría más al parque.', 'hubiera', 'habría'],
    ['Si _ volar, viajaría por todo el mundo.', 'pudiera', 'podría'],
  ], SUBJ),
  ...filas(1, 'condicional-tras-si', [
    ['Si _ tiempo esta tarde, ¿me ayudas con los deberes?', 'tienes', 'tendrías'],
    ['Si _ hambre, hay fruta en la nevera.', 'tienes', 'tendrías'],
    ['Si _ frío, ponte la chaqueta.', 'tienes', 'tendrías'],
    ['Si _ el autobús, llegarás tarde.', 'pierdes', 'perderías'],
    ['Si _ la tarea, puedes salir al patio.', 'terminas', 'terminarías'],
    ['Si _ dudas, pregunta a la profesora.', 'tienes', 'tendrías'],
    ['Si _ cansado, descansa un rato.', 'estás', 'estarías'],
    ['Si no _ venir, avísame.', 'puedes', 'podrías'],
    ['Si Ana _ a la fiesta, yo también voy.', 'va', 'iría'],
  ], IND),

  // --- Nivel 2: los tiempos compuestos (si hubiera sabido) y el futuro detrás de «si».
  ...filas(2, 'habria-tras-si', [
    ['Si lo _ sabido, habría venido antes.', 'hubiera', 'habría'],
    ['Si _ estudiado más, habría aprobado.', 'hubiera', 'habría'],
    ['Si me _ llamado, te habría ayudado.', 'hubieras', 'habrías'],
    ['Si _ salido antes, no habríamos perdido el tren.', 'hubiéramos', 'habríamos'],
    ['Si _ llovido, habríamos suspendido la excursión.', 'hubiera', 'habría'],
    ['Si Pablo _ venido, lo habríamos pasado mejor.', 'hubiera', 'habría'],
    ['Si me _ avisado, te habría guardado sitio.', 'hubieras', 'habrías'],
    ['Si _ traído el paraguas, no me habría mojado.', 'hubiera', 'habría'],
    ['Si _ visto la película, sabrías el final.', 'hubieras', 'habrías'],
  ], SUBJ),
  ...filas(2, 'futuro-tras-si', [
    ['Si _ pronto, iremos al parque.', 'terminamos', 'terminaremos'],
    ['Si _ el examen, te invito a un helado.', 'apruebas', 'aprobarás'],
    ['Si _ tarde, te espero en la puerta.', 'llegas', 'llegarás'],
    ['Si _ frío el sábado, no iremos a la piscina.', 'hace', 'hará'],
    ['Si _ la bici, te dejo la mía.', 'necesitas', 'necesitarás'],
    ['Si _ suerte, ganaremos la liga.', 'tenemos', 'tendremos'],
    ['Si el profesor _ hoy, haremos el examen.', 'viene', 'vendrá'],
    ['Si _ a la biblioteca, te acompaño.', 'vas', 'irás'],
    ['Si mañana _, nos quedamos en casa.', 'llueve', 'lloverá'],
  ], IND),

  // --- Nivel 3: la condición al final, en negativa o con «yo» y «nosotros» (DPD «si», 1.1b y 1.1c),
  // «ojalá» y la condición que puede pasar, también en Matemáticas. Sin «como si»: el DPD lo da con
  // subjuntivo, pero no marca el condicional como incorrecto (segunda reabierta del 1-12).
  ...filas(3, 'condicional-tras-si', [
    ['Iría a tu fiesta si no _ que estudiar.', 'tuviera', 'tendría'],
    ['Si yo _ tú, no se lo contaría a nadie.', 'fuera', 'sería'],
    ['Llegaríamos antes si _ el atajo del parque.', 'tomáramos', 'tomaríamos'],
  ], SUBJ),
  ...filas(3, 'habria-tras-si', [
    ['No me habría enfadado si me lo _ dicho antes.', 'hubieras', 'habrías'],
    ['Si no nos _ perdido, habríamos llegado a tiempo.', 'hubiéramos', 'habríamos'],
    ['Te habría llamado si no se me _ acabado la batería.', 'hubiera', 'habría'],
  ], SUBJ),
  ...filas(3, 'condicional-tras-ojala', [
    ['Ojalá _ mañana mi prima.', 'viniera', 'vendría'],
    ['Ojalá _ más vacaciones en verano.', 'hubiera', 'habría'],
    ['Ojalá _ ganar el partido del sábado.', 'pudiéramos', 'podríamos'],
    ['Ojalá _ tan fácil como dices.', 'fuera', 'sería'],
    ['Ojalá no _ examen el viernes.', 'hubiera', 'habría'],
    ['Ojalá me _ un perro por mi cumpleaños.', 'regalaran', 'regalarían'],
  ], SUBJ),
  ...filas(3, 'futuro-tras-si', [
    ['Si el sábado _ sol, vamos a la playa.', 'hace', 'hará'],
    ['Si mi equipo _ el domingo, lo celebraremos.', 'gana', 'ganará'],
    ['Si _ algún problema, me lo dices.', 'tienes', 'tendrás'],
    ['Si el número _ en 0, es múltiplo de 10.', 'acaba', 'acabará'],
    ['Si la suma de sus cifras _ 9, el número es múltiplo de 9.', 'es', 'será'],
  ], IND),
  ...filas(3, 'condicional-tras-si', [
    ['Si no te _ bien, quédate en casa.', 'encuentras', 'encontrarías'],
    ['Si el resultado te _ negativo, revisa las cuentas.', 'sale', 'saldría'],
    ['Si una fracción _ el mismo numerador y denominador, vale 1.', 'tiene', 'tendría'],
  ], IND),
];

const EXPLICA_SI = {
  'condicional-tras-si': it => (it.modo === 'subjuntivo'
    ? `Aquí «si» pone una condición, y en la condición no va el condicional (-ría): <b>${it.buena}</b>, y no «${it.mala}». El condicional va en la otra mitad de la frase.`
    : `Aquí «si» pone una condición, y en la condición no va el condicional (-ría). Es algo que puede pasar, y va en presente: <b>${it.buena}</b>.`),
  'habria-tras-si': it => `Aquí «si» pone una condición, y en la condición no va «habría»: <b>${it.buena}</b> + participio. «Habría» va en la otra mitad de la frase.`,
  'futuro-tras-si': it => `Aquí «si» pone una condición, y en la condición no va el futuro: para algo que puede pasar, presente, <b>${it.buena}</b>, y no «${it.mala}». El futuro va en la otra mitad.`,
  'condicional-tras-ojala': it => `«Ojalá» pide subjuntivo: <b>${it.buena}</b>. Con el condicional («${it.mala}») no se dice.`,
};

export const explicacionSi = it => EXPLICA_SI[it.error](it);

export const idErrorSi = it => it.error;

export const generarSi = generarHueco(SI);

export const ayudaSi = it => ayudaHueco(it,
  'Cuando «si» pone una condición, detrás no va el condicional (-ría) ni el futuro (-rá); tampoco detrás de «ojalá». Si lo que dices es imaginado, va -ra (si tuviera); si puede pasar de verdad, presente (si tienes). Ojo: en «No sé si vendrá» o «Me preguntó si vendría», «si» no pone ninguna condición, y ahí sí valen.',
  explicacionSi(it));

// --- Ejercicio 3: ¿que o de que? -------------------------------------------------------------------

/** Los dos botones del ejercicio 3, siempre los mismos. */
export const QUE = 'que';
export const DE_QUE = 'de que';

/** Ítems: [frase, buena, nota]. El error es el contrario de la buena. `rel`: «que» relativo. Con
 * `nota` y sin `rel`, la explicación es la nota (donde el truco de «eso» suena raro: «Resulta eso»). */
const dq = (nivel, lista, extra = {}) => lista.map(([frase, buena, nota = '']) => ({
  nivel, frase, buena, mala: buena === QUE ? DE_QUE : QUE, error: buena === QUE ? 'dequeismo' : 'queismo', nota, ...extra,
}));

const RELATIVO = 'Aquí «que» quiere decir «la cual» o «el cual»: une la frase a la palabra de antes y no lleva «de».';

export const DEQUE = [
  // --- Nivel 1: pensar, decir, creer, parecer… van sin «de»; y lo más claro que sí lo lleva.
  ...dq(1, [
    ['Pienso _ el examen será fácil.', QUE],
    ['Creo _ mañana va a llover.', QUE],
    ['Mi madre dice _ llegará tarde.', QUE],
    ['Me han dicho _ el viernes no hay clase.', QUE],
    ['Opino _ deberíamos ir al museo.', QUE],
    ['Parece _ el autobús viene lleno.', QUE, '¿Qué parece? Que el autobús viene lleno: es el sujeto, y el sujeto no lleva «de».'],
    ['Es verdad _ Luis tiene un perro nuevo.', QUE],
    ['Resulta _ el partido se ha suspendido.', QUE, '¿Qué resulta? Que el partido se ha suspendido: es el sujeto, y el sujeto no lleva «de».'],
    ['Supongo _ ya habrás terminado los deberes.', QUE],
    ['Espero _ te guste el regalo.', QUE],
    ['Sé _ te gusta mucho el fútbol.', QUE],
    ['Me parece _ esta respuesta está mal.', QUE],
    ['Mi hermano me contó _ había visto un zorro.', QUE],
    ['Es posible _ lleguemos un poco tarde.', QUE],
    ['Mi abuela se alegra _ vayamos a verla.', DE_QUE],
    ['Estoy seguro _ lo he guardado en la mochila.', DE_QUE],
    ['Me di cuenta _ me había dejado el libro en casa.', DE_QUE],
    ['Tengo ganas _ lleguen las vacaciones.', DE_QUE],
  ]),

  // --- Nivel 2: lo que sí lleva «de» (alegrarse de, enterarse de, a pesar de…) y «de» que sobra.
  ...dq(2, [
    ['Me alegro _ hayas venido a la fiesta.', DE_QUE],
    ['Me enteré _ habían cambiado el horario.', DE_QUE],
    ['A pesar _ llovía, salimos a correr.', DE_QUE],
    ['Estoy convencida _ vamos a ganar.', DE_QUE],
    ['Estoy orgulloso _ hayas aprobado Inglés.', DE_QUE],
    ['Me quejé _ el examen era muy largo.', DE_QUE],
    ['Mi padre se encargó _ todo estuviera listo.', DE_QUE],
    ['Estoy harto _ siempre me toque fregar.', DE_QUE],
    ['Tengo la sensación _ me falta algo.', DE_QUE],
    ['Mi idea es _ vayamos juntos al cine.', QUE],
    ['Lo malo es _ no tenemos tiempo.', QUE],
    ['Está claro _ hay que estudiar más.', QUE],
    ['He oído _ van a cambiar el horario.', QUE],
    ['Me imagino _ estarás cansado.', QUE],
    ['Recuerdo _ mi abuelo me llevaba al parque.', QUE],
    ['Es necesario _ traigas el cuaderno.', QUE],
    ['Mi profesora piensa _ puedo sacar mejor nota.', QUE],
    ['Mi entrenador dijo _ tenía que descansar.', QUE],
  ]),

  // --- Nivel 3: parejas que engañan (me alegra que / me alegro de que) y el «que» relativo.
  ...dq(3, [
    ['Me alegra _ hayas aprobado.', QUE],
    ['Me alegro _ todo saliera bien.', DE_QUE],
    ['Me preocupa _ no duermas bien.', QUE],
    ['Yo me preocupo _ todo esté en orden.', DE_QUE],
    ['Recuerdo _ la profesora lo explicó.', QUE],
    ['Es seguro _ mañana hay examen.', QUE],
    ['Estoy segura _ el examen es mañana.', DE_QUE],
    ['Le dije _ viniera a mi casa.', QUE],
    ['Me apetece _ vengas a mi casa.', QUE],
    ['Tengo ganas _ vengas a mi casa.', DE_QUE],
    ['Me encanta _ vengas a verme.', QUE],
    ['Me sorprende _ no lo sepas.', QUE],
    ['Me sorprendí _ hubiera tanta gente.', DE_QUE],
    ['Tuve la idea _ hiciéramos una fiesta.', DE_QUE],
    ['La noticia _ cierran el cine me ha puesto triste.', DE_QUE],
    ['Tengo la certeza _ lo conseguiremos.', DE_QUE],
  ]),
  ...dq(3, [
    ['La noticia _ me contaste era falsa.', QUE, RELATIVO],
    ['La idea _ tuvo Marta era muy buena.', QUE, RELATIVO],
    ['El problema _ tenemos es la falta de tiempo.', QUE, RELATIVO],
  ], { rel: true }),
];

/** Lo que va delante del hueco, para el truco de «eso». */
const delante = it => partes(it.frase).antes.trim();

export function explicacionDeque(it) {
  if (it.rel) return `${it.nota} Por eso: <b>${it.buena}</b>.`;
  // DPD «dequeísmo», 1b: la oración que hace de sujeto no lleva «de».
  if (it.nota) return `${it.nota} Por eso va <b>${it.buena}</b>.`;
  const a = delante(it);
  // Solo la forma buena: «Sé de eso» u «Oí de eso» también se dicen, con otro sentido.
  return it.buena === QUE
    ? `Cámbialo por «eso»: se dice «${a} eso», sin «de». Por eso va <b>que</b>.`
    : `Cámbialo por «eso»: se dice «${a} de eso», con «de». Por eso va <b>de que</b>.`;
}

export const idErrorDeque = it => it.error;

export const generarDeque = generarHueco(DEQUE);

export const ayudaDeque = it => ayudaHueco(it,
  'Truco: cambia todo lo que va detrás del hueco por «eso». Si se dice «pienso eso», va «que»; si se dice «me alegro de eso», va «de que».',
  explicacionDeque(it));

// --- Ejercicio 4: ¿con preposición o sin ella? -----------------------------------------------------

/** `tipo`: lo que tiene la buena (contraída, sin la preposición que sobra, o con la que falta), para el equilibrio. */
const CONTRAIDA = { tipo: 'contraccion' };
const SIN = { tipo: 'sin' };
const CON = { tipo: 'con' };

// Lo que dice la explicación de cada verbo que conserva su preposición delante de «que».
const FIJARSE = 'Se dice «fijarse en algo»: me fijo en eso.';
const INSISTIR = 'Se dice «insistir en algo»: insiste en eso.';
const QUEDAR = 'Para un acuerdo se dice «quedar en algo»: quedamos en eso.';
const CONFIAR = 'Se dice «confiar en algo»: confío en eso.';

export const PREP = [
  // --- Nivel 1: al y del, y el «en» que no se cae delante de «que» (fijarse, insistir, quedar).
  ...filas(1, 'sin-contraccion', [
    ['El perro _ vecino ladra toda la noche.', 'del', 'de el', 'de'],
    ['Esta tarde voy _ parque con mis primos.', 'al', 'a el', 'a'],
    ['Vengo _ instituto andando.', 'del', 'de el', 'de'],
    ['Mañana vamos _ dentista a las nueve.', 'al', 'a el', 'a'],
    ['Saca el libro _ cajón, por favor.', 'del', 'de el', 'de'],
    ['La mochila _ profesor está en la silla.', 'del', 'de el', 'de'],
    ['Le di las gracias _ conductor.', 'al', 'a el', 'a'],
    ['Salimos _ cine muy tarde.', 'del', 'de el', 'de'],
    ['Eleva el número _ cuadrado.', 'al', 'a el', 'a'],
    ['Calcula el doble _ resultado.', 'del', 'de el', 'de'],
  ], CONTRAIDA),
  ...filas(1, 'falta-preposicion', [
    ['Lucía y yo _ estudiaríamos juntas el jueves.', 'quedamos en que', 'quedamos que', QUEDAR],
    ['Al final _ me recogería mi padre a las dos.', 'quedamos en que', 'quedamos que', QUEDAR],
    ['En el trabajo de grupo _ cada uno haría una parte.', 'quedamos en que', 'quedamos que', QUEDAR],
    ['Nadie se _ la puerta estaba abierta.', 'fijó en que', 'fijó que', FIJARSE],
    ['Al entrar, me _ había una silla rota.', 'fijé en que', 'fijé que', FIJARSE],
    ['El entrenador _ bebiéramos mucha agua.', 'insistió en que', 'insistió que', INSISTIR],
    ['Mi abuela siempre _ me ponga el abrigo.', 'insiste en que', 'insiste que', INSISTIR],
  ], CON),

  // --- Nivel 2: más «en» delante de «que» (también confiar en), y al y del con «el aula», «el agua»…
  ...filas(2, 'falta-preposicion', [
    ['Me _ Lucía llevaba gafas nuevas.', 'fijé en que', 'fijé que', FIJARSE],
    ['La profesora _ repasáramos el tema.', 'insistió en que', 'insistió que', INSISTIR],
    ['Mis amigos y yo _ nos veríamos a las cinco.', 'quedamos en que', 'quedamos que', QUEDAR],
    ['¿Te has _ hoy no ha venido Pablo?', 'fijado en que', 'fijado que', FIJARSE],
    ['Mi madre _ me abrigara bien.', 'insistió en que', 'insistió que', INSISTIR],
    ['Mis padres _ apruebe todo en junio.', 'confían en que', 'confían que', CONFIAR],
    ['Yo _ nuestro equipo ganará la liga.', 'confío en que', 'confío que', CONFIAR],
    ['La profesora _ entreguemos el trabajo a tiempo.', 'confía en que', 'confía que', CONFIAR],
    ['Todos _ no se suspenda la excursión.', 'confiamos en que', 'confiamos que', CONFIAR],
  ], CON),
  ...filas(2, 'sin-contraccion', [
    ['Después del recreo volvemos _ aula de música.', 'al', 'a el', 'a'],
    ['Llevamos las sillas _ aula de al lado.', 'al', 'a el', 'a'],
    ['Echa sal _ agua antes de poner la pasta.', 'al', 'a el', 'a'],
    ['La temperatura _ agua de la piscina es de 26 grados.', 'del', 'de el', 'de'],
    ['El nido _ águila está en lo alto de la roca.', 'del', 'de el', 'de'],
    ['Nos sentamos en el suelo _ aula para ver la película.', 'del', 'de el', 'de'],
    ['El portero salió _ área para despejar el balón.', 'del', 'de el', 'de'],
  ], CONTRAIDA),

  // --- Nivel 3: consistir en, grosso modo, y al y del delante de «que».
  ...filas(3, 'preposicion-equivocada', [
    ['El examen consiste _ diez preguntas cortas.', 'en', 'de'],
    ['El juego consiste _ adivinar el número secreto.', 'en', 'de'],
    ['Mi trabajo en la biblioteca consiste _ ordenar los libros.', 'en', 'de'],
    ['El problema consiste _ repartir los caramelos en partes iguales.', 'en', 'de'],
    ['Mi tarea en casa consiste _ poner la mesa.', 'en', 'de'],
    ['La prueba consiste _ correr dos vueltas a la pista.', 'en', 'de'],
  ], CON),
  ...filas(3, 'sobra-preposicion', [
    ['Calcula, _, cuánto costarán las entradas.', 'grosso modo', 'a grosso modo', 'grosso'],
    ['Explícame _ de qué trata la película.', 'grosso modo', 'a grosso modo', 'grosso'],
    ['Estima _ cuántos alumnos caben en el patio.', 'grosso modo', 'a grosso modo', 'grosso'],
    ['Dibuja _ el plano de tu habitación.', 'grosso modo', 'a grosso modo', 'grosso'],
    ['Te cuento _ lo que pasó en la excursión.', 'grosso modo', 'a grosso modo', 'grosso'],
    ['El viaje dura, _, unas tres horas.', 'grosso modo', 'a grosso modo', 'grosso'],
  ], SIN),
  ...filas(3, 'sin-contraccion', [
    ['Dale la pelota _ que esté más cerca.', 'al', 'a el', 'a'],
    ['El chico _ que saludé es mi primo.', 'al', 'a el', 'a'],
    ['Este es el libro _ que te hablé.', 'del', 'de el', 'de'],
    ['El pueblo _ que viene mi abuela es muy pequeño.', 'del', 'de el', 'de'],
  ], CONTRAIDA),
];

/** Nombres femeninos que llevan «el» porque empiezan por a tónica: también se contraen. */
const A_TONICA = new Set(['aula', 'agua', 'águila', 'área']);

/** La palabra que va justo detrás del hueco. */
const detras = it => partes(it.frase).despues.trim().split(/\s+/)[0].replace(/[.,;:?!]$/, '');

const EXPLICA_PREP = {
  'sin-contraccion': it => {
    const sig = detras(it);
    const extra = A_TONICA.has(sig)
      ? ` Aunque «${sig}» es femenina, lleva «el» porque empieza por a tónica (el ${sig}), y se junta igual.`
      : sig === 'que' ? ' También delante de «que»: al que, del que.' : '';
    return `La preposición «${it.nota}» y el artículo «el» se escriben juntos: <b>${it.buena}</b>, nunca «${it.mala}».${extra}`;
  },
  'sobra-preposicion': it => `«Grosso modo» es latín y quiere decir «más o menos»; va sin «a»: <b>${it.buena}</b>.`,
  'falta-preposicion': it => `${it.nota} Delante de «que» la preposición no se cae: <b>${it.buena}</b>.`,
  'preposicion-equivocada': it => `«Consistir» va con «en»: consiste <b>${it.buena}</b> algo. «Consistir de» es una mala traducción del inglés «consist of».`,
};

export const explicacionPrep = it => EXPLICA_PREP[it.error](it);

export const idErrorPrep = it => it.error;

export const generarPrep = generarHueco(PREP);

export const ayudaPrep = it => ayudaHueco(it,
  'Fíjate en la palabra que manda: cada verbo lleva su preposición (fijarse en, insistir en, quedar en, confiar en, consistir en), y la conserva aunque detrás venga «que». «Grosso modo» va sin «a». Y «a» o «de» delante de «el» se juntan: al, del.',
  explicacionPrep(it));
