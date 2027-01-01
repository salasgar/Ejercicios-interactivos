# ENTREGA · Tarea 29 · Práctica de 2.º «Ecuaciones de segundo grado» (`2e-segundo-grado`)

Sesión `s-20270101T140551-1759f805` («P2E T29 (MEDIO)», relevo de `s-20270101T102413-54fd632d`, abierta por el lanzador, sin nadie delante).
La sesión anterior dejó escritos sin comitear logica.js, reserva.js, textos.js, practica.js, estilos.css y los dos tests; esta los revisó, comprobó y comiteó.
**Commit del código: `8e414c78`.** `npm test`: **4606/4606, código de salida 0**.

## Qué se entrega
- `practicas/2e-segundo-grado/`: logica.js, reserva.js (nuevos), textos.js, practica.js, estilos.css.
- `tests/practicas-2e-segundo-grado.test.js` y `tests/practicas-ayuda-2e-segundo-grado.test.js` (nuevos).
No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`.

## Ejercicios (id de catálogo 133, 4 ejercicios)
1. **a, b y c** (2E-ALG-25): tres casillas tras pasar a ax² + bx + c = 0.
2. **ax² + c = 0** (2E-ALG-26): dos casillas o «no tiene solución».
3. **ax² + bx = 0** (2E-ALG-27): dos casillas (una es 0).
4. **Con la fórmula** (2E-ALG-28): dos casillas; discriminante cuadrado perfecto.

## Cotas de realismo
Sin contextos. |a| ≤ 6, |b| ≤ 40, |c| ≤ 100, |solución| ≤ 12, denominador ≤ 3 (pieza común 08).

## Casos reservados / varios pasos
Reservados vacíos (`esReservado` probado). Ningún ejercicio de varios pasos.

## Mutaciones
Un distractor igual a la correcta: falla 1 test (mutación en «solo-cero») y 10 (en la lista inicial). Restaurado.

## No comprobado
- **Chrome**: no se abrió el navegador en esta sesión; sin mirar a 375/1200 px ni en inglés. Lo mira la revisión del tema (ficha 77).
- Mutar la cota `denominadorSolucion` no se detecta: el test lee la cota exportada por logica.js (misma propuesta que la 27: valor escrito aparte en el test).

## Cómo probarla en 1 minuto
```
node --test tests/practicas-2e-segundo-grado.test.js tests/practicas-ayuda-2e-segundo-grado.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-segundo-grado/?probar=1
```
