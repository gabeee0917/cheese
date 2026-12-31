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
