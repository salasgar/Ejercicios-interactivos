// Ortografía: los verbos (tarea 246, 2026-12-01): los bancos de ítems, cada uno con
// `nivel: 1 | 2 | 3`, los generadores (con `elegirDeNivel` de ../_comun/nivel.js), las
// explicaciones ligadas al ítem, la ayuda de «No lo sé» y los `idError`. Todo puro (sin DOM):
// lo prueba tests/practicas-ortografia-verbos.test.js.
//
// Siete ejercicios, de más fácil a más difícil:
//   1. ¿-bir o -vir?          BIR     la palabra con un hueco y los botones b / v (idea de Juan Luis: «ser_ir»)
//   2. -aba, iba, tuve        FORMAS_BV  la forma verbal con hueco, casi siempre en una frase; botones b / v
//   3. g o j en los verbos    FORMAS_GJ  igual, con g / j; al menos la mitad de cada nivel, en frase
//   4. La letra que cambia    LETRA   frase con hueco y dos (o tres) formas: busqué / buscé, leyó / leió
//   5. La tilde de los verbos TILDE   frase con hueco y la forma con tilde y sin ella
//   6. ¿Cuál es la forma?     FORMA   frase con hueco y cuatro formas: dos errores cruzados (cogiste,
//                                     cogistes, cojiste, cojistes; idea de Juan Luis)
//   7. Escribe el verbo       ESCRIBE frase con hueco e infinitivo: el alumno teclea la forma (anduve)
//
// Cuidado al añadir ítems (el test comprueba la forma; el significado hay que leerlo):
//   - La mala nunca es una palabra que exista, salvo que la frase la haga imposible. En el 5 casi
//     todas existen (llego, tenia, esta): cada ítem dice en `fuerza` qué la descarta (`sujeto`,
//     `tiempo`, `sintaxis`) o `no-existe` si la mala no es ninguna palabra.
//   - El hueco nunca va al principio de la frase (los botones van en minúscula).
//   - Las formas en -stes (cogistes) son voseo «con valoración negativa» (DPD «voseo»): en el 6
//     salen con «tú» delante, salvo la frase de Juan Luis, que lo deja claro con «ayer».
//   - En el 7, una sola forma posible: sujeto explícito, un marcador que solo sea pasado (ayer,
//     anoche, «el sábado pasado»; «el sábado» a secas vale también para el que viene, y caben el
//     presente y el futuro) y un límite de `LIMITES` (en diez minutos, durante, dos veces, seguidas,
//     tres horas, entero, de repente, en cuanto…) para que no quepa el imperfecto. **No son límite**
//     una segunda acción («y luego…», «y acertó», «y fallé el penalti»: el imperfecto cuenta lo que
//     pasaba y el pretérito lo que ocurrió entonces), «por fin» ni «por primera vez». Si cabe el
//     imperfecto, va en `validas` y la explicación lo dice; si no cabe sin límite, el ítem va en
//     `SIN_LIMITE` con su motivo. Nada de -ra / -se como respuesta. Al añadir uno, léelo con el
//     presente, el futuro y el imperfecto puestos (reabiertas del 1-12 y del 2-12).
//   - Ningún ítem repite una palabra suelta ni una frase de los otros bloques de ortografía.
//   - Nombres de persona inventados.

import { elegirDeNivel, nivelForzado } from '../_comun/nivel.js';

/**
 * Lo que nunca es distractor (docs/practicas-ortografia.md, §6), en lo que toca a este bloque:
 * parejas que la RAE admite las dos. Ninguna opción puede enfrentar a las dos de una pareja.
 */
export const LISTA_NEGRA = [
  ['solo', 'sólo'], ['este', 'éste'], ['ese', 'ése'], ['aquel', 'aquél'], ['esta', 'ésta'], ['estas', 'éstas'],
  ['aun', 'aún'], ['guion', 'guión'], ['truhan', 'truhán'], ['hui', 'huí'], ['fie', 'fié'], ['rio', 'rió'],
  ['guie', 'guié'], ['crie', 'crié'], ['lio', 'lió'], ['fio', 'fió'], ['frio', 'frió'],
  ['período', 'periodo'], ['vídeo', 'video'], ['fútbol', 'futbol'], ['kilómetro', 'quilómetro'],
  ['imprimido', 'impreso'], ['freído', 'frito'], ['proveído', 'provisto'], ['iros', 'idos'],
  ['tuviera', 'tuviese'], ['hubiera', 'hubiese'], ['estuviera', 'estuviese'],
  ['converger', 'convergir'], ['suscribir', 'subscribir'], ['transcribir', 'trascribir'],
  ['superviviente', 'sobreviviente'], ['casa', 'caza'], ['cocer', 'coser'],
];

// --- Ejercicio 1: ¿-bir o -vir? -------------------------------------------------------

/**
 * Cada verbo con su letra. La regla: los verbos acabados en -bir se escriben con b, menos hervir,
 * servir y vivir y sus compuestos (`de`). El test recalcula la letra a partir de la terminación.
 */
export const VERBOS_BIR_VIR = {
  escribir: { letra: 'b' }, recibir: { letra: 'b' }, subir: { letra: 'b' }, prohibir: { letra: 'b' },
  describir: { letra: 'b' }, inscribir: { letra: 'b' }, suscribir: { letra: 'b' }, percibir: { letra: 'b' },
  concebir: { letra: 'b' }, exhibir: { letra: 'b' }, transcribir: { letra: 'b' }, sucumbir: { letra: 'b' },
  cohibir: { letra: 'b' }, inhibir: { letra: 'b' }, prescribir: { letra: 'b' },
  vivir: { letra: 'v' }, servir: { letra: 'v' }, hervir: { letra: 'v' },
  convivir: { letra: 'v', de: 'vivir' }, sobrevivir: { letra: 'v', de: 'vivir' }, revivir: { letra: 'v', de: 'vivir' },
  malvivir: { letra: 'v', de: 'vivir' }, desvivirse: { letra: 'v', de: 'vivir' },
};

// nivel|verbo|palabra con el hueco|[familia]  (`familia`: no es una forma del verbo, sino una palabra derivada)
// En las palabras con dos b o v (vivir, convivir) el hueco es solo el de la terminación.
const LINEAS_BIR = [
  // Nivel 1: las formas más corrientes (los infinitivos sueltos ya están en «Las letras»)
  '1|escribir|escri_o', '1|escribir|escri_e', '1|recibir|reci_o', '1|recibir|reci_es', '1|subir|su_e',
  '1|subir|su_o', '1|subir|su_imos', '1|describir|descri_e', '1|prohibir|prohí_o',
  '1|vivir|vi_ía', '1|vivir|vi_e', '1|vivir|vi_o', '1|vivir|vi_imos', '1|vivir|vi_es', '1|servir|sir_e',
  '1|servir|sir_en', '1|servir|ser_imos', '1|hervir|hier_e',
  // Nivel 2: más formas y los compuestos
  '2|escribir|escri_ía', '2|recibir|reci_ió', '2|subir|su_ieron', '2|prohibir|prohi_ido', '2|describir|descri_iendo',
  '2|inscribir|inscri_ir', '2|suscribir|suscri_ir', '2|escribir|escri_iremos', '2|recibir|reci_ieron',
  '2|servir|sir_ió', '2|hervir|hir_iendo', '2|vivir|vi_iremos', '2|convivir|convi_imos', '2|sobrevivir|sobrevi_ir',
  '2|revivir|revi_ir', '2|servir|sir_iendo', '2|hervir|her_ía', '2|vivir|vi_ieron',
  // Nivel 3: verbos menos frecuentes y palabras de la familia
  '3|percibir|perci_ir', '3|concebir|conce_ir', '3|exhibir|exhi_ir', '3|transcribir|transcri_ir', '3|sucumbir|sucum_ir',
  '3|cohibir|cohi_ir', '3|inhibir|inhi_ir', '3|prescribir|prescri_ir', '3|recibir|reci_idor|familia',
  '3|escribir|escri_iente|familia',
  '3|malvivir|malvi_ir', '3|desvivirse|desvi_irse', '3|servir|ser_idor|familia', '3|vivir|supervi_iente|familia',
  '3|hervir|her_idor|familia', '3|sobrevivir|sobrevi_ió', '3|convivir|convi_ían', '3|hervir|hir_ió',
  '3|servir|sir_ienta|familia',
];

function leerBir(linea) {
  const [nivel, verbo, hueco, tipo] = linea.split('|');
  const buena = VERBOS_BIR_VIR[verbo]?.letra;
  return { nivel: Number(nivel), verbo, hueco, familia: tipo === 'familia', buena, opciones: ['b', 'v'], palabra: hueco.replace('_', buena) };
}

export const BIR = LINEAS_BIR.map(leerBir);

export function explicacionBir(item) {
  const { verbo, palabra, familia } = item;
  const de = VERBOS_BIR_VIR[verbo].de;
  const origen = familia ? `es de la familia de «${verbo}»` : `es de «${verbo}»`;
  if (item.buena === 'v') {
    const compuesto = de ? `, que es un compuesto de «${de}»` : '';
    return `<b>${palabra}</b> ${origen}${compuesto}. Los verbos acabados en -bir se escriben con b, pero <b>hervir</b>, <b>servir</b> y <b>vivir</b> (y sus compuestos) son las tres excepciones: llevan <b>v</b> en todas sus formas.`;
  }
  const derivada = familia ? ' En las palabras de su familia, cuando suena la b, también se escribe con b.' : ' En sus formas, cuando suena la b, se escribe con b.';
  return `<b>${palabra}</b> ${origen}: los verbos acabados en <b>-bir</b> se escriben con <b>b</b> (menos hervir, servir y vivir).${derivada}`;
}

