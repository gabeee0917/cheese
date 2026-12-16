# Hear two complete saved settings · 17 December 2026

The existing Versions tool now has **Hear A/B**. It auditions the two versions
last selected (or the latest pair), in letter order, with a metrical bar between
them. It reads the saved choices while preserving the working melody, selected
harmony, cursor, undo history, key/tuning and browser stores. Loading/flipping
versions remains a separate editing action.

Both takes use the current tempo, guitar sound and speed, plucked chords and
written note lengths. Their saved grips and explicitly written articulations
remain. Let-ring and strum preferences in the editor are retained; the audition
uses one neutral performance setup. Melody, rhythm, rests, ties, accents and
velocity must match. Different tuning/capo, incomplete positions, missing grips
or older melody-only versions get an explanatory message before playback.
Written trailing rests finish before the separator and at the end of B; a
3–2–1 regression retains its eight-beat final rest in both unit and native tests.
No new storage key or saved-data format is introduced.

The main Stop/Space control, Stop comparison, and leaving the harmonizer stop
the audition. A cancellation predicate in the shared guitar player checks after
asynchronous sound loading, preventing an obsolete preview from starting late
or interrupting a newer performance. Pending/stale completions and audio errors
preserve the working state. No recording/backing data is read for the audition.

## Primary sources and the software rule

