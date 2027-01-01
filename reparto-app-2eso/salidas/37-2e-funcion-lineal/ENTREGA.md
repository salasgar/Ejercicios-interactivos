# ENTREGA 37 — «Función lineal y afín» (`2e-funcion-lineal`)

`npm test`: 4569/4569, código de salida 0. La práctica sigue oculta (`disponible: false`, sin tocar).

## Archivos
`practicas/2e-funcion-lineal/{logica,reserva,textos,practica}.js` y `estilos.css`, y los tests `tests/practicas-2e-funcion-lineal.test.js` (13) y `tests/practicas-ayuda-2e-funcion-lineal.test.js` (9), nuevos. `index.html` sin tocar. Gráficas de `_comun/graficas.js`; plano fijo −6..6 en los dos ejes.

## Ejercicios
- **2E-FUN-13 (ej. 1)**: reconocer la proporcionalidad directa (y = mx) entre cuatro opciones, en gráfica o en tabla (x = 1..4).
- **2E-FUN-14 (ej. 2)**: pendiente m de una recta, a partir de la gráfica, de la expresión o de dos puntos; respuesta numérica (entero o fracción).
- **2E-FUN-15 (ej. 3)**: ordenada en el origen n: dibujar la recta tocando dos puntos, leerla en la gráfica o en la expresión.
- **2E-FUN-17 (ej. 4)**: tipo de función (constante, proporcionalidad directa o afín) a partir de la expresión o la gráfica; tres botones.

## Cotas de realismo
Matemática pura, sin contextos: las cotas son la ventana fija ±6 y |n| ≤ 5. Una recta solo se dibuja si pasa por ≥ 3 cruces de la cuadrícula (≥ 2 en el modo «dibujar»). Pendientes ±{1, 2, 3, 4, 1/2, 3/2, 1/3, 2/3}.

## Errores con nombre (13, con pista es/en)
afin-por-directa, constante-por-directa, da-la-ordenada, pendiente-invertida, signo-cambiado, solo-resta-y, da-la-pendiente, corte-con-el-eje-x, recta-por-el-origen, ordenada-con-signo-cambiado, constante-con-pendiente, pendiente-en-constante, no-mira-la-ordenada.

## Distractores (regla de oro)
Tests sobre 5000 ítems: en el ej. 1 ninguna opción mala cumple y = mx ni repite la buena; en los numéricos se descartan los errores que valen lo mismo que la respuesta o se repiten. Terminología: las etiquetas del ej. 4 llevan su forma («Constante (y = n)», «De proporcionalidad directa (y = mx, con m ≠ 0)», «Afín (y = mx + n, con m ≠ 0 y n ≠ 0)»); «lineal» nunca aparece junto a «afín».

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test prueba que un caso añadido se reconoce como reservado y no se genera.

## Ejercicios de varios pasos
Ninguno: una sola pregunta por ejercicio.

## Comprobado en Chrome (headless, copia servida con `python3 -m http.server`, «Probar sin código»)
375 px y 1200 px, es y en: por ejercicio un fallo y un «No lo sé», con feedback y explicación correctos, figura con texto alternativo que no da la respuesta, sin desbordes horizontales, alturas de los controles ≥ 44 px a 375 px. Captura revisada de los ej. 1 y 3.

## Roturas a propósito
Cada una hizo fallar un test y se restauró: cotas de las pendientes, distractor que repite la respuesta, error de un distractor, y `m` por `k` en la explicación del ej. 2.

## No comprobado
- Toque real con el ratón o el dedo en el plano del ej. 3 (modo dibujar): solo se vio cargado y el «No lo sé»; la interacción se apoya en `activarPlano` (ficha 09).
- Un acierto real en cada ejercicio en Chrome (los aciertos están cubiertos por los tests, no por el navegador).
- Móvil real.

## Propuestas
- Un ejercicio con contexto (taxi, tarifa) que interprete la pendiente como variación cuando haya hoja de papel que lo respalde.
- El nombre inglés del esqueleto «Constant, direct or linear» se mantiene; en inglés «linear» cubre afín y directa, por eso las etiquetas llevan la forma.

## Probar en un minuto
`node --test tests/practicas-2e-funcion-lineal.test.js tests/practicas-ayuda-2e-funcion-lineal.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-funcion-lineal/` → «Probar sin código».
