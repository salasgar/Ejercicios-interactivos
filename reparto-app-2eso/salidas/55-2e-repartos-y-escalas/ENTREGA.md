# Entrega de la tarea 55: práctica de 2.º «Repartos, escalas y velocidad» (`2e-repartos-y-escalas`)

Sesión `s-20270101T184628-235182ae`. Commit del código: `68de3c6f`. `disponible` sin tocar.

## Ficheros
`practicas/2e-repartos-y-escalas/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-repartos-y-escalas.test.js`, `tests/practicas-ayuda-2e-repartos-y-escalas.test.js`.
La carpeta conserva cuatro copias «… 2» del esqueleto (`estilos 2.css`, `index 2.html`, `practica 2.js`, `textos 2.js`), ya rastreadas en git, como en la 23 y la 54. No se han tocado; propuesta: borrarlas en una pasada aparte.

## Ejercicios
1. **Reparto directo** (`2E-PRO-08`): 2 o 3 razones, una casilla por parte (lo exige la ficha); dinero, cromos, manzanas; 4 errores con nombre (a partes iguales, orden invertido, valor de una parte, unidad mal calculada).
2. **Reparto inverso** (`2E-PRO-09`): se pide la parte de uno; faltas, errores, tiempo; 3 errores con nombre (reparto directo, a partes iguales, total entre el dato).
3. **Escalas** (`2E-PRO-10`): mapa (1 : 100 000, km), piso, coche, torre; en los dos sentidos (real ↔ plano); 4 errores con nombre (sin cambio de unidad, dividir/multiplicar al revés, unidad mal convertida).
4. **Velocidad, distancia y tiempo** (`2E-PRO-12`): pie, bici, coche, tren; tiempos en múltiplos de 5 min; 5 errores con nombre (hora decimal mal, olvida los minutos, minutos como horas, no pasa a minutos, división al revés). Solo salen datos con al menos un error representable.

## Realismo
Cada contexto lleva su cota y el test la comprueba en 3000 ítems: dinero 60-900 €, cromos 30-400, manzanas 20-300; velocidades a pie 3-6, bici 10-30, coche 40-120, tren 80-300 km/h, con distancia máxima por vehículo; escalas con cotas reales en cm por contexto. El test del ej. 4 lleva las cotas fijas (no las lee de la lógica).

## Casos reservados
`reserva.js` vacío (`CASOS_HOJA = []`, `HUELLAS_EXAMEN` vacío): aún no hay hoja ni examen. Un test reserva una huella a propósito y comprueba que no sale.

## Varios pasos
Ninguno: una sola pregunta por ítem. El ej. 1 tiene una casilla por parte porque lo manda la ficha; se corrige todo junto.

## Comprobado
- `npm test`: 4944/4944, 0 fallos.
- Roto a propósito (y restaurado): un distractor del ej. 2 igualado a la correcta (falla) y la cota de velocidad del tren a 400 (falla).
- Chrome sin pantalla (375 y 1200 px, «Probar sin código», sin desbordes, 0 errores de consola): los 4 ejercicios, en es y en en, un fallo y «No lo sé» en cada uno; las explicaciones salen bien.

## No comprobado
El camino de acierto en el navegador (solo por tests); el aspecto visual (no se han mirado las capturas).

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-repartos-y-escalas/`, «Probar sin código»; en el ej. 1 rellenar las dos o tres casillas.
