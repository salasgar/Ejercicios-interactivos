# Entrega de la tarea 64: práctica de 2.º «Movimientos en el plano» (`2e-movimientos`)

Sesión `s-20270101T210427-f16024cd`. Commit del código: `f7a53374`. `disponible` sin tocar (oculta).

## Ficheros
`practicas/2e-movimientos/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-movimientos.test.js`, `tests/practicas-ayuda-2e-movimientos.test.js`.

## Ejercicios
1. **Traslación** (`2E-GEO-24`): imagen de un punto con un vector (tocar en la cuadrícula) o de un vértice A de un triángulo ABC (teclear `(x, y)`). Errores: resta el vector, vector con componentes cambiadas, lo aplica a una sola coordenada.
2. **Simetría** (`2E-GEO-25`): respecto del eje X, del eje Y o del origen (tocar o teclear). Errores: otro eje, cambia las dos coordenadas en un eje, un solo signo en el origen, coordenadas al revés.
3. **Giro** (`2E-GEO-26`): 90° antihorario, 90° horario o 180° con centro en el origen (tocar o teclear). Errores: sentido contrario, solo cambia el orden de las coordenadas, 180° con un signo.
4. **¿Qué movimiento?** (`2E-GEO-27`): figura asimétrica y su imagen dibujadas; elegir entre cuatro movimientos con sus datos. Errores: vector restado o con componentes cambiadas, vector de un vértice, otro eje, giro de 180° por simetría, sentido contrario, tipo de movimiento.
5. **Ejes y orden de giro** (`2E-GEO-28`): número de ejes o orden de giro de un regular (3-8 lados), cuadrado, rectángulo, rombo, paralelogramo, trapecio isósceles, cometa, triángulos o una figura asimétrica. Errores: diagonales como ejes, ejes a medias, «toda figura tiene un eje», orden por ejes, orden 1.

## Realismo y trampas de la regla de oro
- Plano de −6 a 6; ej. 1: puntos y vector con componentes hasta 3; ej. 2-3: puntos hasta 5 sin coordenada 0 ni |x| = |y| (así ninguna equivocación típica coincide con la respuesta); ej. 4: vector hasta 5, todo el dibujo dentro del plano (comprobado).
- La simetría respecto del origen es el giro de 180° y un giro de 270° es el de 90° al revés: nunca salen como dos opciones del ej. 4 (el test lo comprueba con `movimientosQueLlevan`); las figuras del ej. 4 no tienen ejes ni giro, así que solo una opción vale.
- En el ej. 5 las diagonales de rectángulo y paralelogramo se usan como distractor numérico, nunca como respuesta.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen de este tema); un test comprueba que no sale ninguno.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 5125/5125, 0 fallos, código de salida 0.
- Segundo camino en los tests: `_comun/graficas.js` (`trasladarPunto`, `simetrico`, `girarEnOrigen`, `movimientosQueLlevan`, `ejesDeSimetria`, `ordenDeGiro`) y una tabla de ejes y órdenes escrita a mano; 3000 ítems por ejercicio, variedad, errores con nombre, textos limpios (es y en).
- «No lo sé»: cada explicación acaba con la solución (1000 ítems por ejercicio, es y en).
- Roto a propósito y restaurado: el giro antihorario, la solución del ej. 5 en la ayuda y el número de ejes del rectángulo (los tres los detectan 1-5 tests). El filtro `valeMov` del ej. 4 (descarta distractores que también valen) no lo activa ningún ítem con las figuras asimétricas: quitarlo no rompe ningún test, es una salvaguarda.
- Chrome sin pantalla (perfil propio, cerrado, por el protocolo de depuración): «Probar sin código», los cinco ejercicios a 375 px y a 1200 px en es y en, variantes de tocar y de teclear, «No lo sé» con su explicación, sin desbordar y sin errores de consola.

## No comprobado
- Responder de verdad (tocar la cuadrícula y pulsar «Comprobar», teclear y fallar a propósito) en el navegador: solo se abrió cada ejercicio y se pulsó «No lo sé».

## Propuestas
- Una sola pregunta por ítem; los ej. 1-3 mezclan «tocar» y «teclear» al 50 %: se puede quitar una variante si no gusta.
- Cuando haya hoja de 2.º de este tema, añadir sus casos a `reserva.js`.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-movimientos/`, «Probar sin código»; ej. 3: A = (3, 1) con giro de 90° antihorario → (−1, 3).
