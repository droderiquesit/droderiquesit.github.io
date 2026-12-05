# droderiquesit.github.io

David Roderiques's profile site. Angular front end served by GitHub Pages from
the `site` branch, a Node service that answers visitors' questions with Claude,
and one JSON file that holds every fact on the page.

Live: https://droderiquesit.github.io

```
app/      Angular 22 source. `npm run build:publish` builds and copies the output to the repo root.
server/   Node 22 service for the "Ask AI" panel. See server/README.md.
/         The published build. Do not edit by hand; it is overwritten on every publish.
```

## Edit the content

Everything a visitor reads is in **`app/public/profile.json`**: headline,
summary, experience, projects, AI skills, toolkit, certifications, education,
principles, interests, action buttons, links. Edit it, then publish:

```
cd app
npm install          # first time only
npm run build:publish
cd ..
git add -A && git commit -m "Update profile" && git push origin site
```

Pages redeploys within about a minute. Sections with empty lists hide
themselves, and an action button appears only when its link is filled.

| Field | Drives |
|---|---|
| `links.*` | Hero and footer links, and the Contact buttons through `actions[].requires` |
| `ai.apiBase` | URL of the deployed server. Empty means the assistant answers from the profile locally |
| `ai.suggested` | Starter questions shown in the assistant |
| `analytics.goatcounter` | GoatCounter site code. Empty means no analytics script is loaded |
| `articles.mediumHandle`, `links.medium` | The Writing page, fed live from Medium's RSS |
| `highlights` | The four animated figures on the home page |

## The AI assistant

Two modes, chosen at runtime:

- **Claude** when `ai.apiBase` points at the deployed `server/`. Answers stream
  in and are grounded in `profile.json`; the service holds the API key.
- **Profile lookup** otherwise, or when the service fails. A deterministic
  search over the same JSON, labelled as such in the panel.

Deploying the server is one `gcloud run deploy` command; see `server/README.md`.

## Visitor analytics

GoatCounter: free for personal use, no cookies, no consent banner. It shows
page views per route, referrers, countries, browsers and screen sizes, plus two
events this site sends: `ask-open` and `ask-question`. It does not identify
individual visitors. Nothing on a static site can.

1. Sign up at https://www.goatcounter.com and pick a site code.
2. Put it in `profile.json` under `analytics.goatcounter`, publish.

## Photo

`app/public/avatar.jpg` is the headshot, upscaled to 800 px and sharpened.
`avatar-original.jpg` is the untouched source. Replace either and publish.
