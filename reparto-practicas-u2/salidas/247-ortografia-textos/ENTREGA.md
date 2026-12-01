# ENTREGA · Tarea 247 · Bloque «Ortografía: corrige el texto» (`ortografia-textos`, id 100)

Sesión `s-20261201T173050-4cfe5753`, 1-12-2026. Commit del código: **`76eec8f`**. Sigue con `disponible: false`: lo
publica la 251.

## Segunda reabierta (2-12, arreglada)

La reabrió la 251 en su segunda pasada (`hechos/reabiertas/247--s-20261201T231539-84bb9285.md`). Arreglo de la sesión
`s-20261201T232848-4790a014`, commit **`8566b9a5`**. Solo `logica.js` y el test. El motor, los mínimos y los demás
ítems no se han tocado.

**A. La falta que era voseo.** En el ej. 4, N3 (el mensaje a Rubén), *Avisame* es el imperativo de «vos» (avisá + me), la
misma palabra con otra tónica. Ahora es «**[Dimelo|Dímelo]** esta noche si lo sabes.». Con «vos» sería *decímelo*, otra
palabra. En `SILABAS`, «dímelo: dí-me-lo» sustituye a «avísame», que ya no se usaba. El mensaje sigue con 5 faltas.

**El test nuevo** («ninguna falta de tilde es una forma de voseo») mira todas las faltas `sin-tilde-*` de los ejercicios
1, 2 y 4. Salta si la mala es la buena sin tilde y la buena es un imperativo de tú con pronombres detrás. Se reconoce
porque la tilde va en la penúltima sílaba de la base y la base acaba en a o e (*avísa·me, cuída·te, cóme·te·lo,
explíca·se·lo*). Se prueban todos los cortes, porque *cómetelo* también se corta *có·me·te·lo*. Hay dos excepciones:
los imperativos irregulares (di, haz, pon, ten, ven, sal, ve), que con «vos» son otra palabra, y `NO_SON_IMPERATIVOS`
(*isósceles*). Por la forma no se distingue la -e de *comer* de la de *escribir*, así que con *escríbeme* también saltaría:
es mejor que salte de más. Sin el cambio, el test fallaba con «Avisame». En los cuatro ejercicios no hay ningún otro caso.

**B. Las dos notas.**
- `NOTAS.estuvo`: «Tuve, estuve y anduve, y las demás formas de ese pasado (**estuvo**, tuviste, anduvieron), se escriben
  con v.» Ya no habla de «los pretéritos», que también serían *estaba* y *andaba*.
- `NOTAS.echó`, `NOTAS.echado` y la trampa de *echar* (ej. 1, N1): «el verbo echar no lleva h **al principio**».

**Comprobado.** `node --test tests/practicas-comun.test.js tests/practicas-ortografia-textos.test.js`: 69/69.
`npm test`: 2976/2976. Clics en Chrome sin ventana, con una copia del script en `/tmp/pu2-247-4790/` (puertos 8367 y
9367): 24 de 24 combinaciones (4 ejercicios × 3 niveles × 375 y 1100 px), con acierto, fallo y «No lo sé», sin desbordes,
sin botones pequeños y sin errores de JavaScript. Una de ellas (ej. 3, N2, 375 px) dio la primera vez «el ítem no cambia»
y pasó en las dos repeticiones. Lo más probable es que el script esperase un cambio con el mismo ítem en pantalla. Esa
parte no se ha tocado. En el ej. 4, N3, el script se ha quedado hasta que ha salido el mensaje de Rubén, en los dos
anchos. Tocando las 5 faltas sale verde. Dejando una sin tocar sale rojo, y la corrección da «**Dímelo** esta noche si lo
sabes.» con «dímelo es esdrújula (dí-me-lo)». He mirado la captura a 375 px.

## Reabierta del 1-12 (arreglada)

La reabrió la 251 (`hechos/reabiertas/247--s-20261201T190112-c727461b.md`). Arreglo de la sesión
`s-20261201T192136-de9132d1`, commit del código **`7971a19`**. Lo de abajo de esta sección manda sobre lo que diga el
resto de la ENTREGA (que es la entrega original de `76eec8f`).

**A. Ej. 3, otra puntuación también era correcta.** Cambiadas las cuatro frases y los dos dudosos:

