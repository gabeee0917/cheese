# Chord rhythm within bars · 19 December 2026

In the fixed two-beat grid, the last A and D of the Dunlop *Amazing Grace*
share one chord slot. The written D begins a new bar. The arrangement keeps
the previous dominant under A, then brings in G/B with D. The score's bass
moves C3 → B2 and its F♯3 rises to G3, while an inner D stays.

**2 beats within each bar** in **Where chords fall** restarts the grid at each
barline. It uses two of the metre's beats for each full group, with a shorter
group when needed before the next bar. In 3/4 that allows groups of two beats
and one beat. In compound 6/8, the two beats are dotted quarters. An occupied
group starts at its first written note. A held note or rest crossing a
boundary can defer the change. Selecting the rhythm leaves the melody's notes
and articulation intact. The explicit **Let chords move under long notes**
edit follows the same grid when requested.

Hutchinson's harmonic-rhythm chapter uses score excerpts to show different
chord durations and their placement within a phrase. Rothfarb's UCSB course
material distinguishes types of closure by melodic and bass motion, including
a tonic on its third. We apply those observations by offering the downbeat as
a chord onset and leaving chord choice to the existing search. The sources
support the timing question. They supply no universal mood rule.

- [Hutchinson, Harmonic Rhythm](https://musictheory.pugetsound.edu/mt21c/HarmonicRhythm.html)
- [Rothfarb, Cadences](https://rothfarb.faculty.music.ucsb.edu/courses/160A/cadences.html)

## Score versions and comparisons

| Fixed excerpt | Written timing verified | Closing join in the score |
| --- | --- | --- |
| [Amazing Grace / New Britain, Dunlop SATB](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly) | 16 events, G major, 3/4, quarter pickup with lead 2, phrase ends 14 and 24 | A on 20 and D on 21, D7/C → G/B |
| [Greensleeves, Fontaine's Greensleaves edition](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Traditional/Greensleaves/Greensleaves.ly) | 38 events, A minor, 3/4, quarter pickup, phrase ends 26 and 51 | G♯ on 44 to A on 45 and 48, written bass E3 → A3 on 45 |
| [Ode to Joy, Chubb SATB](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly) | 30 events, G major, 4/4, no pickup, double bars at 16 and 32 | Early separate G at 29.5 over D, G repeats at 30 with the G chord |

The source check re-parses all pitches, note lengths and onsets, including
the pickup and phrase ends. These chosen soprano excerpts have no written
ties, rests or individual accent marks. Fontaine's lower voice rests under
the pickup. Its current CC0 source blob differs from the previous recorded
hash. The old fixture's 38 melody events match exactly. The source has two
written voices and describes its historical source as unknown. All three
reference renders use the identified editions at the same playback settings
as the generated routes.

*Amazing Grace* in Diatonic now has room for D7 at beat 20 and Gmaj7 under
the held D at 21. The actual guitar bass moves D3 → B2. D is retained in
the voicing, while the major seventh F♯ remains in the guitar chord. The
source makes a different inner-voice choice. Chromatic can approach from
D7/F♯, Jazz from F9, and Pedal can keep G in the bass pitch class. Once per
bar also gives the last note a slot, with a longer preceding chord.

*Greensleeves* gets the missing slot on the first long A at 45. Jazz moves
its A-minor-major-seventh arrival there, with an actual E2 → A2 bass move.
The Diatonic first route carries E2 through Asus4 and reaches Am7 at 48.
The source moves E3 → A3 at 45. The fixed-grid Diatonic grip could already
move its bass within a slot. A new slot gives the engine a place to choose
a different chord. The option offers more chord
slots in triple metre, from 10 to 14 for Grace and from 23 to 30 for this
Greensleeves verse. More slots can make a phrase busier. Choose Once per
bar for the sparser alternative.

*Ode to Joy* and the earlier 3–2–1 control already align with the fixed
two-beat grid. Their route, grips and playback events match across the two
modes. The comparison also covers the verified Maddock *Jingle Bells*
verse with its rest and Terry *Drunken Sailor* rhythm.

## Evidence

The built-engine audit matched all 118 settings, 2,734 grips and full
playback events across the existing two-beat and bar grids. It compared 60
bar-aligned settings and 1,370 grips across the full familiar bank and
3–2–1. Maximum fretted span was four. The two triple-metre excerpts had
55 unconfirmed within-slot notes on the fixed grid and 28 on the new grid.
Extra slots change what the diagnostic measures, so that count alone
does not establish a more musical phrase.

Chromium rendered 80 generated passes across the two viewports and three
complete score references using the actual app guitar engine. Diatonic,
Borrowed, Chromatic, Jazz and Pedal were tested at 80 BPM with clean
guitar, melody velocity .82, and plucked accompaniment velocity .5.
All buffers were finite and non-silent. The first run peaked at .988.
A repeat matched the chord slots, durations and note joins, with one
bar-aligned Diatonic Greensleeves render peaking at 1.003 in the
floating-point buffer. Leave some output headroom for that setting.
The mood targets were settled, wistful, tense, jazz and open. **Subjective listening
remains open.** The source renders were included as reference timings
and voice parts for a later listening comparison.

Native data safety retained all 37 seeded items through 12 checks. The
ZIP, old JSON and disposable-recording restores passed. Old and bar-aligned
Versions restore their exact playback and timing settings across reload
at 390 and 1440 px. The test seeds a fresh HTTP origin at context creation
so reload itself exercises the saved bytes. The older JSON test waits
for the app's reload and checks collision preservation.
[Verification record](2026-12-19-bar-rhythm-checks.json)

## Reproduction

```sh
GL_PUBLIC=1 bash build.sh
node --test hz26.js
node ds1.js
node hz38.js
# Build a separate checkout of the baseline 5862c84 first.
NODE_PATH=/path/to/test-tools/node_modules node harm/research/audit-bar-aligned-rhythm.cjs --baseline-root=/path/to/baseline
reference_file=$(mktemp)
python3 harm/research/verify-familiar-scores.py --ode-source=/path/to/ode.ly --grace-source=/path/to/new_britain.ly --greensleeves-source=/path/to/Greensleaves.ly --checked-on=2026-12-19 --reference-voices > "$reference_file"
HZ42_SCORE_REFERENCE="$reference_file" node hz42.js --compare-grids
```

Try **Amazing Grace → Diatonic → 7ths → Smart mix → Top**, then choose
**2 beats within each bar**. The last D now has its own harmony card. To
compare the timing, save the original **Every 2 beats** and the new
setting in **Versions**, then use **Hear A/B**.

Next, test how to retain a downbeat arrival while avoiding unnecessary
new changes before it. Use the first *Greensleeves* A, the later A and
the *Amazing Grace* final D as checks, then test the same rule with more
varied phrasing and continue the gospel and soulful listening comparisons.
