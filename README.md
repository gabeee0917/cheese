# Guitar Lab

Maddie's guitar practice and songwriting site: riffs, chord shapes, harmony, fills, ear training and more.

**Live:** https://gabeee0917.github.io/cheese/

## Editing it
- **In the browser:** press `.` on this page, edit, commit. The site rebuilds itself in about a minute.
- **On your computer:** clone it, edit, `git pull --rebase`, then push.
- Edit the source folders, not `index.html` (that's generated). See [AGENTS.md](AGENTS.md) for which file does what and the rules everyone follows, people and AI alike.

## Building and testing locally
```bash
npm ci                  # pinned Playwright and source-test parser
npx playwright install chromium
bash build.sh            # → current.html (open it in a browser)
node ds1.js              # data-safety test: your saved riffs and shapes survive
bash runall.sh           # the full suite
```

Harmonizer pull requests also run this checklist in GitHub Actions, using pinned
Node dependencies and four disposable browser shards. The existing page build
workflow stays separate. For the same strict local report, run
`node harm/research/ci-checks.cjs --group=units` and
`node harm/research/ci-checks.cjs --group=native --shard=1/4` (repeat 2/4–4/4).
Reports retain exit codes, printed failures, the built-page hash and the two
identified missing-Helvetica limitations. No recording or backup is uploaded.
Native PR jobs also build the exact main base independently. `hz50.js` loads
that page's disposable named saves and A/B choices into the new build, checks
both older playback formats and reloads at both widths. Locally, set
`HZ50_BASELINE_HTML=/absolute/path/to/base/current.html` for this comparison.
