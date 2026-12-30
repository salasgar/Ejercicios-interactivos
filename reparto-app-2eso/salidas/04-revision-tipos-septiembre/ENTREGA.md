# Entrega de la tarea 04 del reparto P2E: revisión de los tipos de 2.º de septiembre

Sesión s-20261230T172643-b431b937 («P2E T04 (MEDIO)»), 2026-12-30. El documento completo es `docs/revision-tipos-2eso.md`.
No toca código ni tests. `tests/distractores.test.js`: 3/3 en verde.

## Veredictos

- **Tal cual**: `proporcionalidad`, `porcentajes`, `ecuaciones_primer_grado`, `teorema_pitagoras` (ya son de 1.º, al día).
- **Con cambios**: `potencias`, `operaciones_racionales`, `polinomios`, `ecuaciones_segundo_grado`, `sistemas_ecuaciones`, `estadistica`.
- **Descartar**: ninguno.

## Lo que hay que saber

1. **Dos fallos de «dos respuestas correctas»**, hallados por fuerza bruta (`recuento-salida.txt`, `comprobar-*.mjs`):
   `ecuaciones_segundo_grado` (`x²+x−2=0`: `−2, 1` y `1, −2`; 75 de 20 000 ejercicios) y `potencias`
   (`(2ⁿ)²`: `2²ⁿ` y `4ⁿ`; 16 de 3000). El de `potencias` está en un archivo que usa también 1.º: avisar a esa sesión.
2. **Feedback genérico**: `polinomios` 42 %, `operaciones_racionales` 39 %, `potencias` 27 %. Los demás, 0 %.
3. **Variedad escasa**: `teorema_pitagoras` 158 enunciados, `ecuaciones_segundo_grado` 274 (de 3000 semillas).
4. **Sin ids del inventario**: ningún tipo enlaza con `2E-…`; la 05 decide cómo.
5. «No lo sé», contador y «Caza el error» no son de los tipos: los pone la práctica.

## Para la 05

Las decisiones están en el último apartado del documento. Ninguna es bloqueante.
