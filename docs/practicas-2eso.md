# Prácticas de la app para 2.º ESO: el plan

Hecho el 2026-12-30 por la tarea 05 del reparto P2E (`reparto-app-2eso/`, sesión s-20261230T210837-4a57a89e), con el
inventario de la 01 ([inventario-2eso.md](inventario-2eso.md) y su TSV), el diseño del curso de la 02
([diseno-curso-2eso.md](diseno-curso-2eso.md)) y la revisión de los tipos de septiembre de la 04
([revision-tipos-2eso.md](revision-tipos-2eso.md)). Dice **qué prácticas tendrá 2.º**, qué destrezas practica cada
ejercicio, con qué interacción, qué reutiliza y en qué orden se hacen. **Sin semanas**: la temporización de 2.º está sin
decidir; cuando la haya, la ficha 86 las coloca sin cambiar ningún id.

Las tablas de §4 y §5 las escribe `reparto-app-2eso/salidas/05-plan-practicas/plan.py` (la fuente de datos del plan,
que también escribió las fichas 06-86 y comprueba que la cobertura es completa). Si cambia el plan, se cambia allí y se
vuelve a ejecutar con `--escribir`; el resto de este fichero es a mano.

## 1. En cifras

| | |
|---|---|
| Destrezas del inventario | 241, en nueve temas (102 esenciales) |
| Prácticas de 2.º | **71**: 53 de contenido y, por tema, «Léelo en inglés» y «Caza el error» (18) |
| Ejercicios | 210 en las de contenido (3 a 5 por práctica) y 4 en cada Léelo y Caza el error |
| Destrezas que practica una práctica de 1.º tal cual | 13 (repasos de 1.º; §5, filas «1.º:») |
| Cobertura | **241 de 241**: cada id en un solo sitio (un ejercicio de una práctica de 2.º, un Léelo, un Caza el error o una práctica de 1.º) |
| Fichas dadas de alta | 81: la 06 (panel), la 07 (base), 08-12 (piezas comunes), 13-65 (prácticas), 66-74 (Léelo y Caza el error), 75-83 (revisión por tema), 84 (publicar en el catálogo), 85 (activar, con firma) y 86 (temporización) |

## 2. Decisiones del plan

1. **Una práctica por grupo de destrezas de un mismo tema**, de 3 a 5 ejercicios, como en 1.º, y **cada ejercicio, una
   destreza** del inventario. Así el «Qué falla más» del panel y el registro de fallos hablan en ids del inventario, y
   una tarea semanal puede coger ejercicios sueltos cuando haya temporización.
2. **Los repasos puros de 1.º no tienen práctica de 2.º**: los 13 ids cuya nota del inventario dice «Repaso de 1.º» y
   que una práctica de 1.º ya practica tal cual (jerarquía con naturales, m.c.d. y m.c.m., signos, simplificar,
   operaciones con decimales, razones, comprobar una solución, ecuaciones sencillas, ángulos y nombre de los polígonos).
   Se practican en el bloque de 1.º de la portada de 2.º (diseño, §4) y una tarea de 2.º puede llevarlos (diseño, §3.3).
   Cuando el repaso de 2.º añade algo (fracciones **negativas**, combinadas **con corchetes**, Pitágoras **no exacto**),
   hay práctica de 2.º.
3. **El enlace con el inventario** es el de 1.º: `DESTREZAS` de `registro.js` para las prácticas de 2.º y una tabla
   `REPASO_1O` (`practicas/_comun/destrezas-2eso.js`, de la 07) para los 13 de 1.º; un test exige que todo id del TSV
   salga en una de las dos. Los tipos de `src/ejercicios/` **no** llevan ids de 2.º: es la pregunta 2 de la 04, y así no
   se toca nada que use 1.º.
4. **Los tipos de septiembre** se aprovechan como dice la 04: los cuatro «tal cual» (`proporcionalidad`, `porcentajes`,
   `ecuaciones_primer_grado`, `teorema_pitagoras`) se importan sin tocar; de los seis «con cambios», las prácticas
   importan el generador **solo leyendo** y arreglan en su propia lógica lo que la 04 encontró (la clave ordenada de
   `ecuaciones_segundo_grado`, la colisión `(2ⁿ)²`/`4ⁿ` de `potencias`, los distractores genéricos de `polinomios` y
   `operaciones_racionales`, los errores posicionales de `sistemas_ecuaciones`, la mediana par de `estadistica`).
   `src/ejercicios/` no se edita desde este reparto: `potencias` lo usa 1.º (aviso del fallo a PU2 en
   `reparto-practicas-u2/hechos/notas/s-20261230T210837-4a57a89e-aviso-potencias.md`).
5. **Cinco piezas comunes nuevas** (fichas 08-12), una por familia de dibujos o de álgebra que comparten varias prácticas:
   `polinomios.js` (ALG y SIS), `graficas.js` (FUN, el método gráfico de SIS y los movimientos con coordenadas de GEO),
   `geometria2.js` (GEO, sobre `geometria.js` de 1.º, que no se toca), `cuerpos.js` (CUE) y `estadistica.js` (EST).
   ENT, FRD y PRO no necesitan pieza nueva: les bastan `enteros.js`, `fracciones.js`, `decimales.js`, `proporcion.js` y
   el motor de paréntesis de 1.º.
6. **Un fichero común, una sola ficha**: la 07 da de alta las 71 filas del catálogo, sus `DESTREZAS`, sus descripciones
   y sus esqueletos de una vez; las fichas de prácticas solo tocan su carpeta y sus tests, y pueden ir en paralelo. Las
   revisiones por tema (75-83) no tocan el catálogo: dicen cuáles aprueban, y la 84 pone todas las `disponible: true` a la
   vez. Así, ninguna pareja de fichas que pueda ir a la vez comparte un fichero.
7. **Primero lo esencial**: las fichas 13-50 son las 38 prácticas con algún contenido esencial del departamento, por
   tema en el orden de `UNIDADES_2`; la 51-65, las 15 que solo tienen destrezas no esenciales; después, Léelo y Caza el
   error de cada tema (esperan a todas las de su tema), las revisiones, la publicación y la activación.
8. **Ocultas hasta septiembre de 2027**: las filas nacen con `disponible: false`; la 84 las pone a `true` cuando están
   revisadas (con 2.º apagado no lo ve ningún alumno, diseño §6) y la 85, con la firma F1, enciende el curso.
9. **«Caza el error» con el formato vigente** (decisiones de Juan Luis del 10-12 y el 16-12-2026): tipo test con los
   errores típicos como distractores. Las filas «Reconocer y nombrar el error» del inventario se practican así.
10. **Sin filtro por fecha** dentro de las prácticas (las de 1.º lo tienen porque tenían calendario). Cada ejercicio usa
    solo lo de sus destrezas y sus requisitos.

## 3. Reglas de contenido de las prácticas de 2.º

La fuente es esta sección; cada ficha de práctica lleva una copia.

<!-- PLAN:REGLAS -->
Valen además las de `CLAUDE.md` (regla de oro, realismo, git, nombres) y las diez de `reparto-practicas-u2/proyecto.md`
(«Reglas de contenido comunes a todas las prácticas»), con estas precisiones para 2.º.

1. **Regla de oro.** Todo distractor es inequívocamente falso. Se compara **por valor** (fracciones, decimales,
   porcentajes, potencias, polinomios), **por conjunto** (las soluciones de una ecuación: `−2, 1` y `1, −2` son la misma)
   y **por valor y dimensión** en las medidas (`12 cm` y `12 cm²` son distintas; `3 m²` y `300 dm²`, la misma). Lo que
   teclea el alumno se lee sin `eval` y se compara igual: toda forma equivalente de la respuesta correcta se da por buena.
2. **Signos.** Producto con `·`, nunca `×`; división con `:` en español y `÷` o `:` en inglés; coma decimal en español y
   punto en inglés en los textos, y el lector acepta las dos.
3. **Inglés sencillo**, textos `{ es, en }` en `textos.js`; el ítem en el idioma que sortea la base.
4. **Feedback ligado al error**, con los números del ítem, y cada fallo pasado a `api.responder` con su `error` (nombre
   del error típico) y la `respuesta` del alumno.
5. **Realismo** (regla de Juan Luis del 16-10): la situación es posible y **todos** los números que puede sacar el
   generador son creíbles en su contexto; cada contexto con su cota, y un test que la comprueba.
6. **Una sola pregunta por respuesta** (11-12): un ítem pide una cosa. Varios pasos solo cuando la destreza **es** el
   procedimiento (combinadas paso a paso) y la ficha lo dice; esos ejercicios se listan en la ENTREGA.
7. **«No lo sé»** (`docs/no-lo-se.md`): `explicacion(item, { idioma, t, tt, esc })`, pura, que resuelve **ese** ítem paso a
   paso y acaba con la solución; el feedback del fallo la reutiliza. `noLoSe: { es: 'No sé hacerlo', en: 'I don’t know how' }`.
8. **Variedad**: ningún ítem (por `clave`) en más del 10 % de los 3000 de su ejercicio, y nunca el mismo dos veces seguidas.
9. **Sin fechas**: 2.º no tiene temporización. Nada de `PAQUETES_DESDE` ni filtros por sesión. Cada ejercicio usa solo lo
   de sus ids y de sus requisitos (`requiere` y `repasa_1o` del TSV); los ejercicios, en el orden de los requisitos.
10. **Casos reservados**: `CASOS_HOJA`, `HUELLAS_EXAMEN` y `esReservado` existen desde el principio y los consultan todos
    los generadores, aunque estén vacíos. Si ya hay hojas de 2.º del reparto SEG
    (`mat/2º ESO/apuntes-2eso-bilingue/`), sus casos se excluyen; las huellas de examen, nunca en claro en el repositorio.
11. **Pantalla y accesibilidad**: se lee a 375 px sin desbordar; zonas de toque de 44 px o más; lo que se toca o se
    arrastra, también con el teclado; toda figura es un SVG generado desde los datos del ítem (`viewBox`, rótulos de
    12 px o más) con un texto alternativo que describe lo que se ve **sin dar la respuesta**.
12. **No solo tipo test**: tocar, arrastrar, construir y escribir donde la destreza es hacer; elegir entre opciones solo
    donde la destreza es reconocer o decidir.
13. **Oculta**: la fila del catálogo la pone la 07 con `disponible: false` y la cambia la 84. Lo de 2.º no sale en
    ninguna portada mientras `CURSOS[1].activo` sea `false` (diseño, §6).
14. **Nombres**: solo inventados. El repositorio es público.
<!-- /PLAN:REGLAS -->

## 4. Las prácticas

### Catálogo (lo da de alta la ficha 07)

Unidad = `n` de `UNIDADES_2` (21 ENT, 22 FRD, 23 PRO, 24 ALG, 25 SIS, 26 FUN, 27 GEO, 28 CUE, 29 EST). Piezas = fichas de
las piezas comunes que usa. Los ids siguen al 116 (el último de 1.º).

