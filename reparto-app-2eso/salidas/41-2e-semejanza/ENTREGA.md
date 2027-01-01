# ENTREGA 41 — «Semejanza y Tales» (`2e-semejanza`)

`npm test`: 4664/4664, código de salida 0. La práctica sigue oculta (`disponible` sin tocar). Commit: `9eb3feb1`.

## Archivos
`practicas/2e-semejanza/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-semejanza.test.js` y `tests/practicas-ayuda-2e-semejanza.test.js`. `index.html` ya era correcto. Las figuras y la matemática (razón, lado que falta, Tales, sombras, escalas, perímetro y área semejantes) salen de `_comun/geometria2.js`.

## Ejercicios (todos de un solo campo; el 1 y las razones del 5 sin unidad, el resto con unidad)
- **2E-GEO-19 (ej. 1)**: razón de semejanza de dos triángulos o rectángulos semejantes; el enunciado fija el sentido (derecha : izquierda o al revés). Se acepta entero, decimal o fracción.
- **2E-GEO-20 (ej. 2)**: lado que falta de la copia o del original (halla x) con una pareja de lados homólogos conocida.
- **2E-GEO-21 (ej. 3)**: Tales con dos rectas cortadas por paralelas (40 %) y con triángulos en posición de Tales, con la incógnita en el lado pequeño o en el grande (60 %).
- **2E-GEO-22 (ej. 4)**: sombras, planos, mapas, maquetas y fotos ampliadas (8 contextos de `contextosDe('semejanza')`, sin `plano-superficie`); la figura solo se dibuja en las sombras.
- **2E-GEO-23 (ej. 5)**: razón de perímetros (k), razón de áreas (k²), perímetro y área de la figura semejante, y superficie real a partir de un plano (`plano-superficie`).

## Cotas de realismo
Cada contexto de los ej. 4 y 5 trae su cota de `geometria2.js`; el test comprueba `dentroDeCota` en 3000 ítems y que salen todos los contextos. Las medidas de los ej. 1 a 3 son geometría sin contexto. Todos los resultados tienen como mucho 2 decimales (las razones pueden ser fracciones).

## Errores con nombre (13, con pista es/en)
`razon-al-reves`, `proporcion-al-reves`, `sumar-la-diferencia`, `razon-k-en-areas`, `razon-k2-en-perimetros`, `tales-cruzado` (de `ERRORES_TIPICOS`) y siete propios: `razon-restando`, `lado-del-otro`, `tramo-por-lado`, `cuadrado-por-dos`, `escala-al-reves`, `escala-sin-cambiar-unidad`, `escala-una-vez`. Lo demás: `otro-error`. Los ítems sin ningún error con nombre posible se rechazan al generar (el test lo exige).

## Distractores (regla de oro)
No hay opciones de test: todo es casilla. Cada candidato a error se comprueba en test: distinto de la correcta, sin repetidos, id válido y clasificado con su nombre al escribir ese valor.

## Variedad
Ninguna `clave` supera el 10 % de 3000 ítems (en 1500 ítems de prueba, la más repetida es el 1,4 %) ni se repite seguida más del 5 %.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; el «No lo sé» da los pasos y acaba con la solución.

## Roturas a propósito
Seis roturas, cada una hizo fallar el test esperado y se restauró: invertir el sentido de la razón (ej. 1), olvidar el cuadrado de k en el área (ej. 5), devolver el lado grande en vez del pequeño (ej. 3), quitar la palabra «Solución» (test de ayuda), quitar una pista de error (test de errores) y romper la regex de la unidad (test de lectura). Al escribir los tests salió un fallo de mi propio test (la cota de 2 decimales no vale para las razones, que son fracciones), corregido.

## Comprobado en el navegador
Chrome sin pantalla, con perfil propio, servidor en el puerto 8091, «Probar sin código», los cinco ejercicios a 375 y a 1200 px, en es y en (las dos lenguas salen en ambos anchos): sin desbordamiento horizontal, botones de 52 px de alto, SVG con etiqueta accesible, sin «undefined» ni «NaN», y una respuesta equivocada tecleada en cada caso con su explicación completa. Capturas miradas: el ej. 3 (375 px) y el ej. 5 (1200 px).

## No comprobado
- Aciertos tecleados en pantalla (solo se probó una respuesta equivocada) y ningún dedo real en un móvil.
- No se vieron todas las combinaciones de figura (solo una muestra por ejercicio); el test comprueba que las figuras salen sin error y con `alt` limpio en 300-400 ítems por ejercicio.

## Para quien toque lo común
- Hay copias rastreadas sin uso en `practicas/2e-semejanza/`: «estilos 2.css», «index 2.html», «practica 2.js», «textos 2.js». No las he tocado ni borrado.
- Propuesta: el resumen de `practicas/_comun/geometria2.js` podría documentar el orden de rótulos de `semejantes` (AB, BC, CA / AB, BC, CD, DA); me lo costó descubrirlo leyendo el código.
