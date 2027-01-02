# ENTREGA 75 — Revisión de las prácticas de 2.º del tema ENT (Enteros, potencias y raíces)

Sesión `s-20270102T040711-5ba8c71f` (2-1-2027, desde las 04:07 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).
`npm test`: **5541/5541**, código de salida 0 (los 13 fallos ajenos que dejó la 66 ya no salen). Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las siete
siguen con `disponible: false`.

## Veredicto

| id | Práctica | Ej. | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test, que falla contra el código de antes) |
|---|---|---|---|---|
| 117 | `2e-combinadas-enteros` | 4 | **APROBADA** | ej. 4, el «No lo sé» del cálculo mental encadenaba una igualdad falsa («−35 − 30 = −65 + 2 = −63»; ahora «−35 − 30 + 2 = −65 + 2 = −63»), decía «100 = 100:» con el 100 escrito y no decía «10² = 100» al dividir entre 10² — f4603ec3 · ej. 3, **realismo**: la temperatura llegaba a −40 y 50 °C y a 40 grados de diferencia en una mañana; ahora de −30 a 45 °C y 20 grados como mucho entre la más alta y la más baja (la cota orientativa de 1.º, `reparto-practicas-u2/proyecto.md`) — b6964253 · inglés: *index* en sus frases de error (decía *exponent*, como ninguna otra del tema) — f74e0b3c |
| 118 | `2e-potencias` | 4 | **APROBADA** | feedback ligado al error (regla 4): una frase por error con nombre, con los números del ítem («Has multiplicado los exponentes (6 · 4): en un producto de la misma base se suman»); antes el fallo decía «Tú has escrito…» y la explicación general, y en el ej. 1 ni siquiera lo escrito; el «No lo sé» de −aⁿ acababa en «−125 = −125» — ea9809ee · *index* en el detalle del ej. 3 (decía *exponent*) — f74e0b3c · casos de la hoja — 4d361805 |
| 119 | `2e-raices` | 5 | **APROBADA** | «La respuesta es no existe» → «La respuesta es «no existe»»; «Probamos con una decimal» → «una cifra decimal» (*decimal* es masculino); «10000 m²» → «10 000 m²» / «10,000 m²»; √49 sin paréntesis con un número solo, como la infografía y las otras prácticas del tema (antes √(49); √(7²), √(−9) y √(36 · 25) los conservan) — fcb45428 · feedback ligado al error en los cinco ejercicios — 0b619eab · casos de la hoja — 4d361805 |
| 155 | `2e-exponente-negativo` | 3 | **APROBADA** | feedback ligado al error; el «No lo sé» del ej. 2 repetía la expresión («−4⁻¹ = −4⁻¹ = −1/4¹ = −1/4») y escribía el exponente 1 — 8920262d · casos de la hoja — 4d361805 |
| 156 | `2e-notacion-cientifica` | 5 | **APROBADA** | ej. 5, el «No lo sé» decía siempre «El cero de delante del exponente no cambia nada: 05 es 5», también con E+15 (sin cero) y con E-07 — 187cc75a · **regla de oro**, ej. 1 y 2: «600.000» (punto de millares, como se escribe en clase) se leía 600 y se daba por mal en «Escribe el número con todas sus cifras»; ahora vale en español en ese campo («0.002» sigue siendo un decimal; la mantisa no cambia); el lector pasa a `logica.js` para probarlo — ad75d020 · feedback ligado al error en los cinco ejercicios — 73e02886 · casos de la hoja — 4d361805 |
| 170 | `2e-leelo-ent` | 4 | **APROBADA** | `estilos.css` traía un selector roto («.elecciones--enteros, potencias y raíces», el nombre del tema metido en la clase: no se aplicaba) y tres reglas que la práctica no usa — ae2b50a1 |
| 171 | `2e-errores-ent` | 4 | **APROBADA** | el «No lo sé» de −aⁿ acababa en «−216 = −216»; el del ej. 1 decía «Un menos delante de un paréntesis cambia el signo…» también sin ningún menos delante de un paréntesis — c41528b7 · casos de la hoja — 4d361805 |

