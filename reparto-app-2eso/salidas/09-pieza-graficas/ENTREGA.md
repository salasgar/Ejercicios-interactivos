# ENTREGA · Tarea 09 · Pieza común de 2.º: `practicas/_comun/graficas.js`

Sesión `s-20261230T223932-21ec92a4` («P2E T09 (ALTO)», Opus 5.5, abierta por el lanzador, sin nadie delante),
2026-12-30, de 22:39 a 23:21 UTC (41 min). `npm test`: **4003/4003, código de salida 0** (`tests/practicas-graficas.test.js`: 18 tests).

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/_comun/graficas.js` (nuevo, ~1640 líneas) | la pieza: el plano en SVG desde los datos, funciones y lecturas exactas, rectas, parábolas, inversa, gráficas a trozos, movimientos con coordenadas, interacción (pura y `activarPlano`), 30 errores típicos, distractores, huella y 10 contextos con su cota. **La API, en su cabecera** |
| `tests/practicas-graficas.test.js` (nuevo, 18 tests) | casos a mano; 3000 casos al azar con semilla fija por cada familia, recalculados por otro camino; planos; lo que lanza; errores; huella; interacción con un DOM de juguete; contextos y cotas |
| `reparto-app-2eso/salidas/09-pieza-graficas/muestra.mjs` | escribe la hoja de muestra (25 figuras) y la página interactiva en `/tmp/graf-muestra/` |

No se ha tocado nada más: ni `geometria.js`, `fracciones.js` ni `proporcion.js` (se importan), ni el catálogo, ni
las prácticas, ni `src/`. Nada de lo nuevo lo enlaza ninguna página: los alumnos no ven nada.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-graficas.test.js
node reparto-app-2eso/salidas/09-pieza-graficas/muestra.mjs      # → /tmp/graf-muestra/index.html (sin servidor)
```

## La API, por grupos (el detalle, en la cabecera del fichero)

| Grupo | Funciones y constantes |
|---|---|
| Números | `exacto` (el de geometria.js) · `numeroTexto` · `parATexto` ('(2, −3)'; '(2,5; −3)' con coma decimal) · `leerPar` (lo que teclea el alumno: '(2, −3)', '2,-3', '(2,5; 3)', '(2,5, 3)'; null si es ambiguo) |
| Intervalos | `intervalo` · `intervaloATexto`, `intervalosATexto` ('[0, 3) ∪ (5, 7]') · `unirIntervalos` · `mismosIntervalos` · `claveIntervalos` |
| Funciones | `recta`, `rectaPorDosPuntos`, `rectaDeEcuacion(a, b, c)`, `pendiente`, `parabola`, `inversa` · `valor`, `tablaDeValores` · `tipoDeFuncion` + `NOMBRES_TIPO` · `corteDeRectas` (secantes, paralelas, coincidentes; también verticales) · `vertice`, `ejeDeSimetria`, `abertura` · `cortesConEjes` (null si los cortes son irracionales) · `esFuncion` (también vertical, circunferencia y curvas que vuelven) · `esFuncionTabla` · `rectaATexto`, `parabolaATexto`, `funcionATexto`, `polinomioATexto` |
| A trozos | `trozos` (valida que sea función), `poligonal` · `valorEn`, `dondeVale` · `dominio`, `recorrido` · `cortes` · `monotonia` (intervalos abiertos) · `extremos` (relativos y absolutos; null si no se alcanza) · `esContinua` · `pendientes`, `pendienteTramo` · `esLegible` |
| Movimientos | `trasladarPunto`, `simetrico(p, 'x' \| 'y' \| 'origen')`, `girarEnOrigen(p, 90 \| 180 \| 270, sentido)` · `movimientosQueLlevan` (todas las descripciones que valen) · `ordenDeGiro` · `ejesDeSimetria` (el de geometria.js, reexportado) |
| Plano | `plano({ x, y, elementos, idioma, alt, oculto, anchoMax, descripcion })` → `{ svg, alt, alts, datos, puntos, rotulos, viewBox, marco }` · elementos: punto, segmento, vector, recta, vertical, parábola, inversa, circunferencia, curva, trozos, polígono, intervalo · `LETRA` (14), `MAX_CELDAS` (16 × 12), `letraPx`, `anchoTexto` |
| Interacción | `aSvg`, `deSvg` · `moverCursor` · `ZONA_MIN` (44), `ANCHO_375` (343), `pxPorUnidad`, `celdaPx`, `confirmarAlTocar` · `tramosDelEje`, `tramoEn`, `alternar`, `ponerPunto` · `activarPlano(svg, marco, { modo: 'punto' \| 'puntos' \| 'tramos', … })` |
| Errores | `ERRORES_TIPICOS` (30) · `NO_ES_ERROR` (5) · `distractores` · `mismoValor`, `claveValor` |
| Huella | `huella` · `normalizarCaso` · `huellaCaso` (por valor: una recta por dos puntos es su m y su n) |
| Contextos | `CONTEXTOS` (10) · `contexto` · `generarGrafica` · `generarCarrera` · `dentroDeCota` · `puntosLegibles` · `ejesDe` · `elementosDe` · `enunciadoGrafica` · `NOMBRES` (los inventados de geometria.js) |

