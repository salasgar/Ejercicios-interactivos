# Entrega de la tarea 56: práctica de 2.º «Compras, divisas y facturas» (`2e-compras-y-facturas`)

Sesión `s-20270101T190525-5c6b36e2`. Commit del código: `89df4ca0`. `disponible` sin tocar.

## Ficheros
`practicas/2e-compras-y-facturas/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-compras-y-facturas.test.js`, `tests/practicas-ayuda-2e-compras-y-facturas.test.js`.

## Ejercicios
1. **Cambio de moneda** (`2E-PRO-11`): dólares, libras y francos suizos, en los dos sentidos (euros → moneda y moneda → euros); 3 errores con nombre (dividir en vez de multiplicar y al revés, coma mal colocada).
2. **IVA 21/10/4 %** (`2E-PRO-21`): precio con IVA y precio sin IVA; 4 errores con nombre (solo el IVA, resta el IVA, porcentaje como euros, resta el porcentaje del total).
3. **La factura** (`2E-PRO-22`): factura de luz, agua o móvil dibujada en SVG con una fila oculta («?»); se pide el total, el IVA o la línea de consumo; el IVA sale siempre en céntimos exactos; 10 errores con nombre.
4. **¿Qué oferta sale mejor?** (`2E-PRO-23`): tres ofertas (pack, familiar, 2.ª a mitad, 4 por 3, 2 por 1) y se elige la más barata por unidad; la de menor precio total nunca es la buena; 3 errores con nombre.

## Realismo
Todo en enteros (euros, céntimos, centésimas), así que cada respuesta es exacta. Cotas por contexto, comprobadas en 3000 ítems: tipos de cambio 1,05-1,20 $, 0,83-0,90 £, 0,92-0,98 CHF por euro; 20-500 € en el ej. 1; productos con su IVA y su rango de precio (zapatillas, móvil, menú, hotel, libro, fruta); facturas de luz 15-150 €, agua y móvil con cotas propias (móvil con base mínima de 10 € tras el descuento); precio por unidad de yogur, agua, atún y leche dentro de su rango. Corregido en esta sesión: el ej. 1 decía «camiseta» para importes de hasta 500 €; ahora dice «una compra».

## Casos reservados
`reserva.js` vacío: aún no hay hoja ni examen. Un test reserva una huella a propósito y comprueba que no sale.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 4959/4959, 0 fallos.
- Roto a propósito y restaurado: el tipo de cambio (ej. 1), el factor del IVA (ej. 2), el IVA de la factura (ej. 3) y el comparador de la mejor oferta (ej. 4); los tests fallan en los cuatro casos.
- Chrome sin pantalla (375 y 1200 px, es y en, «Probar sin código»): enunciado, un fallo y «No lo sé» en los 4 ejercicios; capturas miradas: la factura SVG y las tres opciones del ej. 4 se ven bien a 375 px.

## No comprobado
El camino de acierto en el navegador (solo por tests); las capturas de los demás ejercicios e idiomas no se han mirado una a una, y no se ha leído la consola del navegador.

## Propuestas
Dos filas del catálogo no se han tocado (`disponible: false`). Si se quiere una hoja o un examen sobre estos ejercicios, rellenar `reserva.js` antes de usarlos.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-compras-y-facturas/?probar=1`.
