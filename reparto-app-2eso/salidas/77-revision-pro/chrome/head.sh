#!/bin/zsh
# Pasada de Chrome de la 77 sobre HEAD (relevo s-20270102T081642-29030d3c): copia nueva en arbol-head, capturas en capturas-head.
set -e
REPO=/Users/salasgar/Documents/git/Ejercicios-interactivos
DIR=/tmp/p2e77
pkill -f "remote-debugging-port=944" 2>/dev/null || true
pkill -f "http.server 8777" 2>/dev/null || true
sleep 1
mkdir -p "$DIR/arbol-head" "$DIR/capturas-head"
git -C "$REPO" archive HEAD | tar -x -C "$DIR/arbol-head"
git -C "$REPO" rev-parse --short HEAD > "$DIR/arbol-head/.head"
python3 - "$DIR/arbol-head/practicas/_comun/base.js" <<'PY'
import sys
p=sys.argv[1]; t=open(p).read()
m="    actual.item = item;\n    actual.respondido = false;"
assert m in t
t=t.replace(m,"    actual.item = item;\n    window.__item = item;\n    window.__idioma = actual.idioma;\n    window.__ejercicio = actual.n;\n    actual.respondido = false;",1)
open(p,'w').write(t)
PY
python3 -m http.server 8777 --directory "$DIR/arbol-head" > "$DIR/server-head.log" 2>&1 &
sleep 1
curl -sf -o /dev/null http://127.0.0.1:8777/practicas/2e-magnitudes/index.html
: > "$DIR/resumen-head.txt"
run() { node "$DIR/$1" > "$DIR/out-head-$1.log" 2>&1 || echo "SALIDA $? $1" >> "$DIR/resumen-head.txt"; }
run test-magnitudes.mjs & run test-proporcionalidad.mjs & run test-porcentajes.mjs & wait
run test-variaciones.mjs & run test-repartos-escalas.mjs & run test-compras-facturas.mjs & wait
run test-leelo-errores-pro.mjs & run test-consola.mjs & wait
cat "$DIR"/out-head-*.log >> "$DIR/resumen-head.txt"
pkill -f "http.server 8777" 2>/dev/null || true
pkill -f "remote-debugging-port=944" 2>/dev/null || true
echo HECHO >> "$DIR/resumen-head.txt"
