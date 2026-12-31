import * as C from '../../../practicas/_comun/cuerpos.js';
import fs0 from 'node:fs'; fs0.mkdirSync('/tmp/cue-muestra', { recursive: true });
import fs from 'node:fs';
const figs = [];
const add = (t, f) => { try { figs.push([t, f()]); } catch (e) { figs.push([t + ' ✗ ' + e.message, null]); } };
for (const d of [{ tipo: 'cubo', arista: 2, unidad: 'cm' }, { tipo: 'ortoedro', largo: 6, ancho: 4, alto: 3, unidad: 'cm' }, { tipo: 'prisma', n: 6, lado: 2, altura: 5, unidad: 'cm' }, { tipo: 'prisma', n: 3, lado: 3, altura: 5 }, { tipo: 'piramide', n: 4, lado: 6, apotema: 5, unidad: 'cm' }, { tipo: 'piramide', n: 5, lado: 4, altura: 6 }, { tipo: 'cilindro', radio: 3, altura: 10, unidad: 'cm' }, { tipo: 'cono', radio: 6, generatriz: 10, unidad: 'cm' }]) {
  add(d.tipo + ' ✓', () => C.desarrollo(C.desarrolloDe(d), { rotulos: { lado: true, altura: true, radio: true, generatriz: true, apotema: true } }));
  for (const m of C.desarrollosQueNoCierran(d).slice(-5)) add(d.tipo + ' ' + m.defecto, () => C.desarrollo(m));
}
add('hex no', () => C.desarrollo({ tipo: 'cubo', celdas: C.HEXOMINOS.find(h => !C.cierraCubo(h)), lado: 1 }));
for (const s of [{ figura: 'rectangulo', base: 3, altura: 5, eje: 'lado-vertical' }, { figura: 'rectangulo', base: 3, altura: 5, eje: 'lado-horizontal' }, { figura: 'triangulo-rectangulo', base: 3, altura: 4, eje: 'cateto-vertical' }, { figura: 'triangulo-rectangulo', base: 3, altura: 4, eje: 'hipotenusa' }, { figura: 'semicirculo', radio: 3, eje: 'diametro' }, { figura: 'trapecio-rectangulo', baseMayor: 4, baseMenor: 2, altura: 4, eje: 'lado-perpendicular' }, { figura: 'rectangulo-separado', base: 2, altura: 5, separacion: 2 }])
  add('rev ' + s.figura + ' ' + (s.eje ?? ''), () => C.figuraRevolucion(s));
for (const [d, cual] of [[{ tipo: 'cono', radio: 3, altura: 5 }, 'planta'], [{ tipo: 'cono', radio: 3, altura: 5 }, 'alzado'], [{ tipo: 'piramide', n: 4, lado: 4, altura: 5 }, 'planta'], [{ tipo: 'prisma', n: 6, lado: 2, altura: 5 }, 'alzado'], [{ tipo: 'prisma', n: 6, lado: 2, altura: 5 }, 'perfil'], [{ tipo: 'compuesto', partes: [{ tipo: 'cilindro', radio: 3, altura: 8 }, { tipo: 'cono', radio: 3, altura: 4 }] }, 'alzado'], [{ tipo: 'hueco', exterior: { tipo: 'cubo', arista: 10 }, interior: { tipo: 'cilindro', radio: 3, altura: 10 } }, 'alzado'], [{ alturas: [[2, 1, 0], [1, 0, 0], [3, 1, 1]] }, 'perfil']])
  add('vista ' + (d.tipo ?? 'policubo') + ' ' + cual, () => C.vista(d, cual));
add('policubo', () => C.policubo([[2, 1, 0], [1, 0, 0], [3, 1, 1]]));
const html = `<!doctype html><meta charset="utf-8"><style>body{font-family:sans-serif;margin:8px}.g{width:375px;display:flex;flex-wrap:wrap;gap:0}px,1fr));gap:10px}.c{width:343px;border:1px solid #ccc;padding:15px;box-sizing:content-box}.c p{margin:0;font-size:12px}</style><div class="g">${figs.map(([t, f]) => `<div class="c"><p>${t}</p>${f ? f.svg : ''}</div>`).join('')}</div>`;
fs.writeFileSync(process.argv[2] ?? '/tmp/cue-muestra/desarrollos-y-vistas.html', html);
console.log(figs.filter(f => !f[1]).map(f => f[0]).join('\n'));
