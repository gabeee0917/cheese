# Melody harmonizer development

Started: 7 December 2026. This is the ongoing focus until the user changes it.
Editing source: `gabeee0917/cheese`. Read root `AGENTS.md`, `CHANGELOG.md`, and
`MAINTENANCE.md` when present before every round.

## Required musical method

Use real, recognizable melodies as the primary examples for deciding whether
the harmonizer works. Keep the melody fixed, give it several different harmonic
settings, compare the results, identify the weakness, and improve the reusable
engine. A separate set of artificial edge cases can supplement these examples.

1. Choose an identifiable score edition or recording and verify the excerpt's
   pitches, rhythm, pickup, rests, ties, accents and phrase boundaries. Record
   title, source URL, edition or performance, and measures or timestamps. A song
   title attached to a remembered transcription does not establish accuracy.
2. Import the same melody for all settings. Preserve its pitches and timing.
   Keep tempo, sound, level and initial chord-change grid consistent so the
   effect of harmony can be compared. Test accompaniment changes separately.
3. Compare a straightforward reference setting with several contrasting moods.
   First listen to complete phrases, then inspect individual chord choices and
   joins. A chord containing the melody note is only a candidate, not a result.
4. Improve a general rule, then check at least two contrasting familiar melodies
   and a previous regression case. No per-song patches or stored handpicked
   progressions masquerading as an engine that works on any melody.
5. Record which comparisons were heard through playback, which were rendered,
   and which were checked mechanically. Do not claim a listening evaluation
   when no audio-capable tool was available. Retain unresolved musical questions
   for the next round instead of marking the work complete.

Do not change a melody's major thirds into minor thirds to obtain a sad version
and call it reharmonization. Transposition is a separate, explicit action, held
constant across a comparison. Let the player retain deliberate dissonance and
non-chord tones when the surrounding line supports them.

## Comparison targets

These are design hypotheses for auditioning, not universal emotional properties
of chords. The whole phrase and the listener decide whether the target works.

| Target | Compare | Listen and inspect for |
| --- | --- | --- |
| Warm / settled | Clear tonal support, restrained chord changes and smooth bass | Melody remains clear; phrase endings feel intentional |
| Wistful | Compatible minor-function substitutes, mixture and descending inner lines | Bittersweet colour without rewriting the melody or inserting arbitrary clashes |
| Dark / tense | Delayed resolution, compatible chromatic approaches, lower voicings | A directed build in tension with a purposeful arrival or open end |
| Floating / open | Pedal bass, suspended or added-note harmony, compatible modal colours | Space and continuity without repeated unresolved collisions |
| Gospel / soulful | Compatible passing chords, plagal movement and moving inner voices | Connected phrase shapes rather than a dense chord on every note |
| Jazz colours | Guide tones, extensions, functional and nonfunctional routes | Purposeful voice movement, phrasing and contrast, with audible melody |

An unsupported mood request should yield the closest viable settings and an
honest explanation of the constraint. Adding more chords or extensions does not
by itself establish greater musicality or a different mood.

## Familiar melody bank

Five identified edition excerpts now have source-checked native-event fixtures
in `fixtures/familiar-melodies.json`. See the 8 December progress record below
and the 14 December modal-bank record for the edition choices, results and listening limits. Broader repertoire still
needs verification. Traditional tunes and later arrangements can differ.
Include only reusable material in the public repo; keep private examples private.

