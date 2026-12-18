# Lick Library import (18 Dec 2026): copies Maddie's Lick Library artifact into the repo as licks/licks.html.
# Used once, on 18 Dec. Since then licks/licks.html is the Lick library: new batches are written straight into it
# (Maddie, 18 Dec 14:03) and the artifact is no longer updated, so this is only for a one-off import:
#   python3 licks/sync.py <a saved copy of the artifact>
# The publish wrapper around the real page, if any, is removed; nothing else is changed here (licks/inject.py patches).
import sys, re, os
src = open(sys.argv[1], encoding='utf-8').read()
docs = [m.start() for m in re.finditer(r'<!doctype html>', src, re.I)]
if len(docs) > 1:                       # wrapper first, the real page inside it
    s = src[docs[1]:]
    end = s.lower().rfind('</html>', 0, s.lower().rfind('</html>'))
    s = s[:end + 7] if end > 0 else s
else:
    s = src
for need in ('function L(', '/* New batches go above this line', 'window.lickLibrary', "localStorage.getItem('ll.s'"):
    assert need in s, 'Lick Library source changed: missing ' + need
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'licks.html')
old = open(out, encoding='utf-8').read() if os.path.exists(out) else ''
n_old, n_new = old.count('\nL('), s.count('\nL(')
assert n_new >= n_old, 'the artifact has fewer licks than the repo (%d < %d): not replacing' % (n_new, n_old)
open(out, 'w', encoding='utf-8').write(s.rstrip() + '\n')
print('licks synced:', n_new, 'licks (was', n_old, ')')
