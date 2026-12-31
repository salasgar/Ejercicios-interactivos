# ENTREGA · Tarea 12 · Pieza común de 2.º: `practicas/_comun/estadistica.js`

Sesión `s-20261231T020356-bc7087bb` («P2E T12 (ALTO)», Opus 5.5, abierta por el lanzador, sin nadie delante),
del 2026-12-31 02:03 al 2026-12-31 02:43 UTC (39 min). **Commit del código: `42b2fefc`.**
`npm test`: **4067/4067, código de salida 0** (`tests/practicas-estadistica.test.js`: 13 tests).

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/_comun/estadistica.js` (nuevo, ~1440 líneas) | la pieza: tablas exactas (también en intervalos), medidas con pasos, cuartiles con el criterio de la infografía y las otras reglas aparte, el lector, los gráficos en SVG (barras, polígono, histograma, sectores) y sus engaños, la hoja de cálculo con sus fórmulas, 42 errores típicos, distractores, huella y los bancos de contextos, variables, estudios y conclusiones. **La API, en su cabecera** |
| `tests/practicas-estadistica.test.js` (nuevo, 13 tests) | casos a mano (los números de las tres infografías de Statistics de 2.º); 3000 casos al azar con semilla fija recalculados por otro camino; figuras; engaños; hoja; errores; huella; contextos y cotas |
| `reparto-app-2eso/salidas/12-pieza-estadistica/muestra.mjs` | escribe la hoja de muestra (43 figuras) en `/tmp/est-muestra/muestra.html` |

No se ha tocado nada más: ni las piezas de 1.º (`geometria.js` y `proporcion.js` se importan), ni el catálogo, ni las
prácticas, ni `src/`. Nada de lo nuevo lo enlaza ninguna página: los alumnos no ven nada.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-estadistica.test.js
node reparto-app-2eso/salidas/12-pieza-estadistica/muestra.mjs        # → /tmp/est-muestra/muestra.html
node -e "import('./practicas/_comun/estadistica.js').then(E => console.log(E.cuartiles([165,152,190,178,140,171,158,200,183]).pasos.map(p => p.es)))"
```

## La API, por grupos (el detalle, en la cabecera del fichero)

