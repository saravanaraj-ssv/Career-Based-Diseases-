# Career Based Diseases

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Gemini API](https://img.shields.io/badge/Powered%20by-Gemini-4285F4?logo=google&logoColor=white)](https://ai.google.dev)

<p align="center">
  <a href="https://github.com/saravanaraj-ssv/Career-Based-Diseases-/releases/download/v1.0.0/career-based-diseases-editorial-4k.mp4">
    <img src=".github/demo-preview.gif" alt="Career Based Diseases — 4K Editorial Promo Preview" width="760" />
  </a>
</p>
<p align="center">
  <a href="https://github.com/saravanaraj-ssv/Career-Based-Diseases-/releases/download/v1.0.0/career-based-diseases-editorial-4k.mp4"><strong>▶️ Watch the full 60-second 4K promo video (with sound)</strong></a>
</p>

A free, open-source occupational health guide mapping **1,500+ careers** across **12+ sectors** to common workplace diseases, hidden dangers, daily precautions, preventive exercises, break timers, and affordable protective gear.

## Why I Built This

I'm not a professional developer—I built **Career Based Diseases** so everyday workers, founders, drivers, nurses, tailors, and desk professionals can quickly see the hidden health risks tied to their job and take simple preventive steps early. It's shared openly under the MIT License so anyone can use it for free and help make it even better.

## Key Features

- **1,500+ Occupations Across 12+ Sectors** — Tech & Desk, Healthcare, Construction & Trades, Transport & Delivery, Manufacturing & Mining, Agriculture & Fishing, Culinary & Hospitality, Crafts/Tailoring & Beauty, Cleaning & Sanitation, Retail & Service, Education & Media, and Emergency/Field.
- **Interactive Body Risk Map & Symptom Finder** — Explore affected body areas visually or search by everyday symptoms to surface linked occupational risks.
- **Career Health Dossiers** — Detailed prevention steps, hidden dangers, daily precautions, ergonomics, and practical protective gear suggestions powered by Gemini AI.
- **Built-in Break Timer & Risk Check** — Stay on top of posture, eye strain, and movement breaks during the workday.
- **Swipe Card Deck & Most-Talked Insights** — Quick, accessible summaries built for mobile and desktop.
- **Natural Voice Player** — Listen to career health summaries hands-free.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, Lucide Icons
- **Backend:** Express, `tsx`, Google Gemini (`@google/genai`)

## Getting Started

Requires **Node.js >= 20.19** (or Bun).

1. **Install dependencies**
   ```bash
   bun install
   # or
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` in `.env` (kept strictly server-side; never commit `.env`).

3. **Run in development**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

4. **Build & run for production**
   ```bash
   npm run build
   npm start
   ```

## Deploy Your Own Copy

1. Fork this repository to your GitHub account.
2. On [Render](https://render.com), choose **New → Blueprint** and select your fork (reads [`render.yaml`](render.yaml) automatically).
3. Enter your free [Google Gemini API key](https://aistudio.google.com/apikey) when prompted and click **Apply**.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express + Vite dev server on port 3000 |
| `npm run lint` | Type-check with TypeScript (`tsc --noEmit`) |
| `npm run build` | Build frontend bundle to `dist/` |
| `npm start` | Start production server (`NODE_ENV=production`) |

## Contributing

Contributions, data improvements, translations, and bug reports are genuinely welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

Licensed under the [MIT License](LICENSE).

## Disclaimer

For general occupational health awareness and educational purposes only. Not medical advice or a substitute for guidance from a qualified clinician or occupational health professional.
