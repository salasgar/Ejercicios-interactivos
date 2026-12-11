# Tarea 282 · Los tiempos de la 279 en la pestaña «Hoy» del panel y en el correo diario

Actualizado: 2026-12-11 (alta por encargo de Juan Luis del 11-12: «Añade los tiempos al correo diario y al panel»; ver `proyecto.md`, «Alta del 11-12: tarea 282»)
Precondición: 279 LISTA (lo está desde el 9-12) · ningún reclamo vivo de otra tarea que toque `practicas/profesor-hoy.js` (la 281 lo tiene entre sus ficheros: **no en paralelo con la 281 EN CURSO**) · `git status --short practicas/profesor-hoy.js tests/practicas-hoy-tiempos.test.js docs/practicas-guia-profesor.md` vacío · Disparo: MANUAL · Plazo: sin fecha
Duración esperada: 45 min (tiempo de sesión, no de persona) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/282-tiempos-panel-correo/` (solo `ENTREGA.md` y su marcador)
Ficheros que toca (ninguna otra tarea en paralelo los toca):
- en el repositorio: `practicas/profesor-hoy.js`, `tests/practicas-hoy-tiempos.test.js` (nuevo), `docs/practicas-guia-profesor.md` (el párrafo del tiempo);
- **fuera del repositorio**: el prompt de la rutina de la nube «Prácticas: informe diario de actividad de los alumnos» (`trig_018p4Y73wGMvZu7Uxjf27Tc1`): solo añadir `--tiempos` al comando y una frase a la valoración. **No se activa ni se desactiva**: eso lo decide Juan Luis;
- **solo leer**: `herramientas/informe-actividad.mjs` (`tiemposDeTarea`, `minutos`, `TIEMPOS_DESDE`: ya hacen las cuentas; no se tocan).

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×). **Este fichero es la fuente de la banda**; la
tabla de bandas de `proyecto.md` la traduce al menú de hoy. La da de alta y la ejecuta la misma sesión, por encargo directo de
Juan Luis en esa conversación; el reclamo y el cierre son los de siempre.

## Antes de empezar

Rutas relativas a la raíz del repositorio (`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`. Las
sesiones de este reparto trabajan en ese árbol, no en un worktree (regla de git del 16-11 en `CLAUDE.md`).

1. Lee `$R/proyecto.md` («Alta del 11-12: tarea 282»), `$R/_ESTADO.md`, lista `$R/hechos/` y lee `$R/salidas/279-tiempo-por-ejercicio/ENTREGA.md`.
2. `date -u`. `git fetch origin && git status -sb`; si hay commits que traer, `git pull --rebase origin main` (nunca `--autostash`).
   Comprueba que `git status --short` de los «Ficheros que toca» sale **vacío**; si no, es trabajo de otra sesión: no reclames.
3. Reclama, con el sid generado **en el mismo comando**:
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -v+90M +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 282\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/282--$sid.md && git add $R/hechos/reclamos/282--$sid.md && git commit -m "PU2 282: reclamo" -- $R/hechos/reclamos/282--$sid.md && echo $sid
   ```
4. `sleep 30 && ls $R/hechos/reclamos/ | grep '^282--'`. Si hay otro reclamo vivo de la 282 con `abierto:` más antiguo, añade
   `CEDIDA a <sid del otro>` al tuyo y para. Uno caducado se releva con `releva a: <sid>` en tu reclamo.
5. Si ganas, regenera `$R/_ESTADO.md` entero con el guion más reciente de `$R/hechos/notas/` (`*-regenerar-tablon.py`) y sigue
   hasta cerrar o soltar; no termines el turno para pedir confirmación.

## Por qué

La 279 dejó la medida (`seg`, desde el 9-12) y la opción `--tiempos` del informe, pero solo se ve ejecutando el guion a mano. Juan
Luis quiere verlo donde ya mira cómo va la tarea: en el panel y en el correo de cada noche.

## Qué hay que hacer

1. **Panel, pestaña «Hoy»** (`profesor-hoy.js`): `calcularHoy` añade `tiempos`, el resultado de `tiemposDeTarea` con los mismos
   documentos, lista y asignaciones que ya usa (ninguna lectura nueva). `pintar` enseña:
   - en la tabla «Ejercicios de la tarea», dos columnas más: **Tiempo** (mediana, con ⬆/⬇ si el ejercicio tarda más del doble o
     menos de la mitad que el resto) y **Con tiempo** (cuántos lo han terminado con tiempo medido);
   - un bloque «Tiempo» con la mediana de la tarea entera, los ejercicios fuera de rango y los alumnos con más del doble de la
     mediana de la tarea, **con su nombre** si la lista está descifrada (como el resto de «Hoy»);
   - la nota de qué se mide (desde el 9-12, tope por respuesta, sin pestaña oculta ni repeticiones), una línea.
   Sin ningún dato medido en la tarea, una sola línea que lo diga; nada de tablas vacías.
2. **Correo diario**: en el prompt de la rutina, `--tiempos` en el comando y, en la valoración, que mire también la sección
   «Tiempo» (ejercicios ⬆ y alumnos con más del doble) cuando tenga datos. Todo lo demás del prompt, literal.
3. **Guía del profesor**: en el párrafo del tiempo, dónde se ve (pestaña «Hoy»).
4. **Tests** con datos inventados: `calcularHoy` devuelve `tiempos`; los alumnos de prueba no entran; una tarea sin `seg` da
   medianas `null`.

## Trampas conocidas

- **Cuota de Firestore**: nada de ejecutar el informe en bucle; para esta tarea no hace falta ninguna lectura real.
- `profesor-hoy.js` lo importa el navegador: nada de `node:*`. `informe-actividad.mjs` ya está pensado para eso.
- En el repo, ningún nombre de alumno (tampoco en los tests): inventados.
- La rutina de la nube está **desactivada desde el 19-11-2026** (`enabled: false`; el último correo es el del 18/11). Cambiarle el
  prompt no la enciende. Activarla es decisión de Juan Luis: sin caché, cada ejecución lee los dos progresos enteros.
- La 281 (versión breve) también toca `profesor-hoy.js`: si se abre después, parte de este commit.

## Al terminar

1. `npm test` en verde.
2. Commit **solo de los «Ficheros que toca» del repositorio**, con rutas explícitas.
3. `$R/salidas/282-tiempos-panel-correo/ENTREGA.md` + marcador vacío `ENTREGA.md.ok-<sid>`.
4. `$R/hechos/terminadas/282--<sid>.md` (hash, `git show --stat`, tests, hora y duración real); `CERRADA` en tu reclamo.
5. `git fetch origin`, relista `$R/hechos/` y regenera `$R/_ESTADO.md` con el guion.
6. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/`, tu carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y
   `git push origin main` desde este árbol. Si se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez y repite.
7. Dile a Juan Luis la foto del momento.
