# Tarea 84 · Prácticas de 2.º publicadas en el catálogo

Sesión s-20270102T152553-8c5607fb (P2E T84, MEDIO). Commit 9990c4cf. `npm test` 5596/5596, código de salida 0.

## Cuántas y cuáles
**Las 71** (ids 117-187), todas APROBADAS por las revisiones 75-83: ENT 7, FRD 9, PRO 8, ALG 11, SIS 6, FUN 8,
GEO 8, CUE 7, EST 7. Ninguna queda fuera y no había ninguna reabierta. 2.º sigue apagado (`CURSOS`, sin tocar): ningún
alumno las ve. Tú las ves en `practicas/?curso=2`.

## Cambios
- `practicas/_comun/catalogo.js`: `disponible: true` en las 71 filas y el comentario que decía que estaban ocultas.
- Dos tests que exigían que estuvieran ocultas «hasta la ficha 84».
- **Fuera de la lista de ficheros de la ficha**: `practicas/profesor.js` y `profesor-vista.js`. Con 2.º apagado el panel no
  tiene vistas y ofrece toda práctica publicada: el resumen habría ganado 71 columnas vacías. Ahora, sin vistas, no
  ofrece las de un curso apagado salvo que tengan datos (`ofrecidaEnPanel`, con sus tests).

## Comprobado en Chrome sin pantalla (`comprobar.mjs`, firebase de prueba, 375 y 1280 px)
Antes y después del cambio, iguales: el panel sin `?previa=2` (132 trozos) y la portada sin código y con dos códigos de
prueba (uno marcado como de 2.º). `?curso=2` enlaza las 71 en las nueve unidades, sin desbordar. En `?previa=2`, la vista
de 2.º ofrece las 71 y la de 1.º, ninguna. No se ha jugado ninguna práctica (eso lo hicieron las revisiones).

## Queda para ti o para quien coordine (no bloquea)
1. **137 copias «nombre 2» versionadas** en `practicas/2e-*` (`textos 2.js`, `practica 2.js`…). No las usa nada, pero
   GitHub Pages las publica. Las revisiones propusieron que las borrara esta tarea; no está en su ficha y no las he tocado.
2. **¿Se dan los cuartiles en 2.º?** (revisión 83). El ej. 4 de `2e-centralizacion` queda visible; si no se dan, va a
   `ocultos` en su fila del catálogo.
3. Las demás preguntas y propuestas de las ENTREGAs 75-83 siguen como estaban (exponent/index, linear/affine,
   «What does this word mean?»…).
