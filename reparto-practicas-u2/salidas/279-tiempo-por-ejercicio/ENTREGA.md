# Entrega 279 · Tiempo activo por ejercicio (`seg`) y `--tiempos` en el informe

Sesión s-20261209T002155-efd5be4c (Opus 5.5) · commit de código **c84dbfa8** · 9-12-2026 (de 00:22Z a 00:40Z).

**Hay datos desde el 9-12-2026** (la publicación de este commit). Lo hecho antes no se midió y sale «sin tiempo», no con 0.

## Hecho

1. **`seg` por ejercicio** (`contador.js`, `base.js`): segundos de trabajo activo hasta terminar el ejercicio.
   - Cada respuesta suma el tiempo con la página a la vista desde la respuesta anterior (o desde que se abrió el ejercicio:
     la introducción cuenta), **con tope de 180 s por respuesta**. Marcan las cuatro vías de la API: `responder`,
     `intentoFallido`, `sumar` y el «No lo sé» (la ayuda cierra el ítem: su tiempo se cuenta en ese momento, y leer la
     explicación entra en la respuesta siguiente, como el feedback).
   - **No cuenta**: la página oculta (`visibilitychange`), el menú y la pantalla de fin (el reloj se para al salir del
     ejercicio), lo que se haga después de terminarlo (repeticiones: el reloj ni arranca) ni el trozo de un ítem que se deja
     sin contestar al salir (se pierde: no hay respuesta a la que sumarlo). **Sí cuenta**: los reinicios por quedarse sin vidas.
   - **Datos viejos**: `seg` **no** está en `ejercicioNuevo`. Se crea en la primera respuesta de un ejercicio **sin empezar**
     (`medible`). Un ejercicio empezado o terminado sin `seg` (antes de hoy) no se mide nunca: contaría solo una parte como si
     fuera el total. Desviación consciente de la ficha («empieza en 0, en el estado inicial»): con `seg: 0` en el estado
     inicial, todo progreso viejo cargado tendría `seg: 0` (no se distinguiría de «medido»), y además el documento de la nube
     dejaría de coincidir con el del navegador y **cada alumno subiría una escritura de más** al entrar en cada práctica.
     Así no hay ninguna escritura ni lectura nueva: `seg` viaja con el `guardar()` y el `subir()` de siempre.
   - El cronómetro (`crearCronometro`) es puro y tiene el reloj inyectable; la base solo lo arranca, lo para, le avisa de la
     visibilidad y marca.
2. **Fusión** (`nube.js`): `seg` va en `ACUMULADOS` (el máximo de los dos lados). Un lado sin `seg` no lo borra; si ninguno
   lo tiene, no aparece.
3. **Tamaño**: `ortografia` (11 ejercicios) con todos los campos al máximo y `seg` de 7 cifras: muy por debajo de 4000 (test).
   Reglas sin tocar.
4. **Informe** (`informe-actividad.mjs --tiempos`, documentado en la cabecera y en el uso): para cada tarea pedida, una
   sección «Tiempo» antes de la línea de la fuente:
   - por ejercicio: cuántos lo han terminado **con tiempo medido**, mediana y P75 (interpolación lineal) en minutos;
   - tarea entera: mediana del tiempo de quien la ha completado con todo medido. Tiempo de un alumno = sus ★ + `nElegir` ×
     la media de los de elegir que ha terminado (quien hace más de los que pide la tarea no sale más lento por eso);
   - ⬆/⬇ los ejercicios con mediana de más del doble o menos de la mitad de la mediana de las medianas de la tarea (el reto
     se señala pero no entra en esa referencia);
   - los alumnos (número de lista) con más del doble de la mediana de la tarea.
   - Hace falta un mínimo de 5 medidos (`UMBRALES.minimoIntentos`) para señalar un ejercicio o un alumno.
   - Con `--json`, todo en `resumen.tiempos` (segundos). Sin `--tiempos`, el informe es byte a byte el de antes (test).
   - Sin lecturas nuevas: usa los mismos documentos (y `--cache`). Excluye los alumnos de prueba como el resto del informe.
5. **Guía del profesor**: un punto en el §6 sobre qué mide y qué no.
6. `~/.claude/lanzador/notas_tarea_app.mjs` **no se ha tocado** (no hacía falta). `codigos.js` tampoco: `seg` no viaja en
   el código de resultado (test).

## El tope: 180 s y no 120