<!-- PLAN:CATALOGO -->
| id | slug | unidad | nombre (es / en) | nEj. | ficha | piezas |
|---|---|---|---|---|---|---|
| 117 | `2e-combinadas-enteros` | 21 | Combinadas con enteros / Mixed calculations with integers | 4 | 13 | — |
| 118 | `2e-potencias` | 21 | Potencias y sus propiedades / Powers and their laws | 4 | 14 | — |
| 119 | `2e-raices` | 21 | Raíces cuadradas / Square roots | 5 | 15 | — |
| 120 | `2e-fracciones-signo` | 22 | Operaciones con fracciones / Operations with fractions | 4 | 16 | — |
| 121 | `2e-combinadas-fracciones` | 22 | Combinadas y potencias de fracciones / Mixed calculations and powers of fractions | 4 | 17 | — |
| 122 | `2e-decimales` | 22 | Operaciones con decimales / Operations with decimals | 4 | 18 | — |
| 123 | `2e-recta-y-orden` | 22 | Ordenar y situar en la recta / Ordering and the number line | 4 | 19 | — |
| 124 | `2e-problemas-fracciones` | 22 | Problemas con fracciones y decimales / Problems with fractions and decimals | 3 | 20 | — |
| 125 | `2e-magnitudes` | 23 | ¿Directa, inversa o ninguna? / Direct, inverse or neither? | 3 | 21 | — |
| 126 | `2e-proporcionalidad` | 23 | Problemas de proporcionalidad / Proportion problems | 4 | 22 | — |
| 127 | `2e-porcentajes` | 23 | Porcentajes / Percentages | 4 | 23 | — |
| 128 | `2e-variaciones` | 23 | Aumentos y disminuciones / Percentage increase and decrease | 4 | 24 | — |
| 129 | `2e-lenguaje-algebraico` | 24 | Lenguaje algebraico / Algebraic language | 4 | 25 | 08 |
| 130 | `2e-identidades-notables` | 24 | Identidades notables / Special products | 3 | 26 | 08 |
| 131 | `2e-ecuaciones` | 24 | Ecuaciones de primer grado / Linear equations | 4 | 27 | 08 |
| 132 | `2e-problemas-ecuaciones` | 24 | Problemas con ecuaciones / Problems with equations | 4 | 28 | 08 |
| 133 | `2e-segundo-grado` | 24 | Ecuaciones de segundo grado / Quadratic equations | 4 | 29 | 08 |
| 134 | `2e-dos-incognitas` | 25 | Ecuaciones con dos incógnitas / Equations in two unknowns | 3 | 30 | 08 |
| 135 | `2e-metodos-sistemas` | 25 | Métodos de resolución / Solving methods | 5 | 31 | 08 |
| 136 | `2e-sistema-grafico` | 25 | Sistemas gráficos / Solving systems graphically | 3 | 32 | 08, 09 |
| 137 | `2e-problemas-sistemas` | 25 | Problemas con sistemas / Problems with systems | 3 | 33 | 08 |
| 138 | `2e-coordenadas` | 26 | Coordenadas y funciones / Coordinates and functions | 4 | 34 | 08, 09 |
| 139 | `2e-lee-la-grafica` | 26 | Lee la gráfica / Read the graph | 4 | 35 | 09 |
| 140 | `2e-crecimiento` | 26 | Crecimiento, máximos y mínimos / Increasing, maximum and minimum | 4 | 36 | 09 |
| 141 | `2e-funcion-lineal` | 26 | Función lineal y afín / Linear functions | 4 | 37 | 08, 09 |
| 142 | `2e-rectas-y-modelos` | 26 | Rectas y modelos / Lines and models | 3 | 38 | 08, 09 |
| 143 | `2e-pitagoras` | 27 | Teorema de Pitágoras / Pythagoras' theorem | 4 | 39 | 10 |
| 144 | `2e-areas` | 27 | Áreas y perímetros / Area and perimeter | 4 | 40 | 10 |
| 145 | `2e-semejanza` | 27 | Semejanza y Tales / Similarity and Thales | 5 | 41 | 10 |
| 146 | `2e-poliedros` | 28 | Poliedros y cuerpos / Polyhedra and solids | 4 | 42 | 11 |
| 147 | `2e-areas-cuerpos` | 28 | Áreas de cuerpos / Surface area | 5 | 43 | 11 |
| 148 | `2e-volumenes` | 28 | Volúmenes / Volume | 5 | 44 | 11 |
| 149 | `2e-capacidad` | 28 | Volumen y capacidad / Volume and capacity | 4 | 45 | 11 |
| 150 | `2e-poblacion-y-variables` | 29 | Población, muestra y variables / Population, sample and variables | 3 | 46 | 12 |
| 151 | `2e-frecuencias` | 29 | Tablas de frecuencias / Frequency tables | 4 | 47 | 12 |
| 152 | `2e-graficos` | 29 | Gráficos estadísticos / Statistical charts | 5 | 48 | 12 |
| 153 | `2e-centralizacion` | 29 | Media, mediana y moda / Mean, median and mode | 4 | 49 | 12 |
| 154 | `2e-analiza-los-datos` | 29 | Analiza los datos / Analyse the data | 4 | 50 | 12 |
| 155 | `2e-exponente-negativo` | 21 | Exponente cero y negativo / Zero and negative indices | 3 | 51 | — |
| 156 | `2e-notacion-cientifica` | 21 | Notación científica / Standard form | 5 | 52 | — |
| 157 | `2e-decimales-periodicos` | 22 | Decimales periódicos / Recurring decimals | 4 | 53 | — |
| 158 | `2e-aproximacion` | 22 | Redondeo y error / Rounding and error | 4 | 54 | — |
| 159 | `2e-repartos-y-escalas` | 23 | Repartos, escalas y velocidad / Sharing, scales and speed | 4 | 55 | — |
| 160 | `2e-compras-y-facturas` | 23 | Compras, divisas y facturas / Shopping, currency and bills | 4 | 56 | — |
| 161 | `2e-monomios` | 24 | Valor numérico y monomios / Substitution and monomials | 4 | 57 | 08 |
| 162 | `2e-polinomios` | 24 | Polinomios / Polynomials | 5 | 58 | 08 |
| 163 | `2e-segundo-grado-problemas` | 24 | Más segundo grado / More quadratics | 3 | 59 | 08 |
| 164 | `2e-algoritmos-y-patrones` | 24 | Patrones y algoritmos / Patterns and algorithms | 4 | 60 | 08 |
| 165 | `2e-parabolas` | 26 | Parábolas / Parabolas | 4 | 61 | 08, 09 |
| 166 | `2e-angulos-y-triangulos` | 27 | Ángulos de polígonos y triángulos / Polygon angles and triangles | 3 | 62 | 10 |
| 167 | `2e-medir-y-localizar` | 27 | Medir y localizar / Measure and locate | 5 | 63 | 10 |
| 168 | `2e-movimientos` | 27 | Movimientos en el plano / Transformations | 5 | 64 | 09, 10 |
| 169 | `2e-desarrollos-y-vistas` | 28 | Desarrollos y vistas / Nets and views | 3 | 65 | 11 |
| 170 | `2e-leelo-ent` | 21 | Léelo en inglés / Say it in English | 4 | 66 | — |
| 171 | `2e-errores-ent` | 21 | Caza el error / Spot the mistake | 4 | 66 | — |
| 172 | `2e-leelo-frd` | 22 | Léelo en inglés / Say it in English | 4 | 67 | — |
| 173 | `2e-errores-frd` | 22 | Caza el error / Spot the mistake | 4 | 67 | — |
| 174 | `2e-leelo-pro` | 23 | Léelo en inglés / Say it in English | 4 | 68 | — |
| 175 | `2e-errores-pro` | 23 | Caza el error / Spot the mistake | 4 | 68 | — |
| 176 | `2e-leelo-alg` | 24 | Léelo en inglés / Say it in English | 4 | 69 | — |
| 177 | `2e-errores-alg` | 24 | Caza el error / Spot the mistake | 4 | 69 | — |
| 178 | `2e-leelo-sis` | 25 | Léelo en inglés / Say it in English | 4 | 70 | — |
| 179 | `2e-errores-sis` | 25 | Caza el error / Spot the mistake | 4 | 70 | — |
| 180 | `2e-leelo-fun` | 26 | Léelo en inglés / Say it in English | 4 | 71 | — |
| 181 | `2e-errores-fun` | 26 | Caza el error / Spot the mistake | 4 | 71 | — |
| 182 | `2e-leelo-geo` | 27 | Léelo en inglés / Say it in English | 4 | 72 | — |
| 183 | `2e-errores-geo` | 27 | Caza el error / Spot the mistake | 4 | 72 | — |
| 184 | `2e-leelo-cue` | 28 | Léelo en inglés / Say it in English | 4 | 73 | — |
| 185 | `2e-errores-cue` | 28 | Caza el error / Spot the mistake | 4 | 73 | — |
| 186 | `2e-leelo-est` | 29 | Léelo en inglés / Say it in English | 4 | 74 | — |
| 187 | `2e-errores-est` | 29 | Caza el error / Spot the mistake | 4 | 74 | — |
<!-- /PLAN:CATALOGO -->

### Ejercicios, destrezas, interacción y lo que reutiliza

<!-- PLAN:EJERCICIOS -->
### ENT · Enteros, potencias y raíces / Integers, powers and roots (unidad 21)

**`2e-combinadas-enteros`** «Combinadas con enteros» / «Mixed calculations with integers» · id 117 · ficha 13

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Corchetes, de dentro afuera / Brackets, from the inside out | 2E-ENT-04 | paso a paso con el motor de paréntesis: el alumno toca la operación que va primero y escribe su resultado, línea a línea (la destreza es el procedimiento: va a la lista de varios pasos) |
| 2 | Con potencias y raíces / With powers and square roots | 2E-ENT-21 | el mismo paso a paso, con `(−2)³`, `−2²` y `√49` dentro; una cuenta por línea |
| 3 | Problemas con signo / Problems with signs | 2E-ENT-25 | un campo con el número y su unidad; el signo es parte de la respuesta («−3 °C»). Contextos con cota: temperaturas de −40 a 50 °C, altitudes de −430 a 8849 m, saldos de −2000 a 5000 € |
| 4 | Cálculo mental / Mental maths | 2E-ENT-23 | un campo; el feedback enseña la estrategia (descomponer, compensar, potencias de 10) con los números del ítem. Sin cronómetro (decisión de Juan Luis: el tiempo no penaliza) |

Reutiliza: `jerarquia-enteros`, `parentesis-enteros` y `coloca-enteros` de 1.º; `_comun/parentesis-motor.js` y `parentesis-pantalla.js` (el paso a paso, con sus reglas: un paso independiente no es fallo); `_comun/enteros.js`; `mental` de 1.º.

**`2e-potencias`** «Potencias y sus propiedades» / «Powers and their laws» · id 118 · ficha 14

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | (−a)ⁿ y −aⁿ / (−a)ⁿ and −aⁿ | 2E-ENT-06 | un campo con el valor; resultados de 4 cifras como mucho (revisión de la 04) |
| 2 | Producto y cociente de la misma base / Multiplying and dividing powers | 2E-ENT-07 | construir la potencia: dos casillas, base y exponente |
| 3 | Potencia de potencia y mismo exponente / Power of a power and same index | 2E-ENT-08 | las dos casillas de la potencia |
| 4 | A una sola potencia / As a single power | 2E-ENT-09 | las dos casillas; con bases que son potencia de otra (4 = 2², 8 = 2³, 9 = 3²) |

