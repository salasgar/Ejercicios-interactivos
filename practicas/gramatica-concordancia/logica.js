// Gramática: la concordancia (tarea 248, 2026-12-01). Lógica: los cuatro bancos, cada ítem con
// `nivel: 1 | 2 | 3`, los generadores (con `elegirDeNivel` de ../_comun/nivel.js), las
// explicaciones ligadas al ítem, los `idError` y la ayuda del «No lo sé». Todo puro (sin DOM):
// lo prueba tests/practicas-gramatica-concordancia.test.js.
//
//   1. El sujeto y el verbo           banco SUJETO (frase con hueco; las dos formas del verbo)
//   2. El, la y los adjetivos         banco ADJETIVOS (hueco; las dos formas del adjetivo o del determinante)
//   3. Cuando el sujeto se esconde    banco ESCONDIDO (hueco; sujeto detrás del verbo, haber y hacer)
//   4. La frase de respuesta          banco RESPUESTAS (un problema resuelto y tres frases de respuesta)
//
// Condición de la gramática (alta del 1-12): solo errores que la norma da por incorrectos sin
// matices. Lo que la norma admite de dos maneras está en LISTA_NEGRA_GRAMATICA (docs/practicas-ortografia.md,
// §6, «Gramática: lo que nunca es distractor») y no sale en ningún ítem. Cuidado al añadir frases:
//   - Léela con las dos opciones puestas: solo una puede valer, también leída de otra manera
//     («En mi barrio ha abierto muchas tiendas» vale si el sujeto es «él»: fuera).
//   - Nada de colectivos o cuantificadores con «de» + plural (la mayoría de, un grupo de, la mitad de…),
//     ni sujetos con «o», «ni… ni», «junto con» o «con»; ni «tú y Ana» (vais / van), ni «vosotros».
//   - Sujetos coordinados, solo delante del verbo: «Me gusta el cine y el teatro» se admite.
//   - «Cada uno de los grupos preparan»: el DPD («cada») lo da por menos recomendable, no por incorrecto.
//     Nunca de mala el verbo en plural tras «cada uno / cada una de…»; con «cada» + nombre, sí («cada aula tienen»).
//   - Ni adjetivos que también son adverbios («son igual», «salieron normal»): la mala, una forma que no pueda serlo.
//   - Ni «un aula» ni «una aula» (valen los dos); «medio» y «bastante» como adverbios, fuera
//     (el DPD dice «debe evitarse», no «es incorrecto»).
//   - El hueco nunca va al principio. Nombres de persona inventados y solo el nombre de pila.

import { elegirDeNivel } from '../_comun/nivel.js';

/**
 * Lo que nunca es distractor en gramática: patrones que, si aparecen en una frase o en una
 * opción, la dejan fuera (o no se dejan detectar con seguridad). Cada uno con su motivo.
 */
export const LISTA_NEGRA_GRAMATICA = [
  [/\b(la mayor[ií]a|el resto|la mitad|un grupo|el grupo|un mont[oó]n|la mayor parte|un tercio|un cuarto|una parte|parte|un n[uú]mero|el n[uú]mero|una serie|un par|una docena|un conjunto|una cantidad|la totalidad|un 50|el \d+) de\b/i, 'colectivo o cuantificador con «de» + plural: concordancia doble admitida'],
  [/%/, 'porcentaje como sujeto: concordancia doble admitida'],
  [/\d+,\d/, 'decimal con unidad: «1,5 litros / litro»'],
  [/\bcero\b/i, 'cero con unidad'],
  [/(^|[\s¿¡])ni\s.*\sni\s/i, 'sujeto con «ni… ni»'],
  [/\bjunto con\b|\basí como\b|\btanto\b.*\bcomo\b/i, 'sujeto con «junto con», «así como», «tanto… como»'],
  [/\buno de los que\b|\buna de las que\b|\bde los que\b|\bde las que\b/i, '«uno de los que…», «yo soy de los que…»'],
  [/\bninguno de nosotros\b|\bcada uno de (nosotros|vosotros)\b/i, 'persona doble admitida'],
  // «Tú y yo» + nosotros sí vale (la 1.ª persona manda): solo se excluye «tú y Ana», «Ana y tú».
  [/(^|[\s¿¡])tú\s+y\s+(?!yo(\s|$))|\sy\s+tú(\s|[.,?!]|$)/i, '«tú y Ana vais / van»: variante regional'],
  [/(^|[\s¿¡])(vosotros|vosotras|ustedes)(\s|[.,?!]|$)/i, 'segunda persona del plural: variante regional'],
  [/\b(un|una|algún|alguna|ningún|ninguna) (aula|área|agua|águila|hacha|hambre|ala|alma|arma|ancla|hada|haba)\b/i, '«un aula / una aula»: las dos valen'],
  [/\b(el|la|un|una|los|las) (mar|azúcar|sartén|radio|maratón|calor|interrogante|reuma|pijama|margen|arte|orden|cometa|capital|médico|juez)\b/i, 'género vacilante o doble'],
  [/\b(naranja|naranjas|rosa|rosas|violeta|violetas|lila|lilas|turquesa|malva|granate|fucsia|beis|crema|salmón|punta|puntas)\b/i, 'colores y aposiciones: camisetas naranja / naranjas'],
  [/(^|\s)se\s+(vende|venden|necesita|necesitan|alquila|alquilan|busca|buscan|hacen|llenan|forman)\b/i, 'pasiva refleja: se vende / se venden pisos'],
  [/\b(tuviese|hubiese|fuese|estuviese|pudiese|hiciese)\b/i, '-ra / -se: las dos valen'],
  [/\b(por lo tanto|distinto a|diferente a|de acuerdo a|a por|quizás|adentro|más mayor)\b/i, 'variantes admitidas'],
  [/\b(sentaros|iros|idos|callaros|levantaros)\b/i, 'imperativos con -ros'],
  [/\bmedi[ao]\s+(dormid|abiert|cerrad|muert|loc)/i, '«medio» adverbio: el DPD dice «debe evitarse», no «es incorrecto»'],
  [/\bbastantes?\s+(car|buen|mal|difícil|fácil|grand)/i, '«bastante» adverbio: el DPD dice «debe evitarse»'],
];

/** El motivo del primer patrón de la lista negra que encaja con `texto`, o null. Los sujetos con «o» se miran a mano. */
export const motivoListaNegra = texto => LISTA_NEGRA_GRAMATICA.find(([re]) => re.test(texto))?.[1] ?? null;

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

const ayudaHueco = (item, regla, explicacion) => `<p>${regla}</p>
  <p>${explicacion}</p><p>Con la palabra puesta: «${fraseCitada(rellenar(item.frase, `<b>${item.buena}</b>`))}». La respuesta es <b>${item.buena}</b>.</p>`;

// --- Ejercicio 1: el sujeto y el verbo -----------------------------------------------------------

/** Cómo se dice el número del sujeto en la explicación. */
const RASGO_SUJETO = { sg: 'singular', pl: 'plural', '1pl': 'como «nosotros»' };

/**
 * Ítems de un mismo error: [frase, buena, mala, sujeto, nota]. `num`: el número del sujeto
 * (sg, pl, o 1pl si equivale a «nosotros»); `nota`, lo que hay que ver en esa frase.
 */
const sv = (nivel, error, num, filas) => filas.map(([frase, buena, mala, sujeto, nota = '']) => ({ nivel, error, num, frase, buena, mala, sujeto, nota }));

