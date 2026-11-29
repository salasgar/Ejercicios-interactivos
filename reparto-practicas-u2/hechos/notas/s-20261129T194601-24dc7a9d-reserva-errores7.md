# Reserva de errores7 (tarea 231, s-20261129T194601-24dc7a9d, 29-11-2026)

Para la reabierta `hechos/reabiertas/225--s-20261129T194601-24dc7a9d-revision.md`. **Las hojas, en claro; los exámenes, solo huellas.**
Sacada con el mismo criterio que el barrido: cada caso de TODO el papel de la U7 (hojas 1-5, exámenes 1-4, tipo test 5 y los finales ejemplo,
modelo1 —con el adaptado-A y la versión dislexia, de los mismos números— y modelo2) normalizado como lo normaliza `caso(p)` de cada
plantilla de `practicas/errores7/logica.js` y pasado por `huellaCaso`: directa `{ a, b, c }` (b, el precio en euros), porcentaje
`{ p: p %, c }`, descuento `{ p: p %, c: c € }` (también los aumentos y el IVA, por prudencia) y escala `{ plano: x cm, n }`.

**Simulada** (las 128 de la hoja en `CASOS_HOJA` y las 242 del examen en `HUELLAS_EXAMEN`, mismo barrido de 20 000 ítems por
ejercicio, semillas 231001-231003): **0 casos** en los tres ejercicios, con 18 288, 1909 y 1909 ítems distintos (máximo 0,05 %, 0,33 % y 0,33 %).
Sin reserva salían 549 · 803 · 855 ítems de 20 000 con un caso de las hojas y 267 · 523 · 456 con uno de los exámenes (31, 29 y 29 casos distintos).

Cómo se pega: `CASOS_HOJA` y `HUELLAS_EXAMEN` de `logica.js` (los dos guardan **huellas**, porque `esReservado` mira `huellaCaso(tipo, datos)`).

## CASOS_HOJA (128; huella · el caso en claro)