| Antes | Por qué fallaba | Ahora |
|---|---|---|
| N1 «Lucía, cierra la ventana.» | sin coma, Lucía es el sujeto | «Lucía, has dejado la ventana abierta.» |
| N1 «Sube ya, Pablo, que…» | «Sube ya Pablo» | «Date prisa, Pablo, que llegamos tarde.» |
| N1 «Escribe tu nombre, Irene.» | sujeto al final | «Te has dejado el abrigo, Irene.» |
| N3 «Carlos, trae los platos…» | «Carlos trae…» | «Carlos, tienes que traer los platos, los vasos y las servilletas.» |
| N3 «…una parte. Este mes plantamos lechugas.» | «…una parte este mes. Plantamos…» | «…Cada clase cuida una parte. Nosotros hemos plantado lechugas.» |
| N3 «Ayer llovió toda la tarde. Mi hermano…» | «Ayer llovió. Toda la tarde mi hermano…» | «Ayer llovió mucho. Mi hermano y yo…» |

En los vocativos, el verbo ya no vale para «él» (has, tienes, date, te has). En los puntos he probado el punto en **cada**
hueco de los 11 ítems de puntos. Al releer los 50 han salido dos casos más del mismo tipo, que no estaban en la reabierta:
- N3 «La biblioteca abre a las cuatro. Los ordenadores…»: también vale «La biblioteca abre. A las cuatro, los
  ordenadores…». Ahora: «En la biblioteca hay doce ordenadores. Los alumnos los usan en los recreos.»
- N3 «Mi perro se llama Rayo. Tiene tres años y le encanta correr.»: cabe un punto delante de «y». Ahora: «…Rayo. Le
  encanta correr por el campo.»

Y, aunque la reabierta no lo pedía, también he cambiado N1 «Hola, Sergio, ¿qué tal…?» por «Sergio, ¿qué tal el fin de
semana?». Las comas del saludo estaban sin cotejar, y con una sola coma no hay nada que cotejar.

**B. Dudosos por la norma.**
- Conectores (7): fuera los 5 ítems con «sin embargo», «no obstante» y «por ejemplo». Los dos del N2 pasan a «es decir»
  («Mi hermana tiene doce años, es decir, uno más que yo», «Un hexágono tiene seis lados, es decir, dos más que un
  cuadrado») y el tercero del N2, a inciso («Madrid, la capital de España, …»). En el N3, «Por ejemplo, el 2, el 3 y el 5…»
  pasa a enumeración + pero («He traído la regla, el compás y la escuadra, pero me falta el transportador») y «Sin
  embargo, Pablo trajo…», a vocativo + enumeración («Elena, has olvidado el cuaderno, el libro y la calculadora»). La
  introducción ya no nombra «sin embargo» ni «por ejemplo»: dice «es decir (entre dos comas)». Un test nuevo vigila que no
  vuelvan. **Para la coordinadora**: `ortografia-puntuacion`, ya publicada, sigue dando por malas «Sin embargo no pude
  ir.» y «Por ejemplo el seis es par.». No es fichero mío y no lo he tocado.
- Navidad (8): el mensaje de Marcos (N3) habla ahora de «la fiesta de fin de trimestre del instituto». La quinta falta es
  «[todavia|todavía]», en la línea siguiente. Siguen siendo 12 mensajes de nivel 3 con 5 faltas cada uno.

**C. De paso.**
- `NOTAS.sabía` y `NOTAS.sabíamos`: «se escribe con b, como «saber» y «sabemos»», sin «en todas sus formas» (supe).
- Inciso del cuadrado: ahora «El triángulo, un polígono de tres lados, tiene tres ángulos.». Con «cuatro ángulos rectos»
  la frase pasaba de 14 palabras.
- La introducción y la ayuda del 3: «Entre el sujeto y el verbo nunca va **una sola** coma».
- *musica* (de musicar) y *compas* (plural de *compa*) llevan ahora su `fuerza` y están en `EXISTEN_TAMBIEN` del test.
  En el DLE no los he cotejado: los dos verbos y el sustantivo son de memoria.

**Sin cotejar todavía** (lo mismo que decía la reabierta): las palabras del DLE de `EXISTEN_TAMBIEN` (*aveces, podre, bale,
llevare, enseñare, sobretodo, decima*). No cambian la respuesta: solo hacen que el ítem lleve `fuerza`. *Aveces* me parece
que no está en el DLE. Si no está, su `fuerza` sobra, pero no es falsa.

