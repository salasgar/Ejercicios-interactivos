// «Repaso de todo», banco de la unidad 8 (Geometría): por fuerza bruta (1200 semillas por plantilla), que la
// respuesta buena es la buena y que CADA falsa es falsa, por valor y por unidad. Todo se recalcula aquí desde lo que
// ve el alumno (el enunciado, la cuenta, los rótulos y el propio dibujo SVG), sin usar las funciones del banco.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS, SITUACIONES } from '../practicas/repaso/banco/u8.js';

const N = 1200;
const IDIOMAS = ['es', 'en'];
const p = (t, i = 'es') => plano(enIdioma(t, i));
const nums = t => [...t.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => Number(m[0].replace(',', '.')));
const limpio = t => t.replace(/\s+(?=\d{3})/g, '');   // \s incluye los espacios finos y duros
/** Una medida como clave «valor|unidad» («12 cm²» → 12|cm²): se compara por valor y por dimensión. */
const medida = t => { const m = /^(\d+)\s(cm|m)(²?)$/.exec(t); assert.ok(m, `medida «${t}»`); return `${Number(m[1])}|${m[2]}${m[3]}`; };
const cerca = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Recorre N ítems de la plantilla y pasa cada uno, en cada idioma, a `ver`. */
function recorrer(id, ver) {
  const plantilla = PREGUNTAS.find(q => q.id === id);
  assert.ok(plantilla, id);
  for (let k = 0; k < N; k++) {
    const item = plantilla.generar(crearRng(8000 + k));
    for (const i of IDIOMAS) {
      const buena = item.opciones && p(item.opciones.find(o => o.correcta).texto, i);
      const malas = item.opciones && item.opciones.filter(o => !o.correcta).map(o => p(o.texto, i));
      ver({ item, i, e: p(item.enunciado, i), buena, malas, svg: item.figura && enIdioma(item.figura, i), donde: `${id}: ${p(item.enunciado, i)} → ${buena ?? item.respuesta} / ${malas ?? ''}` });
    }
  }
}
/** La buena vale `valor`; ninguna falsa vale lo mismo, ni dos falsas entre sí. */
function porValor(d, valor, leer, iguales = (a, b) => a === b) {
  assert.ok(iguales(leer(d.buena), valor), `la buena no vale ${valor}: ${d.donde}`);
  d.malas.forEach((m, k) => {
    assert.ok(!iguales(leer(m), valor), `la falsa «${m}» es buena: ${d.donde}`);
    d.malas.slice(k + 1).forEach(o => assert.ok(!iguales(leer(m), leer(o)), `dos falsas valen lo mismo: ${d.donde}`));
  });
}
const alt = svg => /aria-label="([^"]*)"/.exec(svg)[1];
/** Los trazos rectos del dibujo, con sus puntos y sus atributos. */
const trazos = svg => [...svg.matchAll(/<path d="([^"]+)"([^>]*)>/g)].map(m => ({
  pts: [...m[1].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(q => [Number(q[1]), Number(q[2])]), cerrado: m[1].endsWith('Z'), at: m[2],
}));
const rotulos = svg => [...svg.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)"[^>]*>([^<]+)</g)].map(m => ({ x: Number(m[1]), y: Number(m[2]), t: m[3] }));

test('U8: todas las plantillas del banco tienen aquí su prueba', () => {
  assert.deepEqual(PREGUNTAS.map(q => q.id).sort(), [
    'u8-angulo-triangulo', 'u8-angulos-relacionados', 'u8-area-triangulo', 'u8-cuadrilateros', 'u8-ejes-simetria', 'u8-elementos-circunferencia', 'u8-longitud-circunferencia',
    'u8-movimientos', 'u8-perimetro-o-area', 'u8-pitagoras-cuenta', 'u8-pitagoras-terna', 'u8-poligonos', 'u8-triangulos', 'u8-unidades-superficie']);
});

