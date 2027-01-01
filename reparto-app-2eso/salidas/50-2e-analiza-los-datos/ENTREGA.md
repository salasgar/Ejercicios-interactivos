# ENTREGA 50 — «Analiza los datos» (`2e-analiza-los-datos`)

`npm test`: 4871/4871, 0 fallos (medido antes de la rotura a propósito y de restaurarla; luego 25/25 en los dos ficheros nuevos). Commit de la práctica: b88e1095. La práctica sigue oculta (`disponible`, `_comun` y el catálogo sin tocar).

## Archivos
`practicas/2e-analiza-los-datos/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-analiza-los-datos.test.js` (14 tests, 3000 ítems por ejercicio, con cuentas hechas a mano con números JS) y `tests/practicas-ayuda-2e-analiza-los-datos.test.js` (1000 ítems por ejercicio e idioma).

## Ejercicios
- **2E-EST-17 (ej. 1)**: dato que falta sabiendo la media (campo de texto, n 4-8, media con un decimal como mucho) o cómo cambia la media al añadir/quitar un dato (sube, baja, igual).
- **2E-EST-18 (ej. 2)**: qué medida representa mejor: con un dato atípico (mediana; sin moda porque ningún valor se repite) o con datos que son palabras (moda única).
- **2E-EST-19 (ej. 3)**: hoja de cálculo, de pregunta a función (PROMEDIO, MEDIANA, MODA, CONTAR.SI) o de fórmula a pregunta; la figura es la hoja (`hojaCalculo`).
- **2E-EST-20 (ej. 4)**: qué conclusión se sigue de una tabla de frecuencias o de dos grupos (media, mediana, rango); una verdadera y tres falsas de familias distintas, todas calculadas.

## Cotas de realismo
Ej. 1: notas 1-10, goles 0-5, libros 0-5, días de deporte 0-7. Ej. 2: solo `minutos` (5-9 datos, entre 1 y 120). Ej. 3 y 4: contextos discretos de `_comun/estadistica.js` dentro de su cota (`dentroDeCota` en el ej. 4; el ej. 3 usa 8-10 datos, por debajo de los 15 que pide esa función, y se comprueba contra `valores` del contexto).

## Distractores (regla de oro)
Ej. 2: ningún valor repetido con atípico (la moda no vale) y moda única con palabras (media y mediana no existen). Ej. 3: cada pregunta tiene una sola función; las opciones son de funciones distintas. Ej. 4: un test recalcula a mano la verdad de cada opción (una cierta y tres falsas). Con el ej. 1 (`falta`), los errores con nombre dan valores distintos del correcto y entre sí. 28 errores con nombre y pista en es/en.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Ejercicios de varios pasos
Ninguno: una pregunta por ítem. El «No lo sé» y el fallo explican paso a paso y, en el ej. 4, dicen por qué es falsa la opción elegida.

## Roturas a propósito
Una: poner `media` como correcta en el atípico del ej. 2 hizo fallar 1 test; restaurado, 25 de 25. Antes, los primeros tests encontraron y obligaron a arreglar: nombres de error sin declarar, un criterio `null` en una opción de CONTAR.SI y el error `mas` (solo valdría con tablas de palabras en el ej. 4, que no las usa; retirado).

## No comprobado
Solo he visto cargar la portada en Chrome sin pantalla (375 px). No he podido interactuar (sesión automática): ni cada ejercicio en pantalla, ni acierto/fallo/«No lo sé», ni es/en a mano, ni 1200 px a ojo, ni la figura de la hoja de cálculo a 375 px. Tampoco la lectura humana del inglés.

## Un minuto para probarla
`npm run servir`, abrir la práctica con «Probar sin código», hacer un ítem de cada ejercicio, mirar la hoja del ej. 3 en móvil y pulsar «No lo sé» en el 4.

## Propuestas
- Una sesión con Chrome debería pasar 375 px antes de publicar (tareas 75-83).
- En el ej. 4 con grupos, si la media no es decimal corta se muestra con «≈»: conviene mirar si se lee bien.
