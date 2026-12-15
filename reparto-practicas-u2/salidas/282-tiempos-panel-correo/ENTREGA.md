# Entrega 282 · Tiempos de la 279 en «Hoy» y en el correo diario

Sesión s-20261215T225624-767e1ab8 (Sonnet 5.5) · commit de código **5bd46a17** · relevo de s-20261211T162206-a72f750d.

- `calcularHoy` devuelve `tiempos` (`tiemposDeTarea` con los mismos documentos y lista; los lentos llevan nombre si la lista está descifrada). Sin lecturas nuevas.
- Pestaña «Hoy»: columnas «Tiempo» (mediana, ⬆/⬇) y «Con tiempo», y bloque «Tiempo» (mediana de la tarea, ejercicios fuera de rango, alumnos con más del doble, nota de qué se mide). Sin datos medidos: una línea.
- Guía del profesor: dónde se ve.
- Rutina de la nube `trig_018p4Y73wGMvZu7Uxjf27Tc1`: `--tiempos` en el comando y una frase en la valoración. **Sigue desactivada** (`enabled: false`); activarla es decisión de Juan Luis.
- Tests: `tests/practicas-hoy-tiempos.test.js` (3, datos inventados). No se ha probado el pintado en un navegador.
- `npm test` completo: fallan tests de ficheros a medias de la 283 (EN CURSO: saltos, dos-signos, potencias-enteros, simplifica, breve…), no de la 282; los tests propios y los de informe, tiempo y comun pasan (107/107).
