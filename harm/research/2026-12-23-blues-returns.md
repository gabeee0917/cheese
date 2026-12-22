# A blues return to home · 23 December 2026

W. C. Handy uses C in the piano bass while the voice reaches B♭ in the
second and sixth bars of the first strain of *St. Louis Blues*. B♭ is the
melody’s ♭3 in G and the ♭7 of the C chord. In the second bar the short
D♯ introduces E. Later in the bar, A moves down to a long G as the harmony
returns home. The same B♭ shows up three times in bar 10 over a different
piano harmony, with F♯ and D in the bass. That gives a counterexample to
treating every ♭3 as a cue for the 4 chord.
[Pace & Handy score, printed pages 2–3](https://commons.wikimedia.org/wiki/File:W._C._Handy_-_St._Louis_Blues_(1914,_Pace_and_Handy).pdf)

Michael Williams’s Berklee guitar lesson shows that dominant sevenths
can support the 4 and 1 areas in blues. The app uses a smaller rule.
When the melody supports a dominant 4 and lands on a held tonic
in the next chord slot, **Borrowed → Another option** can offer **blues
return**. The ♭3 and another chord tone must be present in the 4 slot.
The 9 and 13 can colour it. A short unaccented semitone pickup must resolve
to a chord tone. The next slot must support a plain tonic. A tie can carry
that harmony through more of the phrase. The rule leaves room for other
harmonies around it and uses the player’s existing chord grid. This is an
optional plagal gesture a listener might hear as bluesy or soulful.
[Michael Williams, Basic Blues Forms, pp. 42–43](https://assets.online.berklee.edu/handbooks/berklee-online-guitar-handbook.pdf#page=42)

## Score edition and timing

- Used the printed 1914 Memphis Pace & Handy voice-and-piano score, starting
  at **Slowly** on printed page 2 and continuing through the first two
  bars on page 3. The scan’s SHA-256 is recorded with the
  [event fixture](../fixtures/handy-first-strain.json). The first verse of
  this edition has 12 two-quarter bars in G. The piano introduction and
  later sections fall outside the excerpt. The source composition and
  edition are public domain in the United States.
- Read the sung staff against barlines and the lower piano staff. The
  fixture preserves 34 metered noteheads, including five ties. The first
  B has an unmeasured A♯ grace. The first F♯ and A of bar 9 are slurred
  together, with two pitches. The two D notes in that vocal bar are
  separate. There are no written accents in the excerpt. The bass and
  chord reduction uses the written piano gestures as its reference.
- In the guitar render, a two-quarter lead supplies room for the opening
  grace. The grace plays 75 ms ahead of its B, and the slur is played as a
  same-string hammer-on. Playback combines the five ties into 29 metered
  events. The phrase boundaries are at beats 10, 18 and 26 on that grid.
  The rest before the second line spans 9.5–10.25, across the barline.
  These rendering choices are fixed across the comparison. The score’s
  **Slowly** marking specifies no numeric tempo.

## Matched comparisons

All settings use 80 BPM, clean acoustic guitar, plucked chords at 70%, and
**2 beats within each bar**. Compare the five ordinary settings, a Borrowed
alternative and a score reference for each tune. The settled, wistful,
tense, floating and jazz settings serve as comparison targets.

| Setting on St. Louis Blues | First join, beats 4.25–8 | Second join, beats 12.25–16 |
| --- | --- | --- |
| Score reduction | C7 → G → G7 | C7 → G with B in the bass → G |
| Diatonic | Am7 → Gmaj7 → Em7 | Dsus2 → Gmaj7 → Am7 |
| Borrowed | A7 → D7sus4 → Em7 | Fmaj7 → Gmaj7 → Am7♭5 |
| Chromatic | Am7 → G7 → Cmaj7 | Dsus2 → G7 → Cmaj7 |
| Jazz | C9 → B7♭9 → Em9 | G13 → C9 → B7♭9 |
| Pedal | Diatonic chord route with a G pedal | Diatonic chord route with a G pedal |
| Borrowed · blues return | C7 → G → G | C7 → G → G |

At the first new join the guitar moves from E2 and C3 to G2 and D3. G3
stays in the grip and B♭3 steps up to B3. The next join carries C3 and
B♭3 under the blue note where ordinary Borrowed leaves the melody alone.
The alternative takes those notes up to D3 and B3 at home. Both tied
tonic notes continue across the next chord window. All the generated
settings kept the melody, original written gaps and onsets. The new route
used a fretted span of four or less. The score references use guitar-register
reductions of the original accompaniment and keep the verified lead pitches
and timing.

A separate render compared **Release chords at rests** through the 9.5–10.25
gap. In the score reduction the C bass and its upper voices enter on the
barline ahead of the singer. In the new guitar take the G harmony can carry
until the pickup, with the release switch available to leave space. The
late-gap RMS went from .01110 to .00077 with release, about 23 dB quieter.
This compares accompaniment timing with the authored notes and chords fixed.

The controls used Dunlop’s 3/4 *Amazing Grace* and Maddock’s 2/4 *Jingle
Bells* verse, alongside the earlier accented 3–2–1 regression. Both tunes
kept their ordinary alternatives. The same blues phrase moved up a whole
tone and kept the interval relation. Triad vocabulary, minor keys, an
accent on the chromatic pickup and a conflicting authored second voice
each blocked the suggestion in the corresponding control case.
[Dunlop’s score](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1283) · [Maddock’s score source](https://www.gutenberg.org/files/10535/10535-ly/10535.ly)

## Verification and reproduction

The app generated 21 full-phrase renders across the three tunes and their
score settings. The highest floating-buffer sample peak was .875. The
sample scheduler placed the opening grace ahead of the beat. Browser
checks exercised both saved takes through **Hear A/B** at 390 and 1440 px.
The previous engine audit matched main (`f6c912a`) across 180 settings. `ds1.js`, the
portable ZIP and old JSON restore, and the earlier playback regressions
passed. The older A/B test now seeds from a separate document on a fixed
test origin, after its file-based reload intermittently timed out.
Subjective listening remains open.

For a short player test, use G major, 4/4, 7ths and **2 beats within each
bar**. Apply `1:2 6:.25 1:.25 b3:.25 2:1.25 1:2`, then open **Borrowed**
and press **Another option**. This original exercise uses the same chord
relationship as the score excerpt.

```sh
GL_PUBLIC=1 bash build.sh
node hz44.js
node ds1.js
```

To include the two control scores in `hz44.js`, set `HZ44_SCORE_REFERENCE`
to a JSON file keyed by fixture ID. Use `referenceVoices` from
`verify-familiar-scores.py --reference-voices` for New Britain. Use
`maddock(path)['voices']` from `verify-breath-scores.py` for the Jingle
Bells piano reduction. The Handy fixture and its piano reduction are
included with the test. The scans and rendered audio stay outside Git.
