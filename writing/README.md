# Writing studio source

This directory brings the published ChatGPT Guitar Lab version 41 into the shared
Guitar Lab repository. `UPSTREAM.json` records its source commit and the original
file hashes. The shared site's existing tools and the additional writing tools
are built together by `build.sh`.

Open **Writing studio** in the sidebar, or **Develop in writing studio** in the
Riff Vault. A riff handed over from the shared editor becomes a writing copy.
**Keep in shared Vault** saves a chosen sketch there. **Keep complete riff in
shared Vault** returns the fitted full version, including its retained parts.
Repeating the keep on the same take finds the existing copy.

## Included capabilities

| Area | Source |
| --- | --- |
| Visual riff editor, articulations, local auditions | `assets/riff-vault.js`, `assets/riff-vault.css` |
| Call and response, motif development, melodic and rhythmic changes | `assets/riff-model.js`, `assets/riff-dialogue.js`, `assets/vault-develop.js` |
| Exact fret landings, picked and linked articulation, pinning takes | The landing methods in the same files |
| Written chord lanes, reharmonisation, chord pickups and modulation | `assets/vault-chord-lane.js`, `assets/riff-model.js` |
| Countermelodies, returning duets, chord pulses and thumb-slap arrangements | `assets/riff-model.js`, `assets/vault-thumb-groove.js` |
| Complete-riff placement with existing parts retained | `assets/vault-placement-model.js` |
| Guided timing alignment against the pitches of a written riff | `assets/vault-audio*.js` |
| Editable Riff Lab, layers, harmony, fingerpicking and retained versions | `assets/riff-lab.js`, `assets/guitar-arranger.js`, `assets/melody-transfer.js` |
| Skill map, fretboard learning, chord catalogue, backing grooves, training tools | The remaining imported `assets/` files |

## Shared data

`shared-data.js` owns the handoff conversions and full-backup merge. It translates
native percussion-row hits and index brushes into the writing edition's event
format, then translates a chosen copy back. Names, pitches, timing, velocities,
comments, chord marks and workshop metadata travel with the copy.

The additional edition saves its per-tool values inside
`guitarlab-writing-data-v1`. It reads the shared values until it has an independent
value for that tool. Changes in one edition therefore cannot replace an open
editor in the other. The shared backup includes this entire workspace. A new
backup format must keep this key and its nested values readable.

Restoring older full backups merges their collections into the shared tools and
keeps the incoming edition in the writing workspace. Different records with the
same ID receive distinct IDs and an imported-copy label. Original conflicting
values are retained in `alternates` for the next full backup. Repeating a restore
does not add the same imported take again. Existing preferences stay selected.
The native Vault uses the imported document-preserving storage adapter, retaining
fields a particular editor does not understand and checking for concurrent edits.

`recordings.js` adds Riff Lab reference recordings from IndexedDB to the full ZIP.
On an audio-ID collision it retains the current recording, gives the incoming
bytes a distinct ID, and updates the incoming track references. The JSON and ZIP
formats remain readable by the shared restore flow.

## Building and testing

Edit source files and run `GL_PUBLIC=1 bash build.sh` at the repository root.
`inject.py` bundles the complete writing edition into the generated page. Both
tools also work in the downloadable generated HTML.

Run `node --test wr1.js` at the root, then `cd writing && node --test
tests/*.test.cjs`. The latter suite came with the imported edition. The `dist/`
links retain its original test and standalone-builder paths. Run the shared
project's `node ds1.js` and `bash runall.sh` when its Playwright browser is available.
Record verification limits in the changelog and commit message.

Read root `AGENTS.md`, `CHANGELOG.md` and `MAINTENANCE.md` before making updates.
The GitHub repository is now the common editing source. The earlier Sites
repository is a publication mirror. Pull the shared source before work and
before pushing. Keep the existing changelog entries from every contributor.