- `m9vn5k` · hoja1 h1 apoyo · directa 6, 2.1, 10
- `1sik6jb` · hoja1 h1 2b · directa 4, 9.2, 1
- `3g3uqi` · hoja1 h1 2b · directa 4, 9.2, 6
- `1jxk47z` · hoja1 h1 2b · directa 5, 7, 12
- `buy0xa` · hoja1 h1 2c · directa 4, 6.6, 6
- `gbvoa1` · hoja1 h1 2d · directa 3, 75, 8
- `10qpdhn` · hoja1 h1 2d · directa 300, 21, 500
- `1597wyo` · hoja1 h1 2d · directa 4, 300, 10
- `iuo1x7` · hoja1 h1 2e · directa 160, 80, 280
- `tjror5` · hoja1 h1 2e · directa 6, 75, 10
- `sexm73` · hoja1 h1 2e · directa 30, 12, 90
- `p8c5ic` · hoja1 h1 2f · directa 1, 4, 300
- `r3fu4y` · hoja1 h1 3a · directa 750, 4.5, 2000
- `e37bsg` · hoja1 h1 3a · directa 0.75, 4.5, 2
- `1j2zd62` · hoja1 h1 3b · directa 300, 6, 1000
- `1gtnwcm` · hoja1 h1 3b · directa 0.3, 6, 1
- `14bi1oe` · hoja2 8a · directa 3, 4.8, 7
- `10vjftd` · hoja2 8c · directa 4, 2, 10
- `1cevzq2` · hoja3 ej. 3 a) 50 % de 70 · porcentaje 50, 70
- `1qwtaim` · hoja3 ej. 3 b) 25 % de 120 · porcentaje 25, 120
- `9bh4vf` · hoja3 ej. 3 c) 10 % de 450 · porcentaje 10, 450
- `2yuc31` · hoja3 ej. 3 d) 75 % de 40 · porcentaje 75, 40
- `glm2on` · hoja3 ej. 3 e) 20 % de 85 · porcentaje 20, 85
- `1vkyww2` · hoja3 ej. 3 f) 1 % de 600 · porcentaje 1, 600
- `1e9dre8` · hoja3 ej. 3 g) 10 % de 480 · porcentaje 10, 480
- `jqx56z` · hoja3 ej. 3 g) 5 % de 480 · porcentaje 5, 480
- `ekp3u4` · hoja3 ej. 3 g) 20 % de 480 · porcentaje 20, 480
- `ns8479` · hoja3 ej. 3 g) 15 % de 480 · porcentaje 15, 480
- `eqsw3l` · hoja3 ej. 4 d) 150 % de 60 · porcentaje 150, 60
- `5k9xqv` · hoja3 ej. 4 e) 0,5 % de 600 · porcentaje 0.5, 600
- `h7tqsn` · hoja3 apoyo: 35 % de 60 · porcentaje 35, 60
- `kkk13b` · hoja3 ej. 5 a) 15 % de 200 · porcentaje 15, 200
- `adyrd` · hoja3 ej. 5 b) 40 % de 35 · porcentaje 40, 35
- `158exxy` · hoja3 ej. 5 c) 8 % de 650 · porcentaje 8, 650
- `ocjky8` · hoja3 ej. 5 d) 65 % de 40 · porcentaje 65, 40
- `1mkqsfd` · hoja3 ej. 5 e) 20 % de 90 · porcentaje 20, 90
- `1d671w1` · hoja3 ej. 6 a) 850 alumnos, 12 % en autobús · porcentaje 12, 850
- `yyh1ji` · hoja3 ej. 6 a) los que no (88 %) · porcentaje 88, 850
- `npmgzv` · hoja3 ej. 6 b) 450 butacas, 64 % vendidas · porcentaje 64, 450
- `1ykkzwn` · hoja3 ej. 6 b) las vacías (36 %) · porcentaje 36, 450
- `d69usc` · hoja3 ej. 7 a) 2,5 % de 1200 huevos · porcentaje 2.5, 1200
- `wsal08` · hoja3 ej. 7 b) 12,5 % de 3 km · porcentaje 12.5, 3000
- `nyee3h` · hoja3 apoyo: 16 de 64 · porcentaje 25, 64
- `ob8ceq` · hoja3 apoyo: 40 % son 18 · porcentaje 40, 45
- `gvynee` · hoja3 ej. 8 a) 22 de 40 · porcentaje 55, 40
- `9r747f` · hoja3 ej. 8 b) 21 de 28 · porcentaje 75, 28
- `1awsfzw` · hoja3 ej. 8 c) 6 de 120 · porcentaje 5, 120
- `1a4hytm` · hoja3 ej. 8 d) 45 de 75 · porcentaje 60, 75
- `pyayoo` · hoja3 ej. 8 e) 19 de 25 tiros libres · porcentaje 76, 25
- `qbvlpd` · hoja3 ej. 9 a) 25 % son 17 · porcentaje 25, 68
- `1lc6g3z` · hoja3 ej. 9 b) 10 % son 23 · porcentaje 10, 230
- `zyysjp` · hoja3 ej. 9 c) 70 % son 63 · porcentaje 70, 90
- `zhpo8c` · hoja3 ej. 9 d) 252 alumnos, 45 % · porcentaje 45, 560
- `1n93vqu` · hoja3 ej. 10) 360 novelas, 40 % · porcentaje 40, 900
- `1c0pcio` · hoja3 ej. 11) 196 coches, 30 % libres · porcentaje 70, 280
- `wibs3o` · hoja3 ej. 11) las libres · porcentaje 30, 280
- `lx9vt0` · hoja3 apoyo: zapatillas 70,00 €, 30 % · descuento 30, 70
- `wl589f` · hoja3 apoyo: zapatillas 70,00 €, 30 % · porcentaje 30, 70
- `rp99bx` · hoja3 ej. 12 a) chaqueta 56,00 €, 25 % · descuento 25, 56
- `pamlg` · hoja3 ej. 12 a) chaqueta 56,00 €, 25 % · porcentaje 25, 56
- `1nq15zn` · hoja3 ej. 12 b) gimnasio 35,00 €, sube 4 % · descuento 4, 35
- `1ujbgas` · hoja3 ej. 12 b) gimnasio 35,00 €, sube 4 % · porcentaje 4, 35
- `1ugzr38` · hoja3 ej. 12 c) vaqueros 50,00 €, 20 % · descuento 20, 50
- `fjptc5` · hoja3 ej. 12 c) vaqueros 50,00 €, 20 % · porcentaje 20, 50
- `199wp4v` · hoja3 ej. 13 a) bici 120,00 €, 15 % · descuento 15, 120
- `1epbxya` · hoja3 ej. 13 a) bici 120,00 €, 15 % · porcentaje 15, 120
- `vbe6ka` · hoja3 ej. 13 b) casco 30,00 € + 21 % · descuento 21, 30
- `19bqf15` · hoja3 ej. 13 b) casco 30,00 € + 21 % · porcentaje 21, 30
- `1064rb1` · hoja3 ej. 13 c) libro 15,00 € + 4 % · descuento 4, 15
- `1xa89su` · hoja3 ej. 13 c) libro 15,00 € + 4 % · porcentaje 4, 15
- `15yuy7c` · hoja3 ej. 14 a) 1200 socios, 35 % mujeres · porcentaje 35, 1200
- `vz70li` · hoja3 ej. 14 b) 240 mujeres, 60 % · porcentaje 60, 400
- `w20knr` · hoja3 ej. 14 c) 270 de 900 · porcentaje 30, 900
- `1hy3036` · hoja3 ej. 14 d) 40,00 € → 34,00 € · descuento 15, 40
- `uycx1t` · hoja3 ej. 14 d) 40,00 € → 34,00 € · porcentaje 15, 40
- `1mwhbt9` · hoja3 ej. 15 a) 64,00 € tras un 20 % · descuento 20, 80
- `1urb1kc` · hoja3 ej. 15 a) 64,00 € tras un 20 % · porcentaje 20, 80
- `1vauvtt` · hoja3 ej. 15 b) 40,00 €, +20 % y −20 % · descuento 20, 40
- `1bjyo8o` · hoja3 ej. 15 b) 40,00 €, +20 % y −20 % · porcentaje 20, 40
- `62c76t` · hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · descuento 20, 200
- `8n64fe` · hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · porcentaje 20, 200
- `jer1cb` · hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · descuento 10, 200
- `u1jap6` · hoja3 ej. 15 c) 200,00 €, −20 % y −10 % · porcentaje 10, 200
- `1vky5yg` · hoja4 ej. 1 a) 1 cm a 1:100 · escala 1, 100
- `vrnusw` · hoja4 ej. 1 b) 1 cm a 1:25 000 · escala 1, 25000
- `ktrybo` · hoja4 ej. 1 c) 1 cm a 1:100 000 · escala 1, 100000
- `obscjs` · hoja4 ej. 1 d) 1 cm a 1:1 000 000 · escala 1, 1000000
- `1387lfw` · hoja4 ej. 1 e) 1 cm a 1:43 · escala 1, 43
- `108u5qb` · hoja4 apoyo: 1 cm a 1:200 000 · escala 1, 200000
- `bgs22o` · hoja4 apoyo: 3,5 cm a 1:200 000 · escala 3.5, 200000
- `15fi5qg` · hoja4 apoyo: pared 3,2 m a 1:50 · escala 6.4, 50
- `16vdfns` · hoja4 ej. 2 a) 9 cm a 1:25 000 · escala 9, 25000
- `m0fbzu` · hoja4 ej. 2 b) aula 7,5 cm a 1:100 · escala 7.5, 100
- `198bvm2` · hoja4 ej. 2 c) 12 cm a 1:500 000 · escala 12, 500000
- `p63min` · hoja4 ej. 2 d) locomotora 20 cm a 1:87 · escala 20, 87
- `15t6h3a` · hoja4 ej. 3 a) cocina 3,4 m a 1:50 · escala 6.8, 50
- `1ocbvw8` · hoja4 ej. 3 b) 85 km a 1:1 000 000 · escala 8.5, 1000000
- `1vbff1q` · hoja4 ej. 3 c) coche 4,14 m a 1:18 · escala 23, 18
- `nk2t1h` · hoja4 ej. 4 a) 5 cm a 1:400 000 · escala 5, 400000
- `1gz4kmi` · hoja4 ej. 4 c) pared 6 m a 1:50 (Sonia) · escala 12, 50
- `5jbvtq` · hoja4 ej. 5 a) 4 cm son 30 km · escala 4, 750000
- `ydcfmj` · hoja4 ej. 5 a) 18 cm · escala 18, 750000
- `1e3nlzu` · hoja4 ej. 5 c) foto, Nerea 4 cm / 1,60 m · escala 4, 40
- `1yczwk4` · hoja4 ej. 5 c) árbol 11 cm · escala 11, 40
- `1icvb3` · hoja4 ej. 6 a) 8 cm son 20 km · escala 8, 250000
- `fqwgqp` · hoja4 ej. 6 b) pared 3,6 m en 1,8 cm · escala 1.8, 200
- `9an9eq` · hoja5 10a · directa 5, 17.5, 8
- `qmmvmn` · hoja5 10f · directa 12, 1.5, 24
- `14d5bhd` · hoja5 10c · descuento 15, 320
- `1e5ynzg` · hoja5 10c · porcentaje 15, 320
- `w29buv` · hoja5 15b · descuento 20, 60
- `10nv0ti` · hoja5 15b · porcentaje 20, 60
- `1xi1yuw` · hoja5 15d · porcentaje 40, 25
- `1bty9xn` · hoja5 16 · porcentaje 25, 40
- `tq4et3` · hoja5 13a · porcentaje 60, 300
- `ut1twt` · hoja5 13b · porcentaje 28, 300
- `ck6b35` · hoja5 13c · descuento 20, 35
- `1egvkbw` · hoja5 13c · porcentaje 20, 35
- `11dv906` · hoja5 apoyo · porcentaje 3, 800
- `hkn6ug` · hoja5 8a · porcentaje 3, 600
- `1tm7hfp` · hoja5 8b · porcentaje 4, 4500
- `1s20wa4` · hoja5 9 · porcentaje 3, 2000
- `gqdvxa` · hoja5 9 · porcentaje 3, 2060
- `1g4eit2` · hoja5 7 factura · porcentaje 21, 20
- `1nhnzqx` · hoja5 12c · porcentaje 36, 100
- `eadkbh` · hoja5 10e · escala 6, 50000
- `95uctm` · hoja5 14b · escala 7, 250000
- `1h8xtbm` · hoja5 14c · escala 8, 200

