# ScamShield — AI-powered scam awareness project

Single-page learning app (12 scam scenarios, XP, coins, badges, AI voice-call roleplay) plus an **AI scam analyzer** backed by a small Node.js/Express server that calls Groq. API keys live **only** on the server.

## Quick start
```bash
npm install
cp .env.example .env        # then edit .env and set GROQ_API_KEY
npm start                   # http://localhost:3000
npm test                    # 12 backend tests against a mock AI (no key needed)
```
Open **http://localhost:3000** (do not open `index.html` as a file — the AI features need the server; without it the analyzer falls back to local rules).

## Configuration (`.env`)
| Variable | Default | Purpose |
|---|---|---|
| `GROQ_API_KEY` | – | Your Groq key (server-side only) |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Any chat model your Groq account can use |
| `AI_TIMEOUT_MS` | 20000 | Total time budget per AI request (includes 1 retry on 429/5xx) |
| `ANALYZE_RATE_LIMIT_PER_MIN` / `ROLEPLAY_RATE_LIMIT_PER_MIN` | 15 / 60 | Per-IP limits |
| `PORT` | 3000 | HTTP port |
| `TRUST_PROXY` | off | Set to `1` behind a reverse proxy so rate limits use the real client IP |

### About the model (important)
You asked for a Llama model. As of the Groq docs checked on 2026-12-10, `llama-3.3-70b-versatile` and `llama-3.1-8b-instant` were retired for non-enterprise accounts on 2026-08-16 and are listed as Enterprise/contact-sales only; the Llama 4 models were also deprecated. The self-serve production models are `openai/gpt-oss-120b` (default here) and `openai/gpt-oss-20b`. If your account has Llama access, just set `GROQ_MODEL=llama-3.3-70b-versatile` — nothing else changes. Check https://console.groq.com/docs/models. The original frontend used the retired Llama ID, so the old roleplay was likely failing.

## 🔑 Key rotation (do this)
The original project shipped a **live Groq key in the frontend** (`gsk_Tm5F…`), and my previous refactor still left a copy in `js/roleplay.js`. It has now been removed everywhere, but anyone who ever received those files can use it.
1. Go to https://console.groq.com/keys, **delete/revoke** the old key, create a new one.
2. Put the new key only in `.env` (git-ignored). Never in `js/`, `pages/` or `index.html`.
3. If the old key was ever pushed to a public repo, assume it is compromised even after deleting the file (check git history).
4. Rotate periodically; on a host use its secret manager / env settings instead of a file.

## Architecture
```
server/index.js   entry (loads .env, listens)
server/app.js     Express app: /api/analyze, /api/roleplay, /api/health, static whitelist, rate limits, validation
server/groq.js    Groq client: timeout, 1 retry on 429/5xx, error codes
server/prompts.js analysis + roleplay prompts (kept server-side)
js/analyze.js     local heuristics + calls /api/analyze + merges
js/config.js      apiPost() helper (no secrets)
tests/api.test.js backend tests (mock Groq)
```
Only `index.html`, `css/ js/ data/ assets/ pages/` are served; `.env`, `server/`, `tests/`, `package.json` are not.

## How analysis works
1. Browser runs the local rule engine instantly (urgency, OTP requests, link patterns, email headers…).
2. Browser sends the text to `POST /api/analyze` → server validates, asks the Groq model for JSON (score, category, confidence, indicators, explanation, actions, uncertainty), clamps/sanitises the output.
3. Results are combined: `score = max(0.65·AI + 0.35·rules, 0.5·max(AI, rules))` — neither engine can be fully outvoted by the other. Level: Low <25, Medium 25–54, High ≥55. Each indicator is tagged **AI** or **Rules**.
4. If the AI is unavailable (no key, timeout, rate limit, bad output) the result is clearly labelled **"Local rules only"** with the reason.
- **Screenshots:** OCR runs in the browser (Tesseract.js from a CDN; needs internet); only the extracted text is sent.
- **URLs are never opened or checked live.** The UI says so; the AI is instructed it cannot verify links.
- Submitted text is sent to your server and to Groq. History is stored only in the browser (`localStorage`, key `scamShieldAnalysisHistory_v1`; older entries still display).
- AI output can be wrong. The app discloses this and never claims guaranteed detection.

## Roleplay
`js/roleplay.js` and the chat helper now call `/api/roleplay`; system prompts are server-side so clients can't use the endpoint as a free general-purpose LLM.

## Notes from the original code (unchanged)
`js/boot.js`/`js/main.js` force `state.coins = 999999` (looks like a leftover testing shortcut). I left it as-is to avoid changing behaviour; remove it if unintended.