export const SUJETO = [
  // --- Nivel 1: el sujeto pegado al verbo, sujetos con «y», «mi hermano y yo» y los colectivos sin complemento.
  ...sv(1, 'verbo-singular-sujeto-plural', 'pl', [
    ['Los alumnos de 1.º A _ examen de Inglés mañana.', 'tienen', 'tiene', 'los alumnos de 1.º A'],
    ['Mis primos _ en un pueblo de Albacete.', 'viven', 'vive', 'mis primos'],
    ['Ana y Luis _ tarde a la primera clase.', 'llegaron', 'llegó', 'Ana y Luis', 'Son dos personas unidas por «y».'],
    ['Las ventanas _ abiertas toda la mañana.', 'estuvieron', 'estuvo', 'las ventanas'],
    ['Mis padres _ al instituto el viernes por la tarde.', 'vienen', 'viene', 'mis padres'],
    ['Esos perros _ toda la noche.', 'ladran', 'ladra', 'esos perros'],
    ['Marta y su hermana _ al baloncesto los sábados.', 'juegan', 'juega', 'Marta y su hermana', 'Son dos personas unidas por «y».'],
    ['Los libros nuevos _ en la estantería de la clase.', 'están', 'está', 'los libros nuevos'],
  ]),
  ...sv(1, 'verbo-plural-sujeto-singular', 'sg', [
    ['Mi abuela _ unas croquetas buenísimas.', 'hace', 'hacen', 'mi abuela'],
    ['El autobús _ a las ocho menos cuarto.', 'sale', 'salen', 'el autobús'],
    ['Mi hermano pequeño _ en 3.º de Primaria.', 'está', 'están', 'mi hermano pequeño'],
    ['La profesora _ los exámenes corregidos los lunes.', 'devuelve', 'devuelven', 'la profesora', '«Los exámenes» es lo que devuelve, no quién.'],
  ]),
  ...sv(1, 'verbo-plural-con-colectivo', 'sg', [
    ['La gente _ que mañana va a llover.', 'dice', 'dicen', 'la gente', '«Gente» habla de muchas personas, pero la palabra es singular.'],
    ['Mi familia _ en un piso cerca del instituto.', 'vive', 'viven', 'mi familia', '«Familia» habla de varias personas, pero la palabra es singular.'],
    ['El equipo _ el partido del sábado por dos goles.', 'ganó', 'ganaron', 'el equipo', '«Equipo» habla de muchos jugadores, pero la palabra es singular.'],
    ['El público _ mucho al final de la obra.', 'aplaudió', 'aplaudieron', 'el público', '«Público» habla de mucha gente, pero la palabra es singular.'],
    ['El coro del instituto _ en el festival de Navidad.', 'canta', 'cantan', 'el coro del instituto', '«Coro» habla de muchos cantantes, pero la palabra es singular.'],
  ]),
  ...sv(1, 'persona-equivocada', '1pl', [
    ['Mi hermano y yo _ al instituto andando.', 'vamos', 'van', 'mi hermano y yo', 'Si en el sujeto está «yo», el verbo va con «nosotros».'],
    ['Mi prima y yo _ en el mismo equipo de voleibol.', 'jugamos', 'juegan', 'mi prima y yo', 'Si en el sujeto está «yo», el verbo va con «nosotros».'],
  ]),

  // --- Nivel 2: un complemento con otro número entre el sujeto y el verbo; «cada» y «todo el mundo».
  ...sv(2, 'concuerda-con-el-complemento', 'sg', [
    ['La puerta de los baños _ rota desde ayer.', 'está', 'están', 'la puerta de los baños', '«De los baños» solo dice de qué es la puerta.'],
    ['El precio de las entradas _ mucho en verano.', 'sube', 'suben', 'el precio de las entradas', '«De las entradas» solo dice de qué es el precio.'],
    ['La caja de los rotuladores _ en mi mochila.', 'está', 'están', 'la caja de los rotuladores', '«De los rotuladores» solo dice qué caja es.'],
    ['El profesor de mis hermanos _ muy simpático.', 'es', 'son', 'el profesor de mis hermanos', '«De mis hermanos» solo dice qué profesor es.'],
    ['El color de sus zapatillas _ muy llamativo.', 'es', 'son', 'el color de sus zapatillas', '«De sus zapatillas» solo dice de qué es el color.'],
    ['La madre de mis amigos _ en una farmacia.', 'trabaja', 'trabajan', 'la madre de mis amigos', '«De mis amigos» solo dice de quién es madre.'],
    ['El ruido de las motos no me _ dormir.', 'deja', 'dejan', 'el ruido de las motos', 'Lo que no me deja dormir es el ruido: «de las motos» solo dice de qué es.'],
    ['El dueño de los perros _ por el parque cada tarde.', 'pasea', 'pasean', 'el dueño de los perros', '«De los perros» solo dice de qué es dueño.'],
  ]),
  ...sv(2, 'verbo-plural-sujeto-singular', 'sg', [
    ['Cada alumno _ su propio libro de lectura.', 'trae', 'traen', 'cada alumno', '«Cada» va con una sola cosa: cada alumno, uno por uno.'],
    ['Cada aula del instituto _ una pizarra digital.', 'tiene', 'tienen', 'cada aula del instituto', '«Cada» va con una sola cosa: cada aula, una por una.'],
    ['Cada profesor _ una llave de la sala de profesores.', 'tiene', 'tienen', 'cada profesor', '«Cada» va con una sola cosa: cada profesor, uno por uno.'],
    ['Todo el mundo _ que el examen era fácil.', 'dijo', 'dijeron', 'todo el mundo', '«Todo el mundo» habla de mucha gente, pero es singular.'],
  ]),
  ...sv(2, 'concuerda-con-el-complemento', 'pl', [
    ['Los deberes de Lengua _ largos esta semana.', 'son', 'es', 'los deberes de Lengua', '«De Lengua» solo dice de qué son.'],
    ['Las notas del examen _ el viernes.', 'salen', 'sale', 'las notas del examen', '«Del examen» solo dice de qué son las notas.'],
    ['Los jugadores del equipo _ muy cansados.', 'llegaron', 'llegó', 'los jugadores del equipo', '«Del equipo» solo dice de qué equipo son.'],
    ['Las llaves de casa _ en el cajón de la entrada.', 'están', 'está', 'las llaves de casa', '«De casa» solo dice qué llaves son.'],
    ['Los cristales de la ventana _ empañados por el frío.', 'están', 'está', 'los cristales de la ventana', '«De la ventana» solo dice de dónde son.'],
    ['Las fotos de la excursión _ muy bonitas.', 'quedaron', 'quedó', 'las fotos de la excursión', '«De la excursión» solo dice de qué son las fotos.'],
    ['Los padres de Lucía _ en un restaurante.', 'trabajan', 'trabaja', 'los padres de Lucía', '«De Lucía» solo dice de quién son padres.'],
    ['Las zapatillas de mi hermano _ en la puerta.', 'están', 'está', 'las zapatillas de mi hermano', '«De mi hermano» solo dice de quién son.'],
    ['Los vecinos del quinto _ mucho ruido por la noche.', 'hacen', 'hace', 'los vecinos del quinto', '«Del quinto» solo dice de qué piso son.'],
  ]),

  // --- Nivel 3: sujetos largos, con una oración de relativo en medio, y «tú y yo».
  ...sv(3, 'concuerda-con-el-complemento', 'pl', [
    ['Los libros que me prestó mi prima _ muy divertidos.', 'son', 'es', 'los libros que me prestó mi prima', '«Que me prestó mi prima» va en medio y solo dice qué libros son.'],
    ['Los ejercicios que puso la profesora ayer _ difíciles.', 'eran', 'era', 'los ejercicios que puso la profesora ayer', '«Que puso la profesora ayer» va en medio y solo dice qué ejercicios son.'],
    ['Las preguntas que hizo el profesor _ muy fáciles.', 'fueron', 'fue', 'las preguntas que hizo el profesor', '«Que hizo el profesor» va en medio y solo dice qué preguntas son.'],
    ['Los alumnos que llegaron tarde a clase _ que firmar.', 'tuvieron', 'tuvo', 'los alumnos que llegaron tarde a clase', '«Que llegaron tarde a clase» solo dice qué alumnos son.'],
    ['Las fotos que subió mi hermana _ muy borrosas.', 'salieron', 'salió', 'las fotos que subió mi hermana', '«Que subió mi hermana» va en medio y solo dice qué fotos son.'],
    ['Los cuadernos que compré en la papelería _ de cuadros.', 'son', 'es', 'los cuadernos que compré en la papelería', '«Que compré en la papelería» va en medio y solo dice qué cuadernos son.'],
  ]),
  ...sv(3, 'persona-equivocada', '1pl', [
    ['Tú y yo _ en el mismo grupo de trabajo.', 'estamos', 'están', 'tú y yo', 'Si en el sujeto está «yo», el verbo va con «nosotros».'],
    ['El mes pasado, mis amigos y yo _ una excursión.', 'hicimos', 'hicieron', 'mis amigos y yo', 'Si en el sujeto está «yo», el verbo va con «nosotros».'],
    ['Lucas, Irene y yo _ el trabajo de Ciencias.', 'terminamos', 'terminaron', 'Lucas, Irene y yo', 'Si en el sujeto está «yo», el verbo va con «nosotros».'],
  ]),
  ...sv(3, 'concuerda-con-el-complemento', 'sg', [
    ['El chico que se sienta con mis primos _ muy bien al fútbol.', 'juega', 'juegan', 'el chico que se sienta con mis primos', '«Que se sienta con mis primos» solo dice qué chico es: quien juega es él.'],
    ['La película que vimos con los abuelos _ muy larga.', 'fue', 'fueron', 'la película que vimos con los abuelos', '«Que vimos con los abuelos» va en medio y solo dice qué película es.'],
    ['El libro de ejercicios que nos mandaron _ más de cien páginas.', 'tiene', 'tienen', 'el libro de ejercicios que nos mandaron', 'Las páginas son lo que tiene; quien las tiene es el libro.'],
    ['La mochila llena de libros _ muchísimo.', 'pesa', 'pesan', 'la mochila llena de libros', 'Lo que pesa es la mochila; «llena de libros» solo dice cómo está.'],
    ['El autobús que lleva a los alumnos _ a las ocho.', 'sale', 'salen', 'el autobús que lleva a los alumnos', '«Que lleva a los alumnos» va en medio y solo dice qué autobús es.'],
    ['Mi tía, que tiene tres hijos, _ en Lorca.', 'vive', 'viven', 'mi tía', '«Que tiene tres hijos» va entre comas y solo dice algo más de ella.'],
    ['La lista de los alumnos aprobados _ en el tablón.', 'está', 'están', 'la lista de los alumnos aprobados', '«De los alumnos aprobados» solo dice qué lista es.'],
    ['El entrenador de las chicas del equipo _ muy exigente.', 'es', 'son', 'el entrenador de las chicas del equipo', '«De las chicas del equipo» solo dice de quién es entrenador.'],
    ['El regalo que me trajeron mis primos _ precioso.', 'es', 'son', 'el regalo que me trajeron mis primos', '«Que me trajeron mis primos» va en medio y solo dice qué regalo es.'],
  ]),
];