## HUELLAS_EXAMEN (242)

`bhfpa3` `cnfao` `pkvfab` `1xjjm1v` `q57w5d` `2p1gja` `6f2bz4` `19xgvb8` `d3janr` `1nl5bm0` `g2cyd5` `jrtghl`
`xok9jb` `o5cm06` `13yp3ds` `ewj1cc` `od0ns1` `1pir3cm` `15t5hv3` `fvn4w7` `16fv7qh` `1x0azty` `10k37fq` `13r5mna`
`1wov7b4` `17rs1qz` `vca5c5` `17n25ok` `1o0mt1p` `w3mkxs` `1jpy20p` `rxa4ig` `9orb7t` `1j7r988` `1lmq337` `1u8gzqf`
`tsj31f` `1e3mzwh` `ol5h1n` `1j3m38w` `14uj8ap` `axeli7` `1yvkscn` `cyzo09` `tw0l9t` `vk1cxm` `1aqzl74` `1aqem05`
`1ingcn3` `l31l5y` `ngqsx5` `1854ovh` `15snxix` `hngqjt` `u9vh7i` `1fd5crk` `w0i3v5` `sgc8b7` `zhjhp8` `1k0ll5s`
`1oe0j1q` `8iejzc` `1hmk61a` `1pu0aaw` `chztrt` `spl3hw` `15lfvv` `1tg2tq8` `1jx1zrq` `1hkf18p` `1i65r2w` `18qj00q`
`1agovag` `fg6jlb` `1eej52j` `1v1mzgp` `1wq8w0n` `1e478s6` `lzj9ie` `hqbeav` `1e6w0z2` `1kwtmfp` `1ds0jvb` `154b9r0`
`1x5ay53` `fpihw4` `1g6ggwx` `1bmurvq` `dushjf` `qzpmw0` `19xjoaj` `s807ey` `1cyqk8n` `qykwc2` `ddvt8e` `3iaqsj`
`116cx8o` `d7vfil` `pmll25` `tihklq` `15txc6p` `1t66qxo` `g27o1z` `zvwzi8` `kh7s6o` `2u8jpz` `1t9sltw` `1eqq1oz`
`6co7jd` `1xtlp50` `c1m4vm` `28jgh5` `15sbf43` `di5mq0` `m8gc75` `27qfb2` `1pbfhi7` `1ho5xgo` `1ldc2k6` `ye7xl1`
`lcsrtl` `v6z2ca` `1y1wm0q` `6i03xz` `1dx7njk` `sdij1d` `lusc1h` `15v4ypc` `iiwxw1` `1s5o5sz` `1kl65iu` `c6fsu5`
`y8rk9t` `ybnrwe` `zwvzmi` `119xv9t` `1bat68j` `1gtdh1k` `nolng` `mraloj` `1dqa1oa` `hbg14o` `1yxmt8s` `ktrybo`
`bmnxpk` `1387lfw` `1ha8ycx` `hiiske` `1dow0pi` `14q9v9x` `1b1q70q` `1nzldnx` `13b3d7p` `muxduv` `lbk7n8` `9r2dfi`
`1e4zazk` `q9zyeu` `l7ctqj` `d82row` `q2mda` `108u5qb` `es99l0` `vrnusw` `1bl6ufg` `flwa1r` `x63zo3` `mnf08t`
`g0w2fo` `9ql2zx` `pyiga7` `1vnp82d` `17yo3n` `a3dg5h` `1fwjhx5` `pbdzl` `w8r6o6` `paigkm` `gktfzt` `rd4xzs`
`1eebuz9` `1bjyo8o` `10nv0ti` `1l68xuk` `1z0c4wq` `1y2w89s` `1i5d8mc` `13h8t2d` `1bpm9yg` `19znw7o` `146o8l8` `1jvdtfr`
`14xth4p` `sslxri` `1yl23eo` `1f3tl6n` `re3ta` `lyq7r8` `xw6luw` `1kzq09u` `12t7d8r` `14ootq` `1tk2v3b` `1omog63`
`lx2clw` `bj3htn` `5qfxlp` `1t37fiz` `g0zapb` `mc6pyf` `m823d4` `1n6swzx` `qhb5x5` `1598a3i` `y52oo` `1pujnzy`
`1hka1dr` `1x7o3hs` `12t859t` `1atbsv7` `1brc17x` `hi49pi` `opqs8t` `1r9d89t` `yqf243` `14kd4za` `1iu9rzp` `1fdybxs`
`1sole4p` `1wrbtzm` `dqx7qh` `lm27uw` `d79c6v` `87717g` `1836in7` `8tt0el` `1t3xj5z` `rzfimk` `q4f1gz` `1ll6xss`
`wwtrue` `rd7gyp`
