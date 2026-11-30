# Reserva que le falta a problemas-proporcion (tarea 231, segunda pasada, s-20261130T115033-be2bb1f9, 30-11-2026)

Huellas FNV-1a con el criterio de la propia práctica: `huella(normalizarCaso(...casoDe(ctx, datos)))` de `practicas/problemas-proporcion/logica.js`
sobre la HEAD 2d0d3d3. Salen del papel de toda la U7 (hojas 1-5, exámenes semanales 1-5, finales ejemplo, modelo1 y modelo2), normalizado
por valor como en el barrido de la 231, **menos las que `reserva.js` ya tiene** (493 de 570). Simulada contra la propia práctica
(20 000 ítems por ejercicio, semillas 231101-231105): sin ella, 69 ítems del ej. 1 y 48 del ej. 5 con un caso del papel; con ella, 0 en los
cinco ejercicios, y la variedad igual (0,39 % · 0,06 % · 0,13 % · 0,04 % · 0,26 %).

De dónde salen: (1) repartos con la razón **en el otro orden** (`casoDe` no ordena la razón, y `repartos` sí: 80 € en 5 : 3 es el caso
de la hoja 5 con 80 € en 3 : 5); (2) inversas con el tiempo en la otra unidad (semanas y días, horas y minutos); (3) las cuatro respuestas
de la pregunta «Which answer cannot be right?» (U7-5A-06) del examen 5, que llevan porcentajes y descuentos; (4) unas pocas de la hoja 2.

## Hojas (en claro: pegar en HUELLAS_HOJA con su comentario) — 22

- `rvnoft` · inversa|a=8/1|b=15/1|c=10/1 · h2 c
- `k5pdp7` · inversa|a=15/1|b=8/1|c=10/1 · h2 c (otro orden)
- `21b3l6` · inversa|a=80/1|b=180/1|c=120/1 · h2 coche
- `3dfiuf` · inversa|a=6/1|b=7/3|c=4/1 · h2 maq
- `zlbx45` · inversa|a=3/1|b=8/3|c=4/1 · h2 cocineros
- `1p0yqfs` · inversa|a=100/1|b=6/5|c=90/1 · h2 autocar
- `iql5om` · inversa|a=10/1|b=28/1|c=14/1 · h2 perros
- `2lyhq1` · inversa|a=10/1|b=28/1|c=8/1 · h2 perros
- `1rwwmkb` · inversa|a=5/1|b=540/1|c=3/1 · h5 10b
- `5znejx` · inversa|a=4/1|b=1200/1|c=8/1 · h5 15a
- `1lbu3m9` · inversa|a=4/1|b=9/4|c=5/1 · h5 14a
- `19mypkg` · reparto|r=[4/1,3/1]|total=140/1 · h2 ej (otro orden)
- `102fofl` · reparto|r=[5/1,3/1]|total=56/1 · h2 (otro orden)
- `p3pesw` · reparto|r=[5/1,4/1]|total=45/1 · h2 (otro orden)
- `ms3ini` · reparto|r=[4/1,3/1,2/1]|total=72/1 · h2 (otro orden)
- `16a8fwe` · reparto|r=[2/1,3/1]|total=180/1 · h2 (otro orden)
- `ttzn9k` · reparto|r=[7/1,5/1,8/1]|total=200/1 · h2 (otro orden)
- `1hzm8fk` · reparto|r=[3/1,5/1]|total=64/1 · h2 (otro orden)
- `1y3sk9u` · reparto|r=[3/1,2/1,1/1]|total=60/1 · h2 (otro orden)
- `12ak2m` · reparto|r=[7/1,2/1]|total=90/1 · h2 (otro orden)
- `1a7cy5z` · reparto|r=[7/1,4/1]|total=99/1 · h2 (otro orden)
- `ezs1n6` · reparto|r=[5/1,3/1]|total=80/1 · h5 10d (otro orden)

## Exámenes (solo huellas: pegar en HUELLAS_EXAMEN, sin comentario) — 55

'oujbhk', 'cncfgm', '1haid96', '1qnq64y', '1fdpo5z', '13zkltx', '1hgr7yq', 'f3vy4h',
'2iooh3', '8f5iyf', '1r0cvwg', 'xuf0co', '1jox7l1', '1hi8zzc', '1enunsb', '1vvhjoq',
'1y9wonm', '13oaaip', '1e7h8qh', '1xy5grj', '1rk583x', 't99mln', 'tiv9ty', '2s8pnv',
'1j2j7ft', '1s9ekjz', 'znvytu', '1f8ob60', '90y58s', 'vfiig0', '10u9x90', '43fgb4',
'mvqzpq', '11qv5oy', 'xyiico', 'c6kw1c', '1stzge', 'ti4o8v', '7g74wh', 'e52xc6',
'162maj6', '80qdn3', 'pig4jt', '6gxkih', '5exosf', '1vegza7', '1cs41i9', 'jr0qkj',
'1300t1x', 'y99m63', '4bxcig', 'acv3bo', 'g1f3ip', 'b5g7i1', 'jpdj4k',
