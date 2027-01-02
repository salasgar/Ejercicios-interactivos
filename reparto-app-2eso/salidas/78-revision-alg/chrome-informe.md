# Comprobación en el navegador — tarea 78 (revisión P2E, prácticas ALG) — COMPLETA

Las 11 prácticas, 43 ejercicios (no 41: la lista de la tarea decía 41, pero sumando los ejercicios de cada
práctica que la propia lista detalla salen 43; lo aviso por si la cifra de partida estaba mal), × 2 anchos
(375, 1200) × 2 idiomas (es, en) = **172 combinaciones**, todas recorridas: enunciado → una respuesta mal
(marcada mal) → una respuesta bien (marcada bien) → «No lo sé» / «I don't know how» (explicación). Código
probado: `git archive HEAD` del repo en el momento de terminar (incluye los commits de texto de P2E 78/80
posteriores a la primera pasada de esta tarea, entre ellos el de `2e-segundo-grado`). Todo corrido **en
secuencia, un Chrome a la vez**, bajo `/tmp/p2e78/`; nada tocado fuera de `/tmp/`.

## Tabla de las 172 combinaciones

| Práctica | Ejercicios | Combinaciones | Pasos bien marcados | Marcados al revés | Errores JS | Desbordes (>2 px) | Objetivos <44 px |
|---|---|---|---|---|---|---|---|
| 2e-lenguaje-algebraico | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-identidades-notables | 3 | 12 | 12/12 | 0 | 0 | 0 | 0 |
| 2e-ecuaciones | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-problemas-ecuaciones | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-segundo-grado | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-monomios | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-polinomios | 5 | 20 | 20/20 | 0 | 0 | 0 | 0 |
| 2e-segundo-grado-problemas | 3 | 12 | 12/12 | 0 | 0 | 0 | 0 |
| 2e-algoritmos-y-patrones | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-leelo-alg | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| 2e-errores-alg | 4 | 16 | 16/16 | 0 | 0 | 0 | 0 |
| **Total** | **43** | **172** | **172/172** | **0** | **0** | **0** | **0** |

Ningún combo tiene un paso marcado al revés, ningún error JS en consola, ningún desbordamiento horizontal
(`scrollWidth > innerWidth + 2`) y ningún botón/casilla/opción tocable por debajo de 44×44 px. Miré a mano
al menos una captura de **cada uno de los 43 ejercicios** (enunciado y/o fallo, normalmente a 375 px en
español, que es la vista más exigente), y comprobé expresamente varias páginas en inglés y a 1200 px.
Registros completos: `/tmp/p2e78/registro-<slug>.tsv`. Capturas: `/tmp/p2e78/capturas/` (860 archivos).

## Problemas encontrados (2, ambos reales, en la app — no en el guion de prueba)

### 1. «Identidades notables», ej. 3: signo doble en la casilla negativa («+ −n»)

Cuando el alumno rellena una casilla con un valor negativo (caso normal: para escribir `(x − 3)²` como
`(□ + □)²`, la segunda casilla lleva `−3`), el texto «Tú has escrito…» del feedback concatena el operador
fijo de la plantilla («+») con el signo propio de lo escrito, sin fundirlos: sale **«(8 + −n)²»** en vez de
**«(8 − n)²»**. Comprobado con una casilla positiva (sale limpio, «(2a + 8)²») y con una negativa (sale
«8 + −n»): el problema aparece siempre que una casilla tiene signo menos, con cualquier ancho e idioma,
porque el texto se construye igual en los dos.

- Práctica: `2e-identidades-notables`, ejercicio 3 (kind «cuadrado», 2 casillas).
- Captura: `/tmp/p2e78/capturas/2e-identidades-notables-ej3-375-es-fallo.png` (se lee «Tú has escrito (8 + −n)²»).
- Contraste sin el problema (casillas positivas): `/tmp/p2e78/capturas/2e-identidades-notables-ej3-1200-es-fallo.png` («Tú has escrito (2a + 8)²», limpio).
- Causa probable: en `practicas/2e-identidades-notables/practica.js`, `montarCasillas`, la línea
  `const suya = cuad ? `(${rs[0].valor.aTexto()} + ${rs[1].valor.aTexto()})²` : ...` — el «+» es literal y
  `aTexto()` ya trae su propio signo cuando el valor es negativo. Para el caso de 4 casillas (producto) pasa
  lo mismo con el segundo «+» y con el «−» entre el tercer y cuarto término. Es solo el **texto de
  confirmación** del feedback (el enunciado y la solución correcta se ven bien); no afecta a si se marca
  bien o mal.

### 2. «Con la fórmula» (2e-segundo-grado ej. 4 y 2e-errores-alg ej. 4): el número del paso aparece pegado a la línea de abajo cuando el paso es largo, a 375 px

