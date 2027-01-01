# Entrega de la tarea 58: práctica de 2.º «Polinomios» (`2e-polinomios`)

Sesión `s-20270101T193422-66456483`. Commit del código: `6aa44723`. `disponible` sin tocar.

## Ficheros
`practicas/2e-polinomios/{logica,reserva,textos,practica}.js` y `estilos.css` (sustituyen el esqueleto de la 07; `index.html` ya existía);
`tests/practicas-2e-polinomios.test.js`, `tests/practicas-ayuda-2e-polinomios.test.js`.

## Ejercicios
1. **Reconoce y ordena** (`2E-ALG-08`): tres tipos de pregunta por ítem: reducir un polinomio desordenado y sin reducir (4-7 términos escritos, a veces con un par que se cancela), su **grado** o su **término independiente** (un número entero; a veces no hay y es 0). Errores con nombre: sumar exponentes al sumar, juntar el número con un término con letra, grado del primer término o número de términos, término independiente del primero o del último escrito o sin signo.
2. **Suma y resta** (`2E-ALG-09`): `(P) ± (Q)`, 2-3 términos cada uno, grado ≤ 3; resultado reducido. Errores: restar solo el primero, restar sumando, sumar exponentes, juntar no semejantes.
3. **Monomio por polinomio** (`2E-ALG-10`): `k·(Q)` con k de −6 a 6 y exponente 0-2, Q de 2-3 términos. Errores: distributiva solo al primero, signo, sumar coeficientes y multiplicar exponentes (término a término).
4. **Polinomio por polinomio** (`2E-ALG-11`): binomio × binomio y binomio × trinomio, con la tabla de áreas (pieza común). Dos tipos de ítem (una sola pregunta): la celda oculta «?» o el producto reducido con la tabla de apoyo. Sin cuadrados ni conjugados (son de la 26). Errores: signo de la celda, sumar coeficientes, multiplicar exponentes, producto sin cruzados, signo del último producto.
5. **Saca factor común** (`2E-ALG-12`): dos casillas (factor y paréntesis); vale también con el menos delante. Errores: factor incompleto, sin dividir la letra, sin el 1, factor 1 («sin sacar»).

## Decisiones que conviene mirar
- **«Ordena» no se califica**: en el ej. 1 se acepta cualquier orden de términos (el resultado debe estar reducido). Ordenar de mayor a menor grado se enseña en la introducción pero no se exige.
- **Ej. 4**: «un hueco por ítem» se ha resuelto con dos tipos de ítem (celda oculta / producto reducido).
- **Ej. 1 mezcla tres preguntas** (reducir, grado, independiente) bajo la misma destreza 08; si se prefiere separar, es un cambio pequeño.

## Realismo
Son cuentas sin contexto; cotas en `COTAS` de `logica.js`, comprobadas por los tests: coeficientes de 1 a 9 (monomio del ej. 3 y factor común hasta 6), exponentes hasta 3 (producto hasta 4), letras x (mayoría), a, y, n, t. En el ej. 4 se rechazan los ítems cuya celda oculta repite otra celda de la tabla.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen todavía). Un test reserva un caso a propósito y comprueba que no sale.

## Varios pasos
Ninguno: una sola pregunta por ítem (el ej. 5 pide factor y paréntesis a la vez, como la 26 pide varias casillas).

## Comprobado
- `npm test`: 5007/5007, código de salida 0.
- Roto a propósito (y restaurado): el resultado del ej. 3 y el error `signo-del-ultimo` del ej. 4 → el test falla (1 de 16); restaurado, 16/16.
- Las explicaciones de «No lo sé» acaban con la solución calculada por `logica.js`, en es y en en (1000 ítems por ejercicio). Todo error con nombre tiene nombre y pista en los dos idiomas.

## No comprobado
- **Chrome (375 y 1200 px, es/en): no se ha hecho.** El intento con Chrome headless (`--dump-dom`) no devolvió nada en el tiempo dado y no se ha podido pulsar ni teclear; ni el aspecto ni los botones se han visto. Conviene mirarla antes de activar la práctica.
- Los duplicados versionados `practicas/2e-polinomios/{estilos 2.css, index 2.html, practica 2.js, textos 2.js}` siguen ahí; no son de esta tarea. Proponer su borrado.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-polinomios/`, «Probar sin código»; en el ej. 4 ver un ítem de celda y uno de producto, y en el ej. 5 teclear `3x` y `x+2`.
