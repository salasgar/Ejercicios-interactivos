# ENTREGA · Tarea 246 · «Ortografía: los verbos» (`ortografia-verbos`, id 99)

Sesión: `s-20261201T173055-7cf41572`. Commit del código: **`5826045`**. Fecha: 2026-12-01.

## Ficheros

- `practicas/ortografia-verbos/logica.js`: los siete bancos (366 ítems), las reglas, las explicaciones, la ayuda de «No lo sé»,
  los `idError` y el generador. Puro, sin DOM.
- `practicas/ortografia-verbos/practica.js`: los siete ejercicios, en su sitio, en lugar de los esqueletos de la 245.
- `practicas/ortografia-verbos/textos.js`: la introducción de cada ejercicio y las dos instrucciones propias. El `nombre` y el
  `detalle` de la 245 no cambian.
- `tests/practicas-ortografia-verbos.test.js` (nuevo, 20 tests).
- `index.html` y `estilos.css` se quedan como los dejó la 245: no hacía falta nada propio.

URL local: http://localhost:8080/practicas/ortografia-verbos/ (`npm run servir`, «Probar sin código»; `?nivel=N` fuerza el nivel).

## Los siete ejercicios (ítems por nivel 1 / 2 / 3)

| # | Ejercicio | Pieza | Ítems | Qué hay |
|---|---|---|---|---|
| 1 | ¿-bir o -vir? | `montarHueco`, b / v | 18 / 18 / 19 | La mecánica de Juan Luis: la palabra con un hueco y dos botones. N1, formas corrientes (escribo, recibes, sube, prohíbo; vive, vivimos, sirve, hierve); N2, más formas y compuestos (recibió, inscribir; sirvió, hirviendo, convivimos, sobrevivir); N3, verbos raros y derivados (percibir, concebir, sucumbir; malvivir, desvivirse, servidor, superviviente, hervidor). La letra sale de la tabla `VERBOS_BIR_VIR` y el test la recalcula por la terminación. En vivir y sus compuestos el hueco es solo el de la terminación. |
| 2 | -aba, iba, tuve | `montarHueco`, b / v | 18 / 20 / 18 | Siempre en frase. -aba, iba, haber/deber/beber/saber/caber con b; tuve, estuvo, anduvo (y mantuvo, obtuvo, retuvo…) y el presente de ir con v. N3 con hubiera, tuviera, estuviese. «vaya / baya» y «vayas / bayas»: la frase descarta el fruto y la explicación lo dice. |
| 3 | g o j en los verbos | `montarHueco`, g / j | 18 / 19 / 18 | -ger/-gir con g ante e, i; j ante a, o (cojo, elija, sumerjas); -jar/-jear; pasados de decir, traer y -ducir; N3, tejer y crujir. Más de la mitad de cada nivel en frase (11, 13 y 10). |
| 4 | La letra que cambia | `montarHueco`, 2 o 3 formas | 18 / 17 / 17 | c→qu, g→gu, z→c, i→y (N1-2: pasados y gerundios); N3, la diéresis (averigüé, avergüenzo), la u que sobra (sigo, distingo), la z ante o (venzo, tuerzo), gu ante i (extinguieron) y yendo (tres formas: yendo / llendo / iendo). |
| 5 | La tilde de los verbos | `montarHueco`, con tilde / sin tilde | 20 / 20 / 19 | Pasado agudo, -ía, futuro (y haremos sin tilde), monosílabos (fue, dio, vi, pon), diacríticos verbales (está/esta, esté/este, sé/se, dé/de en los dos sentidos); N3, hiatos (sonríe, continúa, prohíbe, oír), -áis/-éis, visteis, deis, y el subjuntivo sin tilde (gane / gané). Cada ítem lleva `fuerza`. La forma con tilde es la buena en el 55 %, el 50 % y el 58 % de cada nivel: no se acierta pulsando siempre la de la tilde. |
| 6 | ¿Cuál es la forma? | `montarHueco`, cuatro formas | 13 / 13 / 12 | La de Juan Luis: «¿Ayer _ el autobús n.º 33?» con cogiste / cogistes / cojiste / cojistes. N1, la letra × la -s de más; N2, la forma regularizada × la -s de más (anduviste / andaste…); N3, la 3.ª del plural con tres malas reales (dijieron, digeron, decieron; hubieron, huvo, huvieron…). La explicación dice los dos porqués. |
| 7 | Escribe el verbo | `montarEscribir` sin `mala`, con `pista` | 17 / 17 / 17 | Su frase literal en el N2: «Hoy no he andado casi nada, pero ayer _ un montón» → anduve. Sujeto explícito, un marcador de tiempo y un hecho acabado (por fin, de repente, dos veces, en una hora) para que no quepa el imperfecto. Las malas conocidas (andé, conducí, llegé…) llevan su `idError`; lo demás, el automático de la pieza. |

