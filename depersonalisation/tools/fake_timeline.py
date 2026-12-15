# Provisional word timings from the script (until the real voice exists): ~ letters-based speaking rate.
import json, os, re
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(f'{D}/tools/script.json'))
t, L = .5, []
for i, (who, txt) in enumerate(S):
    words, t0 = [], t
    for w in txt.split():
        n = len(re.sub(r'\W', '', w)); d = .07 + n * .05
        words.append([w, round(t, 3), round(t + d, 3)]); t += d + .04
        if w[-1] in '.?:': t += .26
        elif w[-1] == ',': t += .1
    L.append({'who': who, 'line': i, 't0': round(t0 - .1, 3), 't1': round(t - .3, 3), 'words': words}); t += .45
t += 3.0
open(f'{D}/src/timeline.js', 'w').write('// PROVISIONAL (tools/fake_timeline.py) until the real voice exists\nwindow.DURATION = %.3f;\nwindow.LINES = %s;\n' % (t, json.dumps(L, ensure_ascii=False)))
print('duration', round(t, 2))
for l in L: print(l['line'], l['who'], l['t0'], ' '.join(f"{i}:{w[0]}" for i, w in enumerate(l['words'])))