| Grupo | Funciones y constantes |
|---|---|
| Tablas | `tablaFrecuencias(datos, { valores })` · `tablaDeFrecuencias([[x, f]…])` · `tablaIntervalos(datos, { inicio, amplitud, k })` · `tablaDeIntervalos([[a, b, f]…])` → `{ tipo, N, filas: [{ x, f, h, pct, F, H, Pct, intervalo, marca }] }` (h y H, `Fraccion`; pct = 35, no 0,35; sin acumuladas en las cualitativas) · `fila` · `acumuladaHasta(t, x, { estricto })` · `datosDeTabla` · `marcaDeClase` · `intervaloDe` · `ordenarDatos` · `esCualitativa` · `tablaExacta` · `N_EXACTOS` (10, 20, 25) · `N_SECTORES` (los que dividen a 360) |
| Medidas | `media` · `mediaExacta` · `moda` (`unica`, `dudosa` si todas empatan; en intervalos, el intervalo modal) · `mediana` (par: la media de los dos centrales; en tabla, por las F) · `rango` · `cuartiles` (`sencillos`) · `posicionCuartil` · `cuartilesOtrasReglas` · `cuartilSinDudas` · `datoQueFalta` · `mediaCon({ anadir, quitar })` (`cambio`: sube, baja, igual) · `datoAtipico` · `medidaRepresentativa`. Todas devuelven `pasos: [{ es, en }]` (se calculan al leerlos) |
| Lo que teclea | `leerNumero(texto, { idioma, unidad, palabras })` · `comprobarNumero(texto, correcta, { como: 'numero' \| 'relativa' \| 'porcentaje' \| 'grados' })` → `{ ok, motivo, error }` · `MENSAJES` |
| Gráficos | `diagramaBarras(t, { eje, desde, paso, valores, resaltar, titulo, variable, nombres, idioma })` · `poligonoFrecuencias(t, { acumulado, cerrar })` · `histograma(t, { poligono, resaltar })` · `diagramaSectores(t, { rotulo: 'pct' \| 'angulo' \| 'f' \| 'ninguno', resaltar })` · `angulosSectores(t)` (con pasos) · `letraPx` · `anchoTexto` · `MAX_LINEAS` |
| Engaños | `ENGANOS` (4, con nombre y explicación en los dos idiomas) · `defectos(fig)` (calculados de los datos de la figura) · opciones `engano` + `desde` / `marcasEje` / `anchos` / `porcentajes` |
| ¿Qué gráfico? | `NOMBRES_GRAFICO` · `graficosQueValen({ tipo, agrupada, objetivo })` → `{ validos, dudosos, noValidos }` |
| Hoja de cálculo | `hojaDeDatos(datos, { encabezado, filasMax })` → `{ celdas, rango }` · `hojaCalculo({ celdas, formula, celda, resultado, idioma })` (SVG) · `formula(fn, rango, idioma, criterio)` · `evaluarFormula(celdas, texto)` (PROMEDIO, MEDIANA, MODA, CONTAR.SI, CONTAR, SUMA, MAX, MIN, CUARTIL, en los dos idiomas) · `FUNCIONES_HOJA` · `PREGUNTAS_HOJA` |
| Errores | `ERRORES_TIPICOS` (42) · `distractores(cands, correcta, { cuartil, datos })` · `NO_ES_ERROR` |
| Huella | `huella` · `normalizarCaso` · `huellaCaso(tipo, datos)` (los datos como multiconjunto: el orden no cambia el caso) |
| Contextos | `CONTEXTOS` (18: 7 discretos, 4 cualitativos, 7 continuos) · `contexto` · `generarDatos(ctx, rng, { n, ns, condicion, conAtipico })` · `generarTabla(ctx, rng, { …, condicionTabla })` · `tablaDeContexto` · `dentroDeCota` · `enunciado(ctx, n, idioma)` · `nombreValor` · `textoDato` · `nombresDe` · `NOMBRES` |
| Variables y estudios | `VARIABLES` (30: 10 de cada tipo) · `VARIABLES_DUDOSAS` · `NOMBRES_TIPO_VARIABLE` · `ESTUDIOS` (8) |
| Conclusiones | `afirmaciones(tabla, ctx)` y `compararGrupos(a, b, { nombres })` → `[{ clave, texto: { es, en }, verdadera }]` |

## Para cada práctica del tema (qué usar)

- **46 `2e-poblacion-y-variables`**: `ESTUDIOS` (ej. 1: población, muestra, individuo, variable y valores; las cuatro
  opciones salen del mismo estudio) · `VARIABLES` + `NOMBRES_TIPO_VARIABLE` (ej. 2; nunca una de `VARIABLES_DUDOSAS`:
  edad, nota, precio, tallas) · ej. 3 (recogida y sesgo): **la pieza no trae banco de recogidas ni de muestras
  sesgadas**; es texto propio de la práctica (no lo pide la ficha 12 y no comparte nada con las demás).
- **47 `2e-frecuencias`**: `generarTabla(ctx, rng, { ns: N_EXACTOS })` (h y % exactos) · `tablaFrecuencias` ·
  `acumuladaHasta(t, x, { estricto: true })` para «menos de 7» · `tablaDeContexto` de un contexto continuo (intervalos y
  marcas) · `comprobarNumero(…, { como: 'relativa' })` (0,35, 7/20 y 35 % valen; «35» a secas es
  `porcentaje-por-relativa`) · errores `relativa-al-reves`, `absoluta-por-relativa`, `porcentaje-por-relativa`,
  `relativa-por-porcentaje`, `acumulada-sin-sumar`, `menos-de-con-el-valor`, `hasta-sin-el-valor`,
  `mas-de-con-la-acumulada`, `marca-extremo-inferior`, `marca-extremo-superior`, `marca-es-la-amplitud`,
  `marca-sin-dividir`, `limite-en-el-de-abajo`. El ej. 4 (tabla con huecos) se deduce de las relaciones de la Tabla.