/** «El sujeto es «la gente», singular: <b>dice</b>. «Gente» habla de…». */
export const explicacionSujeto = it =>
  `El sujeto es «${it.sujeto}», ${RASGO_SUJETO[it.num]}: <b>${it.buena}</b>.${it.nota ? ` ${it.nota}` : ''}`;

export const idErrorSujeto = it => it.error;

export const generarSujeto = generarHueco(SUJETO);

export const ayudaSujeto = it => ayudaHueco(it,
  'Busca el sujeto preguntando «¿quién?» al verbo y fíjate en su palabra principal: si es singular, el verbo va en singular; si es plural, en plural. Truco: cambia el sujeto de número y mira si el verbo tiene que cambiar.',
  explicacionSujeto(it));

// --- Ejercicio 2: el, la y los adjetivos ------------------------------------------------------------

/**
 * Ítems de un mismo error: [frase, buena, mala, nombre, rasgo, nota]. `forma`: lo que tiene la
 * buena (f, m, sg, pl, o el / la si el hueco es el artículo), para el equilibrio.
 */
const ad = (nivel, error, forma, filas) => filas.map(([frase, buena, mala, nombre, rasgo, nota = '']) => ({ nivel, error, forma, frase, buena, mala, nombre, rasgo, nota }));

const A_TONICA = 'El artículo «el» va delante de las palabras femeninas que empiezan por a tónica para que no choquen las dos aes, pero la palabra sigue siendo femenina.';
const DETERMINANTE_A_TONICA = 'Solo el artículo cambia a «el»: los demás determinantes y los adjetivos van en femenino.';

export const ADJETIVOS = [
  // --- Nivel 1: género y número del adjetivo lejos del nombre, y nombres que engañan (el problema, la mano).
  ...ad(1, 'genero-del-adjetivo', 'f', [
    ['Las camisetas del equipo son _.', 'rojas', 'rojos', 'camisetas', 'femenino plural'],
    ['La pizarra de mi clase está muy _.', 'limpia', 'limpio', 'pizarra', 'femenino singular'],
    ['Mis zapatillas de deporte son _.', 'blancas', 'blancos', 'zapatillas', 'femenino plural'],
    ['La sopa de la cena estaba muy _.', 'rica', 'rico', 'sopa', 'femenino singular'],
  ]),
  ...ad(1, 'genero-del-adjetivo', 'm', [
    ['Los pantalones del chándal están muy _.', 'sucios', 'sucias', 'pantalones', 'masculino plural'],
    ['Los exámenes de la evaluación fueron muy _.', 'largos', 'largas', 'exámenes', 'masculino plural', '«De la evaluación» no cuenta: el adjetivo va con «exámenes».'],
  ]),
  ...ad(1, 'numero-del-adjetivo', 'pl', [
    ['Los ejercicios de hoy son muy _.', 'fáciles', 'fácil', 'ejercicios', 'masculino plural'],
    ['Las mesas del comedor ya están _.', 'limpias', 'limpia', 'mesas', 'femenino plural'],
  ]),
  ...ad(1, 'numero-del-adjetivo', 'sg', [
    ['El bocadillo de calamares está _.', 'buenísimo', 'buenísimos', 'bocadillo', 'masculino singular', '«De calamares» no cuenta: el adjetivo va con «bocadillo».'],
  ]),
  ...ad(1, 'genero-de-problema-mapa', 'm', [
    ['Este problema es muy _.', 'largo', 'larga', 'problema', 'masculino, aunque acabe en -a («el problema»)'],
    ['El mapa de España está _ en la pared.', 'colgado', 'colgada', 'mapa', 'masculino, aunque acabe en -a («el mapa»)'],
    ['El tema de la redacción es muy _.', 'divertido', 'divertida', 'tema', 'masculino, aunque acabe en -a («el tema»)'],
    ['El día de la excursión fue muy _.', 'soleado', 'soleada', 'día', 'masculino, aunque acabe en -a («el día»)'],
    ['Desde aquí, el planeta Marte se ve _.', 'rojizo', 'rojiza', 'planeta', 'masculino, aunque acabe en -a («el planeta»)'],
    ['El programa de anoche fue muy _.', 'aburrido', 'aburrida', 'programa', 'masculino, aunque acabe en -a («el programa»)'],
  ]),
  ...ad(1, 'genero-de-problema-mapa', 'f', [
    ['Tengo la mano _ de pintura.', 'manchada', 'manchado', 'mano', 'femenino, aunque acabe en -o («la mano»)'],
    ['La foto de la clase quedó muy _.', 'bonita', 'bonito', 'foto', 'femenino, aunque acabe en -o («la foto»)'],
    ['La moto de mi tío es muy _.', 'ruidosa', 'ruidoso', 'moto', 'femenino, aunque acabe en -o («la moto»)'],
  ]),

  // --- Nivel 2: los femeninos con a tónica (el agua fría), el artículo, plurales y dos nombres.
  ...ad(2, 'adjetivo-masculino-con-agua', 'f', [
    ['El agua de la piscina está muy _.', 'fría', 'frío', 'agua', 'femenino aunque lleve «el» delante', A_TONICA],
    ['El aula de Música está _ hoy.', 'cerrada', 'cerrado', 'aula', 'femenino aunque lleve «el» delante', A_TONICA],
    ['El área de la cocina es muy _.', 'pequeña', 'pequeño', 'área', 'femenino aunque lleve «el» delante', A_TONICA],
    ['El águila del zoo estaba _.', 'dormida', 'dormido', 'águila', 'femenino aunque lleve «el» delante', A_TONICA],
    ['El agua del grifo está _.', 'templada', 'templado', 'agua', 'femenino aunque lleve «el» delante', A_TONICA],
    ['El hacha del leñador está muy _.', 'afilada', 'afilado', 'hacha', 'femenino aunque lleve «el» delante', A_TONICA],
  ]),
  ...ad(2, 'la-ante-a-tonica', 'el', [
    ['Me bebí _ agua que quedaba en la botella.', 'el', 'la', 'agua', 'femenino, pero empieza por a tónica (a-gua)', A_TONICA],
    ['Hoy tenemos clase en _ aula de Informática.', 'el', 'la', 'aula', 'femenino, pero empieza por a tónica (au-la)', A_TONICA],
    ['Calcula _ área del rectángulo.', 'el', 'la', 'área', 'femenino, pero empieza por a tónica (á-re-a)', A_TONICA],
    ['En el zoo vimos _ águila real.', 'el', 'la', 'águila', 'femenino, pero empieza por a tónica (á-gui-la)', A_TONICA],
    ['Mi abuelo cortaba la leña con _ hacha.', 'el', 'la', 'hacha', 'femenino, pero empieza por a tónica (ha-cha; la hache no suena)', A_TONICA],
  ]),
  ...ad(2, 'el-ante-a-atona', 'la', [
    ['Nos sentamos en _ arena de la playa.', 'la', 'el', 'arena', 'femenino y su a no es tónica (a-re-na)', 'El artículo «el» solo va delante de la a tónica: aquí se dice «la».'],
    ['Tengo los libros en _ habitación de mi hermana.', 'la', 'el', 'habitación', 'femenino y su a no es tónica (ha-bi-ta-ción)', 'El artículo «el» solo va delante de la a tónica: aquí se dice «la».'],
    ['Pon _ almohada encima de la cama.', 'la', 'el', 'almohada', 'femenino y su a no es tónica (al-mo-ha-da)', 'El artículo «el» solo va delante de la a tónica: aquí se dice «la».'],
    ['Para el bizcocho, echa _ harina poco a poco.', 'la', 'el', 'harina', 'femenino y su a no es tónica (ha-ri-na)', 'El artículo «el» solo va delante de la a tónica: aquí se dice «la».'],
  ]),
  ...ad(2, 'numero-del-adjetivo', 'pl', [
    ['Las aulas del segundo piso están _.', 'vacías', 'vacía', 'aulas', 'femenino plural', 'En plural vuelve «las»: las aulas.'],
    ['Las áreas de las dos figuras son _.', 'distintas', 'distinta', 'áreas', 'femenino plural', 'En plural vuelve «las»: las áreas.'],
    ['Mi hermana y mi prima están muy _.', 'cansadas', 'cansada', 'mi hermana y mi prima', 'femenino plural (son dos)'],
  ]),
  ...ad(2, 'genero-del-adjetivo', 'm', [
    ['La mochila y el estuche son _.', 'nuevos', 'nuevas', 'la mochila y el estuche', 'masculino plural', 'Si se juntan un nombre femenino y uno masculino, el adjetivo va en masculino plural.'],
  ]),

  // --- Nivel 3: los demás determinantes ante a tónica (esta agua, mucha hambre, toda el aula) y nombres que no cambian en plural.
  ...ad(3, 'este-ante-a-tonica', 'f', [
    ['No bebas de _ agua, que no es potable.', 'esta', 'este', 'agua', 'femenino', DETERMINANTE_A_TONICA],
    ['En _ aula no funciona la calefacción.', 'esta', 'este', 'aula', 'femenino', DETERMINANTE_A_TONICA],
    ['Después del partido tengo _ hambre.', 'mucha', 'mucho', 'hambre', 'femenino («el hambre»)', DETERMINANTE_A_TONICA],
    ['Mira _ águila que vuela tan alto.', 'aquella', 'aquel', 'águila', 'femenino', DETERMINANTE_A_TONICA],
    ['Mañana tenemos clase en _ aula que hoy.', 'la misma', 'el mismo', 'aula', 'femenino', '«El» solo va pegado a la palabra: con «misma» en medio, vuelve «la».'],
    ['Mi hermano se bebió _ el agua de la jarra.', 'toda', 'todo', 'agua', 'femenino', DETERMINANTE_A_TONICA],
    ['Con _ hambre no puedo estudiar.', 'esta', 'este', 'hambre', 'femenino («el hambre»)', DETERMINANTE_A_TONICA],
    ['Están pintando _ ala del instituto.', 'esa', 'ese', 'ala', 'femenino («el ala»)', DETERMINANTE_A_TONICA],
    ['Limpiamos _ el aula entre todos.', 'toda', 'todo', 'aula', 'femenino', DETERMINANTE_A_TONICA],
    ['Esta tarde decoramos _ aula para Navidad.', 'nuestra', 'nuestro', 'aula', 'femenino', DETERMINANTE_A_TONICA],
  ]),
  ...ad(3, 'numero-del-adjetivo', 'pl', [
    ['Los dos paraguas están _.', 'mojados', 'mojado', 'paraguas', 'plural aquí', '«Paraguas» se escribe igual en singular y en plural: lo dice «los dos».'],
    ['Los lunes son _ para todos.', 'duros', 'duro', 'lunes', 'plural aquí', '«Lunes» se escribe igual en singular y en plural: lo dice «los».'],
    ['Los análisis de mi abuelo son _.', 'buenos', 'bueno', 'análisis', 'plural aquí', '«Análisis» se escribe igual en singular y en plural: lo dice «los».'],
    ['Todas las crisis son _.', 'difíciles', 'difícil', 'crisis', 'plural aquí', '«Crisis» se escribe igual en singular y en plural: lo dice «las».'],
  ]),
  ...ad(3, 'numero-del-adjetivo', 'sg', [
    ['Este virus es muy _.', 'contagioso', 'contagiosos', 'virus', 'singular aquí', '«Virus» acaba en s, pero aquí es uno: lo dice «este».'],
    ['El autobús de la línea 3 va muy _.', 'lleno', 'llenos', 'autobús', 'singular', '«Autobús» acaba en s, pero es singular: el plural es «autobuses».'],
    ['Este lunes ha sido muy _.', 'largo', 'largos', 'lunes', 'singular aquí', '«Lunes» acaba en s, pero aquí es uno: lo dice «este».'],
    ['Mi paraguas nuevo es _.', 'azul', 'azules', 'paraguas', 'singular aquí', '«Paraguas» acaba en s, pero aquí es uno: lo dice «mi».'],
  ]),
];

