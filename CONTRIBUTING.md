# Contributing to Career Based Diseases

Thank you for helping improve **Career Based Diseases**! Every contribution—adding occupations, refining prevention tips, fixing bugs, adding translations, or improving docs—is genuinely welcome.

## Ways You Can Help

- **Occupation & sector data:** Expand job entries in `src/data/sectors/`.
- **Translations:** Improve localized labels and guides in `src/i18n/`.
- **UI & accessibility:** Improve mobile UX, body risk map clarity, or keyboard navigation.
- **Bug reports & ideas:** Open an issue describing what you'd like to see.

## Local Setup

Requires **Node.js >= 20.19** (or Bun).

1. Fork & clone the repo, then install dependencies (`bun install` or `npm install`).
2. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`.
3. Run `npm run dev` and open `http://localhost:3000`.
4. Before opening a PR, run `npm run lint` and `npm run build`.

Never commit `.env` files or API keys. By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