- **48 `2e-graficos`**: `diagramaBarras` / `poligonoFrecuencias` / `diagramaSectores` (ej. 1; el alt no dice los
  valores: pasa `oculto` con lo que preguntes) · `angulosSectores` + `N_SECTORES` (ej. 2: con esos N el ángulo es entero)
  · `histograma` (ej. 3) · `graficosQueValen` (ej. 4: la buena de `validos`, los distractores **solo** de `noValidos`;
  con una cualitativa sin objetivo hay dos válidos, barras y sectores: no pueden ir juntos en las opciones) · `ENGANOS` +
  `defectos` (ej. 5: una figura con un solo defecto; los otros tres nombres de `ENGANOS`, de distractores) · errores
  `angulo-es-el-porcentaje`, `angulo-es-la-frecuencia`, `angulo-sobre-180`, `porcentaje-por-numero`, `angulo-por-numero`.
- **49 `2e-centralizacion`**: `media` (con `mediaExacta`: la media no se redondea) · `mediana` · `moda` (solo si
  `unica`; nunca si `dudosa`) · `cuartiles` con **n impar** (`sencillos`; ver abajo) · errores `media-entre-n-menos-1`,
  `media-entre-n-mas-1`, `media-sin-dividir`, `media-entre-filas`, `media-de-los-valores`, `media-de-las-frecuencias`,
  `media-sin-frecuencias`, `mediana-sin-ordenar`, `mediana-par-el-de-abajo`, `mediana-par-el-de-arriba`,
  `mediana-es-la-posicion`, `mediana-de-los-valores`, `mediana-es-la-media`, `moda-es-la-frecuencia`, `moda-mayor-valor`,
  `cuartil-sin-ordenar`, `cuartil-es-la-posicion`, `cuartil-q1-por-q3`, `cuartil-es-la-mediana`. **Los distractores de
  cuartiles, siempre con `distractores(…, { cuartil: k, datos })`**: quita los valores que da otra regla.
- **50 `2e-analiza-los-datos`**: `datoQueFalta` + errores `falta-es-la-media`, `falta-sin-restar`, `falta-con-n-menos-1`
  · `mediaCon` (sube, baja, igual) · `generarDatos('minutos', rng, { conAtipico: true })` + `medidaRepresentativa` (ej. 2:
  la buena de `validas`, la mala de `noValidas`; con una cualitativa, solo la moda) · `hojaDeDatos` + `hojaCalculo` +
  `PREGUNTAS_HOJA` + `FUNCIONES_HOJA` (ej. 3: **sin** fórmula en la barra si la pregunta es qué función; los distractores,
  las otras funciones de la lista) · `afirmaciones` y `compararGrupos` (ej. 4: una verdadera y tres falsas; todas
  calculadas, ninguna en el límite).
- **74 «Léelo» y «Caza el error» de EST**: `NOMBRES_GRAFICO`, `NOMBRES_TIPO_VARIABLE`, `ENGANOS` y los `nombre` de
  `ERRORES_TIPICOS` (es/en).

## Decisiones (técnicas, de la pieza)

- **Cuartiles: el criterio de la infografía «Quartiles» del reparto SEG** (`mat/2º ESO/apuntes-2eso-bilingue/
  Statistics/infografias/cuartiles.tex`): con los datos ordenados, Qk en la posición 1 + k·(n − 1) : 4, y con ,5 la
  media de los dos de al lado. Es el de `CUARTIL` / `QUARTILE` de la hoja de cálculo (la infografía lo enseña así), y
  con ,25 o ,75 la pieza interpola igual que la hoja. Hojas de ejercicios de 2.º con cuartiles no hay todavía: manda la
  infografía.
- **Regla de oro en los cuartiles**: la propia infografía avisa de que otras calculadoras dan otro Q1 y Q3 (155 y 186,5
  en su ejemplo). Por eso `cuartilesOtrasReglas` calcula las cuatro reglas que se ven en libros y calculadoras (mitades
  sin la mediana, mitades con ella, (n + 1) : 4 y «el primer dato cuya F supera n : 4»), `distractores` las quita y
  `NO_ES_ERROR` lo dice. Si la 49 prefiere campos donde cualquier regla valga, `cuartilSinDudas(datos, k)` filtra los
  datos en que todas coinciden (con empates en el sitio de los cuartiles).
