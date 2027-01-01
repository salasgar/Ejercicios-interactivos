# ENTREGA 52 — «Notación científica» (`2e-notacion-cientifica`)

`npm test`: 4902/4902, 0 fallos (código de salida 0). Commit de la práctica: 87a96562. Sigue oculta (`disponible: false`; `_comun` y el catálogo sin tocar).

## Archivos
`practicas/2e-notacion-cientifica/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-notacion-cientifica.test.js` (13 tests, 3000 ítems por ejercicio, contra BigInt) y `tests/practicas-ayuda-2e-notacion-cientifica.test.js` (6 tests, 1000 ítems por ejercicio e idioma).

## Ejercicios
- **2E-ENT-13 (ej. 1) números grandes**: 3 450 000 ⇄ 3,45 · 10⁶. Mitad «a notación científica» (dos casillas: mantisa y exponente) y mitad «con todas sus cifras» (un campo decimal).
- **2E-ENT-14 (ej. 2) números pequeños**: lo mismo con exponente negativo.
- **2E-ENT-15 (ej. 3) ordenar**: cuatro tarjetas, se tocan en orden (creciente o decreciente). Tipos: exponentes distintos positivos, negativos, mixtos, iguales (decide la mantisa) y por parejas. Nunca exponente 0 ni dos valores iguales, y el orden mostrado nunca es ya el bueno.
- **2E-ENT-16 (ej. 4) multiplicar y dividir**: resultado exacto en notación científica, a veces con que ajustar la mantisa.
- **2E-ENT-22 (ej. 5) pantalla de la calculadora**: «3.2E-05» → 3,2 · 10⁻⁵.

## Cotas de realismo
Sin contexto, solo cotas de tamaño. Ej. 1: exponente 4-12 (o 3-9 si hay que escribir el número entero), mantisa de 1-3 cifras. Ej. 2: −10…−3 (−8…−3). Ej. 3: |exponente| ≤ 12, sin 0. Ej. 4: resultado de ≤4 cifras, exponente ≠ 0 y |e| ≤ 15, cociente siempre exacto, sin mantisa «1». Ej. 5: |exponente| 5-15, 2-3 cifras. Las comprueba el test.

## Distractores
No hay opciones. Los 2-5 errores con nombre de cada ítem dan valores distintos de la buena y entre sí (test, por valor con Decimal exacto), y cada fallo pasa a `api.responder` con su `error` y la `respuesta`. `limpiar` descarta cualquier candidato igual a la respuesta buena, así que una rotura que lo iguale no se nota (ver «Roturas»).

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Ejercicios de varios pasos
El 4 pide mantisa y exponente a la vez (se acepta solo la pareja exacta). No se dividen en dos preguntas por la regla de una pregunta por ejercicio.

## Roturas a propósito
Cinco sobre la lógica, cada una detectada por al menos un test: acierto sin mirar el exponente (4 fallos), acierto decimal con un cero de más (4), sentido del orden invertido (1), signo del exponente de la pantalla (1) y suma de exponentes corrida en una unidad (1); y un texto de la explicación cambiado (5). Primer intento con «candidato igual a la buena» no falló nunca porque `limpiar` lo filtra antes: es defensa del código, no hueco del test. Restaurado, todo en verde.

## Decisión que dejo escrita (para Juan Luis)
**Una mantisa fuera de rango (35 · 10⁵ en vez de 3,5 · 10⁶) cuenta como error**, con el error con nombre `mantisa-sin-normalizar` y un aviso «la mantisa tiene que estar entre 1 y 10». Es lo que pide el decreto (notación científica = mantisa entre 1 y 10), pero si prefiere aceptarla basta cambiar `esAciertoCientifica` en `logica.js`.

## Arreglo de paso
`igual()` en `logica.js`: un número tecleado demasiado grande o con demasiados decimales hacía que `Decimal.equals` lanzara una excepción; ahora cuenta como error, no como fallo de la página.

## No comprobado
No he abierto la página en un navegador (sesión automática, sin controlador de navegador ni DOM simulado): solo `node --check` de `practica.js` y el contraste manual de las firmas de `campoEntero`, `arrancar` y `enunciado` con la práctica 51. Falta por mirar en pantalla, a 375 y 1200 px y en los dos idiomas: la fila «mantisa · 10^exponente» (casilla decimal + casilla de exponente con ±), las cuatro tarjetas numeradas del ej. 3, la pantalla de la calculadora del ej. 5 y la tecla «No lo sé». Lo mira la revisión del tema (tarea 75).

## Probar en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-notacion-cientifica/` y «Probar sin código»; en cada ejercicio una respuesta buena, una mala y «No lo sé».

## Propuestas
Ninguna que toque lo común.
