// Figuras SVG propias de «Áreas y perímetros» (ficha 40): cuadriláteros con altura o diagonales (el ej. 1), polígono regular con
// apotema (el ej. 2) y círculo entero (el ej. 3). Las demás (sector, arco, corona, compuestas) salen de `_comun/geometria2.js`.
// Rótulos de 15 unidades en un viewBox de 360 × 230: a 375 px se leen a unos 14 px.

import { medida } from './logica.js';

const ANCHO = 360, ALTO = 230, LETRA = 15;
const f1 = x => Math.round(x * 10) / 10;
const n = x => Number(x.num) / Number(x.den ?? 1);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function lienzo() {
  const cosas = [];
  return {
    poligono(ps, clase = 'fig') { cosas.push(`<polygon points="${ps.map(p => `${f1(p[0])},${f1(p[1])}`).join(' ')}" class="${clase}"/>`); },
    circulo(c, r) { cosas.push(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" class="fig"/>`); },
    linea(a, b, clase = 'aux') { cosas.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="${clase}"/>`); },
    recto(v, d1, d2, tam = 11) {
      const a = [v[0] + d1[0] * tam, v[1] + d1[1] * tam], b = [v[0] + (d1[0] + d2[0]) * tam, v[1] + (d1[1] + d2[1]) * tam], c = [v[0] + d2[0] * tam, v[1] + d2[1] * tam];
      cosas.push(`<polyline points="${[a, b, c].map(p => `${f1(p[0])},${f1(p[1])}`).join(' ')}" class="marca"/>`);
    },
    punto(p) { cosas.push(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3" class="punto"/>`); },
    texto(p, t, ancla = 'middle') { cosas.push(`<text x="${f1(p[0])}" y="${f1(p[1] + LETRA / 3)}" text-anchor="${ancla}" class="rot">${esc(t)}</text>`); },
    svg(alt) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" role="img" aria-label="${esc(alt)}" style="max-width:${ANCHO + 60}px">`
        + '<style>.fig{fill:#dbeafe;stroke:#1d4ed8;stroke-width:2.5;stroke-linejoin:round}.aux{stroke:#555;stroke-width:1.8;stroke-dasharray:6 4;fill:none}'
        + '.marca{stroke:#555;stroke-width:1.5;fill:none}.punto{fill:#555}'
        + `.rot{font:${LETRA}px system-ui,sans-serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:4px}</style>${cosas.join('')}</svg>`;
    },
  };
}

/** Ajusta puntos reales (y hacia arriba) a la caja del dibujo; devuelve la función de paso y la escala. */
function ajuste(puntos, caja = [240, 150]) {
  const xs = puntos.map(p => p[0]), ys = puntos.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.min(caja[0] / (x1 - x0), caja[1] / (y1 - y0));
  const cx = ANCHO / 2, cy = ALTO / 2;
  return { a: ([x, y]) => [cx + (x - (x0 + x1) / 2) * s, cy - (y - (y0 + y1) / 2) * s], s };
}

const sale = (p, q, centro, d) => {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  let nx = -(q[1] - p[1]), ny = q[0] - p[0];
  const l = Math.hypot(nx, ny);
  nx /= l; ny /= l;
  if ((mx - centro[0]) * nx + (my - centro[1]) * ny < 0) { nx = -nx; ny = -ny; }
  return { pos: [mx + nx * d, my + ny * d], ancla: Math.abs(nx) < 0.35 ? 'middle' : nx > 0 ? 'start' : 'end' };
};

const NOMBRE = {
  rectangulo: ['rectángulo', 'rectangle'], cuadrado: ['cuadrado', 'square'], rombo: ['rombo', 'rhombus'], romboide: ['romboide', 'parallelogram'],
  trapecio: ['trapecio isósceles', 'isosceles trapezium'], triangulo: ['triángulo rectángulo', 'right-angled triangle'],
};

