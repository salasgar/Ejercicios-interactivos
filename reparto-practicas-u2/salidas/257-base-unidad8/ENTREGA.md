# ENTREGA · Tarea 257 · Base de la unidad 8 (Geometry)

Sesión `s-20261207T230325-f8d5d042` (Opus 5.5, ALTO, abierta por el lanzador, sin nadie delante), 2026-12-08.
**Commit del código: `d9d7520a`** (39 ficheros, +3769 −11). `npm test`: **3027/3027** (`tests/practicas-geometria.test.js`:
18 tests, con 500 juegos de datos al azar por figura y por contexto).

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/_comun/geometria.js` (nuevo, ~2300 líneas) | la base: figuras en SVG desde los datos, comprobaciones exactas, ternas, clasificación, movimientos, ejes, errores típicos, huella, contextos. La API, en su cabecera |
| `tests/practicas-geometria.test.js` (nuevo) | casos a mano + 500 juegos por figura (SVG bien formado, sin NaN, con viewBox; rótulos dentro y sin pisarse; lados a escala ±1 %, ángulos ±1°), figuras imposibles, alt sin la respuesta, cada error típico, distractores, huella, contextos |
| `practicas/_comun/catalogo.js` | trece filas, ids **103-115** (libres: el mayor en uso era el 102), `unidad: 8`, `disponible: false`; la U8 en `UNIDADES` desde el **2027-04-26** |
| `practicas/portada.js` | siete bloques de la U8 y trece `DESCRIPCION` |
| `practicas/_comun/registro.js` | `DESTREZAS` de la U8 (y su comentario) |
| `practicas/_comun/proporcion.js` | **solo** la unidad `ha` (hectárea, sinónimo exacto del hm², fuera de `ESCALERAS`) y sus alias de lectura (`hectárea(s)`, `hectarea(s)`, `hectares`) |
| `practicas/<slug>/index.html` y `practica.js` | los trece esqueletos, con los nombres de ejercicio de cada ficha y `sinAyuda` |
| `docs/practicas-unidad8.md` (nuevo) | la presentación, el §7 (88 filas) con «Lo que este reparto añade» y «Destrezas sin práctica»; §1-6 y §8, «Por escribir (tareas 271-276)» |
| tests comunes | `practicas-comun` (13 filas, 44 ejercicios), `practicas-semana` (`[1…8]`, `unidadActual` 25-4 y 26-4, `<= 8`, test de los bloques de la U8), `practicas-registro` (`[8, 'practicas-unidad8.md']`, 88 filas), `practicas-editor` (un 0 más), `practicas-espacio` (la unidad inexistente pasa de `n: 7` a `n: 9`, como pedía la trampa), `practicas-proporcion` (test de la hectárea) |

**Titularidad: desde que esta tarea está LISTA, cada carpeta `practicas/<slug>/` es de su tarea (258-270)**, que la
sustituye entera. `geometria.js` lo pueden tocar solo la base y las tareas de publicación (271-276), una cada vez.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-geometria.test.js
node -e "import('./practicas/_comun/geometria.js').then(G => console.log(G.trianguloRectangulo({ a: 6, b: 8, c: 10, incognita: 'c', giro: 30 }).svg))"
```

La hoja de muestra (38 figuras, no comiteada) la hace `node /tmp/geo-muestra/hacer.mjs` → `/tmp/geo-muestra/index.html`
(se puede abrir sin servidor: los SVG van dentro). **Mirada en Chrome headless a 375 px y a 1200 px** (capturas
`/tmp/geo-muestra/muestra-375.png` y `muestra-1200.png`), con calma, figura por figura. Lo que se vio y se arregló antes
del commit: `rotulo: null` no quitaba la medida del ángulo; el rótulo de un ángulo pequeño rozaba el lado; las rayitas
de lados iguales y las flechas de paralelas caían en el mismo punto (las flechas van ahora a un tercio del lado); en el
rombo, las rayitas de las mitades se pisaban con su medida; en la circunferencia, las direcciones por defecto juntaban
el diámetro con el arco; y la cuadrícula salía de 12 px porque `ancho` era a la vez el número de cuadros y el ancho en
píxeles (el de píxeles se llama ahora **`anchoMax`**). Lo que no se ha mirado: las prácticas con clics (no existen aún).

## La API de `geometria.js`

