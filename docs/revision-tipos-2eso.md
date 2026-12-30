# Revisión de los tipos de 2.º de septiembre contra las reglas de hoy

Tarea 04 del reparto P2E, 30-12-2026. Es una **revisión**: no se ha tocado código ni tests. Los cambios irán en las
prácticas que dé de alta la tarea 05. El recuento por fuerza bruta es
`reparto-app-2eso/salidas/04-revision-tipos-septiembre/recuento.mjs` (3000 semillas por tipo, `node` desde la raíz;
salida guardada en `recuento-salida.txt`). `tests/distractores.test.js`: 3/3 en verde (código de salida 0).

## Lo primero que hay que saber

1. **Seis de los diez tipos ya no son «de septiembre»**: `potencias`, `proporcionalidad`, `porcentajes`,
   `ecuaciones_primer_grado` y `teorema_pitagoras` se reescribieron durante el curso para las unidades 1, 6, 7 y 8 de
   1.º (llevan `curso: 1`, `SUBTIPOS` con ids `U7-…`/`U6-…`/`U8-…`, cotas de realismo y aritmética exacta; las usan las
   prácticas y las tareas de los alumnos). **No se pueden editar para 2.º**: se reutilizan tal cual o se copian
   (`potencias` no tiene `items` pero también se usa en 1.º). Solo cinco son de verdad de 2.º y siguen en el modelo
   antiguo: `operaciones_racionales`, `polinomios`, `ecuaciones_segundo_grado`, `sistemas_ecuaciones` y `estadistica`
   (sin `items`, sin `SUBTIPOS`, sin enlace con el inventario).
2. **Dos fallos reales de «dos respuestas correctas»**, encontrados por fuerza bruta (la regla de oro):
   - `ecuaciones_segundo_grado`, forma «completa con raíces enteras»: para `x² + x − 2 = 0` salen a la vez
     `−2, 1` (correcta) y `1, −2` (distractor «confunde raíces con coeficientes», con b = 1 y c = −2). Son el mismo
     conjunto de soluciones: 75 de 20 000 ejercicios, y solo con esa ecuación. Los tests no lo ven porque la clave
     compara «−2|1» con «1|−2» como cadenas distintas.
   - `potencias`, forma «potencia de potencia»: para `(2ⁿ)²` el distractor «exponente a la base» da `4ⁿ`, que vale
     lo mismo que la correcta `2²ⁿ` (`(2⁴)²`: `2⁸` y `4⁴`). 16 casos en 3000 semillas (base 2, exponente 2). Este tipo
     está en uso en 1.º: **hay que avisar a la sesión de la app de 1.º**, no se arregla aquí.
3. **Ninguno de los diez trae «No lo sé»**: no es un fallo de los tipos. El botón vive en `practicas/_comun/base.js`; lo
   tendrán las prácticas de 2.º por construcción. Lo mismo vale para «Caza el error» y el contador.
4. **Ninguno encadena preguntas** (regla 10): cada ítem pide una sola cosa.

## Cómo se ha medido cada regla

| Regla | Cómo |
|---|---|
| Distractores inequívocamente falsos | Fuerza bruta: opciones con el mismo valor (decimal, fracción, potencia) o el mismo conjunto de soluciones; textos repetidos; después, lectura de cada distractor |
| Realismo | Los cinco tipos de 2.º no tienen enunciados con contexto salvo `estadistica` (variables); se comprueba el rango de números que salen. Los seis de 1.º ya llevan cota por contexto |
| Una sola pregunta | Lectura |
| Feedback ligado al error | Opciones con feedback genérico (`error.id === 'generico'`) y mensajes de la tabla `errores`: si lleva los números del ítem o es una regla general. Los `pasos` de cada distractor sí llevan los números |
| «No lo sé» | Se busca en `src/` y `practicas/_comun/` |
| Trampa de `construirOpciones` | Distractores declarados por forma (lectura) y test 3 de `distractores.test.js`; errores de la tabla nunca mostrados (recuento) |

