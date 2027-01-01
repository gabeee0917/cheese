# One written melody, one generated attack · 1 January 2027

## Source and counterexample

Started from main `9474b55`, with no open Harmonizer PR. PRs 1–14 are
retained history. Claude's bossa bass runs, named-technique safeguards,
short-fill change and 358-lick bank remain intact.

Re-read [Handy, *The Memphis Blues*, Theron C. Bennett Co., 1912, UCLA
scan](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf), printed
page 5, first twelve B-flat bars once through. The downloaded PDF again
matches SHA-256
`5c7c1e85285dd7067b4309b7eecdba78587a56bc2a90f5e9dda56693a6bc548e`.
The moving voice, four same-strand ties, eight paired slurs, three incoming
G5 graces and continuing F4 remain as corrected on 29 December. The two
preparation beats are not a written pickup. No score bytes are committed.

Also re-read the identified [Maddock facsimile transcription of Pierpont's
*The One Horse Open Sleigh*](https://www.gutenberg.org/files/10535/10535-ly/10535.ly),
`versemelody`, pickup and four verse bars. Its public-domain header and
[Gutenberg catalogue](https://www.gutenberg.org/ebooks/10535) identify the
reusable source. Download SHA-256:
`a478a2c1c536144038a65af3d71bfe2e3705c25ab8a38f56099bc83fea90fdd7`.
The E-flat pickup, A-flat-major pitches, half-beat rest, pair of sixteenths
and two separately attacked final E-flats match the existing fixture. The
last phrasing slur is not a same-pitch tie. This is the historical verse,
not a claimed transcription of the familiar modern chorus. No fixture
notes, timing, pickup, accents or phrase markers change in this round.

The scores distinguish the moving melody from accompanying and continuing
voices. They do not prescribe guitar strings or prohibit deliberate
doubling. Our narrower implementation rule is that moving the same melody
onto a generated grip must not accidentally schedule a second copy of that
voice. Explicit authored unisons and other written voices remain valid.

On untouched main, the Jazz blues at beat 17 schedules B-flat4 twice:
the written B11 plus a generated E6. At 17.25 and 17.5 it also doubles
D-flat4 and D4. There are 24 such doubled attack onsets in that setting.
This is an event-builder/physical-string mismatch, not a finding that Jazz
is the wrong harmony or that unisons are inherently unmusical.

## General implementation

For a newly generated every-note arrangement, a plain melody playback event
can use the melody string/fret already chosen by its grip. Its sounding pitch
must match exactly in the active tuning/capo. The accompaniment builder then
reserves that actual string, rather than the written editor string. This also
retains legitimate other chord tones on the old string.

Only a copy of the playback event moves. The editor, source fixture, selected
grip, harmony path, note duration, rest, velocity and accent stay unchanged.
There is no song identifier or stored preferred progression in the rule.
No player gain, strum timing, guitar sample or harmony-ranking rule changes.

Conservative exceptions retain physical authorship: ties, incoming/outgoing
legato and slides, explicit sustains, written simultaneous notes, graces,
bends, harmonics, percussion and other string-dependent/unknown techniques.
Notes-only passages, melody-only playback, progression playback and Let ring
also retain their previous behavior. An overlapping authored voice blocks a
move onto its string; incoming graces reserve a conservative 0.45-beat window
before the main note, as in the existing source-placement preflight.

The optional `melodyOnGrip` boolean is attached only after successful fresh
generation. Matching saved arrangements still bypass generation; absence of
the boolean keeps their exact old event builder behavior. New named saves and
A/B versions retain the setting. There is no storage key change, format bump,
automatic migration or rewrite of a personal composition. The same source
builder supports captured A/B playback without loading the editor.

## Fixed comparisons and limits

Compare Diatonic, Borrowed, Chromatic, Jazz, Pedal and a distinct Borrowed
alternative at 80 BPM, clean tone, plucked chords, 70% chord level and the
same bar-aligned two-beat grid. These palettes test settled, wistful, tense,
open and jazz targets; no emotional result is inferred from a label. The
contrasting controls are the existing Dunlop *Amazing Grace / New Britain*
pickup/seven bars and the historical *Jingle Bells* verse, plus the earlier
accented tied 3–2–1 regression. The hymn is the previously source-verified
repository fixture, not a new score verification this round.

To try it: Melody harmonizer → preset line → Familiar melodies → **Memphis
Blues · 1912 first strain** (or the hymn/carol). Choose Smart mix, turn Let
ring off, then compare the palettes or save two Versions and use Hear A/B.
The Jazz run around beat 17 is the measured duplicate/re-entry passage.
Loading an older saved arrangement intentionally keeps its original playback;
fresh generation is the opt-in to the new grip placement.

The native checks preserve all 24 harmonic routes and every authored event.
An explicit opt-out on the new builder exactly reproduces all 24 current-main
creations for identical prepared input. The independent VM comparison also
retains the generated shapes. Both comparisons keep source preparation fixed;
their different source string placements are not mixed into one measurement.

The first VM audit finds 133 ordinary event positions changed across its 24
settings, with doubled onsets falling 144 to 14. Jazz blues falls 24 to 1;
the hymn's six settings fall 3/4/4/4/3/4 to zero; Jazz carol falls 4 to zero.
The remaining VM counts include protected tied-note cases. These are mechanical
counts of equal-pitch melody/accompaniment attacks, not perceived loudness or
listener preference. The separate native report measures 138 to 8 doubled onsets across its 24
settings; the earlier tied cadence retains zero on both builds with those
prepared strings. It must not be reported as the VM total.

At beats 17/17.25/17.5 the Jazz blues now sounds C3/F3/B-flat3 beneath the
single melody instead of dropping B-flat3 and doubling the moving note.
The already recorded melody-only quarter-beat at 17.75 remains, followed by
F3/A4 under F5 at 18. This does not solve or relabel the bass/inner-voice
re-entry question. It must be judged with the full piano reference and
listening, rather than by treating the solo gap as a large bass leap.

The same audit's whole-phrase fretted spans improve or stay equal, but the
blues is not uniformly four-fret: its Diatonic and Borrowed settings still
reach five around protected ties. The complete closing bar remains within
four in all six native settings. No claim of universally playable fingering,
optimal hand movement, improved cadence ranking or a new Gospel control.

The existing notes-only and short score-reference comparisons remain in the
suite. The complete twelve-bar piano accompaniment/reference is still open.
All 24 full generated phrases render through the native guitar engine with
peaks 0.4033–0.6713, no nonfinite or over-full-scale samples and the fixed
source events retained. Actual app Play is exercised. No subjective listening
is claimed.

## Reproducible checks

`npm ci` now installs pinned Playwright and Acorn from the committed lockfile.
This fixes Claude's fresh-checkout `Cannot find module acorn` report. Python
alone still builds the page; npm dependencies are only local test tools.
Use `npx playwright install chromium` before native checks. This environment's
CDN download returned 403; the matching Chrome/headless shell from the official
Chrome-for-Testing storage origin worked with TLS verification intact.

`hz53.js` exercises the actual source and built declarations: ordinary attacks,
the freed original string, old playback, fixed event metadata, source captures,
techniques, ties, intentional unisons, explicit overlaps, incoming graces,
tuning/capo and old/new version validation. `HZ53_BASELINE_ROOT` compares the
same 24 settings with a separately built current-main checkout.

`hz54.js` uses the real Play and named-save UI at 390/1440. New and old-style
named records survive reload with exact playback, old prefixes retained and
unrelated stores unchanged. Existing A/B/reload, JSON/ZIP/recording restore,
source/phrase/headroom and broad regression checks remain in `runall.sh`.
`HZ50_BASELINE_HTML` checks all 24 old playback creations against main while
recording new duplicate counts and rendering the new settings separately.

The frozen public build is SHA-256
`07ead7dca1ac51c3c14549a741c9551e5ce4a2c171392e010faf54ecaf2924e0`.
233 focused tests, a separate thirteen-case current-main comparison, eleven
bridge/recording tests, 58 script parses, the 358-lick check, native `ds1`,
old/new named saves and A/B/reload pass. `ds1` retains all 29 seeded keys and
37 saved items. Rendered 390/1440 layouts were inspected. The existing
font checks reproduce two unavailable-Helvetica assertions on main and
file-origin console warnings; they are not clean font passes.

The broad checklist's original `hz48` equality expected all melody string/fret
fields to stay identical when choosing Notes only. Full playback now uses a
chosen grip, while Notes only deliberately uses authored strings. The updated
check requires exact original positions for selected notes, exact unchanged
unselected events, all pitches/timing/articulation and exact full restoration.
It passes all thirty phrase settings on feature and unchanged main; the
original main test also passes. This is an intentional behavior assertion
update, not a product failure silently waived.

[Draft PR 15](https://github.com/gabeee0917/cheese/pull/15) preserves source
commit `b789cedd3695fd7887b66d63a2376f3901dff6da`, whose tree
`c9e0688a27438dbba5b2f6c7a0227238c7c80470` matches the reviewed local
checkpoint exactly. All seventeen PR file blobs and the actual production
diff were checked; reviews and inline threads were empty. Only documentation
is updated after that checkpoint.

Execution access went offline during the broader checklist. Its last collected
results cover the native Harmonizer scripts, `ds1`, `nk1`, `wr1`, `ch1` and
`bk1`, with the original notes-only assertion resolved by the later passing
feature/main checks above. Remaining broad checks, JSON/ZIP/recording restore
results, the writing suite and fresh published-head validation are unverified
in this round. Do not infer completion from the earlier 31 December release.
Recover the existing logs or rerun the missing checks from PR 15, fetch current
main, integrate any new work and complete the authorized release loop. This
is a technical execution blocker, not a request for routine sign-off. No merge,
workflow deployment or live-byte verification is claimed. The old task remains
paused and no competing automation or site has been created.

A preliminary unit probe overlapped a local rebuild and read an incomplete
page (`Missing built script: assets/harmonic-grid.js`). It was rerun after the
build completed; no assertion was relaxed. The integrated checklist guards
the frozen page hash before every script. One early licks invocation omitted
the environment's browser path and could not launch; the configured native
358-lick check passed. Neither setup failure is represented as a test pass.

## Next musical question

Plan tied groups on a consistent grip string from their first attack and
through their written release, without rearticulating the tie or losing an
independent voice. Compare the remaining protected-note unisons and five-fret
blues spans against the full reference and new contrasting melodies. Keep
older saved fingerings exact. Continue the full piano reference, subjective
audition and the unresolved Jazz re-entry/soulful-route question. The existing
ongoing task remains active without an end date; the older task stays paused.

## Reconnection and portable PR checks

The original results were recovered. ZIP/old-JSON/recording restore completed
before the first disconnect. A fresh checkout of published head `a14f9de`
builds to the same frozen HTML and passes native `ds1`, named-save playback at
both widths and all thirteen focused current-main comparisons. The resumed
suite retained completed results and continued with independent disposable
browser contexts; execution access disconnected again during later checks.
No completed checklist is inferred from an interrupted process.

The Ear Studio `ev1` drone peak sample reported 1.27× on feature and 1.53× on
unchanged main against its 1.6× threshold. An unchanged feature retry measures
1.99× and passes that assertion. Its source and test are identical on both
builds. This is a reproduced sampling finding, not an asserted Harmonic audio
regression; no threshold or Ear Studio production code was changed.

`ci-checks.cjs` discovers the existing runall checklist instead of maintaining a
second test list, freezes the built-page hash, checks exit codes and printed
FAIL/ERRORS/PAGEERR output, and retains per-check logs. Only the two exact
missing-Helvetica assertion categories are recorded as known limitations.
The eight planning/classification tests passed a V8 preflight; real Node and
native execution of this new wrapper are still pending GitHub CI.

The new workflow applies only to Harmonizer pull requests, installs the pinned
dependencies and Chromium, builds the public page, runs focused/writing tests
and all 94 native/legacy scripts in four separate runners, and uploads text/JSON
reports only. It uses read access and does not change the existing page-build
workflow. Installation follows the [official Playwright CI guidance](https://playwright.dev/docs/ci-intro)
and [Node setup action](https://github.com/actions/setup-node). Actual CI run
results must be reviewed before readiness and merge.

A separate VM-only tie trial motivates the next musical question: retaining
the written string for an entire tied group removes the remaining doubled
onsets in both blues excerpts. The audited whole-phrase span falls from five
to four in the affected Memphis settings and nine to four in the 1914 St.
Louis control. One earlier Borrowed cadence widens from two to four frets.
This trial is not shipped or listening-validated; native articulation, old
saves and the complete reference still need checking before adopting it.

Current main advanced to `e82ae22` with Claude's funk octave bass. Its source,
tests, changelog and generated index are retained by the feature integration;
the two shared text conflicts retain both contributors' entries. This changes
the combined public-page bytes. Earlier `07ead7...` results remain the earlier
frozen checkpoint; hosted CI must validate the later integrated build and its
new hash before readiness/merge. No generated page is committed by this work.

## 2 January: recovered hosted evidence and latest integration

The completed [hosted run 53041464271](https://github.com/gabeee0917/cheese/actions/runs/53041464271)
validates head 8d8cb1a: all 94 native/legacy scripts and the three unit groups
(eight runner, 233 focused, 113 writing tests) pass. The logs explicitly retain
the two unavailable-Helvetica assertions and file-origin font-scan warnings.
The native shard containing ev1 passes the unchanged volume test; neither its
threshold nor Ear Studio production code was altered.

Main subsequently advanced to 76f1602. The feature branch retains the new soul
walk-up, funk work, both Fills test repairs, 368-lick bank, generated main page
and all release entries. Only the two shared text insertions needed manual
resolution, preserving both contributors' content. This later integration
needs its own public build and test results; the preceding green run is not
represented as a full sweep of these later bytes.

The strict runner now prints the built-page SHA-256 in the job log. The final
head, integrated native results, merge parents, existing page-build/Pages runs
and observed live version are recorded in PR 15. Earlier pending/offline notes
are historical checkpoints. No personal data or recording is used, no new save
key is introduced, and only the existing workflow commits generated index.

The 2 January integrated public build is SHA-256 `d68098045263a792f61e554bb5393c96d7ea323f8578b7b451c99e49ee50d993`. Native node ds1 passes before publication: all 29 seeded keys and 37 saved items survive. The eight runner tests also pass locally. Hosted checks for the exact published head remain the gate for readiness and merge; PR 15 records their final results and deployment evidence.
