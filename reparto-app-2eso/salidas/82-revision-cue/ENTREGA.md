# ENTREGA 82 — Revisión de las prácticas de 2.º del tema CUE (Cuerpos geométricos)

Sesión `s-20270102T015649-3d6fb67a` (2-1-2027, desde las 01:56 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante), que dejó
los barridos, la lectura y nueve arreglos; su reclamo caducó sin cierre y lo cerró el relevo `s-20270102T052629-b7aec57a` (desde
las 05:26 UTC, también Opus 5.5 y sin nadie delante): la revisión en Chrome, el barrido repetido sobre el código final y tres
arreglos más. `npm test`: **5578/5578, código de salida 0** (con los doce arreglos). Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las siete siguen con
`disponible: false`; nada de `_comun/`, `portada.js` ni prácticas de otros temas.

## Veredicto

| id | Práctica | Ej. | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 146 | `2e-poliedros` | 4 | **APROBADA** | ej. 2: **«cubo» ya no sale de distractor ante un ortoedro o un prisma cuadrangular recto**: sin medidas a la vista, uno de 4 × 4 × 5 se dibuja casi igual que un cubo y la pregunta tenía dos respuestas defendibles (≈ 1 ítem de cada 110) — 239f4a43 |
| 147 | `2e-areas-cuerpos` | 5 | **APROBADA** | **el «No lo sé» halla antes lo que la figura no da**: en el ej. 3 con la altura, la apotema con Pitágoras (usaba la apotema sin calcularla: «Una cara: 8 · 5 : 2» con la figura dando 8 y 3); en los ej. 2 y 4 con el diámetro, el radio; «All the measurements are in cm» (era «measures») — e649a9cb; ej. 1: el «No lo sé» enseña **el desarrollo del prisma** con el lado y la altura (la destreza 2E-CUE-08 es «a partir de su desarrollo» y el plan lo pedía en el feedback; no estaba) — c1b65c61 |
| 148 | `2e-volumenes` | 5 | **APROBADA** | «Usa π ≈ 3,14» (era «π = 3,14»; la infografía y Áreas dicen «≈»); «give the answer in terms of π» (era «leave the result with π»); en el bloque con agujero ya no se promete que valga el resultado con π, porque «936 − 28π» no lo lee la app (ver la propuesta 1) — 0a2f846e; del relevo: en el «No lo sé», **el número y su unidad con espacio duro** («la altura (3 cm)» se partía entre el 3 y el cm a 375 px) — f890de2f |
| 149 | `2e-capacidad` | 4 | **APROBADA** | ej. 4: «del depósito de gasolina», «del aire de un aula», «del interior de una nevera» (decía «de el») — 1c2cf627; ej. 2: «inflatable pool» (una *paddling pool* es la piscinita de niños, no tiene 1 m de hondo); ej. 3: comillas inglesas en inglés (eran «») — 82b7d4b4; ej. 4: al **dado de parchís** ya no se le ofrece 20 cm³ junto a la buena, 2 cm³ (un dado real, ≈ 4 cm³, queda entre los dos; salía en uno de cada doce ítems del ejercicio) — 337dca52; ej. 1, el «Recuerda: … 1 000 000 cm³» del «No lo sé» con espacio duro fino (a 375 px se partía en «= 1» / «000 000 cm³», visto en Chrome), como lo escribe `numeroATexto` — 2a96e69d |
| 169 | `2e-desarrollos-y-vistas` | 3 | **APROBADA** | ej. 3: **en los policubos se dice que las caras blancas son las de delante**: la perspectiva es a 45° y las dos caras laterales se ven iguales, así que el alzado y el perfil se podían leer desde otro lado (el barrido cuenta que, pedido el alzado, la vista desde la derecha estaba entre las opciones malas en uno de cada catorce ítems); el «No lo sé» da ahora lo que se ve de **ese** cuerpo (cuántos cuadrados en la planta, a qué altura llega cada columna o fila) y no solo la regla; ej. 1: «alrededor **del** lado perpendicular» (era «de el»); «de delante atrás» (era «a lo fondo») — 7f996d5a |
| 184 | `2e-leelo-cue` | 4 | **APROBADA** | ej. 2: la respuesta del «No lo sé» en el idioma de la explicación: al traducirla («See in English») salía «The answer is 4,8 L» — d5c22798 |
| 185 | `2e-errores-cue` | 4 | **APROBADA** | sin arreglos propios; sus ejercicios reutilizan los generadores y los «No lo sé» de Áreas, Volúmenes y Capacidad, así que reciben sus arreglos (el «π ≈ 3,14» de los ej. 2-4, el radio y la apotema del ej. 1). Del relevo: ej. 4, **la pista de los ceros dice hacia dónde se equivoca**: ante 0,2 L por 2 L decía «Te ha faltado un cero», sin decir dónde; ahora «…: tu resultado es 10 veces menor que el bueno» (y «10 / 100 veces mayor» en las otras dos) — 308a48a4; «1 000 000 cm³» con espacio duro fino, en la introducción y las pistas del ej. 4 — 2a96e69d |

