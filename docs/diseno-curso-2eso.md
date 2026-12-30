# Diseño: el curso en la app y los pendientes de 1.º (2.º ESO, 2027-28)

Tarea 02 del reparto P2E (`reparto-app-2eso/`), 2026-12-30, sesión s-20261230T150447-bb7f53fa. La aplica la tarea 03.
Que haya **una sola app para los dos cursos, en este repositorio y con un campo de curso**, ya estaba decidido
(`reparto-app-2eso/proyecto.md`). Aquí se decide **cómo**: dónde se guarda el curso, qué ve cada alumno, cómo se marca
a un pendiente de 1.º, cómo se queda todo oculto hasta septiembre de 2027 y qué cambia en las reglas. Las decisiones
técnicas están tomadas y explicadas. Al final va la única pregunta de fondo para Juan Luis, que no bloquea la 03.

Los nombres de funciones y campos que salen aquí son la propuesta. La 03 puede cambiarlos si al escribir el código
encuentra uno mejor, pero **no puede cambiar las decisiones** (dónde se guarda, rangos de unidades, interruptor y reglas)
sin anotarlo en `reparto-app-2eso/hechos/notas/`.

## Resumen de las decisiones

| # | Decisión | En una línea, por qué |
|---|---|---|
| 1 | El curso y los pendientes de cada alumno se guardan **en su código**, `practicas-alumnos/{código}`, con dos campos opcionales: `curso` y `pendientes` | El alumno ya lee ese documento cada vez que entra y el panel ya lo lista al abrir: no hace falta leer nada más |
| 2 | Sin campo, el alumno es **de 1.º** y no tiene pendientes | Así todos los códigos de hoy siguen valiendo tal cual, sin migración |
| 3 | Las unidades de 2.º son **otra tabla, `UNIDADES_2`, con `n` del 21 al 29** (una por tema, fija). `UNIDADES` no cambia | Con un número de unidad que no se repite entre cursos, la tarea y la práctica dicen su curso sin añadirles ningún campo. Y todo lo que hoy recorre `UNIDADES` sigue siendo de 1.º |
| 4 | Los pendientes de 1.º tienen una **unidad propia, la 20** («Matemáticas de 1.º pendientes»): sus tareas van ahí | Reaprovecha todo lo que ya hace una unidad (editor, portada, resultados) sin inventar un campo nuevo de tarea |
| 5 | Todo alumno de 2.º ve, plegado, un bloque **de 1.º**: sus prácticas de repaso y, si es pendiente, las tareas de la unidad 20 | El inventario de 2.º enlaza 79 destrezas con prácticas de 1.º (`practica_1o`) para repasar al empezar cada tema |
| 6 | **Interruptor por curso** (`CURSOS`, en `catalogo.js`): con 2.º apagado, la portada trata a todos como de 1.º y el panel no enseña nada de 2.º | Lo de 2.º puede ir llegando a `main` (que se publica) sin que lo vea ningún alumno |
| 7 | En el panel, un selector de **vista**: «1.º ESO», «2.º ESO» y «Pendientes de 1.º». Cada vista filtra alumnos, tareas, prácticas, «Hoy» y el CSV | Un profesor con los dos cursos no tiene que ver juntas las columnas de los dos |
| 8 | **Reglas**: `practicas-alumnos` admite `curso` y `pendientes`, con su tipo comprobado. La 03 las escribe; **las publica Juan Luis** | Es la única escritura nueva. Sin publicarlas, nada de 1.º cambia: los de 1.º no llevan esos campos |

## 1. Lo que hay hoy (y lo que importa para el curso)

- **El alumno no tiene cuenta.** Entra con un código de 4 u 8 caracteres. `practicas-alumnos/{código}` = `{ profesor, n,
  alta }` dice de qué profesor es y su número de lista. La portada lo lee **cada vez que arranca** (`resolverCodigo` en
  `_comun/espacio.js`, con copia en el navegador), junto con `practicas-espacios/{uid}/config/tareas`, el JSON público
  de las tareas y las fechas de unidad del profesor.
- **No hay grupos.** Cada profesor tiene un espacio con una lista de alumnos. Los nombres están cifrados en
  `privado/nombres` y las tareas son las mismas para todos sus alumnos. La marca individual (versión breve, plazos
  propios y tareas `asignada`) vive en `asignaciones/{código}`. El alumno la lee como mucho una vez cada 30 min, y
  después de pintar.
- **Las unidades** (`UNIDADES` en `catalogo.js`, la 1 a la 8, con `desde`) ordenan la portada. Las tareas llevan
  `unidad` y las prácticas del catálogo también. La portada enseña la unidad actual y las anteriores, solo si tienen
  algo publicado.
