# Baut Untertitel, Szenenstarts und Zeit-Anker in dopamin.html aus timeline.json (Sprecherspur) neu auf.
import json, re, sys
T = json.load(open(sys.argv[1])); p = 'dopamin.html'; s = open(p).read()
Y = [.2, .12, .13, .1, .085, .09, .1, .1, .1, .12]
HL = {'LANGWEILIG','GRAU','DOPAMIN','LUST','GENIESSEN','ERWARTUNG','SPIELAUTOMATEN','REZEPTOREN','SINKT','STEIGT','LANGEWEILE','UMKEHRBAR','NEUSTART'}
up = lambda w: w.upper().replace('ß', 'SS')
caps, wt = [], {}
for L in T['lines']:
    for w, t in L['words']:
        W = up(w).rstrip(',:') + (':' if w.endswith(':') else '')
        caps.append(f"[{t}, {json.dumps(W, ensure_ascii=False)}, {Y[L['scene']]}{', 1' if re.sub(r'[^A-ZÄÖÜ]', '', W) in HL else ''}]")
        wt.setdefault((L['scene'], re.sub(r'[^A-ZÄÖÜ]', '', W)), t)
st = T['starts']
rel = lambda sc, w: round(wt[(sc, w)] - st[sc], 3)
# Schlüsselwort -> Original-Zeitpunkt der Aktion in der Szene
A = {1: [('BÜCHER', 0), ('RAUSGEHEN', .75), ('FREUNDE', 1.5), ('GRAU', 2.2)], 2: [('DOPAMIN', 2.3)],
     3: [('LUST', 1.9), ('DONUT', 2.6), ('ISST', 3.1)], 4: [('ERWARTUNG', 1.0), ('BELOHNUNG', 3.15)],
     5: [('SPIELAUTOMATEN', 1.95), ('SWIPE', 3.45)], 6: [('ES', 3.2), ('REZEPTOREN', 3.6), ('SINKT', 4.9)],
     7: [('SCHWELLE', .3), ('STEIGT', 1.9)], 8: [('UMKEHRBAR', 2.0)]}
names = ['sHook', 'sGrey', 'sBrain', 'sLust', 'sExpect', 'sSlot', 'sOverload', 'sThreshold', 'sRecover', 'sEnd']
shots = ',\n  '.join(f"[{st[i]}, {n}, {json.dumps([[rel(i, w), o] for w, o in A.get(i, [])])}]" for i, n in enumerate(names))
s = re.sub(r"const CAPS = \[.*?\n\];", lambda m: 'const CAPS = [\n  ' + ',\n  '.join(caps) + '\n];', s, flags=re.S)
s = re.sub(r"const SHOTS = \[.*?\n\];", lambda m: 'const SHOTS = [\n  ' + shots + '\n];', s, flags=re.S)
s = re.sub(r"DUR = [\d.]+, FRAMES", f"DUR = {T['total']}, FRAMES", s)
open(p, 'w').write(s); print('ok', T['total'])
