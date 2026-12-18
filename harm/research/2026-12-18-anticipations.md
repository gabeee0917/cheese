# Anticipations at chord changes · 18 December 2026

**Why this works** and the held grip now explain a supported anticipation. A
short melody note can arrive before the chord it belongs to, then repeat as
the chord enters. Hutchinson's anticipation section and non-chord tone table
show the approach by step and the arrival on the same pitch.
[Puget Sound anticipation](https://musictheory.pugetsound.edu/mt21c/Anticipation.html) ·
[Non-chord tone table](https://musictheory.pugetsound.edu/mt21c/NonChordTonesIntroduction.html)

The analyzer covers separate attacks on a weak part of the beat. It checks the
step into the note, both chords, the written onset and the held guitar strings.
The arrival needs a supporting accompaniment pitch from the new harmony.
An existing chord tone, a sounding pedal or a pitch already present in the
grip keeps its ordinary description. Tied, linked, accented and longer
anticipations are outside this initial recognition rule.

The explanation appears on its existing Why line and the selected held grip.
The two-beat menu now reads **Every 2 beats**. The baseline comparison verifies
that the presentation change preserves the selected options and playback.
Existing saved descriptions are read as before.

## Source versions and musical comparison

| Excerpt | Verified melody and phrase boundaries | Source |
| --- | --- | --- |
| Ode to Joy, Chubb SATB edition Mutopia-2009/08/05-528 | All 30 pitches and durations, G major, 4/4, no pickup. The score's double bars place the endpoints at beats 16 and 32. | [Score](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly) |
| New Britain / Amazing Grace, Dunlop SATB edition Mutopia-2008/02/19-1283 | All 16 pitches and durations, G major, 3/4, quarter pickup with lead 2. The repeated pickup follows the first phrase at 14. The selected excerpt ends at 24. | [Score](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly) |

The source check pins both CC0 score blobs and parses all four voices within
each excerpt. At Ode's beat 29.5, the soprano plays G while F♯/D/D continue.
The separate G attack at beat 30 has D/B/G underneath. This supports an
anticipation in the published setting. [Source record](2026-12-18-anticipation-sources.json)

In the generated Diatonic setting, the early G sits over D7/F♯. The bass rises
F♯2 → G2 as the G repeats, and D3 and B3 are common to both grips. Borrowed
puts that final bass step an octave higher. Chromatic adds E♭ to the held
dominant. Jazz uses G as the 9 of F9 before its G chord. Pedal holds G in the
bass and moves the inner C down to B. These descriptions come from the actual
accompaniment events, while the melody stays fixed.

Grace's last D illustrates a different join. The source bass moves C3 → B2
from beats 20 to 21. The Jazz setting reaches its Gmaj7 grip with B2 at beat
20 and uses those accompaniment pitches under D. Diatonic, Borrowed and Chromatic share a D7 ending
in the selected two-beat routes. Pedal holds G3 underneath. Their earlier
chord choices and the original pickup are visible in the comparison.
[Chord routes and joins](2026-12-18-anticipation-summary.json)

## Validation

The comparison retained **118 settings and 2,734 grips** across five familiar
excerpts and the earlier 3–2–1 case. It checked both grids, five styles, all
voicing positions, phrase joins and exact playback events against `0da59ab`.
The maximum fretted span was four frets.

Native Chromium rendered **30 generated phrases and two complete score
references** with the app guitar engine. Diatonic, Borrowed, Chromatic, Jazz
and Pedal were compared at 80 BPM with clean guitar, plucked chords, melody
velocity .82 and accompaniment velocity .5. These settings were used as
settled, wistful, tense, Jazz and open listening targets. The reference
renders use separate guitar strings for the written SATB parts. Hand reach
was checked on the generated grips. All buffers were finite and non-silent,
with peaks below full scale and common programmed levels.

Subjective listening remains open for phrase direction, melody balance and
mood. The native checks passed at 390 and 1440 and preserved editor and store
bytes. Data safety retained all 34 seeded items through 12 steps. Backup and
recording restoration, saved versions, A/B cancellation, the earlier
harmonizer regressions and Claude's integrated fill check passed. The build,
179 focused and bridge checks, 113 writing checks, and 52 script parses passed.
[Check record](2026-12-18-anticipation-checks.json)

This round used targeted checks. The initial 17 December full run carries the
separate backing and hum WAV limitations, Helvetica assertions, file-origin
warnings and intermittent phone percussion result. [Earlier suite](2026-12-17-native-checks.json)

## Reproduction

```sh
GL_PUBLIC=1 bash build.sh
node --test hz41.js
node ds1.js
node bz1.js
# Build a separate baseline checkout at 0da59ab first.
NODE_PATH=/path/to/test-tools/node_modules node harm/research/audit-anticipations.cjs --baseline-root=/path/to/baseline
reference_file=$(mktemp)
python3 harm/research/verify-familiar-scores.py --ode-source=/path/to/ode.ly --grace-source=/path/to/new_britain.ly --checked-on=2026-12-18 --reference-voices > "$reference_file"
HZ42_SCORE_REFERENCE="$reference_file" node hz42.js
```

Load familiar **Ode to Joy** with **Diatonic**, **7ths**, **Smart mix**,
**Top** and **Every 2 beats**. Open **Why this works** or select the early G
grip near the end. The saved Versions and Hear A/B controls support the
comparison with Jazz or Pedal.

The next experiment is to compare the timing of later chord arrivals and
inner voices against these references, starting with Grace's bass step on its
last D. Listening review, gospel colour and broader permitted repertoire
remain on the plan. The source is prepared in draft PR 3 for Claude's review.
