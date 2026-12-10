# ENTREGA · tarea 278 · Generadores de geometría de la app principal

Sesión `s-20261210T080657-56e15009` · commit `fe1cb912` · `npm test` 3317/3317 (el test nuevo, 40 pruebas, con 3000 ítems por subtipo).

## 1. Mapa de lo que había (recorrido con 20 000 semillas por generador, versión de `4ea8fe9c`)

| Generador | Sin `items`/`SUBTIPOS` | Casos que rompían una regla |
|---|---|---|
| `angulos.js` | sí | complementario/suplementario: 995 de 11 462 con el dato fuera de la cota del acta (a menos de 5° de 90° o 180°, o de 1° a 4°); **todos** (11 462) llevaban una opción negativa (`a − 90`, `a − 180`); clasificar: 302 de 8 538 con un dato fuera de cota; sin ángulo completo |
| `perimetros_areas.js` | sí | las opciones no llevaban unidad (20 000 de 20 000): `40 m` y `40 m²` no se podían enfrentar; floats con `tex()`; π redondeado; sin contextos ni cotas; sin cambio de unidad, hectárea ni «¿perímetro o área?» |
| `poligonos_triangulos.js` | sí | 628 de 7 345 con los ángulos fuera de cota; lados siempre ordenados de menor a mayor; polígonos solo hasta el octógono; sin desigualdad triangular |
| `teorema_pitagoras.js` | sí | 2 499 de 20 000 con una terna que el acta no admite (20-21-29); 13 992 de 20 000 con una hipotenusa no admitida (hasta 290 cm con el multiplicador 1-10); sin contextos, sin decimales de terna |

## 2. Subtipos (`items` contra el inventario aprobado; el test los valida si está el .tsv)

| Generador / subtipo | `items` | Ejemplo |
|---|---|---|
| angulos / complementario, suplementario | U8-1C-06 | «¿Cuál es el ángulo complementario de 63°?» → 27° |
| angulos / clasifica (agudo, recto, obtuso, llano, completo) | U8-1C-04 | «¿Cómo se llama un ángulo de 180°?» → Llano |
| angulos / triangulo_falta | U8-1C-08 | 78° y 23° → 79° |
| angulos / cuadrilatero_falta | U8-4C-14 | 100°, 67°, 57° → 136° |
| perimetros_areas / perimetro_rectangulo, perimetro_cuadrado | U8-1C-10 | habitación 4 m × 6 m → 20 m (frente a 24 m²) |
| perimetros_areas / area_rectangulo, area_cuadrado | U8-2C-05 | baldosa de 22 cm → 484 cm² |
| perimetros_areas / area_triangulo | U8-2C-07 | base 10 cm, altura 9 cm → 45 cm² |
| perimetros_areas / longitud_circunferencia | U8-1C-11 | r = 3 cm → 18,84 cm |
| perimetros_areas / area_circulo | U8-2C-11 | r = 3 cm → 28,26 cm² |
| perimetros_areas / perimetro_o_area | U8-2A-03 | rectángulo en contexto, pide perímetro o área |
| perimetros_areas / cambio_superficie | U8-2C-02 | 59 m² → 5 900 dm² |
| perimetros_areas / hectarea | U8-2C-03 | 31 000 m² → 3,1 ha |
| poligonos_triangulos / lados_triangulo (exclusiva) | U8-4C-06 | «Un triángulo de lados 5, 7 y 9 cm es isósceles» → Incorrecto |
| poligonos_triangulos / angulos_triangulo | U8-4C-07 | acutángulo, rectángulo, obtusángulo |
| poligonos_triangulos / existe_triangulo | U8-4C-09 | lados 2, 3 y 7 → no existe |
| poligonos_triangulos / numero_lados (3 a 10) | U8-4C-01 | 7 lados → Heptágono |
| teorema_pitagoras / hipotenusa, cateto (figura) | U8-3C-02, U8-3C-06 | catetos 3 y 4 → 5 cm |
| teorema_pitagoras / contexto_hipotenusa, contexto_cateto (cable, cometa) | U8-3A-02 | poste de 6 m y cable → 10 m |
| teorema_pitagoras / diagonal_rectangulo, lado_desde_diagonal | U8-3C-07 | parcela 12 m × 16 m → diagonal 20 m |
| teorema_pitagoras / decimales_hipotenusa, decimales_cateto | U8-3C-03 | 4,5 y 6 → 7,5 cm |
| teorema_pitagoras / escalera, escalera_altura | U8-3A-02 | pie a 0,7 m y altura 2,4 m → 2,5 m |

Distractores: todos con error con nombre y con paso erróneo; las opciones llevan **valor + unidad** (`20 m` ≠ `24 m²`), así que la clave distingue longitud de superficie. Los pools son de más de tres y se barajan antes de pasarlos a `construirOpciones`; se filtran los que valen como la correcta o no son posibles (nunca un ángulo negativo).

## 3. Contextos y cotas (`src/ejercicios/contextos_geometria.js`; el test las comprueba en 3000 ítems por subtipo)

| Contexto | Cota |
|---|---|
| habitación (rectángulo / cuadrado) | lados 2-8 m |
| aula | 6-10 m |
| campo de fútbol | 90-120 × 45-90 m |
| huerto / parcela | 10-200 m |
| mesa | 100-200 × 60-99 cm |
| baldosa | 20-60 cm |
| figura sin contexto | lados 2-30 cm |
| ruedas, pizzas, rotondas (círculos) | d 50-70 cm, 20-50 cm, 20-60 m |
| fincas, cultivos, parques (hectáreas) | 0,1-50 ha |
| cable | hip 5-20 m |
| cometa | cuerda 10-50 m |
| diagonal de parcela | hip 10-100 m |
| escalera | 2-6 m con el pie a 0,5-2 m y nunca más lejos que alta |
| ángulos | 5°-175°, a 5° o más de 90° y de 180° salvo que valgan justo eso |

Pitágoras solo con 3-4-5, 5-12-13, 8-15-17, 7-24-25 y múltiplos de hipotenusa 20, 25, 30, 40, 50 o 100 (14 ternas), y sus versiones por 0,1 y 0,5 (17 ternas con decimales). Ninguna raíz inexacta.

## 4. Qué se dejó fuera y propuestas

- Semicírculo (U8-1C-12) y el nombre más preciso de un paralelogramo descrito por sus propiedades (U8-4C-12): se quedan como propuesta, no entran en esta pasada.
- Ejes de simetría (U8-6C-03), reconocer catetos e hipotenusa (U8-3C-01), comprobar si un triángulo es rectángulo (U8-3C-04), ángulos opuestos por el vértice (U8-1C-07): se entienden mejor con figura o piden decisión de enunciado.
- En inglés, `aplicarNotacion` de `src/i18n` sigue cambiando `\cdot` por `\times` (ya señalado en la 233; fuera de esta tarea). El test mira el `tex` del generador.
- `docs/practicas-unidad8.md` aparece modificado en el árbol por otra sesión; no se ha tocado.
