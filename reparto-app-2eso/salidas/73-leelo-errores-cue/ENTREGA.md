# ENTREGA tarea 73 · CUE «Léelo en inglés» y «Caza el error»

Sesión s-20270101T235513-8e251fd5. `2e-errores-cue` la hizo un subagente Sonnet; `2e-leelo-cue` la sesión principal, que revisó y probó las dos.

## 2e-leelo-cue (4 ejercicios)
La palabra (22 términos en↔es con familias disjuntas, incluidos los 11 de la destreza) · Léelo (medidas como «five hundred and ten cubic metres» y fórmulas como V = 4/3·π·r³, en los dos sentidos; la coma decimal según el idioma) · La consigna (11 consignas de examen) · Completa (20 frases con hueco, sin artículo que delate).

## 2e-errores-cue (4 ejercicios, tipo test con errores típicos como distractores)
Áreas · Volúmenes · Compuesto o hueco · Litros y cm³. Reutiliza generadores y errores de las prácticas de contenido (sin tocarlas). En el cambio de unidad esas prácticas daban 0-3 candidatos por ítem: se añadieron 3 errores propios (`cero-de-mas`, `cero-de-menos`, `dos-ceros-de-mas`) con nombre y pista es/en.

## Tests
4 ficheros nuevos en tests/ (práctica + ayuda, por práctica). `npm test`: 5462 pasan, 0 fallos (salida 0). Cada test roto a propósito falló y se restauró.

## Para la revisión del tema
- En errores-cue, los ej. 1 y 3 rellenan a menudo con el distractor de dimensión (85-90 % de los ítems): los errores de procedimiento son pocos. Siempre hay al menos uno de procedimiento.
- El test de variedad de errores-cue ej. 4 pide 150 ítems distintos (salen 163), no 200-300.
- No se han visto errores en las prácticas de contenido.
- Ejercicios de varios pasos: ninguno.

## No comprobado
Chrome (375 y 1200 px, es/en, «Probar sin código», «No lo sé»): no se ha hecho en esta sesión automática; lo mira la revisión del tema.
El número de ejercicios del catálogo (4) se mantiene: coincide con el real, no hizo falta cambiarlo (catálogo no tocado).
