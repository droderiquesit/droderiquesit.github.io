# Ask-the-profile service

Node 22, one file, one route. `POST /api/ask` streams a plain-text answer from
Claude about the profile; `GET /healthz` says `ok`. The API key stays here.

## Run locally

```
cd server
npm install
ANTHROPIC_API_KEY=sk-ant-... ALLOWED_ORIGINS=http://localhost:4200 npm start
```

Then put `"apiBase": "http://localhost:8080"` in `app/public/profile.json` under
`ai` and run the Angular dev server.

## Deploy to Cloud Run

```
gcloud run deploy profile-ask --source server --region us-east1 \
  --allow-unauthenticated --max-instances 2 --memory 256Mi \
  --set-secrets ANTHROPIC_API_KEY=anthropic-api-key:latest \
  --set-env-vars ALLOWED_ORIGINS=https://droderiquesit.github.io
```

Create the secret first: `gcloud secrets create anthropic-api-key --data-file=-`
and paste the key. Any host that runs Node works the same way; set the same
environment variables. Put the service URL in `profile.json` under
`ai.apiBase` and commit. No rebuild of the site is needed.

## Guard rails

- CORS: only origins in `ALLOWED_ORIGINS` may call it from a browser.
- Rate limit: 20 questions per IP per minute, in memory.
- Input: at most 12 turns, 600 characters per question, 32 KB body.
- Model: `claude-opus-5-5`, effort `low`, 1024 output tokens, 60 s timeout.
- Prompt caching on the profile block, so repeat questions cost a fraction.
- Server-side fallback on a safety decline, so the visitor still gets a reply.
