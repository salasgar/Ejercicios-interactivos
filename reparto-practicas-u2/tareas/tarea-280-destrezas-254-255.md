# Tarea 280 · Destrezas de los ejercicios nuevos de la 254 y la 255 en `registro.js` y en los docs de la U4 y la U5

Actualizado: 2026-12-09 (alta por encargo de Juan Luis del 9-12; ver `proyecto.md`, «Alta del 9-12: tarea 280»)
Precondición: 254 y 255 LISTAS (lo están desde el 7-12) · ningún reclamo vivo de otra tarea que toque `practicas/_comun/registro.js`, `docs/practicas-unidad4.md` o `docs/practicas-unidad5.md` (las 259-270 de la U8 tocan `registro.js` para poner sus `DESTREZAS`: no en paralelo con una de ellas EN CURSO) · `git status --short` de los «Ficheros que toca» vacío · Disparo: MANUAL · Plazo: antes del lun 11-1-2027 (semana 3 de la U4, cuando el ejercicio 5 de `fraccion-de` entra como ★ en la tarea 22)
Duración esperada: 30 min (tiempo de sesión, no de persona) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/280-destrezas-254-255/` (solo `ENTREGA.md` y su marcador)
Ficheros que toca (ninguna otra tarea en paralelo los toca):
- `practicas/_comun/registro.js` (solo las entradas `'fraccion-de'` y `'multiplica-divide-decimales'` de `DESTREZAS`);
- `docs/practicas-unidad4.md` y `docs/practicas-unidad5.md` (solo la tabla del §7, «Qué práctica cubre qué destreza», y las notas de debajo que digan que esas destrezas no tienen práctica);
- `tests/practicas-registro.test.js` solo si hace falta (no debería: ya compara `DESTREZAS` con las tablas de los docs).

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×). **Este fichero es la fuente de la banda**; la
tabla de bandas de `proyecto.md` la traduce al menú de hoy.

## Antes de empezar

Rutas relativas a la raíz del repositorio (`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`. Las
sesiones de este reparto trabajan en ese árbol, no en un worktree (regla de git del 16-11 en `CLAUDE.md`).

1. Lee `$R/proyecto.md` («Alta del 9-12: tarea 280»), `$R/_ESTADO.md`, y lista `$R/hechos/` (`ls $R/hechos/*/`): la carpeta manda
   sobre la tabla. Lee también `$R/salidas/254-fraccion-del-resto/ENTREGA.md` y `$R/salidas/255-mas-barato/ENTREGA.md` («Para Juan Luis»).
2. `date -u`. `git fetch origin && git status -sb`; si hay commits que traer, `git pull --rebase origin main` (nunca `--autostash`).
   Comprueba que `git status --short practicas/_comun/registro.js docs/practicas-unidad4.md docs/practicas-unidad5.md` sale **vacío**;
   si no, es trabajo de otra sesión: no reclames.
3. Reclama, con el sid generado **en el mismo comando**:
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -v+60M +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 280\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/280--$sid.md && git add $R/hechos/reclamos/280--$sid.md && git commit -m "PU2 280: reclamo" -- $R/hechos/reclamos/280--$sid.md && echo $sid
   ```
4. `sleep 30 && ls $R/hechos/reclamos/ | grep '^280--'`. Si hay otro reclamo vivo de la 280 con `abierto:` más antiguo, añade
   `CEDIDA a <sid del otro>` al tuyo y para. Uno caducado se releva con `releva a: <sid>` en tu reclamo.
5. Si ganas, regenera `$R/_ESTADO.md` entero con el guion más reciente de `$R/hechos/notas/` (`*-regenerar-tablon.py`) y sigue
   hasta cerrar o soltar; no termines el turno para pedir confirmación.

## Por qué

Las tareas 254 y 255 añadieron un ejercicio a una práctica ya publicada, pero no podían tocar `registro.js` ni los docs, así que
dejaron su parte como propuesta. Mientras no se haga, el panel y el registro de fallos no asocian esos ejercicios a sus destrezas, y
el §7 de los docs sigue diciendo que esas destrezas no tienen práctica.

- **254** (`fraccion-de`, ejercicio 5 «Fracción del resto», commit 4fcdcbec): cubre **U4-3A-03** y **U4-3A-04**, las dos nucleares
  de la sesión 10. Hoy, en `docs/practicas-unidad4.md` §7, sus filas dicen «—», y la nota «Y cuatro que ninguna ficha recoge…» ya
  dice que quedan así «hasta…». Desde el 7-12 el ejercicio es ★ en la tarea 22 del panel (U4, semana 3).
- **255** (`multiplica-divide-decimales`, ejercicio 7 «¿Qué sale más barato?», commit d8bccef3): cubre **U5-1A-03** (comparar y
  ordenar decimales en contexto, no nuclear). Su fila del §7 de `docs/practicas-unidad5.md` dice «—», y la lista «No nucleares que
  ninguna ficha recoge» la nombra como sin práctica (proponía `compara-decimales` 2). La fila 148 de ese doc ya cita 1A-03 en el ej. 7.

## Qué hay que hacer

1. `practicas/_comun/registro.js`, `DESTREZAS`: añade `'U4-3A-03', 'U4-3A-04'` a `'fraccion-de'` y `'U5-1A-03'` a
   `'multiplica-divide-decimales'`, en el orden de las que ya hay (por id).
2. `docs/practicas-unidad4.md` §7: en las filas de U4-3A-03 y U4-3A-04, `fraccion-de` en lugar de «—». En la nota de debajo, deja
   dicho que ya están (tarea 280) y quita el «hasta…» que queda colgando; corrige el recuento («Y cuatro que ninguna ficha recoge,
   dos de ellas nucleares») si deja de ser cierto. Si el §6 o la fila de la práctica citan las destrezas del ejercicio 5, que casen.
3. `docs/practicas-unidad5.md` §7: en la fila de U5-1A-03, `multiplica-divide-decimales`; sácala de «No nucleares que ninguna
   ficha recoge» (di que la cubre el ej. 7 de `multiplica-divide-decimales`, tarea 255).
4. `npm test`: tiene que pasar `tests/practicas-registro.test.js`, que compara `DESTREZAS` con las tablas de los docs. Si ese test
   no se queja de nada antes del cambio y sí después de tocar solo uno de los dos lados, es que está comprobando lo que debe.
5. **Comprueba a mano** que las destrezas son las que cubre el ejercicio: lee `practicas/fraccion-de/logica.js` (`generarResto`:
   hacia delante = 3A-03, hacia atrás = 3A-04) y `practicas/multiplica-divide-decimales/logica.js` (ej. 7: comparar dos precios
   por unidad = 1A-03). Si alguna no casa, no la pongas y dilo en la ENTREGA.

## Trampas conocidas

- **Que no se pisen los cambios.** Las 259-270 (prácticas de la U8) añaden sus propias entradas a `DESTREZAS`. Si una tiene un
  reclamo vivo, espera a que cierre; si al hacer `pull` sale un conflicto en `registro.js`, se resuelve a mano conservando las dos
  partes, nunca con `checkout --theirs/--ours` del fichero entero.
- Esta tarea no toca `catalogo.js`, `tareas.js`, las prácticas ni el panel (la tarea 22 ya se cambió el 7-12).
- El índice de git es compartido: commit con rutas explícitas; nunca `git add .`, `-A`, `commit -a`, `stash` ni `reset --hard`.

## Al terminar

1. `npm test` sin fallos.
2. Commit **solo de los «Ficheros que toca»**: `git commit -m "Destrezas de fraccion-de 5 (U4-3A-03, 3A-04) y multiplica-divide-decimales 7 (U5-1A-03) en registro.js y docs (tarea 280)" -- <rutas>`.
3. `$R/salidas/280-destrezas-254-255/ENTREGA.md` + marcador vacío `ENTREGA.md.ok-<sid>`: lo hecho, hash, `npm test`.
4. `$R/hechos/terminadas/280--<sid>.md` (hash, `git show --stat`, tests, hora y **duración real**); `CERRADA` en tu reclamo.
5. `git fetch origin`, relista `$R/hechos/` y regenera `$R/_ESTADO.md` con el guion.
6. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/`, tu carpeta de `$R/salidas/` y `$R/_ESTADO.md`, y
   `git push origin main` desde este árbol. Si se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez y repite.
