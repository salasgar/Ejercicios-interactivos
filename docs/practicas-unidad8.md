# Prácticas interactivas de la unidad 8 (`practicas/`)

Empezado el 2026-12-08 por la tarea 257 del reparto PU2 (`reparto-practicas-u2/`), que deja la base de la unidad 8:
el catálogo, la portada, los esqueletos, la pieza común `geometria.js` y la tabla de destrezas (§7). Los apartados 1-6 y
8 los escriben las tareas de publicación (271-276), al revisar cada paquete, con el mismo espíritu que
[practicas-unidad7.md](practicas-unidad7.md). La base común, el panel, los dos sistemas de códigos y los varios profesores
son los de la unidad 2: están en [practicas-unidad2.md](practicas-unidad2.md), y aquí solo se cuenta lo que cambia.

Son trece mini-aplicaciones para 1.º ESO bilingüe sobre la unidad 8, **Geometría** (ids 103-115 del catálogo, tareas
258-270 de PU2; la portada las enseña por paquetes desde el lunes 26-4-2027), con una pieza común nueva en
`practicas/_comun/`:

- `geometria.js`: **toda figura de la app es un SVG generado desde los números del ítem**, con las mismas figuras, los
  mismos parámetros y las mismas comprobaciones que `figuras_u8.py` en el papel (el contrato es
  `8. Geometry/figuras/LISTA-DE-FIGURAS.md`, de la tarea 04 del reparto de la U8). Dos capas que no se mezclan: los datos
  (enteros y `Fraccion`), con los que se comprueba y se compara todo, y el dibujo (coma flotante), que solo sirve para
  pintar. Cada figura valida sus datos (lanza si no existe o si lo rotulado no coincide con lo dibujado), va a escala
  (los ángulos a ±1°), lleva su texto alternativo, que describe lo que se ve y nunca la respuesta, y se lee a 375 px.
  Trae además las comprobaciones exactas (el triángulo que existe, Pitágoras, **las ternas del acta**, la raíz exacta),
  la clasificación (**inclusiva** en los cuadriláteros, con el nombre más preciso; **exclusiva** en los triángulos por
  sus lados), los movimientos en cuadrícula con enteros y el tipo de movimiento por la orientación, **los ejes de
  simetría calculados** (polígonos, regulares, letras de palo), **los errores típicos** (de donde salen los
  distractores, cada uno con `null` cuando no sirve), la huella FNV-1a del caso normalizado por valor y por figura, y
  **el banco de contextos con la cota del acta**. La API está en su cabecera y en la ENTREGA de la tarea 257.

**Publicadas** (a 2026-12-31): **las trece**. `clasifica-angulo`, `angulo-que-falta`, `unidades-superficie`, `perimetro-o-area` y `leelo8` (la 295); `hipotenusa-o-cateto`, `pitagoras-figura`, `nombra-poligono`, `nombre-mas-preciso` y `errores8` (la 296); `elementos-circunferencia`, `que-movimiento` y `cuenta-ejes` (la 297, que cierra la cadena 295-297: revisadas enteras otra vez, cotejadas con todo el papel y con arreglos pequeños en su propio commit; `salidas/297-publicar-u8-paquetes-5-6/ENTREGA.md`, con la tabla de las seis tareas semanales para la 277)
(paquetes 1 y 2 y la de toda la unidad), por la tarea 295: revisadas otra vez enteras (barridos de 20 000 ítems por ejercicio,
clics a 375 y 1200 px en los dos idiomas, capturas miradas) y cotejadas con **todo** el papel de la U8 (hojas 1-6, exámenes 1-6 con
sus cuestionarios y versiones, finales A y B), con las listas de reserva completadas en cada una; arreglos pequeños en su propio
commit (`salidas/295-publicar-u8-paquetes-1-2/ENTREGA.md`). Las de los paquetes 3-6, con el mismo método, el 30 y el 31-12 (tareas 296 y 297).

Historia hasta el 23-12. La tarea 271 revisó el paquete 1 (`clasifica-angulo`, `angulo-que-falta` y `leelo8`)
y reabrió las tres (`reparto-practicas-u2/hechos/reabiertas/258--…`, `259--…` y `270--…`; cerradas el 10-12, falta volver a
revisarlas y publicarlas). La tarea 272 revisó el paquete 2 (`unidades-superficie` y `perimetro-o-area`) y reabrió las dos
(`…/260--s-20261214T120024-95ef1add-revision.md` y `261--…`): sacaban casos del papel y les faltaba una lista de reserva que
ya está calculada en `hechos/notas/`; cerraron el 14-12, falta volver a revisarlas. La tarea 273 revisó el paquete 3
(`hipotenusa-o-cateto`, `pitagoras-figura` y `errores8`) y reabrió las tres (`…/262--s-20261215T232705-a4e03ac0-revision.md`,
`263--…` y `269--…`): `errores8` no filtra por fecha en la app y su figura de Pitágoras contradice el enunciado; en las tres, la
reserva de Pitágoras espera a que Juan Luis decida qué es «el mismo caso» (`hechos/notas/s-20261215T232705-a4e03ac0-cotejo-pitagoras-u8.md`).
La tarea 274 revisó el paquete 4 (`nombra-poligono` y `nombre-mas-preciso`) y reabrió las dos
(`…/264--s-20261215T235652-92b712f4-revision.md` y `265--…`): «a octagon» y un feedback sin artículo en la primera; en la segunda,
un feedback falso del romboide, formas del papel en las figuras (la lista de reserva ya está calculada en
`hechos/notas/s-20261215T235652-92b712f4-cotejo-u8-paquete4.md`), el ejemplo de la introducción y «Paralelogramo» partido a 375 px.
La tarea 275 revisó el paquete 5 (`elementos-circunferencia` y `que-movimiento`) y reabrió las dos
(`…/266--s-20261221T075248-a86a86ed-revision.md` y `267--…`): en la primera, el arco del ej. 3 se elige leyendo los botones, casos
del examen 5 en el ej. 1, el radio y el diámetro por encima del 10 % y dos palabras partidas a 375 px; en la segunda, giros que no son
alrededor de un vértice de F, medidas falsas y «·» de separador en la explicación del ej. 2 y «le falta o le sobra un cuadro» falso;
las dos listas de reserva ya están calculadas en `hechos/notas/s-20261221T075248-a86a86ed-cotejo-u8-paquete5.md`.
La tarea 276 (2026-12-23) revisó el paquete 6 (`cuenta-ejes`) y lo reabrió (`…/268--s-20261223T220326-e3cb1407-revision.md`): saca
casos de la hoja 6 y del examen 6 (la lista de reserva ya está calculada y probada en
`hechos/notas/s-20261223T220326-e3cb1407-cotejo-u8-paquete6.md`) y el ejemplo de su introducción es un caso del examen 6.
**A 2026-12-23 no hay ninguna práctica de la U8 publicada.** Las reabiertas de los paquetes 1 a 5 ya han cerrado otra vez (las doce,
entre el 10 y el 21-12), y el 23-12 la tarea 286 (revisión de la app, línea F) revisó once de ellas (todas menos `leelo8`) y cambió ocho; ninguna ficha de
publicación las vuelve a revisar: falta la tarea de publicación de lo re-cerrado que proponen la 273, la 274, la 275 y la 276.

