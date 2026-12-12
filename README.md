# Excuse Generator

An AI-powered excuse generator. Visitors choose a scenario, tone, urgency, recipient, and format; the app generates tailored suggestions, follow-up replies, and variations. No AI account or key is needed in the browser.

## Run locally

```bash
npm install
npm run dev
```

For AI generation, configure a provider key in `.env.local` on the app server. For example:

```env
GEMINI_API_KEY=your-server-side-key
```

Gemini uses `gemini-3.5-flash-lite` by default. To choose another supported model, set `GEMINI_MODEL`.

The app also supports `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or a custom OpenAI-compatible endpoint. Provider credentials stay server-side; never expose them as `NEXT_PUBLIC_*` variables. If no provider is configured or the provider is unavailable, the app clearly falls back to its offline suggestion library.

## Checks

```bash
npm test
npm run lint
npm run build
```
