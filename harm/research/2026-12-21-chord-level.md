# Chord level under the melody · 21 December 2026

The densest bar-aligned *Greensleeves* grips went slightly above full scale in
the previous app renders. The audible question is how strongly the picked
chords should speak under the tune. Abigail Aronson Zocher's Berklee
fingerstyle exercise compares the thumb and fingers' volume and tone over a
repeated arpeggio. In this app, the melody keeps its velocity and articulation.
An external player option can play the generated chord voices at a lower gain
after sample selection and before the shared guitar effects.
[Berklee Online, Balance of Volume and Tone Amongst the Fingers](https://online.berklee.edu/takenote/acoustic-guitar-techniques-to-move-past-beginner-level/)

In **More → Playback → Chord level**, 70% gives the tested takes headroom,
85% keeps more backing level, and 100% reproduces the previous mix.
**Hear A/B** reads one shared level for both saved takes. Melody-only
playback, notes written into the melody, and chord-only loops use their
original levels. The player applies the setting to an in-memory copy.
The existing view preference also retains surrounding fields when the level
is changed and reloaded.

## Score checks

The source check parsed all 38 Fontaine, 16 Dunlop and 30 Chubb melody events
again. It matched the pitches, lengths, onsets, metre and pickup. The selected
score excerpts have no written melody ties or accents. The Fontaine lower
voice rests during the opening pickup. Musical controls include the previous
3–2–1 case and the trailing-rest A/B test.

| Excerpt and pinned edition | Phrase joins |
| --- | --- |
| [Fontaine, Greensleaves](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=109), source blob `7b684d51` | Phrase ends 26 and 51. The written lower voice carries E3 under the pickup at 26 and moves E3 → A3 at 45. Diatonic keeps E2 through 45 then lands on A2 at 48. Jazz has A2 at 45. |
| [Dunlop, New Britain SATB](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1283), source blob `6c0e7012` | Phrase ends 14 and 24. The score has C3 → B2 and F♯3 → G3 under the last A → D. The Diatonic grip has D3 → B2 and retains F♯4. |
| [Chubb, Ode to Joy SATB](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528), source blob `46cb6b64` | Phrase ends 16 and 32. G enters before the tonic at 29.5 and repeats at 30. The Diatonic grip gives the early G the same anticipation at both accompaniment levels. |

## Matched app renders

At 80 BPM, clean acoustic guitar, and plucked accompaniment, Diatonic,
Borrowed, Chromatic, Jazz and Pedal were rendered for the three tunes and
3–2–1 at 390 and 1440 px. Those are the settled, wistful, tense, jazz and
open comparison settings. The two longer-hold alternatives and the three
score settings bring the total to 47 pairs at 100% and 70%. Within each
level, the programmed melody and backing levels are shared across settings.
The two isolated parts of the 3–2–1 regression also matched at both levels.

| Complete setting, 44.1 kHz sample peak | 100% | 70% |
| --- | ---: | ---: |
| Greensleeves Diatonic | 1.029 | 0.863 |
| Greensleeves Jazz | 0.998 | 0.841 |
| Amazing Grace Diatonic | 0.774 | 0.656 |
| Amazing Grace longer holds | 0.774 | 0.649 |
| Ode to Joy Diatonic | 0.643 | 0.595 |
| 3–2–1 Diatonic | 0.651 | 0.598 |

All 47 new-mix takes were finite and below full scale. At 48 kHz, the matching
Greensleeves plucked take measured 1.027, 0.947 and 0.867 at 100%, 85% and
70%. After the plucked comparison, the same Diatonic take was rolled up and
peaked at 0.614, 0.587 and 0.571. Three full-level renders from built main
and this build matched to one 16-bit PCM count after mono conversion.

These are floating-buffer sample peaks. The browser allows out-of-range
samples in a floating buffer. The tests measure neither inter-sample true
peaks nor perceived loudness. Playback was exercised and the phrases were
rendered. Subjective listening remains open.
[Web Audio API, AudioBuffer](https://webaudio.github.io/web-audio-api/#AudioBuffer)

### A second Greensleeves edition in 6/8

A disposable comparison used Dunlop's SATB edition from blob `25dc8dea`.
From the key declaration through the first written rest, all four voices
span 24 quarter-note units before the rest. The soprano has 37 attacks,
an eighth-note pickup, and an eighth-note rest before the refrain. Keeping
the pickup at beat 2.5 gives a second phrase pickup at 14.5 and a breath
from 26.5 to 27. The render compared the five settings and the score at both
levels. The score and Jazz keep bass E3 through the last E attacks. Diatonic
keeps E2 there, with a peak of 0.909 at 100% and 0.813 at 70%. The next
comparison will include the refrain's entrance on the far side of that breath.
[Dunlop, Greensleeves hymn setting](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1247)

## Regression and reproduction

The engine audit matched all 180 settings with built main at `1205eb8`.
It checked bass and inner pitches at the joins, chord and non-chord choices,
the melody and accompaniment events, and fret spans of at most four for the
generated grips. Chromium passed `ds1.js` with all 37 seeded items through
12 checks. Full ZIP, recording and old JSON restores passed. The 390 and
1440 px checks cover the new preference, reload, exact A/B events, ordinary
playback, cancellation and width. The public build, 173 harmonizer tests,
113 writing tests, 57 script parses and 24 further targeted browser scripts
passed.

```sh
GL_PUBLIC=1 bash build.sh
reference_file=$(mktemp)
python3 harm/research/verify-familiar-scores.py --ode-source=/path/to/ode.ly --grace-source=/path/to/new_britain.ly --greensleeves-source=/path/to/Greensleaves.ly --checked-on=2026-12-21 --reference-voices > "$reference_file"
HZ42_SCORE_REFERENCE="$reference_file" node hz42.js --compare-levels
node hz40.js
node ds1.js
```
