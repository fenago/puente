---
name: legal-pages
description: Drafts the Puente Capital legal pages (Privacy Policy, Terms of Use, Commercial Financing Disclosures, SMS/Call Consent, Accessibility Statement) as site pages for attorney review, and links them in the footer and consent text. Use when the owner asks for legal pages, footer links, or launch-checklist legal items.
disable-model-invocation: true
argument-hint: "[all | privacy | terms | disclosures | sms | accessibility]"
---

Draft the pages named in `$ARGUMENTS` (default: all five). These are **drafts for a Florida commercial finance attorney**, not final legal text.

## Sources (use only what's in the repo)
- PRD Part 5: "0. Strategic Guardrails", "Forms & Lead Capture", "Security & Privacy", "Analytics & Tracking", "Accessibility".
- What the site actually does today: read `site/index.html`, `site/assets/app.js`, `netlify/functions/*.mjs`, `netlify.toml`. Describe real data flows only: Netlify Forms (application, newsletter), the Claude chat (messages sent to Anthropic), voice (audio sent to Deepgram), GoHighLevel if `submission-created.mjs` exists, analytics only if installed.
- Don't invent facts. Company legal name, address, license numbers, funding partner name, effective date and contact email go in as clearly marked `[PLACEHOLDER: ...]`.

## Pages
- `site/privacy/index.html`: what is collected, why, who it's shared with (funding partner, service providers named above), retention, choices, contact.
- `site/terms/index.html`: business-purpose only, no guarantee of funding, Puente is a broker/connector not the funder, site use rules.
- `site/disclosures/index.html`: plain-English explanation of Florida's Commercial Financing Disclosure Law (amount funded, total repaid, dollar cost, payment terms shown before signing), not a loan, no advance fees.
- `site/sms-consent/index.html`: TCPA consent terms, message frequency, STOP/HELP, consent not a condition of purchase.
- `site/accessibility/index.html`: WCAG 2.2 AA commitment and a way to report problems.

## Rules
- Same header/footer and `styles.css` as the main page; plain readable layout; one H1 each.
- English first, with a note at the top of each draft: "Draft pending attorney review." Spanish versions are a follow-up for the `spanish-copy` agent after legal approval.
- Compliance rules from `CLAUDE.md` apply. Run `npm run check`.
- Update the footer in `site/index.html` (replace the plain-text spans with links) and link Privacy and Terms from the TCPA consent text.

## Finish
List every `[PLACEHOLDER]` the owner or attorney must fill, then remind them that nothing here is legal advice and counsel plus the funding partner must sign off before launch (PRD guardrail 7).
