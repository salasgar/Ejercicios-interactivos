# ENTREGA · Tarea 264 · «Nombra el polígono» (`nombra-poligono`)

Sesión `s-20261209T010605-580a9825` (Sonnet 5.5, MEDIO, abierta por el lanzador, sin nadie delante), 2026-12-09.
**Commit del código: `b8371990`.**

## Ficheros

`practicas/nombra-poligono/` (`index.html`, `estilos.css`, `logica.js`, `textos.js`, `practica.js`, `reserva.js`),
`tests/practicas-nombra-poligono.test.js` (12 tests, 3000 ítems por ejercicio) y
`tests/practicas-ayuda-nombra-poligono.test.js` (3 tests, 1000 ítems por ejercicio y por idioma).

## Ejercicios (todos `U8-4C-01`, sesión 12)

1. **¿Cómo se llama?**: un polígono de 3 a 10 lados (un tercio regular, un tercio irregular convexo, un tercio cóncavo con un
   solo entrante; el triángulo, sin cóncavo) y cuatro nombres. Los tres falsos, de ±1 y ±2 lados (de ±3 solo si en los extremos
   no hay tres). Error con nombre: el de la base si existe (`hexagono-por-heptagono`, `hexagono-por-octogono`,
   `eneagono-por-decagono`, `pentagono-como-cuatro`…) y, si no, uno propio por la diferencia (`un-lado-de-mas`, `dos-lados-de-menos`).
2. **¿Cuántos lados tiene?**: «¿Cuántos lados / vértices (esquinas) / ángulos tiene un heptágono?» y un campo numérico (`campoNumero`).
   Un tercio de cada pregunta. Sin figura.
3. **Elige el polígono**: cuatro figuras A-D, una con el número pedido y las otras tres con tres números distintos entre sí (±1, ±2).
   La buena es regular en un tercio; cuando no lo es, hay una regular entre las falsas.

Figuras: solo `poligono({ n, tipo, semilla, giro, numerarLados })` de `geometria.js` (ningún SVG escrito a mano). «No lo sé» en los
tres (`explicacion` en cada uno; ningún `sinAyuda`); el feedback del fallo reutiliza la explicación. La explicación del ej. 1 lleva la
figura con los lados numerados. Las opciones del ej. 1 salen siempre con «octógono»; «cuadrado», «rectángulo» y «rombo» nunca
(un test lo comprueba).

## Cotas de realismo

No hay contexto con números: lo único acotado es el número de lados, 3-10. Ninguno de los ocho nombres pasa del 20 % en un
ejercicio (un test lo comprueba); ningún ítem pasa del 10 % (el regular de n lados cuenta como un solo ítem).

## Casos de la hoja y del examen

Al escribirla **no existían** la hoja 4 ni el examen 4 de la U8 (solo `exámenes-semanales/semana-4/destrezas-semana4.md`,
una propuesta). `reserva.js` deja `CASOS_HOJA` (pares `[n, tipo]`, en claro) y `HUELLAS_EXAMEN`
(`huellaCaso('poligono-nombre', { n, tipo })`) vacías y `esReservado` las consulta en los tres generadores (probado con listas
de prueba). **Lo coteja la 274.** Como las figuras salen de una semilla, el caso es el par (n, tipo), no la figura exacta.

## Para la 274 / propuestas

- No hay figura exacta que reservar: si la hoja o el examen llevan un polígono concreto que no se quiere repetir, la huella
  solo puede ser por (n, tipo). Si Juan Luis quiere más, hay que añadir a `geometria.js` una huella por figura generada.
- «Octógono» y «octágono» valen los dos; solo sale «octógono» (el alumno no escribe nombres en esta práctica).
- La 4 lados «cuadrilátero» puede salir con la figura de un cuadrado (regular de 4); es lo que dice el acta.

## No comprobado

- **El flujo con clics en el navegador** (entrar con «Probar sin código», acertar, fallar, «No lo sé» en cada ejercicio, español e
  inglés) **no se ha hecho**: el entorno de esta sesión es no interactivo. Sí se ha mirado en Chrome headless a 375 px una hoja
  con los ejercicios 1 y 3 (figuras y explicación): las figuras se leen, caben y no se pisan. Lo mira la 274.
- Las 15 explicaciones por ejercicio y idioma, leídas a mano una a una: no. Las revisa un test que mira que lleven la solución
  calculada con `logica.js`.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-nombra-poligono.test.js tests/practicas-ayuda-nombra-poligono.test.js
npm run servir   # http://localhost:8080/practicas/nombra-poligono/  («Probar sin código»; no sale en la portada)
```