Re-opened [Randy Felts, Berklee Press excerpt](https://online.berklee.edu/takenote/reharmonization-simple-substitution/)
and [Paul Schmeling, Berklee, constant-structure reharmonization](https://college.berklee.edu/bt/131/reharmonizing.html).
Felts discusses harmonic roles within a phrase and compares original/substitute
harmony. Schmeling places original and new chord series over one melody.
**Our implementation:** make the complete chosen phrase available for direct
comparison under one playback setup, without replacing the current composition.
Neither source establishes our mood labels. We do not adopt Schmeling's option
of changing incompatible melody notes for this fixed-melody comparison.
This round adds comparison/playback capability, not a new chord-search policy.

## Exact identified melodies and source observations

Read the current published LilyPond scores and re-parsed all selected pitches
and durations; both match the existing fixtures exactly. Key, metre, pickup,
repeated attacks, phrase boundaries and lack of added rests/ties/accents remain.
The source files carry CC0/public-domain dedication. Only fixture source-blob
and verification-date metadata changed; the musical hashes are unchanged.

| Version | Unchanged excerpt | Current checked blob |
| --- | --- | --- |
| [Chubb, Ode to Joy, Mutopia-2009/08/05-528](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly) | Soprano first eight bars; G major, 4/4, 30 notes, no pickup, phrase endpoints 16/32 | `46cb6b64635d1aab2aa599b71cdd2efbe5c7080f` |
| [Dunlop, New Britain, Mutopia-2008/02/19-1283](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly) | Soprano quarter pickup plus seven complete bars; G major, 3/4, 16 notes, lead 2, endpoints 14/24 | `6c0e7012fb8b30b0f3569501c4f37d0e1042aeba` |

Also inspected and re-parsed the accompanying voices at specific joins. Chord
names here are **our reductions of the written voices**, not printed chord
symbols or a claim about every familiar version:

| Source location (aligned quarter beats) | Written observation | Implication for the next musical comparison |
| --- | --- | --- |
| Ode 12 → 13.5 | D bass holds; upper B/G/D becomes A/F♯/D | G/D → D supports a cadential 6/4-to-5 reduction; the change occurs at a written eighth-note onset inside the bar |
| Ode 28 → 29 → 29.5 → 30 | G above held D moves to F♯; the soprano G eighth anticipates a later G/B/D over G bass | Keep the separate G attacks and distinguish a melodic anticipation from the later harmonic arrival |
| Grace 6 → 8 | B/D/G above D bass becomes A/C/F♯ above D | G/D → D7 is a specific source transition, not a rule to harmonize every held note separately |
| Grace 9 → 11 → 12 | G/B over E bass, E/C/G over C, D/B/G over G | Em → C → G offers a source reference for phrase direction and bass continuity |
| Grace 21 | D/D/G above B bass | The source ends this excerpt on a G/B sonority; the final melody pitch alone does not specify the harmonic function or bass |

The audio examples are generated settings, not reconstructions of all source
accompaniment. Full source-reference versus target listening remains open.
These observations keep the internal-cadence and bass/inner-voice questions
traceable rather than equating a chord containing the melody with success.
Jingle Bells, Drunken Sailor and Greensleeves retain their earlier verified
editions; no fresh score re-verification is claimed for those three this round.
No raw score, lyrics, source audio, contact metadata or personal data is added.

## Whole-phrase evidence and actual renders

[The mechanical summary](2026-12-17-audition-summary.json) checks all five familiar
excerpts plus the earlier 3–2–1 regression through actual harmony/arrangement
functions and the app event builder. Four settings per melody retain **24 saved
versions, 548 grips and 48 restores**. The new comparison composes **18 full A/B
pairs** (Diatonic baseline against Borrowed, Jazz and Pedal) with every original
melody and accompaniment event retained, a bar separator and no working-state
or storage mutation. The five familiar tunes have four distinct first routes;
the short control has three. No song-title rule or melody rewriting is used.

[Native audio-render metrics](2026-12-17-audio-summary.json) cover two complete
comparisons at **80 BPM, clean acoustic steel, Smart grips, plucked chords,
melody velocity .82 / generated chord velocity .5**, with no per-take level
normalization:

- Ode: Diatonic (settled baseline target) then Jazz (colour target), B starts at
  **27.05 seconds**, total **53.05 seconds** including release tail.
- Grace: Borrowed (wistful target) then Pedal (floating/open target), B starts at
  **20.30 seconds**, total **40.30 seconds** including release tail.

Rendered through the app's `GuitarLabVault.readyExt/schedExt`, its actual
compile/playEvent synthesis, and native OfflineAudioContext. Both stereo
44.1-kHz/16-bit PCM files are non-silent and contain **zero clipped samples**;
the output gain is the same for both takes (1 in these renders). Reports pin
sources, event/build/core-file hashes and audio bytes. Instrument density still
changes measured RMS; these are not perceptually loudness-matched recordings.
Audio artifacts stay outside public Git. The reusable renderer refuses to
write inside the source repository or replace existing output files. It checks
resolved paths and uses exclusive WAV/report writes. A fresh native render,
unchanged existing-output bytes and rejection of a symlink into the source
repository are verified separately; no existing audio delivery is replaced.

**Rendered: yes, two complete A/B comparisons. Heard/subjectively judged: none.**
Native real-time playback also starts/stops through the actual guitar engine.
This establishes functioning playback/rendering and exact event retention, not
a validated mood, balanced melody, resolved non-chord tone or completed
voice-leading assessment. Earlier warning/cadence/density tradeoffs remain.
Dark/tense, gospel/soulful, complete reference-setting comparisons and permitted
pop/jazz repertoire are still open work.

## Native validation and reproduction

The matching official Chromium headless shell v1234 is available from the
Chrome-for-Testing Google Storage origin on 17 December; its 120,231,126-byte
ZIP matched published MD5 `792047b3c2625d7d4b0fc7c4fc67d7ad`. The earlier blocked
CDN status remains accurate for those earlier runs. This round actually runs
native checks, including ds1 and 390/1440 layouts.

Build, **164 focused/bridge checks**, **113 writing checks** and **52 inline
script parses** pass. hz40 validates both source phrases, exact complete player
events, read-only editor/storage behavior, actual loading cancellation,
transport/Space/navigation stopping and rendered layouts at 390 and 1440.
The earlier hz13/hz19/hz20/hz28/hz38 native checks now pass. Full-suite script
results and any initial failures/retries are recorded separately in the
[native check record](2026-12-17-native-checks.json).

Two native harness corrections avoid false data-loss reports: hz38 seeds its
disposable context once, retaining its own newly saved versions on reload;
bz1 waits for the restore dialog and completed reload instead of fixed sleeps.
The native backup check then retains all seeded items and the test recording
through regular ZIP, compressed/nested ZIP and legacy JSON restoration. The
unmodified phone-percussion check had an intermittent click miss in the broad
run; unchanged main and an unchanged-feature retry passed. No percussion
production code or test geometry is changed; retain this reliability caveat.

A clean public checkout lacked the ignored C3 microphone WAV. The new
`prepare-native-tests.cjs` creates deterministic synthetic C3 plucks only when
that fixture is absent, using an exclusive write; existing files are retained.
The fresh ap2 run then passes at desktop, phone and sideways-phone sizes. No
personal recording is needed or added to Git. `runall.sh` prepares this fixture.
The separate hz15 backing/hum check cannot proceed without the ignored
`backing100.wav`, `hum90.wav` and `hum90_live.wav` fixtures; those tests are not
reported as passing. The public build uses system fonts as documented in
AGENTS.md, so fontui's two embedded-Helvetica assertions fail on this Linux
host; the interface and comparisons are checked using its actual fallback fonts.
The full font scan completes 4,151 desktop and 3,745 phone elements, logging a
file-origin console warning at each size. Those warnings remain explicit in the
native record; they are not a clean pass or a claim about the HTTPS site. The
long runner ended after 76 completed scripts; only its unfinished final font
scan was resumed, preserving all earlier results.

```sh
GL_PUBLIC=1 bash build.sh
node --test hz26.js hz27.js hz29.js hz30.js hz31.js hz32.js hz33.js hz34.js hz35.js hz36.js hz37.js hz39.js wr1.js
(cd writing && node --test tests/*.test.cjs)
node harm/research/prepare-native-tests.cjs
node ds1.js
node bz1.js
node hz38.js
node hz40.js
# Acorn is test tooling outside the checkout.
NODE_PATH=/path/to/test-tools/node_modules node harm/research/audit-versions.cjs --audition --summary
# Use fresh output directories outside public Git.
node harm/research/render-version-audition.cjs --melody=ode-to-joy-chubb-opening --styles=diatonic,jazz --output-dir=/tmp/ode-audition
node harm/research/render-version-audition.cjs --melody=amazing-grace-new-britain-dunlop --styles=borrowed,pedal --output-dir=/tmp/grace-audition
```

Try **Write & develop → Versions → Hear A/B** after saving two harmonizations
of the same line. Continue existing draft PR 3 for Claude's review and merge;
root index.html and live-site publication remain under the existing workflow.
Next: review the rendered phrases against the source-reference observations,
then refine the recorded internal-cadence and voice-leading tradeoffs and
broaden permitted repertoire. Keep subjective listening/mood completion open.
