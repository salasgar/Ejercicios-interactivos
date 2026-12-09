# Entrega de la tarea 267 · «¿Qué movimiento es?» (`que-movimiento`)

Sesión `s-20261209T013623-b494c758`, 2026-12-09. Commit del código: 5e6a1e23.

## Ficheros
`practicas/que-movimiento/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}` (sustituyen el esqueleto de la 257; `index.html` sin cambios), `tests/practicas-que-movimiento.test.js` (15 tests) y `tests/practicas-ayuda-que-movimiento.test.js` (4 tests). `npm test` completo: 3203 en verde.

## Ejercicios
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | ¿Qué movimiento es? | F y F′ sin ayudas: traslación, giro (90° horario/antihorario o 180°) o simetría (eje vertical u horizontal); un tercio de cada |
| 2 | Elige la imagen | cuatro figuras: la traslación, el giro, la simetría de F, y una que no es congruente; se pregunta por una de las tres |
| 3 | Descríbelo | (a) los cuadros de una traslación (dos campos con su sentido; a veces un eje vale 0) o (b) el giro (90° horario, 90° antihorario o 180°) |

Destreza nuclear `U8-5C-11`; `U8-5C-12` (ejercicio 3) es propuesta no nuclear. «No lo sé»: el ejercicio 3 declara `noLoSe` «No sé hacerlo» / «I don’t know how»; los otros usan la etiqueta por defecto; ninguno usa `sinAyuda`. `disponible` sigue en false (publica la 275).

## Decisiones a revisar (propuestas)
- **Ids de error locales** (la base solo trae `simetria-por-giro-180`, `traslacion-por-simetria`, `sentido-contrario`, `180-por-90`, `izquierda-por-derecha`, `arriba-por-abajo`): `simetria-por-giro-90`, `giro-por-simetria`, `giro-por-traslacion`, `simetria-por-traslacion`, `traslacion-por-giro`, `no-congruente`, `${rol}-por-${pedido}` (ej. 2), `contar-desde-otro-vertice`, `otro-valor`, `90-horario-por-180`, `90-antihorario-por-180`. Si la base los nombra distinto, manda la base.
- **Todo «90°» lleva su sentido** (horario/antihorario; clockwise/anticlockwise); 180° no lo necesita.
- **Simetría con desplazamiento a lo largo del eje 0**: si no, es una simetría deslizada y `tipoDeMovimiento` no la reconoce.
- Sin coordenadas, sin 270°, sin composición; cuadrícula como mucho 12×8.

## Casos reservados
`reserva.js` vacío (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = new Set()`): la hoja 5 y el examen 5 de la U8 no existen aún; la 275 los cotejará. La huella es `huellaCaso('movimiento', {clave})`; el mecanismo está probado.

## No comprobado
- Navegador: solo capturas headless a 375 px: en inglés carga y se ve la introducción y los tres ejercicios; la de español se quedó en «Cargando…» (límite de tiempo virtual). **Sin clics** en los ejercicios (figuras a 375 px, campos y botones de dirección del 3a, «No lo sé»). Lo hace la tarea 275: `npm run servir` → /practicas/que-movimiento/?probar=1, `?ejercicio=1..3`, los dos idiomas.