Reutiliza: `propiedades`, `potencias-enteros` y `exponente` de 1.º; el generador `potencias` de `src/ejercicios/` **solo leyendo** (formas producto, cociente y potencia de potencia).

**`2e-raices`** «Raíces cuadradas» / «Square roots» · id 119 · ficha 15

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Raíz exacta y x² = a / Exact roots and x² = a | 2E-ENT-17 | un campo para la raíz; para `x² = a`, dos casillas («x = □ o x = □»), en cualquier orden |
| 2 | Operaciones inversas / Inverse operations | 2E-ENT-18 | elegir entre cuatro, con «no existe» como opción cuando toca (y solo entonces correcta) |
| 3 | Entre dos enteros / Between two whole numbers | 2E-ENT-19 | cada ítem pide una cosa: arrastrar √n a su sitio en la recta entre dos enteros, o escribir su aproximación a las décimas |
| 4 | Raíz de un producto / Root of a product | 2E-ENT-20 | un campo; números factorizados con exponentes pares (`√(2⁴ · 3²)`) |
| 5 | La raíz en un contexto / Roots in context | 2E-ENT-24 | un campo con unidad. Contextos con cota: el lado de un huerto cuadrado de 4 a 900 m², de una baldosa de 100 a 3600 cm², de una plaza de 400 a 10 000 m² |

Reutiliza: `raiz` de 1.º; `_comun/recta-enteros.js`; `raizExacta` de `_comun/geometria.js`.

**`2e-exponente-negativo`** «Exponente cero y negativo» / «Zero and negative indices» · id 155 · ficha 51

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | a⁰ = 1 / a⁰ = 1 | 2E-ENT-10 | un campo, o elegir la justificación por el cociente de dos potencias iguales |
| 2 | a⁻ⁿ = 1/aⁿ / a⁻ⁿ = 1/aⁿ | 2E-ENT-11 | un campo con la fracción |
| 3 | Propiedades con negativos / Laws with negative indices | 2E-ENT-12 | construir la potencia con exponente positivo |

Reutiliza: `especiales` de 1.º; el generador `potencias` de `src/ejercicios/` solo leyendo (a⁰ y exponente negativo).

**`2e-notacion-cientifica`** «Notación científica» / «Standard form» · id 156 · ficha 52

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Números grandes / Large numbers | 2E-ENT-13 | dos casillas, mantisa y exponente; o el número en decimal |
| 2 | Números pequeños / Small numbers | 2E-ENT-14 | lo mismo, con exponente negativo |
| 3 | Ordena / Put them in order | 2E-ENT-15 | arrastrar cuatro tarjetas; ninguna del mismo valor |
| 4 | Multiplica y divide / Multiply and divide | 2E-ENT-16 | mantisa y exponente; la mantisa entre 1 y 10 |
| 5 | La pantalla de la calculadora / The calculator display | 2E-ENT-22 | leer `3.2E-05` y escribirlo en notación científica |

Reutiliza: `potencias10` de 1.º; `_comun/decimales.js` (exacto).

**`2e-leelo-ent`** «Léelo en inglés» (2E-ENT-26) y **`2e-errores-ent`** «Caza el error» (2E-ENT-27) · ids 170 y 171 · una ficha para las dos.

### FRD · Fracciones y decimales / Fractions and decimals (unidad 22)

**`2e-fracciones-signo`** «Operaciones con fracciones» / «Operations with fractions» · id 120 · ficha 16

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Sumar y restar / Adding and subtracting | 2E-FRD-05 | construir la fracción (numerador y denominador); también con enteros y fracciones negativas. Se pide irreducible, como en 1.º |
| 2 | Multiplicar y dividir / Multiplying and dividing | 2E-FRD-06 | la fracción resultado; el feedback enseña la simplificación antes de operar |
| 3 | Calcula mejor / Work it out the smart way | 2E-FRD-30 | un hueco en la forma eficiente (`3/4 · 5/7 + 3/4 · 2/7 = 3/4 · □`) o el resultado; un hueco por ítem |
| 4 | El número que falta / The missing number | 2E-FRD-26 | la fracción del hueco: `□ · 3/4 = 9/8` |

Reutiliza: `suma-resta` y `multiplica-divide` de 1.º; `_comun/fracciones.js` y `_comun/dibujo-fracciones.js`.

**`2e-combinadas-fracciones`** «Combinadas y potencias de fracciones» / «Mixed calculations and powers of fractions» · id 121 · ficha 17

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Potencia de una fracción / Power of a fraction | 2E-FRD-07 | la fracción resultado; también base negativa y exponente negativo, `(a/b)⁻ⁿ = (b/a)ⁿ` |
| 2 | Propiedades con fracciones / Laws of indices with fractions | 2E-FRD-08 | construir la potencia (base fraccionaria y exponente) |
| 3 | Combinada con un paréntesis / Mixed calculation with brackets | 2E-FRD-09 | paso a paso con el motor de paréntesis (varios pasos) |
| 4 | Combinada larga / Long mixed calculation | 2E-FRD-10 | paso a paso, con potencias y corchetes (varios pasos) |

Reutiliza: `combinadas-fracciones` y `coloca-fracciones` de 1.º; `_comun/parentesis-motor.js` con fracciones; `_comun/fracciones.js`.

**`2e-decimales`** «Operaciones con decimales» / «Operations with decimals» · id 122 · ficha 18

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Dividir entre un decimal / Dividing by a decimal | 2E-FRD-12 | un campo con el cociente; el feedback multiplica dividendo y divisor por la misma potencia de 10 |
| 2 | Combinada con decimales / Mixed calculation with decimals | 2E-FRD-13 | paso a paso con el motor de paréntesis (varios pasos) |
| 3 | ¿Más o menos? / Bigger or smaller? | 2E-FRD-24 | sin calcular: dos botones, «mayor que N» o «menor que N», tras multiplicar o dividir por un número entre 0 y 1 o mayor que 1 (nunca igual: ni 1 ni 0) |
| 4 | Cálculo mental / Mental maths | 2E-FRD-25 | un campo; equivalencias sabidas (0,5 = 1/2, 0,25 = 1/4, 0,2 = 1/5, 0,75 = 3/4) |

Reutiliza: `coloca-decimales` y `multiplica-divide-decimales` de 1.º; `_comun/decimales.js` (aritmética exacta) y el motor de paréntesis.

**`2e-recta-y-orden`** «Ordenar y situar en la recta» / «Ordering and the number line» · id 123 · ficha 19

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Compara fracciones / Compare fractions | 2E-FRD-02 | tocar `<`, `=` o `>` entre dos fracciones, también negativas |
| 2 | En la recta / On the number line | 2E-FRD-03 | arrastrar el punto a su sitio, o leer el número que marca un punto (cada ítem, una de las dos); con teclado y zona de toque de 44 px |
| 3 | Ordena e intercala decimales / Order and insert decimals | 2E-FRD-04 | escribir un decimal entre otros dos (vale cualquiera del intervalo abierto: se comprueba por rango, no contra una lista) |
| 4 | Fracciones, decimales y porcentajes / Fractions, decimals and percentages | 2E-FRD-18 | arrastrar cuatro tarjetas a su orden; nunca dos tarjetas del mismo valor |

Reutiliza: `compara` y `compara-decimales` de 1.º; `_comun/recta-decimales.js` y `_comun/recta-enteros.js`.

**`2e-problemas-fracciones`** «Problemas con fracciones y decimales» / «Problems with fractions and decimals» · id 124 · ficha 20

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Fracción de, de una fracción y del resto / Fraction of, of a fraction and of the rest | 2E-FRD-27 | un campo con unidad; la barra del reparto en el feedback |
| 2 | El total a partir de una parte / The whole from a part | 2E-FRD-28 | un campo con unidad |
| 3 | Varios pasos con decimales / Multi-step problems with decimals | 2E-FRD-29 | un campo; la respuesta redondeada con sentido (céntimos en el dinero) |

Reutiliza: `fraccion-de` de 1.º; `_comun/dibujo-fracciones.js` (la barra que se reparte), `_comun/decimales.js`.

**`2e-decimales-periodicos`** «Decimales periódicos» / «Recurring decimals» · id 157 · ficha 53

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | ¿Exacto o periódico? / Terminating or recurring? | 2E-FRD-14 | tres botones: exacto, periódico puro, periódico mixto (por los factores del denominador de la irreducible) |
| 2 | Notación y partes / Notation and parts | 2E-FRD-15 | un campo: la parte entera, el anteperiodo o el periodo |
| 3 | Fracción generatriz / Fraction from a recurring decimal | 2E-FRD-17 | la fracción irreducible |
| 4 | ¿Qué forma conviene? / Which form is best? | 2E-FRD-19 | elegir fracción, decimal o porcentaje para una situación |

Reutiliza: `fraccion-decimal` de 1.º; el generador `operaciones_racionales` de `src/ejercicios/` solo leyendo; `_comun/fracciones.js`.

**`2e-aproximacion`** «Redondeo y error» / «Rounding and error» · id 158 · ficha 54

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Redondea y trunca / Round and truncate | 2E-FRD-20 | un campo |
| 2 | Error absoluto y relativo / Absolute and relative error | 2E-FRD-21 | un campo |
| 3 | ¿Con qué precisión? / How precise? | 2E-FRD-22 | elegir la precisión según el contexto (céntimos, metros, personas) |
| 4 | Estima / Estimate | 2E-FRD-23 | elegir la estimación más próxima entre cuatro alejadas entre sí |

Reutiliza: `redondeo` de 1.º; `_comun/decimales.js`.

**`2e-leelo-frd`** «Léelo en inglés» (2E-FRD-31) y **`2e-errores-frd`** «Caza el error» (2E-FRD-32) · ids 172 y 173 · una ficha para las dos.

### PRO · Proporcionalidad y porcentajes / Proportionality and percentages (unidad 23)

**`2e-magnitudes`** «¿Directa, inversa o ninguna?» / «Direct, inverse or neither?» · id 125 · ficha 21

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | El término que falta / The missing term | 2E-PRO-02 | un campo en la proporción |
| 2 | ¿Qué relación es? / What kind of relationship? | 2E-PRO-03 | una situación por ítem y tres botones: directa, inversa, ninguna |
| 3 | Completa la tabla / Complete the table | 2E-PRO-04 | casillas de la tabla; un hueco por ítem o la constante |

Reutiliza: `directa-o-inversa`, `tabla-proporcional` y `razones` de 1.º; `_comun/proporcion.js`.