## Qué usa cada práctica

| Práctica (ficha) | Lo que le sirve de aquí |
|---|---|
| `2e-sistema-grafico` (32) | `plano` con dos `recta` (la segunda con `estilo: 'segunda'`: otro color **y** a trazos, se distingue sin color), `rectaDeEcuacion`, `corteDeRectas`, `activarPlano` modo `punto` (el corte) o `puntos` con `max: 2` (tabla y recta), `paralelas-por-coincidentes` |
| `2e-coordenadas` (34) | `plano` de cuatro cuadrantes, `activarPlano` modo `punto`, `leerPar`, `parATexto`, `esFuncion` + elementos `circunferencia`, `vertical`, `curva` para «¿es función?», `esFuncionTabla`, `tablaDeValores`; errores `coordenadas-al-reves`, `signo-de-x`, `signo-de-y` |
| `2e-lee-la-grafica` (35) | `generarGrafica` + `ejesDe` + `elementosDe`, `puntosLegibles` (solo se pregunta lo que cae en un cruce), `valorEn`, `dondeVale`, `dominio`, `recorrido`, `esContinua` (aparcamiento frente a temperatura), `cortes`, `activarPlano` modo `puntos` para los cortes; errores `lee-en-el-otro-eje`, `cuadros-sin-escala`, `dominio-por-recorrido`, `extremos-cerrados`, `extremos-abiertos`, `corte-x-por-corte-y` |
| `2e-crecimiento` (36) | `monotonia`, `tramosDelEje` + `activarPlano` modo `tramos` (tocar en el eje los tramos), `extremos`, `generarCarrera` («quién fue más rápido»), `pendientes` (las velocidades); errores `intervalos-con-la-y`, `maximo-por-su-x` |
| `2e-funcion-lineal` (37) | `recta`, `pendiente`, `rectaPorDosPuntos`, `tipoDeFuncion`, `activarPlano` modo `puntos` con `max: 2` (dibujar la recta); errores `pendiente-al-reves`, `pendiente-signo`, `pendiente-en-cuadros`, `ordenada-por-corte-x`, `directa-por-afin` |
| `2e-rectas-y-modelos` (38) | `rectaPorDosPuntos`, `rectaATexto`, contextos `taxi` y `deposito` (afines, con `funcion`), `mismoValor` para «¿la misma función?»; errores `m-por-n`, `n-con-signo-cambiado` |
| `2e-parabolas` (61) | `parabola`, `vertice`, `ejeDeSimetria`, `abertura`, `cortesConEjes`, `tablaDeValores`, `inversa` y `tipoDeFuncion` («¿qué tipo de función?»), contextos `pelota` y `cohete`; errores `vertice-signo`, `vertice-sin-el-2`, `maximo-por-minimo`, `cuadrado-del-negativo` |
| `2e-movimientos` (64) | `plano` con `poligono` (`estilo: 'imagen'` para la imagen), `vector`, `trasladarPunto`, `simetrico`, `girarEnOrigen`, `movimientosQueLlevan`, `ordenDeGiro`; errores `traslacion-restando`, `vector-cambiado`, `eje-cambiado`, `simetria-de-los-dos`, `giro-sentido`, `giro-cambiar-coordenadas`, `giro-180-un-signo` |

## Decisiones (técnicas, de la pieza)

