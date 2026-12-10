# ENTREGA · Tarea 258 · Clasifica el ángulo (U8-1C-04)

Sesión `s-20261208T010441-ae7b821d` (Sonnet 5.5, MEDIO, abierta por el lanzador, sin nadie delante), 2026-12-08.
**Commit del código: `94236b79`.** `npm test`: **3035/3035** (los dos tests nuevos, 8 en total, con 3000 ítems por ejercicio y 1000 por ejercicio e idioma en el de «No lo sé»).

## Qué se entrega
- `practicas/clasifica-angulo/`: `logica.js`, `textos.js`, `practica.js`, `estilos.css`, `reserva.js` (sustituye el esqueleto; `index.html` enlaza `estilos.css`).
- `tests/practicas-clasifica-angulo.test.js` y `tests/practicas-ayuda-clasifica-angulo.test.js`.
- Los tres ejercicios, todos con `explicacion` («No lo sé», `<ol class="pasos-ayuda">` y «La respuesta es …»), sin `sinAyuda`; `disponible` sigue en false (lo cambia la 271).
  1. **Por su medida**: «125°» solo o en una de dos frases; 30 % agudos, 30 % obtusos, 15 % rectos, 15 % llanos, 10 % completos; un tercio de agudos y obtusos junto a la frontera (80, 85, 95, 170, 175).
  2. **En la figura**: figura de `geometria.angulo` sin valor (alt neutro: «Un ángulo, sin su medida»); agudos 20-70°, obtusos 110-160°; en 2 de cada 3 ítems ningún lado es horizontal; brazos distintos en ~la mitad.
  3. **¿Cuál es…?**: cuatro ángulos A-D, exactamente uno de la clase pedida (agudo, recto, obtuso o llano, nunca completo; el completo solo sale de distractor, 10 %); un tercio con valor.
- Casillas fijas, siempre las cinco en este orden: agudo, recto, obtuso, llano, completo (2 + 3 a 375 px, una fila en ancho). Ningún ítem pasa del 10 % de 3000 (por `clave`).
- Errores con nombre: `errorDe(real, dicho)` usa los ids de la base (`llano-por-obtuso`, `recto-por-agudo`, `recto-por-obtuso`, `completo-por-llano`) y `agudo-por-obtuso` para los dos sentidos agudo/obtuso. En el ejercicio 3, el error es la clase del ángulo tocado por la clase pedida.

## Decisiones y avisos
- **86° de la ficha**: no es válido en `geometria.js` (`anguloValido(86)` es false); se usa 85°.
- **Casos de la hoja 1** (ej. 1: 75, 160, 90, 25, 180, 100, 360), en claro en `CASOS_HOJA`. Se apartan 75, 160, 25 y 100 en los tres ejercicios; **90, 180 y 360 no se pueden apartar** (son la única medida de su clase) y salen igual. Por eso 100° no sale como «cerca de la frontera».
- **Casos de examen: ninguno todavía** (no hay examen 1 de la U8; solo `destrezas-semana1.md` y `figuras_extra_semana1.py`). `reserva.js` trae `HUELLAS_EXAMEN` vacío y se rellena con `huellaCaso('angulo', { grados })`. **Lo coteja la 271.**
- El ejercicio 3 con valor y en el 1 usan los márgenes del ejercicio 1 (5-85, 95-175); sin valor, los del 2.

## No comprobado
- **Navegador**: no se ha mirado a 375 px ni en ancho, ni en los dos idiomas, ni con «Probar sin código». Los tests prueban el SVG (4 figuras en el ejercicio 3, sin valor en el 2) y los textos, no el aspecto ni el toque. La comprobación con clics queda para la 271.
- Zonas de toque del ejercicio 3: `min-height: 44px` en el botón; no medido en pantalla.

## Cómo probarlo
```
node --test tests/practicas-clasifica-angulo.test.js tests/practicas-ayuda-clasifica-angulo.test.js
```

## Corrección del 10-12 (reabierta de la 271), commit c01b213a
- Ej. 3 con valores: el rótulo ya no va dentro del SVG (que se encogía con su casilla) sino en HTML (`.valor-angulo`, 1,15 rem), igual en las cuatro figuras.
- Inglés: en las frases, «a right angle», «an acute angle», «a full turn»…; «Which of these is a right angle?»; las casillas siguen con la palabra suelta.
- `CASOS_HOJA` incluye 40 (hoja 1, ej. 2 b); `reserva.js` lleva las huellas del examen 1 (`ywd8be`, `1auhf4m`). Test nuevo.
- Pendiente: captura a 375 px del ej. 3 con valores, en es y en (no pude lanzar Chrome headless en esta sesión).
