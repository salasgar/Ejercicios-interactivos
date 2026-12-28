// Ortografía: corrige el texto (tarea 247, 2026-12-01). Lógica: los cuatro bancos, cada ítem
// con `nivel: 1 | 2 | 3`, los generadores (con `elegirDeNivel` de ../_comun/nivel.js), las
// explicaciones ligadas al ítem, la ayuda del «No lo sé» y los `idError`. Todo puro (sin DOM):
// lo prueba tests/practicas-ortografia-textos.test.js.
//
//   1. Caza la falta             banco CAZA (una frase; una falta o ninguna; montarTocar)
//   2. Escríbela bien            banco ESCRIBE (una palabra marcada; montarEscribir)
//   3. Pon las comas y los puntos banco PUNTUA (montarPuntuar)
//   4. El mensaje                banco MENSAJES (3, 4 o 5 faltas; montarTocar con `multiple`)
//
// Los otros bloques son de reconocer: aquí el alumno tiene que encontrar la falta y escribir la
// buena. Las faltas son las que ya enseñan los otros bloques (y las que más salen en los correos
// de los alumnos: tarea 252), con frases nuevas.
//
// Cómo se escriben las frases (se parten aquí, al cargar):
//   [mala|buena|error]          una falta: lo que sale escrito, lo bueno y el `idError`
//   [mala|buena|error|fuerza]   lo mismo, cuando la mala también es una palabra: `fuerza` dice
//                               por qué en esta frase no vale (el test lo exige)
//   {palabra|nota}              una palabra bien escrita que parece falta: la nota lo explica
// Los signos pegados se quedan en la pieza: «¿[ay|hay|…]» es la pieza «¿ay», que se corrige
// a «¿hay». La explicación de cada falta sale de REGLA_ERROR, de las sílabas (SILABAS, para las
// tildes) o de NOTAS, por ese orden; `{b}` es la buena en negrita.
//
// Cuidado al añadir frases:
//   - Léela con cada palabra: solo puede haber las faltas marcadas, y las demás palabras tienen
//     que ser indiscutibles. Nada de LISTA_NEGRA (salvo las formas de PERMITIDAS), ninguna
//     mayúscula discutible (asignaturas, «el Instituto»), ningún nombre de alumno real.
//   - En la 3, solo comas obligatorias: ningún complemento antepuesto («Mañana, …»), ninguna
//     relativa («mi vecino, que…»: depende del sentido) ni aposición que pueda leerse como
//     vocativo («Ana, la delegada, …» se lee también hablándole a Ana).
//   - Faltas de una sola pieza: «a parte» por «aparte» no cabe (serían dos piezas que tocar).

import { elegirDeNivel } from '../_comun/nivel.js';
import { compararSignos, conMayuscula, slug } from '../_comun/ortografia.js';

// --- Lo que nunca es distractor ------------------------------------------------------------

/**
 * Parejas que la RAE admite las dos (docs/practicas-ortografia.md, §6; la de
 * ortografia-palabras, con los demostrativos en femenino y plural). Ninguna falta enfrenta a
 * las dos de una pareja, y ninguna de estas formas sale en una frase salvo las de PERMITIDAS.
 */
export const LISTA_NEGRA = [
  ['solo', 'sólo'], ['este', 'éste'], ['esta', 'ésta'], ['estos', 'éstos'], ['estas', 'éstas'],
  ['ese', 'ése'], ['esa', 'ésa'], ['esos', 'ésos'], ['esas', 'ésas'],
  ['aquel', 'aquél'], ['aquella', 'aquélla'], ['aquellos', 'aquéllos'], ['aquellas', 'aquéllas'], ['aun', 'aún'],
  ['guion', 'guión'], ['truhan', 'truhán'], ['hui', 'huí'], ['fie', 'fié'], ['rio', 'rió'], ['frio', 'frió'],
  ['período', 'periodo'], ['vídeo', 'video'], ['cardíaco', 'cardiaco'], ['olimpíada', 'olimpiada'],
  ['alvéolo', 'alveolo'], ['policíaco', 'policiaco'], ['fútbol', 'futbol'], ['chófer', 'chofer'],
  ['icono', 'ícono'], ['élite', 'elite'],
  ['kilómetro', 'quilómetro'], ['octógono', 'octágono'], ['cinc', 'zinc'], ['biznieto', 'bisnieto'],
  ['enseguida', 'en seguida'], ['deprisa', 'de prisa'], ['aprisa', 'a prisa'], ['enfrente', 'en frente'],
  ['asimismo', 'así mismo'], ['adonde', 'a donde'], ['entretanto', 'entre tanto'],
  ['bocabajo', 'boca abajo'], ['sobremanera', 'sobre manera'], ['alrededor', 'al rededor'],
  ['en medio', 'enmedio'], ['enhorabuena', 'en hora buena'], ['tal vez', 'talvez'],
  ['treinta y uno', 'treintaiuno'], ['undécimo', 'decimoprimero'], ['duodécimo', 'decimosegundo'],
  ['decimotercero', 'décimo tercero'], ['onceavo', 'undécimo'], ['doceavo', 'duodécimo'],
  ['imprimido', 'impreso'], ['freído', 'frito'], ['proveído', 'provisto'], ['iros', 'idos'],
  ['posguerra', 'postguerra'], ['clubs', 'clubes'], ['wasap', 'whatsapp'], ['güisqui', 'whisky'],
  ['veintiún alumnas', 'veintiuna alumnas'], ['la primera vez', 'la primer vez'],
  ['casa', 'caza'], ['cocer', 'coser'], ['abrazar', 'abrasar'], ['hojear', 'ojear'],
  ['internet', 'Internet'], ['sol', 'Sol'], ['luna', 'Luna'], ['tierra', 'Tierra'],
  ['ayuntamiento', 'Ayuntamiento'], ['estado', 'Estado'], ['iglesia', 'Iglesia'],
];

/**
 * Formas de LISTA_NEGRA que sí pueden salir en una frase (siempre bien escritas): son la norma
 * sin discusión y nadie las daría por falta (el demostrativo sin tilde, «solo» sin tilde, «casa»).
 */
export const PERMITIDAS = ['solo', 'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas',
  'aquel', 'aquella', 'aquellos', 'aquellas', 'casa'];

// --- Partir las frases ---------------------------------------------------------------------

/** Parte por los espacios que no están dentro de [ ] ni de { }. */
function trozos(texto) {
  const salida = [''];
  let dentro = 0;
  for (const c of texto) {
    if (c === '[' || c === '{') dentro++;
    if (c === ']' || c === '}') dentro--;
    if (c === ' ' && !dentro) salida.push('');
    else salida[salida.length - 1] += c;
  }
  if (dentro) throw new Error(`corchete sin cerrar en «${texto}»`);
  return salida.filter(Boolean);
}

const RE_FALTA = /^(.*?)\[([^|\]]+)\|([^|\]]+)\|([a-z0-9-]+)(?:\|([^\]]+))?\](.*)$/;
const RE_TRAMPA = /^(.*?)\{([^|}]+)\|([^}]+)\}(.*)$/;

/**
 * Una frase (o varias, o un mensaje) con sus marcas → { palabras, bien, faltas, trampas }.
 * `palabras`: las piezas tal como se ven (con las malas); `bien`: las mismas piezas corregidas;
 * cada falta { i, antes, mala, buena, despues, error, fuerza, regla }; cada trampa { i, palabra, nota }.
 */
export function leerTexto(texto) {
  const palabras = [], bien = [], faltas = [], trampas = [];
  trozos(texto).forEach((trozo, i) => {
    const f = trozo.match(RE_FALTA);
    const t = !f && trozo.match(RE_TRAMPA);
    if (f) {
      const [, antes, mala, buena, error, fuerza, despues] = f;
      palabras.push(antes + mala + despues);
      bien.push(antes + buena + despues);
      faltas.push({ i, antes, mala, buena, despues, error, ...(fuerza ? { fuerza } : {}), regla: reglaDe(enLaRegla(buena, error), error) });
    } else if (t) {
      const [, antes, palabra, nota, despues] = t;
      palabras.push(antes + palabra + despues);
      bien.push(antes + palabra + despues);
      trampas.push({ i, palabra, nota });
    } else {
      palabras.push(trozo);
      bien.push(trozo);
    }
  });
  return { palabras, bien, faltas, trampas };
}

// --- Por qué se escribe así -------------------------------------------------------------------

const negrita = (texto, buena) => texto.replaceAll('{b}', `<b>${buena}</b>`);

/** Las faltas que se explican igual para cualquier palabra. */
export const REGLA_ERROR = {
  'mayuscula-en-dia': 'Los días de la semana se escriben con minúscula: {b}.',
  'mayuscula-en-mes': 'Los meses se escriben con minúscula: {b}.',
  'mayuscula-en-nombre-comun': '{b} es un nombre común: va con minúscula.',
  'minuscula-en-festividad': 'Los nombres de las fiestas, como {b}, se escriben con mayúscula.',
  'i-por-y': 'La conjunción que une dos palabras o dos frases se escribe {b}; «i» es el nombre de una letra.',
  'tilde-en-monosilabo': '{b} tiene una sola sílaba, y las palabras de una sílaba no llevan tilde (fue, fui, vi, dio), salvo las que se distinguen de otra igual (tú, él, más, sé).',
};

/**
 * Las sílabas de las palabras cuya tilde se explica sola (errores `sin-tilde-aguda`, `-llana`,
 * `-esdrujula` y `-hiato`): la sílaba tónica es la de la tilde.
 */