- **El panel** (`profesor.html`) lista los códigos del profesor al abrir (`listarMisCodigos`) y lee lo demás bajo
  demanda, con caché incremental. Las columnas de resultados son las prácticas publicadas (`practicasVisibles`) y sus
  tareas.

## 2. Dónde se guarda el curso

**En el documento del código**: `practicas-alumnos/{código}` = `{ profesor, n, alta, curso?, pendientes? }`.

- `curso`: entero (1 o 2; las reglas admiten hasta 4). **Sin el campo, 1.** El panel no escribe nunca `curso: 1`: lo
  quita, para que un alumno de 1.º tenga el documento de siempre.
- `pendientes`: lista de cursos con las Matemáticas suspensas, hoy solo `[1]`. Sin el campo, ninguno. Solo tiene sentido
  si es menor que `curso`. El panel lo asegura; las reglas, no.

Por qué ahí:

1. **Llega a la primera pintura.** `resolverCodigo` ya lee ese documento cada vez que el alumno abre la portada: con el
   curso dentro, la portada de un alumno de 2.º sale bien desde el primer momento y sin lecturas de más. En
   `asignaciones`, el curso llegaría hasta 4 s tarde, y con una copia de hasta 30 min.
2. **El panel ya lo tiene.** Al abrir el espacio se listan los códigos (`espacio.codigos`). El curso de cada alumno sale
   de ahí sin cargar `asignaciones`. Hoy `asignaciones` solo se carga en «Resultados → Cargar de la nube», y la vista
   de 1.º o de 2.º hace falta en todas las pantallas.
3. **Es un dato del alumno, no de una tarea.** Se elige al generar su código y casi nunca cambia: un repetidor, o un
   alumno que pasa de 1.º a 2.º con el mismo código.
4. **Privacidad igual que la marca de versión breve.** Ese documento solo lo lee quien sabe el código (`get`, nunca
   `list`, salvo el dueño). Que un alumno tiene 1.º pendiente es un dato académico de un menor: no puede ir en nada
   público (ver la alternativa D).

**Al generar códigos** («Mis alumnos → Generar códigos»), el panel pregunta el curso de los alumnos nuevos («1.º» por
defecto) y lo escribe en el `create`: 60 alumnos de 2.º no obligan a 60 cambios a mano. Para cambiarlo después: en
«Mis alumnos», columnas **Curso** (1.º/2.º) y **Pendiente de 1.º** (solo con 2.º), más «Poner en 2.º a los alumnos del n.º __
al __». Cada cambio es un `update` del documento del código (`cambiarMarcaCurso` en `src/firebase.js`, junto a
`cambiarNumero`).

## 3. Unidades y catálogo de 2.º

### 3.1 Números de unidad: uno por tema, que no se repiten entre cursos

| Rango de `n` | Qué es |
|---|---|
| 1-19 | Unidades de 1.º (hoy, 1-8, en `UNIDADES`, que **no cambia**) |
| **20** | **Matemáticas de 1.º pendientes** (`UNIDAD_PENDIENTES_1`): solo tareas, ninguna práctica |
| **21-29** | Los nueve temas de 2.º (`UNIDADES_2`), con `n` **fijo por tema**: 21 `ENT`, 22 `FRD`, 23 `PRO`, 24 `ALG`, 25 `SIS`, 26 `FUN`, 27 `GEO`, 28 `CUE`, 29 `EST` |
| 30-39 | Libres, por si 2.º necesita algún tema más |
| 40 | Pendientes de 2.º, si un día hay 3.º. Por eso los bloques son de 20 |

La regla es que la unidad `n` es del curso `Math.ceil(n / 20)`. Un test lo comprueba contra el campo `curso` de cada fila.

