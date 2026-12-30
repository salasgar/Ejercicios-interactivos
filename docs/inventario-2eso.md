# Inventario de destrezas de 2.º ESO (app)

Hecho el 2026-12-30 por la tarea 01 del reparto P2E (`reparto-app-2eso/`). Es la columna vertebral de la app de 2.º, como el
inventario único de cada unidad de 1.º ([coordinacion-unidad1.md](coordinacion-unidad1.md)), pero **sin semana**: la temporización
de 2.º está sin decidir. De aquí salen las prácticas (tarea 05 del reparto) y, cuando haya temporización, su colocación en semanas,
que se añadirá en una columna nueva sin cambiar los ids.

Los datos están en [inventario-2eso.tsv](inventario-2eso.tsv) (la fuente); este fichero explica cómo se leen y demuestra la
cobertura. [tests/inventario-2eso.test.js](../tests/inventario-2eso.test.js) comprueba que los dos casan entre sí y con la app de 1.º.

## Cómo se lee el TSV

Una fila por destreza evaluable: una cosa que se puede preguntar en un ítem, del tamaño de las de 1.º.

| Columna | Qué es |
|---|---|
| `id` | `2E-<TEMA>-NN`. Sin semana ni unidad. No se renumera nunca: una destreza nueva lleva el siguiente número libre de su tema; una que sobre se marca en `notas` («RETIRADA: …»), no se borra |
| `tema` | Uno de los nueve temas, con el nombre en inglés de las carpetas del reparto SEG (ver abajo) |
| `descripcion_es / description_en` | La destreza en los dos idiomas |
| `saberes` | Códigos del Decreto 235/2022 que trabaja (bloques A-E), separados por espacios. Texto literal: `mat/2º ESO/apuntes-2eso-bilingue/comun/saberes-2eso-decreto.md` |
| `esencial` | `sí` si forma parte de un contenido esencial del departamento (el mínimo para aprobar; tabla de abajo), `no` si no |
| `requiere` | Destrezas de **2.º** que hay que saber antes (ids de este TSV). Sin ciclos. Puede apuntar a otro tema: eso dice qué tema va antes |
| `repasa_1o` | Destrezas de **1.º** que hay que traer sabidas, con los ids de 1.º de `practicas/_comun/registro.js`. La unidad 1 de 1.º no tiene ids en el registro: lo de naturales y potencias de 1.º se ve en `practica_1o` |
| `dificultad` | 1 (básica), 2 (media) o 3 (alta), dentro de 2.º |
| `practica_1o` | Prácticas de 1.º que ya la practican tal cual o casi, por su `slug` de `practicas/_comun/catalogo.js` (el slug es tan estable como el id numérico y se lee mejor). Vacío: hay que hacerla nueva. Sirven para los pendientes de 1.º y para el arranque de cada tema |
| `notas` | Lo que conviene saber: si es nuevo en 2.º, si es repaso, las cotas de realismo, la práctica de la que sale |

## Los nueve temas

Los mismos del reparto SEG (infografías y hojas de 2.º, `mat/2º ESO/apuntes-2eso-bilingue/`) y de `reparto-app-2eso/proyecto.md`.
Cada contenido va en el tema en el que lo pone el reparto SEG: m.c.d. y m.c.m. en `ENT`; estimación y error en `FRD`; escalas,
velocidad, divisas y compras en `PRO`; polinomios, ecuaciones y pensamiento computacional en `ALG`; coordenadas en `FUN`;
movimientos y unidades de superficie en `GEO`; unidades de volumen y capacidad en `CUE`.