/** La figura del ej. 1: { svg, alt } con todas las medidas que da el enunciado (también las que sobran). */
export function figura1(it, idioma = 'es') {
  const { forma, d, unidad } = it, m = x => medida(x, unidad, idioma), L = lienzo();
  let ps, lados = [], extra = [], rectos = [];
  switch (forma) {
    case 'rectangulo': ps = [[0, 0], [d.b, 0], [d.b, d.h], [0, d.h]]; lados = [[0, m(d.b)], [1, m(d.h)]]; break;
    case 'cuadrado': ps = [[0, 0], [d.l, 0], [d.l, d.l], [0, d.l]]; lados = [[0, m(d.l)]]; break;
    case 'rombo': {
      const a = d.D / 2, b = d.d / 2;
      ps = [[a, 0], [2 * a, b], [a, 2 * b], [0, b]];
      lados = [[0, m(d.l)]];
      extra = [[[0, b], [2 * a, b], m(d.D), 'arriba'], [[a, 0], [a, 2 * b], m(d.d), 'derecha']];
      break;
    }
    case 'romboide': {
      const x = Math.sqrt(d.s * d.s - d.h * d.h);
      ps = [[0, 0], [d.b, 0], [d.b + x, d.h], [x, d.h]];
      lados = [[0, m(d.b)], [1, m(d.s)]];
      extra = [[[x, d.h], [x, 0], m(d.h), 'derecha']];
      rectos = [[[x, 0], [1, 0], [0, 1]]];
      break;
    }
    case 'trapecio': {
      const x = (d.B - d.b) / 2;
      ps = [[0, 0], [d.B, 0], [d.B - x, d.h], [x, d.h]];
      lados = [[0, m(d.B)], [1, m(d.s)], [2, m(d.b)]];
      extra = [[[x, d.h], [x, 0], m(d.h), 'derecha']];
      rectos = [[[x, 0], [1, 0], [0, 1]]];
      break;
    }
    case 'triangulo': ps = [[0, 0], [d.a, 0], [0, d.b]]; lados = [[0, m(d.a)], [1, m(d.c)], [2, m(d.b)]]; rectos = [[[0, 0], [1, 0], [0, 1]]]; break;
    default: throw new Error(`forma ${forma}`);
  }
  const { a } = ajuste(ps), P = ps.map(a), centro = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  L.poligono(P);
  for (const [p, q, t, lado] of extra) {
    const A = a(p), B = a(q);
    L.linea(A, B);
    const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    if (lado === 'arriba') L.texto([(A[0] * 3 + B[0]) / 4, mid[1] - 13], t);
    else if (forma === 'rombo') L.texto([mid[0] + 7, (A[1] + B[1] * 3) / 4], t, 'start');
    else L.texto([mid[0] + 7, mid[1] + 1], t, 'start');
  }
  for (const [v, d1, d2] of rectos) L.recto(a(v), [d1[0], -d1[1]], [d2[0], -d2[1]]);
  for (const [i, t] of lados) {
    const p = P[i], q = P[(i + 1) % P.length], { pos, ancla } = sale(p, q, centro, 20);
    L.texto(pos, t, ancla);
  }
  const medidas = [...lados.map(l => l[1]), ...extra.map(e => e[2])].join(', ');
  const alt = idioma === 'en'
    ? `A ${NOMBRE[forma][1]} with these measurements marked: ${medidas}.${extra.length && forma !== 'rombo' ? ' The height is drawn dashed.' : ''}${forma === 'rombo' ? ' Both diagonals are drawn dashed.' : ''}`
    : `Un ${NOMBRE[forma][0]} con estas medidas marcadas: ${medidas}.${extra.length && forma !== 'rombo' ? ' La altura está dibujada a trazos.' : ''}${forma === 'rombo' ? ' Las dos diagonales están dibujadas a trazos.' : ''}`;
  return { svg: L.svg(alt), alt };
}

