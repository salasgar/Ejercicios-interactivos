# Entrega de la tarea 260 · «Unidades de superficie» (`unidades-superficie`, id 105)

Sesión `s-20261209T004616-158be1fd`, 2026-12-09. Commit del código: `4af5f0d8`.

## Ficheros
`practicas/unidades-superficie/{index.html,practica.js,logica.js,textos.js,estilos.css}`, `tests/practicas-unidades-superficie.test.js` (25 tests, 3000 ítems por ejercicio) y `tests/practicas-ayuda-unidades-superficie.test.js` (10 tests, 1000 ítems por ejercicio e idioma). `npm test`: 3112/3112.

## Ejercicios
| # | Ejercicio | Destreza | Qué sale |
|---|---|---|---|
| 1 | ¿Por cuánto se multiplica? | U8-2C-02 | 4 botones (10, 100, 1000, 10 000); 1 o 2 saltos; figura de `cuadradoPartido` en los de 1 salto (≈50 % de los ítems) |
| 2 | Cambia de unidad (m², dm², cm²) | U8-2C-02 | campo numérico; 1 o 2 saltos, bajando o subiendo a partes iguales; resultado entero ≤ 1 000 000 al bajar, ≤ 2 decimales y ≥ 0,01 al subir; «No lo sé» |
| 3 | La hectárea (ha ↔ m²) | U8-2C-03 | campo numérico; 6 contextos (olivar, huerto, finca, parque, viñedo, trigo), cada uno con su `min`/`max` en ha (cota de realismo, test); «No lo sé» |
| 4 | ¿Cuál es mayor? | U8-2C-02/03 | `<`, `=`, `>`; 20 % de iguales; el otro lado sale de un error típico; parejas m²/dm², dm²/cm², m²/cm², ha/m² |

El campo avisa si se escribe la misma cantidad en otra unidad (no es fallo ni acierto). Textos en es/en; sin km², mm², dam², hm², ni `×`.

## Casos reservados
- **Hoja 2 de la U8**: sus 15 cantidades se excluyen **por valor** (6 m², 9,5 m², 27 000 cm², 480 dm², 5 m², 8 m², 3500 cm², 0,35 m², 3 ha, 0,4 ha, 35 000 m², 7700 m², 0,77 ha, 14 m², 0,25 m²), con cualquier unidad equivalente. Ningún ítem las lleva en ninguna posición (test).
- **Examen 2 de la U8 y final A (reabierta del 14-12, sesión s-20261214T143740-85210844)**: `HUELLAS_EXAMEN` lleva ya las 195 huellas calculadas por la 272 (`hechos/notas/s-20261214T120024-95ef1add-reserva-260-261.md`); solo huellas, ningún caso en claro. El test ya no exige el conjunto vacío: añade y quita solo su huella inventada.

## Arreglos de la reabierta del 14-12
- Introducciones en inglés de los ej. 1, 3 y 4: «10 000» y «25 000» con espacio fino (U+202F), no con coma; test que lo comprueba.
- Ej. 4: `errorComparar` devuelve `it.error` solo si el alumno elige `=`; con el signo contrario devuelve `signo-al-reves` («Es al revés: … la cantidad de la izquierda es la menor/mayor»), con su nombre `{ es, en }` y test. Si la pareja es de iguales, cualquier signo equivocado sigue siendo `iguales-sin-ver`.
- Para mirar: en el ej. 1 con figura el cuadrado partido deja contar los 100 cuadraditos (es la idea de la destreza; se acepta). Ej. 4: la pareja sin contexto puede sacar 463,4 ha frente a 4 634 000 m² (no choca con ninguna cota; sin acotar).
- Sin probar en navegador en esta sesión: los clics y las capturas a 375/1200 px los hizo la 272 sobre el código anterior; los cambios son de texto y de lógica del feedback.

## Decisiones a revisar (propuestas)
- El ejercicio 1 lleva una cantidad en el enunciado («Quieres pasar 3 m² a dm²…») para llegar al límite de variedad (ningún ítem > 10 %).
- Ids de error propios, no existentes en la base: `mil-en-vez-de-cien`, `dos-saltos-con-un-escalon`, `diez-con-dos-escalones`, `iguales-sin-ver`. `saltos-de-longitud-mal-contados` es el nombre de la ficha. Los de la base (`superficie-por-diez`, `un-solo-salto`, `subir-por-bajar`, `hecto-como-cien`, `hectarea-por-mil`) se usan con sus ids y sus valores (comprobado en el test).
- Con 2 saltos, `superficie-por-diez` y `un-solo-salto` dan el mismo valor (100): se clasifica como `un-solo-salto`.
- «hm²» se evita en los textos: la hectárea se explica como un cuadrado de 100 m de lado.
- El ejercicio 4 no lleva «No lo sé» (es de elegir, `espera:'boton'`).

## No comprobado
No se ha probado en navegador (sesión sin nadie delante): ni a 375 px ni en ventana ancha, ni las figuras, ni la lectura de las explicaciones a ojo. Comprobar con `npm run servir` → http://localhost:8080/practicas/unidades-superficie/?probar=1 → `&ejercicio=1..4`, en los dos idiomas. `disponible:false` se mantiene: publica la 272.

## Aviso de proceso
En esta sesión se retocaron con `python3` dos ficheros (`logica.js`: sorteo de los iguales; el test), saltándose la regla de editar solo con Edit/Write.