| Código | Tema | Filas | Esenciales | Sin práctica de 1.º |
|---|---|---|---|---|
| `ENT` | Integers, powers and roots · Enteros, potencias y raíces | 27 | 10 | 10 |
| `FRD` | Fractions and decimals · Fracciones y decimales | 32 | 11 | 14 |
| `PRO` | Proportionality and percentages · Proporcionalidad y porcentajes | 26 | 12 | 10 |
| `ALG` | Algebra and equations · Álgebra y ecuaciones | 39 | 15 | 26 |
| `SIS` | Systems of equations · Sistemas de ecuaciones | 16 | 11 | 16 |
| `FUN` | Functions · Funciones | 25 | 15 | 24 |
| `GEO` | Plane geometry · Geometría plana | 31 | 13 | 18 |
| `CUE` | Solid shapes · Cuerpos geométricos | 23 | 7 | 22 |
| `EST` | Statistics · Estadística | 22 | 8 | 22 |
| | **Total** | **241** | **102** | **162** |

Cada tema cierra con una fila de vocabulario en inglés (para su «Léelo en inglés») y otra de errores típicos (para su «Caza el
error»), como las unidades de 1.º. Los repasos de 1.º que el decreto mete en 2.º (combinadas con naturales, m.c.d. y m.c.m. como
herramienta, operaciones con fracciones y decimales) también tienen fila, con «Repaso de 1.º» en `notas`.

## Cobertura del decreto

Los 52 saberes de los bloques A-E del Decreto 235/2022 para 2.º, con el resumen de la propuesta del 28-12 (`cob.tex`) y las
destrezas que los trabajan. Todos tienen fila salvo los de la sección siguiente. El test lo comprueba.

