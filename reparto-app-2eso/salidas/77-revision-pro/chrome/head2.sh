#!/bin/zsh
set -e
REPO=/Users/salasgar/Documents/git/Ejercicios-interactivos
DIR=/tmp/p2e77
pkill -f "http.server 8777" 2>/dev/null || true
pkill -f "remote-debugging-port=944" 2>/dev/null || true
sleep 1
mkdir -p "$DIR/arbol-head2"
git -C "$REPO" archive HEAD | tar -x -C "$DIR/arbol-head2"
git -C "$REPO" rev-parse --short HEAD > "$DIR/arbol-head2/.head"
python3 - "$DIR/arbol-head2/practicas/_comun/base.js" <<'PY'
import sys
p=sys.argv[1]; t=open(p).read()
m="    actual.item = item;\n    actual.respondido = false;"
assert m in t
t=t.replace(m,"    actual.item = item;\n    window.__item = item;\n    window.__idioma = actual.idioma;\n    window.__ejercicio = actual.n;\n    actual.respondido = false;",1)
open(p,'w').write(t)
PY
python3 -m http.server 8777 --directory "$DIR/arbol-head2" > "$DIR/server-head2.log" 2>&1 &
SRV=$!
sleep 1
curl -sf -o /dev/null http://127.0.0.1:8777/practicas/2e-magnitudes/index.html
node "$DIR/test-variaciones.mjs" > "$DIR/out-head-test-variaciones.mjs.log" 2>&1 & A=$!
node "$DIR/test-repartos-escalas.mjs" > "$DIR/out-head-test-repartos-escalas.mjs.log" 2>&1 & B=$!
node "$DIR/test-compras-facturas.mjs" > "$DIR/out-head-test-compras-facturas.mjs.log" 2>&1 & C=$!
wait $A $B $C || true
node "$DIR/test-leelo-errores-pro.mjs" > "$DIR/out-head-test-leelo-errores-pro.mjs.log" 2>&1 & A=$!
node "$DIR/test-consola.mjs" > "$DIR/out-head-test-consola.mjs.log" 2>&1 & B=$!
wait $A $B || true
kill $SRV 2>/dev/null || true
pkill -f "remote-debugging-port=944" 2>/dev/null || true
echo HECHO
