# ENTREGA · Tarea 24 · Práctica de 2.º «Aumentos y disminuciones» (`2e-variaciones`)

Sesión `s-20270101T050633-e51907a8` («P2E T24 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante).
**Commit del código: `0bd0c174`.** `npm test`: **4265/4265, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-variaciones/logica.js`, `reserva.js` (nuevos) | generadores, soluciones y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `practicas/2e-variaciones/textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé», montaje (campo numérico con unidad) |
| `tests/practicas-2e-variaciones.test.js` (13 tests) y `tests/practicas-ayuda-2e-variaciones.test.js` (4) | 3000 ítems por ejercicio con segundo camino; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 128, 4 ejercicios)

1. **En un paso, con el índice** (2E-PRO-17): ocho contextos (4 aumentos, 4 disminuciones); un ítem pide el índice (1,15) o la cantidad final, uno por ítem.
2. **La cantidad inicial** (2E-PRO-18): se da la final y el porcentaje; error típico `aplica-a-la-final` presente en los 3000 ítems del test.
3. **El porcentaje de variación** (2E-PRO-19): se dan inicial y final; la pregunta dice si sube o baja, la respuesta es siempre positiva.
4. **Encadenados** (2E-PRO-20): dos variaciones seguidas; pide el índice total o el porcentaje total de aumento/disminución (nunca índice total 1).

## Cotas de realismo

Cada contexto declara su cota (`CTX1`-`CTX4` en `logica.js`: cantidades, porcentajes y signos) y los tests comprueban que todo ítem cae dentro. En los contextos de personas (población, socios, entradas) la cantidad final es entera.

## Casos reservados

Vacíos; `esReservado` se prueba con un caso temporal.

## Ejercicios de varios pasos

Ninguno: cada ítem pide una sola cosa; los pasos solo aparecen en la explicación.

## Errores con nombre

14 ids propios, todos con nombre es/en y pista (`indice-sin-1`, `signo-al-reves`, `solo-el-porcentaje`, `aplica-a-la-final`, `multiplica-por-el-indice`, `solo-diferencia`, `sobre-la-final`, `no-resta-100`, `indice-en-vez-de-variacion`, `suma-de-porcentajes`, `solo-un-indice`, `coma-1-izq`, `coma-1-der`, `sin-dividir-100`).

## No comprobado

- **Chrome**: no se ha abierto la práctica en navegador (las sesiones automáticas no lo consiguen). Solo tests y `node --check`. Lo delicado: el campo con unidad a 375 px y las explicaciones largas del ej. 4.

## Propuestas

- Ej. 1 y 4: el índice se pide como decimal (1,15); la destreza 2E-PRO-17 dice «× 1,15», por lo que no se pone el «×» en el campo.
- Los porcentajes de las variaciones son enteros; los porcentajes con decimales quedan para el tema anterior (2e-porcentajes).

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-variaciones.test.js tests/practicas-ayuda-2e-variaciones.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-variaciones/?probar=1
```