Ninguna reabierta: todo lo encontrado era pequeño (textos, un filtro de distractores, un paso previo y una figura en el «No lo
sé»). **La 84 puede poner `disponible: true` a las siete.** Ejercicios con varios pasos por diseño (regla 6): ninguno pide dos
respuestas; llevan cuentas encadenadas dentro de una sola respuesta Áreas ej. 3 (con la altura) y ej. 5 (Pitágoras en el
espacio), Volúmenes ej. 5 (suma o resta de volúmenes) y Capacidad ej. 1 (m³ → L) y ej. 2 (volumen → litros → minutos).

Todos los arreglos están en `tests/practicas-2e-cue-revision.test.js` (13 tests); cada uno se rompió a propósito volviendo su
fichero a la versión anterior, su test falló y se restauró.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 29 ejercicios, 580 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, idioma alterno y, como `siguiente()` de la base, sin repetir los 12 últimos ítems.
- **Común** (`comun.mjs`, el de la 78 con un cambio): el enunciado en el idioma del ítem y el «No lo sé» en ese idioma y, uno de
  cada cuatro, también en el otro (el feedback se traduce con «See in English»; el enunciado no): restos (`undefined`, `NaN`,
  `×`), guion por signo menos, coma decimal en inglés y punto en español, letras del español en inglés, «a el» / «de el», cinco
  cifras sin espacio, signos sueltos o dobles, palabras repetidas; variedad.
- **Propia**, por un segundo camino (`propias.mjs`, fórmulas y reglas escritas aquí, no las de `cuerpos.js`): recuentos de caras,
  aristas y vértices; una clasificación inclusiva propia (`vale`) y **exactamente un nombre bueno** entre las opciones; Euler con
  la terna de un poliedro real; la tabla de los cinco regulares; las **áreas y volúmenes** de todos los cuerpos y compuestos con
  π = 3,14, cotejados con la práctica, y que la app **acepte** todas las formas buenas (coma o punto según el idioma, con y sin
  unidad, «cm2», «36π», el redondeo de la tecla π) y **no acepte** la otra dimensión, la buena + 1 ni ningún candidato a error;
  Pitágoras en el espacio (resultado entero); los cambios de unidad con factores propios; los llenados (litros, minutos, cotas de
  cada contexto); la magnitud de cada situación con una tabla propia; las estimaciones contra un intervalo de lo creíble **más
  ancho** que el de la pieza; los cuerpos de revolución con una tabla figura|eje → cuerpo; los desarrollos del cubo **plegados
  aparte** (se rueda un dado por las casillas); las **vistas de los policubos calculadas aparte** (planta, alzado, perfil desde la
  izquierda con la fila de delante a la derecha) y que ningún distractor dibuje la buena; en Léelo, familias disjuntas, ninguna
  medida igual a la buena en otra unidad y ningún artículo que delate; en Caza el error, **exactamente una opción buena por
  valor y dimensión** (por valor en litros en el ej. 4) y tres errores con nombre distintos.