`idError` (todos con el patrón): `v-por-b-en-bir`, `b-por-v-en-vir`; `v-por-b-en-aba`, `v-por-b-en-iba`, `v-por-b-en-haber`,
`b-por-v-en-uve`, `b-por-v-en-ir`; `j-por-g-en-ger-gir`, `g-por-j-ante-a-o`, `g-por-j-en-jar`, `g-por-j-en-preterito`,
**`g-por-j-excepcion`** (tejer, crujir; no estaba en la ficha); `c-por-qu`, `g-por-gu`, `z-por-c`, `i-por-y`, `ll-por-y`,
`sin-dieresis`, `gu-sobrante`, **`c-por-z`** (venzo; no estaba); `sin-tilde-preterito`, `sin-tilde-ia`, `sin-tilde-futuro`,
`tilde-en-monosilabo`, `sin-tilde-hiato`, `tilde-de-mas`, `tilde-diacritica-verbo`, **`sin-tilde-aguda`** (estudiáis); en el
6, `s-de-mas-en-preterito`, `letra-en-forma-verbal`, `forma-regularizada`, `dos-errores`, **`ieron-tras-j`** y
**`haber-en-plural`**; en el 7, los del 6 más `otro-tiempo` y los automáticos de `montarEscribir`.

## Lo descartado y por qué

- **Infinitivos sueltos de «Las letras»** (escribir, recibir, subir, prohibir, describir, hervir, servir, y también vivir y
  convivir, que salen en sus bancos o reglas): el test de repetidas no deja usar una palabra suelta de otro bloque. En el 1
  van sus formas conjugadas. **La palabra «ser_ir» que puso Juan Luis de ejemplo ya está en «Las letras» (nivel 3)**: aquí
  el formato es el suyo, con sirve, sirven, servimos, sirvió…
- **prohíbe** suelta (está en «Las tildes»): en el 1 va prohíbo. Sí sale en una frase del 5.
- **converger / convergir, suscribir / subscribir, transcribir / trascribir, superviviente / sobreviviente** (dos formas
  válidas): en la lista negra. Las tres últimas pueden salir porque el hueco es solo la b / v.
- **cocer** (cuezo): cocer / coser está en la lista negra (seseo). **cabe / cave, cabemos / cavemos** (subjuntivo de cavar):
  fuera; caber va con cabía, cabría.
- **reír en pasado** (rio / rió) y **guie, crie, lio, fio, hui**: lista negra. **fui, fue, dio, vio** sí: nunca han llevado tilde.
- **«la letra que cambia» con cayó / calló o haya / halla**: fuera, como pedía la ficha.
- **En el 7, querer, caber, tener y estar en contextos de estado** («ayer tenía fiebre», «quería ir»): caben el pasado y el
  imperfecto. Se cambiaron por hechos acabados («el martes tuve un accidente»). Donde no había forma de quitarlo, el
  imperfecto va en `validas`: «Anoche, por fin, todos los platos cupieron / cabían en el lavavajillas».
- **Frases de la ampliación** que la ficha daba de ejemplo (anduve, conduje, deshizo, cupo, hubo): reescritas, porque el
  test de repetidas compara también «la misma frase con una palabra cambiada».

## Decisiones y propuestas

- **Las formas en -stes (6)**: con «tú» delante, como en la ampliación (DPD «voseo»), salvo la frase literal de Juan Luis,
  que deja la persona clara con «ayer». El test lo comprueba.
- **No he consultado el DPD en Chrome.** Lo dudoso lo he descartado en vez de comprobarlo; la lista de arriba es eso. La
  250 lee todos los ítems antes de publicar: si quiere cotejar algo, los más finos son jugare (5, la mala que existe como
  futuro de subjuntivo; la frase lo descarta por el tiempo), hubieron (6 y 7; existe como auxiliar, la frase es impersonal),
  «el jersey encogió» (3; el DLE recoge encoger intransitivo) y «superviviente» (1; se da como de la familia de vivir).
- **Para la 250, tareas semanales**: los ejercicios 1 y 2 van con «b o v» (U8 · 1); el 3, con «g o j» (U8 · 2); el 4, el 5 y el
  6, como «a elegir» en cualquier semana; el 7 es el más difícil (teclear) y va mejor como ampliación.

## Cómo se ha probado

- `node --test tests/practicas-comun.test.js tests/practicas-ortografia-verbos.test.js`: 71/71. `npm test`: **2935/2935**
  (con los ficheros a medio escribir de la 247 en el árbol, que también pasan).
- Lectura de los 366 ítems con cada opción puesta.
- Clics en Chrome sin ventana (CDP), sirviendo el árbol: los 7 ejercicios × 3 niveles × 375 y 1100 px, un acierto y un fallo
  en cada uno, y «No lo sé» en los siete. **42 de 42** sin errores de JavaScript ni desbordes; la etiqueta dice el nivel forzado
  y ningún ítem pasa de él. Script fuera del repositorio (`/tmp/pu2-246-7cf4/clics.mjs`).

## Cómo probarlo en 1 minuto

`npm run servir` → http://localhost:8080/practicas/ortografia-verbos/?nivel=1 → «Probar sin código» → ejercicio 6: sale
«¿Ayer _ el autobús n.º 33?» o una como ella, con cuatro botones. Ejercicio 7 con `?nivel=2` hasta que salga la de «anduve».
