# Entrega de la tarea 269 · «Caza el error» de la unidad 8 (`errores8`)

Sesión `s-20261210T073843-711d0c85` (relevo de `s-20261209T015622-4dfff604`, que no dejó nada en `practicas/errores8/` salvo el esqueleto de la 257), 2026-12-10. Commit del código: e2891526. Catálogo, id 114.

## Ficheros
`practicas/errores8/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}` (sustituyen el esqueleto), `tests/practicas-errores8.test.js` y `tests/practicas-ayuda-errores8.test.js`. Modelo: `errores7` (misma interfaz y misma estructura de ítems), con la figura encima del enunciado.

## Ejercicios y destrezas
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | ¿Dónde está el error? | un problema resuelto en 2-4 columnas (1-2 bien, 1-2 mal); se toca la línea mala y después se nombra el error (3 opciones) |
| 2 | ¿Qué error es? | una resolución con un error; 4 nombres, solo uno cometido |
| 3 | Corrígelo | se teclea el resultado bien (acepta «60», «60°», con o sin unidad); con «No lo sé» |

Tipos de problema (10) y errores (`ERRORES_TIPICOS` de `geometria.js`), por paquete de la unidad: **P1** `triangulo-angulo` (restar-de-360, sumar-sin-restar, restar-solo-uno), `opuesto` (contiguo-por-opuesto), `circunferencia` (diametro-como-radio); **P2** `perimetro-rectangulo` (perimetro-por-area, medio-perimetro, lado-por-cuatro, unidad-cambiada), `area-rectangulo` (area-por-perimetro, unidad-cambiada), `area-triangulo` (olvidar-entre-dos), `superficie` (superficie-por-diez); **P3** `hipotenusa` (sumar-sin-cuadrados, olvidar-la-raiz, doble-por-cuadrado), `cateto` (restar-los-lados, olvidar-la-raiz); **P5** `radio` (multiplicar-en-vez-de-dividir). Cada error solo sale (también de distractor) desde el paquete en que se da (`PAQUETES_DESDE`: 26-4, 4-5, 10-5, 17-5, 24-5, 31-5; fechas mías, a cotejar con el calendario). Cada tipo tiene 2-3 formas de resolver bien (`rutas`), para que las columnas no sean siempre iguales.

## Figuras de `geometria.js`
`trianguloAngulos` (x en el ángulo que falta), `angulosQueSeCortan`, `circulo` (diámetro rotulado), `rectangulo`, `trianguloBaseAltura`, `trianguloRectangulo` (x en la incógnita). `superficie` no lleva figura. La figura se redibuja al pintar con los números del ítem (el ítem sigue siendo JSON puro); su texto alternativo no da la solución.

## Cotas de realismo
Ángulos de triángulo: dos de 25-95° (múltiplos de 5) y el tercero ≥ 20°; ángulo entre rectas: 30-70° o 110-150°; circunferencia: contextos rueda de bici / pizza / rotonda con las cotas de `geometria.js` (π = 3,14); rectángulos: contextos habitación, aula, campo, jardín, mesa con sus cotas, base ≠ altura; triángulo: 4-20 × 3-16 cm o vela de 2-6 × 3-8 m, base · altura par; superficie: 2-9 o x,5; Pitágoras: solo `TERNAS`. Resultados con ≤ 2 decimales. Un error cuyo resultado tenga el **mismo número** que el bueno (18 m² contra 18 m) se descarta, salvo en rutas que no entran en el ej. 3 (unidad-cambiada).

## Casos de la hoja y del examen reservados
`reserva.js` con las dos listas **vacías**: las hojas 1-3 y el examen de la semana 1 llevan los datos dentro de figuras TikZ y no se han extraído; el mecanismo (`esReservado`, que consultan todos los tipos) está probado. **La 272/273 tiene que rellenarlas** con los pares `[tipo, datos]` de la hoja y las huellas del examen (`huellaCaso` de `geometria.js`).

## Decisiones y divergencias
- `diametro-como-radio` en lugar de `diametro-por-radio` de la ficha (manda la base: ese es el id de `ERRORES_TIPICOS`).
- `cuadrilatero-180` (la ficha lo pedía) **no sale**: con ángulos convexos de un cuadrilátero su `fn` da siempre `null`. Propuesta: o se elimina de la ficha o la base lo hace posible.
- Ej. 3 excluye `unidad-cambiada` (solo se distingue por la unidad, que ya está puesta en el campo) y `doble-por-cuadrado` (el resultado de una línea de varias cuentas no se corrige con un número limpio).
- Vecinos que describen la misma cuenta (`VECINOS` en logica.js) nunca van juntos como distractor.
- En el paquete 1 solo hay 5 errores: los distractores de las preguntas del ej. 1 salen en parte de la misma clase (ángulos), lo más fino que hay.
- Los grados son números sueltos (la base no tiene «°» como unidad); el «°» lo pone el texto.

## Comprobado
- `npm test`: 3229/3229. Tests propios: valor de cada ruta con error igual al de `ERRORES_TIPICOS[...].fn`; una línea falsa; formas del ej. 1; 4 nombres del ej. 2 sin vecinos ni errores no dados; ej. 3 acepta varias escrituras y rechaza el malo; ternas; variedad (ningún ítem > 10 %, ningún tipo > 1/3 el 10-5 y el 31-5); fechas de los paquetes; figuras; explicaciones del «No lo sé» en es y en (1000 ítems por ejercicio).

## No comprobado
- **El navegador**: no se ha abierto la página ni a 375 px ni en escritorio; no se han hecho clics (columnas pulsables, elecciones, campo del ej. 3) ni se ha visto la figura sobre el enunciado. Solo está comprobado que `practica.js` importa nombres que existen y que los textos salen limpios. Mirarlo en la 273.
- Si la figura cabe bien encima de las columnas del ej. 1 en móvil.

## Probarla en 1 minuto
`npm run servir` → http://localhost:8080/practicas/errores8/ (todavía sin `disponible: true`; eso es la 273). Para ver otro paquete, los generadores aceptan `{fecha}` en los tests.