**Cierre (2026-12-31, tarea 297)**: las trece prácticas de la U8 están publicadas (`disponible: true`); la cadena 295-297 era esa tarea
de publicación de lo re-cerrado. Lo que queda es montar las seis tareas semanales en el panel con Juan Luis delante (tarea 277), con la tabla de
las seis de `reparto-practicas-u2/salidas/297-publicar-u8-paquetes-5-6/ENTREGA.md`. La portada sigue sin enseñar la U8 hasta el lun 26-4-2027.

## 1. Qué ve el alumno

Lo mismo que en la unidad 2 (§1 de [practicas-unidad2.md](practicas-unidad2.md)): código, 10 puntos por ejercicio con 5
vidas, el idioma de cada ítem sorteado, el feedback con los números del ítem, el botón «No lo sé» y la tarea de la semana.
Lo propio de la unidad 8 (apartados 1-3, 5, 6 y 8 escritos por la tarea 271 el 2026-12-10, al revisar el paquete 1):

1. **La portada enseña la unidad 8 desde el lunes 26-4-2027** (`desde` de la unidad 8 en `UNIDADES`, `catalogo.js`), con
   una sola «UD 8. Geometría» hacia fuera (los bloques A y B solo existen por dentro). Las prácticas salen por **paquetes**
   (`BLOQUES` en `practicas/portada.js`): paquete 1 (`clasifica-angulo`, `angulo-que-falta`), 2 (`unidades-superficie`,
   `perimetro-o-area`), 3 (`hipotenusa-o-cateto`, `pitagoras-figura`), 4 (`nombra-poligono`, `nombre-mas-preciso`), 5
   (`elementos-circunferencia`, `que-movimiento`), 6 (`cuenta-ejes`) y «Para toda la unidad» (`errores8`, `leelo8`).
   `leelo8` filtra su vocabulario por fecha (`PAQUETES_DESDE`): el 26-4 solo saca lo del paquete 1.
2. **Casi todos los ítems llevan una figura**, generada desde los números del ítem por `geometria.js` (nunca una imagen
   fija): sale girada o reflejada, a escala, con todo lo que nombra el enunciado rotulado y **sin que lo que se pregunta se
   pueda medir** en ella. Se clasifica por las marcas (el cuadradito del recto, las flechas de las paralelas), nunca por la
   posición.
3. **Una medida tiene muchas escrituras y todas son la misma respuesta** (`2 m²` y `20 000 cm²`; `90°` y «recto»), pero
   `12 cm` y `12 cm²` son dos opciones distintas. Los grados se teclean como `55`, `55°` o `55º`.
4. **La notación del acta de la unidad** (punto o): el ángulo con gorro en los dos idiomas (`Â`, `AB̂C`; nunca `∠`),
   grados pegados al número, `·` para multiplicar, la unidad detrás del resultado y al cuadrado en el área, `π ≈ 3,14`
   dicho en el enunciado, coma decimal en español y punto en inglés, espacio fino desde las cinco cifras. Inglés británico:
   *trapezium* (nunca *trapezoid*), *centre*, *metre*, *anticlockwise*.
5. **Realismo**: cada contexto con su cota del acta (habitación de 2 a 8 m, valla de 3 a 40 € el metro…); ángulos enteros
   de 5° a 175°, a 5° o más de 90° y de 180° salvo que sean justo 90° o 180°.

## 2. Cómo lee el profesor los resultados

Igual que en las unidades 2-7 (§2 de [practicas-unidad2.md](practicas-unidad2.md)): el panel `practicas/profesor.html`, la
nube del espacio de cada profesor y la vista «Fallos» con «qué falla más». **Cada fallo lleva el id de un error típico** en
el campo `error` (`api.responder({ error })`): los de la unidad, en `ERRORES_TIPICOS` de `geometria.js` (restar de 360° en el
triángulo, dar al opuesto el valor del contiguo, confundir complementario y suplementario, perímetro por área, de 10 en 10 en
la superficie, sumar sin elevar en Pitágoras, juzgar por la posición…), cada uno con su nombre `{ es, en }`; y los propios de
una práctica, en su `logica.js` (`ERRORES_LEELO` de `leelo8`, `errorDe` de `clasifica-angulo`). Como en las unidades 3-7, el
panel no traduce todavía los ids propios a su nombre. Desde la tarea 279 se guarda además el tiempo activo de cada ejercicio
(`informe-actividad.mjs --tiempos`).

## 3. La base común de la unidad 8

Un módulo nuevo en `practicas/_comun/` (tarea 257), puro salvo el SVG que devuelve: **`geometria.js`** (descrito arriba). La
API completa está en su cabecera y en la ENTREGA de la tarea 257 (`reparto-practicas-u2/salidas/257-base-unidad8/ENTREGA.md`);
lo esencial:

