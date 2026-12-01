sesión: s-20261124T173155-a7f40e75
escrito: 2026-11-26T16:33:07Z
A petición de Juan Luis (26-11-2026): las hojas de la web se publican solas.
- DRIVE: script «~/Library/Application Support/web-1eso/web_1eso_hojas.py», lanzado cada hora por launchd
  (com.salasgar.web-1eso-hojas). Mueve cada PDF entre la subcarpeta pública de su unidad y la carpeta privada
  (1Lj1SAZdEbDqpg5Ta7Ttj4L3W_wnTldZF) según Classroom: hoja y vocabulario públicos si «U.N. Sheet N» está PUBLICADA; soluciones si
  lo está «U.N. Solutions for Sheet N»; banco, hoja de alumno, secuenciación y ejercicios, si ha empezado la unidad; resúmenes, siempre.
  Los ids no cambian al mover. Token propio con permiso «drive»: ~/.config/web-1eso/token.json (autorizado por él el 26-11).
- HOY ha retirado a la carpeta privada 32 PDF de material aún no dado (U3 semanas 3-4, U4, U5, U6, U7): sus enlaces de
  salidas/12-drive-web/enlaces.json piden iniciar sesión hasta su fecha. NO es un fallo (aviso para la tarea 18).
- SITES (borrador, sin publicar): U3-U6 enlazan la carpeta de la unidad en «Hojas de ejercicios» (detalle en
  salidas/13-paginas-unidades/cambios.md). Falta que Juan Luis publique.
- Queda sin efecto la rutina manual «lunes viñeta / sábado soluciones» de la nota del 25-11 de la montadora.

2026-12-01T18:51:47Z · Añadido un gemelo en la nube: proyecto de Apps Script «Web 1 ESO - publicar hojas» (cuenta del centro de Juan Luis, autorizado por él), activador cada hora sobre publicarHojas. Solo publica; nunca retira. Primera ejecución correcta (41 PDF pendientes revisados, nada que publicar). El script del Mac sigue activo.
