# ENTREGA tarea 72 · GEO «Léelo en inglés» y «Caza el error»

Sesión s-20270101T234508-8d948b04. Hecho con dos subagentes Sonnet (uno por práctica), revisado y probado por la sesión principal.

## 2e-leelo-geo (4 ejercicios)
La palabra (55 términos en↔es) · La frase (medidas, semejanza y movimientos, en los dos sentidos) · La figura (SVG: hypotenuse/leg, similar, scale factor) · Completa (14 frases con hueco). Corregido un «undefined» en las frases con terna.

## 2e-errores-geo (4 ejercicios, tipo test con errores típicos como distractores)
Pitágoras (lado que falta) · Área y perímetro (6 formas) · Círculo, circunferencia, arco y sector · Semejanza (lado o razón de áreas k²).
Las fuentes daban 0-2 errores por ítem: se añadieron 9 errores propios con nombre y pista es/en; los ítems con menos de tres distractores se descartan.

## Tests
4 ficheros nuevos en tests/ (práctica + ayuda, por práctica). `npm test`: 5420 pasan, 0 fallos. Cada test roto a propósito falló y se restauró.

## Para la revisión del tema (75-83)
- `2e-semejanza` admite k² como 4/25; ese valor no se rechaza como opción correcta (el test solo acota distractores).
- En el ejercicio 3 de errores, la constante π de un distractor no la detecta ningún test al cambiarla.
- No se revisaron las prácticas de contenido del tema.

## No comprobado
Chrome (375 y 1200 px, es/en, «No lo sé»): no se ha hecho en esta sesión automática; lo mira la revisión del tema.
El número de ejercicios del catálogo (4) se mantiene; no hizo falta cambiarlo.