| Qué | Cómo |
|---|---|
| Las figuras | `angulo`, `angulosQueSeCortan`, `paralelasYSecante`, `trianguloAngulos`, `circulo`, `rectangulo`, `poligono`, `cuadricula`…: SVG desde los datos, con `aria-label` en el idioma del ítem que no da la respuesta; lanzan `ErrorGeometria` si la figura no existe o lo rotulado no cuadra |
| Lo exacto | `exacto`, `sumanAngulos`, `anguloValido`, `claseAngulo`, el triángulo que existe, Pitágoras y las ternas del acta, con enteros y `Fraccion` |
| Las medidas | `Cantidad` y `mismoValor` de `proporcion.js` (por valor y por dimensión) |
| Los errores típicos | `ERRORES_TIPICOS` (§2) y `distractores(candidatos, correcta, { validas })` (sin dos que valgan lo mismo ni ninguna verdadera por inclusión) |
| Lo que nunca es error | `NO_ES_ERROR` (*right triangle* / *right-angled triangle*, octógono / octágono…) |
| Los contextos | `CONTEXTOS`, cada uno con su cota del acta, `generarDatos`, `dentroDeCota`; `NOMBRES` inventados |
| Los casos reservados | `huellaCaso(tipo, datos)`: la FNV-1a del caso **normalizado por valor y por figura** (el mismo triángulo girado o reflejado, el rectángulo de 6 por 4 y el de 4 por 6), para apartar los casos de examen sin escribirlos |

Lo aprendido en la revisión del paquete 1 (tarea 271):

- **Las figuras solo se revisan mirándolas.** Los tests de las tres prácticas pasaban y ninguna se había abierto en el
  navegador: `angulo-que-falta` no enlazaba su `estilos.css` (el «°» salía suelto bajo el campo) y en el ej. 3 de
  `clasifica-angulo` los rótulos de medida encogían con la figura hasta unos 7 px. Captura a 375 px de cada ejercicio.
- **En inglés, *right* es «recto»**: «The answer is right», «81° is not right» o «the shape that fits is the right one»
  se leen como «correcto». Con las clases de ángulo, el sustantivo y el artículo: «a right angle», «a full turn».
- **La inclusión también vale para el vocabulario**: *angle* frente a *right angle*, *line segment* frente a *diameter*,
  *ray* frente a *arm* son dos respuestas defendibles en «¿qué significa…?».
- «El mismo caso» en geometría es también **la misma figura sin valor que hay que clasificar** (el 40° de la hoja 1 que se
  mide y se clasifica es el mismo caso que el ej. 2 de `clasifica-angulo`), y la misma frase de definición con la misma palabra
  que falta, aunque cambie la redacción.

Lo aprendido en la revisión del paquete 2 (tarea 272, 2026-12-14):

- **Una práctica escrita antes que su hoja y su examen sale con la reserva vacía**, y sus contextos (habitación, campo de
  fútbol, baldosa) son justo los del papel: sin reserva, uno de cada siete rectángulos de `perimetro-o-area` era de las hojas
  1-2, de los exámenes 1-2 o del final A. La publicación calcula la lista (con las funciones de la propia práctica) y la prueba
  contra ella; la pega la reabierta. Si un test exige que la lista esté vacía, hay que cambiarlo.
- **La misma igualdad al revés es el mismo caso**: «2 m² = … cm²» y «20 000 cm² = … m²» (el ejemplo del acta) dicen lo mismo; las
  huellas de `unidades-superficie` apartan las dos direcciones y, en «¿Cuál es mayor?», la pareja con cada error típico.
- **En inglés, los millares también con espacio fino** («10 000»): «10,000» se lee como un decimal en español.
- **El error con nombre tiene que ser el del alumno**: en una pregunta de tres signos, el error que lleva a «=» no explica a
  quien elige el signo contrario.
- **Regla 10 (una sola pregunta por respuesta, 11-12-2026)**: «calcula el perímetro y el área» en un mismo ítem son dos
  preguntas; cada ítem pide una de las dos.

Lo aprendido en la revisión del paquete 3 (tarea 273, 2026-12-16):

- **La base llama `generar(rng, sesion)`**: un generador con un segundo parámetro `fecha = hoy()` recibe el objeto `sesion`, y
  `paqueteHoy` lo compara como texto («[object Object]» va detrás de «2027-…»): paquete 6 siempre. Los tests que llaman al
  generador con la fecha no lo ven; hay que probarlo como lo llama la base (`declaracionDe`) y en el navegador con el reloj fijado.
  `leelo8` lo hace bien (`sesion.fecha ?? hoy()`).
- **En un contexto, cada lado de la figura va por su papel, no por su tamaño**: el poste en vertical aunque sea el cateto menor, la
  rampa con su altura en vertical. `LADOS_FIGURA` de `hipotenusa-o-cateto` es el modelo.
- **En Pitágoras, el papel ya usa casi todas las ternas del acta** (52 de 54 entre hojas, exámenes y finales): la reserva de la regla
  11 tal cual deja las prácticas sin ejercicios. Lo decide Juan Luis (nota del cotejo, arriba).

Lo aprendido en la revisión del paquete 4 (tarea 274, 2026-12-16):

- **Cuando la respuesta es un nombre y la figura no lleva medidas, el caso es la forma**: dos figuras semejantes, giradas o
  reflejadas, son la misma para el alumno, y se comparan por semejanza (razón de lados y ángulo). **Lo que no tiene ningún dato
  libre no es un caso, es el contenido**: el polígono regular de n lados, el cuadrado, «¿cuántos lados tiene un heptágono?» y las
  definiciones. Apartarlos vaciaría la práctica; el propio papel los repite entre la hoja y el examen. Método y recuentos en la nota
  del cotejo del paquete 4. Con Pitágoras no vale: allí los números se ven.
- **Un caso «por clase» es demasiado grueso**: apartar la pareja (n, tipo) de cada polígono del papel dejaba el ej. 1 de
  `nombra-poligono` sin pentágonos ni hexágonos y el triángulo regular en el 12,5 % de los ítems.
- **Los ejemplos fijos de las introducciones también se cotejan**: el rombo del ejemplo de `nombre-mas-preciso` era la forma del de
  la hoja 4.
- **«a» o «an» delante del nombre en inglés** («an octagon»): cualquier frase que ponga un artículo delante de un nombre calculado
  tiene que elegirlo (como `nombreArt`), y un test lo vigila en todo el feedback.
- **Una palabra larga en una rejilla de 2 × 2 a 375 px** («Paralelogramo», «Parallelogram») se parte a mitad de palabra por el
  `overflow-wrap: anywhere` de la base: la captura a 375 px de cada ejercicio es la que lo ve.

Lo aprendido en la revisión del paquete 5 (tarea 275, 2026-12-21):

