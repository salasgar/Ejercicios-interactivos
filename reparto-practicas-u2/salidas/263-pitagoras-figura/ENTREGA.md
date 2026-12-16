# Entrega de la tarea 263 · «Pitágoras en la figura» (`pitagoras-figura`)

Sesión `s-20261209T010606-00d37a2a`, 2026-12-09. Commit del código: e9d591d0.

## Ficheros
`practicas/pitagoras-figura/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}` (sustituyen el esqueleto de la 257), `tests/practicas-pitagoras-figura.test.js` (10 tests, 3000 ítems por ejercicio) y `tests/practicas-ayuda-pitagoras-figura.test.js` (5 tests, 1200 ítems por ejercicio y idioma).

## Ejercicios
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | La hipotenusa | dos catetos de una terna del acta (c hasta 30 cm; un 40 % con decimales), triángulo girado en la mitad |
| 2 | Un cateto | la hipotenusa y un cateto (a la izquierda o abajo), x en el otro |
| 3 | La diagonal del rectángulo | rectángulo con la diagonal a trazos y contexto: patio, campo, tablero o figura |
| 4 | Mezclados | hipotenusa, cateto, diagonal o **lado del rectángulo** (diagonal y otro lado dados); un tercio con decimales (1,5-2-2,5…) |

Campo con la unidad a la derecha, `inputmode="decimal"`; admite 10, 10 cm, 2,5 y 2.5 m. Errores con nombre de `ERRORES_TIPICOS`: `sumar-sin-cuadrados`, `olvidar-la-raiz`, `doble-por-cuadrado` (1); `restar-los-lados`, `olvidar-la-raiz`, `doble-por-cuadrado`, y `sumar-buscando-cateto` si teclea un número que no es menor que la hipotenusa (2); `sumar-los-lados`, `olvidar-la-raiz`, `doble-por-cuadrado` y `calcular-el-area` (3). «No lo sé»: tres pasos (quién es la hipotenusa, planteamiento con los cuadrados y la suma o resta, «¿qué número al cuadrado da…?») y «La hipotenusa mide 10 cm.». El feedback del fallo es esa misma explicación, con una frase antes.

## Variedad (3000 ítems, semilla fija)
Clave más repetida: ej. 1 ≈ 7 %, ej. 2 ≈ 4 %, ej. 3 ≈ 8 %, ej. 4 ≈ 3 % (el test exige ≤ 10 %). Con solo 9 ternas enteras de c ≤ 30 se añaden las 29 decimales (múltiplos por 0,1 y por 0,5) antes que repetir.

## Casos reservados
`reserva.js` está **vacío**: la hoja 3 y el examen 3 de la U8 no existían. El mecanismo (`huellaCaso('pitagoras', …)` por lo que se sabe, no por la figura) está probado; la 273 debe cargar las huellas y volver a pasar los tests.

## Decisiones a revisar (propuestas)
- **Contextos del ejercicio 3 propios** (`CONTEXTOS_DIAGONAL` en `logica.js`): la mesa, la pantalla y la puerta del acta tienen menos de tres ternas en su cota (ver la 257). Los cuatro de aquí: patio (lados de 5 a 40 m, razón ≥ 1 : 4), campo (15 a 100 m, ≥ 2 : 5), tablero (20 a 100 cm, ≥ 2 : 5) y figura sin contexto (2 a 30 cm); cada uno con tres ternas o más y un test que comprueba la cota. Si Juan Luis prefiere otros, se cambia ahí.
- **`area-por-diagonal` no se usa**: la ficha lo pone con 4 800 (que es base · altura), y la función de la base da lado · diagonal (8 000). Se creó `calcular-el-area` (base · altura) y se dice en el feedback que 4 800 es el área.
- Decimales también en los ejercicios 1 y 2 (40 %), no solo en «Mezclados».

## No comprobado
- **Clics en navegador**: ni a 375 px ni en ventana ancha ni con el botón «No lo sé» pulsado; solo se ha mirado una captura de las figuras (triángulos girados y reflejados, rectángulos con la x en la diagonal y en un lado) en Chrome headless, que salen bien. Comprobar con `npm run servir` → http://localhost:8080/practicas/pitagoras-figura/ → `?ejercicio=1..4`, en los dos idiomas.
- Las 15 explicaciones por ejercicio se han leído a mano en los dos idiomas (decimales con coma en español y con punto en inglés).

## Reserva por contexto (16-12-2026, s-20261216T130649-e4fc0966)
Opción A de Juan Luis: el caso de Pitágoras es lo que se sabe más su contexto (`triangulo`, `figura`, `patio`, `campo`). `reserva.js` ya no está vacío: 6 huellas de la hoja 3 y 14 del examen 3 y el final A (commit b2cdfc5f). Variedad con la reserva: ≤ 7,7 % por clave en los cuatro ejercicios. Sigue sin publicar (273).
