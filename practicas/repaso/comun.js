// Práctica «Repaso de todo» (2026-12-26): el contrato del banco de preguntas y sus ayudas. Puro (sin DOM ni red).
//
// La práctica tiene ocho ejercicios: el n se hace después del examen final de la unidad n y repasa las
// unidades 1 a n, todas con el mismo peso (`logica.js`). Las preguntas de la unidad N viven en
// `banco/uN.js`, que exporta `PREGUNTAS`: una lista de plantillas
//
//   {
//     id: 'u3-potencia-base-negativa',   // único, en minúsculas con guiones, con el prefijo de su unidad
//     destreza: 'U3-3C-15',              // id del inventario de la unidad
//     peso: 3,                           // 3 = de lo que más fallan; 2 = principal; 1 = principal y la suelen saber
//     generar(rng) { return pregunta(rng, { … }) o preguntaNumero({ … }) },
//   }
//
// Un ítem es DATOS (nada de funciones). Todo texto es { es, en } en HTML sencillo (`par`), o una cadena
// si es igual en los dos idiomas (un número, una cuenta).
//
//   enunciado   la pregunta: una frase o dos. Una sola pregunta por ítem.
//   cuenta      opcional: lo que se enseña en grande debajo (una expresión corta).
//   figura      opcional: un dibujo SVG (cadena o { es, en }), solo si hace falta para entender la pregunta.
//   opciones    (de elegir) una buena y dos o tres falsas ya barajadas: { texto, correcta, error, porque }.
//               `porque` ({ es, en }) dice qué ha pasado CON LOS NÚMEROS DEL ÍTEM; `error` es un
//               identificador corto del tipo de error (minúsculas y guiones, hasta 40 caracteres).
//   respuesta   (de escribir) un número entero, positivo o negativo.
//   solucion    cómo se hace ese ítem, con sus números y el resultado: una a tres frases. Es el
//               feedback del fallo y lo que enseña «No lo sé».

/** Texto en los dos idiomas. */
export const par = (es, en) => ({ es, en });

/** El texto en un idioma: una cadena vale para los dos. */
export const enIdioma = (texto, idioma) => (typeof texto === 'string' ? texto : texto[idioma]);

/** Un numerador o un denominador con una operación va entre paréntesis: (x − 9)/2 no es x − 9/2. */
const parte = t => (/[+−·:]/.test(t.replace(/^−/, '')) ? `(${t})` : t);

/** El HTML sin etiquetas (3<sup>2</sup> pasa a 3^2, y la fracción, a n/d), para comparar opciones y para el registro. */
export const plano = html => String(html)
  .replace(/<span class="frac[^"]*"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, (_, n, d) => `${parte(n)}/${parte(d)}`)
  .replace(/<sup>(.*?)<\/sup>/g, '^$1')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&middot;/g, '·').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();

const clave = texto => ['es', 'en'].map(i => plano(enIdioma(texto, i))).join('|');

/**
 * Pregunta de elegir. `buena`: el texto de la respuesta. `falsas`: lista de { texto, error, porque };
 * puede traer más de tres y repetidas o iguales a la buena (al calcularlas con los números del ítem pasa):
 * las que coinciden con la buena o entre sí se quitan y de las demás se sortean `cuantas`. Si quedan
 * menos de dos, lanza un error: la plantilla tiene que evitar esos números. Con `fijas: true` las
 * opciones salen en el orden dado, sin barajar ni sortear (Verdadero / Falso; `buena` va la primera
 * salvo que se diga otra cosa con `orden`, lista de textos) y basta con una falsa.
 */
export function pregunta(rng, { enunciado, cuenta, figura, buena, falsas, solucion, cuantas = 3, fijas = false, orden = null }) {
  const vistas = new Set([clave(buena)]);
  const utiles = (fijas ? falsas : rng.barajar(falsas)).filter(f => {
    const k = clave(f.texto);
    if (vistas.has(k)) return false;
    vistas.add(k);
    return true;
  }).slice(0, cuantas);
  if (utiles.length < (fijas ? 1 : 2)) throw new Error(`Faltan opciones falsas distintas en «${plano(enIdioma(enunciado, 'es'))}»`);
  const todas = [{ texto: buena, correcta: true }, ...utiles.map(f => ({ texto: f.texto, correcta: false, error: f.error, porque: f.porque }))];
  let opciones = fijas ? todas : rng.barajar(todas);
  if (fijas && orden) opciones = orden.map(t => todas.find(o => clave(o.texto) === clave(t)));
  return { tipo: 'elegir', enunciado, ...(cuenta !== undefined && { cuenta }), ...(figura !== undefined && { figura }), opciones, solucion };
}

/** Pregunta de escribir un entero (con teclado de cifras; el signo menos se puede escribir). */
export function preguntaNumero({ enunciado, cuenta, figura, respuesta, solucion }) {
  return { tipo: 'numero', enunciado, ...(cuenta !== undefined && { cuenta }), ...(figura !== undefined && { figura }), respuesta, solucion };
}

export const VERDADERO = par('Verdadero', 'True');
export const FALSO = par('Falso', 'False');

/** Verdadero o falso. `porque` ({ es, en }) explica por qué, con los números del ítem; `error`, el de quien falla. */
export function verdaderoFalso(rng, { enunciado, cuenta, figura, verdad, error, solucion }) {
  const [buena, mala] = verdad ? [VERDADERO, FALSO] : [FALSO, VERDADERO];
  return pregunta(rng, { enunciado, cuenta, figura, buena, falsas: [{ texto: mala, error, porque: par('', '') }], solucion, fijas: true, orden: [VERDADERO, FALSO] });
}