test('u8-angulo-triangulo: los tres suman 180° y son creíbles', () => recorrer('u8-angulo-triangulo', ({ item, e, donde }) => {
  const dados = nums(e);
  if (/rectángulo|right-angled/.test(e)) dados.push(90);
  assert.equal(dados.length, 2, donde);
  assert.equal(dados[0] + dados[1] + item.respuesta, 180, donde);
  assert.ok([...dados, item.respuesta].every(g => g >= 20 && g <= 130), donde);
}));

test('u8-angulos-relacionados: complementario, suplementario, opuesto y contiguo', () => recorrer('u8-angulos-relacionados', d => {
  const [a] = nums(d.e);
  let bien;
  if (/complementar/.test(d.e)) bien = 90 - a;
  else if (/suplementari|supplementary/.test(d.e)) bien = 180 - a;
  else {
    // Desde el dibujo (las rectas se cortan en el origen): el x está enfrente (180°) o al lado (90°) del rótulo con los grados.
    const rot = rotulos(d.svg), g = rot.find(r => r.t === `${a}°`), x = rot.find(r => r.t === 'x');
    const entre = Math.abs(((Math.atan2(g.y, g.x) - Math.atan2(x.y, x.x)) * 180) / Math.PI);
    const angulo = Math.min(entre, 360 - entre);
    assert.ok(cerca(angulo, 180, 3) || cerca(angulo, 90, 3), `${angulo}: ${d.donde}`);
    bien = angulo > 135 ? a : 180 - a;
  }
  porValor(d, bien, t => Number(/^(\d+)°$/.exec(t)[1]));
}));

const BORDE = { valla: true, cinta: true, campo: true, luces: true, cesped: false, moqueta: false, lona: false, pared: false };
const RECONOCE = [['valla', /una valla|a fence/], ['cinta', /una cinta|a ribbon/], ['campo', /campo de fútbol|football pitch/], ['luces', /tira de luces/],
  ['cesped', /césped/], ['moqueta', /moqueta/], ['lona', /lona/], ['pared', /una pared|a whole wall/]];
test('u8-perimetro-o-area: el perímetro si es el borde, el área si es lo de dentro, con su unidad', () => {
  const vistos = new Set();
  recorrer('u8-perimetro-o-area', d => {
    const id = RECONOCE.find(([, r]) => r.test(d.e))[0], borde = BORDE[id], n = nums(d.e);
    vistos.add(`${id}${n.length > 0}`);
    if (!n.length) return porValor(d, borde ? 'P1' : 'A2', t => `${/perímetro|perimeter/i.test(t) ? 'P' : 'A'}${/cuadrados|square/.test(t) ? '2' : '1'}`);
    const [b, h] = n;
    assert.notEqual(2 * (b + h), b * h, d.donde);
    return porValor(d, borde ? `${2 * (b + h)}|m` : `${b * h}|m²`, medida);
  });
  assert.equal(vistos.size, 16);
});

test('u8-perimetro-o-area: medidas creíbles en cada situación', () => {
  const cotas = { valla: [10, 200], cinta: [1, 4], campo: [45, 120], luces: [2, 12], cesped: [10, 200], moqueta: [2, 8], lona: [3, 12], pared: [2.2, 8] };
  assert.deepEqual(SITUACIONES.map(s => s.id).sort(), Object.keys(cotas).sort());
  for (const s of SITUACIONES) {
    assert.equal(s.borde, BORDE[s.id]);
    for (const [b, h] of s.medidas) {
      const [min, max] = cotas[s.id];
      assert.ok(b > h && h >= min && b <= max, `${s.id}: ${b} por ${h}`);
      if (s.id === 'campo') assert.ok(b >= 90 && h <= 90);
      if (s.id === 'pared') assert.equal(h, 3);   // la altura de la pared
    }
  }
});

test('u8-area-triangulo: la mitad de base por altura, en unidades cuadradas', () => recorrer('u8-area-triangulo', d => {
  const [b, h] = nums(d.e), u = /\scm\s/.test(d.e) ? 'cm' : 'm';
  assert.ok(Number.isInteger((b * h) / 2), d.donde);
  porValor(d, `${(b * h) / 2}|${u}²`, medida);
}));