## `potencias` — aprovechar con cambios (y avisar del fallo)

- **Cubre**: 2E-ENT-06 (`(−a)ⁿ` frente a `−aⁿ`), ENT-07 (producto y cociente de la misma base), ENT-08 en parte
  (potencia de potencia; no la potencia de un producto), ENT-10 (a⁰), ENT-11 (exponente negativo). No cubre ENT-09, 12-16.
- **Distractores**: **fallo** en la potencia de potencia (arriba). Resto sin igualdades de valor. En el cociente aparece
  `1^{m−n}` como distractor («dividir bases»), falso pero poco natural.
- **Realismo**: sin contexto. En «calcula» llega a 5¹⁰ = 9 765 625 como opción: para 2.º sin calculadora es excesivo
  (la tarea ENT-22 enseña la calculadora, pero el ítem no la pide).
- **Feedback**: 27 % de los ejercicios (807 de 3000, todos de «calcula») llevan una opción con feedback **genérico**: la
  forma «calcula» declara 3 distractores pero uno se sustituye por un `genericos`.
- **Forma**: la correcta de un cociente con diferencia 1 sale como `6^{1}` («una sola potencia»): válido, pero raro.
- **Trampa**: ninguna forma declara más de 3 distractores; los 21 errores de la tabla salen todos.
- **Veredicto**: aprovechar con cambios: corregir la colisión `(2ⁿ)²`/`4ⁿ` (en el generador de 1.º y de 2.º a la vez),
  cota para «calcula» (≤ 4 cifras salvo ítem de calculadora), y feedback propio en lugar del genérico. Variedad:
  346 enunciados distintos en 3000 semillas: **poca** para una práctica larga.

## `operaciones_racionales` — aprovechar con cambios (el inventario pide mucho más)

- **Cubre**: 2E-FRD-14 en parte (solo decimales exactos, nunca periódicos), FRD-16 (decimal exacto a fracción),
  FRD-11 en parte (suma y resta de una fracción y un decimal). No cubre FRD-15, 17 (generatriz), 05, 06, 09…
- **Distractores**: sin igualdades de valor. Todos falsos. Cuidado: `a_decimal` ofrece `d ÷ n` redondeado a 2 decimales
  y `n.d` («lee la barra como coma»); son errores creíbles.
- **Realismo**: sin contexto; números pequeños (denominadores 2, 4, 5, 8, 10, 20, 25, 50).
- **Feedback**: **39 % de los ejercicios llevan una opción genérica** (555 de 1007 «a_fraccion», 612 de 994 «calcula»):
  con una cifra decimal, `decimalAFraccion` solo declara 2 distractores, y la suma, solo 2. Los mensajes de la tabla
  son reglas generales («para pasar a decimal se divide el numerador entre el denominador»), no llevan los números;
  los `pasos` del distractor sí.
- **Trampa**: ninguna; los 9 errores salen todos.
- **Veredicto**: aprovechar con cambios: añadir distractores propios para que no haya genéricos, mensajes con los
  números del ítem y, sobre todo, ampliar el alcance (periódicos, generatriz, fracciones con signo) con formas nuevas.

## `proporcionalidad` — aprovechar tal cual (1.º ya lo usa)

- **Cubre**: PRO-05 (directa, regla de tres / reducción a la unidad), PRO-06 (inversa), PRO-08 (reparto directo, por razón
  y por aportaciones), PRO-10 (escalas, mapa y plano, con cambio de unidad). No cubre PRO-07 (compuesta), 09 (reparto
  inverso), 11 (moneda), 12 (velocidad), 03 (decidir directa/inversa), 04 (tablas).
- **Distractores**: 0 igualdades en 3000 semillas; sin genéricos (cada distractor sale de un error de la tabla).
- **Realismo**: pasó la tarea 233 (cotas por contexto, céntimos enteros). Las 20 claves de pregunta son de 1.º; para
  2.º habría que subir las cotas y los contextos solo donde el decreto lo pida.