**Comprobado.** Siguen los mínimos: N1 15, N2 16 (5 sin signos, 31 %), N3 19 (5 sin signos, 26 %) en el ej. 3, y 3, 4 y 5
faltas por mensaje en el 4. El motor no se ha tocado. `node --test tests/practicas-comun.test.js
tests/practicas-ortografia-textos.test.js`: 68/68. `npm test`: 2951/2951. Clics en Chrome sin ventana, con la copia
del script de la entrega original en `/tmp/pu2-247-de91/` (puertos 8357 y 9357): **24 de 24 combinaciones**
(4 ejercicios × 3 niveles × 375 y 1100 px), con acierto, fallo y «No lo sé». Sin desbordes, sin botones pequeños y sin
errores de JavaScript. He mirado la captura del 3, nivel 3, a 375 px.

## Ficheros

- `practicas/ortografia-textos/logica.js`: los cuatro bancos, las explicaciones, la ayuda del «No lo sé» y los `idError`.
  Puro, sin DOM.
- `practicas/ortografia-textos/practica.js`: los cuatro ejercicios, en lugar de los `enConstruccion(247)` del esqueleto.
- `practicas/ortografia-textos/textos.js`: las introducciones y las instrucciones. El `nombre` y el `detalle` de la 245 no
  cambian.
- `practicas/ortografia-textos/estilos.css`: el mensaje del ejercicio 4, como un bocadillo de chat, y su corrección.
- `tests/practicas-ortografia-textos.test.js` (nuevo): 16 tests.

No se ha tocado nada de `_comun/`, del catálogo ni de los docs.

## Los cuatro ejercicios

| Ejercicio | Pieza | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|---|
| 1 Caza la falta | `montarTocar`, con «Ninguna» | 21 frases (5 sin falta, 24 %) | 23 (6 sin falta, 26 %) | 19 (5 sin falta, 26 %) |
| 2 Escríbela bien | `montarEscribir`, con la mala subrayada | 19 | 19 | 19 |
| 3 Pon las comas y los puntos | `montarPuntuar` | 15 | 16 (5 sin comas, 31 %) | 19 (5 sin signos, 26 %) |
| 4 El mensaje | `montarTocar` con `multiple` | 12 mensajes, 3 faltas | 12, 4 faltas | 12, 5 faltas y alguna palabra que parece falta |

- **1. Caza la falta.** En el nivel 1, faltas gordas de letras y de h: *haver, tanbién, hiba, enpezar, ací, echo / hecho,
  a / ha, ha / a, e / he, ay / hay, cojer, llo, boy, hize, aveces*. También *me hecho quedado* por *me he quedado*, la
  confusión nueva que encontró la 252. En el nivel 2, tildes de palabras frecuentes (*difícil, después, lápiz, último,
  día, país, música, sofá, árbol*, *exámen* por *examen*, *fué*), diacríticas (*tú, más, sé*), *halla / haya*, *ay / hay*
  y *esta / está*, que también pedía la 252. En el nivel 3, mayúsculas de días y meses, hiatos (*ríe, leíste, baúl,
  policía*), *sino / si no*, *sobretodo / sobre todo*, *porque / por qué*, *alomejor* y una esdrújula larga. Las frases
  sin falta llevan una palabra que tienta (*ha hecho, echar, ahí, a ver, está, esta mañana, tú, haya, examen, por qué,
  sino*); la explicación dice por qué está bien.
- **2. Escríbela bien.** Nivel 1: *haber* (y *a ver* desde *haber*), *también, iba, yendo, empezar, así, hacer, hecho,
  hay, hice, voy, vive, estuvo, he, ha, echó, coger, llevar*. Nivel 2: tildes (*matemáticas*, que admite también
  *Matemáticas* en `validas`, *difícil, después, lápiz, fácil, último, número, también, día, examen, jardín, móvil,
  teléfono, única, autobús, están, césped, tenía, envié*). Nivel 3: vocabulario del curso (*múltiplo, divisible,
  exponente, raíz, décima, perímetro, proporción, porcentaje, paréntesis, isósceles, fracción, máximo, mínimo, ángulo,
  polígono, ecuación, vértice, octavos, área*). La marcada nunca va al principio. El `error` de las faltas de tilde
  y de mayúscula lo pone la pieza (`solo-falta-tilde`, `tilde-de-mas`…); el del ítem, para las demás.
