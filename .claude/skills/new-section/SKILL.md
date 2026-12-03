---
name: new-section
description: Adds or rebuilds a section of the Puente Capital landing page so it matches the original design, brand tokens, mobile layout, accessibility and compliance rules. Use when the owner asks for a new page section, block, or component (for example owner stories, video, callback form, industry hero).
argument-hint: "[section name and what it should do]"
---

Build the section described in `$ARGUMENTS` in `site/`.

## Read first
1. The PRD section for it: `docs/puente-capital-master-prd.md` Part 5 "Page Architecture & UI Components" and "Visual Style Guide". Find the matching numbered section.
2. The design: `docs/design/puente-capital-landing-page.html` (a bundled file; the desktop and mobile boards are inside it). Match layout, spacing and copy order.
3. Existing patterns in `site/index.html`, `site/assets/styles.css`, `site/assets/app.js`. Reuse existing classes (buttons, cards, `.section`, `.wrap`) before adding new ones.

## Rules
- Plain HTML/CSS/JS, no frameworks or build step. JS goes inside the existing IIFE in `app.js`.
- Colors, fonts and spacing only from the CSS variables at the top of `styles.css` (PRD Part 4 tokens). No raw hex.
- Mobile first: works at 375px, then 768, 1024, 1440. Touch targets at least 48px. Respect `prefers-reduced-motion`.
- Accessibility (WCAG 2.2 AA): one H1 on the page, no skipped heading levels, labels on inputs, `aria-label` on icon buttons, visible teal focus ring, `aria-live` for changing results.
- Copy: problem first, plain words, real numbers only. Anything needing proof (testimonials, counts, logos) stays hidden until real content exists (PRD guardrail 4). Write the Spanish version too, or flag it for the `spanish-copy` agent.
- Any new form that leads to calls or texts: Netlify form + honeypot + unchecked required TCPA consent.
- Analytics hooks: add `data-cta` / event names from PRD "Analytics & Tracking" where relevant.

## Finish
1. `npm run check`.
2. Bump the `?v=` on `/assets/*` links in `site/index.html`.
3. Load the page with Playwright at 1440 and iPhone 13, confirm no console errors, and look at screenshots of the new section.
4. Ask the `compliance-reviewer` agent to review the new copy.
