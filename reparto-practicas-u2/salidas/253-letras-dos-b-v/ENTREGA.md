# ENTREGA · Tarea 253 · Ejercicios 5 («Dos veces b o v») y 6 («a, ha, ah») de `ortografia-letras` (id 65)

Sesión: `s-20261201T192150-2f97de83`. Commit del código: **`6c91bfd`**. Fecha: 2026-12-01.

## Ficheros (de `git show --stat`)

- `practicas/ortografia-letras/logica.js` (+238): bancos `DOS_BV` y `A_HA_AH`, `generadorFijo` (como `generadorDe`, sin
  barajar), `explicacionDosBV`, `ayudaDosBV`, `idErrorDosBV`, `abreFrase`, `formaAHaAh`, `rellenarAHaAh`,
  `explicacionAHaAh`, `ayudaAHaAh`, `idErrorAHaAh`. Los bancos y las funciones de los ejercicios 1-4 no cambian.
- `practicas/ortografia-letras/practica.js`: `montarDosBV` (con `montarHuecos`) y `montarAHaAh` (con `montarHueco`),
  registrados detrás del 4, en ese orden.
- `practicas/ortografia-letras/textos.js`: `TX.dosBV` y `TX.aHaAh` (nombre, detalle, instrucción e introducción).
- `practicas/_comun/catalogo.js`: `nEjercicios: 6` en la fila 65. Nada más.
- `tests/practicas-comun.test.js`: `[65, 'ortografia-letras', 6]`.
- `tests/practicas-ortografia-letras.test.js`: 20 tests nuevos. Ha cambiado uno de los viejos, el que comprobaba que el
  catálogo tenía 4 ejercicios: ahora espera 6.
- `docs/practicas-ortografia.md` (§1, §4 y §7) y `README.md` (la frase del bloque).

## Ejercicio 5: dos veces b o v

La palabra sale con un hueco en cada b y en cada v, y debajo de cada hueco van sus botones, siempre **b** encima de **v**.
«Comprobar» solo se activa cuando todos los huecos están llenos. Las palabras van sin frase.

| Nivel | Palabras | bb | bv | vb | vv | bvv |
|---|---|---|---|---|---|---|
| 1 | 18 | 5 | 4 | 4 | 5 | — |
| 2 | 18 | 5 | 5 | 4 | 4 | — |
| 3 | 18 | 4 | 4 | 5 | 4 | 1 (bivalvo) |

Por hueco, la b sale entre el 50 % y el 56 % en el primero y el 50 % en el segundo.

- **Nivel 1**: beber, barba, bombilla, bombero, biblioteca · bravo, bienvenido, observar, objetivo · verbo, vocabulario,
  víbora, vibrar · vivir, volver, vivienda, envolver, devolver.
- **Nivel 2**: bebé, biberón, bambú, bárbaro, babosa · bóveda, abreviar, absolver, abusivo, brevedad · variable,
  invisible, vertebrado, vestíbulo · vivero, vaivén, válvula, convivencia.
- **Nivel 3**: bilabial, bíblico, imborrable, babor · subvención, benévolo, subjuntivo, atributivo · verbena,
  vislumbrar, vocablo, proverbio, vulnerable · vívido, vivíparo, vivaz, vivencia · bivalvo.

**Descartadas y por qué**:

- Ya están en el ejercicio 2 (`BV`): burbuja, breve, convivir, vagabundo, adverbio, obvio, bisabuela (y, por parecido,
  bisabuelo).
- Ya está en `ortografia-verbos`: sobrevivir. Su test prohíbe repetir palabras entre bloques; la he cambiado por
  «brevedad».
- Forman pareja con otra palabra: bobina / bovina.
- Otras: «revolver», porque se confunde con «revólver»; «bobo», por si se lee como insulto; «vivido», porque es otra
  palabra que «vívido».

**Explicación**: cada palabra trae la suya y da la regla de cada letra cuando la hay. Las reglas usadas: b delante de l
y de r; b detrás de m; v detrás de n; b delante de otra consonante (ob-, ab-); -ble; -ivo y -avo; -olver; biblio- y
bibl-; bien- y bene-; bi- y sub-; -buir; la excepción de vivir a -bir; y víbora, excepción de -ívora. Cuando no hay
regla, la explicación ayuda con la familia de la palabra o dice «hay que recordarla».

**`error`**: `hueco-N-<puesta>-por-<buena>` (por ejemplo, `hueco-1-b-por-v`) si falla un solo hueco, y `varios-huecos`
si falla más de uno. `respuesta`: la palabra tal como la dejó el alumno (lo pone `montarHuecos`).