- **3. Pon las comas y los puntos.** Nivel 1: vocativo (*Profe, …*, *Hola, Sergio, …*: es la falta más frecuente en
  los correos, según la 252) y enumeración. Nivel 2: incisos, conectores al empezar (*sin embargo, por ejemplo, no
  obstante*; *es decir*, entre comas), *pero*, y frases con un sujeto largo y ninguna coma. Nivel 3: textos de dos o
  tres frases a los que les faltan los **puntos** (las «frases seguidas» de la 252), frases de una sola idea a las que
  no les falta ninguno, frases con comas de dos tipos y dos sin ninguna coma. Cada signo dice para qué es (`usos`), y de
  ahí sale el `idError` del que falta: `vocativo-sin-coma`, `sin-coma-enumeracion`, `sin-coma-inciso`,
  `sin-coma-conector`, `sin-coma-pero` y `falta-punto`. Si sobra alguno, `coma-de-mas` o `punto-de-mas`.
- **4. El mensaje.** Mensajes de dos a cuatro líneas, a un profesor o a un compañero: dudas de deberes, avisos de que
  falta, quedadas, la nota de un examen. La instrucción dice cuántas faltas hay. La corrección enseña el mensaje bien
  escrito, con cada cambio en negrita, y una línea por falta con su porqué. Si se marca una palabra bien escrita, lo
  dice, y si es una de las trampas del nivel 3 (*porque, esta tarde, vi, solo, si, hasta, hay, este año…*), explica por
  qué está bien. Sin abreviaturas de chat, que son del ejercicio 4 de `ortografia-puntuacion`.

**Cómo se escriben los ítems.** Las frases van tal cual, con marcas que `leerTexto` parte al cargar:

- `[mala|buena|idError]` es una falta. Si la mala también es una palabra, lleva un cuarto campo, la `fuerza`: por qué en
  esa frase no vale (*«Bale» es del verbo balar…*). El test lo exige.
- `{palabra|nota}` es una palabra bien escrita que parece falta.

La explicación de cada falta sale de `REGLA_ERROR` (mayúsculas, *i / y*, monosílabos) o de las sílabas (`SILABAS`: la
regla de aguda, llana, esdrújula u hiato se escribe sola, y el test comprueba que coincide con el `idError`). Si no, de
`NOTAS`, una por palabra buena. Si la mala lleva `fuerza`, la explicación la añade al final. Así la 251 puede revisar la
explicación de cualquier ítem leyendo una sola línea.

## Lo que el test comprueba (16 tests)

- La forma de los bancos.
- Los recuentos por nivel: ≥ 16 en los ejercicios 1 y 2 y ≥ 12 en el 3 y el 4. En el 1, entre el 20 % y el 30 % de
  frases sin falta; en el 3, ≥ 20 % sin signos en los niveles 2 y 3; en el 4, 3, 4 y 5 faltas.
- Que el generador nunca da un ítem de un nivel superior. Se prueban 3000 ítems por ejercicio y nivel, y en ellos sale
  el banco entero; `?nivel=` también se prueba.
- El equilibrio del 1: «Ninguna» no acierta más del 60 %, ni tampoco ninguna posición.
- La **lista negra en todas las palabras de todas las frases**, bien y mal escritas, salvo las formas que son la norma
  sin discusión (`PERMITIDAS`: *solo*, los demostrativos sin tilde, *casa*).
- **`PALABRAS_QUE_EXISTEN`**: las buenas de los seis bloques publicados, las palabras de este y 50 formas cotejadas una
  a una. Una mala que esté ahí tiene que llevar `fuerza`, y una mala con `fuerza` tiene que estar ahí.
- Que ninguna frase repite una de los otros seis bloques (más de 500 frases) ni de este.
- Frases de 14 palabras como mucho.
- La clase de tilde contra las sílabas.
- Los `idError`, con su patrón y estables por confusión.
- Que las explicaciones y el «No lo sé» dan la buena y la frase bien escrita. Tampoco pueden quedar restos, punto dentro
  y fuera de las comillas ni mayúscula tras los dos puntos.

