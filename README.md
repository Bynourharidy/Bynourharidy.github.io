# bynourharidy

The studio website. It's a static site (HTML, CSS and vanilla JavaScript) with no build step, so you can upload the folder to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages) as it is.

## Before you launch

Open `assets/js/config.js` and fill in:

- `whatsapp`: your number in international format, digits only, for example `201001234567`. Every WhatsApp button and the "Send on WhatsApp" option in the brief form use it. While it is empty, WhatsApp opens without a recipient.
- `email`: shows the email links in the contact section and footer, plus a "Send by email" option in the form. Leave it empty to hide them.
- `formEndpoint` (optional): a URL that accepts a JSON POST (for example Formspree or a serverless function). When it is set, the form sends briefs straight to you. Without it, visitors review their brief and send it on WhatsApp, by email or by copying it.
- `budgets` and `websiteTypes`: the choices in the form.

## Search and sharing

The `<head>` of `index.html` sets the page's canonical address, the link preview (`og:url` and the share image `og-image.jpg`, 1200×630) and the studio's details for Google (the JSON-LD block). `robots.txt` and `sitemap.xml` point search engines at the page.

The site lives at `https://bynourharidy.com/` (the `CNAME` file tells GitHub Pages to serve it there; the old `bynourharidy.github.io` address forwards to it). The domain is registered at Namecheap, whose DNS points it at GitHub Pages.

The address appears in seven places. If it changes, update all of them: the canonical link, `og:url`, `og:image`, the `url` and `image` in the JSON-LD, `robots.txt` and `sitemap.xml`, plus the `CNAME` file.

## Where things live

- `index.html`: all page content and copy.
- `assets/css/main.css`: the studio's look, every section and the responsive rules.
- `assets/css/concepts.css`: the seven concept brands and the industry switcher themes.
- `assets/js/concepts.js`: the concept sites' markup and copy, plus the switcher themes (`THEMES`).
- `assets/js/main.js`: every interaction (the light, fitted type, gallery, concept pages, switcher, fix-it game, Lab, sparks, Blink and the form).
- `assets/vendor/lenis.min.js`: smooth scrolling (MIT licence included).

## Things that change on their own

- The Lab's featured design rotates every Monday (ISO week) from the `FEAT` list in `main.js`. Add entries to extend the rotation.
- The idea machine draws from `IDEAS` in `main.js`.
- Returning visitors get a welcome back from Blink. Visits, spark progress, the switcher choice and an unsent brief draft are kept in the visitor's own browser (localStorage), and nothing is sent anywhere.

## Accessibility and motion

Visitors who ask their system for reduced motion get the same content without smooth scrolling, the intro, the pinned gallery or the cursor effects. The custom cursor appears only with a mouse. Every interactive piece works with the keyboard, and the concept pages behave like dialogs: Escape or "Back" closes them and returns focus to where you were.
