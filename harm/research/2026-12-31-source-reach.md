# A reachable grace over a continuing voice · 31 December 2026

## Source and measured problem

[W. C. Handy, *The Memphis Blues*, Theron C. Bennett Co., 1912, UCLA scan](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf),
printed page 5, first twelve B-flat-major bars, once through. The identified
1912 edition is public domain and more than 95 years old. Its source metadata
and enlarged final system were inspected again on 31 December. The cached PDF
remains SHA-256 `5c7c1e85285dd7067b4309b7eecdba78587a56bc2a90f5e9dda56693a6bc548e`.
The score reading, 72 noteheads, four same-strand ties, eight short slurs,
three incoming G5 graces and F4 handoff remain as corrected in
[the source-voice record](2026-12-29-source-voices.md). No score or audio bytes
are committed. This is not a new transcription or a new melody variant.

The score demonstrates a voice continuing beneath a new moving note and
its ornament. It does not prescribe guitar strings, hand positions, a 75 ms
grace or an emotional result. Our implementation must choose positions that
can coexist while retaining that written material. The old one-note-at-a-time
placement did not look ahead to the grace's attack.

At matched 80 BPM on untouched main `6a16e8a`, the native picker places F4
at G10 from beat 23.875 through 24.5, B-flat4 at B11 from 24 through 24.5,
and the incoming G5 at E15 from 24.4 through 24.5. That is a five-fret span.
The following F5 is still at beat 24.5; moving it earlier or changing the
source pitches would not solve the same musical problem.

## Source to general rule

The example loader now preflights the whole written line. There is no song
identifier, pitch sequence or stored preferred progression in the rule.

- Start with the previous string choices. Only failing overlap components
  are searched. Prefer retaining the most written positions, then the smallest
  displacement in frets, then retaining the exit position of a joined group
  as an anchor for the next note; do not refinger a personal composition
  automatically. This local tie-break is an implementation preference, not
  a claim of globally optimal hand motion.
- Model the written sounding intervals, including full explicit sustains and
  merged ties. A continuing independent voice reserves its string until its
  written release, including a grace that begins before the next main onset.
- Check the incoming grace and its main note on the same string, at their
  exact pitches. The player's grace begins at most 0.45 quarter-note beats
  early at any tempo/speed, so preflight uses that conservative window. A
  later tempo change therefore does not silently invalidate a held string.
- Overlapping fretted pitches must fit within four frets; open strings do not
  stretch the fretting hand. Preserve same-string short slurs and tied parts.
  An ordinary moving note may yield its string to an incoming picked grace,
  retaining the existing player articulation. This is distinct from cutting
  an explicitly sustained independent voice.
- Search is bounded to keep loading responsive. A failed search or an
  unsupported line leaves the complete current notes, harmony, history,
  playback and stored data alone; no partial placement is committed. The
  conservative grace window and finite search can leave a line unloaded even
  when a particular tempo or a more extensive search could find another route.

For the measured closing overlap, F4 changes from G10 to D15. Its
0.625-beat sustain, B-flat4 at B11 and incoming G5 at E15 remain. The span is
four frets at the first grace. The preceding B-flat4 also moves from B11 to
G15, keeping the written short B-flat4–G4 slur on one string instead of letting
the guitar compiler join B-flat to a later note on the old string. The
source attacks, durations, rests, ties, accents and phrase boundaries remain
unchanged; two written positions change, not one. This is a fingering change,
not a harmony/mood claim. Ordinary single-line starters retain their complete
earlier note objects and string choices.

An interim placement kept B-flat4 on B11 and moved G4 to B8. That repaired
the short slur but made a seven-fret jump to the continuing F4 at D15. When
equal changes/displacement permit it, retaining the joined group's exit
position instead keeps G4 at G12 and moves B-flat4 to G15. The G4–F4 join
is then three frets; the largest adjacent move in this closing run is five
frets. A small hand shift remains, rather than a claim that the whole phrase
stays in one position.

No storage key, saved format, voice gain, player timing or harmony score is
changed. Existing saved fingerings remain as saved; loading a familiar source
is an explicit action with Undo/Redo. Existing saved variants can retain the
new placement, independently of the source fixture.