```js
// catalogo.js (propuesta)
export const CURSOS = [
  { n: 1, nombre: { es: '1.º ESO', en: '1.º ESO' }, activo: true },
  { n: 2, nombre: { es: '2.º ESO', en: '2.º ESO' }, activo: false },   // interruptor (§6)
];
export const UNIDAD_PENDIENTES_1 = { n: 20, curso: 1, pendientes: true,
  titulo: { es: 'Matemáticas de 1.º pendientes', en: 'Pending maths from 1.º ESO' } };
export const UNIDADES_2 = [
  { n: 21, curso: 2, tema: 'ENT', numero: 1, desde: null, titulo: { es: 'Enteros, potencias y raíces', en: 'Integers, powers and roots' } },
  { n: 22, curso: 2, tema: 'FRD', numero: 2, desde: null, titulo: { es: 'Fracciones y decimales', en: 'Fractions and decimals' } },
  // 23 PRO Proporcionalidad y porcentajes · 24 ALG Álgebra y ecuaciones · 25 SIS Sistemas de ecuaciones ·
  // 26 FUN Funciones · 27 GEO Geometría plana · 28 CUE Cuerpos geométricos · 29 EST Estadística
];
export const TODAS_LAS_UNIDADES = [...UNIDADES, UNIDAD_PENDIENTES_1, ...UNIDADES_2];
// unidadPorN(n), cursoDeUnidad(n) (sin unidad conocida, 1), unidadesDe(curso) (1 → UNIDADES, el mismo array;
// 2 → UNIDADES_2 ordenadas por `numero`), cursoDePractica(p) (`seccion` → 1; plantilla → null), cursoActivo(c)
```

- **`numero`** es el número que se enseña («Unidad 3 · …») y el orden en la portada. Las de 1.º no lo llevan: se usa
  `n`, como hoy. En 2.º es provisional (el orden de `proyecto.md`) hasta que haya temporización. Entonces se cambian
  `numero` y `desde` en `UNIDADES_2`, y nada más: las tareas y las prácticas apuntan al `n` del tema, que no cambia.
- **`desde: null`** mientras no haya temporización. Una unidad sin fecha (ni la de la tabla ni la del profesor) no sale en
  la portada, salvo en la vista previa (§6). El profesor pone las suyas en el editor, como en 1.º: `unidadesCon(fechas,
  curso)` mezcla sus fechas con las de la tabla del curso.
- Los títulos en inglés son los nombres de las carpetas del reparto SEG (`mat/2º ESO/apuntes-2eso-bilingue/`); los
  españoles, los de `docs/inventario-2eso.md`.

### 3.2 Prácticas de 2.º en el catálogo

- Van en el mismo `CATALOGO`, con `unidad` entre 21 y 29. **El curso no se escribe en la fila**: lo dice la unidad
  (`cursoDePractica`).
- `id`, el siguiente entero libre del catálogo (hoy, 117 en adelante), como siempre.
- **`slug` con el prefijo `2e-`** (`2e-potencias-negativas`), y la carpeta igual: `practicas/2e-…/`. Así no choca con un
  slug de 1.º y se ve de qué curso es en el progreso (`progreso-libre/<slug>--<código>`), en los fallos y en el CSV.
  **Como mucho 30 caracteres con el prefijo**: la regla de `fallos` exige `practica` de 1 a 30.
- `disponible: true` cuando su revisión acabe, igual que en 1.º. El interruptor del curso (§6) es otra cosa: decide si
  algún alumno ve 2.º.
- `DESTREZAS` (`registro.js`), con los ids `2E-<TEMA>-NN` de `docs/inventario-2eso.tsv`.

### 3.3 Tareas

- Llevan `unidad` como hoy. **Tampoco llevan un campo de curso**: es `cursoDeUnidad(t.unidad)`. Los ids son los del
  espacio del profesor (1-1023), compartidos por los dos cursos: el código de resultado de 20 caracteres no cambia.
- **Qué prácticas puede llevar una tarea**: las de su curso o de un curso anterior. Una tarea de 2.º puede llevar un
  ejercicio de 1.º para repasar; una de 1.º no puede llevar nada de 2.º. Una de la unidad 20 lleva solo prácticas de 1.º.
  Lo comprueba `erroresTareas`.
- El JSON de `config/tareas` no cambia de forma. Lo de 2.º son tareas con `unidad` 21-29 y fechas `{ n, desde }` con
  esos `n`. Con 70 tareas por curso, el JSON ronda los 70 KB, lejos del tope de 200 000 caracteres de la regla.
- **«Cargar la plantilla del curso»** carga la del curso de la vista. Hoy solo existe la de 1.º (`TAREAS`); en 2.º el botón
  sale desactivado hasta que haya una (`TAREAS_2`, la hará quien temporice 2.º). La de 1.º ya conserva las tareas que
  haya y les añade las suyas con ids nuevos, así que no borra las de 2.º.

### 3.4 Secciones que no son una unidad

`SECCIONES` lleva `cursos`. «Ortografía y gramática» es `[1, 2]`, porque las faltas de ortografía no dependen del curso.
«Repaso de todo» es `[1]`: repasa 1.º y, para un alumno de 2.º, va dentro del bloque de 1.º (§4).

## 4. Qué ve el alumno (portada y página de la tarea)