| Grupo | Funciones y constantes |
|---|---|
| Números | `exacto(x)` (entero, `Fraccion`, `Cantidad`, '2,5', '3/4', 2.5) · `PI` = 314/100 · `raizExacta` · `rotuloAngulo('A')` → Â, `('ABC')` → AB̂C · `medidaTexto(v, unidad, idioma, { cuadrado })` |
| Exactas | `existeTriangulo` · `sumanAngulos` · `anguloValido(g, { extremos })` · `esRectangulo` · `claseAngulo` + `NOMBRES_ANGULO` · `claseTrianguloPorLados` (exclusiva) · `claseTrianguloPorAngulos` (por los lados) + `NOMBRES_TRIANGULO` · `clasificarCuadrilatero(v)` · `clasesCuadrilatero(v \| { tipo, … })` → `{ clase, nombreMasPreciso, validos }` (inclusiva) · `nombresQueValen(clase, casillas)` · `verticesDe(tipo, medidas)` + `NOMBRES_CUADRILATERO` · `nombrePoligono` + `NOMBRES_VALIDOS` · `elementoCirculo({ centro, radio, p, q })` · `perimetro(fig)` · `area(fig)` · `longitudCircunferencia` · `areaPoligono` · `ladoExacto` · `esSimple` · `esConvexo` |
| Ternas | `PRIMITIVAS_ACTA` · `TERNAS` (54) · `esTerna(a, b, c)` · `ternasDe(ctx)` |
| Movimientos (y hacia arriba; «horario» = el de la pantalla) | `trasladar` · `girar(f, centro, 90 \| 180 \| 270, sentido)` · `reflejar(f, ['vertical' \| 'horizontal', k])` · `tipoDeMovimiento(original, imagen)` · `claveGiro` · `relacion(v1, v2)` · `figuraNoCongruente(v, rng)` |
| Simetría | `ejesDeSimetria(fig)` → **`{ numero, ejes: [{ punto, direccion, orientacion }], centro }`** (fig: vértices, `{ regular: n }`, `{ circulo: true }` → `Infinity`, `{ letra }`) · `tieneSimetriaDeGiro` · `FIGURAS_ASIMETRICAS` (9) · `LETRAS_PALO` (las 26 mayúsculas, de trazo recto) |
| Figuras | ver la tabla siguiente; todas devuelven `{ svg, alt, alts, datos, puntos, lados, rotulos, viewBox, escala }`; opciones comunes `giro`, `reflejo`, `idioma`, `unidad`, `anchoMax`, `oculto`, `alt` |
| Errores | `ERRORES_TIPICOS` (72) · `distractores(cands, correcta, { validas })` · `hayEquivalentes` · `NO_ES_ERROR` · `planteamientoPitagoras(x, y, buscado, idioma)` → `{ correcto, equivalentes }` |
| Huella | `huella` (la FNV-1a de `proporcion.js`) · `normalizarCaso` · `huellaCaso(tipo, datos)` |
| Contextos | `CONTEXTOS` (20) · `contexto(id)` · `generarDatos(ctx, rng)` · `dentroDeCota` · `enunciado(ctx, datos, idioma, pregunta)` · `NOMBRES` |

`lados` (de las figuras con lados tocables: triángulos, rectángulo, cuadriláteros, polígonos, circunferencia) da cada
lado con su clave y sus extremos en coordenadas del viewBox, para poner encima zonas de toque de 44 px (262, 266). `puntos`
da los vértices con nombre (los tests miden con ellos).

## Las figuras y su correspondencia con `LISTA-DE-FIGURAS.md`