export const SILABAS = {
  difícil: 'di-fí-cil', después: 'des-pués', lápiz: 'lá-piz', último: 'úl-ti-mo', día: 'dí-a', país: 'pa-ís',
  música: 'mú-si-ca', sofá: 'so-fá', árbol: 'ár-bol', ríe: 'rí-e', leíste: 'le-ís-te', baúl: 'ba-úl',
  policía: 'po-li-cí-a', murciélagos: 'mur-cié-la-gos', matemáticas: 'ma-te-má-ti-cas', fácil: 'fá-cil',
  número: 'nú-me-ro', también: 'tam-bién', jardín: 'jar-dín', móvil: 'mó-vil', teléfono: 'te-lé-fo-no',
  única: 'ú-ni-ca', autobús: 'au-to-bús', están: 'es-tán', césped: 'cés-ped', tenía: 'te-ní-a', envié: 'en-vié',
  múltiplo: 'múl-ti-plo', raíz: 'ra-íz', décima: 'dé-ci-ma', perímetro: 'pe-rí-me-tro', proporción: 'pro-por-ción',
  paréntesis: 'pa-rén-te-sis', isósceles: 'i-sós-ce-les', fracción: 'frac-ción', máximo: 'má-xi-mo',
  mínimo: 'mí-ni-mo', ángulo: 'án-gu-lo', polígono: 'po-lí-go-no', ecuación: 'e-cua-ción', vértice: 'vér-ti-ce',
  área: 'á-re-a', geometría: 'ge-o-me-trí-a', miércoles: 'miér-co-les', todavía: 'to-da-ví-a',
  pondría: 'pon-drí-a', álbum: 'ál-bum', apunté: 'a-pun-té', salí: 'sa-lí', perdón: 'per-dón', dejé: 'de-jé',
  podré: 'po-dré', médico: 'mé-di-co', mandará: 'man-da-rá', sábado: 'sá-ba-do', muchísimo: 'mu-chí-si-mo',
  salía: 'sa-lí-a', habitación: 'ha-bi-ta-ción', llevaré: 'lle-va-ré', natación: 'na-ta-ción',
  enseñaré: 'en-se-ña-ré', según: 'se-gún', convocará: 'con-vo-ca-rá', creía: 'cre-í-a', héctor: 'Héc-tor',
  balón: 'ba-lón', gustaría: 'gus-ta-rí-a', páginas: 'pá-gi-nas', dímelo: 'dí-me-lo', dolía: 'do-lí-a',
  ningún: 'nin-gún', excursión: 'ex-cur-sión', iván: 'I-ván', buenísimo: 'bue-ní-si-mo', compás: 'com-pás',
  geografía: 'ge-o-gra-fí-a', océano: 'o-cé-a-no',
};

const TILDE_SOLA = ['sin-tilde-aguda', 'sin-tilde-llana', 'sin-tilde-esdrujula', 'sin-tilde-hiato'];
const VOCALES = 'aeiouáéíóúü';

/** Aguda, llana, esdrújula o hiato, según las sílabas («di-fí-cil» → llana). */
export function claseTilde(silabas) {
  const s = silabas.toLowerCase().split('-');
  const t = s.findIndex(x => /[áéíóú]/.test(x));
  if (t < 0) throw new Error(`«${silabas}» no tiene tilde`);
  const palabra = s.join('');
  const k = palabra.search(/[íú]/);
  const esVocal = c => c !== undefined && VOCALES.includes(c);
  if (k >= 0 && (esVocal(palabra[k - 1]) || esVocal(palabra[k + 1]))) return 'hiato';
  const desde = s.length - 1 - t;
  return desde === 0 ? 'aguda' : desde === 1 ? 'llana' : 'esdrujula';
}

function reglaTilde(buena) {
  const silabas = SILABAS[buena.toLowerCase()];
  if (!silabas) throw new Error(`faltan las sílabas de «${buena}»`);
  const clase = claseTilde(silabas);
  const ultima = buena.at(-1).toLowerCase();
  const fin = 'aeiouáéíóú'.includes(ultima) ? 'vocal' : ultima;
  if (clase === 'hiato') {
    const v = buena.match(/[íú]/)[0];
    const hiato = `{b} (${silabas}): la ${v} es la tónica y va junto a otra vocal sin formar diptongo (cada una suena en su sílaba)`;
    // «País» es aguda y acaba en s: ahí la tilde la piden también las reglas generales.
    const aguda = /[áéíóú]/.test(silabas.split('-').at(-1));
    return aguda && ['vocal', 'n', 's'].includes(fin)
      ? `${hiato}. Además, es aguda y acaba en ${fin}: lleva tilde por las dos razones.`
      : `${hiato}. Por eso lleva tilde, aunque no la pidan las reglas generales.`;
  }
  if (clase === 'aguda') return `{b} es aguda (${silabas}) y acaba en ${fin}: lleva tilde.`;
  if (clase === 'llana') return `{b} es llana (${silabas}) y acaba en ${fin}, que no es vocal, n ni s: lleva tilde.`;
  return `{b} es esdrújula (${silabas}): las esdrújulas llevan tilde siempre.`;
}

const LLEVAR = 'El verbo llevar se escribe con v en todas sus formas (llevo, llevaba, llevaré): {b}.';
const OLVIDAR = 'El verbo olvidar se escribe con v en todas sus formas (olvido, olvidaste): {b}.';

/** Por qué se escribe así cada palabra (la buena), cuando la falta no es de REGLA_ERROR ni de tilde sola. */
export const NOTAS = {
  haber: 'El verbo {b} se escribe con h y con b, como «había» y «hubo».',
  también: 'Antes de b se escribe m, nunca n: {b}.',
  iba: '{b}, del verbo ir, no lleva h y se escribe con b, como «ibas» e «íbamos».',
  empezar: 'Antes de p se escribe m, nunca n: {b}.',
  así: '{b} se escribe con s (y con tilde: es aguda y acaba en vocal). «Ací» no existe.',
  hecho: '{b}, con h, es del verbo hacer (he hecho, has hecho). «Echo», sin h, es del verbo echar (echo sal a la sopa).',
  ha: '{b}, con h, es del verbo haber, y va delante de un participio (ha ganado, ha llegado). «A», sin h, es la preposición (voy a casa).',
  a: 'Aquí va la preposición {b}, sin h (vamos a casa). «Ha» es del verbo haber y va con un participio (ha llegado).',
  he: '{b}, con h, es del verbo haber, y va delante de un participio (he terminado, he quedado).',
  hay: '{b} es del verbo haber: dice que algo existe (hay pan, hay que estudiar). «Ay» es un quejido y «ahí», un lugar.',
  coger: 'Los verbos acabados en -ger se escriben con g: {b} (las excepciones son tejer y crujir).',
  yo: '{b} se escribe con y. «Llo» no existe en español.',
  ya: '{b} se escribe con y. «Lla» no existe en español.',
  voy: 'El verbo ir se escribe con v en el presente: {b}, vas, va, vamos…',
  va: 'El verbo ir se escribe con v en el presente: voy, vas, {b}, vamos…',
  vas: 'El verbo ir se escribe con v en el presente: voy, {b}, va, vamos…',
  hice: '{b}, del verbo hacer, lleva h, y delante de la e el sonido «z» se escribe c (hice, hiciste), no z.',
  'a veces': '{b} se escribe siempre separado: «a» + «veces» (algunas veces).',
  nueva: 'Los adjetivos acabados en -eva y -evo se escriben con v: {b}, como «nuevo».',
  haya: '{b} es del verbo haber (que haya venido). «Halla» es del verbo hallar, que quiere decir encontrar.',
  está: '{b}, del verbo estar, lleva tilde: es aguda (es-tá) y acaba en vocal. «Esta», sin tilde, acompaña a un nombre (esta casa).',
  esté: '{b}, del verbo estar, lleva tilde: es aguda (es-té) y acaba en vocal. «Este», sin tilde, acompaña a un nombre (este libro).',
  tú: '{b} lleva tilde cuando es la persona (tú vienes, lo haces tú). «Tu», sin tilde, va delante de un nombre (tu mochila).',
  más: '{b} lleva tilde cuando dice cantidad (más macarrones). «Mas», sin tilde, quiere decir «pero» y casi no se usa.',
  sé: '{b} lleva tilde cuando es del verbo saber (yo sé). «Se», sin tilde, es el pronombre (se fue, se lo dije).',
  examen: '{b} es llana (e-xa-men) y acaba en n: no lleva tilde. En plural, sí: exámenes.',
  'si no': 'Una condición con «no» se escribe separado: {b} (si no me contestas…). «Sino», junto, contrapone dos ideas (no es rojo, sino azul).',
  'sobre todo': '{b}, separado, quiere decir «especialmente». «Sobretodo», junto, es un abrigo.',
  'por qué': '{b}, separado y con tilde, pregunta por la causa, también dentro de otra frase (no sé por qué…). «Porque», junto, da la causa.',
  'a lo mejor': '{b} se escribe separado, en tres palabras.',
  'a ver': '{b} es «a» + «ver», mirar (voy a ver si…). «Haber» es el verbo (va a haber examen).',
  yendo: '{b}, del verbo ir, se escribe con y.',
  hacer: 'El verbo {b} lleva h en todas sus formas: hago, hice, hecho.',
  hacemos: 'El verbo hacer lleva h en todas sus formas: {b}, hago, hecho.',
  vive: '{b}, del verbo vivir, lleva v en las dos sílabas (vi-ve): vivir es una de las tres excepciones de los verbos en -bir (hervir, servir y vivir).',
  estuvo: 'Tuve, estuve y anduve, y las demás formas de ese pasado ({b}, tuviste, anduvieron), se escriben con v.',
  echó: 'El verbo echar no lleva h al principio: echo, {b}, echado. Con h solo va «hecho», el de hacer.',
  echado: 'El verbo echar no lleva h al principio: echo, echó, {b}. Con h solo va «hecho», el de hacer.',
  llevar: 'El verbo {b} se escribe con v en todas sus formas: llevo, llevaba, llevaré.',
  llevo: LLEVAR, lleva: LLEVAR, llevaría: LLEVAR,
  olvidó: OLVIDAR, olvides: OLVIDAR,
  divisible: '{b} es de la familia de dividir, que se escribe con v: di-vi-si-ble.',
  exponente: '{b} se escribe con x, como «exponer»: ex-po-nen-te.',
  porcentaje: 'Las palabras acabadas en -aje se escriben con j: {b}.',
  octavos: 'Las partes acabadas en -avo (octavo, dieciseisavo) se escriben con v: {b}.',
  ir: 'El verbo {b} no lleva h: ir, iba, ido.',
  ido: '{b}, del verbo ir, no lleva h: ir, iba, ido.',
  hasta: '{b}, que marca un límite (hasta mañana), lleva h. «Asta» es el palo de una bandera o el cuerno de un animal.',
  biblioteca: '{b} se escribe con dos b: bi-blio-te-ca. La sílaba «bli» lleva siempre b (en español no existe «vl»).',
  esperaba: 'El pasado de los verbos en -ar acabado en -aba se escribe con b: {b}.',
  llamo: '{b}, del verbo llamar, se escribe con ll, como «llamada».',
  vale: '{b}, del verbo valer, se escribe con v. «Bale» es del verbo balar (lo que hace la oveja).',
  viernes: '{b} se escribe con v. Y, como todos los días de la semana, con minúscula.',
  hora: '{b}, la del reloj, lleva h. «Ora» es del verbo orar, rezar.',
  vienes: '{b} es del verbo venir: con v, como «venir» y «vengo». «Bienes» son las cosas que alguien tiene.',
  vengo: '{b} es del verbo venir: con v, como «venir» y «vienes».',
  probado: '{b} es del verbo probar: con b, como «prueba».',
  sabía: '{b}, del verbo saber, se escribe con b, como «saber» y «sabemos».',
  vi: '{b}, del verbo ver, se escribe con v (veo, vi, visto) y sin tilde: tiene una sola sílaba.',
  íbamos: '{b}, del verbo ir, no lleva h. Lleva tilde porque es esdrújula (í-ba-mos).',
  había: '{b}, del verbo haber, lleva h. Y lleva tilde porque la í va junto a la a sin formar diptongo (ha-bí-a).',
  escribo: 'Los verbos acabados en -bir se escriben con b: escribir, {b}. Solo hervir, servir y vivir llevan v.',
  recibido: 'Los verbos acabados en -bir se escriben con b: recibir, {b}. Solo hervir, servir y vivir llevan v.',
  cuál: '{b} lleva tilde porque pregunta (¿cuál es…?). «Cual», sin tilde, no pregunta (tal cual).',
  dónde: '{b} lleva tilde porque pregunta (¿dónde quedamos?). «Donde», sin tilde, no pregunta (la casa donde vivo).',
  cuánto: '{b} lleva tilde porque pregunta (¿cuánto cuesta?). «Cuanto», sin tilde, no pregunta (cuanto antes).',
  cuándo: '{b} lleva tilde porque pregunta (¿cuándo es?). «Cuando», sin tilde, no pregunta (cuando llegues, avisa).',
  qué: '{b} lleva tilde porque pregunta, también cuando la pregunta va dentro de otra frase (¿me dice qué hay que hacer?).',
  necesito: '{b} se escribe con c (ne-ce-si-to), como «necesidad».',
  explicas: '{b} se escribe con x, como «explicación».',
  fracciones: '{b} lleva dos c, como «fracción»: es de la familia de «fractura» (ct).',
  'por favor': '{b} se escribe separado: «por» + «favor».',
  ahora: '{b} lleva h: viene de «a» + «hora».',
  bajado: '{b} es del verbo bajar, con b, como «bajo».',
  bien: '{b} se escribe con b, como «bienvenido» y «bienestar».',
  revisar: '{b} se escribe con v: es «re» + «visar», de la familia de «ver» y «visión».',
  visto: '{b} es del verbo ver: con v, como «vi» y «ver».',
  elegir: 'Los verbos acabados en -gir se escriben con g: {b} (la excepción es crujir).',
  traeré: 'El futuro de traer conserva la e de «traer»: {b} (tra-e-ré), como «traeremos».',
  sabíamos: '{b}, del verbo saber, se escribe con b, como «saber» y «sabemos». Y lleva tilde porque es esdrújula (sa-bí-a-mos).',
  acabes: '{b} es del verbo acabar, con b, como «acabó».',
};

