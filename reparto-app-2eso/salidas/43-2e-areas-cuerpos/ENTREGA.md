# ENTREGA 43 — «Áreas de cuerpos» (`2e-areas-cuerpos`)

`npm test`: 4706/4706, código de salida 0. La práctica sigue oculta (`disponible` sin tocar). Commit: ver `hechos/terminadas/43--s-20270101T153456-852a9539.md`.

## Archivos
`practicas/2e-areas-cuerpos/{logica,reserva,textos,practica}.js` y `estilos.css` (sustituyen el esqueleto de la ficha 07); tests nuevos `tests/practicas-2e-areas-cuerpos.test.js` y `tests/practicas-ayuda-2e-areas-cuerpos.test.js`. `index.html` ya era correcto. Áreas, Pitágoras en el espacio, errores típicos y figuras salen de `_comun/cuerpos.js` (ficha 11).

## Ejercicios (todos: un campo con el número y, si se quiere, la unidad)
- **2E-CUE-08 (ej. 1)**: área lateral o total de un prisma recto (cubo, ortoedro, prisma de base cuadrada, triangular con altura de la base o hexagonal con apotema).
- **2E-CUE-09 (ej. 2)**: área lateral o total de un cilindro, con el radio o con el diámetro en la figura.
- **2E-CUE-10 (ej. 3)**: área lateral o total de una pirámide cuadrangular, con la apotema o con la altura (Pitágoras).
- **2E-CUE-11 (ej. 4)**: área lateral o total de un cono (ternas enteras con r ≤ 12) o área de una esfera (radio o diámetro).
- **2E-CUE-12 (ej. 5)**: Pitágoras en el espacio: diagonal de un ortoedro, altura de una pirámide o de un cono (resultados enteros).

π ≈ 3,14; se acepta también el resultado en función de π y el de la tecla π (`comprobarMedida`). Una unidad de otra dimensión se nombra (`unidad-cubica-en-area`, `unidad-lineal`).

## Cotas de realismo (testeadas en 3000 ítems por ejercicio)
Figuras abstractas en cm: arista 2-9, lados 3-24, alturas 3-24, radios 2-12, generatriz ≤ 30; cono con h ≥ r/2 y pirámide con h ≥ lado/3 (nada aplastado); ninguna respuesta con más de 2 decimales. Variedad: ningún ítem supera el 10 %.

## Errores con nombre (16, con pista es/en)
`lateral-por-total`, `total-por-lateral`, `una-base`, `perimetro-por-area-base`, `altura-por-apotema`, `altura-por-generatriz`, `esfera-sin-cuatro`, `diametro-como-radio`, `mitad-del-radio`, `quedarse-en-d`, `sin-raiz`, `sumar-en-vez-de-restar`, `lado-en-vez-de-mitad`, `sumar-las-medidas`, `unidad-cubica-en-area`, `unidad-lineal`. Lo demás: `otro-error`.

## Distractores (regla de oro)
Campo libre: no hay opciones, pero el test exige que ningún candidato a error valga según `comprobarMedida` (ni en valor ni en dimensión) y que sean distintos entre sí y de la correcta.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que un caso reservado no sale.

## Ejercicios de varios pasos
Ej. 3 con la altura como dato (Pitágoras y luego área) y ej. 5 (varios Pitágoras encadenados en el ortoedro). Siguen siendo una sola pregunta por ejercicio: el «No lo sé» da los pasos.

## Roturas a propósito
Una: `decimalesMax` a 0 hizo fallar 3 tests y se restauró. (Las fórmulas se comprueban por un segundo camino independiente en el test.)

## Comprobado en el navegador
Chrome sin pantalla con perfil propio, por CDP, en `?probar=1`: los 5 ejercicios a 375 px (es) y a 1200 px (en). En cada uno, un fallo (`1`) enseña «Tú has escrito…», pista y pasos, y «No sé hacerlo» enseña los pasos y la solución. Sin errores de consola y sin desborde horizontal. Revisé la captura del ej. 3 a 375 px.

## No comprobado
- Un acierto tecleado en pantalla (el código es el del fallo salvo el mensaje).
- La figura de los ej. 1 (hexágono) y 5 a 375 px solo por el texto, no por captura.
- Ningún dedo real en un móvil.

## Una prueba de un minuto
Abre `practicas/2e-areas-cuerpos/?probar=1`, entra en el ejercicio 3 y escribe `1`: sale la pista y los pasos con la apotema. Después el ejercicio 5 con «No sé hacerlo».