export const idErrorBir = (item, puesta) => (puesta === item.buena ? null : item.buena === 'b' ? 'v-por-b-en-bir' : 'b-por-v-en-vir');

export const ayudaBir = item => `${explicacionBir(item)} La respuesta es <b>${item.buena}</b>: <b>${item.palabra}</b>.`;

// --- Ejercicios 2 y 3: la letra de una forma verbal --------------------------------------

/** Las reglas de los ejercicios 2 (b / v) y 3 (g / j): la letra buena, el `idError` de la mala y la regla. */
export const REGLAS_FORMAS = {
  // Ejercicio 2
  aba: { letra: 'b', idError: 'v-por-b-en-aba', texto: p => `<b>${p.palabra}</b> es del verbo «${p.verbo}», que acaba en -ar: su pasado en <b>-aba</b> (-abas, -ábamos, -aban) se escribe siempre con b.` },
  iba: { letra: 'b', idError: 'v-por-b-en-iba', texto: p => `<b>${p.palabra}</b> es el pasado del verbo «ir»: iba, ibas, íbamos, ibais, iban, siempre con <b>b</b>, aunque «voy» o «vamos» lleven v.` },
  haber: { letra: 'b', idError: 'v-por-b-en-haber', texto: p => `<b>${p.palabra}</b> es del verbo «${p.verbo}», que se escribe con <b>b</b>: en sus formas, cuando suena la b, se escribe con b.` },
  uve: { letra: 'v', idError: 'b-por-v-en-uve', texto: p => `<b>${p.palabra}</b> es de «${p.verbo}». Las formas de tener, estar y andar (y de mantener, obtener, detener…) con el sonido «uv» se escriben con <b>v</b>: tuve, estuvo, anduvieron, tuviera.` },
  ir: { letra: 'v', idError: 'b-por-v-en-ir', texto: p => `<b>${p.palabra}</b> es del verbo «ir»: voy, vas, va, vamos, vais, van, y vaya, vayas…, con <b>v</b>. Solo iba, ibas, íbamos, ibais e iban van con b.` },
  // Ejercicio 3
  'ger-gir': { letra: 'g', idError: 'j-por-g-en-ger-gir', texto: p => `<b>${p.palabra}</b> es de «${p.verbo}»: los verbos acabados en <b>-ger</b> y <b>-gir</b> se escriben con <b>g</b> delante de e y de i (menos tejer y crujir).` },
  'ante-a-o': { letra: 'j', idError: 'g-por-j-ante-a-o', texto: p => `<b>${p.palabra}</b> es de «${p.verbo}», que lleva g; pero delante de a y de o la g sonaría como en «gato», y para que siga sonando igual se escribe <b>j</b>.` },
  jar: { letra: 'j', idError: 'g-por-j-en-jar', texto: p => `<b>${p.palabra}</b> es de «${p.verbo}»: los verbos acabados en -jar y -jear llevan <b>j</b> en todas sus formas, también delante de e.` },
  'pret-j': { letra: 'j', idError: 'g-por-j-en-preterito', texto: p => `<b>${p.palabra}</b> es de «${p.verbo}»: en decir y traer (y en distraer, contraer…) y en los verbos en -ducir (conducir, traducir…), el pasado <i>dije, traje, conduje</i> y las demás formas de ese pasado llevan <b>j</b>: dijeron, trajo, condujeron.` },
  exc: { letra: 'j', idError: 'g-por-j-excepcion', texto: p => `<b>${p.palabra}</b> es de «${p.verbo}», una de las dos excepciones: los verbos en -ger y -gir se escriben con g, menos <b>tejer</b> y <b>crujir</b>, que llevan <b>j</b> en todas sus formas.` },
};

/** Formas que con la otra letra son otra palabra: la frase la descarta y la explicación lo dice. */
export const EXISTEN_FORMAS = {
  baya: 'un fruto pequeño, como el arándano', bayas: 'frutos pequeños, como los arándanos',
};

// nivel|regla|verbo|forma con el hueco|frase con {} (vacía: la palabra suelta)
const LINEAS_BV = [
  // Nivel 1
  '1|aba|jugar|juga_an|De pequeños, mis primos {} al escondite en el patio.',
  '1|aba|estar|esta_a|Ayer a las cinco yo {} en la biblioteca.',
  '1|aba|estar|está_amos|Cuando sonó el timbre, {} en el patio.',
  '1|aba|hablar|habla_a|Mi abuelo siempre {} de su pueblo.',
  '1|iba|ir|i_a|Antes Laura {} al instituto en autobús.',
  '1|iba|ir|í_amos|De pequeñas, mi hermana y yo {} juntas al colegio.',
  '1|haber|haber|ha_ía|En la nevera no {} nada para cenar.',
  '1|haber|deber|de_e|Mi hermano {} estudiar más para el examen.',
  '1|haber|beber|be_e|Mi perro {} mucha agua después de correr.',
  '1|uve|tener|tu_e|El lunes {} un examen de Inglés.',
  '1|uve|estar|estu_o|Mi madre {} enferma toda la semana.',
  '1|uve|tener|tu_imos|Ayer {} que correr para coger el tren.',
  '1|uve|estar|estu_ieron|Mis tíos {} en Murcia el verano pasado.',
  '1|uve|andar|andu_o|El perro {} perdido por el barrio toda la tarde.',
  '1|ir|ir|_oy|Mañana {} al cine con mis amigas.',
  '1|ir|ir|_amos|Esta tarde {} al parque.',
  '1|ir|ir|_as|¿Tú {} a la fiesta de Nuria el sábado?',
  '1|ir|ir|_an|Mis padres {} a la reunión del instituto.',
  // Nivel 2
  '2|aba|terminar|termina_a|Cuando llegué, la película ya {}.',
  '2|aba|explicar|explica_an|Mis compañeros me {} los ejercicios con paciencia.',
  '2|iba|ir|i_as|¿Tú también {} a natación los martes?',
  '2|iba|ir|i_an|Mis vecinos {} a la playa cada domingo.',
  '2|haber|haber|hu_o|En la excursión {} un pequeño accidente.',
  '2|haber|saber|sa_ía|Yo no {} la respuesta de la pregunta 3.',
  '2|haber|deber|de_ían|Los alumnos {} entregar el trabajo el lunes.',
  '2|haber|caber|ca_ía|En el coche no {} ni una maleta más.',
  '2|haber|beber|be_ieron|Después del partido, los jugadores {} mucha agua.',
  '2|haber|haber|ha_ían|Cuando llegamos, ya se {} ido todos.',
  '2|uve|mantener|mantu_o|El portero {} la portería a cero todo el partido.',
  '2|uve|obtener|obtu_o|Mi hermana {} la mejor nota de su clase.',
  '2|uve|detener|detu_o|El policía {} el tráfico para que pasáramos.',
  '2|uve|andar|andu_imos|El domingo {} más de diez kilómetros por el monte.',
  '2|uve|estar|estu_iste|¿Dónde {} tú ayer por la tarde?',
  '2|uve|tener|tu_ieron|Los jugadores {} que esperar al autobús.',
  '2|ir|ir|_aya|Mis padres quieren que mi hermano {} con nosotros.',
  '2|ir|ir|_ayamos|Es mejor que {} andando al instituto.',
  '2|ir|ir|_ais|¿Vosotros {} mañana a la excursión?',
  '2|ir|ir|_ayas|No quiero que te {} sin despedirte.',
  // Nivel 3
  '3|haber|haber|hu_iera|Si lo {} sabido, te habría avisado.',
  '3|haber|haber|hu_iese|Ojalá {} más tiempo para el examen.',
  '3|haber|saber|sa_ríamos|Sin el mapa, no {} volver al hotel.',
  '3|haber|caber|ca_ría|Con otra mesa, el sofá no {} en el salón.',
  '3|haber|deber|de_erías|Creo que {} descansar un poco.',
  '3|haber|beber|be_ía|Mi abuelo solo {} agua del grifo.',
  '3|aba|averiguar|averigua_an|Los detectives {} quién rompió el cristal.',
  '3|aba|sacar|sacá_amos|Cuando éramos pequeños, siempre {} al perro juntos.',
  '3|iba|ir|i_ais|¿Vosotras {} al mismo colegio de pequeñas?',
  '3|uve|tener|tu_iera|Si {} más tiempo, aprendería a tocar la guitarra.',
  '3|uve|estar|estu_iese|Si mi hermano {} aquí, me ayudaría.',
  '3|uve|andar|andu_ieron|Los excursionistas {} perdidos por el bosque.',
  '3|uve|retener|retu_o|La profesora {} a los alumnos al final de la clase.',
  '3|uve|sostener|sostu_o|El abuelo {} la escalera mientras yo subía.',
  '3|uve|contener|contu_o|Lucía {} la respiración bajo el agua.',
  '3|uve|entretener|entretu_o|El payaso {} a los niños toda la tarde.',
  '3|uve|obtener|obtu_imos|En el torneo {} el segundo puesto.',
  '3|ir|ir|_ayáis|No quiero que os {} sin cenar.',
];