## Ejercicio 6: a, ha, ah

Una frase con un hueco y tres botones, siempre en el orden **a · ha · ah**. Si el hueco abre la frase, salen con
mayúscula: **A · Ha · Ah**. Abre la frase si va al principio (también detrás de ¡ o ¿), detrás de un punto o de un
cierre de ? o !, o justo después de unas comillas de apertura. Para que la mayúscula no delate a «ah», hay frases con
mayúscula que se resuelven con «a» y con «ha» en los tres niveles. La instrucción es «¿Cuál va en el hueco: a, ha o ah?».

| Nivel | Frases | a | ha | ah |
|---|---|---|---|---|
| 1 | 18 | 6 | 6 | 6 |
| 2 | 18 | 6 | 6 | 6 |
| 3 | 18 | 6 | 6 | 6 |

- **Nivel 1**: «ha» pegada al participio; «a» de lugar o delante de infinitivo; «ah» entre exclamaciones, seguida de
  coma o de su cierre.
- **Nivel 2**: «ha» en pregunta o con pronombres delante; «a» delante de persona, de hora y en «va a» + infinitivo;
  «ah» sin exclamación, con coma.
- **Nivel 3**: «ha de» + infinitivo; frases con «ha» y «a» con un solo hueco y la otra ya escrita; «a» dentro de una
  exclamación sin ser «ah»; «ah» en medio de la frase (con minúscula: «…y, ah, estaban en mi bolsillo») o detrás de
  un punto.

Las 54 frases se han leído con las tres opciones puestas. En todas las de «ah», el hueco va seguido de coma o de «!».
Ninguna repite una frase de la pareja a / ha de `ortografia` ni del banco `AHA` de este bloque; lo comprueba el test.
Ninguna lleva risas, «la letra a», «ha» de hectárea, «_ helado» ni «_ ver». Los nombres de persona se han evitado
(«mi prima», «mi vecino»).

He descartado «Y entonces pensé: _, claro, era eso.», que venía de ejemplo en la ficha. Un pensamiento en estilo directo
después de los dos puntos va entre comillas y con mayúscula, así que esa frase con minúscula está mal puntuada. En su
lugar van «Lo vi claro y dije: «_, era eso».» y dos frases con «ah» en minúscula, en medio de la frase.

**Explicación, ligada a la frase**:

- Con «ha», nombra el participio y da la frase cambiada por «había». Con «ha de», dice que equivale a «tiene que…».
- Con «a», dice qué hace la preposición en esa frase.
- Con «ah», dice que es una exclamación y que va sola, con coma o entre signos de exclamación.

Ninguna explicación dice que «ha» no pueda ser una exclamación ni lo llama falta. Solo dicen que la exclamación se
escribe «ah». El test lo comprueba.

**`error`**: los de la pareja de `ortografia` para a / ha (`ha-por-a`, `a-por-ha`) y cuatro nuevos con el mismo patrón
(`ah-por-a`, `ah-por-ha`, `a-por-ah`, `ha-por-ah`). Van siempre en minúscula, aunque el botón lleve mayúscula.

## El DLE y «ha» como interjección

**No lo he podido comprobar hoy en `dle.rae.es`.** Esta sesión no tiene Claude in Chrome, y la consulta por `curl` me
la ha denegado el permiso. Lo que recuerdo, sin comprobar: el DLE tiene una entrada «ha²», interjección poco usada o en
desuso, que remite a «ah». Juan Luis o la próxima sesión con Chrome debería copiar aquí lo que diga hoy. La decisión de
la coordinadora (el ejercicio se hace igual, con las dos condiciones de la ficha) está cumplida y comprobada en el test.

Por lo mismo, las palabras del ejercicio 5 **no se han cotejado una a una en el DLE**: las he comprobado de memoria. Todas
son palabras corrientes del diccionario.

**Hecho después, a petición de Juan Luis (noche del 1 al 2-12-2026, sesión de la 250+251 de la tarde, con Claude in Chrome en
`dle.rae.es`)**:

- **«ha»**: el DLE de hoy dice «interj. desusado ah (➝ 1)». La marca es **desusado**, no «poco usado». La decisión de la
  coordinadora no cambia. El comentario de `A_HA_AH` en `logica.js` dice «poco usada»; no se ve en la app y no se ha tocado.
