# ENTREGA · Tarea 17 · Práctica de 2.º «Combinadas y potencias de fracciones» (`2e-combinadas-fracciones`)

Sesión `s-20270101T022610-26a7fb12` («P2E T17 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 02:26 UTC y cerrada a las 2027-01-01T02:45:39Z.
**Commit del código: `fca37b9e`.** `npm test`: **4146/4146, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-combinadas-fracciones/logica.js`, `reserva.js` (nuevos) | generadores, soluciones, errores con nombre, opciones de cada paso (también de una potencia); `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-combinadas-fracciones/textos.js`, `practica.js`, `campo.js`, `estilos.css` | textos es/en, introducciones, pistas, explicaciones «No lo sé», montaje de escribir la respuesta y de paso a paso |
| `tests/practicas-2e-combinadas-fracciones.test.js` (9 tests) y `tests/practicas-ayuda-2e-combinadas-fracciones.test.js` (4) | 3000 ítems por ejercicio con un segundo camino (enteros a mano y un evaluador propio del texto); 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada. Se reutilizan, sin cambiarlas, `opcionesDePaso`, `claveSinOrden` y `cuentaOperaciones` de `combinadas-fracciones/logica.js` y los textos de 1.º.

## Ejercicios (id de catálogo 121, 4 ejercicios)

1. **Potencia de una fracción** (2E-FRD-07). Base positiva, negativa o exponente negativo (−2 a −4). Se escribe la fracción irreducible (campo con signo). Nunca sale un entero.
2. **Propiedades con fracciones** (2E-FRD-08). Producto y cociente de igual base y potencia de una potencia (se escribe el exponente, que puede salir negativo en el cociente) o producto y cociente de igual exponente (se escribe la base, fracción irreducible). La pregunta fija siempre la base o el exponente, así la respuesta es única y se acepta por valor.
3. **Combinada con un paréntesis** (2E-FRD-09). **Varios pasos**: se toca la operación y se elige su valor.
4. **Combinada larga** (2E-FRD-10). **Varios pasos**: con potencias, paréntesis y corchetes; también se toca el exponente para hacer una potencia.

Ejercicios con varios pasos (excepción a «una pregunta por ejercicio»): el 3 y el 4, como en `combinadas-fracciones` de 1.º.

## Cotas de realismo

- Ej. 1: base con numerador y denominador ≤ 11 (exponente 2), ≤ 5 (exponente 3), ≤ 3 (exponente 4); exponente negativo solo con numerador ≥ 2. Resultado con términos ≤ 1500 (comprobado por test).
- Ej. 2: bases de 1 a 9 irreducibles; exponentes 2-6; cuando se pide la base, numerador y denominador ≤ 99 y no entera.
- Ej. 3 y 4: 2-3 y 3-4 operaciones; resultado irreducible de dos cifras como mucho y distinto de 0; en CUALQUIER orden válido de pasos, cada resultado intermedio tiene términos ≤ 200, no es 0 y tiene al menos dos opciones falsas (test con el camino canónico y uno al azar).

## Casos reservados

Vacíos. El test reserva una huella a propósito y comprueba que ningún generador la saca.

## Errores con nombre

Todos distintos por valor de la respuesta buena y entre sí, con pista en es/en y reconocidos (test). Nuevos ids locales (no hay que tocar `registro.js`): `eleva-solo-el-denominador`, `multiplica-solo-el-numerador`, `suma-el-exponente`, `da-la-vuelta-sin-motivo`, `potencia-par-negativa`, `no-invierte-exponente-negativo`, `exponente-negativo-da-negativo`, `invierte-sin-elevar`, `eleva-exponentes`, `suma-exponentes`, `exponentes-al-reves`, `divide-en-vez-de-multiplicar`, `multiplica-en-vez-de-dividir`, `ignora-el-exponente`, `suma-base-y-exponente`, y los de 1.º (`eleva-solo-el-numerador`, `base-por-exponente`, `multiplica-exponentes`, `resta-exponentes`, `invierte-la-primera`, `invierte-las-dos`, `resta-arriba-y-abajo`, `suma-arriba-y-abajo`, `derecha-a-izquierda`, `jerarquia-olvidada`, `sin-simplificar`).

## Propuesta

En el ej. 2 con exponente, una base equivalente (p. ej. `(2/3)^5` por `(4/6)^5`) no se puede dar porque se fija la base; si más adelante se pide la potencia entera, haría falta la comparación por valor de `2e-potencias`.

## No comprobado

- **Chrome**: esta sesión no tiene navegador; no se ha visto la práctica a 375 y 1200 px ni se ha probado un acierto, un fallo y «No lo sé» en es y en. Lo más delicado: la zona de toque del exponente (`sup.frac-op`, ≥ 44 px por CSS) y el campo de fracción y de entero a 375 px. `practica.js` carga (lo comprueba `tests/practicas-no-lo-se.test.js`) pero su DOM no se ha ejecutado.
- Las explicaciones se revisaron a mano solo en una muestra; los tests comprueban que acaban en la solución.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-combinadas-fracciones.test.js tests/practicas-ayuda-2e-combinadas-fracciones.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-combinadas-fracciones/?probar=1
```