const LINEAS_GJ = [
  // Nivel 1
  '1|ger-gir|coger|co_e|Mi hermano siempre {} el autobús de las ocho.',
  '1|ger-gir|elegir|eli_e|',
  '1|ger-gir|recoger|reco_emos|Después de cenar, {} la mesa entre todos.',
  '1|ger-gir|proteger|prote_e|',
  '1|ger-gir|corregir|corri_e|La profesora {} los exámenes en casa.',
  '1|ger-gir|escoger|esco_er|',
  '1|ger-gir|dirigir|diri_e|El entrenador {} el equipo desde el banquillo.',
  '1|ger-gir|exigir|exi_e|',
  '1|ger-gir|elegir|eli_ieron|Mis compañeros me {} delegada.',
  '1|ante-a-o|coger|co_o|Yo siempre {} el autobús en la parada del parque.',
  '1|ante-a-o|elegir|eli_o|Hoy {} yo la película, ¿vale?',
  '1|ante-a-o|recoger|reco_o|',
  '1|jar|dibujar|dibu_é|Ayer {} un dragón en el cuaderno.',
  '1|jar|trabajar|traba_é|',
  '1|pret-j|decir|di_eron|Mis padres me {} que volviera pronto.',
  '1|pret-j|traer|tra_iste|¿Tú {} el balón al recreo?',
  '1|jar|viajar|via_emos|Ojalá {} a la playa este verano.',
  '1|jar|dejar|de_é|',
  // Nivel 2
  '2|ger-gir|corregir|corri_ió|La profesora {} mis errores con bolígrafo verde.',
  '2|ger-gir|dirigir|diri_ía|Mi tía {} la banda de música del pueblo.',
  '2|ger-gir|fingir|fin_ió|Mi hermano {} que estaba dormido.',
  '2|ger-gir|surgir|sur_ió|',
  '2|ger-gir|proteger|prote_ían|Los cascos les {} la cabeza.',
  '2|ger-gir|exigir|exi_imos|',
  '2|ger-gir|recoger|reco_ido|',
  '2|ger-gir|escoger|esco_iste|¿Qué libro {} para el trabajo?',
  '2|ger-gir|elegir|eli_iendo|',
  '2|ante-a-o|corregir|corri_o|Si me equivoco, lo {} con lápiz.',
  '2|ante-a-o|proteger|prote_o|',
  '2|ante-a-o|dirigir|diri_as|Quiero que tú {} el grupo de teatro.',
  '2|ante-a-o|escoger|esco_a|Dile a Pablo que {} un número del uno al diez.',
  '2|pret-j|conducir|condu_o|Mi madre {} hasta Valencia sin parar.',
  '2|pret-j|traducir|tradu_imos|En clase de Inglés {} una receta de cocina.',
  '2|pret-j|producir|produ_eron|',
  '2|jar|empujar|empu_é|Sin querer, {} a Marta en la fila.',
  '2|jar|bajar|ba_emos|Espera a que {} todos del autobús.',
  '2|jar|cojear|co_eaba|Después de la caída, el perro {} un poco.',
  // Nivel 3
  '3|ger-gir|sumergir|sumer_ió|El buzo se {} hasta el fondo del mar.',
  '3|ger-gir|emerger|emer_ió|La ballena {} junto al barco.',
  '3|ger-gir|restringir|restrin_ió|El médico le {} el azúcar.',
  '3|ger-gir|rugir|ru_ía|El león {} dentro de la jaula.',
  '3|ger-gir|infringir|infrin_ió|',
  '3|ger-gir|afligir|afli_ido|',
  '3|ger-gir|urgir|ur_e|',
  '3|ger-gir|regir|ri_e|',
  '3|ger-gir|encoger|enco_ió|El jersey se {} en la lavadora.',
  '3|exc|tejer|te_ía|Mi abuela {} bufandas para todos.',
  '3|exc|crujir|cru_ió|El suelo de madera {} al pisarlo.',
  '3|exc|crujir|cru_e|',
  '3|pret-j|deducir|dedu_e|',
  '3|pret-j|reducir|redu_o|La tienda {} el precio de los libros.',
  '3|pret-j|introducir|introdu_o|',
  '3|pret-j|distraer|distra_o|El ruido de la calle me {} durante el examen.',
  '3|pret-j|contraer|contra_eron|',
  '3|ante-a-o|sumergir|sumer_as|No {} la cabeza en el agua tan fría.',
];

const COMPLEMENTO = { b: 'v', v: 'b', g: 'j', j: 'g' };

function leerForma(linea) {
  const [nivel, regla, verbo, hueco, frase] = linea.split('|');
  const buena = REGLAS_FORMAS[regla].letra;
  return {
    nivel: Number(nivel), regla, verbo, hueco, frase: frase || null,
    buena, opciones: [buena, COMPLEMENTO[buena]], palabra: hueco.replace('_', buena),
  };
}

export const FORMAS_BV = LINEAS_BV.map(leerForma);
export const FORMAS_GJ = LINEAS_GJ.map(leerForma);

/** La palabra (o la frase) partida por el hueco: { antes, despues }. */
export function partesForma(item) {
  const [w1, w2] = item.hueco.split('_');
  if (!item.frase) return { antes: w1, despues: w2 };
  const [pre, post] = item.frase.split('{}');
  return { antes: pre + w1, despues: w2 + post };
}

export function explicacionForma(item) {
  const base = REGLAS_FORMAS[item.regla].texto(item);
  const otra = item.hueco.replace('_', COMPLEMENTO[item.buena]);
  return EXISTEN_FORMAS[otra] ? `${base} Con ${COMPLEMENTO[item.buena]}, «${otra}» es otra palabra: ${EXISTEN_FORMAS[otra]}.` : base;
}

export const idErrorForma = (item, puesta) => (puesta === item.buena ? null : REGLAS_FORMAS[item.regla].idError);

export const ayudaForma = item => `${explicacionForma(item)} La respuesta es <b>${item.buena}</b>: <b>${item.palabra}</b>.`;

// --- Ejercicio 4: la letra que cambia --------------------------------------------------

/** La regla de cada confusión, con la forma buena (`b`), la mala (`m`) y el verbo (`v`). */
export const REGLAS_LETRA = {
  'c-por-qu': (b, m, v) => `Para que suene como «k» delante de e, se escribe <b>qu</b>: <b>${b}</b>, de «${v}». Con c, «${m}» se leería con el sonido de «ce».`,
  'g-por-gu': (b, m, v) => `Para que la g suene suave (como en «gato») delante de e o de i, se escribe <b>gu</b>: <b>${b}</b>, de «${v}». Con g sola, «${m}» se leería con el sonido de la j.`,
  'z-por-c': (b, m, v) => `Delante de e se escribe <b>c</b> y no z: <b>${b}</b>, de «${v}». La z cambia a c, como en lápiz → lápices.`,
  // En «yendo» la y no va entre vocales: la mala «iendo» se explica con la regla del gerundio de «ir».
  'i-por-y': (b, m, v) => b === 'yendo' ? REGLAS_LETRA['ll-por-y'](b, m, v) : `Entre dos vocales, la i sin tilde de la terminación se escribe <b>y</b>: <b>${b}</b>, de «${v}», como leyó, cayó u oyó. «${m}» no existe.`,
  'll-por-y': (b, m, v) => `<b>${b}</b> es el gerundio de «${v}»: la i de la terminación -iendo se escribe <b>y</b> al principio de la palabra, como entre vocales en cayendo o leyendo. «${m}» no existe.`,
  'sin-dieresis': (b, m, v) => `En <b>${b}</b>, de «${v}», la u se pronuncia, y delante de e eso se marca con diéresis (<b>güe</b>), como en pingüino. Sin ella, «${m}» se leería «gue», como en «guerra».`,
  'gu-sobrante': (b, m, v) => `Delante de o y de a, la g ya suena suave sin u: <b>${b}</b>, de «${v}». La u solo hace falta delante de e y de i (${v}).`,
  'c-por-z': (b, m, v) => `Delante de o y de a, el sonido de la z se escribe <b>z</b>: <b>${b}</b>, de «${v}». Con c, «${m}» se leería con el sonido de la k.`,
};

