# Entrega de la tarea 62: práctica de 2.º «Ángulos de polígonos y triángulos» (`2e-angulos-y-triangulos`)

Sesión `s-20270101T204427-3bcda698`. Commit del código: `d57e8b7c`. `disponible` sin tocar (oculta).

## Ficheros
`practicas/2e-angulos-y-triangulos/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-angulos-y-triangulos.test.js`, `tests/practicas-ayuda-2e-angulos-y-triangulos.test.js`.

## Ejercicios
1. **Suma de ángulos** (`2E-GEO-03`): suma de los ángulos interiores de un polígono de 5 a 12 lados, o ángulo interior de un regular (n = 5, 6, 8, 9, 10, 12), con un campo en grados y figura. Errores: 180·n, siempre 360°, 180·(n−1), suma tomada por ángulo interior, ángulo central por interior.
2. **¿Forman triángulo?** (`2E-GEO-05`): cuatro tríos de tiras de 2 a 25 cm; hay que elegir el único que sí (o el único que no) forma triángulo. Los distractores incluyen degenerados (a + b = c). Errores: degenerado como triángulo, comparar un solo par, criterio al revés.
3. **Qué determina un triángulo** (`2E-GEO-06`): modo «datos» (LLL, LAL y ALA sí; AAA, LLA, dos lados, dos ángulos, lado y ángulo no) y modo «iguales» (cuál de cuatro parejas son triángulos iguales). Errores: tres ángulos, LLA como LAL, datos insuficientes, misma forma, mismo perímetro, dos lados iguales.

## Realismo
Tiras de 2-25 cm (`LADO_MIN`, `LADO_MAX` en `logica.js`, comprobadas en el test). Polígonos de 5 a 12 lados.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen de este tema); un test comprueba que no sale ninguno.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 5079/5079, 0 fallos.
- Segundo camino de cálculo en los tests (números normales, ley del seno y `G.determinaTriangulo`), 3000 ítems por ejercicio, variedad, errores con nombre, textos limpios.
- «No lo sé»: cada explicación acaba con la solución (1000 ítems por ejercicio, es y en).
- Roto a propósito y restaurado: la cota y el ángulo central por el interior (falla 1 test cada vez). La rotura «distractor igual a la correcta» no se detecta en `cands1` porque esa función ya descarta repetidos; el test de 4 valores distintos cubre los otros dos ejercicios.
- Chrome sin pantalla (perfil propio, cerrado): la portada carga.

## No comprobado
- **Interacción en el navegador** (clics, campo en grados, «No lo sé», 375 px): el Chrome sin pantalla no permite pulsar.

## Propuestas
- Una sola pregunta por ítem; el ej. 3 junta dos modos, se pueden separar si se quiere más peso en «iguales».
- El ej. 1 solo cubre n de 5 a 12 (triángulo y cuadrilátero ya son conocidos); ampliar si hace falta.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-angulos-y-triangulos/`, «Probar sin código»; ej. 1: pentágono regular → 108.