/**
 * La buena tal como se nombra en la regla: si lleva mayúscula solo porque empieza la frase
 * («¿Hay…», «Por qué…»), en minúscula; los nombres propios (los de SILABAS con mayúscula, Héc-tor)
 * y las fiestas (minuscula-en-festividad), como son.
 */
export function enLaRegla(buena, error) {
  if (error === 'minuscula-en-festividad' || /^\p{Lu}/u.test(SILABAS[buena.toLowerCase()] ?? '')) return buena;
  return buena.replace(/^\p{Lu}/u, c => c.toLocaleLowerCase('es'));
}

/** La explicación de una falta: la buena en negrita y por qué. */
export function reglaDe(buena, error) {
  if (REGLA_ERROR[error]) return negrita(REGLA_ERROR[error], buena);
  if (TILDE_SOLA.includes(error)) return negrita(reglaTilde(buena), buena);
  const clave = buena.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
  const nota = NOTAS[clave];
  if (!nota) throw new Error(`falta la nota de «${buena}» (${error})`);
  return negrita(nota, buena);
}

/** El texto con la buena de cada falta en negrita (las piezas que no cambian, tal cual). */
export const textoBien = item => item.bien.map((p, i) => {
  const f = item.faltas.find(x => x.i === i);
  return f ? `${f.antes}<b>${f.buena}</b>${f.despues}` : p;
}).join(' ');

/** La frase entre comillas, sin su punto final (el punto va detrás de las comillas). */
export const citada = texto => `«${texto.replace(/\.$/, '')}»`;

/** Para escribir detrás de dos puntos: la primera letra en minúscula (las reglas empiezan por la buena o por «El», «Los», «Antes»…). */
export const trasDosPuntos = texto => texto.replace(/^\p{Lu}/u, c => c.toLocaleLowerCase('es'));

/** «mala»: por qué se escribe así (y, si la mala es otra palabra, por qué aquí no vale). */
const porqueFalta = f => `${trasDosPuntos(f.regla)}${f.fuerza ? ` ${f.fuerza}` : ''}`;

/** Un generador para un banco con niveles: { i, nivel } (el nivel del alumno, para la etiqueta). */
export const generadorDe = banco => (rng, sesion, { forzado = null } = {}) => {
  const { item, actual } = elegirDeNivel(rng, banco, sesion, { forzado });
  return { i: banco.indexOf(item), nivel: actual };
};

// --- Ejercicio 1: caza la falta ----------------------------------------------------------------