// nivel|verbo|frase con _|buena|mala:idError[,mala:idError]
const LINEAS_LETRA = [
  // Nivel 1: c → qu, g → gu, z → c, y la i que pasa a y
  '1|buscar|Ayer _ mis llaves por toda la casa.|busqué|buscé:c-por-qu',
  '1|sacar|Esta mañana _ la basura antes de salir.|saqué|sacé:c-por-qu',
  '1|tocar|En el concierto del instituto _ la flauta.|toqué|tocé:c-por-qu',
  '1|explicar|El lunes le _ el problema a mi compañera.|expliqué|explicé:c-por-qu',
  '1|llegar|Hoy _ tarde a clase por la lluvia.|llegué|llegé:g-por-gu',
  '1|pagar|Ayer _ yo los helados de todos.|pagué|pagé:g-por-gu',
  '1|jugar|El sábado _ un partido de baloncesto.|jugué|jugé:g-por-gu',
  '1|apagar|Antes de salir, _ todas las luces.|apagué|apagé:g-por-gu',
  '1|empezar|El lunes _ a leer un libro nuevo.|empecé|empezé:z-por-c',
  '1|cruzar|Esta mañana _ la calle por el paso de cebra.|crucé|cruzé:z-por-c',
  '1|almorzar|Hoy _ en casa de mis abuelos.|almorcé|almorzé:z-por-c',
  '1|organizar|El año pasado _ yo la fiesta de fin de curso.|organicé|organizé:z-por-c',
  '1|leer|Mi hermano _ el libro entero en un día.|leyó|leió:i-por-y',
  '1|caer|El vaso se _ al suelo y se rompió.|cayó|caió:i-por-y',
  '1|oír|Nadie _ el timbre del recreo.|oyó|oió:i-por-y',
  '1|creer|Al final, el profesor me _.|creyó|creió:i-por-y',
  '1|construir|Mi abuelo _ esta casa con sus manos.|construyó|construió:i-por-y',
  '1|huir|El gato _ al ver al perro.|huyó|huió:i-por-y',
  // Nivel 2: más verbos y los gerundios
  '2|equivocar|En el examen me _ en la última suma.|equivoqué|equivocé:c-por-qu',
  '2|marcar|En el partido de ayer _ dos goles.|marqué|marcé:c-por-qu',
  '2|colocar|Ayer _ los libros en la estantería.|coloqué|colocé:c-por-qu',
  '2|practicar|Ayer _ con la guitarra dos horas.|practiqué|practicé:c-por-qu',
  '2|entregar|El viernes _ el trabajo de Ciencias.|entregué|entregé:g-por-gu',
  '2|regar|Ayer _ las plantas del balcón.|regué|regé:g-por-gu',
  '2|tragar|Sin querer, me _ un chicle.|tragué|tragé:g-por-gu',
  '2|abrazar|Al llegar, _ a mi abuela.|abracé|abrazé:z-por-c',
  '2|realizar|Ayer _ el experimento en el laboratorio.|realicé|realizé:z-por-c',
  '2|lanzar|Me _ a la piscina de cabeza.|lancé|lanzé:z-por-c',
  '2|leer|Estoy _ un libro de aventuras.|leyendo|leiendo:i-por-y',
  '2|oír|Estaba _ música cuando llamaste.|oyendo|oiendo:i-por-y',
  '2|construir|Están _ un puente nuevo en el río.|construyendo|construiendo:i-por-y',
  '2|caer|Se están _ las hojas del árbol.|cayendo|caiendo:i-por-y',
  '2|incluir|La entrada _ la comida y el autobús.|incluyó|incluió:i-por-y',
  '2|destruir|Los niños _ el castillo de arena.|destruyeron|destruieron:i-por-y',
  '2|distribuir|El profesor _ los exámenes por las mesas.|distribuyó|distribuió:i-por-y',
  // Nivel 3: la diéresis, la u que sobra, la z delante de o, y yendo
  '3|averiguar|Al final _ quién se había comido la tarta.|averigüé|averigué:sin-dieresis',
  '3|averiguar|Es mejor que _ la verdad antes de decir nada.|averigüemos|averiguemos:sin-dieresis',
  '3|avergonzar|Yo no me _ de mis notas.|avergüenzo|averguenzo:sin-dieresis',
  '3|seguir|Yo _ las instrucciones de la profesora.|sigo|siguo:gu-sobrante',
  '3|conseguir|Si me concentro, _ terminar a tiempo.|consigo|consiguo:gu-sobrante',
  '3|distinguir|Sin gafas no _ las letras de la pizarra.|distingo|distinguo:gu-sobrante',
  '3|perseguir|Cada tarde _ a mi perro por el jardín.|persigo|persiguo:gu-sobrante',
  '3|vencer|Si _ el miedo, saltaré desde el trampolín.|venzo|venco:c-por-z',
  '3|convencer|Siempre _ a mis padres para ir al cine.|convenzo|convenco:c-por-z',
  '3|torcer|Si _ el alambre, se rompe.|tuerzo|tuerco:c-por-z',
  '3|esparcir|Yo _ las semillas por el huerto.|esparzo|esparco:c-por-z',
  '3|ir|Me crucé con Ana _ hacia el instituto.|yendo|llendo:ll-por-y,iendo:i-por-y',
  '3|creer|Mis primos _ que era su cumpleaños.|creyeron|creieron:i-por-y',
  '3|contribuir|Todo el barrio _ a limpiar la playa.|contribuyó|contribuió:i-por-y',
  '3|extinguir|Los bomberos _ el fuego en una hora.|extinguieron|extingieron:g-por-gu',
  '3|distinguir|El vigilante _ una luz a lo lejos.|distinguió|distingió:g-por-gu',
  '3|seguir|Ayer _ el consejo de mi madre.|seguí|segí:g-por-gu',
];

const leerMalas = texto => texto.split(',').map(par => par.split(':'));

function leerLetra(linea) {
  const [nivel, verbo, frase, buena, malas] = linea.split('|');
  const m = leerMalas(malas);
  return { nivel: Number(nivel), verbo, frase, buena, malas: m, opciones: [buena, ...m.map(([forma]) => forma)] };
}

export const LETRA = LINEAS_LETRA.map(leerLetra);

/** La frase partida por el hueco. */
export function partesFrase(frase) {
  const [antes, despues] = frase.split('_');
  return { antes, despues };
}

/** La frase con el hueco relleno. */
export const rellenar = (frase, palabra) => frase.replace('_', palabra);

/** Con la mala que ha elegido el alumno (`puesta`); al acertar, o sin ella, con la primera. */
export function explicacionLetra(item, puesta) {
  const [mala, id] = item.malas.find(([forma]) => forma === puesta) ?? item.malas[0];
  return REGLAS_LETRA[id](item.buena, mala, item.verbo);
}

/** El `idError` de la mala elegida (cada mala lleva el suyo). */
export const idErrorMala = (item, puesta) => (puesta === item.buena ? null : item.malas.find(([forma]) => forma === puesta)?.[1] ?? 'otra');

export const ayudaFrase = explicar => item => `${explicar(item)} Con la forma puesta: «${rellenar(item.frase, item.buena).replace(/\.$/, '')}». La respuesta es <b>${item.buena}</b>.`;

export const ayudaLetra = ayudaFrase(explicacionLetra);

// --- Ejercicio 5: la tilde de los verbos -----------------------------------------------

/**
 * Las clases de tilde: el `idError` de quien elige la otra forma y la regla. `b`, la buena; `m`, la mala.
 */
export const CLASES_TILDE = {
  pret: { idError: 'sin-tilde-preterito', texto: b => `<b>${b}</b> lleva tilde: es aguda (suena fuerte la última sílaba) y acaba en vocal, y las agudas acabadas en vocal, n o s llevan tilde.` },
  ia: { idError: 'sin-tilde-ia', texto: b => `<b>${b}</b> lleva tilde en la í: la í suena fuerte y va en una sílaba distinta de la a (-í-a), y eso se marca siempre con tilde.` },
  fut: { idError: 'sin-tilde-futuro', texto: b => `<b>${b}</b> lleva tilde: es aguda y acaba en vocal, en n o en s, como casi todas las formas del futuro (estudiaré, irás, harán). Solo la de «nosotros» (-emos) va sin tilde.` },
  llana: { idError: 'tilde-de-mas', texto: b => `<b>${b}</b> no lleva tilde: es llana (suena fuerte la penúltima sílaba) y acaba en ${/s$/.test(b) ? 's' : 'vocal'}.` },
  mono: { idError: 'tilde-en-monosilabo', texto: b => `<b>${b}</b> no lleva tilde: tiene una sola sílaba, y los monosílabos no llevan tilde (fue, fui, dio, vio, va, ve, di, pon, haz, deis, sois). Solo la llevan los que se distinguen de otra palabra igual, como sé o dé.` },
  hiato: { idError: 'sin-tilde-hiato', texto: b => `<b>${b}</b> lleva tilde en la ${/ú/.test(b) ? 'ú' : 'í'}: suena fuerte y no forma sílaba con la vocal de al lado, y eso se marca siempre con tilde, como en «día» o «búho».` },
  aguda: { idError: 'sin-tilde-aguda', texto: b => `<b>${b}</b> lleva tilde: es aguda y acaba en s, como todas las formas de «vosotros» en -áis y -éis.` },
  'diac-verbo': { idError: 'tilde-diacritica-verbo', texto: (b, m) => `Aquí va <b>${b}</b>, con tilde, porque es del verbo «${VERBO_DIACRITICO[b]}». Sin tilde, «${m}» es ${SIGNIFICADO[m]}.` },
  'diac-no': { idError: 'tilde-diacritica-verbo', texto: (b, m) => `Aquí va <b>${b}</b>, sin tilde: es ${SIGNIFICADO[b]}. Con tilde, «${m}» es del verbo «${VERBO_DIACRITICO[m]}», y en este hueco no va un verbo.` },
};

/** Las formas verbales con tilde diacrítica de este bloque y su verbo. */
export const VERBO_DIACRITICO = { está: 'estar', estás: 'estar', esté: 'estar', sé: 'saber', dé: 'dar' };