Ninguna reabierta: todo lo encontrado era pequeño (textos, un lector, una cota, la reserva). La 84 puede poner
`disponible: true` a las siete. **Una decisión de Juan Luis** (vocabulario: *exponent* o *index*), no bloqueante: ver «Para Juan Luis».

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 580 000 en total)
`barrido.mjs` (esta carpeta, con `comun.mjs` copiado de la 81; salida en `barrido-salida.txt`) carga cada práctica con su
**declaración real** (`declaracionDe`), semillas fijas, ítems encadenados como en la base, y comprueba por un **segundo camino**
propio: la cuenta que **se ve** en el enunciado (su HTML, con los superíndices) se evalúa con un evaluador racional exacto del
script (BigInt; `−`, `·`, `:`, corchetes, potencias, `√`), sin `_comun/enteros.js` ni la lógica de la práctica; la notación
científica, con BigInt y potencias de 10; las lecturas en inglés de Léelo, con un lector de palabras propio. Se comprueba:
- la respuesta buena de los 29 ejercicios, y que el «No lo sé» acaba con ella; en las combinadas, cada paréntesis (de dentro
  afuera) dentro de la cota de 200 y distinto de 0; en el ej. 2, el valor de cada hueco y lo que queda;
- **regla de oro**: en las casillas de potencias, que el enunciado fije la base o el exponente y que sea el de la respuesta (así
  2⁶ y 4³ no son dos buenas); que ningún error con nombre valga lo mismo que la buena ni se acepte; una sola opción buena en
  todas las de elegir (raíces ej. 2 y 3, Léelo, Caza el error), con opciones distintas; en Léelo, también por lo que se lee
  (una lectura y su notación se comparan por el número que describen, y «squared» cuenta igual que «to the power of two»);
- formas equivalentes que teclea el alumno, con el **lector real**: «−125», «-125», «− 125»; la mantisa con coma o punto y con un
  cero de más; el número con todas sus cifras con espacios, comas (inglés) o puntos (español) de millares; las décimas con coma,
  punto o un cero detrás; y rechazados el truncado, el entero y dos decimales en raíces ej. 3;
- que cada error con nombre tenga su frase en los dos idiomas (desde los arreglos);
- las cuentas encadenadas de los «No lo sé» de cálculo mental, potencias y exponente negativo, ciertas tramo a tramo;
- textos (enunciado y «No lo sé» en los dos idiomas): restos, `×`, coma decimal en inglés y punto en español, «de el», signos
  dobles, guion como signo, exponente 1, palabras repetidas, cinco cifras sin separar; variedad (ningún ítem pasa del 10 % de
  3000, nunca dos seguidos);
- los rangos de cada dato (para el realismo, abajo).

**Resultado tras los arreglos: 0 fallos de verdad.** Quedan ocho avisos aceptados, todos a propósito: en Léelo, el inglés dentro
del enunciado español («We write 570,000 in ___ as 5.7 · 10⁵», la consigna en inglés) y el glosario del ej. 3 en lista; en
notación ej. 5, la pantalla «9.4E-11» con punto en español (es lo que enseña la calculadora). Antes de los arreglos salieron:
la igualdad encadenada falsa del cálculo mental, «05 es 5» en 10 000 de 10 000 ítems del ej. 5 de notación, «600.000»
rechazado, «10000 m²» y la temperatura fuera de cota.

**Realismo** (todos los números que salen): temperatura de una ciudad de −30 a 45 °C con 20 grados como mucho de diferencia
(**arreglado**: salían −40 y 50 °C y 40 grados), submarino de −400 a 0 m con cambios de 10 a 150 m, saldo de −2000 a 2960 € con
recibos e ingresos de 20 a 900 €, ascensor de la planta −4 a la 15; huerto cuadrado de 2 a 30 m de lado, baldosa de 10 a 60 cm,
plaza de 20 a 100 m. Sin contexto (cotas de tamaño, para hacerlo de cabeza): potencias hasta 7776, exponentes del resultado
hasta 20, raíces hasta 25 (y de productos hasta 500), denominadores hasta 1000, notación con exponentes de −15 a 15 y mantisas
de hasta 4 cifras.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (870). Leídos los enunciados y explicaciones de todos los ejercicios en
español y de una parte en inglés, con las cuentas comprobadas (las combinadas paso a paso, las propiedades de potencias con sus
exponentes, raíces y décimas con sus cuadrados —2,6² = 6,76 y 2,7² = 7,29 para √7—, los cambios de base de 4 y 8 a 2, la
notación con su coma movida, los problemas con signo). De ahí salen los arreglos de textos de la tabla. Revisados también el
vocabulario de Léelo (14 términos en familias: *power*, *base* e *index* nunca juntos; *square root*, *perfect square* e
*inverse operation* tampoco; *standard form* y *front number* tampoco), las 12 frases con hueco (ninguna de las tres falsas
encaja) y las 9 consignas (cuatro tareas distintas en cada pregunta).

