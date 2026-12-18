"""Read-only verification of the two identified public-domain source versions.

Pass the original downloaded files; no score, MIDI, or recording is written.
Written durations come from notation, not MIDI playback gates/humanization.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import struct

BANK = Path(__file__).resolve().parents[1] / 'fixtures/familiar-melodies.json'


def midi_tracks(raw):
    assert raw[:4] == b'MThd' and int.from_bytes(raw[4:8], 'big') == 6
    fmt, count, division = struct.unpack('>HHH', raw[8:14])
    assert fmt == 1 and not division & 0x8000
    offset, tracks = 14, []
    for _ in range(count):
        assert raw[offset:offset + 4] == b'MTrk'
        size = int.from_bytes(raw[offset + 4:offset + 8], 'big')
        data = raw[offset + 8:offset + 8 + size]
        offset += 8 + size
        i = tick = 0
        running, name, active, notes, meta = None, '', {}, [], []

        def vlq():
            nonlocal i
            value = 0
            for _ in range(4):
                b = data[i]
                i += 1
                value = (value << 7) | (b & 127)
                if b < 128:
                    return value
            raise ValueError('Invalid MIDI variable-length quantity')

        while i < len(data):
            tick += vlq()
            status = data[i]
            if status < 128:
                assert running is not None
                status = running
            else:
                i += 1
            if status == 255:
                kind = data[i]
                i += 1
                length = vlq()
                value = data[i:i + length]
                i += length
                meta.append((kind, value))
                if kind == 3:
                    name = value.decode('latin-1')
                continue
            if status in (240, 247):
                length = vlq()
                i += length
                continue
            running = status
            kind, channel = status >> 4, status & 15
            length = 1 if kind in (12, 13) else 2
            args = data[i:i + length]
            i += length
            if kind == 9 and args[1]:
                active.setdefault((channel, args[0]), []).append(tick)
            elif kind == 8 or kind == 9:
                starts = active.get((channel, args[0]), [])
                if starts:
                    start = starts.pop(0)
                    notes.append((args[0], start / division, (tick - start) / division))
        tracks.append({'name': name, 'notes': sorted(notes, key=lambda n: n[1]), 'meta': meta})
    return tracks


def relative_events(anchor, body, onset):
    letters, pcs = 'cdefgab', (0, 2, 4, 5, 7, 9, 11)
    previous = 7 * (3 + anchor.count("'") - anchor.count(',')) + letters.index(anchor[0])
    denominator, dots, notes = 4, 0, []
    for token in body.split():
        if token in ('|', r'\voiceOne', r'\voiceTwo'):
            continue
        note = re.fullmatch(r"([a-gr])(is|es)?([',]*)(\d+)?(\.*)", token)
        assert note, 'Unsupported notation in the selected voice: ' + token
        letter, accidental, octaves, duration, dot = note.groups()
        if duration:
            denominator, dots = int(duration), len(dot)
        length = 4 / denominator * (2 - 2 ** (-dots))
        if letter == 'r':
            assert not accidental and not octaves
            onset += length
            continue
        step = previous // 7 * 7 + letters.index(letter)
        while step - previous > 3:
            step -= 7
        while step - previous < -3:
            step += 7
        step += 7 * (octaves.count("'") - octaves.count(','))
        previous = step
        pitch = 12 * (step // 7 + 1) + pcs[step % 7] + (1 if accidental == 'is' else -1 if accidental == 'es' else 0)
        notes.append({'m': pitch, 't': onset, 'len': length})
        onset += length
    return notes, onset


def verify_greensleeves(raw, melody):
    blob = hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()
    assert blob == melody['sourceBlob'], 'Different LilyPond version'
    score = raw.decode('utf-8')
    assert 'license = "CC0-1.0"' in score and r'\key a \minor' in score
    assert r'\time 3/4' in score and r'\partial 4' in score and r'\tempo 4 = 160' in score
    upper = re.search(r"melody = \\new Voice \\relative ([a-g][',]*) \{([\s\S]*?)\\bar \"\|\|\"", score)
    lower = re.search(r"harmony = \\new Voice \\relative ([a-g][',]*) \{([\s\S]*?)\n\n", score)
    assert upper and lower, 'The identified verse voices must exist'
    assert melody['lead'] == 2
    soprano, end = relative_events(*upper.groups(), melody['lead'])
    bass, bass_end = relative_events(*lower.groups(), melody['lead'])
    assert [{'m': n['m'], 'len': n['len']} for n in soprano] == melody['notes']
    onset = melody['lead']
    for written, note in zip(melody['notes'], soprano):
        assert note['t'] == onset
        onset += written['len'] + written.get('gap', 0)
    # The repeated pickup starts after the first E ends, and the double bar
    # follows two separately attacked dotted-half As.
    assert [soprano[19]['t'], end] == melody['phraseEnds'] == [26, 51]
    assert soprano[18]['m'] == 64 and soprano[18]['t'] + soprano[18]['len'] == soprano[19]['t']
    assert [n['m'] for n in soprano[-2:]] == [69, 69] and bass_end == end == onset
    assert (bass[0]['t'], bass[0]['m']) == (3, 57), 'Bass has a written quarter rest under the pickup'
    at = lambda events, t: next(n['m'] for n in events if n['t'] <= t < n['t'] + n['len'])
    joins = {str(t): [at(soprano, t), at(bass, t)] for t in (44, 45, 48)}
    assert joins == {'44': [68, 52], '45': [69, 57], '48': [69, 57]}
    return {
        'sourceBlob': blob, 'notes': len(soprano), 'writtenBeats': end - melody['lead'],
        'pickupBeats': 1, 'metre': melody['ts'], 'lead': melody['lead'],
        'phraseEnds': melody['phraseEnds'], 'exactLilyPondEvents': True,
        'closingMelodyAndBassMidi': joins, 'editionSourceCaveat': 'Historical source listed as Unknown',
    }, {'soprano': soprano, 'bass': bass}


def verify(args):
    bank = {m['id']: m for m in json.loads(BANK.read_text())['melodies']}
    shanty, green = (bank[name] for name in ('drunken-sailor-terry-verse', 'greensleeves-fontaine-verse'))
    raw = Path(args.drunken_midi).read_bytes()
    asset = next(a for a in shanty['sourceAssets'] if a['kind'] == 'source MIDI')
    assert hashlib.sha256(raw).hexdigest() == asset['sha256'], 'Different source MIDI'
    tracks = midi_tracks(raw)
    voice = next(t for t in tracks if t['name'] == asset['track'])
    start, total = asset['excerptStartBeat'], sum(n['len'] for n in shanty['notes'])
    events = [n for n in voice['notes'] if start - .03 <= n[1] < start + total - .03]
    assert len(events) == len(shanty['notes']) == 36
    t, deviation = 0, 0
    for note, event in zip(shanty['notes'], events):
        assert note['m'] == event[0]
        deviation = max(deviation, abs(event[1] - start - t))
        assert abs(event[1] - start - t) < .03, 'Written onset disagrees with the source performance'
        t += note['len']
    assert next(v for k, v in tracks[0]['meta'] if k == 88)[:2] == bytes((2, 2))
    assert round(60000000 / int.from_bytes(next(v for k, v in tracks[0]['meta'] if k == 81), 'big')) == shanty['sourceTempo']
    for page, filename in [('printed score, page 30', args.drunken_page30), ('printed score, page 31', args.drunken_page31)]:
        if filename:
            expected = next(a['sha256'] for a in shanty['sourceAssets'] if a['kind'] == page)
            assert hashlib.sha256(Path(filename).read_bytes()).hexdigest() == expected

    green_report, _ = verify_greensleeves(Path(args.greensleeves_source).read_bytes(), green)
    return {'Drunken Sailor': {'notes': len(events), 'writtenBeats': total, 'maxMidiOnsetDeviation': deviation,
                              'gateDurationsCopied': False, 'scorePages': '30–31, manually checked'},
            'Greensleeves': green_report}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--drunken-midi', required=True)
    parser.add_argument('--drunken-page30')
    parser.add_argument('--drunken-page31')
    parser.add_argument('--greensleeves-source', required=True)
    print(json.dumps(verify(parser.parse_args()), ensure_ascii=False, indent=2))