/** Lo que es cada palabra que el hueco descarta por la frase (`fuerza: 'sintaxis'`) y cada no verbo de los diacríticos. */
export const SIGNIFICADO = {
  tenia: 'un gusano que vive dentro de otro animal', sabia: 'una mujer que sabe mucho', hacia: 'una preposición («voy hacia casa»)',
  seria: 'lo contrario de «alegre»', ira: 'un enfado muy fuerte', continua: 'un adjetivo, «que no se interrumpe» («una línea continua»)',
  esta: 'una palabra para señalar algo («esta camiseta»)', este: 'una palabra para señalar algo («este libro»)',
  estas: 'una palabra para señalar algo («estas zapatillas»)', se: 'un pronombre («se llama», «se acuesta»)',
  de: 'una preposición («un vaso de agua»)', jugare: 'una forma antigua del verbo que ya no se usa',
};

/** Qué descarta la otra forma: la explicación lo añade cuando la mala es una palabra que existe. */
export const FUERZAS = {
  sujeto: m => `«${m}» es otra forma del verbo, que no va con el sujeto de esta frase.`,
  tiempo: m => `«${m}» es ${SIGNIFICADO[m] ?? 'otra forma del verbo, de otro tiempo,'} y no encaja en esta frase.`,
  sintaxis: m => `«${m}» es otra palabra: ${SIGNIFICADO[m]}.`,
  'no-existe': m => `«${m}» no es una forma correcta.`,
};

// nivel|clase|fuerza|frase con _|buena|mala
const LINEAS_TILDE = [
  // Nivel 1
  '1|pret|sujeto|Ayer Ana _ tarde al instituto.|llegó|llego',
  '1|pret|no-existe|Ayer yo _ macarrones con tomate.|comí|comi',
  '1|fut|no-existe|Mañana _ con mi abuela al mercado.|iré|ire',
  '1|ia|sintaxis|Cuando era pequeño, mi padre _ un perro.|tenía|tenia',
  '1|ia|sintaxis|De pequeña, Marta ya _ leer.|sabía|sabia',
  '1|fut|tiempo|El año que viene _ en el equipo de baloncesto.|jugaré|jugare',
  '1|pret|sujeto|La profesora _ la lección muy despacio.|explicó|explico',
  '1|pret|no-existe|Ayer mi madre _ a las ocho de la tarde.|salió|salio',
  '1|pret|sujeto|El partido _ con empate a dos.|terminó|termino',
  '1|diac-verbo|sintaxis|Mi madre _ en casa ahora.|está|esta',
  '1|diac-verbo|sintaxis|Yo no _ la respuesta.|sé|se',
  '1|mono|no-existe|El verano pasado _ a la playa con mis primos.|fui|fuí',
  '1|mono|no-existe|Ayer mi hermano _ el primero en llegar.|fue|fué',
  '1|mono|no-existe|Mi abuela me _ un regalo por mi cumpleaños.|dio|dió',
  '1|mono|no-existe|¿Quién _ mi estuche encima de la mesa?|vio|vió',
  '1|llana|no-existe|Mañana _ un examen de Lengua.|haremos|harémos',
  '1|llana|no-existe|El sábado _ todos juntos al cine.|iremos|irémos',
  '1|diac-no|sintaxis|Me gusta mucho _ camiseta azul.|esta|está',
  '1|diac-no|sintaxis|Quiero comprar _ libro para mi hermano.|este|esté',
  '1|diac-no|sintaxis|Mi primo _ llama Daniel.|se|sé',
  // Nivel 2
  '2|pret|sujeto|Ayer Lucía _ para el examen toda la tarde.|estudió|estudio',
  '2|pret|sujeto|El verano pasado mi tío _ un barco.|compró|compro',
  '2|ia|sintaxis|Antes mi abuelo _ pan todos los días.|hacía|hacia',
  '2|ia|sintaxis|Si pudiera, mi hermana _ astronauta.|sería|seria',
  '2|ia|no-existe|Con más tiempo, Pablo _ terminar el dibujo.|podría|podria',
  '2|fut|no-existe|Mañana _ a mi casa a merendar, ¿verdad?|vendrás|vendras',
  '2|fut|no-existe|Esta noche mi hermano _ la cena.|hará|hara',
  '2|fut|sintaxis|Mañana Elena _ al médico.|irá|ira',
  '2|diac-verbo|sintaxis|Quiero que mi hermana _ bien antes del viaje.|esté|este',
  '2|diac-verbo|sintaxis|Hoy _ muy contento, ¿verdad?|estás|estas',
  '2|mono|no-existe|Ayer _ una película de miedo con mis primos.|vi|ví',
  '2|mono|no-existe|Le _ a Marta mi número de teléfono.|di|dí',
  '2|mono|no-existe|Por favor, _ la mochila encima de la silla.|pon|pón',
  '2|mono|no-existe|Por favor, _ paciencia con tu hermano.|ten|tén',
  '2|mono|no-existe|Ana, _ los deberes antes de cenar.|haz|ház',
  '2|mono|no-existe|Mi madre siempre _ al trabajo en bici.|va|vá',
  '2|mono|no-existe|Mi abuela no _ bien sin gafas.|ve|vé',
  '2|diac-no|sintaxis|Quiero un vaso _ agua, por favor.|de|dé',
  '2|diac-no|sintaxis|Me encantan _ zapatillas nuevas.|estas|estás',
  '2|diac-no|sintaxis|Mi hermano nunca _ acuesta tarde.|se|sé',
  // Nivel 3: los hiatos, vosotros, y el subjuntivo que no lleva tilde
  '3|hiato|no-existe|Mi hermana _ cuando le hacen fotos.|sonríe|sonrie',
  '3|hiato|sintaxis|El autobús _ por la avenida hasta el instituto.|continúa|continua',
  '3|hiato|no-existe|Cada mes le _ una carta a mi abuela.|envío|envio',
  '3|hiato|no-existe|Yo _ en que mañana hará sol.|confío|confio',
  '3|hiato|no-existe|La profesora _ los móviles en clase.|prohíbe|prohibe',
  '3|hiato|no-existe|El equipo se _ los sábados en el polideportivo.|reúne|reune',
  '3|hiato|no-existe|Mi hermano _ como un payaso en la obra de teatro.|actúa|actua',
  '3|hiato|no-existe|Con tanto ruido no puedo _ la música.|oír|oir',
  '3|aguda|no-existe|¿Vosotros _ para el examen de mañana?|estudiáis|estudiais',
  '3|aguda|no-existe|¿Cuántos años _ vosotros?|tenéis|teneis',
  '3|diac-verbo|sintaxis|Dile que te _ el libro mañana.|dé|de',
  '3|llana|no-existe|¿Vosotros _ la película ayer?|visteis|vísteis',
  '3|llana|no-existe|¿Dónde _ vosotras el sábado por la tarde?|fuisteis|fuísteis',
  '3|mono|no-existe|Quiero que me _ vuestra opinión.|deis|déis',
  '3|mono|no-existe|¿Desde aquí _ el mar?|veis|véis',
  '3|mono|no-existe|Me han dicho que _ hermanos.|sois|sóis',
  '3|llana|sujeto|Ojalá mi equipo _ el partido del domingo.|gane|gané',
  '3|llana|sujeto|Espero que mi madre _ el pastel.|compre|compré',
  '3|llana|sujeto|Quizá mi hermano _ tarde a la cena.|llegue|llegué',
];

function leerTilde(linea) {
  const [nivel, clase, fuerza, frase, buena, mala] = linea.split('|');
  return { nivel: Number(nivel), clase, fuerza, frase, buena, mala, opciones: [buena, mala] };
}

export const TILDE = LINEAS_TILDE.map(leerTilde);

/** ¿Lleva tilde la palabra? (la diéresis no cuenta). */
export const llevaTilde = palabra => /[áéíóú]/.test(palabra);

export function explicacionTilde(item) {
  const regla = CLASES_TILDE[item.clase].texto(item.buena, item.mala);
  if (item.clase.startsWith('diac')) return regla;
  return `${regla} ${FUERZAS[item.fuerza](item.mala)}`;
}

export const idErrorTilde = (item, puesta) => (puesta === item.buena ? null : CLASES_TILDE[item.clase].idError);

export const ayudaTilde = ayudaFrase(explicacionTilde);

// --- Ejercicio 6: ¿cuál es la forma? (cuatro botones) ----------------------------------

