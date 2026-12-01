# ENTREGA · Tarea 245 · Base de la ortografía y la gramática (bloques 99-102) y tres piezas nuevas

Sesión: `s-20261201T170204-2ca16377`. Commit del código: **`f1d539b`** (26 ficheros). Fecha: 2026-12-01.

## Ids definitivos

Los previstos, que estaban libres: **99** `ortografia-verbos` (7 ejercicios), **100** `ortografia-textos` (4), **101**
`gramatica-concordancia` (4) y **102** `gramatica-usos` (3). Los cuatro con `disponible: false`. La sección conserva su
id (`ortografia`) y ahora se titula «Ortografía y gramática» / «Spanish spelling and grammar». El título sale de
`SECCIONES`, así que no se han tocado `portada.js` ni `vista-tareas.js`.

## Ficheros

- `practicas/_comun/catalogo.js`: cuatro filas detrás de la 68, el título de la sección y los comentarios.
- `practicas/_comun/ortografia.js`: las tres piezas, sus estilos y sus textos de `TXO`. `montarHueco`, `montarElegir`,
  `montarTocar` y `montarDosPasos` no cambian. `enConstruccion` lleva además `sinAyuda` (ver «Para quien escriba un bloque»).
- `practicas/{ortografia-verbos,ortografia-textos,gramatica-concordancia,gramatica-usos}/`: esqueletos (cinco ficheros
  cada uno). El `nombre` y el `detalle` de cada ejercicio están en `textos.js`.
- `docs/practicas-ortografia.md` (§1, §3, §4 y §6), `README.md` y `tests/practicas-ortografia-comun.test.js`.
- **Fuera de «Ficheros que toca»**: `tests/practicas-comun.test.js` (+2 líneas). Su lista fija del catálogo exige las
  filas nuevas; la 134 hizo lo mismo.

## Las tres piezas

Todas admiten `etiqueta`, `contexto`, `instruccion` y `espera`, y llaman una sola vez a `api.responder`. `explicacion`
es HTML: un texto o una función de lo contestado.

### `montarEscribir`: teclear la palabra

```js
// Con `mala`: sale subrayada en rojo y hay que escribirla bien.
montarEscribir(contenedor, api, {
  antes: 'Mi madre ', mala: 'tanbién', despues: ' ha venido.',
  buena: 'también', validas: [],                    // `validas`: otras formas que también se aceptan
  explicacion: 'Antes de b se escribe m: <b>también</b>.',
  idError: 'n-por-m',
});
// Sin `mala`: la frase lleva un hueco y `pista` sale entre paréntesis al final.
montarEscribir(contenedor, api, {
  antes: 'Hoy no he andado casi nada, pero ayer ', despues: ' un montón.', pista: 'andar',
  buena: 'anduve', explicacion: 'De andar, <b>anduve</b>.',
  idError: escrito => (escrito === 'andé' ? 'forma-regularizada' : null),
});
```

- Acierta si lo escrito es exactamente `buena` o una de `validas`. Cuentan las tildes y las mayúsculas, y también un
  punto final de más; no cuentan los espacios sobrantes ni si la tilde va en NFC o en NFD.
- `error` automático: `sin-cambiar`, `solo-falta-tilde`, `tilde-de-mas` (también si la tilde está en otra letra) o
  `solo-mayuscula`. La ñ y la diéresis no cuentan como tildes.
  - `idError` **texto**: se usa solo si no hay error automático.
  - `idError` **función**: recibe lo escrito y manda ella; si no devuelve nada, queda el automático.
  - Si no hay ninguno: `otra`.
- A `explicacion(escrito)` lo escrito le llega **ya escapado**; a `idError(escrito)`, tal cual. `respuesta`: lo escrito,
  hasta 40 caracteres.
- Vacío no se puede comprobar. Intro comprueba, salvo mientras se está componiendo una letra. Si acierta con una de
  `validas`, en verde sale la suya.

### `montarPuntuar`: tocar dónde van las comas o los puntos

