# ENTREGA · Tarea 290 · Cambios de diseño aprobados en doce ejercicios

Sesión: s-20261228T202231-12e4887d · un commit por práctica (abajo, con su hash)

Las nueve propuestas de «Esperan tu sí» que Juan Luis aprobó el 26-12, en el orden de la ficha. Cada una lleva un
test nuevo que falla con el código de antes (comprobado en un worktree temporal de `HEAD`, sin tocar el árbol
compartido) y pasa con el cambio; `npm test` en verde antes de cada commit, mirando el código de salida. Todas vistas
en Chrome sin pantalla (`hechos/notas/s-20261228T202231-12e4887d-clics-290.mjs`, perfil y puerto propios,
`try/finally` con `kill`), a 375 y 1280 px, en español y en inglés, respondiendo ítems: sin desbordes ni errores de
consola.

Lo que los alumnos ya tienen hecho no se pierde: ni ids de ejercicio, ni puntos, ni ids de error, ni progreso
guardado. Donde un ítem lleva un campo nuevo (`pide` en `situaciones`), uno guardado de antes sin él sigue
funcionando (pide el resultado). En los bancos de ortografía la frase cambia en su misma posición (la clave del ítem
es la posición).

## Qué se ha hecho

1. **`situaciones`, ej. 3** (ae47734c). Una sola pregunta por ítem (regla 10): `pide` sale al azar, `'resultado'`
   (escribir el entero) o `'frase'` (elegir entre las dos frases, la del resultado y la del signo contrario): 981 y 1019
   de 2000 ítems. Se corrige solo lo que se pide (`corregirPaso`): el resultado con sus errores típicos de siempre;
   la frase, `signo-cambiado`. La recta o el termómetro y el botón del salto, igual en los dos. Al acertar la frase
   se dice también la cuenta y «Se dice «…»». La instrucción, la introducción y la ayuda de «No lo sé» dicen lo que
   pide ese ítem; la línea de `docs/practicas-unidad3.md`, al día. `esCorrectoPaso` (pedía las dos cosas) se quita.
2. **`combinadas-fracciones`, ej. 3, en el móvil** (b974f6ca). Medido con 990 líneas de 300 ítems a 375 px: con la
   letra de siempre se partían 54 (9 con el «=» solo en su renglón), todas de 15 caracteres o más. `claseLargo`
   (logica.js) marca las líneas de 15 caracteres o más (`cf-larga`) y de 22 o más (`cf-muy-larga`), y `estilos.css`
   les baja la letra **solo por debajo de 420 px** (1,35 y 1,2 rem) y un escalón más por debajo de 340 px. Resultado:
   ninguna línea partida a 360, 375, 390 ni 414 px; a 320 px, 3 de 990 (ninguna con el «=» solo). En pantalla ancha
   no cambia nada.
3. **`signos-producto`, ej. 3** (f889661f) y **`potencias-enteros`, ej. 1** (3393fceb). El primer factor negativo,
   sin paréntesis, como el ej. 1 de `signos-producto`, `jerarquia-enteros` y `parentesis-enteros`: «−3 · □ = −21»,
   «−1 · (−4) · 3 · 2»; también en el feedback y en «No lo sé» («Prueba con −4: −4 · (−4) = 16»). Los demás
   negativos siguen entre paréntesis.
4. **`imposibles`, ej. 2** (119e09cc). Con dos números, «m.c.d. · m.c.m. = 2 · 494» sale **sin el resultado**: la
   multiplicación es la comprobación y la hace el alumno; «a · b = …» sigue hecho (son dos números de dos cifras: con
   una de las dos basta, como decía la propuesta). El m.c.d. es de una cifra en el 96 % de los ítems (de 1 a 3 en el
   82 %), así que la cuenta es de una cifra por un número de tres o cuatro. La instrucción: «Haz la multiplicación y
   comprueba si cuadra:». Con tres números no cambia (ahí se pregunta si la comprobación vale, y las dos cuentas
   hechas lo enseñan). Las líneas salen de `lineasProducto` (logica.js), probada en Node.
5. **`propiedades`, ej. 2** (91c014d1). El exponente se escribe en un campo (`campoNumero`, dos cifras, teclado numérico
   en el móvil, Enter comprueba) a la derecha y arriba de la base, en vez de con + y − (hasta 36 toques). El botón no
   se activa con el campo vacío, así que el aviso «Primero pon el exponente con + y −» sobra y se quita
   (`TX.potencia.sin_exponente`); la introducción y el detalle ya no hablan de + y −. El ej. 1 (juntar paso a paso)
   sigue con su contador: no estaba en la propuesta.
