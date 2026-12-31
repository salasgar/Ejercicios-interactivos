# ENTREGA · Tarea 11 · Pieza común de 2.º: `practicas/_comun/cuerpos.js`

Sesión `s-20261230T234843-7a8b9b4a` («P2E T11 (ALTO)», Opus 5.5, abierta por el lanzador, sin nadie delante),
del 2026-12-30 23:48 al 2026-12-31 00:46 UTC (57 min). **Commit del código: `ca56b79c`.**
`npm test`: **4048/4048, código de salida 0** (`tests/practicas-cuerpos.test.js`: 22 tests).

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/_comun/cuerpos.js` (nuevo, ~2750 líneas) | la pieza: π exacto, medidas cúbicas y su lector, áreas, volúmenes y Pitágoras con pasos, cuerpos validados, modelo 3D, recuentos, clasificación inclusiva, perspectiva en SVG, policubos, vistas, desarrollos, revolución, 54 errores típicos, distractores, huella y los bancos de contextos. **La API, en su cabecera** |
| `tests/practicas-cuerpos.test.js` (nuevo, 22 tests) | casos a mano (los números de las infografías de 2.º); 3000 casos al azar con semilla fija por familia, recalculados por otro camino; figuras; lo que lanza; errores; huella; contextos y cotas |
| `reparto-app-2eso/salidas/11-pieza-cuerpos/muestra-hacer.mjs`, `muestra-redes.mjs` | escriben las hojas de muestra (33 perspectivas; 60 desarrollos, figuras de revolución y vistas) en `/tmp/cue-muestra/` |

No se ha tocado nada más: ni `geometria.js`, `fracciones.js` ni `proporcion.js` (se importan), ni el catálogo, ni las
prácticas, ni `src/`. Nada de lo nuevo lo enlaza ninguna página: los alumnos no ven nada.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-cuerpos.test.js
node reparto-app-2eso/salidas/11-pieza-cuerpos/muestra-hacer.mjs   # → /tmp/cue-muestra/perspectivas.html
node reparto-app-2eso/salidas/11-pieza-cuerpos/muestra-redes.mjs   # → /tmp/cue-muestra/desarrollos-y-vistas.html
node -e "import('./practicas/_comun/cuerpos.js').then(C => console.log(C.volumen(C.cuerpo({ tipo: 'cilindro', radio: 3, altura: 10, unidad: 'cm' })).pasos.map(p => p.es)))"
```

## La API, por grupos (el detalle, en la cabecera del fichero)

