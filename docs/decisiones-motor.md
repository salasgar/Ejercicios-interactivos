# Decisiones del motor de ejercicios (`src/ejercicios/`)

Decisiones tomadas al escribir los tipos de ejercicio en septiembre de 2026, fases 1-6 de la
ampliación. Vienen del antiguo `traspaso-ejercicios-interactivos.md`, que se borró el 16-12-2026
(sigue en el historial de git). Valen para cualquier tipo nuevo. Cómo se añade uno está en el
README («Cómo añadir un tipo de ejercicio»); lo pendiente de 2.º ESO, en
[pendiente-2eso.md](pendiente-2eso.md).

## Al escribir un generador

| Decisión | Por qué |
|---|---|
| En los pasos (`mal()`/`paso()`) de un distractor con fracciones, formatear siempre con `texFraccion(num, den)` y nunca con un literal `\frac{a}{b}` escrito a mano | `texFraccion` devuelve un número sin `\frac` cuando el denominador, ya simplificado, es 1 (`texFraccion(10, 1)` → `"10"`); un literal escrito a mano no lo hace, y el test de `CON_PASOS` compara el paso final con `o.tex` carácter a carácter. Falló así en `operaciones_racionales.js` |
| Cuando una pregunta tiene más de una solución (ecuaciones de segundo grado, sistemas), la opción correcta las da juntas en un solo texto y sin «x =» delante (`\pm 5`, `0, 5`, `3, -2`) | Así `construirOpciones` las compara como una unidad y las cuatro opciones se ven iguales. Con «x = » dentro de `correcta.tex` fallaba la comparación de `CON_PASOS`, porque el paso final ya pone su propio «x = » |
| Cada tipo es autocontenido: los helpers de expresiones (`texExpr`/`expr` de 2 coeficientes en `expresiones_algebraicas.js`, `texExpr2`/`expr2` de 3 en `polinomios.js`) son locales y no se comparten entre archivos | Cada uno tiene un número fijo de coeficientes y no compensa generalizarlo |
| Una expresión «coef·x + constante» que va como opción lleva una `clave` con el coeficiente y el término independiente (`"coef\|constante"`) | `construirOpciones` compara las opciones por `clave`: dos expresiones son la misma si coinciden los coeficientes, aunque el texto sea distinto |
| Las palabras nuevas dentro de fórmulas (p. ej. `discreta`/`continua`) se añaden al glosario `PALABRAS_TEX` de `src/ui/formulas.js` | Solo las palabras de esa lista se traducen al inglés al mostrarse; una palabra que no esté en ella se queda en español aunque la interfaz esté en inglés |
| Las aproximaciones (raíces no exactas) reutilizan el flag `pasosLibres` | Hace menos estricto el test de que el último paso acabe en el valor exacto: basta con que el valor aparezca (sirve con `\approx`) |
| Cuando una división intermedia tiene que salir exacta, el término independiente se construye como múltiplo del coeficiente (`b = a * bm`) | Evita distractores con decimales feos |
| Para porcentajes, `cantidadLimpia(rng, p)` de `porcentajes.js` | Elige una cantidad con la que el %, la mitad y el doble salen siempre enteros |
| Una forma que puede devolver `null` (porque los números no salen exactos) obliga a que el `generar` lo compruebe antes de desestructurar | Pasó en `porcentajes.js` al añadir aumentos encadenados e interés compuesto |
| En los pasos de un distractor con varias líneas, solo la línea del error real va con `mal()`; las demás, aunque partan de una premisa equivocada, van con `paso()` | Es el criterio de `jerarquia.js` y lo que espera la interfaz para resaltar el paso erróneo. En la fase 2 se marcaron de más y hubo que corregirlo: revisarlo en cada tipo nuevo |
| Una clasificación con solo 3 categorías (equilátero/isósceles/escaleno) se pregunta como afirmación «Correcto / Incorrecto» (`opcionesCorrectoIncorrecto`), no como opción múltiple de 4 | `construirOpciones` necesita 3 distractores distintos de la correcta; con 3 categorías solo hay 2 y la rama devolvía siempre `null`. Esos tipos (`angulos`, `poligonos_triangulos`) no van en `CON_PASOS` porque su `correcta` no tiene `.tex` |
| Para dos opciones con nombre (Discreta/Continua): `construirOpciones(..., { numero: 2 })` | Es lo que usa `estadistica.js` |
| Si falla el test de «poca variedad», contar cuántas veces sale cada `texto.clave` o cada valor en 300 semillas (`node -e …`) en vez de ampliar rangos a ciegas | El test pide más de 75 ejercicios distintos en 300 semillas; una forma con pocas combinaciones que salga a menudo hunde la variedad (en `teorema_pitagoras.js` bastó con ampliar el factor de escala de 1-3 a 1-10) |
| Al añadir un tipo con solución paso a paso y respuesta numérica de un solo valor, se añade a `CON_PASOS` en `tests/ejercicios.test.js`. Los de respuesta en palabras, «Correcto / Incorrecto» o varios valores sin el mismo formato en el último paso, no | Es lo que comprueba el test |
| Distractores de lenguaje sacados de errores reales de los alumnos (fourty, thertin, eigth, dieciseis sin tilde…) | Los aporta Juan Luis; son más valiosos que los inventados. Se incorporan tal cual |