/**
 * «El nombre «camisetas» es femenino plural: <b>rojas</b>.» Empieza por «El nombre» porque la base
 * la pone detrás de «No es correcto.» y una frase no empieza por minúscula.
 */
export const explicacionAdjetivo = it =>
  `${it.nombre.includes(' ') ? 'El sujeto' : 'El nombre'} «${it.nombre}» es ${it.rasgo}: <b>${it.buena}</b>.${it.nota ? ` ${it.nota}` : ''}`;

export const idErrorAdjetivo = it => it.error;

export const generarAdjetivos = generarHueco(ADJETIVOS);

export const ayudaAdjetivo = it => ayudaHueco(it,
  'El artículo y los adjetivos van en el mismo género y número que su nombre, aunque estén lejos de él. Busca de qué nombre hablan y mira si es masculino o femenino, singular o plural.',
  explicacionAdjetivo(it));

// --- Ejercicio 3: cuando el sujeto se esconde ----------------------------------------------------------

const HABER = '«Haber», cuando dice que algo existe o pasa (hay, había, hubo, habrá), no tiene sujeto y va siempre en singular, aunque lo que sigue sea plural.';
const HACER = '«Hacer», cuando habla del tiempo que ha pasado (hace dos años), no tiene sujeto y va siempre en singular.';
const LA_UNA = '«La una» es singular: <b>es</b> la una. Con las demás horas, plural: son las dos.';

/** Ítems: [frase, buena, mala, sujeto, nota]. `num`: el número del sujeto (sg o pl), o `sin` si no tiene. */
const es = (nivel, error, num, filas) => filas.map(([frase, buena, mala, sujeto = null, nota = '']) => ({ nivel, error, num, frase, buena, mala, sujeto, nota }));