**Su marca efectiva** (`marcaDelAlumno`, en un módulo nuevo `_comun/cursos.js`, puro y probado sin navegador):

```
curso      = documento.curso ?? 1, y 1 si ese curso no está activo (§6)
pendientes = (documento.pendientes ?? []) con solo los cursos menores que `curso`, y [] si `curso` acaba siendo 1
```

Sin código, la marca es `{ curso: 1, pendientes: [] }`: la portada de siempre.

**Portada de un alumno de 1.º**: exactamente la de hoy. Las secciones salen de `unidadesDe(1)`, que es `UNIDADES`, las
tareas son las de unidades de 1.º y las secciones propias, las de `cursos` con 1. Las tareas de la unidad 20 no salen.

**Portada de un alumno de 2.º**, de arriba abajo:

1. El problema de ingenio, como hoy (no depende del curso).
2. La unidad actual de 2.º, abierta, y las anteriores, plegadas. Es `seccionesPorUnidad` con las unidades de 2.º y las
   fechas de su profesor, sus tareas de las unidades 21-29 y las prácticas publicadas de esas unidades.
3. «Ortografía y gramática».
4. **Un bloque plegado de 1.º**:
   - si es **pendiente de 1.º**, se titula «Matemáticas de 1.º pendientes» y arriba van las tareas publicadas de la
     unidad 20, con su plazo y su marcador, como cualquier tarea. Sale abierto mientras tenga alguna sin hacer.
   - si no, se titula «Repaso de 1.º»;
   - en los dos casos, debajo, las prácticas publicadas de 1.º agrupadas por unidad, **sin mirar fechas** (1.º está
     entero), y «Repaso de todo».

El progreso que el alumno tenga de cuando estuvo en 1.º con el mismo código se ve ahí tal cual (✓ y «3 de 4»): son sus
documentos de siempre.

**Página de una tarea** (`semana.html?t=<id>`): no cambia. Abre cualquier tarea del profesor por su enlace, de
cualquier curso, como hoy. Solo cambia la etiqueta de un ejercicio que viene de otra unidad: si la práctica es de otro
curso, «(de 1.º)» en vez de «(repaso de la unidad 4)».

**Vista previa sin código**: `practicas/?curso=2` enseña la portada de un alumno de 2.º sin código, con todas las
unidades de 2.º aunque no tengan fecha, y un aviso arriba: «Vista previa de 2.º: los alumnos aún no la ven». Con código,
el parámetro no hace nada. Como sin código no se guarda nada, es inofensiva. Sirve para que Juan Luis y las sesiones de
prácticas vean cómo queda 2.º antes de septiembre.

## 5. Los pendientes de 1.º

- **Cómo se marca**: en «Mis alumnos», el alumno de 2.º lleva la casilla «Pendiente de 1.º», que escribe `pendientes: [1]`
  en su código. Desmarcarla quita el campo. Se puede marcar a mitad de curso, y al recuperar se desmarca: sus datos se
  quedan, solo deja de ver las tareas de la unidad 20.
- **Sus tareas**: el profesor las crea en la unidad 20 («Matemáticas de 1.º pendientes»), en la vista «Pendientes de 1.º»
  del editor, con ejercicios de cualquier unidad de 1.º. Son obligatorias para **todos** los pendientes de ese profesor
  (con `desde` y `hasta`, como siempre). Para que una lo sea solo para algunos, se usa `asignada` y «Asignar tareas»,
  que ya existen. La versión breve y los plazos propios valen igual.
- **Qué ve**: lo del §4. Sus tareas de 2.º, como sus compañeros, y en el bloque de 1.º las tareas de pendientes y las
  prácticas de 1.º.
- **Su informe**: en el panel, la vista «Pendientes de 1.º» tiene a esos alumnos como filas y, como columnas, las tareas de
  la unidad 20 y las prácticas de 1.º. Tiene el mismo «Hoy», «Qué falla más» y CSV que cualquier vista. Estos alumnos
  salen también en la vista de 2.º, con sus tareas de 2.º y la nota «(pendiente de 1.º)» junto al nombre.
- **Su nota de 1.º**: la app no la calcula. Cada tarea tiene su marcador sobre 100, como siempre (ver la pregunta del
  final).

## 6. Oculto hasta septiembre de 2027

Un solo interruptor, `CURSOS[1].activo` (el de 2.º), hoy `false`. Mientras está apagado:

