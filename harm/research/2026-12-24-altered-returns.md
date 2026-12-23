# A falling blue note over 5 · 24 December 2026

The closing line of Handy’s first *St. Louis Blues* strain uses a different
blue-note gesture from its first two lines. In bar 9 the voice sings
F♯–A–F♯–D–D. In bar 10, after an eighth rest, three B♭ sixteenths fall to
a dotted-eighth A. G arrives in bar 11 and is tied into bar 12. The piano
supports the closing approach with D, F♯ and B♭, then returns to G.
[Pace & Handy, 1914, printed pp. 2–3](https://commons.wikimedia.org/wiki/File:W._C._Handy_-_St._Louis_Blues_(1914,_Pace_and_Handy).pdf)

The 23 December Borrowed alternative supplied the two C7 → G returns but
left this third line at Bm7 → B♭maj7 → Am7 → Gmaj7. Those remain viable
colours to compare. The **blues return** alternative now also offers
D7 → G for the falling B♭–A–G. B♭ becomes the dominant’s ♭13, A its
natural fifth, and G the tonic. This adds the seventh C to the score’s
dominant area; it is our reharmonization, not a literal transcription of
the piano. A directed, tense-to-settled return is a listening hypothesis.

## Source to rule

Handy’s score demonstrates the melody and its altered dominant approach.
Berklee’s guitar instruction explains the dominant’s forward motion,
guide-tone resolution and choosing tensions in their harmonic context.
Our implementation offers a restricted use of that technique, within the
existing Borrowed alternatives. It does not widen general melody-fit
rules or require a minor version of the melody.
[Berklee, Voice Leading for Guitar, “Dominant” and “Voice Leading Chord Tensions”](https://online.berklee.edu/takenote/voice-leading-for-guitar/)

- The key must be major and the vocabulary include sevenths. The current
  window must contain ♭3, then descend a semitone to 2 and a whole tone
  to a held 1 in the next window, in the same register.
- Before that landing, only dominant chord tones and the blue ♭13 are
  accepted. A written rest interrupts the descent. Other authored voices
  must fit the dominant; their events are never replaced.
- If the preceding occupied window supports the same 5 chord, it can
  establish that harmony first. Existing chord slots stay editable.
  The tonic can continue through its written tie. An open final slot
  keeps its previous choice.
- The alternative owns its chord/slot objects. Existing saved versions,
  locks, rests, ties, accents and playback settings use the same formats.
  The normal first suggestions and all other styles keep their search.
- Why names the ♭13–5–tonic relationship. It omits the inherited blanket
  claim that the other notes are passing tones: A is a D7 chord tone,
  and the C7 windows also contain chord tones and colours.

## Rechecked scores and a counterexample

The Handy vocal fixture is unchanged: 34 metered noteheads, five ties,
the opening A♯ grace and the F♯–A slur. Its two-quarter preparation,
75 ms grace interpretation and phrase ends at 10, 18 and 26 remain fixed.
The exact 1914 scan hash is retained in
[the fixture](../fixtures/handy-first-strain.json).

Reinspection corrected the bar-10 piano reduction in `hz44.js`. The score
writes D4 and B♭4 above F♯3, then D3 in the bass. Yesterday’s reduction
used A and C as upper chord tones there. The corrected reference uses
F♯3/B♭3/D4, with the doubled B♭ lowered an octave for the guitar, then
changes the bass to D3. Its upper voices keep the written eighth rest,
three sixteenth attacks, then A3/D4 for the dotted eighth. The new D7
alternative deliberately adds C; the score reference does not. These
are distinct comparisons.

The 1912 Bennett/UCLA edition of *The Memphis Blues (Mister Crump)*
provides a different gesture. The first upper-voice bar on printed p. 5,
after the change to **B♭ major**, is F5 dotted eighth, C♯5 sixteenth,
D5–B♭4–G4–F4 sixteenths. Its blue third is spelled C♯ and rises to D.
There is no pickup, rest, tie or accent in this bar. The test imports
those six pitches and lengths unchanged and does not offer a falling
dominant return. This is a one-bar source counterexample, not a claim
to have verified or auditioned the complete Memphis strain.
A separate disposable boundary test follows that unchanged bar with an
invented held B♭, so rejection is also checked with a home window available.
That added note is not part of the source transcription.
[Bennett score and UCLA provenance](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf) ·
[exact fragment and scan hash](../fixtures/memphis-opening-figure.json)

## Full-phrase comparison

At 80 BPM, clean acoustic guitar, plucked accompaniment at 70%, **2 beats
within each bar**, compare all five ordinary styles, the Borrowed
alternative and a score-derived guitar reduction. Melody events, tempo,
tone and level stay fixed. The familiar controls are Dunlop’s 3/4
*Amazing Grace / New Britain* and Maddock’s 2/4 *Jingle Bells* verse.
Their source editions and exact events remain in the familiar bank.
Settled, wistful, tense, floating and jazz are targets for comparison,
not guaranteed moods.

| Handy closing line | Chords at beats 18, 20.5, 22, 24 |
| --- | --- |
| Diatonic | D7 → G minor → Cmaj7 → Gmaj7 |
| Borrowed standard | Bm7 → B♭maj7 → Am7 → Gmaj7 |
| Chromatic | D/C → B♭maj7 → Am7 → G6 |
| Jazz | E7♭9 → A7sus4 → Dm9 → G6 |
| Pedal | Diatonic route over G |
| Borrowed · blues return | D7 → D7 → G → G |
| Score reduction, at barlines 18, 20, 22, 24 | D → F♯ then D bass under B♭–A → G → G |

The new grip under B♭4 has D3, C4 and F♯4 in the accompaniment. The same
strings support A4. At G4, the accompaniment becomes G2, D3, G3 and B3.
The bass falls seven semitones D3 → G2 and C4 has a semitone resolution
to B3. These measured pitch sets do not imply every inner voice moves
smoothly: F♯4 can merge into the arriving melody register, and the home
grip adds a lower voice. Every generated grip has a fretted span ≤4.
The two earlier C7 → G returns and all melody attacks/ties stay intact.
The score voices are mapped independently into guitar register; the
generated alternatives use the four-fret grip limit.

The final native phrase run rendered **21 full phrases**: the three tunes, five
ordinary settings, an alternative and a score reference each. The
largest floating-buffer peak was 0.875; no nonfinite or over-full-scale
samples appeared. The same player also checked carrying versus releasing
the accompaniment at Handy’s written breath. The Memphis fragment was
checked mechanically in the app, separately from these full phrases.
No subjective listening evaluation was available.

## Verification and reproduction

`hz44.js` checks all 12 transpositions of the closing phrase, the accented
blue note, open ending, triad/minor restrictions, interrupted descent,
wrong direction, octave-displaced arrival and conflicting second voice.
It checks the earlier 3–2–1 case, independent alternatives, saved versions,
native Hear A/B, the original grace/ties, and 390/1440 px layouts.

The public build, 173 focused unit checks and 57 inline-script syntax
checks passed. All 180 earlier settings and 4,110 grips matched main
`afc7765`, including their playback events (five familiar tunes and the
earlier 3–2–1 case across three chord grids). The comparison serializes
objects from separate VM realms before checking equality. The integrated
checks also passed all 113 writing tests. The Grace/Ode source verifier
and Jingle Bells note/pickup/rest verifier were rerun on the identified
score files on 24 December.

The broader shared suite exercised 86 native scripts on the frozen public
build `af1d8c57dce3a5f88f12b9ef007177b80e79e6d140843361b33c56e189346fee`.
The long session ended at `pg4`; the 46 unfinished scripts were resumed
with separate recorded exit codes and full logs. All 46 exited normally.
`fontui.js` still reports two Helvetica assertions, exactly matching
public main `afc7765` under Linux system fonts. The complete font scan
also reports a file-origin console warning once per viewport. This is
not an all-green or uninterrupted full-suite claim.

Final review removed the blues option’s blanket passing-note sentence.
The final public build
`ff5b3556f61eb54f59ea19e28e3fb82d30e4cc9f6052395ff0201c91f8f783a7`
then passed all 173 focused unit checks, 57 script parses, `ds1.js` and
the complete `hz44.js` check again, including the corrected score render,
actual saved A/B playback and expanded explanations at both widths.
Legacy JSON and ZIP/recording restores passed in the broader run. No
personal stores or data formats were changed. Subjective listening stays
open. [Source review and release history](https://github.com/gabeee0917/cheese/pull/9)

For an original player exercise, choose G major, 4/4, 7ths and **2 beats
within each bar**. Open **Type it instead** and apply
`1':2 7:.25 2:.25 5:1.5 b3:.25 b3:.25 b3:.25 2:1.25 1:2`, open
**Borrowed**, and press **Another option**. Compare it with the first
Borrowed setting using the same sound, chord level and tempo.

```sh
GL_PUBLIC=1 bash build.sh
node hz44.js
node ds1.js
bash runall.sh
```

`HZ44_SCORE_REFERENCE` can point to the existing score-voice JSON described
in the 23 December research record to include the two control reductions.
`HZ44_SCREENSHOTS` optionally captures the expanded Why explanation at
both widths. The original exercise above is also entered through its real
**Type it instead** controls in the native test.
Only reusable source and note events are committed; scans, audio and
disposable test stores remain outside public Git.

Next: verify the complete B♭ strain in the 1912 Memphis edition, including
its long slurs, ties and short articulation marks. Compare rising blue
thirds with tonic support and the falling dominant gesture. Check actual
guitar voice entries and register across those contrasting joins before
expanding the rule.