**`2e-proporcionalidad`** «Problemas de proporcionalidad» / «Proportion problems» · id 126 · ficha 22

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Directa / Direct proportion | 2E-PRO-05 | un campo con unidad |
| 2 | Inversa / Inverse proportion | 2E-PRO-06 | un campo con unidad |
| 3 | Compuesta / Compound proportion | 2E-PRO-07 | un campo con unidad; el feedback con la tabla de magnitudes y si cada una es directa o inversa |
| 4 | ¿Qué método? / Which method? | 2E-PRO-24 | elegir el método entre directa, inversa, compuesta, porcentaje, reparto y escala (cuatro opciones por ítem) |

Reutiliza: `regla-de-tres`, `inversa` y `problemas-proporcion` de 1.º; `_comun/proporcion.js`; el generador `proporcionalidad` de `src/ejercicios/` tal cual para la directa y la inversa (revisión de la 04).

**`2e-porcentajes`** «Porcentajes» / «Percentages» · id 127 · ficha 23

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Porcentaje, fracción y decimal / Percentage, fraction and decimal | 2E-PRO-13 | un campo; también 150 % = 1,5 y 0,5 % = 0,005 |
| 2 | Más de 100, menos de 1 / Over 100, under 1 | 2E-PRO-14 | elegir la interpretación entre cuatro |
| 3 | El tanto por ciento de una cantidad / Percentage of an amount | 2E-PRO-15 | un campo con unidad |
| 4 | ¿Qué porcentaje? ¿Cuál es el total? / What percentage? What is the whole? | 2E-PRO-16 | un campo |

Reutiliza: `tres-escrituras`, `tanto-por-ciento` y `que-porcentaje` de 1.º; el generador `porcentajes` de `src/ejercicios/` tal cual para PRO-15 y 16.

**`2e-variaciones`** «Aumentos y disminuciones» / «Percentage increase and decrease» · id 128 · ficha 24

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | En un paso, con el índice / In one step, with the multiplier | 2E-PRO-17 | un campo: el índice (`× 1,15`) o la cantidad final, uno por ítem |
| 2 | La cantidad inicial / The original amount | 2E-PRO-18 | un campo con unidad; el error típico (aplicar el porcentaje a la final) con nombre |
| 3 | El porcentaje de variación / The percentage change | 2E-PRO-19 | un campo con `%` |
| 4 | Encadenados / Successive changes | 2E-PRO-20 | un campo: el índice total o la variación total |

Reutiliza: `descuentos` de 1.º; el generador `porcentajes` de `src/ejercicios/` tal cual para PRO-17 y 18.

**`2e-repartos-y-escalas`** «Repartos, escalas y velocidad» / «Sharing, scales and speed» · id 159 · ficha 55

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Reparto directo / Sharing in a ratio | 2E-PRO-08 | casillas de las partes, una por ítem |
| 2 | Reparto inverso / Inverse sharing | 2E-PRO-09 | una casilla |
| 3 | Escalas / Scales | 2E-PRO-10 | un campo con unidad; del plano a la realidad y al revés |
| 4 | Velocidad, distancia y tiempo / Speed, distance and time | 2E-PRO-12 | un campo con unidad; horas y minutos |

Reutiliza: `repartos` y `escalas` de 1.º; el generador `proporcionalidad` de `src/ejercicios/` tal cual para PRO-08 y 10; `_comun/proporcion.js`.

**`2e-compras-y-facturas`** «Compras, divisas y facturas» / «Shopping, currency and bills» · id 160 · ficha 56

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Cambio de moneda / Currency exchange | 2E-PRO-11 | un campo con unidad; tipos de cambio creíbles |
| 2 | IVA / VAT | 2E-PRO-21 | un campo: el precio con o sin IVA (21 %, 10 % y 4 %) |
| 3 | La factura / The bill | 2E-PRO-22 | un campo: el total o una línea, en una factura dibujada |
| 4 | ¿Qué oferta sale mejor? / Which is the best deal? | 2E-PRO-23 | elegir entre tres o cuatro ofertas; nunca dos con el mismo precio por unidad |

Reutiliza: `problemas-proporcion` de 1.º; el generador `porcentajes` de `src/ejercicios/` tal cual para el IVA.

**`2e-leelo-pro`** «Léelo en inglés» (2E-PRO-25) y **`2e-errores-pro`** «Caza el error» (2E-PRO-26) · ids 174 y 175 · una ficha para las dos.

### ALG · Álgebra y ecuaciones / Algebra and equations (unidad 24)

**`2e-lenguaje-algebraico`** «Lenguaje algebraico» / «Algebraic language» · id 129 · ficha 25 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Traduce / Translate | 2E-ALG-01 | construir la expresión con fichas o teclearla (lector de `polinomios.js`); se compara por igualdad de polinomios, no por texto |
| 2 | Expresa con letras / Write it with letters | 2E-ALG-02 | lo mismo, con contextos: edades dentro de n años, precios, perímetros, consecutivos |
| 3 | ¿Para qué es la letra? / What is the letter for? | 2E-ALG-03 | tres botones: incógnita, variable de una fórmula, número cualquiera |
| 4 | La fórmula de la relación / The formula | 2E-ALG-32 | teclear la fórmula (área de un cuadrado de lado x, tarifa con parte fija) |

Reutiliza: `traduce` y `constructor` de 1.º; `_comun/algebra.js`; `_comun/polinomios.js` (ficha 08).

**`2e-identidades-notables`** «Identidades notables» / «Special products» · id 130 · ficha 26 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Cuadrado de una suma o de una diferencia / Square of a sum or a difference | 2E-ALG-13 | completar `□x² + □x + □` o teclear el desarrollo; el cuadrado partido en cuatro (áreas) en la introducción y en el feedback |
| 2 | Suma por diferencia / Difference of two squares | 2E-ALG-14 | lo mismo |
| 3 | Al revés / The other way round | 2E-ALG-15 | escribir como cuadrado o como producto: dos casillas `(□ + □)²` |

Reutiliza: `_comun/polinomios.js` (ficha 08).

**`2e-ecuaciones`** «Ecuaciones de primer grado» / «Linear equations» · id 131 · ficha 27 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Con paréntesis / With brackets | 2E-ALG-18 | un campo con la solución (entera o fracción) |
| 2 | Con denominadores / With fractions | 2E-ALG-19 | un campo |
| 3 | ¿Sin solución o infinitas? / No solution or infinitely many? | 2E-ALG-20 | tres botones: una solución, ninguna, infinitas |
| 4 | Paréntesis y denominadores / Brackets and fractions together | 2E-ALG-21 | un campo |

Reutiliza: `resuelve`, `transposicion`, `parentesis-algebra` y `denominadores` de 1.º; el generador `ecuaciones_primer_grado` de `src/ejercicios/` tal cual para ALG-18 y 19; `_comun/polinomios.js`.

**`2e-problemas-ecuaciones`** «Problemas con ecuaciones» / «Problems with equations» · id 132 · ficha 28 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Plantea y resuelve / Set up and solve | 2E-ALG-22 | un campo con la respuesta, o elegir la ecuación del problema entre cuatro (uno de los dos por ítem) |
| 2 | Fracciones del total o del resto / Fractions of the whole or of the rest | 2E-ALG-23 | un campo con la respuesta |
| 3 | ¿Vale la solución? / Does the solution make sense? | 2E-ALG-24 | elegir por qué vale o no vale una solución dada (entera, positiva, creíble) |
| 4 | El mismo problema / The same problem | 2E-ALG-36 | elegir, entre cuatro problemas, el que se resuelve con la misma ecuación |

Reutiliza: `problemas-ecuaciones` de 1.º; `_comun/polinomios.js`.

**`2e-segundo-grado`** «Ecuaciones de segundo grado» / «Quadratic equations» · id 133 · ficha 29 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | a, b y c / a, b and c | 2E-ALG-25 | tres casillas, tras pasar a `ax² + bx + c = 0` |
| 2 | ax² + c = 0 / ax² + c = 0 | 2E-ALG-26 | dos casillas o «no tiene solución» |
| 3 | ax² + bx = 0 / ax² + bx = 0 | 2E-ALG-27 | dos casillas (una es 0) |
| 4 | Con la fórmula / Using the formula | 2E-ALG-28 | dos casillas; discriminante cuadrado perfecto, soluciones enteras o fracciones sencillas |

Reutiliza: el generador `ecuaciones_segundo_grado` de `src/ejercicios/` solo leyendo, con la clave de las soluciones **ordenada** (fallo de la 04); `_comun/polinomios.js`.

**`2e-monomios`** «Valor numérico y monomios» / «Substitution and monomials» · id 161 · ficha 57 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Valor numérico / Substitution | 2E-ALG-04 | un campo; también con negativos y fracciones |
| 2 | Coeficiente, parte literal y grado / Coefficient, letters and degree | 2E-ALG-05 | un campo con lo que se pide, o elegir el monomio semejante |
| 3 | Suma monomios semejantes / Add like terms | 2E-ALG-06 | teclear el resultado; o «no se puede reducir» |
| 4 | Multiplica y divide monomios / Multiply and divide monomials | 2E-ALG-07 | teclear el resultado |

Reutiliza: `valor-numerico` y `terminos-semejantes` de 1.º; el generador `polinomios` de `src/ejercicios/` solo leyendo; `_comun/polinomios.js`.

**`2e-polinomios`** «Polinomios» / «Polynomials» · id 162 · ficha 58 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Reconoce y ordena / Recognise and order | 2E-ALG-08 | un campo: grado o término independiente; o teclear el polinomio ordenado |
| 2 | Suma y resta / Add and subtract | 2E-ALG-09 | teclear el resultado |
| 3 | Monomio por polinomio / Monomial times polynomial | 2E-ALG-10 | teclear |
| 4 | Polinomio por polinomio / Polynomial times polynomial | 2E-ALG-11 | una tabla de productos (fila por columna) que el alumno rellena, y el resultado reducido; un hueco por ítem |
| 5 | Saca factor común / Take out a common factor | 2E-ALG-12 | teclear el factor común y el paréntesis |

Reutiliza: el generador `polinomios` de `src/ejercicios/` solo leyendo (con tercer distractor propio: la revisión de la 04); `_comun/polinomios.js`.

**`2e-segundo-grado-problemas`** «Más segundo grado» / «More quadratics» · id 163 · ficha 59 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | ¿Cuántas soluciones? / How many solutions? | 2E-ALG-29 | tres botones, por el discriminante |
| 2 | Prepara antes / Tidy it up first | 2E-ALG-30 | dos casillas; paréntesis, identidades notables, denominadores |
| 3 | Problemas / Problems | 2E-ALG-31 | un campo con la solución que vale; la otra, descartada en el feedback |

Reutiliza: `_comun/polinomios.js`; la práctica `2e-segundo-grado` (ficha 29) como modelo.

**`2e-algoritmos-y-patrones`** «Patrones y algoritmos» / «Patterns and algorithms» · id 164 · ficha 60 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | El término general / The nth term | 2E-ALG-33 | teclear el término general o el término de una posición; patrones de figuras en SVG |
| 2 | Sigue el algoritmo / Follow the algorithm | 2E-ALG-34 | un campo con lo que da el algoritmo; diagrama de flujo en SVG |
| 3 | Cámbialo / Change it | 2E-ALG-35 | elegir qué paso cambiar para que haga otra cosa |
| 4 | Por tanteo / Trial and improvement | 2E-ALG-37 | un campo con la aproximación, leyendo una tabla de valores tipo hoja de cálculo |