- **Resultado**: **0 fallos** en los 29 ejercicios. La sesión anterior lo corrió por trozos; el relevo lo **repitió entero sobre el código
  final** (541183d8, 580 000 ítems de una vez, 12 min 30 s: es `barrido-salida.txt`) y otra vez Capacidad y Caza el error tras sus dos
  arreglos (0 fallos). Antes de los arreglos salieron, entre
  otros: «de el» en 95 de cada 1000 enunciados de Capacidad ej. 4 y en el «No lo sé» del trapecio (desarrollos ej. 1); la coma
  decimal en el «No lo sé» traducido de Léelo ej. 2; «cubo» de distractor ante una caja casi cúbica en 9 de cada 1000 ítems de
  poliedros ej. 2; el alzado leído desde la cara gris entre las opciones malas en 1332 de cada 20 000 ítems de vistas; el dado de
  20 cm³ en 1616 de cada 20 000 de Capacidad ej. 4. **Observaciones** que no son fallos: el lector común no lee «a ± bπ» (ver la
  propuesta 1); 525 de cada 20 000 llenados pasan de 4 horas (depósitos de 2000 L y piscinas de 5 m³ con manguera: creíble); en
  Capacidad ej. 4, una de las malas a ×10 de la buena en uno de cada seis ítems (ver «Para Juan Luis»); en Caza el error, los ej.
  1 y 3 llevan casi siempre un distractor de dimensión (96 cm² / 96 cm³), como dijo la 73, y siempre uno de procedimiento.
  **Variedad**: el ítem más repetido, 8,6 % de los 3000 primeros (Capacidad ej. 3, doce situaciones); el resto, por debajo del
  7 %; ninguno dos veces seguidas. Pocos ítems distintos en Volúmenes ej. 3 (17) y ej. 4 (16), Poliedros ej. 4 (15), Capacidad
  ej. 3 (12) y ej. 4 (15): por diseño (ternas enteras, radios 1,5k, cinco regulares, situaciones y objetos fijos), como dijo la 44.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (con opciones y «No lo sé»). Yo leí áreas, volúmenes y capacidad enteras
y «Léelo» ej. 3 y «Caza el error» ej. 1 y 4 a trozos (unas 60 explicaciones con **todas las cuentas comprobadas**: perímetros y
áreas de bases, áreas laterales y totales de prismas, cilindros, pirámides, conos y esferas, los Pitágoras del ortoedro, la
pirámide y el cono, volúmenes de prismas, cilindros, pirámides, conos, esferas con r = 1,5k, compuestos y huecos, cambios de
unidad y tiempos de llenado). Un subagente (Sonnet) leyó poliedros, desarrollos y vistas, Léelo y Caza el error con el mismo
guion (más de 40 cuentas apuntadas, sin errores; su único aviso, un fallo de mi script de muestra que no marcaba la buena en
poliedros ej. 2 y 4, está arreglado). De la lectura salieron los tres arreglos del «No lo sé» de Áreas, los de Volúmenes y los
de Capacidad; las figuras (perspectivas, policubos, desarrollos y vistas) las miré dibujadas en Chrome, y de ahí salieron el
arreglo del cubo y el de las caras blancas.

Realismo: figuras abstractas en cm (aristas 2-9, lados hasta 24, conos con h ≥ r/2 y pirámides con h ≥ lado/3, ternas enteras,
volúmenes ≤ 9999 cm³ con dos decimales como mucho, agujeros que caben en su bloque y tubos con pared); acuarios de 40-150 L con
grifos de 6-12 L/min, piscinas hinchables de 1-5 m³ y depósitos de 500-2000 L con mangueras de 15-25 L/min (de 3 min a 5 h 30);
estimaciones de objetos cotidianos con la buena en su valor típico y las malas a ×10, ×100 o ×1000 (ver la nota de «Para Juan
Luis»). Nombres de personas: ninguno en el tema.

Requisitos (nada que no se haya dado): ningún id de CUE requiere uno de un tema posterior ni uno de CUE posterior (script sobre
`docs/inventario-2eso.tsv`). Dentro de cada práctica los ejercicios van en el orden de sus requisitos. Dos huecos del TSV, sin
efecto en la app: 2E-CUE-18 (compuestos) usa la semiesfera, que es 2E-CUE-17, y 2E-CUE-23 (Caza el error, ej. 4) usa 2E-CUE-13;
en las prácticas ya van después. **Para la 86**: 2E-CUE-08 (áreas de prismas) requiere 2E-CUE-06 (desarrollos), que está en
`2e-desarrollos-y-vistas` (id 169): esa práctica tiene que ir antes que `2e-areas-cuerpos` cuando haya semanas.

