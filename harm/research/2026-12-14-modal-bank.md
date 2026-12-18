# Verified Dorian and chromatic examples · 14 December 2026

The existing familiar-melody picker now has five examples, with **Drunken
Sailor** and **Greensleeves** added to Ode, New Britain and the Jingle Bells
verse. Optional `pickerLabel` and `focus` metadata describe the selected excerpt
and useful degrees. Missing metadata keeps the title-only behavior. Jingle's
existing verse label is now data rather than an ID-specific production rule.
No chord-search rule, personal composition, saved grip, key or format changed.
Retained the original Jingle picker wording and the concurrent shared `ap2`
test correction from `050b88d`, which changes no application source.

## Exact versions and reuse

| Example | Identified source | Fixed excerpt |
| --- | --- | --- |
| Drunken Sailor | [R. R. Terry, The Shanty Book Part I, no. 14, pp. 30–31 (1921)](https://www.gutenberg.org/files/20774/20774-h/20774-h.htm#What_shall_we_do_with_the_drunken_sailor) | Vocal verse after the piano introduction: 36 notes, 16 quarter-note beats, 2/4, no pickup, phrase ends at 4/8/12/16; D Dorian |
| Greensleeves | [Aaron Fontaine's Mutopia-2013/03/23-109, titled Greensleaves](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Traditional/Greensleaves/Greensleaves.ly) and [printed score](https://www.mutopiaproject.org/ftp/Traditional/Greensleaves/Greensleaves-a4.pdf) | Upper voice from the quarter pickup through the first double bar: 38 notes, 49 written quarter-note beats, 3/4, lead 2, phrase ends at 26/51; A minor with the written chromatic notes |

Terry's 1921 publication is [listed as public domain by Gutenberg](https://www.gutenberg.org/ebooks/20774).
The Fontaine source carries `license = "CC0-1.0"`, blob
`8c0c6f0ea0ff74ac7984a424f780d0d05a161ada`; the printed footer confirms
the same edition and public-domain dedication. **Its historical source is
listed as Unknown.** This verifies Fontaine's identified version, not the
earliest or universal Greensleeves melody. No score image, MIDI, raw score,
contact metadata, lyrics or private recording is committed.

Read both Terry score images, including the natural B in the third phrase,
and cross-checked every vocal pitch/onset against Gutenberg's identified
`14drunken.midi`, Voice track, beginning at its beat 10. That performance has
humanized ticks and variable tempo: the maximum onset difference from the
written grid is 0.0263671875 quarter beats. **Do not copy its short playback
gates, expressive offsets or velocities as written durations.** The notation
provides the eighth/sixteenth rhythm and the final two separate D quarters.
The fixture excludes the piano introduction and refrain and starts on a full
vocal downbeat. Score/MIDI SHA-256 values are retained in the fixture.

Read Fontaine's printed upper voice and independently re-parsed its relative
LilyPond pitches/dotted durations. Keep both F/G naturals and F-sharp/G-sharp;
the next-phrase A pickup at beat 26; and the two separate final dotted-half
A attacks at beats 45 and 48. No rest, tie or accent is added to either selected
voice. Comparison tempo is 80 BPM; source markings are respectively 108 and 160
quarter notes per minute. The loader keeps the player's tempo/tone preferences.

## Source → application

- Terry's introduction, **Sources of Tunes** and **Editorial Methods**,
  distinguishes modal variants from versions changed by adding leading notes
  or major-key inflections. He calls this tune modal; **D Dorian is our analysis**
  of its D-centred verse, minor third, B natural (6) and C natural (♭7). Loading
  its exact pitches with the Dorian profile prevents the old generic
  major/minor-preset conversion from flattening that B. That direct loader
  already existed; this round supplies a verified modal case and explanation.
- Fontaine's written F-sharp and G-sharp show that a source melody can use both
  lowered and raised 6/7 inside a minor setting. The source note identifies
  those degrees; harmony comparisons leave the actual pitches fixed. No claim
  is made that every Greensleeves version uses the same alterations.
- The optional caption/context fields generalize to future source editions.
  They add no storage key or saved-data schema and never select a chord by song
  title. Existing exact-pitch loading, tuning validation, undo and lock behavior
  remain in place. The earlier three examples retain identical musical hashes.

## Complete-phrase checks and limits

The [mechanical summary](2026-12-14-modal-summary.json) covers all five familiar
examples and the earlier 3–2–1 control: two-beat/bar grids, home/open endings,
Plain, Borrowed, Chromatic, Jazz and Pedal, up to two alternatives per style.
Use the same 80 BPM, clean/pluck, Smart mix, Top voice and programmed levels.
These target settled, wistful, tense, richer jazz and floating/open settings;
they are **listening hypotheses**, not mood ratings. Gospel/soulful and full
source-setting A/B playback remain uncompleted roadmap work.

| Mechanical result | Current | Same inputs at PR 3's earlier `326ac10` |
| --- | ---: | ---: |
| Settings | 238 | 238 |
| Generated grips | 5,474 | 5,474 |
| Harmonic-route signatures | All 238 identical | Reference |
| Maximum fretted span | 4 | 4 |
| Unconfirmed-note warnings | 284 | 284 |
| Written beats behind those warnings | 259 | 259 |

The app's own full-playback event creator preserves pitches, onsets, durations,
rests, accents and melody velocity. Every source note remains highest. The
summary retains complete bass/inner/melody/fret lines for the new examples in
Plain and Jazz, all new example chord alternatives, phrase ends and joins.
Its first-route count includes **explicit pedal-bass intent**, not just upper
chord names; equal chord names over a different pedal are not silently counted
as the same plan. That count does not prove an audible mood difference.

These 238 settings are a **different coverage grid** from the earlier
238-setting/3,774-grip phrase-alternatives report. Do not compare their warning
totals as an improvement or regression. To reproduce that older dataset, use
the bank and audit at `326ac10`. The new bank adds inputs without changing
production search behavior; an additional fixture must not masquerade as a
voice-leading improvement.

Reference observations from the printed sources remain useful for audition:
Terry's first two-bar span uses D minor, the next C major, and the verse returns
to D minor. Our Plain bar route instead begins Fmaj7 → Dm7 and returns Dm7;
Borrowed returns Dmaj7 and Jazz Dm(maj7). Those latter colours introduce tones
outside the source's Dorian palette even though the melody stays exact. Hear
the whole phrase before calling either wistful or settled. Fontaine's selected
lower voice ends on A beneath the melody A; a full original-setting comparison
has not been rendered or heard here. The summary's warnings are not all heard
clashes, nor a licence to ignore unsupported resolutions.

## Reproduction and checks

```sh
GL_PUBLIC=1 bash build.sh
python harm/research/verify-modal-sources.py \
  --drunken-midi /path/to/14drunken.midi \
  --drunken-page30 /path/to/14adrunken.png \
  --drunken-page31 /path/to/14bdrunken.png \
  --greensleeves-source /path/to/Greensleaves.ly
NODE_PATH=/path/to/acorn/node_modules node harm/research/audit-modal-bank.cjs --baseline-root=/path/to/built-326ac10
node --test hz26.js hz27.js hz29.js hz30.js hz31.js hz32.js hz33.js hz34.js hz35.js hz36.js wr1.js
(cd writing && node --test tests/*.test.cjs)
```

`--full` retains detailed older-control routes in the audit output. The default
summary omits that repetition while still checking every generated setting.
Both source verifications, build, **138 focused/bridge checks**, **113 writing
checks**, **50 inline-script parses**, and diff checks pass. `hz28` now checks
source context as well as the exact events/undo for all five presets at 390/1440.
Native `ds1.js` and `hz28.js` were attempted but cannot launch because Chromium
headless shell v1234 is absent. The matching download returned HTTP 403 earlier
on 14 December. Native data safety/layouts, the full Playwright suite, audio
rendering and listening remain pending. No native pass or live publication is
claimed. Continue the existing focused review branch/PR 3 for Claude.

To try the review build, open Melody harmonizer's **Familiar melodies** group,
choose the Dorian Drunken Sailor verse or chromatic Greensleeves verse, and set
80 BPM/clean/pluck before comparing styles and an alternative. Leave the line
unlocked to load a disposable example; Undo restores the earlier line and
choices. Existing saved items and the personal progression remain untouched.
