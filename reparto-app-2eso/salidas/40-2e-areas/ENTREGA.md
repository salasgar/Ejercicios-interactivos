# ENTREGA 40 — «Áreas y perímetros» (`2e-areas`)

`npm test`: 4644/4644, código de salida 0. La práctica sigue oculta (`disponible` sin tocar). Commit: `b2014491`.

## Archivos
`practicas/2e-areas/{logica,figuras,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-areas.test.js` y `tests/practicas-ayuda-2e-areas.test.js`. `index.html` ya era correcto. La matemática de círculo, apotema y figuras compuestas sale de `_comun/geometria2.js`.

## Ejercicios (todos de casilla con unidad, lineal o cuadrada según la pregunta)
- **2E-GEO-11 (ej. 1)**: perímetro o área de rectángulo, cuadrado, rombo, romboide, trapecio isósceles y triángulo rectángulo. Datos con ternas enteras (resultados exactos), figura SVG propia con todas las medidas (también las que sobran).
- **2E-GEO-12 (ej. 2)**: área de un pentágono, hexágono u octógono regular. Variante A (75 %): lado y apotema dados (apotema a 1 decimal, coherente con la teórica dentro del 1,5 %). Variante B (25 %): octógono de lado 10k y radio 13k; la apotema (12k) sale con Pitágoras.
- **2E-GEO-13 (ej. 3)**: área y longitud de círculo (con radio o diámetro), arco, sector, perímetro de sector y corona, con π = 3,14 dicho en el enunciado; los grados y radios se eligen para que el resultado tenga ≤ 2 decimales exactos.
- **2E-GEO-14 (ej. 4)**: figura compuesta de `contextosDe('compuesta')` (los 9 contextos), con la descomposición dibujada en el «No lo sé».

## Cotas de realismo
Los contextos del ej. 4 traen su cota de `geometria2.js` (el test comprueba `dentroDeCota` en 3000 ítems y que salen todos los contextos). Los ej. 1 a 3 son geometría sin contexto.

## Errores con nombre (24, con pista es/en)
Los de `ERRORES_TIPICOS` de áreas, círculo y compuestas, más cuatro propios: `perimetro-lado-olvidado`, `perimetro-con-altura`, `lado-por-dos`, `radio-por-apotema`. Lo demás: `otro-error`.

## Distractores (regla de oro)
No hay opciones de test: todo es casilla. Aun así cada candidato a error se comprueba en test: distinto de la correcta, sin repetidos, id válido y clasificado con su nombre al escribir ese valor.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; el «No lo sé» da los pasos y acaba con la solución.

## Roturas a propósito
Cambiar `/ 2` por `/ 3` en el segundo cálculo del ej. 2 hace fallar el test; restaurado, pasa. Al escribir los tests salieron dos fallos reales de mi código, ya corregidos: `cands1` evaluaba a la vez los datos de todas las formas (perímetro, `otros`) y explicaba con datos que no existen; igual en `explica1`.

## Comprobado en el navegador
Solo las figuras: renderizadas sueltas en Chrome sin pantalla (es y en), cuadriláteros, triángulo, polígonos con apotema y radio, círculo, arco, sector y corona. Por esa captura se ajustó el margen del rectángulo (el «9 cm» salía cortado), la posición de las diagonales del rombo y el tamaño del polígono.

## No comprobado
- La práctica entera a 375 y 1200 px: en Chrome sin pantalla la página se queda en «Cargando…» (necesita la sesión o la nube) y no llegué a abrirla con «Probar sin código». La interfaz es la misma casilla que la de `2e-pitagoras`, ya comprobada.
- Aciertos tecleados en pantalla, y ningún dedo real en un móvil.
- Figuras de la compuesta (ej. 4) y de sector/corona en el navegador: son de `geometria2.js` (ficha 10), que las comprobó; aquí solo las vi las de sector, arco y corona.
- Algunos rótulos del polígono rozan un lado (tienen halo blanco y se leen).
