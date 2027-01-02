# ENTREGA 80 — Revisión de las prácticas de 2.º del tema FUN (Funciones)

Sesiones `s-20270102T005619-ca3bd92f` (2-1-2027, de 00:56 a ~01:45 UTC: revisión, barrido, arreglos y un primer Chrome; su reclamo
caducó sin cierre) y `s-20270102T050624-713556e7` (relevo, desde las 05:06 UTC: Chrome repetido en una copia de HEAD, dos arreglos
más vistos en Chrome, barrido repetido y cierre). Opus 5.5, abiertas por el lanzador, sin nadie delante.
`npm test`: **5575/5575**, código de salida 0. Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las ocho
siguen con `disponible: false`.

## Veredicto

| id | Práctica | Ejercicios | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 138 | `2e-coordenadas` | 4 | **APROBADA** | «No lo sé» del ej. 4 sin repetir la línea cuando no hay nada que multiplicar («y = 0 + 5» dos veces), sin «+ 0» (n = 0) ni «−0»; en el del ej. 2, las dos y de la x repetida con «e» («y = 1 e y = 7»; salía «y = 1 / 7», que se lee como una fracción) — 15188214 |
| 139 | `2e-lee-la-grafica` | 4 | **APROBADA** | el ej. 2 (dominio y recorrido) ya no sale con el **taxi**: su eje horizontal se llama «Recorrido» en español (`graficas.js`) y «Da el recorrido» pide los valores del eje vertical; el alumno leería el eje que se llama así — a00b774a; la instrucción fija del ej. 4 en gris (relevo, ver Chrome) — 8c7d0b3f |
| 140 | `2e-crecimiento` | 4 | **APROBADA** | ej. 4: «Nora y Olga salen **a la vez**… cada **ciclista**» (decía «salen juntos… cada uno» con nombres de cualquiera) y «¿Cuántos minutos antes que Bruno llegó?» (era «antes llegó que Bruno»); en inglés, la frase de la solución del ej. 3 con comillas inglesas (salía «…»); los tramos del ej. 1, «de 0 a 3 semanas» (era «0 semanas a 3 semanas») — 3cce6960; las instrucciones fijas de los ej. 1 y 2 en gris (relevo) — 8c7d0b3f |
| 141 | `2e-funcion-lineal` | 4 | **APROBADA** | «No lo sé» del ej. 2 con el divisor negativo entre paréntesis («−1 : (−3)», era «−1 : −3») y «…de la cuadrícula: (−6, 4) y (−4, 3)»; la solución del ej. 1 (tabla), «y = x» y «y = −x» (era «y = 1x», «y = −1x») — 4074ffe2, 57163e28, d26ae3ea; en el relevo, la instrucción fija en gris (8c7d0b3f) y los puntos del alumno en «Has marcado» separados con «; » y no « ; » (ead7a73a) |
| 142 | `2e-rectas-y-modelos` | 3 | **APROBADA** | ej. 2: la función sin «1x» («y = 1x + 4» → «y = x + 4») y el **dinero con céntimos a dos cifras** en el enunciado y la solución («3,50 €», «27,50 €»; salía «3,5 €») — ffbc3597 |
| 165 | `2e-parabolas` | 4 | **APROBADA** | «No lo sé»: sin «+ 0» al sustituir (vértice de y = 2x² − 4x), sin « ; », el aviso de «un negativo al cuadrado da positivo» solo con x negativa, los tres puntos de «dibujar» **con su cuenta** (antes solo la lista), «Como a es negativa, se abre hacia abajo» en el máximo o mínimo desde la expresión; ej. 4: la tabla nombra el objeto del enunciado («Tiles…» con «Side (tiles)»; decía siempre «counters»/«fichas»); en inglés, «y = mx + n» en todas partes, como la infografía y el resto del tema (decía «y = mx + c» en la etiqueta y «mx + n» en la explicación) — aa2d400d, 7cc1ca44; en el relevo, la instrucción fija en gris (8c7d0b3f) y «Has marcado (1, 5); (2, 3); (3, 5)» sin espacio antes del «;», como la solución de debajo (ead7a73a) |
| 180 | `2e-leelo-fun` | 4 | **APROBADA** | «Completa»: ya no sale «In y = x − 10, the number 1 is the ___» (el 1 no se ve en la expresión); sin m = ±1 en las dos frases del número — cfd3ebab |
| 181 | `2e-errores-fun` | 4 | **APROBADA** | ej. 2: el distractor «lee en el otro eje» solo si cae en la cuadrícula (salía «13,92» o «0,75» entre números redondos en el **31 %** de los ítems, y se descartaba sin pensar); su test de la ayuda del ej. 3 sigue a `2e-funcion-lineal` en el paréntesis del divisor — d89cb54b |

