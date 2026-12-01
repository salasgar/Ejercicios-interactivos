// Gramática: la concordancia. Textos propios. El `nombre` y el `detalle` de cada ejercicio los
// dejó la tarea 245 (2026-12-01); las introducciones, la tarea 248. La práctica va siempre en
// español; solo `nombre` y `detalle` llevan también inglés («Spanish grammar: …»), porque los usan
// la portada y la tarea semanal. Las introducciones dicen la idea y un ejemplo; lo demás lo dice
// la explicación de cada ítem (logica.js). Los textos comunes están en ../_comun/ortografia.js (TXO).

const mismo = texto => ({ es: texto, en: texto });

export const TX = {
  sujeto: {
    nombre: { es: 'El sujeto y el verbo', en: 'Spanish grammar: subject and verb' },
    detalle: { es: 'La gente dice; Ana y Luis llegaron', en: 'Spanish grammar: la gente dice; Ana y Luis llegaron' },
    introduccion: mismo(`<p>El verbo va en el mismo <b>número</b> que su sujeto: <i>Los alumnos <b>tienen</b> examen</i>, <i>Mi familia <b>vive</b> aquí</i>.
      Si en el sujeto está «yo», el verbo va con «nosotros»: <i>Mi hermano y yo <b>vamos</b></i>.</p>
      <p><b>Truco:</b> pregunta «¿quién?» al verbo y quédate con la palabra principal. En <i>El precio de las entradas <b>sube</b></i>, lo que sube es el precio: «de las entradas» solo dice de qué es.</p>`),
  },
  adjetivos: {
    nombre: { es: 'El, la y los adjetivos', en: 'Spanish grammar: articles and adjectives' },
    detalle: { es: 'el agua fría, esta aula, un problema largo', en: 'Spanish grammar: el agua fría, esta aula, un problema largo' },
    introduccion: mismo(`<p>El artículo y los adjetivos van en el mismo <b>género</b> y <b>número</b> que su nombre, aunque estén lejos: <i>Las camisetas del equipo son <b>rojas</b></i>.
      Ojo con los que engañan: <i>el problema</i> y <i>el mapa</i> son masculinos; <i>la mano</i> y <i>la foto</i>, femeninos.</p>
      <p>Las palabras femeninas que empiezan por <b>a tónica</b> llevan «el» delante, pero siguen siendo femeninas: <i>el agua <b>fría</b></i>, <i><b>esta</b> aula</i>, <i><b>mucha</b> hambre</i>.</p>`),
  },
  escondido: {
    nombre: { es: 'Cuando el sujeto se esconde', en: 'Spanish grammar: when the subject hides' },
    detalle: { es: 'Me gustan las Matemáticas; faltan dos ejercicios', en: 'Spanish grammar: me gustan las Matemáticas; faltan dos ejercicios' },
    introduccion: mismo(`<p>A veces el sujeto va <b>detrás</b> del verbo: <i>Me <b>gustan</b> las Matemáticas</i>, <i><b>Faltan</b> dos ejercicios</i>. Pregunta «¿qué me gusta?», «¿qué falta?», y el verbo concuerda con eso.</p>
      <p>Pero <b>haber</b> (<i>había, hubo, habrá</i>) y <b>hacer</b> con el tiempo (<i>hace dos años</i>) no tienen sujeto: van siempre en singular. <i><b>Había</b> muchos alumnos</i>, no «habían».</p>`),
  },
  respuesta: {
    nombre: { es: 'La frase de respuesta', en: 'Spanish grammar: the answer sentence' },
    detalle: { es: 'Elige la respuesta bien escrita de un problema de Matemáticas', en: 'Spanish grammar: choose the correctly written answer to a maths problem' },
    introduccion: mismo(`<p>El problema ya está resuelto y las tres respuestas dicen el mismo número: <b>no hay que calcular</b>. Dos tienen un error de concordancia; elige la que está bien escrita.</p>
      <p>Mira el verbo (<i>Cada amigo <b>recibe</b></i>, <i><b>Sobran</b> 3 euros</i>), la unidad (<i>1 <b>hora</b></i>, <i>2 <b>horas</b></i>) y el artículo (<i><b>el</b> área</i>, <i>cada <b>una</b> de las cajas</i>).</p>`),
  },
};

/** Textos del bloque que no son de un ejercicio. */
export const TXG = {
  respuesta_instruccion: '¿Qué respuesta está bien escrita?',
};
