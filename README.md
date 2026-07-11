# GrowEasy AI CSV Lead Importer

## Overview
Uploads any CSV lead export, previews it client-side, then uses an LLM (Gemini 3.5 Flash) to map arbitrary columns into the GrowEasy CRM schema — batched, validated, and returned with import/skip stats.

## Stack
Next.js 16 (App Router) + TypeScript + Tailwind, Gemini API, Papaparse. Stateless — no database. Includes dark mode support via the theme toggle in the header.

## Setup
```
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

## Docker
```
docker build -t groweasy-csv-importer .
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key_here groweasy-csv-importer
```

Or with docker-compose (set `GEMINI_API_KEY` in your shell or a `.env` file first):
```
docker compose up --build
```

## Architecture
1. CSV parsed entirely client-side (Papaparse) — no AI cost for preview.
2. On confirm, rows are chunked into batches of 20 and sent to `/api/import` sequentially, giving real per-batch progress.
3. Each batch is sent to Gemini with a strict schema + enum prompt, forced to return JSON via `responseMimeType`.
4. Server re-validates every returned record (enum values, date parseability, email/mobile presence) before trusting it — the model's output is never used unvalidated.
5. A batch that fails outright (network/parse error) gets one retry, then falls back to marking its rows as skipped rather than failing the whole import.

## Known limitations
- No auth/persistence — intentionally stateless per assignment scope.
- Large files (10k+ rows) will be slow since batches run sequentially; could be parallelized with a concurrency cap.