test('u8-unidades-superficie: las dos superficies son iguales solo con la buena', () => recorrer('u8-unidades-superficie', d => {
  const EN_CM2 = { 'cm²': 1, 'dm²': 100, 'm²': 10000 };
  const m = /^(\d+) (\S+) = □ (\S+)$/.exec(limpio(p(d.item.cuenta, d.i)));
  assert.ok(m, d.donde);
  porValor(d, Number(m[1]) * EN_CM2[m[2]], t => Number(limpio(t)) * EN_CM2[m[3]]);
}));

/** El valor de una cuenta corta con +, −, · y ^. */
const calcula = t => { assert.match(t, /^[\d.,+−·^ ]+$/); return Function(`return ${t.replace(/,/g, '.').replace(/−/g, '-').replace(/·/g, '*').replace(/\^/g, '**')}`)(); };

test('u8-pitagoras-cuenta: x² desde los rótulos del dibujo, que es un triángulo rectángulo', () => recorrer('u8-pitagoras-cuenta', d => {
  const m = (d.i === 'es' ? /ángulo recto llevan (.+?) y (.+?); el lado opuesto al ángulo recto, (.+?)\./ : /labelled (.+?) and (.+?); the side opposite the right angle, (.+?)\./).exec(alt(d.svg));
  assert.ok(m, alt(d.svg));
  const [a, b, c] = m.slice(1).map(t => (t === 'x' ? 'x' : parseInt(t, 10)));
  const x2 = c === 'x' ? a * a + b * b : c * c - (a === 'x' ? b * b : a * a);
  assert.ok(Number.isInteger(Math.sqrt(x2)), d.donde);
  // Con 3 y 4, dos falsas valen lo mismo (4² − 3² = 3 + 4): son dos errores distintos y ninguna vale x².
  assert.equal(calcula(d.buena), x2, d.donde);
  d.malas.forEach(m => assert.notEqual(calcula(m), x2, `la falsa «${m}» es buena: ${d.donde}`));
  const t = trazos(d.svg).find(q => q.cerrado && q.pts.length === 3).pts;
  const l = [dist(t[0], t[1]), dist(t[1], t[2]), dist(t[2], t[0])].sort((r, s) => r - s);
  assert.ok(cerca(Math.hypot(l[0], l[1]) / l[2], 1, 1e-3), d.donde);
}));

test('u8-pitagoras-terna: cumple a² + b² = c²', () => recorrer('u8-pitagoras-terna', ({ item, e, donde }) => {
  const [x, y] = nums(e), r = item.respuesta;
  if (/mide la hipotenusa\?|is the hypotenuse\?/.test(e)) assert.equal(x * x + y * y, r * r, donde);
  else assert.equal(y * y + r * r, x * x, donde);
}));

test('u8-longitud-circunferencia: π por el diámetro', () => recorrer('u8-longitud-circunferencia', d => {
  const n = nums(d.e).find(v => v !== 3.14);
  porValor(d, 3.14 * (/diámetro|diameter/.test(d.e) ? n : 2 * n), calcula, cerca);
}));