- **En los movimientos, el caso es la pareja F y F′** normalizada a la vez (los ocho giros y simetrías de la cuadrícula y la
  traslación): la misma figura con el mismo movimiento. Cuentan también las parejas de un friso cuando el papel pregunta qué
  movimiento lleva un motivo a otro. Las claves de una práctica se pueden **recorrer todas** (no solo una muestra) si se repite su
  fórmula y se comprueba contra miles de ítems reales. Método en la nota del cotejo del paquete 5.
- **En la circunferencia, el radio, el diámetro y el centro no tienen dato libre** (son el contenido); la cuerda (su distancia al
  centro) y el arco (su amplitud) sí.
- **Una etiqueta no puede decir la respuesta**: «arco DE» entre «OA», «BC» y «FG» contesta «¿cuál es un arco?».
- **`caja()` de una figura ya colocada** da su esquina, no su tamaño: las medidas de una explicación se sacan de la figura normalizada.
- **El giro, alrededor de un vértice de la figura** (acta, punto i): con el centro dentro de F, F y F′ se montan y los rótulos se pisan.
- **Las frases que dicen cómo es un distractor se comprueban con el barrido**: «le falta o le sobra un cuadro» era cierto en uno de
  cada tres ítems.

Lo aprendido en la revisión del paquete 6 (tarea 276, 2026-12-23):

- **Sin medidas en la figura, el caso es la forma**: dos polígonos semejantes (girados, reflejados o a otra escala) son el mismo caso;
  el rectángulo 6 × 3 de la práctica y uno 2:1 del papel también. Se comparan vértice a vértice con una semejanza del plano.
- **Y con la misma pregunta**: «¿cuántos ejes?» se coteja con contar o dibujar los ejes; «¿es un eje?», con «Which line is a line of
  symmetry?» (la figura y una de sus rectas candidatas). Sin mirar la pregunta, casi cualquier rectángulo o triángulo está en algún
  problema de área del papel, y apartarlos no tendría sentido. El cuadrado, el equilátero, los regulares, el círculo y las letras de
  palo no tienen dato libre: son el contenido.
- **El ejemplo de la introducción, otra vez**: el rectángulo 2:1 con su eje vertical era el caso del examen 6 con su respuesta (ya
  pasó en el paquete 4).
- **Opciones numéricas ordenadas**: con distractores n − 1, 0 y 1, la buena cae casi siempre en la segunda posición (43 % en
  `cuenta-ejes`); el barrido cuenta la posición de la buena.

Tests: `tests/practicas-geometria.test.js` (la base de la unidad) y dos por práctica (lógica y «No lo sé»).

## 4. El contrato de una práctica

El de siempre ([practicas-unidad2.md](practicas-unidad2.md)). Lo nuevo: ninguna práctica dibuja por su cuenta; toda
figura sale de `geometria.js`.

## 5. Cómo se añade una práctica

Como en la unidad 2 (§5 de [practicas-unidad2.md](practicas-unidad2.md)): copiar `practicas/plantilla/`, fila en
`catalogo.js` con `unidad: 8` y `disponible: false`, `logica.js` y su test antes que la interfaz, la línea de `DESTREZAS` en
`registro.js` y la fila de §7 en el mismo commit (lo exige `tests/practicas-registro.test.js`), su `slug` en un bloque de
`BLOQUES`, **el `<link>` a su `estilos.css` en `index.html`** si lo tiene y, al publicarla, `disponible: true`. Lo propio de la
unidad 8:

1. Toda figura, de `geometria.js` con los datos del ítem; lo que se comprueba, con enteros y `Fraccion` (**nunca coma
   flotante, `Math.sqrt`, `toFixed` ni `eval`**); la coma flotante, solo para dibujar. Cada resultado, comprobado en el test
   por un segundo camino.
2. **Cada distractor, de un error típico** de `ERRORES_TIPICOS` (o uno propio con su nombre `{ es, en }`), y el mismo id en
   `api.responder({ error })`. Ninguna opción que valga lo mismo que otra por valor y dimensión, **ninguna enfrentada a la
   clase que la contiene** (un cuadrado y «rectángulo»; *angle* y *right angle*) ni ninguna pareja válida de `NO_ES_ERROR`.
3. Las reglas de contenido de la unidad 8 (en cada ficha 257-278 y, por encima, el acta de la unidad, firma F0 del 7-12,
   `8. Geometry/inventario-unidad8-revision.md`): cada ejercicio respeta la `sesion` de sus destrezas (ningún área ni unidad
   de superficie antes de la sesión 5, ningún Pitágoras antes de la 8), solo las ternas del acta y raíces exactas, y cada
   contexto con su cota, que el test comprueba.
4. **Los casos fijos no copian las hojas ni los exámenes** de la unidad, por valor y por figura: los de las hojas, en claro;
   los de los exámenes semanales y de los finales, por `huellaCaso`, calculada fuera del repositorio. Si la clave de la reserva
   no distingue una frase o una figura concreta, no sirve.
5. Probarla en el navegador **pulsando cada botón con un clic**, a 375 px y en ancho, en los dos idiomas, mirando cada
   figura y leyendo el feedback de un acierto y el de un fallo.

## 6. Las trece prácticas

Una fila por práctica, en el orden de los paquetes de la portada. Los ejercicios y las cotas de cada una están en su ENTREGA
(`reparto-practicas-u2/salidas/NN-<slug>/`) y los escribe aquí la tarea que la publique (271-276).

