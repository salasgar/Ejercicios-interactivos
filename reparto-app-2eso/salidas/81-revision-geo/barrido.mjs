// Tarea 81 (P2E): barrido de las ocho prácticas del tema GEO, 20 000 ítems por ejercicio con su declaración real.
//   node reparto-app-2eso/salidas/81-revision-geo/barrido.mjs [N = 20000] [slug]
// Cada respuesta buena se recalcula por un segundo camino (coma flotante y fórmulas escritas aquí, sin la pieza común) y
// se comprueban la regla de oro (una sola opción buena; toda forma equivalente aceptada y ningún error con nombre aceptado),
// los errores con nombre (en los dos idiomas), los textos, la variedad y los rangos de cada contexto (para el realismo).
import { PRACTICAS, declaracion, recorrer, falla, informe, plano } from './comun.mjs';

const N = Number(process.argv[2] ?? 20000);
const solo = process.argv[3] ?? null;
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const fl = x => (x === null || x === undefined ? null : typeof x === 'number' ? x : typeof x === 'string' ? Number(x.replace(',', '.')) : typeof x.valor === 'function' ? x.valor() : Number(x.num) / Number(x.den));
const r1 = x => Math.round(x * 10 + 1e-9) / 10;
const r2 = x => Math.round(x * 100 + 1e-9) / 100;
const txtN = (x, idioma) => { const s = String(Math.round(x * 1000) / 1000); return idioma === 'es' ? s.replace('.', ',') : s; };
const rangos = new Map();
const anotaRango = (k, v) => { const r = rangos.get(k) ?? [Infinity, -Infinity]; rangos.set(k, [Math.min(r[0], v), Math.max(r[1], v)]); };
const nombreOk = (L, donde, id) => {
  if (id === null || id === 'otro-error') return;
  const n = (L.nombreError ?? L.nombreDe)?.(id);
  if (!n || !n.es || !n.en) falla(donde, 'error sin nombre en los dos idiomas', id);
};
const finSolucion = (donde, textos, esperado) => {
  for (const [id, t] of Object.entries(textos)) {
    const s = t.explicacion.replace(/\s+/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1');
    const e = esperado[id] ?? esperado;
    if (e && !s.includes(e)) falla(donde, `el «No lo sé» no acaba con la solución (${id})`, `${e} ⟵ ${s.slice(-160)}`);
  }
};
const unaBuena = (donde, it, buenas) => {
  const n = buenas.filter(Boolean).length;
  if (n !== 1) falla(donde, `${n} opciones buenas por el segundo camino`, JSON.stringify(it).slice(0, 300));
  else if (buenas.indexOf(true) !== it.correcta) falla(donde, 'la correcta no es la buena del segundo camino', JSON.stringify(it).slice(0, 300));
};
const distintas = (donde, claves) => { if (new Set(claves).size !== claves.length) falla(donde, 'dos opciones iguales', claves.join(' | ')); };
const mods = {};
for (const s of PRACTICAS) mods[s] = await import(`../../../practicas/${s}/logica.js`);

// --- 2e-pitagoras -----------------------------------------------------------------------------------------------------
function pitagoras(slug, decl) {
  const L = mods[slug];
  // Ej. 1: exactamente un trío cumple a² + b² = c² (se comprueba en centésimas enteras: los lados tienen una cifra decimal).
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`;
    const buenas = it.opciones.map(o => { const [a, b, c] = o.lados.map(fl).map(x => Math.round(x * 10)).sort((p, q) => p - q); return a * a + b * b === c * c; });
    unaBuena(d, it, buenas);
    distintas(d, it.opciones.map(o => o.lados.map(fl).sort((p, q) => p - q).join(',')));
    it.opciones.forEach((o, i) => { anotaRango('pit1 lado', Math.max(...o.lados.map(fl))); if (i !== it.correcta) { const e = L.error1(it, i); if (!e) falla(d, 'fallo sin error', i); nombreOk(L, d, e); } });
  });
  // Ej. 2-4: x por el segundo camino, redondeada a las décimas (o centésimas) si no es exacta.
  const comprobar = (d, it, exacto, valor, cifras, cuadrado, errorDe, cands, unidad, textos) => {
    const red = cifras === 2 ? r2(exacto) : r1(exacto);
    if (!cerca(fl(valor), Number.isInteger(Math.round(exacto * 1e6) / 1e6) ? Math.round(exacto) : red, 1e-9)) falla(d, 'resultado distinto del segundo camino', `${fl(valor)} ≠ ${exacto}`);
    if (!cerca(fl(cuadrado), exacto * exacto, 1e-9)) falla(d, 'x² distinto del segundo camino', `${fl(cuadrado)} ≠ ${exacto * exacto}`);
    const buenas = [txtN(fl(valor), 'es'), txtN(fl(valor), 'en'), `${txtN(fl(valor), 'es')} ${unidad}`, ...(Number.isInteger(fl(cuadrado)) ? [`√${fl(cuadrado)}`] : [])];
    for (const b of buenas) { const l = L.leerRespuesta(b, unidad); if (!l.ok || errorDe(it, l) !== null) falla(d, 'forma buena rechazada', `${b} (${JSON.stringify(l)})`); }
    // Exacta: la raíz es un decimal con las cifras pedidas (4,2 es exacta; con coma flotante sale 4.1999…).
    const esExacta = cerca(cifras === 2 ? r2(exacto) : r1(exacto), exacto, 1e-9);
    if (!esExacta) {
      const unid = String(Math.round(exacto));
      if (Math.round(exacto) !== fl(valor)) { const e = errorDe(it, L.leerRespuesta(unid, unidad)); if (e === null) falla(d, 'redondear a unidades aceptado', unid); }
      const trunc = Math.floor(exacto * (cifras === 2 ? 100 : 10) + 1e-9) / (cifras === 2 ? 100 : 10);
      if (!cerca(trunc, fl(valor))) { const e = errorDe(it, L.leerRespuesta(txtN(trunc, 'es'), unidad)); if (e !== 'truncar') falla(d, 'truncar no sale como truncar', `${trunc} → ${e}; x = ${exacto}; ${JSON.stringify(cands(it).map(c => [c.error, fl(c.valor)]))}`); }
    }
    for (const c of cands(it)) {
      const e = errorDe(it, L.leerRespuesta(txtN(fl(c.valor), 'es'), unidad));
      if (e === null) falla(d, 'un error con nombre se da por bueno', `${c.error} = ${fl(c.valor)}`);
      nombreOk(L, d, c.error);
    }
    finSolucion(d, textos, { es: txtN(fl(valor), 'es'), en: txtN(fl(valor), 'en') });
  };
  recorrer(slug, decl, 1, N, (it, textos) => {
    const [a, b, c] = [it.a, it.b, it.c].map(fl);
    const x = it.inc === 'c' ? Math.hypot(a, b) : Math.sqrt(c * c - (it.inc === 'a' ? b : a) ** 2);
    anotaRango(`pit2 ${it.unidad} mayor`, Math.max(...[a, b, c, x].filter(v => v !== null)));
    comprobar(`${slug} ej. 2`, it, x, it.calc.resultado.valor, 1, it.calc.cuadrado, L.error2, L.cands2, it.unidad, textos);
  });
  const F3 = {
    'diagonal-rectangulo': d => Math.hypot(d.base, d.altura), 'altura-rectangulo': d => Math.sqrt(d.diagonal ** 2 - d.base ** 2),
    'diagonal-cuadrado': d => d.lado * Math.SQRT2, 'altura-isosceles': d => Math.sqrt(d.lado ** 2 - (d.base / 2) ** 2),
    'lado-isosceles': d => Math.hypot(d.base / 2, d.altura), 'altura-equilatero': d => d.lado * Math.sqrt(3) / 2,
    'lado-rombo': d => Math.hypot(d.D / 2, d.d / 2), 'diagonal-rombo': d => 2 * Math.sqrt(d.lado ** 2 - (d.D / 2) ** 2),
    'apotema-hexagono': d => d.lado * Math.sqrt(3) / 2, 'altura-trapecio': d => Math.sqrt(d.lado ** 2 - ((d.B - d.b) / 2) ** 2),
  };
  recorrer(slug, decl, 2, N, (it, textos) => {
    const dd = Object.fromEntries(Object.entries(it.datos).map(([k, v]) => [k, fl(v)]));
    const x = F3[it.tipo](dd);
    anotaRango(`pit3 ${it.tipo} ${it.unidad} mayor dato`, Math.max(...Object.values(dd)));
    comprobar(`${slug} ej. 3 ${it.tipo}`, it, x, it.calc.resultado.valor, 1, it.calc.cuadrado, L.error3, L.cands3, it.unidad, textos);
    if (it.tipo === 'diagonal-rombo' && r1(x / 2) * 2 !== r1(x) && !cerca(r1(r1(x / 2) * 2), r1(x))) falla(`${slug} ej. 3`, 'rombo: redondear la mitad y doblar da otra cosa', x);
  });
  recorrer(slug, decl, 3, N, (it, textos) => {
    const ctx = L.contexto4(it), r = ctx.roles, v = k => fl(it.caso.datos[k].valor);
    const [p, q] = r.catetos;
    const x = it.caso.pregunta === r.c ? Math.hypot(v(p), v(q)) : Math.sqrt(v(r.c) ** 2 - v(it.caso.pregunta === p ? q : p) ** 2);
    for (const k of Object.keys(it.caso.datos)) anotaRango(`pit4 ${it.ctx} ${k}`, v(k));
    anotaRango(`pit4 ${it.ctx} resultado(${it.caso.pregunta})`, x);
    comprobar(`${slug} ej. 4 ${it.ctx}`, it, x, it.caso.resultado.valor, it.caso.cifras, it.caso.cuadrado, L.error4, L.cands4, it.unidad, textos);
  });
}

// --- 2e-areas ---------------------------------------------------------------------------------------------------------
function areas(slug, decl) {
  const L = mods[slug];
  const numerico = (d, it, valor, esperado, unidad, cuadrada, errorDe, cands, textos) => {
    if (!cerca(fl(valor), esperado, 1e-9)) falla(d, 'resultado distinto del segundo camino', `${fl(valor)} ≠ ${esperado}`);
    const u = unidad.replace('²', '');
    for (const b of [txtN(esperado, 'es'), txtN(esperado, 'en'), `${txtN(esperado, 'es')} ${unidad}`, ...(cuadrada ? [`${txtN(esperado, 'es')} ${u}2`, `${txtN(esperado, 'es')} ${u}^2`] : [])]) {
      const l = L.leerRespuesta(b, u, cuadrada);
      if (!l.ok || errorDe(it, l) !== null) falla(d, 'forma buena rechazada', b);
    }
    for (const c of cands(it)) { const e = errorDe(it, L.leerRespuesta(txtN(fl(c.valor), 'es'), u, cuadrada)); if (e === null) falla(d, 'un error con nombre se da por bueno', c.error); nombreOk(L, d, c.error); }
    finSolucion(d, textos, { es: txtN(esperado, 'es'), en: txtN(esperado, 'en') });
  };
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = it.d, area = { rectangulo: d.b * d.h, cuadrado: d.l * d.l, rombo: d.D * d.d / 2, romboide: d.b * d.h, trapecio: (d.B + d.b) * d.h / 2, triangulo: d.a * d.b / 2 }[it.forma];
    const per = { rectangulo: 2 * (d.b + d.h), cuadrado: 4 * d.l, rombo: 4 * d.l, romboide: 2 * (d.b + d.s), trapecio: d.B + d.b + 2 * d.s, triangulo: d.a + d.b + d.c }[it.forma];
    // Coherencia de la figura: rombo con lado de Pitágoras; trapecio isósceles; triángulo rectángulo; romboide con s > h.
    const ok = { rombo: () => cerca(d.l ** 2, (d.D / 2) ** 2 + (d.d / 2) ** 2), trapecio: () => cerca(d.s ** 2, ((d.B - d.b) / 2) ** 2 + d.h ** 2), triangulo: () => cerca(d.c ** 2, d.a ** 2 + d.b ** 2), romboide: () => d.s > d.h }[it.forma];
    if (ok && !ok()) falla(`${slug} ej. 1`, 'figura imposible', JSON.stringify(d));
    anotaRango(`are1 ${it.forma} ${it.unidad} mayor`, Math.max(...Object.values(d)));
    const esArea = it.pregunta === 'area';
    numerico(`${slug} ej. 1 ${it.forma} ${it.pregunta}`, it, L.resultado1(it), esArea ? area : per, L.unidadRespuesta1(it), esArea, L.error1, L.cands1, textos);
  });
  recorrer(slug, decl, 1, N, (it, textos) => {
    const l = fl(it.lado), a = fl(it.apotema), real = l / (2 * Math.tan(Math.PI / it.n));
    if (Math.abs(a - real) > 0.15 * real) falla(`${slug} ej. 2`, 'apotema que no es la del polígono', `${it.n} lados, lado ${l}, apotema ${a} (de verdad ${real.toFixed(2)})`);
    if (it.variante === 'B' && !cerca(fl(it.radio) ** 2, a ** 2 + (l / 2) ** 2)) falla(`${slug} ej. 2`, 'radio, apotema y medio lado no cumplen Pitágoras', JSON.stringify(it));
    anotaRango(`are2 ${it.variante} ${it.n} lado`, l);
    numerico(`${slug} ej. 2`, it, L.resultado2(it), it.n * l * a / 2, `${it.unidad}²`, true, L.error2, L.cands2, textos);
  });
  recorrer(slug, decl, 2, N, (it, textos) => {
    const r = fl(it.r), R = fl(it.R), g = it.g, pi = 3.14;
    const v = { area: pi * r * r, longitud: 2 * pi * r, arco: 2 * pi * r * g / 360, sector: pi * r * r * g / 360, 'perimetro-sector': 2 * pi * r * g / 360 + 2 * r, corona: pi * (R * R - r * r) }[it.tipo];
    const cuad = ['area', 'sector', 'corona'].includes(it.tipo);
    anotaRango(`are3 ${it.tipo} radio`, r);
    numerico(`${slug} ej. 3 ${it.tipo}`, it, L.resultado3(it), r2(v), cuad ? `${it.unidad}²` : it.unidad, cuad, L.error3, L.cands3, textos);
    if (!cerca(r2(v), v, 1e-9)) falla(`${slug} ej. 3`, 'resultado con más de dos decimales', v);
  });
  recorrer(slug, decl, 3, N, (it, textos) => {
    const res = fl(L.resultado4(it)), cuad = it.caso.pregunta === 'area';
    for (const [k, x] of Object.entries(it.caso.datos)) anotaRango(`are4 ${it.ctx} ${k}`, fl(x.valor));
    anotaRango(`are4 ${it.ctx} ${it.caso.pregunta}`, res);
    numerico(`${slug} ej. 4 ${it.ctx}`, it, L.resultado4(it), res, cuad ? `${it.unidad}²` : it.unidad, cuad, L.error4, L.cands4, textos);
  });
}

// --- 2e-semejanza -----------------------------------------------------------------------------------------------------
function semejanza(slug, decl) {
  const L = mods[slug];
  const numerico = (d, it, esperado, unidad, cuadrada, errorDe, cands, textos, valor) => {
    if (!cerca(fl(valor), esperado, 1e-9)) falla(d, 'resultado distinto del segundo camino', `${fl(valor)} ≠ ${esperado}`);
    const u = unidad ? unidad.replace('²', '') : null;
    const exactoDec = cerca(r2(esperado), esperado);
    const formas = exactoDec ? [txtN(esperado, 'es'), txtN(esperado, 'en'), ...(unidad ? [`${txtN(esperado, 'es')} ${unidad}`] : [])] : [];
    if (!unidad) { const f = fl(valor), den = [1, 2, 3, 4, 5, 6, 8, 9, 10, 16, 25].find(q => cerca(Math.round(f * q), f * q)); if (den) formas.push(`${Math.round(f * den)}/${den}`, `${Math.round(f * den * 2)}/${den * 2}`); }
    for (const b of formas) { const l = L.leerRespuesta(b, u, cuadrada); if (!l.ok || errorDe(it, l) !== null) falla(d, 'forma buena rechazada', b); }
    for (const c of cands(it)) { const e = errorDe(it, L.leerRespuesta(txtN(fl(c.valor), 'es').replace(/(\d)\.(\d{3})$/, '$1.$2'), u, cuadrada)); if (e === null && !cerca(fl(c.valor), esperado)) falla(d, 'un error con nombre se da por bueno', c.error); if (cerca(fl(c.valor), esperado)) falla(d, 'un error con nombre vale lo mismo que la buena', c.error); nombreOk(L, d, c.error); }
  };
  recorrer(slug, decl, 0, N, (it, textos) => {
    const o = fl(L.ladosOrig(it)[it.j]), c = o * fl(it.k);
    numerico(`${slug} ej. 1`, it, it.sentido === 'copia' ? c / o : o / c, null, false, L.error1, L.cands1, textos, L.resultado1(it));
  });
  recorrer(slug, decl, 1, N, (it, textos) => {
    const Lo = L.ladosOrig(it).map(fl), k = fl(it.k);
    const esperado = it.donde === 'copia' ? Lo[it.j] * k : Lo[it.j];
    anotaRango('sem2 lado copia', Math.max(...Lo) * k);
    numerico(`${slug} ej. 2`, it, esperado, it.unidad, false, L.error2, L.cands2, textos, L.resultado2(it));
  });
  recorrer(slug, decl, 2, N, (it, textos) => {
    let esperado;
    if (it.variante === 'rectas') {
      const v = L.vals3(it).map(fl);
      if (!cerca(v[0] / v[1], v[2] / v[3])) falla(`${slug} ej. 3`, 'rectas: los tramos no son proporcionales', v);
      esperado = v[it.x];
    } else {
      const g = it.p + it.t;
      if (!cerca(it.B / it.b, g / it.p)) falla(`${slug} ej. 3`, 'Tales: BC/B′C′ ≠ AB/AB′', JSON.stringify(it));
      esperado = it.variante === 'peq' ? it.B * it.p / g : it.b * g / it.p;
    }
    numerico(`${slug} ej. 3 ${it.variante}`, it, esperado, it.unidad, false, L.error3, L.cands3, textos, L.resultado3(it));
  });
  recorrer(slug, decl, 3, N, (it, textos) => {
    const res = fl(L.resultado4(it));
    for (const [k, x] of Object.entries(it.caso.datos)) anotaRango(`sem4 ${it.ctx} ${k}`, fl(x.valor));
    anotaRango(`sem4 ${it.ctx} ${it.caso.pregunta}`, res);
    if (it.caso.escala) anotaRango(`sem4 ${it.ctx} escala`, it.caso.escala);
    numerico(`${slug} ej. 4 ${it.ctx}`, it, res, it.unidad, false, L.error4, L.cands4, textos, L.resultado4(it));
  });
  recorrer(slug, decl, 4, N, (it, textos) => {
    const k = it.k ? fl(it.k) : null;
    const esperado = { 'razon-perimetros': k, 'razon-areas': k * k, perimetro: fl(it.valor) * k, area: fl(it.valor) * k * k }[it.tipo] ?? (() => { const { l1, l2 } = it.caso.datos, e = it.caso.escala; return fl(l1.valor) * fl(l2.valor) * e * e / 10000; })();
    const u = L.unidadRespuesta5(it);
    numerico(`${slug} ej. 5 ${it.tipo}`, it, esperado, u || null, u.endsWith('²'), L.error5, L.cands5, textos, L.resultado5(it));
  });
}

// --- 2e-angulos-y-triangulos ---------------------------------------------------------------------------------------------
function angulos(slug, decl) {
  const L = mods[slug];
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`, esp = it.tipo === 'suma' ? 180 * (it.n - 2) : 180 * (it.n - 2) / it.n;
    if (!cerca(L.solucion1(it), esp)) falla(d, 'resultado distinto', esp);
    for (const s of [String(esp), `${esp}°`, `${esp} grados`, `${esp} degrees`]) if (L.error1(it, L.leerGrados(s)) !== null) falla(d, 'forma buena rechazada', s);
    for (const c of L.cands1(it)) { if (L.error1(it, c.valor) === null) falla(d, 'error aceptado', c.error); nombreOk(L, d, c.error); }
    finSolucion(d, textos, String(esp));
  });
  const forma = l => { const [a, b, c] = [...l].sort((p, q) => p - q); return a + b > c; };
  recorrer(slug, decl, 1, N, it => {
    const d = `${slug} ej. 2`;
    unaBuena(d, it, it.opciones.map(o => (it.modo === 'forma' ? forma(o.lados) : !forma(o.lados))));
    distintas(d, it.opciones.map(o => [...o.lados].sort((p, q) => p - q).join(',')));
    it.opciones.forEach((o, i) => { anotaRango('ang2 lado', Math.max(...o.lados)); if (i !== it.correcta) nombreOk(L, d, L.error2(it, i)); });
  });
  const ordenado = t => [...t].sort((p, q) => p - q).join(',');
  recorrer(slug, decl, 2, N, it => {
    const d = `${slug} ej. 3 ${it.modo}`;
    if (it.modo === 'datos') {
      // Segundo camino: determinan LLL (si existe), LAL, y un lado con dos ángulos (suma < 180); nada más.
      const det = o => ({ LLL: () => forma(o.v), LAL: () => o.v[2] > 0 && o.v[2] < 180, LA2: () => o.v[1] + o.v[2] < 180 }[o.tipo]?.() ?? false);
      unaBuena(d, it, it.opciones.map(det));
      it.opciones.forEach(o => { if (o.tipo === 'AAA' && o.v.reduce((s, x) => s + x) !== 180) falla(d, 'AAA que no suma 180', o.v); if (o.tipo === 'LLA2') { const [a, b, A] = o.v; const h = b * Math.sin(A * Math.PI / 180); if (!(h < a && a < b)) falla(d, 'LLA que no es el caso de dos triángulos', o.v); } });
    } else {
      unaBuena(d, it, it.opciones.map(o => ordenado(o.t1) === ordenado(o.t2)));
      it.opciones.forEach(o => { if (!forma(o.t1) || !forma(o.t2)) falla(d, 'pareja con un triángulo imposible', JSON.stringify(o)); });
    }
    it.opciones.forEach((o, i) => { if (i !== it.correcta) { const e = L.error3(it, i); if (!e) falla(d, 'fallo sin error', i); nombreOk(L, d, e); } });
  });
}