## Cómo se ha probado

- `node --test tests/practicas-comun.test.js tests/practicas-ortografia-textos.test.js`: verde. `npm test`: **2935/2935**
  en el árbol compartido, con la 246 a medias. `tests/sin-nombres-de-alumnos.test.js` se ha ejecutado (la carpeta de
  datos está) y pasa. Los nombres son inventados: Marta, Leo, Nerea, Nora, Rubén…
- **Clics en Chrome sin ventana** (CDP), con «Probar sin código» y `?nivel=1|2|3`, a 375 y a 1100 px: **24 de 24
  combinaciones** (4 ejercicios × 3 niveles × 2 anchos). En cada una se ha hecho un acierto, un fallo y un «No lo sé»,
  72 respuestas, y todas sacan su recuadro (verde, rojo o de ayuda). En el ejercicio 2, el acierto se ha mandado con
  Intro. En el 1 y el 3 también ha salido algún ítem sin falta. No hay scroll horizontal, ni botones de menos de 44 px,
  ni errores de JavaScript. Script y capturas fuera del repositorio (`/tmp/pu2-247/`).
- He mirado las capturas a 375 px. Salió un fallo, ya arreglado: el CSS del bocadillo tapaba los colores de la
  corrección, y lo tocado bien se veía igual que lo que faltaba.

## Lo descartado

- **«a parte» por «aparte»** (lo pedía la ficha para el nivel 3 del 1): la mala serían dos piezas que tocar, y la pieza
  toca una. Se ha hecho al revés, con faltas que se escriben juntas y van separadas (*aveces, sobretodo, alomejor,
  sino* por *si no*).
- **Aposiciones que se pueden leer de dos maneras.** En el ejercicio 3 las he cambiado al revisar los ítems.
  - Con vocativo: *Ana, la delegada de clase, ha hablado…* puede leerse hablándole a Ana.
  - Explicativas que también pueden ser especificativas: *mi abuela, la madre de mi padre* (hay dos abuelas), *ha
    llamado Marta, la profesora…*
  - Ahora los incisos son de los que solo se leen de una manera: *mi perro, un labrador…*, *el Segura, el río de
    Murcia…*, *el cuadrado, un polígono…*
- **Complementos antepuestos** («Mañana, …», «Para el viaje, …»): su coma es opcional, así que no van en ninguna frase de
  comas.
- **«por favor» al final, con coma**, en el 3: no tengo clara la norma, y no va como coma que poner.
- **Asignaturas** («examen de música», «ficha de inglés»): su mayúscula es discutible y no salen. La excepción es
  *matemáticas* en el 2, que es ciencia y no asignatura en esa frase, y acepta las dos.
- *frío / frio*, *río / rio*, *aún / aun*, *vídeo* y *fútbol*: lista negra.

## Para la 251 (revisión y publicación)

- **⚑ Sin cotejar en el DPD.** No he usado Chrome ni rae.es: todo es de memoria y de la Ortografía de 2010. Conviene
  mirar:
  - Que existen *aveces* (de avezar), *podre* (sustantivo), *bale* (de balar), *llevare* y *enseñare* (futuro de
    subjuntivo), *sobretodo* (el abrigo) y *decima* (de decimar). Si alguna no existe, sobra su `fuerza` y hay que
    quitarla de `EXISTEN_TAMBIEN` en el test.
  - La coma de *Hola, Sergio, ¿qué tal…?* y la de *Mi perra, una galga muy tranquila, duerme mucho, pero corre como
    nadie*: el *pero* une dos verbos del mismo sujeto.
- **Propuesta de dónde entra en las tareas semanales** (es de la 251; esto es solo una idea): el ejercicio 3 encaja con
  el ★ de `['ortografia-puntuacion', 2]` (U8 · 4) como «a elegir». El 1 y el 4 encajan en junio, como repaso. Y el 2, en
  cualquier semana de tildes.
- La línea de la portada (`DESCRIPCION`) que propuso la 245 vale tal cual para este bloque.

## Cómo probarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/ortografia-textos/?nivel=3 → «Probar sin código» → «El mensaje»:
toca tres de las cinco faltas y «Comprobar». Después, el ejercicio 1 con `?nivel=1` y «Ninguna».
