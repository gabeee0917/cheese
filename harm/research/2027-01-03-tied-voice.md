# Tied melody ownership through a chord change · 3 January 2027

## Sources and fixed material

Started from main `82777d7`, with no open PR or unmerged Harmonizer branch.
PR 15 is merged and was verified live on 2 January. Retain Claude's blues
call, roll-form test repair, audits and 378 licks; earlier handoffs are history.

Re-opened W. C. Handy, [The Memphis Blues, Theron C. Bennett, 1912,
UCLA scan](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf), printed
page 5, first twelve B-flat bars once. PDF SHA-256 is still
`5c7c1e85285dd7067b4309b7eecdba78587a56bc2a90f5e9dda56693a6bc548e`.
The moving voice has 72 metered heads, four same-strand ties, eight short
paired slurs, three incoming G5 graces and the continuing F4 inner-voice tie.
There is no written pickup or moving-line rest. The two preparation beats,
boundaries at 10/18/26, accents and fixture events remain as corrected on
29 December. No new transcription or score bytes are committed.

Also re-opened [St. Louis Blues, Pace & Handy, 1914](https://commons.wikimedia.org/wiki/File:W._C._Handy_-_St._Louis_Blues_(1914,_Pace_and_Handy).pdf),
printed page 2 beneath Slowly through the first two bars of page 3. PDF hash
`807e41fd812858cebf5193144833d18fa94b8ce72375e747354ff28575dfb4a1`
matches the earlier source check. The 34 heads, five same-voice ties, incoming
B-flat4 grace, short F-sharp4/A4 slur, rests, no written pickup and three
four-bar phrases stay fixed. Enlarging bar 9 confirms a counterexample:
its two D4 melody heads are separate attacks, while the piano right hand
ties that pitch. A repeated pitch alone is not a melody tie. Both identified
editions are public domain and more than 95 years old.

Contrasting controls are the existing source-verified Dunlop Amazing Grace /
New Britain pickup/seven bars, the identified historical Jingle Bells verse,
and the earlier accented tied 3–2–1 regression. Their bytes and source positions
are unchanged. No fresh verification of those two editions is claimed here;
the historical Jingle verse is not the modern chorus.

## Source to rule

The scores distinguish one tied voice continuing beneath a later chord from
a separate attack or slur. They do not prescribe guitar strings, four-fret
grips or an emotional result. Our guitar interpretation must retain the
sounding voice without scheduling an accidental generated copy.

The player already merges a same-pitch tied group into one event on the first
written string. The adapter previously let the chosen grip place that voice
elsewhere. PR 15 fixed ordinary attacks but retained physical ties, leaving
eight doubled onsets across six native Memphis settings and some five-fret
whole-phrase spans.

The adapter now supplies the first sounding string for every eligible tied
head, including continuations written at another position. It copies search
inputs; source objects, separate repeated notes, timing, rests, articulation,
harmonic routes, ranking, audio and source placement are unchanged. There is
no song ID, preferred progression or mood shortcut.

The scope is automatic Top voice at Any position. Explicit voice positions,
techniques and incompatible existing physical constraints retain their earlier
path. Unpitched events and out-of-range anchors are not forced. If a new
constraint loses an explicit grip lock that the original search can retain,
the original result wins. Newly chosen anchored grips stay lockable. A failed
constrained search also retains a valid original arrangement.
The original result also wins when every eligible tied head already owns its
sounding string and it satisfies the same grip locks. Correctly placed ties
should not cause incidental revoicing solely because a different search input
would score them differently. Native comparisons exposed this counterexample.

Matching saves bypass generation before this rule. No storage key, format,
optional field or migration is added. Pre-PR-15 records without `melodyOnGrip`
and PR-15 records with it retain exact old playback. An old chosen grip can
therefore retain earlier doubling; fresh generation obtains the new result.

## Matched comparisons and safeguards

Hold 80 BPM, clean guitar, pluck, 70% chords and the bar-aligned two-beat grid.
Compare Diatonic, Borrowed, Chromatic, Jazz, Pedal and a distinct Borrowed
alternative on five cases: thirty settings. Settled, wistful, tense, open and
jazz colours are listening targets, not conclusions inferred from labels.

`hz50` renders complete phrases, records joins/reach and checks picker, undo,
Play and both layouts. It also renders the existing St. Louis guitar-register
reduction of the 1914 bass and principal chord tones as a matched reference.
That reduction changes octaves and omits piano responses; it is not the full
piano transcription or a proposed four-fret grip. The complete Memphis piano
reference remains open.

Native CI builds the exact main base independently. Thirty actual named saves
and five A/B choices made by that old page are loaded through the new UI, in
both older playback formats, at both widths. Full playback creations, real
Play, reload bytes and unrelated seeds must remain exact. The old assumption
that newly regenerated grips themselves equal main is replaced by this
stronger check of retained saved choices.

`hz55` checks the actual adapter/search: single/multi-head ties, different
written positions, separate groups, legacy tie booleans, repeated attacks,
different-pitch connections, written voices, techniques, tuning/capo, rests,
old/new locks, fallback and saved bypass. `hz53`'s optional baseline mode now
compares saved grips and all three flag states against the actual old code.

## Verification and next question

Fourteen new source tests pass within 247 focused tests. hz53's thirteen
tests pass with its external baseline comparison enabled against independently
built main. Eight runner tests and 113 writing tests also pass (368 total).
All 57 built inline scripts parse. Native node ds1
passes with all 29 seeded keys and 37 saved items retained through twelve
steps. Both 390/1440 layouts have no sideways scroll and were inspected.
All thirty native settings pass: doubled melody onsets are 8 → 0 and the
Memphis whole-phrase span is 5 → 4 frets. St. Louis / Amazing Grace / Jingle
verse / earlier cadence retain reach 4 / 4 / 4 / 2 and exact phrase-join
summaries. Each requested route and authored event equals independently built
main. The original-result guard avoids the earlier incidental control revoicing.

Thirty generated full-phrase renders plus the St. Louis reduction contain no
nonfinite or clipped samples. Generated peaks range 0.403306–0.653291; the
reference peak is 0.457873. All 120 old named-save loads and twenty A/B loads
(two widths × two formats) retain complete earlier playback,
reload bytes and unrelated stores. The actual Play control is checked for the
old Jazz Memphis choice in each of the four upgrade contexts. These counts include repeated checks of
the same thirty/five old choices, not 140 unique compositions.

Memphis Jazz now retains C3/F3/B-flat3 at beat 17.75, where the old arrangement
left no accompaniment. Its first join also adds F3; the final F5 accompaniment
remains B-flat3/F4/A4. This is a mechanical continuity observation, not a claim
that the fuller join sounds better. Listen to that re-entry against the
verified phrase and reference before adding another bass or harmonic rule.

Public build SHA-256:
`9db8b0232da6bcc9752792d37bf3734c8b2e1ebbe90608b0a84344225214ab1f`.
The exact published head must pass the broader hosted checklist before merge.
The [review branch](https://github.com/gabeee0917/cheese/tree/harmonizer/tied-voice-continuity)
and its associated PR retain the final tested head, CI, merge and deployment
evidence; local tests alone are not a live-site claim.

An initial synthetic saved fixture lacked normal `ni` indices and was corrected to actual adapter format. The first
upgrade probe stopped at the closed name field; the test now opens My chord
melodies before filling it. A later run passed the new-build renders but timed out
waiting for the old page load event. Two fresh unchanged-main startups then
completed in 5.2/7.3 seconds without page or request failures. The native setup
now waits for DOM readiness and the actual required app APIs; all musical,
playback, layout and page-error assertions remain. No production threshold
was relaxed.

No subjective listening is claimed. Keep VM/native preparations separate:
native St. Louis already fitted four frets and the cadence two; older VM
counterexamples use different source strings. Investigate those tradeoffs,
complete the piano reference and listen to joins before declaring H4 or mood
quality complete. The Jazz re-entry listening comparison remains open; the
measured gap is now filled, so do not repeat the older no-accompaniment finding as current status.


## Hosted checklist follow-up

Hosted [run 53351575350](https://github.com/gabeee0917/cheese/actions/runs/53351575350)
on source head `da0e580` completed all 94 native/legacy scripts on the same
public hash. All Harmonizer, data, ZIP/old-save, recording and playback checks
pass, including the expanded native `hz50` comparison (145.748 seconds).
The two existing Helvetica assertions and two file-origin scan warnings remain
explicit limitations. One other check fails: `ds2` reports a short octave echo.

The Fills source and `ds2` are byte-identical to main `82777d7`. A targeted
native probe reproduces the same false assertion on both independently built
pages: after LCG seed 13, draw 96 in the five-genre cycle is pop with composer
seed 354611172. The original request has seven notes, but repeating its four-note
hook expands the actual configuration to ten. The resulting echo has ten
melody events. `ds2` reads the original requested count from the story settings,
so it incorrectly tests seven against the nine-note minimum.

The supporting test repair reads the current composition's configured count,
falling back to the earlier settings only when absent. The nine-note minimum,
bass-technique assertion and production Fills code remain unchanged. Failure
output now retains both counts and the offending records. This corrects the
measured quantity instead of retrying the random sample until it passes.
The full unchanged-main `ds2` run passes but draws no echo in that portion,
so it misses the counterexample above. The corrected full feature `ds2` run and the pre-push `ds1` run pass; all 29
keys and 37 saved items remain. Final exact-head CI remains the release gate
recorded in PR 16.
