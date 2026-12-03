# Puente Capital: project rules

Landing page for Puente Capital, a South Florida merchant cash advance (MCA) brokerage. Plain HTML/CSS/JS in `site/`, Netlify functions in `netlify/functions/`, deployed manually to Netlify (https://puente21.netlify.app) from `main`.

Source of truth: `docs/puente-capital-master-prd.md` (market research, avatar, brand, landing page PRD). Original design: `docs/design/puente-capital-landing-page.html`. Deploy notes: `docs/netlify-deployment.md`.

## Non-negotiable rules
- **Compliance (PRD Part 5, section 0).** Never call it a loan. Banned anywhere on the site, in chat replies, emails and SMS: loan, lender, borrow, interest rate, APR, guaranteed (approval), no credit check, free money, préstamo. Exceptions are only the explanatory phrases allowlisted in `scripts/check-banned-words.mjs` ("not a loan", "Is this a loan?"). No promised approvals, amounts, costs or timelines. No invented testimonials, logos, stats or counts. Cost is shown in dollars. No application fees.
- **TCPA.** Any form that leads to calls or texts keeps its unchecked, required consent checkbox.
- **Secrets.** API keys (`ANTHROPIC_API_KEY`, `DEEPGRAM_API_KEY`, GoHighLevel tokens) live only in Netlify environment variables. Never write a key into any file or commit, even if it is pasted in chat.
- **Chat cost.** The Claude assistant (`netlify/functions/chat.mjs`) answers in 1-2 short sentences and sends only the last 10 messages. Keep it that way.
- **Bilingual.** Every user-facing string needs an English and a natural Latin American Spanish version (formal "usted"). No machine translation shipped as final.
- **Design.** Use the CSS variables in `site/assets/styles.css` (brand tokens from PRD Part 4). No raw hex in new code. Mobile first (375px), WCAG 2.2 AA, 48px touch targets.

## Before every commit
1. `npm run check` (banned-word check) must pass.
2. Load the page in a browser at 1440px and 375px with no console errors (`/verify` or the `run-puente` skill).
3. Bump the `?v=` version on `/assets/*` links in `site/index.html` when CSS/JS changes.

## Git and deploy
- The owner asked for work directly on `main`. Commit with clear messages, then push.
- After a Netlify deploy, run `/deploy-check`.

## Agents and skills in this repo
- Agents (`.claude/agents/`): `compliance-reviewer`, `spanish-copy`, `chat-tuner`, `ghl-integrator`.
- Skills (`.claude/skills/`): `/deploy-check`, `/new-section`, `/legal-pages`, `run-puente`.
