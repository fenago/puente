# Deploying Puente Capital to Netlify

The site is deployed **manually** to Netlify. This file is the context for how it is built and deployed.

## What's in the repo

| Path | What it is |
|---|---|
| `site/` | The landing page Netlify publishes: plain HTML, CSS and JavaScript, with no build step. |
| `site/assets/config.js` | Phone number and WhatsApp number. Fill these in before launch. |
| `netlify/functions/transcribe.mjs`, `speak.mjs` | Voice: speech to text and text to speech through Deepgram, at `/api/transcribe` and `/api/speak`. |
| `netlify/functions/chat.mjs` | The Claude chat assistant's server code. It runs on Netlify at `/api/chat`, so the API key never reaches the browser. |
| `netlify.toml` | Netlify settings: publish `site/`, functions in `netlify/functions`, Node 22, security headers. |
| `package.json` | One dependency, the official Anthropic SDK (`@anthropic-ai/sdk`), used by the chat function. |
| `docs/design/puente-capital-landing-page.html` | The original design file (desktop and mobile boards). Open it in a browser to view it. |
| `docs/puente-capital-master-prd.md` | Market research, avatar, brand system and landing page PRD. |

## Environment variables (set in Netlify, never in the code)

Netlify: **Site configuration → Environment variables → Add a variable**

| Name | Required | Value |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key (from the Claude Console, console.anthropic.com → API Keys). Mark it **secret** and make sure its scope includes **Functions**. |
| `DEEPGRAM_API_KEY` | For voice | Your Deepgram API key. Powers talking to the assistant (`/api/transcribe`) and hearing replies (`/api/speak`). Mark it **secret**, scope **Functions**. Without it, typing still works. |
| `DEEPGRAM_VOICE_EN` / `DEEPGRAM_VOICE_ES` | No | Change the reply voices. Defaults: `aura-2-thalia-en` and `aura-2-selena-es`. |
| `CLAUDE_MODEL` | No | Overrides the chat model. Defaults to `claude-opus-5-5`. A cheaper model such as `claude-sonnet-5-5` or `claude-haiku-5-5` will cost less per conversation. |

After adding or changing a variable, redeploy so the function picks it up.

## How to deploy (pick one)

The chat assistant needs Netlify to install the Anthropic SDK and bundle the function. **Netlify's drag-and-drop upload only uploads files and doesn't install packages, so the chat won't work with drag-and-drop.** Use one of these instead:

**Option A: Import from GitHub (easiest, still manual).**
1. In Netlify: **Add new project → Import an existing project → GitHub → `fenago/puente`**, branch `main`.
2. Netlify reads `netlify.toml`, so leave the build settings as they are.
3. Add `ANTHROPIC_API_KEY` (above), then deploy.

To keep deploys fully manual with this option, turn off automatic builds under **Site configuration → Build & deploy → Continuous deployment → Stop builds**, then use **Deploys → Trigger deploy** whenever you want to publish.

**Option B: Netlify CLI from your computer.**
```bash
npm install
```
```bash
npx netlify-cli login
```
```bash
npx netlify-cli deploy --build --prod
```
The first run asks you to link or create the site. Set `ANTHROPIC_API_KEY` in the Netlify UI (or with `npx netlify-cli env:set ANTHROPIC_API_KEY <key> --secret`).

## Forms (leads)

The application form and the newsletter signup use **Netlify Forms**, so no extra service is needed to start collecting leads. Turn on form detection once: **Forms → Enable form detection**, then redeploy. Submissions appear under **Forms → application** and **Forms → newsletter**. Under **Forms → Form notifications** you can email new applications to the team.

Each application includes: name, mobile, email, business, industry, years in business, monthly revenue, funding needed, use of funds, contact preference, language, the calculator shortfall (if they used it), the page URL with UTM tags, and the TCPA consent checkbox.

The PRD's GoHighLevel integration (contact + opportunity + speed-to-lead SMS) is a later step. A Netlify Form notification webhook or a second function can forward submissions to GoHighLevel when you're ready.

## Testing locally (optional)

```bash
npm install
```
```bash
ANTHROPIC_API_KEY=your-key npx netlify-cli dev
```
Then open http://localhost:8888. `npm run check` runs the banned-words check from the PRD.

## Before launch checklist

- [ ] Fill in `phone`, `phoneLabel` and `whatsapp` in `site/assets/config.js`. Until then, "Call" buttons scroll to the form and "WhatsApp" opens the chat.
- [ ] Replace the placeholder TCPA consent wording in `site/index.html` with counsel's final text.
- [ ] Publish the legal pages (Privacy Policy, Terms, Commercial Financing Disclosures, SMS/Call Consent, Accessibility Statement) and link them in the footer. They are plain text for now.
- [ ] Confirm the funding partner's real terms match the page: "as little as 24 hours", the $25,000 / $32,500 / $7,500 example, "payments follow your sales", repeat funding, and the credit-check answer in the FAQ. Update the chat assistant's facts in `netlify/functions/chat.mjs` to match.
- [ ] Attorney and funding partner sign-off (PRD Part 5, guardrail 7).
- [ ] Spanish page (`/es`), written by a native copywriter. For now, the ES toggle shows a notice and the chat assistant answers in Spanish.
- [ ] The 90-second explainer video. The video card links to "How It Works" until it exists.
- [ ] A "Check My Status" funding tracker (left out of the nav until it exists).
- [ ] Set a monthly spend limit for the API key in the Claude Console, since the chat is public.

## Voice and cost notes

- In the chat, the mic button records a question (up to 30 seconds) and the speaker button in the header turns spoken replies on or off. Using the mic turns spoken replies on.
- Replies are kept to 1 or 2 short sentences, and only the last 10 messages are sent to Claude, to keep token use low.
- Voice was tested with mocked Deepgram responses only. Check it once on the live site (a phone and a laptop).