// Una sola falta por frase, o ninguna (entre el 20 % y el 30 % de cada nivel). Nivel 1, faltas
// gordas de letras y de h; nivel 2, tildes de palabras frecuentes y homófonos que la frase fuerza;
// nivel 3, frases más largas y faltas finas (mayúsculas, hiatos, junto o separado, por qué).
const CRUDO_CAZA = {
  1: [
    'Mañana va a [haver|haber|v-por-b] un simulacro de incendio.',
    'Mi hermana [tanbién|también|n-por-m] juega al baloncesto.',
    'Todos los sábados [hiba|iba|h-de-mas] al parque con mi abuelo.',
    'Lucas no quiere [enpezar|empezar|n-por-m] los deberes todavía.',
    '¿Por qué lo has hecho [ací|así|c-por-s]?',
    'Nuria me ha [echo|hecho|echo-por-hecho|Aquí va detrás de «ha»: es el participio de hacer.] un dibujo precioso.',
    'Mi primo [a|ha|a-por-ha|Aquí va delante de «ganado»: es el verbo haber.] ganado el torneo de ajedrez.',
    'Mañana vamos [ha|a|ha-por-a|Aquí no va delante de ningún participio: es la preposición, vamos a un sitio.] casa de mis abuelos.',
    'Yo [e|he|e-por-he|Aquí va delante de «terminado»: es el verbo haber, no la «e» que une palabras.] terminado ya la redacción.',
    '¿[Ay|Hay|ay-por-hay|Aquí no hay ningún quejido: se pregunta si queda pan.] pan para la cena?',
    'Me [hecho|he|hecho-por-he|Aquí va delante de «quedado»: es «he», del verbo haber; «hecho» es el participio de hacer.] quedado sin batería y no puedo llamarte.',
    'Tienes que [cojer|coger|j-por-g] el autobús de las ocho.',
    'Mi madre y [llo|yo|ll-por-y] fuimos al mercado.',
    'Este verano [boy|voy|b-por-v] a aprender a nadar.',
    'Ayer [hize|hice|z-por-c] una tarta con mi padre.',
    'Mi perro [aveces|a veces|junto-por-separado|Aquí quiere decir «algunas veces»: va separado.] duerme en el sofá.',
    // Sin falta (5 de 21):
    'Mi hermano {ha|va con «hecho» y es del verbo haber.} hecho la cena para todos.',
    'Hay que {echar|el verbo echar no lleva h al principio.} más sal a la sopa.',
    '{Ahí|con h y con tilde, es un lugar.} está la mochila que buscabas.',
    'Voy a {ver|es ir a ver a alguien, visitarlo; no es el verbo haber.} a mi abuela el domingo.',
    'Ya he empezado el libro de aventuras.',
  ],
  2: [
    'El examen de ayer fue muy [dificil|difícil|sin-tilde-llana].',
    'Mañana tenemos un [exámen|examen|tilde-de-mas] muy largo.',
    'Espero que no [halla|haya|halla-por-haya|Aquí va delante de «venido»: es el verbo haber.] venido nadie todavía.',
    'En mi clase [ay|hay|ay-por-hay|Aquí no hay ningún quejido: dice cuántos alumnos nuevos hay.] tres alumnos nuevos.',
    'Quedamos [despues|después|sin-tilde-aguda] de comer.',
    'Me gusta mucho el [lapiz|lápiz|sin-tilde-llana] que me regalaste.',
    'El [ultimo|último|sin-tilde-esdrujula|«Ultimo», sin tilde, es del verbo ultimar; aquí es el que llega el último.] en llegar recoge las sillas.',
    'Mañana es el [dia|día|sin-tilde-hiato] de la excursión.',
    'Mi casa [esta|está|esta-por-esta-con-tilde|Aquí no acompaña a ningún nombre: es el verbo estar.] al lado del instituto.',
    'Mañana lo explicas [tu|tú|sin-tilde-diacritica|Aquí no va delante de ningún nombre: es la persona que lo explica.] en la pizarra.',
    'Quiero [mas|más|sin-tilde-diacritica|Aquí dice cantidad: más macarrones.] macarrones, por favor.',
    'Yo no [se|sé|sin-tilde-diacritica|Aquí es del verbo saber: yo sé.] la respuesta.',
    'Mi abuela vive en un [pais|país|sin-tilde-hiato] muy lejano.',
    'La [musica|música|sin-tilde-esdrujula|«Musica», sin tilde, es del verbo musicar (ponerle música a un texto); aquí es el nombre: la música.] de esta canción me encanta.',
    'El gato duerme en el [sofa|sofá|sin-tilde-aguda].',
    'Mi tío [fué|fue|tilde-en-monosilabo] campeón de natación.',
    'El [arbol|árbol|sin-tilde-llana] del patio ha perdido todas las hojas.',
    // Sin falta (6 de 23):
    'Mi hermana {está|con tilde, es del verbo estar.} en el comedor con sus amigas.',
    '{Esta|sin tilde, acompaña a «mañana».} mañana he visto a Inés en el autobús.',
    '{Tú|con tilde, es la persona.} tienes más paciencia que yo.',
    'Ojalá {haya|es del verbo haber.} plazas libres en la excursión.',
    'El {examen|es llana y acaba en n, así que no lleva tilde.} de mañana es el último del trimestre.',
    'Hay un árbol enorme detrás de la biblioteca.',
  ],
  3: [
    'La excursión será el próximo [Lunes|lunes|mayuscula-en-dia|Aquí no empieza frase ni es un nombre propio.] por la mañana.',
    'Mi cumpleaños es el doce de [Marzo|marzo|mayuscula-en-mes|Aquí no empieza frase ni es un nombre propio.].',
    'Los exámenes empiezan en [Junio|junio|mayuscula-en-mes|Aquí no empieza frase ni es un nombre propio.] y terminan antes de las vacaciones.',
    'Te llamo mañana [sino|si no|sino-por-si-no|Aquí no se contrapone nada: es una condición.] me contestas hoy.',
    'Me gustan todas las frutas, [sobretodo|sobre todo|junto-por-separado|Aquí no se habla de ningún abrigo: quiere decir «especialmente».] las fresas.',
    'No sé [porque|por qué|porque-por-por-que|Aquí no se da la causa: se dice que no se sabe.] se ha enfadado Marta.',
    'Mi hermano pequeño se [rie|ríe|sin-tilde-hiato] de todo.',
    '¿Ya [leiste|leíste|sin-tilde-hiato] el capítulo que nos mandaron?',
    'El [baul|baúl|sin-tilde-hiato] de mi abuela está lleno de fotos antiguas.',
    'La [policia|policía|sin-tilde-hiato] cortó la calle por la carrera popular.',
    'Mañana [alomejor|a lo mejor|junto-por-separado] llueve.',
    'Quedamos el [Sábado|sábado|mayuscula-en-dia|Aquí no empieza frase ni es un nombre propio.] en la puerta del cine.',
    'Volvemos a clase el siete de [Enero|enero|mayuscula-en-mes|Aquí no empieza frase ni es un nombre propio.].',
    'Los [murcielagos|murciélagos|sin-tilde-esdrujula] duermen colgados del techo de la cueva.',
    // Sin falta (5 de 19):
    'No sé {por qué|va separado y con tilde porque se habla de una causa que no se sabe.} Marta ha llegado tan tarde.',
    'El {lunes|los días de la semana van con minúscula.} hay reunión de padres a las seis.',
    'Mi abuelo se {ríe|lleva tilde por el hiato (rí-e).} mucho con las películas antiguas.',
    'No vino Andrés, {sino|va junto porque contrapone: no vino él, sino ella.} su hermana mayor.',
    '{A|«a lo mejor» va en tres palabras.} lo mejor vamos al museo el sábado por la tarde.',
  ],
};

export const CAZA = [1, 2, 3].flatMap(nivel => CRUDO_CAZA[nivel].map(texto => ({ nivel, ...leerTexto(texto) })));

export const generarCaza = generadorDe(CAZA);

/** La explicación tras contestar: qué falta había (o que no había ninguna) y la frase bien escrita. */
export function explicacionCaza(item) {
  const [f] = item.faltas;
  if (!f) return `<p>Esta frase no tiene ninguna falta.${item.trampas.map(t => ` Fíjate en «${t.palabra}»: ${t.nota}`).join('')}</p>`;
  return `<p>«${f.mala}» está mal escrita: ${porqueFalta(f)}</p><p>Bien escrita: ${citada(textoBien(item))}.</p>`;
}

/** `idError`: la falta que no se ha visto, o que se ha marcado una palabra bien escrita. */
export const idErrorCaza = item => item.faltas[0]?.error ?? 'marca-palabra-bien';

/** «No lo sé»: qué mirar, y la solución. */
export function ayudaCaza(item) {
  const [f] = item.faltas;
  return `<p>Lee la frase despacio, palabra por palabra: fíjate en las h, en la b y la v, en las tildes y en las palabras que suenan igual. Puede que no haya ninguna falta.</p>
  <p>${f ? `La falta es «${f.mala}»: ${porqueFalta(f)}` : 'Esta frase está bien escrita.'}</p>
  <p>La respuesta es <b>${f ? f.mala : 'Ninguna'}</b>${f ? `, que se escribe <b>${f.buena}</b>` : ''}.</p>`;
}

// --- Ejercicio 2: escríbela bien -----------------------------------------------------------------

// La palabra marcada nunca va al principio. Nivel 1, palabras muy frecuentes; nivel 2, tildes;
// nivel 3, el vocabulario de Matemáticas del curso. `validas`: otra forma que también se acepta.
const CRUDO_ESCRIBE = {
  1: [
    ['Mañana va a [aver|haber|sin-h] un examen sorpresa.'],
    ['Voy [haber|a ver|haber-por-a-ver|Aquí se trata de mirar si está el estuche: «a» + «ver».] si encuentro mi estuche.'],
    ['Mi primo [tanbien|también|n-por-m] viene a la excursión.'],
    ['Todos los veranos [hiba|iba|h-de-mas] a la playa con mis tíos.'],
    ['Estaba [llendo|yendo|ll-por-y] al instituto cuando empezó a llover.'],
    ['Tenemos que [enpezar|empezar|n-por-m] el trabajo esta semana.'],
    ['Se dobla [ací|así|c-por-s] y luego se recorta.'],
    ['Mi madre va a [acer|hacer|sin-h] croquetas para cenar.'],
    ['¿Has [echo|hecho|echo-por-hecho|Aquí va detrás de «has»: es el participio de hacer.] ya los ejercicios de la página diez?'],
    ['En el patio [ai|hay|ai-por-hay] un balón pinchado.'],
    ['Ayer [hize|hice|z-por-c] los deberes en la biblioteca.'],
    ['Siempre [boy|voy|b-por-v] andando al instituto.'],
    ['Mi hermano [bibe|vive|b-por-v] en Cartagena.'],
    ['La película [estubo|estuvo|b-por-v] muy bien.'],
    ['Ya [e|he|e-por-he|Aquí va delante de «terminado»: es el verbo haber.] terminado la redacción.'],
    ['Mi abuelo me [a|ha|a-por-ha|Aquí va delante de «regalado»: es el verbo haber.] regalado un reloj.'],
    ['El perro se [hechó|echó|h-de-mas] a dormir en la alfombra.'],
    ['¿Me ayudas a [cojer|coger|j-por-g] las cajas?'],
    ['Hay que [llebar|llevar|b-por-v] ropa de deporte el jueves.'],
  ],
  2: [
    ['Las [matematicas|matemáticas|sin-tilde-esdrujula] nos ayudan a resolver problemas de la vida diaria.', ['Matemáticas']],
    ['Este problema es muy [dificil|difícil|sin-tilde-llana].'],
    ['Nos vemos [despues|después|sin-tilde-aguda] del recreo.'],
    ['Se me ha roto la punta del [lapiz|lápiz|sin-tilde-llana].'],
    ['La pregunta tres era muy [facil|fácil|sin-tilde-llana].'],
    ['Pedro fue el [ultimo|último|sin-tilde-esdrujula|«Ultimo», sin tilde, es del verbo ultimar; aquí es el que sale el último.] en salir de clase.'],
    ['Escribe el [numero|número|sin-tilde-esdrujula|«Numero», sin tilde, es del verbo numerar; aquí es el número de la clase.] de tu clase en la portada.'],
    ['Mi hermana [tambien|también|sin-tilde-aguda] sabe nadar.'],
    ['Hoy es el [dia|día|sin-tilde-hiato] más caluroso del año.'],
    ['Mañana tenemos un [exámen|examen|tilde-de-mas] de repaso.'],
    ['Nos sentamos en el [jardin|jardín|sin-tilde-aguda] a merendar.'],
    ['Le regalaron un [movil|móvil|sin-tilde-llana] por su cumpleaños.'],
    ['El [telefono|teléfono|sin-tilde-esdrujula] no para de sonar.'],
    ['Tu respuesta es la [unica|única|sin-tilde-esdrujula] correcta.'],
    ['Perdimos el [autobus|autobús|sin-tilde-aguda] por un minuto.'],
    ['Hoy [estan|están|sin-tilde-aguda] todos los alumnos en el patio.'],
    ['El [cesped|césped|sin-tilde-llana] del campo está mojado.'],
    ['Mi abuela [tenia|tenía|sin-tilde-hiato|«Tenia», sin tilde, es un gusano; aquí es del verbo tener.] una tienda de ropa.'],
    ['Ayer [envie|envié|sin-tilde-aguda] el trabajo por correo.'],
  ],
  3: [
    ['El 12 es [multiplo|múltiplo|sin-tilde-esdrujula] de 4.'],
    ['El 15 es [dibisible|divisible|b-por-v] entre 3.'],
    ['En 2³ el [esponente|exponente|s-por-x] es 3.'],
    ['La [raiz|raíz|sin-tilde-hiato] cuadrada de 49 es 7.'],
    ['Redondea el resultado a la [decima|décima|sin-tilde-esdrujula|«Decima», sin tilde, es del verbo decimar; aquí es la décima, cada una de las diez partes de una unidad.].'],
    ['Calcula el [perimetro|perímetro|sin-tilde-esdrujula] del rectángulo.'],
    ['Mezcla la pintura en la [proporcion|proporción|sin-tilde-aguda] que dice el bote.'],
    ['El [porcentage|porcentaje|g-por-j] de aprobados ha subido este año.'],
    ['Primero se resuelve lo que hay dentro del [parentesis|paréntesis|sin-tilde-esdrujula].'],
    ['Un triángulo [isosceles|isósceles|sin-tilde-esdrujula] tiene dos lados iguales.'],
    ['Simplifica la [fraccion|fracción|sin-tilde-aguda] hasta que sea irreducible.'],
    ['El [maximo|máximo|sin-tilde-esdrujula] común divisor de 8 y 12 es 4.'],
    ['El [minimo|mínimo|sin-tilde-esdrujula] común múltiplo de 4 y 6 es 12.'],
    ['Mide el [angulo|ángulo|sin-tilde-esdrujula] con el transportador.'],
    ['Dibuja un [poligono|polígono|sin-tilde-esdrujula] de seis lados.'],
    ['Resuelve la [ecuacion|ecuación|sin-tilde-aguda] de la pizarra.'],
    ['Marca el [vertice|vértice|sin-tilde-esdrujula] del ángulo.'],
    ['Divide la pizza en [octabos|octavos|b-por-v].'],
    ['Calcula el [area|área|sin-tilde-esdrujula] del cuadrado.'],
  ],
};

