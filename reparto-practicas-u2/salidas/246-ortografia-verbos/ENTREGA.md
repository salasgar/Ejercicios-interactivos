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

## Reabierta del 1-12 (s-20261201T190309-9ec52a26, commit 8d44584)

Corrige `hechos/reabiertas/246--s-20261201T184434-7b7e1cad.md`. Los mismos cuatro ficheros; ítems por nivel, sin cambios
(escribe 17/17/17). `node --test tests/practicas-comun.test.js tests/practicas-ortografia-verbos.test.js`: 76/76.
`npm test`: **2950/2950**. Clics: **42 de 42** otra vez (mismo script, copiado a `/tmp/pu2-246-9ec5/clics.mjs`), sin errores
ni desbordes; Chrome cerrado.

**A. Ej. 7.** Releídos los 51 con el presente, el futuro y el imperfecto puestos. `MARCADORES` es ahora solo pasado (ayer,
anoche, «… pasado») y un test nuevo exige uno de ellos en todos los ítems y prohíbe «el sábado» y compañía sin «pasado».
- Los seis de la reabierta: *vine*, *leyó* y *anduvieron* llevan «… pasado» (y *tuve*, «el martes pasado»); *crucé* → «Ayer
  yo _ la piscina buceando dos veces seguidas»; *conduje* → «… yo _ un coche de choque por primera vez»; *fui* → «El verano
  pasado yo _ al cine cinco veces con mis primas».
- Dudosos: *supe* → «… la noticia en cuanto encendí la radio»; *vino* → «… en bici a mi casa en solo diez minutos»; *quise*
  **fuera** («querer» admite el imperfecto casi en cualquier frase); en su sitio, «Ayer mi abuela _ tres horas en la sala de
  espera del médico» (*estuvo*).
- Sospechosos y los demás sin límite: *traje*, *trajo*, *trajeron*, *traduje*, *tradujeron*, *hizo*, *pidió*, *cayó*, *eligió*,
  *puso*, *detuvo*, *redujo*, *contradijo*, *distrajo*, *intervino*, *propuso*, *previó*, *obtuvo*, *llegué* y *empecé* llevan ahora
  un límite (dos veces, en veinte minutos, por primera vez) o una segunda acción que obliga al pasado acabado («y se la comió
  entera», «y luego le pidió perdón», «y fallé el penalti»). *Tradujeron*: «una escena de teatro» y no una obra entera en dos horas.
- Un test con las alternativas de la reabierta (*vendré, vengo, leerá, lee, andarán, andan, cruzaba, conducía, iba, sabía,
  venía, traía…*): o se aceptan o la frase lleva el marcador de pasado / el límite. Ninguna nueva en `validas`: no ha hecho falta.

**B. Reglas falsas.** Ej. 2, `haber` e introducción: «cuando suena la b, se escribe con b» (había, hubo, sabía; ya no choca
con *he*, *sé*, *supe*, *quepo*). Ej. 1 y su introducción: lo mismo para escribir y la familia (*escrito*, *escritor*). Ej. 6:
`RAZONES.escribir` (escribo, escribiste), `resolver` (resuelvo, resolviste), `haber-b` y `jeron` (solo decir, traer y -ducir).
Las tres explicaciones del 7 con «detrás de j va -eron» dicen ahora «en ese pasado, detrás de la j». Un test busca las frases
falsas en todas las explicaciones, `RAZONES` y las introducciones.

**C.** Ej. 4: `explicacionLetra(item, puesta)` habla de la mala elegida (`practica.js` le pasa la puesta); con *iendo*, la regla
del gerundio de «ir», no la de «entre dos vocales». Ej. 7: la explicación empieza en mayúscula aunque abra con comillas
(«Caber»). Ej. 2, `ir`: «Solo iba, ibas, íbamos, ibais e iban van con b». Ej. 6: «¿Tú _ ayer al entrenamiento de baloncesto?».

**Encoger.** No he cotejado el DLE (rae.es da 403 fuera de Chrome y esta sesión no lo usa): la frase pasa a «El jersey se _ en la
lavadora» (*se encogió*, pronominal, que no deja duda) y el cotejo deja de hacer falta.

**Para la 250**: la publicación sigue siendo suya (reabierta de la 248 aparte).

## Segunda reabierta (2-12) (s-20261201T231812-9982ccce, commit 431ed302)

Corrige `hechos/reabiertas/246--s-20261201T225608-c9188a09.md`. Los mismos tres ficheros (`logica.js`, `textos.js` y el test);
ítems por nivel, sin cambios (escribe 17/17/17; nada quitado). `npm test`: **2974/2974**.