Reutiliza: `_comun/polinomios.js` (término general).

**`2e-leelo-alg`** «Léelo en inglés» (2E-ALG-38) y **`2e-errores-alg`** «Caza el error» (2E-ALG-39) · ids 176 y 177 · una ficha para las dos.

### SIS · Sistemas de ecuaciones / Systems of equations (unidad 25)

**`2e-dos-incognitas`** «Ecuaciones con dos incógnitas» / «Equations in two unknowns» · id 134 · ficha 30 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Soluciones de una ecuación / Solutions of an equation | 2E-SIS-01 | un campo: la `y` que acompaña a una `x` dada |
| 2 | ¿Cuál es solución del sistema? / Which pair solves the system? | 2E-SIS-02 | elegir un par entre cuatro (solo uno cumple las dos ecuaciones) |
| 3 | Despeja / Make y the subject | 2E-SIS-03 | teclear la expresión despejada; se compara por igualdad, no por texto |

Reutiliza: `_comun/polinomios.js` (ficha 08).

**`2e-metodos-sistemas`** «Métodos de resolución» / «Solving methods» · id 135 · ficha 31 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Sustitución / Substitution | 2E-SIS-04 | dos casillas, x e y |
| 2 | Igualación / Equating | 2E-SIS-05 | dos casillas |
| 3 | Reducción / Elimination | 2E-SIS-06 | dos casillas |
| 4 | ¿Qué método? / Which method? | 2E-SIS-07 | elegir el más cómodo: solo sistemas en los que uno lo es claramente (una ecuación despejada, las dos despejadas, coeficientes opuestos) |
| 5 | Prepara antes / Tidy it up first | 2E-SIS-08 | dos casillas; con paréntesis o denominadores |

Reutiliza: el generador `sistemas_ecuaciones` de `src/ejercicios/` (soluciones enteras) solo leyendo, con errores de procedimiento nuevos (revisión de la 04); `_comun/polinomios.js`.

**`2e-sistema-grafico`** «Sistemas gráficos» / «Solving systems graphically» · id 136 · ficha 32 · piezas 08, 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Tabla y recta / Table and line | 2E-SIS-09 | tocar dos puntos de la recta en la cuadrícula (o completar la tabla), uno de los dos por ítem |
| 2 | El punto de corte / The intersection | 2E-SIS-10 | tocar el punto de corte; coordenadas enteras |
| 3 | ¿Cuántas soluciones? / How many solutions? | 2E-SIS-11 | tres botones: una, ninguna, infinitas; por la gráfica o por el `0 = 5` / `0 = 0` de la resolución |

Reutiliza: `_comun/graficas.js` (ficha 09) y `_comun/polinomios.js` (ficha 08).

**`2e-problemas-sistemas`** «Problemas con sistemas» / «Problems with systems» · id 137 · ficha 33 · piezas 08

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Plantea el sistema / Set up the system | 2E-SIS-12 | elegir el sistema entre cuatro; los distractores, errores de planteamiento (nunca la correcta reordenada o multiplicada) |
| 2 | Resuelve el problema / Solve the problem | 2E-SIS-13 | dos campos con unidad; números, edades, monedas y billetes, mezclas, dos artículos |
| 3 | ¿Qué dice la solución? / What does the solution mean? | 2E-SIS-14 | elegir la interpretación (no entera, sin solución) |

Reutiliza: `_comun/polinomios.js`.

**`2e-leelo-sis`** «Léelo en inglés» (2E-SIS-15) y **`2e-errores-sis`** «Caza el error» (2E-SIS-16) · ids 178 y 179 · una ficha para las dos.

### FUN · Funciones / Functions (unidad 26)

**`2e-coordenadas`** «Coordenadas y funciones» / «Coordinates and functions» · id 138 · ficha 34 · piezas 08, 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Puntos en los cuatro cuadrantes / Points in the four quadrants | 2E-FUN-01 | tocar el punto en la cuadrícula, o escribir las coordenadas de uno marcado (una de las dos por ítem) |
| 2 | ¿Es una función? / Is it a function? | 2E-FUN-02 | elegir, entre cuatro gráficas o tablas, la única que es (o la única que no es) función |
| 3 | Variables y unidades / Variables and units | 2E-FUN-03 | elegir la variable independiente o la dependiente |
| 4 | Tabla de valores / Table of values | 2E-FUN-12 | casillas de la tabla |

Reutiliza: `_comun/graficas.js` (ficha 09); `_comun/polinomios.js` para la tabla de valores.

**`2e-lee-la-grafica`** «Lee la gráfica» / «Read the graph» · id 139 · ficha 35 · piezas 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Valores / Values | 2E-FUN-04 | un campo; valores que se leen sin dudar (en la cuadrícula o en una marca) |
| 2 | Dominio y recorrido / Domain and range | 2E-FUN-05 | dos casillas del intervalo |
| 3 | ¿Continua o discontinua? / Continuous or not? | 2E-FUN-06 | dos botones, con su contexto (aparcamiento por horas frente a temperatura) |
| 4 | Cortes con los ejes / Where it crosses the axes | 2E-FUN-09 | tocar los puntos de corte |

Reutiliza: `_comun/graficas.js` (ficha 09).

**`2e-crecimiento`** «Crecimiento, máximos y mínimos» / «Increasing, maximum and minimum» · id 140 · ficha 36 · piezas 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Crece y decrece / Increasing and decreasing | 2E-FUN-07 | tocar en el eje los tramos en que crece (o decrece) |
| 2 | Máximos y mínimos / Maximum and minimum | 2E-FUN-08 | tocar el punto |
| 3 | ¿Qué gráfica es? / Which graph? | 2E-FUN-10 | elegir entre cuatro gráficas la de una situación, o al revés |
| 4 | Conclusiones / Conclusions | 2E-FUN-11 | un campo o elegir (cuándo llegó, cuánto tardó, quién fue más rápido) |

Reutiliza: `_comun/graficas.js` (ficha 09).

**`2e-funcion-lineal`** «Función lineal y afín» / «Linear functions» · id 141 · ficha 37 · piezas 08, 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Proporcionalidad directa / Direct proportion | 2E-FUN-13 | elegir la gráfica o la tabla de y = mx entre cuatro |
| 2 | La pendiente / The gradient | 2E-FUN-14 | un campo (entero o fracción), desde la gráfica, la expresión o dos puntos |
| 3 | Ordenada en el origen / The y-intercept | 2E-FUN-15 | dibujar la recta tocando dos puntos, o un campo con n |
| 4 | Constante, directa o afín / Constant, direct or linear | 2E-FUN-17 | tres botones |

Reutiliza: `_comun/graficas.js`; `tabla-proporcional` de 1.º.

**`2e-rectas-y-modelos`** «Rectas y modelos» / «Lines and models» · id 142 · ficha 38 · piezas 08, 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | La expresión de la recta / The equation of a line | 2E-FUN-16 | dos casillas, m y n |
| 2 | Modeliza y predice / Model and predict | 2E-FUN-18 | un campo con unidad; tarifas con parte fija, depósitos que se vacían |
| 3 | ¿La misma función? / The same function? | 2E-FUN-23 | elegir, entre cuatro representaciones, la que es de la misma función |

Reutiliza: `_comun/graficas.js` y `_comun/polinomios.js`.

**`2e-parabolas`** «Parábolas» / «Parabolas» · id 165 · ficha 61 · piezas 08, 09

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Tabla y gráfica / Table and graph | 2E-FUN-19 | casillas de la tabla, o tocar puntos |
| 2 | Vértice y eje / Vertex and axis | 2E-FUN-20 | dos casillas (vértice) o un campo (eje); máximo o mínimo |
| 3 | ¿Qué tipo de función? / What kind of function? | 2E-FUN-21 | elegir: lineal, afín, cuadrática o de proporcionalidad inversa |
| 4 | ¿Lineal o cuadrática? / Linear or quadratic? | 2E-FUN-22 | elegir el modelo de una situación |

Reutiliza: `_comun/graficas.js` y `_comun/polinomios.js`.

**`2e-leelo-fun`** «Léelo en inglés» (2E-FUN-24) y **`2e-errores-fun`** «Caza el error» (2E-FUN-25) · ids 180 y 181 · una ficha para las dos.

### GEO · Geometría plana / Plane geometry (unidad 27)

**`2e-pitagoras`** «Teorema de Pitágoras» / «Pythagoras' theorem» · id 143 · ficha 39 · piezas 10

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | ¿Es rectángulo? / Is it right-angled? | 2E-GEO-07 | elegir, entre cuatro triángulos dados por sus lados, el rectángulo |
| 2 | Hipotenusa o cateto / Hypotenuse or leg | 2E-GEO-08 | un campo con unidad; **también con resultado no exacto, a las décimas** (lo nuevo de 2.º, ENT-19) |
| 3 | Dentro de la figura / Inside a shape | 2E-GEO-09 | un campo; diagonal, altura de un isósceles, lado de un rombo, apotema |
| 4 | En un contexto / In context | 2E-GEO-10 | un campo; escalera, rampa, pantalla, cometa |

Reutiliza: `hipotenusa-o-cateto` y `pitagoras-figura` de 1.º; `_comun/geometria.js` (figuras y `TERNAS`) y `_comun/geometria2.js`; el generador `teorema_pitagoras` de `src/ejercicios/` tal cual para los casos exactos.

**`2e-areas`** «Áreas y perímetros» / «Area and perimeter» · id 144 · ficha 40 · piezas 10

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Triángulos y cuadriláteros / Triangles and quadrilaterals | 2E-GEO-11 | un campo con unidad |
| 2 | Polígono regular / Regular polygon | 2E-GEO-12 | un campo; la apotema dada o hallada con Pitágoras |
| 3 | Círculo, arco, sector y corona / Circle, arc, sector and annulus | 2E-GEO-13 | un campo; π como en 1.º salvo que las hojas de 2.º digan otra cosa |
| 4 | Figura compuesta / Compound shape | 2E-GEO-14 | un campo; la figura, de `geometria2.js`, descompuesta en el feedback |

Reutiliza: `perimetro-o-area` y `elementos-circunferencia` de 1.º; `_comun/geometria.js` y `_comun/geometria2.js`.

**`2e-semejanza`** «Semejanza y Tales» / «Similarity and Thales» · id 145 · ficha 41 · piezas 10

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | ¿Semejantes? La razón / Similar? The scale factor | 2E-GEO-19 | un campo con la razón (entera, decimal o fracción) |
| 2 | El lado que falta / The missing side | 2E-GEO-20 | un campo con unidad |
| 3 | Tales / Thales | 2E-GEO-21 | un campo con unidad; rectas cortadas por paralelas y triángulos en posición de Tales |
| 4 | Sombras, planos y maquetas / Shadows, plans and models | 2E-GEO-22 | un campo con unidad; contextos con cota |
| 5 | Perímetros y áreas / Perimeters and areas | 2E-GEO-23 | un campo: razón k para perímetros, k² para áreas |

