# ENTREGA · Tarea 281 · Versión breve de las tareas y plazos propios por alumno

Sesión `s-20261214T120011-d9145b09` (PU2 T281, ALTO), 14-12-2026, de 12:00Z a 14:38Z. Commit del código: **`9dda1aaa`**
(subido a `main`: al publicarse en GitHub Pages queda en la web, **pero no cambia nada para nadie** hasta los dos pasos de
Juan Luis del final). Sin nombres de alumnos en el repositorio: «el alumno de la versión breve».

## Qué hace

- **La marca del alumno** va en su documento de asignaciones (`practicas-espacios/<uid>/asignaciones/<código>`), junto a
  `tareas`: `breve: true` (todas sus tareas en versión breve) y, además de lo que pedía la ficha, **`plazos`**
  (`{ '<id de tarea>': 'AAAA-MM-DD' }`): su propio plazo en algunas tareas. Esto es lo que pedía la nota del 11-12 (tarde)
  para las tareas pasadas con fecha nueva, y cabía aquí: no hace falta otra ficha.
- **`tareaPara(tarea, alumno)`** (`practicas/_comun/tareas.js`) devuelve la tarea tal como es para ese alumno: sin marca,
  el mismo objeto; con `breve`, `estrella` = los de `breveDeTarea`, sin elegir ni reto (`versionBreve: true`); con plazo
  propio, `hasta` = su plazo (`plazoPropio: true`) y sin `asignada` (es obligatoria para él). Pasan por ella: la página
  de la tarea (`semana.js`), la portada, el panel (`juntarTareas`: notas, retrasos, «Obligatorias»), el informe diario
  y la pestaña «Hoy» (`agregar`) y las notas para Classroom (`notasDeTarea`, que usa `~/.claude/lanzador/notas_tarea_app.mjs`).
- **Qué ejercicios lleva**: el campo opcional `breve` de la tarea (lista de `[slug, n]` de sus ★ o de elegir, entre 2 y la
  mitad redondeada hacia arriba de los que cuentan; lo valida `erroresTareas`). Sin el campo, `breveDeTarea`: los primeros
  ★ hasta esa mitad (si no hay bastantes ★, los primeros de elegir). Admite `evitar(slug, n)` para la **283** (apartar los
  ejercicios de varios pasos del reparto por defecto); probado.
- **Alumno**: con la marca ve solo sus ejercicios, todos con ★, «Termina los 5 ejercicios con ★. Son 100 puntos.», y
  ninguna palabra de «breve» o «adaptada». Lo hecho antes en ellos cuenta; lo de los demás no se borra, solo deja de contar.
  **Cuota**: su documento de asignaciones se lee, como antes, siempre en las tareas `asignada`, y en las demás **como mucho
  una vez cada 30 min** por aparato (`tocaLeerAsignacion`; copia en `localStorage`, `practicas.alumno.<código>`). Su
  aparato se entera de la marca la primera vez que entra después de guardarla, o en media hora como mucho.
- **Panel**: en «Asignar tareas», dos columnas nuevas por alumno, **«Versión breve»** (casilla) y **«Plazos propios»**
  (texto: `5: 15/01/2027, 6: 22/01/2027`; se comprueban todos antes de guardar nada). La tabla sale aunque no haya tareas
  `asignada`. Al guardar se pasa la marca entera (antes `setDoc` reescribía el documento con `tareas` y la habría borrado).
  Si la nube lo rechaza por las reglas, el aviso dice que faltan por publicar. En los resultados, la nota del alumno
  marcado lleva «(b)» (`title="versión breve"`) o «(plazo dd/mm)»; en el CSV, «(versión breve)» en el estado.
- **Editor de tareas**: columna «Versión breve» en el formulario; debajo, la frase con los ejercicios que llevará (los
  marcados o, si no hay, los del reparto por defecto). Se puede cambiar aunque la tarea esté bloqueada (no va en el código).
- **Código de resultado de la tarea** (respaldo de 20 caracteres): no cambia; se calcula siempre sobre la tarea entera. De
  un alumno marcado la nota sale de la nube. En el panel, un código suyo con sus ejercicios hechos también da la versión
  breve cumplida (cada ejercicio se mira por su sitio en la tarea entera).
- **Reglas** (`firestore.rules`): `asignaciones` admite `breve` (bool) y `plazos` (mapa, ≤ 1023 claves). **Sin publicar.**
- **Docs**: «Alumnos con menos ejercicios (versión breve) y plazos propios» en `docs/practicas-guia-profesor.md`, y el
  párrafo de «Asignar tareas» en `profesor.html`.