6. **`compara-decimales`, ej. 1, caso «ceros»** (894b6715). La cifra de las centésimas de «e,0d» y la de las décimas de
   «e,t» coinciden casi siempre (`MISMA_CIFRA_CEROS` = 0,85, y con el azar del resto, 2540 de 2961 ítems «ceros»; 2,05 y 2,5, «13,07 □ 13,7»), que es cuando está la
   trampa del cero de en medio; el resto, al azar como antes. Números de siempre: parte entera de 0 a 15, cifras de
   1 a 9.
7. **`repartos`, ej. 3** (496853c0). El alumno solo juzga un reparto ajeno: el encabezado del fallo ya no se lo
   atribuye. `NOMBRE_ERROR_AJENO` para los cinco errores que salen en este ejercicio: «Ese reparto se ha hecho
   sumando en vez de multiplicar», «…multiplicando las partes», «…a partes iguales», «…dividiendo el total entre cada
   número de la razón», «En ese reparto, las partes están al revés» (y en inglés «That sharing was done by…»). Los
   ej. 1 y 2, donde el alumno sí reparte, siguen en segunda persona.
8. **`perimetro-o-area`, ej. 3** (50753156). El rótulo del campo es «Resultado» / «Result» (`TX.calcula.campo`, que ya
   existía sin usar), también en la etiqueta accesible; antes «Perímetro» o «Área» decía qué se pedía.
9. **Ortografía.** `ortografia`, ej. 11 (293d3250): «Lo que más me gusta de las Matemáticas es resolver problemas»
   (la mala, con la coma entre sujeto y verbo). `ortografia-textos`, ej. 4 (5c77390c): «No te olvides del carné».
   `ortografia-puntuacion`, ej. 4 (4221a644): el motivo de una mala con abreviaturas del chat dice lo demás que le falta
   **a esa mala** (`faltasDeChat`): las 14 del nivel 1 van sin mayúscula y sin signos, así que en todas sale
   «…, y faltan la mayúscula y los signos», como se aprobó; y en las dos que además pierden una tilde, «…, y faltan la
   mayúscula, los signos y la tilde de «estás»» («hola q tal estas») y «…de «sé»» («se k hoy hay examen…»). La
   palabra abreviada no cuenta como tilde que falta («q» por «qué»). Igual en el feedback y en «No lo sé».

## Realismo

Solo dos generadores cambian lo que sacan: `situaciones` (añade `pide`; los números, con sus cotas de siempre, que
ya comprueba su test) y `compara-decimales` en el caso «ceros» (los mismos rangos, sin contexto). Los demás puntos son
de pantalla o de texto.

## Anotado, sin tocar (no estaba en la ficha)

- `signos-producto`, **ej. 4** («¿Suma o producto?») escribe también el primer factor negativo entre paréntesis
  («(−2) · (−3)»). Si vale la misma regla que en el ej. 3, es una línea (`fmtPar(a)` → `fmt(a)` en
  `generarSumaOProducto`) y su test; el test de ese ejercicio dice hoy «ningún producto sin paréntesis en el
  negativo», así que hay que mirar qué quiso decir.

## Ficheros

- `practicas/situaciones/{logica,practica,textos}.js`, `tests/practicas-situaciones.test.js`,
  `tests/practicas-ayuda-situaciones.test.js`, `docs/practicas-unidad3.md`
- `practicas/combinadas-fracciones/{logica,practica}.js`, `practicas/combinadas-fracciones/estilos.css`,
  `tests/practicas-combinadas-fracciones.test.js`
- `practicas/signos-producto/{logica,textos}.js`, `tests/practicas-signos-producto.test.js`
- `practicas/potencias-enteros/logica.js`, `tests/practicas-potencias-enteros.test.js`
- `practicas/imposibles/{logica,practica,textos}.js`, `tests/practicas-imposibles.test.js`
- `practicas/propiedades/{practica,textos}.js`, `practicas/propiedades/estilos.css`, `tests/practicas-propiedades.test.js`
- `practicas/compara-decimales/logica.js`, `tests/practicas-compara-decimales.test.js`
- `practicas/repartos/textos.js`, `tests/practicas-repartos.test.js`
- `practicas/perimetro-o-area/practica.js`, `tests/practicas-perimetro-o-area.test.js`
- `practicas/ortografia/sujeto.js`, `tests/practicas-ortografia.test.js`
- `practicas/ortografia-textos/logica.js`, `tests/practicas-ortografia-textos.test.js`
- `practicas/ortografia-puntuacion/logica.js`, `tests/practicas-ortografia-puntuacion.test.js`

## Cómo probarlo

`npm test`, o solo los de esta tarea: `node --test tests/practicas-{situaciones,ayuda-situaciones,combinadas-fracciones,signos-producto,potencias-enteros,imposibles,propiedades,compara-decimales,repartos,perimetro-o-area,ortografia,ortografia-textos,ortografia-puntuacion}.test.js`.
En el navegador, `practicas/<slug>/?probar=1&ejercicio=N&idioma=es`.
