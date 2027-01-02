# ENTREGA · tarea 68 · «Léelo en inglés» y «Caza el error» de 2.º, tema PRO

Sesión s-20270102T033420-ee7889e2 (relevo de s-20270101T231429-2f0bab06, que dejó el trabajo sin comitear).

## Qué hay
- `practicas/2e-leelo-pro/` (id 174, 2E-PRO-25): 4 ejercicios de elegir entre cuatro (la palabra, léelo —razón, porcentaje, porcentaje decimal, precio, velocidad y escala, en los dos sentidos—, la consigna, completa la frase), una sola lectura por notación, opciones comparadas por valor, 10 errores con nombre, «No lo sé» y reserva.
- `practicas/2e-errores-pro/` (id 175, 2E-PRO-26): 4 ejercicios tipo test con tres errores típicos como distractores, reutilizando los generadores y los errores de `2e-magnitudes`, `2e-proporcionalidad`, `2e-porcentajes` y `2e-variaciones`; solo valores decimales exactos de 3 cifras como mucho.
- Cuatro tests: `tests/practicas-2e-leelo-pro.test.js`, `tests/practicas-2e-errores-pro.test.js` y sus `practicas-ayuda-…`.

## Comprobado
- Los cuatro tests propios más `practicas-no-lo-se` y `practicas-cursos`: 257 en verde, 0 fallos.
- Rotas a propósito: generador de velocidades fuera de cota en leelo (falla 1) y aceptar un distractor igual a la correcta en errores (fallan 4). Restauradas tras cada rotura.
- `npm test` completo: 5512 ok, 12 fallos, todos ajenos: `_comun/estilos.css` (reglas `.comprobar[hidden]`, `.signo-cuenta`, botones, pie en inglés) e inventarios de otras unidades (U5, U8, 2.º). No toco esos ficheros; los ve quien los tenga.

## No comprobado
- Chrome (375 y 1200 px, es/en, acierto/fallo/«No lo sé»): el Chrome sin pantalla no devuelve nada en esta sesión automática. Lo mira la revisión del tema (tarea 77).

## Para la revisión (77)
- Nada que sobre ni falte: 4 ejercicios en cada práctica, como el catálogo.
- Ningún ejercicio de varios pasos.