export const ESCONDIDO = [
  // --- Nivel 1: el sujeto detrás del verbo con gustar, doler, faltar, sobrar, quedar.
  ...es(1, 'verbo-singular-sujeto-pospuesto', 'pl', [
    ['Me _ mucho las Matemáticas.', 'gustan', 'gusta', 'las Matemáticas', '¿Qué me gusta? Las Matemáticas.'],
    ['A mi abuelo le _ las rodillas cuando llueve.', 'duelen', 'duele', 'las rodillas', '¿Qué le duele? Las rodillas.'],
    ['En el examen me _ dos preguntas sin contestar.', 'quedaron', 'quedó', 'dos preguntas', '¿Qué me quedó? Dos preguntas.'],
    ['Para el mural nos _ tres cartulinas.', 'faltan', 'falta', 'tres cartulinas', '¿Qué nos falta? Tres cartulinas.'],
    ['A mi hermana le _ los perros.', 'encantan', 'encanta', 'los perros', '¿Qué le encanta? Los perros.'],
    ['Me _ los pies de tanto andar.', 'duelen', 'duele', 'los pies', '¿Qué me duele? Los pies.'],
    ['En la bolsa solo _ dos manzanas.', 'quedan', 'queda', 'dos manzanas', '¿Qué queda? Dos manzanas.'],
    ['Al final de la fiesta _ muchos bocadillos.', 'sobraron', 'sobró', 'muchos bocadillos', '¿Qué sobró? Muchos bocadillos.'],
    ['A Lucía no le _ las películas de miedo.', 'gustan', 'gusta', 'las películas de miedo', '¿Qué no le gusta? Las películas de miedo.'],
  ]),
  ...es(1, 'verbo-plural-sujeto-pospuesto', 'sg', [
    ['Después de pagar me _ un euro.', 'sobra', 'sobran', 'un euro', '¿Qué me sobra? Un euro.'],
    ['A Hugo le _ la cabeza desde esta mañana.', 'duele', 'duelen', 'la cabeza', '¿Qué le duele? La cabeza.'],
    ['Me _ el chocolate caliente.', 'encanta', 'encantan', 'el chocolate caliente', '¿Qué me encanta? El chocolate.'],
    ['Solo nos _ un ejercicio para terminar.', 'falta', 'faltan', 'un ejercicio', '¿Qué nos falta? Un ejercicio.'],
    ['En la nevera _ un yogur de fresa.', 'queda', 'quedan', 'un yogur de fresa', '¿Qué queda? Un yogur.'],
    ['A mi madre le _ el olor de las sardinas.', 'molesta', 'molestan', 'el olor de las sardinas', '¿Qué le molesta? El olor; «de las sardinas» solo dice de qué es.'],
    ['Me _ la música de los años ochenta.', 'gusta', 'gustan', 'la música de los años ochenta', '¿Qué me gusta? La música; «de los años ochenta» solo dice cuál.'],
    ['Al perro le _ la pata de atrás.', 'duele', 'duelen', 'la pata de atrás', '¿Qué le duele? La pata.'],
  ]),

  // --- Nivel 2: «se me olvidaron», preguntas con el sujeto al final, «es la una».
  ...es(2, 'verbo-singular-sujeto-pospuesto', 'pl', [
    ['Se me _ los deberes en casa.', 'olvidaron', 'olvidó', 'los deberes', '¿Qué se me olvidó? Los deberes: ellos son el sujeto.'],
    ['Se me _ las gafas al suelo.', 'cayeron', 'cayó', 'las gafas', '¿Qué se cayó? Las gafas.'],
    ['Se nos _ las galletas del desayuno.', 'acabaron', 'acabó', 'las galletas del desayuno', '¿Qué se acabó? Las galletas.'],
    ['¿Cuánto _ estas zapatillas?', 'cuestan', 'cuesta', 'estas zapatillas', '¿Qué cuesta? Estas zapatillas.'],
    ['¿A qué hora _ los partidos del domingo?', 'empiezan', 'empieza', 'los partidos del domingo', '¿Qué empieza? Los partidos.'],
    ['¿Dónde _ las tijeras de la clase?', 'están', 'está', 'las tijeras de la clase', '¿Qué está? Las tijeras.'],
    ['¿Cuándo _ las notas de la evaluación?', 'salen', 'sale', 'las notas de la evaluación', '¿Qué sale? Las notas.'],
    ['Ya _ las dos y media.', 'son', 'es', 'las dos y media', 'Las horas van en plural, salvo la una: son las dos.'],
    ['Se me _ los cordones de las zapatillas.', 'desataron', 'desató', 'los cordones', '¿Qué se desató? Los cordones.'],
    ['¿Te _ bien las cuentas del problema?', 'salieron', 'salió', 'las cuentas del problema', '¿Qué te salió bien? Las cuentas.'],
  ]),
  ...es(2, 'verbo-plural-sujeto-pospuesto', 'sg', [
    ['A Marta se le _ el móvil en el autobús.', 'olvidó', 'olvidaron', 'el móvil', '¿Qué se le olvidó? El móvil.'],
    ['¿Cuánto _ el bocadillo de la cantina?', 'cuesta', 'cuestan', 'el bocadillo de la cantina', '¿Qué cuesta? El bocadillo.'],
    ['¿Dónde _ el libro de Ciencias?', 'está', 'están', 'el libro de Ciencias', '¿Qué está? El libro.'],
    ['A Irene se le _ la mochila en el patio.', 'cayó', 'cayeron', 'la mochila', '¿Qué se le cayó? La mochila.'],
    ['Se me _ un vaso al fregar.', 'rompió', 'rompieron', 'un vaso', '¿Qué se rompió? Un vaso.'],
  ]),
  ...es(2, 'son-la-una', 'sg', [
    ['Ahora _ la una y cuarto.', 'es', 'son', null, LA_UNA],
    ['Cuando llegué a casa ya _ la una.', 'era', 'eran', null, '«La una» es singular: <b>era</b> la una. Con las demás horas, plural: eran las dos.'],
  ]),

  // --- Nivel 3: haber y hacer, que no tienen sujeto, frente a verbos con el sujeto detrás.
  ...es(3, 'haber-en-plural', 'sin', [
    ['En el patio _ muchos alumnos esperando.', 'había', 'habían', null, HABER],
    ['El lunes _ dos exámenes seguidos.', 'hubo', 'hubieron', null, HABER],
    ['La semana que viene _ tres días de fiesta.', 'habrá', 'habrán', null, HABER],
    ['Este trimestre _ muchos problemas de fracciones.', 'ha habido', 'han habido', null, HABER],
    ['En la fiesta del barrio _ más de cien personas.', 'hubo', 'hubieron', null, HABER],
    ['Mañana _ haber tormentas por la tarde.', 'puede', 'pueden', null, `${HABER} Con «puede haber» y «va a haber», también el primer verbo.`],
    ['Esta noche _ a haber estrellas fugaces.', 'va', 'van', null, `${HABER} Con «va a haber» y «puede haber», también el primer verbo.`],
    ['Antes en el pueblo _ dos panaderías.', 'había', 'habían', null, HABER],
    ['Dice el profesor que _ cinco preguntas en el examen.', 'habrá', 'habrán', null, HABER],
  ]),
  ...es(3, 'hacer-en-plural', 'sin', [
    ['Mis abuelos se mudaron aquí _ diez años.', 'hace', 'hacen', null, HACER],
    ['Conocí a mi mejor amiga _ cuatro años.', 'hace', 'hacen', null, HACER],
    ['Cuando llegamos, _ dos horas que había empezado la película.', 'hacía', 'hacían', null, HACER],
  ]),
  ...es(3, 'verbo-singular-sujeto-pospuesto', 'pl', [
    ['Desde que nos mudamos _ tres años.', 'han pasado', 'ha pasado', 'tres años', '«Pasar» sí tiene sujeto: ¿qué ha pasado? Tres años. No confundas con «hace tres años».'],
    ['En el mundo _ muchos tipos de tiburones.', 'existen', 'existe', 'muchos tipos de tiburones', '«Existir» sí tiene sujeto, al contrario que «haber»: ¿qué existe? Muchos tipos.'],
    ['En la última semana _ tres incendios en el monte.', 'ocurrieron', 'ocurrió', 'tres incendios', '«Ocurrir» sí tiene sujeto, al contrario que «haber»: ¿qué ocurrió? Tres incendios.'],
    ['A la reunión _ todos los padres.', 'vinieron', 'vino', 'todos los padres', '¿Quién vino? Todos los padres.'],
    ['Al examen _ tres alumnos.', 'faltaron', 'faltó', 'tres alumnos', '¿Quién faltó? Tres alumnos.'],
    ['De la tarta solo _ dos trozos.', 'quedaron', 'quedó', 'dos trozos', '¿Qué quedó? Dos trozos.'],
    ['Este año _ muchos alumnos nuevos.', 'han llegado', 'ha llegado', 'muchos alumnos nuevos', '«Llegar» sí tiene sujeto, al contrario que «haber»: ¿quién ha llegado? Muchos alumnos.'],
    ['Esta mañana _ dos ambulancias por mi calle.', 'pasaron', 'pasó', 'dos ambulancias', '¿Qué pasó por mi calle? Dos ambulancias.'],
    ['Todavía _ dos semanas para las vacaciones.', 'faltan', 'falta', 'dos semanas', '«Faltar» sí tiene sujeto, al contrario que «hacer»: ¿qué falta? Dos semanas.'],
  ]),
];

/** Con sujeto: «El sujeto es «las Matemáticas», plural, aunque vaya detrás: <b>gustan</b>. ¿Qué me gusta?…». Sin él, la nota. */
export function explicacionEscondido(it) {
  if (!it.sujeto) return it.nota.includes(`<b>${it.buena}</b>`) ? it.nota : `En singular: <b>${it.buena}</b>. ${it.nota}`;
  return `El sujeto es «${it.sujeto}», ${it.num === 'pl' ? 'plural' : 'singular'}, aunque vaya detrás del verbo: <b>${it.buena}</b>. ${it.nota}`;
}

export const idErrorEscondido = it => it.error;

export const generarEscondido = generarHueco(ESCONDIDO);

export const ayudaEscondido = it => ayudaHueco(it,
  'El sujeto puede ir detrás del verbo. Pregunta al verbo «¿qué?» o «¿quién?» (¿qué me gusta? Las Matemáticas) y haz que concuerde con eso. Ojo: «haber» (había, hubo) y «hacer» con el tiempo (hace dos años) no tienen sujeto y van siempre en singular.',
  explicacionEscondido(it));

