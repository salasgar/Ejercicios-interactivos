# Entrega de la tarea 268 · «Cuenta los ejes» (`cuenta-ejes`)

Sesión `s-20261210T073838-aec8e5f9` (relevo de `s-20261209T014627-d7bb05ea`, que dejó el código escrito y los tests sin comitear), 2026-12-10. Commit del código: 16bb0ca0.

## Ficheros
`practicas/cuenta-ejes/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}` (sustituyen el esqueleto de la 257), `tests/practicas-cuenta-ejes.test.js` y `tests/practicas-ayuda-cuenta-ejes.test.js`.

## Ejercicios
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | ¿Cuántos ejes tiene? | figura (cuadriláteros, triángulos, regulares y círculo, letras) y cuatro números; el correcto lo calcula `ejesDeSimetria`, el test lo coteja con una tabla escrita a mano |
| 2 | ¿Es un eje de simetría? | figura con una recta de trazos; Sí / No; los «no» salen de errores con nombre (diagonal, desplazada…) |
| 3 | ¿Cuáles tienen eje? | cuatro figuras o letras; se marcan todas las que cumplen (de 1 a 3); en parte de los ítems, «eje vertical» |

## Casos reservados
`reserva.js` vacío: la hoja 6 y el examen 6 de la U8 no existen aún (solo hay `semana-6/destrezas-semana6.md`). Lo coteja la 276; el mecanismo (`esReservado`) está probado con listas de prueba.

## Comprobado
- `npm test`: 3214/3214. Tests propios en verde.
- Chrome headless por CDP, 375 px, es y en, ejercicios 1-3: sin desbordes horizontales, figuras y botones «No lo sé» presentes; clics en las opciones de los ejercicios 1 y 2 y feedback revisados a ojo. Corregido un texto (romboide: «las dos partes no coinciden»).

## No comprobado
- Clics de «marcar y Comprobar» del ejercicio 3 y las letras en pantalla; ancho de escritorio. Mirarlo en la 276.
