# Entrega de la tarea 63: práctica de 2.º «Medir y localizar» (`2e-medir-y-localizar`)

Sesión `s-20270101T205544-c9cb8ecf`. Commit del código: `cc63df30`. `disponible` sin tocar (oculta).

## Ficheros
`practicas/2e-medir-y-localizar/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-medir-y-localizar.test.js`, `tests/practicas-ayuda-2e-medir-y-localizar.test.js`.
Los ficheros «* 2.*» que ya había en la carpeta no se han tocado.

## Ejercicios
1. **Cambiar de unidad** (`2E-GEO-15`): 15 contextos de longitud y superficie (lápiz, mesa, etapa ciclista, campo de fútbol, finca, municipio…), también hectáreas; un campo numérico (acepta coma, punto, espacios de millar y la unidad detrás). Errores: salto de más/de menos, sentido al revés, superficie de 10 en 10, hectárea de 100 m².
2. **Qué se mide y en qué** (`2E-GEO-16`): tres modos, a elegir: magnitud (longitud, superficie o amplitud), unidad razonable y estimación (valor típico frente a ×10, ×100, ÷10, ÷100 fuera de lo creíble). Errores: una magnitud por otra, unidad de otra magnitud o de escala absurda, estimación demasiado grande o pequeña.
3. **Conjeturas** (`2E-GEO-17`): un compañero dice «si el lado se multiplica por k, la cantidad se multiplica por …»; cuatro opciones (no cambia, por k, por k², por k³) y solo una es cierta. Siete figuras y cantidades (perímetro, área, circunferencia, base sola…). La explicación prueba con números. Errores: no cambia, proporcional al lado, cuadrado sin razón, cubo en figura plana.
4. **Con qué precisión** (`2E-GEO-18`): lectura en un instrumento (regla en mm, cinta en cm, cinta en metros, pie de rey) o resultado de una circunferencia con π = 3,14; cuatro formas de darlo. Errores: menos cifras, más cifras, todas las de la calculadora.
5. **En el plano o el mapa** (`2E-GEO-29`): cuatro modos con plano de 4-6 × 4-6 casillas: tocar una casilla por su coordenada, tocar el lugar, elegir el recorrido entre dos lugares y leer un camino a trazos. Las casillas tocables son botones de al menos 44 px a 375 px (se comprueba en el test). Errores: letra y número cambiados, fila o columna mal, este/oeste o norte/sur cambiados, recorrido de vuelta, cuentas cambiadas.

## Realismo
Cada contexto del ej. 1 lleva su rango creíble (lápiz 12-20 cm, etapa contrarreloj 2-40 km, campo 5 000-9 000 m²…) y el resultado se mantiene entre 0,001 y 1 000 000. En el ej. 2, el valor típico de cada estimación y unidad está en su banco. Los diámetros del ej. 4 van de 3 a 12 cm.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen de este tema); un test comprueba que no sale ninguno.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 5101/5101, código de salida 0.
- Segundo camino de cálculo en los tests (tabla de factores a metros, razón numérica f(k)/f(1), redondeo con números normales, recorrido por casillas), 3000 ítems por ejercicio, variedad, errores con nombre, textos limpios, todos los distractores falsos y de valor distinto.
- «No lo sé»: cada explicación acaba con la solución (1000 ítems por ejercicio, es y en) y pasa `practicas-no-lo-se.test.js`.
- Roto a propósito y restaurado: siete roturas de `logica.js` (ha = 10^3, grado de la circunferencia, este/oeste sin cambiar, fila/columna, última cifra 0, cifras de más, escala absurda) y una de `textos.js` (solución del recorrido): cada una hace fallar al menos un test.

## No comprobado
- **Chrome**: el Chrome sin pantalla no dio salida para la portada (no se ha podido ver ni a 375 px ni a 1200 px, ni en es ni en en). El código de `practica.js` pasa `node --check`, pero la interfaz (campo del ej. 1, botones sobre el plano del ej. 5, colores de acierto y fallo) **no se ha visto en un navegador**. Hay que probarla a mano.

## Propuestas
- Revisar a ojo el plano tocable (ej. 5) en el móvil antes de activar la práctica.
- El ej. 2 junta tres modos y el ej. 5 cuatro; se pueden separar si se quiere más peso en alguno.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-medir-y-localizar/`, «Probar sin código»; ej. 1: 3,5 m a cm → 350.
