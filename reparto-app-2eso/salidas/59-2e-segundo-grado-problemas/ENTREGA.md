# Entrega de la tarea 59: práctica de 2.º «Más segundo grado» (`2e-segundo-grado-problemas`)

Sesión `s-20270101T195428-377897d5`. Commit del código: `c89e2d34`. `disponible` sin tocar.

## Ficheros
`practicas/2e-segundo-grado-problemas/{logica,reserva,textos,practica}.js` y `estilos.css` (copia del de la 29; `index.html` ya existía);
`tests/practicas-2e-segundo-grado-problemas.test.js`, `tests/practicas-ayuda-2e-segundo-grado-problemas.test.js`.

## Ejercicios
1. **¿Cuántas soluciones?** (`2E-ALG-29`): ax²+bx+c=0 con b o c a veces 0; tres botones (ninguna, una, dos) según el discriminante. Un tercio de cada cantidad. Discriminante 0 = «una» (la introducción lo dice). Errores: b²+4ac, sin el 4, (−b)² negativo, signos de a y c, cero como ninguna o como dos.
2. **Prepara antes** (`2E-ALG-30`): paréntesis, identidades notables y denominadores; dos casillas con las soluciones (enteras o fracciones, cualquier orden). Errores: cuadrado sin doble producto, producto sin cruzados, suma por diferencia con +, paréntesis solo al primero, menos delante del paréntesis, m.c.m. solo al primero, sin multiplicar los enteros, menos delante de fracción.
3. **Problemas** (`2E-ALG-31`): cinco contextos (huerto, consecutivos, cuadrado alargado, piscina con paseo, cuadrado menos k veces el número); una casilla con la solución que vale; la otra es siempre negativa y se descarta en la explicación con su razón. Errores: la negativa, el largo, el mayor, el lado nuevo, el ancho total, el otro factor.

## Realismo (cotas en `CONTEXTOS` y `COTAS` de `logica.js`; el test tiene además topes fijos)
Huerto: ancho 3-30 m, diferencia 1-15. Consecutivos: 2-30. Cuadrado: lado 3-25 cm, aumento 1-8. Piscina: 6-15 m por 3-8 m, paseo 1-3 m. Cuadrado menos k: número 4-20, k 2-8 y el número mayor que k. Área máxima 2000. Ejs. 1 y 2: cotas de la pieza común.
Sin rectángulos dados por perímetro y área (dos raíces positivas: ambigüedad). «Consecutivos» son naturales, para que la negativa sea descartable sin discusión.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen). Un test comprueba que no sale ningún reservado.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 5023/5023, código de salida 0.
- Roto a propósito y restaurado: la regla de cantidad de soluciones (falla 1), el área del huerto (8), el error «solución negativa» (6) y la cota del huerto (falla con los topes fijos). Restaurado, todo verde.
- «No lo sé»: la explicación de cada ejercicio acaba con la cantidad, las dos soluciones o la solución con su unidad, calculadas por `logica.js`, en es y en.

## No comprobado
- **Chrome (375 y 1200 px, es/en): no se ha hecho** (sesión automática sin navegador). No se han visto el aspecto ni los botones/casillas; ojo a los tres botones del ej. 1 y al sufijo de unidad del ej. 3. Conviene mirarla antes de activarla.

## Propuestas
- El ej. 2 tiene poca variedad de errores con nombre por ítem (uno por ítem); se podrían añadir más tipos de ecuación.
- Hay 4 reclamos ajenos modificados sin comitear en esta carpeta (25, 27, 29 y de PU2); no son de esta tarea y no se han tocado.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-segundo-grado-problemas/`, «Probar sin código»; en el ej. 3 teclear la solución positiva con su unidad implícita (p. ej. `5`).
