# ENTREGA 34 — «Coordenadas y funciones» (`2e-coordenadas`)

`npm test`: 4489/4489, código de salida 0. La práctica sigue oculta (`disponible` sin tocar). Commit: 597868b7 (ver `hechos/terminadas/34--s-20270101T120451-8916f6d5.md`).

## Archivos
`practicas/2e-coordenadas/{logica,reserva,textos,practica}.js`, `estilos.css` (`index.html` sin tocar), y los tests `tests/practicas-2e-coordenadas.test.js` y `tests/practicas-ayuda-2e-coordenadas.test.js` (nuevos).

## Ejercicios
- **2E-FUN-01 (ej. 1)**: dos variantes. «Tocar»: el texto da el punto y se toca el cruce en un plano de −6 a 6 (`activarPlano`). «Leer»: un punto marcado y se teclean sus coordenadas `(x, y)`. Puntos enteros con |coord| ≤ 5, x ≠ y, ≈15 % sobre un eje, los cuatro cuadrantes.
- **2E-FUN-02 (ej. 2)**: «¿es una función?». Variante gráfica (una gráfica, Sí/No: recta, horizontal, parábola y curva son funciones; vertical, circunferencia y parábola lateral no) y variante tablas (cuatro tablas, la única que lo es o la única que NO lo es; las funciones pueden repetir y).
- **2E-FUN-03 (ej. 3)**: diez relaciones sin números (llamada, fruta, depósito, taxi, planta, temperatura, pelota, luz, gasolina, coche). Elegir la variable independiente o la dependiente (dos opciones, orden barajado) o la unidad de la dependiente (cuatro unidades de cuatro magnitudes distintas).
- **2E-FUN-12 (ej. 4)**: tabla de valores de `y = mx + n` con cuatro x seguidas y un hueco; se teclea el número entero.

## Desviaciones de la ficha (a decidir por Juan Luis)
1. Ej. 2: en vez de elegir entre cuatro gráficas se muestra **una** gráfica con Sí/No; cuatro planos en un móvil de 375 px no dan letra de 12 px o más. Las cuatro opciones se usan en la variante de tablas.
2. Ej. 3: la ficha habla de «una gráfica»; es solo texto (sin figura), porque las variables y unidades no necesitan dibujo. Si se quiere figura, es una ampliación.

## Cotas de realismo (`COTAS`, comprobadas en el test)
Plano −6..6; puntos |coord| ≤ 5; tablas de funciones con |x| ≤ 8 y |y| ≤ 9; `y = mx + n` con |m| ≤ 4, |n| ≤ 8 y |y| ≤ 24. En el ej. 3 no hay números: cada relación lleva su unidad real (l/min, €, km, cm, °C, m, s, kWh) y las unidades falsas son siempre de otra magnitud (test).

## Errores con nombre (15, con pista es/en)
Ej. 1: coordenadas-al-reves, signo-de-x, signo-de-y, otro-punto. Ej. 2: da-por-funcion-lo-que-no-lo-es, rechaza-una-funcion, horizontal-no-es-funcion, no-mira-las-x-repetidas, y-repetida-no-es-problema. Ej. 3: independiente-por-dependiente, unidad-de-la-otra-variable, unidad-de-otra-magnitud. Ej. 4: x-sin-signo, n-con-signo-cambiado, suma-en-vez-de-producto (cada ítem tiene al menos dos con valor distinto). Un fallo sin nombre es `otro-error`.

## Distractores (regla de oro)
Ej. 2 tablas: las tres «no función» tienen una x repetida con y distinta (segundo camino propio); las «función» nunca la tienen; las cuatro son distintas. Ej. 3 unidad: una por magnitud, ninguna de la misma que la buena. Ej. 4: los valores de los errores se comparan por valor con la solución y entre sí.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que un caso reservado no se genera.

## Ejercicios de varios pasos
Ninguno.

## Roturas a propósito (todas detectadas)
`error1` que acepta el par al revés; «lateral» clasificada como función; unidades de la misma magnitud en el ej. 3; un error del ej. 4 igual a la solución; un texto alternativo que dice «función»; la solución de la explicación del ej. 4 desplazada en 1.

## Comprobado en Chrome (headless)
Página de prueba estática (un ítem de cada variante, con las figuras y el CSS reales) en un marco de 375 px, en español: sin desbordes, planos con cuadrícula legible, botones de 44 px, tablas de opción completas. Hice también una captura de la página real a 375 px (pantalla de código).

## No comprobado
- No recorrí la práctica real (código → ejercicio → responder) en el navegador ni a 1200 px ni en inglés: no tenía un controlador de Chrome; solo la página estática en español. El inglés está cubierto por los tests de textos, no visualmente.
- Toque real en móvil del plano (el cursor de `activarPlano` es el de la pieza común, ya probada en la 32).
- Las tablas del ej. 2 se ven con `<table>` dentro de un botón: conviene mirarlo con un lector de pantalla.

## Probar en un minuto
`node --test tests/practicas-2e-coordenadas.test.js tests/practicas-ayuda-2e-coordenadas.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-coordenadas/` → «Probar sin código».
