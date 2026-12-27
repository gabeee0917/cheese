# Let the written line carry a passage · 28 December 2026

## Source, counterexample and implementation

[W. C. Handy, *The Memphis Blues*, Theron C. Bennett Co., 1912, UCLA scan](https://commons.wikimedia.org/wiki/File:Memphis_Blues.pdf),
printed page 5, first B-flat strain, bars 7–8, demonstrates accompaniment
withdrawing under a continuing melody. The original 1912 score is public
domain; this is not a modern arrangement or recording. The pinned PDF still
has SHA-256 `5c7c1e85285dd7067b4309b7eecdba78587a56bc2a90f5e9dda56693a6bc548e`.
The printed page and enlarged upper systems were inspected again on 28 December.
No scan or recording is added to the repository.

The left hand plays B-flat2, F3 and B-flat3 for an eighth at the beginning of
bar 7, then an eighth rest and a quarter rest; bar 8 has a full-measure rest.
The upper moving voice has sixteen sixteenth attacks and no rest across the
two bars. D4 and F4 accompany its first sixteenth only. The small reference
reduction keeps D4, omitting the doubled F4 already represented by F3. With
the existing two-beat comparison preparation, these bars occupy beats 14–18;
the generated-accompaniment comparison withdraws from 14.5 to 18.
[Exact passage and reduction limits](../fixtures/memphis-written-space.json)

Bar 12 is a counterexample to a broader automatic rule: its left hand rests,
but right-hand chords continue with the graced upper notes. A bass rest alone
does not establish that all accompaniment should stop. The demonstrated
technique is temporary thinning. Our implementation is an **explicit player
choice**, not a new automatic score, mood preset or song-specific condition.
The full twelve-bar piano reduction remains incomplete. Today's two-bar
reference must not be presented as that full reference.

The existing shape picker does not reliably offer this choice: in a baseline
audit of 1,364 pickers over the familiar bank and earlier regression,
1,236 contained neither a single-note nor a written-notes-only option.

Select written notes in the timeline, then **More → Accompaniment → Notes
only**. Generated accompaniment releases at the first selected onset,
including inside a tied melody, and returns with the next unselected written
note. Melody, other authored voices, ties, rests, accents, graces, velocities
and explicit let-ring events remain unchanged. The chord route, outer grips,
shape locks and voice locks remain chosen. Restore chords or Undo returns the
previous grips exactly. Explanations identify the player's choice; semitone
hints do not claim sounding chord support where it was removed. Classic
single-grip mode asks for an every-note arrangement first. The existing
**With my chords** progression player keeps its separate behavior.

## Fixed comparisons

At 80 BPM, clean guitar, plucked chords and 70% accompaniment, `hz48.js`
compares complete unchanged phrases before and after an explicit selection:

- The full 1912 *Memphis Blues* first strain: the score-led bars 7–8 omission.
- Dunlop's *Amazing Grace / New Britain*: three selected written notes.
- Maddock's *Jingle Bells* verse: two notes in the answering phrase.
- The full Pace & Handy 1914 *St Louis Blues* first strain: a tied note and
  subsequent written rest, followed by the next onset.
- The earlier accented, tied 3–2–1 regression.

Each receives Diatonic, Borrowed, Chromatic, Jazz, Pedal and another Borrowed
route: 30 matched pairs, **60 complete settings**, plus the two-bar 1912 piano
reference. These remain settled, wistful, tense, open and jazz listening
targets. The 1914 Borrowed alternative also retains the existing blues-return
plagal/dominant movement for the soulful comparison. This work changes
accompaniment density separately from harmonic vocabulary. Withholding chords
does not guarantee an emotion or improve every phrase.

The recorded choices contain five or six distinct harmonic routes per phrase;
the Borrowed alternative differs in all five cases. A style label can still
share a route with another style where the written melody constrains it.

Every pair retains exact authored playback events, roots and unselected grips.
No generated chord event overlaps the selected window. The exact accompaniment
pitches return at the next written onset, and restoration matches the complete
previous creation. Generated guitar grips fit four frets. The piano reduction's
held bass under its next melody attack spans six frets; it is a keyboard-source
benchmark, not a recommended guitar grip.

The native player rendered these settings; all samples are finite and below
full scale, with maximum peak about 0.7513 in the matched set. The two
1912 Diatonic renders peak at about 0.7513 and 0.7203.
These are measurements, not listening judgements. **No subjective listening
assessment was available.** Audible balance, direction and mood remain
listening questions despite exact event, join and reach checks.

## Retention and supporting fixes

The choice and a deep copy of previous grips live inside existing option and
saved formats. Versions, native Hear A/B, reload, My chord melodies, Undo/Redo
and repeated backup merge preserve them. Old records still load. No storage
key is added, cleared, renamed or version-bumped. Working edits and auditions
make no storage writes. Tests use disposable data.

The native save test exposed an older bug: saving a loaded Version identified
its arrangement using an ephemeral alternative cache. A cache-free Version
could be labeled classic and have its grips regenerated on ordinary load.
Saving now identifies every-note arrangements from actual shapes; loading
honors known saved texture/voice choices in memory. Restoration caches are
cloned on save and load, so editing a working version cannot mutate its source.
A full 40-item My chord melodies list now declines an addition without mutation
instead of silently truncating an old record; over-limit legacy lists also
survive unchanged.

Final review added a written-voice counterexample: a new attack replaces an
older ringing fret on the same string. The diagram now follows the latest
written attack, and the older fret cannot reappear after its replacement ends.
Unit and native checks retain the exact written playback events throughout;
the correction is in the notes-only diagram's live-voice selection.

Claude reported an intermittent `hz46` isolated-part output comparison on
unchanged main. Independent compressor/convolver renders can differ by a DSP
quantum. The supporting test now compares actual pre-render gain constants
and automation schedules exactly for isolated parts, with a mixed-part
positive control. Its simultaneous pre/post output tap still checks every
sample against the fixed gain, with the original tolerances. No production
audio or numeric tolerance was changed for this test repair.

## Verification and remaining work

The initial baseline was public main `382e02cbed2bbdb7bd3f2b64c5dea6c86e450d7a`.
Before publishing, fetched main again and integrated
`c38ee242b4acaf5df70810dbb9e6e1c9418eb6bb`, retaining Claude's new folk/country
bass runs, tests and update entry. The only conflicts were the two contributors'
release notes; both were retained. No Fills source or assertion was changed.
That main's public build matches its generated page exactly, SHA-256
`5fc57def8560a67302bba9def4a3f2d46a3fc0790c7f0916bb70660c262242e5`.
The combined feature build has SHA-256
`a09baf94aa2da8304b00d57e031f156899abce1364a629b623faac8eb9d4026a`.
The 192 focused tests, 113 writing tests, 11 bridge/recording tests and 57
inline-script syntax checks pass. A serialized actual-engine comparison preserves complete
harmony, shapes and playback events for **358 settings / 8,214 grips**, over
home/open endings, three chord grids, all five familiar-bank tunes and the
earlier regression. The new native passage checks pass at 390 and 1440 px,
including saved versions, actual A/B, ordinary saves, reload, unchanged old
bytes, Undo/Redo, exact release/re-entry/restoration and no sideways scroll.
Both screenshots were inspected. Headroom also passes at 48 kHz, including
recording routing and the exact isolated-part gain schedules. The 1914 blues,
hymn and carol retain all 21 complete generated/reference settings and the
separate written-rest comparison. The initial 90-script checklist completed. All 90 scripts were then
repeated on the combined build after the diagram correction, with no skipped
checks and complete individual logs. Data safety, old-save compatibility,
old JSON and full ZIP/recording restores, playback, the written-voice handoff
and both layouts pass. Only the two strict Helvetica assertions and one
file-origin font-scan warning per viewport remain; both were reproduced on
untouched main `c38ee24`. No new failures were found. The 48 kHz and all three
score-reference runs also pass again on this combined build.

The pinned Chubb and Dunlop sources were parsed again: 30 and 16 melody
events, with their metre, pickup and phrase ends. The pinned Maddock source
also matches all 14 verse events, its vocal rest and separate slurred attacks.
This verifies those specific editions, not a universal modern performance.

Early failures were corrected rather than waived: mobile test navigation was
hidden in the sidebar; matched shared playback settings needed resetting after
reload; the save-cache identifier needed the fix above; a re-entry assertion
checked the beginning of St Louis's rest instead of the next written note;
and cross-VM objects needed serialization before strict equality. None
justified relaxing musical or data assertions.

Next: finish the full 1912 piano reference, then inspect bass and inner-voice
re-entry around deliberate omissions on contrasting hymn, carol and blues
phrases. Compare soulful routes at the same setup and seek fresh counterexamples.
The work remains active without an end date; the earlier task stays paused.
