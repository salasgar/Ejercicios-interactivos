import { abrir, irEjercicio, clickEmpezarSiHay, noLoSe } from '/tmp/p2e76/driver.mjs';

const EJS = {
  '2e-fracciones-signo': 4, '2e-combinadas-fracciones': 4, '2e-decimales': 4, '2e-recta-y-orden': 4,
  '2e-problemas-fracciones': 3, '2e-decimales-periodicos': 4, '2e-aproximacion': 4, '2e-leelo-frd': 4, '2e-errores-frd': 4,
};

const s = await abrir(9393);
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
