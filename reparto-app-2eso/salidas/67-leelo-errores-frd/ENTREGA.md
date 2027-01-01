# ENTREGA 67 — «Léelo en inglés» y «Caza el error» de FRD (`2e-leelo-frd`, `2e-errores-frd`)

`npm test`: 5257/5257, código de salida 0. Las prácticas siguen ocultas (`disponible` sin tocar); el catálogo no cambia (4 ejercicios por práctica; el número real lo fija la 84). Construidas por dos subagentes Sonnet (uno por práctica) y verificadas con el `npm test` completo.

## Archivos
`practicas/2e-leelo-frd/{logica,reserva,textos,practica}.js`, `estilos.css`; `practicas/2e-errores-frd/` igual. Tests nuevos: `tests/practicas-2e-{leelo,errores}-frd.test.js` y `tests/practicas-ayuda-2e-{leelo,errores}-frd.test.js`. `index.html` sin tocar. Restos sin tocar: los duplicados « 2» ya versionados (`2e-errores-frd/*` « 2», etc.).

## «Caza el error» (2E-FRD-32), tipo test con los errores típicos como distractores
1. Operar fracciones (ej. 1 y 2 de `2e-fracciones-signo`: suma, resta, producto, cociente).
2. Dividir entre un decimal (ej. 1 de `2e-decimales`).
3. Redondear y truncar (ej. 1 de `2e-aproximacion`).
4. Decimal periódico a fracción generatriz (ej. 3 de `2e-decimales-periodicos`).
Opciones de 1 y 4 mostradas irreducibles para que un distractor sin simplificar no delate la buena. En el 3, `orden-equivocado` sale con dos nombres (`deja-una-cifra-de-mas`/`de-menos`) para tener tres errores distintos. Las pistas del ej. 1 son propias (`2e-fracciones-signo` no las trae).

## «Léelo en inglés» (2E-FRD-31)
1. El término EN↔ES, con familias de sinónimos (dos de la misma familia no salen juntas).
2. Léelo / escríbelo: fracción, decimal, periódico, porcentaje y mixto; un analizador independiente calcula el valor de cada lectura: la buena vale lo mismo que la notación, las tres falsas otra cosa.
3. La consigna (simplify, round, truncate…): cuatro tareas distintas con los mismos datos; un detector por consigna exige una sola coincidencia.
4. Completa: 20 frases con hueco; test contra «a/an» delator.

## Cotas de realismo (comprobadas por test)
Errores: opciones de fracción con denominador 2-999; decimales: divisor 0,2-9,99, dividendo ≤ 300; redondeo 1-3 cifras, parte entera 1-99; periódicos: parte entera 0-9, denominador ≤ 999. Léelo: fracciones num ≤ 24, den ≤ 12; mixtos entero ≤ 9; decimales entero ≤ 19 y ≤ 3 cifras; periodo de una cifra; porcentajes 2-98; consigna impropia n ≤ 40, cantidad ≤ 120.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; «No lo sé» da los pasos y acaba con la respuesta.

## Casos reservados
Vacíos en las dos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Roturas a propósito
errores-frd: opción buena con valor equivocado (3 tests fallan). leelo-frd: «lowest terms» en otra familia que «simplify» (falla el test del ej. 1). Restauradas. Una rotura (quitar la defensa contra distractores iguales a la buena) no hace fallar nada: los módulos de origen ya los eliminan.

## Para la revisión (tarea 75-83, FRD)
- `2e-decimales` ej. 1: solo salen 3 errores distintos por valor (`coma-corrida` y `coma-solo-en-dividendo` dan el mismo valor que otro y pierden el nombre); por eso los distractores del ej. 2 de errores son siempre los mismos tres tipos.
- `2e-fracciones-signo/textos.js` no tiene pistas por error.
- Decisiones dudosas: periodo de una sola cifra en las lecturas (evita ambigüedad); quitados `<` y `>` de definiciones y de la consigna «compara» por el HTML.

## No comprobado
- **Navegador**: no se ha abierto ninguna en Chrome (375/1200 px, es/en). La interfaz es la de `2e-leelo-est`/`2e-errores-est`. Conviene pasada en la revisión.
- Accesibilidad de la rayita del periodo (U+0305, clase `.periodo`) y lector de pantalla con `lang="en"`.
