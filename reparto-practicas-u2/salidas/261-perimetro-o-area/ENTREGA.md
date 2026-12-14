# Entrega de la tarea 261: «¿Perímetro o área?» (`perimetro-o-area`)

Sesión: s-20261209T004616-f8f0b32a. `disponible: false` se mantiene (la 272 la publica).

## Ficheros
`practicas/perimetro-o-area/{index.html,practica.js,logica.js,textos.js,reserva.js,estilos.css}`,
`tests/practicas-perimetro-o-area.test.js`, `tests/practicas-ayuda-perimetro-o-area.test.js`.
Sustituyen el esqueleto de la 257. No se ha tocado `_comun/`, catálogo, portada, registro, tareas ni docs.

## Ejercicios (destreza U8-2A-03, catálogo 106)
1. **¿Qué te piden?** 28 situaciones sin cifras (14 de borde, 14 de interior); dos botones grandes «El perímetro (una longitud)» / «El área (una superficie)». Sin figura.
2. **Elige la respuesta.** Figura `rectangulo` de `geometria.js` (alt sin la respuesta) y cuatro opciones: la buena, la otra magnitud con su unidad, y las dos con la unidad cambiada. Contextos: habitación, aula, campo de fútbol, pista de baloncesto, jardín, baldosa, mesa; cada uno con su cota (`dentroDeCota`).
3. **Calcula las dos.** Figura + dos campos numéricos, cada uno con selector de unidad (m / m²). Un tercio de los ítems es un cuadrado (baldosa). Se corrige cada campo por separado.
- Se excluyen los rectángulos con perímetro y área del mismo número (4·4, 3·6) y 40 m ≠ 40 m² se distingue por valor y dimensión.
- «No lo sé»: todos los ejercicios llevan `explicacion`; el ej. 3 declara `noLoSe` (el 1 y el 2 no tienen cuenta que mostrar, como el ej. 3 de `que-porcentaje`).
- Errores registrados: `perimetro-por-area`, `area-por-perimetro`, `unidad-cambiada`, `perimetro-por-area-unidad-cambiada` / `area-por-perimetro-unidad-cambiada` (ej. 2), `medio-perimetro`, `lado-por-cuatro`, `otro` (ej. 3, por campo: `perimetro:…+area:…`), `pide-X-y-elige-Y` (ej. 1).

## Casos reservados
`reserva.js` está vacío (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = new Set()`): la hoja 2 y el examen 2 de la U8 no existían el 9-12. La 272 (publicación) debe rellenarlo con sus casos antes de publicar. No hay casos de examen en claro.

## Propuestas / decisiones
- Huerto excluido como contexto (su precio hace creíbles pocos números); la pista de baloncesto no entra en el ej. 3.
- El ej. 3 muestra los dos enunciados completos (suelo/cenefa) porque separar las preguntas perdería el contexto.
- En español, `7.140` (con punto) no se lee como número en los campos (lo decide `leerNumero` común); sí `7 140` y `7140`. Sugerencia: revisar si conviene aceptar el punto de millares con cuatro cifras en el motor común.
- Nombres de error `…-unidad-cambiada` para las dos opciones combinadas del ej. 2.

## Verificación
- `npm test`: 3077/3077. Propios: 19 tests nuevos (cuentas por otro camino, cotas, cuatro opciones distintas y una sola buena, comprobación por campo, explicaciones en es/en acabadas en «La respuesta es / The answer is», sin «×»).
- **No comprobado:** el navegador (a 375 px y ancho, aciertos, fallos y «No lo sé» con `?probar=1`): el entorno automático denegó lanzar Chrome headless. Hay que mirar sobre todo el selector de unidades del ej. 3 (botones de 48 px) y la figura a 375 px.

## Probarla en 1 minuto
`npm run servir` → http://localhost:8080/practicas/perimetro-o-area/ → «Probar sin código» (`?probar=1`) → `?ejercicio=1..3`; acertar, fallar y pulsar «No lo sé» en el 3.

## Reapertura del 14-12-2026 (sesión s-20261214T144749-d7911d23, commit 737d33bc)
- Ejercicio 3 pasa a «Calcula lo que piden»: cada ítem pide el perímetro **o** el área (mitad y mitad), con un campo y su selector de unidad (m / m², cm / cm²). Regla 10.
- `reserva.js` rellena con la lista calculada por la 272 (11 casos de hoja en claro, 30 huellas de examen); los ej. 2 y 3 no sacan ningún caso del papel.
- El feedback de «unidad cambiada» usa la unidad del ítem (cm con la mesa y la baldosa).
- Probar: `node --test tests/practicas-perimetro-o-area.test.js tests/practicas-ayuda-perimetro-o-area.test.js`. Sin comprobar en navegador.