- **Intervalos [a, b)**, como la infografía («[150, 160) tiene el 150, no el 160»), todos de la misma amplitud. La
  mediana de datos agrupados lanza (no es de 2.º); la media agrupada, con las marcas.
- **Cuadrícula legible**: todo valor dibujado cae en una línea de la cuadrícula (si no, la figura lanza). Líneas de
  1 en 1, 2 en 2, 5 en 5…, como mucho 41 (con n ≤ 40, la de 1 en 1 siempre vale) y números cada 1, 2, 5 o 10 líneas
  (como mucho 11). Con muchas líneas, el gráfico crece en alto (9,5 unidades por línea).
- **Engaños solo a propósito**: un eje que no empieza en 0, unas marcas a mano, anchos distintos o porcentajes que no
  suman 100 lanzan si no se pasa `engano` con su nombre. `defectos(fig)` los calcula de los datos dibujados (no del
  nombre), y el test exige que cada figura engañosa tenga exactamente el suyo y las normales ninguno.
- **Sectores**: desde las 12 en el sentido de las agujas del reloj, en el orden de la tabla; el valor dentro del sector
  si mide 34° o más, fuera si no; la leyenda debajo (en una o dos columnas), sin depender solo del color: el alt dice
  el orden de los sectores.
- **El alt no da la respuesta**: dice el tipo de gráfico, los ejes, la escala y las categorías, nunca los valores de
  las barras, los puntos o los sectores (salvo `valores: true`, que los rotula a la vista).
- **Las medidas dan sus pasos al leerlos** (`get pasos()`): escribir los números en los dos idiomas era el 80 % del
  tiempo de los tests.
- **La media no se redondea** (infografía): `mediaExacta` para elegir datos con media de 2 cifras decimales o menos.
- **Atípicos «claros»**: fuera de [Q1 − 3·RI, Q3 + 3·RI] (el ejemplo de la infografía, 50 entre 5, 8, 8 y 9, lo es).
  `medidaRepresentativa` solo da respuesta si además la media se sale de [Q1, Q3]; si no, `null` (no hay ítem). Con un
  grupo de 25 un atípico apenas mueve la media: el contexto `minutos` con atípico genera grupos de 5 a 9.
- **Moda con empate**: `unica: false` (las dos son moda: `NO_ES_ERROR`); con todas empatadas, `dudosa: true` (unos
  libros dicen «no hay moda» y otros «todas»): no se pregunta. MODA de la hoja da la primera que aparece, como la hoja.
- **Hoja de cálculo en español con `;`** (`=CONTAR.SI(A2:A11;2)`) y en inglés con `,` (`=COUNTIF(A2:A11,2)`), como las
  infografías.

## Trampas para las prácticas

- **Cuartiles con n par**: posiciones con ,25 o ,75, que la infografía no explica (solo enseña la de ,5). La pieza las
  calcula, pero `sencillos` es `false`: la 49, solo n impar.
- **h exactas**: con N fuera de `N_EXACTOS` la frecuencia relativa puede ser periódica (N = 15: 1/15). Para el %, usa
  `ns: N_EXACTOS`; para ángulos enteros, `ns: N_SECTORES`; el rótulo en % de un sector lanza si no sale con una cifra
  decimal.
- **Moda en tablas de contexto**: con pocos datos y pesos parecidos hay empates a menudo. Filtra con
  `condicionTabla: t => moda(t).unica`.
- **`afirmaciones` del tipo «El 35 % de los datos es 1» con N fuera de N_EXACTOS** no salen (el % no es decimal corto).
- **Las tablas discretas de contexto llevan las filas con f = 0 en medio** (`tablaDeContexto`: del menor al mayor, como
  en clase); `tablaFrecuencias` a secas solo pone los valores que aparecen. `afirmaciones` no dice nada de un 0 %.
