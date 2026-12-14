# Working notes for bynourharidy

This repo is the studio website for bynourharidy, a web design studio. It's live at https://bynourharidy.com (the old https://bynourharidy.github.io address forwards there). GitHub Pages publishes `main` as it is, so a push to `main` goes live in about a minute. The README explains the files and settings. These notes cover how to work on the site.

## The studio

- Promise: "We don't just build websites. We build digital experiences that make businesses impossible to ignore."
- Look: dark, with an orange accent. Tokens are at the top of `assets/css/main.css`:
  - void `#000`, lumen `#FFF1E0`, ash `#A39E97`
  - filament `#FF5B1A`, filament-hot `#FF8A4C`, ember `#3B1205`, rim `#7C83FF`
- Type: Anybody (display, set with variable width), Geist (text), Bodoni Moda (italic serif accents).
- Contact: WhatsApp `201028004999` is set in `assets/js/config.js`. Email and the form endpoint are empty, so a brief is handed off to WhatsApp.
- Every portfolio piece is a concept project and is labelled as one. Never add invented clients, testimonials or results.

## Code conventions

- Static HTML, CSS and vanilla JS, with no build step and no framework. Lenis is vendored for smooth scroll.
- `main.js` has one requestAnimationFrame loop: add work to the `tasks` Set. Add resize work to `resizers`; on touch screens it skips height-only (address bar) changes.
- localStorage keys use the prefix `bnh:` through `store.get` / `store.set`.
- Big headlines fit their width with `data-fit` / `data-fit-narrow`. The narrow spec applies under 700px wide or on portrait screens.
- Concept pages are hash routes (`#brasa` and so on) that open like dialogs. The background gets `inert`, Escape closes the page and focus goes back where it was.
- Blink, the guide, steps aside from buttons. On phones it rests peeking from the bottom-right edge and comes out only to talk or when tapped.
- Every feature needs a reduced-motion path, keyboard access and visible focus. Inputs stay at 16px or larger so iOS doesn't zoom.

## Address and search

- The live address is `https://bynourharidy.com/`. It is written in the canonical link, `og:url`, `og:image`, the JSON-LD `url` and `image`, `robots.txt` and `sitemap.xml`, and the bare domain is in `CNAME`. Change all of them together.
- The domain is registered at Namecheap (auto-renew on). Its DNS has four A records for `@` (185.199.108.153, .109, .110, .111) and a CNAME `www` to `bynourharidy.github.io`. Never remove `CNAME` from the repo, or the domain stops serving the site.
- `og-image.jpg` is the 1200×630 link preview. Keep the wordmark well inside the frame, because chat apps crop it.

## Before pushing

1. `node --check assets/js/*.js`
2. Serve the folder locally (any static server), then load it with Playwright at 1440x900, 768x1024, 390x844 and 360x780. For the phone sizes use isMobile and hasTouch.
3. Check for no console errors and no horizontal overflow (`documentElement.scrollWidth` equals the viewport width), on the main page and on all seven concept pages.
4. Check once with reduced motion on.

## Publishing

Commit to `main` and push. To confirm, the GitHub API's `/repos/Bynourharidy/bynourharidy.github.io/deployments` lists the latest deployment, and its `/statuses` reads `success` when the site is live.