| Saber | Resumen | Destrezas |
|---|---|---|
| A.1.1 | Números grandes y pequeños, notación científica | 2E-ENT-13 2E-ENT-14 2E-ENT-15 2E-ENT-16 2E-ENT-22 2E-ENT-26 |
| A.1.2 | Estimaciones y errores de aproximación | 2E-ENT-19 2E-FRD-20 2E-FRD-21 2E-FRD-22 2E-FRD-23 |
| A.1.3 | Racionales, decimales y raíces en contexto | 2E-ENT-24 2E-FRD-27 2E-FRD-29 |
| A.1.4 | Representación de racionales y decimales, recta | 2E-FRD-01 2E-FRD-03 2E-FRD-14 2E-FRD-15 2E-FRD-16 2E-FRD-17 2E-FRD-31 |
| A.1.5 | Porcentajes mayores que 100 y menores que 1 | 2E-PRO-13 2E-PRO-14 |
| A.2.1 | Cálculo mental con racionales y decimales | 2E-ENT-23 2E-FRD-23 2E-FRD-25 |
| A.2.2 | Operaciones en situaciones contextualizadas | 2E-ENT-03 2E-ENT-25 2E-FRD-27 2E-FRD-28 2E-FRD-29 |
| A.2.3 | Potencias de exponente entero y raíces cuadradas | 2E-ENT-06 2E-ENT-07 2E-ENT-08 2E-ENT-10 2E-ENT-11 2E-ENT-12 2E-ENT-16 2E-ENT-17 2E-ENT-19 2E-ENT-20 2E-ENT-24 2E-ENT-26 2E-ENT-27 2E-FRD-07 2E-FRD-08 |
| A.2.4 | Relaciones inversas entre las operaciones | 2E-ENT-17 2E-ENT-18 2E-FRD-26 |
| A.2.5 | Efecto de las operaciones | 2E-FRD-24 |
| A.2.6 | Propiedades de las operaciones | 2E-ENT-05 2E-ENT-07 2E-ENT-08 2E-ENT-09 2E-ENT-12 2E-ENT-20 2E-FRD-08 2E-FRD-30 |
| A.2.7 | Operaciones combinadas y jerarquía | 2E-ENT-01 2E-ENT-02 2E-ENT-04 2E-ENT-21 2E-ENT-27 2E-FRD-05 2E-FRD-06 2E-FRD-09 2E-FRD-10 2E-FRD-11 2E-FRD-12 2E-FRD-13 2E-FRD-32 |
| A.3.1 | Comparar racionales, decimales y porcentajes | 2E-ENT-15 2E-FRD-02 2E-FRD-03 2E-FRD-04 2E-FRD-18 |
| A.3.2 | Elegir la representación adecuada | 2E-FRD-14 2E-FRD-16 2E-FRD-19 2E-PRO-13 |
| A.4.1 | Razones y proporciones | 2E-PRO-01 2E-PRO-02 2E-PRO-03 2E-PRO-04 2E-PRO-25 2E-FUN-13 |
| A.4.2 | Porcentajes y problemas | 2E-PRO-15 2E-PRO-16 |
| A.4.3 | Situaciones de proporcionalidad directa e inversa | 2E-PRO-05 2E-PRO-06 2E-PRO-07 2E-PRO-08 2E-PRO-09 2E-PRO-10 2E-PRO-11 2E-PRO-12 2E-PRO-17 2E-PRO-18 2E-PRO-19 2E-PRO-20 2E-PRO-21 2E-PRO-24 2E-PRO-26 |
| A.5.1 | Información financiera sencilla | 2E-PRO-11 2E-PRO-21 2E-PRO-22 |
| A.5.2 | Consumo responsable: calidad y precio | 2E-PRO-23 |
| B.1.1 | Atributos medibles de los objetos | 2E-GEO-16 2E-CUE-20 |
| B.1.2 | Elección de unidades y operaciones | 2E-PRO-10 2E-GEO-15 2E-GEO-16 2E-CUE-13 2E-CUE-19 2E-CUE-20 |
| B.2.1 | Longitudes, áreas y volúmenes | 2E-GEO-08 2E-GEO-11 2E-GEO-12 2E-GEO-13 2E-GEO-14 2E-GEO-31 2E-CUE-08 2E-CUE-09 2E-CUE-10 2E-CUE-11 2E-CUE-14 2E-CUE-15 2E-CUE-16 2E-CUE-17 2E-CUE-18 2E-CUE-19 2E-CUE-23 |
| B.2.2 | Representaciones planas de cuerpos | 2E-CUE-06 2E-CUE-07 2E-CUE-08 |
| B.2.3 | Figuras con lados o ángulos fijados | 2E-GEO-05 2E-GEO-06 |
| B.3.1 | Conjeturas sobre medidas | 2E-GEO-17 2E-GEO-23 2E-CUE-21 |
| B.3.2 | Grado de precisión de una medida | 2E-FRD-22 2E-GEO-18 2E-CUE-21 |
| C.1.1 | Clasificación de figuras y cuerpos | 2E-GEO-01 2E-GEO-02 2E-GEO-03 2E-GEO-04 2E-GEO-28 2E-GEO-30 2E-CUE-01 2E-CUE-02 2E-CUE-03 2E-CUE-04 2E-CUE-05 2E-CUE-22 |
| C.1.2 | Congruencia, semejanza y Pitágoras | 2E-GEO-06 2E-GEO-07 2E-GEO-08 2E-GEO-09 2E-GEO-10 2E-GEO-19 2E-GEO-20 2E-GEO-21 2E-GEO-22 2E-GEO-23 2E-GEO-31 2E-CUE-10 2E-CUE-12 |
| C.1.3 | Construcción con materiales y programas | — (ver abajo) |
| C.2.1 | Coordenadas y localización | 2E-FUN-01 2E-GEO-24 2E-GEO-25 2E-GEO-26 2E-GEO-29 |
| C.3.1 | Giros, traslaciones y simetrías | 2E-GEO-24 2E-GEO-25 2E-GEO-26 2E-GEO-27 2E-GEO-28 |
| C.4.1 | Modelización geométrica | 2E-GEO-02 2E-GEO-03 2E-GEO-09 2E-GEO-10 2E-GEO-14 2E-GEO-21 2E-GEO-22 2E-CUE-12 2E-CUE-18 2E-CUE-19 |
| C.4.2 | Lectura de gráficas de funciones | 2E-FUN-02 2E-FUN-03 2E-FUN-04 2E-FUN-06 2E-FUN-07 2E-FUN-08 2E-FUN-09 2E-FUN-10 2E-FUN-24 2E-FUN-25 |
| D.1.1 | Modelización con lenguaje algebraico | 2E-ALG-01 2E-ALG-02 2E-ALG-22 2E-ALG-23 2E-ALG-32 2E-ALG-33 2E-SIS-12 |
| D.1.2 | Conclusiones a partir de un modelo | 2E-ALG-24 2E-SIS-14 2E-FUN-11 2E-FUN-18 |
| D.2.1 | Concepto de variable | 2E-ALG-01 2E-ALG-03 2E-ALG-04 2E-ALG-16 2E-SIS-01 2E-FUN-03 |
| D.3.1 | Operaciones con expresiones algebraicas | 2E-ALG-04 2E-ALG-05 2E-ALG-06 2E-ALG-07 2E-ALG-08 2E-ALG-09 2E-ALG-10 2E-ALG-11 2E-ALG-12 2E-ALG-38 2E-ALG-39 2E-SIS-03 |
| D.3.2 | Relaciones lineales y cuadráticas con símbolos | 2E-ALG-31 2E-ALG-32 2E-FUN-18 2E-FUN-22 |
| D.3.3 | Polinomios e identidades notables | 2E-ALG-12 2E-ALG-13 2E-ALG-14 2E-ALG-15 2E-ALG-21 |
| D.3.4 | Búsqueda e interpretación de soluciones | 2E-ALG-16 2E-ALG-20 2E-ALG-22 2E-ALG-23 2E-ALG-24 2E-ALG-29 2E-ALG-31 2E-SIS-11 2E-SIS-13 2E-SIS-14 |
| D.3.5 | Ecuaciones de primer y segundo grado | 2E-ALG-17 2E-ALG-18 2E-ALG-19 2E-ALG-20 2E-ALG-21 2E-ALG-25 2E-ALG-26 2E-ALG-27 2E-ALG-28 2E-ALG-29 2E-ALG-30 2E-ALG-37 2E-ALG-39 |
| D.3.6 | Sistemas: métodos algebraicos y gráfico | 2E-SIS-01 2E-SIS-02 2E-SIS-03 2E-SIS-04 2E-SIS-05 2E-SIS-06 2E-SIS-07 2E-SIS-08 2E-SIS-09 2E-SIS-10 2E-SIS-11 2E-SIS-12 2E-SIS-13 2E-SIS-15 2E-SIS-16 |
| D.4.1 | Clases de funciones que modelizan situaciones | 2E-FUN-02 2E-FUN-10 2E-FUN-18 2E-FUN-21 2E-FUN-22 |
| D.4.2 | Lineales y cuadráticas: tabla, gráfica, fórmula | 2E-SIS-09 2E-FUN-12 2E-FUN-13 2E-FUN-14 2E-FUN-15 2E-FUN-16 2E-FUN-17 2E-FUN-19 2E-FUN-20 2E-FUN-21 2E-FUN-23 2E-FUN-25 |
| D.4.3 | Información relevante de una función | 2E-FUN-04 2E-FUN-05 2E-FUN-07 2E-FUN-08 2E-FUN-09 2E-FUN-11 2E-FUN-14 2E-FUN-16 2E-FUN-20 |
| D.5.1 | Generalizar procesos de resolución | 2E-ALG-33 2E-ALG-36 2E-SIS-07 |
| D.5.2 | Interpretar y modificar algoritmos | 2E-ALG-34 2E-ALG-35 |
| D.5.3 | Cuestiones que se analizan con programas | 2E-EST-19 |
| E.1.1 | Recogida y organización de datos | 2E-EST-01 2E-EST-02 2E-EST-03 2E-EST-04 2E-EST-06 |
| E.1.2 | Tablas y gráficos estadísticos | 2E-EST-02 2E-EST-04 2E-EST-05 2E-EST-06 2E-EST-07 2E-EST-08 2E-EST-10 2E-EST-12 2E-EST-20 2E-EST-21 2E-EST-22 |
| E.1.3 | Gráficos con hoja de cálculo u otros medios | 2E-EST-09 2E-EST-11 2E-EST-12 2E-EST-19 2E-EST-20 |
| E.1.4 | Medidas de localización | 2E-EST-13 2E-EST-14 2E-EST-15 2E-EST-16 2E-EST-17 2E-EST-18 2E-EST-19 2E-EST-20 2E-EST-22 |

