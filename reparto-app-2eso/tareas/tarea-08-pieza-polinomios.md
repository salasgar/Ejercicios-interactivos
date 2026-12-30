# Tarea 08 · Pieza común de 2.º: `practicas/_comun/polinomios.js` (monomios, polinomios y ecuaciones exactas)

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 05 LISTA (ninguna otra: es un fichero nuevo) · Disparo: automático (el lanzador puede abrirla sola)
Espera: 05
Duración esperada: 120 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/08-pieza-polinomios/`
Ficheros que toca: `practicas/_comun/polinomios.js` (nuevo) y `tests/practicas-polinomios.test.js` (nuevo)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 08\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+240M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/08--$sid.md && git add $R/hechos/reclamos/08--$sid.md && git commit -m "P2E 08: reclamo" -- $R/hechos/reclamos/08--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^08--'
```
Con un reclamo vivo más antiguo de la 08, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/08--$sid.md`) al acabar cada paso grande.

## Objetivo
La pieza común que usan las prácticas de ALG y SIS: `2e-lenguaje-algebraico` (25), `2e-identidades-notables` (26), `2e-ecuaciones` (27), `2e-problemas-ecuaciones` (28), `2e-segundo-grado` (29), `2e-dos-incognitas` (30), `2e-metodos-sistemas` (31), `2e-sistema-grafico` (32), `2e-problemas-sistemas` (33), `2e-coordenadas` (34), `2e-funcion-lineal` (37), `2e-rectas-y-modelos` (38), `2e-monomios` (57), `2e-polinomios` (58), `2e-segundo-grado-problemas` (59), `2e-algoritmos-y-patrones` (60), `2e-parabolas` (61).
Módulo **puro** (sin DOM ni red salvo el SVG en texto), con la API en la cabecera, como `practicas/_comun/proporcion.js`
(U7) y `practicas/_comun/geometria.js` (U8): léete sus cabeceras y las ENTREGAs de las tareas 211 y 257 de PU2
(`reparto-practicas-u2/salidas/211-base-unidad7/` y `257-base-unidad8/`), que son el molde. Las prácticas que la usan no la pueden
tocar: lo que les falte lo copiarán en su `logica.js`, así que piensa qué van a necesitar leyendo sus fichas y la tabla
de ejercicios de `docs/practicas-2eso.md`.

## Qué tiene que traer
- Monomios y polinomios en una variable con coeficientes exactos (`Fraccion` de `_comun/fracciones.js`), y
  expresiones en dos variables para los sistemas: crear, sumar, restar, multiplicar, sacar factor común, igualdad por
  valor, forma reducida y ordenada, grado.
- Un **lector** de lo que teclea el alumno (`3x^2 - 2x + 1`, `3x²−2x+1`, `2(x+3)`, `x·x`), sin `eval`, que devuelve el
  polinomio o un error legible; y la **escritura** en texto y en HTML (`3x² − 2x + 1`, sin `1x` ni `+ −`).
- Ecuaciones de primer grado (una solución, ninguna, infinitas) y de segundo (soluciones como **conjunto** exacto, o
  ninguna), sistemas 2×2 con su clasificación; generadores de ecuaciones y sistemas **con solución elegida antes**
  (enteros o fracciones sencillas).
- Errores típicos con nombre que devuelven el resultado erróneo o `null` cuando no sirven: `(a+b)²=a²+b²`, el signo al
  quitar un paréntesis precedido de `−`, multiplicar solo el primer término, sumar exponentes al sumar monomios,
  `x² = 9 → x = 3` solo, el signo al transponer, el denominador que no multiplica a todo el binomio…
- `huellaCaso` (FNV-1a del caso normalizado), como `geometria.js`.

## Tests
`tests/practicas-polinomios.test.js`: cada función contra casos a mano y por fuerza bruta (3000 casos con semillas fijas,
recalculando por otro camino); los errores con nombre dan otro valor o `null`; las figuras validan sus datos (lanzan si
lo rotulado no coincide con lo dibujado), caben a 375 px y su texto alternativo no da la respuesta; las cotas de cada
contexto. Rompe cada comprobación una vez y mira que falla.

## Chrome
Una página de prueba **fuera del repositorio** (o en tu carpeta de salida) que pinte una muestra de figuras a 375 y
1200 px, con capturas miradas. Nada nuevo en `practicas/` salvo la pieza.

## Reglas de contenido de las prácticas de 2.º (copia de `docs/practicas-2eso.md`, §3; lo común no se lee, por eso va aquí)

Valen además las de `CLAUDE.md` (regla de oro, realismo, git, nombres) y las diez de `reparto-practicas-u2/proyecto.md`
(«Reglas de contenido comunes a todas las prácticas»), con estas precisiones para 2.º. **Si esta copia y el §3 discrepan,
manda el §3.**

1. **Regla de oro.** Todo distractor es inequívocamente falso. Se compara **por valor** (fracciones, decimales,
   porcentajes, potencias, polinomios), **por conjunto** (las soluciones de una ecuación: `−2, 1` y `1, −2` son la misma)
   y **por valor y dimensión** en las medidas (`12 cm` y `12 cm²` son distintas; `3 m²` y `300 dm²`, la misma). Lo que
   teclea el alumno se lee sin `eval` y se compara igual: toda forma equivalente de la respuesta correcta se da por buena.
2. **Signos.** Producto con `·`, nunca `×`; división con `:` en español y `÷` o `:` en inglés; coma decimal en español y
   punto en inglés en los textos, y el lector acepta las dos.
3. **Inglés sencillo**, textos `{ es, en }` en `textos.js`; el ítem en el idioma que sortea la base.
4. **Feedback ligado al error**, con los números del ítem, y cada fallo pasado a `api.responder` con su `error` (nombre
   del error típico) y la `respuesta` del alumno.
5. **Realismo** (regla de Juan Luis del 16-10): la situación es posible y **todos** los números que puede sacar el
   generador son creíbles en su contexto; cada contexto con su cota, y un test que la comprueba.
6. **Una sola pregunta por respuesta** (11-12): un ítem pide una cosa. Varios pasos solo cuando la destreza **es** el
   procedimiento (combinadas paso a paso) y la ficha lo dice; esos ejercicios se listan en la ENTREGA.
7. **«No lo sé»** (`docs/no-lo-se.md`): `explicacion(item, { idioma, t, tt, esc })`, pura, que resuelve **ese** ítem paso a
   paso y acaba con la solución; el feedback del fallo la reutiliza. `noLoSe: { es: 'No sé hacerlo', en: 'I don’t know how' }`.
8. **Variedad**: ningún ítem (por `clave`) en más del 10 % de los 3000 de su ejercicio, y nunca el mismo dos veces seguidas.
9. **Sin fechas**: 2.º no tiene temporización. Nada de `PAQUETES_DESDE` ni filtros por sesión. Cada ejercicio usa solo lo
   de sus ids y de sus requisitos (`requiere` y `repasa_1o` del TSV); los ejercicios, en el orden de los requisitos.
10. **Casos reservados**: `CASOS_HOJA`, `HUELLAS_EXAMEN` y `esReservado` existen desde el principio y los consultan todos
    los generadores, aunque estén vacíos. Si ya hay hojas de 2.º del reparto SEG
    (`mat/2º ESO/apuntes-2eso-bilingue/`), sus casos se excluyen; las huellas de examen, nunca en claro en el repositorio.
11. **Pantalla y accesibilidad**: se lee a 375 px sin desbordar; zonas de toque de 44 px o más; lo que se toca o se
    arrastra, también con el teclado; toda figura es un SVG generado desde los datos del ítem (`viewBox`, rótulos de
    12 px o más) con un texto alternativo que describe lo que se ve **sin dar la respuesta**.
12. **No solo tipo test**: tocar, arrastrar, construir y escribir donde la destreza es hacer; elegir entre opciones solo
    donde la destreza es reconocer o decidir.
13. **Oculta**: la fila del catálogo la pone la 07 con `disponible: false` y la cambia la 84. Lo de 2.º no sale en
    ninguna portada mientras `CURSOS[1].activo` sea `false` (diseño, §6).
14. **Nombres**: solo inventados. El repositorio es público.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/08-pieza-polinomios/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/08--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/08--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Tocar `_comun/geometria.js`, `algebra.js`, `fracciones.js` o cualquier otra pieza de 1.º (se importan), `catalogo.js`,
  las prácticas o `src/`.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
