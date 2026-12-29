# A brief semitone approach into a chord note · 25 December 2026

**Later source correction, 29 December:** the complete-strain fixture below
was subsequently corrected at bar 3, bar 4 and the F4 tie into an inner voice.
Its current moving line has four same-strand ties and 68 metered events.
The earlier counts and measurements in this dated entry describe the old
fixture. See [the corrected reading and new checks](2026-12-29-source-voices.md).
The six-note opening figure and its approach rule are unchanged.

In the 1912 *Memphis Blues*, the first B♭-major bar has F5 dotted eighth,
C♯5 sixteenth, then D5–B♭4–G4–F4 sixteenths. Over B♭, F and D are chord
tones, but the short C♯ arrives by leap. The earlier scorer therefore
treated it as unconfirmed, with the same initial cost as an unsupported
dissonance. A supported unaccented approach need not be a passing note.

## Primary sources and the implementation

[Handy, Bennett edition, 1912, UCLA scan, printed p. 5](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf)
demonstrates the rising C♯–D gesture, its rhythm and tonic support. The
scan SHA-256 is
`5c7c1e85285dd7067b4309b7eecdba78587a56bc2a90f5e9dda56693a6bc548e`.
This is a different gesture from the falling B♭–A–G in the closing line
of Handy's 1914 *St. Louis Blues* control.

