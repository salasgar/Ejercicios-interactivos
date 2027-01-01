# Entrega de la tarea 61: práctica de 2.º «Parábolas» (`2e-parabolas`)

Sesión `s-20270101T202428-8228f6fc`. Commit del código: `b608082c`. `disponible` sin tocar (oculta).

## Ficheros
`practicas/2e-parabolas/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-parabolas.test.js`, `tests/practicas-ayuda-2e-parabolas.test.js`.

## Ejercicios
1. **Tabla y gráfica** (`2E-FUN-19`): tres modos: valor de y en un x (con x negativos), elegir entre cuatro gráficas la de una expresión (las malas: abierta al revés, vértice con signo cambiado, otra abertura), o dibujar la parábola tocando tres puntos. Errores: cuadrado del negativo, x² como 2x, (ax)², abre al revés, no mira la abertura, signo del vértice, vértice arriba/abajo.
2. **Vértice y eje** (`2E-FUN-20`): vértice desde la expresión o desde la gráfica (casilla «(x, y)»), eje de simetría (casilla), máximo o mínimo (dos botones, por expresión o gráfica). En los modos con expresión h ≠ 0. Errores: signo, sin el 2, coordenadas al revés, y = c, signo de x / de y, eje con la y, máximo por mínimo.
3. **¿Qué tipo de función?** (`2E-FUN-21`): cuatro botones (directa, afín, cuadrática, inversa), por expresión o gráfica; salen y = x/2 y y = 2/x. Cada etiqueta lleva su fórmula y nunca se ofrecen «lineal» y «afín» juntos. Errores: directa/afín, x/2 por 2/x, cuadrática por otra, cuadrática no vista, inversa por otra y al revés.
4. **¿Lineal o cuadrática?** (`2E-FUN-22`): dos botones «Lineal (y = mx + n)» / «Cuadrático (y = ax² + bx + c)». Ocho contextos (tarifa de llamada, taxi, valla, bici; suelo, hoja, caída, fichas en cuadrado), por enunciado o por tabla de 4 valores (caída y fichas solo por tabla). Errores: cuadrática por lineal y al revés.

## Realismo (cotas en `CONTEXTOS4` de `logica.js`, comprobadas en el test)
Parábolas: a = ±1, ±2, vértice h −3..3, k −4..4, dentro del plano de −6 a 6 y por al menos 3 cruces. Tarifa: 0,20-0,50 € + 0,05-0,12 €/min, 5-20 min (≤ 3 €). Taxi: 2-4 € + 1-1,50 €/km, 2-8 km. Valla: lado 5-13 m, 3-10 €/m. Bici: 10-20 km/h, 1-4 h. Suelo: lado 3-9 m, 15-40 €/m². Hoja: lado 2-9 cm. Caída: 5t², t 1-5 s (≤ 125 m). Fichas: lado 1-8.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen de este tema). Un test comprueba que no sale ningún reservado.

## Varios pasos
Ninguno: una sola pregunta por ítem. (Vértice se pide como un par en una sola casilla.)

## Comprobado
- `npm test`: 5064/5064, código de salida 0.
- Roto a propósito y restaurado: la cota de la tarifa, la tabla de la caída (fallan 2 tests cada vez), el signo del vértice y el eje con el error «sin el 2» (falla 1 test, tras añadir una comprobación independiente de sus valores). Restaurado, todo verde.
- Segundo camino de cálculo: vértice por −b/2a con números normales, recuento de cruces, tipo por los coeficientes, tipo de la tabla por diferencias.
- «No lo sé»: cada explicación acaba con la solución calculada por `logica.js`, en es y en (1000 ítems por ejercicio).
- Chrome sin pantalla (perfil propio, cerrado después): la portada carga; y una página estática con las gráficas reales (4 opciones del ej. 1, gráfica del ej. 2, inversa del ej. 3, tabla del ej. 4): las curvas se ven bien.

## No comprobado
- **Interacción en el navegador**: no se ha pulsado nada (el Chrome sin pantalla no permite clics), así que no se ha probado escribir en las casillas, tocar los tres puntos ni los botones, ni a 375 px (el mínimo es ~500). Ojo: los cuatro botones del ej. 3 y la casilla «(x, y) =».

## Propuestas
- La ficha pedía también tocar puntos o casillas de la tabla al dibujar; he hecho solo tocar tres puntos de la curva.
- Revisar el nombre «Cuadrático» (ej. 4) frente a «cuadrática» (ej. 3): uno califica al modelo y el otro a la función; se puede unificar.
- Hay reclamos ajenos modificados sin comitear (25, 27, 29, 60, 269, PU2 277) y ficheros de `2e-algoritmos-y-patrones` y `2e-parabolas 2`: no son de esta tarea y no se han tocado.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-parabolas/`, «Probar sin código»; ej. 2: vértice de y = x² − 6x + 11 se escribe `(3, 2)`; ej. 1: tocar tres puntos de la curva.
