# ENTREGA · Tarea 16 · Práctica de 2.º «Operaciones con fracciones» (`2e-fracciones-signo`)

Sesión `s-20270101T020606-d3ef64ca` («P2E T16 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 02:06 UTC y cerrada a las 2027-01-01T02:19:24Z.
**Commit del código: `6f3e0526`.** `npm test`: **4133/4133, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-fracciones-signo/logica.js`, `reserva.js` (nuevos) | generadores, soluciones, errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-fracciones-signo/textos.js`, `practica.js`, `campo.js`, `estilos.css` | textos es/en, introducciones, explicaciones «No lo sé», montaje con el campo de fracción (signo, numerador, denominador) |
| `tests/practicas-2e-fracciones-signo.test.js` (12 tests) y `tests/practicas-ayuda-2e-fracciones-signo.test.js` (4) | 3000 ítems por ejercicio con un segundo camino (enteros y mcd a mano); 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 120, 4 ejercicios, ninguno de varios pasos)

Todos se contestan con un campo de fracción (signo, numerador, denominador); la respuesta debe ser irreducible (una equivalente sin simplificar cuenta como fallo con el error `sin-simplificar`). Ningún resultado pedido es entero.

1. Suma y resta con denominadores distintos (2-12, mcm ≤ 60) o con un entero (1-6) y una fracción (d 2-9), con signos.
2. Producto y cociente de fracciones (términos 1-12, siempre con algo que simplificar, resultado ≤ 144).
3. Factor común: completar la suma, la resta o calcular f·(x + y) con x + y entero (2-5).
4. Número que falta en una multiplicación, división (dividendo o divisor), suma o resta.

Errores con nombre: suma/resta arriba y abajo, signo perdido, signo del primero, natural al numerador, multiplica en cruz, no invierte, invierte la primera o las dos, multiplica los sumandos, da el factor común, misma operación, orden invertido, sin simplificar. Cada uno da un valor distinto de la respuesta buena y se reconoce (test).

Casos reservados: vacíos; el test los prueba reservando una huella a propósito.

## No comprobado

- **Chrome**: el navegador sin pantalla de estas sesiones no carga las prácticas (ya pasó con `2e-potencias` y `2e-raices`), así que no se ha visto el campo de fracción a 375 y 1200 px ni se ha probado un acierto, un fallo y «No lo sé». `practica.js` pasa `node --check` y el catálogo carga. Falta ver el campo de dos casillas con signo a 375 px.
- Las explicaciones se revisaron a mano solo en una muestra; los tests comprueban que acaban en la solución.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-fracciones-signo.test.js tests/practicas-ayuda-2e-fracciones-signo.test.js
npm run servir   # y abrir /practicas/2e-fracciones-signo/?probar=1
```
