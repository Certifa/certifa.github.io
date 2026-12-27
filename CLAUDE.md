# CLAUDE.md: Certifa (certifa.net)

Portfolio and writeup hub of Mike Bliek (**Certifa**), an offensive-security student. Read `PRODUCT.md` for who the site is for. Rewritten 2026-12-27; the notes on the old green Tailwind design are in git history, before that date.

This repository is public. Never put personal details, keys or tokens in it, this file included.

## Hard rules

- **Pushing to `main` deploys the live site immediately, so only push when explicitly asked.** Mike says yes per change.
- **No active Hack The Box machines.** Only retired machines get a writeup, and that includes diagrams, screenshots and summaries of the chain. A box that is still active ships as a locked notice: a body with only `<div class="wu-locked">`. The RSS feed skips those. The class has no styling in the current design, so add it when a locked box is needed again.
- **Nothing invented.** No certificate Mike does not hold, no project he did not build, no made-up figure. If the design and the facts disagree, the facts win.
- **No database, login or server code here.** The only backend is the Cloudflare Worker for the contact form in `worker/`.
- Confirm first: deploying, deleting files, adding a dependency.

## Stack

| Part | What |
|---|---|
| Framework | Astro 5, static output, content collections |
| Styling | Plain CSS. Tokens and the shell are in `src/styles/global.css`, page CSS sits in each page. No Tailwind |
| Type | Geist and Geist Mono, from Google Fonts |
| 3D | Three.js: the desk room (`src/lab/`) and the cartridge (`src/origin.js`). GLB models in `public/models/`, Draco decoder in `public/draco/` |
| Drawn scenes | Canvas 2D engravings, dithered: the other files in `src/*.js`. `public/writeups/scenes.js` has one scene per machine |
| Code blocks | Shiki, `github-dark`, at build time |
| Share cards | CanvasKit, at build time |
| Contact form | `https://forms.certifa.net`, see `worker/README.md` |
| Hosting | GitHub Actions to GitHub Pages, behind Cloudflare |

The live site sends a Content-Security-Policy from Cloudflare. Scripts and images must come from the site itself; remote images are blocked.

## Commands

- `npm run dev`: local server on `localhost:4321`
- `npm run build`: makes the `.webp` screenshots, then builds to `dist/`. Takes about a minute
- `npm run preview`: serves the build
- `for t in tests/*.mjs; do node "$t"; done`: checks for the game logic, the Aegis demo and the valley

`deploy.yml` also runs every morning. `htb-sync.yml` updates two figures in `src/data/htb.ts` each night; no page shows that file at the moment.

## Pages

| Path | What |
|---|---|
| `/` | Hero with search, writeup board, the DS cartridge and the Ashlight game, Aegis, home lab room, closing |
| `/writeups/`, `/writeups/<slug>/` | The library with filters, and the reading page |
| `/projects/`, `/about/`, `/contact/`, `404` | Shell pages |
| `/rss.xml`, `/.well-known/security.txt`, `/og/<version>/<name>.png` | Generated at build |
| `/tags/<tag>/`, `/skills` | Only forward old links |

`/htb-tracker/` is served from its own repository, not from here.

## Design

- Near-black `#0a0a0a`, white and grey text, **one** accent: blue `#5b8cff`. Use the tokens, never a loose hex value for them.
- Difficulty is the only thing with its own colours (`--easy`, `--medium`, `--hard`, `--insane`), because there the colour is information.
- The look is engraved and dithered, with things from Mike's life: his cat Laila, the DS Lite, the books. A new visual says something about him or the work, or it does not go in.
- The code is the source of truth for the design. The first prototype is in `../../design-inspiratie/Certifa/` and is older than the site.
- They are writeups, not reports.

## Speed and phones

A visitor reported slow scrolling on a phone, so this counts as much as the looks.

- Heavy drawing waits for `atPause` in `src/idle.js`. The room loads only when it comes near, and slow devices (`html.calm`) keep the photo until someone taps.
- Respect `prefers-reduced-motion`. Every scene needs a still version.
- Check 390 px and 1440 px wide. No sideways scrolling, touch targets of 44 px, inputs of 16 px.
- iPhone Safari does not focus a tapped link. Never close a menu on `focusout` when `relatedTarget` is empty, or the tap is lost.
- Keyboard use and AA contrast stay intact.

## Writeup norm (2026-12-27, approved by Mike)

A reader who does not know the box understands why each step comes next, and can repeat it. Reference: `htb-return.md`.

1. **Why before how.** Above each important command: what I saw, and why I try this.
2. **Mike's voice.** First person, plain full sentences. No "we", no "now you". Sentence-case headings, no em dashes.
3. **Nothing invented.** Every claim comes from his notes, output or screenshots. If he no longer knows, say so or leave it out. His 2025 texts for Return and DarkZero are in commit `4446e3f`, `docs/writeups/htb/`.
4. **Output as text, and his screenshots stay.** Never remove a screenshot Mike placed: they show that he did it. Put the output next to it as text, copied exactly. Blocks without a language scroll sideways.
5. **Explain the flaw.** One short part per vulnerability: what goes wrong and why this works.
6. **What did not work**, when there is evidence for it.
7. **Headings that say something.** "Catch the login with netcat", not "Steps".
8. **Useful ending.** Lessons, and how the owner fixes it.
9. **Checked.** Commands, paths and addresses match the output. Technical claims have a source under References.

Length is not a norm. `date` is the day it went public here, `summary` is one sentence of at most 90 characters. Only retired machines.

## Adding a writeup

1. Put `htb-<box>.md` in `src/content/writeups/`. The schema with all fields is in `src/content/config.ts`.
2. Put the square box art in `public/og-avatars/<box>.png`. Without it the share card has text only.
3. Put screenshots in `public/images/writeups/<box>/` as PNG. The build makes the WebP files and links to the full size.
4. `scene` is a key from `public/writeups/scenes.js`, `chain` holds the attack steps for the rail.

A code block with a language is a command and wraps. A block without one is output and scrolls sideways.

## Share cards

`src/pages/og/[...route].ts` draws every card. Raise `OG_VERSION` in `src/utils/og.ts` whenever the card design changes: Discord, Slack and LinkedIn keep a preview per address for months.

`public/favicon.svg` is the source for the icons. Run `node scripts/make-icons.mjs` after changing it.

## Text

- First person, short plain sentences, English. Confident, not arrogant: Mike is a **student**.
- Active Directory, Linux and web are three equal areas. Never present him as Windows only.
- No em dashes. Use a colon, a comma or a full stop.
- Facts such as certificates, internship and projects are on `/about/`, `/contact/` and `/projects/`. Read them there, and change them in every place at once.