```js
montarPuntuar(contenedor, api, {
  palabras: ['Compra', 'pan', 'leche', 'y', 'huevos.'],
  signos: { 1: ',' },                               // detrás de la palabra 1: «Compra pan, leche y huevos.»
  explicacion: marcados => '…',
});
montarPuntuar(contenedor, api, { palabras: ['Llueve', 'mucho', 'no', 'salgas.'], signos: { 1: '.' }, explicacion: '…' });
montarPuntuar(contenedor, api, { palabras, signos: {}, tipo: ',', explicacion: '…' });   // no falta ninguna
```

- `palabras`: sin los signos que hay que poner y con los demás pegados a su palabra. **El punto final va siempre pegado
  a la última palabra**, porque detrás de ella no hay hueco.
- Un ítem lleva un solo tipo de signo. Con puntos, la palabra siguiente va en minúscula en los datos y sale en mayúscula
  mientras el punto está puesto, aunque empiece por ¿, ¡ o «.
- Debajo de «Toca donde falta una coma.» sale «Puede faltar más de una. Si no falta ninguna, pulsa «Comprobar».» (con
  puntos, en masculino). «Puede faltar más de una» es un añadido a la ficha, para que nadie entienda que solo falta una.
- `error`: `falta-coma`, `sobra-coma` o `falta-y-sobra-coma` (con puntos, acabados en `-punto`). Si hay `idError` (texto, o
  función de los índices marcados) y devuelve algo, manda. `respuesta`: los índices con guiones («1-4») o «Ninguna».
- **En el test del bloque, pasa `validarSignos({ palabras, signos, tipo })` por todo el banco.** Lanza un error si un
  ítem no se puede acertar: dos tipos de signo, un índice sin hueco, o sin signos ni `tipo`.

### `montarHuecos`: varios huecos a la vez

```js
montarHuecos(contenedor, api, {
  partes: ['', 'i', 'ir'],                          // un trozo más que huecos: «_i_ir»
  huecos: [{ opciones: ['b', 'v'], buena: 'v' }, { opciones: ['b', 'v'], buena: 'v' }],
  explicacion: puestas => '…',
});
```

- Los botones de cada hueco (44 px como mínimo) van debajo de él, **uno encima de otro**: así caben tres huecos a
  375 px («sobrevivir»). Salen en el orden de `opciones`. Una palabra nunca se parte entre dos renglones; las frases se
  parten por los espacios.
- `error`: `hueco-1`, `hueco-2`… si falla uno solo; `varios-huecos` si fallan más. Si hay `idError` (texto o función de
  `puestas`) y devuelve algo, manda. `respuesta`: la palabra tal como la dejó el alumno.
- Al corregir desaparecen los botones y la palabra se junta. Cada hueco queda en verde, o tachado en rojo con la letra
  buena al lado.

### Lo puro, para los tests

| Función | Devuelve |
|---|---|
| `compararEscrito(escrito, { buena, validas, mala })` | `{ acierto, error }` |
| `compararSignos(marcados, signos, tipo)` | `{ acierto, faltan, sobran, error }` (`tipo` solo hace falta si `signos` está vacío) |
| `compararHuecos(puestas, huecos)` | `{ acierto, fallos, error }` |

`error` es `null` al acertar; en `compararEscrito`, también cuando la falta no es de las automáticas. Además se exportan
`normalizarEscrito`, `conMayuscula`, `validarSignos`, `palabraConHuecos` y `agruparHuecos`.

## Para quien escriba un bloque (246-249)

- Sustituye cada `{ ...enConstruccion(NNN), ...TX.clave }` **entero**. `enConstruccion` lleva un `sinAyuda` provisional,
  porque `tests/practicas-no-lo-se.test.js` exige «No lo sé» o su motivo en todas las prácticas, publicadas o no. El
  ejercicio de verdad lleva **`explicacion`**, y la base rechaza un ejercicio que tenga las dos cosas.