## Saberes que no se practican en la app

Se trabajan en clase y en las hojas, no en un ítem autocorregible. El test acepta como cubiertos los saberes de A-E de esta tabla.

| Saber | Por qué no |
|---|---|
| C.1.3 | Construir figuras con herramientas manipulativas y digitales (GeoGebra, realidad aumentada): es construir, no se contesta en un ítem. Lo que sí se pregunta de las construcciones (qué datos determinan un triángulo, si se puede construir) está en B.2.3 |
| F.1.1 F.1.2 F.1.3 F.2.1 F.2.2 F.2.3 F.2.4 F.3.1 F.3.2 | Bloque F, sentido socioafectivo: transversal. La app lo toca de lado (el «No lo sé», el contador que no castiga el error, «Caza el error» para F.1.3 y F.2.4), pero no tiene destrezas propias |

Dos saberes se cubren solo en parte, y aquí queda dicho qué parte: **D.5.3** (formular cuestiones que se analizan con programas)
solo en `2E-EST-19`, que pregunta qué cuestiones sobre unos datos responde una hoja de cálculo y con qué función; y **E.1.3**
(gráficos con tecnología) en elegir, leer y calcular el gráfico, no en hacerlo con el programa, que va en clase.

## Contenidos esenciales del departamento

Literales de «Temporalización, contenidos y contenidos esenciales 2º ESO» (`mat/2º ESO/`, septiembre de 2023), con las destrezas
de este inventario que los forman. Son exactamente las filas con `esencial` = `sí`; el test lo comprueba.

