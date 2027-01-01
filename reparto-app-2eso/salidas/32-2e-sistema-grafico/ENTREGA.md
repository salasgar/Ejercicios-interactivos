# ENTREGA 32 — «Sistemas gráficos» (`2e-sistema-grafico`)

`npm test`: 4442/4442, código de salida 0. La práctica sigue oculta (`disponible` sin tocar) y no está en ninguna tarea. Commit: ver `hechos/terminadas/32--s-20270101T110429-2386e09a.md`.

## Archivos
`practicas/2e-sistema-grafico/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-sistema-grafico.test.js` y `tests/practicas-ayuda-2e-sistema-grafico.test.js` (nuevos). `index.html` sin tocar.

## Ejercicios
- **2E-SIS-09 (ej. 1)**, dos variantes al 50 %: (recta) dada `ax + by = c`, tocar dos puntos de la recta en el plano −6..6 (vale cualquier pareja de puntos distintos de la recta, se valida por sustitución); (tabla) completar el hueco de una tabla de valores (y entero, b = ±1), se escribe.
- **2E-SIS-10 (ej. 2)**: dos rectas dibujadas (negra y naranja a trazos) con sus ecuaciones; se toca el punto de corte (coordenadas enteras).
- **2E-SIS-11 (ej. 3)**: «una / ninguna / infinitas», 50 % por el dibujo y 50 % por el resultado de restar (`0 = 5`, `0 = 0` o una ecuación en y).

## Cotas de realismo (`COTAS` en `logica.js`, comprobadas con literales en el test)
Plano −6..6; coeficientes ±5; constantes ≤ 40; pendientes ±3 (ej. 3 gráfico ±2); ordenadas ≤ 5 en el ej. 3 (≤ 12 en el ej. 2); corte dentro de ±5; valor de la tabla ≤ 12. Las rectas «paralelas» difieren al menos 2 en la ordenada.

## Errores con nombre (13, cada uno con pista es/en)
Ej. 1: un-punto-fuera, puntos-fuera, x-e-y-cambiadas, signo-de-x, signo-de-y (recta); signo-de-y, sustituir-sin-signo, olvida-el-termino-en-x (tabla). Ej. 2: x-e-y-cambiadas, signo-de-x, signo-de-y, corte-con-el-eje-y, punto-de-una-recta, otro-punto. Ej. 3: no-ve-el-corte, siempre-se-cortan, paralelas-por-coincidentes. Un fallo no reconocido se registra como `otro-error`.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que el mecanismo funciona si se rellenan.

## Ejercicios de varios pasos / figuras
Todas las figuras salen de `plano` (graficas.js) con los datos del ítem; el texto alternativo no da la respuesta (test). El ej. 1 (recta) es de un solo paso por respuesta (dos puntos). Cuadrículas de ~26 px a 375 px: el toque coloca un cursor y se confirma con «Comprobar» (zona ≥ 44 px), también con teclado (flechas + Enter).

## Comprobado en Chrome (headless, `localhost:8080`, «Probar sin código»)
375 px y 1200 px, es y en; por ejercicio (y por variante): una respuesta buena, una mala y «No sé hacerlo» (54 pasadas). Sin desbordes horizontales y sin errores de consola. Aciertos y fallos con el feedback esperado. Encontrados y corregidos durante esa prueba: (1) `activarPlano` devuelve `Fraccion`, y `error1Recta/error2` comparaban números (todo acierto salía como fallo); (2) los textos llamaban «azul» a la recta que el dibujo pinta naranja.

## Roturas a propósito
Rotos una vez cada uno y detectados: el desplazamiento de `n2` (ej. 2), el mapeo de `error3` y la solución de la explicación del ej. 2. Una cuarta (subir la cota de constantes a 400) no falla porque esa cota no limita nunca la generación; el test usa el literal 40.

## No comprobado
- Toque con dedo en móvil real (solo teclado y lógica; el toque es de la pieza común, ya probada en la tarea 09).
- Las capturas se hicieron en `/tmp`, no se guardan en el repo.

## Probar en un minuto
`node --test tests/practicas-2e-sistema-grafico.test.js tests/practicas-ayuda-2e-sistema-grafico.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-sistema-grafico/` → «Probar sin código».

## Propuestas (fuera de mi alcance)
- `activarPlano.obtener()` podría devolver números cuando los ejes tienen paso entero; ahora cada práctica convierte las `Fraccion`.
- Una clase CSS común para la recta «segunda» y un nombre de color en los textos (hoy «naranja» está escrito a mano en cada práctica).