Ninguna reabierta: todo lo encontrado era pequeño. La 84 puede poner `disponible: true` a las ocho. Hay una decisión de método
para Juan Luis (el vértice de la parábola, abajo) que no bloquea.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 620 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, idioma alterno y la misma regla que la base contra el ítem repetido (hasta 5 regeneraciones). Comprueba por un
**segundo camino propio**, sin las funciones de solución de la práctica donde se puede:
- coordenadas: el punto y sus formas tecleadas («(3,−2)», «( 3 , −2 )», con «−» o «-»), los errores con nombre; en las tablas
  del ej. 2, cuál es función con un recorrido propio de las x; la unidad buena y que ninguna mala mida lo mismo; el hueco = m·x + n;
- lee la gráfica: `valorEn`/`dondeVale` (única), el dominio o recorrido por los vértices, la continuidad por los extremos de los
  tramos, los cortes evaluando la gráfica, `dentroDeCota`;
- crecimiento: los tramos por el signo de cada tramo, el extremo único por los vértices (y el del cohete en −b/2a), que cada
  gráfica del ej. 3 haga lo que dice su perfil y que los cuatro sean distintos, los tiempos de la carrera;
- función lineal y rectas: una sola opción y = mx (n = 0, m ≠ 0), que los puntos estén en la recta, la pendiente por dos puntos,
  m y n desde los puntos, la predicción con su fórmula y sus cotas (taxi ≤ 60 €, gimnasio ≤ 600 €, depósito que se vacía en
  10-180 min, nunca negativo), una sola opción que es la misma función;
- parábolas: y = ax² + bx + c, una sola gráfica buena, el vértice y el eje por −b/2a, máximo o mínimo por el signo de a, el tipo
  de la tabla del ej. 4 por las diferencias y `dentroDeCota4`;
- Léelo y Caza el error: exactamente una buena; en Caza el error, la buena recalculada y todas las opciones legibles en la cuadrícula.

En todas: opciones distintas entre sí, una sola marcada, ids de error válidos para el registro (`errorValido`), y textos
(enunciado y «No lo sé», uno de cada cuatro ítems en los dos idiomas): restos, `×`, coma decimal en inglés y punto en español, `÷`
en español, dos signos seguidos («: −3»), `1x`, «x + 0», «−0», signo de puntuación suelto, dinero con una cifra de céntimos,
«y = 1 / 7», comillas españolas o letras del español en inglés (salvo las glosas de «Léelo», que lo son a propósito) y la
concordancia «juntos / cada uno» con nombres de cualquiera.

**Resultado: 0 fallos** (repetido por el relevo en HEAD: la misma salida, línea a línea). Para saber que el barrido mira de verdad, lo pasé también por el código de **antes** de mis arreglos
(`git archive 933c9251`, 2000 ítems): encuentra los 23 tipos de fallo arreglados, de 23 × a 1197 × cada uno.
Variedad: el ítem más repetido, **9,5 %** de los 3000 primeros en `2e-crecimiento` ej. 2 (el cohete sale en 1 de cada 5 ítems y
tiene pocas parábolas; la base, además, evita los recientes); luego 5,8 % en «Completa» (20 frases); el resto, por debajo del 3,3 %.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (930 enunciados) con su ítem en crudo y el «No lo sé» de 4-8 por ejercicio
e idioma. **Cuentas comprobadas una a una** (sustituciones, pendientes, ordenadas, vértices, predicciones, tiempos de la carrera,
diferencias de las tablas). De ahí salen los arreglos de la tabla. Las 20 frases de «Completa» y sus 60 distractores, revisadas
una a una: ninguno encaja (los sinónimos slope/gradient, vertex/maximum no van nunca juntos; el test ya lo bloqueaba).

