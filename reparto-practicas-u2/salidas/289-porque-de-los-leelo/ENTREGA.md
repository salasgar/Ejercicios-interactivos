# ENTREGA · Tarea 289 · El porqué de los «Léelo en inglés», igual en toda la familia

Sesión: s-20261228T194111-9ca087b3 · commit del código: c3461e4d

## Qué se ha hecho

1. **Segunda persona en toda la familia.** El porqué de un distractor con el error nombrado iba en tercera persona y
   sin sujeto en `leelo3`, `leelo4`, `leelo5` y `leelo6` («…: ha leído otro número» / «: read a different number»),
   mientras `leelo4` y `leelo5` decían a veces «has leído» / «Has contado». Ahora las cuatro usan `enSegunda(id)`,
   el mismo ayudante en las cuatro (como `errorEnSegunda` de `_comun/cerillas.js`): «Ha…» → «Has…», «Se ha…» →
   «Te has…», y en inglés «You …». Ejemplos: «…: has leído otro número» / «…: you read a different number»;
   «8 − (−11) = 19: te has equivocado de signo» / «…: you got the sign wrong»; «se ha olvidado de poner la coma» →
   «te has olvidado…». También el dictado de `leelo4` («Has elegido otra operación.» / «You chose a different
   operation.»), que pintaba el nombre tal cual. Los nombres del catálogo (y los `ERRORES_TIPICOS` de `_comun`, que
   no se tocan) siguen como estaban: el cambio es solo en lo que ve el alumno; los ids de error del registro de
   fallos no cambian. `leelo7` y `leelo8` ya explicaban cada distractor sin nombrar el error (««X» es otra tarea:
   la consigna pide…»), y `leelo` (U2) no explica distractores: sin tocar.
2. **Sin ejemplos fijos.** `leelo6`: «(2x como «dos más x»)», «(3x + 2 no es 5x)» y «(3x − 2 no es 2 − 3x)» fuera
   de los tres nombres; el porqué ya dice los números del ítem (««twelve x» es 12x, no 5x + 7: has juntado los dos
   números en uno»). `leelo4`, emparejar: al cambiar dos contrarios salía «Ha confundido dos palabras contrarias
   (numerator y denominator, proper e improper, greater y less…).» con la lista fija; ahora `porQueContrarios` dice
   las del ítem: «Has confundido dos palabras contrarias: «to add» y «to subtract».» / «You mixed up two opposite
   words: “to add” and “to subtract”.» Las aclaraciones que no son ejemplos se quedan («(los ceros de en medio
   cuentan)», «(en una resta o un cociente importa)», «(o al revés)»).
3. **`leelo4`, «¿Qué pide?»**: el dinero de un alumno, de 20 a **300 €** (antes 600), y lo gastado, **250 € como
   tope** (`COTAS.dinero.gastoMax`), como el `gastoMax` de `fraccion-de`. Contados todos los casos posibles del
   generador con un script: 1044 combinaciones; dinero 20-300 €, gastado 2-250 €, lo que queda 2 € como mínimo.
   La ENTREGA de la tarea que montó `leelo4` dice todavía «dinero 20-600 €»: no es mía, no la toco.

Lo que los alumnos ya tienen hecho no se pierde: ni ids de ejercicio, ni claves, ni puntos, ni progreso guardado,
ni ids de error. Una sola pregunta por respuesta, como antes.

## Cómo se ha comprobado

- Test nuevo `tests/practicas-leelo-porque.test.js` (10 tests; 8 fallan sin el cambio, los de `leelo7` y `leelo8`
  pasan antes y después y guardan que siga así): 2500 ítems por ejercicio de `leelo3` a `leelo8` sin tercera persona
  en español, sin verbo de nombre de error tras «: » sin «you» en inglés, sin ningún paréntesis de ejemplo fijo de
  los catálogos (con números, o lista acabada en «…»), y cada «has…» con su «you…»; `enSegunda` en todo error de
  las cuatro; dictado, emparejar con contrarios (las dos palabras del ítem) y la cota del dinero en 20 000 ítems.
- `npm test`: 3787/3787, código de salida 0 (antes y después del commit).
- Muestreo en Node de todas las opciones de `leelo3` a `leelo8` (192 680 porqués): 0 en tercera persona.
- Chrome sin pantalla (`hechos/notas/s-20261228T194111-9ca087b3-clics-289.mjs`, perfil y puerto propios,
  `try/finally` con `kill`), 375 y 1280 px, es y en: 12 ejercicios de `leelo3` a `leelo6` respondidos mal a propósito
  (en el emparejar, dos contrarios; en el dictado, una cuenta mal escrita), 145 feedbacks: todos en segunda persona,
  sin desbordes ni errores de consola, salvo el primer caso de cada pasada, que el servidor local cortó al arrancar
  (`ERR_CONNECTION_RESET`, ya visto en la revisión); repetidos con un caso de calentamiento delante, limpios.

## Ficheros

Código (commit c3461e4d): `practicas/leelo3/logica.js`, `practicas/leelo4/{logica,practica}.js`,
`practicas/leelo5/logica.js`, `practicas/leelo6/logica.js` y `tests/practicas-leelo-porque.test.js`. Rastros:
`hechos/reclamos/289--s-20261228T194111-9ca087b3.md`, `hechos/terminadas/289--s-20261228T194111-9ca087b3.md`,
`hechos/notas/s-20261228T194111-9ca087b3-clics-289.mjs`.

## Para Juan Luis

Nada que decidir. La propuesta del 23-12 («el porqué de los «Léelo en inglés»») y la (3) del 21-12 (`leelo4`, «¿Qué
pide?») de «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md` quedan hechas (no toco ese fichero: es de la línea F).
