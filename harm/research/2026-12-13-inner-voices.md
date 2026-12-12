# 13 December 2026 · Common inner pitches across changing grip sizes

The existing scorer matched accompaniment notes by their position from the top
of each grip. When a middle voice entered or left, that could misidentify a
common pitch as a moving voice. Unmatched voices were free. The replacement
aligns ordered pitches, separates the actual bass, and gives a voice entering
or leaving a small cost. Melody pitches and selected chord routes stay fixed.

## Primary sources and our interpretation

| Source, opened 13 December | Supported idea | Implementation interpretation |
| --- | --- | --- |
| [Berklee Online, Voice Leading Paradigms](https://online.berklee.edu/takenote/voice-leading-paradigms-for-harmony-in-music-composition/), course excerpts by Russell/Kirby, Shim and Schmeling | Shared pitches can remain in one line while the other voices move economically | Align accompaniment pitches in order when grip sizes differ, rather than automatically matching by rank |
| [Robert Hutchinson, 26.7](https://musictheory.pugetsound.edu/mt21c/VoiceLeadingFourPartsRootPosition.html) | Upper common tones and the bass have different movement roles | Keep the actual bass separate from the inner-pitch alignment, retaining its established register preference |
| [John Peterson, Open Music Theory: Cadential 6/4](https://viva.pressbooks.pub/openmusictheory/chapter/cadential-64/) | A tonic spelling above the fifth in the bass need not act as a resting tonic in classical cadence contexts | When the player explicitly requests a supported tonal home ending, prefer available root/third bass grips before the path score; do not equate common-pitch retention with a completed arrival |

These sources do not prescribe our numerical cost or guarantee a mood.
The ordered matcher uses actual MIDI distance, the existing texture weights,
the existing common-pitch reward, and a four-semitone-equivalent cost for each
voice entering or leaving. It can treat a large register change as a release
and new entry, rather than pretending that the same voice necessarily made it.
It does not infer full contrapuntal voice identities, sustain, or an audible
legato connection merely because two pitches match.

The home-bass preference is scoped to automatically generated major/minor Top
melody settings with a supported tonic arrival. Root and first inversion share
priority; a first inversion such as New Britain's G/B stays available. This
ending priority is bypassed for open/modal settings, explicit slash basses/pedals
and edited/saved routes; grip locks still constrain selection. If no preferred final grip survives the candidate
graph, the existing fallback remains. A tonic chord alone is not labelled an
authentic cadence. Bottom melody retains its previous upper-voice scorer.

## Verified, fixed source material

- **Ode to Joy**, Chubb's Mutopia-2009/08/05-528 soprano, first eight bars and
  complete first phrase: [edition](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly),
  current raw-file blob `4872ed235211b31fc860add6b539f498b4333d81`.
- **Amazing Grace / New Britain**, Dunlop's Mutopia-2008/02/19-1283 soprano,
  pickup plus seven bars: [edition](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly),
  current blob `8c339799c6cc60bc1244324c245a2464407e5cd2`.
- **Jingle Bells**, Maddock's historical verse pickup plus four bars:
  [Gutenberg 10535](https://www.gutenberg.org/files/10535/10535-ly/10535.ly),
  reusing its unchanged 8 December verification, not the modern chorus.
- The earlier original **3–2–1** case and the source-timed Ode manual cadence
  grid from 11 December remain controls.

The two freshly fetched Mutopia files now carry `license = "CC0-1.0"` and the
same edition identifiers/public-domain dedication. Re-parsed their selected
written pitches and durations against the unchanged fixture events, including
separate attacks and the dotted/eighth patterns. Retain the documented pickup,
metre, rests, ties, accents and phrase placements. Updated only verification
metadata; the audit checks all musical fields against `a079999`. No raw score,
contact metadata, licensed arrangement or private performance is committed.

The source reference has an earlier dominant arrival and later tonic in Ode;
New Britain's excerpt ends on melody D over G/B. Generated colours and guitar
grips are our implementation, not copies of either full accompaniment.

## Whole-phrase mechanical comparison

Compared actual built declarations and selected grips with review commit
`a079999`, using the same Smart mix, Top voice, standard tuning, 80 BPM, clean
tone, plucked accompaniment and programmed levels. Keep written note lengths.
Compare two-beat/bar grids, the separate manual cadence grid, home/open endings
and up to two alternatives in Diatonic, Borrowed, Chromatic, Jazz and Pedal.
Settled, wistful, tense, floating and jazz colours are listening targets, not
ratings. Gospel and broader modal repertoire remain roadmap work.

| Mechanical observation | Before | After |
| --- | ---: | ---: |
| Settings / generated shapes | 217 / 3,399 | 217 / 3,399 |
| Harmonic-route signatures | 217 | All 217 identical |
| Adjacent accompanied-note pairs | 3,182 | 3,182 |
| Melody-only notes | 0 | 0 |
| Inner-voice count changes | 713 | 654 |
| Sum of changes in inner-voice count | 861 | 748 |
| Sounding notes across settings | 13,142 | 13,226 |
| Bass jumps larger than an octave | 2 | 0 |
| Bass jumps larger than a fifth | 33 | 34 |

The independent audit counts exact pitch intersections, not the production
matcher's weights or cost. On **2,304 joins** whose voice counts are identical
on both sides before/after, pitch-entry/exit counts fall **2,283 → 2,257** and
common inner pitches rise **3,310 → 3,323**, over the same 4,240 opportunities.
Ode and Amazing Grace each have controlled improvements. This is modest pitch
retention evidence, not proof of audible musical quality.

All source melody pitches stay highest. The app's own full-playback event
creation retains onsets, durations, rests, accents and programmed melody
velocity, and all generated grips span at most four frets. Eighteen original
Bottom controls remain identical, including with home intent supplied. Fifty-six
eligible sampled home arrivals retain root/third bass support.

### Phrase joins and counterexamples

- Ode home/bar/Diatonic still ends D3 → G2, with common inner G3/B3 and fixed
  melody G4. A trial of the new matcher retained D3 under the final tonic and
  weakened that arrival. The final-grip preference preserves the requested
  destination rather than letting local smoothness override it.
- Amazing Grace home/bar/Diatonic closes A2 → B2 under fixed B4/A4 → D5,
  retaining the Gmaj7/B arrival. This replaces the baseline E2 → B2 approach.
  Its density changes increase 3 → 7 while total sounding notes fall 71 → 63:
  an explicit counterexample to any claim that every route becomes steadier.
- Ode home/two-beat/Diatonic alternative 2 has controlled pitch edits 29 → 25;
  Amazing Grace home/two-beat/Borrowed first route has 35 → 31.
- Jingle Bells' first Jazz route has controlled edits 10 → 12 on both grids.
  The earlier 3–2–1 home/bar route also loses a common inner pitch while choosing
  a root-bass tonic rather than first inversion. These are retained audition
  questions, not concealed failures or universal claims about either voicing.

[The summary](2026-12-13-inner-summary.json) retains complete representative
pitch lines, joins, case totals, improvements and regressions. Meanings of
common-pitch counts and comparison opportunities are explicit. No measured
loudness, rendered audio, phrase listening or mood-success result is claimed.

## Adapter correction, preservation and checks

Inspection found that the native `hzArrange` adapter did not forward `gap` to
the arrangement engine. Direct research inputs already included it, so they
could not establish the adapter's rest-reset behaviour. It now forwards written
rests and the scoped home-ending intent. New tests execute the real adapter
with captured inputs, including modal/open, edited/saved routes and a matching
saved-grip bypass. This is an isolated check, not a browser integration pass.

Saved keys, format compatibility, finished-shape fields, source notes and grip
locks remain intact. The new input is optional; callers omitting it retain
default final-grip selection. A deliberately locked tonic over the fifth and
explicit slash/pedal choices stay available. The older bass audit now exports
its collection/control helpers instead of duplicating them. Its arrival guard
accepts a move at most a fifth, allowing a later improvement below seven
semitones without erasing the original 15-semitone regression case.

Public build, **116 focused/bridge checks + 113 writing checks**, **49 inline
script parses**, the new comparison and earlier rhythm/context audits pass.
Native `ds1.js` and `hz28.js` cannot launch without
`chromium_headless_shell-1234`; its matching official download again returned
HTTP 403. Full native data safety, 390/1440 rendered layouts, audio rendering,
loudness measurement and complete-phrase listening remain for Claude.

Reproduce after building this branch and a disposable `a079999` checkout:

```sh
NODE_PATH=/path/to/tools/node_modules node harm/research/audit-inner-voices.cjs --baseline-root=/path/to/a079999-checkout --summary
```

Omit `--summary` for every setting. In the review build, load Ode to Joy or
Amazing Grace, keep Smart mix/Top and tempo/tone fixed, select Every 2 beats,
then compare Diatonic/Borrowed and an alternative. Compare Home/Open separately.

Next: broaden the source-verified modal/chromatic repertoire and reference
settings, refine internal cadence timing, and audition the recorded density,
guide-tone and bass tradeoffs through complete phrases. Keep H1 listening and
H4 completion open. Continue [draft PR 2](https://github.com/gabeee0917/cheese/pull/2)
for Claude testing/merge; this source update is not a live-site release.
