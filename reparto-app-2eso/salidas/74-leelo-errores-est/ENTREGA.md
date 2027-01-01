# ENTREGA 74 — «Léelo en inglés» y «Caza el error» de EST (`2e-leelo-est`, `2e-errores-est`)

`npm test`: 5177/5177, código de salida 0. Las prácticas siguen ocultas (`disponible` sin tocar); el catálogo no cambia (4 ejercicios por práctica, lo que ya declaraba; el número real lo fija la 84).

## Archivos
`practicas/2e-leelo-est/{logica,reserva,textos,practica}.js`, `estilos.css`; `practicas/2e-errores-est/` igual. Tests nuevos: `tests/practicas-2e-{leelo,errores}-est.test.js` y `tests/practicas-ayuda-2e-{leelo,errores}-est.test.js`. `index.html` sin tocar. Restos sin tocar en `2e-leelo-est/`: `index 2.html` y `textos 2.js` (duplicados « 2» ya versionados; conviene borrarlos en la revisión).

## «Caza el error» (2E-EST-22), tipo test con los errores típicos como distractores
1. Frecuencia absoluta / relativa / porcentaje de un dato (reutiliza `generar1Bruto` de `2e-frecuencias`).
2. Frecuencia acumulada «más de» (reutiliza `generar2Bruto` de `2e-frecuencias`).
3. La media, de datos sueltos o de tabla (`2e-centralizacion`, ej. 1).
4. La mediana (`2e-centralizacion`, ej. 2, solo `pide === 'mediana'`).
Las prácticas de contenido no se han editado. Cada ítem lleva 4 opciones con 3 errores distintos con nombre y pista; el test calcula la respuesta buena por otro camino (contar, sumar, ordenar los datos).

## «Léelo en inglés» (2E-EST-21)
1. La palabra: 29 términos EN↔ES en los dos sentidos, con familias; dos de la misma familia no salen juntas (test sobre sinónimos).
2. Léelo / escríbelo: porcentaje, decimal, fracción y medida (x̄, Me, Mo, Q1, Q3). Un analizador independiente de las lecturas en inglés comprueba que la buena dice lo mismo que la notación y las falsas otra cosa (-teen/-ty, cifras cambiadas, numerador/denominador, otro número, medida confundida). Decimales con «,» en es y «.» en en.
3. La consigna: 12 consignas (media, mediana, moda, recorrido, cuartil, tabla, barras, sectores, relativa, acumulada, atípico, hoja); las cuatro opciones son tareas distintas; «hoja de cálculo» (que halla la media) y «media» no salen juntas si una es la buena.
4. Completa: 20 frases con hueco; distractores revisados uno a uno y un test que evita «a/an» delator.

## Cotas de realismo
Porcentajes 2–98, medidas 2–60, fracciones propias con denominadores 3,5,6,7,8,9,10,20, datos del ej. 3 entre 1 y 12 (7–9 datos); marca de clase con intervalos de 10 (a de 10 a 40). Los tests las comprueban.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; «No lo sé» da los pasos y acaba con la respuesta.

## Casos reservados
Vacíos en las dos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); un test comprueba que lo reservado no sale.

## Roturas a propósito
Valor equivocado como opción buena en errores-est (4 tests fallan); «median» en lugar de «mean» en la consigna de leelo-est (1 test falla); restaurados y comprobados con `diff`. Una rotura (quitar el filtro de errores repetidos) no hace fallar nada: los candidatos ya traen errores distintos, el filtro es de seguridad.

## Para la revisión (tarea 83)
- En las prácticas de contenido no se ha visto ningún error.
- Decisiones de contenido dudosas: «numerical» como distractor de «qualitative», «survey»/«sample» como términos; razonadas en `logica.js`.

## No comprobado
- **Navegador**: no se ha abierto ninguna de las dos en Chrome (ni 375 ni 1200 px, ni es/en); un `--dump-dom` headless no devolvió nada. Solo `node --check` de `practica.js` y la lógica/textos por fuerza bruta. La interfaz es la de `2e-leelo-sis`/`2e-errores-sis`, ya comprobada. Conviene una pasada en navegador en la revisión 83.
- Lector de pantalla con las opciones `lang="en"`.
