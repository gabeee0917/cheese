# Longer chord holds · 20 December 2026

The bar-aligned two-beat grid can add a one-beat chord slot in a three-beat bar.
The initial Diatonic route sometimes changes harmony in that slot even when the
preceding chord fits through the next downbeat. A second route now lets it hold
on a compatible short beat and still gives the next bar its own chord. Select
**Where chords fall → 2 beats within each bar**, then **Diatonic → Another
option**. **Why** describes the longer holds. Save both settings in **Versions**
to compare full phrases with **Hear A/B**.

Hutchinson's harmonic-rhythm chapter uses written examples with different
harmonic durations. Rothfarb's cadence material distinguishes closings by the
arrival and the melody and bass motion into it. The two scores below show long
support through a weak beat and distinct motion into a later bar. We apply
those techniques as an optional Diatonic setting. The musical hypothesis is
that some short slots sound more settled with fewer chord changes.
[Hutchinson, Harmonic Rhythm](https://musictheory.pugetsound.edu/mt21c/HarmonicRhythm.html) ·
[Rothfarb, Cadences](https://rothfarb.faculty.music.ucsb.edu/courses/160A/cadences.html)

### Reference passages

The score check re-parsed each indicated CC0 edition against the app fixture's
melody pitches, onsets, lengths, metre, pickup and phrase ends. These soprano
excerpts have no written rests, ties or individual accents. Fontaine's lower
voice rests under the opening pickup. Beat positions below include pickup
alignment and count from zero.

| Source | Verified melody | Written voice motion |
| --- | --- | --- |
| [Amazing Grace / New Britain, Dunlop SATB](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Anonymous/new_britain/new_britain.ly), blob `6c0e7012` | 16 events, G major, 3/4, quarter pickup, phrase ends at 14 and 24 | G2 continues through 5 and 17 before B2 at 5.5 and 17.5. C3 → B2 under the closing A → D at 20 → 21. The inner F♯ → G resolves against a repeated D. |
| [Greensleeves, Fontaine's Greensleaves edition](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/Traditional/Greensleaves/Greensleaves.ly), blob `7b684d51` | 38 events, A minor, 3/4, quarter pickup, phrase ends at 26 and 51 | The lower F4 begun at 18 is still held at 20. E3 continues into the A pickup at 26, then A3 enters on the downbeat. At the close G♯ → A at 44 → 45 meets E3 → A3. A3 returns under the later A at 48. |
| [Ode to Joy, Chubb SATB](https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/BeethovenLv/ode/ode.ly), blob `46cb6b64` | 30 events, G major, 4/4, no pickup, double bars at 16 and 32 | The separately attacked G at 29.5 precedes the tonic on 30. The even grid avoids a shortened last group. |

### Rule and boundaries

The app keeps the previous chord's pitches and bass choice only if that chord
supports every written pitch in the short slot. The slot must lead directly to
the next bar. The closing approach, new attacks after detected phrase breaks,
rests, marked attacks and accents protect their chord choices, along with
diminished or dominant approaches.
The candidate must remove a real chord change. Its slots stay individually editable.
In Smart mix, the existing guitar search can carry the strings of a compatible
grip across the beat. When a grip needs to move, the same harmony can still be
re-articulated. Chord holds do not add a field to Versions or change saved notes.

### Results

The first two displayed settings of each style and grid were compared against
the built `a626725` baseline. The five familiar melodies and the earlier
3–2–1 case produced 180 settings. 178 matched exactly in harmony, grips and
playback events. The two new routes kept the melody events and chord slots and
carried the previous chord through the following beats. Fretted spans were at
most four in both routes.

| Melody | Beats that share the previous chord | Chord changes | Picked accompaniment notes |
| --- | --- | --- | --- |
| Amazing Grace | 5, 17 | 13 → 10 | 51 → 47 |
| Greensleeves | 5, 20, 26, 32 | 29 → 24 | 130 → 132 |

Grace rings through beat 5 without an accompaniment attack at that beat. The
cadence on 20 → 21 retains D3 → B2 in the bass, with F♯4 held in the voicing.
The written setting instead moves C3 → B2 and resolves F♯3 → G3. Both versions
of the generated Greensleeves keep E2 under the first long A, then move to A2
under the later A. Jazz and the printed lower voice both arrive on A at 45.
The four longer Greensleeves holds retain the chord while revoicing the guitar.
Beat 26 is its second phrase pickup, so its perceived join needs a listening
check. The last three sounded melody/accompaniment snapshots at both phrase
ends match between the ordinary and longer-hold Diatonic takes in each tune.

Chromium rendered 40 complete first-option phrases and four longer-hold takes
at 390 and 1440 px, plus three score references. Diatonic, Borrowed, Chromatic,
Jazz and Pedal were compared at 80 BPM, in clean guitar, with melody velocity
.82 and plucked accompaniment velocity .5. Those were the settled, wistful,
tense, jazz and open listening targets. The test verified exact played events
and restored both alternate takes through Versions at both widths. All buffers
were finite and non-silent. The highest ordinary Greensleeves sample was
1.014 and the highest longer-hold sample was 1.008 in the floating-point buffer.
These are render and event checks. Subjective listening remains open.

The public build passed 173 harmonizer tests, 113 writing tests and all 56
inline script parses. Chromium data safety retained all 37 seeded items from 29
keys through 12 checks. Full ZIP, recording and legacy backup restores passed,
along with native Versions, A/B playback, earlier harmony regressions, Fills,
Grooves, Lick library and the shared sound-handler test. The generated page's
SHA-256 is `ebead0c75f965152a7fe6ba12597094cde0e22bcca164d519a6ffb3f837b7d29`.

The backing regression originally sent taps from the test runner's wall clock.
One loaded run measured 104 BPM on the 100 BPM recording. The updated test
sends the taps at the intended audible positions on the page's audio clock.
Unchanged main measured 100 BPM with bar 1 at 1.008 seconds. This build also
measured 100 BPM, at 1.005 seconds. The offset, tempo, playback and disposable
recording checks use the same app controls as before.

### Reproduce

```sh
GL_PUBLIC=1 bash build.sh
# Build a separate checkout of the baseline a626725 first.
NODE_PATH=/path/to/test-tools/node_modules node harm/research/audit-longer-holds.cjs --baseline-root=/path/to/baseline
reference_file=$(mktemp)
python3 harm/research/verify-familiar-scores.py --ode-source=/path/to/ode.ly --grace-source=/path/to/new_britain.ly --greensleeves-source=/path/to/Greensleaves.ly --checked-on=2026-12-20 --reference-voices > "$reference_file"
HZ42_SCORE_REFERENCE="$reference_file" node hz42.js --compare-holds
node ds1.js
```