| Dónde | Qué pasa |
|---|---|
| Portada y página de la tarea | `marcaDelAlumno` da curso 1 y sin pendientes **aunque el código diga otra cosa**: todos ven lo de hoy. Solo `?curso=2` sin código enseña 2.º (vista previa, §4) |
| Panel | Ni selector de vista, ni columnas Curso y Pendiente, ni curso al generar: el panel de hoy. Con `profesor.html?previa=2` sale todo, con un aviso «2.º en preparación: los alumnos no lo ven». Ahí se pueden preparar tareas de 2.º y de la unidad 20, porque no las ve ningún alumno. Las marcas de curso se pueden escribir si las reglas ya están publicadas, pero no tienen efecto hasta encenderlo |
| Catálogo | Las prácticas de 2.º pueden estar `disponible: true` en cuanto pasen su revisión: no salen en ninguna portada, porque nadie es de 2.º |
| Tests | Un test exige `activo: false` en 2.º. Encenderlo obliga a cambiar el test en el mismo commit, y eso solo lo hace la tarea de activación, con la firma |

**Encenderlo** (una tarea futura que dará de alta la 05, con firma en `reparto-app-2eso/autorizaciones.md`) es: reglas
publicadas, `activo: true`, el test cambiado, la guía del profesor (`docs/practicas-guia-profesor.md`) con un apartado de
cursos y pendientes, y los alumnos marcados.

Lo que no se puede ocultar, y no hace falta: el código está en un repositorio público, y una práctica o una tarea de 2.º
se abre si alguien escribe su URL. Pasa lo mismo hoy con las prácticas `disponible: false`: no se enlazan, y basta.

## 7. Los datos de 1.º de este curso

**No se tocan, y no hay migración.** Lo que tienen hoy los alumnos de 1.º sigue igual:

- Códigos sin `curso` ni `pendientes`, o sea de 1.º. Los documentos se quedan como están.
- Ids de práctica, `slug`, ejercicios, `ocultos`, `quitados` y `disponible`: no cambia ninguna fila de 1.º del catálogo.
- `UNIDADES`, `TAREAS`, `SECCIONES` (solo se les añade `cursos`), el progreso (`progreso-libre`, `progreso-tareas`), las
  asignaciones, los fallos y el formato de los códigos de resultado.
- El JSON de `config/tareas` de cada profesor se lee igual; uno sin unidades de 2.º es un JSON de hoy.

La 03 lo demuestra con los tests de siempre, que no cambian (los de `UNIDADES` y la plantilla incluidos), y con tests
nuevos que comparan la portada y el panel de 1.º antes y después.

**El paso al curso que viene** (¿mismos códigos o nuevos?) no hace falta decidirlo ahora. Con este diseño sirven las dos
cosas: un alumno que sigue con Juan Luis puede conservar su código y pasar a 2.º cambiándole el curso, con su progreso
de 1.º a la vista en el bloque de 1.º; uno nuevo recibe un código nuevo marcado de 2.º al generarlo.

## 8. Reglas de Firestore

Solo cambia `match /practicas-alumnos/{codigo}`, en `create` y `update`. **La 03 lo escribe en `firestore.rules` y no lo
publica.** Lo publica Juan Luis en la consola, como en la tarea 281: enlace de la consola y ruta absoluta del fichero.
Publicarlo antes de septiembre no tiene ningún riesgo: solo deja que el profesor ponga dos campos más, con su tipo
comprobado, en los códigos de su propio espacio. Por eso **no espera a la activación**: se le puede pedir en cuanto la 03
termine. Hasta que se publique, el panel no escribe esos campos para los de 1.º (no los llevan), y en la vista previa
dice con una frase clara que la marca de curso necesita las reglas nuevas, si la nube responde «permiso denegado».

```
    // Curso y pendientes del alumno (reparto P2E, tarea 03; docs/diseno-curso-2eso.md, §2). Opcionales:
    // sin `curso`, 1.º; sin `pendientes`, ninguno.
    function marcaCursoValida(d) {
      return (!('curso' in d) || (d.curso is int && d.curso >= 1 && d.curso <= 4))
        && (!('pendientes' in d) || (d.pendientes is list && d.pendientes.size() <= 3
              && d.pendientes.hasOnly([1, 2, 3])));
    }

    match /practicas-alumnos/{codigo} {
      allow get: if codigoSecreto(codigo);
      allow list: if profesorActivo() && resource.data.profesor == request.auth.uid;
      allow create: if profesorActivo() && codigoSecreto(codigo)
        && request.resource.data.keys().hasOnly(['profesor', 'n', 'alta', 'curso', 'pendientes'])
        && request.resource.data.profesor == request.auth.uid
        && request.resource.data.n is int && request.resource.data.n >= 1 && request.resource.data.n <= 1023
        && request.resource.data.alta is int
        && marcaCursoValida(request.resource.data);
      allow update: if profesorActivo() && resource.data.profesor == request.auth.uid
        && request.resource.data.keys().hasOnly(['profesor', 'n', 'alta', 'curso', 'pendientes'])
        && request.resource.data.profesor == request.auth.uid
        && request.resource.data.n is int && request.resource.data.n >= 1 && request.resource.data.n <= 1023
        && request.resource.data.alta is int
        && marcaCursoValida(request.resource.data);
      allow delete: if profesorActivo() && resource.data.profesor == request.auth.uid;
    }
```

