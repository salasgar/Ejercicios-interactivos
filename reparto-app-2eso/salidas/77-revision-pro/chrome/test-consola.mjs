// Barrido ligero de errores de consola: carga cada ejercicio de las 8 prácticas de PRO, en los dos idiomas,
// sin clics de respuesta (solo cargar, empezar y «No lo sé»).
import { abrir, irEjercicio, clickEmpezarSiHay, noLoSe } from '/tmp/p2e77/driver.mjs';

const EJS = {
  '2e-magnitudes': 3, '2e-proporcionalidad': 4, '2e-porcentajes': 4, '2e-variaciones': 4,
  '2e-repartos-y-escalas': 4, '2e-compras-y-facturas': 4, '2e-leelo-pro': 4, '2e-errores-pro': 4,
};

const s = await abrir(9447);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

let totalErrores = 0;
for (const [slug, n] of Object.entries(EJS)) {
  for (let ej = 1; ej <= n; ej++) {
    for (const idioma of ['es', 'en']) {
      const antes = s.consola.length;
      await irEjercicio(s, slug, ej, idioma, 375);
      await clickEmpezarSiHay(s);
      await s.dormir(400);
      await noLoSe(s);
      await s.dormir(300);
      const nuevos = s.consola.slice(antes);
      if (nuevos.length) { console.log(`CONSOLA ${slug} ej${ej} ${idioma}:`, nuevos); totalErrores += nuevos.length; }
    }
  }
}
console.log('Total errores de consola en todo el barrido:', totalErrores);
s.cerrar();