- **Veredicto**: aprovechar tal cual para PRO-05, 06, 08 y 10, que ya existen y están al día; el resto, formas nuevas
  en las prácticas de la 05.

## `porcentajes` — aprovechar tal cual

- **Cubre**: PRO-15, PRO-16, PRO-17 (subidas y descuentos en un paso), PRO-18 (precio original), PRO-21 (IVA, el
  21 % y otros). Tiene además interés simple y compuesto, que **no están** en el inventario de 2.º (son de 1.º,
  ampliación de la U7: se pueden dejar fuera o aprovechar como ampliación).
- No cubre PRO-13/14 (porcentaje ↔ fracción/decimal, mayor que 100 %), PRO-19 (porcentaje de variación) ni PRO-20
  (aumentos y descuentos encadenados, que en septiembre se mencionaban y no están en el código actual).
- **Distractores**: 0 igualdades; sin genéricos. Un error de la tabla sale poco (`calcula_el_porcentaje_de_la_parte`,
  6 veces en 3000): conviene comprobar que no es código muerto.
- **Realismo**: cotas por contexto de la tarea 233. Valores hasta 460 600 € en una opción: para el contexto «sueldo»
  o «alquiler» esos valores son distractores, no el enunciado.
- **Veredicto**: aprovechar tal cual; pendientes PRO-13, 14, 19, 20 como formas nuevas.

## `ecuaciones_primer_grado` — aprovechar tal cual

- **Cubre**: ALG-17 (incógnita en los dos miembros), ALG-18 (paréntesis), ALG-19 (denominadores); además lo previo
  (suma/resta, producto, dos pasos, x negativa, solución fracción). No cubre ALG-20 (sin solución e infinitas),
  ALG-21 (paréntesis y denominadores a la vez) ni ALG-22/23 (problemas): son enunciados, no ecuaciones sueltas.
- **Distractores**: 0 igualdades; sin genéricos; aritmética exacta (tarea 161). Un error sale 2 veces en 3000
  (`olvida_dividir_al_final`): comprobar que no es casi código muerto.
- **Veredicto**: aprovechar tal cual para ALG-17 a 19; formas nuevas para ALG-20 y 21.

## `polinomios` — aprovechar con cambios

- **Cubre**: ALG-04 (valor numérico con `x²`; sin fracciones), ALG-09 (suma y resta), ALG-10 (monomio por polinomio).
  No cubre ALG-05 a 08, 11, 12 ni las identidades notables (ALG-13 a 15).
- **Distractores**: sin igualdades de valor ni textos repetidos.
- **Feedback**: **42 % de los ejercicios llevan una opción genérica**: «suma» y «resta» (542 y 732, el 100 % de las
  veces) declaran solo 2 distractores y siempre se rellena con un `genericos` (`c2+1`, `c1+1`, `c0+1`). El mensaje
  `signo_termino` («Cuidado con el signo de ese término») no dice qué signo ni lleva los números. En `valorNumerico`
  el distractor «olvida el término independiente» muestra un paso final `x = …` poco claro.
- **Realismo**: sin contexto; coeficientes 1-9, x de −5 a 5: bien.
- **Trampa**: sin sobrantes (suma/resta declara 2; las otras formas, 3).
- **Veredicto**: aprovechar con cambios: tercer distractor propio en suma y resta (por ejemplo, sumar términos de
  distinto grado: `3x² + 2x = 5x³`), mensaje con los números, y que las prácticas de 2.º lo usen solo como generador de
  ALG-04, 09 y 10 (el alcance es corto: 5 de los 12 ids de polinomios del inventario quedan sin generador).

## `ecuaciones_segundo_grado` — aprovechar con cambios (hay un fallo)

- **Cubre**: ALG-26 (`ax² + c = 0`), ALG-27 (`ax² + bx = 0`) y las completas con raíces enteras por factorización;
  **ALG-28 (fórmula)** y ALG-29 (discriminante) no.
