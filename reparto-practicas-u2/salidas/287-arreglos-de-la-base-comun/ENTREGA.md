# ENTREGA tarea 287 · Arreglos en la base común de la app

Commit 1fe4ebe0. Sesión s-20261227T121839-9e4f189d. Los seis puntos que Juan Luis aprobó el 26-12 («Te doy el sí a
todas las propuestas»), de «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md` (líneas F del 23-12: aspecto de toda la
app, U7 y U8). Ids de ejercicio, puntos y progreso guardado sin cambios; `disponible` sin tocar.

## Qué se ha hecho

| # | Qué | Dónde | Cómo |
|---|---|---|---|
| 1 | El «€» ya no se va solo al renglón siguiente («40 / €.») | `_comun/piezas.js` (`pegarEuros`, `vigilarEuros`, `pegarSignos`), `_comun/base.js` | Espacio duro entre el número y el «€». En un solo sitio para toda la app: la base vigila la página (`MutationObserver` sobre `document.body`) y arregla cada nodo de texto que pinte una práctica, también al repintar; el feedback pasa además por `pegarSignos`, que mete el «€» de detrás de una cuenta dentro de ella, como el punto (una cuenta es un bloque en línea y un espacio duro no basta a su lado). Solo detrás de un número o de una etiqueta: «You have €40» queda igual. |
| 2 | Al acertar, «✓ ¡Bien!» / «✓ Correct!» una sola vez | `_comun/base.js` (`sinCorrectoDelante`) | Si el feedback de la práctica empieza por «Correcto:», «¡Correcto!», «¡Bien!», «Correct:» o «Correct!», se quita y lo que sigue empieza en mayúscula. Ninguna práctica cambia; vale para las ocho que lo tenían (`que-fraccion`, `rectangulos`, `baldosas`, `especiales`, `exponente`, `equivalentes`, `expresion`…) y para las que vengan. |
| 3 | El criterio del 11 con una sola cifra en un lado | `_comun/aritmetica.js` (`criterio`) | «las cifras de lugar impar suman 6 + 7 = 13 y **la de lugar par es 2**»; con dos cifras, «la cifra de lugar impar es 6 y la de lugar par es 6»; con una, «… y no hay ninguna de lugar par». En inglés, igual. |
| 4a | «1 kg de fresas cuesta» | `_comun/proporcion.js` (`concordar`, dentro de `enunciado`) | Con un dato que vale exactamente 1, el verbo en singular: «1 kg de fresas cuesta 2,40 €», «¿Cuánto cuesta 1 kg?», «1 kg of strawberries costs», «How much does 1 kg cost?». Con 0,5 kg o 1,5 kg, plural. Se hace sobre la plantilla, así que vale para todo el banco (fresas y naranjas son los que pueden dar 1 kg). |
| 4b | La tortilla, con raciones creíbles | `_comun/proporcion.js` (contexto `receta-huevos`, `razonBA` en `dentroDeCota`) | De 1 a 2 huevos por persona (ni 12 para 3 ni 2 para 12). **Decisión mía**: también fuera el uno justo por persona («para 5 lleva 5 huevos»): con la cota sola, 121 de los 154 casos posibles eran «N huevos para N personas», que se responde sin pensar (antes ya eran casi la mitad). Quedan 44 casos, todos de 1,2 a 2 huevos por persona. |
| 5 | La escalera, con lo alto al menos 2,5 veces el pie | `_comun/geometria.js` (contexto `escalera`) | `razonMax` 2 : 5 (unos 68°). Con las ternas del acta y largos hasta 6 m solo quedaban dos y el generador pide tres, así que el largo sube a 8 m: escaleras de 2,5 m (pie 0,7), 5 m (pie 1,4) y 7,5 m (pie 2,1). Antes salían cinco, tres de ellas a 53°. |
| 6 | `problemas-proporcion` no cargaba su `estilos.css` | `practicas/problemas-proporcion/index.html` | El `<link>` que faltaba. Era la única práctica con `estilos.css` propio sin cargarlo (comprobado en las 117). |

## ¿Otro contexto además de la escalera? No, de momento

La ficha decía: «Con ternas exactas solo salen siete: si se repiten demasiado, otro contexto además». Contado con el
generador (20 000 ítems): en `hipotenusa-o-cateto` ej. 3 salen **7 escaleras distintas** (las 3 ternas por lo que se
pregunta, menos las reservadas), y la escalera es uno de cinco contextos (rampa 14, cometa 50, árbol 76, cable 72).
Dentro de una sesión no se repite ninguna (la base no repite los 12 últimos ítems) y en un ejercicio de 10 salen unas
dos. No me parece «demasiado», y un contexto nuevo no se vería sin tocar `hipotenusa-o-cateto/logica.js` (`IDS_PLANTEA`,
`LADOS_FIGURA`) y `errores8/logica.js` (`CTX_PIT`), que no son de esta tarea. Si Juan Luis quiere más variedad, es una
tarea corta: un contexto con la misma forma (por ejemplo, el tobogán o la tirolina) en `geometria.js` y en esas dos
listas.

## Para quien venga detrás

- **El papel de la U8 sigue con las escaleras tumbadas.** El test de `geometria.js` decía «las cinco escaleras del papel
  (`figuras_u8.py`)», de 2 a 6 m y con el pie hasta 2 m: tres de ellas a 53° (1,2-1,6-2; 1,5-2-2,5; 1,8-2,4-3). La app ya
  no las saca; las hojas y exámenes de la U8 son del reparto de la U8, que no toco. Lo apunto aquí por si las revisan.
- `pegarEuros` es solo para el «€». Si otro símbolo se queda solo (%, °C), el mismo vigilante sirve: añadirlo a la
  expresión de `pegarEuros` y a `EURO_DETRAS`.
- Anotado, sin tocar (no es de la tarea): en `leelo3` ej. 4, a 375 px y en letra grande, «11 m» se ve «1 1 m» por
  `font-variant-numeric: tabular-nums` (el texto es «11»).

## Comprobado

- Tests: `tests/practicas-arreglos-base-287.test.js` (nuevo, 8 tests; los ocho fallan con el código de antes, probado en
  un árbol aparte con HEAD) y los del criterio del 11 en `practicas-comun.test.js` y de las escaleras en
  `practicas-geometria.test.js` (cambiados porque el texto y la cota cambian a propósito). Realismo de **todos** los
  números: la tortilla, el espacio entero de datos (a, b, c de 2 a 12); la escalera, todas sus ternas; el singular, todos
  los contextos del banco con 1500 datos al azar cada uno, en los dos idiomas; el criterio del 11, de 1 a 99 999.
- `npm test`: **3769/3769**, código de salida 0.
- Chrome sin pantalla (`hechos/notas/s-20261227T121839-9e4f189d-clics-287.mjs`), 375 y 1280 px, es y en, 6 ítems en
  cada caso, en `leelo3` 4, `especiales` 1 y 2, `que-fraccion` 3, `problemas-proporcion` 1 y 4, `regla-de-tres` 1,
  `hipotenusa-o-cateto` 3 y `repartos` 1: **ningún «número €» con espacio normal** en toda la página (40 ítems con
  «€», todos con el espacio duro), los aciertos salen «✓ ¡Bien! Es la única falsa.», «✓ Correct! It's the only false
  one.», «✓ ¡Bien! 12 de 22 es 12/22.»; `problemas-proporcion` carga su `estilos.css`; sin desbordes ni errores de
  consola.

## Ficheros

`practicas/_comun/piezas.js`, `base.js`, `aritmetica.js`, `proporcion.js`, `geometria.js`;
`practicas/problemas-proporcion/index.html`; tests `practicas-arreglos-base-287` (nuevo), `practicas-comun`,
`practicas-geometria`.
