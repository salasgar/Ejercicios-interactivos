# ENTREGA 66 — «Léelo en inglés» y «Caza el error» de ENT (`2e-leelo-ent`, `2e-errores-ent`)

`npm test`: 5511/5524, código de salida 1 (13 fallos, ninguno en mis ficheros: ver «Fallos ajenos»). Los cuatro tests de ENT, `practicas-no-lo-se` y `practicas-cursos` pasan (259/259 en su pasada aparte). Las prácticas siguen ocultas (`disponible` sin tocar); el catálogo no cambia (4 ejercicios por práctica, lo que ya declaraba). Commit: `edece4ed`.

Trabajo escrito por la sesión s-20270101T215426-6c7b7288 (su reclamo caducó sin cierre) y recogido, revisado y cerrado por s-20270102T030755-676c2ed2, que lo dejó sin tocar tras leerlo entero y pasarle los tests.

## Archivos
`practicas/2e-leelo-ent/{logica,reserva,textos,practica}.js`, `estilos.css`; `practicas/2e-errores-ent/` igual. Tests nuevos: `tests/practicas-2e-{leelo,errores}-ent.test.js` y `tests/practicas-ayuda-2e-{leelo,errores}-ent.test.js`. `index.html` sin tocar.

## «Caza el error» (2E-ENT-27), tipo test con los errores típicos como distractores
1. El resultado de una cuenta con paréntesis y corchetes (reutiliza `generarCorchetes` de `2e-combinadas-enteros` y los errores de `_comun/enteros.js`: sin jerarquía, ignora el paréntesis, menos solo al primero, signo cambiado).
2. El valor de (−a)ⁿ, −aⁿ o −(−a)ⁿ (signo de la potencia, base por exponente, base y exponente cambiados…).
3. Producto o cociente de potencias de la misma base (multiplica o suma exponentes, multiplica bases…); se compara con BigInt.
4. √(r²) o las soluciones de x² = r² (raíz negativa, copia el número, mitad, doble, una sola solución).
Tres de las cuatro opciones son errores con nombre, con los números del ítem; `armar` descarta cualquier candidato de igual valor que la buena o que otro.

## «Léelo en inglés» (2E-ENT-26)
1. La palabra: 14 términos del tema ↔ su significado, en los dos sentidos; los términos van en familias y dos de la misma familia nunca salen juntos (no hay «exponent»: «index» ya es «exponente»).
2. Léelo: potencia, raíz o notación científica ↔ su lectura en inglés, en los dos sentidos. Las cuatro opciones usan el mismo estilo de lectura y describen números distintos (se comparan por tuplas); un analizador independiente del test lee las lecturas y comprueba buena y falsas.
3. La consigna: instrucción en inglés → la acción en español (9 consignas; las cuatro opciones son tareas distintas).
4. Completa: 12 frases con hueco; «power» nunca es distractor de una frase sobre la base o el exponente.

## Cotas de realismo
Potencias: base 2-99 y exponente 2-12 (en errores-ent, bases 2-9 y exponentes 2-5, valores hasta 9999); raíces 2-99; mantisa 1,1-9,9 y exponente de 2 a 9 en valor absoluto; cuentas del ej. 1 de errores con |resultado| ≤ 200 y |distractor| ≤ 500. Los tests las comprueban en 3000 ítems por ejercicio.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; «No lo sé» da los pasos y acaba con la respuesta.

## Casos reservados
Vacíos en las dos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Roturas a propósito (esta sesión)
- Un candidato de errores-ent ej. 4 con el mismo valor que la buena: hace fallar el test de variedad (el ítem deja de variar).
- Base 2-120 en leelo-ent ej. 2: **no** hace fallar el test, porque el filtro de candidatos (`t[0] ≤ 99`) deja sin falsas suficientes y el generador reintenta: la cota se cumple por dos vías y la rotura es equivalente, no un hueco del test.

## No comprobado
- **Chrome**: no comprobado. Se intentó Chrome sin pantalla con `python3 -m http.server` (como la 03 y la 70) y no salió ninguna captura; el entorno automático no dejó más. Lo mira la revisión del tema (tarea 75): 375 y 1200 px, español e inglés, un acierto, un fallo y un «No lo sé» por ejercicio, en las dos prácticas.
- Lectura con lector de pantalla de las opciones con `lang="en"`.

## Para la revisión del tema
Nada en las prácticas de contenido. Solo: `2e-errores-ent` ej. 1 depende de `generarCorchetes` de `2e-combinadas-enteros/logica.js`; si se cambia su firma, se rompe.

## Fallos ajenos en `npm test` (no de esta tarea)
No tocan `2e-*-ent`: son del CSS común, de `portada.js` y de los inventarios externos de 2.º/unidad 8. Los cinco de CSS/portada se repiten al correr aparte su fichero de tests. Para quien los lleve:
- angulos: todos los ids existen en el inventario de la unidad 8 y ninguno es tipo_test = no (si está el fichero)
- CSS común: reglas de bien, falta y mal, después de [aria-pressed] y :disabled
- decimales: los ids existen en el inventario de la U5, van a tipo test y los negativos no son nucleares
- destrezas: la tabla de registro.js es la del §7 de docs/practicas-unidad2.md y la de las unidades 3 a 8
- el pie sale en inglés con lang="en"
- estilos de la base: «Comprobar» se esconde con hidden y las cuentas no ensanchan la página
- inventario 2.º: las filas esenciales son las de la tabla de contenidos esenciales
- inventario 2.º: todo saber de A-E tiene fila o razón en el .md
- pegarSignos: el signo pegado no va en negrita (estilos.css) y la cuenta sigue sin nowrap (la 37: no ensancha a 375 px)
- perimetros_areas: todos los ids existen en el inventario de la unidad 8 y ninguno es tipo_test = no (si está el fichero)
- poligonos_triangulos: todos los ids existen en el inventario de la unidad 8 y ninguno es tipo_test = no (si está el fichero)
- teorema_pitagoras: todos los ids existen en el inventario de la unidad 8 y ninguno es tipo_test = no (si está el fichero)
- todo lo que calcula la nota de un alumno pasa por tareaPara (si uno se lo salta, el marcado saca 50 con todo hecho)
