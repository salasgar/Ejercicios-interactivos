# ENTREGA · Tarea 248 · «Gramática: la concordancia» (`gramatica-concordancia`, id 101)

Sesión: `s-20261201T173055-ef1e980a`. Commit del código: **`b306d24`** (4 ficheros). Fecha: 2026-12-01.
Sigue con `disponible: false`: la publica la 250.

## Ficheros

- `practicas/gramatica-concordancia/logica.js`: los cuatro bancos, generadores, explicaciones, `idError`, ayudas del «No lo sé» y `LISTA_NEGRA_GRAMATICA`.
- `practicas/gramatica-concordancia/practica.js`: los cuatro ejercicios (hueco con `montarHueco`; el 4 con `montarElegir`).
- `practicas/gramatica-concordancia/textos.js`: introducciones (los `nombre` y `detalle` de la 245 no cambian) y `TXG`.
- `tests/practicas-gramatica-concordancia.test.js` (nuevo, 8 tests).
- `index.html` y `estilos.css` del esqueleto no han hecho falta cambiarlos.

URL local: `npm run servir` → http://localhost:8080/practicas/gramatica-concordancia/ → «Probar sin código» (`?nivel=N` fuerza el nivel).

## Los cuatro ejercicios (ítems por nivel 1/2/3)

| Ejercicio | Pieza | Ítems | Qué hay en cada nivel |
|---|---|---|---|
| 1 El sujeto y el verbo | hueco, 2 botones | 19/21/18 | 1: sujeto pegado al verbo, «Ana y Luis», «mi hermano y yo», colectivos sin complemento (gente, familia, equipo, público, coro) · 2: un complemento de otro número en medio («La puerta de los baños está»), «cada uno de los grupos», «cada alumno», «todo el mundo» · 3: oraciones de relativo en medio, «tú y yo», «mis amigos y yo», «Mi tía, que tiene tres hijos, vive» |
| 2 El, la y los adjetivos | hueco, 2 botones | 18/19/18 | 1: género y número del adjetivo lejos del nombre; el problema, el mapa, el tema, el día, el planeta, el programa, la mano, la foto, la moto · 2: el agua fría, el aula cerrada, el área, el águila, el hacha; el artículo ante a tónica (el agua) **y ante a átona** (la arena, la harina: si no, siempre acertaba «el»); las aulas; dos nombres (la mochila y el estuche son nuevos) · 3: esta agua, mucha hambre, aquella águila, la misma aula, toda el agua, esa ala, nuestra aula; paraguas, lunes, análisis, crisis, virus y autobús |
| 3 Cuando el sujeto se esconde | hueco, 2 botones | 17/17/21 | 1: gustar, doler, faltar, sobrar, quedar, encantar, molestar · 2: «se me olvidaron», «se me cayeron», preguntas con el sujeto al final, es la una / son las dos · 3: haber (había, hubo, habrá, ha habido, puede haber, va a haber) y hacer (hace diez años), **frente a** pasar, existir, ocurrir, venir, faltar, quedar, llegar con el sujeto detrás (si no, siempre acertaba el singular) |
| 4 La frase de respuesta | `montarElegir`, 3 frases | 13/13/13 | 1: verbo con el sujeto delante y la unidad (1 hora, 3 metros) · 2: sujeto detrás (me sobran, quedan, hacen falta, había), el área, cada una de las cajas, las 4 entradas · 3: dos apartados (Llenamos 8 cajas y sobran 2 botellas) |

`idError`: los de la ficha, más **`el-ante-a-atona`** («el arena»), el contrario de `la-ante-a-tonica`, que hizo falta para equilibrar el artículo.

En el ejercicio 4 cada ítem lleva `cuentas` (división con cociente y resto, producto, suma, resta, m.c.d., m.c.m.) y el test las rehace: datos en el problema, resultado en la respuesta. Las tres frases tienen los mismos números y cada mala cambia una sola palabra de la buena. Contextos: repartos, cajas, cuerdas, autobuses, m.c.d. (estuches, platos de fruta), m.c.m. (autobuses, tren), enteros (termómetro), áreas, dinero. Números naturales, la unidad en singular con 1, sin decimales y sin verbo copulativo delante de un número.

## Lo que comprueba el test

Forma; ≥ 16 ítems por nivel (≥ 12 en el 4); equilibrio ≤ 60 % por botón y nivel (singular / plural; f / m / el / la), y la buena en cada sitio; 3000 ítems por sesión simulada sin subir nunca de nivel; las dos listas negras (la de la ortografía, por parejas; la de la gramática, 19 patrones, que además se prueba a sí misma con un ejemplo que tiene que cazar y cuatro que no); `idError` con el patrón y de su ejercicio; explicaciones con la buena en `<b>` y sin empezar en minúscula (la base las pone detrás de «No es correcto.»); ayudas que acaban en «La respuesta es …»; en el 4, una palabra cambiada, mismos números y cuentas que cuadran; y ninguna frase repetida de los otros bloques `ortografia*` y `gramatica*` (se importan sus `logica.js`).

