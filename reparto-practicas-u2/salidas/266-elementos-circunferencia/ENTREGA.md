# Entrega de la tarea 266 · «Elementos de la circunferencia» (`elementos-circunferencia`)

Sesión `s-20261209T013624-cffa5869`, 2026-12-09. Commit del código: 346fe8c2.

## Ficheros
`practicas/elementos-circunferencia/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}` (sustituyen el esqueleto de la 257), `tests/practicas-elementos-circunferencia.test.js` (9 tests) y `tests/practicas-ayuda-elementos-circunferencia.test.js` (3 tests).

## Ejercicios
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | ¿Qué es lo resaltado? | centro, radio, diámetro, cuerda (que no pasa por el centro) o arco resaltado; cinco nombres, salvo «cuerda» cuando lo resaltado es un diámetro |
| 2 | ¿Circunferencia o círculo? | una figura (línea o superficie resaltada, con o sin radio, diámetro o cuerda dibujados) o una frase de un banco de 18 contextos; dos botones |
| 3 | Elige en la figura | cuatro elementos con letras (OA, BC, arco DE…) y «¿cuál es un radio / diámetro / cuerda / arco?»; exactamente uno cumple; los otros, de los señuelos de la base |

Errores con nombre de `ERRORES_TIPICOS` (`diametro-por-cuerda`, `cuerda-por-arco`, `arco-por-cuerda`, `radio-por-diametro`, `diametro-por-radio`); los pares que la base no nombra (`circulo-por-circunferencia`, `radio-por-centro`…) los forma `errorPor` con el mismo patrón «X-por-Y» (se llamó X a lo que era Y).

## Decisiones a revisar (propuestas)
- **Variedad por cubos de orientación**: dos ítems con la figura girada son «el mismo» para un humano, pero la regla del 10 % por `clave` pide repartir; la clave lleva el cubo de giro (6 o 3 cubos), la amplitud del arco y la distancia de la cuerda.
- **Textos alternativos genéricos** («una parte resaltada») para no dar la respuesta a quien use lector de pantalla.
- **Ej. 3, pregunta «cuerda»**: nunca hay un diámetro entre las opciones (también es cuerda).
- Frases del banco con «anillo», «pulsera» o «aro» como circunferencia: si a Juan Luis le parecen discutibles, se quitan de `BANCO` en `logica.js`.

## Casos reservados
`reserva.js` vacío: la hoja 5 y el examen 5 de la U8 no existían; el mecanismo (`esReservado`) está probado con listas de prueba.

## No comprobado
- **Clics en navegador**: no se han hecho (ni 375 px ni ancho ni «No lo sé»); solo se ha comprobado que todas las figuras se generan sin NaN. Comprobar con `npm run servir` → /practicas/elementos-circunferencia/ → `?ejercicio=1..3`, en los dos idiomas.
