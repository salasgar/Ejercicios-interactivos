# Entrega de la tarea 54: práctica de 2.º «Redondeo y error» (`2e-aproximacion`)

Sesión `s-20270101T182639-c79b0388`. `disponible` sin tocar.

## Ficheros
`practicas/2e-aproximacion/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-aproximacion.test.js`, `tests/practicas-ayuda-2e-aproximacion.test.js`.

## Ejercicios
1. **Redondea y trunca** (`2E-FRD-20`): un campo decimal; hasta unidades, décimas, centésimas o milésimas; 3 errores con nombre (trunca en vez de redondear, al revés, orden equivocado).
2. **Error absoluto y relativo** (`2E-FRD-21`): mesa, paquete, concierto; error relativo en % con una cifra decimal exacta (solo se generan datos donde sale exacto); 6 errores con nombre.
3. **¿Con qué precisión?** (`2E-FRD-22`): elegir entre 4 órdenes según el contexto (dinero, autobuses, tabla, cuerda, bolsas). El enunciado nombra el instrumento para que solo una precisión valga.
4. **Estima** (`2E-FRD-23`): elegir entre 4 estimaciones (compra, gasolina, viaje); la buena queda a menos del 15 % del exacto.

## Realismo
Cada contexto lleva su cota (`CONTEXTOS_EJ2`, `CONTEXTOS_EJ3`, `OPERACIONES_EJ4`) y el test la comprueba en 3000 ítems: desvío máximo 6 % en el ej. 2, totales y partes por contexto en el ej. 3, viajes de 20 a 130 y compras de 2 a 60 en el ej. 4.

## Casos reservados
`reserva.js` está vacío (`CASOS_HOJA = []`, `HUELLAS_EXAMEN` vacío): aún no hay hoja ni examen de esta práctica. Un test reserva una huella a propósito y comprueba que no sale.

## Varios pasos
Ninguno: una sola pregunta por ítem. Decisión de diseño: los ej. 3 y 4 son de elegir, porque la destreza es decidir o reconocer. En autobuses, la explicación añade que se redondea hacia arriba.

## Comprobado
`npm test`: 4930/4930, 0 fallos. Roto a propósito el redondeo del ej. 1: el test falla (restaurado).

## No comprobado
Chrome (`npm run servir`, 375 y 1200 px, es/en, acierto/fallo/«No lo sé»): sesión automática sin navegador. `practica.js` no se ha ejecutado en un DOM real.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-aproximacion/`, «Probar sin código»; en el ej. 1 teclear con coma y con punto.