// --- Ejercicio 4: la frase de respuesta ----------------------------------------------------------------

/** Lo que dice cada error de la frase de respuesta, si la mala no trae su motivo. */
export const ERRORES_RESPUESTA = {
  'respuesta-verbo': 'el verbo no concuerda con su sujeto',
  'respuesta-unidad': 'la unidad no concuerda con el número',
  'respuesta-genero': 'el género no concuerda con el nombre',
};

/**
 * Un problema con su resultado: { nivel, problema, cuentas, buena, malas: [[frase, error, motivo]] }.
 * `cuentas`: las operaciones que dan los números de la respuesta, para que el test las recalcule
 * ({ op: 'div', a, b, cociente, resto }, { op: 'mul' | 'suma' | 'resta' | 'mcd' | 'mcm', a, b, r }).
 * `motivo`: HTML, la palabra buena en <b> («el sujeto es «cada amigo», singular: <b>recibe</b>»).
 */
const pr = (nivel, problema, cuentas, buena, malas) => ({ nivel, problema, cuentas, buena, malas });
const div = (a, b, cociente, resto = 0) => ({ op: 'div', a, b, cociente, resto });
const op = (o, a, b, r) => ({ op: o, a, b, r });

export const RESPUESTAS = [
  // --- Nivel 1: el verbo con su sujeto delante, y la unidad con su número.
  pr(1, 'Reparto 24 caramelos entre 6 amigos a partes iguales. ¿Cuántos caramelos recibe cada amigo?', [div(24, 6, 4)],
    'Cada amigo recibe 4 caramelos.', [
      ['Cada amigo reciben 4 caramelos.', 'respuesta-verbo', 'el sujeto es «cada amigo», singular: <b>recibe</b>'],
      ['Cada amigo recibe 4 caramelo.', 'respuesta-unidad', 'son 4, más de uno: <b>caramelos</b>'],
    ]),
  pr(1, 'Una cuerda de 12 metros se parte en 4 trozos iguales. ¿Cuánto mide cada trozo?', [div(12, 4, 3)],
    'Cada trozo mide 3 metros.', [
      ['Cada trozo miden 3 metros.', 'respuesta-verbo', 'el sujeto es «cada trozo», singular: <b>mide</b>'],
      ['Cada trozo mide 3 metro.', 'respuesta-unidad', 'son 3, más de uno: <b>metros</b>'],
    ]),
  pr(1, 'Un autobús lleva 50 pasajeros en cada viaje. ¿Cuántos pasajeros lleva en 3 viajes?', [op('mul', 50, 3, 150)],
    'En 3 viajes, el autobús lleva 150 pasajeros.', [
      ['En 3 viajes, el autobús llevan 150 pasajeros.', 'respuesta-verbo', 'el sujeto es «el autobús», singular: <b>lleva</b>'],
      ['En 3 viajes, el autobús lleva 150 pasajero.', 'respuesta-unidad', 'son 150, más de uno: <b>pasajeros</b>'],
    ]),
  pr(1, 'Una película dura 120 minutos. ¿Cuántas horas dura?', [div(120, 60, 2)],
    'La película dura 2 horas.', [
      ['La película duran 2 horas.', 'respuesta-verbo', 'el sujeto es «la película», singular: <b>dura</b>'],
      ['La película dura 2 hora.', 'respuesta-unidad', 'son 2, más de una: <b>horas</b>'],
    ]),
  pr(1, 'Lucía camina a 4 kilómetros por hora. ¿Cuánto tarda en recorrer 4 kilómetros?', [div(4, 4, 1)],
    'Lucía tarda 1 hora.', [
      ['Lucía tardan 1 hora.', 'respuesta-verbo', 'el sujeto es «Lucía», singular: <b>tarda</b>'],
      ['Lucía tarda 1 horas.', 'respuesta-unidad', 'con 1, la unidad va en singular: <b>hora</b>'],
    ]),
  pr(1, 'Una caja tiene 6 filas de 8 bombones. ¿Cuántos bombones tiene la caja?', [op('mul', 6, 8, 48)],
    'La caja tiene 48 bombones.', [
      ['La caja tienen 48 bombones.', 'respuesta-verbo', 'el sujeto es «la caja», singular: <b>tiene</b>'],
      ['La caja tiene 48 bombón.', 'respuesta-unidad', 'son 48, más de uno: <b>bombones</b>'],
    ]),
  pr(1, 'Una garrafa de agua pesa 5 kilos. ¿Cuánto pesan 4 garrafas?', [op('mul', 5, 4, 20)],
    'Las 4 garrafas pesan 20 kilos.', [
      ['Las 4 garrafas pesa 20 kilos.', 'respuesta-verbo', 'el sujeto es «las 4 garrafas», plural: <b>pesan</b>'],
      ['Las 4 garrafas pesan 20 kilo.', 'respuesta-unidad', 'son 20, más de uno: <b>kilos</b>'],
    ]),
  pr(1, 'En una clase hay 28 alumnos y hacen equipos de 4. ¿Cuántos equipos forman?', [div(28, 4, 7)],
    'Los alumnos forman 7 equipos.', [
      ['Los alumnos forma 7 equipos.', 'respuesta-verbo', 'el sujeto es «los alumnos», plural: <b>forman</b>'],
      ['Los alumnos forman 7 equipo.', 'respuesta-unidad', 'son 7, más de uno: <b>equipos</b>'],
    ]),
  pr(1, 'Mi hermano ahorra 5 euros cada semana. ¿Cuánto ahorra en 8 semanas?', [op('mul', 5, 8, 40)],
    'Mi hermano ahorra 40 euros en 8 semanas.', [
      ['Mi hermano ahorran 40 euros en 8 semanas.', 'respuesta-verbo', 'el sujeto es «mi hermano», singular: <b>ahorra</b>'],
      ['Mi hermano ahorra 40 euro en 8 semanas.', 'respuesta-unidad', 'son 40, más de uno: <b>euros</b>'],
    ]),
  pr(1, 'A las 7 h el termómetro marca −2 grados, y a las 13 h ha subido 11 grados. ¿Qué temperatura marca a las 13 h?', [op('suma', -2, 11, 9)],
    'A las 13 h, el termómetro marca 9 grados.', [
      ['A las 13 h, el termómetro marcan 9 grados.', 'respuesta-verbo', 'el sujeto es «el termómetro», singular: <b>marca</b>'],
      ['A las 13 h, el termómetro marca 9 grado.', 'respuesta-unidad', 'son 9, más de uno: <b>grados</b>'],
    ]),
  pr(1, 'Sara tiene 12 rotuladores rojos y 18 azules, y los reparte en estuches iguales sin que sobre ninguno. ¿Cuántos estuches hace, como mucho?', [op('mcd', 12, 18, 6)],
    'Sara hace 6 estuches como mucho.', [
      ['Sara hacen 6 estuches como mucho.', 'respuesta-verbo', 'el sujeto es «Sara», singular: <b>hace</b>'],
      ['Sara hace 6 estuche como mucho.', 'respuesta-unidad', 'son 6, más de uno: <b>estuches</b>'],
    ]),
  pr(1, 'Un autobús pasa cada 12 minutos y otro cada 15. Acaban de pasar juntos. ¿Dentro de cuánto vuelven a coincidir?', [op('mcm', 12, 15, 60)],
    'Los dos autobuses vuelven a coincidir dentro de 60 minutos.', [
      ['Los dos autobuses vuelve a coincidir dentro de 60 minutos.', 'respuesta-verbo', 'el sujeto es «los dos autobuses», plural: <b>vuelven</b>'],
      ['Los dos autobuses vuelven a coincidir dentro de 60 minuto.', 'respuesta-unidad', 'son 60, más de uno: <b>minutos</b>'],
    ]),
  pr(1, 'Un libro tiene 240 páginas y Marcos lee 30 cada día. ¿Cuántos días tarda en leerlo?', [div(240, 30, 8)],
    'Marcos tarda 8 días en leer el libro.', [
      ['Marcos tardan 8 días en leer el libro.', 'respuesta-verbo', 'el sujeto es «Marcos», singular: <b>tarda</b>'],
      ['Marcos tarda 8 día en leer el libro.', 'respuesta-unidad', 'son 8, más de uno: <b>días</b>'],
    ]),

  // --- Nivel 2: el sujeto detrás del verbo (sobran, quedan, hacen falta), «había» y el género (el área, cada una).
  pr(2, 'Tengo 20 euros y me gasto 17 en un libro. ¿Cuánto dinero me sobra?', [op('resta', 20, 17, 3)],
    'Me sobran 3 euros.', [
      ['Me sobra 3 euros.', 'respuesta-verbo', '¿qué me sobra? 3 euros, plural: <b>sobran</b>'],
      ['Me sobran 3 euro.', 'respuesta-unidad', 'son 3, más de uno: <b>euros</b>'],
    ]),
  pr(2, 'En una bolsa hay 30 caramelos y nos comemos 22. ¿Cuántos caramelos quedan?', [op('resta', 30, 22, 8)],
    'Quedan 8 caramelos en la bolsa.', [
      ['Queda 8 caramelos en la bolsa.', 'respuesta-verbo', '¿qué queda? 8 caramelos, plural: <b>quedan</b>'],
      ['Quedan 8 caramelo en la bolsa.', 'respuesta-unidad', 'son 8, más de uno: <b>caramelos</b>'],
    ]),
  pr(2, 'Un jardín rectangular mide 8 metros de largo y 5 de ancho. ¿Cuál es su área?', [op('mul', 8, 5, 40)],
    'El área del jardín mide 40 metros cuadrados.', [
      ['La área del jardín mide 40 metros cuadrados.', 'respuesta-genero', '«área» empieza por a tónica: <b>el</b> área'],
      ['El área del jardín miden 40 metros cuadrados.', 'respuesta-verbo', 'el sujeto es «el área», singular: <b>mide</b>'],
    ]),
  pr(2, 'Para la fiesta había 5 cajas de 6 refrescos. ¿Cuántos refrescos había en total?', [op('mul', 5, 6, 30)],
    'Había 30 refrescos para la fiesta.', [
      ['Habían 30 refrescos para la fiesta.', 'respuesta-verbo', '«haber», cuando dice que algo existe, va siempre en singular: <b>había</b>'],
      ['Había 30 refresco para la fiesta.', 'respuesta-unidad', 'son 30, más de uno: <b>refrescos</b>'],
    ]),
  pr(2, 'Guardamos 36 huevos en 3 cajas iguales. ¿Cuántos huevos lleva cada caja?', [div(36, 3, 12)],
    'Cada una de las cajas lleva 12 huevos.', [
      ['Cada uno de las cajas lleva 12 huevos.', 'respuesta-genero', '«cajas» es femenino: cada <b>una</b>'],
      ['Cada una de las cajas lleva 12 huevo.', 'respuesta-unidad', 'son 12, más de uno: <b>huevos</b>'],
    ]),
  pr(2, 'El aula de 1.º B tiene 6 filas de 5 mesas. ¿Cuántas mesas hay en el aula?', [op('mul', 6, 5, 30)],
    'En el aula hay 30 mesas.', [
      ['En la aula hay 30 mesas.', 'respuesta-genero', '«aula» empieza por a tónica: <b>el</b> aula'],
      ['En el aula hay 30 mesa.', 'respuesta-unidad', 'son 30, más de una: <b>mesas</b>'],
    ]),
  pr(2, 'En un depósito hay 80 litros de agua y gastamos 35 para regar. ¿Cuánta agua queda?', [op('resta', 80, 35, 45)],
    'En el depósito quedan 45 litros de agua.', [
      ['En el depósito queda 45 litros de agua.', 'respuesta-verbo', '¿qué queda? 45 litros, plural: <b>quedan</b>'],
      ['En el depósito quedan 45 litro de agua.', 'respuesta-unidad', 'son 45, más de uno: <b>litros</b>'],
    ]),
  pr(2, 'Un rectángulo mide 9 centímetros de largo y 4 de ancho. ¿Cuál es su área?', [op('mul', 9, 4, 36)],
    'El área mide 36 centímetros cuadrados.', [
      ['La área mide 36 centímetros cuadrados.', 'respuesta-genero', '«área» empieza por a tónica: <b>el</b> área'],
      ['El área mide 36 centímetros cuadradas.', 'respuesta-genero', '«centímetros» es masculino: <b>cuadrados</b>'],
    ]),
  pr(2, 'Cuatro amigos se reparten a partes iguales una caja de 32 galletas. ¿Cuántas galletas le tocan a cada uno?', [div(32, 4, 8)],
    'A cada uno le tocan 8 galletas.', [
      ['A cada uno le toca 8 galletas.', 'respuesta-verbo', '¿qué le toca? 8 galletas, plural: <b>tocan</b>'],
      ['A cada uno le tocan 8 galleta.', 'respuesta-unidad', 'son 8, más de una: <b>galletas</b>'],
    ]),
  pr(2, 'Una entrada de cine cuesta 7 euros. ¿Cuánto cuestan 4 entradas?', [op('mul', 7, 4, 28)],
    'Las 4 entradas cuestan 28 euros.', [
      ['Los 4 entradas cuestan 28 euros.', 'respuesta-genero', '«entradas» es femenino: <b>las</b> 4 entradas'],
      ['Las 4 entradas cuesta 28 euros.', 'respuesta-verbo', 'el sujeto es «las 4 entradas», plural: <b>cuestan</b>'],
    ]),
  pr(2, 'De los 30 alumnos de la clase, 6 no van a la excursión. ¿Cuántos alumnos van?', [op('resta', 30, 6, 24)],
    'A la excursión van 24 alumnos.', [
      ['A la excursión va 24 alumnos.', 'respuesta-verbo', '¿quién va? 24 alumnos, plural: <b>van</b>'],
      ['A la excursión van 24 alumno.', 'respuesta-unidad', 'son 24, más de uno: <b>alumnos</b>'],
    ]),
  pr(2, 'Un bizcocho lleva 3 huevos. ¿Cuántos huevos hacen falta para 4 bizcochos?', [op('mul', 3, 4, 12)],
    'Para 4 bizcochos hacen falta 12 huevos.', [
      ['Para 4 bizcochos hace falta 12 huevos.', 'respuesta-verbo', '¿qué hace falta? 12 huevos, plural: <b>hacen</b> falta'],
      ['Para 4 bizcochos hacen falta 12 huevo.', 'respuesta-unidad', 'son 12, más de uno: <b>huevos</b>'],
    ]),
  pr(2, 'En el comedor hay 96 sillas para 24 mesas iguales. ¿Cuántas sillas tiene cada mesa?', [div(96, 24, 4)],
    'Cada una de las mesas tiene 4 sillas.', [
      ['Cada uno de las mesas tiene 4 sillas.', 'respuesta-genero', '«mesas» es femenino: cada <b>una</b>'],
      ['Cada una de las mesas tiene 4 silla.', 'respuesta-unidad', 'son 4, más de una: <b>sillas</b>'],
    ]),

  // --- Nivel 3: respuestas de dos apartados.
  pr(3, 'Tenemos 50 botellas y las metemos en cajas de 6. ¿Cuántas cajas llenamos y cuántas botellas sobran?', [div(50, 6, 8, 2)],
    'Llenamos 8 cajas y sobran 2 botellas.', [
      ['Llenamos 8 cajas y sobra 2 botellas.', 'respuesta-verbo', '¿qué sobra? 2 botellas, plural: <b>sobran</b>'],
      ['Llenamos 8 cajas y sobran 2 botella.', 'respuesta-unidad', 'son 2, más de una: <b>botellas</b>'],
    ]),
  pr(3, 'Repartimos 45 cromos entre 4 amigos a partes iguales. ¿Cuántos recibe cada uno y cuántos sobran?', [div(45, 4, 11, 1)],
    'Cada amigo recibe 11 cromos y sobra 1 cromo.', [
      ['Cada amigo recibe 11 cromos y sobran 1 cromo.', 'respuesta-verbo', '¿qué sobra? 1 cromo, singular: <b>sobra</b>'],
      ['Cada amigo reciben 11 cromos y sobra 1 cromo.', 'respuesta-verbo', 'el sujeto es «cada amigo», singular: <b>recibe</b>'],
    ]),
  pr(3, 'Cortamos una cuerda de 25 metros en trozos de 3 metros. ¿Cuántos trozos salen y cuánta cuerda sobra?', [div(25, 3, 8, 1)],
    'Salen 8 trozos y sobra 1 metro de cuerda.', [
      ['Sale 8 trozos y sobra 1 metro de cuerda.', 'respuesta-verbo', '¿qué sale? 8 trozos, plural: <b>salen</b>'],
      ['Salen 8 trozos y sobra 1 metros de cuerda.', 'respuesta-unidad', 'con 1, la unidad va en singular: <b>metro</b>'],
    ]),
  pr(3, 'Van de excursión 125 alumnos y en cada autobús caben 50. ¿Cuántos autobuses llenan y cuántos alumnos quedan para otro autobús?', [div(125, 50, 2, 25)],
    'Llenan 2 autobuses y quedan 25 alumnos para otro autobús.', [
      ['Llenan 2 autobuses y queda 25 alumnos para otro autobús.', 'respuesta-verbo', '¿quién queda? 25 alumnos, plural: <b>quedan</b>'],
      ['Llenan 2 autobús y quedan 25 alumnos para otro autobús.', 'respuesta-unidad', 'son 2, más de uno: <b>autobuses</b>'],
    ]),
  pr(3, 'Tenemos 24 fresas y 36 cerezas para hacer platos iguales, los más que se pueda, sin que sobre nada. ¿Cuántos platos hacemos y cuántas fresas lleva cada uno?', [op('mcd', 24, 36, 12), div(24, 12, 2)],
    'Hacemos 12 platos y cada plato lleva 2 fresas.', [
      ['Hacemos 12 platos y cada plato llevan 2 fresas.', 'respuesta-verbo', 'el sujeto es «cada plato», singular: <b>lleva</b>'],
      ['Hacemos 12 platos y cada plato lleva 2 fresa.', 'respuesta-unidad', 'son 2, más de una: <b>fresas</b>'],
    ]),
  pr(3, 'En una clase de 28 alumnos hacen equipos de 5 para un concurso. ¿Cuántos equipos completos salen y cuántos alumnos quedan sueltos?', [div(28, 5, 5, 3)],
    'Salen 5 equipos completos y quedan 3 alumnos sueltos.', [
      ['Salen 5 equipos completas y quedan 3 alumnos sueltos.', 'respuesta-genero', '«equipos» es masculino: <b>completos</b>'],
      ['Salen 5 equipos completos y queda 3 alumnos sueltos.', 'respuesta-verbo', '¿quién queda? 3 alumnos, plural: <b>quedan</b>'],
    ]),
  pr(3, 'En una granja recogen 70 huevos y los guardan en hueveras de 12. ¿Cuántas hueveras llenan y cuántos huevos sobran?', [div(70, 12, 5, 10)],
    'Llenan 5 hueveras y sobran 10 huevos.', [
      ['Llenan 5 hueveras y sobra 10 huevos.', 'respuesta-verbo', '¿qué sobra? 10 huevos, plural: <b>sobran</b>'],
      ['Llenan 5 hueveras y sobran 10 huevo.', 'respuesta-unidad', 'son 10, más de uno: <b>huevos</b>'],
    ]),
  pr(3, 'Un terreno rectangular mide 20 metros de largo y 15 de ancho, y se divide en 4 parcelas iguales. ¿Qué área tiene el terreno y qué área tiene cada parcela?', [op('mul', 20, 15, 300), div(300, 4, 75)],
    'El área del terreno mide 300 metros cuadrados y cada parcela mide 75.', [
      ['La área del terreno mide 300 metros cuadrados y cada parcela mide 75.', 'respuesta-genero', '«área» empieza por a tónica: <b>el</b> área'],
      ['El área del terreno mide 300 metros cuadrados y cada parcela miden 75.', 'respuesta-verbo', 'el sujeto es «cada parcela», singular: <b>mide</b>'],
    ]),
  pr(3, 'Cuatro amigas se reparten 30 bombones a partes iguales. ¿Cuántos recibe cada una y cuántos sobran?', [div(30, 4, 7, 2)],
    'Cada una de las amigas recibe 7 bombones y sobran 2.', [
      ['Cada uno de las amigas recibe 7 bombones y sobran 2.', 'respuesta-genero', '«amigas» es femenino: cada <b>una</b>'],
      ['Cada una de las amigas recibe 7 bombones y sobra 2.', 'respuesta-verbo', '¿qué sobra? 2 bombones, plural: <b>sobran</b>'],
    ]),
  pr(3, 'Mi hermana ahorra 15 euros al mes para una bici de 100 euros. ¿Cuánto ahorra en 6 meses y cuánto le falta?', [op('mul', 15, 6, 90), op('resta', 100, 90, 10)],
    'En 6 meses ahorra 90 euros y le faltan 10 euros.', [
      ['En 6 meses ahorra 90 euros y le falta 10 euros.', 'respuesta-verbo', '¿qué le falta? 10 euros, plural: <b>faltan</b>'],
      ['En 6 meses ahorra 90 euro y le faltan 10 euros.', 'respuesta-unidad', 'son 90, más de uno: <b>euros</b>'],
    ]),
  pr(3, 'Un cine tiene 12 filas de 15 butacas y hay 170 personas viendo la película. ¿Cuántas butacas tiene y cuántas quedan libres?', [op('mul', 12, 15, 180), op('resta', 180, 170, 10)],
    'El cine tiene 180 butacas y quedan 10 libres.', [
      ['El cine tiene 180 butacas y queda 10 libres.', 'respuesta-verbo', '¿qué queda libre? 10 butacas, plural: <b>quedan</b>'],
      ['El cine tiene 180 butaca y quedan 10 libres.', 'respuesta-unidad', 'son 180, más de una: <b>butacas</b>'],
    ]),
  pr(3, 'Para un mural, la clase tiene 3 cajas de 24 ceras y las reparte entre 8 mesas. ¿Cuántas ceras hay y cuántas le tocan a cada mesa?', [op('mul', 3, 24, 72), div(72, 8, 9)],
    'Hay 72 ceras y a cada mesa le tocan 9.', [
      ['Hay 72 ceras y a cada mesa le toca 9.', 'respuesta-verbo', '¿qué le toca? 9 ceras, plural: <b>tocan</b>'],
      ['Hay 72 cera y a cada mesa le tocan 9.', 'respuesta-unidad', 'son 72, más de una: <b>ceras</b>'],
    ]),
  pr(3, 'Un tren sale cada 20 minutos y un autobús cada 30. A las 9 h salen a la vez. ¿Cada cuánto coinciden y a qué hora vuelven a salir juntos?', [op('mcm', 20, 30, 60)],
    'Coinciden cada 60 minutos y vuelven a salir juntos a las 10 h.', [
      ['Coinciden cada 60 minutos y vuelve a salir juntos a las 10 h.', 'respuesta-verbo', 'salen los dos, el tren y el autobús: <b>vuelven</b>'],
      ['Coinciden cada 60 minuto y vuelven a salir juntos a las 10 h.', 'respuesta-unidad', 'son 60, más de uno: <b>minutos</b>'],
    ]),
];

