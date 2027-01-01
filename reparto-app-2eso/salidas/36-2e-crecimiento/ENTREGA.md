# ENTREGA 36 — «Crecimiento, máximos y mínimos» (`2e-crecimiento`)

`npm test`: 4530/4530, código de salida 0 (lanzado antes de añadir una línea de CSS —ancho de la casilla del ej. 4—; después repetí los tests de la práctica: 21/21). La práctica sigue oculta (`disponible` sin tocar). Commit: `0a47f541`.

## Archivos
`practicas/2e-crecimiento/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-crecimiento.test.js` y `tests/practicas-ayuda-2e-crecimiento.test.js` (nuevos). `index.html` sin tocar; las copias `* 2.*` del esqueleto, sin tocar. Las gráficas salen de `_comun/graficas.js` (ficha 09).

## Ejercicios
- **2E-FUN-07 (ej. 1)**: tocar en el eje horizontal los tramos en que la gráfica crece (o decrece); botón «Comprobar». Contextos: paseo, bici, temperatura, bañera, planta; de 2 a 8 tramos, cada uno de al menos 2 cuadros (zona de toque) y sin dos pendientes iguales seguidas.
- **2E-FUN-08 (ej. 2)**: tocar el máximo o el mínimo (temperatura) o el máximo (cohete, parábola). Siempre un punto único y en un cruce de la cuadrícula.
- **2E-FUN-10 (ej. 3)**: asociar gráfica y situación, en los dos sentidos: una historia y cuatro gráficas (A-D), o una gráfica y cuatro frases. Paseo y bici; las cuatro opciones son perfiles distintos (sube / horizontal / baja, en orden).
- **2E-FUN-11 (ej. 4)**: carrera en bici de dos amigos: ¿quién llegó antes? (dos botones), ¿cuántos minutos tardó? o ¿cuántos minutos antes llegó que el otro? (un campo en min).

## Cotas de realismo
Contextos y cotas de `graficas.js`; el test comprueba `dentroDeCota` en los 3000 ítems del ej. 1, en las 4 gráficas de cada ítem del ej. 3 (y en cada perfil posible con 200 trazados) y en la carrera del ej. 4. Velocidades: paseo 3-6 km/h, bici 12-24 km/h, paradas de 10-30 min (paseo) y 10-20 (bici), ruta ≤ 120 min. Pelota queda fuera (una sola gráfica posible: sin variedad).

## Errores con nombre (15, con pista es/en)
Ej. 1: marca-el-contrario, incluye-los-planos, se-deja-tramos. Ej. 2: confunde-maximo-y-minimo, punto-fuera-de-la-grafica. Ej. 3: orden-de-las-fases, fase-de-menos, fase-de-mas, fase-cambiada. Ej. 4: se-fija-en-el-principio, cuadros-sin-escala, lee-el-otro-eje, tiempo-del-otro, suma-en-vez-de-resta, tiempo-del-ganador. Lo demás: `otro-error`.

## Distractores (regla de oro)
Ej. 3: las tres opciones malas son perfiles distintos del bueno (test: cuatro perfiles y cuatro frases distintas), así que ninguna puede darse por buena. Ej. 4: los errores típicos numéricos se descartan si valen lo mismo que la respuesta o se repiten entre sí (test). Ej. 1 y 2 no tienen opciones.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test prueba que un caso de hoja añadido se reconoce como reservado.

## Ejercicios de varios pasos
Ninguno: una sola pregunta por ejercicio (en el ej. 4 se pregunta una cosa a la vez, sorteada).

## Comprobado en Chrome (headless, copia servida con `python3 -m http.server`, «Probar sin código»)
375 px y 1200 px, es y en: los cuatro ejercicios cargan y se ven bien (capturas revisadas a 375 px de los ej. 1, 3 y 4), sin errores de consola. Se corrigió a raíz de la captura que la casilla del ej. 4 dejaba la unidad en otra línea.

## Roturas a propósito
Detectadas por los tests: invertir crece/decrece, invertir quién gana, quitar las cotas de la bici/paseo del ej. 3, y poner la resta del «cuánto antes» al revés en la explicación.

## No comprobado
- Toques reales: no hice ni acierto ni fallo con el ratón o el dedo (solo se vieron los ejercicios cargados); la interacción de `activarPlano` (modo `tramos` y `punto`) se apoya en la ficha 09.
- Ej. 3 a 1200 px (rejilla 2×2 de gráficas): hecha en CSS, no vista.
- Las zonas de toque de los tramos del ej. 1 son de ≥ 2 cuadros, pero no se midieron en un móvil real.

## Propuestas
- Un ej. 5 de extremos y crecimiento con parábolas (`y = ax² + bx + c`) cuando haya hoja de papel que lo respalde.
- Añadir perfiles con dos máximos al ej. 2 si se quiere distinguir máximo absoluto de relativo (ahora el extremo es siempre único).

## Probar en un minuto
`node --test tests/practicas-2e-crecimiento.test.js tests/practicas-ayuda-2e-crecimiento.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-crecimiento/` → «Probar sin código».
