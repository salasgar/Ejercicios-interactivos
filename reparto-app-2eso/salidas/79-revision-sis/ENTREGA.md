# ENTREGA 79 — Revisión de las prácticas de 2.º del tema SIS (Sistemas de ecuaciones)

Sesión `s-20270101T162521-d5a5de6e` (1-1-2027, desde las 16:25 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).
`npm test`: **4776/4776**, código de salida 0. Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las seis
siguen con `disponible: false`.

## Veredicto

| id | Práctica | Ejercicios | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 134 | `2e-dos-incognitas` | 3 | **APROBADA** | sin repetir la línea «Haz la multiplicación» cuando no hay nada que multiplicar — 6b99b87d |
| 135 | `2e-metodos-sistemas` | 5 | **APROBADA** | sin «x = −5 → x = −5 : 1» ni «x = 5 → x = 5»; «Replace y with» (era «Substitute y by»); en el ej. 5 se dice cuándo se simplifica una ecuación al prepararla («−2x − 2y = 8» pasaba a «−x − y = 4» sin decirlo) — 2f68f27e |
| 136 | `2e-sistema-grafico` | 3 | **APROBADA** | «El sistema **no** tiene ninguna solución» (decía «tiene ninguna»); «y = −2 e y = 3» (era «y y = 3»); sin «+ 0» al comprobar en y = −x; sin repetir la línea en la tabla — e990d0ac |
| 137 | `2e-problemas-sistemas` | 3 | **APROBADA** | «una camiseta / una gorra / una revista» (decía «un camiseta»); «No se puede vender media entrada» (era «se pueden»); qué dice cada ecuación en artículos y en el rectángulo (decía «las dos cantidades juntas» para «2 libros y 3 revistas…»); por qué no vale la solución, sin decir «enteras» de unos kg negativos; **ningún distractor del ej. 1 lo cumple la solución del problema** (salían 24 de 20 000 con las dos ecuaciones proporcionales, p. ej. 2x + 4y = 6 y 2x + 4y = 6) — d93d1207, e72f1f7c |
| 178 | `2e-leelo-sis` | 4 | **APROBADA** | el glosario del «No lo sé» del ej. 3 en inglés traducía del inglés al inglés («solve = solve»): ahora «solve = resolver» en los dos idiomas; sin punto doble al final — a7018020 |
| 179 | `2e-errores-sis` | 4 | **APROBADA** | «No lo sé» de los ej. 2 y 3: paréntesis solo en los negativos («2x + (4x)», «1·(1) − 4·(6)» → «2x + 4x», «1 − 4·6») y «El número de la y es 1 en la 1.ª…» (decía «Las y son y y y»); el ej. 4 ahora consulta la reserva de la práctica (regla 10) — c595f71d, df3f565c |

Ninguna reabierta: todo lo encontrado era pequeño. La 84 puede poner `disponible: true` a las seis.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 440 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, y comprueba por un **segundo camino propio**: las ecuaciones se leen con un evaluador aparte (no
`polinomios.js`) y el sistema se resuelve por Cramer. Por ejercicio:
- la respuesta buena (valor, despeje, par, método, corte, tipo de sistema, resto de la resta, valor del hueco) y que la
  explicación acabe con ella;
- exactamente una opción buena **por valor** (pares que cumplen las dos ecuaciones; sistemas que tienen la solución del
  problema; ecuaciones que dan la misma x en «Caza el error»; despejes iguales como expresión), y opciones distintas entre sí;
- los errores con nombre: distintos de la buena, reconocidos por `error…()`, con nombre y pista en los dos idiomas y un id
  válido para el registro (86 ids en las seis);
- formas equivalentes que teclea el alumno: `−3`, `3/1`, `y = 3`, `6/2`; en el despeje, `(6 − x)/5`, `6/5 − x/5`, `−x/5 + 6/5`,
  `(−1/5)x + 6/5`, `−1/5·x`, `−1/5*x`, `1,2 − 0,2x`, `(6 − x):5`, `y = …`. Todas se dan por buenas; `1/5x` se rechaza con el
  aviso «¿La letra va arriba o abajo? Escribe x/2 o (1/2)x» (decisión de la pieza 08, ambigua de verdad);
