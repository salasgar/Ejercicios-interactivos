# ENTREGA 35 — «Lee la gráfica» (`2e-lee-la-grafica`)

`npm test`: 4509/4509, código de salida 0 (lanzado antes de dos retoques de texto: el enunciado del ej. 1 y la gramática del ej. 4; después repetí los tests de la práctica, `practicas-no-lo-se`, `practicas-cursos`, `distractores` y `sin-nombres-de-alumnos`: 242/242). La práctica sigue oculta (`disponible` sin tocar). Commit: ver `hechos/terminadas/35--s-20270101T121554-ea15bf89.md`.

## Archivos
`practicas/2e-lee-la-grafica/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-lee-la-grafica.test.js` y `tests/practicas-ayuda-2e-lee-la-grafica.test.js` (nuevos). `index.html` sin tocar. Las gráficas salen de `_comun/graficas.js` (ficha 09).

## Ejercicios
- **2E-FUN-04 (ej. 1)**: leer un valor: la y de una x dada o la x de una y dada (un campo numérico con su unidad).
- **2E-FUN-05 (ej. 2)**: dominio o recorrido: dos casillas (de … a).
- **2E-FUN-06 (ej. 3)**: ¿continua o discontinua? dos botones (mitad y mitad; las discontinuas salen del contexto «aparcamiento»).
- **2E-FUN-09 (ej. 4)**: tocar en la gráfica los puntos de corte con los ejes (entre 1 y 3), con el botón «Comprobar».

## Cotas de realismo
Los contextos (paseo, bici, temperatura, bañera, depósito, taxi, planta, aparcamiento) y sus cotas son los de `graficas.js`; el test comprueba `dentroDeCota` en los 3000 ítems del ej. 1. Pelota y cohete quedan fuera (solo 1-2 gráficas distintas: sin variedad).

## Errores con nombre (10, con pista es/en)
Ej. 1: lee-en-el-otro-eje, cuadros-sin-escala, quita-el-signo. Ej. 2: dominio-por-recorrido, extremos-invertidos, cuadros-sin-escala, un-extremo-bien. Ej. 3: cree-continua, cree-discontinua. Ej. 4: corte-x-por-corte-y, punto-fuera-de-los-ejes. Lo demás: `otro-error`.

## Distractores (regla de oro)
Ej. 1: si dos errores típicos dan el mismo valor, solo cuenta el primero, y ninguno vale lo mismo que la respuesta (test). Ej. 4: el error «coordenadas cambiadas» se descarta si coincide con la solución o repite punto. Ej. 3 es binario. Ej. 2 y 4 no tienen opciones.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Ejercicios de varios pasos
Ninguno: una sola pregunta por ejercicio.

## Comprobado en Chrome (headless, copia servida con `python3 -m http.server`, «Probar sin código»)
375 px y 1200 px, es y en (la app alterna idioma): los cuatro ejercicios con acierto, fallo con su feedback y «No sé hacerlo» (salvo el ej. 1 a 1200 px, donde la primera carga fue lenta y no se repitió el acierto; sí se vio a 375 px). Sin desbordes horizontales, sin controles de menos de 44 px de alto y sin errores de consola. La copia servida llevaba un parche temporal en `logica.js` (guardar el ítem en `window`) para poder responder; no está en el repo.

## Roturas a propósito
Detectadas: quitar el filtro «el error vale distinto de la respuesta» (ej. 1) y permitir hasta 9 cortes en el ej. 4.

## No comprobado
- Toque real en móvil (los toques del ej. 4 fueron eventos sintéticos); capturas no guardadas.
- Extremos abiertos/cerrados no se evalúan en el ej. 2 (dos casillas numéricas).

## Propuestas
- Un ej. 5 con extremos abiertos y cerrados (intervalos) para las gráficas con saltos.
- Parábolas y gráficas con máximos/mínimos quedaron fuera; encajarían en una práctica de «crecimiento y extremos».

## Probar en un minuto
`node --test tests/practicas-2e-lee-la-grafica.test.js tests/practicas-ayuda-2e-lee-la-grafica.test.js`; para verla, `npm run servir` y `http://localhost:8080/practicas/2e-lee-la-grafica/` → «Probar sin código».