Requisitos (nada que no se haya dado): cada práctica usa lo de sus ids y sus requisitos del TSV. El único salto de orden es
aparente: `2e-combinadas-enteros` ej. 2 (ENT-21) va antes que `2e-potencias` y `2e-raices`, pero lo que usa de ellas —potencias
de base entera (ENT-06) y raíces exactas (ENT-17)— es repaso de 1.º (U3-3C-10 a 15); las propiedades de la 118 y lo nuevo de la
119 no aparecen en la 117. Dentro de cada práctica, los ejercicios en el orden de los requisitos (raíces ej. 5 usa el 3;
notación ej. 2, el 1; ej. 4, el 2 y las propiedades de la 118).

Una sola pregunta por respuesta: todas, salvo los **dos de varios pasos** que la ficha permite porque la destreza es el
procedimiento: `2e-combinadas-enteros` ej. 1 (corchetes, línea a línea) y ej. 2 (cada potencia y raíz, y después lo que queda).
En raíces ej. 1, «x² = a» pide las dos soluciones en dos casillas: es una respuesta (las dos soluciones), en cualquier orden.

### 3. Cobertura
Las 23 destrezas del tema con práctica de 2.º (ENT-04 y 06-27; ENT-01, 02, 03 y 05 son repaso de 1.º) se practican donde dice
`docs/practicas-2eso.md`: 04 y 21 paso a paso; 25 y 23 un campo (con la unidad en el nombre del campo); 06 un campo; 07-09 las dos
casillas de la potencia, con la base o el exponente fijado; 17 un campo o dos casillas; 18 elegir con «no existe»; 19 elegir el par
o escribir las décimas; 20 y 24 un campo; 10 un campo; 11 la fracción en dos casillas (equivalentes aceptadas); 12 el exponente de
1/aᵏ; 13, 14, 16 y 22 mantisa y exponente o el número entero; 15 tocar las cuatro tarjetas en orden; 26 y 27, Léelo y Caza el error.
Dos diferencias con la interacción del plan, que no cambian la destreza y se dejan: en raíces ej. 3, «entre dos enteros» se
**elige** entre cuatro pares en vez de arrastrar √n a la recta (situarla entre dos enteros es decidir el par); y en exponente
negativo ej. 1 no hay variante de «elegir la justificación»: la justificación (aᵐ : aᵐ = 1 = aᵐ⁻ᵐ = a⁰) va en el «No lo sé».

### 4. Papel
Hay, del reparto SEG, **seis infografías** del tema (`Integers, powers and roots/infografias/`: combinadas-con-enteros,
potencias-de-la-misma-base, exponente-cero-y-negativo, notacion-cientifica, raices-cuadradas, mcd-y-mcm) y **una hoja**, «Before
we start» (`hojas-de-repaso/antes-de-empezar.tex`, con sus soluciones). No hay exámenes de 2.º del tema.
- **Casos de la hoja reservados** (4d361805), los que las prácticas podían sacar tal cual: 5 d, g, h —(−4)³, (−9)² y −9²— y 6 a,
  b, c, d —3² · 3⁴, 5⁷ : 5³, (2³)² y 2⁴ · 2⁵— en `2e-potencias` y `2e-errores-ent`; 8 a, b, c, e —√81, √100, √225 y x² = 169— en
  `2e-raices` y `2e-errores-ent`; 8 f —√50 entre dos enteros— en `2e-raices`; 5 c —7⁰— en `2e-exponente-negativo`; 7 a, b —10⁶
  con todas sus cifras, 100 000 y 1 000 000 000 como potencia de 10— en `2e-notacion-cientifica`. Un test
  (`tests/practicas-2e-ent-hoja.test.js`) comprueba que ningún generador los saca y que cada clave es de un ítem que existe. No
  hacía falta reservar el resto: 3³, 2⁵, (−1)¹¹ y (−2)⁶ se salen de las cotas; las combinadas de la hoja (ej. 9) no tienen la
  forma de ningún generador (las de la app llevan siempre corchetes y, las de potencias, una raíz); los problemas del ascensor
  (cuatro cambios) y de Teruel (diferencia de temperaturas) no los saca el ej. 3 (dos o tres cambios desde un valor de partida);
  la terraza de 400 baldosas cuenta baldosas, no es el huerto ni la plaza de área dada; m.c.d. y m.c.m. no están en estas prácticas.
