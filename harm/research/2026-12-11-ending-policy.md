# 11 December 2026 · Requested endings before local transition bonuses

**Land home on 1** could end Ode to Joy's bar-grid route on Am7 even though a
supported G chord was available. The ending request was only a weighted bonus;
other path scores could outweigh it. Selection now considers the supported
tonal destination first, then style diversity and path score. Automatic
walking-bass, line-cliche and sequence routes retain the best available ending
priority instead of silently undoing that request. Melody events stay fixed.

## Source-to-rule rationale

| Primary source | Musical distinction | Implementation policy |
| --- | --- | --- |
| [Robert Hutchinson, Cadences, 7.4](https://musictheory.pugetsound.edu/mt21c/cadences.html) | Tonic arrivals differ from dominant and deceptive arrivals | When a major/minor tonal close is requested, prefer an available compatible tonic destination; otherwise retain a supported dominant or the existing fallback |
| [Hutchinson, The Period, 13.3](https://musictheory.pugetsound.edu/mt21c/PeriodForm.html) | An earlier phrase can remain less conclusive than the final phrase | Apply this priority to the requested final ending, not every internal phrase |
| [Open Music Theory, Classical cadence types](https://openmusictheory.github.io/cadenceTypes.html) | Cadences involve harmony, melody, rhythm and form; tonic arrivals can have different melody notes | Check the final melody against the chord's triad. Do not infer a dominant simply because the tune ends on melody degree 5, or label a final tonic chord alone an authentic cadence |

The sources supply musical distinctions, not a software ranking algorithm.
The priority order is our interpretation of an explicit player request. This
conservative policy applies to major/natural-minor settings: supported tonic
triad members and compatible bass, then a supported major-dominant triad member,
then the original style/score fallback. Colour chords can still qualify. If no
such arrival is available in the retained candidate graph, no chord or melody
note is invented. This is not a universal rule for blues, modal or open harmony.

**Leave it open**, modal settings and unpitched final events bypass the new
tonal priority. Written progressions, saved variants, existing storage keys and
formats are untouched. A smaller number of compatible alternatives is preferable
to an extra alternative that contradicts the requested destination.

## Verified melodies, complete phrases and reference grids

The unchanged [melody bank](../fixtures/familiar-melodies.json) supplies exact
events. On 11 December, the two Mutopia source blobs still match the verified
editions: Ode to Joy `bb85fdfe8902d648f9d541393efe0b52cb412865`, New Britain
`c83835c5f8ebb0dda73bf6cf9ed2eba7355b4ac0`. Jingle Bells reuses its unchanged
8 December verse verification. No private performance was used.

| Case | Verified source / reference | Before → after in the app's generated routes |
| --- | --- | --- |
| Ode to Joy, first eight bars, G major | [Peter Chubb, Mutopia 528](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly): bar 4 ends on A over D major; bar 8 ends on G over G major | Bar grid, Diatonic: final Gmaj7 → Am7 becomes Gmaj7 → Gmaj7. This supports the requested home arrival; it is tonic prolongation, not a newly demonstrated authentic cadence |
| Amazing Grace / New Britain, pickup plus seven bars, G major | [Steve Dunlop, Mutopia 1283](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly): final D sits over G/B | Bar-grid home arrival is retained. The unit check also recognises the inverted source destination; melody degree 5 does not itself mean a dominant ending |
| Ode's first four-bar phrase, source cadence grid | Same Chubb soprano; a manual chord marker at the written A eighth, aligned beat 13.5 | The reduced Diatonic reference remains Gmaj7 → D7. Borrowed changes from Gmaj7 → Dm7 to Cmaj7/D → D7; Jazz from Am9 → G6 to Am7/D → D9. These are generated colours over the source's cadence timing, not copies of its full accompaniment |
| Jingle Bells verse, pickup plus four bars | [Dave Maddock, Gutenberg 10535](https://www.gutenberg.org/files/10535/10535-ly/10535.ly) | Preserve the written pickup, rest, sixteenths and repeated attacks while checking both ending choices |
| Earlier 3–2–1 regression | Original disposable cadence control | A closed Borrowed bar-grid route changes from Fm6 to Cmaj7. The borrowed colour remains possible under open settings; it is not declared musically wrong |

The manual reference grid uses the existing editor's chord markers. It changes
neither pitches nor onsets/durations and is confined to the benchmark, not a
song-specific production rule. A once-per-bar setting cannot reproduce the
source's within-bar chord change. The first half-cadence on that coarser grid
therefore remains a separate harmonic-rhythm/phrase question.

## Mechanical comparison and joins

Compared actual built source against review commit `ecbe86b`: three familiar
excerpts, Ode's complete first phrase and source cadence grid, plus the earlier
3–2–1 control. Compare two-beat/bar grids and the separate manual reference grid
at fixed 80 BPM, clean tone, plucked accompaniment, standard tuning and written
note lengths. Each case compares home/open settings within its own grid in
Diatonic, Borrowed, Chromatic, Jazz and Pedal. Mood labels remain listening
targets: settled, wistful, tense, floating and jazz colours.

- Current: **217 settings / 3,399 shapes**; baseline: **219 / 3,417**. Two less
  compatible alternatives are omitted. **11 first routes** gain a higher
  supported destination priority. Alternatives falling below their first
  route's ending priority fall **17 → 0**. This is a policy diagnostic, not a
  listening rating.
- **110 sampled open-route signatures are identical**, including their chord
  and option data. **80 modal signatures** also remain identical on an original
  compatibility control; that control is not advertised as verified repertoire.
- All source melody pitches stay highest. Actual app full-playback event
  creation retains pitches, onsets, lengths, rests, accents and programmed
  melody velocity. All generated grips stay within four frets. No audio file,
  measured loudness or listening result is claimed.
- Join snapshots record actual generated bass and inner pitches at the previous
  chord, final chord entry and final melody arrival. In Ode's closed bar route,
  bass G2 moves to D3 at the final chord entry and back to G2 on the final G;
  inner G3/B3 persist. These are grip observations, not an assertion of a formal
  authentic cadence.
- Amazing Grace's closed bar-grid route still jumps from bass E2 to G3
  (**15 semitones**); its open inverted option uses B2 instead. This existing
  register issue is unchanged. The stored snapshots make it a concrete next
  voice-leading case rather than treating endpoint support as complete success.

## Checks, reproduction and limits

Public build passes; **78 focused/bridge checks + 113 writing checks** pass.
All **49** generated scripts parse. The earlier 24-setting/480-shape audit and
context/reach audit also pass. Required native `ds1.js` and `hz28.js` cannot
launch because `chromium_headless_shell-1234` is missing; installing the matching
Chromium again returned HTTP 403. Native data safety, 390/1440 rendered layouts,
audio rendering and listening remain pending for Claude.

Build this branch and a disposable checkout of `ecbe86b`, with Acorn installed
outside the source checkout, then run:

```sh
NODE_PATH=/path/to/tools/node_modules node harm/research/audit-ending-policy.cjs --baseline-root=/path/to/baseline --summary
```

Omit `--summary` for every checked first route. The committed
[summary and join snapshots](2026-12-11-ending-summary.json) preserve the compact
evidence. The shared isolated-VM harness runs actual built declarations and
playback-event creation; it does not simulate a browser or listening.

To try: load a familiar preset, keep tempo/tone fixed, select Once per bar,
then compare Land home on 1 with Leave it open. On Ode's first phrase, use the
existing Manual marker at the written A eighth to compare the source cadence
timing without changing its melody.

**Next:** bass-register/inner-voice continuity, especially the retained Amazing
Grace join; source-informed internal cadence timing; broader verified modal
repertoire and complete phrase auditions when audio is available. Keep H1
listening and full reference-setting comparisons open. Review remains
[draft PR 2](https://github.com/gabeee0917/cheese/pull/2), source only; Claude
tests and merges, with no live publication claimed here.
