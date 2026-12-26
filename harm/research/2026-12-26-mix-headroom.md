# Output room for accented melody and chords · 26 December 2026

The complete 1912 *Memphis Blues* strain exposed peaks above full scale even
with accompaniment at 70%. Its written attacks, graces and legato overlaps
must survive the fix. Reducing the chord setting again would change the
chosen balance. Compressing harder would change the existing dynamic response.

## Sources and the playback rule

[Abigail Aronson Zocher, Berklee: Balance of Volume and Tone Amongst the Fingers](https://online.berklee.edu/takenote/acoustic-guitar-techniques-to-move-past-beginner-level/)
demonstrates attending to the thumb and each finger separately over a repeated
arpeggio. That supports preserving the selected voice balance while comparing
settings. It does not prescribe a digital gain value or establish a mood.

The [Web Audio specification, compressor processing](https://www.w3.org/TR/2021/REC-webaudio-20210617/#DynamicsCompressorNode)
includes automatic makeup gain: placing a compressor on the output does not
establish a sample-peak ceiling. A [GainNode](https://www.w3.org/TR/2021/REC-webaudio-20210617/#GainNode)
multiplies every channel's samples. Our implementation applies a fixed **−3 dB**
gain after the existing dry/wet guitar effects and compressor. This value is
our engineering choice, tested below. It preserves the compressor's input,
the melody/accompaniment ratio, attack envelopes and release tails.

The same output bus receives an imported harmonizer recording after the guitar
effects, both alone and with the line. The recording retains its own volume,
timing and dynamics. It does not pass through the guitar compressor. Ordinary
Play, single-note preview, saved A/B, song flow and scheduled native guitar
playback share the output trim. Click/count-in volumes retain their independent
metronome control. No storage key, format or saved performance changes.
This is the shared native guitar engine, so Vault and picking playback also
receive the trim. Other players retain their existing levels. In particular,
Fills' optional picked backing is 3 dB lower against its separate core-player
lead; this round does not claim a listening judgement of that balance.

## Fixed music and matched comparisons

The baseline is built main `1e0ed1b`, HTML SHA-256
`a5bfa4064bfbab69a4aa599d380c4e02db43d028c3958ca2b5bc75df5bdfb7ed`.
At 80 BPM, clean guitar and plucked accompaniment, the sweep compares Diatonic,
Borrowed, Chromatic, Jazz, Pedal and a different Borrowed option for all five
[familiar bank excerpts](../fixtures/familiar-melodies.json), both Handy strains
and the earlier accented 3–2–1 regression. These remain settled, wistful, tense,
open and jazz listening targets; gospel/soulful comparison remains open.

The pinned Chubb *Ode to Joy* and Dunlop *Amazing Grace / New Britain* sources
were parsed again: 30 and 16 exact melody events, including metre and pickup.
Maddock's *Jingle Bells* verse matched all 14 events and its vocal rest. The
historical Handy PDFs still match the fixture SHA-256 values. The 1912 upper
voice was checked against printed page 5 again; ties, graces, marked attacks
and the existing slur interpretation remain fixed. The new player does not
select harmony or rearrange any note.

An additional Memphis pass compares 70% and 100% accompaniment across the five
settings. Only afterward does a separate 25-case pass compare five guitar tones
and five accompaniment textures at 100%. All 78 before/after creation objects
match after removing generated note IDs: exact pitches, timing, gaps, ties,
articulation, velocities and accompaniment events. The maximum inter-render
peak deviation from the expected fixed scale is below one 16-bit PCM count.

| Full phrase, 44.1 kHz stereo sample peak | Earlier output | Trimmed output |
| --- | ---: | ---: |
| Memphis, Diatonic, chords 100% | 1.143510 | 0.809543 |
| Memphis, Diatonic, chords 70% | 1.061212 | 0.751280 |
| Amazing Grace, Diatonic, chords 100% | 0.773984 | 0.547939 |
| Jingle Bells verse, Diatonic, chords 100% | 0.594779 | 0.421071 |
| Ode to Joy, Diatonic, chords 100% | 0.642984 | 0.455198 |
| Earlier accented 3–2–1, chords 100% | 0.650994 | 0.460869 |

Fourteen baseline cases exceed full scale; none of the 78 trimmed cases do.
The full 1914 Handy strain, hymn and carol also retain their three score-reference
settings and the written-breath comparison: 21 complete setting renders plus
the separate breath control, with the same tempo, sound and level. Memphis
still uses built main as its reference; the complete 1912 piano reduction is
an explicit remaining gap.

`hz46.js` additionally taps both sides of the output gain **within one render**.
Nine comparisons cover 13,005,092 samples, including graces, accents, legato and
tails. Maximum error is below 0.00000003. The test checks all three existing
chord levels and confirms that the control leaves isolated melody and harmony
parts unchanged. Independent DSP renders have small rounding differences;
the simultaneous tap avoids mistaking those differences for changed dynamics.
The same 24 reported settings and isolated-part checks also pass at 48 kHz;
their maximum sample peak is 0.801766, with no over-range or nonfinite samples.

## Reproduction and limits

From the repository root, with Playwright and its Chromium installed:

```sh
GL_PUBLIC=1 bash build.sh
node hz46.js
node hz46.js --48k
node harm/research/audit-mix-headroom.cjs current.html /tmp/headroom-current.json
# Run the same audit against a separately built baseline page to compare events.
node harm/research/audit-mix-headroom.cjs /tmp/main/current.html /tmp/headroom-main.json
HZ44_SCORE_REFERENCE=/tmp/score-references.json node hz44.js
```

The score-reference JSON is produced by the existing pinned-score readers, as
documented in earlier research. Tests use disposable browser contexts and the
app's own sample player. The recording-routing test uses a silent disposable
buffer; it does not edit a personal recording. Playback, old-save byte retention
and no sideways page scroll pass at 390 and 1440 px. The 178 focused checks,
113 writing checks, 11 bridge/recording checks and 57 inline script parses pass.
All 89 native scripts enumerated by `runall.sh` completed on one frozen public
build; full logs and exit codes were retained rather than relying on its
filtered console summary. Data safety, older JSON restore, full ZIP/recording
restore, saved A/B, transport and related regressions pass. The two strict
Helvetica assertions and a file-origin font-scan warning at each viewport
reproduce on untouched public Linux main, which intentionally uses system
fallback fonts. No native checks were skipped.

The wider checklist's random Fills test (`ds2.js`) failed its Octave melody
check once, then passed unchanged on repeat. A fixed-input replay with composer
seed `20261226` produced identical settings, events and status for Single notes
and deliberately chosen octaves on built main and this branch. Unmodified main's
random test also reported a separate Country pedal-steel incidence failure
(0/12). These are recorded separately from the output tests; the Fills source
has not been changed or its assertions relaxed.

## Integrated release check

Main advanced to `7e3a877` during the final pull with the existing Spanish-fill
and repeated-suspension fixes. Both authors' changelog and update entries are
retained. The only changed built scripts are the fill composer, Fills controls
and update list; all six harmonizer/audio modules match the earlier tested
build byte for byte. The final public HTML SHA-256 is
`2ebdb4cc259b28f76de5dbee198a382af444f3793224ae026b31168cb9fcfecd`.

All 178 focused, 113 writing and 11 bridge tests, 57 inline parses and the
entire 89-script native checklist were repeated on this integrated build.
The Fills checks pass in this final run, including `ds2.js`; the fixed-input
replay also matches the updated main. The two Helvetica assertions and the
file-origin font warnings match the recorded baseline. Both 44.1 and 48 kHz
headroom checks pass again, with maximum peaks 0.809543 and 0.801766.

These are floating-buffer sample peaks, not inter-sample true peaks or perceived
loudness. The fixed trim is not a limiter and cannot guarantee a ceiling for
arbitrary dense music or a loud added recording. Audio was rendered and playback
was exercised; subjective listening remains unavailable. The next musical work
is the complete 1912 reference reduction and a source-led gospel/soulful
comparison across contrasting familiar phrases, keeping the chosen balance.

## Resumed integration · 27 December 2026

PR 11 remained a draft after interruption. Main advanced to `e70ac8f` with
Claude's mood-shape and minor 2-5-1 library updates. The feature branch merges
that history, retaining all source and both authors' changelog/update entries.
Only this PR's ten source, test and documentation files differ from main;
generated root `index.html` matches main. The six Harmonizer/audio modules
remain byte-identical to the first tested build. The integrated public HTML
SHA-256 is `452858679e9b00b26be2515cacc14df306d4c93e6fcd014e0e8a1b361a954a1d`.

The 178 focused checks, 113 writing checks, 11 bridge/recording checks and 57
inline parses pass again. The first writing invocation used the repository root
instead of its documented `writing/` working directory; the corrected command
passes all 113 checks. Native data safety, old JSON and ZIP/recording restores,
saved A/B, exact phrase playback, headroom and 390/1440 layouts pass. A fixed-seed
Fills replay again matches the new main's settings, events and status.
The 24 reported headroom settings pass at both 44.1 and 48 kHz, with peaks
0.809543 and 0.801766 and no over-range samples. The three full score references
and generated alternatives render as 21 complete settings plus the separate
breath comparison; the largest sample peak is 0.619213 at the matched 70%
accompaniment setting. The integrated Fills random check also passes this round.
All 89 checklist scripts completed on this frozen public build. Full logs and
exit codes were inspected, with no checks skipped. The only failing assertions
are the same two Helvetica expectations as the untouched public Linux baseline;
the font scan again reports one file-origin warning at each viewport. All other
checklist checks pass. These are baseline environment limits, not a claim that
the complete suite has no failing assertions. Source changes and the integrated
diff were reviewed; PR 11 has no outstanding review submissions or threads.

The continuing musical question is the full 1912 piano reference, including
the written left-hand rests under a continuing right-hand line. Rechecking
printed page 5 shows why a full reference must retain accompaniment releases,
not just chord names. Complete that comparison before proposing another
accompaniment rule or claiming a gospel/soulful listening improvement.