Ficheros: los de la ficha más **`src/firebase.js`** (`guardarAsignacion` con la marca), que la ficha no citaba y sin el
que el panel borraba la marca al guardar (nadie más lo tenía reclamado). `profesor-hoy.js` no ha hecho falta tocarlo (usa
`agregar` y `asignacionesAMapa`). Fuera del repositorio: **`~/.claude/lanzador/notas_tarea_app.mjs`** (la ficha lo
situaba en `comun/gestion/` de los apuntes, donde no hay nada que calcule notas de la app): lee también `asignaciones`
(pocos documentos; con la caché, solo los cambiados) y pasa la marca a `notasDeTarea`; cada fila de un alumno marcado
lleva `breve: true` y, con plazo propio, `hasta`. Copia del anterior: `notas_tarea_app.mjs.bak-20261214-breve`. Sin
commit en los apuntes: no se ha tocado nada allí.

## Cómo se ha probado

- `tests/practicas-breve.test.js` (19 tests): reparto por defecto (6 ★ + 4 → 5; pocas ★; tareas de 1, 2 y 3 que cuentan;
  `evitar`), `tareaPara` (breve, plazo propio, las dos, tarea 1, `asignada`), `estadoTarea` sobre la versión breve (100 y
  cumplida con los suyos; 40 y 52 a medias; 0 con lo de fuera; día de entrega), todas las tareas de la plantilla, la
  validación del campo y su ida y vuelta por `configAJSON`, `leerAsignacionRest`, la copia en el navegador y los 30 min,
  `juntarTareas` (marcado 100 «breve», el otro 50 como siempre; con código de la tarea; plazo propio a tiempo frente a
  «con retraso»), los plazos escritos en el panel, el editor, `agregar` y `notasDeTarea`, que los cinco ficheros llamen a
  `tareaPara` y las reglas.
- `npm test`: **3342/3342**.
- **Clics de verdad** en Chrome sin ventana (CDP), a **375 y 1200 px**, con **Firestore simulado** (las peticiones a
  googleapis.com se contestaban desde el guion: nada tocó la nube real), con la tarea 20 de Juan Luis y dos códigos
  inventados con el mismo progreso (los 5 primeros ★ hechos): el **marcado** ve «★ 5 de 5 · 100 de 100 puntos · ¡Tarea
  cumplida!», «Obligatoria ✓ Entregada», 5 ejercicios y la portada «✓ ¡Tarea cumplida!»; el **otro**, «★ 5 de 6 · a
  elegir 0 de 4 · 50 de 100 puntos», 16 ejercicios, como antes. El botón del primer ejercicio abre
  `que-fraccion/?…&ejercicio=1&semana=20&num=1` (el ejercicio dentro de la tarea). Sin errores de consola. La
  asignación se leyó una vez por código y página nueva, no en cada carga.
- **No se ha probado con clics** el panel del profesor (hace falta entrar con Google): lo cubren los tests de sus funciones.
- Compatibilidad con los demás alumnos: sin marca, `tareaPara` devuelve el mismo objeto, y los tests de siempre (las 3323
  anteriores) siguen en verde sin tocar ninguno. No se ha comparado con una copia de datos reales: la única en
  `copias-firestore/` es del modo antiguo (2-11), anterior a los espacios.

## Punto 9: qué ejercicios lleva cada tarea de Juan Luis (propuesta)

Criterio de la ficha: uno por destreza de la semana, el más básico; nunca un «Léelo» largo ni uno de escribir mucho.
Hoy ninguna tarea declara `breve`: todas usan el reparto por defecto (los primeros ★). Leída su configuración el 14-12
(una lectura). En la U3 y la U2 son las tareas pasadas que tiene que rehacer el alumno (las de su plan: 1, 2, 3, 17, 18, 19).

