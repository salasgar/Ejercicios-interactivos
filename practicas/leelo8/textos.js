// Práctica «Léelo en inglés» de la unidad 8 (Geometry): textos propios, siempre { es, en }.
// Lo que se lee está en inglés porque esa es la destreza; las órdenes y el feedback van en el idioma del ítem.
// Las introducciones solo hablan de lo del paquete 1 (la práctica se publica con él): ni área, ni Pitágoras, ni polígonos.

import { hoy, paqueteHoy } from './logica.js';

export const TX = {
  ejercicios: [
    {
      nombre: { es: 'La palabra', en: 'The word' },
      detalle: { es: 'Palabras de la geometría: del inglés al español, al revés y con figuras', en: 'Geometry words: from English to Spanish, back, and with shapes' },
      introduccion: {
        es: `<h3>La palabra</h3>
          <p>Un <strong>line segment</strong> (segmento) tiene dos extremos; un <strong>ray</strong> (semirrecta) tiene uno; una <strong>line</strong> (recta) no tiene ninguno.</p>
          <p>Un <strong>right angle</strong> mide 90°, un <strong>straight angle</strong> mide 180° y un <strong>full turn</strong> mide 360°. Un <strong>acute angle</strong> mide menos de 90° y un <strong>obtuse angle</strong> mide más de 90° y menos de 180°.</p>
          <p>Te sale una palabra en inglés y eliges su significado en español, o al revés. A veces eliges entre figuras.</p>`,
        en: `<h3>The word</h3>
          <p>A <strong>line segment</strong> has two end points; a <strong>ray</strong> has one; a <strong>line</strong> has none.</p>
          <p>A <strong>right angle</strong> is 90°, a <strong>straight angle</strong> is 180° and a <strong>full turn</strong> is 360°. An <strong>acute angle</strong> is less than 90° and an <strong>obtuse angle</strong> is more than 90° and less than 180°.</p>
          <p>You get a word in English and choose its Spanish meaning, or the other way round. Sometimes you choose between shapes.</p>`,
      },
    },
    {
      nombre: { es: 'Léelo', en: 'Say it' },
      detalle: { es: 'Leer y escribir ángulos y números en inglés', en: 'Read and write angles and numbers in English' },
      introduccion: {
        es: `<h3>Cómo se lee</h3>
          <p>125° se lee <strong>one hundred and twenty-five degrees</strong>. Â se lee <strong>angle A</strong> y AB̂C se lee <strong>angle ABC</strong>: el vértice es la letra de en medio.</p>
          <p>Cuidado con los números: <strong>thirteen</strong> es 13 y <strong>thirty</strong> es 30; <strong>fifteen</strong> es 15 y <strong>fifty</strong> es 50.</p>
          <p>Te sale una notación y eliges cómo se lee en inglés, o al revés: te sale cómo se lee y eliges cómo se escribe.</p>`,
        en: `<h3>How to read it</h3>
          <p>125° is read <strong>one hundred and twenty-five degrees</strong>. Â is read <strong>angle A</strong> and AB̂C is read <strong>angle ABC</strong>: the vertex is the middle letter.</p>
          <p>Watch the numbers: <strong>thirteen</strong> is 13 and <strong>thirty</strong> is 30; <strong>fifteen</strong> is 15 and <strong>fifty</strong> is 50.</p>
          <p>You get a notation and choose how it is read in English, or the other way round: you get how it is read and choose how it is written.</p>`,
      },
    },
    {
      nombre: { es: 'La consigna', en: 'The instruction' },
      detalle: { es: 'Entender qué pide una instrucción de examen en inglés', en: 'Understand what an English exam instruction asks' },
      introduccion: {
        es: `<h3>La consigna</h3>
          <p><em>Measure the angle with a protractor.</em> Las palabras que deciden son <strong>measure</strong> y <strong>protractor</strong>: se mide con el transportador. <em>Draw an angle of 40°</em> es dibujarlo; <em>Classify the angle</em> es decir si es agudo, recto, obtuso o llano; <em>Find the missing angle</em> es calcular el que falta.</p>
          <p>No hay que calcular: elige la acción en español que dice lo que pide la consigna.</p>`,
        en: `<h3>The instruction</h3>
          <p><em>Measure the angle with a protractor.</em> The words that decide are <strong>measure</strong> and <strong>protractor</strong>: you measure with the protractor. <em>Draw an angle of 40°</em> is to draw it; <em>Classify the angle</em> is to say whether it is acute, right, obtuse or straight; <em>Find the missing angle</em> is to work out the one that is missing.</p>
          <p>You do not have to calculate: choose the Spanish action that says what the instruction asks.</p>`,
      },
    },
    {
      nombre: { es: 'Completa', en: 'Fill in' },
      detalle: { es: 'La palabra que falta en una frase en inglés', en: 'The missing word in an English sentence' },
      introduccion: {
        es: `<h3>Completa</h3>
          <p><em>An angle of 120° is ___ angle.</em> Mide más de 90° y menos de 180°: <strong>an obtuse</strong>. El artículo va dentro de la opción.</p>
          <p><em>You use a ___ to measure an angle.</em> «Un transportador»: <strong>protractor</strong>.</p>
          <p>Lee la frase entera y elige la palabra que encaja por el significado y por la gramática.</p>`,
        en: `<h3>Fill in</h3>
          <p><em>An angle of 120° is ___ angle.</em> It is more than 90° and less than 180°: <strong>an obtuse</strong>. The article is inside the option.</p>
          <p><em>You use a ___ to measure an angle.</em> “Un transportador”: <strong>protractor</strong>.</p>
          <p>Read the whole sentence and choose the word that fits by meaning and by grammar.</p>`,
      },
    },
  ],
  instrucciones: {
    palabra_en_es: { es: 'Elige el significado en español', en: 'Choose the meaning in Spanish' },
    palabra_es_en: { es: 'Elige la palabra en inglés', en: 'Choose the English word' },
    figura_palabras: { es: 'Elige la palabra en inglés que corresponde a la figura', en: 'Choose the English word that matches the shape' },
    palabra_figuras: { es: 'Elige la figura que corresponde a la palabra', en: 'Choose the shape that matches the word' },
    leer_amplitud: { es: 'Elige cómo se lee la amplitud en inglés', en: 'Choose how the size of the angle is read in English' },
    leer_gorro: { es: 'Elige cómo se lee el ángulo en inglés', en: 'Choose how the angle is read in English' },
    leer_gorro3: { es: 'Elige cómo se lee el ángulo en inglés', en: 'Choose how the angle is read in English' },
    leer_pi: { es: 'Elige cómo se lee en inglés', en: 'Choose how it is read in English' },
    leer_superficie: { es: 'Elige cómo se lee la medida en inglés', en: 'Choose how the measure is read in English' },
    leer_hectarea: { es: 'Elige cómo se lee la medida en inglés', en: 'Choose how the measure is read in English' },
    leer_cuadrado: { es: 'Elige cómo se lee en inglés', en: 'Choose how it is read in English' },
    leer_raiz: { es: 'Elige cómo se lee en inglés', en: 'Choose how it is read in English' },
    leer_teorema: { es: 'Elige cómo se lee en inglés', en: 'Choose how it is read in English' },
    escribir_amplitud: { es: 'Elige la amplitud', en: 'Choose the size of the angle' },
    escribir_gorro: { es: 'Elige el ángulo escrito con su gorro', en: 'Choose the angle written with its hat' },
    escribir_gorro3: { es: 'Elige el ángulo escrito con su gorro', en: 'Choose the angle written with its hat' },
    escribir_pi: { es: 'Elige cómo se escribe', en: 'Choose how it is written' },
    escribir_superficie: { es: 'Elige la medida', en: 'Choose the measure' },
    escribir_hectarea: { es: 'Elige la medida', en: 'Choose the measure' },
    escribir_cuadrado: { es: 'Elige cómo se escribe', en: 'Choose how it is written' },
    escribir_raiz: { es: 'Elige cómo se escribe', en: 'Choose how it is written' },
    escribir_teorema: { es: 'Elige cómo se escribe', en: 'Choose how it is written' },
    consigna: { es: 'Elige la traducción de la consigna (en español)', en: 'Choose the translation of the instruction (in Spanish)' },
    completa: { es: 'Elige la palabra que falta', en: 'Choose the missing word' },
  },
};

