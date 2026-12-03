---
name: run-puente
description: How to launch the Puente Capital site locally and drive it in a browser, with or without real API keys. Used by /run, /verify and any agent that needs to see a change working.
---

# Run Puente Capital locally

## Option A: static page with mocked APIs (no keys, no network; use this by default)
1. Serve the site: `python3 -m http.server 8765 --directory site` (run in the background).
2. Drive it with Playwright (pre-installed; `require('playwright')`, `chromium.launch()`).
3. Mock the functions with `page.route`:
   - `**/api/chat` → `{ "reply": "No, it's not a loan. It's a cash advance." }`
   - `**/api/transcribe` → `{ "text": "Is this a loan?", "lang": "en" }`
   - `**/api/speak` → a small `audio/mpeg` body
   - `POST /` (Netlify Forms) → status 200
4. Check at 1440x900 and `devices['iPhone 13']`, grant the `microphone` permission, and collect `pageerror` events (must be none).
5. Key selectors: `#chat-launcher`, `#chat-panel`, `#chat-input`, `#chat-send`, `#chat-mic`, `#chat-voice`, `#calc-form`, `#apply-form`, `#form-success`, `#newsletter-form`, `.menu-btn`, `#action-bar`, `[data-lang="es"]`.
6. Stop the server when done (`pkill -f "http.server 8765"`).

## Option B: full stack with real functions (needs keys; costs money)
```bash
npm install
ANTHROPIC_API_KEY=... DEEPGRAM_API_KEY=... npx netlify-cli dev
```
Open http://localhost:8888. Never write the keys into a file.

## Option C: the live site
https://puente21.netlify.app. See the `/deploy-check` skill.

## Checks
`npm run check` (banned words) must pass. `node --check site/assets/app.js` for syntax.