## Lo descartado por doble forma válida, y por qué

**El DPD no se ha podido leer en esta sesión**: el `curl` a `rae.es/dpd/` lo denegó el clasificador de permisos y, por esa misma denegación, tampoco he intentado entrar por Chrome. El cotejo es de memoria (DPD, 2.ª ed., y *Nueva gramática*); las entradas se citan por la voz, sin apartado. Por eso he quitado todo lo que tenía la menor duda y **pido a la 250 que coteje en el DPD las entradas marcadas con ⚑**.

- Colectivos y cuantificadores con «de» + plural (mayoría, resto, mitad, grupo, montón, número, parte, serie, par, docena, tercio…): fuera (DPD «concordancia»). Los colectivos van sin complemento (la gente dice, el coro canta).
- «Ni… ni», «o», «junto con», «así como», «tanto… como», y también un sujeto singular seguido de «con» («Me encanta el chocolate con churros»): con «con» la concordancia en plural se admite a veces. Lo cambié por «el chocolate caliente».
- Sujetos coordinados **detrás** del verbo («Me gusta el cine y el teatro»): fuera, porque se admite el singular (DPD «concordancia»). Los sujetos coordinados solo van delante del verbo.
- «Tú y Ana vais / van» y toda la 2.ª persona del plural (vosotros, ustedes): fuera, es variante regional. «Tú y yo estamos» sí está, porque manda la 1.ª persona.
- «Un aula / una aula», «algún aula / alguna aula»: fuera (DPD «el»). Valen «esta agua», «mucha hambre», «aquella águila», «la misma aula», «toda el agua», «esa ala», «nuestra aula» ⚑ (DPD «el», «agua», «hambre»).
- «Medio» adverbio («media dormida») y «bastante» adverbio («bastantes caras»): fuera, porque el DPD dice «debe evitarse» y no «es incorrecto». Están en la lista negra.
- «El perímetro es / son 12 cm»: el test prohíbe un verbo copulativo delante de un número en el ejercicio 4.
- «Los análisis salieron normal»: «normal» puede leerse como adverbio coloquial. Lo cambié por «son buenos».
- «Cada uno de nosotros tiene / tenemos»: fuera; las frases de «cada uno de» llevan un nombre en 3.ª persona (los grupos, mis primos) ⚑ (DPD «cada», «uno»).
- «Se me olvidaron los deberes» (no «se me olvidó») ⚑ (DPD «olvidar(se)»). «Hacen falta 12 huevos» ⚑ (DPD «falta»). «Puede haber» y «va a haber» en singular (DPD «haber»).
- Con dos nombres, solo el adjetivo **atributo** («La mochila y el estuche son nuevos»), porque el adjetivo pospuesto («el libro y el cuaderno nuevo») puede ir solo con el último nombre.
- Frases en que la mala vale si se lee de otra manera, descartadas antes de escribirlas: «En mi barrio ha abierto muchas tiendas» (vale si el sujeto es «él»), «Coincide cada 60 minutos» (el tren coincide…), «Tarda 1 hora» frente a «Tardo» (cambia el sujeto, no la concordancia), «las dos tercias partes» (vale).
- Ninguna frase repite las de `ortografia-ampliacion` (haber impersonal, ejercicio 2): el test lo comprueba.

## Cómo se ha probado

- `node --test tests/practicas-comun.test.js tests/practicas-gramatica-concordancia.test.js`: 59/59. `npm test`: **2919/2919** con el árbol compartido (246 y 247 a medias, sus tests en verde).
- Clics en Chrome sin ventana por CDP, a 375 y a 1100 px, sin código, los cuatro ejercicios en los tres niveles (`?nivel=N`), y cuatro ítems en cada uno: contestando la primera opción, la segunda y la última, y pulsando «No lo sé». Resultado: **624/624 comprobaciones**. Se ha comprobado lo siguiente: el botón «No lo sé»; 2 o 3 botones de 40 px como mínimo; ningún scroll horizontal; el feedback de acierto, de fallo y de ayuda; ningún resto `undefined` o `NaN`; la buena en verde, y ningún error de JavaScript. El script está fuera del repositorio (`/tmp/rev248/clics.mjs`, copia del de la 192). He mirado las capturas de 375 px y de ahí sale el arreglo de la mayúscula en las explicaciones.
- He leído a mano las 168 explicaciones de los ejercicios 1-3, con las dos opciones puestas. De esa lectura salieron cinco cambios: una nota confusa, «salieron normal», «chocolate con churros», una frase casi igual a una del ejercicio 4 y «Va va.».