// ─── «No lo sé»: la explicación de cada ejercicio ───────────────────────────────────────

const consejos = p => [
  { es: `Consejo: si dudas, fíjate en las palabras que se parecen (acute y obtuse, complementary y supplementary${p >= 5 ? ', clockwise y anticlockwise' : ''}).`, en: `Tip: if you are not sure, watch the words that look alike (acute and obtuse, complementary and supplementary${p >= 5 ? ', clockwise and anticlockwise' : ''}).` },
  { es: 'Consejo: lee los números uno a uno, en orden, y fíjate en -teen y -ty (thirteen es 13, thirty es 30).', en: 'Tip: read the numbers one by one, in order, and watch -teen and -ty (thirteen is 13, thirty is 30).' },
  { es: 'Consejo: busca la palabra que decide la consigna (measure, draw, find, classify…); ella dice qué hay que hacer.', en: 'Tip: look for the word that decides the instruction (measure, draw, find, classify…); it says what to do.' },
  { es: 'Consejo: lee la frase entera con cada palabra puesta en el hueco y quédate con la que tiene sentido.', en: 'Tip: read the whole sentence with each word in the blank and keep the one that makes sense.' },
];

/** Los cuatro ejercicios: qué pide, lo que dice el ítem y la opción buena. */
export function explicaLeelo(i, fecha = hoy()) {
  return (item, { tt, esc }) => {
    const buena = item.opciones.find(o => o.correcta);
    const resp = /^fig:/.test(buena.texto) ? tt({ es: 'la figura marcada', en: 'the marked shape' }) : (buena.html ?? esc(buena.texto));
    return `<ol class="pasos-ayuda">
      <li>${tt(TX.instrucciones[item.instruccion])}.</li>
      <li>${tt(item.solucion).replace(/([»”])\.$/, '$1')}</li>
    </ol>
    <p>${tt({ es: 'La respuesta es', en: 'The answer is' })} <strong>${resp}</strong>${/[.?!]$/.test(buena.texto) ? '' : '.'}</p>
    <p>${tt(consejos(paqueteHoy(fecha))[i])}</p>`;
  };
}