| Tema | Contenido esencial | Destrezas |
|---|---|---|
| `ENT` | Operaciones combinadas con números naturales. Jerarquía de las operaciones. | 2E-ENT-01 |
| `ENT` | Múltiplos y divisores de un número. M.C.D. y m.c.m. | 2E-ENT-02 2E-ENT-03 |
| `ENT` | Operaciones combinadas con números enteros. | 2E-ENT-04 2E-ENT-05 2E-ENT-21 2E-ENT-25 |
| `ENT` | Potencias de números enteros con exponente natural. | 2E-ENT-06 |
| `ENT` | Multiplicación y división de potencias de la misma base. | 2E-ENT-07 |
| `ENT` | Raíces cuadradas exactas | 2E-ENT-17 |
| `FRD` | Operaciones combinadas con números decimales. | 2E-FRD-11 2E-FRD-13 |
| `FRD` | Operaciones combinadas con fracciones. | 2E-FRD-05 2E-FRD-06 2E-FRD-09 2E-FRD-10 |
| `FRD` | Comparación y ordenación de decimales. Recta numérica. | 2E-FRD-03 2E-FRD-04 |
| `FRD` | División de dividendo decimal y divisor entero. | 2E-FRD-11 |
| `FRD` | Resolución de problemas mediante fracciones y decimales. | 2E-FRD-27 2E-FRD-28 2E-FRD-29 |
| `PRO` | Proporcionalidad directa e inversa. Problemas. | 2E-PRO-01 2E-PRO-02 2E-PRO-03 2E-PRO-04 2E-PRO-05 2E-PRO-06 2E-PRO-24 |
| `PRO` | Porcentajes. Aumentos y disminuciones porcentuales. Resolución de problemas con porcentajes. | 2E-PRO-15 2E-PRO-16 2E-PRO-17 2E-PRO-18 2E-PRO-19 |
| `ALG` | Traducción al lenguaje algebraico. | 2E-ALG-01 2E-ALG-02 |
| `ALG` | Identidades notables. | 2E-ALG-13 2E-ALG-14 2E-ALG-15 |
| `ALG` | Resolución de ecuaciones de primer grado. | 2E-ALG-17 2E-ALG-18 2E-ALG-19 |
| `ALG` | Problemas de enunciado que se pueden resolver utilizando ecuaciones de primer grado. | 2E-ALG-22 2E-ALG-23 2E-ALG-24 |
| `ALG` | Ecuaciones de segundo grado completas e incompletas. | 2E-ALG-25 2E-ALG-26 2E-ALG-27 2E-ALG-28 |
| `SIS` | Resolución gráfica de sistemas de ecuaciones lineales con dos incógnitas. | 2E-SIS-09 2E-SIS-10 |
| `SIS` | Métodos de resolución de sistemas. Elección del método más adecuado. | 2E-SIS-01 2E-SIS-02 2E-SIS-03 2E-SIS-04 2E-SIS-05 2E-SIS-06 2E-SIS-07 |
| `SIS` | Problemas. | 2E-SIS-12 2E-SIS-13 |
| `EST` | Análisis e interpretación de tablas y gráficos estadísticos de variables cualitativas, cuantitativas discretas y cuantitativas continuas en contextos reales. | 2E-EST-02 2E-EST-04 2E-EST-05 2E-EST-08 2E-EST-10 2E-EST-20 |
| `EST` | Media. | 2E-EST-13 |
| `EST` | Generación de gráficos estadísticos con diversas herramientas digitales. Elección del más adecuado para cada caso. | 2E-EST-11 |
| `FUN` | Estudio e identificación de gráficas de funciones. | 2E-FUN-01 2E-FUN-02 2E-FUN-03 2E-FUN-04 2E-FUN-10 2E-FUN-11 |
| `FUN` | Análisis de las propiedades de una función conocida su gráfica: identificación de las variables, continuidad, crecimiento y decrecimiento, etc. | 2E-FUN-03 2E-FUN-06 2E-FUN-07 2E-FUN-08 |
| `FUN` | Función lineal. Identificación de la pendiente. | 2E-FUN-12 2E-FUN-13 2E-FUN-14 2E-FUN-15 2E-FUN-17 2E-FUN-18 |
| `GEO` | Elementos básicos de geometría plana (recta, ángulo, segmento, vértice, arista,...). | 2E-GEO-01 |
| `GEO` | Teorema de Pitágoras. | 2E-GEO-07 2E-GEO-08 2E-GEO-09 2E-GEO-10 |
| `GEO` | Áreas y perímetros de figuras planas. | 2E-GEO-11 2E-GEO-12 2E-GEO-13 2E-GEO-14 |
| `GEO` | Semejanza. | 2E-GEO-19 2E-GEO-20 2E-GEO-21 2E-GEO-22 |
| `CUE` | Conceptos básicos de cuerpos geométricos (vértice, arista, cara, ...) | 2E-CUE-01 |
| `CUE` | Prismas, pirámides, cilindro, cono y esfera. | 2E-CUE-02 |
| `CUE` | Áreas y volúmenes de prismas y cilindro. | 2E-CUE-08 2E-CUE-09 2E-CUE-14 2E-CUE-15 2E-CUE-19 |

El resumen del departamento no recoge 16 saberes del decreto (lista al final de `saberes-2eso-decreto.md`); sus destrezas van
con `esencial` = `no`, pero están, porque el decreto manda en la cobertura.

## Cómo se mantiene

- La fuente es el TSV. Si cambia, se rehacen a mano las tablas de cifras y de cobertura de este fichero y se pasa `npm test`.
- Los ids no se renumeran ni se reutilizan: los usarán el registro de destrezas de las prácticas de 2.º y los informes.
- Cuando haya temporización, se añade una columna `semana` (o `unidad`) al final; los ids no cambian.