| Grupo | Funciones y constantes |
|---|---|
| π exacto | `conPi(q, p)` = q + p·π (`ConPi`: `sumar`, `por`, `entre`, `aproximar(pi = PI)`, `real()`, `texto` → '24 + 6π', '32π/3') · `enPi` · `PI` = 3,14 (el de geometria.js y las infografías) · `esDecimalExacto` |
| Medidas | `Medida` / `medida(valor, unidad)` con todas las unidades de `proporcion.js` **y las cúbicas** (`UNIDADES_VOLUMEN`, `ESCALERA_VOLUMEN`) · `mismaMedida` (valor y dimensión; volumen y capacidad, la misma familia) · `hayEquivalentes` · `medidaATexto` · `aMedida` |
| Lo que teclea | `leerMedida(texto, { unidad, magnitud, idioma })` (72 cm³, cm3, cm^3, «centímetros cúbicos», «cubic centimetres», cc, 36π, 36 π cm³, 32π/3, y todo lo de `leerCantidad`) · `comprobarMedida(texto, correcta, { piReal })` → `{ ok, motivo, error }` · `MENSAJES` |
| Cambios de unidad | `cambiarUnidadVolumen(m, unidad)` → `{ resultado, pasos, saltos }` (1000 en 1000, 10 en 10 y el puente dm³ = L) |
| Resultados | `resultado(exacto, unidad, pasos)` → `{ exacto, unidad, valor, pasos, texto }` (lo que devuelven áreas y volúmenes) |
| Cuerpos | `cuerpo({ tipo, …, unidad })` (cubo, ortoedro, prisma n = 3-8, prisma-triangular tumbado, pirámide, cilindro, cono, esfera, semiesfera, tronco-cono, doble-cono, cilindro-hueco, los cinco regulares, compuesto apilado, hueco) · `esPoliedro` · `esDeRevolucion` · `POLIEDROS_REGULARES` |
| Recuentos | `recuento(c)` (contado en el modelo 3D) · `recuentoFormula(c)` (las fórmulas de clase) · `euler` · `datoQueFalta` (con pasos) |
| Clasificación | `clasesCuerpo(c)` → `{ clave, nombreMasPreciso, validos }` **inclusiva** · `NOMBRES_CUERPO` · `nombresQueValen(c, casillas)` · `NOMBRES_POLIGONO_CARA` |
| Áreas y volúmenes | `areaBase` · `perimetroBase` · `areas(c)` → `{ base, perimetroBase, lateral, total }` · `volumen(c)` (también compuesto y hueco) |
| Pitágoras | `pitagorasEspacio({ tipo, … })` (diagonal del ortoedro y del cubo, altura y apotema de la pirámide, altura, generatriz y radio del cono) · `ORTOEDROS_EXACTOS` (69) · `ternasCuerpo('piramide' \| 'cono', { max })` (sobre `TERNAS` de geometria.js) |
| Llenados | `tiempoDeLlenado(volumen, caudal)` · `caudalNecesario` |
| Perspectiva | `perspectiva(c, { rotulos, ocultas, giro, elevacion, resaltar, nombrar, idioma, anchoMax, oculto, alt })` · `crearProyeccion` · `GIROS` · `letraPx(fig)` |
| Policubos | `policubo(alturas)` (isométrica sombreada) · `vistasPolicubo` · `claveCeldas` |
| Vistas | `vistas(c \| { alturas })` → `{ planta, alzado, perfil }` con su `clave` · `vista(c, cual)` (SVG) · `mismaVista` · `NOMBRE_VISTA` |
| Desarrollos | `desarrolloDe(c)` · `desarrollosQueNoCierran(c)` (cada uno con su `defecto`) · `cierra(d)` · `desarrollo(d, { rotulos })` (SVG) · `claveDesarrollo` · `HEXOMINOS` (35) · `DESARROLLOS_CUBO` (11) · `cierraCubo` · `claveRed` |
| Revolución | `revolucion({ figura, …, eje })` → `{ cuerpo, clave }` · `figuraRevolucion(spec)` (SVG; el alt no dice qué sale) |
| Errores | `ERRORES_TIPICOS` (54) · `distractores(cands, correcta)` · `NO_ES_ERROR` |
| Huella | `huella` · `normalizarCaso` · `huellaCaso(tipo, datos)` |
| Contextos | `CONTEXTOS` (18) · `contexto` · `generarDatos(ctx, rng, { maxCifras = 2 })` · `dentroDeCota` · `cuerpoDeContexto` · `enunciado` · `LLENADOS` (6) · `generarLlenado` · `llenadoDentroDeCota` · `enunciadoLlenado` · `ESTIMACIONES` (15) · `opcionesEstimacion` · `MAGNITUDES` · `UNIDADES_DE_MAGNITUD` · `SITUACIONES_MEDIDA` (15) · `NOMBRES` |

## Para cada práctica del tema (qué usar)

- **42 `2e-poliedros`**: `perspectiva` (sin `nombrar`: el alt nunca dice el nombre del cuerpo) · `recuento` · `datoQueFalta` ·
  `clasesCuerpo` (de distractores, solo claves que **no** estén en `validos`; el cubo también es prisma, ortoedro y
  poliedro regular; el tetraedro regular, también pirámide triangular) · `POLIEDROS_REGULARES` · errores `aristas-solo-de-las-bases`,
  `caras-sin-bases`, `vertices-de-una-base`, `contar-lo-que-se-ve`, `euler-sin-el-2`, `euler-2-al-reves`, `prisma-por-piramide`,
  `piramide-por-prisma`, `lados-de-mas`, `lados-de-menos`, `cilindro-por-prisma`, `dodecaedro-por-icosaedro`, `octaedro-por-tetraedro`.
- **43 `2e-areas-cuerpos`**: `areas` (lateral y total son preguntas distintas: la otra es `lateral-por-total` /
  `total-por-lateral`) · `desarrollo(desarrolloDe(c), { rotulos })` para el feedback · `pitagorasEspacio` y `ternasCuerpo`
  (la apotema o la altura con todo entero) · errores `una-base`, `perimetro-por-area-base`, `altura-por-apotema`,
  `altura-por-generatriz`, `esfera-sin-cuatro`, `diametro-como-radio`, `mitad-del-radio`, `quedarse-en-d`, `sin-raiz`,
  `sumar-en-vez-de-restar`, `lado-en-vez-de-mitad`, `sumar-las-medidas`, los tres de dimensión. Pitágoras en el
  espacio está aquí entero: no hace falta `geometria2.js` (la 10, que se cerró mientras se hacía esta) salvo para lo plano.