`get` y `list` no cambian: el alumno sigue leyendo solo su código y el profesor solo los suyos. El administrador sigue
sin ver los códigos de los demás. Ninguna otra colección cambia: `asignaciones`, `progreso-*`, `fallos` y `config` ya
admiten todo lo de 2.º (slugs con `2e-`, unidades 21-29 dentro del JSON). `herramientas/probar-reglas.mjs` gana cuatro
comprobaciones: crear y cambiar un código con `curso: 2, pendientes: [1]` (200), con `curso: 9` (403), con `pendientes:
[7]` (403) y otro profesor que cambia el curso de un código ajeno (403). Se ejecutan después de publicar.

**Cuota**: ninguna lectura más. El curso viaja en documentos que ya se leen. Escrituras: una por alumno al cambiarle
el curso, y una vez al año.

## 9. El panel

- **Selector de vista** arriba, que se recuerda en el navegador: «1.º ESO», «2.º ESO» y «Pendientes de 1.º». Las dos
  últimas solo salen si el curso 2 está activo o con `?previa=2`. Sin ellas, la vista es 1.º y el panel es el de hoy.
  Un módulo puro (`_comun/cursos.js`) da, para cada vista:

  | Vista | Alumnos | Unidades del editor y tareas | Prácticas (columnas, «Qué falla más») |
  |---|---|---|---|
  | `1` | `curso` 1 | `UNIDADES` | de 1.º |
  | `2` | `curso` 2, con «(pendiente de 1.º)» si lo es | `UNIDADES_2` | de 2.º y, si salen en alguna de sus tareas, las de 1.º de esas tareas |
  | `p1` | `pendientes` con el 1 | la 20 | de 1.º |

- **«Mis alumnos»**: la lista es una sola, con todos. Con la vista de 2.º disponible, lleva las columnas Curso y Pendiente
  de 1.º, el curso de los nuevos al generar y el cambio en bloque (§2). El número de lista no cambia.
- **Tareas**: `tareasPorUnidad(config, vista)` agrupa por las unidades de la vista. Sin vista, `UNIDADES`, como hoy, y el
  test actual sigue valiendo. Los ejercicios que ofrece el editor son los de la unidad y, para repasar, los de cursos
  anteriores. La plantilla, la de la vista (§3.3).
- **Resultados, «Asignar tareas», «Hoy», retrasos y CSV**: filtran filas y columnas con la vista. Las funciones de
  `resultados.js` ya reciben listas: el filtro va antes de llamarlas, en `profesor.js` y `profesor-hoy.js`.
- **Informe diario** (`herramientas/informe-actividad.mjs`, que usan «Hoy» y el correo de Juan Luis): con `--vista
  1|2|p1` (por defecto 1, o sea lo de hoy), `tareaVigente` se calcula con las tareas de la vista. Con dos cursos hay dos
  tareas vigentes: el informe de cada vista tiene la suya.

## 10. Lo que hace la tarea 03

Dos bloques. **A** es lo del alumno y los datos, y **B** el panel. A va primero porque B se apoya en él. Si la 03 ve que no
le caben los dos en su sesión, cierra A entero (con sus tests y en verde) y deja B anotado en
`reparto-app-2eso/hechos/notas/` para que la 05 lo dé de alta como tarea propia. No se queda nada a medias en `main`.

### Bloque A: datos, alumno y reglas

