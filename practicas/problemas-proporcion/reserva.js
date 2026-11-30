// La reserva (regla 9): lo que ya salió en el papel de la unidad 7. Los dos conjuntos son huellas FNV-1a del caso normalizado
// (`huella(normalizarCaso(tipo, datos))`, de `_comun/proporcion.js`); la forma de cada caso la fija `casoDe` de logica.js.
// Hojas: se deja al lado el caso en claro. Exámenes: solo la huella (los casos se calculan fuera del repo).
// Directa, porcentaje, descuento y escala vienen de la reserva de errores7 (tarea 231); lo demás, del papel de la U7.

export const HUELLAS_HOJA = [
  'm9vn5k', // hoja1 h1 apoyo · directa 6, 2.1, 10
  '1sik6jb', // hoja1 h1 2b · directa 4, 9.2, 1
  '3g3uqi', // hoja1 h1 2b · directa 4, 9.2, 6
  '1jxk47z', // hoja1 h1 2b · directa 5, 7, 12
  'buy0xa', // hoja1 h1 2c · directa 4, 6.6, 6
  'gbvoa1', // hoja1 h1 2d · directa 3, 75, 8
  '10qpdhn', // hoja1 h1 2d · directa 300, 21, 500
  '1597wyo', // hoja1 h1 2d · directa 4, 300, 10
  'iuo1x7', // hoja1 h1 2e · directa 160, 80, 280
  'tjror5', // hoja1 h1 2e · directa 6, 75, 10
  'sexm73', // hoja1 h1 2e · directa 30, 12, 90
  'p8c5ic', // hoja1 h1 2f · directa 1, 4, 300
  'r3fu4y', // hoja1 h1 3a · directa 750, 4.5, 2000
  'e37bsg', // hoja1 h1 3a · directa 0.75, 4.5, 2
  '1j2zd62', // hoja1 h1 3b · directa 300, 6, 1000
  '1gtnwcm', // hoja1 h1 3b · directa 0.3, 6, 1
  '14bi1oe', // hoja2 8a · directa 3, 4.8, 7
  '10vjftd', // hoja2 8c · directa 4, 2, 10
  '1cevzq2', // hoja3 ej. 3 a) 50 % de 70 · porcentaje 50, 70
  '1qwtaim', // hoja3 ej. 3 b) 25 % de 120 · porcentaje 25, 120
  '9bh4vf', // hoja3 ej. 3 c) 10 % de 450 · porcentaje 10, 450
  '2yuc31', // hoja3 ej. 3 d) 75 % de 40 · porcentaje 75, 40
  'glm2on', // hoja3 ej. 3 e) 20 % de 85 · porcentaje 20, 85
  '1vkyww2', // hoja3 ej. 3 f) 1 % de 600 · porcentaje 1, 600
  '1e9dre8', // hoja3 ej. 3 g) 10 % de 480 · porcentaje 10, 480
  'jqx56z', // hoja3 ej. 3 g) 5 % de 480 · porcentaje 5, 480
  'ekp3u4', // hoja3 ej. 3 g) 20 % de 480 · porcentaje 20, 480
  'ns8479', // hoja3 ej. 3 g) 15 % de 480 · porcentaje 15, 480
  'eqsw3l', // hoja3 ej. 4 d) 150 % de 60 · porcentaje 150, 60
  '5k9xqv', // hoja3 ej. 4 e) 0,5 % de 600 · porcentaje 0.5, 600
  'h7tqsn', // hoja3 apoyo: 35 % de 60 · porcentaje 35, 60
  'kkk13b', // hoja3 ej. 5 a) 15 % de 200 · porcentaje 15, 200
  'adyrd', // hoja3 ej. 5 b) 40 % de 35 · porcentaje 40, 35
  '158exxy', // hoja3 ej. 5 c) 8 % de 650 · porcentaje 8, 650
  'ocjky8', // hoja3 ej. 5 d) 65 % de 40 · porcentaje 65, 40
  '1mkqsfd', // hoja3 ej. 5 e) 20 % de 90 · porcentaje 20, 90
  '1d671w1', // hoja3 ej. 6 a) 850 alumnos, 12 % en autobús · porcentaje 12, 850
  'yyh1ji', // hoja3 ej. 6 a) los que no (88 %) · porcentaje 88, 850
  'npmgzv', // hoja3 ej. 6 b) 450 butacas, 64 % vendidas · porcentaje 64, 450
  '1ykkzwn', // hoja3 ej. 6 b) las vacías (36 %) · porcentaje 36, 450
  'd69usc', // hoja3 ej. 7 a) 2,5 % de 1200 huevos · porcentaje 2.5, 1200
  'wsal08', // hoja3 ej. 7 b) 12,5 % de 3 km · porcentaje 12.5, 3000
  'nyee3h', // hoja3 apoyo: 16 de 64 · porcentaje 25, 64
  'ob8ceq', // hoja3 apoyo: 40 % son 18 · porcentaje 40, 45
  'gvynee', // hoja3 ej. 8 a) 22 de 40 · porcentaje 55, 40
  '9r747f', // hoja3 ej. 8 b) 21 de 28 · porcentaje 75, 28
  '1awsfzw', // hoja3 ej. 8 c) 6 de 120 · porcentaje 5, 120
  '1a4hytm', // hoja3 ej. 8 d) 45 de 75 · porcentaje 60, 75
  'pyayoo', // hoja3 ej. 8 e) 19 de 25 tiros libres · porcentaje 76, 25
  'qbvlpd', // hoja3 ej. 9 a) 25 % son 17 · porcentaje 25, 68
  '1lc6g3z', // hoja3 ej. 9 b) 10 % son 23 · porcentaje 10, 230
  'zyysjp', // hoja3 ej. 9 c) 70 % son 63 · porcentaje 70, 90
  'zhpo8c', // hoja3 ej. 9 d) 252 alumnos, 45 % · porcentaje 45, 560
  '1n93vqu', // hoja3 ej. 10) 360 novelas, 40 % · porcentaje 40, 900
  '1c0pcio', // hoja3 ej. 11) 196 coches, 30 % libres · porcentaje 70, 280
  'wibs3o', // hoja3 ej. 11) las libres · porcentaje 30, 280
  'lx9vt0', // hoja3 apoyo: zapatillas 70,00 €, 30 % · descuento 30, 70
  'wl589f', // hoja3 apoyo: zapatillas 70,00 €, 30 % · porcentaje 30, 70
  'rp99bx', // hoja3 ej. 12 a) chaqueta 56,00 €, 25 % · descuento 25, 56
  'pamlg', // hoja3 ej. 12 a) chaqueta 56,00 €, 25 % · porcentaje 25, 56
  '1nq15zn', // hoja3 ej. 12 b) gimnasio 35,00 €, sube 4 % · descuento 4, 35
  '1ujbgas', // hoja3 ej. 12 b) gimnasio 35,00 €, sube 4 % · porcentaje 4, 35
  '1ugzr38', // hoja3 ej. 12 c) vaqueros 50,00 €, 20 % · descuento 20, 50
  'fjptc5', // hoja3 ej. 12 c) vaqueros 50,00 €, 20 % · porcentaje 20, 50
  '199wp4v', // hoja3 ej. 13 a) bici 120,00 €, 15 % · descuento 15, 120
  '1epbxya', // hoja3 ej. 13 a) bici 120,00 €, 15 % · porcentaje 15, 120
  'vbe6ka', // hoja3 ej. 13 b) casco 30,00 € + 21 % · descuento 21, 30
  '19bqf15', // hoja3 ej. 13 b) casco 30,00 € + 21 % · porcentaje 21, 30
  '1064rb1', // hoja3 ej. 13 c) libro 15,00 € + 4 % · descuento 4, 15
  '1xa89su', // hoja3 ej. 13 c) libro 15,00 € + 4 % · porcentaje 4, 15
  '15yuy7c', // hoja3 ej. 14 a) 1200 socios, 35 % mujeres · porcentaje 35, 1200
  'vz70li', // hoja3 ej. 14 b) 240 mujeres, 60 % · porcentaje 60, 400
  'w20knr', // hoja3 ej. 14 c) 270 de 900 · porcentaje 30, 900
  '1hy3036', // hoja3 ej. 14 d) 40,00 € → 34,00 € · descuento 15, 40
  'uycx1t', // hoja3 ej. 14 d) 40,00 € → 34,00 € · porcentaje 15, 40
  '1mwhbt9', // hoja3 ej. 15 a) 64,00 € tras un 20 % · descuento 20, 80
  '1urb1kc', // hoja3 ej. 15 a) 64,00 € tras un 20 % · porcentaje 20, 80
  '1vauvtt', // hoja3 ej. 15 b) 40,00 €, +20 % y −20 % · descuento 20, 40
  '1bjyo8o', // hoja3 ej. 15 b) 40,00 €, +20 % y −20 % · porcentaje 20, 40
  '62c76t', // hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · descuento 20, 200
  '8n64fe', // hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · porcentaje 20, 200
  'jer1cb', // hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · descuento 10, 200
  'u1jap6', // hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · porcentaje 10, 200
  '1vky5yg', // hoja4 ej. 1 a) 1 cm a 1:100 · escala 1, 100
  'vrnusw', // hoja4 ej. 1 b) 1 cm a 1:25 000 · escala 1, 25000
  'ktrybo', // hoja4 ej. 1 c) 1 cm a 1:100 000 · escala 1, 100000
  'obscjs', // hoja4 ej. 1 d) 1 cm a 1:1 000 000 · escala 1, 1000000
  '1387lfw', // hoja4 ej. 1 e) 1 cm a 1:43 · escala 1, 43
  '108u5qb', // hoja4 apoyo: 1 cm a 1:200 000 · escala 1, 200000
  'bgs22o', // hoja4 apoyo: 3,5 cm a 1:200 000 · escala 3.5, 200000
  '15fi5qg', // hoja4 apoyo: pared 3,2 m a 1:50 · escala 6.4, 50
  '16vdfns', // hoja4 ej. 2 a) 9 cm a 1:25 000 · escala 9, 25000
  'm0fbzu', // hoja4 ej. 2 b) aula 7,5 cm a 1:100 · escala 7.5, 100
  '198bvm2', // hoja4 ej. 2 c) 12 cm a 1:500 000 · escala 12, 500000
  'p63min', // hoja4 ej. 2 d) locomotora 20 cm a 1:87 · escala 20, 87
  '15t6h3a', // hoja4 ej. 3 a) cocina 3,4 m a 1:50 · escala 6.8, 50
  '1ocbvw8', // hoja4 ej. 3 b) 85 km a 1:1 000 000 · escala 8.5, 1000000
  '1vbff1q', // hoja4 ej. 3 c) coche 4,14 m a 1:18 · escala 23, 18
  'nk2t1h', // hoja4 ej. 4 a) 5 cm a 1:400 000 · escala 5, 400000
  '1gz4kmi', // hoja4 ej. 4 c) pared 6 m a 1:50 (Sonia) · escala 12, 50
  '5jbvtq', // hoja4 ej. 5 a) 4 cm son 30 km · escala 4, 750000
  'ydcfmj', // hoja4 ej. 5 a) 18 cm · escala 18, 750000
  '1e3nlzu', // hoja4 ej. 5 c) foto, Nerea 4 cm / 1,60 m · escala 4, 40
  '1yczwk4', // hoja4 ej. 5 c) árbol 11 cm · escala 11, 40
  '1icvb3', // hoja4 ej. 6 a) 8 cm son 20 km · escala 8, 250000
  'fqwgqp', // hoja4 ej. 6 b) pared 3,6 m en 1,8 cm · escala 1.8, 200
  '9an9eq', // hoja5 10a · directa 5, 17.5, 8
  'qmmvmn', // hoja5 10f · directa 12, 1.5, 24
  '14d5bhd', // hoja5 10c · descuento 15, 320
  '1e5ynzg', // hoja5 10c · porcentaje 15, 320
  'w29buv', // hoja5 15b · descuento 20, 60
  '10nv0ti', // hoja5 15b · porcentaje 20, 60
  '1xi1yuw', // hoja5 15d · porcentaje 40, 25
  '1bty9xn', // hoja5 16 · porcentaje 25, 40
  'tq4et3', // hoja5 13a · porcentaje 60, 300
  'ut1twt', // hoja5 13b · porcentaje 28, 300
  'ck6b35', // hoja5 13c · descuento 20, 35
  '1egvkbw', // hoja5 13c · porcentaje 20, 35
  '11dv906', // hoja5 apoyo · porcentaje 3, 800
  'hkn6ug', // hoja5 8a · porcentaje 3, 600
  '1tm7hfp', // hoja5 8b · porcentaje 4, 4500
  '1s20wa4', // hoja5 9 · porcentaje 3, 2000
  'gqdvxa', // hoja5 9 · porcentaje 3, 2060
  '1g4eit2', // hoja5 7 factura · porcentaje 21, 20
  '1nhnzqx', // hoja5 12c · porcentaje 36, 100
  'eadkbh', // hoja5 10e · escala 6, 50000
  '95uctm', // hoja5 14b · escala 7, 250000
  '1h8xtbm', // hoja5 14c · escala 8, 200
  '1a34s8z', // hoja · velocidad v 120 t 80 min d 160
  'ppxlpp', // hoja · velocidad v 120 t 140 min d 280
  'w4myvz', // hoja · velocidad v 4.8 t 75 min d 6
  '1imltq', // hoja · velocidad v 4.8 t 125 min d 10
  'r8nos1', // hoja · velocidad v 24 t 30 min d 12
  '1yy1by1', // hoja · velocidad v 24 t 90 min d 36
  'eq0iwg', // hoja · velocidad v 80 t 180 min d 240
  '14ksce3', // hoja · velocidad v 120 t 120 min d 240
  '6szyi0', // hoja · velocidad v 100 t 72 min d 120
  '19uo0dj', // hoja · velocidad v 90 t 80 min d 120
  'l8086r', // hoja · velocidad v 4 t 180 min d 12
  '1qnjwb3', // hoja · velocidad v 4 t 255 min d 17
  '4hm0lq', // hoja · velocidad v 220 t 90 min d 330
  '1xzp3w7', // hoja · velocidad v 16 t 180 min d 48
  'pstl70', // hoja · velocidad v 84 t 150 min d 210
  'p7450j', // hoja · velocidad v 12 t 30 min d 6
  '177h2g8', // hoja · velocidad v 80 t 210 min d 280
  '1s3qfoz', // hoja · velocidad v 80 t 150 min d 200
  '9pd4xq', // hoja · velocidad v 5 t 24 min d 2
  '1uy96v', // hoja · velocidad v 70 t 150 min d 175
  'fhd1nj', // hoja · velocidad v 18 t 60 min d 18
  '16093qh', // hoja · velocidad v 15 t 120 min d 30
  '15owete', // hoja · velocidad v 800 t 180 min d 2400
  'jcedwf', // hoja · velocidad v 10 t 36 min d 6
  '189sonp', // hoja · inversa 5, 8, 4
  'r2qkh6', // hoja · inversa 3, 32, 2
  'hteyx8', // hoja · inversa 3, 32, 4
  '15ri9hy', // hoja · inversa 3, 32, 6
  '5p34yg', // hoja · inversa 3, 32, 8
  'bpd9di', // hoja · inversa 2, 9, 3
  '1mmvvwl', // hoja · inversa 2, 9, 6
  '9w95sg', // hoja · inversa 12, 40, 16
  '2mn3s9', // hoja · inversa 12, 40, 24
  'es9pn4', // hoja · inversa 5, 54, 6
  'jbxc1g', // hoja · inversa 10, 18, 20
  '1vrkpfb', // hoja · inversa 4, 9, 6
  'ojvoxc', // hoja · inversa 6, 14, 7
  '13sj31r', // hoja · inversa 8, 15, 12
  '1rczzgi', // hoja · inversa 6, 12, 3
  'bvuk2y', // hoja · inversa 12, 25, 15
  '1siugk8', // hoja · inversa 80, 3, 120
  'dly5tw', // hoja · inversa 10, 9, 6
  '1ibu3xv', // hoja · inversa 6, 140, 4
  '1u8t8k2', // hoja · inversa 3, 160, 4
  'nloitn', // hoja · inversa 100, 72, 90
  '1bvzzm2', // hoja · inversa 10, 4, 14
  'zaw3x', // hoja · inversa 10, 4, 8
  '1pljuw2', // hoja · inversa 6, 150, 4
  'igcyqr', // hoja · inversa 5, 9, 3
  '18xqddg', // hoja · inversa 4, 20, 8
  '14eu8m6', // hoja · inversa 4, 135, 5
  '1f9xr', // hoja · inversa 40, 15, 50
  '20xus9', // hoja · inversa 10, 36, 12
  'ede5u8', // hoja · reparto 40 en 3:7
  'xhkyic', // hoja · reparto 27 en 2:7
  'hkb4pw', // hoja · reparto 24 en 3:5
  'tlmzpg', // hoja · reparto 1400 en 2:5
  '1qr77au', // hoja · reparto 1400 en 2:3
  '6l98n0', // hoja · reparto 140 en 3:4
  'sdh8nh', // hoja · reparto 56 en 3:5
  '9yzjwg', // hoja · reparto 45 en 4:5
  '1iug9xa', // hoja · reparto 72 en 2:3:4
  '11wd9h2', // hoja · reparto 180 en 3:2
  '15qpgg', // hoja · reparto 200 en 8:5:7
  '1mvm0ic', // hoja · reparto 64 en 5:3
  '1p37f5u', // hoja · reparto 60 en 1:2:3
  'mywj3q', // hoja · reparto 50 en 2:3
  'ohxwn2', // hoja · reparto 90 en 2:7
  '1qnnv0r', // hoja · reparto 99 en 4:7
  '1y3858m', // hoja · reparto 54 en 2:7
  '1s9vdwe', // hoja · reparto 80 en 3:5
  '1amm3sd', // hoja · reparto 150 en 2:3:4:6
  '1sq6x8o', // hoja · moneda k 0.9, 30 €
  '1fgezkq', // hoja · moneda k 1.25, 64 €
  '1ci6795', // hoja · moneda k 1.25, 36 €
  '1retesl', // hoja · moneda k 0.88, 50 €
  '1mmlma4', // hoja · moneda k 0.88, 75 €
  '1nw9cwq', // hoja · oferta [[2,320],[5,725]]
  '9b8qa7', // hoja · oferta [[4,220],[6,300]]
  'mvzeld', // hoja · oferta [[2,1100],[5,2600]]
  'rvnoft', // inversa|a=8/1|b=15/1|c=10/1 · h2 c
  'k5pdp7', // inversa|a=15/1|b=8/1|c=10/1 · h2 c (otro orden)
  '21b3l6', // inversa|a=80/1|b=180/1|c=120/1 · h2 coche
  '3dfiuf', // inversa|a=6/1|b=7/3|c=4/1 · h2 maq
  'zlbx45', // inversa|a=3/1|b=8/3|c=4/1 · h2 cocineros
  '1p0yqfs', // inversa|a=100/1|b=6/5|c=90/1 · h2 autocar
  'iql5om', // inversa|a=10/1|b=28/1|c=14/1 · h2 perros
  '2lyhq1', // inversa|a=10/1|b=28/1|c=8/1 · h2 perros
  '1rwwmkb', // inversa|a=5/1|b=540/1|c=3/1 · h5 10b
  '5znejx', // inversa|a=4/1|b=1200/1|c=8/1 · h5 15a
  '1lbu3m9', // inversa|a=4/1|b=9/4|c=5/1 · h5 14a
  '19mypkg', // reparto|r=[4/1,3/1]|total=140/1 · h2 ej (otro orden)
  '102fofl', // reparto|r=[5/1,3/1]|total=56/1 · h2 (otro orden)
  'p3pesw', // reparto|r=[5/1,4/1]|total=45/1 · h2 (otro orden)
  'ms3ini', // reparto|r=[4/1,3/1,2/1]|total=72/1 · h2 (otro orden)
  '16a8fwe', // reparto|r=[2/1,3/1]|total=180/1 · h2 (otro orden)
  'ttzn9k', // reparto|r=[7/1,5/1,8/1]|total=200/1 · h2 (otro orden)
  '1hzm8fk', // reparto|r=[3/1,5/1]|total=64/1 · h2 (otro orden)
  '1y3sk9u', // reparto|r=[3/1,2/1,1/1]|total=60/1 · h2 (otro orden)
  '12ak2m', // reparto|r=[7/1,2/1]|total=90/1 · h2 (otro orden)
  '1a7cy5z', // reparto|r=[7/1,4/1]|total=99/1 · h2 (otro orden)
  'ezs1n6', // reparto|r=[5/1,3/1]|total=80/1 · h5 10d (otro orden)
];

