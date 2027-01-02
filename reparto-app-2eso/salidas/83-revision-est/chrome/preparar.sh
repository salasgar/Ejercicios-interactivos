#!/bin/zsh
# Tarea 83 (P2E): copia de HEAD en /tmp/p2e83/arbol con el parche de depuración (window.__item) en base.js, solo en la
# copia, y servidor estático en el 8783. Uso: zsh preparar.sh
set -e
REPO=/Users/salasgar/Documents/git/Ejercicios-interactivos
DIR=/tmp/p2e83
pkill -f "http.server 8783" 2>/dev/null || true
rm -rf "$DIR/arbol"; mkdir -p "$DIR/arbol" "$DIR/capturas"
git -C "$REPO" archive HEAD | tar -x -C "$DIR/arbol"
python3 - "$DIR/arbol/practicas/_comun/base.js" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
marca = "    actual.item = item;\n"
assert marca in s, 'sin punto de enganche'
s = s.replace(marca, marca + "    window.__item = item; window.__idioma = actual.idioma;\n", 1)
open(p, 'w').write(s)
PY
python3 -m http.server 8783 --bind 127.0.0.1 --directory "$DIR/arbol" > "$DIR/server.log" 2>&1 &
disown
sleep 1
curl -sf -o /dev/null http://127.0.0.1:8783/practicas/2e-frecuencias/index.html && echo "servidor listo: $(git -C "$REPO" rev-parse --short HEAD)"