| `geometria.js` | Papel (`figuras_u8.py`) | Notas |
|---|---|---|
| `angulo({ amplitud \| grados, rotulo \| valor, letras, letra, nombre, brazos, marca, paraDibujar })` | `angulo` ★ | `brazos` (de 1 a 3 veces uno el otro) lo pide la 258 |
| `angulosQueSeCortan` (alias `rectasQueSeCortan`) | `angulos_que_se_cortan` | |
| `angulosSobreRecta` (alias `llanoPartido`) | `angulos_sobre_recta` | |
| `paralelasYSecante` | `paralelas_y_secante` | mismos nombres de ángulos (`S_ar_der`…) |
| `trianguloAngulos` / `triangulo({ angulos })` | `triangulo_angulos` | el 90° lleva siempre su cuadradito, aunque no lleve rótulo (259) |
| `trianguloLados` / `triangulo({ lados })` | `triangulo_lados` | `letrasLados` ({ a: 'm', … }) para la 262 |
| `trianguloBaseAltura` | `triangulo_base_altura` ★ | |
| `trianguloRectangulo` | `triangulo_rectangulo` ★ | `terna: 'acta' \| 'exacta'` |
| `rectangulo` | `rectangulo` ★ | |
| `rombo` | `rombo` ★ | |
| `cuadrilatero`, `paralelogramo({ tipo, … })`, `verticesDe` | `cuadrilatero`, `vertices_de` ★ | `paralelogramo` es el nombre de la ficha 265: un `cuadrilatero` con los vértices del tipo; vale para los trapecios (268, 270) |
| `cuadrilateroAngulos({ angulos })` | — (la lista no lo tiene: U8-4C-14) | **nueva**, la pide la 269 |
| `poligono({ vertices … })` y `poligono({ n, tipo, semilla })` | `poligono` ★ | la forma generada (regular, irregular, cóncavo) y `numerarLados` las pide la 264 |
| `poligonoRegular` | `poligono_regular` ★ | lo exacto es `n` |
| `circulo({ elementos, angulos, distanciaCuerda, resaltado, letras, rotulos })` | `circulo` ★ | `resaltado: 'circunferencia' \| 'circulo'` y los señuelos (`senuelo-interior`, `senuelo-centro`) los pide la 266 |
| `cuadricula` | `cuadricula` ★ | |
| `movimiento({ …, mostrarAyuda })` | `movimiento` ★ | con `mostrarAyuda: false`, ni eje, ni centro, ni vector, y el alt no dice el movimiento |
| `figuraEjes`, `conEje(figura, recta)` | `figura_ejes` ★ | `datos.esEje`, exacto, para «¿es un eje?» (268) |
| `letra` (alias `letraDePalo`) | `letra` | 26 letras (el papel trae 15) |
| `cuadradoPartido({ n })` | — | **nueva**, el cuadrado de 1 m en 10 × 10 de la 260 (la cuadrícula se queda en 12 × 8 como manda el acta) |
| — | `segmento_control`, `rectas`, `transportador`, `pitagoras_cuadrados`, `escalera`, `paralelogramo` (con altura), `trapecio` (con altura), `semicirculo`, `recta_y_circunferencia`, `compuesta`, `pareja`, `friso`, `mosaico` | **no se calcan**: son de papel (punto r) o ninguna ficha 258-270 las pide. `relacion` sí está, por si se quiere `pareja` |

## Errores típicos (72)

Todos con su `ejemplo` y su `nombre` en los dos idiomas (están en el fichero). Los **37 de la ficha 257** están todos. Los
que pedían las fichas 258-270 y la 257 no listaba, **añadidos** (35): `recto-por-obtuso`, `agudo-por-obtuso`,
`completo-por-llano`, `lados-largos-por-amplitud` (258); `correspondiente-por-contiguo`, `sumar-sin-restar`,
`copiar-el-dato` (259); `hectarea-por-mil` (260); `lado-por-cuatro` (261); `restar-buscando-hipotenusa`, `sin-cuadrados`,
`sin-cuadrado-en-la-x` (262); los siete nombres de polígono `hexagono-por-heptagono`, `heptagono-por-hexagono`,
`hexagono-por-octogono`, `octogono-por-hexagono`, `eneagono-por-decagono`, `decagono-por-eneagono`,
`pentagono-como-cuatro` (264); `cuadrado-por-rombo`, `rectangulo-por-cuadrado`, `exclusiva`, `olvidar-paralelogramo`
(265); `arco-por-cuerda`, `diametro-por-radio` (266); `180-por-90`, `izquierda-por-derecha`, `arriba-por-abajo` (267);
`ejes-en-el-romboide`, `lados-por-ejes`, `la-mitad` (268); y los tres de cálculo del círculo para la 269,
`multiplicar-en-vez-de-dividir`, `dividir-en-vez-de-multiplicar`, `diametro-como-radio`, más `contar-las-lineas` (U8-5C-09).

**Decisiones (técnicas, de la base):**
- **`perimetro-por-area`** = se pedía el perímetro y ha calculado el área; **`area-por-perimetro`** = al revés (como lo usa
  la 269; la 261 no lo fijaba). Reciben `(base, altura, unidad)` y devuelven la `Cantidad` equivocada, con su unidad.
- Los ids del círculo **`radio-por-diametro`**, **`diametro-por-radio`**, `diametro-por-cuerda`, `cuerda-por-arco`,
  `arco-por-cuerda` son **de nombres** (la confusión de la 266). Para las cuentas (la 269) hay ids aparte:
  `multiplicar-en-vez-de-dividir` (el radio de un diámetro de 12 → 24), `dividir-en-vez-de-multiplicar` y
  `diametro-como-radio` (L = 2 · π · d). **La 269 tiene que usar estos** donde su ficha dice `radio-por-diametro` (paquete
  5) y `diametro-por-radio` (paquete 1).
