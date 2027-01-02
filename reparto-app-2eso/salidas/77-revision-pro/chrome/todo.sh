#!/bin/zsh
# Rehace la copia de HEAD del repo con el parche de `window.__item`, levanta el servidor estático en el 8777
# y pasa todos los test-*.mjs de las 8 prácticas de PRO (tarea 77). Deja un resumen en /tmp/p2e77/resumen.txt.
# Uso: /tmp/p2e77/todo.sh
set -e
REPO=/Users/salasgar/Documents/git/Ejercicios-interactivos
DIR=/tmp/p2e77

echo "== Matando Chrome y servidor anteriores de p2e77 =="
pkill -f "remote-debugging-port=944" 2>/dev/null || true
pkill -f "http.server 8777" 2>/dev/null || true
sleep 1

echo "== Rehaciendo la copia de HEAD en $DIR/arbol =="
rm -rf "$DIR/arbol"
mkdir -p "$DIR/arbol"
git -C "$REPO" archive HEAD | tar -x -C "$DIR/arbol"

echo "== Aplicando el parche de depuración a base.js =="
python3 - "$DIR/arbol/practicas/_comun/base.js" <<'PY'
import sys
path = sys.argv[1]
with open(path) as f:
    texto = f.read()
marca = "    actual.item = item;\n    actual.respondido = false;"
parche = "    actual.item = item;\n    window.__item = item;\n    window.__idioma = actual.idioma;\n    window.__ejercicio = actual.n;\n    actual.respondido = false;"
if marca not in texto:
    print("AVISO: no se encontró el punto de enganche en base.js; revisar a mano.", file=sys.stderr)
    sys.exit(1)
texto = texto.replace(marca, parche, 1)
with open(path, 'w') as f:
    f.write(texto)
print("Parche aplicado.")
PY

echo "== Levantando el servidor estático en el 8777 =="
python3 -m http.server 8777 --directory "$DIR/arbol" > "$DIR/server.log" 2>&1 &
disown
sleep 1
curl -sf -o /dev/null http://127.0.0.1:8777/practicas/2e-magnitudes/index.html || { echo "El servidor no responde"; exit 1; }

mkdir -p "$DIR/capturas"

echo "== Pasando los test-*.mjs =="
: > "$DIR/resumen.txt"
for f in "$DIR"/test-*.mjs; do
  nombre=$(basename "$f")
  echo "-- $nombre --" | tee -a "$DIR/resumen.txt"
  node "$f" 2>&1 | tee -a "$DIR/resumen.txt"
done

echo "== Resumen de problemas por combinación ==" | tee -a "$DIR/resumen.txt"
python3 - <<'PY' | tee -a "$DIR/resumen.txt"
import json, glob
total = 0
con_problemas = 0
for fn in sorted(glob.glob('/tmp/p2e77/resultados-*.json')):
    d = json.load(open(fn))
    for r in d:
        total += 1
        probs = r.get('problemas', [])
        if probs or 'error' in r:
            con_problemas += 1
            print(f"{r.get('slug')} ej{r.get('ej')} {r.get('ancho')} {r.get('idioma')}: {probs or r.get('error')}")
print(f"Total combinaciones: {total}; con problemas: {con_problemas}")
PY

echo "== Matando el servidor y los Chrome =="
pkill -f "http.server 8777" 2>/dev/null || true
pkill -f "remote-debugging-port=944" 2>/dev/null || true

echo "Hecho. Resumen en $DIR/resumen.txt"