export const ESCRIBE = [1, 2, 3].flatMap(nivel => CRUDO_ESCRIBE[nivel].map(([texto, validas = []]) => {
  const { palabras, faltas } = leerTexto(texto);
  if (faltas.length !== 1) throw new Error(`«${texto}»: una sola palabra marcada`);
  const [f] = faltas;
  const juntar = trozo => trozo.join(' ');
  return {
    nivel,
    antes: `${juntar(palabras.slice(0, f.i))}${f.i ? ' ' : ''}${f.antes}`,
    mala: f.mala,
    despues: `${f.despues}${f.i < palabras.length - 1 ? ' ' : ''}${juntar(palabras.slice(f.i + 1))}`,
    buena: f.buena,
    validas,
    error: f.error,
    ...(f.fuerza ? { fuerza: f.fuerza } : {}),
    regla: f.regla,
  };
}));

export const generarEscribe = generadorDe(ESCRIBE);

export const explicacionEscribe = item => `«${item.mala}» está mal escrita: ${porqueFalta(item)}`;
export const idErrorEscribe = item => item.error;

export const fraseEscribe = (item, palabra = item.buena) => `${item.antes}${palabra}${item.despues}`;

export const ayudaEscribe = item => `<p>Mira qué falla en la palabra marcada: una letra (h, b o v, g o j, ll o y…), una tilde o una mayúscula.</p>
  <p>${explicacionEscribe(item)}</p><p>Bien escrita: ${citada(fraseEscribe(item, `<b>${item.buena}</b>`))}. La respuesta es <b>${item.buena}</b>.</p>`;

// --- Ejercicio 3: pon las comas y los puntos ------------------------------------------------------

/** Para qué es cada signo: el nombre que sale en la explicación y el `idError` si falta. */
export const USOS = {
  vocativo: { error: 'vocativo-sin-coma', nombre: 'vocativo' },
  enumeracion: { error: 'sin-coma-enumeracion', nombre: 'enumeración' },
  inciso: { error: 'sin-coma-inciso', nombre: 'inciso' },
  conector: { error: 'sin-coma-conector', nombre: 'conector' },
  pero: { error: 'sin-coma-pero', nombre: 'pero' },
  punto: { error: 'falta-punto', nombre: 'punto' },
  ninguna: { error: null, nombre: 'ninguna' },
};