### 3. Cobertura
Las 23 destrezas del tema se practican donde dice `docs/practicas-2eso.md`, con la interacción que pide: un campo con el número
sobre el dibujo (01, 03), elegir entre cuatro con clasificación inclusiva (02, 04), elegir cuerpo, desarrollo o vista entre cuatro
dibujos (05, 06, 07), un campo con unidad (08-19, con π, π ≈ 3,14 o la tecla π), elegir magnitud y unidad (20) o la estimación
creíble (21), y Léelo y Caza el error (22, 23). La 08 pedía «el desarrollo en el feedback» y no lo tenía: arreglado (c1b65c61).

### 4. Papel
De CUE hay en `mat/2º ESO/apuntes-2eso-bilingue/Solid shapes/infografias/` cuatro infografías (cuerpos geométricos, áreas y
volúmenes, Pitágoras en el espacio, unidades de medida) y **ninguna hoja** «Antes de empezar» ni examen: `CASOS_HOJA` y
`HUELLAS_EXAMEN` siguen vacíos y no hay nada que reservar. **Notación** cotejada con las infografías: π ≈ 3,14 (Volúmenes decía
«π = 3,14»: arreglado), A_lateral, A_T, desarrollo / *net*, generatriz y apotema / *slant height*, ortoedro / *cuboid*, *square
pyramid*, *surface area*, *litre*, Euler; igual en la app. Las vistas no salen en ninguna infografía.

### 5. Chrome
Tres pasadas, todas con copia `git archive` del repositorio en `/tmp/p2e82/arbol*` (parche `window.__item = item` en `base.js`, solo
en la copia), servidor propio, Chrome sin ventana por CDP y Firestore sin tocar (las peticiones se interceptan). Scripts: `driver.mjs`,
`comun.mjs` y un `run-<práctica>.mjs` por práctica; los de la última pasada (`driver3.mjs`, `comun3.mjs`, `run3-*.mjs`, `cdp.mjs`)
y sus registros (`registro3-*.tsv`, un paso por línea) están copiados en `chrome/` de esta carpeta; las capturas, en `/tmp/p2e82/`. Cada
combinación (ejercicio × 375/1200 px × es/en) abre la introducción, el enunciado, un **fallo** (un candidato a error del propio ítem),
un **acierto** (la buena; en los campos, escrita con la unidad o, en algunos, solo el número) y el **«No lo sé»**, con clics y tecleo de
verdad (`Input.dispatchMouseEvent`, `Input.insertText`), y mide errores de JavaScript, desborde horizontal y zonas de toque de menos
de 44 px.

1. **Sesión anterior**, copia previa a sus arreglos: las 7 prácticas, 116 combinaciones, 464 pasos; 0 aciertos o fallos al revés, 0
   errores de JavaScript, 0 desbordes, 0 zonas de toque pequeñas. De mirar esas figuras salieron sus arreglos del cubo y de las caras
   blancas.
2. **Sesión anterior**, copia con sus arreglos salvo el del dado: seis prácticas (le faltó Caza el error), 400 pasos, los mismos ceros.
3. **Relevo**, copia de HEAD 541183d8 (los nueve arreglos): **las 7 prácticas, 116/116 combinaciones, 464 pasos: 0 al revés, 0 errores
   de JavaScript, 0 desbordes, 0 zonas de toque de menos de 44 px.** Capacidad y Caza el error, repetidas con los dos arreglos del relevo:
   128 pasos, los mismos ceros.

**Capturas miradas** (por mí, 18 de las 580 de la última pasada y de la segunda): Vistas ej. 3 en los dos idiomas a 375 (la frase de las
caras blancas, la planta 2 × 2 de ese cuerpo, el «No lo sé» con sus cuadrados), la planta de la pirámide, Desarrollos ej. 2 en inglés,
Poliedros ej. 2 y ej. 4 en inglés, Áreas ej. 3 fallo en inglés (576 cm²) y ej. 5 «No lo sé» (h = √(5² − 4²) = 3), Volúmenes ej. 3 fallo
(64 · 3 : 3 = 64 cm³) y ej. 5 a 1200 (900 − 21,98 = 878,02 cm³), Capacidad ej. 2 a 1200 en inglés (1440 L a 16 L/min = 90 min) y ej.
4 (el cubo de fregar, 10 L; el camión cisterna, 30 m³), Léelo ej. 2 y ej. 3 en inglés, Caza el error ej. 1 en inglés y ej. 4 a 375 y
1200. Nada cortado, botones de 44 px o más, las figuras con las medidas del enunciado, las cuentas bien. De ahí salieron los dos
arreglos del relevo (y el tercero, el de Volúmenes): en Caza el error ej. 4 a 375 px, «1 000 000 cm³» partido en dos renglones (los miles escritos a mano llevaban
espacio normal; el resto de la app usa el fino duro de `numeroATexto`), y la pista «Te ha faltado un cero» ante 0,2 L por 2 L, que no
decía hacia dónde iba el cero. Los dos se han vuelto a ver en Chrome, ya bien.

