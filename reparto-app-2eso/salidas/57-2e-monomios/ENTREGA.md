# Entrega de la tarea 57: práctica de 2.º «Valor numérico y monomios» (`2e-monomios`)

Sesión `s-20270101T192428-4a01709a`. Commit del código: `c3958b81`. `disponible` sin tocar.

## Ficheros
`practicas/2e-monomios/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-monomios.test.js`, `tests/practicas-ayuda-2e-monomios.test.js`.

## Ejercicios
1. **Valor numérico** (`2E-ALG-04`): 12 plantillas (1 o 2 letras, grado hasta 3), valores enteros negativos y medios (±1/2, ±3/2, ±5/2) en grado ≤ 2; se teclea un número (entero, decimal o fracción). 4 errores con nombre (potencia como producto, cuadrado del negativo, coeficiente dentro de la potencia, valor sin signo).
2. **Coeficiente, parte literal y grado** (`2E-ALG-05`): una pregunta por ítem (coeficiente, parte literal, grado o «¿cuál es semejante?» con 3 botones). Errores con nombre: pierde el signo, coeficiente 0 si no se ve, cuenta letras, grado de una letra, incluye el coeficiente, y en semejantes otro exponente / otra letra / letra de más.
3. **Suma de monomios semejantes** (`2E-ALG-06`): reducible, parcial (dos semejantes y uno no) o sin reducir, con el botón «No se puede reducir». El resultado escrito debe estar reducido. Errores: juntar no semejantes, sumar exponentes al sumar, ignorar signos, no ver los semejantes.
4. **Multiplicar y dividir monomios** (`2E-ALG-07`): producto y cociente exacto, 1-2 letras; se teclea un solo término. Errores: multiplicar/dividir exponentes, sumar coeficientes al multiplicar, restarlos al dividir, signo.

## Realismo
Son cuentas sin contexto; las cotas están en la cabecera de `logica.js` (`COTAS1..4`) y el test las comprueba en 3000 ítems: valores de −6 a 6 (−3 a 3 con cubo), resultado del ej. 1 hasta 200, coeficientes de 1 a 9, grado hasta 4, producto de coeficientes hasta 48, exponente del resultado hasta 6.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen todavía). Un test reserva un caso y una huella a propósito y comprueba que no salen.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 4980/4980, 0 fallos.
- Roto a propósito (y restaurado): el resultado del ej. 3 (falla), una cota del ej. 3 (falla), una pista renombrada (falla).
- Las explicaciones de «No lo sé» acaban con la solución calculada por `logica.js`, en es y en en (1000 ítems por ejercicio).

## No comprobado
- **Chrome (375 y 1200 px, es/en): no se ha hecho** en esta sesión. Ni el aspecto ni los botones se han visto en el navegador; conviene mirarlos antes de activar la práctica.
- El cálculo de `restar-coeficientes-al-dividir` (ej. 4) es interno: un test roto a propósito ahí no falla, porque el test solo exige que cada error sea distinto de la buena y reconocible.
- En el ej. 1 ~77 % de los ítems tienen al menos un error con nombre; el resto cae en «otro error».

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-monomios/`, «Probar sin código»; en el ej. 3 probar también «No se puede reducir».