1. **Puro salvo `activarPlano`.** La ficha pide un módulo puro, y lo es: todo lo que decide (qué cruce se ha tocado,
   adónde va el cursor con cada tecla, qué tramo del eje, qué pasa al tocar un punto puesto) son funciones puras con su
   test. Pero si el cableado de toque y teclado no estuviera aquí, las ocho prácticas lo escribirían ocho veces (no
   pueden tocar la pieza): por eso va `activarPlano`, al final, separado, como `crearRecta` en `recta-enteros.js`. No
   toca el DOM al importar; recibe el `<svg>` ya pintado. Probada con un DOM de juguete en Node y en Chrome de verdad.
2. **Los 44 px.** Un plano de 12 × 8 a 375 px tiene cuadros de unos 26 px: no caben zonas de 44 px por cruce sin
   montarse. Solución: tocar pone un **cursor** en el cruce más cercano (se ve dónde ha caído; se corrige arrastrando o
   con las flechas) y la respuesta se da con Enter o con el botón de la práctica. `confirmarAlTocar(marco)` dice si los
   cuadros miden 44 px o más (entonces soltar el dedo ya responde). Los tramos del eje sí tienen su franja de 44 px.
3. **Regla de oro, tres trampas que la pieza deja dichas** (están también en `NO_ES_ERROR`):
   - la simetría respecto del origen **es** el giro de 180°, y girar 270° en un sentido es girar 90° en el otro:
     `movimientosQueLlevan` devuelve todas las descripciones; una práctica que pregunte «¿qué movimiento?» tiene que
     aceptarlas todas o no poner esos casos;
   - «función lineal» es y = mx en unos libros y y = mx + n en otros, y en inglés *linear* es y = mx + c: las claves son
     `directa` y `afin`, y **nunca** deben ir «lineal» y «afín» como opciones distintas de una pregunta (FUN-17, FUN-21);
   - con una meseta en lo alto (paseo, bañera, aparcamiento: `mesetaArriba`), el valor del máximo se lee sin dudar,
     pero «¿dónde está el máximo?» o «¿hay máximo relativo?» no: con esos contextos no se pregunta. `esLegible(g)` lo
     dice de cualquier gráfica.
4. **Solo se pregunta lo que se lee sin dudar.** Los vértices de las gráficas a trozos y los puntos tienen que caer en
   un cruce (si no, `plano` lanza; `libre: true` para lo que no se pregunta). `puntosLegibles(caso)` da los puntos de la
   gráfica que caen en un cruce; cada contexto garantiza al menos tres.
5. **La escritura de las expresiones es la de `polinomios.js`** (tarea 08): `y = x/2 − 1`, `y = −5x/2 + 3`,
   `y = x²/2`, el término independiente no entero en fracción. Un test coteja 3000 polinomios al azar con
   `Pol.desdeCoeficientes(…).aTexto()`. Los números de los ejes y los pares, en decimal (`0,5`, `(2,5; 3)`).
6. **El 0 del origen** va abajo a la izquierda si queda separado del −1; si no, justo debajo del origen con fondo
   blanco: «−1 0» pegados se leía «−10» y el eje atravesando el 0 se leía «Ø» (visto en las capturas).
7. **Los rótulos de rectas y puntos no pisan las líneas** ni otros rótulos ni ensanchan el dibujo (la letra no
   encoge): se prueban sitios junto a la curva y, si no hay, el sitio libre más cercano.
8. **Contextos.** Diez, con la cota escrita en el fichero y su porqué; `dentroDeCota` la comprueba con la gráfica ya
   hecha (pendientes, valores), no con el generador. Fuera, por realismo: la pelota a 20 m/s (llegaría a 20 m de
   altura lanzada a mano; se queda en 10 m/s y el cohete de agua cubre las alturas grandes), y el paseo de menos de
   2 km (la gráfica quedaba aplastada).

