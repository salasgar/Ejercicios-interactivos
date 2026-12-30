# ENTREGA · Tarea 08 · Pieza común de 2.º: `practicas/_comun/polinomios.js`

Sesión `s-20261230T222834-3f69f8d7` («P2E T08 (ALTO)», Opus 5.5, abierta por el lanzador, sin nadie delante),
2026-12-30/31. **Commit del código: `45291a97`** (3 ficheros nuevos: la pieza, su test y el script de la hoja de muestra).
`npm test`: **3985/3985 sin el test de la 09** (código de salida 0). Con él, 4001/4002: el que falla es
`tests/practicas-graficas.test.js` («temperatura: fuera de su cota»), de la tarea 09, que está en curso en este mismo
árbol y aún no se ha comiteado. No es de esta tarea ni lo he tocado.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/_comun/polinomios.js` (nuevo, ~1900 líneas) | la pieza. **La API, en su cabecera** (es la de verdad; abajo, el resumen) |
| `tests/practicas-polinomios.test.js` (nuevo, 21 tests) | casos a mano; 3000 casos con semilla fija por operación, por generador y por forma; errores típicos; figuras; huella |
| `reparto-app-2eso/salidas/08-pieza-polinomios/hacer-muestra.mjs` | la hoja de muestra (12 figuras y la escritura en HTML), que sale en `/tmp/p2e08-muestra/` |

No se ha tocado nada más: ni `algebra.js`, ni `fracciones.js`, ni ninguna pieza de 1.º (se importan `Fraccion`,
`htmlRaya`, `htmlFraccion` y `aTexto` de `fracciones.js` y `huella` de `proporcion.js`), ni el catálogo, ni las
prácticas, ni `src/`.

## La API, en resumen

| Grupo | Qué hay |
|---|---|
| Polinomio | `polinomio(x)`, `monomio(coef, { x: 2 })`, `variable('x')`, `desdeCoeficientes([2, −3, 1])`, `P0`, `P1`. Inmutable, **reducido y ordenado** (grado de mayor a menor; a igual grado, por orden alfabético: x² + xy + y²); coeficientes `Fraccion` irreducibles; una o varias letras. Métodos: `terminos`, `monomios`, `letras`, `grado`, `gradoEn`, `coeficiente({ x: 2 })`, `terminoIndependiente`, `coeficientePrincipal`, `esCero`, `esConstante`, `esMonomio`, `esEntero`, `sumar`, `restar`, `multiplicar`, `porNumero`, `opuesto`, `potencia`, `dividirEntreMonomio` (o null), `evaluar(v \| { x, y })`, `sustituir('y', q)`, `factorComun()` → `{ factor, cociente, trivial }`, `equals`, `clave`, `aTexto({ orden })`, `aHtml({ orden })` |
| Monomios | `esMonomio`, `coeficienteDe`, `parteLiteral`, `gradoDe`, `sonSemejantes`, `dividirMonomios`, `monomioATexto` |
| Factor común e identidades | `revisarFactorComun(p, factor, cociente)` → `{ valido, completo, motivo }` (con el menos también vale; sin sacarlo todo, `completo: false`); `identidadNotable(p)` → `{ tipo, u, v, texto }` o null |
| Sucesiones y funciones | `terminoGeneral(lista, 'n', { desde })` (lineal o cuadrático, o null), `tablaDeValores(p, xs)`, `vertice(p)` → `{ x, y, maximo }` |
| Lector | `leerExpresion` = `leerPolinomio` → `{ ok, valor, ast }` o `{ ok: false, motivo, mensaje: { es, en } }`; `deTexto`; `leerEcuacion`; `leerNumero`; `leerSoluciones` (conjunto: «−2, 1», «x = 3 o x = −3», «±3», «no tiene solución»); `MENSAJES` (22 motivos); `MAX_EXPONENTE` = 12. **Sin `eval` ni `Number(texto)`** (un test lo comprueba en la fuente) |
| Escritura tal cual se escribió | `escribir(ast, { html, idioma })` (en HTML, la raya de `htmlRaya`; la coma decimal en español y el punto en inglés), `astDe(x)`, `sumandos(ast)` |
| Ecuaciones | `ecuacion(izq, der)` / `Ecuacion`: escrita (`izq`, `der`) y reducida (`izqP`, `derP`); `reducida`, `letras`, `grado`, `resolver()` → Resultado, `coeficientes()` → `{ a, b, c }`, `formasValidas()` (esa y la opuesta), `esSolucion`, `equivalente`, `clave`, `aTexto(idioma)`, `aHtml(idioma)` |
| Resultados | `{ tipo: 'una' \| 'dos' \| 'ninguna' \| 'infinitas', numero, soluciones (ordenadas) \| null, doble, discriminante, irracional }`; `resultado([…])`, `NINGUNA`, `INFINITAS`, `mismoResultado` (**por conjunto**), `raizRacional` |
| Sistemas | `sistema(e1, e2, { letras })` / `Sistema`: `formaGeneral()` → `[{ a, b, c }]` de a·x + b·y = c, `resolver()` → `{ tipo, clase, numero, solucion: { x, y } }`, `esSolucion`, `clave`, `aTexto` (una por línea), `aHtml` (con la llave y estilos en línea); `despejar(ec, letra)`, `despejadaEn(ec)`, `metodoMasComodo(s)` |
| Generadores | `generarPrimerGrado(rng, { forma: simple \| parentesis \| denominadores \| mixta, solucion: entera \| fraccion, tipo: una \| ninguna \| infinitas })`; `generarSegundoGrado(rng, { forma: completa \| sin-b \| sin-c \| preparar, soluciones: enteras \| fracciones, tipo: dos \| una \| ninguna, desordenada })`; `generarSistema(rng, { forma: general \| una-despejada \| dos-despejadas \| opuestos \| iguales \| parentesis \| denominadores, tipo, sinUnos })`. `COTAS`, `mayorNumero(texto)` |
| Errores | `ERRORES_TIPICOS` (**43**), `distractores(cands, correcta, { validas })`, `mismaRespuesta`, `hayEquivalentes`, `NO_ES_ERROR` |
| Figuras | `modeloDeAreas({ filas, columnas, aEscala, longitudLetra, ocultar, rotularCeldas, rotularLados, idioma, oculto, alt })`, `patron({ a, b, figuras, resaltar, idioma, oculto, alt })`, `anchoTexto` |
| Huella | `huella`, `normalizarCaso`, `huellaCaso(tipo, datos)` |

### Los 43 errores típicos (el id vale como `error` de `api.responder`)

- Identidades, `fn(u, v)` para (u + v)² o (u + v)(u − v), v con su signo: `cuadrado-sin-doble-producto`,
  `doble-producto-sin-2`, `signo-doble-producto`, `cuadrado-negativo`, `coeficiente-sin-elevar`,
  `suma-por-diferencia-mas`, `suma-por-diferencia-como-cuadrado`.
- Monomios y polinomios: `sumar-exponentes-al-sumar`, `juntar-no-semejantes`, `multiplicar-exponentes`,
  `sumar-coeficientes-al-multiplicar`, `dividir-exponentes`, `restar-solo-el-primero`, `restar-sumando`,
  `distributiva-solo-primero`, `distributiva-signo`, `producto-sin-cruzados`.
- Factor común (devuelven `{ factor, cociente }`): `factor-comun-incompleto`, `factor-comun-sin-dividir-letras`,
  `factor-comun-sin-el-uno`.
- Primer grado, `fn(ecuacion)` → Resultado: `transponer-numero-sin-signo`, `transponer-letra-sin-signo`,
  `despejar-al-reves`, `despejar-restando`, `despejar-signo`, `parentesis-solo-primero`,
  `menos-parentesis-solo-primero`, `mcm-solo-al-primero` (el denominador que no multiplica a todo el binomio),
  `sin-multiplicar-enteros`, `menos-delante-de-fraccion`. Los cinco últimos trabajan sobre la ecuación **tal como
  está escrita** (el ast), no sobre la reducida.
- Segundo grado: `raiz-solo-positiva` (x² = 9 → 3), `raiz-sin-dividir-entre-a`, `perder-la-solucion-cero`,
  `factor-comun-signo`, `formula-sin-menos-b`, `formula-entre-a`, `formula-entre-2`, `discriminante-mas-4ac` (puede
  dar «no tiene solución», que es una opción válida como distractor).
- Sistemas, `fn(sistema)` → `{ x, y }`: `sustitucion-sin-parentesis`, `despejar-signo-sistema`,
  `despejar-sin-dividir`, `reduccion-sumar-constantes`, `reduccion-sin-multiplicar-c`. Ninguno es posicional
  (intercambiar x e y): la ficha 31 lo prohíbe.

Cada uno devuelve `null` cuando no se aplica o cuando da lo mismo que la buena (`siDistinto`). Lo comprueba un test
sobre 3000 ítems generados (59 268 veces se aplica uno, y ninguna da la buena).

## Decisiones que tienen que conocer las prácticas

1. **Igualdad por valor.** `p.equals(q)` compara coeficientes, que para polinomios con coeficientes en Q es lo mismo
   que por valor: `2(x + 3)` = `2x + 6`, `x/2` = `0,5x` = `(1/2)x`. Las soluciones se comparan **por conjunto**.
   Las factorizaciones, por producto y por factor salvo el signo: `2x(3x − 2)` y `−2x(−3x + 2)` son la misma
   respuesta, y `x(6x − 4)` no (está incompleta). Para «a, b y c» (ficha 29), `formasValidas()` da las dos formas que
   valen; **las proporcionales (dividir todo entre 2) no las da**: si la práctica las acepta, que lo decida ella y lo
   diga en su ENTREGA.
2. **`1/2x` se rechaza** («¿la letra va arriba o abajo?»), como en `algebra.js` de 1.º; `x2` también («¿2x o x²?»).
   `3x/4` es (3x)/4.
3. **`leerSoluciones`: la coma separa soluciones solo si va seguida de un espacio.** «1,5» es el decimal 1,5 y «1, 5»
   son dos soluciones. La ficha 29 pide dos casillas, así que lo normal será `leerNumero` en cada una.
4. **`metodoMasComodo` devuelve null cuando no hay uno claramente mejor** (dos despejadas en letras distintas;
   ninguna despejada y algún coeficiente ±1, porque entonces sustitución también es cómoda; ningún par opuesto o
   igual). «Las dos despejadas en la misma letra» da igualación, como dice el plan, aunque sustituir una en la otra
   sea en la práctica lo mismo: si la revisión de la 31 cree que eso son dos respuestas, que no se pregunte.
5. **Generadores.** Soluciones enteras de −9 a 9 sin el 0 (primer grado), fracciones de denominador 2 a 5; segundo
   grado, raíces de módulo 12 como mucho y denominador 2 o 3 (4 en «preparar»); sistemas, enteras de −7 a 7. Ninguna
   ecuación de primer grado tiene los dos miembros escritos igual. En «mixta», el número de delante del paréntesis y
   el denominador no tienen factor común (nada de `4(x − 8)/4`). `preparar` no mira `soluciones` (salen las que salen,
   siempre exactas). La variedad, medida con 3000: la más corta es ax² + c = 0 con dos soluciones enteras (70 enunciados
   distintos, el que más sale lo hace el 2 % de las veces); las demás, de 200 a 2978 distintos.
6. **`modeloDeAreas` a escala solo con términos positivos de grado ≤ 1.** La letra mide 1,25 veces el número mayor
   (como poco, 2,5), para que (x + 3)² no parezca decir que x < 3. Si con eso los rótulos no caben, sale la tabla de
   celdas iguales, que es también el «método de la tabla» de la ficha 58. El alt avisa de que no está a escala.
7. **`patron` lleva en el alt el número de cuadrados de cada figura dibujada**, porque un alumno ciego no puede
   contarlos. Si un ítem pregunta por una figura dibujada, se pasa `oculto` (lanza si el alt la da) o un `alt` propio.
   `resaltar: false` pinta todos los cuadrados del mismo color (el color distinto de los b fijos es una pista).
8. **`huellaCaso` normaliza por valor**: `2(x + 3) = 10`, `2x + 6 = 10` y `x + 3 = 5` dan la misma huella (es la
   ecuación reducida primitiva). Para los casos reservados de examen eso excluye de más, que es lo prudente.

## Lo que no trae (y quién lo hace)

- **Contextos de problemas** (edades, monedas, mezclas, tarifas): son de cada práctica (28, 33, 38), cada contexto con
  su cota y su test, como `contextos_mcd_mcm.js`. La ficha no los pedía en la pieza.
- **Los pasos del «No lo sé»** (resolver paso a paso, sustitución, igualación, reducción): cada práctica escribe su
  `explicacion`. Si varias acaban escribiendo lo mismo (las 27, 29 y 31), **propuesta**: un `pasos()` para `Ecuacion`
  y `Sistema` en una revisión de la pieza, como `q.pasos()` de `algebra.js`.
- **El diagrama de flujo** (ficha 60, ALG-34) y **las gráficas** (que son de `graficas.js`, la 09).
- **La lectura en palabras de un polinomio** (para «Léelo en inglés» de ALG, la 69): no la pedía la ficha. Si la 69 la
  necesita, la escribe en su `logica.js`.

## Cómo se ha comprobado

- `node --test tests/practicas-polinomios.test.js`: 21 tests, unos 24 s (casi todo, los 3000 casos de cada
  generador). Las operaciones se comprueban por otro camino: evaluando en puntos al azar, a mano y con la
  sustitución (para los sistemas, `despejar` + `sustituir` + `Ecuacion.resolver`, que no es Cramer); las de segundo
  grado, también con Vieta.
- **Fallos provocados**: rompí 14 comprobaciones una a una (escribir `1x`, soluciones sin ordenar, la constante mal
  calculada en el generador, errores sin filtrar la buena, rótulos pegados, un cuadrado de más en el patrón, la huella
  por texto, x e y cambiadas en los sistemas, aceptar `x2`, el producto en el alt, el factor común sin letras, el
  vértice con el signo cambiado, reducción con coeficientes ±1, distractores con la buena) y **los tests detectaron las 14**.
  El fichero quedó restaurado (lo comprobé con `cmp`).
- **Chrome** (headless, sin quedar procesos abiertos): `/tmp/p2e08-muestra/index.html`, capturas `muestra-375.png` y
  `muestra-1200.png`, miradas figura a figura. Ahí se vio que la x de (x + 3)² salía más corta que el 3, y se cambió la
  longitud de la letra (punto 6). Todo cabe a 375 px, sin rótulos que se pisen. A 1200 px, cada figura ocupa 360 px como
  mucho. La llave del sistema en HTML es un borde redondeado: se lee, pero es sencilla.

## Lo que no se ha podido comprobar

- No hay ninguna práctica que use la pieza todavía, así que las zonas de toque (las `celdas` del modelo de áreas) no
  se han probado con clics.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-polinomios.test.js
node -e "import('./practicas/_comun/polinomios.js').then(P => { const q = P.leerEcuacion('(x + 1)/2 − (x − 3)/4 = 3').valor; console.log(q.aTexto(), '→', q.resolver().soluciones.map(String), P.ERRORES_TIPICOS['menos-delante-de-fraccion'].fn(q).soluciones.map(String)) })"
node reparto-app-2eso/salidas/08-pieza-polinomios/hacer-muestra.mjs && open /tmp/p2e08-muestra/index.html
```