// --- 2e-medir-y-localizar ------------------------------------------------------------------------------------------------
function medir(slug, decl) {
  const L = mods[slug];
  const EXP = { long: { km: 3, hm: 2, dam: 1, m: 0, dm: -1, cm: -2, mm: -3 }, sup: { 'km²': 6, ha: 4, 'hm²': 4, a: 2, 'dam²': 2, 'm²': 0, 'dm²': -2, 'cm²': -4, 'mm²': -6 } };
  recorrer(slug, decl, 0, N, (it, textos) => {
    const d = `${slug} ej. 1`, v = it.m * 10 ** -it.s, esp = v * 10 ** (EXP[it.mag][it.de] - EXP[it.mag][it.a]);
    if (!cerca(Number(L.solucion1(it)), esp)) falla(d, 'conversión distinta', `${it.m}e-${it.s} ${it.de} → ${it.a}: ${L.solucion1(it)} ≠ ${esp}`);
    anotaRango(`med1 ${it.ctx} ${it.de}`, v);
    const s = Number(L.solucion1(it));
    for (const b of [txtN(s, 'es'), txtN(s, 'en'), txtN(s, 'es').replace(/^(\d+)(\d{3})(?=,|$)/, '$1 $2')]) if (L.error1(it, L.leerValor(b)) !== null) falla(d, 'forma buena rechazada', b);
    for (const c of L.cands1(it)) { if (L.error1(it, L.leerValor(txtN(Number(c.valor), 'es'))) === null) falla(d, 'error aceptado', c.error); nombreOk(L, d, c.error); }
    const ss = txtN(s, 'es'), miles = ss.replace(/^(\d+)(\d{3})(?=,|$)/, '$1 $2');
    if (!Object.values(textos).some(t => t.explicacion.includes(ss) || t.explicacion.includes(miles) || t.explicacion.includes(txtN(s, 'en')) || t.explicacion.includes(txtN(s, 'en').replace(/^(\d+)(\d{3})(?=\.|$)/, '$1 $2')))) falla(d, 'el «No lo sé» no da la solución', ss);
  });
  recorrer(slug, decl, 1, N, it => {
    const d = `${slug} ej. 2 ${it.modo}`;
    const buenas = it.opciones.map((o, i) => (it.modo === 'magnitud' ? o.mag === it.mag : o.error === null));
    unaBuena(d, it, buenas);
    distintas(d, it.opciones.map(o => o.es ?? o.mag));
    it.opciones.forEach((o, i) => { if (i !== it.correcta) nombreOk(L, d, L.error2(it, i)); });
  });
  recorrer(slug, decl, 2, N, it => {
    const d = `${slug} ej. 3`, q = L.cantidad3(it.q);
    const f1 = q.f(1), fk = q.f(it.k), grado = Math.round(Math.log(fk / f1) / Math.log(it.k));
    unaBuena(d, it, it.opciones.map(o => o.deg === grado));
    it.opciones.forEach((o, i) => { if (i !== it.correcta) nombreOk(L, d, L.error3(it, i)); });
  });
  recorrer(slug, decl, 3, N, it => {
    const d = `${slug} ej. 4 ${it.modo}`;
    // Segundo camino: la buena tiene tantos decimales como el instrumento (o como el dato, en el cálculo) y es la lectura o su redondeo.
    const decs = s => (String(s).split('.')[1] ?? '').length;
    if (it.modo === 'instrumento') {
      const c = L.instrumento4(it), lectura = it.m * 10 ** -c.dec;
      anotaRango(`med4 ${it.ctx} (${it.u})`, lectura);
      unaBuena(d, it, it.opciones.map(o => decs(o.valor) === c.dec && cerca(Number(o.valor), lectura)));
    } else {
      const dd = it.dm / 10, l = 3.14 * dd;
      anotaRango('med4 calculo diametro', dd);
      unaBuena(d, it, it.opciones.map(o => decs(o.valor) === 1 && cerca(Number(o.valor), r1(l))));
    }
    distintas(d, it.opciones.map(o => o.valor));
    it.opciones.forEach((o, i) => { if (i !== it.correcta) nombreOk(L, d, L.error4(it, i)); });
  });
  const COL = 'ABCDEF';
  recorrer(slug, decl, 4, N, it => {
    const d = `${slug} ej. 5 ${it.modo}`;
    if (it.modo.startsWith('tocar')) {
      const o = it.objetivo, nombre = `${COL[o.col]}${o.fila}`;
      if (L.casillaCorrecta(it) !== nombre) falla(d, 'casilla distinta', `${L.casillaCorrecta(it)} ≠ ${nombre}`);
      if (L.error5Tocar(it, nombre) !== null) falla(d, 'la casilla buena se rechaza', nombre);
      if (o.col >= it.columnas || o.fila < 1 || o.fila > it.filas) falla(d, 'objetivo fuera del plano', nombre);
      for (let c = 0; c < it.columnas; c++) for (let f = 1; f <= it.filas; f++) if ((c !== o.col || f !== o.fila) && L.error5Tocar(it, `${COL[c]}${f}`) === null) falla(d, 'otra casilla se da por buena', `${COL[c]}${f}`);
    } else {
      // La fila 1 está arriba (al norte): ir al sur suma filas.
      const A = it.lugares[it.desde], B = it.lugares[it.hasta];
      const llega = r => { let { col, fila } = A; for (const p of r) { col += p.dir === 'este' ? p.casillas : p.dir === 'oeste' ? -p.casillas : 0; fila += p.dir === 'sur' ? p.casillas : p.dir === 'norte' ? -p.casillas : 0; } return col === B.col && fila === B.fila; };
      unaBuena(d, it, it.opciones.map(o => llega(o.r)));
      distintas(d, it.opciones.map(o => JSON.stringify(o.r)));
      it.opciones.forEach((o, i) => { if (i !== it.correcta) nombreOk(L, d, L.error5(it, i)); });
    }
  });
}