- **No añadidos**, por ambiguos: `saltos-de-longitud-mal-contados` (260: ¿el 1000 de dónde sale? con dos saltos no hay un
  error con nombre que dé ×1000), `contar-desde-otro-vertice` (267) y `n-menos-o-mas-uno` (268). Si la tarea los quiere,
  que los defina en su ENTREGA y la próxima base los recoja; mientras, esos distractores no se usan.
- Los de clasificar devuelven claves (`'obtuso'`, `'rombo'`, `'diametro'`, `'simetria'`, `'90-antihorario'`); los de
  polígonos, el número de lados del nombre equivocado; los de ejes, un número; los de traslación, `[dx, dy]`; `exclusiva` y
  `olvidar-paralelogramo`, listas ordenadas como las casillas.
- `distractores(…, { validas })`: con `validas: clasesCuadrilatero(v).validos` no sale nunca un nombre verdadero por
  inclusión (un cuadrado y «rectángulo»), salvo que la pregunta sea «el nombre más preciso» (entonces no se pasa `validas`).

## Ternas (`TERNAS`, 54)

El criterio de `terna_admitida` del papel, idéntico: 3-4-5, 5-12-13, 8-15-17 y 7-24-25 por un número de una cifra decimal,
con la hipotenusa c, 10 · c o 2 · c en {1…20, 25, 30, 40, 50, 100}. El test lo coteja con 21 ternas admitidas y 10
excluidas escritas a mano (20-21-29, 9-40-41, 10-24-26, 16-30-34, 12-35-37…), y con las **cinco escaleras** del papel.

## Contextos (20) y sus cotas (acta, «Cotas de realismo aprobadas»)

| id | figura | cota | preguntas |
|---|---|---|---|
| `habitacion` | rectángulo | 3-8 m por 2-7 m (acta: 2-8 m) | perimetro, area |
| `aula` | rectángulo | 7-10 por 6-9 m (acta: 6-10 m) | perimetro, area |
| `campo-futbol` | rectángulo | 90-120 por 45-90 m, de 5 en 5 | perimetro, area |
| `pista-baloncesto` | rectángulo | 28 por 15 m | perimetro, area |
| `jardin` | rectángulo | 10-60 por 10-40 m (acta: parcela 10-200 m) | perimetro, area |
| `huerto` | rectángulo + valla | 10-200 por 10-120 m; valla 3-40 € el metro | perimetro, area |
| `baldosa` | cuadrado | 20-60 cm | perimetro, area |
| `folio` | rectángulo | 21 por 29,7 cm | perimetro, area |
| `mesa` | rectángulo | 80-200 por 60-120 cm (acta: 60-200) | perimetro, area |
| `finca-ha` | superficie | 0,1-50 ha | a-m2 |
| `parque-m2` | superficie | 1000-500 000 m² (0,1-50 ha) | a-ha |
| `escalera` | Pitágoras | 2-6 m, pie 0,5-2 m y menor que la altura: **5 ternas** (1,2-1,6-2; 0,7-2,4-2,5; 1,5-2-2,5; 1,8-2,4-3; 1,4-4,8-5) | altura, largo, pie |
| `cable-poste` | Pitágoras | cable 2-20 m: 37 ternas | cable, poste |
| `cometa` | Pitágoras | cuerda 10-50 m: 25 ternas | altura, cuerda |
| `rampa` | Pitágoras | 2-20 m, altura entre horizontal ≤ 7/24 (rampa de carga): 7 ternas (las 7-24-25) | rampa, horizontal |
| `arbol` | Pitágoras | árbol 2-30 m, hasta 50 m de la copa al final de la sombra: 38 ternas | distancia, sombra |
| `figura` | Pitágoras | lados de 2 a 30 cm (figura sin contexto): 38 ternas | c, a |
| `rueda-bici` | círculo | diámetro 50-70 cm | longitud, radio |
| `pizza` | círculo | diámetro 20-50 cm | area, longitud |
| `rotonda` | círculo | diámetro 20-60 m | longitud, area |

Todo rectángulo de contexto, de 1 : 4 como mucho. **No entran** (menos de tres ternas del acta creíbles en su cota, regla
de la ficha): la **pantalla de móvil** (14-17 cm: las ternas que caben, 9-12-15 o 8,4-11,2-14, no tienen forma de móvil),
el **televisor** (80-190 cm: solo 60-80-100 y 28-96-100, ninguna 16 : 9), la **mesa por la diagonal** (lados de 60 a 200:
solo 60-80-100), el **campo de fútbol por la diagonal** (ninguna) y la **puerta** (no tiene cota en el acta). Eso deja a la
263, ejercicio 3, sin sus contextos de mesa y pantalla: puede usar `figura` (el rectángulo sin contexto) o pedirle a Juan
Luis una cota nueva.

