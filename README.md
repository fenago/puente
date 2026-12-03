# Puente Capital

Landing page for Puente Capital: fast, non-bank merchant cash advances for South Florida small business owners. Includes a Cash Flow Gap Calculator, a lead application form (Netlify Forms) and a Claude chat assistant.

- **Deploy:** see [docs/netlify-deployment.md](docs/netlify-deployment.md). It's deployed manually to Netlify, and needs `ANTHROPIC_API_KEY` (chat) and `DEEPGRAM_API_KEY` (voice) set in Netlify.
- **Product context:** [docs/puente-capital-master-prd.md](docs/puente-capital-master-prd.md)
- **Original design:** [docs/design/puente-capital-landing-page.html](docs/design/puente-capital-landing-page.html)

```
site/                     the published page (HTML, CSS, JS)
netlify/functions/          chat.mjs (Claude), transcribe.mjs + speak.mjs (Deepgram voice)
netlify.toml              Netlify settings
docs/                     PRD, design file, deployment notes
```
