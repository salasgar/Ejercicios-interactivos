# ENTREGA 39 — «Teorema de Pitágoras» (`2e-pitagoras`)

`npm test`: 4547/4547, código de salida 0 (lanzado antes de añadir una línea de CSS —ancho de la casilla—; después repetí los tests de la práctica y el «No lo sé»: 214/214). La práctica sigue oculta (`disponible` sin tocar). Commit: `e3938952`.

## Archivos
`practicas/2e-pitagoras/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-pitagoras.test.js` y `tests/practicas-ayuda-2e-pitagoras.test.js` (nuevos). `index.html` sin tocar. La matemática sale de `_comun/geometria2.js` (ficha 10).

## Ejercicios
- **2E-GEO-07 (ej. 1)**: elegir cuál de cuatro triángulos (dados por sus tres lados) es rectángulo. Los tres distractores son casi-ternas que se comprueban exactamente como no rectángulos (test con números normales), unos agudos y otros obtusos.
- **2E-GEO-08 (ej. 2)**: hipotenusa o cateto de un triángulo dibujado; ~50 % de raíces exactas (ternas) y el resto a redondear a las décimas. Se acepta `√52`, `2√13`, 7,2 y más cifras.
- **2E-GEO-09 (ej. 3)**: Pitágoras dentro de una figura (10 tipos: diagonal de rectángulo y cuadrado, alturas de isósceles, equilátero y trapecio isósceles, diagonal del rombo, etc.), con figura SVG cuyo texto alternativo no da la respuesta.
- **2E-GEO-10 (ej. 4)**: problemas con contexto (escalera, rampa, cable, pantalla…) de `contextosDe('pitagoras')`.

## Cotas de realismo
Contextos y cotas de `geometria2.js`; el test comprueba `dentroDeCota` en los 3000 ítems del ej. 4 y que salen todos los contextos.

## Errores con nombre (12, con pista es/en)
truncar, sin-raiz, menos-cifras, cateto-sumando, hipotenusa-restando, sumar-lados, doble-en-vez-de-cuadrado, mitad-olvidada, diagonales-enteras, olvida-doblar, casi-rectangulo-agudo, casi-rectangulo-obtuso. Lo demás: `otro-error`. El tipo `apotema-regular` de `geometria2.js` no se usa (su resultado depende de trigonometría).

## Distractores (regla de oro)
Solo el ej. 1 tiene opciones: cada una es un no rectángulo comprobado por cálculo exacto (test), y no hay dos iguales. Los demás ejercicios son de casilla.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); aún no hay hojas de 2.º de este tema.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; el «No lo sé» da los pasos y acaba con la solución.

## Comprobado en Chrome (headless con protocolo de depuración, copia servida con `python3 -m http.server`, «Probar sin código»)
375 px y 1200 px, es y en: menú, introducciones, ej. 1 y ej. 3 jugados hasta el fallo y su explicación; sin desbordamiento horizontal (scrollWidth = ancho de ventana). Captura revisada del ej. 3 a 375 px; por ella se estrechó la casilla para que la unidad no caiga a otra línea.

## Roturas a propósito
Intercambiar los ids de error agudo/obtuso en `error1` hace fallar el test del ej. 1. Al escribir el test del ej. 2 apareció un fallo real (el filtro de repetidos comparaba con el dato desconocido y descartaba todos los ítems de raíz exacta): corregido.

## No comprobado
- Ej. 2 y ej. 4 en el navegador: mi guion de pruebas no llegó a abrirlos (solo se vieron sus introducciones); su interfaz es la misma casilla que la del ej. 3.
- Aciertos reales tecleando en el navegador (solo fallos); el acierto de la raíz `√52` y `2√13` está probado en los tests, no en pantalla.
- Ej. 3 con un redondeo que cae en cifra entera (p. ej. «≈ 33 cm» en vez de «33,0 cm»): se acepta ambas, la explicación dice «≈ 33 cm».
- Ningún dedo real en un móvil.

## Probar en un minuto
`node --test tests/practicas-2e-pitagoras.test.js tests/practicas-ayuda-2e-pitagoras.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-pitagoras/` → «Probar sin código».