**Las 13 del ej. 7.** Diez llevan ahora un límite de la lista y en dos se acepta el imperfecto. A la 12 se le cambia también la situación:
- Con límite: *llegué* («… del instituto a casa en diez minutos»), *pude* («… en cuanto le di unos golpecitos»), *toqué* («… dos
  horas seguidas»), *conduje* («… durante cinco minutos»), *traje* («El mes pasado … tres veces»), *previó* («Ayer mi abuelo _ la
  tormenta en cuanto vio las nubes negras»), *predijo* («… en cuanto vio la alineación, mi tío _ el resultado del partido»),
  *distrajo* («… me _ dos veces en mitad del partido»), *propuso* («… en cuanto entró en clase, mi tutora nos _ una excursión…»),
  *obtuvo* («El curso pasado mi hermana _ dos veces la mejor nota de la clase»).
- Imperfecto en `validas`, y la explicación lo dice («(«Traía» también vale aquí.)»): *trajo* / **traía** y *trajeron* / **traían**.
  Con «traer» no he encontrado un límite natural: *traía* es «venía con…».
- *contradijo*: «Ayer, en el debate de clase, Irene me _ dos veces» (ya no hay madre que pide perdón).
- De paso, cinco de las 38 que se daban por buenas no tenían ningún límite de la lista y, sin cambiarlas, el test nuevo no habría
  pasado: *empecé* (… en cuanto llegué a casa), *dije* (Anoche, en cuanto mi madre llegó a casa…), *hizo* (… en una hora),
  *eligió* (… en cuanto vio el vestido azul…), *satisfizo* («Ayer mi hermano _ su curiosidad en cuanto abrió el regalo»),
  *redujo* (… en cuanto abrió las puertas) y *pidió* («Ayer en el restaurante Lucía _ postre dos veces»: el «entera» de la frase
  anterior estaba en la segunda acción).

**El test que lo cierra.** `LIMITES` (en `logica.js`): en + tiempo, durante, N veces, seguidos / seguidas, N horas o N kilómetros,
entero / entera, de repente, en cuanto. «Y» con otro pretérito, «por fin», «por primera vez» y «tras» no están, y el test lo
comprueba. Cada ítem del 7 cumple **exactamente una** de estas tres cosas: tiene un límite, tiene el imperfecto en `validas` (y
su explicación dice «también vale aquí») o está en `SIN_LIMITE`, una lista de seis excepciones escritas una a una con su motivo:
*anduve* (la frase de Juan Luis), *tuve* (un accidente), *puso* (el jersey), *cayó*, *hubo* (dos apagones) y *yendo*. El test
pone además un tope de seis excepciones y vuelve a probar los 13 imperfectos de la reabierta: o se aceptan o la frase tiene
un límite. El test de la primera reabierta ya no usa su `HECHO_ACABADO` (daba por buenos «por fin», «por primera vez» y
«y acertó»): ahora usa `LIMITES`. La cabecera de `logica.js` lo explica.

**C.** `REGLAS_FORMAS['pret-j']` e introducción del ej. 3: «en decir, traer y los verbos en -ducir, el pasado *dije, traje,
conduje* y las demás formas de ese pasado». Lo mismo en `RAZONES` (decir, traer, decir-pl, traer-pl) y en las explicaciones
de *dije* y *traje* del 7 (««decir» hace el pasado dije, dijiste, dijo, con j»), porque decían lo mismo. Introducción del ej. 2:
«*iba, íbamos…* (de ir)». **No tocado** (no lo pide la reabierta; lo apunto): las explicaciones del 7 con «es irregular en
el pasado» o «cambia la e por i en el pasado de él y de ellos» no se aplican a *tenía* o *pedía*, aunque lo aclaran los
ejemplos que van detrás.

**Clics** (Chrome sin ventana, CDP; script copiado a `/tmp/pu2-246-9982/clics.mjs`): ej. 7 en los tres niveles, a 375 y a 1100 px,
con un acierto y un fallo en cada caso y «No lo sé» en el nivel 1. A 375 px, en el nivel 2 se ha escrito **traía** (churros) y en
el 3, **traían** (pasteles): las dos dan «✓ ¡Bien!» y la explicación dice que también valen. **6 de 6** sin errores de
JavaScript ni desbordes, y Chrome cerrado.

**Para la 250**: ya no queda nada de la 246 pendiente. Publicar «Ortografía: los verbos» (99) le toca a la 250.
