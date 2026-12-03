---
name: deploy-check
description: Checks the live Puente Capital site after a Netlify deploy - newest version is live, no stale cached assets, chat answers briefly, voice endpoints work, forms exist, no console errors on desktop and phone. Use after the owner deploys or says something looks wrong on the live site.
disable-model-invocation: true
argument-hint: "[site URL, default https://puente21.netlify.app]"
---

Check the live site at `$ARGUMENTS` (default `https://puente21.netlify.app`). Report pass/fail in one table at the end. Keep paid API calls to the minimum below.

## Steps
1. **Version is live.** Read the `?v=` value on `/assets/app.js` in local `site/index.html`, then fetch the live HTML and confirm it matches. If it doesn't, the deploy didn't run: tell the owner to use Netlify **Deploys → Trigger deploy**.
2. **No stale caching.** Live `/assets/*` responses should send `Cache-Control: public, max-age=0, must-revalidate`.
3. **Page loads clean** in a real browser at 1440x900 and iPhone 13: no console errors; `#chat-launcher` opens the chat; `#chat-mic`, `#chat-voice` and `#chat-send` are visible; `#apply-form` and `#newsletter-form` exist. Take one phone screenshot of the open chat for the owner.
4. **Chat works and is short.** POST once to `/api/chat` with `{"messages":[{"role":"user","content":"Is this a loan?"}],"lang":"en"}`. Pass if status 200, reply says it is not a loan, and it is 3 sentences or fewer.
5. **Voice works.** POST once to `/api/speak` with `{"text":"Hi.","lang":"en"}`. Pass if 200 and `audio/mpeg`. A 500 "Voice isn't configured" means `DEEPGRAM_API_KEY` is missing in Netlify.
6. **Security headers.** `Permissions-Policy` includes `microphone=(self)`; HSTS is present.
7. Run `npm run check` locally.

## How to reach the site
Use `curl` and Playwright first. If this environment's network blocks the host (proxy 403), use the Firecrawl scrape/interact tools instead. Close any browser session you open.

## Output
Table: Check | Result | Fix (if failed). Then one line: "Live site is good" or what the owner needs to do, in plain words. Mention that the mic itself must be tested by a person on a real device.
