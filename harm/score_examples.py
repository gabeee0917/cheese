"""Expand identified score fixtures for the existing familiar-example picker.

Times are quarter-note beats. Rests, ties, short slurs and grace pitches stay
written data; no harmony, transposition or octave fitting is inferred here.
"""
import copy
import math


def expand_score(source):
    result = copy.deepcopy({k: v for k, v in source.items() if k != 'bars'})
    notes = []
    measure = source['ts'][0] * 4 / source['ts'][1]
    lead = source.get('lead', 0)
    elapsed = lead
    for bar in source['bars']:
        if not math.isclose(sum(event[1] for event in bar), measure, abs_tol=1e-9):
            raise ValueError('A score bar must retain its written metre')
        for event in bar:
            pitch, length, *markings = event
            if not isinstance(length, (int, float)) or not math.isfinite(length) or length <= 0:
                raise ValueError('A written duration must be positive and finite')
            elapsed += length
            if pitch is None:
                if notes:
                    notes[-1]['gap'] = notes[-1].get('gap', 0) + length
                else:
                    lead += length
                continue
            if type(pitch) is not int or not 0 <= pitch <= 127:
                raise ValueError('A written pitch must be an exact MIDI note')
            note = {'m': pitch, 'len': length}
            connection = markings[0] if markings else None
            if connection in ('tie', 'slur'):
                note['conn'] = 'tie' if connection == 'tie' else 'h'
            elif connection is not None:
                if type(connection) is not int or not 0 <= connection <= 127:
                    raise ValueError('An incoming grace must have an exact MIDI pitch')
                note['graceMidi'] = connection
            if len(markings) > 1 and markings[1]:
                note['acc'] = markings[1]
            if len(markings) > 2 and markings[2] is not None:
                sustain = markings[2]
                if not isinstance(sustain, (int, float)) or not math.isfinite(sustain) or sustain < length:
                    raise ValueError('An explicit sustain must retain the written note')
                note['ring'] = sustain
            notes.append(note)
    for i, note in enumerate(notes):
        if note.get('conn') == 'tie' and (note.get('gap') or i + 1 == len(notes) or notes[i + 1]['m'] != note['m']):
            raise ValueError('A tie must continue the same pitch without a rest')
    if not notes or not math.isclose(elapsed, source['phraseEnds'][-1], abs_tol=1e-9):
        raise ValueError('The score must retain its complete phrase boundary')
    result.update(notes=notes, lead=lead)
    return result