En Volúmenes ej. 3, «la altura (3 cm)» se partía entre el 3 y el cm: arreglado en sus doce textos (f890de2f) y visto otra vez en
Chrome («(12 cm)» entero). Léelo escribe igual sus frases con medidas («de lado 9 cm»): propuesta 8.

## Para Juan Luis
Nada que decidir para publicar. Una nota: en «¿Es creíble?» (Capacidad ej. 4) una de las malas está a veces a solo ×10 de la
buena, y para algunos objetos ese ×10 existe (una nevera de 30 L es un minibar; hay camiones cisterna pequeños de 3 m³; un
cubito grande tiene 100 cm³). La pregunta dice «¿cuál es **más** creíble?», así que la buena sigue siendo la única; lo dejo así.

## Propuestas (fuera de mi alcance)
1. **Pieza 11** (`_comun/cuerpos.js`, `leerMedida`): lee «36π» pero no «450 − 20π» ni «24 + 6π» (dice «No entiendo lo que has
   escrito con π»). No marca mal a nadie, pero una forma buena no se acepta; en la app solo lo toca el bloque con agujero, donde ya
   no se promete.
2. **Pieza 11, pasos**: en el prisma hexagonal el área total repite «Pb = 6 · 8 = 48» (sin y con cm); en los compuestos todas las
   partes se llaman «V» («V = Ab · h = …», «V = Ab · h : 3 = …», «V = 282,6 + 56,52»): «V cilindro», «V cono» se leería mejor;
   «Una cara: 8 · 5 : 2 = 20» va sin cm²; `pitagorasEspacio('apotema-piramide')` llama g a la apotema de la pirámide (la
   práctica la rebautiza a, como su introducción).
3. **Pieza 11, cambios de unidad**: «m³ → dm³: 1 abajo» (escalera de volumen, de 1000 en 1000) y «L → mL: 3 abajo» (escalera de
   capacidad, de 10 en 10) en la misma explicación; se entiende, pero conviene decir de qué escalera es cada salto.
4. **Pieza 11, `ESTIMACIONES`**: para la nevera, el camión cisterna y el cubito, que las malas estén a ×100 o más (ver «Para Juan
   Luis»); el dado ya lo filtra la práctica (337dca52).
5. **Pieza 11, `SITUACIONES_MEDIDA`**: «la valla que rodea un huerto» se entiende como longitud, pero la malla de una valla también
   tiene superficie; «lo largo que es la valla que rodea un huerto» no deja duda.
6. **Copias « 2» versionadas** (como dijeron la 76, la 78 y la 79): aquí ocho, en `2e-poliedros` y `2e-volumenes` (`estilos 2.css`,
   `index 2.html`, `practica 2.js`, `textos 2.js`). No las usa nada; que la 84 las borre todas de una vez con rutas explícitas.
7. **TSV**: añadir 2E-CUE-17 a `requiere` de 2E-CUE-18 y 2E-CUE-13 a `requiere` de 2E-CUE-23.
8. **Número y unidad escritos a mano con espacio normal**: en CUE quedan las frases de `2e-leelo-cue` («de lado 9 cm», `cm = n =>`
   en `logica.js`), que a 375 px podrían partirse entre el número y la unidad. No lo he tocado porque en Chrome no he visto ninguna
   partida (Léelo ej. 3 a 375, «de lado 9 cm y altura 11 cm», entera). Seguramente pasa lo mismo en prácticas de otros temas: una
   pasada común con espacio duro, como hace `medidaATexto`, y el test de esta tarea generalizado.