| Tarea | Por defecto (los primeros ★) | ¿Vale? | Propuesta |
|---|---|---|---|
| 1 · U2 S1 | divisores 4, recta 1, recta 2, rectángulos 2, semáforo 1 | sí | — |
| 2 · U2 S2 | criba 2, semáforo 3, árbol 1, árbol 2, divisiones 1 | casi | árbol 2 («¿Está terminada?») → divisiones 2 (la forma de potencias) |
| 3 · U2 S3 | venn 1-4, imposibles 1 | sí | — |
| 4 · U2 S4 | clasificador 2, reloj 2, baldosas 1 y 2, errores 1 | sí (problemas: es la semana) | — |
| 15 · parchís | fichas 1-4 | no: se queda sin m.c.d. ni m.c.m. | fichas 1, 3, 7, 8 (no está en su plan de tareas pasadas) |
| 16 · U3 S1 | termómetro 1 y 3, opuestos 2, situaciones 3, saltos 1 | sí | — |
| 17 · U3 S2 | saltos 4 y 5, dos-signos 2 y 3, signos-producto 1 | sí | — |
| 18 · U3 S3 | los 5 ★ (potencias-enteros 1-3, jerarquía-enteros 3, ortografía 3) | sí; lleva la ortografía | si se quiere sin ortografía: ortografía 3 → el primero de elegir |
| 19 · U3 S4 | los 5 ★ (errores3 1-2, variación 1 y 5, ortografía 4) | sí; lleva la ortografía | ídem |
| 20 · U4 S1 (en curso) | qué-fracción 1 y 4, equivalentes 1 y 4, simplifica 3 | sí | — |
| 21 · U4 S2 | fracción-de 1 y 4, suma-resta 1-3 | sí | — |
| 22 · U4 S3 | fracción-de 5, multiplica-divide 1-4, combinadas 1 | sí | — |
| 23 · U5 S1 | lee-decimales 1-3, compara-decimales 1 y 2 | casi: falta redondear | compara-decimales 2 (ordena) → compara-decimales 4 (redondea) |
| 24 · U5 S2 | suma-resta-decimales 1 y 4, multiplica-divide-decimales 1-3 | casi: falta fracción ↔ decimal | suma-resta-decimales 4 → fracción-decimal 1 |
| 25 · U6 S1 | traduce 1-4, valor-numérico 1 | no: traduce 2 es «Escríbela» y cuatro de lo mismo | traduce 1, 3 y 4, valor-numérico 1 y 2 |
| 26 · U6 S2 | valor-numérico 1, términos-semejantes 3, es-solución 1 y 2, transposición 1 | casi | es-solución 2 → transposición 2 |
| 27 · U6 S3 | transposición 3 y 4, resuelve 1-3 | no: sin paréntesis | transposición 3, resuelve 1 y 3, paréntesis-álgebra 1 y 3 |
| 28 · U6 S4 | denominadores 3 y 4, problemas-ecuaciones 1-3 | sí | — |
| 29 · U7 1 | razones 1-4, tabla-proporcional 1 | casi | razones 2 → tabla-proporcional 2 |
| 30 · U7 2 | regla-de-tres 3, inversa 1-4 | casi: falta «¿directa o inversa?» | inversa 4 («Caza el error») → directa-o-inversa 1 |
| 31 · U7 3 | tres-escrituras 2, tanto-por-ciento 1 y 4, qué-porcentaje 1 y 2 | casi: faltan aumentos y descuentos | qué-porcentaje 2 → descuentos 1 |
| 32 · U7 4 | descuentos 1, escalas 1-3, unidades 1 | casi | escalas 3 → unidades 2 |
| 33 · U7 5 | escalas 4, unidades 3, problemas-proporción 1, 2 y 4 | sí | — |

La U8 aún no tiene tareas en su panel. Lo que haya que cambiar se aplica en el editor de tareas («Tareas» → «Editar», columna
«Versión breve»), con Juan Luis delante o él. No bloquea: sin cambiar nada, valen las de por defecto. La **283** puede
además apartar los ejercicios de varios pasos con `evitar`.

## Lo que le queda a Juan Luis (hasta entonces no cambia nada para nadie)

1. **Publicar las reglas de Firestore**: abrir
   https://console.firebase.google.com/u/0/project/ejercicios-interactivos/firestore/databases/-default-/security/rules ,
   copiar entero `/Users/salasgar/Documents/git/Ejercicios-interactivos/firestore.rules` → «Publicar».
2. **Marcar al alumno en el panel**: «2. Resultados» → «Cargar de la nube»; en «Asignar tareas», su fila: casilla
   **«Versión breve»** y, en **«Plazos propios»**, las fechas de su plan (las tareas de la app de su calendario):
   `1: 12/02/2027, 2: 19/02/2027, 3: 05/03/2027, 17: 08/01/2027, 18: 22/01/2027, 19: 28/01/2027` → «Guardar asignaciones».
   (Si se guarda antes de publicar las reglas, el panel lo rechaza y lo dice.)
3. Si quiere, los cambios del punto 9 en el editor de tareas.

## Para la 283

`breveDeTarea(tarea, { evitar })` y `tareaPara(tarea, alumno, { evitar })` ya aceptan la función; falta pasarla en los
cinco sitios que llaman a `tareaPara` (o, más sencillo, declarar `breve` en las tareas afectadas desde el editor).