El texto de cada paso de «Aplica la fórmula x = (−b ± √(b² − 4ac)) / 2a» va envuelto en un
`<span class="cuenta">` que es `display: inline-block` (para no partirse a media palabra). Cuando ese
bloque es demasiado largo para caber en la línea junto al número de la lista, pasa entero a la línea
siguiente; si además no cabe entero en una sola línea a 375 px, se parte él solo en dos líneas — y ahí el
número del paso (el `<li>`) sale pegado a la **segunda** línea de ese bloque partido, no a la primera. Se ve
como si el paso siguiente (7.) fuera solo «−6» y la cuenta completa («x = (−17 − 19) / 6 = −36 / 6 =»)
quedara sin número, colgando del paso anterior.

- Confirmado con números grandes (discriminante 361, raíz 19): `/tmp/p2e78/capturas/2e-errores-alg-ej4-375-es-fallo.png`.
  Se lee: «6. x = (−17 + 19) / 6 = 2 / 6 = 1/3 / x = (−17 − 19) / 6 = −36 / 6 = / 7. −6» (el «7.» sale pegado al «−6» final, no al principio de esa cuenta).
- Contraste sin el problema, mismo ejercicio pero números más cortos que no llegan a partirse (discriminante
  196, raíz 14): `/tmp/p2e78/capturas/2e-segundo-grado-ej4-375-es-fallo.png` — ahí el paso 7 entero
  («x = (−2 − 14) / 4 = −16 / 4 = −4») cabe en una línea y el número sale bien puesto.
- Es el mismo texto compartido: `2e-errores-alg/textos.js` importa `explica4` de `2e-segundo-grado/textos.js`
  tal cual, así que el defecto es el mismo en las dos prácticas. Pasa solo a 375 px (a 1200 px las cuentas
  caben en una línea) y solo cuando los números de la ecuación dan una cuenta larga (denominador o numerador
  de varias cifras). El candidato más probable es la combinación `<li>` (numeración automática del `<ol
  class="pasos-ayuda">`) + `.cuenta { display: inline-block; overflow-wrap: anywhere }` en
  `practicas/_comun/estilos.css` (línea 217): al envolver ENTERO un paso en un único inline-block que además
  se parte internamente en dos líneas, el marcador de lista parece alinearse con la última línea del bloque
  partido en vez de con la primera. No llegué a aislar el CSS exacto del defecto (haría falta inspeccionar
  el layout con las herramientas de Chrome, no solo capturas), pero el efecto visual es reproducible y
  consistente con los dos casos comparados arriba.

## Nota sobre el guion de prueba (no son fallos de la app, para que quien revise no se confunda)

Durante la primera pasada de esta práctica (antes de corregir el guion) salieron dos problemas que eran
**del harness**, no de la aplicación, y que corregí antes de dar las 172 combinaciones por buenas:

1. `2e-identidades-notables` ej. 3 (kind «producto», 4 casillas): mi «respuesta mal a propósito» escribía
   el cuadrado de cada término (grado 2), pero esas casillas solo admiten monomios de grado ≤ 1 — el propio
   campo lo rechaza y el botón «Comprobar» se queda deshabilitado, así que ni marcaba bien ni mal
   («sin-feedback»). Lo cambié para escribir el coeficiente correcto + 1 (mismo grado, claramente distinto).
2. `2e-monomios` ej. 1: mi «respuesta mal a propósito» tomaba `errores1(it)[0].valor`, pero ese generador no
   garantiza que la lista de errores tenga algo (a diferencia de otros ejercicios, que sí lo comprueban);
   cuando venía vacía, el guion lanzaba una excepción que dejaba la práctica a medias y arrastraba fallos en
   cascada a los ejercicios siguientes de ese mismo ancho/idioma. Añadí una alternativa (el valor correcto
   más 1) para cuando la lista de errores está vacía.

Ambos quedaron arreglados en los `run-*.mjs` antes de la pasada final que aquí se reporta; los datos de la
tabla de arriba ya son de la pasada corregida (se repitió la práctica afectada tras cada arreglo).

## Limpieza

Chrome (solo el del puerto usado en cada práctica, uno detrás de otro, nunca dos a la vez) y el servidor
estático del puerto 8778 quedaron apagados al terminar (comprobado con `ps aux` y `lsof -i :8778`: nada de
`/tmp/p2e78` corriendo). No se tocó ningún proceso ajeno (se vieron, sin tocarlos, un Chrome headless de
otra sesión en `/tmp/p2e76/` y varios `git fsmonitor--daemon` del propio entorno). No se modificó nada
dentro del repositorio real; todo el trabajo vivió en `/tmp/p2e78/` (copia `git archive` de HEAD + el parche
de una línea en esa copia, reaplicado tras refrescarla, para exponer `window.__item`).
