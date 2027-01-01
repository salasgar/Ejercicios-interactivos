# ENTREGA 49 — «Media, mediana y moda» (`2e-centralizacion`)

`npm test`: 4846/4846, 0 fallos, código de salida 0. Commit de la práctica: e297d683. La práctica sigue oculta (`disponible`, `_comun` y el catálogo sin tocar).

## Archivos
`practicas/2e-centralizacion/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-centralizacion.test.js` (14 tests, 3000 ítems por ejercicio, con un segundo cálculo independiente, incluida la fórmula de CUARTIL.INC) y `tests/practicas-ayuda-2e-centralizacion.test.js` (1000 ítems por ejercicio e idioma).

## Ejercicios (todos con campo de texto)
- **2E-EST-13 (ej. 1) Media**: de datos sueltos o de una tabla de frecuencias; la media es exacta (`mediaExacta`) y hay al menos 3 valores distintos.
- **2E-EST-14 (ej. 2) Moda o mediana de datos sueltos**: n par o impar; la moda es única y no dudosa.
- **2E-EST-15 (ej. 3) Moda o mediana de una tabla**: de 4 a 8 filas, con frecuencias acumuladas; moda única.
- **2E-EST-16 (ej. 4) Cuartiles**: Q1 o Q3, n impar, con `cuartilSinDudas` para que todas las reglas den lo mismo.

## Cotas de realismo
Solo contextos discretos de `_comun/estadistica.js` (hermanos, libros, mascotas, goles, notas, días de deporte, personas en casa), cada uno con su cota. Datos sueltos y cuartiles con n ≤ 25.

## Distractores
Respuesta libre: no hay distractores. 19 errores típicos con nombre y pista en es/en (media entre n−1 o n+1, sin dividir, de los valores o de las frecuencias; mediana sin ordenar, en par el de abajo o el de arriba, la posición; moda = la frecuencia o el mayor valor; cuartil sin ordenar, la posición, Q1 por Q3, la mediana). Un test comprueba que todos los que devuelve `evaluar` están declarados.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Ejercicios de varios pasos
Ninguno: una pregunta por ítem.

## Roturas a propósito
Dos: quitar `ns` en `generar2` hizo fallar 1 test; invertir el cuartil hizo fallar 2. Restaurado, 14 de 14.

## No comprobado
Solo he visto cargar la portada en Chrome sin pantalla (375 px, correcta). No he podido interactuar (sesión automática): ni cada ejercicio en pantalla, ni acierto/fallo/«No lo sé», ni es/en a mano, ni 1200 px a ojo. Tampoco la lectura humana del inglés.

## Un minuto para probarla
`npm run servir`, abrir la práctica con «Probar sin código», hacer un ítem de cada ejercicio y pulsar «No lo sé» en el 4.

## Propuestas
- **Cuartiles**: el departamento solo da media, moda y mediana. Conviene ocultar el ej. 4 con `ocultos` en el catálogo (tarea 84 o la revisión), salvo que decida darlos.
- Los contextos son solo discretos y la moda solo sale con valor único, para que no haya dos respuestas válidas.
- Una sesión con Chrome debería pasar 375 px antes de publicar (tareas 75-83).