[Open Music Theory, “Incomplete Neighbor Tone”](https://openmusictheory.github.io/embellishingTones.html)
describes an unaccented embellishment approached by leap and resolving
by step to an accented stable tone. Its treatment of passing tones
requires stepwise motion between stable tones. These are analytic
distinctions, not instructions to change the melody or proof of a mood.
Our rule admits a deliberately smaller subset of incomplete neighbors:

- Both surrounding pitches must belong to the **current chord window**.
  The middle pitch must be outside that chord, enter by a leap larger
  than a whole tone, and resolve by exactly one semitone.
- Its attack is off the actual metre's pulse, with no written accent.
  It lasts at most half a pulse, reaches the next pulse without a gap
  or overlap, and the resolution lasts at least as long as the approach.
- Rests, ties and unpitched anchors prevent this new classification.
  An arrival across a chord-window change is not inferred from a chord
  that may not yet be sounding. Existing passing/neighbor and opening
  leaning-note rules keep their own scope.
- The classification is `approach`, with a nonzero cost of −0.5, rather
  than the unsupported −2.5. Pulse/duration thresholds and this weight
  are our conservative implementation choices. They are not a rule
  that all short dissonances are harmless, or that an approach must be
  chromatic to the key. The semitone can also occur within a scale.

The rule reads pitches and timing without song/style identifiers. Tests
transpose the source figure through all twelve keys, check the opposite
semitone direction, and exercise compound metre and counterexamples.
Other authored voices keep their separate fit scores. No storage key,
saved format or authored melody/grip is rewritten. The chosen chord grid
stays in place.

“Why this works” describes the actual chord-tone arrival. A held-shape
hint uses the same description without changing the stored grip's old
description. The inherited blanket passing-note sentence is removed
from every affected chord window, including windows beyond the first
three detailed explanations. Edited chords are assessed again.

## Complete strain and familiar controls

[The new fixture](../fixtures/memphis-first-strain.json) transcribes the
first twelve B♭ bars once through, rather than extending yesterday's
one-bar counterexample with invented notes. The upper voice has 72
metered noteheads, five ties and three incoming G5 grace notes before
the final three F5 attacks. The ties produce 67 metered sounding events.
There is no written pickup or upper-voice rest; two silent preparation
beats align the comparisons. The four-bar comparison boundaries are at
10, 18 and 26; they are not all claims of closed harmonic cadences.

The reading preserves the sixteenth and dotted-sixteenth/thirty-second
rhythms, the C♯ and E♮ accidentals, and the cross-bar A♭ tie. Five printed
V marks below the staff are retained as strong attacks, without changing
the written lengths. Seven short paired slurs use the app's legato
connection; the longer phrase slurs are retained separately as source
annotations. The three slashed graces use the existing 75 ms guitar
interpretation. These are explicit playback interpretations, not a claim
that plucked guitar exactly reproduces historical piano articulation.
Every comparison uses the same interpretations and source events.

The contrasting familiar controls remain Dunlop's *Amazing Grace / New
Britain* in 3/4 and Maddock's *Jingle Bells* verse in 2/4, with their
written pickups and the carol's vocal rest. Their pinned source versions
were rechecked on 25 December. Chubb's *Ode to Joy* was also rechecked.
The earlier accented 3–2–1 case and the complete 1914 Handy strain remain
regressions. Sources and reuse information are in the existing
[familiar bank](../fixtures/familiar-melodies.json) and
[Handy control](../fixtures/handy-first-strain.json).

## What was measured

The actual built app compares Diatonic, Borrowed, Chromatic, Jazz,
Pedal and a distinct Borrowed alternative at 80 BPM, clean guitar,
plucked accompaniment at 70%, with **2 beats within each bar**. Warm,
wistful, tense, floating and jazz colours remain listening targets, not
guaranteed emotions. Gospel/soulful listening remains open.

| Memphis opening over B♭ | Main | This change |
| --- | --- | --- |
| C♯ classification | Unconfirmed | Short approach to D on the next beat |
| C♯ contribution | −2.5 | −0.5 |
| Complete segment fit score | 7.38 | 9.38 |
| Selected first chord | B♭maj7 | B♭maj7 |

The five full-strain routes and the first Borrowed alternative matched
main, including their exact playback events and guitar joins. The rule
supports a valid candidate and corrects its explanation; it does not
claim a new audible progression for these already selected settings.
The earlier 180-setting / 4,110-grip comparison also matched main.
Generated shapes stayed within the four-fret reach limit. The Memphis
before/after baseline is the app on main, not a transcription of all the
original piano accompaniment. The separate source-derived references
this round are the 1914 Handy strain, hymn and carol. Complete the 1912
piano reduction before calling a Memphis setting its original harmony.

The sounding accompaniment at the two internal joins was also compared
on both sides of each barline, in all five styles and the alternative.
All twelve paired pitch-and-string join comparisons match main. For
example, at beat 18 (the start of bar 9):

| Setting | Accompaniment just before | At the new phrase |
| --- | --- | --- |
| Diatonic | G3, B♭4 | F3, A4 |
| Borrowed | F3, A3, B♭4 | A2, E♭4, C5 |
| Borrowed alternative | F3, A3, B♭4 | D3, F4 |
| Jazz | B♭3 | E♭4, G4 |

The ordinary Borrowed bass falls eight semitones, while its alternative
falls three and changes the inner-voice density. The Diatonic bass falls
a tone and B♭4 can fall a semitone to A4. These are actual sounding
pitch sets, not a claim that a pitch retained on a different string is
the same continuous voice. They give useful joins for a future listening
comparison rather than declaring every route equally settled.

The complete Memphis comparisons were rendered before and after with
the app's own guitar scheduler. Peaks ranged from 0.986 to 1.0612,
identically on main and this change. Some marked/grace passages exceed
full scale at the default comparison level. This is an existing playback
headroom limitation exposed by the new benchmark, not a passed clipping
check. A separate stem diagnostic measured the Diatonic lead alone at
0.85685 and the accompaniment alone at unity at 0.55383, both without
samples above full scale. The mixed take has six samples above full scale.
The accompaniment slider intentionally does not attenuate an unmixed
solo, so that unity stem is not claimed to be the 70% mixed component.
No subjective listening was available. Inspect headroom at the voice
sum next, preserving the lead's written events, marked attacks and
grace/legato timing, and the player's chosen balance.

## Reproduction and release checks

Build with `GL_PUBLIC=1 bash build.sh`. `node --test hz29.js hz41.js`
covers the source gesture, guards, timing, explanations and retained
descriptions. `node hz45.js` checks the full strain, an alternative,
exact melody/tie/grace/legato/accent events, disposable stored bytes,
and the 390/1440 px explanation layouts. Set `HZ45_BASELINE_HTML` to
the built main page for the before/after renders and
`HZ45_SCREENSHOTS` to a temporary directory for layout images.

`hz44.js` retains its normal standalone checks and now exports its
existing fixture/playback helpers for the new check. Set
`HZ44_SCORE_REFERENCE` to the disposable verified score-voice JSON for
the familiar-reference comparisons. `runall.sh` includes `hz45.js`.

The 178 focused checks, all 113 writing checks and 57 script parses pass.
Native `ds1`, old JSON/ZIP/recording restore, the focused playback/A/B
checks and 390/1440 px layouts pass on the final public build. All 87
native scripts in the broader site run completed on the same unchanged
HTML artifact. Their music, data, playback and layout assertions pass.
Two strict Helvetica assertions in `fontui.js` fail identically on public
Linux main, which uses system fallback fonts and excludes the private
licensed fonts. The full font scan's file-origin console warning also
reproduces on main at both viewports. These baseline limits remain
reported; no browser or native test was skipped.

The tested public HTML SHA-256 is
`0922bad452ffee366e111394f36c17d2738845a877983452a07f2b66fd94a5ea`.
[Source review and release](https://github.com/gabeee0917/cheese/pull/10)
records the tested head and subsequent workflow/public-page verification.

To inspect the small source figure in an empty disposable line: choose
B♭ major, then Type it: `5':.75 #2:.25 3:.25 1:.25 6:.25 5:.25`.
Use a two-beat or bar chord grid, Diatonic, and compare the chord and
held-shape explanations with an accented or interrupted approach. This
test input is the source's six unchanged pitches and lengths; the silent
preparation is unnecessary for this local UI check.