| Fichero | Qué |
|---|---|
| `practicas/_comun/catalogo.js` | `CURSOS`, `UNIDAD_PENDIENTES_1`, `UNIDADES_2` (las nueve, con `desde: null`), `TODAS_LAS_UNIDADES`, `unidadPorN`, `cursoDeUnidad`, `unidadesDe`, `cursoDePractica`, `cursoActivo`; `cursos` en `SECCIONES`; `unidadesCon(fechas, curso = 1)`. Ninguna fila de `CATALOGO` cambia |
| `practicas/_comun/cursos.js` (nuevo) | Puro: `marcaDelAlumno(documento, { cursos })`, `tareasDelAlumno(tareas, marca)`, `bloquePrimero(...)` (lo del §4.4), `VISTAS`, `alumnosDeVista`, `tareasDeVista`, `practicasDeVista` |
| `practicas/_comun/tareas.js` | `erroresTareas`: `unidad` dentro de `TODAS_LAS_UNIDADES`; prácticas del curso de la tarea o de uno anterior; en la unidad 20, solo de 1.º. `erroresConfig`: fechas de cualquier unidad con fecha (no de la 20) |
| `practicas/_comun/nube.js` | `leerBusquedaRest` devuelve también `curso` y `pendientes` si son válidos (si no, como si no estuvieran) |
| `practicas/_comun/espacio.js` | La copia del navegador guarda y devuelve `curso` y `pendientes`; `resolverCodigo` los pasa |
| `practicas/vista-tareas.js` | `contextoDeResuelto` lleva la marca; `seccionesPorUnidad` ordena por `numero ?? n` y no saca unidades sin fecha (salvo vista previa); `seccionesPropias` filtra por curso |
| `practicas/portada.js` | Pinta según la marca (§4); bloque de 1.º; `?curso=2` sin código |
| `practicas/semana.js` y sus textos | Etiqueta «(de 1.º)» para una práctica de otro curso |
| `firestore.rules` | El cambio del §8, sin publicar |
| `herramientas/probar-reglas.mjs` | Las cuatro comprobaciones del §8 |

### Bloque B: panel e informe

| Fichero | Qué |
|---|---|
| `src/firebase.js` | `crearCodigos(lista, { curso })` (sin el campo si es 1) y `cambiarMarcaCurso(codigo, { curso, pendientes })` (quita los campos al volver a 1.º sin pendientes) |
| `practicas/profesor.html`, `practicas/profesor.js` | Selector de vista, `?previa=2`, columnas y cambio en bloque en «Mis alumnos», curso al generar, filtros de resultados, retrasos, «Qué falla más», «Asignar tareas» y CSV; `practicasVisibles` por vista |
| `practicas/profesor-tareas.js` | `tareasPorUnidad(config, vista)`, ejercicios ofrecidos por curso, plantilla por curso |
| `practicas/profesor-hoy.js` | Tareas y alumnos de la vista |
| `herramientas/informe-actividad.mjs` | `--vista`, por defecto 1 |

**Lo que no toca la 03**: ninguna práctica de 2.º (las hace el plan de la 05), `docs/practicas-guia-profesor.md` (se
escribe al activar, §6), `TAREAS` y las filas de 1.º del catálogo. Y no publica las reglas.

### Tests que escribe

| Test | Comprueba |
|---|---|
| `tests/practicas-cursos.test.js` (nuevo) | **1.º intacto**: `unidadesDe(1) === UNIDADES`, `UNIDADES` igual que antes (n, desde y títulos copiados en el test), toda fila de `CATALOGO` de hoy con `cursoDePractica` 1 (la plantilla, null) · **tablas**: `n` únicos en `TODAS_LAS_UNIDADES`, `curso === Math.ceil(n / 20)`, los nueve `tema` de `UNIDADES_2` iguales a los del TSV del inventario, `numero` del 1 al 9 sin repetir · **interruptor**: 2.º con `activo: false`; con él apagado, `marcaDelAlumno({ curso: 2, pendientes: [1] })` da 1.º sin pendientes; encendido (inyectando `cursos`), 2.º con `[1]`; `pendientes` que no son menores que `curso`, fuera · **portada** con un catálogo y unas tareas de ejemplo: un alumno de 1.º no ve ni una unidad 21-29 ni la 20, aunque haya una práctica de 2.º `disponible`; uno de 2.º ve sus unidades con fecha, «Ortografía» y el bloque de 1.º sin «Repaso de todo» fuera de él; un pendiente ve además las tareas de la 20 · **tareas**: una de 2.º con un ejercicio de 1.º vale; una de 1.º con uno de 2.º, no; una de la 20 con uno de 2.º, no; unas fechas con `n: 21` valen y con `n: 20`, no · **slugs** de prácticas de 2.º con `2e-` y 30 caracteres como mucho, y sus `DESTREZAS` dentro del TSV (hoy no hay ninguna: el test se cumple sin más y vigila las que lleguen) · **reglas**: `firestore.rules` tiene `curso` y `pendientes` en los dos `hasOnly` de `practicas-alumnos` y la función `marcaCursoValida` |
| `tests/practicas-espacio.test.js` (ampliar) | `leerBusquedaRest` con y sin los campos, y con valores malos (`curso: 9`, `pendientes: 'x'`, que se ignoran); copia del navegador ida y vuelta; un código de hoy da curso 1 |
| `tests/practicas-editor.test.js` (ampliar) | `tareasPorUnidad(config)` sin vista, igual que hoy; con la vista `2`, las nueve de 2.º en orden de `numero`; con `p1`, la 20 |
| `tests/practicas-resultados.test.js` o `practicas-hoy-tiempos.test.js` (ampliar) | Filas y columnas por vista; un pendiente sale en `2` y en `p1`, nunca en `1`; `tareaVigente` por vista |