Reutiliza: `_comun/geometria2.js` (ficha 10); `_comun/proporcion.js`.

**`2e-angulos-y-triangulos`** «Ángulos de polígonos y triángulos» / «Polygon angles and triangles» · id 166 · ficha 62 · piezas 10

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Ángulos de un polígono / Angles in a polygon | 2E-GEO-03 | un campo en grados |
| 2 | ¿Se puede construir? / Can it be built? | 2E-GEO-05 | elegir, entre cuatro tríos de longitudes, el único que (no) forma triángulo |
| 3 | ¿Qué datos lo determinan? / Which data fix the triangle? | 2E-GEO-06 | elegir entre cuatro; también parejas de triángulos iguales |

Reutiliza: `angulo-que-falta` de 1.º; `_comun/geometria.js` (`existeTriangulo`) y `_comun/geometria2.js`.

**`2e-medir-y-localizar`** «Medir y localizar» / «Measure and locate» · id 167 · ficha 63 · piezas 10

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Unidades de longitud y superficie / Units of length and area | 2E-GEO-15 | un campo; también hectáreas |
| 2 | ¿Qué se mide y en qué? / What is measured, and in what? | 2E-GEO-16 | elegir magnitud o unidad y estimación |
| 3 | Conjeturas / Conjectures | 2E-GEO-17 | elegir si es cierto (¿si se duplica el lado, se duplica el área?) con su porqué |
| 4 | ¿Con qué precisión? / How precise? | 2E-GEO-18 | elegir la precisión de una medida |
| 5 | En el plano o el mapa / On the plan or map | 2E-GEO-29 | tocar la casilla (B4) o elegir el recorrido |

Reutiliza: `unidades-superficie` y `unidades` de 1.º; `_comun/geometria2.js`.

**`2e-movimientos`** «Movimientos en el plano» / «Transformations» · id 168 · ficha 64 · piezas 09, 10

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Traslación / Translation | 2E-GEO-24 | tocar la imagen de un punto o dos casillas con sus coordenadas |
| 2 | Simetría / Reflection | 2E-GEO-25 | lo mismo, respecto a un eje de coordenadas o al origen |
| 3 | Giro / Rotation | 2E-GEO-26 | lo mismo, 90° o 180° con centro en el origen |
| 4 | ¿Qué movimiento? / Which transformation? | 2E-GEO-27 | elegir el movimiento y sus datos (vector, eje, centro y ángulo) |
| 5 | Ejes y orden de giro / Lines of symmetry and order of rotation | 2E-GEO-28 | un campo |

Reutiliza: `que-movimiento` y `cuenta-ejes` de 1.º; `_comun/graficas.js` (cuadrícula con coordenadas) y `_comun/geometria.js` (`trasladar`, `girar`, `reflejar`, `ejesDeSimetria`).

**`2e-leelo-geo`** «Léelo en inglés» (2E-GEO-30) y **`2e-errores-geo`** «Caza el error» (2E-GEO-31) · ids 182 y 183 · una ficha para las dos.

### CUE · Cuerpos geométricos / Solid shapes (unidad 28)

**`2e-poliedros`** «Poliedros y cuerpos» / «Polyhedra and solids» · id 146 · ficha 42 · piezas 11

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Caras, aristas y vértices / Faces, edges and vertices | 2E-CUE-01 | un campo con el número que se pide, sobre el dibujo del cuerpo |
| 2 | Clasifica el cuerpo / Classify the solid | 2E-CUE-02 | elegir entre cuatro; la clasificación es inclusiva (un cubo es un prisma): nunca dos opciones verdaderas |
| 3 | Euler / Euler's formula | 2E-CUE-03 | un campo con el dato que falta |
| 4 | Poliedros regulares / Regular polyhedra | 2E-CUE-04 | elegir entre cuatro |

Reutiliza: `_comun/cuerpos.js` (ficha 11).

**`2e-areas-cuerpos`** «Áreas de cuerpos» / «Surface area» · id 147 · ficha 43 · piezas 11

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Prisma recto / Right prism | 2E-CUE-08 | un campo con unidad; el desarrollo en el feedback |
| 2 | Cilindro / Cylinder | 2E-CUE-09 | un campo |
| 3 | Pirámide / Pyramid | 2E-CUE-10 | un campo; la apotema con Pitágoras si hace falta |
| 4 | Cono y esfera / Cone and sphere | 2E-CUE-11 | un campo |
| 5 | Pitágoras en el espacio / Pythagoras in 3D | 2E-CUE-12 | un campo; diagonal de un ortoedro, altura de una pirámide o de un cono |

Reutiliza: `_comun/cuerpos.js` y `_comun/geometria2.js` (Pitágoras).

**`2e-volumenes`** «Volúmenes» / «Volume» · id 148 · ficha 44 · piezas 11

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Prisma / Prism | 2E-CUE-14 | un campo con unidad cúbica |
| 2 | Cilindro / Cylinder | 2E-CUE-15 | un campo |
| 3 | Pirámide y cono / Pyramid and cone | 2E-CUE-16 | un campo; la tercera parte del prisma o del cilindro |
| 4 | Esfera / Sphere | 2E-CUE-17 | un campo |
| 5 | Compuesto o hueco / Compound or hollow | 2E-CUE-18 | un campo; sumar o restar volúmenes |

Reutiliza: `_comun/cuerpos.js` (ficha 11).

**`2e-capacidad`** «Volumen y capacidad» / «Volume and capacity» · id 149 · ficha 45 · piezas 11

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Unidades / Units | 2E-CUE-13 | un campo; m³, dm³, cm³, L y mL |
| 2 | Problemas de capacidad / Capacity problems | 2E-CUE-19 | un campo con unidad; cuántos litros caben, cuánto tarda en llenarse |
| 3 | ¿Qué se mide? / What is being measured? | 2E-CUE-20 | elegir la magnitud y su unidad |
| 4 | ¿Es creíble? / Is it realistic? | 2E-CUE-21 | elegir la estimación creíble entre cuatro órdenes de magnitud distintos |

Reutiliza: `unidades` de 1.º; `_comun/cuerpos.js`.

**`2e-desarrollos-y-vistas`** «Desarrollos y vistas» / «Nets and views» · id 169 · ficha 65 · piezas 11

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Cuerpos de revolución / Solids of revolution | 2E-CUE-05 | elegir el cuerpo que engendra la figura al girar |
| 2 | ¿Cierra el desarrollo? / Does the net fold up? | 2E-CUE-06 | elegir el desarrollo que cierra (o el que no) entre cuatro |
| 3 | Vistas / Views | 2E-CUE-07 | elegir la planta, el alzado o el perfil |

Reutiliza: `_comun/cuerpos.js` (ficha 11).

**`2e-leelo-cue`** «Léelo en inglés» (2E-CUE-22) y **`2e-errores-cue`** «Caza el error» (2E-CUE-23) · ids 184 y 185 · una ficha para las dos.

### EST · Estadística / Statistics (unidad 29)

**`2e-poblacion-y-variables`** «Población, muestra y variables» / «Population, sample and variables» · id 150 · ficha 46 · piezas 12

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Población, muestra, individuo y variable / Population, sample, individual and variable | 2E-EST-01 | elegir entre cuatro |
| 2 | ¿Qué tipo de variable? / What type of variable? | 2E-EST-02 | tres botones: cualitativa, cuantitativa discreta, cuantitativa continua |
| 3 | Recogida y sesgo / Collecting data and bias | 2E-EST-03 | elegir el método o la muestra que no sesga |

Reutiliza: `_comun/estadistica.js` (ficha 12); el generador `estadistica` de `src/ejercicios/` solo leyendo (variables).

**`2e-frecuencias`** «Tablas de frecuencias» / «Frequency tables» · id 151 · ficha 47 · piezas 12

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Recuento / Tally | 2E-EST-04 | casillas de la tabla (absoluta, relativa o porcentaje), un hueco por ítem |
| 2 | Acumuladas / Cumulative frequency | 2E-EST-05 | un campo; «cuántos sacaron menos de un 7» |
| 3 | Intervalos y marca de clase / Class intervals and midpoint | 2E-EST-06 | un campo |
| 4 | La tabla con huecos / Fill the gaps | 2E-EST-07 | un hueco por ítem, deducido de las relaciones entre columnas |

Reutiliza: `_comun/estadistica.js` (ficha 12).

**`2e-graficos`** «Gráficos estadísticos» / «Statistical charts» · id 152 · ficha 48 · piezas 12

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Barras, polígono y sectores / Bar charts, line graphs and pie charts | 2E-EST-08 | un campo con el dato leído |
| 2 | El ángulo del sector / The angle of a sector | 2E-EST-09 | un campo en grados |
| 3 | Histograma / Histogram | 2E-EST-10 | un campo |
| 4 | ¿Qué gráfico? / Which chart? | 2E-EST-11 | elegir el adecuado; solo casos con una única elección defendible |
| 5 | Gráfico engañoso / Misleading chart | 2E-EST-12 | elegir qué lo hace engañoso |

Reutiliza: `_comun/estadistica.js` (ficha 12).

**`2e-centralizacion`** «Media, mediana y moda» / «Mean, median and mode» · id 153 · ficha 49 · piezas 12

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | Media / Mean | 2E-EST-13 | un campo; datos sueltos o tabla |
| 2 | Moda y mediana / Mode and median | 2E-EST-14 | un campo; número par e impar de datos |
| 3 | En una tabla / From a table | 2E-EST-15 | un campo, con las acumuladas |
| 4 | Cuartiles / Quartiles | 2E-EST-16 | un campo; el criterio de cálculo, el de las hojas de 2.º (si no hay, el de la ficha 12) |

Reutiliza: `_comun/estadistica.js`; el generador `estadistica` de `src/ejercicios/` solo leyendo, ampliado (mediana con número par de datos: la 04).

**`2e-analiza-los-datos`** «Analiza los datos» / «Analyse the data» · id 154 · ficha 50 · piezas 12

| Ej. | Título | Destreza | Interacción |
|---|---|---|---|
| 1 | El dato que falta / The missing value | 2E-EST-17 | un campo; o cómo cambia la media al añadir o quitar un dato |
| 2 | ¿Qué medida representa mejor? / Which average is best? | 2E-EST-18 | elegir; con un dato atípico claro |
| 3 | Con hoja de cálculo / With a spreadsheet | 2E-EST-19 | elegir la función (PROMEDIO, MEDIANA, MODA, CONTAR.SI) para una pregunta; el ítem enseña la hoja |
| 4 | Conclusiones / Conclusions | 2E-EST-20 | elegir la conclusión que se sigue de la tabla o del gráfico, también comparando dos grupos |

Reutiliza: `_comun/estadistica.js` (ficha 12).

**`2e-leelo-est`** «Léelo en inglés» (2E-EST-21) y **`2e-errores-est`** «Caza el error» (2E-EST-22) · ids 186 y 187 · una ficha para las dos.
<!-- /PLAN:EJERCICIOS -->

## 5. Cobertura del inventario

