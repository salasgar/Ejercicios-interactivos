# ENTREGA tarea 291 · Tres ejercicios nuevos de la U6: cuántas soluciones, cerillas y dos clases de cosas

Commit a3bbb4e1. Sesión s-20261226T230718-3c9e6a42. Ideas D6.9, D6.4 y D6.11 de `comun/IDEAS-DE-LA-WEB.md`
(«Notas de entrada para la app»), aprobadas por Juan Luis el 26-12. Cuatro ejercicios, cada uno **al final** de su
práctica: los ids de los demás, sus puntos y el progreso guardado no cambian. `disponible` sin tocar.

## Qué hay

| Práctica · ejercicio | Qué pide | Destrezas | Cotas |
|---|---|---|---|
| `resuelve` 5 · ¿Cuántas soluciones? | tres botones: una, ninguna, infinitas (el valor de x sale en el feedback: una sola pregunta, regla 10) | U6-3C-04, 3C-03, 3B-02 | `ax + b = cx + d`, coeficientes de −6 a 6, números de −10 a 10 (a veces partidos o con la x partida: `5x − 2x + 4 = 3x + 4`); un sexto infinitas, un sexto ninguna, un tercio x = 0, un tercio corriente; los dos miembros escritos igual, solo a veces (< 6 %) |
| `valor-numerico` 4 · Cerillas | ¿cuántas cerillas tiene la figura n? (se escribe el número) | U6-1C-10 y, un tercio, 1C-11 | triángulos, cuadrados, casitas (pentágonos) y hexágonos en fila: (k − 1)n + 1, n de 5 a 60 (de 11 a 301 cerillas); las figuras 1, 2 y 3 dibujadas; dos tercios con la fórmula escrita y un tercio sin ella («fíjate en cuántas añade cada figura») |
| `problemas-ecuaciones` 6 · ¿Qué figura? | ¿qué figura tiene N cerillas? (casilla, o el botón «Ninguna figura tiene N cerillas») | U6-2A-04, 4A-08 | la misma fila con la fórmula; N de 20 a 300; la mitad de las veces no hay figura |
| `problemas-ecuaciones` 7 · Dos clases de cosas | elegir entre cuatro la ecuación con una sola x | U6-4A-06 | gallinas y conejos (6-30 cabezas), monedas de 1 y 2 € (5-25, hasta 49 €), de 10 y 20 céntimos (5-25, hasta 4,90 €; la ecuación en céntimos), bicis y triciclos (5-20); al menos uno de cada clase |

Errores con nombre, cada uno con su explicación con los números del ítem:
- `resuelve` 5: «sale 0, no tiene solución» (`cero-como-sin-solucion`), «las x se van, no tiene solución» (`infinitas-como-ninguna`), y los demás cruces (`cero-como-infinitas`, `ninguna-como-infinitas`, `sin-x-como-una`, `una-como-ninguna`, `una-como-infinitas`).
- Cerillas hacia delante: olvidar el + 1, contar cada polígono entero (k · n), sumar antes de multiplicar, pegar el número (3n con n = 50 → 350), y sin fórmula, sumar el paso una vez de más o de menos (4 + 3 · 50).
- Cerillas hacia atrás: sustituir en vez de resolver (3 · 200 + 1), redondear a una figura que no existe, pasar el 1 sumando, dividir entre los lados, decir «ninguna» cuando la hay.
- Dos clases: la misma x para las dos clases, los valores cambiados («poner los 2 € a las monedas de 1 €»), `x − 8` por `8 − x`, el paréntesis olvidado (`2x + 4 · 8 − x`), los dos totales cambiados de sitio y, con céntimos, mezclar euros y céntimos (`… = 2,70`). Cada opción mala tiene otra solución, distinta de la buena y de las otras dos, y no se cumple con el número de verdad (comprobado en el test con un evaluador propio).

