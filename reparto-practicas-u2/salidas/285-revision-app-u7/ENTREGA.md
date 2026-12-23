# ENTREGA tarea 285 · Revisión de los ejercicios de la unidad 7 (línea F de la mejora, repartida)

Sesión `s-20261223T200318-1053043e` (23-12-2026, desde las 20:03 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Resultado

**Las quince prácticas de la U7 revisadas**, cada una con su fila en `comun/REVISION-APP.md` (repositorio de los apuntes):
**once arregladas**, tres revisadas sin nada que arreglar (`tanto-por-ciento`, `descuentos`, `problemas-proporcion`) y
`errores7` solo anotada (es de «Caza el error»: la revisa Juan Luis). Doce commits en la app, uno por práctica (dos en
`leelo7`, el segundo tras verla en pantalla), cada uno con su test, que falla sin el arreglo (salvo el de `unidades`, cuya
función nueva no existía antes); `npm test` en verde antes de cada commit (mirando su código de salida), el último con
3453/3453. Todo subido; `main` y `origin/main` a la par.

| Práctica | Commit | Qué se arregló |
|---|---|---|
| `razones` | 7d81d318 | Realismo del ej. 2: la clase llegaba a 55 alumnos (ahora el total no pasa de 30) y la receta a 300 g de azúcar por cada 50 g de harina (ahora como mucho el doble). «son los chicos, no los chicas» (y «los bolas», «los manzanas»). «Restar mantiene la diferencia» cuando el alumno casi siempre ha sumado. |
| `tabla-proporcional` | 96a9c720 | «Un grifo echa siempre el mismo agua»; «uses the same petrol», «pours the same water». Realismo del ej. 3: pasta de 25 g por persona (ahora de 60 a 150 g). |
| `regla-de-tres` | c99173ca | «la x va con las huevos» («con las €», «con las g»); «With less people / tickets», «less eggs» (ahora «fewer»); «Lo que vale 1 persona» y «el precio de 1» con los gramos de harina. |
| `inversa` | 455a7e05 | Realismo: «Un coche va a 30 km/h y tarda 8 horas en hacer un viaje» (casi la mitad de los ítems del coche); ahora de 50 a 120 km/h. |
| `directa-o-inversa` | 1130d8db | «Hay que leer un libro con las mismas páginas»; «the same petrol», «the same water» en el banco. |
| `repartos` | e199c8e2 | «500 mL de refresco mezclando leche y café» (ahora café con leche). En el ej. 3, si el reparto estaba bien y el alumno decía que no, el feedback empezaba por «Ese número no sale de ningún camino habitual» (ahí no se escribe ningún número); visto en la app tras el arreglo. |
| `tres-escrituras` | 129c39f7 | «✓ ¡Bien! ¡Bien!» al acertar en los cuatro ejercicios. |
| `que-porcentaje` | e2f15973 | La solución del ej. 3 en inglés con comillas españolas («The answer is: «It asks for the total».»). Busqué el mismo fallo en el feedback en inglés de las demás: no sale en ninguna otra. |
| `escalas` | dca79ef8 | Con un mapa o una maqueta, «Escribe la medida en el plano» y «Del plano a la realidad» (ahora el medio del ítem); el ej. 4 repetía «Con esa escala el dibujo…» dos veces seguidas. |
| `unidades` | 334fa8ff | En el ej. 4, «Pasa a metros: 9 km 275 m» con la consigna «Escribe el número que falta», cuando no falta ninguno. |
| `leelo7` | ae3b5956, a923c70c | Consignas con dos números iguales («There are 7 boys and 7 girls. Write the ratio…», «The ratio 4 : 4 shares…») y «The ratio 5 : 1 shares 42 sweets» (ahora «42 sweets are shared in the ratio 5 : 1»). La explicación de «There are 3 boys for every 6 girls» decía «3 chicos por cada 4 chicas» (la nota fija de la plantilla). |

## Cómo se revisó

Servidor local propio (puerto 8285) y Chrome sin pantalla con perfil y puerto propios (9785), uno cada vez, con vigilante y
`kill` en `finally` (copia de `/tmp/revision-app/revisar.mjs` en `/tmp/revision-app/u7/`, con las capturas). Cada práctica a
375 y 1280 px, en español y en inglés, 8 ítems por ejercicio, con el feedback de aciertos y fallos; las capturas del móvil,
miradas. Y en Node: los generadores leídos con sus cotas y muestreados (miles de ítems donde había números que comprobar:
la clase y la receta de `razones`, la tortilla y el coche, las consignas y frases de `leelo7` con fecha de junio de 2027,
porque hoy el filtro por fecha solo deja ver el paquete 1). Las prácticas de tocar, arrastrar u ordenar (`tres-escrituras`
ej. 3 y 4, `repartos` ej. 4) se vieron con «No lo sé» y su explicación.

## Lo que no se toca desde aquí (de `_comun/proporcion.js`, común a muchas prácticas)

Está en «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md`, con la recomendación de una tarea corta de PU2:

1. «En el mercado, **1 kg** de fresas **cuestan** 2,40 €» / «1 kg of oranges cost»: el enunciado del banco va en plural también
   con 1 kg (las fresas y las naranjas tienen 0,5 kg como paso).
2. Repaso de realismo de la tortilla (`receta-huevos`): los huevos y las personas se sortean por separado, de 2 a 12, y sale
   «una tortilla para 3 lleva 12 huevos» (4 por persona, un 4,5 % de los ítems) o «para 12 personas lleva 2 huevos» (menos de
   medio huevo por persona, un 7,6 %). La usan `regla-de-tres` y las que tiran del banco directo.

## Propuestas (esperan su sí; también en «Esperan tu sí»)

- `repartos`, ej. 3: con un reparto mal hecho, el feedback se lo atribuye al alumno («Has repartido sumando en vez de
  multiplicar»), cuando el reparto es de otro y él solo lo juzga. Propuesta: «Ese reparto se ha hecho sumando…».

## Anotado (menor; el detalle, en cada fila de `comun/REVISION-APP.md`)

`razones` (m.c.d. primos como 31 o 47 en el ej. 2), `tabla-proporcional` (el hueco de la columna del 1), `regla-de-tres`
(botones del ej. 2 partidos en el móvil), `inversa` (tablas del ej. 1 sin cabecera), `directa-o-inversa` («De 4 a 5: más» sin
la unidad), `repartos` (1 : 2 con 2 partes sale como «multiplicadas»), `tres-escrituras` («in the wrong order»), `descuentos`
(«the multiplier with the wrong sign»), `escalas` («el dibujo» con la maqueta), `unidades` («salto de unidad» con horas y
minutos), `errores7` (para su repaso: comillas españolas en inglés, el ejemplo fijo del 20 %, una opción de otro tipo de
problema) y `leelo7` («It is not a price for a car» en la frase de *interest*; el bolígrafo vale siempre 1 €).

## Comprobación final

Tras los arreglos, vistos en la app: el ej. 3 de `repartos` (10 ítems en español: «Este reparto está bien hecho: no tiene
ningún error»), el ej. 2 de `escalas` («Escribe la medida en el mapa» con los mapas y «en el plano» solo con los planos) y el
ej. 4 de `unidades` («Escribe el número (en la unidad pequeña)» en los «Pasa a…»). Ningún error de consola de la app en ninguna
de las quince: solo algún `ERR_CONNECTION_RESET` del servidor local (`python3 -m http.server`) en la primera carga, como en las
revisiones anteriores. Al acabar, servidor parado y ningún Chrome sin pantalla de esta sesión vivo (los que quedan son de otras
sesiones). La máquina estuvo muy cargada (carga 10-27) por otras revisiones en paralelo (la de la U6); cada pantalla tardó 3-6 min.
