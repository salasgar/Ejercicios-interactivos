# ENTREGA 38 — «Rectas y modelos» (`2e-rectas-y-modelos`)

`npm test`: 4627/4627, código de salida 0. La práctica sigue oculta (`disponible: false`, sin tocar); `index.html` sin tocar.

## Archivos
`practicas/2e-rectas-y-modelos/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-rectas-y-modelos.test.js` y `tests/practicas-ayuda-2e-rectas-y-modelos.test.js` (21 en total). Gráficas de `_comun/graficas.js`, plano ±6.

## Ejercicios
- **2E-FUN-16 (ej. 1)**: escribir m y n de una recta a partir de su gráfica o de dos puntos. Dos casillas (m y n) = dos valores en una respuesta: **ejercicio de varios pasos**, a decidir por Juan Luis si se queda así (ver Propuestas).
- **2E-FUN-18 (ej. 2)**: modelizar y predecir con contextos (taxi, gimnasio, bici, fontanero, depósito, tarjeta de autobús); respuesta numérica con unidad.
- **2E-FUN-23 (ej. 3)**: «¿la misma función?»: de expresión a gráfica, de gráfica a expresión o de tabla a expresión; cuatro opciones.

## Cotas de realismo (con test)
Cada contexto del ej. 2 declara sus cotas propias (taxi, gimnasio, bici, fontanero, tarjeta, depósito: 500-5000 L, 10-100 L/min, vaciado en 10-180 min, t múltiplo de 5). El test «ej. 2: realismo» las comprueba sobre miles de ítems.

## Errores con nombre (14, con pista es/en)
Ej. 1: pendiente-con-signo-cambiado, pendiente-invertida, intercambia-m-y-n, ordenada-con-signo-cambiado, signos-cambiados, solo-resta-y, pendiente-mal, ordenada-mal. Ej. 2: olvida-la-parte-fija, da-lo-gastado, suma-sin-multiplicar, multiplica-todo-por-x, signo-de-la-variacion. Ej. 3: misma-pendiente-otra-ordenada, entre otros.

## Distractores (regla de oro)
Ej. 3: los tests comprueban que las cuatro opciones son funciones distintas y que ninguna equivale a la buena; los errores que coinciden con la respuesta se descartan.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test prueba que un caso añadido se reconoce y no se genera.

## Roturas a propósito (cada una hizo fallar un test y se restauró)
Añadir 12 € a los precios del taxi (falla «ej. 2: realismo»); quitar el dedupe de distractores del ej. 3 (falla el test del ej. 3).

## Comprobado en Chrome (headless, CDP, servidor local, `?probar=1`)
375 px y 1200 px, es y en, ejercicios 1-3: carga, un fallo y un «No lo sé» por ejercicio (y algún acierto por azar); feedback y explicación correctos, sin desborde horizontal (scrollWidth = ancho), botones ≥ 44 px, figuras de 314 px a 375 px.

## No comprobado
- Un acierto deliberado en cada ejercicio en Chrome (cubierto por tests).
- Móvil real y captura visual revisada a ojo (solo se midió el DOM).

## Propuestas
- Ej. 1 pide dos valores (m y n): si se prefiere una sola pregunta por ejercicio, partirlo en dos modos (solo m / solo n).

## Probar en un minuto
`node --test tests/practicas-2e-rectas-y-modelos.test.js tests/practicas-ayuda-2e-rectas-y-modelos.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-rectas-y-modelos/?probar=1`.