- Los `nombre` salen de las tablas y las fichas. Los `detalle` los he redactado yo, porque la tabla no los traía: puedes
  cambiarlos. En el menú no puede salir una forma mal escrita sin decir que lo está.
- En iOS, el teclado predictivo sigue mostrando sugerencias aunque el campo lleve `autocorrect="off"` y
  `autocapitalize="off"`. La página no puede quitarlas. No se ha probado en un iPhone de verdad.

## Cómo se ha probado

- `npm test`: **2891/2891** (antes, 2880). De los 11 nuevos, 7 son de las piezas y 4 los genera el test del «No lo sé»,
  uno por práctica nueva. `tests/practicas-ortografia-comun.test.js` pasa de 7 a 14.
- Clics en Chrome sin ventana, a 375 y a 1100 px, sin código: **342/342** comprobaciones, sin errores de JavaScript.
  Página de prueba y script fuera del repositorio. Se ha comprobado:
  - **Teclear**: bien, con un espacio de más, sin cambiar, sin tilde, con tilde de más, con otra falta, con HTML escrito
    (sale escapado), con una de `validas`, con una mayúscula, vacío y solo espacios; con Intro y con el botón.
  - **Puntuar**: bien, de menos, de más, sin marcar nada, un texto al que no le falta ninguna y la mayúscula que se
    pone y se quita.
  - **Varios huecos**: dos y tres en una palabra, cinco en una frase y cambiar de letra antes de comprobar.
  - «No lo sé» cierra el ítem; nada provoca scroll horizontal; los sitios y botones tienen el tamaño pedido.
  - Los 18 ejercicios de los esqueletos dicen «Este ejercicio todavía no está», y sus menús llevan los nombres
    definitivos. La portada lleva el título nuevo y no enseña los cuatro bloques.
- He mirado una parte de las capturas. De ahí salen dos arreglos de estilo en la corrección: las letras de los huecos
  quedaban separadas, y la palabra siguiente, pegada al signo.

## Cómo probarlo en 1 minuto

`npm run servir`, y:

- http://localhost:8080/practicas/ → la sección «Ortografía y gramática», con los seis bloques publicados.
- http://localhost:8080/practicas/ortografia-verbos/ (y `ortografia-textos`, `gramatica-concordancia`,
  `gramatica-usos`) → «Probar sin código» → 7, 4, 4 y 3 ejercicios con su nombre, todos en construcción.

Las piezas no se pueden ver todavía en ninguna práctica: las estrenan la 246, la 247 y la 253.

## Propuesta para la coordinadora

**Las descripciones de la portada.** La línea que sale bajo el nombre de cada práctica está en `DESCRIPCION`, en
`practicas/portada.js`, que la 245 tiene prohibido tocar y que ni la 250 ni la 251 declaran. Si nadie la añade, los
cuatro bloques se publicarán sin descripción (no falla ningún test). Propongo añadir `practicas/portada.js` (solo esas
líneas) a los ficheros de la 250 y la 251, con estos textos:

- `ortografia-verbos`: «Los verbos en -bir y -vir, la b, la v, la g y la j en las formas verbales, las letras que cambian,
  las tildes, y elegir y escribir la forma buena.» / «Verbs in -bir and -vir, b, v, g and j in verb forms, letters that
  change, accents, and choosing and typing the right form.»
- `ortografia-textos`: «Encuentra la falta, escribe bien la palabra, pon las comas y los puntos y corrige un mensaje.» /
  «Spot the mistake, write the word correctly, add the commas and full stops and fix a message.»
- `gramatica-concordancia`: «El sujeto y el verbo, los artículos y los adjetivos, el sujeto que va detrás del verbo, y la
  frase de respuesta de un problema.» / «Subject and verb, articles and adjectives, subjects that come after the verb,
  and the answer sentence of a problem.»
- `gramatica-usos`: «Cómo se dice: se me ha caído; si tuviera; y cuándo se dice que o de que.» / «Say it right: se me ha
  caído; si tuviera; and when to say que or de que.»