The first full-accompaniment audit found an integration regression: a generated
grip could still put the sustain's melody on the abandoned G10 while the
written F sounded at D15, doubling F and recreating a five-fret span at beat
23.875. The arrangement adapter now pins a continuing written voice from its
first attack, as well as while it rings beneath later notes. Written graces
and both ends of a same-string legato/slide use that same physical-string
constraint, preventing a generated melody on another string from doubling
the authored articulation. This uses the existing fixed-note arrangement
path; saved arrangement choices still bypass
generation unchanged. The six blues accompaniments may therefore change,
while the harmonic routes and fixed authored events stay exact.

## Fixed musical comparisons

Use Melody harmonizer → Familiar melodies → **Memphis Blues · 1912 first
strain**. Inspect the last bar in the editor and compare Diatonic, Borrowed,
Chromatic, Jazz, Pedal and a distinct Borrowed alternative. Keep 80 BPM,
clean tone, plucked chords, 70% chord level and the same two-beat bar-aligned
grid. Settled, wistful, tense, open and jazz are listening targets, not
guarantees attached to these controls. The existing blues/soulful question
remains separate; no new Gospel mood control is claimed.

The contrasting fixed controls are the existing Dunlop *Amazing Grace /
New Britain* pickup and seven bars, the Maddock *Jingle Bells* verse pickup
and four bars, and the earlier accented tied 3–2–1 regression. These are the
previously verified, user-provided repository fixtures and edition/source
notes; none is reconstructed from memory or rewritten this round. Their
tempo, pitches, rests, ties and phrase shape stay fixed across settings.

The separate native old/new picker comparison uses each build's own source
loader, rather than substituting the new loader into main. The 24-setting
harmony regression uses identical prepared input on both builds: all routes
and authored events stay exact, all eighteen control creations/joins stay
exact, and six blues accompaniments are checked for the attack/overlap
correction. These measurements answer different
questions and must not be conflated.

## Verification record

`hz51.js` checks the complete blues line, twelve in-range transpositions,
tempo/rate bounds, custom tuning/capo, a held string released during a grace,
open strings, short slurs/ties, five unchanged starter fingerprints, the old
cadence, whole-line failure and Undo/Redo without storage writes. A separate
original two-voice example now fits by moving an earlier E4 sustain before
the later uniquely placed E6; the greedy loader previously returned null.

`hz52.js` exercises the real source picker and Play, actual main's five-fret
counterexample, Undo/Redo, retained harmony variants, reload, old seeded bytes,
native early grace scheduling at 40/160 BPM, and 390/1440 layouts. The reach
auditor is separate from the placement search and reads the actual playback
creation. It measures fretted span and protected-string collisions, not finger
assignment, ease of performance or the complete generated accompaniment.

Initial probe notes are retained: one proposed high-voice control was
infeasible under the conservative grace window and was corrected to the
intended feasible test input; the original failure was not hidden by relaxing
the assertion. The native test's injected old line initially omitted the
editor's pitch-cache field. Its fixture now initializes that field before
taking the exact Undo snapshot, as the earlier source check already does.
No production Undo behavior or test equality was changed to accommodate it.

The public build is frozen as
`6172c6573206df0d1d2a39b4b8b125e3eeb76a3a501f75ce864fddb0fb18d6ca`.
The 220 focused tests, 113 writing tests, 11 bridge tests, 57 script parses
and 348-lick check pass. Native data safety and JSON/ZIP/recording restore pass.
The actual source picker reproduces five frets on main and four on the new
build; source notes 65 and 67 change position. Saved A/B, reload and Undo/Redo
retain exact events, stored prefixes and chosen shapes at both widths.

All 24 fixed harmonic routes and authored event sequences match main for
identical prepared input. All eighteen hymn/carol/cadence control creations
and joins remain exact. Across the six blues settings, the complete last bar,
including generated notes and all three graces, measures four frets. The
generated-grip cap also passes throughout all 24 settings. There are 5/6/5/5
distinct harmonic routes for blues/hymn/carol/cadence among the six settings;
some palette choices converge, rather than six unique moods being guaranteed.
Full-phrase 44.1 kHz renders have peaks 0.4142–0.7742, with no nonfinite or
over-full-scale samples. Separate notes-only source renders retain native
75 ms grace attacks at 40 and 160 BPM. Actual app Play is exercised; no
subjective listening is claimed. Both rendered layouts were inspected.

A separate whole-strain adapter comparison keeps all source events and
harmonic routes equal while reading both builds' actual chosen voicings.
It also checks the new constraint's tradeoffs rather than treating reach as
a complete musical verdict:

| Setting | Main maximum lowest-pitch change | New maximum | Observation |
| --- | --- | --- | --- |
| Diatonic | 17 semitones | 17 | Earlier octave-plus change at beat 14 remains |
| Borrowed | 10 | 10 | No octave-plus change in either reading |
| Chromatic | 20 | 12 | Earlier octave-plus changes at 20/20.25 disappear |
| Jazz | 6 | 22 | New short melody-only gap at 17.75; see below |
| Pedal | 24 | 12 | Earlier octave-plus lowest-pitch changes disappear |

These are lowest sounding pitches at written onsets, including intervals
without accompaniment, not a claim that the bass player leaps to every
melody note. Jazz now leaves B-flat4 alone for 0.25 beat at 17.75, then
re-enters at beat 18 with F3/A4 under F5. Main carried C3/F3/B-flat3 under
that B-flat4. The bass returns C3 to F3 (five semitones); the 22/17-semitone
lowest-pitch changes bracket the brief omission. The new result is sparser,
and its phrase join needs a matched listening/reference comparison before
calling it better. No density or bass-ranking rule was changed in response
to this metric alone. Retain this counterexample with the full piano-reference
question, rather than claiming every mood improved.

The first incomplete sweep used the earlier source-placement integration.
Its strict native comparison exposed the additional short-slur refingering;
an expected-position assertion was corrected after inspecting the written
pair, not by changing the source events. A frozen-build guard stopped that
sweep when the accompaniment fix changed the page. Those partial results
are not a full-suite pass. The fresh integrated checklist completed all 93
scripts on the page identified above, with the documented resume below.
The licks check initially lacked the existing Chromium path; with
that configured it passes without installing or changing any browser.

During the integrated checklist, an accidental same-output rebuild of the
shared test page triggered its frozen-build guard. Completed results were
retained; interrupted/remaining checks resume only after verifying the same
`6172c657…` output. A fresh checkout of the published PR head independently
rebuilds to the complete hash above and passes all sixteen new source tests.
This is a resumed checklist, not an uninterrupted run. The initial Explorer
multitouch assertion failed once while its readout correctly listed C/E/G;
untouched main and an unchanged feature retry both pass the full script.
The original failure log is retained, with no Explorer/test changes this round.

The Ear Trainer balance assertion also failed once with 3 major and 13 minor
draws. Every draw was in the requested pair; its four-of-each random-sample
threshold failed. Untouched main and an unchanged feature retry both pass.
No Ear Trainer/test code changed. The two strict Helvetica assertions
reproduce exactly on main, and the file-origin iframe console warning in
the full font scan also appears on main. The public build intentionally
excludes the licensed font files. These remaining baseline findings are
recorded separately from the passing music, data, playback and layout checks.

The closing-bar assertions were then strengthened to cover the complete last
bar, including all three graces and generated accompaniment. All sixteen
source tests and the 24-setting native comparison pass again on the same
public HTML; no production code changed after the frozen checklist began.

[PR 14](https://github.com/gabeee0917/cheese/pull/14) carries the reviewed
source and final release record, including head/tree, merge, workflow and
live-byte verification as separate steps. The existing workflow alone
commits generated root `index.html`. Only this task's source/tests/docs are
included; other contributors' source and all saved-data formats remain.

## Next musical question

Finish the complete 1912 piano reference (the two-bar reduction is already
done), then compare audible home-root support with useful rootless colour
when a fixed tune ends on 3 or 5. The earlier Diatonic last F5 carried a
home-labelled D3/A3/F4/F5 voicing without B-flat. In the present comparison,
the physical-string handoff leads to B-flat3/F4/A4/F5; all six blues settings
now include the home root at the last F5 (Chromatic omits A4). That earlier
rootless counterexample no longer reproduces here. No cadence-ranking change
or universal preference against rootless harmony is inferred. Test fresh
ending-on-3/5 controls before deciding on a more general home-support rule.
Inspect bass/inner re-entry around omissions and soulful routes.
The new Jazz gap at 17.75 is the first specific re-entry comparison to carry
into that work; compare the source reference, this sparse take and a retained
accompaniment take at one level before changing the omission preference.

This source-placement result does not certify all simultaneous generated
accompaniment, release tails, finger assignments or fast shifts as four-fret
guitar grips. Keep those distinctions and the full-reference/listening limits
visible. Continue the existing task without an end date; the older task stays
paused.