Realismo, además de las cotas del barrido: taxi de 2 a 4 € de bajada y de 1 a 2 €/km hasta 25 km; gimnasio de 20 a 40 € al mes;
fontanero de 25 a 45 €/h; tarjeta de autobús que nunca baja de 2 €; el cohete de agua que sube 20 m en 2 s (h = 5t², coherente con
la caída libre del ej. 4 de parábolas); paseo a 3-6 km/h y bici a 12-24 km/h; aparcamiento por horas de 1 a 3 € la primera.

Requisitos (nada que no se haya dado): cada ejercicio usa lo de su id y lo que requiere en el TSV. **Dos avisos para la 86
(temporización)**: (a) `2e-errores-fun` ej. 4 es el vértice de una parábola (2E-FUN-20), que no está entre los requisitos de
2E-FUN-25 (solo 2E-FUN-14 y 07): como «Caza el error» va al final del tema, basta con no adelantarla; (b) ver la decisión del vértice.

### 3. Cobertura
Las 25 destrezas 2E-FUN-01 a 25 de `docs/practicas-2eso.md` se practican donde dice el plan, con la interacción que pide (tocar el
punto, el tramo, el máximo, los cortes o dos puntos de la recta; escribir valores, intervalos, pendientes, m y n, el vértice; elegir
donde la destreza es reconocer). Tres desviaciones ya explicadas por sus tareas y que doy por buenas: el ej. 2 de coordenadas
enseña **una** gráfica con Sí/No (cuatro planos no caben a 375 px con rótulos de 12 px) y las cuatro opciones quedan para las
tablas; el ej. 3 añade «¿en qué unidad?»; el ej. 3 de parábolas dice «de proporcionalidad directa» donde el plan decía «lineal».
Varios pasos en una respuesta: solo `2e-rectas-y-modelos` ej. 1 (m y n en dos casillas), porque la destreza **es** la expresión
de la recta; el vértice «(x, y)» y las coordenadas son un par en una casilla.

