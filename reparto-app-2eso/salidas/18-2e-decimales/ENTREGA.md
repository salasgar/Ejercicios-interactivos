# ENTREGA · Tarea 18 · Práctica de 2.º «Operaciones con decimales» (`2e-decimales`)

Sesión `s-20270101T025610-d6e64ede` («P2E T18 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 02:56 UTC y cerrada a las 2027-01-01T03:29:24Z.
**Commit del código: `9b646391`.** `npm test`: **4185/4185, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-decimales/logica.js`, `reserva.js` (nuevos) | generadores, soluciones, errores con nombre, opciones de cada paso; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-decimales/textos.js`, `practica.js`, `estilos.css` | textos es/en, introducciones, pistas por error, explicaciones «No lo sé», montaje de escribir, de dos botones y de paso a paso |
| `tests/practicas-2e-decimales.test.js` (10 tests) y `tests/practicas-ayuda-2e-decimales.test.js` (4) | ítems con un segundo camino independiente (racionales exactos), cotas, variedad ≤ 10 %, errores con nombre; 1000 ítems por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada. El ej. 2 reutiliza el motor de árbol de `_comun/fracciones.js` pasando los decimales a fracciones sin simplificar.

## Ejercicios (4)

1. **Dividir entre un decimal** (2E-FRD-12). Divisor de 1-2 cifras decimales (< 10); cociente entero (2-60) o con 1 decimal; dividendo ≤ 3 cifras decimales y ≤ 300. Se escribe el cociente.
2. **Combinada con decimales, paso a paso** (2E-FRD-13, esencial). 13 formas con 2-3 operaciones y al menos dos decimales. **Varios pasos** (excepción a «una pregunta por ejercicio»): se toca la operación y se elige su valor.
3. **¿Más o menos?** (2E-FRD-24). Multiplicar o dividir N por un número entre 0 y 1 o mayor que 1; se elige «mayor» o «menor que N».
4. **Cálculo mental con 0,5 · 0,25 · 0,2 · 0,75** (2E-FRD-25). Multiplicar, dividir o sumar con la fracción equivalente.

## Cotas de realismo

Ej. 2: en CUALQUIER orden de pasos, cada resultado intermedio es un decimal exacto de ≤ 3 cifras, ≤ 300 y con al menos dos opciones falsas. Ej. 4: N múltiplo de lo que pide la fracción (resultados exactos).

## Casos reservados

Vacíos. Un test comprueba que nada reservado se genera.

## Errores con nombre

Todos distintos por valor de la buena y entre sí, con pista es/en y reconocibles (test). En el ej. 1 no salen `coma-corrida` ni `coma-solo-en-dividendo` como ids propios porque coinciden por valor con otros errores con nombre (se evitan duplicados por valor). Ej. 3: `multiplicar-siempre-agranda`, `dividir-siempre-achica`, `dividir-por-mayor-agranda`, `multiplicar-por-mayor-achica`. Ej. 4: `equivalencia-equivocada`, `operacion-contraria`, `fraccion-como-decimas`, `coma-corrida`.

## Comprobado en Chrome (headless, 375 px)

Portada, ej. 1 (fallo deliberado en inglés: «You wrote 196», pista y «The answer is 19.6.»), ej. 2 (tocar una operación, aparece la pregunta con cuatro valores), ej. 3 (acierto, explicación), ej. 4 (fallo con explicación y «Ver en español»). Sin errores de consola.

## No comprobado

- 1200 px, el fallo por jerarquía del ej. 2 visto en pantalla, y «No lo sé» en el navegador (solo por test).
- La cota `a ≤ 300` del ej. 1 es redundante con las demás (subirla a 3000 no hace fallar ningún test).
- Al cargar la página por primera vez en un Chrome sin perfil, una vez se quedó en «Cargando…» (servidor de prueba `http.server`); recargando el módulo funcionó y `npm test` carga `practica.js`. No se ha podido reproducir ni atribuir a la práctica.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-decimales.test.js tests/practicas-ayuda-2e-decimales.test.js
npm run servir   # y abrir /practicas/2e-decimales/?probar=1
```