test('u8-elementos-circunferencia: por el dibujo, por la definición y por la medida', () => {
  const ID = { Radio: 'radio', Radius: 'radio', Diámetro: 'diametro', Diameter: 'diametro', Cuerda: 'cuerda', Chord: 'cuerda', Arco: 'arco', Arc: 'arco', Centro: 'centro', Centre: 'centro' };
  const vistos = new Set();
  recorrer('u8-elementos-circunferencia', d => {
    const n = nums(d.e);
    if (n.length) return porValor(d, `${/mide su diámetro|its diameter/.test(d.e) ? 2 * n[0] : n[0] / 2}|${/\scm/.test(d.e) ? 'cm' : 'm'}`, medida);
    let bien;
    if (d.svg) {
      const c = /<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"/.exec(d.svg).slice(1).map(Number);
      const r = trazos(d.svg).find(q => /#1d4ed8/.test(q.at)).pts;
      const enBorde = q => cerca(dist(q, c), c[2], 0.1), enCentro = q => dist(q, c) < 0.1;
      const [P, Q] = [r[0], r.at(-1)], medio = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      if (r.length > 2) { assert.ok(r.every(enBorde), d.donde); bien = 'arco'; }
      else if (enCentro(P) || enCentro(Q)) { assert.ok(enBorde(P) || enBorde(Q), d.donde); bien = 'radio'; }
      else {
        assert.ok(enBorde(P) && enBorde(Q), d.donde);
        bien = enCentro(medio) ? 'diametro' : 'cuerda';
        if (bien === 'cuerda') assert.ok(dist(medio, c) > 0.4 * c[2], `la cuerda parece un diámetro: ${d.donde}`);
      }
      vistos.add(bien);
    } else if (/trozo|piece/.test(d.e)) bien = 'arco';
    else if (/sin pasar|does not go/.test(d.e)) bien = 'cuerda';
    else if (/pasando por el centro|through the centre/.test(d.e)) bien = 'diametro';
    else { assert.match(d.e, /del centro a un punto|from the centre to a point/); bien = 'radio'; }
    if (bien === 'diametro') assert.ok(!d.malas.some(m => ID[m] === 'cuerda'), `un diámetro también es una cuerda: ${d.donde}`);
    return porValor(d, bien, t => { assert.ok(ID[t], t); return ID[t]; });
  });
  assert.equal(vistos.size, 4);
});

test('u8-poligonos: el número de lados, vértices o ángulos', () => {
  const LADOS = { pentágono: 5, pentagon: 5, hexágono: 6, hexagon: 6, heptágono: 7, heptagon: 7, octógono: 8, octagon: 8, eneágono: 9, nonagon: 9, decágono: 10, decagon: 10 };
  recorrer('u8-poligonos', ({ item, e, donde }) => assert.equal(item.respuesta, LADOS[Object.keys(LADOS).find(k => e.includes(k))], donde));
});

test('u8-triangulos: por los lados o por los ángulos; el triángulo existe', () => {
  const ID = { Equilátero: 'eq', Equilateral: 'eq', Isósceles: 'is', Isosceles: 'is', Escaleno: 'es', Scalene: 'es', Acutángulo: 'ac', 'Acute-angled': 'ac', Rectángulo: 're', 'Right-angled': 're', Obtusángulo: 'ob', 'Obtuse-angled': 'ob' };
  recorrer('u8-triangulos', d => {
    const [a, b, c] = nums(d.e).sort((x, y) => x - y);
    let valen;   // el primero, el que se pide; todos los que serían verdad de ese triángulo
    if (/°/.test(d.e)) {
      assert.equal(a + b + c, 180, d.donde);
      assert.ok(c === 90 || Math.abs(c - 90) >= 5, d.donde);
      valen = [c < 90 ? 'ac' : c === 90 ? 're' : 'ob'];
    } else {
      assert.ok(a + b > c, d.donde);
      const s = c * c - a * a - b * b;
      valen = [a === c ? 'eq' : a === b || b === c ? 'is' : 'es', s < 0 ? 'ac' : s === 0 ? 're' : 'ob'];
    }
    assert.equal(ID[d.buena], valen[0], d.donde);
    assert.ok(d.malas.every(m => ID[m] && !valen.includes(ID[m])), d.donde);
    // Un equilátero nunca se enfrenta a «isósceles» (hay libros en los que también lo es).
    if (valen[0] === 'eq') assert.ok(!d.malas.some(m => ID[m] === 'is'), d.donde);
  });
});

test('u8-cuadrilateros: el nombre más preciso, medido en el dibujo; las frases, por sus propiedades', () => {
  const ID = { Cuadrado: 'cuadrado', Square: 'cuadrado', Rectángulo: 'rectangulo', Rectangle: 'rectangulo', Rombo: 'rombo', Rhombus: 'rombo', Romboide: 'romboide', Rhomboid: 'romboide' };
  // Cuadriláteros de muestra: [cuatro lados iguales, cuatro ángulos rectos, dos pares de paralelos].
  const MUESTRA = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [0, 0, 0]];
  const ES = { cuadrados: m => m[0] && m[1], squares: m => m[0] && m[1], rectángulos: m => m[1], rectangles: m => m[1], rombos: m => m[0], rhombuses: m => m[0], paralelogramos: m => m[2], parallelograms: m => m[2] };
  const figuras = new Set(), frases = new Set();
  recorrer('u8-cuadrilateros', d => {
    if (d.svg) {
      const v = trazos(d.svg).find(q => q.cerrado && q.pts.length === 4).pts;
      const l = v.map((q, k) => dist(q, v[(k + 1) % 4]));
      const iguales = Math.max(...l) / Math.min(...l) < 1.01;
      const cos = v.map((q, k) => { const s = v[(k + 3) % 4], t = v[(k + 1) % 4]; return ((s[0] - q[0]) * (t[0] - q[0]) + (s[1] - q[1]) * (t[1] - q[1])) / (dist(q, s) * dist(q, t)); });
      const rectos = cos.every(x => Math.abs(x) < 0.01);
      if (!rectos) assert.ok(cos.every(x => Math.abs(x) > 0.17), `ángulo casi recto: ${d.donde}`);
      if (!iguales) assert.ok(Math.max(...l) / Math.min(...l) > 1.2, `lados casi iguales: ${d.donde}`);
      figuras.add(d.buena);
      assert.match(d.e, /más preciso|most precise/);
      return porValor(d, iguales ? (rectos ? 'cuadrado' : 'rombo') : rectos ? 'rectangulo' : 'romboide', t => ID[t]);
    }
    const f = d.e.replace(/^(¿Verdadero o falso|True or false)\? /, '');
    frases.add(f);
    let verdad;
    const m = /^(?:Todos los|All) (\S+) (?:son|are) (\S+)\.$/.exec(f);
    if (m) verdad = MUESTRA.filter(ES[m[1]]).every(ES[m[2]]);
    else if (/trapecio tiene solo un par|trapezium has only one pair/.test(f)) verdad = true;
    else { assert.match(f, /deja de ser un cuadrado|stops being a square/); verdad = false; }
    assert.equal(['Verdadero', 'True'].includes(d.buena), Boolean(verdad), d.donde);
    return assert.match(p(d.item.solucion, d.i), verdad ? /^(Es verdadero|It is true)/ : /^(Es falso|It is false)/);
  });
  assert.equal(figuras.size, 8);    // cuatro nombres por idioma
  assert.equal(frases.size, 24);    // doce frases por idioma
});