| id | Práctica | Ejercicios | Paquete | Estado (31-12-2026) |
|---|---|---|---|---|
| 103 | `clasifica-angulo` | 3: por su medida, en la figura, ¿cuál es…? | 1 | **publicada** el 30-12 por la 295 (reserva completada con los finales A) |
| 104 | `angulo-que-falta` | 4: dos rectas que se cortan, en el triángulo, en línea recta, entre paralelas | 1 | **publicada** el 30-12 por la 295 (reserva completada: exámenes 2 y 6, cuestionarios, hoja 3 y finales A) |
| 105 | `unidades-superficie` | 4: ¿por cuánto se multiplica?, cambia de unidad (m², dm², cm²), la hectárea, ¿cuál es mayor? | 2 | **publicada** el 30-12 por la 295 (reserva completada: examen 3, cuestionario 2 y las cadenas enteras de los finales A) |
| 106 | `perimetro-o-area` | 3: ¿qué te piden?, elige la respuesta, calcula lo que piden (el perímetro o el área, uno por ítem) | 2 | **publicada** el 30-12 por la 295 (reserva completada: exámenes 3, 5 y 6, cuestionarios y hojas 2, 5 y 6; el contexto se sortea una vez, para que la pista no pase del 10 %) |
| 107 | `hipotenusa-o-cateto` | 4: señala la hipotenusa, ¿se suma o se resta?, elige el planteamiento, ¿llega? ¿cabe? (el 4, de la tarea 293) | 3 | reabierta por la 273 y cerrada otra vez el 21-12 (reserva por la opción A); el 30-12, la 293 le añade el ejercicio 4; **publicada** el 30-12 por la 296 (espacio duro en las introducciones; reserva con los 8 casos de repaso del cateto del examen 4 y su cuestionario) |
| 108 | `pitagoras-figura` | 4: la hipotenusa, un cateto, la diagonal del rectángulo, mezclados | 3 | reabierta por la 273 y cerrada otra vez el 16-12 (reserva por la opción A); **publicada** el 30-12 por la 296 (el rectángulo estrecho de «lado», tumbado: de pie, el rótulo de la diagonal pisaba un lado; espacio duro en las introducciones; reserva con el examen 4) |
| 109 | `nombra-poligono` | 3: ¿cómo se llama?, ¿cuántos lados tiene?, elige el polígono (de 3 a 10 lados; regulares, irregulares y cóncavos) | 4 | reabierta por la 274 y cerrada otra vez el 16-12; sin reserva (cotejo: 0 por la forma); **publicada** el 30-12 por la 296, sin cambios |
| 110 | `nombre-mas-preciso` | 5: por sus marcas, por sus propiedades, ¿verdadero o falso?, ¿qué nombres le valen?, ¿se puede construir? (el 5, de la tarea 293) | 4 | reabierta por la 274 y cerrada otra vez el 16-12; el 30-12, la 293 le añade el ejercicio 5; **publicada** el 30-12 por la 296 (reserva con las formas de los exámenes 5 y 6 y sus cuestionarios y las que faltaban del examen 4) |
| 111 | `elementos-circunferencia` | 3: ¿qué es lo resaltado?, ¿circunferencia o círculo?, elige en la figura | 5 | reabierta por la 275 (el arco del ej. 3 se elige por el botón; casos del examen 5, con la reserva calculada; radio y diámetro por encima del 10 %; dos palabras partidas a 375 px; «round square»); cerrada otra vez el 21-12; **publicada** el 31-12 por la 297 (en el ej. 3, ningún segmento que sale del centro tacha la letra O ni pasa junto a la letra de un punto de dentro; el texto alternativo solo nombra el arco si lo hay; los pasos de la explicación, con mayúscula) |
| 112 | `que-movimiento` | 3: ¿qué movimiento es?, elige la imagen, descríbelo | 5 | reabierta por la 275 (giros fuera de un vértice; medidas falsas y «·» en el ej. 2; «un cuadro» falso; casos del final B, con la reserva calculada; campos del 3a sin rótulo); cerrada otra vez el 21-12; **publicada** el 31-12 por la 297 (reserva completada: el giro de 180° del ejercicio B2 del banco de la U8, en claro; con el examen 6 y su cuestionario, 0) |
| 113 | `cuenta-ejes` | 3: ¿cuántos ejes tiene?, ¿es un eje de simetría?, ¿cuáles tienen eje? (cuadriláteros, triángulos, regulares, el círculo y letras de palo) | 6 | reabierta por la 276 (casos de la hoja 6 y del examen 6, con la reserva calculada y probada; el ejemplo de la introducción es un caso del examen 6); cerrada otra vez el 26-12 (reserva pegada, rectángulo 7 × 3 en la introducción); **publicada** el 31-12 por la 297 (las letras del ej. 3 con su artículo, «la Q», «the letter Q»; la explicación del ej. 3 dibuja los ejes de toda figura que tenga alguno) |
| 114 | `errores8` | 4, los tres primeros ocultos desde el 16-12 (decisión de Juan Luis): solo se ve «Elige el resultado» (el problema de un tipo, con su figura, y el resultado bueno con los de sus errores ya dados) | toda la unidad (se publica con el 3) | reabierta por la 273 y cerrada otra vez el 21-12; **publicada** el 30-12 por la 296 (cotejo de todos los tipos con el papel: 92 huellas nuevas y los triángulos sueltos de Pitágoras; comillas inglesas en el feedback en inglés; tercer ángulo de 25° o más; el triángulo del área, rectángulo, para que el rótulo de la altura no pise un lado) |
| 115 | `leelo8` | 4: la palabra, léelo, la consigna, completa | toda la unidad | **publicada** el 30-12 por la 295, con el cotejo final contra todo el papel (se apartan los casos con datos de las consignas y de «Completa»; las definiciones sin datos son contenido) y «10 000 m²» con espacio fino |

## 7. Qué práctica cubre qué destreza de la unidad 8

Una fila por destreza de `inventario-unidad8.tsv` (88; **aprobado por Juan Luis en la tarea 02 del reparto de la U8,
firma F0 del 2026-12-07**, acta `inventario-unidad8-revision.md`), con las prácticas que la trabajan según la ficha de
cada tarea (258-270). «—» quiere decir que ninguna práctica la trabaja de forma expresa.
`practicas/_comun/registro.js` (`DESTREZAS`) tiene que coincidir con esta tabla: lo comprueba
`tests/practicas-registro.test.js`. De las 41 nucleares, 20 tienen práctica (U8-3A-02 desde la tarea 293); las otras 21 son del papel por el punto r
del acta (abajo).