- **Las 54 palabras del ejercicio 5 tienen artículo en el DLE**, con la grafía del banco. La única que no encabeza el suyo es
  «babosa», que es una acepción de «baboso, babosa» («f. Molusco gasterópodo pulmonado…»).
- Para las explicaciones se ha mirado también lo que dice el DLE de: vaivén («De ir y venir»), bilabial («De bi- y labial»),
  subvención («Del lat. subventio», de subvenir), vívido («Eficaz, vigoroso») y bíblico («relativo a la Biblia»). Encaja con
  lo que dice la app. De las otras explicaciones **no se ha cotejado la etimología ni la regla**, y tampoco se ha buscado en el
  DLE si las grafías con las otras letras son palabras: eso sigue siendo la lista del test (`PAREJAS_BV`) y la lectura.

## Cómo se ha probado

- `node --test tests/practicas-comun.test.js tests/practicas-ortografia-letras.test.js tests/practicas-ortografia-comun.test.js`:
  111/111 (46/46 en el del bloque).
- `npm test`: 2971/2971. Ese test carga el `practica.js` de cada práctica del catálogo, así que un error al cargar el
  módulo o al registrar los ejercicios habría salido ahí.
- **Clics en el navegador: NO hechos.** El clasificador de permisos de esta sesión, que corría sin nadie delante, denegó
  levantar el servidor y Chrome sin ventana, y no he insistido. **Está publicado sin haberlo visto en pantalla.**
  Lo que falta comprobar:
  - que «su__ención» (dos huecos seguidos) se ve bien a 375 px;
  - que se tachan las letras al fallar;
  - que el «No lo sé» funciona en los dos ejercicios.
- **Clics hechos después, a petición de Juan Luis (madrugada del 2-12-2026)**: Chrome sin ventana por CDP, con `?probar=1` y
  `?nivel=N`. Ejercicios 5 y 6 × 3 niveles × 375 y 1100 px, **12 de 12**, con acierto, fallo y «No lo sé» en cada combinación.
  - A 375 px han salido los **108 ítems** (54 y 54), todos sin desbordes, y cada uno con una de las tres respuestas, no con
    las tres. A 1100 px, solo tres o cuatro ítems por combinación. En el ejercicio 5 siempre se ha fallado el último hueco.
  - Comprobado: la etiqueta del nivel, los botones y su orden (A · Ha · Ah si el hueco abre la frase), que «Comprobar» solo se
    activa con todo relleno, la letra mala tachada junto a la buena, que la ayuda da la respuesta, y que no hay errores de
    JavaScript ni textos rotos. En las capturas, «su__ención» y «bivalvo» (tres huecos) caben a 375 px.
  - Se hizo en varias tandas. Una se cortó porque otra sesión usaba el mismo puerto de Chrome (9753). En la siguiente, el
    ejercicio 5, nivel 3, a 375 px no encontró el ejercicio en la primera página tras arrancar. Repetida sola, salió bien con
    las 18 palabras del nivel. No se ha averiguado la causa.
  - **No se ha probado en un móvil de verdad.** Tests del bloque, esa misma noche: 46/46.

## Cómo probarlo en 1 minuto

`npm run servir` y abre `http://localhost:8080/practicas/ortografia-letras/?ejercicio=5&nivel=3`, con «Probar sin
código». Pon una letra mala en un hueco y pulsa «Comprobar»: la letra mala sale tachada en rojo con la buena al lado, y
debajo, la explicación. Luego `?ejercicio=6&nivel=1`: los botones salen como «A · Ha · Ah», porque el hueco abre la
frase; falla con uno de ellos y mira la explicación. Para ver dos huecos seguidos, el nivel 3 del ejercicio 5 hasta que
salga «subvención».

## Propuesta: en qué semana ofrecerlos (lo decide Juan Luis)

**Aprobada por Juan Luis el 1-12-2026**, después de cerrar la tarea: ejercicio 6 en U6 · 4 y ejercicio 5 en U8 · 1.

- **Ejercicio 5** («Dos veces b o v»): en **U8 · 1 (lun 26-4)**, como «a elegir», junto al ★ `['ortografia-letras', 2]`
  «b o v». Es el mismo tema con palabras de dos letras.
- **Ejercicio 6** («a, ha, ah»): en **U6 · 4 (lun 22-2)**, como «a elegir», junto al ★ `['ortografia-letras', 1]` «hay,
  ahí, ay; a ver, haber». O antes, en la semana en que vuelva a salir a / ha de `ortografia`.

Ninguno se ha metido como ★ en ninguna tarea semanal: la ficha lo prohíbe.