- **Notación**, cotejada con las infografías y la hoja: producto con ·, división con :, coma en español y punto en inglés, √49 sin
  paréntesis (**arreglado** en raíces), «10 000» con espacio, (−3)² frente a −3², E de la calculadora («4.5E-6 no es resta»).
  Una diferencia de vocabulario que no he cambiado: ver «Para Juan Luis».

### 5. Chrome
Dos subagentes (Sonnet) con copia `git archive` de HEAD en `/tmp/p2e75/arbol` (parche `window.__item` solo en la copia),
servidor propio y Chrome sin ventana por CDP, Firestore sin tocar; los scripts, de la 81 (`/tmp/p2e75/driver.mjs`, `run-*.mjs`).
**116/116 combinaciones** (29 ejercicios × 375/1200 px × es/en), cada una con introducción, enunciado, un **fallo**, un **acierto** y
«No lo sé», clics y teclas con eventos reales (`Input.dispatchMouseEvent`, `Input.insertText`; en combinadas ej. 1 y 2, tocando la
operación y escribiendo cada paso; en notación ej. 3, tocando las cuatro tarjetas en orden). 464 pasos: **0** aciertos/fallos al revés, **0** errores de JavaScript, **0** desbordes a lo ancho. Capturas
miradas (por los subagentes, una o más por práctica, sobre todo a 375 px con fallo y «No lo sé»): nada cortado ni solapado, botones de 44 px o más, las cuatro tarjetas de notación en dos columnas a 375 px, la pantalla de la calculadora legible. Miradas por mí: raíces ej. 3 fallo a 375 (décimas) y combinadas ej. 2 fallo a 375; en esta se ve el detalle que ya señaló la 81 (propuesta 6 de su ENTREGA, `_comun/estilos.css`): cuando la cuenta de un paso numerado ocupa dos renglones, el número se alinea con el segundo. La copia es de
antes de mis arreglos, que son de textos, del lector del campo decimal, de la reserva, de una cota y de CSS muerto (cubiertos por
sus tests y el barrido repetido); ninguno cambia la interfaz salvo la frase nueva del fallo (un `<p>` más encima de la explicación).
Del CSS roto de Léelo avisó el subagente de Chrome.

## Para Juan Luis (una decisión de vocabulario; no urgente)
**¿*exponent* o *index*?** Las infografías de ENT y la hoja «Before we start» dicen *exponent* («base 2, exponent 5»,
«negative exponent»). La app dice *index* / *indices* (el inglés británico de los libros de GCSE), y el inventario lo fija así en 2E-ENT-26
(«power, base, index…»); Léelo enseña *index* = exponente y no usa *exponent* (para que no haya dos respuestas buenas). Dentro
de ENT había cinco *exponent* sueltos en combinadas y potencias: los he igualado a *index* (f74e0b3c) para que el tema no mezcle.
Las dos palabras son correctas; lo que conviene es que el alumno vea la misma en el papel y en la app. Si prefieres *exponent*,
es una pasada de textos por las prácticas de 2.º (y cambiar la palabra de Léelo, con su frase del ej. 4); si prefieres *index*,
cambiar las infografías y la hoja. Mientras tanto no estorba: las dos se entienden.

## Propuestas (fuera de mi alcance)
1. **`docs/practicas-2eso.md`** dice en la ficha de la 117 «temperaturas de −40 a 50 °C»: la cota de la práctica es ahora de −30 a
   45 °C con 20 grados de diferencia como mucho. Que lo iguale quien toque el plan (no es de esta tarea).
2. **Copias « 2» versionadas** (como dijeron la 79, la 76 y la 81): en este tema, `estilos 2.css`, `index 2.html`, `practica 2.js` y
   `textos 2.js` en `2e-potencias`, `2e-raices`, `2e-exponente-negativo` y `2e-notacion-cientifica`. Que la 84 las borre todas de
   una vez con rutas explícitas (ya no son iguales a las buenas: son de antes de los arreglos).
3. Los subagentes de Chrome tardaron ~12 minutos cada uno; los scripts quedan en `/tmp/p2e75/` por si la 84 quiere repetir la
   prueba con HEAD (cambiar `arbol` por un `git archive` nuevo).