/** Los porqués de cada ítem: la explicación dice los dos. */
export const RAZONES = {
  ste: 'con «tú», el pasado acaba en <b>-ste</b>, sin s: tú cogiste, tú hablaste',
  coger: '«coger» se escribe con g delante de e y de i: coges, cogiste',
  elegir: '«elegir» se escribe con g delante de e y de i: eliges, elegiste',
  recoger: '«recoger» se escribe con g delante de e y de i: recoges, recogiste',
  hacer: '«hacer» se escribe con h, y todas sus formas también: hice, hiciste, hizo',
  hablar: '«hablar» se escribe con h, y todas sus formas también',
  estar: 'el pasado de «estar» se escribe con v: estuve, estuviste, estuvo',
  tener: 'el pasado de «tener» se escribe con v: tuve, tuviste, tuvo',
  venir: '«venir» se escribe con v, y todas sus formas también: vine, viniste',
  decir: '«decir» hace el pasado dije, dijiste, dijo, con j',
  traer: '«traer» hace el pasado traje, trajiste, trajo, con j',
  escribir: '«escribir» acaba en -bir y se escribe con b: escribo, escribiste',
  recibir: '«recibir» acaba en -bir y lleva b en todas sus formas',
  resolver: '«resolver» se escribe con v: resuelvo, resolviste',
  andar: '«andar» es irregular en el pasado: anduve, anduviste, anduvo (no «andé», «andaste»)',
  conducir: 'los verbos en -ducir hacen el pasado con j: conduje, condujiste, condujo',
  saber: '«saber» es irregular en el pasado: supe, supiste, supo',
  poner: '«poner» es irregular en el pasado: puse, pusiste, puso',
  proponer: '«proponer» se conjuga como «poner»: propuse, propusiste, propuso',
  suponer: '«suponer» se conjuga como «poner»: supuse, supusiste, supuso',
  querer: '«querer» es irregular en el pasado: quise, quisiste, quiso',
  caber: '«caber» es irregular en el pasado: cupe, cupiste, cupo',
  obtener: '«obtener» se conjuga como «tener»: obtuve, obtuviste, obtuvo',
  mantener: '«mantener» se conjuga como «tener»: mantuve, mantuviste, mantuvo',
  deshacer: '«deshacer» se conjuga como «hacer» y lleva h: deshice, deshiciste, deshizo',
  jeron: 'en el pasado de decir, traer y los verbos en -ducir, detrás de la j va <b>-eron</b>, sin i: dijeron, trajeron, condujeron',
  'decir-pl': '«decir» hace el pasado dije, dijeron, con j (no «decieron»)',
  'traer-pl': '«traer» hace el pasado traje, trajeron, con j (no «trayeron»)',
  'ducir-pl': 'los verbos en -ducir hacen el pasado con j: conduje, condujeron (no «conducieron»)',
  'hacer-pl': '«hacer» es irregular en el pasado y se escribe con h: hice, hicieron (no «hacieron»)',
  haber: 'cuando «haber» dice que algo existe, va siempre en singular, aunque lo que sigue sea plural: hubo fuegos, no «hubieron»',
  'haber-b': '«haber» se escribe con b, y sus formas también cuando suena la b: hubo, había',
};

// nivel|frase con _|buena|mala:idError,mala:idError,mala:idError|razón+razón
const LINEAS_FORMA = [
  // Nivel 1: la letra × la -s de más con «tú»
  '1|¿Ayer _ el autobús n.º 33?|cogiste|cogistes:s-de-mas-en-preterito,cojiste:letra-en-forma-verbal,cojistes:dos-errores|ste+coger',
  '1|¿Tú _ ayer el examen de recuperación?|hiciste|hicistes:s-de-mas-en-preterito,iciste:letra-en-forma-verbal,icistes:dos-errores|ste+hacer',
  '1|Tú _ en mi casa el sábado, ¿no?|estuviste|estuvistes:s-de-mas-en-preterito,estubiste:letra-en-forma-verbal,estubistes:dos-errores|ste+estar',
  '1|¿Tú _ el regalo para Marta?|elegiste|elegistes:s-de-mas-en-preterito,elejiste:letra-en-forma-verbal,elejistes:dos-errores|ste+elegir',
  '1|¿Tú _ la ropa del tendedero?|recogiste|recogistes:s-de-mas-en-preterito,recojiste:letra-en-forma-verbal,recojistes:dos-errores|ste+recoger',
  '1|¿Tú _ fiebre el fin de semana?|tuviste|tuvistes:s-de-mas-en-preterito,tubiste:letra-en-forma-verbal,tubistes:dos-errores|ste+tener',
  '1|¿Tú _ ayer al entrenamiento de baloncesto?|viniste|vinistes:s-de-mas-en-preterito,biniste:letra-en-forma-verbal,binistes:dos-errores|ste+venir',
  '1|¿Tú me _ que hoy no había clase?|dijiste|dijistes:s-de-mas-en-preterito,digiste:letra-en-forma-verbal,digistes:dos-errores|ste+decir',
  '1|¿Tú _ los bocadillos para la excursión?|trajiste|trajistes:s-de-mas-en-preterito,tragiste:letra-en-forma-verbal,tragistes:dos-errores|ste+traer',
  '1|¿Tú _ con la profesora de Música?|hablaste|hablastes:s-de-mas-en-preterito,ablaste:letra-en-forma-verbal,ablastes:dos-errores|ste+hablar',
  '1|¿Tú _ ayer la redacción de Lengua?|escribiste|escribistes:s-de-mas-en-preterito,escriviste:letra-en-forma-verbal,escrivistes:dos-errores|ste+escribir',
  '1|Tú _ muy bien el problema.|resolviste|resolvistes:s-de-mas-en-preterito,resolbiste:letra-en-forma-verbal,resolbistes:dos-errores|ste+resolver',
  '1|¿Tú _ mi mensaje de anoche?|recibiste|recibistes:s-de-mas-en-preterito,reciviste:letra-en-forma-verbal,recivistes:dos-errores|ste+recibir',
  // Nivel 2: la forma irregular × la -s de más
  '2|¿Tú _ hasta el pueblo de al lado?|anduviste|anduvistes:s-de-mas-en-preterito,andaste:forma-regularizada,andastes:dos-errores|ste+andar',
  '2|¿Tú _ el kart en la feria?|condujiste|condujistes:s-de-mas-en-preterito,conduciste:forma-regularizada,conducistes:dos-errores|ste+conducir',
  '2|¿Tú _ el texto del inglés al español?|tradujiste|tradujistes:s-de-mas-en-preterito,traduciste:forma-regularizada,traducistes:dos-errores|ste+conducir',
  '2|¿Cómo _ tú que era mi cumpleaños?|supiste|supistes:s-de-mas-en-preterito,sabiste:forma-regularizada,sabistes:dos-errores|ste+saber',
  '2|¿Dónde _ tú las llaves de casa?|pusiste|pusistes:s-de-mas-en-preterito,poniste:forma-regularizada,ponistes:dos-errores|ste+poner',
  '2|¿Por qué no _ tú venir a la fiesta?|quisiste|quisistes:s-de-mas-en-preterito,queriste:forma-regularizada,queristes:dos-errores|ste+querer',
  '2|¿Al final _ tú en el coche con las maletas?|cupiste|cupistes:s-de-mas-en-preterito,cabiste:forma-regularizada,cabistes:dos-errores|ste+caber',
  '2|¿Tú _ la llave en la cerradura?|introdujiste|introdujistes:s-de-mas-en-preterito,introduciste:forma-regularizada,introducistes:dos-errores|ste+conducir',
  '2|¿Tú _ la mejor nota de la clase?|obtuviste|obtuvistes:s-de-mas-en-preterito,obteniste:forma-regularizada,obtenistes:dos-errores|ste+obtener',
  '2|¿Tú _ la idea de ir al museo?|propusiste|propusistes:s-de-mas-en-preterito,proponiste:forma-regularizada,proponistes:dos-errores|ste+proponer',
  '2|¿Tú _ que llovería, verdad?|supusiste|supusistes:s-de-mas-en-preterito,suponiste:forma-regularizada,suponistes:dos-errores|ste+suponer',
  '2|¿Tú _ la calma durante el examen?|mantuviste|mantuvistes:s-de-mas-en-preterito,manteniste:forma-regularizada,mantenistes:dos-errores|ste+mantener',
  '2|¿Tú _ el nudo de los cordones?|deshiciste|deshicistes:s-de-mas-en-preterito,deshaciste:forma-regularizada,deshacistes:dos-errores|ste+deshacer',
  // Nivel 3: la 3.ª persona del plural, con tres malas reales
  '3|Mis tíos me _ que vendrían el domingo.|dijeron|dijieron:ieron-tras-j,digeron:letra-en-forma-verbal,decieron:forma-regularizada|jeron+decir-pl',
  '3|Mis primos _ una tarta de chocolate.|trajeron|trajieron:ieron-tras-j,trageron:letra-en-forma-verbal,trayeron:forma-regularizada|jeron+traer-pl',
  '3|Mis padres _ toda la noche hasta Granada.|condujeron|condujieron:ieron-tras-j,condugeron:letra-en-forma-verbal,conducieron:forma-regularizada|jeron+ducir-pl',
  '3|Los alumnos _ el poema al francés.|tradujeron|tradujieron:ieron-tras-j,tradugeron:letra-en-forma-verbal,traducieron:forma-regularizada|jeron+ducir-pl',
  '3|Las fábricas _ menos basura este año.|produjeron|produjieron:ieron-tras-j,produgeron:letra-en-forma-verbal,producieron:forma-regularizada|jeron+ducir-pl',
  '3|Los profesores _ una regla nueva en clase.|introdujeron|introdujieron:ieron-tras-j,introdugeron:letra-en-forma-verbal,introducieron:forma-regularizada|jeron+ducir-pl',
  '3|Mis tías _ que estábamos enfadados.|dedujeron|dedujieron:ieron-tras-j,dedugeron:letra-en-forma-verbal,deducieron:forma-regularizada|jeron+ducir-pl',
  '3|Los coches _ la velocidad al ver el radar.|redujeron|redujieron:ieron-tras-j,redugeron:letra-en-forma-verbal,reducieron:forma-regularizada|jeron+ducir-pl',
  '3|Los alumnos _ en el laboratorio el experimento del libro.|reprodujeron|reprodujieron:ieron-tras-j,reprodugeron:letra-en-forma-verbal,reproducieron:forma-regularizada|jeron+ducir-pl',
  '3|Los vecinos _ ruido toda la noche.|hicieron|hacieron:forma-regularizada,icieron:letra-en-forma-verbal,acieron:dos-errores|hacer-pl+hacer',
  '3|Los niños _ el castillo de arena en un minuto.|deshicieron|deshacieron:forma-regularizada,desicieron:letra-en-forma-verbal,desacieron:dos-errores|hacer-pl+deshacer',
  '3|El sábado _ fuegos artificiales en el puerto.|hubo|hubieron:haber-en-plural,huvo:letra-en-forma-verbal,huvieron:dos-errores|haber+haber-b',
];

