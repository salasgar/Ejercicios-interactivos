# Entrega de la 07 (s-20261230T215859-be6df9ec)
- Catálogo: 71 filas (ids 117-187, unidades 21-29, `disponible: false`), antes de la plantilla; ninguna fila de 1.º cambia.
- `registro.js`: `DESTREZAS` de las 71 (Léelo y Caza el error, con el id del inventario de su tema: ENT 26/27, FRD 31/32, PRO 25/26, ALG 38/39, SIS 15/16, FUN 24/25, GEO 30/31, CUE 22/23, EST 21/22).
- `practicas/_comun/destrezas-2eso.js`: `REPASO_1O` (13 ids) y `EJERCICIOS_2O` (destreza de cada ejercicio).
- 71 esqueletos `practicas/2e-*/` (index.html, estilos.css, textos.js, practica.js con «En preparación»). Los títulos de Léelo y Caza el error son «Ejercicio N / Exercise N» porque el plan no los da: la ficha 66-74 los pone.
- `portada.js`: descripciones provisionales (los títulos de los ejercicios).
- `tests/practicas-2eso-cobertura.test.js` (4 tests; rotos a propósito 3 veces y fallan). Ajustados `practicas-comun` (lista del catálogo) y `practicas-registro` (excluye `2e-`).
- `npm test`: 3964/3964, salida 0.
- NO hecho: comprobación en Chrome (portada igual que antes, `?curso=2`, esqueleto por URL); queda para quien revise (08-12 o la 13). Los esqueletos usan `sinAyuda` en vez de `explicacion`.
- Generador: `parse.py` + `generar.py` en esta carpeta (ya ejecutado; no repetir: el catálogo ya tiene las filas).
