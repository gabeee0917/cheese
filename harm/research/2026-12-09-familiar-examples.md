# 9 December 2026 · Reversible familiar-melody comparisons

The verified example bank is now available in the harmonizer itself. Use **Or
load a preset line → Familiar melodies**, then compare Diatonic, Borrowed, Pedal
and Jazz using the existing Play controls. No melody needs to be retyped.

## Sources and implementation decisions

The three public-domain edition excerpts and verification notes remain in
[`../fixtures/familiar-melodies.json`](../fixtures/familiar-melodies.json).
Their notes were checked on 8 December; this round reuses those transcriptions.

| Starting example | Edition source | Detail retained |
| --- | --- | --- |
| Ode to Joy | [Peter Chubb / Mutopia 528](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly) | Eight bars, dotted endings, G major, 4/4 |
| Amazing Grace / New Britain | [Steve Dunlop / Mutopia 1283](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly) | Quarter-note pickup, eighth-note pairs, G major, 3/4 |
| Jingle Bells verse | [Dave Maddock / Gutenberg 10535](https://www.gutenberg.org/files/10535/10535-ly/10535.ly) | Eighth-note pickup, written rest, sixteenths, repeated attacks, A-flat major, 2/4 |

The scores demonstrate specific pitches, durations and written silences. Our
controlled-comparison method requires retaining those details. The loader sets
the source key directly, bypassing the older degree-preset minor-key conversion
and the key-change transposition listener. It assigns playable string positions
without changing register. Every pitch is validated before any line is replaced;
an unsupported tuning/capo or locked line leaves the work untouched.

The app's optional let-ring texture lengthens melody notes. For these starting
examples it is temporarily off, so the app's playback creation uses the written
lengths and leaves written rests silent. This is our comparison policy, not a
claim that the scores prescribe a particular guitar damping technique. Tone,
tempo, playback speed, vocabulary and accompaniment settings stay as set. Only
manual chord marks need a new grid: a source example starts once per bar; undo
restores the earlier manual rhythm and marks.

[Robert Hutchinson's harmonic-rhythm explanation](https://musictheory.pugetsound.edu/mt21c/HarmonicRhythm.html)
separates chord durations from surface note rhythm. It continues to support
comparing different rates of harmony over the same line; it does not prescribe
our loader, its undo behavior, or a universal mood for any chord.

## Preservation and regression evidence

Loading takes one in-memory undo snapshot of the previous notes, key, metre,
pickup, harmonic rhythm, selected alternatives, edited chords/grips, loop range,
cursor and let-ring setting. Undo/redo restores both sides; option segments are
reconnected to the restored note objects. Ordinary note-edit history remains
small, and old history entries still read. The existing preset snapshot event
listeners now use callbacks so a browser event cannot become the stored key.

The loader never writes or clears storage. Personal progressions remain
available and unchanged; no save, recording, custom-chord or backup format and
no storage key changed. All tests use disposable inputs.

- `GL_PUBLIC=1 bash build.sh`: passed; root `index.html` not modified.
- `node --test hz26.js hz27.js wr1.js`: **37 passed**, including all three
  familiar lines loaded from a minor-key workspace, exact scheduled playback
  attacks/lengths/rests, chord/grip undo, locked/unplayable lines, old history,
  and the earlier 3-2-1/held-note/rest/tie regressions.
- `cd writing && node --test tests/*.test.cjs`: **113 passed**.
- All **47** generated inline scripts and the new browser check parse.
- Repeated the actual built-engine audit: **24 settings / 480 shapes**, identical
  to the saved 8 December report, with melody pitches retained as the top voice.
  Diatonic is a settled target, Borrowed a wistful/tense candidate, Pedal an open
  candidate, and Jazz a colour comparison. These remain hypotheses for listening.
- `node ds1.js` and `node hz28.js`: could not launch. Playwright expects
  `chromium_headless_shell-1234`; its executable is missing. The matching official
  Chromium download returned HTTP 403. `/usr/bin/chromium` is only a launcher;
  `/usr/lib/chromium/chromium` is also missing.

`hz28.js` is a new native-page regression for Claude: it uses disposable seed
data, the actual preset/Play/Undo controls, four style comparisons, protected
store-byte checks and 390/1440 widths. It has **not passed in this environment**.
It intercepts playback events and does not count as listening even when run.
The full browser suite, native data safety, rendered layout and actual audio
audition remain pending. No listening, audio rendering or live publication is
claimed here. Familiar reference-setting comparisons and mood scoring are still
open; the new picker makes them reproducible in the app.

Review remains [draft PR 2](https://github.com/gabeee0917/cheese/pull/2), branch
`harmonizer/development`. Claude tests and merges; this is source work only.

**Next:** audition complete Ode to Joy and Amazing Grace phrases and their
joins against their familiar reference setting and alternative routes, with
tempo/tone/level fixed. Record non-chord-tone resolutions, bass/inner voices,
cadences and guitar reach before changing phrase/mood scoring. Keep Jingle Bells
and the earlier 3-2-1 case as regressions; keep unverified contemporary material
out of public fixtures.