No salen: la hoja 3 y los exámenes de la U6 (las listas que ya tenía `resuelve`), la lista «Ecuaciones con o sin
solución» de Juan Luis (es para clase, sesión 9), los 20 hexágonos (101 cerillas) de la hoja 1, las 30 cabezas y 86
patas de la hoja 4 (con gallinas y conejos es el mismo problema) ni los ejemplos de las introducciones. Los exámenes
usan monedas de 20 c y 1 €, de 10 c y 50 c y de 20 c y 50 c: aquí no sale ningún par de esos.

## Ficheros

`practicas/resuelve/{logica,ayuda,practica,textos}.js`; `practicas/valor-numerico/{practica,textos}.js` y `estilos.css`;
`practicas/problemas-ecuaciones/{practica,textos}.js`, `estilos.css` y **`dos-clases.js`** (nuevo); **`practicas/_comun/cerillas.js`**
(nuevo: la lógica, el dibujo SVG y los textos de las cerillas, para las dos prácticas que las usan); tests
`practicas-resuelve`, `practicas-ayuda-resuelve`, `practicas-problemas-ecuaciones` y **`practicas-cerillas`** (nuevo).

Fuera de las tres carpetas, porque un ejercicio nuevo no funciona sin ello (sin reclamo vivo de otra tarea en ninguno):
`nEjercicios` de las tres filas de `_comun/catalogo.js` (y su test en `practicas-comun.test.js`: la U6 pasa de 45 a 49),
las destrezas de `_comun/registro.js` (el test las compara con el §7 de `docs/practicas-unidad6.md`, que dice qué
ejercicio cubre cada una y cuenta lo que añade esta tarea) y la línea de las tres en `portada.js`.

## Comprobado

- `npm test` 3761/3761, código de salida 0. Los tests nuevos fallan sin el cambio (importan lo que no existía).
- Realismo contado con script (en el test): 425 granjas posibles, 294 huchas de euros, 294 de céntimos, 184 parques;
  figuras de 11 a 301 cerillas; N de 20 a 300; el dibujo tiene (k − 1)n + 1 cerillas para n de 1 a 60 y los 4 polígonos.
- Tareas: las de la plantilla y las 25-28 de la U6 (en la nube) citan `[slug, n]` con n de los ejercicios que ya había;
  añadir al final no cambia ninguna ni su objetivo de puntos (cada ejercicio, 10; cada tarea, 100). `practicas-semana` en verde.
- Chrome sin pantalla (`hechos/notas/s-20261226T230718-3c9e6a42-clics-291.mjs`): los cuatro ejercicios a 375 y 1280 px,
  en español y en inglés, respondiendo bien, mal y con «No lo sé»: sin desbordes ni errores de consola. De ahí salieron
  tres arreglos: «cada casita nueva» (decía «nuevo»), «2 €» sin partirse al final de línea y un «Bien.» repetido.

## Para Juan Luis

1. **¿Los metes en las tareas de la U6?** No he tocado ninguna. Propuesta: `valor-numerico` 4 para elegir en la tarea de
   la semana 1 (25); `resuelve` 5 como ★ en la de la semana 3 (27), que es la sesión 9; `problemas-ecuaciones` 6 y 7 en
   la de la semana 4 (28), el 7 como ★ (sesión 14). Las tareas están en tu espacio del panel; si ya las ven los alumnos,
   no se cambian (copia con id nuevo).
2. **La mitad de «¿Qué figura?» no tiene figura**, como decía la nota de la idea que aprobaste; el inventario
   (U6-2A-04) dejaba ese caso «solo como reto». Si lo prefieres menos a menudo, es una línea (`generarAtras`).
3. **Un tercio de las cerillas hacia delante va sin la fórmula** (U6-1C-11, que el inventario marca como reto de la
   sesión 2). Si lo quieres siempre con la fórmula, también es una línea (`generarDelante`).
4. Quien ya hubiera terminado `resuelve`, `valor-numerico` o `problemas-ecuaciones` verá el ejercicio nuevo sin hacer
   (lo hecho se conserva). La unidad empieza el 1-2.
