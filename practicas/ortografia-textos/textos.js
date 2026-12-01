// Ortografía: corrige el texto. Textos propios. El `nombre` y el `detalle` de cada ejercicio los
// dejó la tarea 245 (2026-12-01); las introducciones y las instrucciones, la tarea 247.
// La práctica va siempre en español; solo `nombre` y `detalle` llevan también inglés
// («Spanish spelling: …»), porque los usan la portada y la tarea semanal. Las introducciones dicen
// qué hay que hacer y un truco; lo demás lo dice la explicación de cada ítem (logica.js).
// Los textos comunes están en ../_comun/ortografia.js (TXO).

const mismo = texto => ({ es: texto, en: texto });

export const TX = {
  caza: {
    nombre: { es: 'Caza la falta', en: 'Spanish spelling: spot the mistake' },
    detalle: { es: 'Toca la palabra mal escrita, si la hay', en: 'Spanish spelling: tap the misspelt word, if there is one' },
    introduccion: mismo(`<p>En cada frase hay <b>una palabra mal escrita</b> o <b>ninguna</b>. Tócala; si la frase está bien, pulsa «Ninguna».</p>
      <p>Las faltas son las de siempre: la <b>h</b> (<i>a / ha</i>, <i>echo / hecho</i>), la <b>b</b> y la <b>v</b>, las <b>tildes</b>, las palabras que <b>suenan igual</b>…</p>
      <p><b>Truco:</b> lee la frase despacio, palabra por palabra, como si la leyera otra persona.</p>`),
    instruccion: 'Toca la palabra mal escrita. Si no hay ninguna, pulsa «Ninguna».',
  },
  escribe: {
    nombre: { es: 'Escríbela bien', en: 'Spanish spelling: write it correctly' },
    detalle: { es: 'Escribe bien la palabra marcada', en: 'Spanish spelling: type the marked word correctly' },
    introduccion: mismo(`<p>La palabra <span class="palabra-mala">subrayada</span> está mal escrita. <b>Escríbela bien</b> en la casilla y pulsa «Comprobar» (o Intro).</p>
      <p>Cuentan las <b>tildes</b> y las <b>mayúsculas</b>: <i>numero</i> no vale por <i>número</i>.</p>
      <p><b>Truco:</b> mira la palabra entera; a veces falla una letra (h, b o v, g o j) y a veces, la tilde.</p>`),
  },
  puntua: {
    nombre: { es: 'Pon las comas y los puntos', en: 'Spanish spelling: add the commas and full stops' },
    detalle: { es: 'Toca dónde va cada coma o cada punto', en: 'Spanish spelling: tap where each comma or full stop goes' },
    introduccion: mismo(`<p>Al texto le faltan las <b>comas</b> (o los <b>puntos</b>). Toca el hueco entre dos palabras para poner el signo, y otra vez para quitarlo. Después, «Comprobar».</p>
      <p>Llevan coma: <b>a quien se habla</b> (<i>Marta, ven</i>), las <b>enumeraciones</b> (<i>pan, leche y huevos</i>), lo que <b>explica algo</b> (<i>mi perro, un labrador, …</i>), <b>sin embargo</b> o <b>por ejemplo</b> al empezar, y delante de <b>pero</b>. Entre el sujeto y el verbo, nunca.</p>
      <p>Lleva punto el final de cada idea: la frase siguiente empieza con mayúscula. Puede que no falte ningún signo.</p>`),
  },
  mensaje: {
    nombre: { es: 'El mensaje', en: 'Spanish spelling: fix the message' },
    detalle: { es: 'Toca todas las faltas de un mensaje corto', en: 'Spanish spelling: tap all the mistakes in a short message' },
    introduccion: mismo(`<p>Un mensaje a un profesor o a un compañero, con <b>varias faltas</b>. Toca <b>todas</b> las palabras mal escritas y pulsa «Comprobar».</p>
      <p>La puntuación del mensaje está bien: solo hay que buscar <b>palabras</b>. Arriba se dice cuántas faltas tiene.</p>
      <p><b>Cuidado:</b> en los mensajes más difíciles hay alguna palabra que parece falta y está bien escrita.</p>`),
    instruccion: n => `Este mensaje tiene ${n} faltas. Tócalas todas y pulsa «Comprobar».`,
  },
};