La sesión que el 8-12 estimó los tiempos con lo que ya había en Firestore (hora de cada fallo y de cada documento) mandó sus
cifras: mediana 21 s por respuesta (p25 16, p75 28), pero los ejercicios más lentos van de 35 a 60 s **de media** por respuesta
(reloj 2: 60 s; saltos 4 y 5: 48 y 46; raíz 2: 41). Con medias así, hay respuestas sueltas por encima de 120 s (problemas,
cuentas en papel), y un tope de 120 recortaría justo los ejercicios que Juan Luis quiere ver («cuáles llevan mucho más»).
Con 180 s el recorte en esos queda pequeño, y lo que cuesta subirlo es poco: un alumno que se va con la pestaña abierta suma
como mucho 3 min una vez, y la mediana de cada ejercicio no se mueve por un caso así.

## Cómo se ha probado

- `tests/practicas-tiempo.test.js` (nuevo, 21 tests): tope, página oculta (también al arrancar y entre tramos), parar,
  redondeo; `medible` con datos viejos (empezado, terminado, con ayudas, con reinicios); reinicios que suman; cableado de la
  base (las cuatro vías marcan, ninguna anotación sin tiempo, arranca al abrir, para en menú/entrada/salir, para al
  terminar, las mismas tres llamadas a `subir()`); fusión en los dos sentidos contra documentos sin `seg`, idempotente y
  conmutativa; tamaño; percentil/mediana; `tiemposDeTarea` (medianas, P75, ⬆/⬇, lentos, más de elegir, ★ sin medir, prueba
  ≥ 1000, asignadas, sin datos) y `informesDeTareas` con y sin `--tiempos`. Datos y códigos inventados.
- `tests/practicas-contador-reto.test.js`: un regex de la 205 que buscaba la línea literal de `sumar` admite ya `conTiempo(…)`.
- `npm test`: **3056/3056**.
- **Chrome headless** (CDP, Firestore bloqueado con `Network.setBlockedURLs`, código de prueba 7NPD: todo quedó en el navegador
  y nada subió a la nube), `semaforo` ej. 1: «No lo sé» a los 3 s → `seg: 3`; 2 s + **20 s con la página oculta** + 2 s y
  contestar → `seg: 8` (lo oculto no cuenta); **10 s en el menú**, volver y contestar a los 4 s → `seg: 13`; el ej. 2 con
  progreso sin `seg` (simulado «de antes») y una ayuda → sigue sin `seg`. Sin errores de consola.
- **Una pasada real** del informe con `--tiempos --cache` (77 lecturas, solo lo nuevo): tarea vigente U3 · Semana 4, tabla
  con 0 medidos y «nadie la ha completado todavía con todo medido», como debe ser hoy.

## Límites que conviene saber al leer las cifras

- **Móvil con la pantalla apagada mientras hace cuentas en papel**: la página queda oculta y ese rato no cuenta. Puede
  rebajar algo los ejercicios de cuentas largas en quien trabaja así. Es lo que pide la ficha (lo oculto no cuenta); si las
  cifras de esos ejercicios salen muy por debajo de la estimación del 8-12, puede ser esto.
- **Dos aparatos a la vez** sobre el mismo ejercicio: se queda el máximo, no la suma (como `fallos`).
- **Un ejercicio empezado en el aparato viejo y terminado en uno nuevo** el mismo día de la publicación puede quedar con
  `seg` parcial. Solo pasa en la transición.
- **Caché del navegador**: como en cada cambio de `contador.js` + `base.js` desde la 205, un navegador que tuviera en caché el
  `contador.js` viejo y bajase el `base.js` nuevo no arrancaría la práctica hasta que caduque la caché de GitHub Pages
  (10 min) o recargue. No hay versión en las importaciones; no se ha cambiado aquí.

## Para Juan Luis

- **Cuándo mirar el primer informe**: con la primera tarea semanal que se haga entera después de hoy (la U3 · Semana 4 vence
  el 10-12 y casi todo lo suyo ya estaba hecho o empezado: saldrá con muy pocos datos). El día siguiente a su plazo:
  `node herramientas/informe-actividad.mjs --espacio … --alumnos 51 --tarea <id> --tiempos --cache` (una sola vez).
- **Para contrastar** (estimación del 8-12, ±30 %): ejercicio típico 4-5 min; tarea semanal entera 45-80 min de mediana.
  Si `seg` da bastante menos, casi todo será lo que aquella estimación contaba de más (pausas, que aquí quitan el tope y la
  página oculta); si da mucho más, algo se cuenta dos veces y hay que mirarlo.
- La rutina diaria de la nube **no** usa `--tiempos` (no se ha tocado): si lo quiere en el correo diario, es añadir la opción.
- En el panel («Hoy», «Resultados») el tiempo todavía **no se ve**. Si le resulta útil, se puede dar de alta una tarea para
  enseñarlo allí con las mismas funciones (`tiemposDeTarea` es pura y el panel ya importa este módulo).
