"""Produce disposable render inputs from pinned public-domain LilyPond scores."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import runpy

HERE = Path(__file__).resolve().parent
parse_voice = runpy.run_path(str(HERE / 'verify-familiar-scores.py'))['parse_voice']


def source(path, blob):
    raw = Path(path).read_bytes().replace(b'\r\n', b'\n')
    assert hashlib.sha1(f'blob {len(raw)}\0'.encode() + raw).hexdigest() == blob
    return raw.decode()


def dunlop(path):
    blob = '25dc8dea1b4ff4eebe0709bffa713e069cc763c6'
    text = source(path, blob)
    assert 'license = "CC0-1.0"' in text and r'\time 6/8 \partial 8' in text
    lead, pauses, voices = 2.5, [[26.5, 27], [38.5, 39]], {}
    first_join = None
    for name in ('Soprano', 'Alto', 'Tenor', 'Bass'):
        line = next(x for x in text.splitlines() if x.startswith(name + ' = '))
        verse, refrain, _ = line.split(r'\key g \major ', 1)[1].split(' r8 ', 2)
        if name == 'Soprano':
            first_phrase, _ = verse.split("b4 e'8 g'4", 1)
            first_join = lead + sum(n['len'] for n in parse_voice(first_phrase + 'b4'))
            assert first_join == 14.5
        events = []
        for start, (end, _), passage in zip((lead, 27), pauses, (verse, refrain)):
            parsed = parse_voice(passage)
            assert start + parsed[-1]['t'] + parsed[-1]['len'] == end
            events.extend({**n, 't': start + n['t']} for n in parsed)
        voices[name.lower()] = events
    soprano = voices['soprano']
    notes = [{'m': n['m'], 'len': n['len'], **({'gap': .5} if n['t'] + n['len'] in (26.5, 38.5) else {})}
             for n in soprano]
    assert len(soprano) == 54
    assert [n['t'] for n in soprano if n['t'] in (first_join, 27)] == [14.5, 27]
    return {
        'id': 'greensleeves-dunlop-breaths', 'title': 'Greensleeves, Dunlop hymn setting',
        'source': 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1247',
        'sourceBlob': blob, 'lead': lead, 'ts': [6, 8], 'key': 4, 'mode': 'minor',
        'phraseEnds': [first_join, 27, 39], 'pauses': pauses, 'notes': notes,
        'voices': voices,
    }


def maddock(path):
    blob = '983899b5279b7c99e2f169c462db7aa51f4c9d7e'
    text = source(path, blob)
    assert 'copyright = "Public Domain"' in text and r'\time 2/4' in text
    voice = text.split(r"versemelody = \notes \relative c'' {", 1)[1]
    assert r'\key aes \major' in voice
    measures = voice.split(r'\skip 2*7 |', 1)[1].split('|')[:4]
    # LilyPond chooses the nearest diatonic letter, then applies octave marks.
    step, unit, notes, soprano, lead, onset = 5 * 7, .5, [], [], 0, 0
    for symbol in ' '.join(measures).replace('(', ' ').replace(')', ' ').split():
        token = re.fullmatch(r"([a-gr])(is|es)?([',]*)(\d+)?(\.*)", symbol)
        assert token, symbol
        letter, accidental, octave, denominator, dots = token.groups()
        if denominator:
            unit = 4 / int(denominator) * (2 - 2 ** (-len(dots)))
        if letter == 'r':
            if notes:
                notes[-1]['gap'] = notes[-1].get('gap', 0) + unit
            else:
                lead += unit
            onset += unit
            continue
        name = 'cdefgab'.index(letter)
        step += (name - step + 3) % 7 - 3 + 7 * (octave.count("'") - octave.count(','))
        midi = (step // 7 + 1) * 12 + (0, 2, 4, 5, 7, 9, 11)[name]
        midi += 1 if accidental == 'is' else -1 if accidental == 'es' else 0
        notes.append({'m': midi, 'len': unit})
        soprano.append({'m': midi, 't': onset, 'len': unit})
        onset += unit
    bank = json.loads((HERE.parent / 'fixtures/familiar-melodies.json').read_text())['melodies']
    fixture = next(m for m in bank if m['id'] == 'jingle-bells-maddock-verse')
    assert lead == fixture['lead'] and notes == fixture['notes']
    assert [lead + sum(n['len'] + n.get('gap', 0) for n in notes)] == fixture['phraseEnds']
    # Reduce the four verse measures to guitar-register triads. The piano part
    # holds a half-note bass through the vocal rest, which sits inside bar two.
    lower = text.split(r'lower = \notes \relative c {', 1)[1].split('% verse\n', 1)[1].split('|')[:4]
    assert [line.strip().split()[1] for line in lower] == ['aes,2'] * 3 + ['des,2']
    voices = {'soprano': soprano}
    for name, pitches in (('bass', (44, 49)), ('tenor', (48, 53)), ('alto', (51, 56))):
        voices[name] = [{'m': pitch, 't': 2 + 2 * i, 'len': 2} for i, pitch in enumerate([pitches[0]] * 3 + [pitches[1]])]
    return {'id': fixture['id'], 'sourceBlob': blob, 'pauses': [[5, 5.5]], 'voices': voices}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dunlop', required=True)
    parser.add_argument('--maddock', required=True)
    args = parser.parse_args()
    print(json.dumps({'dunlop': dunlop(args.dunlop), 'maddock': maddock(args.maddock)}, indent=2))