Cada id de `docs/inventario-2eso.tsv`, dónde se practica. «E» = esencial. Lo comprueba `plan.py` y, cuando exista,
`tests/practicas-2eso-cobertura.test.js` (ficha 07).

<!-- PLAN:COBERTURA -->
| id | E | Dónde se practica |
|---|---|---|
| 2E-ENT-01 | sí | 1.º: `jerarquia`, `parentesis` |
| 2E-ENT-02 | sí | 1.º: `venn`, `factorizaciones` |
| 2E-ENT-03 | sí | 1.º: `clasificador`, `reloj`, `baldosas` |
| 2E-ENT-04 | sí | `2e-combinadas-enteros` ej. 1 |
| 2E-ENT-05 | sí | 1.º: `dos-signos`, `signos-producto` |
| 2E-ENT-06 | sí | `2e-potencias` ej. 1 |
| 2E-ENT-07 | sí | `2e-potencias` ej. 2 |
| 2E-ENT-08 |  | `2e-potencias` ej. 3 |
| 2E-ENT-09 |  | `2e-potencias` ej. 4 |
| 2E-ENT-10 |  | `2e-exponente-negativo` ej. 1 |
| 2E-ENT-11 |  | `2e-exponente-negativo` ej. 2 |
| 2E-ENT-12 |  | `2e-exponente-negativo` ej. 3 |
| 2E-ENT-13 |  | `2e-notacion-cientifica` ej. 1 |
| 2E-ENT-14 |  | `2e-notacion-cientifica` ej. 2 |
| 2E-ENT-15 |  | `2e-notacion-cientifica` ej. 3 |
| 2E-ENT-16 |  | `2e-notacion-cientifica` ej. 4 |
| 2E-ENT-17 | sí | `2e-raices` ej. 1 |
| 2E-ENT-18 |  | `2e-raices` ej. 2 |
| 2E-ENT-19 |  | `2e-raices` ej. 3 |
| 2E-ENT-20 |  | `2e-raices` ej. 4 |
| 2E-ENT-21 | sí | `2e-combinadas-enteros` ej. 2 |
| 2E-ENT-22 |  | `2e-notacion-cientifica` ej. 5 |
| 2E-ENT-23 |  | `2e-combinadas-enteros` ej. 4 |
| 2E-ENT-24 |  | `2e-raices` ej. 5 |
| 2E-ENT-25 | sí | `2e-combinadas-enteros` ej. 3 |
| 2E-ENT-26 |  | `2e-leelo-ent` |
| 2E-ENT-27 |  | `2e-errores-ent` |
| 2E-FRD-01 |  | 1.º: `simplifica`, `equivalentes` |
| 2E-FRD-02 |  | `2e-recta-y-orden` ej. 1 |
| 2E-FRD-03 | sí | `2e-recta-y-orden` ej. 2 |
| 2E-FRD-04 | sí | `2e-recta-y-orden` ej. 3 |
| 2E-FRD-05 | sí | `2e-fracciones-signo` ej. 1 |
| 2E-FRD-06 | sí | `2e-fracciones-signo` ej. 2 |
| 2E-FRD-07 |  | `2e-combinadas-fracciones` ej. 1 |
| 2E-FRD-08 |  | `2e-combinadas-fracciones` ej. 2 |
| 2E-FRD-09 | sí | `2e-combinadas-fracciones` ej. 3 |
| 2E-FRD-10 | sí | `2e-combinadas-fracciones` ej. 4 |
| 2E-FRD-11 | sí | 1.º: `suma-resta-decimales`, `multiplica-divide-decimales` |
| 2E-FRD-12 |  | `2e-decimales` ej. 1 |
| 2E-FRD-13 | sí | `2e-decimales` ej. 2 |
| 2E-FRD-14 |  | `2e-decimales-periodicos` ej. 1 |
| 2E-FRD-15 |  | `2e-decimales-periodicos` ej. 2 |
| 2E-FRD-16 |  | 1.º: `fraccion-decimal` |
| 2E-FRD-17 |  | `2e-decimales-periodicos` ej. 3 |
| 2E-FRD-18 |  | `2e-recta-y-orden` ej. 4 |
| 2E-FRD-19 |  | `2e-decimales-periodicos` ej. 4 |
| 2E-FRD-20 |  | `2e-aproximacion` ej. 1 |
| 2E-FRD-21 |  | `2e-aproximacion` ej. 2 |
| 2E-FRD-22 |  | `2e-aproximacion` ej. 3 |
| 2E-FRD-23 |  | `2e-aproximacion` ej. 4 |
| 2E-FRD-24 |  | `2e-decimales` ej. 3 |
| 2E-FRD-25 |  | `2e-decimales` ej. 4 |
| 2E-FRD-26 |  | `2e-fracciones-signo` ej. 4 |
| 2E-FRD-27 | sí | `2e-problemas-fracciones` ej. 1 |
| 2E-FRD-28 | sí | `2e-problemas-fracciones` ej. 2 |
| 2E-FRD-29 | sí | `2e-problemas-fracciones` ej. 3 |
| 2E-FRD-30 |  | `2e-fracciones-signo` ej. 3 |
| 2E-FRD-31 |  | `2e-leelo-frd` |
| 2E-FRD-32 |  | `2e-errores-frd` |
| 2E-PRO-01 | sí | 1.º: `razones` |
| 2E-PRO-02 | sí | `2e-magnitudes` ej. 1 |
| 2E-PRO-03 | sí | `2e-magnitudes` ej. 2 |
| 2E-PRO-04 | sí | `2e-magnitudes` ej. 3 |
| 2E-PRO-05 | sí | `2e-proporcionalidad` ej. 1 |
| 2E-PRO-06 | sí | `2e-proporcionalidad` ej. 2 |
| 2E-PRO-07 |  | `2e-proporcionalidad` ej. 3 |
| 2E-PRO-08 |  | `2e-repartos-y-escalas` ej. 1 |
| 2E-PRO-09 |  | `2e-repartos-y-escalas` ej. 2 |
| 2E-PRO-10 |  | `2e-repartos-y-escalas` ej. 3 |
| 2E-PRO-11 |  | `2e-compras-y-facturas` ej. 1 |
| 2E-PRO-12 |  | `2e-repartos-y-escalas` ej. 4 |
| 2E-PRO-13 |  | `2e-porcentajes` ej. 1 |
| 2E-PRO-14 |  | `2e-porcentajes` ej. 2 |
| 2E-PRO-15 | sí | `2e-porcentajes` ej. 3 |
| 2E-PRO-16 | sí | `2e-porcentajes` ej. 4 |
| 2E-PRO-17 | sí | `2e-variaciones` ej. 1 |
| 2E-PRO-18 | sí | `2e-variaciones` ej. 2 |
| 2E-PRO-19 | sí | `2e-variaciones` ej. 3 |
| 2E-PRO-20 |  | `2e-variaciones` ej. 4 |
| 2E-PRO-21 |  | `2e-compras-y-facturas` ej. 2 |
| 2E-PRO-22 |  | `2e-compras-y-facturas` ej. 3 |
| 2E-PRO-23 |  | `2e-compras-y-facturas` ej. 4 |
| 2E-PRO-24 | sí | `2e-proporcionalidad` ej. 4 |
| 2E-PRO-25 |  | `2e-leelo-pro` |
| 2E-PRO-26 |  | `2e-errores-pro` |
| 2E-ALG-01 | sí | `2e-lenguaje-algebraico` ej. 1 |
| 2E-ALG-02 | sí | `2e-lenguaje-algebraico` ej. 2 |
| 2E-ALG-03 |  | `2e-lenguaje-algebraico` ej. 3 |
| 2E-ALG-04 |  | `2e-monomios` ej. 1 |
| 2E-ALG-05 |  | `2e-monomios` ej. 2 |
| 2E-ALG-06 |  | `2e-monomios` ej. 3 |
| 2E-ALG-07 |  | `2e-monomios` ej. 4 |
| 2E-ALG-08 |  | `2e-polinomios` ej. 1 |
| 2E-ALG-09 |  | `2e-polinomios` ej. 2 |
| 2E-ALG-10 |  | `2e-polinomios` ej. 3 |
| 2E-ALG-11 |  | `2e-polinomios` ej. 4 |
| 2E-ALG-12 |  | `2e-polinomios` ej. 5 |
| 2E-ALG-13 | sí | `2e-identidades-notables` ej. 1 |
| 2E-ALG-14 | sí | `2e-identidades-notables` ej. 2 |
| 2E-ALG-15 | sí | `2e-identidades-notables` ej. 3 |
| 2E-ALG-16 |  | 1.º: `es-solucion` |
| 2E-ALG-17 | sí | 1.º: `resuelve`, `transposicion` |
| 2E-ALG-18 | sí | `2e-ecuaciones` ej. 1 |
| 2E-ALG-19 | sí | `2e-ecuaciones` ej. 2 |
| 2E-ALG-20 |  | `2e-ecuaciones` ej. 3 |
| 2E-ALG-21 |  | `2e-ecuaciones` ej. 4 |
| 2E-ALG-22 | sí | `2e-problemas-ecuaciones` ej. 1 |
| 2E-ALG-23 | sí | `2e-problemas-ecuaciones` ej. 2 |
| 2E-ALG-24 | sí | `2e-problemas-ecuaciones` ej. 3 |
| 2E-ALG-25 | sí | `2e-segundo-grado` ej. 1 |
| 2E-ALG-26 | sí | `2e-segundo-grado` ej. 2 |
| 2E-ALG-27 | sí | `2e-segundo-grado` ej. 3 |
| 2E-ALG-28 | sí | `2e-segundo-grado` ej. 4 |
| 2E-ALG-29 |  | `2e-segundo-grado-problemas` ej. 1 |
| 2E-ALG-30 |  | `2e-segundo-grado-problemas` ej. 2 |
| 2E-ALG-31 |  | `2e-segundo-grado-problemas` ej. 3 |
| 2E-ALG-32 |  | `2e-lenguaje-algebraico` ej. 4 |
| 2E-ALG-33 |  | `2e-algoritmos-y-patrones` ej. 1 |
| 2E-ALG-34 |  | `2e-algoritmos-y-patrones` ej. 2 |
| 2E-ALG-35 |  | `2e-algoritmos-y-patrones` ej. 3 |
| 2E-ALG-36 |  | `2e-problemas-ecuaciones` ej. 4 |
| 2E-ALG-37 |  | `2e-algoritmos-y-patrones` ej. 4 |
| 2E-ALG-38 |  | `2e-leelo-alg` |
| 2E-ALG-39 |  | `2e-errores-alg` |
| 2E-SIS-01 | sí | `2e-dos-incognitas` ej. 1 |
| 2E-SIS-02 | sí | `2e-dos-incognitas` ej. 2 |
| 2E-SIS-03 | sí | `2e-dos-incognitas` ej. 3 |
| 2E-SIS-04 | sí | `2e-metodos-sistemas` ej. 1 |
| 2E-SIS-05 | sí | `2e-metodos-sistemas` ej. 2 |
| 2E-SIS-06 | sí | `2e-metodos-sistemas` ej. 3 |
| 2E-SIS-07 | sí | `2e-metodos-sistemas` ej. 4 |
| 2E-SIS-08 |  | `2e-metodos-sistemas` ej. 5 |
| 2E-SIS-09 | sí | `2e-sistema-grafico` ej. 1 |
| 2E-SIS-10 | sí | `2e-sistema-grafico` ej. 2 |
| 2E-SIS-11 |  | `2e-sistema-grafico` ej. 3 |
| 2E-SIS-12 | sí | `2e-problemas-sistemas` ej. 1 |
| 2E-SIS-13 | sí | `2e-problemas-sistemas` ej. 2 |
| 2E-SIS-14 |  | `2e-problemas-sistemas` ej. 3 |
| 2E-SIS-15 |  | `2e-leelo-sis` |
| 2E-SIS-16 |  | `2e-errores-sis` |
| 2E-FUN-01 | sí | `2e-coordenadas` ej. 1 |
| 2E-FUN-02 | sí | `2e-coordenadas` ej. 2 |
| 2E-FUN-03 | sí | `2e-coordenadas` ej. 3 |
| 2E-FUN-04 | sí | `2e-lee-la-grafica` ej. 1 |
| 2E-FUN-05 |  | `2e-lee-la-grafica` ej. 2 |
| 2E-FUN-06 | sí | `2e-lee-la-grafica` ej. 3 |
| 2E-FUN-07 | sí | `2e-crecimiento` ej. 1 |
| 2E-FUN-08 | sí | `2e-crecimiento` ej. 2 |
| 2E-FUN-09 |  | `2e-lee-la-grafica` ej. 4 |
| 2E-FUN-10 | sí | `2e-crecimiento` ej. 3 |
| 2E-FUN-11 | sí | `2e-crecimiento` ej. 4 |
| 2E-FUN-12 | sí | `2e-coordenadas` ej. 4 |
| 2E-FUN-13 | sí | `2e-funcion-lineal` ej. 1 |
| 2E-FUN-14 | sí | `2e-funcion-lineal` ej. 2 |
| 2E-FUN-15 | sí | `2e-funcion-lineal` ej. 3 |
| 2E-FUN-16 |  | `2e-rectas-y-modelos` ej. 1 |
| 2E-FUN-17 | sí | `2e-funcion-lineal` ej. 4 |
| 2E-FUN-18 | sí | `2e-rectas-y-modelos` ej. 2 |
| 2E-FUN-19 |  | `2e-parabolas` ej. 1 |
| 2E-FUN-20 |  | `2e-parabolas` ej. 2 |
| 2E-FUN-21 |  | `2e-parabolas` ej. 3 |
| 2E-FUN-22 |  | `2e-parabolas` ej. 4 |
| 2E-FUN-23 |  | `2e-rectas-y-modelos` ej. 3 |
| 2E-FUN-24 |  | `2e-leelo-fun` |
| 2E-FUN-25 |  | `2e-errores-fun` |
| 2E-GEO-01 | sí | 1.º: `clasifica-angulo` |
| 2E-GEO-02 |  | 1.º: `angulo-que-falta` |
| 2E-GEO-03 |  | `2e-angulos-y-triangulos` ej. 1 |
| 2E-GEO-04 |  | 1.º: `nombre-mas-preciso`, `nombra-poligono` |
| 2E-GEO-05 |  | `2e-angulos-y-triangulos` ej. 2 |
| 2E-GEO-06 |  | `2e-angulos-y-triangulos` ej. 3 |
| 2E-GEO-07 | sí | `2e-pitagoras` ej. 1 |
| 2E-GEO-08 | sí | `2e-pitagoras` ej. 2 |
| 2E-GEO-09 | sí | `2e-pitagoras` ej. 3 |
| 2E-GEO-10 | sí | `2e-pitagoras` ej. 4 |
| 2E-GEO-11 | sí | `2e-areas` ej. 1 |
| 2E-GEO-12 | sí | `2e-areas` ej. 2 |
| 2E-GEO-13 | sí | `2e-areas` ej. 3 |
| 2E-GEO-14 | sí | `2e-areas` ej. 4 |
| 2E-GEO-15 |  | `2e-medir-y-localizar` ej. 1 |
| 2E-GEO-16 |  | `2e-medir-y-localizar` ej. 2 |
| 2E-GEO-17 |  | `2e-medir-y-localizar` ej. 3 |
| 2E-GEO-18 |  | `2e-medir-y-localizar` ej. 4 |
| 2E-GEO-19 | sí | `2e-semejanza` ej. 1 |
| 2E-GEO-20 | sí | `2e-semejanza` ej. 2 |
| 2E-GEO-21 | sí | `2e-semejanza` ej. 3 |
| 2E-GEO-22 | sí | `2e-semejanza` ej. 4 |
| 2E-GEO-23 |  | `2e-semejanza` ej. 5 |
| 2E-GEO-24 |  | `2e-movimientos` ej. 1 |
| 2E-GEO-25 |  | `2e-movimientos` ej. 2 |
| 2E-GEO-26 |  | `2e-movimientos` ej. 3 |
| 2E-GEO-27 |  | `2e-movimientos` ej. 4 |
| 2E-GEO-28 |  | `2e-movimientos` ej. 5 |
| 2E-GEO-29 |  | `2e-medir-y-localizar` ej. 5 |
| 2E-GEO-30 |  | `2e-leelo-geo` |
| 2E-GEO-31 |  | `2e-errores-geo` |
| 2E-CUE-01 | sí | `2e-poliedros` ej. 1 |
| 2E-CUE-02 | sí | `2e-poliedros` ej. 2 |
| 2E-CUE-03 |  | `2e-poliedros` ej. 3 |
| 2E-CUE-04 |  | `2e-poliedros` ej. 4 |
| 2E-CUE-05 |  | `2e-desarrollos-y-vistas` ej. 1 |
| 2E-CUE-06 |  | `2e-desarrollos-y-vistas` ej. 2 |
| 2E-CUE-07 |  | `2e-desarrollos-y-vistas` ej. 3 |
| 2E-CUE-08 | sí | `2e-areas-cuerpos` ej. 1 |
| 2E-CUE-09 | sí | `2e-areas-cuerpos` ej. 2 |
| 2E-CUE-10 |  | `2e-areas-cuerpos` ej. 3 |
| 2E-CUE-11 |  | `2e-areas-cuerpos` ej. 4 |
| 2E-CUE-12 |  | `2e-areas-cuerpos` ej. 5 |
| 2E-CUE-13 |  | `2e-capacidad` ej. 1 |
| 2E-CUE-14 | sí | `2e-volumenes` ej. 1 |
| 2E-CUE-15 | sí | `2e-volumenes` ej. 2 |
| 2E-CUE-16 |  | `2e-volumenes` ej. 3 |
| 2E-CUE-17 |  | `2e-volumenes` ej. 4 |
| 2E-CUE-18 |  | `2e-volumenes` ej. 5 |
| 2E-CUE-19 | sí | `2e-capacidad` ej. 2 |
| 2E-CUE-20 |  | `2e-capacidad` ej. 3 |
| 2E-CUE-21 |  | `2e-capacidad` ej. 4 |
| 2E-CUE-22 |  | `2e-leelo-cue` |
| 2E-CUE-23 |  | `2e-errores-cue` |
| 2E-EST-01 |  | `2e-poblacion-y-variables` ej. 1 |
| 2E-EST-02 | sí | `2e-poblacion-y-variables` ej. 2 |
| 2E-EST-03 |  | `2e-poblacion-y-variables` ej. 3 |
| 2E-EST-04 | sí | `2e-frecuencias` ej. 1 |
| 2E-EST-05 | sí | `2e-frecuencias` ej. 2 |
| 2E-EST-06 |  | `2e-frecuencias` ej. 3 |
| 2E-EST-07 |  | `2e-frecuencias` ej. 4 |
| 2E-EST-08 | sí | `2e-graficos` ej. 1 |
| 2E-EST-09 |  | `2e-graficos` ej. 2 |
| 2E-EST-10 | sí | `2e-graficos` ej. 3 |
| 2E-EST-11 | sí | `2e-graficos` ej. 4 |
| 2E-EST-12 |  | `2e-graficos` ej. 5 |
| 2E-EST-13 | sí | `2e-centralizacion` ej. 1 |
| 2E-EST-14 |  | `2e-centralizacion` ej. 2 |
| 2E-EST-15 |  | `2e-centralizacion` ej. 3 |
| 2E-EST-16 |  | `2e-centralizacion` ej. 4 |
| 2E-EST-17 |  | `2e-analiza-los-datos` ej. 1 |
| 2E-EST-18 |  | `2e-analiza-los-datos` ej. 2 |
| 2E-EST-19 |  | `2e-analiza-los-datos` ej. 3 |
| 2E-EST-20 | sí | `2e-analiza-los-datos` ej. 4 |
| 2E-EST-21 |  | `2e-leelo-est` |
| 2E-EST-22 |  | `2e-errores-est` |
<!-- /PLAN:COBERTURA -->

