"""Read-only verification of pinned Chubb, Dunlop and optional Fontaine editions.

Accept original LilyPond files and an explicit --checked-on date. The optional
--reference-voices output supplies the verified excerpts to the render check.
"""
import argparse
import datetime
import hashlib
import json
from pathlib import Path
import re
import runpy

BANK = Path(__file__).resolve().parents[1] / 'fixtures/familiar-melodies.json'


def parse_voice(text, transpose=0, beats=None, count=None):
    text = re.sub(r'\\voice(?:One|Two)|\\bar\s*"[^"]*"', ' ', text).replace('|', ' ')
    notes, denominator, dots, onset = [], 4, 0, 0
    for token in text.split():
        if beats is not None and onset >= beats or count is not None and len(notes) >= count:
            break
        match = re.fullmatch(r"([a-g])(is|es)?([',]*)(\d+)?(\.*)", token)
        assert match, 'Unsupported notation in the selected voice: ' + token
        letter, accidental, octave, duration, dot = match.groups()
        if duration:
            denominator, dots = int(duration), len(dot)
        # Absolute LilyPond pitches include their own accidentals; the key signature
        # does not add a second sharp to an explicitly written fis.
        pitch = 48 + {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}[letter]
        pitch += 12 * (octave.count("'") - octave.count(',')) + transpose
        pitch += 1 if accidental == 'is' else -1 if accidental == 'es' else 0
        length = 4 / denominator * (2 - 2 ** (-dots))
        notes.append({'m': pitch, 'len': length, 't': onset})
        onset += length
    return notes


def verify(ode_raw, grace_raw, checked_on, reference_voices=False, greensleeves_raw=None):
    datetime.date.fromisoformat(checked_on)
    bank = json.loads(BANK.read_text())['melodies']
    for raw, melody in zip((ode_raw, grace_raw), bank[:2]):
        blob = hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()
        assert blob == melody['sourceBlob'], 'Different source version for ' + melody['title']
        assert 'license = "CC0-1.0"' in raw.decode('utf-8')
    ode, grace = ode_raw.decode('utf-8'), grace_raw.decode('utf-8')
    ode_voices = {}
    for name in ['sop', 'alto', 'tenor', 'bass']:
        body = re.search(r'\b' + name + r'\s*=.*?\{([\s\S]*?)\n\}', ode).group(1)
        events = parse_voice(body, 12 if name in ['sop', 'alto'] else 0, beats=32)
        ode_voices['soprano' if name == 'sop' else name] = events
        if name == 'sop':
            phrases = body.split(r'\bar "||"')[:2]
            first, second = (sum(note['len'] for note in parse_voice(phrase)) for phrase in phrases)
            assert [first, first + second] == bank[0]['phraseEnds']
    strip = lambda notes: [{'m': n['m'], 'len': n['len']} for n in notes]
    assert strip(ode_voices['soprano']) == bank[0]['notes']
    assert r'\time 4/4' in ode and bank[0]['lead'] == 0
    grace_voices = {}
    grace_length = sum(note['len'] for note in bank[1]['notes'])
    for name in ['Soprano', 'Alto', 'Tenor', 'Bass']:
        body = grace.split(name + ' =', 1)[1].split(r'\major', 1)[1].split('}', 1)[0]
        grace_voices[name.lower()] = parse_voice(body, beats=grace_length)
    assert strip(grace_voices['soprano']) == bank[1]['notes']
    assert r'\time 3/4 \partial 4' in grace and bank[1]['lead'] == 2
    assert all(r'\key g \major' in score for score in (ode, grace))
    # The repeated quarter pickup follows the first completed phrase on D.
    grace_ending, grace_repeat = grace_voices['soprano'][8:10]
    assert grace_ending['m'] == grace_repeat['m'] == 62 and grace_repeat['len'] == 1
    assert grace_ending['t'] + grace_ending['len'] == grace_repeat['t']
    assert [grace_repeat['t'] + bank[1]['lead'], grace_length + bank[1]['lead']] == bank[1]['phraseEnds']

    at = lambda notes, t: next(n['m'] for n in notes if n['t'] <= t < n['t'] + n['len'])
    report = {'checkedOn': checked_on, 'sourceMaterial': 'CC0-1.0'}
    references = {}
    for key, melody, voices, length in zip(('ode', 'grace'), bank[:2], (ode_voices, grace_voices), (32, grace_length)):
        assert all(events[-1]['t'] + events[-1]['len'] == length for events in voices.values())
        lead = melody['lead']
        ends = melody['phraseEnds']
        late_onsets = [note['t'] for note in voices['soprano'][-3:]]
        if key == 'ode':
            late_onsets = sorted({*late_onsets, 29})
        report[key] = {
            'sourceBlob': melody['sourceBlob'], 'exactMelodyEvents': len(voices['soprano']),
            'metre': melody['ts'], 'lead': lead, 'retainedPhraseEnds': ends,
            'eventsPerVoice': {name: len(events) for name, events in voices.items()},
            'cadenceVoicesSATB': {format(t + lead, 'g'): [at(events, t) for events in voices.values()] for t in late_onsets},
        }
        if reference_voices:
            references[melody['id']] = {
                name: [{**n, 't': n['t'] + lead} for n in events] for name, events in voices.items()
            }
    assert report['ode']['cadenceVoicesSATB']['29.5'] == [67, 66, 62, 50]
    assert report['ode']['cadenceVoicesSATB']['30'] == [67, 62, 59, 43]
    if greensleeves_raw is not None:
        greensleeves = next(m for m in bank if m['id'] == 'greensleeves-fontaine-verse')
        verify_green = runpy.run_path(str(Path(__file__).with_name('verify-modal-sources.py')))['verify_greensleeves']
        report['greensleeves'], references[greensleeves['id']] = verify_green(greensleeves_raw, greensleeves)
    if reference_voices:
        report['referenceVoices'] = references
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ode-source', required=True)
    parser.add_argument('--grace-source', required=True)
    parser.add_argument('--greensleeves-source')
    parser.add_argument('--checked-on', required=True)
    parser.add_argument('--reference-voices', action='store_true')
    args = parser.parse_args()
    print(json.dumps(verify(Path(args.ode_source).read_bytes(), Path(args.grace_source).read_bytes(),
                            args.checked_on, args.reference_voices,
                            Path(args.greensleeves_source).read_bytes() if args.greensleeves_source else None), indent=2))
