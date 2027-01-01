# ENTREGA 44 — «Volúmenes» (`2e-volumenes`)

`npm test`: 4729/4729, 0 fallos. La práctica sigue oculta (`disponible` sin tocar). Commit: `45387c61`.

## Archivos
`practicas/2e-volumenes/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-volumenes.test.js` y `tests/practicas-ayuda-2e-volumenes.test.js`. `index.html` ya era correcto. Los volúmenes, los pasos, la lectura de la respuesta (con π, 3,14 o el real redondeado) y las figuras en perspectiva salen de `_comun/cuerpos.js`.

## Ejercicios (un campo numérico con «cm³», acepta «113,04», «113.04 cm3» o «36π»)
- **2E-CUE-14 (ej. 1)**: prisma (cubo, ortoedro, base cuadrada, triangular o hexagonal).
- **2E-CUE-15 (ej. 2)**: cilindro, con el radio o el diámetro como dato.
- **2E-CUE-16 (ej. 3)**: pirámide cuadrangular y cono con ternas pitagóricas (altura y apotema/generatriz a la vista).
- **2E-CUE-17 (ej. 4)**: esfera, radio o diámetro; radios múltiplos de 1,5 para que el resultado tenga como mucho 2 decimales.
- **2E-CUE-18 (ej. 5)**: cilindro+cono, cilindro+semiesfera, cubo+pirámide, bloque con agujero cilíndrico abierto por arriba y tubo (hueco de lado a lado).

## Cotas de realismo
Figuras abstractas en cm, sin contexto: `COTAS` en `logica.js` (arista 2-9, lado 3-16, altura 3-24, radio 1-12, cono h ≥ r/2, pirámide h ≥ lado/3, resultado ≤ 9999 y ≤ 2 decimales); un test las comprueba en 3000 ítems por ejercicio.

## Errores con nombre
Propios: `solo-el-area-de-la-base`, `arista-por-tres`, `sumar-las-medidas`, `base-sin-mitad`, `radio-sin-cuadrar`, `diametro-como-radio`, `tercio-de-mas-en-una-parte`, `tercio-en-ninguna`. De `cuerpos.js`: `tercio-de-mas`, `olvidar-el-tercio`, `apotema-en-el-volumen`, `cuadrado-por-doble`, `esfera-cuadrado`, `esfera-sin-cuatro-tercios`, `area-por-volumen`, `sumar-el-hueco`, `olvidar-el-hueco`, `olvidar-una-parte`, `unidad-cuadrada-en-volumen`, `unidad-lineal`. Todos con pista es/en; lo demás, `otro-error`.

## Distractores (regla de oro)
No hay opciones: son campos libres. Cada error candidato da un valor distinto de la correcta y de los demás, y `comprobarMedida` no lo acepta (3000 ítems por ejercicio, segunda vía con fórmulas de clase y π = 3,14).

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que un caso reservado no sale.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; el «No lo sé» da los pasos y acaba con la solución.

## Variedad
Ej. 3 (17 ítems) y ej. 4 (16) tienen pocos casos distintos (ternas pitagóricas ≤ 60; radios múltiplos de 1,5): ninguno pasa del 8 % y el motor no repite los 12 últimos. Propuesta para la pieza común: una función de ternas con más margen, o aceptar respuestas «en función de π» para radios cualesquiera en la esfera.

## Roturas a propósito
Cuatro, cada una hizo fallar su test y se restauró: esfera con 2/3 en vez de 4/3 en la segunda vía (ej. 4), bajar `volumenMax` a 500, quitar una pista, quitar la solución del final de la ayuda. No probé la rotura del test de casos reservados.

## Comprobado en el navegador
Chrome sin pantalla, `?probar=1`, volcado del DOM a 375 y 1200 px en es y en: el menú de la práctica carga con título y ejercicios, sin «Cargando…» colgado.

## No comprobado
- Los 5 ejercicios dentro del navegador (figura, fallo, acierto, «No sé hacerlo») y el desborde horizontal a 375 px: solo comprobé que la página arranca.
- Ningún dedo real en un móvil.

## Una prueba de un minuto
Abre `practicas/2e-volumenes/?probar=1`, entra en el ejercicio 5 y escribe `1` (fallo): mira la pista y los pasos. Luego el ejercicio 4 con «No sé hacerlo».