// [usos, texto bien puntuado, regla, tipo si no falta ninguno]. Todas las comas (o los puntos de
// en medio) del texto son las que hay que poner. `usos`: uno para todo el ítem, o uno por signo.
const CRUDO_PUNTUA = {
  1: [
    ['vocativo', 'Marta, ¿me prestas tu regla?', 'Marta es a quien se habla (vocativo): se separa con una coma.'],
    ['vocativo', 'Date prisa, Pablo, que llegamos tarde.', 'Pablo es a quien se habla (vocativo) y va en medio de la frase: lleva una coma delante y otra detrás.'],
    ['enumeracion', 'Necesito lápices, gomas y una regla nueva.', 'En una enumeración, las cosas se separan con comas, menos las dos últimas, que van unidas por «y» sin coma.'],
    ['enumeracion', 'Mi hermano colecciona cromos, chapas y piedras.', 'En una enumeración, las cosas se separan con comas, menos las dos últimas, que van unidas por «y» sin coma.'],
    ['enumeracion', 'Hemos comprado pan, leche, huevos y fruta.', 'Son cuatro cosas: pan, leche, huevos y fruta. Se separan con comas, menos las dos últimas, que van unidas por «y».'],
    ['vocativo', 'Lucía, has dejado la ventana abierta.', 'Lucía es a quien se habla (vocativo): se separa con una coma.'],
    ['vocativo', '¿Vienes al parque, Álvaro?', 'Álvaro es a quien se habla (vocativo) y va al final: lleva una coma delante.'],
    ['enumeracion', 'Mis colores favoritos son el rojo, el verde y el azul.', 'Son tres colores: el rojo, el verde y el azul. Se separan con comas, menos los dos últimos, que van unidos por «y».'],
    ['vocativo', 'Profe, ¿cuándo es el examen?', 'Profe es a quien se habla (vocativo): se separa con una coma. Es la coma que más falta en los correos.'],
    ['vocativo', 'Sergio, ¿qué tal el fin de semana?', 'Sergio es a quien se habla (vocativo): se separa con una coma.'],
    ['vocativo', 'Mamá, ¿has visto mis zapatillas?', 'Mamá es a quien se habla (vocativo): se separa con una coma.'],
    ['vocativo', 'Gracias, abuela, por el regalo.', 'La abuela es a quien se habla (vocativo) y va en medio de la frase: lleva una coma delante y otra detrás.'],
    ['enumeracion', 'Ana, Pedro y Luis han ganado el concurso.', 'Son tres personas: Ana, Pedro y Luis. Se separan con comas, menos las dos últimas, que van unidas por «y».'],
    ['vocativo', 'Te has dejado el abrigo, Irene.', 'Irene es a quien se habla (vocativo) y va al final: lleva una coma delante.'],
    ['enumeracion', 'El gato come, duerme y juega todo el día.', 'Son tres cosas que hace el gato: come, duerme y juega. Se separan con comas, menos las dos últimas, que van unidas por «y».'],
  ],
  2: [
    ['inciso', 'Mi perro, un labrador de cuatro años, se llama Trueno.', '«Un labrador de cuatro años» explica quién es mi perro: es un inciso y va entre dos comas.'],
    ['inciso', 'El Segura, el río de Murcia, pasa por Orihuela.', '«El río de Murcia» explica qué es el Segura: es un inciso y va entre dos comas.'],
    ['inciso', 'Nuestro instituto, el más antiguo del pueblo, cumple cincuenta años.', '«El más antiguo del pueblo» explica cómo es nuestro instituto: es un inciso y va entre dos comas.'],
    ['inciso', 'El triángulo, un polígono de tres lados, tiene tres ángulos.', '«Un polígono de tres lados» explica qué es el triángulo: es un inciso y va entre dos comas.'],
    ['inciso', 'Madrid, la capital de España, tiene más de tres millones de habitantes.', '«La capital de España» explica qué es Madrid: es un inciso y va entre dos comas.'],
    ['conector', 'Mi hermana tiene doce años, es decir, uno más que yo.', '«Es decir» explica lo anterior: va entre dos comas.'],
    ['conector', 'El 13 es primo, es decir, solo es divisible entre 1 y entre 13.', '«Es decir» explica lo anterior: va entre dos comas.'],
    ['conector', 'Un hexágono tiene seis lados, es decir, dos más que un cuadrado.', '«Es decir» explica lo anterior: va entre dos comas.'],
    ['pero', 'Quería ir al cine, pero no me dejaron.', 'Delante de «pero», cuando une dos frases, va coma.'],
    ['pero', 'Estudié mucho, pero el examen me salió regular.', 'Delante de «pero», cuando une dos frases, va coma.'],
    ['pero', 'El examen era largo, pero me dio tiempo a terminarlo.', 'Delante de «pero», cuando une dos frases, va coma.'],
    ['ninguna', 'Los alumnos de primero van de excursión el viernes.', 'No falta ninguna coma: «los alumnos de primero» es el sujeto, y entre el sujeto y el verbo no va coma.', ','],
    ['ninguna', 'El chico de la camiseta azul es mi primo.', 'No falta ninguna coma: «el chico de la camiseta azul» es el sujeto, y entre el sujeto y el verbo no va coma, aunque el sujeto sea largo.', ','],
    ['ninguna', 'Todos los números pares son divisibles entre 2.', 'No falta ninguna coma: «todos los números pares» es el sujeto, y entre el sujeto y el verbo no va coma.', ','],
    ['ninguna', 'La hermana de mi mejor amiga canta en un coro.', 'No falta ninguna coma: «la hermana de mi mejor amiga» es el sujeto, y entre el sujeto y el verbo no va coma, aunque el sujeto sea largo.', ','],
    ['ninguna', 'Los perros del vecino ladran toda la noche.', 'No falta ninguna coma: «los perros del vecino» es el sujeto, y entre el sujeto y el verbo no va coma.', ','],
  ],
  3: [
    ['punto', 'El examen es el jueves. Tenemos que repasar los temas tres y cuatro.', 'Son dos frases: la primera dice cuándo es el examen y la segunda, qué hay que repasar. Entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['punto', 'Mi perro se llama Rayo. Le encanta correr por el campo.', 'Son dos frases: la primera dice cómo se llama el perro y la segunda, qué le gusta. Entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['punto', 'En la biblioteca hay doce ordenadores. Los alumnos los usan en los recreos.', 'Son dos frases: la primera dice qué hay en la biblioteca y la segunda, quién los usa. Entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['punto', 'Ayer llovió mucho. Mi hermano y yo hicimos un puzle de mil piezas.', 'Son dos frases: la primera habla del tiempo y la segunda, de lo que hicimos. Entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['punto', 'Nuestro instituto tiene un huerto. Cada clase cuida una parte. Nosotros hemos plantado lechugas.', 'Son tres frases, cada una con su idea: cada una acaba en punto, y la siguiente empieza con mayúscula.'],
    ['punto', 'El autobús de la excursión sale a las ocho. Hay que estar en la puerta a las siete y media.', 'Son dos frases: la primera dice cuándo sale el autobús y la segunda, cuándo hay que estar. Entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['punto', 'Mi abuelo nació en un pueblo de Albacete. Allí aprendió a hacer quesos.', 'Son dos frases: entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['punto', 'El viernes hay festival de fin de trimestre. Mi clase va a cantar dos canciones.', 'Son dos frases: la primera dice qué hay el viernes y la segunda, qué hará mi clase. Entre las dos va un punto, y la segunda empieza con mayúscula.'],
    ['ninguna', 'Mi prima Laura vive en un piso muy grande cerca del puerto.', 'No falta ningún punto: es una sola frase, con un solo verbo (vive).', '.'],
    ['ninguna', 'Los alumnos que lleguen tarde no podrán entrar hasta el segundo recreo.', 'No falta ningún punto: es una sola frase. «Que lleguen tarde» dice de qué alumnos se habla.', '.'],
    ['ninguna', 'Esta tarde voy con mi padre a comprar unas zapatillas de deporte.', 'No falta ningún punto: es una sola frase, con un solo verbo principal (voy).', '.'],
    [['vocativo', 'enumeracion'], 'Carlos, tienes que traer los platos, los vasos y las servilletas.', 'Carlos es a quien se habla (vocativo): va seguido de coma. Y en la enumeración, los platos, los vasos y las servilletas se separan con comas, menos los dos últimos, unidos por «y».'],
    [['inciso', 'inciso', 'pero'], 'Mi perra, una galga muy tranquila, duerme mucho, pero corre como nadie.', '«Una galga muy tranquila» explica cómo es mi perra: es un inciso y va entre dos comas. Y delante de «pero», cuando une dos frases, va coma.'],
    [['vocativo', 'pero'], 'Mamá, he terminado los deberes, pero no encuentro el estuche.', 'Mamá es a quien se habla (vocativo): va seguido de coma. Y delante de «pero», cuando une dos frases, va coma.'],
    [['enumeracion', 'pero'], 'He traído la regla, el compás y la escuadra, pero me falta el transportador.', 'En la enumeración, la regla, el compás y la escuadra se separan con comas, menos los dos últimos, unidos por «y». Y delante de «pero», cuando une dos frases, va coma.'],
    [['vocativo', 'enumeracion'], 'Javier, el 12 es divisible entre 2, entre 3 y entre 4.', 'Javier es a quien se habla (vocativo): va seguido de coma. Y en la enumeración, «entre 2, entre 3 y entre 4» se separan con comas, menos los dos últimos, unidos por «y».'],
    [['vocativo', 'enumeracion'], 'Elena, has olvidado el cuaderno, el libro y la calculadora.', 'Elena es a quien se habla (vocativo): va seguida de coma. Y en la enumeración, el cuaderno, el libro y la calculadora se separan con comas, menos los dos últimos, unidos por «y».'],
    ['ninguna', 'El hermano mayor de mi mejor amigo juega en un equipo de baloncesto.', 'No falta ninguna coma: «el hermano mayor de mi mejor amigo» es el sujeto, y entre el sujeto y el verbo no va coma, aunque el sujeto sea largo.', ','],
    ['ninguna', 'Los alumnos que terminen pronto pueden empezar los ejercicios de repaso.', 'No falta ninguna coma: «los alumnos que terminen pronto» es el sujeto (dice qué alumnos pueden empezar), y entre el sujeto y el verbo no va coma.', ','],
  ],
};

/** La primera letra en minúscula (lo que sale detrás de un punto que hay que poner). */
const minuscula = palabra => palabra.replace(/^([^\p{L}]*)(\p{L})/u, (_, s, l) => s + l.toLocaleLowerCase('es'));

/**
 * Un texto bien puntuado → { palabras, signos, tipo, usos }: sin sus comas (o sin los puntos de
 * en medio, y entonces la palabra de detrás en minúscula). `usos`: uno para todos los signos, o
 * una lista con uno por signo, en orden. Si no falta ninguno, `tipo` dice cuál se pregunta.
 */
export function leerPuntuado(texto, usos, tipoDado) {
  const piezas = texto.split(' ');
  const tipo = tipoDado ?? (piezas.slice(0, -1).some(p => p.endsWith('.')) ? '.' : ',');
  const palabras = [], signos = {};
  piezas.forEach((p, i) => {
    if (tipoDado === undefined && i < piezas.length - 1 && p.endsWith(tipo)) {
      signos[i] = tipo;
      palabras.push(p.slice(0, -1));
    } else palabras.push(p);
  });
  const indices = Object.keys(signos).map(Number);
  if (tipo === '.') for (const i of indices) palabras[i + 1] = minuscula(palabras[i + 1]);
  const lista = Array.isArray(usos) ? usos : indices.map(() => usos);
  if (lista.length !== indices.length) throw new Error(`«${texto}»: ${indices.length} signos y ${lista.length} usos`);
  return { palabras, signos, tipo, usos: lista };
}

export const PUNTUA = [1, 2, 3].flatMap(nivel => CRUDO_PUNTUA[nivel].map(([usos, texto, regla, tipo]) => ({
  nivel, texto, regla, ...leerPuntuado(texto, usos, tipo),
})));

export const generarPuntua = generadorDe(PUNTUA);

/** El texto con los signos puestos y en negrita (y la mayúscula de detrás de cada punto). */
export function textoPuntuado(item) {
  return item.palabras.map((p, i) => {
    const antes = item.tipo === '.' && (i - 1) in item.signos ? conMayuscula(p) : p;
    return i in item.signos ? `${antes}<b>${item.signos[i]}</b>` : antes;
  }).join(' ');
}

export function explicacionPuntua(item) {
  const sin = !Object.keys(item.signos).length;
  return `<p>${sin ? 'Así está bien' : 'Así'}: ${citada(textoPuntuado(item))}.</p><p>${item.regla}</p>`;
}

/** `idError`: el uso del primer signo que falta; si no falta ninguno, que sobra alguno. */
export function idErrorPuntua(item, marcados) {
  const { faltan } = compararSignos(marcados, item.signos, item.tipo);
  if (faltan.length) {
    const k = Object.keys(item.signos).map(Number).indexOf(faltan[0]);
    return USOS[item.usos[k]].error;
  }
  return item.tipo === '.' ? 'punto-de-mas' : 'coma-de-mas';
}

export const ayudaPuntua = item => `<p>Lee la frase en voz alta y fíjate en a quién se habla, en las enumeraciones, en los incisos que explican algo y en dónde acaba cada idea. Entre el sujeto y el verbo nunca va una sola coma.</p>
  <p>${item.regla}</p><p>La respuesta es: ${citada(textoPuntuado(item))}.</p>`;

// --- Ejercicio 4: el mensaje ---------------------------------------------------------------------

// Mensajes de dos o cuatro líneas a un profesor o a un compañero, con 3 faltas (nivel 1), 4
// (nivel 2) o 5 (nivel 3); en el 3, además, una palabra bien escrita que parece falta ({…}).
// Solo faltas de palabras: la puntuación y los ¿ ¡ están bien. Nada de abreviaturas de chat
// («xq», «tb»): eso es de ortografia-puntuacion, ejercicio 4.
const CRUDO_MENSAJES = {
  1: [
    ['Hola, Marta:', 'Mañana no [boy|voy|b-por-v] a clase porque tengo que [hir|ir|h-de-mas] al médico.', '¿Me mandas luego una foto de los deberes? [Asta|Hasta|sin-h|Aquí marca un límite de tiempo: hasta el jueves.] el jueves.'],
    ['Profe, ¿[ay|hay|ay-por-hay|Aquí no hay ningún quejido: se pregunta si hace falta traer el libro.] que traer el libro mañana?', 'Creo que me lo [e|he|e-por-he|Aquí va delante de «dejado»: es el verbo haber.] dejado en el instituto.', 'Mañana lo busco en la [vivlioteca|biblioteca|v-por-b].'],
    ['Hola, Leo:', '¿Vienes al parque esta tarde? [Llo|Yo|ll-por-y] llevo el balón.', 'Mi hermano [tanbién|también|n-por-m] viene. Ayer te [esperava|esperaba|v-por-b] y no viniste.'],
    ['Profe, ayer no pude [acer|hacer|sin-h] la ficha.', 'Se me [olbidó|olvidó|b-por-v] en casa de mi abuela.', 'Mañana se la [llebo|llevo|b-por-v] sin falta.'],
    ['Hola, Sara:', '¿Qué [ai|hay|ai-por-hay] que estudiar para el examen?', 'Me [a|ha|a-por-ha|Aquí va delante de «dicho»: es el verbo haber.] dicho Nico que entra el tema cuatro. Luego te [yamo|llamo|y-por-ll].'],
    ['Hola, Iván:', 'Mañana [ba|va|b-por-v] a llover mucho.', 'Mejor quedamos en tu casa y [acemos|hacemos|sin-h] el trabajo. ¿Te [bale|vale|b-por-v|Aquí es del verbo valer: ¿te parece bien?]?'],
    ['Profe, ¿el examen es el [biernes|viernes|b-por-v]?', 'Mi compañera dice que es el lunes [i|y|i-por-y|Aquí une dos frases: es la conjunción.] yo creo que no.', 'Perdone por la [ora|hora|sin-h|Aquí es la hora del reloj: es tarde para escribir.].'],
    ['Hola, Andrea:', '¿[Bienes|Vienes|b-por-v|Aquí es del verbo venir: ¿vienes mañana?] mañana a la biblioteca?', 'Mi madre nos [yeva|lleva|y-por-ll] en coche. No te [olbides|olvides|b-por-v] del carné.'], // tarea 290: «olvidarse de» (antes, «No te olvides el carné»)
    ['Profe, no [e|he|e-por-he|Aquí va delante de «podido»: es el verbo haber.] podido entrar en la aplicación.', 'Me sale un mensaje de error [i|y|i-por-y|Aquí une dos frases: es la conjunción.] se cierra.', 'Lo he [provado|probado|v-por-b] muchas veces.'],
    ['Hola, Hugo:', '¿Has [echo|hecho|echo-por-hecho|Aquí va detrás de «has»: es el participio de hacer.] ya el trabajo de la planta?', 'Yo [lla|ya|ll-por-y] he empezado el mío. Me [a|ha|a-por-ha|Aquí va delante de «quedado»: es el verbo haber.] quedado muy bonito.'],
    ['Profe, mañana no [bengo|vengo|b-por-v] porque tengo un torneo.', 'Mi padre le [a|ha|a-por-ha|Aquí va delante de «mandado»: es el verbo haber.] mandado un correo.', 'Creía que usted ya lo [savía|sabía|v-por-b].'],
    ['Hola, Nerea:', 'Ayer te [bi|vi|b-por-v] en el cine con tu prima.', 'Mi hermano y yo [hibamos|íbamos|h-de-mas] a entrar, pero no [abía|había|sin-h] entradas.'],
  ],
  2: [
    ['Profe, el ejercicio 5 es muy [dificil|difícil|sin-tilde-llana].', 'No [se|sé|sin-tilde-diacritica|Aquí es del verbo saber: no sé.] cómo empezarlo. ¿Lo podemos ver mañana [despues|después|sin-tilde-aguda] del recreo?', '[Tambien|También|sin-tilde-aguda] tengo dudas en el 6.'],
    ['Hola, Álex:', '¿Sabes si mañana [ay|hay|ay-por-hay|Aquí no hay ningún quejido: se pregunta si habrá examen.] [exámen|examen|tilde-de-mas]?', 'Yo no lo [tenia|tenía|sin-tilde-hiato|«Tenia», sin tilde, es un gusano; aquí es del verbo tener.] apuntado y mi madre dice que [esta|está|esta-por-esta-con-tilde|Aquí no acompaña a ningún nombre: es el verbo estar.] en la agenda.'],
    ['Profe, le [escrivo|escribo|v-por-b] por el trabajo de [geometria|geometría|sin-tilde-hiato].', '¿Hay que entregarlo el [miercoles|miércoles|sin-tilde-esdrujula] o el jueves?', 'Mi grupo [todavia|todavía|sin-tilde-hiato] no lo ha terminado.'],
    ['Hola, Paula:', 'El sábado es el cumpleaños de Irene. ¿Le compramos algo entre todos?', 'Yo [pondria|pondría|sin-tilde-hiato] cinco euros para un [album|álbum|sin-tilde-llana] de fotos.', 'Contéstame [despues|después|sin-tilde-aguda] del entrenamiento [i|y|i-por-y|Aquí une dos frases: es la conjunción.] lo hablamos.'],
    ['Profe, ¿[cual|cuál|sin-tilde-interrogativo|Aquí pregunta: ¿cuál es la página?] es la página de los ejercicios?', 'No la [apunte|apunté|sin-tilde-aguda|«Apunte», sin tilde, es una nota o del verbo apuntar en presente; aquí es pasado: ayer la apunté.] porque [sali|salí|sin-tilde-aguda] antes de clase.', '[Perdon|Perdón|sin-tilde-aguda] por las molestias.'],
    ['Hola, Dani:', 'Me [deje|dejé|sin-tilde-aguda|«Deje», sin tilde, es otro tiempo del verbo; aquí es pasado: me lo dejé ayer.] el estuche en tu mochila.', '¿Me lo traes mañana? Lo [nesesito|necesito|s-por-c] para el [exámen|examen|tilde-de-mas].', '[Esta|Está|esta-por-esta-con-tilde|Aquí no acompaña a ningún nombre: es el verbo estar.] en el bolsillo pequeño.'],
    ['Profe, hoy no [podre|podré|sin-tilde-aguda|«Podre», sin tilde, es la parte podrida de algo; aquí es el futuro de poder.] ir a clase porque estoy en el [medico|médico|sin-tilde-esdrujula|«Medico», sin tilde, es del verbo medicar; aquí es el doctor.].', 'Mi madre le [mandara|mandará|sin-tilde-aguda|«Mandara», sin tilde, es otro tiempo del verbo; aquí es futuro: le mandará.] un correo.', '¿Me dice [que|qué|sin-tilde-interrogativo|Aquí pregunta qué hay que hacer, aunque la pregunta vaya dentro de la frase.] hay que hacer para mañana?'],
    ['Hola, Carla:', '¿Vamos el [sabado|sábado|sin-tilde-esdrujula] a la piscina?', '[Tu|Tú|sin-tilde-diacritica|Aquí no va delante de ningún nombre: es la persona que trae la crema.] traes la crema [i|y|i-por-y|Aquí une dos frases: es la conjunción.] yo las toallas.', 'Dicen que va a hacer [muchisimo|muchísimo|sin-tilde-esdrujula] calor.'],
    ['Profe, no entiendo el [ultimo|último|sin-tilde-esdrujula|«Ultimo», sin tilde, es del verbo ultimar; aquí es el problema que va al final.] problema de la ficha.', '¿Hay que calcular el [area|área|sin-tilde-esdrujula] o el [perimetro|perímetro|sin-tilde-esdrujula]?', 'No me [salia|salía|sin-tilde-hiato] ninguna de las dos cosas.'],
    ['Hola, Mario:', '¿[Donde|Dónde|sin-tilde-interrogativo|Aquí pregunta: ¿dónde quedamos?] quedamos mañana para el trabajo?', 'En mi casa no [ay|hay|ay-por-hay|Aquí no hay ningún quejido: dice que no queda sitio.] sitio. Mi [habitacion|habitación|sin-tilde-aguda] es muy pequeña.', '[Llevare|Llevaré|sin-tilde-aguda|«Llevare», sin tilde, es una forma antigua del verbo; aquí es el futuro: yo llevaré.] mi portátil a la biblioteca.'],
    ['Profe, el jueves tengo un campeonato de [natacion|natación|sin-tilde-aguda].', '¿Puedo hacer el examen otro [dia|día|sin-tilde-hiato]?', 'Mi entrenador me [a|ha|a-por-ha|Aquí va delante de «dado»: es el verbo haber.] dado un papel para usted. Se lo [enseñare|enseñaré|sin-tilde-aguda|«Enseñare», sin tilde, es una forma antigua del verbo; aquí es el futuro: se lo enseñaré.] mañana.'],
    ['Hola, Eva:', '¿Me [esplicas|explicas|s-por-x] el ejercicio de las [fraciones|fracciones|c-por-cc]?', 'Lo he intentado tres veces [i|y|i-por-y|Aquí une dos frases: es la conjunción.] no me sale.', '[Porfavor|Por favor|junto-por-separado], contéstame pronto.'],
  ],
  3: [
    ['Hola, profe:', 'Le escribo {porque|junto, da la causa.} no [se|sé|sin-tilde-diacritica|Aquí es del verbo saber: no sé.] si el trabajo es para el [Lunes|lunes|mayuscula-en-dia|Aquí no empieza frase ni es un nombre propio.].', 'En la agenda lo [apunte|apunté|sin-tilde-aguda|«Apunte», sin tilde, es una nota o otro tiempo del verbo; aquí es pasado: lo apunté.] mal y [aora|ahora|sin-h] tengo dudas.', '{Esta|sin tilde, acompaña a «tarde».} tarde lo termino [segun|según|sin-tilde-aguda] lo que me diga.'],
    ['Hola, Bea:', '¿[Porque|Por qué|porque-por-por-que|Aquí se pregunta la causa: ¿por qué no viniste?] no viniste ayer al entrenamiento?', 'El entrenador [esta|está|esta-por-esta-con-tilde|Aquí no acompaña a ningún nombre: es el verbo estar.] enfadado {porque|junto, da la causa.} faltaron tres.', 'El [Sábado|sábado|mayuscula-en-dia|Aquí no empieza frase ni es un nombre propio.] jugamos en Molina. [Sino|Si no|sino-por-si-no|Aquí no se contrapone nada: es una condición.] vienes, no te [convocara|convocará|sin-tilde-aguda|«Convocara», sin tilde, es otro tiempo del verbo; aquí es futuro: no te convocará.].'],
    ['Profe, ayer {vi|no lleva tilde, porque tiene una sola sílaba.} la nota del examen en la aplicación.', 'No entiendo [porque|por qué|porque-por-por-que|Aquí no se da la causa: se dice que no se entiende la causa.] me ha [vajado|bajado|v-por-b] tanto.', 'Yo [creia|creía|sin-tilde-hiato] que el ejercicio tres estaba [vien|bien|v-por-b]. ¿Lo podemos [rebisar|revisar|b-por-v] mañana?'],
    ['Hola, Laura:', 'El [miercoles|miércoles|sin-tilde-esdrujula] es el cumpleaños de [Hector|Héctor|sin-tilde-llana].', 'Hemos pensado regalarle un [balon|balón|sin-tilde-aguda] de baloncesto. ¿[Cuanto|Cuánto|sin-tilde-interrogativo|Aquí pregunta una cantidad: ¿cuánto ponemos?] ponemos cada uno?', '{Solo|no lleva tilde.} falta [elejir|elegir|j-por-g] el color.'],
    ['Profe, ¿va a [aber|haber|sin-h] examen de recuperación?', 'Me [gustaria|gustaría|sin-tilde-hiato] subir la nota del [Trimestre|trimestre|mayuscula-en-nombre-comun|Aquí no empieza frase ni es un nombre propio.].', 'Ya {he|con h, va con «echado».} [hechado|echado|h-de-mas] la ficha en su bandeja. ¿[Cuando|Cuándo|sin-tilde-interrogativo|Aquí pregunta: ¿cuándo sabremos?] sabremos las notas?'],
    ['Hola, Rubén:', '¿Sabes [que|qué|sin-tilde-interrogativo|Aquí pregunta qué páginas entran, aunque la pregunta vaya dentro de la frase.] [paginas|páginas|sin-tilde-esdrujula|«Paginas», sin tilde, es del verbo paginar; aquí son las hojas del libro.] entran en el examen?', 'Yo [tenia|tenía|sin-tilde-hiato|«Tenia», sin tilde, es un gusano; aquí es del verbo tener.] apuntado hasta la 80, pero no estoy seguro.', '[Dimelo|Dímelo|sin-tilde-esdrujula] esta noche {si|sin tilde, pone una condición.} lo sabes. [Asta|Hasta|sin-h|Aquí marca un límite de tiempo: hasta mañana.] mañana.'],
    ['Profe, {esta|sin tilde, acompaña a «mañana».} mañana he [hido|ido|h-de-mas] al dentista.', 'Me [dolia|dolía|sin-tilde-hiato] mucho una muela.', 'Por eso no [hize|hice|z-por-c] el examen. ¿Lo puedo hacer el [Viernes|viernes|mayuscula-en-dia|Aquí no empieza frase ni es un nombre propio.]?', 'Mañana le [trairé|traeré|forma-verbal-mal] el justificante.'],
    ['Hola, Jaime:', '¿Has [bisto|visto|b-por-v] el mensaje del grupo? Dicen que mañana no [ay|hay|ay-por-hay|Aquí no hay ningún quejido: dice que no habrá clase.] clase por la {huelga|lleva h.}.', '¿{Tú|con tilde, es la persona.} sabes algo? Mi madre no [a|ha|a-por-ha|Aquí va delante de «recibido»: es el verbo haber.] [recivido|recibido|v-por-b] [ningun|ningún|sin-tilde-aguda] correo.'],
    ['Profe, le adjunto el trabajo de la [excursion|excursión|sin-tilde-aguda].', 'Lo hemos {hecho|con h, es del verbo hacer.} Nora, [Ivan|Iván|sin-tilde-aguda] y yo.', 'No [saviamos|sabíamos|v-por-b] si hacía falta portada [i|y|i-por-y|Aquí une dos frases: es la conjunción.] al final no la hemos puesto. Espero que [este|esté|este-por-este-con-tilde|Aquí no acompaña a ningún nombre: es el verbo estar.] bien.'],
    ['Hola, Clara:', 'Ya [e|he|e-por-he|Aquí va delante de «terminado»: es el verbo haber.] terminado el libro de lectura. El final es [buenisimo|buenísimo|sin-tilde-esdrujula].', '¿[Tu|Tú|sin-tilde-diacritica|Aquí no va delante de ningún nombre: es la persona.] por [que|qué|sin-tilde-interrogativo|Aquí pregunta: ¿por qué capítulo vas?] capítulo vas?', 'No te cuento nada {hasta|con h, marca un límite.} que lo [acaves|acabes|v-por-b].'],
    ['Profe, ¿mañana {hay|con h, es del verbo haber.} que traer el [compas|compás|sin-tilde-aguda|«Compas», sin tilde, es el plural de «compa» (compañero); aquí es el compás de dibujar circunferencias.]?', 'No lo encuentro por [ningun|ningún|sin-tilde-aguda] lado.', 'Creo que me lo [deje|dejé|sin-tilde-aguda|«Deje», sin tilde, es otro tiempo del verbo; aquí es pasado: me lo dejé.] en clase el [Jueves|jueves|mayuscula-en-dia|Aquí no empieza frase ni es un nombre propio.].', '[Aveces|A veces|junto-por-separado|Aquí quiere decir «algunas veces»: va separado.] se me olvida en la taquilla.'],
    ['Hola, Marcos:', '¿[Bas|Vas|b-por-v] a ir a la fiesta de fin de trimestre del instituto?', 'Yo [todavia|todavía|sin-tilde-hiato] no lo [e|he|e-por-he|Aquí va delante de «decidido»: es el verbo haber.] decidido. Mi madre nos [llebaría|llevaría|b-por-v] en coche.', '[Haber|A ver|haber-por-a-ver|Aquí se espera algo: «a ver si…».] si {este|sin tilde, acompaña a «año».} año hay concurso de disfraces.'],
  ],
};

/** Un mensaje: sus líneas partidas en piezas, y dónde empieza cada línea (`saltos`). */
function leerMensaje(lineas) {
  const partes = lineas.map(leerTexto);
  const item = { palabras: [], bien: [], faltas: [], trampas: [], saltos: [] };
  for (const p of partes) {
    const base = item.palabras.length;
    if (base) item.saltos.push(base);
    item.palabras.push(...p.palabras);
    item.bien.push(...p.bien);
    item.faltas.push(...p.faltas.map(f => ({ ...f, i: f.i + base })));
    item.trampas.push(...p.trampas.map(t => ({ ...t, i: t.i + base })));
  }
  item.lineas = lineas.length;
  return item;
}

export const MENSAJES = [1, 2, 3].flatMap(nivel => CRUDO_MENSAJES[nivel].map(lineas => ({ nivel, ...leerMensaje(lineas) })));

export const generarMensaje = generadorDe(MENSAJES);

/** El mensaje bien escrito, línea a línea, con cada cambio en negrita. */
export function mensajeBien(item) {
  const html = item.bien.map((p, i) => {
    const f = item.faltas.find(x => x.i === i);
    return f ? `${f.antes}<b>${f.buena}</b>${f.despues}` : p;
  });
  const cortes = [0, ...item.saltos, html.length];
  return cortes.slice(0, -1).map((c, k) => html.slice(c, cortes[k + 1]).join(' ')).join('<br>');
}

/** La explicación tras contestar: el mensaje bien escrito y el porqué de cada cambio. */
export function explicacionMensaje(item, tocadas = []) {
  const malas = item.faltas.map(f => f.i);
  const bienMarcadas = tocadas.filter(i => !malas.includes(i));
  const limpia = i => item.palabras[i].replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
  const notas = bienMarcadas.map(i => {
    const t = item.trampas.find(x => x.i === i);
    return `<li>«${limpia(i)}» está bien escrita${t ? `: ${t.nota}` : '.'}</li>`;
  });
  return `<div class="mensaje-bien">${mensajeBien(item)}</div>
  <ul class="cambios">${item.faltas.map(f => `<li>«${f.mala}»: ${porqueFalta(f)}</li>`).join('')}${notas.join('')}</ul>`;
}

/** `idError`: la primera falta que no se ha visto; si se han visto todas, que se ha marcado una buena. */
export function idErrorMensaje(item, tocadas) {
  const perdida = item.faltas.find(f => !tocadas.includes(f.i));
  return perdida ? perdida.error : 'marca-palabra-bien';
}

export const ayudaMensaje = item => `<p>Lee el mensaje despacio, palabra por palabra: fíjate en las h, en la b y la v, en la ll y la y, en las tildes y en las palabras que suenan igual. Tiene ${item.faltas.length} faltas.</p>
  <ul class="cambios">${item.faltas.map(f => `<li>«${f.mala}»: ${porqueFalta(f)}</li>`).join('')}</ul>
  <p>La respuesta es: ${item.faltas.map(f => `<b>${f.mala}</b>`).join(', ')}. Bien escrito queda así:</p><div class="mensaje-bien">${mensajeBien(item)}</div>`;
