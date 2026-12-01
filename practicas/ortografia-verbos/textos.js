// Ortografía: los verbos. Textos propios. El `nombre` y el `detalle` de cada ejercicio los
// dejó la tarea 245 (2026-12-01); la introducción y las instrucciones las escribe la tarea 246.
// La práctica va siempre en español; solo `nombre` y `detalle` llevan también inglés
// («Spanish spelling: …»), porque los usan la portada y la tarea semanal.
// Los textos comunes están en ../_comun/ortografia.js (TXO). Las explicaciones de cada ítem
// (con su palabra) están en logica.js.

const mismo = texto => ({ es: texto, en: texto });

export const TX = {
  queLetra: '¿Qué letra va en el hueco?',
  queForma: '¿Cuál es la forma bien escrita?',
  bir: {
    nombre: { es: '¿-bir o -vir?', en: 'Spanish spelling: verbs ending in -bir and -vir' },
    detalle: { es: 'escribir, recibir; vivir, servir, hervir', en: 'Spanish spelling: escribir, recibir; vivir, servir, hervir' },
    introduccion: mismo(`<p>Los verbos acabados en <b>-bir</b> se escriben con <b>b</b>: <i>escribir, recibir, subir, prohibir</i>. Y en sus formas, cuando suena la b, se sigue escribiendo con b: <i>escribo, recibió, subimos</i>.</p>
      <p>Solo hay tres excepciones, que van con <b>v</b>: <b>hervir</b>, <b>servir</b> y <b>vivir</b>, y los verbos que salen de ellos (<i>convivir, sobrevivir</i>): <i>hierve, sirvió, vivimos</i>.</p>`),
  },
  formasBV: {
    nombre: { es: '-aba, iba, tuve', en: 'Spanish spelling: b and v in verb forms' },
    detalle: { es: 'cantaba, íbamos; tuve, anduvo', en: 'Spanish spelling: cantaba, íbamos; tuve, anduvo' },
    introduccion: mismo(`<p>Con <b>b</b>: el pasado en <b>-aba</b> de los verbos en -ar (<i>jugaba, estábamos</i>), <i>iba, íbamos…</i> (de ir) y haber, deber, beber, saber y caber, en las formas en que suena la b (<i>había, hubo, debía, sabía</i>).</p>
      <p>Con <b>v</b>: el presente de ir (<i>voy, vamos, vaya</i>) y las formas de tener, estar y andar con «uv» (<i>tuve, estuvo, anduvieron, tuviera</i>), también en mantener, obtener o detener.</p>`),
  },
  formasGJ: {
    nombre: { es: 'g o j en los verbos', en: 'Spanish spelling: g and j in verbs' },
    detalle: { es: 'cogiste, recojo; dije, condujo', en: 'Spanish spelling: cogiste, recojo; dije, condujo' },
    introduccion: mismo(`<p>Los verbos en <b>-ger</b> y <b>-gir</b> llevan <b>g</b> delante de e y de i (<i>coge, elegiste</i>); delante de a y de o cambian a <b>j</b> para que suene igual (<i>cojo, elija</i>). Excepciones con j: <i>tejer</i> y <i>crujir</i>.</p>
      <p>Llevan <b>j</b> los verbos en -jar y -jear (<i>dibujé, cojeaba</i>) y, en decir, traer y los verbos en -ducir, el pasado <i>dije, traje, conduje</i> y las demás formas de ese pasado (<i>dijeron, trajo, condujo</i>).</p>`),
  },
  letra: {
    nombre: { es: 'La letra que cambia', en: 'Spanish spelling: letters that change when you conjugate' },
    detalle: { es: 'busqué, empecé, llegué, leyó', en: 'Spanish spelling: busqué, empecé, llegué, leyó' },
    introduccion: mismo(`<p>Al conjugar, algunas letras cambian para que el verbo siga sonando igual: <i>buscar → busqué</i>, <i>llegar → llegué</i>, <i>empezar → empecé</i>.</p>
      <p>Entre dos vocales, la i de la terminación se escribe <b>y</b>: <i>leyó, cayendo</i>. Cuando subas de nivel: <i>averigüé</i> (con diéresis), <i>sigo</i> (sin u), <i>venzo</i> (con z) y <i>yendo</i>.</p>`),
  },
  tilde: {
    nombre: { es: 'La tilde de los verbos', en: 'Spanish spelling: accents in verb forms' },
    detalle: { es: 'llegó, estaré, tenía; fue, dio, vi', en: 'Spanish spelling: llegó, estaré, tenía; fue, dio, vi' },
    introduccion: mismo(`<p>Llevan tilde el pasado agudo (<i>llegó, comí</i>), las formas en <b>-ía</b> (<i>tenía, podría</i>) y el futuro (<i>iré, harás</i>, pero <i>haremos</i> sin tilde). No la llevan los monosílabos: <i>fue, fui, dio, vio, va, di, pon</i>.</p>
      <p>Muchas formas sin tilde son otra palabra (<i>llego, tenia, esta</i>): mira quién hace la acción y cuándo. Y <i>está, esté, sé, dé</i> la llevan cuando son verbo.</p>`),
  },
  forma: {
    nombre: { es: '¿Cuál es la forma?', en: 'Spanish spelling: pick the right verb form' },
    detalle: { es: 'Elige la forma bien escrita entre cuatro', en: 'Spanish spelling: choose the correctly spelt form out of four' },
    introduccion: mismo(`<p>Cada pregunta tiene cuatro formas y solo una está bien: las otras tienen una falta, otra distinta o las dos.</p>
      <p>Con «tú», el pasado acaba en <b>-ste</b>, sin s: <i>cogiste, dijiste</i>. Fíjate también en la letra (<i>cogiste</i>, no «cojiste») y en los verbos irregulares (<i>anduviste</i>, no «andaste»).</p>`),
  },
  escribe: {
    nombre: { es: 'Escribe el verbo', en: 'Spanish spelling: type the verb form' },
    detalle: { es: 'Escribe la forma que falta: ayer anduve un montón', en: 'Spanish spelling: type the missing form: ayer anduve un montón' },
    introduccion: mismo(`<p>Escribe la forma del verbo que falta. Entre paréntesis tienes el verbo, y la frase te dice quién y cuándo: <i>Hoy no he andado casi nada, pero ayer <b>anduve</b> un montón.</i></p>
      <p>Cuentan las tildes. Cuidado con los verbos irregulares (<i>anduve, conduje, supe</i>) y con las letras que cambian (<i>llegué, empecé</i>).</p>`),
  },
};
