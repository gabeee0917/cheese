# Accompaniment at written rests · 22 December 2026

In Dunlop’s *Greensleeves*, all four voices release at the end of the verse.
In Maddock’s transcription of Pierpont’s *The One Horse Open Sleigh*, the
bass spans the singer’s short rest inside the verse. These editions support
both releasing and carrying the accompaniment. Hutchinson’s discussion of
phrase completion also gives cadence, measure length and lyric completion
as cues. A rest alone gives too little information to infer a phrase ending.
[Dunlop’s Greensleeves](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1247) · [Pierpont/Maddock score](https://www.gutenberg.org/files/10535/10535-ly/10535.ly) · [University of Puget Sound, Phrase](https://musictheory.pugetsound.edu/mt21c/PhraseSection.html)

**More → Playback → Release chords at rests** releases the generated grip
when a written gap starts. The next shape can enter again at the next
written onset, even if it carries the same harmony. The default carries
the accompaniment as before. A same-pitch tie takes precedence over a gap.
The shared setting applies to **With chords** and both **Hear A/B** takes.
Each authored part still has its own duration and let-ring articulation.
A rolled chord can omit a late string attack to make the release. The
recorded guitar and room retain their decay.

## Verified excerpts

| Edition | Verification | Accompaniment in the source |
| --- | --- | --- |
| *Greensleeves*, Steve Dunlop’s 6/8 SATB hymn setting, Mutopia 1247, CC0, blob `25dc8dea` | 54 soprano attacks in the verse and first refrain phrase. Eighth-note pickup at 2.5, second pickup at 14.5. All four voices rest from 26.5 to 27 and 38.5 to 39. No written ties or accents in these phrases. Times are quarter-note units. | The verse ends with soprano E4 and bass E3. The refrain opens on soprano D5 over bass B3. Both enter together at 27. |
| *Jingle Bells / The One Horse Open Sleigh*, Dave Maddock’s public-domain facsimile transcription, Project Gutenberg 10535, normalized blob `983899b5` | A-flat, 2/4, 14 attacks from the eighth-note pickup through four verse bars. The rest at 5–5.5 precedes two sixteenths. Two E♭s under the final slur remain separate attacks. No accents or ties in the excerpt. | The left hand’s A♭ half note crosses the vocal rest in the second verse bar. The guitar reference uses a triad reduction of the four piano bars and retains the bass hold. |

## Comparison method

Use the clean acoustic guitar at 80 BPM with plucked chords at 70%. Render
both rest settings for Diatonic, Borrowed, Chromatic, Jazz and Pedal, then
compare a second Diatonic option and the score reference in each tune. The
settled, wistful, tense, jazz and open descriptions are listening targets.
The source settings provide benchmarks for texture and phrase joins. The
SATB parts are placed in guitar register with exact score pitches. The
Jingle Bells piano reduction keeps the melody and harmony and adapts the
accompaniment rhythm and octave placement for guitar.

The test checks written events and selected shapes before rendering with
the app’s sample player. The rest measure is the root mean square of the
samples in the second half of the gap, including the room tail. Played and
rendered results are recorded separately from subjective listening.

## Results

| Late-gap RMS with the same Diatonic chords | Carry | Release | Score setting |
| --- | ---: | ---: | ---: |
| Jingle Bells, between the quarter note and sixteenths | .01936 | .00219 | .03049 |
| Greensleeves, verse to refrain | .02003 | .00366 | .00327 |

Across the six generated settings per tune, the late-gap level fell by
18–20 dB in Jingle Bells and 6–16 dB at the Greensleeves join. Jingle Bells
keeps the E♭ pickup and the two E♭ sixteenths while two to four guitar
strings release and come back. The reference keeps A♭ under that rest. The
Diatonic route briefly uses D♭sus2 there, then takes E♭7 into A♭maj7, with
its bass B♭2 moving to A♭2 in the closing bar. The original four-bar setting
goes to D♭ there. The alternative uses the 5 chord with G in the bass
across the same melody notes.

In Greensleeves, Diatonic keeps E2 with D3 and E4 beneath the final sung E4
until the release. It resumes with three strings on the same Bm7 and D5
onset in both settings. The source releases E3, G3 and B3, then puts B3 in
the bass at the next entry. Jazz uses C9 into B7♯5 at the join. Pedal holds
the E bass on either side and releases it during the breath. The final
written rest already falls beyond the last chord event in the carry takes.

All 26 complete renders used the app’s guitar engine. They were finite and
the new settings left sample headroom. All generated shapes in the
comparison had a fretted span of four or less. The rolled regression at
160 BPM released at .0734 s and skipped the pluck scheduled at .125 s. The
earlier 3–2–1 comparison retained the accent and exact events, including
when a same-pitch tie was added across a nominal gap. There was no
subjective listening. These measurements establish the release and the
return of the accompaniment. The mood labels still need listening.

The default matched built main (`7b9242e`) in 210 settings including all
five styles, three harmonic grids, the earlier cases and the 6/8 excerpt.
The comparison matched note events, chord choices, voice assignments and
grip spans. The browser also checked the preference, reload, old save
bytes, both playback routes and the open menu at 390 and 1440 px.

## Reproduce

```sh
GL_PUBLIC=1 bash build.sh
reference_file=$(mktemp)
python3 harm/research/verify-breath-scores.py --dunlop /path/to/greensleeves.ly --maddock /path/to/10535.ly > "$reference_file"
HZ43_SCORE_REFERENCE="$reference_file" node hz43.js
node ds1.js
```
