# ENTREGA tarea 69 · «Léelo en inglés» y «Caza el error» de 2.º, tema ALG

Sesión s-20270101T232650-e34882fc. Hechas con dos subagentes Sonnet (una por práctica) y verificadas en la sesión principal.

## `2e-leelo-alg` (id 176, 2E-ALG-38), 4 ejercicios
1. «La palabra»: 32 términos, traducción en los dos sentidos, familias disjuntas para que no haya dos buenas.
2. «Léelo»: 8 formas (monomio, lineal, ecuación, dos miembros, fracción, paréntesis, cuadrado, cuadrática); se lee o se escribe la expresión. Lee «x squared»; nunca ofrece «to the power of two» como distractor.
3. «La consigna»: 19 consignas sobre 7 tipos de datos. Las de sucesión acaban en «…» sin punto final.
4. «Completa»: 20 frases con datos generados.

## `2e-errores-alg` (id 177, 2E-ALG-39), 4 ejercicios, tipo test con los errores típicos como distractores
1. Cuadrado de una suma o diferencia (ALG-13). 2. Ecuación con paréntesis (viene de ALG-18, requisito de ALG-19). 3. Ecuación con denominadores (ALG-19). 4. Segundo grado con la fórmula (ALG-28).
Ni sobra ni falta ejercicio: el número del catálogo (4) se queda. `discriminante-mas-4ac` sale ~425 de 3000 ítems y `menos-parentesis-solo-primero` ~71: poco frecuentes.

## Tests
Los de las dos prácticas y sus ayudas, más `practicas-no-lo-se` y `practicas-cursos`: 258/258 en verde. Rotos una vez a propósito cada uno por los subagentes y fallaron (salvo un intento en «Léelo» ej. 2, que el motor neutraliza sustituyendo la opción).
`npm test` completo: 5334 de 5336; fallan 2 de `2e-leelo-fun` (tarea 71, de otra sesión; no tocado aquí).

## No comprobado
Navegador (Chrome a 375 y 1200 px): no mirado. Lo mira la revisión del tema (tarea 75+).

## Incidencia
Un subagente de «Caza el error» vio su `logica.js` pisado a medias por un nombre de copia común en /tmp; se reescribió y los tests lo confirman.