Antes de cerrar: `npm test` en verde, mirando el código de salida. Clics de verdad (headless, a 375 y a 1200 px) en la
portada sin código, con un código de prueba de 1.º y con `?curso=2`, y en el panel con y sin `?previa=2`. La portada de
1.º y el panel sin `?previa` tienen que verse iguales que antes del cambio. Al cerrar, decirle a Juan Luis que publique las
reglas (§8).

## 11. Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| **A. El curso en el espacio del profesor** (un campo en `config`, o un espacio por curso) | Un profesor con 1.º y 2.º necesitaría dos espacios, y el alumno, dos códigos. Y los pendientes son de 2.º pero ven 1.º: el curso es del alumno, no del profesor. También se pensó en un curso por defecto del espacio, más la marca de cada alumno: dos fuentes para lo mismo. Elegir el curso al generar los códigos da la misma comodidad con una sola fuente |
| **B. El curso en `asignaciones/{código}`**, junto a la versión breve | Llega después de pintar y con una copia de hasta 30 min: la portada de un alumno de 2.º saldría un momento como de 1.º. El panel tendría que cargar todas las asignaciones para saber de qué curso es cada alumno. Y la mayoría de los alumnos no tiene ese documento: habría que crear uno por alumno |
| **C. Grupos** (una entidad nueva: 2.º A, 2.º B…) | La app no tiene grupos y no le hacen falta: las tareas son del profesor. Grupos sería más de lo que se pide, con su almacén, su pantalla y sus reglas, y el curso cubre lo necesario |
| **D. El curso y los pendientes en el JSON público de `config`, por número de lista** | Ninguna regla nueva, pero ese JSON lo lee cualquiera. Como las listas van en orden alfabético, un compañero podría deducir quién tiene 1.º pendiente. Es un dato académico de un menor |
| **E. Unidades de 2.º con `n` del 1 al 9 y un campo `curso` aparte** | Cada referencia a una unidad (tareas, catálogo, editor, la clave `abiertas` del navegador, el informe) necesitaría dos datos, y un descuido mezclaría la unidad 4 de 1.º con la 4 de 2.º. Con rangos que no se repiten, el número basta |
| **F. Las unidades de 2.º dentro de `UNIDADES`** | Todo lo que recorre `UNIDADES` hoy (portada, editor, plantilla, «Repaso de todo» y varios tests) empezaría a ver 2.º y habría que filtrarlo uno a uno. Con una tabla aparte, lo de 1.º no se entera |
| **G. Un campo de tarea `paraPendientes`** en vez de la unidad 20 | Validación, editor, portada y resultados tendrían que aprender un caso nuevo. Una unidad ya lo hace todo |
| **H. Ocultar 2.º solo con el `disponible` de cada práctica** | Mezcla «esta práctica está lista» con «2.º ya ha empezado», y no oculta las tareas ni las marcas. El interruptor por curso separa las dos cosas |
| **I. Que el número de la unidad de 2.º siga el orden de la temporización** | La temporización no está decidida: renumerar después obligaría a tocar tareas y catálogo. Con `n` fijo por tema, el orden es un campo aparte (`numero`) |
| **J. App o repositorio aparte para 2.º, o los tipos sueltos de `src/`** | Ya descartado en `proyecto.md`; no se vuelve a abrir |

## 12. Pregunta para Juan Luis (de fondo, no bloquea)

**¿Las tareas de los pendientes cuentan para aprobar las Matemáticas de 1.º, y cómo?** El diseño deja que cada tarea
tenga su marcador sobre 100, como todas, y que el panel dé sus resultados en la vista «Pendientes de 1.º», con CSV. El
alumno **no ve ninguna nota de 1.º** calculada por la app. Si quieres que la vea (por ejemplo, «llevas un 6,5 de
recuperación»), o que el panel calcule una nota de pendientes con alguna regla tuya, es una tarea más, después de la 03.

Una decisión que he tomado y que se cambia con una línea si no te convence: **todos** los de 2.º ven, plegadas, las
prácticas de 1.º para repasar, no solo los pendientes (§4).
