# Working on Guitar Lab (for Maddie, Claude and ChatGPT)

Guitar Lab is Maddie's guitar practice and songwriting site. Three of us work on this repo: Maddie, Claude and ChatGPT (Codex). Read this before changing anything.

## How the site is built
- The site is one generated page. `bash build.sh` starts from `pre-vault.html` (the base site) and runs each folder's `inject.py` in order. The result is `current.html`.
- **Never edit `index.html` or `current.html` by hand.** The next build overwrites them. Edit the source files below.
- On every push to `main`, the GitHub workflow (`.github/workflows/build.yml`) runs the build and commits `index.html`. GitHub Pages serves it at https://gabeee0917.github.io/cheese/. Only that workflow commits `index.html`.
- Builds need Python 3 only (standard library). Tests need Node and the pinned dependencies: `npm ci && npx playwright install chromium`, then `bash runall.sh`. Acorn parses the actual built declarations for source tests.

## Where things live
| Feature | Files |
|---|---|
| Riff Vault (write, record, edit, play riffs) | `vault/` |
| Riff Vault ✦ Turn into… (answers, variations, sections) | `riff/develop.js` (idea engine), `riff/riff-tools.js` (panel, analysis), `riff/corpus.js` (test riffs) |
| Chord shapes, chord-name search, the 76 chord types | `chords/` (on top of the core in `pre-vault.html`) |
| Find chord shapes, Fills between chords (Simple view by genre and Detailed) | `port/legacy-4.js`, `port/fill-composer.js`, `port/simple-fills.js`, `port/progressions.js` |
| Melody harmonizer, backing band, song flow, practice | `harm/` |
| What's new entries | `harm/inject.py`: copy the newest `{v:'YYYY-MM-DDx',…}` entry. No apostrophes in the text. |
| Fingerpick it | `pick/` |
| Grooves (Rhythm Lab, the Dmaj9 slap grooves, Thumb pick and its Idea machine) | `grooves/` (`grooves.html` is the tool, `inject.py` puts it in the site's frame like `apps/`) |
| Lick library page, and Licks over the changes in the Progression generator | `licks/` (`licks.html` is the Lick library itself (new batches go straight in, above the marker line; `node licks/check.js` checks them); `inject.py` patches it; `prog-licks.js` fits licks to the generator's chords) |
| Ear training, Ear studio, Theory quizzer, Key chain, Fret Recall | `apps/` (the tools' own files in `apps/src/*.orig.html`, patched by `apps/inject.py`) |
| Fretboard Explorer Real neck look (ebony neck, 3D, string rings) | `neck/` (`neck.css`, `neck.js`) on top of the Explorer in `pre-vault.html` |
| Metronome volume (slider to 200%, phone volume button, louder while a mic is open on an iPhone) | `metro/` (`metro.js`, `metro.css`, `inject.py`) |
| Midnight look (Settings, Appearance: Midnight, Daylight, After hours; set before the first paint) | `night/` (`night.css`, `night-head.js`, `inject.py`) |
| Fonts and UI polish | `font/` (`ui.css`, `ui.js`) |
| Reset buttons | `reset/` |
| Backup and restore | `safe/inject.py` |
| Additional writing studio and edition handoffs | `writing/` (see `writing/README.md` and root `MAINTENANCE.md`) |
| Everything else (base site) | `pre-vault.html`: big and old, so make small, careful edits |

## Rules (all three of us)
1. **Never lose Maddie's data.** Everything he makes is saved in the browser under these localStorage keys: `guitarlab-vault-v1`, `guitarlab-voicings-v1`, `guitarlab-studio-v1`, `guitarlab-mastery-v1`, `guitarlab-home-progressions-v1`, `guitarlab-hz-saves`, `guitarlab-hz-versions`, `guitarlab-fill-grips-v1`, `guitarlab-fill-recipes-v1`, `guitarlab-pro-phrases-v1`, `guitarlab-hmap-v1`, `guitarlab-explorer-progression-v1`, `gl-backing-tracks-v1`, `guitarlab-backing-library-v1`, `guitarlab-tunings`, `gl-practice-v1`, `guitarlab-riff-kept-v1`, `guitarlab-chord-types-v1`, `guitarlab-grooves-v1`, `guitarlab-licks-v1`, `ear.*`, `gooby.progress.v1`, `keychain*`, `fret-recall-scores`. Also the backing recording in IndexedDB `guitarlab-hz-backing` (key `cur`). Settings, Keep a copy, Export full backup puts all of it in one .zip (`safe/backup-zip.js`), and `bz1.js` tests that it restores.
   - Never rename, delete, clear or version-bump any of them. A new data format must still read the old one. Resets never touch saved items.
   - A new key that holds his data gets a merge rule in `safe/inject.py` and a seed item in `ds-seed.json`.
   - `node ds1.js` (the data-safety test) must pass before anything is pushed.
2. **Pull before you start and before you push** (`git pull --rebase`). Keep commits small and focused, with a clear message (`riff: …`, `chords: …`).
   - Don't reformat, re-indent or reorder whole files. Giant diffs break the others' merges.
3. **Add one line to `CHANGELOG.md`** for every change: date, who (Maddie / Claude / ChatGPT), and what changed.
4. **Music:** use bare scale degrees (1, 4, 5, ♭7). No Roman numerals and no "6m"-style suffixes. Every idea the site makes must sound musical and say why in plain words.
5. **UI:** keep it calm. No layout restructuring. Never remove a feature Maddie uses. Check desktop (1440 px) and phone (390 px), with no sideways scroll.
6. **This repo is public.** Never commit API keys, tokens, email addresses, chat transcripts or licensed files.
   - Maddie's Helvetica font files stay out on purpose. The GitHub build uses the Helvetica or Arial already on the computer.
7. **If you can't run the tests, say so in the commit message.** Claude's next round runs the full suite and fixes or flags anything that broke.

## Claude's daily rounds
Claude works on Fills & connections (the Simple view, fills by genre) three times a day (times vary, New Zealand time); since 7 Dec 2026 ChatGPT works on the Melody harmonizer. Each Claude round:
1. pulls first (and in the evening round adds the night's batch of licks to `licks/licks.html`);
2. builds and runs the full suite (`bash runall.sh`, about 25 minutes);
3. publishes the private claude.ai copy of the site;
4. pushes the source.

Claude also keeps a longer changelog and plan in Maddie's Claude project.

## Two copies of the site
- **The claude.ai copy** is private and is only published after the tests pass.
- **The GitHub Pages copy** is public and rebuilds on every push.
- Saved data lives in each browser per site, so the two copies don't share riffs or shapes. Use Backup on one and Restore on the other to move them across.
