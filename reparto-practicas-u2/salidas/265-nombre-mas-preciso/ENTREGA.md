# ENTREGA · Tarea 265 · «El nombre más preciso» (`nombre-mas-preciso`)

Sesión `s-20261209T012750-852dfd1d` (Sonnet 5.5, MEDIO, abierta por el lanzador, sin nadie delante), 2026-12-09.
**Commit del código: `8a1c3ff8`.**

## Ficheros

`practicas/nombre-mas-preciso/` (`index.html`, `estilos.css`, `logica.js`, `textos.js`, `practica.js`, `reserva.js`),
`tests/practicas-nombre-mas-preciso.test.js` (12 tests, 3000 ítems por ejercicio) y
`tests/practicas-ayuda-nombre-mas-preciso.test.js` (3 tests, 1000 ítems por ejercicio y por idioma). Sustituyen al esqueleto de la 257.

## Ejercicios (todos `U8-4C-12`, definición inclusiva)

1. **Por sus marcas**: figura de `paralelogramo()` (cuadrado, rectángulo, rombo o romboide, 25 % cada uno) y cuatro casillas fijas
   (cuadrado, rectángulo, rombo, romboide); «¿Cuál es el nombre más preciso de esta figura?». Un tercio de los cuadrados a 45°,
   un tercio de los rectángulos inclinados, un tercio de los rombos con una diagonal vertical (lo comprueba un test). Error con nombre
   de la base si existe (`rombo-por-cuadrado-girado`, `cuadrado-por-rombo`, `rectangulo-por-cuadrado`, `rectangulo-por-romboide`) y,
   si no, `elegido-por-clase`. El feedback explica por qué: «es verdad pero no es el más preciso: tiene además…» o «necesita…».
2. **Por sus propiedades**: sin figura, tres redacciones por clase y por idioma (lados y ángulos), mismas cuatro casillas.
3. **¿Verdadero o falso?**: banco de 36 frases de inclusión (todo/algunos/ningún/«tienen»/posición), 20 verdaderas, sin romboide ni
   trapecio, contrastado en un test con un decisor independiente (`clasesCuadrilatero` sobre figuras reales). Mitad verdaderas,
   mitad falsas. El porqué sale de la estructura, con contraejemplo (rectángulo 3 cm por 5 cm; rombo de 60° y 120°).
4. **¿Qué nombres le valen?**: cuatro botones de alternar y «Comprobar»; acierta con el conjunto exacto de `nombresQueValen`.
   Marcado bien en verde, de más en rojo y lo que faltaba con borde discontinuo (`eleccion--falta`). Errores:
   `exclusiva`, `olvidar-paralelogramo`, `nombre-de-mas`, `nombre-de-menos`.

«No lo sé» en los cuatro (`explicacion`; ningún `sinAyuda`). Figuras solo con `geometria.js`. El alt describe las marcas sin
dar la clase (test). Intro en los dos idiomas, con figura y glosario de romboide / *rhomboid*.

## Cotas de realismo

Sin contexto con números. Medidas legibles: rectángulo razón de lados de 1,3 a 3,5; rombo y romboide con ángulos a 15° o más de 90°;
romboide nunca con lados todos iguales. Ningún ítem pasa del 10 % de su ejercicio (test).

## Casos de la hoja y del examen

La hoja 4 y el examen 4 de la U8 **no existían** (solo `semana-4/destrezas-semana4.md`). `reserva.js` deja `CASOS_HOJA`
(`{ tipo, …medidas }` en claro) y `HUELLAS_EXAMEN` vacías; `esReservado` las consulta en los ej. 1 y 4 (probado con listas de
prueba). Los ej. 2 y 3 no tienen figura ni números y no reservan nada. **Lo coteja la 274.**

## Para la 274 / propuestas

- `disponible: true` no está puesto (es de la 274).
- Si la hoja 4 lleva figuras, rellenar `CASOS_HOJA` con sus medidas; la huella es por forma, no por giro.

## No comprobado

- **El flujo con clics** (código de prueba, acertar, fallar, «No lo sé», ej. 4 con alternar, español e inglés): no, el entorno es
  no interactivo. Chrome headless a 375 px solo cargó la pantalla de entrada; una hoja estática con las cuatro figuras se ve con las
  marcas legibles (el recorte lateral de la captura es de la ventana mínima de headless, no de la figura).
- Las explicaciones, leídas a mano una a una: no; las revisa un test que mira que acaben en «La respuesta es…» con la solución.
- `npm test` completo: 3171/3172; el único fallo es `«No lo sé» en elementos-circunferencia`, de otra tarea en curso, no mío.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-nombre-mas-preciso.test.js tests/practicas-ayuda-nombre-mas-preciso.test.js
npm run servir   # http://localhost:8080/practicas/nombre-mas-preciso/  («Probar sin código»)
```

## Revisión del 16-12 (s-20261216T001645-23616bc0, commit 6ad8bfdf)
Seis arreglos de la reabierta de la 274: feedback del romboide, reserva.js con CASOS_HOJA y 9 HUELLAS_EXAMEN, test de reserva con copias, ejemplo de la intro rombo 9 y 5 (con test), ancho de «Paralelogramo» a 375 px, concordancia «Le faltan» y lista «A, B y C».
