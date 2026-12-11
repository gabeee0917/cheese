# 8 December 2026: harmonic rhythm across held notes

## Sources and interpretation

[Robert Hutchinson, Harmonic Rhythm, section 9.2](https://musictheory.pugetsound.edu/mt21c/HarmonicRhythm.html)
describes chord duration as distinct from melodic activity and shows different
chord-change speeds. This supports treating the selected harmonic grid as its
own timeline. Deferring a crossed boundary to the next written note onset is
our implementation choice for the existing note-aligned chord editor; the text
does not prescribe this algorithm. Changing harmony during an unsplit held note
remains the separate, existing **Let chords move under long notes** action.

The source-checked editions used here are:

- **Ode to Joy:** [Peter Chubb, Mutopia 528, soprano, first eight bars](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly).
  Read the soprano source; retained its dotted-quarter/eighth endings, G major
  register and 4/4 metre. The earlier `hz20.js` phrase simplifies one ending.
- **Amazing Grace / New Britain:** [Steve Dunlop, Mutopia 1283, soprano](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly).
  Read both Soprano and embedded ABC voice 1. Used the quarter-note pickup and
  first seven complete bars, preserving 3/4, eighth-note pairs and the held D.
- **Jingle Bells:** [Dave Maddock, Gutenberg 10535, verse](https://www.gutenberg.org/files/10535/10535-ly/10535.ly).
  Read `versemelody` lines 121-130. Used the eighth-note pickup plus first four
  verse bars in A-flat major, including the rest and sixteenths. The historical
  chorus differs from the familiar modern chorus, so it is not silently substituted.

These editions declare public-domain status. The small native-event fixtures
retain source identity, credits, excerpt, metre, pickup alignment and verification
notes in `../fixtures/familiar-melodies.json`; they contain no lyrics or copied
accompaniment. Leading alignment silence is explicitly distinguished from the
source pickup. Every comparison used the same exact melody and an 80 BPM setting.

## Defect and change

Previously a new automatic slot required an attack exactly on a multiple of two
beats, or exactly on a barline. A held note, offbeat onset or intervening rest
could skip that instant; later attacks then stayed in the old slot until an
attack happened to meet a later exact boundary.

The automatic modes now compare the time cells occupied by successive written
note onsets. The first onset in a new cell starts a slot. Empty cells do not
create fake notes or slots. Manual and every-note modes keep their old meaning.
No source note is split, moved, shortened, transposed, copied or repicked. Tied
continuations remain tied and can carry a separate chord as they already could.

The change is in `rhythm-grid.js`, called by the real `hzSegments` function and
embedded before the harmonizer by `inject.py`. It applies to any melody; there
are no song-name checks in the algorithm.

## Mechanical comparison

| Exact source excerpt | Earlier two-beat slots | New slots | Observed difference |
| --- | --- | --- | --- |
| Ode to Joy | 16 | 16 | Same positions; source dotted rhythms retained |
| Amazing Grace | 7 | 10 | Slots restored at absolute aligned beats 5, 11 and 17 |
| Jingle Bells verse | 5 | 5 | Pickup, rest, sixteenths and existing slots retained |

In Amazing Grace the aligned pickup begins at beat 2; G begins at 3 and lasts
two beats. B at 5 is the first written note after boundary 4. It now has a new
slot rather than waiting for the later B at 6. The two repeated phrases expose
the same skipped-boundary pattern later in the excerpt.

The built harmony functions were probed with Diatonic as a reference, Borrowed
as a candidate for wistful colour, Pedal for an open/hovering target, and Jazz
for richer colour, two options apiece. These are audition targets, not verified
emotional outcomes. The saved JSON report records the actual chord choices,
pedal values and fallback-clash flags.

Across all three excerpts this generated **24 settings and 480 guitar shapes**.
Each shape's melody pitch matched the source and remained its highest pitch;
the original melody objects stayed unchanged. The three earlier-grid runs were
also generated with the exact old `hzSegments` declaration from commit
`d85c484eca6d5701b633f1027dd9a99b15c3d220`.

**This was a mechanical engine/arrangement comparison. No audio listening or
native-browser result is claimed.** A zero fallback-clash flag does not prove
that every tension sounds good, and pitch preservation alone does not establish
comfortable fingering. Audition and physical/visual review remain necessary.

## Verification and reproduction

- Shared public build succeeds.
- `node --test hz26.js`: 12 checks pass, covering all three real melody
  cases, an earlier 3-2-1 cadence, crossed barlines, rests, ties, manual mode,
  6/8, triplets, unchanged source fields and the built-page delegate.
- `node --test wr1.js`: 11 existing data/bridge/recording checks pass.
- `cd writing && node --test tests/*.test.cjs`: all 113 existing writing checks
  pass. All 47 scripts in the generated page also pass syntax checks.
- `node ds1.js` cannot launch: the required Playwright Chromium executable is
  absent. Attempted browser installation returns HTTP 403 from the official CDN.
  Native harmony/browser suite, live playback and 390/1440 layout checks remain
  pending. No layout or storage code is changed in this round.

For the reproducible engine probe, build and provide Acorn on the Node module
path, then run `node harm/research/audit-harmonic-rhythm.cjs`. It parses actual
built function declarations, omitting page initializers; it is not a browser
emulator. Add `--grid-before=d85c484` to compare the old segmentation. Audited
results are retained in `2026-12-08-engine-audit.json`.

## Next

Audition these fixed-melody settings in a working browser, checking whole-phrase
direction and joins. Add undoable source-attributed example loading to the
existing controls, then use the comparisons to choose the next mood/phrase
scoring improvement. Recheck passing-note support and bass movement rather than
assuming that extra chord slots automatically make a better arrangement.
