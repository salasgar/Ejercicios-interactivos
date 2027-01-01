# ENTREGA · Tarea 53 · «Decimales periódicos» (`2e-decimales-periodicos`)

Sesión s-20270101T181417-47436ded (P2E T53, MEDIO).

**Ficheros**: `practicas/2e-decimales-periodicos/{logica,textos,practica,reserva}.js`, `estilos.css`;
`tests/practicas-2e-decimales-periodicos.test.js`, `tests/practicas-ayuda-2e-decimales-periodicos.test.js`.

**Ejercicios** (destreza): 1 «¿Exacto o periódico?» (2E-FRD-14, tres botones) · 2 «Notación y partes» (2E-FRD-15, un campo con las
cifras) · 3 «Fracción generatriz» (2E-FRD-17, dos casillas; vale toda fracción equivalente) · 4 «¿Qué forma conviene?» (2E-FRD-19, tres opciones).

**Cotas de realismo** (comprobadas por test): ver cabecera de `logica.js`. Reparto de 5 a 60 € entre 3 a 9 personas; tarta y carrera, a de b con b de 3 a 12.

**Casos reservados**: `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos; test que reserva una huella a propósito.

**Varios pasos**: ninguno; cada ítem pide una sola cosa.

**Tests**: los dos nuevos y `practicas-no-lo-se`/`practicas-cursos` en verde; `npm test` salió con código 0 (4916 pasan, 0 fallan).
Roto a propósito una vez cada uno: cota del ejercicio 1 (`MAX_DEN_MOSTRADO` a 50) y opciones repetidas del ejercicio 4: ambos hacen fallar el test.

**Decisiones y propuestas**
- Ejercicio 4: el criterio objetivo es «dar el valor exacto, sin redondear»; solo la fracción lo cumple (el decimal y el porcentaje son redondeos de un periódico). Elegir «la forma más cómoda» en abstracto daría dos respuestas válidas. Propuesta: si se quiere trabajar también fracción/decimal/porcentaje como contexto cotidiano, que lo cubra `tres-escrituras` de 1.º.
- Ejercicio 2: el anteperiodo y el periodo no empiezan por 0 salvo que sean de una sola cifra (no sale 0,05(3)), porque el campo numérico perdería el cero inicial. El periodo es siempre mínimo (ni «33» ni «1212»).
- Ejercicio 3: se acepta cualquier fracción equivalente (regla 1), aunque el enunciado dice «simplifícala si puedes». **Pregunta abierta de la 01**: si el departamento no da la generatriz, ocultar el ejercicio 3 con `ocultos` en el catálogo (lo hace la 84, no esta ficha).
- El arco del periodo es `text-decoration: overline` (no hay figura SVG); el texto alternativo del decimal lo dice con paréntesis, sin dar la parte preguntada.

**No comprobado**: Chrome (375 y 1200 px, ES/EN). El Chrome sin pantalla no devolvió nada en esta sesión automática; lo mira la revisión del tema (75-83). Prueba en un minuto: `npm run servir` → `http://localhost:8080/practicas/2e-decimales-periodicos/` con «Probar sin código».
