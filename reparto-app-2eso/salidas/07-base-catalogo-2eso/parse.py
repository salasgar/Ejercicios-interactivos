import re, json
t = open('docs/practicas-2eso.md', encoding='utf-8').read()
cat_blk = t.split('<!-- PLAN:CATALOGO -->')[1].split('<!-- /PLAN:CATALOGO -->')[0]
ej_blk = t.split('<!-- PLAN:EJERCICIOS -->')[1].split('<!-- /PLAN:EJERCICIOS -->')[0] if '<!-- /PLAN:EJERCICIOS -->' in t else t.split('<!-- PLAN:EJERCICIOS -->')[1].split('## 5.')[0]
cob_blk = t.split('<!-- PLAN:COBERTURA -->')[1].split('<!-- /PLAN:COBERTURA -->')[0]
cat = []
for l in cat_blk.splitlines():
    m = re.match(r'\| (\d+) \| `([^`]+)` \| (\d+) \| (.+?) / (.+?) \| (\d+) \| (\d+) \|', l)
    if m:
        cat.append(dict(id=int(m[1]), slug=m[2], unidad=int(m[3]), es=m[4], en=m[5], n=int(m[6]), ficha=int(m[7])))
assert len(cat) == 71, len(cat)
ejs = {}
ids_le = {}
cur = None
for l in ej_blk.splitlines():
    m2 = re.match(r'\*\*`2e-leelo-(\w+)`\*\* .*?\((2E-\w+-\d+)\) y \*\*`2e-errores-\w+`\*\* .*?\((2E-\w+-\d+)\)', l)
    if m2:
        ids_le[m2[1]] = (m2[2], m2[3]); continue
    m = re.match(r'\*\*`([^`]+)`\*\*', l)
    if m and ' y **`' not in l:
        cur = m[1]; ejs[cur] = []; continue
    m = re.match(r'\| (\d+) \| (.+?) / (.+?) \| (2E-[A-Z]+-\d+) \|', l)
    if m and cur:
        ejs[cur].append((int(m[1]), m[2], m[3], m[4]))
des = {}
for c in cat:
    s = c['slug']
    mm = re.match(r'2e-(leelo|errores)-(\w+)$', s)
    if mm:
        tema = mm[2].upper()
        des[s] = [ids_le[mm[2]][0 if mm[1]=='leelo' else 1]]
        ejs[s] = [(i, f'Ejercicio {i}', f'Exercise {i}', des[s][0]) for i in range(1, c['n']+1)]
    else:
        assert len(ejs[s]) == c['n'], (s, len(ejs[s]), c['n'])
        assert [e[0] for e in ejs[s]] == list(range(1, c['n']+1)), s
        des[s] = sorted(set(e[3] for e in ejs[s]))
repaso = []
for l in cob_blk.splitlines():
    m = re.match(r'\| (2E-\w+-\d+) \| .*? \| 1\.º: (.+) \|', l)
    if m:
        repaso.append((m[1], re.findall(r'`([^`]+)`', m[2])))
print(len(repaso), 'repaso')
json.dump(dict(cat=cat, ejs=ejs, des=des, repaso=repaso), open('reparto-app-2eso/salidas/07-base-catalogo-2eso/plan.json','w'), ensure_ascii=False, indent=1)