// --- 2e-movimientos ---------------------------------------------------------------------------------------------------------
function movimientos(slug, decl) {
  const L = mods[slug];
  const ap = (m, [x, y]) => (m.tipo === 'traslacion' ? [x + m.vector[0], y + m.vector[1]] : m.tipo === 'simetria' ? (m.eje === 'x' ? [x, -y] : m.eje === 'y' ? [-x, y] : [-x, -y])
    : m.angulo === 180 ? [-x, -y] : (() => { const s = m.sentido === 'antihorario' ? 1 : -1; return [Math.round(-s * y), Math.round(s * x)]; })()).map(v => v + 0);
  for (let e = 0; e < 3; e++) {
    recorrer(slug, decl, e, N, (it, textos) => {
      const d = `${slug} ej. ${e + 1} ${it.variante}`;
      const pts = it.vertices ?? [it.punto];
      const esp = pts.map(p => ap(it.mov, p));
      const sol = pts.map(p => L.imagenDe(it.mov, p));
      if (JSON.stringify(esp) !== JSON.stringify(sol)) falla(d, 'imagen distinta', `${JSON.stringify(esp)} ≠ ${JSON.stringify(sol)}`);
      [...pts, ...esp].forEach(p => p.forEach(c => { anotaRango(`mov${e + 1} coordenada`, c); if (Math.abs(c) > 6) falla(d, 'punto fuera del plano', JSON.stringify(p)); }));
      const [x, y] = esp[0];
      for (const s of [`(${x}, ${y})`, `(${x},${y})`, `${x}, ${y}`, `(${x}; ${y})`]) { const p = L.leerPunto(s); if (!p.ok || p.punto[0] !== x || p.punto[1] !== y) falla(d, 'punto mal leído', s); }
      finSolucion(d, textos, `(${String(x).replace('-', '−')}, ${String(y).replace('-', '−')})`);
    });
  }
  recorrer(slug, decl, 3, N, it => {
    const d = `${slug} ej. 4`;
    const conj = ps => ps.map(p => p.join(',')).sort().join(' ');
    const objetivo = conj(it.imagen);
    const buenas = it.opciones.map(o => conj(it.original.map(p => ap(L.movimientoDeClave(o.clave), p))) === objetivo);
    unaBuena(d, it, buenas);
    distintas(d, it.opciones.map(o => o.clave));
    it.opciones.forEach((o, i) => { if (i !== it.correcta) nombreOk(L, d, L.error4(it, i)); });
  });
  recorrer(slug, decl, 4, N, (it, textos) => {
    const d = `${slug} ej. 5`, f = it.figura;
    if (f.regular && (f.ejes !== f.regular || f.orden !== f.regular)) falla(d, 'polígono regular con ejes u orden mal', JSON.stringify(f));
    const esp = it.pregunta === 'ejes' ? f.ejes : f.orden;
    if (L.solucion5(it) !== esp) falla(d, 'solución distinta', `${L.solucion5(it)} ≠ ${esp}`);
    anotaRango(`mov5 ${f.id} ejes/orden`, f.ejes * 100 + f.orden);
    for (const c of L.cands5(it)) { if (c.valor === esp) falla(d, 'error que vale lo mismo', c.error); nombreOk(L, d, c.error); }
  });
}