## Destrezas por práctica (`DESTREZAS`)

| slug | ids |
|---|---|
| `clasifica-angulo` | U8-1C-04 |
| `angulo-que-falta` | U8-1C-07, U8-1C-08, U8-1C-13 (propuesta) |
| `unidades-superficie` | U8-2C-02, U8-2C-03 |
| `perimetro-o-area` | U8-2A-03 |
| `hipotenusa-o-cateto` | U8-3C-01, U8-3A-03 |
| `pitagoras-figura` | U8-3C-02, U8-3C-06, U8-3C-07 |
| `nombra-poligono` | U8-4C-01 |
| `nombre-mas-preciso` | U8-4C-12, **U8-4A-01** (añadida: el ejercicio 1, con las figuras giradas) |
| `elementos-circunferencia` | U8-5C-01 |
| `que-movimiento` | U8-5C-11, U8-5C-12 (propuesta) |
| `cuenta-ejes` | U8-6C-03 |
| `errores8` | U8-1C-07, U8-1C-08, U8-1C-11, U8-2C-02, U8-2C-05, U8-2C-07, U8-2A-03, U8-3C-02, U8-3C-06, U8-4C-14, U8-5C-02 |
| `leelo8` | U8-1B-01, U8-1B-02, U8-2B-01, U8-3B-01, U8-4B-01, U8-4B-02, U8-5B-01, U8-6B-01 |

De las 41 nucleares, 19 tienen práctica; las 22 sin práctica, una a una y con dónde cabrían, en el §7 de
`docs/practicas-unidad8.md`. **Propuesta** (no añadida): U8-2A-02 en `unidades-superficie` 3, U8-5C-02 en
`elementos-circunferencia` 1 y U8-4C-03 en `nombra-poligono` 1, sin cambiar el número de ejercicios.

## Lo que las fichas 258-270 piden y no se sostiene (para cada tarea y la coordinadora)

- **258**: «86°» en la lista de ángulos cerca de la frontera rompe la regla (a 5° o más de 90°): `anguloValido(86)` es
  false y `angulo` lanza. Que use 85°.
- **260**: con dos saltos, `superficie-por-diez` (×10 por salto = ×100) y `un-solo-salto` (×100) dan **siempre** el mismo
  número; `distractores` se queda con el primero. El ejemplo del inventario (4500 cm² = 4,5 m² como «de 10 en 10») divide
  entre 1000, que no es de 10 en 10: es otro error sin nombre. El «10» fijo del ejercicio 1 con dos saltos no sale de un
  error con nombre.
- **263**: los contextos de mesa, pantalla y puerta (arriba).
- **264**: «un tercio cóncavos» con n = 3 es imposible: `poligono({ n: 3, tipo: 'concavo' })` lanza.
- **265**: «Un rectángulo tiene los cuatro lados iguales» (F) es discutible con la definición inclusiva (el cuadrado lo
  es): mejor «Todo rectángulo tiene los cuatro lados iguales».
- **266 y 269**: el doble sentido de `radio-por-diametro` (arriba).
- **267**: la base admite `girar(…, 270, …)` para calcular, pero ninguna figura ni texto dice 270° (`movimiento` solo
  acepta 90° y 180°, como el acta). El centro del giro: un vértice o un cruce a dos cuadros como mucho.
- **268**: `ejesDeSimetria` devuelve un objeto: el número es `.numero` (la 267 escribía `=== 0`). El equilátero, como el
  hexágono, va por `{ regular: 3 }`. La «O» de palo es un rectángulo (2 ejes, como pide la ficha); la B y la D, de trazos
  rectos simétricos.
- **270**: el «trapecio» es `paralelogramo({ tipo: 'trapecio_isosceles', … })`.
- **Rótulo de figura en la cuadrícula**: `rotulo` ('F', 'F′') va en el centroide de los vértices, que en una L cae cerca
  de la esquina de dentro; si estorba, mejor letras en los vértices (`letras`).

## No comprobado

- Las prácticas con clics (no existen): las comprueban 258-270 y las publicaciones 271-276, que miran cada figura a 375 px
  y en ancho con su hoja y su examen.
- El cotejo con las hojas y los exámenes de la U8 (no existen todavía): `huellaCaso` está lista para ello.
