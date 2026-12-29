# Written graces and the voice that continues · 29 December 2026

The next source audit found errors in the stored 1912 upper line before a
complete piano-reference comparison could be trusted. This change corrects
that input and adds it to the existing Familiar melodies picker. The same
source loader now preserves incoming grace pitches and explicitly sustained
voices. No song identifier enters the placement or harmony rules.

## Primary source and corrected reading

[W. C. Handy, *The Memphis Blues*, Theron C. Bennett Co., 1912, UCLA scan](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf),
printed page 5, first twelve B-flat-major bars, once through. The original
1912 edition is public domain and over 95 years old. The cached PDF remains
SHA-256 `5c7c1e85285dd7067b4309b7eecdba78587a56bc2a90f5e9dda56693a6bc548e`.
The complete page and enlarged systems, including the inner-voice handoff,
were inspected again on 29 December. No scan or recording is committed.

| Written location | Earlier fixture | Score reading retained now |
| --- | --- | --- |
| Bar 3, second and third noteheads | C-sharp5 tied to another C-sharp5 | C-sharp5 sixteenth slurred up to D5 sixteenth |
| Bar 4, fourth notehead | F5 eighth | G5 eighth |
| Last F4 of bar 11 into bar 12 | Moving F4 ended after its thirty-second; curve recorded as a phrase slur | F4 ties into the inner voice beneath the new B-flat4, lasting 0.625 quarter-note beats in total |
| Three small closing G5s | Grace MIDI metadata existed only in research inputs | Same written grace pitches become actual editor/player grace events |

The moving line still has 72 metered noteheads. Four same-strand ties produce
68 metered events; eight short paired slurs use the established guitar-legato
interpretation. The separate F4 handoff rings from beat 23.875 through 24.5,
while B-flat4 attacks at 24. This is a sounding written voice, not an added
generated chord. The three slashed G5 graces retain the existing 75 ms incoming
interpretation before their F5 attacks. Those timing/articulation choices are
guitar interpretations, not a claim to reproduce piano touch.

There is no written pickup or moving-line rest. Two silent preparation beats
remain a comparison convenience, clearly identified in the caption. Boundaries
10, 18 and 26 retain the four-bar groups. The remaining piano accompaniment
is omitted; this is not the complete original piano harmony. The two-bar
reference for bars 7–8 remains valid and unchanged. The full twelve-bar piano
reference stays open.

The earlier 25–29 December Memphis render records used the old fixture. Their
software before/after measurements remain records of that input, but must not
be cited as exact performances of the corrected score. The earlier hymn,
carol, 1914 blues and original regression inputs are unchanged. The new
comparisons use the corrected line on both app versions; a source correction
is not described as reharmonizing the same input.

## Source to reusable behavior

The score shows that an incoming grace has a pitch of its own and that a
written voice can continue after the moving line attacks elsewhere. The
implementation preflights the whole source line before replacing the editor:

- A grace and its main note must fit the same string at their exact pitches.
  An alternate fitting string can be chosen; pitches are never octave-shifted.
- An explicit sustain reserves its string until its written end. The new
  moving note uses another string, preserving the F4 handoff and analogous
  source material in other keys or tunings.
- An unsupported pitch/grace leaves the current notes, harmony, history and
  playback alone. A successful explicit load keeps the existing Undo/Redo,
  tempo, sound and storage behavior. No key or save format changes.

The generic score-bar reader expands metre, initial/internal rests, ties,
slurs, accents, grace MIDI and optional full sustains. The starting line is
expanded from the same fixture used by the research checks, avoiding a second
hand-copied note list. It adds one item to the existing picker; the previous
five example objects remain exact. Ordinary note placement without source
graces or held voices retains its previous score and choices.

## Fixed comparisons and verification

Use Melody harmonizer → Familiar melodies → **Memphis Blues · 1912 first
strain**. Compare at one tempo/tone/level; Undo returns to the earlier working
line and grips. The checked setup is 80 BPM, clean guitar, plucked chords,
70% accompaniment and two beats within each bar.

The complete corrected strain, Dunlop's Amazing Grace/New Britain, Maddock's
Jingle Bells verse and the earlier accented tied 3–2–1 control each receive
Diatonic, Borrowed, Chromatic, Jazz, Pedal and a distinct Borrowed alternative.
Settled, wistful, tense, open and jazz remain listening targets; the retained
1914 blues comparisons support the separate blues/soulful question. No mood
is guaranteed by a label. Native app Play is exercised separately from complete
phrase rendering through the native guitar compiler and OfflineAudioContext.
No subjective listening assessment is available.

