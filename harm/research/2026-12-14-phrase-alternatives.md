# Sequences with cadences and grounded first jazz routes · 14 December 2026

Claude merged PR 2 on 13 December and reported two native regressions: the
sequence alternative disappeared in `hz19`, and a first/second Jazz option
began on an approach harmony in `hz20`. This round starts from shared main
`5879df3`, on `harmonizer/phrase-alternatives`. Preserve the merged source and
the newer Explorer, ear-training, Fret Recall, Key Chain and fill changes.

The final pre-publication fetch found Claude's `eee579c` hand-position update
and workflow head `0fb2da8`. Integrated both, retaining both changelog/What's new
entries, and rebuilt/re-ran the 128 focused checks and 50 script parses. The
five audited harmony/arrangement/playback scripts are byte-identical to the
tested build; the core script also matches the comparison baseline. This newer
fill update does not invalidate the musical comparison below. No generated
root page is included in the feature diff against the latest shared main.

## Source → rule → implementation

- [San Francisco Conservatory, Aldwell–Schachter chapter 18](https://sfcm.edu/study/majors/academics/music-theory-and-musicianship/sfcm-theory/online-materials/harmony-supplements/aldwell-schachter-chapter-18)
  presents a sequence as an expansion, distinguishes diatonic from exact
  transposition, and demonstrates departing from repetition to reach a cadence.
  Our implementation retains an already supported closing phrase when another
  repetition would weaken the requested arrival. With three or more figures it
  keeps the final figure from the base route; with two it keeps the final chord.
  Earlier sequential changes must survive, or no new alternative is advertised.
  This is a practical adaptation, not a prescribed number of chords or a claim
  that a cadential sequence always sounds better. The melody never changes.
- [Berklee's core-curriculum glossary, Harmony 2](https://college.berklee.edu/academics/undergraduate/core-music-curriculum/glossary-terms)
  describes secondary/extended dominants through their motion to another chord
  and distinguishes those from modal interchange. We use that forward-directed
  role to offer two initial Jazz routes without approach/diminished openings
  when fitting alternatives exist. This ordering is the app's default design,
  not a prohibition on starting jazz with tension. Later routes retain approach
  openings, and no-fitting-frame cases fall back to the original candidates.

The terminal home/dominant ranking remains in place. Opening filtering happens
on a temporary search layer; cached weights and later unrestricted paths stay
available. A sequence inserted second must retain that opening frame even when
its model came from a later, more adventurous path. Alternative search also
tries another model after a duplicate or
ineligible sequence. The explanation names a sequence's departure into a cadence.
Open/modal requests do not acquire an imposed tonal ending.

## Fixed musical benchmarks

- **Ode to Joy**: Chubb's first eight soprano bars, G major, 4/4,
  [Mutopia source](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly),
  blob `4872ed235211b31fc860add6b539f498b4333d81`, CC0-1.0.
  Freshly re-parsed all 30 pitches/durations, including the dotted-quarter/eighth
  figures. There is no pickup. The two four-bar ends are at beats 16 and 32.
  The first phrase stops on A; the second closes on G. No accents, rests or ties
  are added to the selected source voice.
- **Amazing Grace / New Britain**: Dunlop's soprano pickup and following seven
  bars, G major, 3/4,
  [Mutopia source](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly),
  blob `8c339799c6cc60bc1244324c245a2464407e5cd2`, CC0-1.0.
  Freshly re-parsed all 16 pitches/durations and the quarter pickup (lead 2).
  Retain phrase ends at beats 14 and 24, including the repeated D pickup into
  the second phrase and the final dotted-half D. The fixture is unchanged.
- **Jingle Bells**: retain the previously verified Maddock historical verse,
  [Gutenberg LilyPond source](https://www.gutenberg.org/files/10535/10535-ly/10535.ly),
  A-flat major, 2/4, lead 1.5. Its written rest and short repeated attacks provide
  a contrasting timing control. No new score verification is claimed this round.
- The earlier **3–2–1** case, the exact `hz19` repeated figure, and the four
  `hz20` opening cases are synthetic regression inputs. The older test called
  “Ode to Joy” has simplified rhythm; it is not our verified musical benchmark.

Compare the same fixed excerpts at 80 BPM, clean/pluck, fixed melody velocity,
with note/two-beat/bar chord grids, home/open endings and the existing Plain,
Borrowed, Chromatic, Jazz and Pedal routes. Plain targets settled, Borrowed
targets wistful, Chromatic targets tense, Jazz targets richer colour and open
Pedal targets floating. These are listening hypotheses, not established mood
results. No six-mood comparison or gospel evaluation is claimed.

## Verification and review

To try the review source, build it and open `current.html`, then use Melody
harmonizer's preset picker for the verified familiar tunes. Compare Diatonic,
Borrowed, Chromatic, Jazz and Pedal with the same tempo/tone/level. For the
sequence regression, enter `5 4 3:2 4 3 2:2 3 2 1:2`, choose **On every note**,
and compare the sequence alternative with the first route under **Land home**
and **Leave it open**. Audition the whole phrase; sample playback was not heard
in this environment. Leave your line unlocked to load a disposable example;
loading is undoable and does not replace saved items.

The reproducible command is:

```sh
GL_PUBLIC=1 bash build.sh
NODE_PATH=/path/to/acorn/node_modules node harm/research/audit-phrase-alternatives.cjs --baseline-root=/path/to/built-5879df3
node --test hz26.js hz27.js hz29.js hz30.js hz31.js hz32.js hz33.js hz34.js hz35.js wr1.js
(cd writing && node --test tests/*.test.cjs)
```

`engine-harness.cjs` evaluates the actual built declarations in an isolated VM;
the audit uses the app's own arrangement and playback-event creation functions.
It checks exact melody pitch, onset, written duration, accent, velocity, rests,
melody-on-top and four-fret reach. It records unresolved non-chord-tone warnings
without relabelling them as heard problems or automatically excusing them.
Complete example bass/inner/melody lines and phrase-join snapshots support later
audition. They are generated event data, not rendered audio.

The [mechanical summary](2026-12-14-phrase-summary.json) compares 238 settings
and 3,774 generated grips with the same number at `5879df3`. All exact melody/
playback checks pass; every generated grip stays within four frets. Fifteen
routes change, primarily sequence alternatives and the first two Jazz routes.
Ode's sampled settings remain unchanged; Amazing Grace and Jingle Bells provide
the contrasting changed settings. Neither a song title nor a stored progression
is consulted by the production rules.

The repeated-figure regression now retains a home-compatible sequence in Plain
and Chromatic across all 12 keys: 24 settings, versus zero at the baseline.
All eight first/second Jazz choices in the four `hz20` engine cases now avoid
approach openings (one failed before). Later approach openings survive in
three cases. The earlier 3–2–1, simplified half-cadence and final leaning-note
cases keep their endpoint expectations. These are actual engine checks, not a
claim that the unavailable native browser tests passed.

There is a tradeoff to audition: aggregate unconfirmed-note warnings rise
128 → 129 (105 → 106 beats) across the sampled settings. The extra case is
Amazing Grace, **bar grid / open / Jazz option 2**, melody A4 at beat 20 for one
beat over B minor, before the D5 arrival over E minor 9. A is a possible minor
seventh colour of B minor, but the named triad omits it and the local non-chord
checker cannot establish a stepwise resolution at this window edge. Retain the
warning and compare the complete phrase; do not call it a heard clash, a verified
resolution, or an improvement. The previous second route began B7♭9; later
approach routes remain available. No universal non-chord-tone improvement is
claimed.

Build, 128 focused/bridge checks, 113 writing checks, 50 inline-script parses,
injector syntax and `git diff --check` pass. Twelve new isolated tests cover
cadence preservation, two/three-figure sequences, no false duplicate, all-key
transposition, immutable inputs, fallback, cached searches and open intent.

Native `ds1.js`, `hz19.js`, `hz20.js` and `hz28.js` were attempted and cannot
launch: Playwright's Chromium headless shell v1234 is absent. `/usr/bin/chromium`
is only a launcher and its target binary is also missing. The matching official
headless-shell download returned HTTP 403. Thus native data-safety/UI behaviour,
390/1440 rendered layouts, app audio rendering and listening remain pending.
No full browser-suite pass is claimed. Claude must run those checks and audition
whole phrases before merging. No saved-data keys, formats, recordings, custom
chords, personal melodies or existing saved grips are edited by this change.

Next: finish the native regression checks and listening review, especially the
sequential diminished colours and phrase joins, then resume verified modal/
chromatic examples and familiar reference settings. Retain the earlier density,
guide-tone and bass tradeoffs; the present change is not a completed release or
proof of universal mood/voice-leading improvement.