| Contexto | Forma | Cota |
|---|---|---|
| `paseo` | ida, parada, vuelta | 3-6 km/h; 2-6 km; parada 10-30 min; ≤ 150 min |
| `bici` | ida con paradas (y `generarCarrera`) | 12-24 km/h; paradas 10-20 min; ≤ 24 km y 2 h |
| `temperatura` | un día de 0 a 24 h | mínima −4 a 18 °C entre las 4 y las 8; máxima entre las 14 y las 16; oscilación 6-14 °C; ≤ 3 °C/h; cierra a ≤ 4 °C de la de las 0 h |
| `banera` | llenar, bañarse, vaciar | 10-20 L/min; 100-180 L; 6-10 min; vaciar a 20-45 L/min |
| `deposito` | afín que baja | 200-1200 L; 20-50 L/min |
| `taxi` | afín que sube | bajada de bandera 2-4 €; 1-1,50 €/km; 6-16 km |
| `aparcamiento` | escalones (discontinua) | 1.ª hora 1-3 €, cada una más 1-2 €; 4-8 h; ≤ 12 €; (k − 1, k] |
| `planta` | crece | empieza en 2 o 4 cm; 1-3 cm/semana (alguna, 0); ≤ 24 cm en 8-12 semanas |
| `pelota` | parábola | h = 10t − 5t² (5 m en 1 s) |
| `cohete` | parábola | h = vt − 5t², v = 20 o 30 m/s (20 o 45 m) |

## Tests (18) y roturas a propósito

Cada familia contra casos a mano y contra 3000 al azar con semilla fija, por otro camino: rectas y cortes comprobados
sustituyendo; parábolas por simetría y por el mínimo en 21 puntos; gráficas a trozos contra una interpolación en coma
flotante (valor, dominio, recorrido, monotonía, extremos, continuidad); movimientos contra `geometria.js` (`girar`,
`reflejar`, `trasladar`); 3000 planos al azar (SVG bien formado, rótulos dentro y sin pisarse, **12 px o más a 375 px**);
3000 casos por contexto (dentro de la cota, legibles, ≥ 3 puntos que se leen, ningún caso más del 10 %; 200 dibujados);
el texto alternativo no da coordenadas, ecuaciones, intervalos ni máximos.

Roturas hechas una a una y detectadas (después se restauró el fichero y se comprobó con `cmp`): monotonía con intervalos
cerrados · paseo a más de 6 km/h · giro horario al revés · letra de 11 · un error típico sin `nulo` · el texto
alternativo sin comprobar · puntos fuera de un cruce · trozos que no son función · `deSvg` redondeando hacia abajo
(la primera vez **no** lo detectaba: se amplió el test a toques hacia los cuatro lados) · el vértice con +b · la
temperatura sin tope de °C/h · `dentroDeCota` siempre verdadero · rótulos sin evitar choques · franja del eje de 30 px
· unir intervalos abiertos que se tocan.

## Chrome

`muestra.mjs` → `/tmp/graf-muestra/index.html` (25 figuras: cuatro cuadrantes, sistemas, paralelas, las cuatro
relaciones de «¿es función?», afín, parábola, inversa, gráfica a trozos con intervalo, giro y traslación, los diez
contextos, una carrera y una en inglés). **Miradas en Chrome headless a 375 px y a 1200 px**, figura por figura. Lo que
se vio y se arregló: el «−1 0» que se leía «−10» y el 0 atravesado por el eje; los rótulos `y = 2x + 1` encima de su
propia recta; las etiquetas de puntos que ensanchaban el dibujo y encogían la letra por debajo de 12 px. **Interactivo**
(`interactivo.html`, servido desde la raíz): con eventos de verdad del navegador, flechas + Enter eligen (2, −1); tocar
en (−3, 2) y arrastrar deja el cursor en (−4, 3) sin responder (cuadros de 25,7 px < 44); la marca de acierto se pinta;
los tramos se marcan tocando y con flechas + espacio; la franja mide 44,0 px. Las capturas se quedan en `/tmp` (no se
comitean).

## Lo que no hace (y quién lo hará)

- Las explicaciones de «No lo sé», los textos de los enunciados de cada ejercicio, `CASOS_HOJA` y `HUELLAS_EXAMEN`: son
  de cada práctica (la pieza da `huellaCaso` para consultarlos).
- No lee intervalos tecleados (FUN-05 son «dos casillas del intervalo»: cada casilla es un número, y `leerCantidad` o
  `numeroLeido` de la práctica bastan). Si una práctica quiere un lector de `[0, 3)`, lo copia en su `logica.js`.
- `activarPlano` no dibuja zonas de toque visibles por cruce (no caben); en modo `tramos`, sí.
- Las prácticas 32, 34, 37, 38 y 61 dependen también de la 08 (`polinomios.js`, ya cerrada): no hay nada repetido que
  se contradiga (la escritura está cotejada), pero `graficas.js` no importa `polinomios.js` y tiene su propio
  `polinomioATexto`, solo para rotular las gráficas.