## Arquitectura

| Decisión | Por qué |
|---|---|
| Firebase (Auth + Firestore, plan gratuito Spark) | GitHub Pages es estático; sin servicio externo no habría CSV con todos los alumnos. Elegido el 08-09-2026 frente a Google Sheets + Apps Script, Cloudflare Worker + D1 o sin servidor |
| Acceso con Google y, de respaldo, usuario y contraseña | Los alumnos tienen cuenta de murciaeduca; el respaldo cubre a quien no la tenga o si Workspace bloquea la app |
| Fichas de alumno por email (`alumnos/{email}`), no por uid | Con Google el profesor da de alta por email sin crear cuentas |
| Los alumnos con contraseña no pueden cambiarla; el profesor la guarda en `credenciales/{email}` | Restablecer contraseñas ajenas exige Cloud Functions (plan de pago Blaze) |
| Sin build: módulos ES, KaTeX y Firebase por CDN, tests con `node --test` | Fácil de mantener y de publicar |
| Panel del profesor y CSV solo en español | Son para el profesor; lo bilingüe es lo que ve el alumno |
| Texto (es/en) y notación (2,5/2.5) como dos ajustes independientes; el profesor puede fijar cualquiera por tarea | Pedido por Juan Luis |
| TeX neutro (`{,}`, `\cdot`, `\div`) adaptado al mostrarse, con las palabras de las fórmulas traducidas | Permite cambiar de notación e idioma a mitad de una tarea sin regenerar |
| Feedback, preguntas y notas de los pasos en tablas `{es, en}` dentro de cada generador | Cada tipo es autocontenido; los tests exigen los dos idiomas |
| Los tests exigen que la solución acabe en la respuesta correcta y que los pasos de cada distractor acaben en su valor (salvo `pasosLibres`) | Impide que las explicaciones se desincronicen de los números |
| Se guarda el ejercicio completo en el progreso, no la semilla | Cambiar un generador alteraría lo que el alumno ya vio |
| El campo `curso` de cada tipo es solo informativo y no filtra nada | El profesor elige los tipos a mano |
| Los PDF de la programación del departamento no se comitean (`.gitignore: *.pdf`) | Son documentos internos y el repo es público |

## Descartado: no volver a proponer

| Se descartó | Motivo |
|---|---|
| Un temario LOMLOE genérico para decidir los tipos | Juan Luis dio su programación real (los PDF del departamento) |
| Aplazar a 3.º ESO los sistemas, las ecuaciones de segundo grado, los cuerpos geométricos o las funciones lineales | Su departamento los da en 2.º ESO (confirmado el 10-09-2026) |
| Google Analytics en el proyecto Firebase | No hace falta y son datos de menores |
| Solo Google como método de acceso | Workspace para Educación puede bloquear apps de terceros a menores |
| Cloud Functions para restablecer contraseñas | Exige plan de pago |
| Cuatro botones sueltos para idioma y notación | Se hicieron dos selectores segmentados (ES/EN y 2,5/2.5) |
