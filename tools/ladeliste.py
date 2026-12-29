#!/usr/bin/env python3
# Schreibt die Liste aller Dateien, die das Spiel zum Start braucht, in index.html (#ladeliste): Name, KB, Art.
# start.js holt sie dadurch alle gleichzeitig, und der Ladebalken weiß, wie viele es sind.
# Nach jeder neuen oder gelöschten Datei laufen lassen, pruefen.py meldet sich sonst. `--pruefen` ändert nichts.
import json, re, sys, pathlib
W = pathlib.Path(__file__).resolve().parent.parent
DREI = 'https://cdn.jsdelivr.net/npm/three@0.160.0/'
def module():      # folgt den Importen ab spiel.js
    da, offen, drei = [], ['spiel.js'], []
    while offen:
        f = offen.pop(0)
        if f in da: continue
        da.append(f); s = (W/f).read_text(encoding='utf8')
        for q in re.findall(r"^(?:import|export)\b[^;'\"]*?from\s*'([^']+)'", s, re.M)+re.findall(r"^import\s*'([^']+)'", s, re.M):
            if q.startswith('./'): offen.append(q[2:])
            elif q == 'three': drei.append('build/three.module.js')
            elif q.startswith('three/addons/'): drei.append('examples/jsm/'+q[13:])
    return da, list(dict.fromkeys(drei))
def liste():
    da, drei = module(); gross = lambda n: max(1, round(n/1024))
    z = [[DREI+f, 300 if f.startswith('build') else 3, 'js'] for f in drei]+[[f, gross((W/f).stat().st_size*0.42), 'js'] for f in da]      # Text kommt gepackt an, etwa 42 %
    for d, art in (('stoffe', 'bild'), ('figur', 'bild fremd'), ('hund', 'bild fremd')):      # fremd: three.js holt Bilder mit crossorigin
        z += [[f'{d}/{f.name}', gross(f.stat().st_size), 'daten' if f.suffix=='.bin' else art] for f in sorted((W/d).iterdir()) if f.suffix in ('.webp','.bin')]
    return z
if __name__ == '__main__':
    p = W/'index.html'; s = p.read_text(encoding='utf8'); m = re.search(r'(<script type="application/json" id="ladeliste">)(.*?)(</script>)', s, re.S); neu = liste()
    if '--pruefen' in sys.argv: ok = [x[0::2] for x in json.loads(m.group(2))] == [x[0::2] for x in neu]; print('stimmt' if ok else 'veraltet'); sys.exit(not ok)      # kleine Änderungen an der Größe sind egal
    p.write_text(s[:m.start(2)]+json.dumps(neu, separators=(',',':'), ensure_ascii=False)+s[m.end(2):], encoding='utf8'); print(len(neu), 'Dateien')
