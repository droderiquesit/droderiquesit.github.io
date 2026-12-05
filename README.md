# droderiquesit.github.io

Personal resume and marketing site for David Roderiques. Plain HTML, CSS and
one JavaScript file; no framework, no build step. GitHub Pages serves the
`site` branch. Live: https://droderiquesit.github.io

## Edit your content

Almost everything lives in **`profile.json`**. Commit a change to `site` and
Pages redeploys in about a minute.

| Field | What it drives |
|---|---|
| `headline`, `location` | The line above the hero headline |
| `links.linkedin`, `links.github` | Hero buttons |
| `links.medium` + `articles.mediumHandle` | Shows the Writing slider, fed live from your Medium RSS |
| `links.resumePdf` | Enables the "Download résumé" action (upload the PDF to this repo, e.g. `resume.pdf`) |
| `links.calendar`, `links.email` | Enable "Book a call" and "Email me" (use `mailto:you@example.com`) |
| `actions` | The buttons in the "Let's talk" section, in order. Entries whose link is empty are hidden |
| `experience`, `education`, `certifications`, `skills` | The Experience section. Empty lists hide themselves |
| `articles.fallback` | Articles shown if the Medium feed cannot be reached: `{ "title", "url", "date", "summary", "image" }` |
| `analytics.goatcounter` | Your GoatCounter site code; empty means no analytics script is loaded |

Static copy (hero headline, About, Strategy, Projects, Interests) is in
`index.html`. Colours and type are tokens at the top of `style.css`.

## Visitor analytics

1. Create a free account at https://www.goatcounter.com (personal use is free).
2. Choose a site code, for example `droderiques`. Your dashboard is then `https://droderiques.goatcounter.com`.
3. Put that code in `profile.json` under `analytics.goatcounter` and commit.

GoatCounter shows page views, referrers, countries, browsers, screen sizes and
visit paths, without cookies and without a consent banner. It does not and
cannot name individual visitors; nothing on a static site can.

## Medium articles

Set `articles.mediumHandle` to your handle without the `@`, and `links.medium`
to the profile URL. The feed is read from `https://medium.com/feed/@handle`
through rss2json because Medium sends no CORS headers. If that service is
down, `articles.fallback` is shown instead.