- cotas de realismo por contexto (edades, entradas, billetes, granja, mezcla, artículos, rectángulo; el mayor número del
  enunciado contra `COTAS[ctx].max`), y en el ej. 3 de problemas que «media» solo salga donde se cuentan unidades y que
  «negativa» y «sin solución» lo sean de verdad;
- textos (enunciado y «No lo sé» en los dos idiomas; uno de cada cuatro ítems en los dos): restos, `×`, coma decimal en
  inglés, punto decimal en español, `÷` en español y `:` en inglés, guion como signo, dos signos seguidos, `1x`, `+ 0`.

**Resultado: 0 fallos** tras los arreglos (antes: el distractor proporcional del ej. 1 de problemas, 24 + 8 de 20 000).
Variedad: el ítem más repetido, 6,8 % de los 3000 primeros (`2e-leelo-sis` ej. 4, 16 frases); el resto, por debajo del 1 %.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma. Leídos los 660 enunciados con sus opciones; las explicaciones,
8 por ejercicio en cada idioma de dos incógnitas, métodos, gráficos y problemas, 4-5 en Léelo y Caza el error (que las tienen
de plantilla). **Todas las cuentas comprobadas una a una** (sustituciones, reducciones con sus multiplicaciones, despejes,
preparaciones con paréntesis y denominadores, comprobaciones). De ahí salen los arreglos de la tabla. Las 16 frases de
«Completa» (Léelo, ej. 4) y sus 48 distractores, revisados uno a uno: ninguno encaja.

Requisitos (nada que no se haya dado): cada práctica usa solo lo de sus ids y sus requisitos del TSV (despejar antes de
sustituir e igualar; comprobar un par antes de reducir; elegir método antes de preparar; plantear antes de resolver e
interpretar). **Un aviso para la 86 (temporización)**: 2E-SIS-09 (`2e-sistema-grafico` ej. 1) requiere 2E-FUN-01, las
coordenadas en los cuatro cuadrantes, que es del tema FUN y va **después** de SIS en `UNIDADES_2`. La práctica no lo supone
explicado (el enunciado dice qué tocar y el «No lo sé» lee los puntos como «(−5, 0)»), pero al temporizar conviene dar las
coordenadas antes del método gráfico o dejar esta práctica para después de FUN-01.

### 3. Cobertura
Las 16 destrezas 2E-SIS-01 a 16 de `docs/practicas-2eso.md` se practican donde dice el plan, con la interacción que pide:
01 escribir el valor; 02 elegir el par; 03 escribir el despeje (se compara como polinomio); 04-06 y 08 dos casillas; 07 tres
botones, solo sistemas con un método claro (los de reducción, sin ningún coeficiente ±1); 09 tocar dos puntos o completar la
tabla; 10 tocar el corte; 11 tres botones, por la gráfica o por el `0 = 5` / `0 = 0`; 12 elegir el sistema; 13 dos casillas;
14 elegir la interpretación; 15 y 16, Léelo y Caza el error.

### 4. Papel
**No hay hojas ni exámenes de 2.º del tema SIS** en `mat/2º ESO/apuntes-2eso-bilingue/` (solo las tres infografías de la tarea
14 del reparto SEG: método gráfico, los tres métodos, problemas). Reserva vacía en las seis (`CASOS_HOJA = []`,
`HUELLAS_EXAMEN = ∅`), como debe; los generadores la consultan (el ej. 4 de Caza el error, desde esta tarea).
Notación cotejada con las infografías: `·` para el producto, «e y» («x = … e y = …»), sustitución/igualación/reducción,
*substitution* y *elimination*, tabla de valores y punto de corte: igual. **Una diferencia**: la infografía dice
***equalization*** (lo fijó su ficha) y la app dice ***equating*** (lo fijó el inventario de la 01). Ver «Para Juan Luis».
Los ejemplos de las infografías (x + y = 5, x − y = 1; 3x + 2y = 11, x − y = 2; el teatro de 90 entradas) no son casos de hoja
ni de examen: no se reservan.

