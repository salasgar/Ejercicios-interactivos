# Cruce de fallos de la app con los exámenes semanales (U2 y U3)

Hecho el 2026-12-07 por una sesión de Claude Code con el modelo **Sonnet 5.5**. Todo lo que dice el apartado
«Pendiente» es **opinión de esa sesión**, no una decisión de Juan Luis.

## Qué se pidió

Cruzar, por id de destreza, los fallos de las prácticas de la app con los resultados de los exámenes semanales
de la U2 y la U3 (`informe-examenN.md` de cada `cierre/`). Leer Firestore una sola vez, guardar el volcado fuera
del repo y, como salida, una tabla por unidad con solo agregados y sin nombres: las destrezas que fallan en los dos
sitios y las que fallan solo en uno. Sin conclusiones.

## Qué se hizo

- **Script nuevo:** [herramientas/cruce-fallos-examenes.mjs](../herramientas/cruce-fallos-examenes.mjs). Sin comitear
  ni probar (ver «Pendiente»).
- **Una lectura de Firestore** (`practicas-espacios/<uid>/fallos`, con la cuenta lectora del llavero): 11 715 fallos
  en 40 páginas, el 2026-12-07. Volcado en `~/.claude/cache/fallos-app/<uid>.json` (carpeta 700, fichero 600, fuera del
  repo, que es público). Los códigos de alumno se guardan como hash; no hay nombres. Si ya hay un volcado de menos
  de 24 h, el script no vuelve a leer sin `--forzar` (guarda anti-bucle, por lo del 18-11 con la cuota).
- **Tablas** (una por unidad) en `~/.claude/cache/fallos-app/cruce-u2-u3.md`, también fuera del repo.

## Cómo se regenera

```
node herramientas/cruce-fallos-examenes.mjs --volcar     # UNA lectura de Firestore; fuera del sandbox (usa el llavero)
node herramientas/cruce-fallos-examenes.mjs              # tablas, sin lecturas; lee el volcado y los informes
        [--unidades 2,3] [--umbral-examen 60] [--percentil-app 75]
```

Salida 3 = cuota agotada (429); 4 = error del servidor. En ambos casos, no reintentar.

## Criterios (los eligió la sesión; son parámetros)

- **Atribución:** el registro de fallos guarda práctica y número de ejercicio, no destreza. Un fallo cuenta para
  **todas** las destrezas de su práctica (`DESTREZAS` de `practicas/_comun/registro.js`). Las cifras de la app son
  por práctica, no por ejercicio: destrezas de la misma práctica salen con cifras idénticas.
- **Falla en el examen:** acierto sumado de los exámenes 1-3 de la unidad inferior al 60 %.
- **Falla en la app:** fallos por alumno (fallos / alumnos distintos que han fallado en las prácticas de la
  destreza) en el percentil 75 o más de la unidad. Se descartó «al menos N alumnos con fallo»: con 51 alumnos casi
  todas las destrezas lo cumplen y no distingue nada.
- Los ids de repaso de otras unidades (`U1-…`) no entran. Las destrezas sin práctica salen con 0 fallos en la app.
- Las destrezas con fallos en la app y sin examen se listan aparte («App, sin examen»).

## Pendiente (opinión de la sesión con Sonnet 5.5)

1. **Comitear el script** con ruta explícita (`git commit -m "…" -- herramientas/cruce-fallos-examenes.mjs docs/cruce-fallos-examenes.md`),
   no con `git add .`: el índice es compartido con otras sesiones.
2. **Escribir un test** de `leerTablaExamen` (función pura) con un fragmento de informe **inventado**, sin nombres reales.
3. **Guarda de importación:** al importar el módulo se ejecuta el cruce (no hay `import.meta.url` que lo impida).
   Hay que arreglarlo, o mover `leerTablaExamen` a su propio fichero, antes de poder probarlo.
4. **Afinar la atribución** de práctica a ejercicio, solo si interesa: haría falta un mapeo ejercicio → destreza que hoy
   no existe. Es el límite principal de las cifras de la app.
5. **Revisar los umbrales** (60 % y percentil 75) con Juan Luis; regenerar es gratis, sin lecturas.
6. **Anotarlo** en `comun/REGISTRO-DE-MEJORAS.md` si Juan Luis lo considera una mejora, según la regla del 2026-10-25.