## 6. Orden de las fichas

| Fichas | Qué | Espera | Banda |
|---|---|---|---|
| 06 | Bloque B del curso: el panel y el informe por vista | 03 | ALTO |
| 07 | Base: catálogo, destrezas, esqueletos y test de cobertura | 01, 03, 05 | MEDIO |
| 08-12 | Piezas comunes: `polinomios.js`, `graficas.js`, `geometria2.js`, `cuerpos.js`, `estadistica.js` | 05 | ALTO |
| 13-50 | Prácticas con contenidos esenciales | 07 y su pieza | MEDIO |
| 51-65 | Prácticas sin contenidos esenciales | 07 y su pieza | MEDIO |
| 66-74 | «Léelo en inglés» y «Caza el error» de cada tema | las prácticas de su tema | MEDIO |
| 75-83 | Revisión de cada tema | su Léelo y Caza el error | ALTO |
| 84 | Publicar en el catálogo las revisadas | las nueve revisiones | MEDIO |
| 85 | Activar 2.º (septiembre de 2027) | 06, 84, firma F1, reglas publicadas | ALTO, con Juan Luis |
| 86 | Temporización: semanas, fechas y plantilla de tareas | 84 y la temporización de Juan Luis | MEDIO |

Con dos sesiones a la vez (el tope del lanzador para P2E), lo primero que se abre es la 06 o la 07 y las piezas; en
cuanto la 07 esté LISTA, las prácticas de ENT, FRD y PRO (no esperan pieza).

## 7. Preguntas abiertas (no bloquean)

- **Fracción generatriz** (`2E-FRD-17`, ejercicio 3 de `2e-decimales-periodicos`) y **cuartiles** (`2E-EST-16`,
  ejercicio 4 de `2e-centralizacion`): las dos preguntas de la 01. Se hacen; si el departamento no las da, el ejercicio
  se oculta (`ocultos` en el catálogo), sin borrar nada.
- **π**: como en 1.º (`geometria.js`) salvo que las hojas de 2.º del reparto SEG usen otra cosa; lo comprueba la revisión
  de GEO y de CUE.