test('u8-movimientos: el movimiento, deducido de los dos dibujos; nunca un giro de 180°; la letra, dentro de cada figura', () => {
  const ID = { 'Una traslación': 't', 'A translation': 't', 'Un giro': 'g', 'A rotation': 'g', 'Una simetría': 's', 'A reflection': 's' };
  const area = v => v.reduce((s, q, k) => { const r = v[(k + 1) % v.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0);
  const dentro = (v, { x, y }) => v.reduce((d, a, k) => { const b = v[(k + 1) % v.length]; return (a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]) ? !d : d; }, false);
  const vistos = new Set();
  recorrer('u8-movimientos', d => {
    const [F, G] = trazos(d.svg).filter(q => q.cerrado).map(q => q.pts);
    assert.equal(F.length, G.length);
    // El ángulo que gira cada lado (F y F′ llevan los vértices homólogos en el mismo orden).
    const lado = (v, k) => { const b = v[(k + 1) % v.length]; return [b[0] - v[k][0], b[1] - v[k][1]]; };
    const giros = F.map((_, k) => { const [a, b] = [lado(F, k), lado(G, k)]; assert.ok(cerca(Math.hypot(...a), Math.hypot(...b), 0.1), d.donde); return Math.round((Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) * 180) / Math.PI); });
    let bien;
    if (Math.sign(area(F)) !== Math.sign(area(G))) {
      bien = 's';
      // Es una simetría de eje vertical u horizontal: todos los puntos medios están en el eje.
      const medios = j => F.map((q, k) => q[j] + G[k][j]);
      assert.ok([0, 1].some(j => { const m = medios(j); return m.every(x => cerca(x, m[0], 0.1)) && F.every((q, k) => cerca(q[1 - j], G[k][1 - j], 0.1)); }), d.donde);
    } else {
      assert.equal(new Set(giros).size, 1, d.donde);
      // Un giro de 180° también es una simetría (la central): no puede salir.
      assert.ok([0, 90, -90].includes(giros[0]), `giro de ${giros[0]}°: ${d.donde}`);
      bien = giros[0] === 0 ? 't' : 'g';
      vistos.add(giros[0]);
    }
    assert.doesNotMatch(JSON.stringify([d.item.enunciado, d.item.opciones, d.item.solucion]), /180/);
    porValor(d, bien, t => ID[t]);
    const L = /figura (\S+) a la|shape (\S+) to/.exec(d.e).slice(1).find(Boolean), rot = rotulos(d.svg);
    assert.deepEqual(rot.map(r => r.t), [L, `${L}′`], d.donde);
    assert.ok(dentro(F, rot[0]) && dentro(G, rot[1]), `letra fuera: ${d.donde}`);
  });
  assert.equal(vistos.size, 3, 'traslaciones y giros en los dos sentidos');
});

