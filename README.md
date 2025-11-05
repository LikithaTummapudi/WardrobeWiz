
# WardrobeWiz — Fullstack (React + Node)

This repo contains:
- `frontend` — React + Vite (JavaScript)
- `backend` — Node + Express API

## Quick Start (Windows 11 friendly)
1. Open this folder in VS Code.
2. In terminal, run:
   ```bash
   npm i
   npm run install-all
   npm run dev
   ```
3. Open the URL from Vite (usually http://localhost:5173). The backend runs at http://localhost:3001.

## Firebase placeholders
- Frontend uses `.env.local` for Firebase web config (optional for now).
- Backend uses `.env` for future server secrets (optional).

## Deploy
- Frontend: Vercel (connect GitHub repo)
- Backend: Render or Railway (free tiers). Set `PORT` env to 3001 or use platform default.
