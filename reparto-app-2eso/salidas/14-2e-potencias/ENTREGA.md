# ENTREGA · Tarea 14 · Práctica de 2.º «Potencias y sus propiedades» (`2e-potencias`)

Sesión `s-20270101T011748-cd4be9fe` («P2E T14 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 01:17 UTC y cerrada a las 2027-01-01T01:31:57Z.
**Commit del código: `12b73887`.** `npm test`: **4098/4098, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-potencias/logica.js` (nuevo) | generadores, soluciones, errores con nombre y comparación por valor (BigInt) de los 4 ejercicios |
| `practicas/2e-potencias/reserva.js` (nuevo) | `CASOS_HOJA` y `HUELLAS_EXAMEN`, vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-potencias/textos.js`, `practica.js`, `estilos.css` | textos es/en, montaje y estilo de las casillas base/exponente |
| `tests/practicas-2e-potencias.test.js` (13 tests) y `tests/practicas-ayuda-2e-potencias.test.js` (4) | 3000 ítems por ejercicio recalculados con BigInt; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 118, 4 ejercicios, ninguno de varios pasos)

1. (−a)ⁿ, −aⁿ, −(−a)ⁿ: a de 2 a 9, n de 2 a 5 (5 solo con a ≤ 6), |valor| ≤ 9999. Campo de entero.
2. aᵐ·aⁿ y aᵐ:aⁿ, base 2-9. Producto: m, n de 2 a 7 con m+n ≤ 12; cociente: m de 4 a 12, exacto. Respuesta: base y exponente.
3. (aᵐ)ⁿ, aⁿ·bⁿ, aⁿ:bⁿ con a·b ≤ 60; n de 2 a 4. El enunciado fija la base o el exponente.
4. Combinadas de 2 a 4 pasos con bases 2, 3, 5 (y 4 = 2², 8 = 2³, 9 = 3², 25 = 5²…); el exponente del resultado, de 2 a 20.

Todos los errores con nombre (`erroresEjN`) se filtran para que ninguno dé el valor correcto; los tests lo comprueban.

## Decisión para Juan Luis (propuesta)

Como 2⁶ = 4³ = 8², en los ejercicios 2-4 el enunciado fija una casilla y la respuesta es única. Un valor equivalente con otra
forma cuenta como **fallo** con el error `otra-forma-equivalente` y un mensaje que lo explica. Si se prefiere aceptarlo, es
cambiar `esAciertoEjN` en `logica.js` a `mismoValor`.

## No comprobado

- **Chrome**: no se ha abierto `/practicas/2e-potencias/?probar=1` a 375 y 1200 px (sesión automática). `practica.js` pasa `node --check` y sus imports resuelven; falta ver el montaje de las dos casillas, el exponente elevado y el botón Comprobar.
- Las explicaciones se han revisado a mano en una muestra (no 15 por ejercicio e idioma); los tests comprueban que acaban en la solución.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-potencias.test.js tests/practicas-ayuda-2e-potencias.test.js
npm run servir   # y abrir /practicas/2e-potencias/?probar=1
```