`hz49.js` covers exact source/playback events, twelve transpositions, custom
tuning/capo, alternate-string grace placement, unsupported/malformed late
graces, deep copies, Undo/Redo and score-reader guards. `hz50.js` exercises the
actual picker and Play control at 390/1440, old stored bytes, exact restoration,
24 complete settings and native early grace attacks. Its optional baseline
uses the same corrected written input and source-placement adapter on both
builds; it does not substitute any harmony or arrangement implementation.

## 30 December integration and retained findings

The scratch checkout survived a workspace interruption. The prior release,
[PR 12](https://github.com/gabeee0917/cheese/pull/12), was already merged and
live; it was not recreated. No PR remained open at this round's status check.
The feature integrates main `f37f208e5a9ba1aa018f859602c504ba6f2c0972` and
retains the gospel/blues bass runs, fallback lick correction and 338-lick bank.
The actual incoming diff was reviewed; its source files and release entries
are retained. Root instructions, changelog and maintenance notes were read
again. The score's first three systems were also re-read on 30 December;
the cached source hash is unchanged.

The first frozen public build, integrated with main `f37f208`, is SHA-256
`2ce680ce210a60361e3410fab6bf3c07451766ba988998f23ec8b88f8ba90cbd`.
Untouched main builds byte-for-byte to its generated `index.html`, SHA-256
`3234839758ebcac8c1656abf22a40f818424c56fef11623454188dc20703de27`.
The focused suite passes 204 tests, the writing suite passes 113, all 57
inline scripts parse, and `node ds1.js` retains all 29 seeded keys and 37
saved-item markers through its 12 checkpoints. The 338-lick check passes.
Only disposable fixtures and browser profiles are used.

The 29 December broad run was interrupted after 11 recorded completions; it
was not a completed full-suite run. Its rest-control locator timeout passes
unchanged on a quiet integrated-build retry at both widths. The piano-reference
test exposed a separate input-allocation limitation: the new moving-line
positions left too few strings for four independent piano parts. That
reference now reserves the top two strings for its moving line, with a strict
equality check on every pitch, onset, duration, accent and technique before
adding the same four source parts. This only refingers the keyboard-source
reduction; it neither changes generated guitar voicings nor removes a part
or relaxes an assertion. Its complete broad-check results are recorded below.

The first source-picker test also exposed an uninitialised `_m` cache in its
disposable earlier-line fixture. Initialising that fixture as the actual editor
does restores the strict Undo comparison; production Undo code and assertions
remain unchanged. An initial auxiliary lick check used the unavailable default
browser path; it passes with the existing installed browser path. These initial
findings are retained rather than counted as passed runs.

An actual-engine source-loader comparison on the earlier main demonstrates
the general defect and improvement: three metered source graces produced zero
playable grace events before and three after; a separate original held-voice
exercise retained 0.5 beats before and its written 2 beats after. These are
mechanical event/duration observations, not listening. Same-corrected-input
native harmony comparisons and unchanged-default comparisons are tracked
separately from this loading improvement.

The completed native source check compares 24 full settings across the corrected
Memphis line, Amazing Grace, Jingle Bells and the earlier regression. All written
events and native grace attacks remain exact; generated grips stay within four
frets. Render peaks range from 0.4142 to 0.7742 with no nonfinite or over-full-scale
samples at the matched level. Each melody has five or six distinct chord-path
signatures, including a distinct Borrowed alternative; that measure alone does
not establish perceived mood. The same corrected input produces identical
complete harmony, playback creations and phrase joins on main and feature.

Separately, 358 unchanged-default settings / 8,214 grips match current main in
complete harmony, shapes and playback. Native passage checks pass all 30
before/after fixed phrase pairs plus the two-bar score reference, including
Undo/Restore, saved A/B/reload and original-save retention at both widths. Fresh
390/1440 source-caption screenshots were inspected with no sideways scroll.
The 11 bridge/recording tests also pass: 328 focused/writing/bridge checks in
total. All 92 scripts in the native checklist completed on this frozen build.
After the supporting input-clock repairs described here, the remaining findings
are the reproduced Helvetica assertions and file-origin font-scan warnings.

The broad neck check initially missed C3 in its simulated three-finger chord.
Its three "simultaneous" downs were separate driver round trips followed by
another delayed read; production highlights last 480 ms and the recent-note
readout lasts 1.2 s. The supporting test now dispatches all three downs and
captures the unchanged assertions in one browser-clock burst. The complete
feature neck check passes, and that exact three-note assertion passes on both
feature and untouched main. Main's separate earlier ring-flash assertion
expired under load; that is retained as a different initial finding, not
claimed as a reproduction of the three-note assertion. No neck/audio/UI
production code or assertion was changed. Both main font checks also completed,
retaining the expected two strict Helvetica findings and file-origin warning
per font scan; font files remain intentionally excluded from the public build.

[PR 13](https://github.com/gabeee0917/cheese/pull/13) holds the reviewable source
and release record. Its initial source tree
`a4937f63f25566aefc9f334a9f36a2b1452d97cc` was verified against the local
integration, and every changed blob was checked against GitHub. Generated
`index.html`, private backups, recordings and scan bytes are absent from the
feature diff. The latest-main integration is recorded below. Exact source-head,
merge and deployed-byte evidence belongs to that PR's release record.

The older rhythm-input check also lost one tap on untouched main `669a274`;
an unchanged feature retry lost two. It mixed driver wall-clock waits with a
recorder measured by AudioContext time, allowing early or late/collapsed taps.
The supporting check now waits for the recorder's count-in on its own clock
and sends the same four keyboard holds/rests through the tap-pad element. The
full test passes on feature and main: four placeholders with lengths
0.5, 0.5, 0.25 and 1.25, pitch filling, rhythm copying and exact version A/B.
An initial harness adaptation targeted Document, causing element-only keyboard
handlers to report `closest` errors; targeting the actual pad fixes that test
setup. All initial logs are retained and are not counted as passed runs. No
production input, recording or version behavior or assertion was changed.

## Latest-main integration · 30 December

Main advanced to `669a2743f4ab3bcf465a27bbd313d910daceebd7` while the frozen
run was in progress. Its jazz walking-bass implementation, new `ds2` case and
saved-choice wait in `fc1` were read and retained unchanged. The only conflicts
were the release-note list and changelog; both contributors' entries remain.
Root instructions, maintenance notes and the main harmonizer plan are unchanged.
Untouched main reproduces generated `index.html` with SHA-256
`1f07848432115457c97ec1680b0431974c0644f5bc350b4a07eb73625789ff75`.

The new integrated public page is SHA-256
`914760ea8c1c1cd7f71641e7515d7aeff69f1d9bf63db23bba3c10075cf759f5`.
Its 204 focused tests and 57 script parses pass. All 17 targeted checks completed:
`ds1`, `hz50`, `bk1`, `bz1`, `ds2`, `fc1`, `hz46`, `sm1`, `sf1`, `sf2`, `sf3`,
`pg2`, `pg3`, `pg4`, `hz13`, `nk1` and `wr1`. They cover native data safety,
old JSON/full ZIP/recording restores, current jazz walking bass, saved choices,
Fills/progressions, source-picker layouts, complete source settings, headroom,
recording routes, both repaired input checks and the eleven bridge tests.
The source, backup and headroom layouts pass at 390/1440; fresh screenshots were
inspected. The initial phone `sm1` reload visibility/genre assertions failed;
unchanged full feature and main retries pass. No Fills production code or test
assertion was changed for that transient finding, and its initial log is retained.

This is a targeted recheck of the newer integration; the full 92-script run above
was on the earlier frozen page. All 24 complete musical outputs (choices,
authored events, joins and playback creations) also match that earlier feature
page, and match current main for the same corrected input. The writing source
tree remains `2320636e9ec99ded245ca6e5f3e101750d7ec65f` through both integrations,
retaining its 113-test pass. The current 204 focused plus eleven bridge tests
and those writing checks total 328 passing checks. Only the documented earlier
font findings remain in the broad run. Native audio is rendered and mechanically
checked; no subjective listening assessment is claimed. Review and deployed-byte
verification are tracked in PR 13 separately from this source validation.

## Written-line guitar reach

Generated chord grips meet the four-fret check, but that is not a complete
reach guarantee for the authored line. At beat 24.4 in the matched 80 BPM
standard-tuning render, the written F4 on G-string fret 10 and B-flat4 on
B-string fret 11 overlap the incoming G5 grace on high-E fret 15. This is a brief five-fret
span during the existing 75 ms grace interpretation. The other two closing
graces span two frets. Preserve this measurement as a source-fingering limit;
do not report the whole performance as four-fret guitar writing. Next, make
held-voice placement consider incoming grace attacks before their main-note
onsets, with exact pitches and durations retained and without a song-specific
fingering. This should precede the cadence comparison below.

## Next musical counterexample

At the corrected Memphis line's final F5 attack (beat 25.5), the Diatonic
home-labelled B-flat-major-seventh setting actually sounds D3, A3, F4 and F5:
no B-flat root. The matched hymn and carol controls do retain their home roots
at their final attacks. This is an observed voicing difference, not proof of
an undesirable sound; a rootless colour can be useful. The score's last bar
contains B-flat in its piano chord voices, which are still absent from this
starting-line example. Complete that source reference, then compare audible
home support with rootless colour when the fixed tune ends on 3 or 5, and
inspect the bass/inner re-entry around the written omissions. Judge the
settled versus open targets by listening before proposing a general cadence
voicing preference. Keep soulful comparisons separate from chord labels.

Keep this task active without an end date and preserve the earlier paused task.