export const HUELLAS_EXAMEN = [
  'bhfpa3', 'cnfao', 'pkvfab', '1xjjm1v', 'q57w5d', '2p1gja', '6f2bz4', '19xgvb8', 'd3janr', '1nl5bm0',
  'g2cyd5', 'jrtghl', 'xok9jb', 'o5cm06', '13yp3ds', 'ewj1cc', 'od0ns1', '1pir3cm', '15t5hv3', 'fvn4w7',
  '16fv7qh', '1x0azty', '10k37fq', '13r5mna', '1wov7b4', '17rs1qz', 'vca5c5', '17n25ok', '1o0mt1p', 'w3mkxs',
  '1jpy20p', 'rxa4ig', '9orb7t', '1j7r988', '1lmq337', '1u8gzqf', 'tsj31f', '1e3mzwh', 'ol5h1n', '1j3m38w',
  '14uj8ap', 'axeli7', '1yvkscn', 'cyzo09', 'tw0l9t', 'vk1cxm', '1aqzl74', '1aqem05', '1ingcn3', 'l31l5y',
  'ngqsx5', '1854ovh', '15snxix', 'hngqjt', 'u9vh7i', '1fd5crk', 'w0i3v5', 'sgc8b7', 'zhjhp8', '1k0ll5s',
  '1oe0j1q', '8iejzc', '1hmk61a', '1pu0aaw', 'chztrt', 'spl3hw', '15lfvv', '1tg2tq8', '1jx1zrq', '1hkf18p',
  '1i65r2w', '18qj00q', '1agovag', 'fg6jlb', '1eej52j', '1v1mzgp', '1wq8w0n', '1e478s6', 'lzj9ie', 'hqbeav',
  '1e6w0z2', '1kwtmfp', '1ds0jvb', '154b9r0', '1x5ay53', 'fpihw4', '1g6ggwx', '1bmurvq', 'dushjf', 'qzpmw0',
  '19xjoaj', 's807ey', '1cyqk8n', 'qykwc2', 'ddvt8e', '3iaqsj', '116cx8o', 'd7vfil', 'pmll25', 'tihklq',
  '15txc6p', '1t66qxo', 'g27o1z', 'zvwzi8', 'kh7s6o', '2u8jpz', '1t9sltw', '1eqq1oz', '6co7jd', '1xtlp50',
  'c1m4vm', '28jgh5', '15sbf43', 'di5mq0', 'm8gc75', '27qfb2', '1pbfhi7', '1ho5xgo', '1ldc2k6', 'ye7xl1',
  'lcsrtl', 'v6z2ca', '1y1wm0q', '6i03xz', '1dx7njk', 'sdij1d', 'lusc1h', '15v4ypc', 'iiwxw1', '1s5o5sz',
  '1kl65iu', 'c6fsu5', 'y8rk9t', 'ybnrwe', 'zwvzmi', '119xv9t', '1bat68j', '1gtdh1k', 'nolng', 'mraloj',
  '1dqa1oa', 'hbg14o', '1yxmt8s', 'ktrybo', 'bmnxpk', '1387lfw', '1ha8ycx', 'hiiske', '1dow0pi', '14q9v9x',
  '1b1q70q', '1nzldnx', '13b3d7p', 'muxduv', 'lbk7n8', '9r2dfi', '1e4zazk', 'q9zyeu', 'l7ctqj', 'd82row',
  'q2mda', '108u5qb', 'es99l0', 'vrnusw', '1bl6ufg', 'flwa1r', 'x63zo3', 'mnf08t', 'g0w2fo', '9ql2zx',
  'pyiga7', '1vnp82d', '17yo3n', 'a3dg5h', '1fwjhx5', 'pbdzl', 'w8r6o6', 'paigkm', 'gktfzt', 'rd4xzs',
  '1eebuz9', '1bjyo8o', '10nv0ti', '1l68xuk', '1z0c4wq', '1y2w89s', '1i5d8mc', '13h8t2d', '1bpm9yg', '19znw7o',
  '146o8l8', '1jvdtfr', '14xth4p', 'sslxri', '1yl23eo', '1f3tl6n', 're3ta', 'lyq7r8', 'xw6luw', '1kzq09u',
  '12t7d8r', '14ootq', '1tk2v3b', '1omog63', 'lx2clw', 'bj3htn', '5qfxlp', '1t37fiz', 'g0zapb', 'mc6pyf',
  'm823d4', '1n6swzx', 'qhb5x5', '1598a3i', 'y52oo', '1pujnzy', '1hka1dr', '1x7o3hs', '12t859t', '1atbsv7',
  '1brc17x', 'hi49pi', 'opqs8t', '1r9d89t', 'yqf243', '14kd4za', '1iu9rzp', '1fdybxs', '1sole4p', '1wrbtzm',
  'dqx7qh', 'lm27uw', 'd79c6v', '87717g', '1836in7', '8tt0el', '1t3xj5z', 'rzfimk', 'q4f1gz', '1ll6xss',
  'wwtrue', 'rd7gyp',
  '30ropv',
  '10lwclx',
  '1d9sjmy',
  '1xb8g7j',
  'mk3of4',
  '1mci08',
  '1w5j0ss',
  'jfu5yq',
  '1ik66ie',
  'dhqbnd',
  '4r2a6m',
  '1v5xvks',
  '1s3qfoz',
  '2nw93s',
  '7g4mfx',
  '1qpsctf',
  'fl45cc',
  '14ixah4',
  'npqxjf',
  'rwso1p',
  'o1mokw',
  '1f7iwgp',
  '1r61sh7',
  '19sv8tb',
  'y4kutw',
  'vw57kh',
  '1hfb1rm',
  'lxqgly',
  '1a2l7mj',
  '19imfkx',
  'ocoksr',
  '1gt7rog',
  '5p26hz',
  '1csj5on',
  '14ijqde',
  '12gan7i',
  '15u8kwc',
  '43pown',
  'xee468',
  'qpkl0u',
  '11ld88z',
  'z54r3o',
  'ukqbf7',
  '1rt8ngk',
  'ecvcdc',
  '11fembp',
  '1bv3qdy',
  '1cncblo',
  '1npygjv',
  '157ibcg',
  'czuc41',
  'dem3dk',
  'gt26z6',
  '1erujwr',
  '1ray552',
  '13p8eyk',
  '1ideoc8',
  '1km7a4e',
  '3peib3',
  'adigfu',
  '1c20ii3',
  '1ms8tnr',
  'l4v4m6',
  '1pza2pb',
  'kaed3q',
  '1szjk3a',
  'ilt6xm',
  '17wwbmu',
  'rkb5ep',
  'zu4zu',
  '17y7fyt',
  'wobwjc',
  '1bi2ex',
  '1an8sid',
  'p0v1rj',
  '1np28rx',
  'pm4wb2',
  'wsfl75',
  'dewt8b',
  '1r2dfop',
  '133wgps',
  'eo3yhv',
  'suc8gm',
  '4w8xvw',
  '11qgyit',
  '1vfum21',
  'gzxmel',
  '8sekpa',
  '1lvff28',
  '9uwcjy',
  'c0sobt',
  '1u98x2v',
  '7rarvf',
  '1pk1zwn',
  'tink3v',
  'bglyt4',
  '1oi3nve',
  '1ifurmd',
  '1fes8rr',
  '15ru9t',
  '1cbwjo7',
  '56zkoc',
  '1sgz1sv',
  '1xeg9he',
  '1uwgpsm',
  '1qqczyl',
  '130doq1',
  'ihpfch',
  '97pr50',
  '173xyo9',
  '183fnpj',
  '12c7gcr',
  '19gom9',
  '1mjyyai',
  '1er4pqa',
  'izxiwx',
  '5rrsh5',
  '151k3ve',
  '1rru726',
  '1ipxn9i',
  '10wqaxa',
  '1vmjlo9',
  '1f42k3s',
  '1mbenzl',
  '19ri2k8',
  '1hbk6by',
  'xlcee3',
  '1uz3tmg',
  'i2b434',
  'oga28m',
  '13ugqdp',
  '9ce6ot',
  'ik573s',
  '1qhp9we',
  '12m6jep',
  '1ri5sxy',
  '1musw74',
  'bbg1ht',
  '1farb4p',
  '9ci970',
  '18d7opx',
  '185ahvp',
  '343ety',
  '11o0l01',
  '16umb8h',
  '15xhee4',
  '1np2fwe',
  '1fkxuva',
  'ont4ai',
  'rkms1n',
  'p3vtfa',
  '163dlny',
  '19rgvwi',
  'ljzajf',
  'aik8c3',
  '608fbw',
  'dvbhaj',
  '10ma14d',
  '1249m31',
  '1jnfjtv',
  'oa7q9l',
  'b91i1b',
  '1u04318',
  'tz18tv',
  '1wp4pyt',
  '1djg5k4',
  '184qdkl',
  'j07xi4',
  'b01vh9',
  'cs8sdz',
  'tforg9',
  'evw9ub',
  '1gr9l2',
  '1ouajza',
  'gc37cr',
  'gtzdi6',
  '1n6iaoj',
  '1lv9ym5',
  '1x604lu',
  '13xj8ju',
  'fpc7hz',
  '15mheer',
  '3d80po',
  '10etvd',
  'zdq078',
  '2pa5mo',
  'xffibw',
  'jotdsu',
  'fr2o6j',
  'faomzt',
  'kghb78',
  '66llg9',
  '1d8o5yr',
  '5dix4v',
  'rlz2sg',
  '1c7mysr',
  'u7u8jv',
  'm8me60',
  '1j3waxw',
  'czozll',
  '1fadgeq',
  '9l18i9',
  'zofsx0',
  '18kets0',
  '14c69y1',
  '1mr63n9',
  '89zcbk',
  '1cb25m3',
  '1w2tpj7',
  '1pmgg1s',
  '7hn7pv',
  'h3zi70',
  'ywqo8r',
  '18o72bt',
  'oujbhk', 'cncfgm', '1haid96', '1qnq64y', '1fdpo5z', '13zkltx', '1hgr7yq', 'f3vy4h', '2iooh3', '8f5iyf',
  '1r0cvwg', 'xuf0co', '1jox7l1', '1hi8zzc', '1enunsb', '1vvhjoq', '1y9wonm', '13oaaip', '1e7h8qh', '1xy5grj',
  '1rk583x', 't99mln', 'tiv9ty', '2s8pnv', '1j2j7ft', '1s9ekjz', 'znvytu', '1f8ob60', '90y58s', 'vfiig0',
  '10u9x90', '43fgb4', 'mvqzpq', '11qv5oy', 'xyiico', 'c6kw1c', '1stzge', 'ti4o8v', '7g74wh', 'e52xc6',
  '162maj6', '80qdn3', 'pig4jt', '6gxkih', '5exosf', '1vegza7', '1cs41i9', 'jr0qkj', '1300t1x', 'y99m63',
  '4bxcig', 'acv3bo', 'g1f3ip', 'b5g7i1', 'jpdj4k',
];