// --- 2e-leelo-geo y 2e-errores-geo ---------------------------------------------------------------------------------------------
function opcionesTest(slug, decl, n, extra = () => {}) {
  const L = mods[slug];
  for (let e = 0; e < n; e++) {
    recorrer(slug, decl, e, N, (it, textos, rng, k) => {
      const d = `${slug} ej. ${e + 1} ${it.plantilla ?? it.orig?.tipo ?? it.orig?.forma ?? ''}`;
      const ops = it.opciones;
      const buenas = ops.map(o => (o.correcta ?? o.error === null));
      if (buenas.filter(Boolean).length !== 1) falla(d, 'no hay exactamente una opción correcta', JSON.stringify(it).slice(0, 300));
      distintas(d, ops.map(o => o.texto ?? o.id ?? JSON.stringify(o.valor)));
      ops.forEach(o => { if (!(o.correcta ?? o.error === null)) nombreOk(L, d, o.error); });
      extra(it, textos, d, e);
    }, { mezcla: slug === '2e-leelo-geo' });
  }
}

const SLUGS = { '2e-pitagoras': pitagoras, '2e-areas': areas, '2e-semejanza': semejanza, '2e-angulos-y-triangulos': angulos, '2e-medir-y-localizar': medir, '2e-movimientos': movimientos };
for (const slug of PRACTICAS) {
  if (solo && slug !== solo) continue;
  const t0 = Date.now();
  const decl = await declaracion(slug);
  if (SLUGS[slug]) SLUGS[slug](slug, decl);
  else if (slug === '2e-leelo-geo') {
    opcionesTest(slug, decl, decl.ejercicios.length, (it, textos, d) => {
      for (const t of Object.values(textos)) if (/\b1 (units|unidades|casillas|squares)\b/.test(t.enunciado + plano(JSON.stringify(it.opciones)))) falla(d, '«1 units» / «1 unidades»', t.enunciado.slice(0, 200));
      for (const o of it.opciones) if (/\b1 (units|unidades|casillas|squares)\b/.test(o.texto)) falla(d, '«1 units» en una opción', o.texto);
    });
  } else {
    // Caza el error: la opción buena es el resultado de la práctica de origen, por el segundo camino.
    opcionesTest(slug, decl, decl.ejercicios.length, (it, textos, d, e) => {
      const buena = it.opciones[it.correcta];
      const o = it.orig;
      let esp = null;
      if (e === 0) { const [a, b, c] = [o.a, o.b, o.c].map(fl); const x = o.inc === 'c' ? Math.hypot(a, b) : Math.sqrt(c * c - (o.inc === 'a' ? b : a) ** 2); esp = Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : r1(x); }
      if (e === 1) { const q = o.d; esp = o.pregunta === 'area' ? { rectangulo: q.b * q.h, cuadrado: q.l * q.l, rombo: q.D * q.d / 2, romboide: q.b * q.h, trapecio: (q.B + q.b) * q.h / 2, triangulo: q.a * q.b / 2 }[o.forma] : { rectangulo: 2 * (q.b + q.h), cuadrado: 4 * q.l, rombo: 4 * q.l, romboide: 2 * (q.b + q.s), trapecio: q.B + q.b + 2 * q.s, triangulo: q.a + q.b + q.c }[o.forma]; }
      if (e === 2) { const r = fl(o.r), R = fl(o.R), g = o.g, pi = 3.14; esp = r2({ area: pi * r * r, longitud: 2 * pi * r, arco: 2 * pi * r * g / 360, sector: pi * r * r * g / 360, 'perimetro-sector': 2 * pi * r * g / 360 + 2 * r, corona: pi * (R * R - r * r) }[o.tipo]); }
      if (e === 3) { const S = mods['2e-semejanza']; esp = fl(o.ej === 2 ? S.resultado2(o) : S.resultado5(o)); }
      if (esp !== null && buena && !cerca(fl(buena.valor), esp)) falla(d, 'la opción buena no es el resultado', `${fl(buena.valor)} ≠ ${esp}`);
      it.opciones.forEach((op, i) => { if (i !== it.correcta && esp !== null && cerca(fl(op.valor), esp)) falla(d, 'un distractor vale lo mismo que la buena', op.error); });
    });
  }
  console.log(`${slug}: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
console.log('\nRANGOS (para el realismo)');
for (const [k, [a, b]] of [...rangos.entries()].sort()) console.log(`  ${k}: ${a} … ${b}`);
process.exitCode = informe() ? 1 : 0;
