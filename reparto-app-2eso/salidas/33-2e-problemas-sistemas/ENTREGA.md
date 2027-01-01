# ENTREGA 33 — «Problemas con sistemas» (`2e-problemas-sistemas`)

`npm test`: 4462/4462, código de salida 0 (lanzado antes de un último retoque de una cadena de la explicación; después, los tests de la práctica, `practicas-no-lo-se`, `distractores` y `sin-nombres-de-alumnos` se repitieron: 221/221). La práctica sigue oculta (`disponible` sin tocar). Commit: ver `hechos/terminadas/33--s-20270101T114432-ca58767f.md`.

## Archivos
`practicas/2e-problemas-sistemas/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-problemas-sistemas.test.js` y `tests/practicas-ayuda-2e-problemas-sistemas.test.js` (nuevos). `index.html` sin tocar. En esa carpeta hay además cuatro ficheros « 2» (`estilos 2.css`, `index 2.html`, `practica 2.js`, `textos 2.js`): copias de sincronización del 30-12, ajenas a esta tarea, no las he tocado.

## Ejercicios
- **2E-SIS-12 (ej. 1)**: dado un problema, elegir entre cuatro el sistema que lo plantea.
- **2E-SIS-13 (ej. 2)**: plantear y resolver: dos casillas, x e y (entero o con coma/decimales/fracción).
- **2E-SIS-14 (ej. 3)**: interpretar: solución válida, solución con decimales o negativa (no vale), o sistema sin solución; cuatro opciones.

Once contextos: números (suma y diferencia, uno múltiplo del otro, «sin solución»), edades (diferencia, múltiplo), entradas, billetes, granja, mezcla de café, artículos (4 parejas), rectángulo.

## Cotas de realismo (`COTAS`, comprobadas en el test)
Números ≤ 100-150; edades: madre ≤ 58, hijo 3-17, diferencia 20-45; entradas ≤ 200, adulto 6-12 € e infantil 3-10 € menor que el de adulto; billetes de las parejas reales (5/10/20/50) y ≤ 60 billetes; granja ≤ 80 animales y patas entre 2N y 4N; mezcla ≤ 60 kg, 6-20 €/kg; artículos con precio creíble por pareja (cuaderno 1-6 €, camiseta 6-20 €…); rectángulo ≤ 200 cm de perímetro. «Números naturales» en los enunciados de números, para que un decimal o un negativo sea de verdad inválido.

## Errores con nombre (15, con pista es/en)
Ej. 1: coeficientes-cambiados, totales-cambiados, signo-de-y, signo-de-x. Ej. 2: valores-intercambiados, solo-la-primera/segunda-condicion, un-valor-bien. Ej. 3: además redondea, acepta-el-decimal, acepta-el-negativo, quita-el-signo, infinitas-soluciones, solucion-cero, otro-metodo. Un fallo sin nombre se registra como `otro-error`.

## Distractores (regla de oro)
Ej. 1: cada sistema equivocado se compara por valor con el bueno (no vale si tiene su misma solución) y son distintos entre sí. Ej. 3: en los ítems de solución válida, los tres pares fallan al menos una ecuación (test); en «decimal» y «negativo» el par que «acepta» sí es solución del sistema pero no del problema, y el enunciado lo dice (naturales).

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Comprobado en Chrome (headless, `localhost:8093`, «Probar sin código»)
375 px y 1200 px, es y en; los tres ejercicios, una respuesta mala con su feedback; el ej. 3 con acierto. Sin desbordes horizontales y sin errores de consola. No hice pasadas con «No sé hacerlo» en el navegador (el «No lo sé» sí está cubierto por `practicas-no-lo-se.test.js` y el test de ayuda, 205 pruebas).

## Roturas a propósito
Detectadas: el signo de `error2`, el tipo de distractor «acepta-el-negativo» (par que deja de ser solución) y la resta de la explicación (`+` en vez de `−`, tras añadir ese control). No detectada a propósito: invertir el signo de y en un candidato del ej. 1, porque el filtro de sistemas repetidos lo descarta solo.

## No comprobado
- Toque real en móvil; capturas no guardadas en el repo.
- Ítem «a ojo» de estilo: los enunciados de artículos en inglés («€12») y la concordancia «una madre tiene 3 veces…» están revisados por lectura, no por test.

## Probar en un minuto
`node --test tests/practicas-2e-problemas-sistemas.test.js tests/practicas-ayuda-2e-problemas-sistemas.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-problemas-sistemas/` → «Probar sin código».