function leerFormaCuatro(linea) {
  const [nivel, frase, buena, malas, razones] = linea.split('|');
  const m = leerMalas(malas);
  return { nivel: Number(nivel), frase, buena, malas: m, opciones: [buena, ...m.map(([forma]) => forma)], razones: razones.split('+') };
}

export const FORMA = LINEAS_FORMA.map(leerFormaCuatro);

export function explicacionFormaCuatro(item) {
  const [r1, r2] = item.razones.map(r => RAZONES[r]);
  return `<b>${item.buena}</b>: ${r1}; y ${r2}.`;
}

export const ayudaFormaCuatro = ayudaFrase(explicacionFormaCuatro);

// --- Ejercicio 7: escribe el verbo ------------------------------------------------------

/** El marcador de tiempo que fija el pasado: cada frase lleva uno. Solo pasado: «el sábado» a secas vale también para el que viene. */
export const MARCADORES = ['ayer', 'anoche', 'pasado'];

/**
 * Los límites que cierran el hecho y dejan fuera el imperfecto (lista cerrada; reabierta del 2-12).
 * No están, a propósito: «y» con otro pretérito, «por fin», «por primera vez», «tras…».
 */
export const LIMITES = [
  /\ben (solo )?(un|una|media|dos|tres|cinco|diez|veinte) (segundos?|minutos?|horas?|días?)\b/i, // en diez minutos
  /\bdurante\b/i,
  /\b(dos|tres|cuatro|cinco|diez) veces\b/i,
  /\bseguid[oa]s\b/i,
  /\b(dos|tres|cuatro|cinco|diez|veinte) (horas|kilómetros)\b/i, // estuve dos horas; anduvieron veinte kilómetros
  /\benter[oa]\b/i,
  /\bde repente\b/i,
  /\ben cuanto\b/i,
];

/** Los ítems del 7 sin límite de `LIMITES` ni imperfecto en `validas`, uno a uno con su motivo. */
export const SIN_LIMITE = {
  anduve: 'la frase de Juan Luis: «hoy no he andado casi nada, pero ayer…» cuenta el día entero, y «un montón» lo cierra',
  tuve: 'un accidente pasa en un momento: «tenía un accidente» no cuenta algo que ya pasó',
  puso: 'ponerse el jersey es cosa de un momento; «se ponía» sería costumbre, y «ayer» no la deja',
  cayó: 'caerse pasa en un momento, y la frase cuenta la caída, no lo que pasaba entonces',
  hubo: '«dos apagones» cuenta los sucesos: «había dos apagones» no cabe',
  yendo: 'el gerundio no es pasado: no tiene imperfecto que se le cruce',
};