### 5. Chrome
Subagente (Sonnet) con copia `git archive` de HEAD en `/tmp/p2e79/arbol` (parche `window.__item` solo en la copia), servidor
con hilos y Chrome sin ventana por CDP, Firestore bloqueado. **88/88 combinaciones** (22 ejercicios × 375/1200 px × es/en),
cada una con introducción, enunciado, un **fallo**, un **acierto** y «No lo sé», clics con eventos reales
(`Input.dispatchMouseEvent`, `Input.insertText`; en la cuadrícula, el píxel del cruce calculado con la misma transformación de
`activarPlano`). 352 pasos: **0** aciertos/fallos al revés, **0** errores de JavaScript, **0** desbordes. Capturas miradas por
el subagente (a 375 px todos los pasos en español y enunciado y fallo en inglés; a 1200 px, una o más por ejercicio) y por mí
(el corte a 375 px con su fallo, «Prepara antes» con paréntesis a 375 px, «¿Cuántas soluciones?» a 1200 px): nada cortado,
sin restos, botones de 44 px o más, las dos rectas enteras y la naranja a trazos como dice el texto.
La copia es de antes de mis arreglos, que solo tocan textos de explicaciones y un filtro de distractores (cubiertos por sus
tests y por el barrido repetido); ninguno cambia la interfaz.
Lo único visible: en `plano` las rectas pasan por encima de algunos rótulos de los ejes (el «4» y el «−3» en la captura de
1200 px del ej. 3); se leen, pero ver la propuesta 4.

## Para Juan Luis (una decisión, no urgente)
**¿«Equating» o «equalization» para el método de igualación?** La infografía `sistemas-tres-metodos` (reparto SEG) dice
*Substitution, equalization and elimination*; la app dice *equating* en el nombre del ej. 2 de «Métodos», en el ej. 4 («¿Qué
método?»), en la portada y en el vocabulario de «Léelo en inglés» (*equating = la igualación*, *by equating*). Un alumno que
estudie el vocabulario de la app y luego mire la infografía ve dos palabras. Recomiendo **«equalization method»** en los
nombres (es lo que usan los libros bilingües de aquí y ya está impreso) y dejar el verbo *equate* («equate the two
expressions»), que es inglés corriente. Sea cual sea, cambiarlo es pequeño: 6 textos de `2e-metodos-sistemas` y
`2e-leelo-sis`, la línea 370 de `portada.js` y sus tests (o la infografía, si prefiere *equating*). No bloquea: las seis quedan
aprobadas.

## Propuestas (fuera de mi alcance)
1. **Copias « 2» versionadas**: 137 ficheros `estilos 2.css`, `index 2.html`, `practica 2.js`, `textos 2.js` en las carpetas de
   2.º (esqueletos de la 07 duplicados por la sincronización de iCloud). En este tema, en `2e-sistema-grafico`,
   `2e-problemas-sistemas` y `2e-errores-sis`. No los usa nada, pero GitHub Pages los publica. Propuesta para la 84: borrarlos
   todos de una vez con rutas explícitas (`git rm -- "practicas/2e-…/practica 2.js" …`).
2. El nombre inglés del ej. 3 de `2e-dos-incognitas` es «Make y the subject», pero la mitad de los ítems piden despejar la x.
   «Change the subject» serviría para los dos; está también en `portada.js` (línea 370), que no puedo tocar.
3. (De la 31) `metodoMasComodo` podría devolver «ambiguo» en vez de obligar a cada práctica a evitar los sistemas dudosos.
4. `_comun/graficas.js` (`plano`): un halo blanco (`paint-order: stroke`) en los rótulos de los ejes para que no los tape una recta
   que pase por encima. Es de la pieza común: vale para todas las prácticas con cuadrícula.