- **Distractores**: **fallo** de doble solución (arriba): `x² + x − 2 = 0` ofrece `−2, 1` y `1, −2` a la vez. La causa
  está en `completaRaicesEnteras`: la clave del distractor «coeficientes» es `${b}|${c}` y la de la correcta `${menor}|${mayor}`
  y no se ordenan igual. Arreglo: ordenar la clave de las dos soluciones (también en `incompletaFactorComun`, donde
  `0, b` y `0, raiz2` pueden coincidir en orden distinto).
- **Variedad**: solo **274 enunciados distintos** en 3000 (y en 20 000): `ax² + c = 0` tiene 45 enunciados posibles. Para
  una práctica, poco; hay que ampliar a coeficientes `a ≠ 1`, raíces racionales o la fórmula.
- **Realismo**: sin contexto (los problemas de segundo grado, ALG-31, no están).
- **Feedback**: sin genéricos (0 %); mensajes generales con razones correctas, sin números del ítem.
- **Veredicto**: aprovechar con cambios: arreglar la clave, ampliar la variedad y añadir la fórmula como forma nueva.

## `sistemas_ecuaciones` — aprovechar con cambios (feedback pobre)

- **Cubre**: SIS-04 (sustitución, con una ecuación que ya tiene la `y` despejada) y SIS-06 (reducción con coeficientes
  de `y` opuestos). No cubre SIS-01 a 03, 05, 07 a 16.
- **Distractores**: todos falsos (pares ordenados `(x, y)`: `3, −8` y `−8, 3` son distintos). Pero solo hay **tres
  errores en la tabla y son posicionales** (intercambiar x e y, repetir x, repetir y): errores que casi nadie comete.
  Los errores reales (el paréntesis sin multiplicar, el signo al despejar, sumar en lugar de restar al reducir) no están.
- **Realismo**: sin contexto; x e y de −8 a 8.
- **Veredicto**: aprovechar con cambios: reescribir los distractores con errores de procedimiento calculados con los
  números del ítem; el generador sirve para SIS-04 y 06, el resto son formas nuevas.

## `estadistica` — aprovechar con cambios

- **Cubre**: EST-02 en parte (solo discreta/continua, sin cualitativa), EST-04 en parte (una frecuencia relativa
  suelta), EST-06 en parte (marca de clase), EST-13 en parte (media de datos sueltos), EST-14 (moda y mediana de datos
  sueltos; la mediana solo con **5 datos**, nunca par). No cubre tablas, gráficos, acumuladas, cuartiles ni conclusiones.
- **Distractores**: dos casos de igual valor en la frecuencia relativa (`5` y `25/5`, con fi = 5 y total = 25): dos
  distractores equivalentes entre sí, no con la correcta; falsos los dos, pero se ven dos veces. La fracción sale sin
  simplificar (`20/25`): la correcta tiene el mismo valor que su simplificada, que no es opción.
- **Feedback**: 17 errores, 0 genéricos. Hay dos mensajes idénticos (`divide_entre_n_menos_uno` y `…_mas_uno`).
  «Variable»: 12 contextos y solo 2 opciones, con un 50 % de acertar al azar; «estatura en cm» puede discutirse como
  discreta si se mide en cm enteros.
- **Realismo**: sin contexto numérico; datos 1-25 sin unidad.
- **Veredicto**: aprovechar con cambios: mediana con número par de datos, tabla de frecuencias, cualitativas; las
  formas actuales son solo un arranque de EST-02, 04, 06, 13 y 14.

## `teorema_pitagoras` — aprovechar tal cual

- **Cubre**: GEO-07 en parte (hipotenusa, cateto), GEO-08 (con resultado exacto; el **no exacto** está fuera a
  propósito: «solo las ternas del acta»), GEO-09 en parte (diagonal de rectángulo), GEO-10 (cable, cometa, escalera).