// nivel|infinitivo|frase con _|buena|[otras válidas, con comas]|[malas conocidas: forma:idError, con comas]|explicación ({b} = la buena)
const LINEAS_ESCRIBE = [
  // Nivel 1: pretéritos muy frecuentes y los que cambian de letra
  '1|llegar|Ayer yo _ del instituto a casa en diez minutos.|llegué||llegé:letra-en-forma-verbal,llege:letra-en-forma-verbal|«llegar» cambia la g por gu delante de e, para que siga sonando como en «gato»: {b}.',
  '1|empezar|El lunes pasado yo _ a leer un libro de aventuras en cuanto llegué a casa.|empecé||empezé:letra-en-forma-verbal,empeze:letra-en-forma-verbal|«empezar» cambia la z por c delante de e: {b}.',
  '1|buscar|Anoche yo _ mis gafas por toda la casa durante una hora.|busqué||buscé:letra-en-forma-verbal,busce:letra-en-forma-verbal|«buscar» cambia la c por qu delante de e, para que siga sonando como «k»: {b}.',
  '1|hacer|Ayer yo _ los deberes en media hora.|hice||ice:letra-en-forma-verbal,hize:letra-en-forma-verbal,hací:forma-regularizada|«hacer» es irregular en el pasado y lleva h, como todas sus formas: {b}, hiciste, hizo.',
  '1|decir|Anoche, en cuanto mi madre llegó a casa, yo le _ toda la verdad.|dije||dige:letra-en-forma-verbal,decí:forma-regularizada|«decir» hace el pasado {b}, dijiste, dijo, con j.',
  '1|ir|El verano pasado yo _ al cine cinco veces con mis primas.|fui|||«ir» hace el pasado {b}, fuiste, fue; {b} tiene una sola sílaba y no lleva tilde.',
  '1|tener|El martes pasado yo _ un accidente con la bici.|tuve||tube:letra-en-forma-verbal,tení:forma-regularizada|«tener» es irregular en el pasado, y se escribe con v: {b}, tuviste, tuvo.',
  '1|estar|Ayer yo _ dos horas en la biblioteca.|estuve||estube:letra-en-forma-verbal,estaba:otro-tiempo|«estar» es irregular en el pasado, y se escribe con v: {b}, estuviste, estuvo.',
  '1|poner|Anoche yo _ la mesa en dos minutos.|puse||poní:forma-regularizada,puze:letra-en-forma-verbal|«poner» es irregular en el pasado: {b}, pusiste, puso.',
  '1|venir|El domingo pasado yo _ andando desde el pueblo en una hora.|vine||bine:letra-en-forma-verbal,vení:forma-regularizada|«venir» es irregular en el pasado y se escribe con v, como todas sus formas: {b}, viniste, vino.',
  '1|poder|Ayer yo _ abrir el bote de mermelada en cuanto le di unos golpecitos.|pude||podí:forma-regularizada|«poder» es irregular en el pasado: {b}, pudiste, pudo.',
  '1|sacar|Ayer yo _ al perro a pasear tres veces.|saqué||sacé:letra-en-forma-verbal,sace:letra-en-forma-verbal|«sacar» cambia la c por qu delante de e, para que siga sonando como «k»: {b}.',
  '1|tocar|Anoche yo _ el piano dos horas seguidas.|toqué||tocé:letra-en-forma-verbal,toce:letra-en-forma-verbal|«tocar» cambia la c por qu delante de e, para que siga sonando como «k»: {b}.',
  '1|jugar|Ayer yo _ un partido entero de portero.|jugué||jugé:letra-en-forma-verbal,juge:letra-en-forma-verbal|«jugar» cambia la g por gu delante de e, para que siga sonando como en «gato»: {b}.',
  '1|cruzar|Ayer yo _ la piscina buceando dos veces seguidas.|crucé||cruzé:letra-en-forma-verbal,cruze:letra-en-forma-verbal|«cruzar» cambia la z por c delante de e: {b}.',
  '1|hacer|Ayer mi hermano _ dos tartas él solo en una hora.|hizo||izo:letra-en-forma-verbal,hiso:letra-en-forma-verbal,hació:forma-regularizada|«hacer» es irregular en el pasado y lleva h, como todas sus formas: hice, hiciste, {b}. La z de {b} sale de la c de «hacer».',
  '1|venir|Ayer mi prima _ en bici a mi casa en solo diez minutos.|vino||bino:letra-en-forma-verbal,venió:forma-regularizada|«venir» es irregular en el pasado y se escribe con v: vine, viniste, {b}.',
  // Nivel 2: irregulares
  '2|andar|Hoy no he andado casi nada, pero ayer _ un montón.|anduve||andé:forma-regularizada,andube:letra-en-forma-verbal|«andar» es irregular en el pasado: {b}, anduviste, anduvo, con v como tuve y estuve. «Andé» no existe.',
  '2|conducir|El verano pasado, en la feria, yo _ un coche de choque durante cinco minutos.|conduje||conducí:forma-regularizada,condugé:letra-en-forma-verbal,conduge:letra-en-forma-verbal|los verbos en -ducir hacen el pasado con j: {b}, condujiste, condujo.',
  '2|traer|El mes pasado yo _ a clase la pelota de baloncesto tres veces.|traje||traí:forma-regularizada,trage:letra-en-forma-verbal|«traer» hace el pasado {b}, trajiste, trajo, con j.',
  '2|saber|Ayer yo _ la noticia en cuanto encendí la radio.|supe||sabí:forma-regularizada|«saber» es irregular en el pasado: {b}, supiste, supo.',
  '2|estar|Ayer mi abuela _ tres horas en la sala de espera del médico.|estuvo||estubo:letra-en-forma-verbal,estaba:otro-tiempo|«estar» es irregular en el pasado, y se escribe con v: estuve, estuviste, {b}.',
  '2|dormir|Anoche mi abuelo _ diez horas seguidas.|durmió||dormió:forma-regularizada|«dormir» cambia la o por u en el pasado de él y de ellos: {b}, durmieron.',
  '2|pedir|Ayer en el restaurante Lucía _ postre dos veces.|pidió||pedió:forma-regularizada|«pedir» cambia la e por i en el pasado de él y de ellos: {b}, pidieron.',
  '2|leer|El domingo pasado mi abuela _ tres capítulos seguidos de su novela.|leyó||leió:letra-en-forma-verbal|entre dos vocales, la i de la terminación se escribe y: {b}, de «leer». Y lleva tilde, porque es aguda y acaba en vocal.',
  '2|caer|Ayer Marta se _ por las escaleras del patio y se torció el tobillo.|cayó||caió:letra-en-forma-verbal|entre dos vocales, la i de la terminación se escribe y: {b}, de «caer». «Calló», con ll, es de «callar».',
  '2|oír|Anoche, de repente, mi padre _ un ruido en la cocina.|oyó||oió:letra-en-forma-verbal|entre dos vocales, la i de la terminación se escribe y: {b}, de «oír».',
  '2|repetir|El lunes pasado la profesora _ la explicación dos veces.|repitió||repetió:forma-regularizada|«repetir» cambia la e por i en el pasado de él y de ellos: {b}, repitieron.',
  '2|servir|Anoche el camarero nos _ la cena en diez minutos.|sirvió||servió:forma-regularizada,sirbió:letra-en-forma-verbal|«servir» cambia la e por i en el pasado de él y de ellos, y se escribe con v (es una de las excepciones de -bir): {b}.',
  '2|elegir|Ayer, en cuanto vio el vestido azul, mi prima lo _ para la boda.|eligió||elegió:forma-regularizada,elijió:letra-en-forma-verbal|«elegir» cambia la e por i en el pasado de él y de ellos, y lleva g delante de i: {b}.',
  '2|poner|Ayer mi hermano se _ el jersey del revés y nadie se lo dijo en todo el día.|puso||ponió:forma-regularizada,puzo:letra-en-forma-verbal|«poner» es irregular en el pasado: puse, pusiste, {b}.',
  '2|traducir|Ayer yo _ una canción entera del inglés al español en veinte minutos.|traduje||traducí:forma-regularizada,traduge:letra-en-forma-verbal|los verbos en -ducir hacen el pasado con j: {b}, tradujiste, tradujo.',
  '2|traer|Ayer mi madre nos _ churros para desayunar y nos los comimos todos.|trajo|traía|trayó:forma-regularizada,trago:letra-en-forma-verbal|«traer» hace el pasado traje, trajiste, {b}, con j. («Traía» también vale aquí.)',
  '2|detener|Ayer el árbitro _ el partido dos veces por la lluvia.|detuvo||detenió:forma-regularizada,detubo:letra-en-forma-verbal|«detener» se conjuga como «tener», con v: detuve, detuviste, {b}.',
  // Nivel 3: los difíciles
  '3|traducir|Ayer los alumnos de 2.º _ al inglés una escena de teatro en dos horas.|tradujeron||tradujieron:letra-en-forma-verbal,traducieron:forma-regularizada|los verbos en -ducir hacen el pasado con j, y en ese pasado, detrás de la j, va -eron, sin i: {b}.',
  '3|andar|El sábado pasado mis tíos _ veinte kilómetros por la costa.|anduvieron||andaron:forma-regularizada,andubieron:letra-en-forma-verbal|«andar» es irregular en el pasado, con v: anduve, {b}.',
  '3|satisfacer|Ayer mi hermano _ su curiosidad en cuanto abrió el regalo.|satisfizo||satisfació:forma-regularizada|«satisfacer» se conjuga como «hacer»: hizo, {b}.',
  '3|deshacer|Ayer el sol _ el muñeco de nieve en dos horas.|deshizo||deshació:forma-regularizada,desizo:letra-en-forma-verbal|«deshacer» se conjuga como «hacer» y lleva h: deshice, {b}.',
  '3|prever|Ayer mi abuelo _ la tormenta en cuanto vio las nubes negras.|previó||preveyó:forma-regularizada|«prever» es «ver antes» y se conjuga como «ver»: vio, {b}; nunca como «leer» (preveyó).',
  '3|caber|Anoche, por fin, todos los platos _ en el lavavajillas.|cupieron|cabían|cabieron:forma-regularizada,cupieran:otro-tiempo|«caber» es irregular en el pasado: cupe, cupo, {b}. («Cabían» también vale aquí.)',
  '3|reducir|Ayer la tienda _ a la mitad el precio de los juguetes en cuanto abrió las puertas.|redujo||redució:forma-regularizada,redugo:letra-en-forma-verbal|los verbos en -ducir hacen el pasado con j: reduje, {b}.',
  '3|haber|Ayer por la tarde _ dos apagones en el barrio.|hubo||hubieron:haber-en-plural,huvo:letra-en-forma-verbal|cuando «haber» dice que algo existe, va siempre en singular, aunque lo que sigue sea plural: {b} dos apagones. Y se escribe con b.',
  '3|ir|Ayer, _ al instituto, me encontré con Laura.|yendo||llendo:letra-en-forma-verbal,iendo:letra-en-forma-verbal|el gerundio de «ir» es {b}, con y (como cayendo o leyendo).',
  '3|contradecir|Ayer, en el debate de clase, Irene me _ dos veces.|contradijo||contradició:forma-regularizada,contradigo:otro-tiempo|«contradecir» se conjuga como «decir»: dijo, {b}.',
  '3|predecir|El domingo pasado, en cuanto vio la alineación, mi tío _ el resultado del partido.|predijo||predició:forma-regularizada,predigo:otro-tiempo|«predecir» se conjuga como «decir»: dijo, {b}.',
  '3|distraer|Ayer un perro me _ dos veces en mitad del partido.|distrajo||distrayó:forma-regularizada,distrago:letra-en-forma-verbal|«distraer» se conjuga como «traer»: trajo, {b}.',
  '3|intervenir|Ayer el director _ dos veces en la reunión de padres.|intervino||intervenió:forma-regularizada,interbino:letra-en-forma-verbal|«intervenir» se conjuga como «venir»: vino, {b}.',
  '3|proponer|El viernes pasado, en cuanto entró en clase, mi tutora nos _ una excursión al Museo de la Ciencia.|propuso||proponió:forma-regularizada|«proponer» se conjuga como «poner»: puso, {b}.',
  '3|obtener|El curso pasado mi hermana _ dos veces la mejor nota de la clase.|obtuvo||obtenió:forma-regularizada,obtubo:letra-en-forma-verbal|«obtener» se conjuga como «tener», con v: tuvo, {b}.',
  '3|conducir|Ayer mis padres _ cinco horas para llegar a Madrid.|condujeron||conducieron:forma-regularizada,condujieron:letra-en-forma-verbal|los verbos en -ducir hacen el pasado con j, y en ese pasado, detrás de la j, va -eron, sin i: {b}.',
  '3|traer|Anoche mis primos _ pasteles para todos y no sobró ninguno.|trajeron|traían|trayeron:forma-regularizada,trajieron:letra-en-forma-verbal|«traer» hace el pasado traje, trajo, {b}, con j, y detrás de la j va -eron, sin i. («Traían» también vale aquí.)',
];

function leerEscribe(linea) {
  const [nivel, pista, frase, buena, validas, malas, explica] = linea.split('|');
  return {
    nivel: Number(nivel), pista, frase, buena,
    validas: validas ? validas.split(',') : [],
    malas: malas ? leerMalas(malas) : [],
    explica,
  };
}

export const ESCRIBE = LINEAS_ESCRIBE.map(leerEscribe);

/** La primera letra en mayúscula, aunque la explicación empiece por comillas («caber» → «Caber»). */
const conMayusculaInicial = texto => texto.replace(/^([«"¿¡(]*)(\p{L})/u, (_, signos, letra) => signos + letra.toLocaleUpperCase('es'));

export const explicacionEscribe = item => conMayusculaInicial(item.explica.replaceAll('{b}', `<b>${item.buena}</b>`));

/** El `idError` de lo escrito: el de la mala conocida, o nada (y la pieza pone el suyo: sin tilde, tilde de más, otra). */
export const idErrorEscribe = (item, escrito) => item.malas.find(([forma]) => forma === String(escrito).trim().toLocaleLowerCase('es'))?.[1] ?? null;

export const ayudaEscribe = ayudaFrase(explicacionEscribe);

// --- Generadores ----------------------------------------------------------------------

/**
 * El generador de un banco: elige un ítem según los puntos y las vidas (`elegirDeNivel`) y, si el
 * ítem tiene opciones, las baraja. Ítem: { i, nivel, orden? }: `i`, la posición en el banco; `nivel`,
 * el del alumno (para la etiqueta); `orden`, los botones. `forzado` es la función del `?nivel=`
 * (por defecto la de la base; los tests pasan la suya).
 */
export function generadorDe(banco, forzado = nivelForzado) {
  return (rng, sesion) => {
    const { item, actual } = elegirDeNivel(rng, banco, sesion, { forzado: forzado() });
    const i = banco.indexOf(item);
    return item.opciones ? { i, nivel: actual, orden: rng.barajar(item.opciones) } : { i, nivel: actual };
  };
}

/** Dónde está cada banco, por ejercicio, para los tests. */
export const BANCOS = { bir: BIR, formasBV: FORMAS_BV, formasGJ: FORMAS_GJ, letra: LETRA, tilde: TILDE, forma: FORMA, escribe: ESCRIBE };
