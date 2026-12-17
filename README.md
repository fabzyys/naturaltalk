# NaturalTalk

A conversational translation website for two people communicating in English (UK) and Spanish (Spain). It translates what someone means, not word for word, so messages read like they were written by a native speaker.

## Features

- Two directions: English (UK) → Spanish (Spain) and back, with an instant swap button
- Three styles: Natural (default), Casual, Accurate
- Optional "Explain translation" panel, kept separate from the copyable text
- Ctrl+Enter (or Cmd+Enter) to translate
- Copy, clear, loading animation and error messages
- Switchable AI provider: Anthropic Claude or OpenAI
- Server-side API route, so keys never reach the browser
- Basic per-IP rate limiting and duplicate-request prevention
- Light and dark mode, responsive layout for phone, tablet and desktop

## Requirements

- Node.js 18.18 or newer
- An Anthropic API key or an OpenAI API key

## Install

```bash
npm install
```

## Configure

Copy the example environment file and add your key:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

| Variable | Purpose |
| --- | --- |
| `LLM_PROVIDER` | `anthropic` (default) or `openai` |
| `ANTHROPIC_API_KEY` | Your Anthropic key, used when the provider is `anthropic` |
| `ANTHROPIC_MODEL` | Claude model, default `claude-haiku-5-5` (use `claude-sonnet-5-5` for higher quality) |
| `OPENAI_API_KEY` | Your OpenAI key, used when the provider is `openai` |
| `OPENAI_MODEL` | OpenAI model, default `gpt-4o-mini` |
| `RATE_LIMIT_PER_MINUTE` | Translation requests allowed per IP per minute, default `20` |

To switch providers, change `LLM_PROVIDER` and restart the server. No code changes are needed.

Never commit `.env.local` or put API keys in client-side code.

## Run locally

```bash
npm run dev
```

Open http://localhost:3000.

## Type-check and build

```bash
npm run typecheck
npm run build
npm start
```

## Deploy

### Vercel (recommended)

1. Push the project to a GitHub repository.
2. Import the repository at https://vercel.com/new.
3. Add the variables from `.env.example` under Settings → Environment Variables, using your real keys.
4. Deploy. Vercel detects Next.js automatically.

### Other Node hosts

Run `npm run build` and then `npm start` with the same environment variables set. The server must support Node.js and environment variables.

## How it works

- `components/Translator.tsx` is the interface.
- `app/api/translate/route.ts` validates input, applies rate limiting and calls the model.
- `lib/prompt.ts` builds the system prompt from the direction, style and explanation options. It contains the translation rules for British English and Spanish from Spain.
- `lib/llm.ts` contains the provider adapters for Anthropic and OpenAI.
- `lib/rateLimit.ts` contains the in-memory limiter.

## Notes and limitations

- The rate limiter is in memory, so it resets on restart and is per instance. For several instances or serverless scaling, replace it with a shared store such as Redis or Upstash.
- Translations come from a language model, so review important messages before sending them.
- Messages are limited to 2000 characters.




