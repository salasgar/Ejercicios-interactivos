# ENTREGA tarea 286 · Revisión de los ejercicios de la unidad 8 (línea F de la mejora, repartida)

Sesión `s-20261223T213302-d07bc6cb` (23-12-2026, de 21:33 a 22:10 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Resultado

**Las once prácticas de la U8 que quedaban, revisadas**, cada una con su fila en `comun/REVISION-APP.md` (repositorio de los
apuntes, commit de41fe1): **ocho arregladas**, dos revisadas sin nada que arreglar (`hipotenusa-o-cateto`, `nombre-mas-preciso`)
y `errores8` solo anotada (es de «Caza el error»: la revisa Juan Luis). `disponible` sigue en `false` en todas. Once commits en
la app, cada uno de una sola práctica y con su test (los de texto, comprobados: fallan sin el arreglo); `npm test` en verde antes
de cada commit mirando su código de salida, el último con **3465/3465**. Todo subido; `main` y `origin/main` a la par.

| Práctica | Commit | Qué se arregló |
|---|---|---|
| `clasifica-angulo` | 4018c599 | Ej. 1: «El ángulo que hemos dibujado es de 60°» sin ningún dibujo en pantalla. |
| `angulo-que-falta` | 14cbb550, e970d841, e37056ca | Con x igual al dato (opuestos, correspondientes, alternos), restar de 90° o de 360° tenía de feedback «dos ángulos que forman un llano suman 180°», cuando ahí no hay llano; «Look at where x and the given angle is»; en el móvil, «x =» y «°» en los bordes de la tarjeta. |
| `unidades-superficie` | 40b7d346 | Ej. 4: «Has puesto el signo al revés. Es al revés: …». |
| `perimetro-o-area` | 01a83a4e | Ej. 2 en inglés: «the unit is not the perimetro’s either». |
| `pitagoras-figura` | f02ecc81 | `index.html` no cargaba su `estilos.css` (fila «x = [ ] cm», colores del campo). |
| `nombra-poligono` | bdea6734 | Vértices en los que el borde gira solo 8° (7 de cada 10 decágonos irregulares o cóncavos tenían uno): no se podían contar los lados; ahora se descarta la figura por debajo de 15°. «un cuadrilátero no tiene 2.» sin decir qué. |
| `elementos-circunferencia` | 85a9f5bb | Ej. 2: la definición de lo elegido salía dos veces seguidas; «no llega a la circunferencia por los dos lados» cuando no llega por ninguno. |
| `que-movimiento` | b1cd5725 | `index.html` no cargaba su `estilos.css`: en el ej. 2 las cuatro figuras en una columna de 2465 px en el móvil; la fila de la traslación del ej. 3 partida en el móvil; mayúscula tras dos puntos en el feedback. |

## Cómo se revisó

Servidor local propio (puerto 8286) y Chrome sin pantalla con perfil y puerto propios (9786 y 9788), uno cada vez, con
vigilante y `kill` en `finally` (copia de `revisar.mjs` en `/tmp/revision-app/u8/`, con las capturas). Cada práctica a 375 y
1280 px, en español y en inglés, 8 ítems por ejercicio, con el feedback de aciertos y fallos; las capturas del móvil, miradas.
En Node: los generadores leídos con sus cotas y muestreados (feedback de cada error con nombre de `angulo-que-falta`, los giros
mínimos de los polígonos de `nombra-poligono`, 12 000 ítems del ej. 4 de `errores8`), y las figuras de paralelogramos dibujadas
en grande para ver las flechas. Los arreglos de pantalla (`que-movimiento`, `pitagoras-figura`, `angulo-que-falta`), vistos en
la app después. Al final, ningún Chrome sin pantalla mío vivo y el servidor parado.

## Esperan su sí (también en «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md`)

1. `perimetro-o-area`, ej. 3: el campo lleva el rótulo «Perímetro» o «Área», que ya dice qué se pide (propuesta: «Resultado»).
2. La escalera de `_comun/geometria.js`: pie hasta 2 m y nunca más lejos que lo alto; salen escaleras a 45-55°, que resbalarían
   (propuesta: lo alto, al menos 2,5 veces el pie, o cambiar de contexto). Toca la base: tarea corta de PU2.
3. `problemas-proporcion` (U7) tampoco carga su `estilos.css` (fuera de los ficheros de esta tarea; una línea en `index.html`).

## Lo que no se toca desde aquí (de `_comun/`)

- `generarPoligono` admite giros de 8° en un vértice; `nombra-poligono`, su única usuaria, ya lo filtra por su cuenta.
- El texto alternativo del segmento que pasa por el centro dice «no llega a los dos lados»; en la figura del ej. 3 de
  `elementos-circunferencia` la letra O queda pisada por ese segmento.
- A 375 px las flechas dobles de paralelas casi no se distinguen de las simples (`nombre-mas-preciso`).

## Anotado (menor; el detalle, en cada fila de `comun/REVISION-APP.md`)

`clasifica-angulo` («El B mide 180°: mide justo 180°»), `perimetro-o-area` (*they* neutro con un nombre), `que-movimiento` (la
caja de 3 × 3 «con un cuarto de vuelta ocupa 3 × 3»), `errores8` (para su repaso: opciones con errores de otro tipo de problema
y comillas españolas en el feedback en inglés).