- **44 `2e-volumenes`**: `volumen` (compuesto y hueco incluidos) · errores `olvidar-el-tercio`, `tercio-de-mas`,
  `apotema-en-el-volumen`, `cuadrado-por-doble`, `esfera-cuadrado`, `esfera-sin-cuatro-tercios`, `area-por-volumen`,
  `sumar-el-hueco`, `olvidar-el-hueco`, `olvidar-una-parte`, `unidad-cuadrada-en-volumen`.
- **45 `2e-capacidad`**: `cambiarUnidadVolumen` · `CONTEXTOS` + `LLENADOS` · `ESTIMACIONES` + `opcionesEstimacion` ·
  `SITUACIONES_MEDIDA` (con `validas`: «el agua que cabe en una botella» es capacidad **y** volumen; nunca las dos como
  opciones enfrentadas) · errores `saltos-de-10`, `saltos-de-100`, `subir-por-bajar`, `litro-es-cm3`, `litro-es-m3`,
  `sin-pasar-a-litros`, `multiplicar-por-caudal`, `caudal-entre-volumen`.
- **65 `2e-desarrollos-y-vistas`**: `revolucion` + `figuraRevolucion` (y `perspectiva` del cuerpo que sale para las
  opciones; `radio-por-altura` da el cilindro o el cono de girar sobre el otro lado, distinto si los lados son distintos)
  · `desarrolloDe` + `desarrollosQueNoCierran` (comparar opciones con `claveDesarrollo`: girado o reflejado es el mismo)
  · `vistas` / `vista` / `policubo` (comparar con `clave`; el perfil es **desde la izquierda**, sistema europeo: el
  enunciado tiene que decirlo) · errores `alzado-por-planta`, `planta-por-alzado`, `perfil-por-alzado`, `perfil-reflejado`.
- **73 «Léelo» y «Caza el error» de CUE**: `NOMBRES_CUERPO` (es/en) y los `nombre` de `ERRORES_TIPICOS`.

## Decisiones (técnicas, de la pieza)

- **Las unidades cúbicas viven aquí**, no en `proporcion.js` (de 1.º, que no se toca): `Medida` acepta las de
  `proporcion.js` y las cúbicas, y el volumen y la capacidad son una sola familia (3 dm³ = 3 L), para que un distractor
  «3 dm³» nunca enfrente a «3 L». Si algún día se quiere en `proporcion.js`, que lo haga una tarea de 1.º.
- **π ≈ 3,14**, como `geometria.js` y las infografías de 2.º (`areas-y-volumenes.tex`). Los resultados se guardan
  exactos con π (`ConPi`) y se escriben con 3,14. `comprobarMedida` da por buena la forma con π (36π cm³), el valor con
  3,14 y, con `piReal` (por defecto), el valor con la tecla π de la calculadora redondeado a las cifras que escriba el
  alumno (una o más): 113,1 vale para 36π; 113 no (sin decimales sería aceptar cualquier redondeo).
- **Perspectiva axonométrica** (giro −25°, elevación 20°), no caballera: con ella las bases circulares salen elipses
  horizontales, como en las infografías. El giro por defecto se elige de una lista fija (`GIROS`) para que ninguna arista
  vertical quede detrás de otra (con −25° el prisma triangular quedaba ilegible). El policubo, en isométrica de verdad.
- **El alt de `perspectiva` no dice el nombre del cuerpo** (sería la respuesta de «Clasifica»); con `nombrar: true`, sí.
  Dice qué medidas están rotuladas y con qué texto. `oculto` compara sin distinguir el espacio de no separación.
- **Vistas**: planta desde arriba, alzado de frente y perfil desde la izquierda (lo de delante, a la derecha). Las
  claves comparan la figura, no cómo se construyó: la planta de la esfera es su alzado, el alzado del cilindro es el de
  un ortoedro de igual frente, y el del cono es el de la pirámide cuadrada de igual base y altura. Así `distractores`
  nunca deja pasar una vista igual a la buena.
- **Desarrollos que no cierran**: cada uno con un defecto que se ve (cara de menos o de más, bases del mismo lado, base
  equivocada, triángulos que no llegan a juntarse, rectángulo corto o largo, sector grande o pequeño, círculo grande) y
  comprobado con `cierra`. Los del cubo: los 24 hexominós que no se pliegan (plegándolos: se hace rodar un cubo por la
  red) y cuatro de 5 o 7 cuadrados.