- **`poligonoFrecuencias(t, { cerrar: true })` solo con intervalos** (en una discreta saldría −1 libros: lanza).
- **El polígono acumulado de intervalos** va por los extremos de arriba (empieza en el primer extremo con 0); el de una
  variable discreta, por los valores.
- **Leyenda de sectores**: las categorías largas (más de ~170 unidades) pasan a una columna; más de 8 categorías
  repiten colores (ningún contexto tiene más de 6).

## Cotas de realismo (todas en `CONTEXTOS`, con su porqué en el fichero)

Discretas: hermanos 0-4 (n 15-30, una clase) · libros en verano 0-5 (15-40) · mascotas 0-3 · goles por partido 0-5 en
20-34 partidos (una liga) · notas enteras 1-10 (no vale para clasificar la variable) · días de deporte 0-7 · personas en
casa 2-6. Cualitativas: deporte, transporte al instituto, fruta y asignatura favoritas (15-40). Continuas: estatura
140-185 cm · salto sin carrera 120-228 cm · 100 m en 12-19,9 s · mochila 3-9,9 kg · minutos al instituto 2-34 (atípico de
45 a 60, en grupos de 5 a 9) · máximas de abril en Murcia 17-31 °C (n = 30, los días de abril) · horas de sueño
6-10,5 h. El test genera 3000 casos por contexto y comprueba la cota por otro camino (coma flotante contra la cota
escrita, las cifras decimales) y rompe a mano cada cota.

## Comprobado

- **Tests**: cada función contra los casos de las infografías y contra 3000 al azar con semilla fija (tablas contra un
  recuento con `Map`; media, mediana y rango en coma flotante; cuartiles contra la fórmula de CUARTIL.INC; las mitades
  por otro camino; el dato que falta quitando uno y recuperándolo; intervalos dato a dato; fórmulas de la hoja contra
  las medidas). Los 42 errores dan otro valor o null en 3000 casos, y todos salen alguna vez; `distractores` nunca deja
  la correcta, dos iguales ni (en cuartiles) un valor de otra regla. Figuras: SVG bien formado, rótulos dentro y sin
  pisarse, 12 px o más a 375 px, cada valor en una línea de la cuadrícula; 200 figuras al azar por contexto.
- **Roto una vez cada comprobación** (22 mutaciones, script fuera del repositorio: cambiar la regla de los cuartiles, la mediana par, la media de tabla entre filas, h = f/(N + 1), la acumulada estricta, los intervalos cerrados por la derecha, la cuadrícula sin exigir valores en línea, los engaños, los distractores con la correcta o con otra regla, la cota continua, el % en la relativa, los rótulos encima del 0, los grados, la mitad justa, la huella sin ordenar, CONTAR.SI, la marca, el ángulo con 180°, el alt con los valores y el atípico. **Las 22, detectadas**).
- **Chrome** (headless: la hoja de muestra (39 figuras) a 1200 px y cada figura en una tarjeta de 343 px de un móvil de 375 px, miradas una a una. Arreglado tras mirarlas: el polígono «cerrado» de una discreta ponía un punto en −1 libros (ahora cerrar solo vale en intervalos), el % salía con líneas de 1 en 1 (ahora el paso más grande con 4 líneas o más: 5 en 5), los rótulos del eje horizontal pisaban el «0» del vertical, y faltaba la unidad en el rótulo del eje (`nombreVariable`)).

## Lo que no se ha comprobado

- Nada interactivo: la pieza no tiene toques ni arrastres (las prácticas de EST son de campo o de elegir; el «recuento»
  de la 47 es una tabla con huecos, que monta la práctica).
- Las hojas de ejercicios del reparto SEG de 2.º no tienen aún estadística con datos que excluir: `CASOS_HOJA` es cosa
  de cada práctica.

## Pregunta abierta (no bloquea)

- La de la 01: si el departamento no da cuartiles (su resumen solo dice media, moda y mediana), el ejercicio 4 de la 49
  se oculta. La pieza los trae igual.
