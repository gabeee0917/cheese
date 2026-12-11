# 12 December 2026 · Bass register through guitar chord joins

The recorded Amazing Grace bar-grid route ended with a bass jump from E2 to
G3, although a reachable lower Gmaj7/B grip was available. The arrangement
engine considered hand movement and capped each matched inner-voice distance
at seven semitones. That did not adequately distinguish a modest bass move
from a change of register, especially when the number of chord voices changed.

## Primary sources and interpretation

| Source, opened 12 December | Demonstrated distinction | Applied interpretation |
| --- | --- | --- |
| [Berklee Online, Voice Leading Paradigms](https://online.berklee.edu/takenote/voice-leading-paradigms-for-harmony-in-music-composition/), course excerpts by Russell/Kirby, Shim and Schmeling | The upper harmony and independent bass have different movement roles; the bass can move by fourths and fifths | Track the actual accompaniment bass separately from the existing inner-voice match. Do not impose an upper-voice third limit on the bass |
| [Robert Hutchinson, 26.7](https://musictheory.pugetsound.edu/mt21c/VoiceLeadingFourPartsRootPosition.html) | Upper common tones can remain while the bass moves by a fourth or fifth | Keep these bass intervals available without the new register penalty; inspect the inner notes separately instead of treating a smaller bass jump as proof of better whole-phrase voice leading |

The sources do not prescribe this software cost or guarantee a mood. Our
implementation adds one score unit per semitone beyond a perfect fifth to
generated-bass transitions. It is a soft preference among reachable grips,
not a ban on large leaps or a complete counterpoint system. The original
chord-quality, hand-position and inner-voice costs remain in force.

Candidates retain their actual bass pitch below the melody, using the current
tuning. A lowest-voice melody has no separate generated bass to relocate.
The best path remembers its last bass register through a melody-only fill;
this reference adds no sounding or held note. Written rests, unpitched events
and lowest-voice lines reset it. An initial trial without that memory inserted
solo notes to avoid the new cost; the final version passes the no-dropped-harmony
comparison below. Shape locks and written notes still take precedence.

## Source verification and fixed comparison material

- **Ode to Joy**, Chubb's Mutopia-2009/08/05-528 soprano, first eight bars and its
  complete first phrase: [edition](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly).
  Fresh raw-file Git blob: `715461fc2991939f2dab4d2fa6a6cd2c401f5160`.
- **Amazing Grace / New Britain**, Dunlop's Mutopia-2008/02/19-1283 soprano,
  pickup plus seven bars: [edition](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly).
  Fresh raw-file Git blob: `5ec5b8c20cd412fd24826c50c22680bdb5971fee`.
- **Jingle Bells**, Maddock's historical verse pickup plus four bars:
  [Gutenberg 10535](https://www.gutenberg.org/files/10535/10535-ly/10535.ly).
  Reuses the unchanged 8 December verification; not the modern chorus or a
  private performance.
- The earlier original **3–2–1** regression and the source-timed Ode manual
  cadence grid from 11 December remain controls.

The two freshly fetched file hashes differ from the earlier recorded IDs.
Re-parsing their selected written notes and durations matches the existing
fixtures exactly; the pickup/metre, separate attacks and phrase placements
remain as documented for those editions. Updated only their verification
metadata. The benchmark also asserts against `82e93ec` that every fixture's
pitches, lengths, rests, ties, accents, key, metre, pickup and phrase-end data
remain unchanged. Both fetched editions still declare Public Domain. Raw
scores and their contact metadata are not committed.

The source New Britain arrival is G/B under melody D. Our generated route uses
Gmaj7/B, adding F-sharp as a colour; it is not claimed to reproduce the source's
full accompaniment. Ode retains the distinction between its earlier dominant
arrival and later tonic. The manual grid changes chord timing, not melody data.

## Actual-engine comparison

Compared the built app with review commit `82e93ec` using Smart mix, Top voice,
standard tuning, 80 BPM, clean tone and plucked accompaniment. Retain written
note lengths and programmed levels. Compare home/open endings, two-beat/bar
grids and the separate manual cadence grid in Diatonic, Borrowed, Chromatic,
Jazz and Pedal, including an alternative where available. Settled, wistful,
tense, floating and jazz colours remain listening targets; gospel comparisons
and broader verified modal repertoire are still roadmap work.

| Mechanical observation | Before | After |
| --- | ---: | ---: |
| Settings / generated guitar shapes | 217 / 3,399 | 217 / 3,399 |
| Sampled harmonic-route signatures | 217 | All 217 identical |
| Adjacent accompanied-note pairs | 3,182 | 3,182 |
| Bass jumps larger than a fifth | 777 | 33 |
| Bass jumps larger than an octave | 313 | 2 |
| Melody-only notes | 0 | 0 |
| Sounding notes across the arrangements | 12,947 | 13,142 |

164 guitar arrangements change; all three familiar melodies have settings with
less excessive bass-register movement. Source melody remains highest and the
app's actual full-playback event creation retains pitches, onsets, durations,
rests, accents and programmed melody velocity. Generated grips span at most
four frets. Eighteen original lowest-voice controls across nine textures and
two open-string settings remain byte-identical to the baseline.

Complete representative bass/inner pitch lines, phrase joins, per-case totals
and every remaining large bass join are in the
[compact evidence](2026-12-12-bass-summary.json). These are actual selected grip
pitches, not a transcription of rendered audio.

- Amazing Grace, home/bar/Diatonic: the final bass move is **E2 → B2** instead
  of E2 → G3 (**7 rather than 15 semitones**). The final grip contains
  B2–D3–G3–F-sharp4–D5; the fixed top D remains. Earlier bar entry retains
  E2 with A2/D3/B3 underneath the fixed B4.
- Ode, home/bar/Diatonic: total adjacent bass movement across the eight bars
  falls from 185 to 51 semitones; the final D3 → G2 move remains a fifth.
  The inner G3/B3 pitch pair at that final join remains common.
- Jingle Bells, home/bar/Diatonic: the final repeated E-flat4 keeps A-flat2
  underneath, rather than jumping to G3 for the last attack. Total bass
  movement is 53 → 12 semitones; written sixteenths and rest are unchanged.
- The two remaining jumps over an octave are the same 16-semitone E2 →
  A-flat3 reset after Jingle Bells' written half-beat rest, in the open
  Borrowed first route on both grids. They are counted and retained for audition.

## Tradeoffs, checks and next priority

This is a bass-register improvement, not a listening verdict or a claim that
every voice is smoother. Density rises overall, particularly in Amazing Grace's
plain bar route (56 → 71 sounding notes). The diagnostic ordered-inner-pitch
motion is 2,201 over 3,674 opportunities before, and 3,387 over 4,522 after;
changing voice counts makes those totals unsuitable as an improvement score.
Inner common-pitch counts and opportunities are recorded separately. Assess
inner-line continuity and balance next, with full-phrase listening when possible.

The public build, **94 focused/bridge checks + 113 writing checks**, **49 inline
script parses** and the comparison above pass. Tests cover the actual lower
grip, a deliberately locked 15-semitone leap, a locked solo fill with no added
bass sound, transposed tuning geometry, fixed input and lowest-voice behaviour.
Native `ds1.js` and `hz28.js` still cannot launch without Playwright's
`chromium_headless_shell-1234`; its matching official download again returned
HTTP 403. Full native data safety, 390/1440 rendered layouts, audio rendering,+loudness measurement and listening remain pending for Claude. No audio or
listening pass is claimed. Saved data formats/keys and finished-shape fields
are unchanged; bass references are internal scoring state only.

Reproduce after building both checkouts, with Acorn outside the source tree:

```sh
NODE_PATH=/path/to/tools/node_modules node harm/research/audit-bass-register.cjs --baseline-root=/path/to/82e93ec-checkout --summary
```

Omit `--summary` for every route's metrics. In the review build, load Amazing
Grace, select Once per bar, Diatonic, Smart mix and Top; play the complete line
and compare an alternative or Borrowed/Jazz at the same tempo/tone/level. The
existing source cadence grid is a separate timing comparison.

Next: density-aware inner-voice matching and complete phrase auditions, the
remaining rest/reset joins, source-informed internal cadence timing and wider
verified repertoire. Keep H1 listening and H4 completion open. Continue
[draft PR 2](https://github.com/gabeee0917/cheese/pull/2); Claude tests and merges.
This source review is not a live-site release.