### 4. Papel
**No hay hojas ni exámenes de 2.º del tema FUN** en `mat/2º ESO/apuntes-2eso-bilingue/Functions/` (solo las cuatro infografías de
las tareas 15 y 16 del reparto SEG: coordenadas, leer una gráfica, función lineal y pendiente, función cuadrática). Reserva vacía
en las ocho (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`), como debe; los generadores la consultan. Los ejemplos de las infografías
(y = 2x + 1, el gimnasio de 20 € + 15 €/mes, y = x² con su tabla) no son casos de hoja ni de examen: no se reservan.
Notación cotejada con las infografías: «y = mx + n», «pendiente» y «ordenada en el origen», el producto con `·`, el dominio cerrado
«[0, 24]», «continua = se dibuja sin levantar el lápiz», el aparcamiento que salta, proporcionalidad directa / afín / constante:
igual (y de ahí el cambio de «mx + c» a «mx + n» en el inglés de parábolas). Diferencias que no he cambiado, en «Para Juan Luis».

### 5. Chrome
Chrome sin ventana por CDP sobre una copia `git archive` de HEAD (`/tmp/p2e80b/arbol`, con el parche `window.__item` solo en la copia),
servidor propio en el 8781, Firestore sin tocar. Los scripts son los de la primera sesión (copiados de los de la 79) y están en
`chrome/` con los registros. **124/124 combinaciones** (31 ejercicios × 375/1200 px × es/en), cada una con introducción, enunciado,
un **fallo**, un **acierto** y «No lo sé», clics con eventos reales (`Input.dispatchMouseEvent`, `Input.insertText`; en las cuadrículas,
el píxel sacado de la transformación de la figura). 496 pasos: **0** errores de JavaScript, **0** desbordes, **0** aciertos o fallos al revés; **2** pasos sin feedback, los dos del
driver y no de la app (abajo).

- La primera sesión ya había pasado siete prácticas (todas menos `2e-errores-fun`, que se quedó a medias) por una copia anterior a
  sus arreglos: 0 fallos. El relevo lo repitió entero en una copia de HEAD (3baa1e2b, con todos los arreglos de la primera sesión). Sus dos
  arreglos son posteriores: el de la instrucción en gris llegó a la copia antes de pasar `2e-parabolas` (se ve en gris en sus
  capturas) y después de las otras tres que toca; el del «;» es del final. Los dos son de texto o de clase CSS, con su test.
- **Los pasos sin feedback eran del driver, no de la app** (6 en la primera pasada, 2 en la segunda), en `2e-lee-la-grafica` ej. 4 (cortes con los ejes), siempre con el
  depósito: para el fallo, cuando no hay error con nombre, el driver subía el corte con el eje y un cuadro… por encima del final del eje
  (y = 400 + 100 con el eje hasta 400); no se ponía el punto, «Comprobar» seguía apagado y, en el acierto, el driver quitaba los
  puntos al volver a tocarlos. Arreglado el driver (baja un cuadro si no cabe), quedó un ítem (el de 1200 L en 24 min) en el que el
  primer toque, cerca del borde de arriba de la figura, no llegó. Lo comprobé aparte con dos scripts (`chrome/run-esquina.mjs` y `chrome/dbg-1100.mjs`): **8/8 aciertos** con el depósito
  (cuatro ítems distintos, 375 y 1200 px, es y en; el corte con el eje x en la **esquina** del plano se toca bien) y **4/4 fallos** con
  su feedback; y en ese mismo ítem, tocando (0, 1100) y (24, 0) a mano, se ponen los dos puntos y se enciende «Comprobar». El registro de la primera pasada está en `chrome/registro-2e-lee-la-grafica-v1.tsv`.
- **Lo que vi en las capturas y arreglé** (dos commits con su test, `tests/practicas-2e-fun-instrucciones.test.js`, roto a propósito
  con el código anterior):
  - 8c7d0b3f: la instrucción fija de tocar («Toca la gráfica para poner cada punto; vuelve a tocar un punto para quitarlo», «Toca
    dos puntos de la recta…», «Toca tres puntos de la curva…», la de los tramos y la del punto de crecimiento) iba con la clase
    `.aviso-lectura`, que es **roja** y es para los avisos («no se lee»), y se veía en rojo durante todo el ítem, también debajo del
    «¡Bien!». Ahora va en `.instruccion` (gris, ya definida en las seis hojas de estilo) en `2e-lee-la-grafica` ej. 4,
    `2e-crecimiento` ej. 1 y 2, `2e-funcion-lineal` y `2e-parabolas`. `2e-coordenadas` la deja como está: la borra al primer toque,
    como `2e-sistema-grafico`.
  - ead7a73a: «Has marcado (1, 5) ; (2, 3) ; (3, 5)» con espacio antes del punto y coma, y la solución de debajo sin él; ahora
    «(1, 5); (2, 3); (3, 5)» en `2e-parabolas` y `2e-funcion-lineal`.
- **Capturas miradas por mí** (14 de las 620, una o más de cada práctica): Caza el error ej. 2 fallo y ej. 3 fallo a 1200, ej. 4
  enunciado y «No lo sé» en inglés a 375; Lee la gráfica ej. 3 a 375 y ej. 4 (depósito, acierto y fallo) a 375 y 1200; Coordenadas
  ej. 1 fallo en inglés y ej. 2 fallo a 375; Crecimiento ej. 3 en inglés y ej. 4 fallo a 375; Función lineal ej. 2 «No lo sé» en
  inglés; Rectas ej. 1 fallo a 375 y ej. 3 «No lo sé» a 1200; Parábolas ej. 1 fallo a 375; Léelo ej. 3 en inglés a 375. Nada cortado a
  375 px, figuras con los números del enunciado, el feedback con el error que toca y las cuentas bien (las
  comprobé: la pendiente 2 : 1 y 2/3 con n = −1 + 4 = 3, y = −2x² + 8x − 11 en x = 1, 2, 3, y = 3x + 5 en la tabla, 60 − 40 = 20 min).
  Lo único que no arreglo, porque es de la pieza común, en «Propuestas» (4): el rótulo del final del eje queda debajo del punto.

## Para Juan Luis (dos decisiones, ninguna urgente)
1. **¿Cómo se halla el vértice de una parábola en 2.º?** La infografía `funcion-cuadratica` (reparto SEG) lo busca **en la tabla**
   («dos x con la misma y; el vértice está en medio») y no da ninguna fórmula. La app (`2e-parabolas` ej. 2, modos «vértice desde
   la expresión» y «eje de simetría», y `2e-errores-fun` ej. 4) lo calcula con **x = −b : (2a)**, que explica en la introducción
   y en el «No lo sé», y sus errores con nombre son de la fórmula («te falta el 2 del denominador»). Si en clase se da la fórmula,
   está bien así (y conviene añadirla a la infografía). Si no, hay que rehacer esos «No lo sé» con la tabla: x = 0 y x = −b/a dan
   la misma y (c), y el vértice está en medio; los errores siguen valiendo («no divide entre 2» = no toma el punto medio). Son dos
   prácticas y unas 15 líneas de textos: una tarea pequeña aparte, que no he hecho sin su decisión.
2. **El nombre inglés de la función afín.** La infografía dice ***affine function***; la app dice «**Linear** (y = mx + n, with
   m ≠ 0 and n ≠ 0)» en `2e-funcion-lineal` ej. 4 y «Linear (y = mx + n, with n ≠ 0)» en `2e-parabolas` ej. 3 (decisión de la 37: en
   inglés *linear* es también y = mx, por eso la etiqueta lleva la forma). Las dos cosas son correctas; lo que no conviene es que
   el alumno vea dos palabras. Recomiendo quedarse con la de la app (*linear function* es lo que usa cualquier libro en inglés y
   *affine* casi ninguno de secundaria) y cambiar esa línea de la infografía; si prefiere *affine*, son dos etiquetas de la app y sus explicaciones.

## Propuestas (fuera de mi alcance)
1. **El eje del taxi se llama «Recorrido»** en `_comun/graficas.js` (`EJES.km`). Lo he quitado del ej. 2 de `2e-lee-la-grafica`,
   pero en cualquier otra práctica que pregunte por el recorrido de una función chocaría igual: propongo «Distancia (km)», que
   además es lo que dice en inglés (*Distance*).
2. **`2e-lee-la-grafica` ej. 3 (¿continua o discontinua?)**: las discontinuas salen **siempre** del aparcamiento, cuyo enunciado dice
   «cada hora empezada se paga entera»; las continuas, nunca. Se acierta leyendo el contexto sin mirar la gráfica. Haría falta un
   segundo o tercer contexto con saltos en `graficas.js` (tarifa de envío por peso, un depósito que se rellena de golpe) y algún
   aparcamiento con tarifa por minutos (continua). No lo bloqueo: la gráfica enseña el salto.
3. **Copias « 2» versionadas** (la 79 ya lo dijo para SIS): en este tema, 14 ficheros (`estilos 2.css`, `index 2.html`,
   `practica 2.js`, `textos 2.js`) en `2e-crecimiento`, `2e-funcion-lineal`, `2e-parabolas` y `2e-rectas-y-modelos`. Para la 84,
   con el resto.
4. **Los rótulos del final de los ejes quedan debajo de los puntos** (`_comun/graficas.js`): cuando un corte o un extremo cae en el
   máximo de un eje (el depósito de `2e-lee-la-grafica` ej. 4 corta al eje x en el último valor, 16, 20 o 24 min, y empieza en el
   último de y), el punto de la gráfica y el que pone el alumno tapan la última cifra del rótulo («40●» por «400», «1●» por «16»).
   Se lee antes de tocar y la respuesta sale en el feedback, así que no bloquea; lo arreglaría en la pieza común (dejar un cuadro de
   margen tras el último valor, o apartar el rótulo del punto), no práctica a práctica.
5. La letra de la ordenada en inglés: `graficas.js` escribe «linear (y = mx + c)» en su tabla de tipos y el inventario dice
   «y = mx + c»; las prácticas del tema y la infografía, «y = mx + n». Unificar en la pieza común y en el TSV.