- **Contextos**: `generarDatos` solo da volúmenes con 2 cifras decimales como mucho (`maxCifras`). Motivo: en inglés,
  `proporcion.js` rechaza «451.375» (¿millares o decimal?), así que no se puede pedir una respuesta así.

## Trampas para las prácticas

- **Esferas con π ≈ 3,14**: el volumen solo sale con dos decimales o menos si el radio es múltiplo de 1,5 (3; 4,5; 6;
  7,5; 9…). Por eso la pelota de tenis tiene un único caso exacto y la canica también. La 44 tendrá que aceptar un
  redondeo (y decir a cuántas cifras) o vivir con pocos radios. Lo mismo, más suave, en los conos (`3 | r²·h`).
- **Los cubos de arista decimal** dan tres cifras decimales (2,5³ = 15,625): en los contextos, las aristas son enteras.
- **El perfil** solo es inequívoco si el enunciado dice «desde la izquierda» (o se usan figuras simétricas).
- **`contar-lo-que-se-ve`** depende del dibujo: se calcula con el mismo giro por defecto que `perspectiva`.
- Volúmenes de los poliedros regulares (salvo el cubo) y áreas de tetraedro, octaedro, dodecaedro e icosaedro **lanzan**: no
  salen exactos en 2.º.
- Un cono muy aplastado (r = 12, h = 5) se dibuja, pero apenas se ve la cúspide: los generadores de la 43 y la 44
  deberían quedarse con h ≥ r/2.

## Cotas de realismo (todas en `CONTEXTOS`, `LLENADOS` y `ESTIMACIONES`, con su porqué en el fichero)

Lata 250-800 mL · vaso 200-300 mL (ficha 45) · depósito 500-6500 L · caja de zapatos 4-11 L · brick 0,9-1,2 L ·
acuario 30-200 L · piscina municipal 300-2500 m³ (ficha 45) · piscina de casa 20-80 m³ · cucurucho 60-160 mL ·
balón (r 9-11 cm) 3-6,5 L · pelota de tenis 100-200 cm³ · canica 0,5-15 cm³ · tienda 1,5-6 m³ · silo 70-650 m³ · cubito
8-125 cm³ · caja de regalo 1-27 L · tubo de PVC de 0,4 a 1 cm de grueso · caja de mudanza con la diagonal entre 60 y
150 cm (y d y D enteras). Grifos de 6 a 12 L/min (ficha 45) y mangueras de 15 a 25 L/min. El test genera 3000 casos por
contexto y comprueba la cota por otro camino (Math.PI y el volumen en coma flotante) y otra vez con el volumen exacto.

## Comprobado

- Tests: cada función contra casos a mano y 3000 al azar con semilla fija (áreas y volúmenes contra las fórmulas en coma
  flotante; recuentos del modelo 3D contra las fórmulas de clase; cambios de unidad contra potencias de 10; vistas de
  policubos contra la proyección cubo a cubo; los 35 hexominós y los 11 que cierran; la misma red girada, la misma
  clave). Los errores con nombre dan otro valor o null; `distractores` nunca deja dos equivalentes. Las figuras: SVG bien
  formado, rótulos dentro y sin pisarse, 12 px o más a 375 px, alt sin el nombre del cuerpo; el cilindro, a escala (±1 %).
- **Roto una vez cada comprobación** (16 mutaciones, script en la sesión): las detecta todas salvo una, «quitar el filtro
  de fuera de rango en las estimaciones», que con los datos de ahora es equivalente (ningún rango creíble abarca un factor
  10); la propiedad se comprueba directamente (una sola opción dentro del rango).
- **Chrome** (headless): las dos hojas de muestra a 1200 px y con cada figura en una caja de 375 px, miradas figura por
  figura. Arreglado tras mirarlas: el prisma triangular (una arista oculta detrás de una visible → giro por defecto
  elegido), los rótulos de altura y apotema de la pirámide (se pisaban), la base de arriba de los desarrollos de prismas
  (salía dentro de la tira), el radio del hueco del tubo (pisaba al de fuera) y el tetraedro.

## Lo que no se ha comprobado

- Nada interactivo: la pieza no tiene toques ni arrastres (las prácticas de CUE son de campo o de elegir).
- Las hojas del reparto SEG de 2.º no tienen aún ejercicios de cuerpos con datos que excluir: `CASOS_HOJA` es cosa de
  cada práctica.
