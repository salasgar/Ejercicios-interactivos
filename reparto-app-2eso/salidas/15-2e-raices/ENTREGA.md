# ENTREGA · Tarea 15 · Práctica de 2.º «Raíces cuadradas» (`2e-raices`)

Sesión `s-20270101T014554-4d4a6168` («P2E T15 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 01:45 UTC y cerrada a las 2027-01-01T01:58:48Z.
**Commit del código: `3d229809`.** `npm test`: **4117/4117, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-raices/logica.js`, `reserva.js` (nuevos) | generadores, soluciones, errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-raices/textos.js`, `practica.js`, `estilos.css` | textos es/en, introducciones con ejemplo, explicaciones «No lo sé», montaje y estilo |
| `tests/practicas-2e-raices.test.js` (14 tests) y `tests/practicas-ayuda-2e-raices.test.js` (5) | 3000 ítems por ejercicio con un segundo camino (tanteo y `Math.sqrt`); 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 119, 5 ejercicios, ninguno de varios pasos)

1. `2E-ENT-17`: √(r²) con r de 2 a 25 (campo) y x² = r² con r de 2 a 15 (dos casillas, cualquier orden; una sola solución repetida es fallo).
2. `2E-ENT-18`: √(a²), (√a)² y √(−n); cuatro opciones, «No existe» es correcta solo con radicando negativo (y sale como distractor en los demás).
3. `2E-ENT-19`: n de 2 a 200 no cuadrado; elegir entre qué dos enteros consecutivos está, o escribir la aproximación a las décimas (se redondea; se acepta 3,6 y 3,60, con coma o punto).
4. `2E-ENT-20`: raíz de un número factorizado con exponentes pares (primos 2, 3, 5, 7), de un producto de cuadrados y de un cociente; raíz ≤ 500.
5. `2E-ENT-24`: lado de un huerto (2-30 m, área 4-900 m²), una baldosa (10-60 cm, 100-3600 cm²) o una plaza (20-100 m, 400-10 000 m²). Cota de cada contexto comprobada en un test.

Casos reservados: vacíos; el test los prueba reservando una huella a propósito. Todos los errores con nombre se filtran para que ninguno dé la respuesta correcta.

## Desviaciones y propuestas (para la revisión del tema)

- **Ej. 3, sin arrastrar**: la ficha pedía arrastrar √n en la recta. Se ha cambiado por elegir entre cuatro pares de enteros consecutivos (reconocer) y escribir la aproximación (hacer), para no crear una pieza nueva de arrastre. Si se quiere el arrastre, es una pieza común nueva (la 09 o una ficha propia).
- **Ej. 5, solo valores exactos**: los tres contextos dan áreas de cuadrado perfecto. «Valor aproximado» (lado de un cuadrado de 50 m²) queda como propuesta: exigiría decidir unidades y cota de décimas por contexto.
- **Ej. 2**: `√(a²) = a` se toma como raíz principal (positiva); `−a` no sale nunca como opción.

## No comprobado

- **Chrome**: el navegador sin pantalla de esta sesión se queda en «Cargando…» también con `2e-potencias` (ya cerrada), así que no se han visto ejercicios a 375 y 1200 px ni se ha probado un acierto, un fallo y «No lo sé». `practica.js` pasa `node --check` y sus imports resuelven. Falta ver: las dos casillas de la ecuación en una fila a 375 px, la rejilla de botones de pares y el campo decimal.
- Las explicaciones se han revisado a mano solo en una muestra; los tests comprueban que acaban en la solución.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-raices.test.js tests/practicas-ayuda-2e-raices.test.js
npm run servir   # y abrir /practicas/2e-raices/?probar=1
```
