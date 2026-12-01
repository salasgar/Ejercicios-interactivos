// Gramática: así se dice. Textos propios. El `nombre` y el `detalle` de los tres primeros
// ejercicios los dejó la tarea 245 (2026-12-01); las introducciones y el cuarto ejercicio, la
// tarea 249 (con la reabierta del 1-12: sin «deber de» ni «recordarse de», que el DPD admite). La práctica va siempre en español; solo `nombre` y `detalle` llevan también inglés
// («Spanish grammar: …»), porque los usan la portada y la tarea semanal. Las introducciones dicen
// la idea y un ejemplo; lo demás lo dice la explicación de cada ítem (logica.js). Los textos
// comunes están en ../_comun/ortografia.js (TXO).

const mismo = texto => ({ es: texto, en: texto });

export const TX = {
  comoSeDice: {
    nombre: { es: '¿Cómo se dice?', en: 'Spanish grammar: which one is right?' },
    detalle: { es: 'Se me ha caído, y no «me se ha caído»', en: 'Spanish grammar: «se me ha caído», not «me se ha caído»' },
    introduccion: mismo(`<p>Hay formas que se oyen mucho pero que no son correctas. Elige la que escribirías en un examen.</p>
      <p>Por ejemplo: <i><b>Se me</b> ha caído</i> (el «se» va siempre delante), <i>es <b>mejor</b></i> (nunca «más mejor»), <i>¿a qué hora <b>llegaste</b>?</i> (sin s al final) y <i><b>le</b> dije a Marta</i>.</p>`),
  },
  siTuviera: {
    nombre: { es: 'Si tuviera…', en: 'Spanish grammar: «si tuviera», not «si tendría»' },
    detalle: { es: 'Si tuviera tiempo, y no «si tendría tiempo»', en: 'Spanish grammar: «si tuviera tiempo», not «si tendría tiempo»' },
    introduccion: mismo(`<p>Cuando <b>si</b> pone una condición, detrás no va el condicional (-ría) ni el futuro (-rá): <i>Si <b>tuviera</b> dinero, me compraría una bici</i>; <i>Si <b>llueve</b>, nos quedamos en casa</i>.</p>
      <p>El condicional va en la otra mitad de la frase, aunque esa mitad vaya delante: <i>Iría contigo si <b>pudiera</b></i>. Lo mismo pasa con <b>ojalá</b>: <i>ojalá <b>viniera</b></i>.</p>
      <p>Ojo: en <i>No sé si vendrá</i> o <i>Me preguntó si vendría</i>, «si» no pone ninguna condición, y ahí sí valen.</p>`),
  },
  dequeismo: {
    nombre: { es: '¿Que o de que?', en: 'Spanish grammar: «que» or «de que»?' },
    detalle: { es: 'Creo que viene; me alegro de que venga', en: 'Spanish grammar: creo que viene; me alegro de que venga' },
    introduccion: mismo(`<p>Unas veces va <b>que</b> y otras <b>de que</b>. <i>Pienso <b>que</b> viene</i>, pero <i>me alegro <b>de que</b> venga</i>.</p>
      <p><b>Truco:</b> cambia lo que va detrás por «eso». Se dice «pienso eso», así que va <b>que</b>; se dice «me alegro de eso», así que va <b>de que</b>.</p>`),
  },
  preposiciones: {
    nombre: { es: '¿Con preposición o sin ella?', en: 'Spanish grammar: with or without the preposition?' },
    detalle: { es: 'Voy al parque; me fijé en que llovía; consiste en', en: 'Spanish grammar: voy al parque; me fijé en que llovía; consiste en' },
    introduccion: mismo(`<p>Cada verbo lleva su preposición, y no se cae aunque detrás venga «que»: <i>me fijé <b>en</b> que</i>, <i>quedamos <b>en</b> que</i>, <i>insistió <b>en</b> que</i>. Y <i>consiste <b>en</b></i>, nunca «consiste de».</p>
      <p>«A» o «de» delante de «el» se juntan: <i>voy <b>al</b> parque</i>, <i>vengo <b>del</b> instituto</i>, también <i><b>al</b> aula</i> y <i><b>del</b> agua</i>.</p>`),
  },
};
