# Entrega de la tarea 259 · «El ángulo que falta» (`angulo-que-falta`, id 104)

Sesión `s-20261209T004622-928129f7`, 2026-12-09. Commit del código: ver la terminada.

## Ficheros
`practicas/angulo-que-falta/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}`, `tests/practicas-angulo-que-falta.test.js` (5 tests, 3000 ítems por ejercicio) y `tests/practicas-ayuda-angulo-que-falta.test.js` (4 tests, 1200 ítems por ejercicio y idioma).

## Ejercicios
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | Dos rectas que se cortan | opuesto (mismo valor) o de al lado (180° − dado); ángulos de 20° a 160°, nunca a menos de 5° de 90° |
| 2 | En el triángulo | dos ángulos dados y x; un tercio con el cuadradito de 90° |
| 3 | En línea recta | 2 o 3 partes sobre una recta, cada una de al menos 20° y ninguna de 90° |
| 4 | Entre paralelas | correspondiente, alterno interno o de al lado; ángulos de 25° a 155°, a 15° o más de 90° |

Los cuatro con campo numérico (acepta 55, 55°, 55º), «Comprobar», feedback con una frase por error con nombre y, detrás, la explicación; botón «No lo sé» (M22) con la cuenta paso a paso y «La respuesta es x = N°.». Textos en español e inglés, figuras de `_comun/geometria.js`.

## Casos reservados
`reserva.js` guarda por huella los 8 casos de la hoja 1 de la U8 y los 12 del examen 1 (estos nunca en claro). Ninguno sale (lo comprueba el test).

## Decisiones a revisar (propuestas)
- **Ejercicio 4 (paralelas, `U8-1C-13`)**: si lo quitas del reparto, la práctica queda en 3 ejercicios (basta quitar la última entrada de `arrancar`).
- Los alternos internos reutilizan el id de error `contiguo-por-correspondiente`.
- La hoja de la semana 1 tiene un caso con 88° en el triángulo del examen, fuera de la regla «a 5° o más de 90°»; el generador no lo saca.

## No comprobado
No se ha probado en navegador (sesión sin nadie delante): ni a 375 px ni en ventana ancha. Comprobar con `npm run servir` → http://localhost:8080/practicas/angulo-que-falta/ → `?ejercicio=1..4`, en los dos idiomas, que las figuras caben y el campo con «°» se ve bien.

## Corrección del 10-12 (reabierta de la 271), commit d101d580
- `index.html` enlaza `./estilos.css` (sin él, «x =», el campo y el «°» salían en tres líneas y sin color de bien o mal).
- Feedback: `contiguo-por-correspondiente` nombra los dos ángulos que miden lo mismo; `otro-valor` en inglés dice «is not correct» (en esta unidad «right» es «recto») y habla en plural con dos ángulos dados; el llano de tres partes tiene `sumar-sin-restar`.
- Ejercicio 4: ángulos de 35° a 145° (a 15° o más de 90°), para que las cuñas no queden estrechas.
- Pendiente: captura a 375 y 1200 px, es y en (no hubo navegador en esta sesión).