| Candidate | Source starting point | Main questions |
| --- | --- | --- |
| Jingle Bells | [Library of Congress: The one horse open sleigh, 1857](https://www.loc.gov/item/2023812429/) | Repeated notes, repeated phrases, cadence and contrasting moods; check the historical melody against the chosen familiar version |
| Amazing Grace / New Britain | [Library of Congress collection](https://www.loc.gov/collections/amazing-grace/) | Pickup, triple metre, held notes, spacious harmonic rhythm and different bass lines |
| Ode to Joy | [Beethoven-Haus work catalogue](https://www.beethoven.de/) | Sequential phrases and a phrase stopping on 2 before a later home arrival; select the precise score passage |
| Further folk and modal tunes | Select an archival score or identifiable performance | Dorian or Mixolydian material, drone versus functional support, and phrases that remain open |
| Familiar pop and jazz songs | Verify a legitimate score or identifiable artist recording for each excerpt | Syncopation, chromatic melody notes, existing harmonic identity and richer substitutions |

For contemporary repertoire, record title/source and concise analysis without
copying complete licensed arrangements into the repository. Do not limit the
research indefinitely to simple children's tunes: broaden phrase types,
repertoire and styles as the bank develops.

Each verified fixture should record: stable ID, title, source and excerpt,
verification date, reusable-material status, key, metre, tempo, exact melody
events, pickup, phrase boundaries, and any documented simplification. A fixture
must be loadable in the real harmonizer. Reference chord choices are examples,
not the only answers the engine may generate.

## Research register

Source pages below were opened on 7 December 2026. The implementation column
states proposed applications, not claims that the source guarantees a mood.
Archive links in the melody bank are research starting points. The 8 December
record identifies the exact edition sources inspected for the first fixtures.

| Source | Supported musical idea | Proposed implementation and check |
| --- | --- | --- |
| [Randy Felts / Berklee Press, Chord Substitution and Reharmonization](https://online.berklee.edu/takenote/reharmonization-simple-substitution/) | Chords can substitute within harmonic-function families | Compare compatible substitutes across a phrase; preserve melody and phrase direction while offering a different colour |
| [Paul Schmeling / Berklee, Reharmonization with Constant Structure Chords](https://college.berklee.edu/bt/131/reharmonizing.html) | Chords of the same quality can create series that mix functional and nonfunctional sounds | Audit existing planing routes with melody compatibility and a purposeful join; when a route requires changing the melody, reject it for the fixed-melody comparison |
| [Robert Hutchinson, Introduction to Non-Chord Tones](https://musictheory.pugetsound.edu/mt21c/NonChordTonesIntroduction.html) | Approach, departure, metre and duration distinguish embellishing notes | Audit passing notes, neighbours, suspensions and leaning notes in context; do not demand a separate supporting chord for every passing note |

Add a source-to-rule note for every musical engine change: precise reference,
technique shown there, implemented interpretation, melody cases and observed
result. Verify song-specific claims already in comments before expanding them.
Use classical voice-leading conventions in their stylistic context; do not
apply them indiscriminately to every folk, pop or jazz setting.

## Existing capabilities to deepen

The initial source inspection found:

- `harm/harmony.js`: chord pools, substitutions, inversions and moving bass,
  mixture, line cliches, same-note chord alternatives, phrase endings, sequences,
  non-chord handling, and held notes over changing harmony.
- `harm/arrange.js`: guitar shapes for each melody note, multiple voice positions,
  full chords, triads, shells, dyads, bass plus melody, quartal textures and
  transition scoring.
- `harm/editor.js`, `harm/legacy-patch.js`, `harm/keyfind.js`: editing, undo,
  note placement and key handling.
- `harm/play.js`, `harm/backing.js`, `harm/hline.js`: playback, accompaniment
  and additional harmony voices.
- `hz1.js` through `hz25.js`: existing browser checks, including an Ode to Joy
  phrase in `hz20.js`. Its source verification is still required for the new
  bank. Its check of home/5 endpoints alone does not assess the whole setting.

Do not duplicate these tools. Establish their musical baseline and improve
selection, phrasing, explanations and comparison controls where the examples
show a weakness.

## Roadmap

| Stage | Deliverable | Completion evidence |
| --- | --- | --- |
| H1: familiar-song baseline | Verify at least three contrasting familiar excerpts; load them through the actual harmonizer and record several settings per excerpt | Sources and event data checked; full-phrase comparisons; defects and next priorities written down |
| H2: phrase and harmonic rhythm | Improve when harmony holds or changes; retain meaningful non-chord tones and phrase endings | Recognizable phrases retain timing and direction across sparse and busier settings |
| H3: mood choices | Make moods change compatible chord selection and phrase routes meaningfully | Same melodies support audibly different settings; explanations describe actual notes and motion |
| H4: connected voices | Refine bass and inner lines, guide tones, common tones and inversion choice | Complete phrases connect smoothly and remain playable on guitar |
| H5: broader harmony | Deepen mixture, secondary dominants, diminished approaches, tritone/backdoor routes, pedal, planing and modal harmony as examples justify them | Several viable approaches generalize across new melodies without unexplained clashes |
| H6: playable arrangements | Refine shells, spread triads, added-note chords, countermelodies, fingerpicking and sparse accompaniment | The melody remains audible and accurate; string choices and hand movement are feasible |
| H7: comparing and retaining | Clear local A/B playback, chord/phrase locks, meaningful alternatives and retained versions | The player can compare, select and continue a setting with saved work preserved |

Stages may overlap and be revisited. Expand coverage gradually; do not claim to
have exhausted every harmonization or that every melody supports every mood.

## Development and release loop

The daily Codex task is active for mornings around 8 a.m. Pacific/Auckland,
starting 8 December 2026. The previous riff-development task stays paused.
One run should produce a focused, reviewable improvement or a precise recorded
blocker. Resume unfinished work before beginning another release.

From 18 December 2026, Codex handles routine review and merging of its own
Melody harmonizer work. This replaces the earlier handoffs in the progress
log. Check for open work first. Reuse the relevant PR or start a focused
branch from current `main`. Fetch before editing and before publishing,
preserving concurrent changes. PRs 1 and 2 are already merged.

Review the combined diff and any outstanding feedback, fix regressions and
test the integrated build. Once checks pass, merge the tested PR head through
GitHub without waiting for a routine manual sign-off. Respect required reviews
and protections. If blocked, keep the work on the branch and retry in the
next round. Verify the build and public page separately after merging.
Continue using fresh melodies and listening comparisons to find weaknesses
as roadmap items are completed.

For software changes, build with the shared build script, run relevant harmony
checks and required `ds1.js` data safety, and check 390/1440 widths when the UI
changes. Record missing browser capabilities in the commit and report; never
claim an unavailable check passed. No personal saves or recordings in fixtures.
Keep existing storage keys, format compatibility, undo and full backups intact.
Root `index.html` is committed only by the existing build workflow.

The round record should state: melody sources, exact unchanged excerpts, target
moods and compared settings, what was heard versus checked mechanically, defect,
general rule changed, relevant checks, commit/PR, release status and next step.
Use bare scale degrees in player-facing text and explain choices plainly.

## Progress

### 7 December 2026: setup and source audit

- Confirmed v100 on shared `main` and the existing unmerged writing-studio
  migration branch. Recovered a fresh checkout from the source repository.
- Inspected the harmony/arrangement sources and existing phrase tests.
- Opened the three instructional sources above and separated supported musical
  techniques from proposed mood targets.
- Created the daily harmonizer task with familiar-melody comparisons as the
  primary working method.
- Wrote this plan. No harmony-engine change, verified melody transcription,
  audio comparison or new live release is claimed for this setup round.
- `git diff --check` passed. The required `node ds1.js` could not start its
  browser because the Playwright Chromium executable is unavailable; the
  documentation branch records this limit for review.

### 8 December 2026: familiar melodies and crossed chord boundaries

- Integrated current shared `main`, including the now-merged writing studio,
  Claude sample/Skill map fixes and v101 fill changes, retaining both histories.
- Verified three exact edition excerpts: Ode to Joy (Chubb, eight bars),
  Amazing Grace / New Britain (Dunlop, pickup plus seven bars), and Jingle Bells
  (Maddock, verse pickup plus four bars). Native fixtures retain exact pitches,
  durations, written rests, pickup alignment, metre and source notes.
- Fixed automatic harmonic rhythm skipping a whole chord window when a held
  note crosses its boundary. The next written onset now starts its occupied
  two-beat/bar window without altering the melody. The familiar cases and the
  earlier 3-2-1 cadence provide regression coverage.
- Mechanically compared two settings each in Diatonic, Borrowed, Pedal and Jazz:
  24 settings, 480 shapes; all source melody pitches retained as the top voice.
  Mood labels remain audition targets. Listening, native browser regression and
  layout checks are pending; browser installation returned HTTP 403.
- Build succeeds; 12 focused checks and 11 existing bridge/data checks pass.
  All 113 writing checks and 47 generated-script syntax checks also pass.
  `ds1.js` cannot launch without Chromium. No live site release is claimed.
- [Research, source-to-rule rationale and reproduction](research/2026-12-08-harmonic-rhythm.md)
  and the saved engine report make the comparisons reviewable. H1 has a verified
  mechanical baseline; its listening and player-facing examples remain open.
- Review: [draft PR 2](https://github.com/gabeee0917/cheese/pull/2) on
  `harmonizer/development`. Reuse this review while it remains open; the source
  change is not a production publication.

### 9 December 2026: familiar examples in the app, with reversible loading

- Added the existing verified Ode to Joy, Amazing Grace and Jingle Bells verse
  excerpts to the preset picker, with exact edition links. Source pitches,
  pickup, metre, rhythm, rests and repeated attacks survive minor-key loading.
- Loading is one undoable step, restoring the earlier melody, key/metre,
  manual chord rhythm, edited chords/grips and let-ring setting. Personal
  progressions, saves, recording stores and storage formats are untouched.
- The app's actual playback creation now uses the written lengths for loaded
  examples; the optional let-ring texture is temporarily off. Tempo/tone stay
  set. Unsupported tuning/capo and melody locks abort before a replacement.
- Corrected preset/button history callbacks passing browser events as key
  values. Old history entries remain readable; ordinary edits keep small
  snapshots, with larger harmony snapshots only for whole-example replacement.
- Build, 37 focused/bridge checks, 113 writing checks and 47 inline-script syntax
  checks pass. The 24-setting/480-shape engine audit matches the earlier report.
  `ds1.js` and the new 390/1440 `hz28.js` integration check cannot launch without
  Chromium; matching browser download returns HTTP 403. No listening or native
  layout pass claimed. H1 listening/reference comparisons remain open.
- [Round record, sources and reproduction](research/2026-12-09-familiar-examples.md).
  Reuse [draft PR 2](https://github.com/gabeee0917/cheese/pull/2); source updates
  await Claude review and are not a live-site release.

### 10 December 2026: contextual non-chord tones and pedal reach

- Rechecked the exact Ode to Joy and New Britain edition blobs against the
  verified bank. Inspected their different reference cadence functions. Jingle
  Bells retains its unchanged verified verse; the earlier 3–2–1 case remains.
- Replaced the blanket step-approach exemption with two-sided passing/neighbor
  evidence, chord-tone anchors, rests, duration and accent. Longer confirmed
  boundary figures can admit their resolving chord without editing the melody.
  Unconfirmed dissonance stays available at a lower score; other non-chord-tone
  types and later resolutions need further context, not blanket rejection.
- Resolution tooltips use neutral non-chord-tone wording rather than calling
  every lean an appoggiatura or relying on unverified artist examples.
- Fixed cache fingerprints for the preceding note, metre/placement, accents,
  ties, rests and written harmony pitches. No stored formats or keys changed.
- Fixed generated pedal grips excluding their fretted bass from the four-fret
  reach limit. User-written notes and wide voicings remain untouched.
- Compared 79 actual-engine settings / 1,257 shapes in five styles across two
  grids. Unconfirmed interior-slot events fall 130 → 58; maximum generated
  span falls 10 → 4 frets, with 32 wide baseline shapes removed. These are
  mechanical diagnostics, not listening or mood-success claims. The app's own
  playback-event creation retains exact source pitches/timing/lengths/rests.
- Build, 61 focused/bridge checks, 113 writing checks and 48 inline-script syntax
  checks pass. The earlier 24-setting/480-shape audit also passes. Native ds1 and
  browser checks cannot launch without Chromium; its matching download again
  returns HTTP 403. Layouts and complete-phrase listening remain pending.
- [Sources, rationale, cadence findings and reproduction](research/2026-12-10-non-chord-context.md)
  and [the summary](research/2026-12-10-context-summary.json) retain the evidence.
  Reuse draft PR 2; source work awaits Claude testing/merge, with no live release.

### 11 December 2026: ending preference before transition bonuses

- Fixed the recorded bar-grid final-arrival issue: Land home on 1 now selects a
  supported tonal destination before local path scores, then retains style and
  score priorities within it. Use a compatible dominant or existing fallback
  when the melody/window cannot support home; never rewrite the melody.
- Walking-bass, cliche and sequence alternatives respect that priority. Open,
  modal and unpitched-final-event settings retain their previous approach.
  Written progressions, stored variants, keys and data formats remain intact.
- Rechecked the exact Ode/New Britain source blobs and their reference cadence
  distinctions. Added a source-timed manual cadence-grid benchmark for Ode's
  complete first phrase, without modifying its notes or adding production song
  rules. The coarser bar-grid internal half-cadence still needs timing work.
- Compared 217 current settings/3,399 shapes with 219/3,417 at `ecbe86b`. Eleven
  first routes improve their destination priority; lower-priority alternatives
  fall 17 → 0. All 110 sampled open signatures and 80 modal control signatures
  match exactly. Source melody/playback events and programmed velocity stay
  fixed, with generated spans at most four frets. No mood/listening pass claimed.
- Retained actual guitar bass/inner join snapshots. Amazing Grace's closed bar
  route still has an E2 → G3 bass leap; it is a concrete next voice-leading case.
- Public build, 78 focused/bridge checks, 113 writing checks and 49 script syntax
  checks pass. Earlier engine/context audits pass. Native ds1/hz28, rendered
  390/1440 layouts and audio audition remain blocked by missing Chromium; its
  matching official download returned HTTP 403 again.
- [Sources, rationale, phrase comparisons and reproduction](research/2026-12-11-ending-policy.md)
  and [the summary](research/2026-12-11-ending-summary.json) retain the evidence.
  Continue existing draft PR 2 for Claude testing/merge; no live release.

### 12 December 2026: bass register through chord joins and solo fills

- Added an independent soft register cost for generated accompaniment basses;
  ordinary fourths/fifths remain available. Track sounding pitches in the current
  tuning, without moving a lowest-voice melody or changing written notes/locks.
- The best path remembers the last bass register through a solo melody fill,
  without adding any sound or held note. Written rests and unpitched/lowest-voice
  events reset that reference. This fixes the trial's accompaniment-dropping
  escape; the final comparison retains all 3,182 accompanied-note pairs.
- Freshly fetched Ode/New Britain raw files have different hashes from the
  earlier recorded IDs; re-parsed their selected notes/durations against the
  unchanged fixtures, then updated verification metadata only. Jingle Bells
  retains its unchanged verified historical verse. Research links the exact
  editions and distinguishes their accompaniment from our generated colours.
- All 217 harmonic-route signatures stay fixed across 3,399 generated shapes.
  Bass jumps over a fifth fall 777 → 33; over an octave 313 → 2. All three
  familiar tunes improve in sampled settings, with the earlier 3–2–1 case
  retained. Amazing Grace's recorded closing jump is now E2 → B2 (7 semitones),
  replacing E2 → G3 (15). Eighteen lowest-voice controls remain identical.
- Density rises 12,947 → 13,142 sounding notes across the comparison. Record
  inner pitch lines and comparable opportunities; do not claim whole-voice
  improvement from the bass score. Two 16-semitone resets after Jingle Bells'
  written rest remain in open Borrowed routes for audition.
- Build, 94 focused/bridge checks, 113 writing checks and 49 script parses pass.
  Native ds1/hz28, rendered 390/1440 layouts, audio and listening remain blocked
  by missing Chromium; its matching official download again returned HTTP 403.
- [Sources, rationale, tradeoffs and reproduction](research/2026-12-12-bass-register.md)
  and [the mechanical summary](research/2026-12-12-bass-summary.json) retain the
  evidence. Continue existing draft PR 2 for Claude review; no live release.

### 13 December 2026: ordered inner voices with requested home arrivals

- Replaced top-rank matching with ordered accompaniment-pitch alignment across
  grip-size changes. Actual bass retains its own identity; voices entering or
  leaving have an explicit soft cost. Bottom melody keeps its earlier scorer.
- Complete-phrase review caught a trial that retained the fifth under Ode's
  final tonic. Automatically generated, supported major/minor Top home endings
  now prefer available root/third bass grips before path score. Open/modal,
  explicit bass/pedal, edited/saved and locked choices remain available.
- Corrected the native arrangement adapter dropping written rests: forward
  `gap` and scoped ending intent, with captured-input and saved-grip-bypass
  checks. Direct research inputs already had rests; no earlier browser pass
  was inferred from those mechanical inputs.
- Rechecked exact Ode/New Britain excerpt events against fresh source files;
  refreshed only verification metadata for their current CC0-1.0 headers and
  hashes. All musical fields and Jingle Bells' verified verse stay fixed.
- Compared 217 settings / 3,399 grips with `a079999`: all harmonic routes and
  3,182 accompanied-note pairs remain. Density changes fall 713 → 654. On 2,304
  joins with identical before/after voice counts, pitch edits fall 2,283 → 2,257
  and common inner pitches rise 3,310 → 3,323. Ode and Amazing Grace each improve
  in controlled cases; do not infer universal listening or mood success.
- Fifty-six eligible home arrivals have supported root/third basses; 18 Bottom
  controls remain identical. Ode retains D3 → G2 at its home arrival. Retain the
  counterexamples: Amazing Grace's plain bar route has more density changes,
  Jingle Jazz and the earlier 3–2–1 route have some worse common-pitch metrics,
  and total sounding notes rise 13,142 → 13,226. Bass jumps over an octave fall
  2 → 0, but those over a fifth rise 33 → 34.
- Build, 116 focused/bridge checks, 113 writing checks, 49 script parses and
  earlier rhythm/context audits pass. Native ds1/hz28 and 390/1440 rendered
  layouts/audio/listening remain blocked by missing Chromium; matching download
  again returns HTTP 403. Keys/formats, written notes and saved grips stay intact.
- [Sources, rationale, phrase evidence and limits](research/2026-12-13-inner-voices.md)
  and [the mechanical summary](research/2026-12-13-inner-summary.json) retain
  the results. Continue existing draft PR 2; source review only for Claude.

### 14 December 2026: cadence-aware sequence alternatives and grounded jazz openings

- Confirmed Claude merged PR 2 and reported `hz19` sequence and `hz20` Jazz
  opening regressions. Started `harmonizer/phrase-alternatives` from shared
  `main` at `5879df3`; preserve the previous branch and newer shared features.
  The final fetch found and integrated Claude's `eee579c` fill-position update
  and workflow head `0fb2da8`. Rebuilt/rechecked; audited harmonizer and playback
  scripts remain byte-identical and the feature diff excludes generated pages.
- A sequence that would weaken a supported requested ending now yields to
  the existing closing figure/chord, retaining actual sequential changes.
  Search tries another model after a duplicate. Open/modal endings keep their
  full-pattern scoring. The explanation names the turn toward the cadence.
- The first two Jazz paths use fitting non-approach/non-diminished openings
  when available; later paths remain unrestricted, with fallback if needed.
  A sequence inserted second retains that frame even when using a later model.
  Cached candidates, melody events and existing saved/edited choices stay intact.
- Source-to-rule evidence comes from SFCM's sequence/cadence demonstrations and
  Berklee's harmonic-role definitions. Re-parsed the exact unchanged Ode/New
  Britain score excerpts; retain Jingle Bells' historical verse verification.
- Compared 238 settings/3,774 grips at fixed 80 BPM, clean/pluck and level:
  all melody/playback events and four-fret reach checks pass. Fifteen routes
  change; Ode stays stable, with changes on Grace and Jingle. The repeated
  figure gains supported Plain/Chromatic sequence options in all 12 keys
  (24 settings, previously zero). All eight first/second Jazz choices in the
  four earlier opening cases pass mechanically; adventurous later routes remain.
- Retain the tradeoff: non-chord warnings rise 128 → 129, including Grace's
  A4 over B minor at beat 20 in open/bar Jazz option 2. It is a possible seventh
  colour, not a verified stepwise resolution. Complete voice lines, phrase joins
  and changed routes are recorded for audition; no heard mood improvement claimed.
- Build, 128 focused/bridge checks, 113 writing checks, 50 script parses,
  injector syntax and diff checks pass. Native ds1/hz19/hz20/hz28 cannot launch
  because Chromium v1234 is missing; its matching download returned HTTP 403.
  Native data safety, 390/1440 layouts, audio and full-phrase listening remain
  pending for Claude. Source review only; no live publication by this round.
- [Research and reproduction](research/2026-12-14-phrase-alternatives.md) and
  [mechanical summary](research/2026-12-14-phrase-summary.json) preserve sources,
  exact editions, limits and next steps. Continue the new
  [focused branch](https://github.com/gabeee0917/cheese/tree/harmonizer/phrase-alternatives) until
  Claude merges it; PR 2 is historical merged work.

### 14 December 2026 continuation: loadable Dorian and chromatic source versions

- Reused the still-open [draft PR 3](https://github.com/gabeee0917/cheese/pull/3)
  and `harmonizer/phrase-alternatives`; no competing branch, publication or task.
  Retained the concurrent shared `ap2` test correction from `050b88d`.
- Added Terry's 1921 Drunken Sailor vocal verse: 36 pitches, 2/4, 16 written
  quarter beats, no pickup. Checked both printed pages and every pitch/onset in
  the identified Voice MIDI track. Written durations come from the notation,
  not the humanized timing/gates. Its B natural at beat 10.5 is 6 in D Dorian.
- Added Fontaine's identified Greensleeves upper verse: 38 pitches, 3/4,
  quarter pickup, 49 written beats. Checked the printed CC0/public-domain edition
  and re-parsed the exact LilyPond blob. Preserve both natural/raised 6 and 7,
  the pickup joining the two phrases and the separate final A attacks. Its
  historical source is listed as Unknown: this verifies the named version only.
- Optional picker captions/source context replace the production Jingle-ID
  label special case and apply to future editions. All five examples load via
  the existing exact-pitch, undoable path; earlier musical profiles stay fixed.
- The expanded two-beat/bar, home/open comparison covers all five familiar
  examples and 3–2–1: 238 settings/5,474 grips, all melody/playback events fixed,
  span at most four frets. All 238 routes match `326ac10` on the same inputs:
  new coverage is not an algorithm or listening improvement. Formal first-route
  counts include explicit pedal bass, not only upper chord labels.
- Retain 284 unconfirmed-note warnings (259 written beats), unchanged from the
  same-input baseline. This coverage differs from the previous 238-setting
  report; do not compare unlike totals. Full voice lines/joins are recorded.
  Source/reference observations and generated modal/chromatic colours remain
  audition targets; full original-setting A/B and gospel comparisons stay open.
- Build, two source verifications, 138 focused/bridge checks, 113 writing
  checks, 50 script parses and diff checks pass. Native ds1/hz28 cannot launch
  because Chromium v1234 is missing; full native safety/layout/audio/listening
  and the earlier browser regressions remain pending for Claude.
- [Source versions, method, limits and reproduction](research/2026-12-14-modal-bank.md)
  and [mechanical summary](research/2026-12-14-modal-summary.json) preserve this
  round. No personal saves, recordings, custom chords, storage keys or formats
  were touched. No raw score/MIDI/recording is included in public Git.

**Next:** finish native regressions and audition these full phrases/joins,
then add complete source-reference comparisons and permitted pop/jazz examples,
refine internal cadence timing and audition the retained density,
guide-tone and bass tradeoffs in complete phrases. Preserve melody events and
tempo/tone/level while comparing moods. Keep H1 listening, full reference-setting
comparisons and H4 completion open until their evidence exists.

### 16 December 2026: chosen-harmony A/B versions (H7)

- Resumed the unfinished version-retention fix after scratch pruning. Recovered
  open draft PR 3, `harmonizer/phrase-alternatives`, and integrated current main,
  preserving Claude's fill, Explorer, metronome and Midnight work. PR 2 remains
  merged history; no duplicate migration, branch or scheduled task was made.
- Versions now retain the selected harmonic route, guitar grips/locks, key/mode,
  tuning, harmonic controls and independent working progression. Switching is
  undoable and keeps tempo/sound shared. Same-melody/articulation status helps
  compare the complete setting. Use existing With chords and Versions controls.
- Kept the existing version key/list/state-string format. Old melody-only
  versions disclose their missing harmony; unknown fields and longer preexisting
  lists survive. Quota, malformed-read and observed stale-tab failures preserve
  stored versions. Loading performs no writes to personal/global preference
  stores. A loaded Your chords choice cannot implicitly rewrite that store.
- Re-opened the Felts and Schmeling primary instruction and re-parsed the current
  published Ode and New Britain sources: all 30/16 pitches/durations match;
  pickup, metre, dotted endings, eighth pairs and phrase shape remain fixed.
  Refreshed only source blob/date metadata. Other fixture musical hashes stay
  fixed and retain their prior verification; no raw licensed material is copied.
- Complete-phrase audit: five familiar excerpts plus the earlier 3–2–1 control,
  Diatonic/settled baseline, Borrowed/wistful, Jazz/colour and Pedal/floating
  targets, same bar grid/Smart texture/80 BPM/clean/pluck/levels. **24 versions,
  548 grips, 48 restores** retain exact selected chords, grips and full playback
  events through in-session and fresh-app reload. Five familiar tunes yield
  four distinct routes each; the short control yields three. Earlier A/B code
  reproduces the lost-harmony defect. No new search/voice-leading gain inferred.
- Public build, **154 focused/bridge checks**, **113 writing checks**, **52 inline
  script parses**, Python/source syntax, source-event comparisons and diff checks
  pass. New hz37 covers persistence/undo/locks/failure/backup cases; hz38 is in
  runall for native A/B, playback handoff, disposable ds-seed and 390/1440 checks.
- ds1 and hz38 were attempted but cannot launch without Chromium headless shell
  v1234; the matching official download again returns HTTP 403. Full native
  suite, rendered layouts/data safety, actual audio rendering and listening
  remain for Claude. **Heard: none; rendered sound: none.** No live publication
  or completed daily release claimed; this is source review in existing PR 3.
- [Sources, implementation rationale, evidence and reproduction](research/2026-12-16-harmony-versions.md)
  and [summary](research/2026-12-16-version-summary.json).
- Next: native A/B/data/layout checks and full-phrase source-reference versus
  requested target/alternative listening. Continue the recorded internal
  cadence/inner-voice tradeoffs and permitted pop/jazz examples afterward.
  H1 listening, H3 mood validation and H4 voice tradeoffs remain open.

### 17 December 2026: read-only whole-phrase A/B audition and native validation

- Continued existing PR 3 and integrated the latest shared Spanish/cinematic
  fill, scale-fit and bend-reach work. No competing branch, task or publication.
- Added Hear A/B to Versions: two complete saved settings, a metrical separator,
  common tempo/sound/speed, plucked chords and written lengths, including
  final rests before the separator. The working
  line, selected harmony, cursor, undo/history and stores stay in place.
  Mismatched melody/articulation/tuning or missing grips are explained before
  playback. Existing loading/flipping and old version records remain readable.
- Stop comparison, main Stop/Space and leaving the harmonizer cancel playback.
  The shared player checks cancellation after sound loading, so an obsolete
  preview cannot start late. No new app data key/format or recording-store access.
- Re-read Felts/Schmeling primary instruction and the current Chubb Ode and
  Dunlop Grace scores; all 30/16 source melody events match. Re-parsed source
  accompaniment at selected joins: Ode's internal cadential change and Grace's
  G/B ending retain concrete reference evidence for later musical evaluation.
- Mechanical checks: five familiar excerpts plus the earlier 3–2–1 control,
  24 versions/548 grips/48 restores, **18 complete comparison pairs**; exact
  player events and working state retained. Targets are settled, wistful,
  floating/open and Jazz, with common performance setup; no mood success inferred.
- Chromium is now available from the matching official storage origin. Native
  ds1, backup restores, hz13/hz19/hz20/hz28/hz38 and new hz40 pass; phone/desktop
  audition and cancellation behavior are checked at 390/1440. Native harnesses
  now wait for actual restore navigation and seed only once. Full shared-suite
  results and initial-failure/retry details are retained in the native record.
- Build, **164 focused/bridge checks**, **113 writing checks**, **52 script
  parses**, syntax and diff checks pass. The unchanged phone-percussion check
  had an intermittent click miss; unchanged main and an unmodified retry pass.
  No percussion implementation or geometry-test change is included. A synthetic
  C3 fixture makes clean-checkout microphone checks reproducible without
  overwriting files. Missing backing/hum WAVs and private Helvetica remain
  explicit hz15/fontui limits, not passed checks. The full font scan also logs
  file-origin console warnings; only its unfinished run was resumed after the
  long runner ended, retaining the preceding 76 script results.
- **Rendered: two complete A/B audio comparisons via the actual app guitar
  engine** (Ode settled/Jazz; Grace wistful/Pedal). Exact events, shared programmed
  levels, non-silence and zero clipped PCM samples are checked. Reports pin the
  sources and build/audio hashes. **Subjective listening: none.** Audio files
  are delivered outside public Git and are not personal recordings.
- [Sources, behavior, source-join observations and reproduction](research/2026-12-17-whole-phrase-audition.md),
  [comparison summary](research/2026-12-17-audition-summary.json),
  [audio metrics](research/2026-12-17-audio-summary.json) and
  [native checks](research/2026-12-17-native-checks.json).
- Next: compare full rendered phrases with the named source observations and
  target/alternative settings, then improve internal-cadence/voice tradeoffs and
  add permitted pop/jazz examples. H1 reference listening, H3 mood validation,
  H4 voice quality and gospel/soulful/dark targets remain open. Claude retains
  production merge/publication; source review is not a live-site release.

### 18 December 2026 · Explain anticipations and compare source settings

- Resumed the draft PR 3 continuation from `0da59ab` and integrated Claude's
  fill variety and leap recovery changes from main at `863cb9f`.
- The held grip and Why line now explain a supported anticipation from the
  written timing and the selected accompaniment. A real chord arrival, held
  strings and the bass or pedal inform the explanation. The scope covers
  short, separately attacked figures approached by step.
- Verified the Chubb Ode and Dunlop New Britain score blobs again. The source
  parser matched all 30 and 16 melody events, metre and pickup, and checked
  the earlier phrase boundaries. It can supply the four written voices to the
  reference render check. [Sources](research/2026-12-18-anticipation-sources.json)
- Compared all 118 complete settings and 2,734 guitar grips with the previous
  review baseline. The audit matched the routes, bass and inner-voice join
  snapshots, and every playback event. Maximum fretted span was four.
  [Baseline comparison](research/2026-12-18-anticipation-summary.json)
- Rendered both full score references and 30 generated phrases with 390 and
  1440 browser checks. Diatonic, Borrowed, Chromatic, Jazz and Pedal shared
  80 BPM, clean guitar and the same programmed levels. The two scores and
  3–2–1 regression retained their melody events. Listening review is pending.
- Build, 179 focused and bridge checks, 113 writing checks and 52 inline
  scripts passed. Native data safety, backup/recording restoration, versions,
  A/B, earlier sequence and Jazz checks, and the shared fill test passed.
  The earlier full-suite record retains its separate limits.
  [Check record](research/2026-12-18-anticipation-checks.json)
- Next, compare the source and generated timing of Grace's bass change on its
  last D, then try a phrase-aware alternative where the evidence supports it.
  Continue the listening assessment, gospel target and broader source bank.
  [Research and reproduction](research/2026-12-18-anticipations.md).

### 18 December 2026 · Integrated release checks for PR 3

- Integrated shared main at `42375ee` with `ba8dcf9`, keeping both sets of
  release notes and tests. The public build passed 179 focused and bridge tests,
  113 writing tests and parsing of 55 inline scripts. All 37 seeded items
  survived the 12 data checks. ZIP, recording and older JSON restores passed.
- The first reload checks intermittently timed out opening Versions. Both saved
  takes and the original version remained in storage during inspection.
  The test now checks the exact stored bytes before reopening by keyboard.
  Two runs passed on phone and desktop, including playback after reloading.
- The test setup can now generate the missing backing and six-note hum WAVs
  without overwriting existing files. The backing, file import and simulated
  live microphone test passed. Only the generator belongs in Git.
- Rechecked the earlier 118 settings and 2,734 grips. Playback events and
  phrase joins matched. Targeted Chromium checks covered the examples, A/B,
  anticipations, sequences, Jazz openings, Fills, Grooves and Lick library.
  The wider suite was not repeated in full. Listening assessment and the
  Amazing Grace bass timing comparison remain open.

### 19 December 2026 · Give triple-metre downbeats a chord slot

- PR 3 had already merged at `97c70ca`. Its build succeeded, and the live
  page matched the workflow index from then-current main `5862c84`. This
  round starts a focused branch from that main rather than repeating PR 3.
- The Dunlop *New Britain* score puts D7/C → G/B under the final A → D. The
  Fontaine *Greensleeves* two-voice score puts E → A under G♯ → A at beat 45.
  Its current CC0 blob matches all 38 fixture melody events, pickup, metre
  and phrase ends. Chubb's 4/4 *Ode* supplies the earlier anticipation check.
- **2 beats within each bar** restarts the chord grid at each barline. The
  short last group in 3/4 allows a chord on the following downbeat. The
  existing automatic grids, manual marks and saved choices keep their
  behavior. Versions carry the selected rhythm in the existing field.
- Compared 118 baseline settings and 2,734 grips with exact matches for
  the earlier grids, and 60 bar-aligned settings with 1,370 grips. All
  generated shapes reach within four frets. The old 3–2–1 and familiar
  even-metre grids retain their routes, note timing and playback.
- In Grace's bar-aligned Diatonic route, D7 gives way to Gmaj7 at beat
  21 with bass D3 → B2. The voicing retains F♯ as a seventh. In the
  Greensleeves Diatonic route the first A still has a suspended chord and
  the minor arrival follows at 48. Jazz enters its tonic-colour chord
  on 45. These differences are visible in the complete phrase joins.
- The public build, 173 harmonizer tests, 113 writing tests and 55 script
  parses passed. Chromium retained all disposable data through ds1 and
  restored ZIP, recordings and old JSON. It rendered 80 generated phrases
  and three complete score references at matched levels, with 390 and
  1440 layout and saved-rhythm checks. No subjective listening is claimed.
  [Verification record](research/2026-12-19-bar-rhythm-checks.json)
- The next experiment should retain the downbeat slot while measuring which
  earlier changes can be held. Compare the voices and colour on both long
  As in Greensleeves and check headroom in its fullest grips. Continue H1
  listening and H3 gospel/soulful comparisons.
  [Sources, results and reproduction](research/2026-12-19-bar-aligned-rhythm.md)

### 20 December 2026 · Hold compatible chords through short beats

- Started from main at `a626725` after PR 4 merged. **Another option** in
  Diatonic can now keep the previous chord through a compatible short beat
  in **2 beats within each bar**. The option retains the downbeat slots and
  closing approach. Smart mix can sustain reachable accompaniment strings.
- The Dunlop score keeps G in the bass through beat 5 in *Amazing Grace*.
  Fontaine's lower voice holds F under beat 20 and carries E into the pickup
  at 26 in *Greensleeves*. Both scores have their original melody, pickup
  and phrase boundaries in the comparison. Chubb's *Ode* and 3–2–1 check
  the earlier even-metre behavior.
- Compared the score references, Diatonic and its longer alternative, Borrowed,
  Chromatic, Jazz and Pedal at 80 BPM with clean guitar at shared programmed
  levels. The engine audit matched 178 of 180 settings exactly, including both
  Pedal options and the earlier 3–2–1 case. The two added settings cut Grace's
  chord changes from 13 to 10 and Greensleeves' from 29 to 24. Grips stayed
  within four frets. Grace had fewer accompaniment attacks. Greensleeves had
  two additional attacks as the guitar revoiced its longer harmony.
- The app rendered 44 generated phrases and three score settings. Both
  layouts and restored Versions passed. Subjective listening remains open.
  The fullest Greensleeves settings reached slightly above full scale in the
  floating-point renders.
  [Sources, evidence and reproduction](research/2026-12-20-longer-chord-holds.md)
- Next, check how a carried grip handles a fresh phrase pickup that follows a
  legato cadence. Include a source with a written breath and another metre.
  Measure chord-melody balance and headroom at the same listening level.
  Keep the listening and gospel/soulful comparisons open. Audition a blues
  phrase with a fixed syncopated melody after checking the edition and reuse.
  [Handy's St Louis Blues, candidate score](https://scholarsjunction.msstate.edu/cht-sheet-music/6590/)

### 21 December 2026 · Put the chord level under the melody

- Started from main at `1205eb8` after PR 5 shipped. **More → Playback →
  Chord level** sets the generated backing gain for ordinary playback and
  both sides of **Hear A/B**. The default is 70%, with 85% and 100% available.
  The player applies the gain after choosing the sample from the original note
  velocity. The preference uses the existing playback settings and stays out
  of the saved take, chord shapes and generated tab.
- Reverified Fontaine's *Greensleeves*, Dunlop's *Amazing Grace* and Chubb's
  *Ode to Joy*. At 80 BPM the app rendered 47 matched pairs across five
  harmonic settings, the two longer-hold alternatives, three score
  references and the 3–2–1 control. The peak of the fullest Greensleeves
  take fell from 1.029 to 0.863. The 70% renders stayed below full scale.
  The separate rolled comparison follows the plucked comparison.
- All 180 built-engine settings matched main, including note timing, chord
  choices, voices at the joins and fret shapes. The browser checks covered
  old saves, backups, layout, ordinary playback and A/B. The render measures
  sample peaks. The listening and gospel/soulful comparisons remain open.
  [Sources, evidence and reproduction](research/2026-12-21-chord-level.md)
- A separate compound-metre comparison checked 37 attacks, a written
  eighth-note pickup and an eighth-note breath in Dunlop's *Greensleeves*.
  The Diatonic verse peak fell from 0.909 to 0.813 at the new level.
  Next, extend through the refrain and check what the bass and inner voices
  do across the breath. Compare with a setting that leaves space at the join.
  [Dunlop's 6/8 hymn setting](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1247)

### 22 December 2026 · Release the chord at a written breath

- **More → Playback → Release chords at rests** gives the bass and inner
  strings a place to let go, then the same chord or the next chord can
  enter with the melody. **With chords** and **Hear A/B** share the choice.
  Existing saved lines use the carry setting until the player chooses
  release. The melody, ties, authored accents, chord choices and grips
  are preserved.
- Reverified the full verse and first refrain phrase in Dunlop’s 6/8
  *Greensleeves* and the 2/4 opening verse of Pierpont’s *Jingle Bells*.
  Dunlop writes a rest in every part before the refrain. Pierpont’s bass
  continues through the vocal rest. In the five style comparisons and
  an alternative per tune the accompaniment released at the written
  position and returned on time. The Diatonic late-gap level was 15 dB
  lower in Greensleeves and 19 dB lower in Jingle Bells. The full score
  comparisons were rendered with the same melody timing, tempo and tone.
  [Scores, measured joins and reproduction](research/2026-12-22-written-breaths.md)
- The default playback and harmonization matched main across 210 settings.
  The 3–2–1 regression kept its tie and accent. Chromium checked native
  playback and 390/1440 px menus, saved data, legacy restores and the full
  backup. Subjective listening remains open.
- Next, verify the first blues strain of Handy’s *St Louis Blues* against
  the printed vocal rhythm. Check whether repeated syncopated pickups
  benefit from holding the bass, releasing it, or walking into the next
  chord. Use the same voice and tempo when comparing the score harmony
  with a soulful or jazz setting. Reuse the hymn and carol as controls.
  [Handy score, Mississippi State University Libraries](https://scholarsjunction.msstate.edu/cht-sheet-music/6590/)

### 23 December 2026 · Give a blue note a plagal return

- Added **blues return** under **Borrowed → Another option** when a major
  melody supports the 4 as a dominant seventh and arrives on a held 1.
  It takes the melody’s ♭3 as the 4 chord’s ♭7 and can keep the tonic
  through its tie. It respects the chosen chord grid, written rests and
  accents, other authored notes, triad vocabulary and open endings.
- Verified the 12-bar first vocal strain in Handy’s 1914 Pace & Handy
  score. The option suggested C7 → G at both matches in the first two
  phrases. In the guitar shapes, B♭3 stepped up to B3 at both returns.
  In the breath before the second line, the score changes bass before the
  singer re-enters. The app compared carrying and releasing its G harmony
  at this join. All settings kept the tune and the written ties fixed.
- Compared the familiar *New Britain* and *Jingle Bells* editions as
  contrasting controls, with the earlier 3–2–1 case and a transposed blues
  strain. Native audio rendered 21 full phrases at matched levels plus
  the separate breath comparison. The 180 earlier engine settings matched
  main. Saved A/B, 390/1440 px layouts, data safety and older restores
  passed. Subjective listening remains open.
  [Scores, phrase comparisons and reproduction](research/2026-12-23-blues-returns.md)
- Next, see how a 5 chord can carry the repeated blue note in Handy’s third
  line and return home. Compare that resolution with the two 4-chord
  returns and use a second archival blues edition as a control. Check bass
  register and guide-tone motion on the actual guitar shapes before
  adding another colour option.

### 24 December 2026 · The falling blue note can lead through 5

- Deepened **Borrowed → Another option → blues return** with a compatible
  5-chord return for ♭3–2–1. A preceding chord window can establish the
  dominant and a written tonic tie can keep the home harmony. The melody,
  authored second voices, chosen grid and open final slot are preserved.
  This is an alternative for a directed tension-and-release comparison.
- Rechecked Handy’s 1914 closing vocal line against the piano. The new
  D7 → D7 → G → G route sits alongside the existing two C7 → G returns.
  Its guitar bass falls D3 → G2; C4 can resolve to B3. Corrected the bar-10
  score reduction to its written D/B♭ above F♯, then D bass. The new D7
  adds a seventh as our interpretation, not as a claim about that score.
- Verified the first upper-voice bar after the change to B♭ in the 1912
  Bennett/UCLA *Memphis Blues*. Its C♯ rises to D, so it is a one-bar
  counterexample to the falling gesture. It is not a full-strain audition.
  The full-phrase comparisons retain *New Britain*, *Jingle Bells* and
  the earlier accented 3–2–1 regression. All 12 transpositions, guards,
  saved A/B, exact melody events and 390/1440 px layouts passed. Native
  playback rendered 21 matched full phrases. Subjective listening is open.
  [Scores, rationale and verification](research/2026-12-24-altered-returns.md)
- Build, 173 focused checks, 113 writing checks and 57 script parses pass.
  The earlier 180 settings/4,110 grips match main. The broader 86-script
  native run was resumed after interruption; the two Linux font assertions
  reproduce on public main, with a file-origin warning in the full font
  scan. Final review removed the blanket passing-note wording from blues
  options, then reran data safety, exact phrase playback, saved A/B and
  390/1440 px explanations on the final build. Old JSON and ZIP/recording
  restore pass. [Source review and release](https://github.com/gabeee0917/cheese/pull/9)
- Next, verify and compare the complete B♭ strain in the 1912 Memphis
  edition, including its phrasing/articulation. Compare rising blue thirds
  with tonic support, the falling dominant gesture and actual guitar
  voice entries. Retain the existing daily task and data-safety rules.

### 25 December 2026 · Recognise a short semitone approach

- A short, unaccented incomplete neighbor can leap from a chord tone and
  resolve by semitone to another chord tone on the next pulse. The scorer
  now recognises this limited figure separately from passing/neighbor
  motion, with a small nonzero cost. Rests, overlaps, ties, stronger or
  longer attacks and unsupported anchors keep the earlier treatment.
  Why and the held-shape hint describe the actual arrival; saved grip
  descriptions, melody events and chord grids stay intact.
- Verified the whole twelve-bar B♭ upper voice in the 1912 Bennett/UCLA
  *Memphis Blues*: 72 noteheads, five ties, three graces, five marked
  attacks and the short/long slurs. The fixture records the guitar
  articulation interpretation separately from the source notation.
  Compared all five ordinary styles and an alternative before/after
  at the same tempo, clean tone, plucked texture and level. These selected
  routes remain the same; the new support and explanation do not imply
  a heard mood improvement. The earlier 180 settings/4,110 grips also
  match main. Rechecked *Ode to Joy*, *New Britain* and *Jingle Bells*;
  retain the 1914 Handy and accented 3–2–1 regressions.
- The 178 focused checks, 113 writing checks and 57 script parses pass.
  Native data safety, backups, playback, old-save compatibility and
  390/1440 explanations pass. All 87 wider native scripts completed on
  the same public build. The two strict Helvetica assertions and the
  font scan's file-origin warning per viewport reproduce on public
  Linux main with system fallback fonts. No native checks were skipped.
  [Source review and release](https://github.com/gabeee0917/cheese/pull/10)
  [Sources, exact comparisons and reproduction](research/2026-12-25-chromatic-approaches.md)
- Next, investigate the peaks exposed by the complete Memphis strain:
  marked attacks and grace/legato overlaps exceed full scale at 70%
  accompaniment on both main and this branch (maximum 1.0612). Compare
  the voice sum and gain staging: the separate lead (0.85685) and unity
  harmony (0.55383) are below full scale, while the mix has six over-range
  samples. Keep the chosen balance, written accents, note lengths,
  graces and saved choices. Subjective listening and gospel/soulful
  comparisons remain open. Also complete the 1912 piano-reference
  reduction: this round's Memphis baseline is the app on main, while
  the separate score-reference renders use the 1914 strain, hymn and
  carol. Continue the existing daily task.

### 26 December 2026 · Output room for the written attacks

- The native guitar player now applies a fixed −3 dB trim after its existing
  effects and compressor. It preserves the chosen chord level and the written
  performance. Imported harmonizer backing recordings join that output after
  the guitar effects, alone or with the line, retaining their own volume and
  dynamics. No storage key, format, saved melody or grip changes.
- Berklee's finger-balance exercise supports retaining the selected balance;
  the Web Audio specification explains the compressor's makeup gain and a
  gain node's linear scaling. The trim value is our implementation choice.
  [Sources, matched measurements and reproduction](research/2026-12-26-mix-headroom.md)
- The 78-case before/after sweep uses the five familiar bank tunes, complete
  1912/1914 Handy strains and the earlier accented 3–2–1 case. It compares five
  ordinary styles and alternatives at 80 BPM, then tone and texture separately.
  Creation events match main exactly. Fourteen earlier renders exceed full
  scale; none of the new ones do. The maximum peak falls from 1.1435 to 0.8095.
  Warm, wistful, tense, open and jazz remain listening targets, not heard facts.
- Chubb's Ode, Dunlop's New Britain and Maddock's carol match their pinned
  source events again. The 1914 blues, hymn and carol retain all three score
  reference settings and their complete phrase comparisons. The 1912 source
  scan and upper voice were rechecked; its full piano-reference reduction is
  still open.
- New native checks tap both sides of the output gain in one render: nine
  comparisons over 13,005,092 samples, with maximum error below 0.00000003.
  The same checks also pass at 48 kHz, with maximum peak 0.8018.
  All three chord levels and isolated parts behave correctly. Recording
  routing, old-save byte retention and 390/1440 layout checks pass. The 178
  focused tests, 113 writing tests, 11 bridge/recording tests and 57 script
  parses pass. All 89 native scripts in the full checklist completed on the
  same public build, including data safety and old JSON/ZIP/recording restores.
  The two strict Helvetica assertions and one file-origin font-scan warning
  per viewport reproduce on untouched public Linux main. The random Fills
  Octave check failed once then passed unchanged; fixed-seed main/feature
  settings and events match, while main also has a separate random Country
  incidence failure. No Fills source or assertions were changed. Full limits
  and the shared player's effect on picked backing are in the research note.
- Integrated the late main `7e3a877` update, keeping both contributors' entries.
  All six owned built modules are byte-identical to the first tested build.
  Repeated the full 89-script checklist, all 302 focused/writing/bridge tests,
  57 parses and 44.1/48 kHz checks on the combined result. Final Fills checks
  pass; only the documented font assertions/warnings remain. The exact tested
  public build and integration evidence are in the research note.
- Next: complete the 1912 piano reference, then test source-led gospel/soulful
  movement on contrasting familiar phrases and earlier regressions. Preserve
  the listening setup. Subjective listening remains unavailable; the fixed
  output trim is not a true-peak limiter for arbitrary music or recordings.
  Continue the existing daily task without an end date.

### 27 December 2026 · Resume the existing headroom review

- Reused draft PR 11 rather than creating another release. Reviewed and merged
  main `e70ac8f` into the feature work, preserving Claude's mood-shape and
  minor 2-5-1 updates. The six owned built modules remain byte-identical; the
  generated root page is left to the existing workflow.
- The 178 focused, 113 writing and 11 bridge/recording checks, 57 parses,
  native data safety, old JSON/ZIP/recording restores, saved A/B and fixed
  phrase playback pass again. Headroom and 390/1440 layouts pass on the
  integrated public build. Fixed-seed Fills settings/events match the new main.
  Both 44.1/48 kHz headroom runs pass, as do 21 score-reference/generated
  full-phrase settings and the separate breath comparison. The integrated
  random Fills check passes this round.
  All 89 checklist scripts completed on the same build, with no skipped checks.
  Full logs match only the two baseline Helvetica assertions and the font
  scan's file-origin warnings; no other failures were found.
  [Integration evidence and limits](research/2026-12-26-mix-headroom.md#resumed-integration--27-december-2026)
- Next: complete the 1912 piano reference, explicitly retaining its written
  left-hand rests under the moving upper line. Then compare source-led
  gospel/soulful motion with the hymn, carol and earlier regressions at the
  same tempo, sound and level. Subjective listening remains open. Continue
  the existing task without an end date.


### 28 December 2026 · Let the written line carry a passage

- Rechecked Handy's 1912 printed page 5. Bars 7–8 withdraw accompaniment
  under a continuous melody; bar 12 is a counterexample to inferring all-part
  silence from a bass rest. Added a documented two-bar piano reduction;
  the complete twelve-bar reference remains open.
- Timeline selection → More → Accompaniment → Notes only releases generated
  chords while keeping every authored event, outer grip and lock. Restore
  chords, Undo/Redo, Versions/Hear A/B and My chord melodies retain the prior
  grips. This is an explicit phrasing choice across existing styles, with no
  per-song or automatic mood rule. Fixed the ordinary-save arrangement
  identifier exposed by the saved-variant check and prevented full save lists
  from silently discarding old records. Existing formats and keys remain.
- The native player rendered 30 matched full-phrase pairs over the hymn,
  carol, 1912/1914 blues and earlier accented tied regression, plus the two-bar
  source reference. Written parts and harmonic routes remain exact; selected
  accompaniment withdraws and returns on the actual next onset. Generated
  grips fit four frets. Both layouts, saved bytes and restoration pass. Default
  harmony, shapes and playback match main across 358 settings / 8,214 grips.
  These are rendered/mechanical findings; subjective listening is unavailable.
  [Sources, counterexample, implementation, checks and limits](research/2026-12-28-notes-only-passages.md)
- Integrated main c38ee24, preserving Claude's folk/country bass runs, tests
  and update entry. Final review corrected a diagram showing an older ringing
  fret after a new written attack; the old fret cannot reappear later. The
  combined public build passes 192 focused, 113 writing, 11 bridge/recording
  tests, 57 script parses, data/backup/old-save checks, 44.1/48 kHz playback
  and both layouts. All 90 native checklist scripts were repeated on that
  build. Only the two strict Helvetica assertions and one file-origin font
  warning per viewport remain, reproduced on untouched current main.
- Next: complete the full 1912 piano reference and compare bass/inner-voice
  re-entry and soulful routes around deliberate omissions on contrasting
  phrases. Continue the existing task without an end date.


### 29 December 2026 · Resume the same passage review

- Reused PR 12 and integrated main 79ee40e, preserving Ear Studio volumes,
  the neo-soul correction, new licks and ev1. Kept both contributors' update
  entries and tests. Existing branches, user data and storage formats remain.
- A delayed observation on main reproduces the two-second recording's expired
  active flag. The routing test now records actual native starts and the
  shared output bus, with the same gain/sample assertions. Both layouts pass
  the explicit delayed-observation check; production audio is unchanged.
- The synthetic-note check now feeds its unchanged pitches on the browser
  clock, stopping on acceptance or the existing maximum hold duration. IPC had
  lengthened holds, and feeding past acceptance polluted the next step. It
  passes on feature/main at both widths; pitch/score assertions and production
  Ear Studio code remain unchanged.
- The same fixed hymn, carol, blues and earlier regression remain the musical
  controls. Default harmony, grips and playback match current main across
  358 settings / 8,214 grips. The 192 focused, 113 writing, 11 bridge/recording
  tests and 57 script parses pass. All 91 native checklist scripts completed;
  after the documented timing repairs and sequential retries, only the two
  baseline Helvetica assertions and file-origin font warnings remain,
  reproduced on untouched main. Data safety, old JSON/ZIP/recording restores,
  30 fixed phrase pairs, score references, 44.1/48 kHz playback and 390/1440
  layouts pass. Fresh screenshots were inspected. Initial failures, retry
  evidence and limits are retained in the research record.
- [PR 12](https://github.com/gabeee0917/cheese/pull/12) holds the exact tested
  head, source review, merge and deployment evidence; source validation alone
  is not a claim that the live page changed.
- Next musical question remains the full 1912 piano reference and bass/inner
  re-entry around deliberate omissions, including soulful comparisons. The
  two-bar reduction is complete; the twelve-bar reduction and subjective
  listening remain open. Continue the existing task without an end date.

### 29 December 2026 · Written graces and a continuing voice

- A larger score audit corrected the 1912 Memphis input: bar 3 rises C-sharp5
  to D5 under a short slur, bar 4 reaches G5, and the final F4 of bar 11 ties
  into an inner voice beneath the new B-flat4. Earlier Memphis measurements
  used the old fixture; they are not evidence of exact score reproduction.
  The hymn, carol, 1914 blues and earlier regression material are unchanged.
- The corrected complete strain is available in the existing Familiar melodies
  picker. The general source loader places incoming graces at their exact
  pitches and reserves a string for an explicitly continuing voice. It
  preflights the whole line, keeps unsupported material unloaded, and retains
  the existing Undo/Redo and saved-data behavior. The build expands one source
  fixture; earlier example objects remain exact.
- The source has 72 noteheads, four same-strand ties, eight short paired slurs,
  three closing G5 graces and the separate F4 handoff. Its two silent preparation
  beats are identified as comparison setup, not a written pickup. Remaining
  piano chord voices and the full original piano-reference setting remain open.
- [Source, rationale, fixed comparisons, tests and limits](research/2026-12-29-source-voices.md)
  records native versus mechanical evidence. Final integrated verification and
  publication evidence will be recorded before release; no listening claim.
- Next: complete the full 1912 piano reference, then inspect bass/inner-voice
  re-entry and soulful routes around deliberate omissions. Continue the task
  without an end date.

### 30 December 2026 · Resume the source-voice integration

- Recovered the intact feature checkout and integrated latest main `f37f208`,
  preserving Claude's three Fills/lick releases. PR 12 is already merged and
  verified live; no duplicate release or recovery migration was started.
- Re-read the 1912 score systems and retained the documented corrections.
  The old five starters remain exact. Source loading preserves three playable
  graces and, on an original control, a written two-beat sustain previously
  cut to half a beat. No melody transposition or chord-label mood guarantee.
- The integrated public build passes 204 focused tests, 113 writing tests,
  57 script parses, the 338-lick check and native data safety. The interrupted
  29 December sweep was incomplete; fresh broad native checks are in progress.
  A quiet rest-control retry passes. The two-bar piano-reference input now
  reserves strings for its independent voices with exact written-event
  equality; generated accompaniment and test tolerances are unchanged.
- Full evidence and pending checks are maintained in the linked source-voice
  research record. No subjective listening claim or source-only deployment
  claim. Finish integrated verification and review/merge this task's own PR.
- Native source checks now pass 24 matched settings and the separate 30
  passage pairs plus two-bar reference. Default harmony, grips and playback
  match main across 358 settings / 8,214 grips; 328 focused/writing/bridge checks
  pass. The draft source is retained in [PR 13](https://github.com/gabeee0917/cheese/pull/13).
- Next musical counterexample: at Memphis's last F5, the settled home-labelled
  setting sounds D3/A3/F4/F5 without B-flat; the hymn and carol controls retain
  their home roots. Complete the piano reference, then compare audible home
  support with useful rootless colour when a fixed tune ends on 3 or 5. Inspect
  bass/inner re-entry around the source's omissions and soulful routes. This is
  a source/render observation pending listening, not an automatic wrong-chord
  judgment. Keep this task active without an end date; leave the older task paused.

### 30 December 2026 · Current-main release validation

- The first frozen integration completed all 92 checklist scripts. The older
  rhythm-input failure also reproduces on main; using the recorder's audio
  clock retains four taps and all original input/version assertions on both
  builds. Only the reproduced public-font findings remain after the two
  supporting input-clock repairs; no production input or audio code changed.
- Integrated main `669a274`, preserving Claude's jazz walking bass and its
  new/updated tests and release notes. The new public build is frozen as
  `914760ea8c1c1cd7f71641e7515d7aeff69f1d9bf63db23bba3c10075cf759f5`.
  Fresh focused tests, syntax, data/backup, layouts and 24 fixed-source
  comparisons against current main pass. All 17 targeted current-main checks
  completed, including updated Fills/genre/progression checks, source/headroom,
  recording routes, both input-clock checks and eleven bridge tests. Unchanged
  feature/main retries clear a phone Fills reload visibility/genre finding;
  the original log remains. The earlier full sweep is not represented as a
  new full sweep of this later page. The unchanged writing source retains its
  113-test pass: 328 focused/writing/bridge checks overall, with 57 parses.
- [PR 13](https://github.com/gabeee0917/cheese/pull/13) holds the exact reviewed
  source and merge/build/deployment record. Source validation and live-byte
  verification are separate; no subjective listening claim.
- Reach audit: the incoming grace at beat 24.4 overlaps F4/B-flat4 at frets
  10/11 with G5 at fret 15 for a brief five-fret span. Generated grips are
  within four, but the authored performance is not uniformly four-fret.
  First improve generic grace-aware held-voice placement, preserving every
  written pitch and duration. Then complete the piano reference and compare
  audible tonic-root support with rootless colour and bass/inner re-entry.
  Keep the existing task active and the older task paused.

### 31 December 2026 · Reach across a grace and a continuing voice

- Started from current main `6a16e8a`; no open Harmonizer PR remained. PR 13
  is merged and live-verified history. Retained Claude's new fill-test sampling,
  348-lick bank and release notes; no duplicate migration or prior release.
- Re-inspected the 1912 source's final system. The general source loader now
  plans overlapping voices and incoming graces before replacing a line, with
  preserved slur/tie strings, fixed pitches/timing, bounded preflight and Undo.
  Only failing overlap components are searched; the five earlier starters keep
  their exact previous note objects and fingerings. Saved choices stay saved.
- The first closing grace's source overlap moves from five frets to four by
  placing the continuing F4 on another string. This is not a mood judgment or
  a claim that every generated accompaniment/finger assignment is playable.
  Twelve in-range transpositions, custom tuning/capo, original two-voice
  counterexamples and the earlier cadence generalize the checks.
- The short B-flat–G slur now shares a string. Retaining its exit position
  avoids an interim seven-fret jump into the sustained F. The arrangement
  adapter respects written sustains, graces and same-string articulations from
  their first attack, avoiding an abandoned-string unison found in the first
  integrated audit. Existing saved arrangements still bypass generation.
- [Source, rationale, comparisons, limits and verification](research/2026-12-31-source-reach.md)
  tracks the round. The build, 344 focused/writing/bridge tests, 57 parses,
  native data/backup, saved variants and 390/1440 checks pass. All 24 harmonic
  routes/authored events and eighteen control creations match main. The six
  blues settings keep the complete closing bar within four frets; their last
  F5 now includes the home root through the physical-string handoff, without a
  cadence-ranking change. The resumed integrated checklist completed all 93
  scripts. Unchanged Explorer and Ear Trainer retries pass alongside main;
  the two baseline Helvetica assertions and file-origin font-scan warnings
  remain recorded. Stronger complete-closing-bar checks pass in sixteen source
  tests and all 24 native settings. [PR 14](https://github.com/gabeee0917/cheese/pull/14)
  retains exact source review and separate merge/build/live verification.
  No subjective listening.
- Next: complete the full piano reference and investigate home-root support
  versus useful rootless colour at endings on 3 or 5, including bass/inner
  re-entry and soulful routes. The first re-entry counterexample is the new
  Jazz melody-only quarter-beat at 17.75: C3 drops out under B-flat4 before
  F3 returns at 18. Other palettes' lowest-pitch changes improve or remain
  equal; no universal mood/listening improvement is inferred. Keep the task
  active without an end date.

### 1 January 2027 · One ordinary melody attack on the chosen grip

- Started from main `9474b55`; no open Harmonizer PR remained. Preserved
  Claude's bossa/short-fill/technique safeguards and 358-lick bank. PRs 1–14
  remain history; no migration, duplicate site or competing task.
- The actual Jazz blues creation doubled the melody on 24 attack onsets.
  New every-note arrangements can now play a plain melody attack on the
  selected grip, retaining exact pitches/rhythm/accents and legitimate chord
  voices on the original string. Protected techniques, written voices, ties,
  melody-only/notes-only and Let ring remain physical. Old saved arrangements
  keep their exact previous playback through an optional per-choice setting.
- Re-read the 1912 Handy page and identified historical Jingle verse source;
  compare the unchanged hymn and earlier tied cadence too. The new checks
  retain old named saves and A/B versions, with tuning/capo and an incoming
  grace/overlap counterexample. Pinned npm dependencies also repair the fresh
  checkout Acorn failure reported by Claude.
- [Source-to-rule rationale, fixed comparisons, evidence and limits](research/2027-01-01-grip-playback.md)
  records this round. The public build, 233 focused tests, eleven bridge tests,
  24 fixed native routes/renders, exact legacy playback, data safety, old/new
  saves and both layouts pass. The corrected notes-only selection/restoration
  check passes on feature and main. [Draft PR 15](https://github.com/gabeee0917/cheese/pull/15)
  preserves the reviewed source. Execution access went offline before the
  remaining broad-suite/backup results and a fresh published-head validation
  could be collected. Recover the logs or rerun those checks before readiness
  and autonomous merge. No merge, live publication or subjective listening
  claim; the existing task remains active.
- Next: the remaining protected tied-note unisons and whole-phrase five-fret
  blues spans, keeping ties continuous and old saved fingerings exact. The
  full piano reference and Jazz quarter-beat re-entry question remain open.
  Keep the existing task active without an end date and the older task paused.

### 1 January 2027 · Verification continuation after reconnecting

- Recovered the original workspace and retained completed checks, including ZIP,
  legacy JSON and recording restore. A fresh checkout of PR 15 builds to the
  same frozen page; its data-safety, named-save and thirteen focused comparison
  checks pass. The resumed checklist reached the older Harmonizer checks before
  a second transport disconnect. Completed logs are retained for recovery.
- The drone-volume sample-window assertion also fails on unchanged main; an
  unchanged feature retry passes the 1.99× gain measurement. The Ear Studio
  source and test are identical across those builds. Preserve this finding;
  do not lower its threshold or change unrelated audio behavior to clear it.
- Added a narrowly scoped PR workflow and strict, sharded wrapper around the
  existing runall list so verification can complete independently of this
  workspace. Production HTML and the existing publishing workflow are
  unchanged. The eight planning/classification cases pass in V8; actual Node
  and native checks on the new CI are pending. Keep PR 15 draft until the
  required results are reviewed and any genuine regression is fixed.

- Integrated current main `e82ae22` on the feature branch, preserving Claude's
  funk octave-bass source, tests, generated index and release entry. Both new
  What is new entries are retained. The combined public build has changed;
  hosted CI must verify its new hash before merge. Earlier frozen-page results
  remain historical evidence, not a claim about this later integration.

### 2 January 2027 · Durable verification and current-main release continuation

- Recovered PR 15 from GitHub after scratch pruning. Its hosted run
  [53041464271](https://github.com/gabeee0917/cheese/actions/runs/53041464271)
  passes all 94 native/legacy checks plus eight runner, 233 focused and 113
  writing tests. The two missing-Helvetica assertions and two file-origin
  font-scan warnings are explicit limitations, not silently clean font passes.
  The unchanged Ear Studio volume check passes in the isolated hosted run.
- Integrated current main 76f1602, preserving Claude's soul/funk work, reload
  and bossa sampling repairs, 368 licks and both contributors' release notes.
  Both shared text conflicts retain all source entries. Generated index stays
  exactly the current-main workflow blob; this task does not generate a commit
  for it. The combined public page changes again and is checked as a new head.
- Each CI shard now logs its page hash as well as retaining strict per-check
  reports. PR 15 is the authoritative record of the final tested head, current
  checks, merge and observed deployment. Earlier draft/offline notes above are
  checkpoint history, not instructions to recreate work or wait for sign-off.
- Next remains continuous tied-group placement: the VM-only trial removes the
  remaining two blues excerpts' unisons but can widen an earlier cadence grip.
  Verify native articulation, old saves, phrase joins and full reference before
  adopting it. No new tied-note rule, listening judgment or mood guarantee is
  shipped in this continuation. Keep the existing task active without an end
  date and the older task paused.

The 2 January integrated public build is SHA-256 `d68098045263a792f61e554bb5393c96d7ea323f8578b7b451c99e49ee50d993`. Native node ds1 passes before publication: all 29 seeded keys and 37 saved items survive. The eight runner tests also pass locally. Hosted checks for the exact published head remain the gate for readiness and merge; PR 15 records their final results and deployment evidence.


### 3 January 2027 · Tied voice continuity and upgrade comparisons

- PR 15 is merged at `b580da3`; its workflow and canonical live bytes were
  verified on 2 January. Start from main `82777d7`, preserving Claude's blues
  call, roll-form test repair, audits and 378 licks. No open PR or unmerged
  Harmonizer branch remains to resume.
- Re-opened the 1912 Memphis and 1914 St. Louis editions with matching PDF
  hashes and enlarged tie/slur counterexamples. All five fixed source cases
  retain their original events. Same-pitch repetition is not inferred to be
  a tie from a different piano voice.
- Automatic Top/Any arrangements constrain an eligible tied group to its
  first sounding string. Existing physical/voice choices, explicit old/new
  grip locks, fallback and saved playback are protected. No event-builder,
  harmonic-ranking, key or format change.
- [Sources, rationale, comparisons and current evidence](research/2027-01-03-tied-voice.md)
  distinguish the implementation from the score's technique and the earlier
  VM/native preview. Fourteen new source checks and hz53's thirteen tests with
  external baseline comparison enabled pass within 247 focused tests. Node ds1
  retains all 29 keys and 37
  saved items. Both layouts were inspected. Local native upgrade
  checks pass: 30 fixed settings, 31 renders, 120 old named-save loads
  and twenty old A/B loads across two widths/two formats. Doubled onsets fall
  8 → 0; Memphis whole-phrase span falls 5 → 4. The four controls retain their
  phrase joins/reach. Runner/focused/writing total 368 passes.
- Extended the thirty-setting native comparison with an independent main build,
  actual old named saves/A/B versions and the existing St. Louis reduction.
  The original result wins when tie ownership is already correct, preventing
  incidental control revoicing. Explicit conflicting grip locks also win.
  [Review branch and associated PR](https://github.com/gabeee0917/cheese/tree/harmonizer/tied-voice-continuity)
  record the exact head, required broader CI, merge and live verification. The
  public page hash is `9db8b0232da6bcc9752792d37bf3734c8b2e1ebbe90608b0a84344225214ab1f`.
  Next: listen to Jazz Memphis at 17.75 (C3/F3/B-flat3 now continues where the
  earlier version left space), compare its inner/bass motion with the source,
  complete the Memphis piano reference and investigate source-position tradeoffs.
  Retain rendered/heard limits rather than declaring H4 or all moods complete. Keep the priority active without an end date and
  the older task paused.


- Hosted run 53351575350 on the first 3 January source head completes all 94
  native scripts; the Harmonizer, backup/old-save and playback checks pass.
  Existing public-font findings remain. One Fills test reads a stale requested
  length: identical seeded native probes on main and feature request seven
  notes but produce a valid ten-note repeated-hook echo. The supporting `ds2`
  repair checks the composed configuration, retaining the nine-note minimum
  and all production Fills code. See the research record and PR 16 for the
  original failure, final exact-head CI, merge and deployment evidence.
