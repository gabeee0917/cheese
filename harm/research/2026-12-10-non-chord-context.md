# 10 December 2026 · Passing notes, phrase joins and pedal reach

The harmonizer no longer gives an unsupported melody note a free pass solely
because it arrives by step. Passing and neighbor candidates now use both their
approach and departure, chord-tone anchors, intervening rests, duration and
accent. A longer passing or neighbor note at a chord-window boundary can also
admit a chord that supports its resolution. Melody events are never rewritten.

## Sources and rule rationale

| Primary source | Demonstrated musical idea | Our implementation |
| --- | --- | --- |
| [Robert Hutchinson, Introduction to Non-Chord Tones, 10.1](https://musictheory.pugetsound.edu/mt21c/NonChordTonesIntroduction.html) | Approach and departure distinguish different embellishing tones; metre and duration supply additional qualifiers | Classify single passing/neighbor figures from their surrounding notes. Weight duration/accent separately; a short step by itself is insufficient evidence |
| [Hutchinson, Passing Tones, 10.2](https://musictheory.pugetsound.edu/mt21c/PassingTones.html) | Passing tones connect chord tones; accented and chromatic examples are possible | Permit stepwise connections in either direction, including semitone approaches. Accented or longer passing notes remain candidates |
| [Hutchinson, Neighbor Tones, 10.3](https://musictheory.pugetsound.edu/mt21c/NeighborTones.html) | A neighbor figure departs by step and returns to its starting tone | Require the same chord tone on both sides for this classification |

The numeric penalties, the local chord-tone-anchor requirement, and the modest
extra support cost for longer/accented notes are implementation hypotheses.
These sources do not prescribe those numbers or guarantee a mood. Unconfirmed
notes retain viable candidates with a lower score. They are not forbidden or
declared musically wrong: suspensions, escapes, successive passing notes,
intentional dissonance and resolutions beyond the current slot need broader
phrase context. The existing short leaning-note route remains available.
The card tooltip now describes a stepwise resolution without mislabelling every
lean as an appoggiatura or attaching an unverified artist example.

The candidate-cache fingerprint now includes the preceding boundary note,
onset/metre, rests, accents, ties, unpitched markers and written harmony pitches.
Changing those inputs must recompute candidates. This is a correctness fix,
not an additional music-theory rule.

## Verified melodies and reference cadence checks

The exact events remain in [the existing bank](../fixtures/familiar-melodies.json).
Rechecked the two Mutopia source blobs on 10 December: both match the editions
verified on 8 December. Jingle Bells reuses its unchanged 8 December source check.

| Melody and edition | Score source | Phrase observation from the score |
| --- | --- | --- |
| Ode to Joy, Peter Chubb, Mutopia 528, soprano, first eight bars | [LilyPond source](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly), blob `bb85fdfe8902d648f9d541393efe0b52cb412865` | Bar 4 ends with A over D major; bar 8 ends with G over G major. Keep the dotted rhythms; the first phrase and final arrival have different functions |
| Amazing Grace / New Britain, Steve Dunlop, Mutopia 1283, pickup plus seven bars | [LilyPond source](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly), blob `c83835c5f8ebb0dda73bf6cf9ed2eba7355b4ac0` | The excerpt ends with D over G/B, an inverted home chord. Melody degree 5 alone does not establish a dominant ending |
| Jingle Bells verse, Dave Maddock, Gutenberg 10535, pickup plus four bars | [LilyPond source](https://www.gutenberg.org/files/10535/10535-ly/10535.ly) | Retain the pickup, written rest, sixteenths and repeated attacks; this is the historical verse, not a remembered modern chorus |

Two concrete defects establish the rule change:

- In Amazing Grace's written A quarter → G half, aligned beats 8–11, a D-major
  candidate previously scored **2.24** against **2.10** for G major. The held G
  was treated as passing simply because it followed A by step. The scores are
  now **−0.76** and **1.75**: G supports the actual resolution, while D's held
  non-chord G needs more harmonic justification. These are local engine scores,
  not listening ratings or a claim about the source's complete accompaniment.
- Ode to Joy's final A dotted quarter → G eighth → G half previously could not
  admit a G chord in bar mode because the first leaning note exceeded one beat.
  The preceding B and resolving G establish a passing connection across the
  window boundary. G is now a viable candidate, local score **6.10**. Its short
  resolving note and the longer passing note remain exactly as written.

## Mechanical comparison and reach audit

Compared the actual built engine with public review commit `54a39d8` in a
disposable worktree: two-beat and bar grids; up to two options each in Diatonic,
Borrowed, Chromatic, Jazz and Pedal; three familiar excerpts plus the earlier
3–2–1 cadence. Initial controls were 80 BPM, clean tone, plucked accompaniment,
standard tuning, open strings preferred and written melody lengths. The local
scoring probes above are independent of guitar voicing. The reach check is a
separate accompaniment constraint; no sound-level measurement is claimed.

| Case / grid | Interior slot notes without confirmed local passing/neighbor resolution, before → after | Generated shapes spanning over four frets, before → after |
| --- | --- | --- |
| Ode to Joy / two beats | 62 → 29 | 13 → 0 |
| Ode to Joy / bar | 16 → 2 | 15 → 0 |
| Amazing Grace / two beats | 4 → 2 | 2 → 0 |
| Amazing Grace / bar | 11 → 6 | 2 → 0 |
| Jingle Bells verse / two beats | 16 → 9 | 0 → 0 |
| Jingle Bells verse / bar | 16 → 9 | 0 → 0 |
| Earlier 3–2–1 / two beats | 4 → 1 | 0 → 0 |
| Earlier 3–2–1 / bar | 1 → 0 | 0 → 0 |

Each version produced **79 settings / 1,257 shapes** (60 familiar settings,
19 regression settings). The interior-slot unconfirmed-note count falls
**130 → 58**, and its written duration **111.5 → 46 beats**. This count excludes
the first note of each slot (handled by the anchor/leaning route) and extensions
already accepted by the style. It is a diagnostic defined by the documented
rule, not an independent measure of musical quality. Some
remaining events can resolve over a later chord or function as other kinds of
non-chord tone. All melody pitches remain the highest generated voice. The
app's actual full-playback event creation retains every source melody attack,
duration, rest and accent; input events stay unchanged.

The reach audit exposed a separate bug: fretted pedal basses were excluded from
the generator's existing four-fret span limit. Include them in the same check.
The 32 over-wide baseline grips are now absent; maximum generated span is
**10 → 4 frets**. Open strings remain available. The engine may select a
different pedal register or lighter shape. Explicitly written player notes
and voicings retain their original positions, including intentional wide grips.

These styles are candidates for warm/settled (Diatonic), wistful (Borrowed),
dark/tense (Chromatic), floating/open (Pedal) and jazz-colour comparisons. Gospel
routes, complete familiar reference settings and listening evaluation remain
open. No mood success, rendered audio or actual listening is claimed.

## Checks and next priority

- Public generated-page build: passed; root `index.html` untouched.
- `node --test hz26.js hz27.js hz29.js hz30.js wr1.js`: **61 passed**.
- `cd writing && node --test tests/*.test.cjs`: **113 passed**.
- **48** generated inline scripts parse; new/reused research scripts parse.
- The earlier built-engine audit also passes: **24 settings / 480 shapes**.
- Required native `ds1.js` cannot launch: Playwright's
  `chromium_headless_shell-1234` executable is missing. Installing its matching
  Chromium returned HTTP 403 again. Native harmony/UI/data checks, 390/1440
  rendered layouts, audio rendering and listening remain pending for Claude.

To reproduce the full comparison, build this branch and a disposable checkout
of `54a39d8`, install Acorn outside the source checkout, then run:

```sh
NODE_PATH=/path/to/tools/node_modules node harm/research/audit-non-chord-context.cjs --baseline-root=/path/to/baseline
```

Add `--summary` for the committed
[summary report](2026-12-10-context-summary.json). The shared
[`engine-harness.cjs`](engine-harness.cjs) runs actual built module declarations;
it deliberately omits page initialization and does not simulate a browser.

**Next:** improve cadence ranking in bar mode and non-chord resolutions across
changing harmonies. Ode to Joy's plain first bar-grid route still ends on Am7
despite a viable G candidate and the home-ending setting. Its first bar-grid
phrase ends on Asus2 rather than the reference dominant. The two-beat route has
the expected dominant/home direction. Amazing Grace's bar-grid route ends home,
while its two-beat grid constrains the final chord differently. Preserve these
findings and use source reference settings and complete-phrase auditions to
guide the next change. Do not mark H1 listening or cadence work complete.

Source review remains [draft PR 2](https://github.com/gabeee0917/cheese/pull/2)
on `harmonizer/development`; Claude tests and merges. No live publication.