- **Distractores**: 0 igualdades, sin genéricos; solo 158 enunciados distintos en 3000 semillas (ternas fijas).
- **Realismo**: contextos con cota (tarea 278). Para 2.º habrá que añadir la altura de un triángulo isósceles, la
  apotema y los casos no exactos (con aproximación a décimas), que hoy no existen.
- **Veredicto**: aprovechar tal cual para el cálculo exacto; no cubre lo propio de 2.º.

## Tabla final

| Tipo | Ids de `inventario-2eso.tsv` que cubre (total o en parte) | Distractores | Genéricos | Variedad (3000 sem.) | Veredicto |
|---|---|---|---|---|---|
| `potencias` | ENT-06, 07, 08*, 10, 11 | **fallo**: `(2ⁿ)²`, `2²ⁿ`/`4ⁿ` | 27 % | 346 | con cambios (arreglar en 1.º y 2.º) |
| `operaciones_racionales` | FRD-11*, 14*, 16 | bien | 39 % | 1162 | con cambios |
| `proporcionalidad` | PRO-05, 06, 08, 10 | bien | 0 % | 2382 | tal cual |
| `porcentajes` | PRO-15, 16, 17, 18, 21 (+ interés, de 1.º) | bien | 0 % | 2697 | tal cual |
| `ecuaciones_primer_grado` | ALG-17, 18, 19 | bien | 0 % | 2667 | tal cual |
| `polinomios` | ALG-04*, 09, 10 | bien | 42 % | 2908 | con cambios |
| `ecuaciones_segundo_grado` | ALG-26, 27 (+ completas por factorización) | **fallo**: `x²+x−2=0` | 0 % | 274 | con cambios |
| `sistemas_ecuaciones` | SIS-04*, 06* | bien, pero errores posicionales | 0 % | 2970 | con cambios |
| `estadistica` | EST-02*, 04*, 06*, 13*, 14* | bien (dos distractores iguales entre sí) | 0 % | 1678 | con cambios |
| `teorema_pitagoras` | GEO-07*, 08, 09*, 10 | bien | 0 % | 158 | tal cual |

`*` = cobertura parcial (lo dicho en su sección). Ningún tipo trae «No lo sé» (lo pone la práctica); ninguno encadena preguntas.

## Hallazgos fuera de los criterios (decisiones para la tarea 05)

1. **Avisar del fallo de `potencias` a quien lleve la app de 1.º** (es el mismo archivo): corregirlo en 1.º y
   reutilizarlo en 2.º. Se anota en `hechos/notas/` y en la entrega.
2. **Los tipos de septiembre no tienen ids del inventario**: los de 1.º llevan ids `U7-…`; los de 2.º, ninguno.
   La 05 tiene que decidir cómo se enlazan con `2E-<TEMA>-NN` (campo `items2` o un diccionario en el test del inventario,
   no sobre los `items` actuales, que alimentan las prácticas de 1.º).
3. **Faltan por completo** (sin generador alguno): notación científica y raíces (ENT-13 a 20), fracciones con signo
   y combinadas con fracciones (FRD-05, 06, 09, 10), funciones (25 ids), cuerpos (23) y casi toda la geometría de
   2.º (semejanza, Tales, movimientos, áreas). La 05 los tiene que repartir en tareas de generadores nuevos.
4. **Poca variedad** en `ecuaciones_segundo_grado` (274) y `teorema_pitagoras` (158): para una práctica con contador
   hace falta un banco mayor o repetir menos. Se decide en la 05 con la regla «no repetir ítems recientes».
5. **Mediana y decimales**: `estadistica` no genera medianas con un número par de datos, que es lo que pide EST-14.
6. **No se ha comprobado**: el significado de cada mensaje de feedback de los cinco tipos de 2.º más allá de leerlos, ni
   el efecto en la interfaz (idioma, notación `2,5`/`2.5`): no era el objeto de la revisión.
