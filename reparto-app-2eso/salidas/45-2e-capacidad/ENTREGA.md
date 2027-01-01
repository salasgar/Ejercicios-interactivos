# ENTREGA 45 — «Volumen y capacidad» (`2e-capacidad`)

`npm test`: 4749/4749, 0 fallos. La práctica sigue oculta (`disponible` sin tocar).

## Archivos
`practicas/2e-capacidad/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-capacidad.test.js` y `tests/practicas-ayuda-2e-capacidad.test.js`.

## Ejercicios
- **2E-CUE-13 (ej. 1)**: pasar entre m³, dm³, cm³, L y mL (campo numérico con la unidad a la vista). Se excluyen los pares de factor 1 (dm³↔L, cm³↔mL), que no piden cálculo.
- **2E-CUE-19 (ej. 2)**: tiempo de llenado de un ortoedro (pecera, hinchable, depósito) con un caudal: volumen → litros → minutos.
- **2E-CUE-20 (ej. 3)**: qué magnitud y unidad corresponde a una situación (4 opciones).
- **2E-CUE-21 (ej. 4)**: cuál de cuatro cantidades es creíble para un objeto (4 opciones).

## Cotas de realismo
Ej. 1: ≤ 2 decimales, 0,01 a 99999. Ej. 2: cotas por contexto (`COMBOS2`, comprobadas con `llenadoDentroDeCota`), tiempo de 1 a 999 min con un decimal como mucho. Ej. 4: solo la correcta cae en el intervalo creíble; los distractores son 10, 100 o 1000 veces mayores o menores.

## Distractores (regla de oro)
Ej. 3: las opciones tienen magnitudes distintas entre sí y ninguna vale para la situación; no se mezclan volumen y capacidad. Ej. 1 y 2 (campo libre): cada error candidato da un valor distinto de la correcta y de los demás, y no se acepta como correcto.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); un test comprueba que `esReservado` es falso.

## Ejercicios de varios pasos
Ej. 1 (si es de m³ a L, dos saltos) y ej. 2 (volumen → litros → tiempo). Cada «No lo sé» da los pasos y acaba con la solución.

## Situaciones excluidas
`camion`, `hoyo` y `ducha` de `SITUACIONES_MEDIDA` tienen doble lectura (volumen o capacidad). Propuesta: reformularlas en `_comun/cuerpos.js`.

## Roturas a propósito
Una: cambiar el factor de cm³ en la segunda vía del ej. 1 hizo fallar 2 tests; restaurado.

## No comprobado
- Chrome a 375 y 1200 px en es y en: no lo he abierto en el navegador. Solo pruebas de lógica, textos y ayuda.
- Ningún dedo real en un móvil.

## Una prueba de un minuto
Abre `practicas/2e-capacidad/?probar=1`, entra en el ejercicio 2 y escribe `1` (fallo): mira la pista y los pasos. Luego el ejercicio 4 con «No lo sé».