/** La figura del ej. 2: polígono regular con un lado abajo, la apotema a trazos y, en la variante B, también el radio. */
export function figura2(it, idioma = 'es') {
  const { n: lados, unidad, variante } = it, m = x => medida(x, unidad, idioma), L = lienzo();
  const R = 98, c = [ANCHO / 2, 108];
  const V = Array.from({ length: lados }, (_, k) => {
    const t = (Math.PI / 180) * (90 + 180 / lados + (360 / lados) * k);
    return [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)];
  });
  // Con 90° + 180°/n el primer vértice queda abajo a la izquierda y el lado de abajo es el 0-(n-1): se ajusta a «el lado 0 es el de abajo».
  const ord = [...V].sort((p, q) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(q[1] - c[1], q[0] - c[0]));
  L.poligono(ord);
  const ap = R * Math.cos(Math.PI / lados), base = [c[0], c[1] + ap];
  L.linea(c, base); L.punto(c);
  L.recto(base, [1, 0], [0, -1], 9);
  const der = ord.reduce((b, p) => (p[1] > c[1] + ap * 0.9 && p[0] > c[0] && (!b || p[0] < b[0]) ? p : b), null);
  L.texto([c[0] + (der[0] - c[0]) / 2, base[1] + 22], m(it.lado));
  if (variante === 'A') L.texto([c[0] + 6, c[1] + ap * 0.5], `a = ${m(it.apotema)}`, 'start');
  else {
    L.linea(c, der);
    L.texto([c[0] - 6, c[1] + ap * 0.5], 'a = ?', 'end');
    L.texto([(c[0] + der[0]) / 2 + 22, (c[1] + der[1]) / 2 - 2], `r = ${m(it.radio)}`, 'start');
  }
  const nombres = { 5: ['pentágono', 'pentagon'], 6: ['hexágono', 'hexagon'], 8: ['octógono', 'octagon'] };
  const nom = nombres[lados];
  const alt = idioma === 'en'
    ? `A regular ${nom[1]} with its side marked (${m(it.lado)}), the apothem drawn dashed from the centre to the middle of the bottom side${variante === 'A' ? ` (${m(it.apotema)})` : ' (unknown)'}${variante === 'B' ? ` and the radius drawn dashed (${m(it.radio)})` : ''}.`
    : `Un ${nom[0]} regular con su lado marcado (${m(it.lado)}), la apotema a trazos desde el centro al punto medio del lado de abajo${variante === 'A' ? ` (${m(it.apotema)})` : ' (desconocida)'}${variante === 'B' ? ` y el radio a trazos (${m(it.radio)})` : ''}.`;
  return { svg: L.svg(alt), alt };
}

/** El círculo entero del ej. 3 (área o longitud): con el radio o con el diámetro rotulado. */
export function figuraCirculo(it, idioma = 'es') {
  const L = lienzo(), c = [ANCHO / 2, ALTO / 2], R = 85, diam = it.dato === 'diametro';
  L.circulo(c, R); L.punto(c);
  if (diam) {
    L.linea([c[0] - R, c[1]], [c[0] + R, c[1]]);
    L.texto([c[0], c[1] - 14], `d = ${medida(M2(it.r), it.unidad, idioma)}`);
  } else {
    L.linea(c, [c[0] + R, c[1]]);
    L.texto([c[0] + R / 2, c[1] - 14], `r = ${medida(it.r, it.unidad, idioma)}`);
  }
  const alt = idioma === 'en'
    ? `A circle with its ${diam ? 'diameter' : 'radius'} drawn dashed and labelled ${diam ? `d = ${medida(M2(it.r), it.unidad, idioma)}` : `r = ${medida(it.r, it.unidad, idioma)}`}.`
    : `Un círculo con ${diam ? 'su diámetro' : 'un radio'} a trazos y rotulado ${diam ? `d = ${medida(M2(it.r), it.unidad, idioma)}` : `r = ${medida(it.r, it.unidad, idioma)}`}.`;
  return { svg: L.svg(alt), alt };
}
function M2(r) { return String(n(r) * 2); }