| Destreza | Sem. | Nuclear | Qué es | Prácticas |
|---|---|---|---|---|
| U8-1C-01 | 1 | no | Reconocer recta, semirrecta y segmento, y si dos rectas son paralelas, secantes o perpendiculares | — |
| U8-1C-02 | 1 | no | Nombrar un ángulo por la letra de su vértice o por tres letras con la del vértice en medio | — |
| U8-1C-03 | 1 | no | Medir un ángulo con el transportador, leyendo la escala que empieza en 0 sobre uno de sus lados | — |
| U8-1C-04 | 1 | sí | Clasificar un ángulo por su amplitud: agudo, recto, obtuso, llano o completo | `clasifica-angulo` |
| U8-1C-05 | 1 | no | Dibujar un ángulo de amplitud dada con el transportador | — |
| U8-1C-06 | 1 | sí | Hallar el complementario y el suplementario de un ángulo | — |
| U8-1C-07 | 1 | sí | Usar que los ángulos opuestos por el vértice son iguales y que dos ángulos que forman un llano suma… | `angulo-que-falta`, `errores8` |
| U8-1C-08 | 1 | sí | Hallar el ángulo que falta en un triángulo con la suma de 180° | `angulo-que-falta`, `errores8` |
| U8-1C-13 | 1 | no | Hallar ángulos entre dos rectas paralelas cortadas por una secante: los correspondientes y los alte… | `angulo-que-falta` |
| U8-1A-01 | 1 | sí | Hallar varios ángulos de una figura encadenando relaciones: llano, opuestos por el vértice, suma de… | — |
| U8-1C-10 | 1 | sí | Calcular el perímetro de un polígono sumando sus lados, también el del rectángulo y el cuadrado | — |
| U8-1C-11 | 1 | sí | Calcular la longitud de una circunferencia con L = 2 · π · r o con el diámetro, con π ≈ 3,14 | `errores8` |
| U8-1C-12 | 1 | no | Calcular el perímetro de un semicírculo y de una figura con un semicírculo | — |
| U8-1A-02 | 1 | sí | Resolver problemas de perímetros con contexto (vallas, cintas, bordes), con un cambio de unidad de … | — |
| U8-1A-03 | 1 | no | Contestar con una frase y la unidad, y decidir si el resultado es creíble | — |
| U8-1B-01 | 1 | no | Usar en inglés el vocabulario de los ángulos y sus relaciones | `leelo8` |
| U8-1B-02 | 1 | no | Leer y escribir en inglés perímetros y circunferencias | `leelo8` |
| U8-2C-01 | 2 | no | Hallar el área de una figura en cuadrícula contando cuadrados enteros y medios | — |
| U8-2C-02 | 2 | sí | Cambiar de unidad de superficie de 100 en 100 (m², dm², cm²) | `unidades-superficie`, `errores8` |
| U8-2C-03 | 2 | no | Usar la hectárea: 1 ha = 10 000 m² | `unidades-superficie` |
| U8-2C-04 | 2 | no | Reconocer y cambiar las unidades de superficie menos frecuentes (km², dam², mm²) | — |
| U8-2C-05 | 2 | sí | Calcular el área del rectángulo y del cuadrado con su unidad al cuadrado | `errores8` |
| U8-2C-06 | 2 | no | Calcular el área del paralelogramo con la base y su altura | — |
| U8-2C-07 | 2 | sí | Calcular el área del triángulo con una base y su altura | `errores8` |
| U8-2C-08 | 2 | sí | Calcular el área del rombo con sus diagonales | — |
| U8-2C-09 | 2 | no | Saber que las diagonales del rombo se cortan en ángulo recto y en su punto medio | — |
| U8-2C-10 | 2 | sí | Calcular el área del trapecio con sus dos bases y la altura | — |
| U8-2C-11 | 2 | sí | Calcular el área del círculo con A = π · r², con π ≈ 3,14 | — |
| U8-2C-12 | 2 | sí | Calcular el área de una figura compuesta sumando o restando áreas de rectángulos, triángulos y semi… | — |
| U8-2C-13 | 2 | sí | Calcular el área y el perímetro de una figura de lados rectos en cuadrícula | — |
| U8-2A-01 | 2 | sí | Resolver problemas de áreas con contexto: precio por metro cuadrado, baldosas, césped | — |
| U8-2A-02 | 2 | no | Resolver problemas de superficies grandes pasando a hectáreas | — |
| U8-2A-03 | 2 | sí | Decidir si un problema pide un perímetro (longitud) o un área (superficie) | `perimetro-o-area`, `errores8` |
| U8-2B-01 | 2 | no | Leer y escribir en inglés áreas, unidades de superficie y fórmulas | `leelo8` |
| U8-3C-01 | 3 | sí | Reconocer en un triángulo rectángulo los catetos y la hipotenusa | `hipotenusa-o-cateto` |
| U8-3C-02 | 3 | sí | Hallar la hipotenusa con el teorema de Pitágoras | `pitagoras-figura`, `errores8` |
| U8-3C-03 | 3 | no | Usar el teorema de Pitágoras con lados decimales que salen de una terna (por 0,1 o por 0,5) | — |
| U8-3C-04 | 3 | no | Comprobar con el teorema de Pitágoras si un triángulo es rectángulo | — |
| U8-3C-05 | 3 | no | Explicar el teorema de Pitágoras con las áreas de los cuadrados sobre los lados | — |
| U8-3C-06 | 3 | sí | Hallar un cateto con el teorema de Pitágoras (restando) | `pitagoras-figura`, `errores8` |
| U8-3C-07 | 3 | sí | Hallar la diagonal de un rectángulo con el teorema de Pitágoras | `pitagoras-figura` |
| U8-3C-08 | 3 | no | Hallar el lado de un rombo con sus semidiagonales y el teorema de Pitágoras | — |
| U8-3C-09 | 3 | no | Hallar la altura de un triángulo con dos lados iguales con el teorema de Pitágoras | — |
| U8-3C-10 | 3 | no | Usar el teorema de Pitágoras en un trapecio rectángulo (lado oblicuo o altura) | — |
| U8-3A-01 | 3 | sí | Hallar el área y el perímetro de una figura usando antes el teorema de Pitágoras | — |
| U8-3A-02 | 3 | sí | Resolver problemas del teorema de Pitágoras con contexto (escaleras, rampas, distancias en línea re… | `hipotenusa-o-cateto` |
| U8-3A-03 | 3 | no | Elegir si en un problema se busca la hipotenusa o un cateto antes de calcular | `hipotenusa-o-cateto` |
| U8-3A-04 | 3 | sí | Hallar el área y el perímetro de una figura en cuadrícula con un lado oblicuo | — |
| U8-3B-01 | 3 | no | Usar en inglés el vocabulario del teorema de Pitágoras y leer la fórmula | `leelo8` |
| U8-4C-01 | 4 | sí | Nombrar un polígono por su número de lados (hasta el decágono) | `nombra-poligono` |
| U8-4C-02 | 4 | no | Reconocer los elementos de un polígono y contar sus diagonales dibujándolas | — |
| U8-4C-03 | 4 | sí | Distinguir polígonos cóncavos y convexos, y regulares e irregulares | — |
| U8-4C-04 | 4 | no | Calcular la suma de los ángulos de un polígono partiéndolo en triángulos, y el ángulo de un polígon… | — |
| U8-4C-05 | 4 | no | Calcular el área de un polígono regular partiéndolo en triángulos isósceles iguales con el lado y l… | — |
| U8-4C-06 | 4 | sí | Clasificar triángulos por sus lados: equilátero, isósceles y escaleno | — |
| U8-4C-07 | 4 | sí | Clasificar triángulos por sus ángulos: acutángulo, rectángulo y obtusángulo | — |
| U8-4C-08 | 4 | no | Decidir qué combinaciones de las dos clasificaciones de triángulos pueden existir | — |
| U8-4C-09 | 4 | no | Comprobar si existe un triángulo con tres lados dados (desigualdad triangular) | `nombre-mas-preciso` |
| U8-4C-11 | 4 | sí | Clasificar cuadriláteros por sus lados paralelos: paralelogramos, trapecios y trapezoides | — |
| U8-4C-12 | 4 | sí | Distinguir los paralelogramos (cuadrado, rectángulo, rombo, romboide) y dar el nombre más preciso | `nombre-mas-preciso` |
| U8-4C-13 | 4 | no | Conocer las propiedades de las diagonales de los paralelogramos | — |
| U8-4C-14 | 4 | no | Hallar el ángulo que falta en un cuadrilátero con la suma de 360° | `errores8` |
| U8-4A-01 | 4 | sí | Reconocer y clasificar una figura dibujada en cualquier posición, por sus marcas y no por cómo está… | `nombre-mas-preciso` |
| U8-4A-02 | 4 | no | Resolver problemas de perímetros con triángulos y cuadriláteros (el lado que falta) | — |
| U8-4B-01 | 4 | no | Usar en inglés los nombres de los polígonos y de sus elementos | `leelo8` |
| U8-4B-02 | 4 | sí | Completar en inglés frases que definen triángulos y cuadriláteros con su nombre | `leelo8` |
| U8-5C-01 | 5 | sí | Reconocer los elementos de la circunferencia y el círculo: centro, radio, diámetro, cuerda y arco | `elementos-circunferencia` |
| U8-5C-02 | 5 | no | Pasar del radio al diámetro y al revés | `errores8` |
| U8-5C-03 | 5 | no | Decidir la posición de una recta y una circunferencia comparando la distancia al centro con el radio | — |
| U8-5C-05 | 5 | sí | Reconocer figuras congruentes (misma forma y mismo tamaño), aunque estén giradas o dadas la vuelta | — |
| U8-5C-06 | 5 | sí | Reconocer figuras semejantes: mismos ángulos y lados proporcionales (el doble, el triple, la mitad) | — |
| U8-5C-07 | 5 | no | Ampliar o reducir una figura en cuadrícula (al doble, a la mitad) | — |
| U8-5C-08 | 5 | no | Reconocer que un plano o una maqueta es una figura semejante a la real y hallar una medida real con… | — |
| U8-5C-09 | 5 | sí | Trasladar una figura en cuadrícula un número de cuadros dado en horizontal y en vertical | — |
| U8-5C-10 | 5 | no | Girar una figura 90° o 180° alrededor de un punto en cuadrícula, en el sentido dicho | — |
| U8-5C-11 | 5 | sí | Reconocer qué movimiento (traslación, giro o simetría) lleva una figura a otra | `que-movimiento` |
| U8-5C-12 | 5 | no | Describir con palabras una traslación (cuadros y dirección) o un giro (centro, ángulo y sentido) | `que-movimiento` |
| U8-5A-01 | 5 | no | Resolver problemas con circunferencias y círculos usando sus elementos (vueltas de una rueda, pizza… | — |
| U8-5B-01 | 5 | no | Seguir y dar en inglés instrucciones de movimientos, y nombrar los elementos de la circunferencia | `leelo8` |
| U8-6C-01 | 6 | sí | Dibujar la figura simétrica de otra respecto de un eje vertical u horizontal en cuadrícula | — |
| U8-6C-02 | 6 | no | Reconocer si dos figuras son simétricas respecto de un eje | — |
| U8-6C-03 | 6 | sí | Contar los ejes de simetría de una figura, de un polígono regular o de una letra | `cuenta-ejes` |
| U8-6C-04 | 6 | sí | Reconocer el movimiento que genera un friso (traslación, y además simetría o giro) | — |
| U8-6C-05 | 6 | no | Decidir qué polígonos regulares teselan el plano y explicarlo con sus ángulos | — |
| U8-6C-06 | 6 | no | Reconocer un mosaico: cubre el plano sin huecos ni piezas montadas | — |
| U8-6C-07 | 6 | no | Continuar un friso en cuadrícula con un motivo dado | — |
| U8-6A-01 | 6 | no | Reconocer simetrías y movimientos en objetos reales (señales, logotipos, azulejos) | — |
| U8-6B-01 | 6 | no | Usar en inglés el vocabulario de la simetría, los frisos y los mosaicos | `leelo8` |

### Lo que este reparto añade a las fichas

Las fichas 258-270 citan sus destrezas por id; estas son las que la tabla les asigna sin que la ficha las nombre del todo:

- `nombre-mas-preciso`: **U8-4A-01** (reconocer y clasificar una figura en cualquier posición, por sus marcas): es lo
  que hace el ejercicio 1, «Por sus marcas», con los cuadriláteros girados (un tercio de los cuadrados a 45°).
- `errores8`: las destrezas donde se comete cada error de sus plantillas (ficha 269): **U8-1C-07** (el contiguo por el
  opuesto), **U8-1C-08** (restar de 360°), **U8-1C-11** (la longitud con el diámetro como radio), **U8-2C-02** (de 10 en
  10), **U8-2C-05** (la unidad cambiada), **U8-2C-07** (olvidar el : 2), **U8-2A-03** (perímetro por área),
  **U8-3C-02** y **U8-3C-06** (Pitágoras), **U8-4C-14** (el cuadrilátero con 180°) y **U8-5C-02** (radio y diámetro).
- `leelo8`: las ocho de inglés (**U8-1B-01** a **U8-6B-01**).
- `angulo-que-falta`: **U8-1C-13** (las paralelas) en el ejercicio 4 es propuesta de la coordinadora (el acta no lo
  decidió); si Juan Luis lo quita, sale de la fila.
- `que-movimiento`: **U8-5C-12** (describir el movimiento) en el ejercicio 3, también propuesta.
- Tarea 293 (30-12, ideas D8.7 y D8.9 de `comun/IDEAS-DE-LA-WEB.md`, con el sí de Juan Luis del 26-12): **U8-3A-02**
  (problemas de Pitágoras con contexto) en `hipotenusa-o-cateto` 4, «¿Llega? ¿Cabe?» (una escalera y una ventana, o una
  caja y una varilla: se calcula con Pitágoras y se decide si sobra, si es justo o si no llega o no cabe), y **U8-4C-09**
  (desigualdad triangular) en `nombre-mas-preciso` 5, «¿Se puede construir?» (tres tiras de 2 a 15 cm: triángulo, plano o
  no se cierra). U8-4C-06 (por sus lados) no se añade: con «sí», la explicación dice si es equilátero, isósceles o escaleno,
  pero no se pregunta (regla 10, una sola pregunta por respuesta). Cotas y errores, en `salidas/293-ejercicios-nuevos-u8/`.

### Destrezas de la unidad 8 sin práctica

**Nucleares, del papel por el punto r del acta** («la app lleva las figuras simples y repetibles y los contextos de una
sola figura; las figuras compuestas, Pitágoras de varios pasos y el dibujo en cuadrícula grande son del papel»; Juan Luis
eligió por su nombre las once prácticas, y estas no están entre ellas):

- **U8-1C-06** (complementario y suplementario) y **U8-1A-01** (encadenar relaciones de ángulos): cabrían en
  `angulo-que-falta` (el 1A-01 es de varios pasos: papel).
- **U8-1C-10** (perímetro sumando lados) y **U8-1A-02** (problemas de perímetros): `perimetro-o-area` los toca sin
  nombrarlos (el perímetro del rectángulo); cabrían en su ejercicio 3.
- **U8-2C-08**, **U8-2C-10**, **U8-2C-11** (áreas del rombo, del trapecio y del círculo, con su fórmula), **U8-2C-12**
  (figuras compuestas), **U8-2C-13** (área y perímetro en cuadrícula) y **U8-2A-01** (problemas de áreas con precio):
  papel (compuestas y cuadrícula grande, punto r). `geometria.js` ya trae `rombo`, `area` y los contextos con precio.
- **U8-3A-01** (área y perímetro con Pitágoras antes) y **U8-3A-04** (cuadrícula con un lado oblicuo): varios pasos, papel.
  (**U8-3A-02** tiene práctica desde la tarea 293: `hipotenusa-o-cateto` 4.)
- **U8-4C-03** (cóncavos y convexos, regulares e irregulares): `nombra-poligono` dibuja los tres tipos; cabría como
  pregunta en su ejercicio 1.
- **U8-4C-06** y **U8-4C-07** (clasificar triángulos por lados y por ángulos) y **U8-4C-11** (paralelogramos,
  trapecios y trapezoides): cabrían en `nombre-mas-preciso` como ejercicio extra (la base trae `claseTrianguloPorLados`,
  `claseTrianguloPorAngulos` y `clasesCuadrilatero` con los trapecios).
- **U8-5C-05** y **U8-5C-06** (congruentes y semejantes): la base trae `relacion`; papel por ahora.
- **U8-5C-09** (trasladar) y **U8-6C-01** (la simétrica respecto de un eje): DIBUJAR, `tipo_test = no`: papel.
- **U8-6C-04** (el movimiento que genera un friso): papel (la base no dibuja frisos).

**No nucleares sin práctica**: U8-1C-01, U8-1C-02, U8-1C-03, U8-1C-05, U8-1C-12, U8-1A-03, U8-2C-01, U8-2C-04, U8-2C-06,
U8-2C-09, U8-2A-02, U8-3C-03, U8-3C-04, U8-3C-05, U8-3C-08, U8-3C-09, U8-3C-10, U8-4C-02, U8-4C-04, U8-4C-05, U8-4C-08,
U8-4C-13, U8-4A-02, U8-5C-03, U8-5C-07, U8-5C-08, U8-5C-10, U8-5A-01, U8-6C-02, U8-6C-05, U8-6C-06, U8-6C-07 y
U8-6A-01. Las que cabrían sin cambiar el número de ejercicios: **U8-2A-02** (superficies grandes en hectáreas) en
`unidades-superficie` 3, con los contextos `finca-ha` y `parque-m2`; **U8-3C-03** (Pitágoras con decimales de una terna)
ya sale en `pitagoras-figura` 4 (las ternas por 0,1 y 0,5); **U8-5C-02** (radio y diámetro) en
`elementos-circunferencia` 1; **U8-6C-02** (¿son simétricas?) en `que-movimiento` 1.

## 8. Dónde está lo demás

- El reparto con el que se hacen: `reparto-practicas-u2/` (tareas 257-278; las reglas de la unidad 8 en cada ficha, lo
  entregado en `salidas/NN-<slug>/ENTREGA.md`, las revisiones en `hechos/reabiertas/`). El reparto de la unidad en el material
  del curso (`8. Geometry/reparto-unidad8/`) no toca la app.
- La revisión y publicación de cada paquete, con la **propuesta de la tarea de la app** de ese paquete (seis, una por
  paquete): tareas 271-276; la 277 las monta en el panel con Juan Luis.
- El inventario de la unidad (solo lectura, fuera del repositorio):
  `<iCloud>/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8.tsv`, con el acta de su revisión
  (`inventario-unidad8-revision.md`, firma F0 del 7-12: la clasificación inclusiva y exclusiva, la notación, las ternas, las
  cotas y las prácticas por paquete) y el contrato de las figuras (`8. Geometry/figuras/LISTA-DE-FIGURAS.md`).
- Tests: `tests/practicas-geometria.test.js` (la base de la unidad), `tests/practicas-<slug>.test.js` y
  `tests/practicas-ayuda-<slug>.test.js` (por práctica) y `tests/practicas-registro.test.js` (§7 contra `DESTREZAS`).