## Cómo probarlo en 1 minuto

`npm run servir` → http://localhost:8080/practicas/gramatica-concordancia/?nivel=3 → «Probar sin código» → ejercicio 3 (haber y hacer frente a ocurrir y existir) y ejercicio 4 (dos apartados). Con `?nivel=2`, el ejercicio 2 (el agua fría, la arena).

## Propuestas

- **Para la 250**: cotejar en el DPD las entradas ⚑ de arriba (rae.es da 403 a WebFetch; desde Chrome, como dice la ficha). Si alguna matiza, se quitan esos ítems: todos los niveles tienen margen sobre el mínimo, salvo el nivel 1 y el 2 del ejercicio 3 (17).
- La descripción de la portada propuesta por la 245 vale tal cual para este bloque.

## Reabierta del 1-12

Reabierta por la 250 (`hechos/reabiertas/248--s-20261201T184434-7b7e1cad.md`). La arregla s-20261201T190259-8442a754 en el commit **5386cec**
(`logica.js`, `textos.js` y el test). Las citas del DPD son las de la reabierta, que lo cotejó en rae.es el 1-12; esta sesión no ha vuelto a abrirlo.

Lo descartado por doble concordancia admitida: **«cada uno / cada una de» + nombre en plural**. El DPD, en «cada», dice que el verbo va
«preferentemente en singular» y que el plural es «menos recomendable», pero no lo marca como incorrecto (sin ⊗).

| Dónde | Antes | Ahora |
|---|---|---|
| Ej. 1, N2 | «Cada uno de los grupos _ un cartel para la feria.» (prepara / preparan) | «Cada aula del instituto _ una pizarra digital.» (tiene / tienen): «cada» + nombre, sin partitivo |
| Ej. 1, N2 | «Cada una de las aulas _ una pizarra digital.» (tiene / tienen) | «Cada profesor _ una llave de la sala de profesores.» (tiene / tienen) |
| Ej. 1, N3 | «Cada uno de mis primos _ un regalo distinto.» (trajo / trajeron) | «El regalo que me trajeron mis primos _ precioso.» (es / son), con la oración de relativo en medio, como los demás del N3 |
| Ej. 4, N2 (36 huevos) | mala «Cada una de las cajas llevan 12 huevos.» | mala «Cada una de las cajas lleva 12 huevo.» (`respuesta-unidad`); se queda «Cada uno de las cajas» (`respuesta-genero`) |
| Ej. 4, N2 (96 sillas) | mala «Cada una de las mesas tienen 4 sillas.» | mala «Cada una de las mesas tiene 4 silla.» (`respuesta-unidad`); se queda «Cada uno de las mesas» |
| Ej. 2, N2 | «Las áreas de las dos figuras son _.» (iguales / igual) | (distintas / distinta): *igual* también es adverbio y el DPD no condena «son igual»; «distinta» no puede ser adverbio porque el adverbio sería «distinto» |
| Ej. 1, introducción y las dos notas del N1 | «Si en el sujeto estás tú («yo»)…» | «Si en el sujeto está «yo», el verbo va con «nosotros»», como en el N3 |

«Cada una de las amigas recibe…» (ej. 4, N3) se queda como estaba: su mala de verbo es «sobra 2», no el plural de «recibe».

**Test nuevo**: el verbo que va detrás de «cada uno / cada una de» + nombre es el mismo en la buena y en la mala, en los cuatro bancos. Así la mala
puede fallar en otra cosa («cada uno de las»), pero nunca en ese verbo. El test se comprueba a sí mismo con «Cada uno de los grupos preparan».

Ítems por nivel: sujeto **19/21/18** (no cambia: los dos del N2 se sustituyen y no se quitan), adjetivos 18/19/18, escondido 17/17/21 y respuesta 13/13/13.
Están todos por encima del mínimo y en equilibrio (el test lo comprueba).
Tests propios 60/60 (con `practicas-comun`) y `npm test` 2945/2945. Clics 624/624 con el mismo script (`/tmp/rev248/clics.mjs`), a 375 y a 1100 px, en los cuatro ejercicios y los tres niveles.

**Para la coordinadora**: añadir a `docs/practicas-ortografia.md`, §6 («Gramática: lo que nunca es distractor»), «cada uno / cada una de +
plural» y los adjetivos que también son adverbios («son igual», «salieron normal»). Esta tarea no puede tocar los docs.
**Para la 250**: se puede volver a reclamar para publicar la 101 (y la 99 cuando se cierre la reabierta de la 246).