test('u8-ejes-simetria: los ejes, contados reflejando el dibujo', () => {
  const contar = segs => {
    const pts = segs.flatMap(([a, b]) => Array.from({ length: 41 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / 40, a[1] + ((b[1] - a[1]) * k) / 40]));
    const aSeg = (q, [a, b]) => { const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2)); return dist(q, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); };
    // Todo eje pasa por el centro de masas de los trazos; se prueban todas las direcciones, de medio en medio grado.
    let m = 0; const c = [0, 0];
    for (const [a, b] of segs) { const l = dist(a, b); m += l; c[0] += (l * (a[0] + b[0])) / 2; c[1] += (l * (a[1] + b[1])) / 2; }
    c[0] /= m; c[1] /= m;
    const extremos = segs.flatMap(([a, b]) => [a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]).filter(q => dist(q, c) > 1);
    const direcciones = [...Array.from({ length: 360 }, (_, k) => (k * Math.PI) / 360), ...extremos.map(q => Math.atan2(q[1] - c[1], q[0] - c[0]))];
    const ejes = [];
    for (const g of direcciones) {
      const [ux, uy] = [Math.cos(g), Math.sin(g)];
      const esEje = pts.every(q => { const [x, y] = [q[0] - c[0], q[1] - c[1]], t = 2 * (x * ux + y * uy); const r = [c[0] + t * ux - x, c[1] + t * uy - y]; return segs.some(s => aSeg(r, s) < 0.5); });
      if (esEje && !ejes.some(([vx, vy]) => Math.abs(ux * vy - uy * vx) < 0.05)) ejes.push([ux, uy]);
    }
    return ejes.length;
  };
  const vistos = new Map();
  recorrer('u8-ejes-simetria', d => {
    let n = vistos.get(d.svg);
    if (n === undefined) {
      const segs = [];
      for (const q of trazos(d.svg).filter(x => x.cerrado || /stroke-width="3.5"/.test(x.at))) q.pts.forEach((a, k) => { const b = q.pts[k + 1] ?? (q.cerrado ? q.pts[0] : null); if (b) segs.push([a, b]); });
      assert.ok(segs.length >= 2, d.donde);
      n = contar(segs);
      vistos.set(d.svg, n);
    }
    porValor(d, n, Number);
  });
  assert.ok(vistos.size >= 30, `${vistos.size} dibujos distintos`);
});