/** Las tres frases como opciones: k = 0 la buena, 1 y 2 las malas. */
export const textosRespuesta = it => [it.buena, ...it.malas.map(([frase]) => frase)];

/** Ítem: { i, nivel, opciones: [{ k, texto }] barajadas }. */
export function generarRespuesta(rng, sesion, { forzado = null } = {}) {
  const { item, actual } = elegirDeNivel(rng, RESPUESTAS, sesion, { forzado });
  return { i: RESPUESTAS.indexOf(item), nivel: actual, orden: rng.barajar([0, 1, 2]) };
}

/** Las opciones del ítem en su orden, para `montarElegir`. */
export const opcionesRespuesta = (it, orden) => orden.map(k => ({ k, texto: textosRespuesta(it)[k] }));

/** El motivo de una mala: el suyo, o el genérico de su error. */
const motivoDe = ([, error, motivo]) => motivo ?? ERRORES_RESPUESTA[error];

/** Al contestar `k`: si es una mala, qué falla en ella; siempre, la buena en <b>. */
export function explicacionRespuesta(it, k) {
  const bien = `Bien escrita: <b>${fraseCitada(it.buena)}</b>.`;
  if (Number(k) === 0) return `${bien} Las otras dos tienen un error de concordancia cada una.`;
  const mala = it.malas[Number(k) - 1];
  return `En «${fraseCitada(mala[0])}», ${motivoDe(mala)}. ${bien}`;
}

export const idErrorRespuesta = (it, k) => (Number(k) === 0 ? null : it.malas[Number(k) - 1][1]);

export const ayudaRespuesta = it => `<p>El número ya está bien en las tres: lee cada frase despacio y busca la palabra que no concuerda. Mira si el verbo va con su sujeto, si la unidad va en singular con 1 y en plural con más, y si el artículo y los adjetivos van con su nombre.</p>
  <p>${it.malas.map(mala => `En «${fraseCitada(mala[0])}», ${motivoDe(mala)}.`).join(' ')}</p>
  <p>La respuesta es <b>${fraseCitada(it.buena)}</b>.</p>`;
