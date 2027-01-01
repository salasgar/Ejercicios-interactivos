# ENTREGA · Tarea 27 · Práctica de 2.º «Ecuaciones de primer grado» (`2e-ecuaciones`)

Sesión `s-20270101T100646-d072be1b` («P2E T27 (MEDIO)», relevo de `s-20270101T061619-1e1a6995`, abierta por el lanzador, sin nadie delante).
La sesión anterior dejó escritos sin comitear `logica.js`, `textos.js`, `practica.js`, `estilos.css`, `reserva.js` y los dos tests; esta los revisó, comprobó y comiteó.
**Commit del código: `946768fa`.** `npm test`: **4328/4328, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-ecuaciones/logica.js`, `reserva.js` (nuevos) | generadores (sobre `generarPrimerGrado` de `_comun/polinomios.js`), solución por Fraccion, lector de lo tecleado, errores con nombre, pasos; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `textos.js`, `practica.js`, `estilos.css` | textos es/en, introducciones, explicaciones «No lo sé», feedback ligado al error |
| `tests/practicas-2e-ecuaciones.test.js` (15) y `tests/practicas-ayuda-2e-ecuaciones.test.js` (9) | fuerza bruta con sustitución como segundo camino; explicación con la solución de `logica.js` |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`.

## Ejercicios (id de catálogo 131, 4 ejercicios)

1. **Con paréntesis** (2E-ALG-18): se teclea x (entera o fracción), también con menos delante del paréntesis.
2. **Con denominadores** (2E-ALG-19): se teclea x, también con denominador sobre un binomio.
3. **¿Sin solución o infinitas?** (2E-ALG-20): tres botones (una, ninguna, infinitas), repartidos por igual.
4. **Paréntesis y denominadores** (2E-ALG-21): se teclea x; el 30 % lleva una identidad notable que anula la x².

## Cotas de realismo

Sin contextos. Constante ≤ `COTAS.constante` (pieza común), solución entera ≤ 9, fracción con denominador 2-5. Mutado a propósito: solución entera hasta 30 en el ej. 4 (falla 1 test) y una opción con la solución correcta entre los errores (fallan 3).

## Casos reservados / varios pasos

Reservados vacíos (`esReservado` probado). Ningún ejercicio de varios pasos: cada ítem pide solo x o la clase de ecuación.

## No comprobado

- **Chrome**: no arrancó el navegador sin pantalla en esta sesión; práctica sin abrir a 375/1200 px ni en inglés. Lo delicado: ecuación con fracciones apiladas, campo de respuesta a 375 px, explicación del «No lo sé».

## Propuestas

- La cota `solucionEntera` del test sale de `logica.js`; convendría un valor escrito aparte en el test (la mutación por el valor exportado no se detecta).

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-ecuaciones.test.js tests/practicas-ayuda-2e-ecuaciones.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-ecuaciones/?probar=1
```
