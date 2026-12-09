# Entrega de la tarea 262: «¿Hipotenusa o cateto?» (`hipotenusa-o-cateto`)

Sesión: s-20261209T010610-db7e7359. `disponible: false` se mantiene (la 273 la publica).

## Ficheros
`practicas/hipotenusa-o-cateto/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}`,
`tests/practicas-hipotenusa-o-cateto.test.js`, `tests/practicas-ayuda-hipotenusa-o-cateto.test.js`.
Sustituyen el esqueleto de la 257. No se ha tocado `_comun/`, catálogo, portada, registro ni docs.

## Ejercicios (destrezas U8-3C-01 y U8-3A-03, catálogo 107)
1. **Señala la hipotenusa.** Triángulo con los lados rotulados con letras (m, n, p, q, r, s, t; nunca a, b, c, h ni x) y botones con esas letras más «No tiene: no es un triángulo rectángulo». El 25 % no es rectángulo (todos sus ángulos a 15° o más de 90°, comprobado con enteros); el resto son ternas del acta en tres posiciones: hipotenusa abajo, girado 0/90/180/270 y girado en ángulo libre. El alt no dice cuál es la hipotenusa.
2. **¿Se suma o se resta?** Triángulo rectángulo en cm (contexto `figura`) con la x en la hipotenusa o en un cateto (50/50); dos botones «Se suman / Se restan los cuadrados». La explicación escribe el planteamiento sin acabar la cuenta.
3. **Elige el planteamiento.** Escalera, cable-poste, cometa, rampa y árbol con su triángulo (x en lo que piden, hipotenusa o cateto al 50 %); cuatro ecuaciones con los números en el mismo orden: la buena, la operación contraria, sin cuadrados y sin el cuadrado de la x. La explicación hace toda la cuenta y acaba con la frase de respuesta con su unidad.
- «No lo sé»: los tres llevan `explicacion` (la figura va en la del 3); ninguno usa `sinAyuda`.
- Errores registrados: ej. 1 `el-lado-de-abajo`, `cateto-por-hipotenusa`, `no-ve-el-angulo-recto`, `el-mas-largo-sin-angulo-recto`, `lado-sin-angulo-recto` (`el-lado-de-abajo` y `el-mas-largo-sin-angulo-recto` son de la base; los otros tres, locales); ej. 2 `restar-buscando-hipotenusa`, `sumar-buscando-cateto`; ej. 3 esos dos más `sin-cuadrados` y `sin-cuadrado-en-la-x`.

## Casos reservados
`reserva.js` está vacío (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = new Set()`): la hoja 3 y el examen 3 de la U8 no existían el 9-12 (solo hay `destrezas-semana3.md`). `esReservado(t)` recibe `[cateto, cateto, hipotenusa]` en décimas y la 273 debe rellenarlo antes de publicar. Un test prueba el mecanismo con casos inventados que se quitan al acabar.

## Propuestas / decisiones
- Letras de los lados: nunca a, b, c ni h en pantalla, para que no se confundan con la ecuación (`x² = …`).
- El ej. 3 enseña la figura solo en la explicación y en el fallo: el enunciado de la base ya trae los datos y verla antes casi daría el planteamiento. Si en la revisión a mano parece pobre, basta añadir `figuraPlanteaHtml` a `enunciadoPlanteaHtml` en `practica.js`.
- Las 54 ternas del acta valen en el ej. 1 (no se ven las medidas); el 2 y el 3 usan las de la cota de su contexto.

## Verificación
- `npm test`: 3157/3157. Propios: 14 tests nuevos (ternas y letras, 25 % sin ángulo recto, cada error con su opción, cuatro planteamientos distintos y ninguno en `equivalentes` salvo el bueno, cotas, variedad < 10 % con 3000 ítems, reserva, explicaciones es/en acabadas en «La respuesta es / The answer is», sin «×» ni «∠»).
- Figuras: renderizadas una muestra de 18 en Chrome headless (letras legibles, ángulo recto marcado, giros correctos).
- **No comprobado:** el uso con clics (375 px y ancho, aciertos, fallos y «No lo sé»). Chrome headless sí se lanzó, pero la página se quedó en «Cargando…» sin llegar a pintar (probablemente espera a Firebase/código; no se insistió). Mirar sobre todo los botones de letras del ej. 1 y las cuatro ecuaciones del ej. 3 a 375 px.

## Probarla en 1 minuto
`npm run servir` → http://localhost:8080/practicas/hipotenusa-o-cateto/ → «Probar sin código» (`?probar=1`) → `?ejercicio=1..3`; acertar, fallar y pulsar «No lo sé» en cada uno.
