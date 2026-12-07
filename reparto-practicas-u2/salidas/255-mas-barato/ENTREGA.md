# ENTREGA · Tarea 255 · «¿Qué sale más barato?», ejercicio 7 de `multiplica-divide-decimales` (id 60)

Sesión s-20261207T075326-ea536717 · commit d8bccef3 · 7-12-2026

## Qué hay

- **Ejercicio 7, «¿Qué sale más barato?» / «Which is cheaper?»**, detrás del 6. Dos ofertas del mismo producto,
  A y B. **Paso 1**: el alumno escribe el precio de una unidad (o de un kilo) de cada oferta que haya que dividir
  (una oferta suelta no lleva campo: se dice su precio). **Paso 2**: dos botones, «A: …» y «B: …». Una sola
  llamada a `api.responder`: si un precio está mal, el ítem termina ahí con su explicación y la solución.
- **Contextos y cotas** (`CONTEXTOS_BARATO` y `PRODUCTOS_KILO` en `logica.js`; las comprueba el test):
  - yogures 0,25-0,80 € la unidad, packs de 2, 4, 6, 8 o 12, **pack ≤ 6 €** (un pack de 12 a 9,60 € no es creíble);
  - latas de refresco 0,40-1,20 €, sueltas o de 6, 12 o 24, **pack ≤ 22 €** (la de 24, hasta 0,91 € la lata);
  - cuadernos 0,90-3,50 €, sueltos o de 3, 4 o 5, **pack ≤ 15 €**;
  - fruta y verdura suelta por kilo frente a una bolsa, **con cota por producto** (todas dentro de 0,80-6,00 €/kg):
    naranjas 0,80-2,00 €/kg en bolsas de 2, 3 o 5 kg; mandarinas y manzanas 1,20-3,00 en bolsas de 1,5 o 2 kg;
    patatas 0,80-1,50 en 2, 3 o 5 kg; cebollas 0,80-1,80 en 2 o 3 kg. **Sin bolsas de 1 kg**: ahí no hay nada que
    dividir. Las de 1,5 kg dan la división entre un decimal (2,01 : 1,5 = 20,1 : 15 = 1,34).
- El generador parte del precio de una unidad en céntimos y multiplica: **la división siempre es exacta** y da
  céntimos enteros. **Diferencia de 1 céntimo a un 20 %** por unidad (más sería raro en el mismo producto).
  **Gana la pequeña en un tercio** (33 % en 3000 ítems; test 25-40 %), y la pequeña cuesta siempre menos en total.
  Las divisiones de la hoja y de los exámenes de la U5 (huellas) no salen.
- **Errores con nombre**. Paso 1: `da-el-total` (el precio del pack), `multiplica-en-vez-de-divide`,
  `olvida-coma-cociente` y `coma-solo-en-divisor` (de la base), `coma-corrida`. Paso 2 (nuevos):
  `compara-sin-dividir` (elegir la pequeña, que cuesta menos en total, cuando gana la grande) y
  `grande-siempre-mas-barato` (elegir la grande cuando gana la pequeña); y `compara-por-cifras` de la base si el
  alumno ha escrito 0,5 y 0,45 y elige la de 0,5.
- **Feedback** con los números del ítem: «A, pack de 6 yogures: 2,70 : 6 = 0,45 € cada uno. B, … 0,45 € < 0,49 €:
  sale más barata la oferta A (pack de 6 yogures).» **«No lo sé»** con la regla, las dos cuentas y la oferta tal
  como sale en su botón.
- Inglés: «Which is cheaper?», nunca «value for money» (es de la U7; el test lo comprueba en la introducción).

## Comprobado

- `node --test` de los dos tests de la práctica: 29/29 (8 nuevos: 7 en el principal y 1 en el de ayuda).
  `npm test`: 2994/2994.
- **Clics** con Chrome headless por CDP (`/tmp/rev255/clics.mjs`, «Probar sin código»), a 375 y 1200 px, en los dos
  idiomas: acertar, elegir la pequeña sin dividir, escribir el precio del pack y «No lo sé»; 12 ítems, sin errores
  de consola ni desborde horizontal (un «MAL» del guion era un texto recortado por el propio guion). Captura a
  375 px revisada: enunciado, dos campos, dos botones y la tarjeta caben bien.
- Ejercicios 1-6 sin tocar (sus tests, iguales y en verde).

## Fuera de «Ficheros que toca»

- `tests/practicas-comun.test.js` (+2/−2): fija `nEjercicios` de cada práctica y el total de la U5 (29 → 30).
  Sin tocarlo, `npm test` falla. Igual que la 254 con `fraccion-de`.

## Propuestas para Juan Luis

1. **¿Lo metemos como ★ en la tarea semanal de la U5, semana 2?** Es el problema de dividir con decimales con
   un para qué (U5-2A-02 y 2A-03, nucleares). No lo he puesto en ninguna tarea.
2. **`practicas/_comun/registro.js`**: la lista de destrezas de `multiplica-divide-decimales` no tiene
   **U5-1A-03** (comparar decimales en contexto, precios), que este ejercicio trabaja y que no tiene práctica.
   Es de `_comun/` y no lo toco: que lo añada la próxima tarea de base o de publicación.
