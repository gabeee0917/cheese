# Retain the chosen setting for A/B · 16 December 2026

The existing **Write & develop → Versions** tool saved only notes, pickup and
metre. Switching to a version regenerated harmony under the current settings;
two versions of the same tune could not retain their different chords or grips.
This interrupted work was resumed after scratch recovery, retaining the open
PR 3 and the latest shared fill, Explorer, metronome and Midnight changes.

## Source → application

- [Randy Felts, Berklee Press excerpt, Chord Substitution and Reharmonization](https://online.berklee.edu/takenote/reharmonization-simple-substitution/)
  compares an original phrase with substitutions and explains harmonic function
  within the phrase. The source supports assessing a complete harmonic route.
- [Paul Schmeling, Berklee, Reharmonization with Constant Structure Chords](https://college.berklee.edu/bt/131/reharmonizing.html)
  places original and alternative harmonies above one melody and explains how
  a series changes its context. His allowance for changing incompatible melody
  notes is **not** adopted in our fixed-melody comparisons. Both sources were
  opened again on 16 December. No licensed examples or scores are copied.
- **Our software interpretation:** retain the exact chosen route and guitar
  realization, label whether the melody events/articulation match, and keep
  tempo, sound and performance level shared. This is a comparison/persistence
  improvement, not a new harmonic-search rule or evidence of a successful mood.

## Exact melodies and unchanged events

Re-read the published Chubb **Ode to Joy** soprano, first eight bars, and Dunlop
**Amazing Grace / New Britain** soprano, quarter pickup plus seven complete
bars. Re-parsing every pitch/duration matches all 30 and 16 fixture events.
Ode has G major, 4/4, no pickup, dotted-quarter/eighth endings, joins at beats
16 and 32. Grace has G major, 3/4, a quarter pickup aligned at beat 2, eighth
pairs and phrase endpoints at 14 and 24. No rests, ties or accents are added.
Phrases refer to these identified versions, not a universal performance.

| Identified source | Current verified Git blob (UTF-8 bytes independently hashed) |
| --- | --- |
| [Chubb, Mutopia-2009/08/05-528](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly) | `46cb6b64635d1aab2aa599b71cdd2efbe5c7080f` |
| [Dunlop, Mutopia-2008/02/19-1283](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly) | `b49632540c9ad780885cf523caf1bce2cc1759ba` |

Both current source headers state CC0/public-domain dedication. Refreshed the
fixture verification date and blob metadata; all musical-event hashes remain
unchanged. Earlier research retains its own source checkpoint. The existing
Maddock Jingle Bells verse, Terry Drunken Sailor verse and Fontaine Greensleeves
verse retain their earlier verification and source links; no fresh score
verification is claimed for those three this round. Their exact notes, rests,
pickup, phrase shape and chromatic/modal pitches are retained in the audit.
No source file, contact metadata, lyrics, audio or private data is committed.

## Behavior and data compatibility

Each new version keeps key/mode, tuning/capo, harmonic grid/controls, the selected
style/route, every chosen grip and chord/voice lock. Alternative arranger caches
are omitted. Only the optional `harmony` member is added inside the existing
`state` string of `guitarlab-hz-versions`; the record/list format and key remain.
Old note-only versions load with a clear message that their harmony was not
stored. They cannot retroactively recover a choice they never contained.

Flipping restores in-memory composition context as one undoable operation.
Tempo, sound, speed, strum and let-ring preferences stay shared. Use **With
chords** playback for the chosen grips; **With my chords** follows the separate
working progression as before. A version of Your chords restores an independent
working progression, and its chosen option cannot implicitly sync into the
personal progression store. Loading performs no storage writes. An explicit
later progression edit uses the existing progression editor behavior.

A melody lock permits the same written melody with another harmony; it rejects
changed pitch, duration, rest, tie or articulation. Status distinguishes matching
melody events from differing melody/articulation. This is not a mood classifier.
Settings/tuning in global preference stores, custom chord definitions, saved
melodies, riffs and recordings are not rewritten when loading a version.

Add/update/rename/delete commit their in-memory list only after the write
succeeds. A stale tab refuses to overwrite newer bytes and reloads the list.
Unreadable/malformed storage remains intact; unsupported payloads do not replace
the current line. Existing lists above the old 12-item limit are no longer
silently truncated; the limit still applies to new additions. Unknown fields
are retained on update and full-backup merge; repeat restore adds no duplicates.
These are disposable-memory checks, not a substitute for native ds1.

## Complete-phrase evidence

[The reproducible summary](2026-12-16-version-summary.json) compares four
actual-engine settings per melody at 80 BPM, clean/pluck, fixed programmed
levels, a bar grid and Smart texture: Diatonic (settled baseline), Borrowed
(wistful target), Jazz (colour target) and Pedal (floating/open target). Across
all five familiar excerpts plus the earlier 3–2–1 regression:

- **24 versions / 548 chosen grips / 48 restores** (same-session and fresh-app
  storage reload) retain exact selected routes, guitar grips and full app
  playback-event creations, including melody onsets, lengths, rests and accents.
- The five familiar tunes have four distinct first routes; the short regression
  has three. A title/style label alone is not counted as a distinct route.
- The pinned earlier `a26fd16` A/B code reproduces losing the selected harmony
  while keeping the melody. The audit uses its actual declarations with the
  same explicit UI/compute stubs; it is not a native-browser before/after claim.
- Whole excerpts include their source phrase joins. The summary records sounding
  pitches at those endpoints. It does **not** establish voice-leading quality,
  all non-chord-tone resolutions, balanced loudness or a successful mood.
- Four-version lists are about 14–158 kB in these cases, excluding the heavy
  alternative caches. Quota-failure tests preserve the original stored bytes.

**Heard: none. Audio rendered: none.** App playback events and delayed live-switch
scheduling were checked mechanically. Source reference accompaniment versus
requested targets/alternative listening, dark/tense and gospel/soulful targets,
and the earlier warning/inner-voice/cadence tradeoffs remain open. No new harmonic
quality gain is inferred from reliable persistence.

## Checks and reproduction

```sh
GL_PUBLIC=1 bash build.sh
node --test hz26.js hz27.js hz29.js hz30.js hz31.js hz32.js hz33.js hz34.js hz35.js hz36.js hz37.js wr1.js
(cd writing && node --test tests/*.test.cjs)
# Acorn is test tooling; install outside the source checkout if needed.
NODE_PATH=/path/to/test-tools/node_modules node harm/research/audit-versions.cjs
node ds1.js
node hz38.js
```

Build, focused/bridge checks, imported writing suite, source-event verification,
inline-script parsing and diff checks were run; final counts are in the plan.
`hz37.js` covers harmony/grip reload, composition context/undo, common playback
controls, melody lock/articulation, legacy versions, unknown fields, malformed
payloads, quota failures, stale tabs, preserved long lists, live-switch scheduling,
independent Your chords and repeated full-backup merging.

`ds1.js` and `hz38.js` were attempted, but Playwright cannot launch: its Chromium
headless shell v1234 is absent. The system launcher has no Chromium binary; the
matching official download again returns **HTTP 403**. The new native check is
in `runall.sh` for Claude: disposable ds-seed preservation, same-melody different
harmonies, reload, actual playback handoff and no sideways scroll at **390/1440**.
It intercepts the audio handoff and does not itself claim listening.
Full native suite (including hz13/hz19/hz20/hz28), rendered layout, native data
safety, actual sound rendering and listening remain pending for Claude. No
production merge or live-site publication is claimed. Keep generated root
`index.html` under the existing workflow.

Next priority: run the native A/B/data/layout checks and audition the complete
source-reference, requested-target and alternative phrases. Then return to the
recorded internal-cadence/inner-voice tradeoffs and permitted broader repertoire.
